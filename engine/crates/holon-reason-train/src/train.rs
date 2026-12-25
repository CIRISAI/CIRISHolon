//! F1: ORIGIN-1's training script (`experiments/kindscope/origin_train.py` at RATCHET's commit in `ORIGIN.sha256`),
//! condition `full`, ported to Rust on RATCHET's engine copied unchanged (`origin_engine.rs`).
//!
//! What is the script's, line for line:
//! - **The model** is the engine's: GoldWorm v6's architecture, 6 blocks, width 192, 4 heads, the output table tied
//!   to the byte table (`head.weight` is a copy of `wte.weight` after every step, and its gradient is added to
//!   `wte.weight`'s).
//! - **The start** (`Model.init`): tensors in the engine's order; layer-norm weights 1 and biases 0; every other tensor
//!   drawn normal with spread 0.02, the two residual writes of a block (`attn.proj`, `mlp.proj`) with 0.02 / sqrt(12);
//!   `head.weight` is drawn too and then overwritten by `wte.weight`, as the script does.
//! - **The windows** (`Windows.draw`, kind `full`): 129 bytes from `a`, a whole number drawn in
//!   `[0, len(text) - 4 * 129)`, from the same stream as the start, after it. The text is ORIGIN-1's,
//!   `TinyStories-valid.txt`; no window touches the sealed bytes of `TinyStories-train.txt` (checked by
//!   [`crate::data::Text::window`]).
//! - **The loss** of a window: the mean over its 128 predictions of `-ln p(next byte)`; a step's gradient is the mean
//!   of 16 windows' gradients.
//! - **The step** (AdamW): the gradient's whole norm clipped to 1.0; `lr = 3e-3 · min(1, (step + 1) / 100) ·
//!   (1 + cos(pi · step / 1500)) / 2`; moments with betas 0.9 and 0.95 and bias correction at `step + 1`;
//!   `upd = m̂ / (sqrt(v̂) + 1e-8)`, plus `0.1 · w` on every tensor whose name ends in `weight` and is not a layer
//!   norm's (so `wte`, `wpe`, `qkv`, `attn.proj`, `fc`, `mlp.proj`); `w ← w - f32(lr · upd)`, the product taken in
//!   f64 as NumPy does with a float64 rate and a float32 array; the moments and `upd` in f32.
//! - **The score** (`origin_measure.py`, `acts`): 400 windows of 129 bytes of the scoring text at the starts
//!   `default_rng(20261208).choice(len - 130, 400, replace=False)`, reproduced bit for bit (`crate::rng`); bits a
//!   character = the mean over windows of the window's mean nats, over ln 2.
//!
//! What is not: the random stream of the start and the windows is SplitMix64 ([`crate::rng`] states the draws), so a
//! seed here is not the script's seed; and the script's single-weight gradient check is replaced by the directional
//! check (`tests/gradient.rs`), as `ORIGIN1_RESULTS.md` corrects it. One thread a model.

use crate::data::Text;
use crate::origin_engine::{Engine, NL, NT};
use crate::rng::{choice_floyd, Pcg64, SplitMix64};
use std::io::Write;
use std::path::Path;

pub const T: usize = 128;

#[derive(Clone, Copy, Debug)]
pub struct Recipe {
    pub steps: usize,
    pub batch: usize,
    pub lr: f64,
    pub warmup: usize,
    pub wd: f64,
    pub beta1: f64,
    pub beta2: f64,
    pub clip: f64,
    pub std: f64,
}

/// `RECIPE` of `origin_train.py`.
pub const RECIPE: Recipe =
    Recipe { steps: 1500, batch: 16, lr: 3e-3, warmup: 100, wd: 0.1, beta1: 0.9, beta2: 0.95, clip: 1.0, std: 0.02 };

/// The shortest recipe length: the warm-up's 100 steps and one step of the cosine.
pub const MIN_RECIPE_STEPS: usize = 101;

/// ORIGIN-1's recipe at `n` steps (REASON.md part 6.2): its length changed and nothing else, so the warm-up stays
/// 100 steps and the cosine runs over `n` steps. Refused under [`MIN_RECIPE_STEPS`].
pub fn recipe_at(n: usize) -> Recipe {
    assert!(n >= MIN_RECIPE_STEPS, "a recipe of {n} steps: the least is {MIN_RECIPE_STEPS}");
    Recipe { steps: n, ..RECIPE }
}

/// The learning rate at `step`, as the script computes it.
pub fn rate(r: &Recipe, step: usize) -> f64 {
    r.lr * (1.0f64).min((step + 1) as f64 / r.warmup as f64)
        * 0.5
        * (1.0 + (std::f64::consts::PI * step as f64 / r.steps as f64).cos())
}

/// A model the loop trains: its trainable tensors, which of them decay, and the gradient of the mean nats.
pub trait Model {
    fn params(&mut self) -> &mut [Vec<f32>];
    fn names(&self) -> Vec<String>;
    fn decay(&self) -> Vec<bool>;
    /// Adds d(mean nats of the window's 128 predictions)/d(each trainable weight) into `grads`; returns the mean nats.
    fn loss_grad(&mut self, win: &[u8], grads: &mut [Vec<f32>]) -> f64;
    /// The window's mean nats.
    fn nats(&mut self, win: &[u8]) -> f64;
    /// Called after the weights were written.
    fn sync(&mut self);
    /// The symbols of a training window: `T + 1` unless the model reads a longer one (the read path's `R T + 1`).
    fn window_len(&self) -> usize {
        T + 1
    }
    /// Whether the model runs on the read path.
    fn on_read_path(&self) -> bool {
        false
    }
}

/// The engine's tensor names, `native.TENSORS`.
pub fn tensor_names() -> Vec<String> {
    let mut v = vec!["wte.weight".to_string(), "wpe.weight".to_string()];
    for i in 0..NL {
        for n in [
            "ln1.weight",
            "ln1.bias",
            "attn.qkv.weight",
            "attn.proj.weight",
            "ln2.weight",
            "ln2.bias",
            "mlp.fc.weight",
            "mlp.proj.weight",
        ] {
            v.push(format!("blocks.{i}.{n}"));
        }
    }
    v.extend(["ln_f.weight", "ln_f.bias", "head.weight"].map(String::from));
    assert_eq!(v.len(), NT);
    v
}

/// F1's model: RATCHET's engine, the head tied.
pub struct Plain {
    pub e: Box<Engine>,
}

/// The index of `head.weight`.
pub const HEAD: usize = NT - 1;

impl Default for Plain {
    fn default() -> Self {
        Self::new()
    }
}

impl Plain {
    pub fn new() -> Plain {
        Plain { e: Box::new(Engine::new()) }
    }
    /// `Model.init` with scale 1, drawing from `rng`.
    pub fn init(&mut self, rng: &mut SplitMix64, std: f64) {
        for (i, name) in tensor_names().iter().enumerate() {
            let w = &mut self.e.w[i];
            if name.ends_with("ln1.weight") || name.ends_with("ln2.weight") || name.ends_with("ln_f.weight") {
                w.iter_mut().for_each(|x| *x = 1.0);
            } else if name.ends_with("ln1.bias") || name.ends_with("ln2.bias") || name.ends_with("ln_f.bias") {
                w.iter_mut().for_each(|x| *x = 0.0);
            } else {
                let res = name.ends_with("attn.proj.weight") || name.ends_with("mlp.proj.weight");
                let s = if res { std / ((2 * NL) as f64).sqrt() } else { std };
                w.iter_mut().for_each(|x| *x = (rng.normal() * s) as f32);
            }
        }
        self.sync();
    }
    fn run(&mut self, win: &[u8]) -> f64 {
        self.e.t = T;
        self.e.tokens[..T].copy_from_slice(&win[..T]);
        self.e.forward();
        let mut lp = 0.0f64;
        for p in 0..T {
            lp += self.e.logp(p, win[p + 1] as usize) as f64;
        }
        -lp / T as f64
    }
}

impl Model for Plain {
    fn params(&mut self) -> &mut [Vec<f32>] {
        &mut self.e.w[..HEAD]
    }
    fn names(&self) -> Vec<String> {
        tensor_names()[..HEAD].to_vec()
    }
    fn decay(&self) -> Vec<bool> {
        tensor_names()[..HEAD]
            .iter()
            .map(|n| {
                n.ends_with("weight")
                    && !(n.ends_with("ln1.weight") || n.ends_with("ln2.weight") || n.ends_with("ln_f.weight"))
            })
            .collect()
    }
    fn loss_grad(&mut self, win: &[u8], grads: &mut [Vec<f32>]) -> f64 {
        let nats = self.run(win);
        let targets: Vec<(usize, usize, f32)> = (0..T).map(|p| (p, win[p + 1] as usize, 1.0 / T as f32)).collect();
        self.e.backward(&targets);
        // the engine's gradient is of the mean log-probability; the loss is its negative
        for i in 0..HEAD {
            for (g, e) in grads[i].iter_mut().zip(self.e.g[i].iter()) {
                *g -= *e;
            }
        }
        for (g, e) in grads[0].iter_mut().zip(self.e.g[HEAD].iter()) {
            *g -= *e;
        }
        nats
    }
    fn nats(&mut self, win: &[u8]) -> f64 {
        self.run(win)
    }
    fn sync(&mut self) {
        let wte = self.e.w[0].clone();
        self.e.w[HEAD].copy_from_slice(&wte);
        self.e.sync_all();
    }
}

/// AdamW's state.
pub struct Adam {
    pub m: Vec<Vec<f32>>,
    pub v: Vec<Vec<f32>>,
}

/// One logged line: step, the batch's mean bits a byte, the gradient's norm before the clip, seconds so far.
pub type Line = (usize, f64, f64, f64);

/// The script's main loop, from `step0` (0 for a fresh run) to `r.steps`; `draw` gives the next window.
pub fn train<M: Model>(
    m: &mut M,
    r: &Recipe,
    adam: &mut Adam,
    step0: usize,
    steps_to: usize,
    mut draw: impl FnMut() -> Vec<u8>,
    mut log: impl FnMut(Line),
) {
    let decay = m.decay();
    let t0 = std::time::Instant::now();
    let shapes: Vec<usize> = m.params().iter().map(|w| w.len()).collect();
    let mut grad: Vec<Vec<f32>> = shapes.iter().map(|&n| vec![0f32; n]).collect();
    for step in step0..steps_to {
        grad.iter_mut().for_each(|g| g.iter_mut().for_each(|x| *x = 0.0));
        let mut tot = 0.0f64;
        for _ in 0..r.batch {
            let win = draw();
            tot += m.loss_grad(&win, &mut grad);
        }
        let inv = r.batch as f32;
        grad.iter_mut().for_each(|g| g.iter_mut().for_each(|x| *x /= inv));
        let norm = grad.iter().map(|g| g.iter().map(|&x| (x as f64) * (x as f64)).sum::<f64>()).sum::<f64>().sqrt();
        if norm > r.clip {
            let c = (r.clip / norm) as f32;
            grad.iter_mut().for_each(|g| g.iter_mut().for_each(|x| *x *= c));
        }
        let lr = rate(r, step);
        // NumPy 2 casts a Python float met with a float32 array to float32: each constant is formed in f64 first
        let (b1, b2, d1, d2) = (r.beta1 as f32, r.beta2 as f32, (1.0 - r.beta1) as f32, (1.0 - r.beta2) as f32);
        let c1 = (1.0 - r.beta1.powf(step as f64 + 1.0)) as f32;
        let c2 = (1.0 - r.beta2.powf(step as f64 + 1.0)) as f32;
        let wd = r.wd as f32;
        let params = m.params();
        for i in 0..params.len() {
            let (w, g, mo, va) = (&mut params[i], &grad[i], &mut adam.m[i], &mut adam.v[i]);
            for j in 0..w.len() {
                mo[j] = b1 * mo[j] + d1 * g[j];
                va[j] = b2 * va[j] + d2 * g[j] * g[j];
                let mh = mo[j] / c1;
                let vh = va[j] / c2;
                let mut upd = mh / (vh.sqrt() + 1e-8);
                if decay[i] {
                    upd += wd * w[j];
                }
                w[j] -= (lr * upd as f64) as f32;
            }
        }
        m.sync();
        if step % 25 == 0 || step == r.steps - 1 {
            log((step, tot / r.batch as f64 / std::f64::consts::LN_2, norm, t0.elapsed().as_secs_f64()));
        }
    }
}

impl Adam {
    pub fn new<M: Model>(m: &mut M) -> Adam {
        let z: Vec<Vec<f32>> = m.params().iter().map(|w| vec![0f32; w.len()]).collect();
        Adam { m: z.clone(), v: z }
    }
}

/// The script's window rule for the condition `full`, on `text`, from `rng`.
pub fn draw_full(text: &Text, rng: &mut SplitMix64) -> Vec<u8> {
    let n = T + 1;
    let a = rng.below((text.bytes.len() - 4 * n) as u64) as usize;
    text.window(a, n).to_vec()
}

/// A window of `n` symbols on `text` from `rng`: one draw of `draw_full`'s start rule, `[0, len - 4 * 129)`, so the
/// same draw of the same stream gives the same start as `draw_full` and the same bytes for its first 129. The start
/// is taken down to a multiple of `align` (`--align`; 1 keeps it). The rule at the text's end: a start with fewer
/// than `n` symbols after it is moved back to the last multiple of `align` that has `n`, and the second value says
/// it was moved. For `n` up to `4 * 129 + 1` it never moves (the start is under `len - 4 * 129`): for (f)'s 385 it
/// moves on no draw.
pub fn draw_window(text: &Text, rng: &mut SplitMix64, n: usize, align: usize) -> (Vec<u8>, bool) {
    let (a, moved) = window_start(text.bytes.len(), rng, n, align);
    (text.window(a, n).to_vec(), moved)
}

/// [`draw_window`]'s start on a text of `len` symbols, and whether it was moved back from the text's end.
pub fn window_start(len: usize, rng: &mut SplitMix64, n: usize, align: usize) -> (usize, bool) {
    assert!(align >= 1 && n <= len && len > 4 * (T + 1));
    let mut a = rng.below((len - 4 * (T + 1)) as u64) as usize / align * align;
    let moved = a + n > len;
    if moved {
        a = (len - n) / align * align;
    }
    (a, moved)
}

/// `origin_measure.py`'s 400 window starts on a scoring text of `len` bytes.
pub fn score_starts(len: usize, n: usize) -> Vec<u64> {
    let mut g = Pcg64::from_entropy(&[20_261_208]);
    choice_floyd(&mut g, (len - T - 2) as u64, n)
}

/// Bits a character on ORIGIN-1's scoring text: the mean over the 400 windows of each window's mean nats, over ln 2.
pub fn score<M: Model>(m: &mut M, text: &Text) -> f64 {
    let starts = score_starts(text.bytes.len(), 400);
    let mut nats = 0.0f64;
    for &s in &starts {
        nats += m.nats(text.window(s as usize, T + 1));
    }
    nats / starts.len() as f64 / std::f64::consts::LN_2
}

/// Writes the trainable tensors: `HRT1`, the count (u32), then each tensor's length (u32) and its f32s, little-endian.
pub fn save(path: &Path, params: &[Vec<f32>]) {
    let mut f = std::io::BufWriter::new(std::fs::File::create(path).expect("create weights file"));
    f.write_all(b"HRT1").unwrap();
    f.write_all(&(params.len() as u32).to_le_bytes()).unwrap();
    for w in params {
        f.write_all(&(w.len() as u32).to_le_bytes()).unwrap();
        for x in w {
            f.write_all(&x.to_le_bytes()).unwrap();
        }
    }
}

/// Reads what [`save`] wrote.
pub fn load(path: &Path) -> Vec<Vec<f32>> {
    let b = std::fs::read(path).expect("read weights file");
    assert_eq!(&b[..4], b"HRT1");
    let u = |o: usize| u32::from_le_bytes([b[o], b[o + 1], b[o + 2], b[o + 3]]) as usize;
    let n = u(4);
    let mut o = 8;
    let mut out = Vec::with_capacity(n);
    for _ in 0..n {
        let len = u(o);
        o += 4;
        out.push((0..len).map(|j| f32::from_le_bytes(b[o + 4 * j..o + 4 * j + 4].try_into().unwrap())).collect());
        o += 4 * len;
    }
    out
}

/// The count of trainable numbers (the tied head counted once).
pub fn count<M: Model>(m: &mut M) -> usize {
    m.params().iter().map(|w| w.len()).sum()
}
