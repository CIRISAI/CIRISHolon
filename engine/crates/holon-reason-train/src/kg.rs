//! KG: the kernel's process with its map chosen by the byte (`engine/kernel/briefs/REASON.md` part 6.3, row KG).
//!
//! **The process** is KD's at `n = 1` in mode 1 with one map (`src/kproc.rs`), in f64, one operation at a time, every
//! sum in the order written, with the map of each step chosen by the byte read. Two forms.
//!
//! - **Factored, rank `r`** (the factored map of Sutskever, Martens and Hinton 2011, with no squashing): tables `c0`
//!   (`k`), `b` (`k`), `E` (`256 x k`), `A` (`k x k`), `W` (`256 x k`), `w0` (`256`), then `U` (`k x r`), `V`
//!   (`r x k`), `g` (`256 x r`). A byte `v` on the chart `c`: for `j = 0 .. r - 1`, `h[j] = 0`, then for `m`
//!   ascending `h[j] = h[j] + V[j][m] * c[m]`, then `h[j] = g[v][j] * h[j]`; then for `i = 0 .. k - 1`:
//!   `acc = b[i]`; `acc = acc + E[v][i]`; for `m` ascending `acc = acc + A[i][m] * c[m]`; for `j` ascending
//!   `acc = acc + U[i][j] * h[j]`; `x[i] = acc`; then `c = x`. The map is `A_v = A + U diag(g[v]) V`.
//! - **Whole map**: 256 maps `A_v` (`k x k` each) in place of `A`, `U`, `V`, `g`:
//!   `acc = b[i]`; `acc = acc + E[v][i]`; for `m` ascending `acc = acc + A_v[i][m] * c[m]`.
//!
//! With `g` frozen at zero ([`Kg::frozen`]) the `h` stage is not formed and the first three steps of `acc` are
//! kproc's mode 1 at `n = 1` in kproc's order, so the chart is kproc's bit for bit.
//!
//! **The logits, the window and the loss** are kproc's: `lg[v] = w0[v] + sum over m ascending of W[v][m] * c[m]`; a
//! window of 129 bytes is reset (`c = c0`), byte 0 stepped, then for `t = 1 .. 128` the logits, the cross-entropy
//! of byte `t` ([`kproc::cross_entropy`]) and the step of byte `t`, the step of byte 128 not taken; the loss is the
//! mean of the 128 cross-entropies in nats, summed in `t` ascending.
//!
//! **The reverse pass** is exact: the chart before each byte and that byte's `h` before and after its gate are kept
//! on a tape, and the bytes are undone from the last. The gradient of `g[v]` is formed only at the bytes `v` that
//! occur; with `g` frozen it is not formed, nor are those of `U` and `V`.
//!
//! **The descent** is kproc's ([`kproc::train_span`]): 16 windows a step, the mean gradient, its whole norm clipped
//! to 1.0, `train::rate` (warm-up 100, the cosine over the run), AdamW 0.9 / 0.95 with bias correction at
//! `step + 1` and `1e-8` beside the root, weight decay 0.1 on the tables that multiply (`E`, `A` or the `A_v`, `W`,
//! `U`, `V`, `g`) and none on `c0`, `b`, `w0`. The flat vector is kproc's (`c0`, `b`, `E`, `A`, `W`, `w0`) followed by
//! `U`, `V`, `g`, so a sum over the vector meets kproc's numbers first. A step whose batch loss is not finite stops
//! the run ([`NotFinite`]).
//!
//! **The start** ([`Kg::init`]): kproc's `Tables::init` for mode 1, `k`, `P = 1`, `n = 1` (`c0`, `b`, `w0` zero;
//! `E` then `W` each `0.1 * normal()`; `A = 0.9 I`), then from the same stream, after `W`, `U` then `V` each
//! `0.1 * normal()`; `g` zero. The whole-map form draws `E` and `W` as kproc does and sets each `A_v = 0.9 I`.
//!
//! **The tables file** is `engine/kernel/reason/KG_SHEET.md`'s ("KGT1").

use crate::kproc::{self, cross_entropy, softmax_grad, WIN};
use crate::rng::SplitMix64;
use crate::train::{self, Recipe};
use std::path::Path;

/// The two forms of the map.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Form {
    /// `A + U diag(g[v]) V` at rank `r`.
    Factored(usize),
    /// 256 whole maps `A_v`.
    Whole,
}

/// A KG shape: the chart's `k` and the form of its map.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct KShape {
    pub k: usize,
    pub form: Form,
}

impl KShape {
    /// Refused unless `1 <= k <= 32` and, factored, `1 <= r <= 32`.
    pub fn new(k: usize, form: Form) -> Result<KShape, String> {
        if !(1..=32).contains(&k) {
            return Err(format!("k {k}: 1 <= k <= 32"));
        }
        if let Form::Factored(r) = form {
            if !(1..=32).contains(&r) {
                return Err(format!("r {r}: 1 <= r <= 32"));
            }
        }
        Ok(KShape { k, form })
    }
    /// The rank, 0 for the whole map.
    pub fn r(&self) -> usize {
        match self.form {
            Form::Factored(r) => r,
            Form::Whole => 0,
        }
    }
    /// Multiply-adds a byte: `k^2 + 2 k r + r + 256 k` factored, `k^2 + 256 k` whole.
    pub fn madds(&self) -> usize {
        let k = self.k;
        match self.form {
            Form::Factored(r) => k * k + 2 * k * r + r + 256 * k,
            Form::Whole => k * k + 256 * k,
        }
    }
    /// Numbers held: `2 k + 512 k + k^2 + 2 k r + 256 r + 256` factored, `2 k + 512 k + 256 k^2 + 256` whole.
    pub fn numbers(&self) -> usize {
        let k = self.k;
        match self.form {
            Form::Factored(r) => 2 * k + 512 * k + k * k + 2 * k * r + 256 * r + 256,
            Form::Whole => 2 * k + 512 * k + 256 * k * k + 256,
        }
    }
    /// Bytes held: the numbers at eight bytes each.
    pub fn bytes_held(&self) -> usize {
        8 * self.numbers()
    }
    /// The offsets of `c0`, `b`, `E`, `A` (or the `A_v`), `W`, `w0`, `U`, `V`, `g` and the length (`U`, `V`, `g`
    /// empty for the whole map).
    pub fn offsets(&self) -> [usize; 10] {
        let (k, r) = (self.k, self.r());
        let c0 = 0;
        let b = c0 + k;
        let e = b + k;
        let a = e + 256 * k;
        let maps = match self.form {
            Form::Factored(_) => k * k,
            Form::Whole => 256 * k * k,
        };
        let w = a + maps;
        let w0 = w + 256 * k;
        let u = w0 + 256;
        let v = u + k * r;
        let g = v + r * k;
        [c0, b, e, a, w, w0, u, v, g, g + 256 * r]
    }
    /// A name for files and logs: `k<k>_r<r>` or `k<k>_whole`.
    pub fn tag(&self) -> String {
        match self.form {
            Form::Factored(r) => format!("k{}_r{r}", self.k),
            Form::Whole => format!("k{}_whole", self.k),
        }
    }
}

/// KG's tables in one flat vector, and whether `g` is frozen at zero.
#[derive(Clone, Debug, PartialEq)]
pub struct Kg {
    pub shape: KShape,
    pub x: Vec<f64>,
    pub frozen: bool,
}

/// A run stopped at a step whose batch loss is not a finite number.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct NotFinite(pub usize);

impl std::fmt::Display for NotFinite {
    fn fmt(&self, f: &mut std::fmt::Formatter) -> std::fmt::Result {
        write!(f, "not finite at step {}", self.0)
    }
}

/// The file's magic.
pub const MAGIC: &[u8; 4] = b"KGT1";
/// The file's header: the magic and four i32.
pub const HEADER: usize = 20;

impl Kg {
    /// Every table zero, `g` free.
    pub fn zero(shape: KShape) -> Kg {
        Kg { shape, x: vec![0.0; shape.offsets()[9]], frozen: false }
    }

    /// The start of the module's head, from the stream `rng` (the run's "kd init").
    pub fn init(shape: KShape, rng: &mut SplitMix64) -> Kg {
        let mut t = Kg::zero(shape);
        let o = shape.offsets();
        let k = shape.k;
        for x in &mut t.x[o[2]..o[3]] {
            *x = 0.1 * rng.normal();
        }
        for x in &mut t.x[o[4]..o[5]] {
            *x = 0.1 * rng.normal();
        }
        // kproc's `a = 0.9^(1/n)` at n = 1, in kproc's own expression
        let a = 0.9f64.powf(1.0 / 1usize as f64);
        let nmaps = match shape.form {
            Form::Factored(_) => 1,
            Form::Whole => 256,
        };
        for q in 0..nmaps {
            for i in 0..k {
                t.x[o[3] + (q * k + i) * k + i] = a;
            }
        }
        for x in &mut t.x[o[6]..o[8]] {
            *x = 0.1 * rng.normal();
        }
        t
    }

    /// The first six tables as kproc's tables of mode 1, `k`, `P = 1`, `n = 1` (factored form only).
    pub fn kproc_part(&self) -> kproc::Tables {
        assert!(matches!(self.shape.form, Form::Factored(_)), "the whole map has no kproc part");
        let sh = kproc::Shape::new(1, self.shape.k, 1, 1).unwrap();
        let o = self.shape.offsets();
        kproc::Tables { shape: sh, x: self.x[..o[6]].to_vec() }
    }

    /// Which numbers the weight decay acts on: `E`, the map tables, `W`, `U`, `V`, `g`.
    pub fn decay_mask(&self) -> Vec<bool> {
        let o = self.shape.offsets();
        (0..o[9]).map(|q| (o[2]..o[5]).contains(&q) || (o[6]..o[9]).contains(&q)).collect()
    }

    /// The `h` stage of a byte (factored, `g` free): `h0 = V c` and `h = g[v] . h0`.
    fn h_stage(&self, c: &[f64], v: u8, h0: &mut [f64], h: &mut [f64]) {
        let (k, r, o) = (self.shape.k, self.shape.r(), self.shape.offsets());
        for j in 0..r {
            let row = &self.x[o[7] + j * k..o[7] + (j + 1) * k];
            let mut s = 0.0;
            for m in 0..k {
                s = s + row[m] * c[m];
            }
            h0[j] = s;
            h[j] = self.x[o[8] + v as usize * r + j] * s;
        }
    }

    /// A byte `v` on the chart `c`; `x` scratch of `k`, `h0` and `h` scratch of `r` (left holding the byte's `h`).
    pub fn step(&self, c: &mut [f64], x: &mut [f64], h0: &mut [f64], h: &mut [f64], v: u8) {
        let sh = &self.shape;
        let (k, o) = (sh.k, sh.offsets());
        let use_h = matches!(sh.form, Form::Factored(_)) && !self.frozen;
        if use_h {
            self.h_stage(c, v, h0, h);
        }
        let a0 = match sh.form {
            Form::Factored(_) => o[3],
            Form::Whole => o[3] + v as usize * k * k,
        };
        let r = sh.r();
        for i in 0..k {
            let mut acc = self.x[o[1] + i];
            acc = acc + self.x[o[2] + v as usize * k + i];
            let row = &self.x[a0 + i * k..a0 + (i + 1) * k];
            for m in 0..k {
                acc = acc + row[m] * c[m];
            }
            if use_h {
                let ur = &self.x[o[6] + i * r..o[6] + (i + 1) * r];
                for j in 0..r {
                    acc = acc + ur[j] * h[j];
                }
            }
            x[i] = acc;
        }
        c.copy_from_slice(&x[..k]);
    }

    /// The logits from `c` into `lg`: kproc's R6.
    pub fn logits(&self, c: &[f64], lg: &mut [f64]) {
        let (k, o) = (self.shape.k, self.shape.offsets());
        for v in 0..256 {
            let mut acc = self.x[o[5] + v];
            let row = &self.x[o[4] + v * k..o[4] + (v + 1) * k];
            for m in 0..k {
                acc = acc + row[m] * c[m];
            }
            lg[v] = acc;
        }
    }

    /// The window's mean nats over its 128 predictions.
    pub fn nats(&self, win: &[u8]) -> f64 {
        assert_eq!(win.len(), WIN);
        let (k, r, o) = (self.shape.k, self.shape.r(), self.shape.offsets());
        let mut c = self.x[o[0]..o[0] + k].to_vec();
        let (mut x, mut h0, mut h) = (vec![0.0; k], vec![0.0; r], vec![0.0; r]);
        let mut lg = vec![0.0; 256];
        self.step(&mut c, &mut x, &mut h0, &mut h, win[0]);
        let mut tot = 0.0;
        for t in 1..WIN {
            self.logits(&c, &mut lg);
            tot += cross_entropy(&lg, win[t]);
            if t < WIN - 1 {
                self.step(&mut c, &mut x, &mut h0, &mut h, win[t]);
            }
        }
        tot / (WIN - 1) as f64
    }

    /// The chart after each of the first `bytes.len()` bytes from `c0` (for the planted process).
    pub fn charts(&self, bytes: &[u8]) -> Vec<Vec<f64>> {
        let (k, r, o) = (self.shape.k, self.shape.r(), self.shape.offsets());
        let mut c = self.x[o[0]..o[0] + k].to_vec();
        let (mut x, mut h0, mut h) = (vec![0.0; k], vec![0.0; r], vec![0.0; r]);
        bytes
            .iter()
            .map(|&v| {
                self.step(&mut c, &mut x, &mut h0, &mut h, v);
                c.clone()
            })
            .collect()
    }

    /// Adds d(the window's mean nats)/d(each number) into `grad` (the flat layout); returns the mean nats.
    pub fn loss_grad(&self, win: &[u8], grad: &mut [f64]) -> f64 {
        assert_eq!(win.len(), WIN);
        let sh = self.shape;
        let (k, r, o) = (sh.k, sh.r(), sh.offsets());
        let use_h = matches!(sh.form, Form::Factored(_)) && !self.frozen;
        let pos = WIN - 1;
        // the tape: the chart before each of bytes 0 .. 127 and after the last (129 charts), and each byte's h
        // before its gate (h0) and after (h)
        let mut tape = vec![0.0; (pos + 1) * k];
        let mut htape0 = vec![0.0; pos * r];
        let mut htape = vec![0.0; pos * r];
        tape[..k].copy_from_slice(&self.x[o[0]..o[0] + k]);
        let mut x = vec![0.0; k];
        let (mut h0, mut h) = (vec![0.0; r], vec![0.0; r]);
        let mut c = tape[..k].to_vec();
        for t in 0..pos {
            self.step(&mut c, &mut x, &mut h0, &mut h, win[t]);
            tape[(t + 1) * k..(t + 2) * k].copy_from_slice(&c);
            if use_h {
                htape0[t * r..(t + 1) * r].copy_from_slice(&h0);
                htape[t * r..(t + 1) * r].copy_from_slice(&h);
            }
        }
        let mut lg = vec![0.0; 256];
        let mut dl = vec![0.0; 256];
        let mut gc = vec![0.0; k];
        let mut gx = vec![0.0; k];
        let mut gn = vec![0.0; k];
        let mut dh = vec![0.0; r];
        let mut dh0 = vec![0.0; r];
        let mut ce = vec![0.0; pos + 1];
        let inv = 1.0 / pos as f64;
        for t in (1..=pos).rev() {
            let ct = &tape[t * k..(t + 1) * k];
            self.logits(ct, &mut lg);
            ce[t] = cross_entropy(&lg, win[t]);
            softmax_grad(&lg, win[t], inv, &mut dl);
            for v in 0..256 {
                let d = dl[v];
                grad[o[5] + v] += d;
                let wr = o[4] + v * k;
                for m in 0..k {
                    grad[wr + m] += d * ct[m];
                    gc[m] += d * self.x[wr + m];
                }
            }
            // undo byte t - 1
            let v = win[t - 1] as usize;
            gx.copy_from_slice(&gc);
            let cp = &tape[(t - 1) * k..t * k];
            for i in 0..k {
                grad[o[1] + i] += gx[i];
            }
            let er = o[2] + v * k;
            for i in 0..k {
                grad[er + i] += gx[i];
            }
            gn.iter_mut().for_each(|z| *z = 0.0);
            let ab = match sh.form {
                Form::Factored(_) => o[3],
                Form::Whole => o[3] + v * k * k,
            };
            for i in 0..k {
                let gi = gx[i];
                let row = ab + i * k;
                for m in 0..k {
                    grad[row + m] += gi * cp[m];
                    gn[m] += self.x[row + m] * gi;
                }
            }
            if use_h {
                let (hb0, hb) = (&htape0[(t - 1) * r..t * r], &htape[(t - 1) * r..t * r]);
                dh.iter_mut().for_each(|z| *z = 0.0);
                for i in 0..k {
                    let gi = gx[i];
                    let ur = o[6] + i * r;
                    for j in 0..r {
                        grad[ur + j] += gi * hb[j];
                        dh[j] += self.x[ur + j] * gi;
                    }
                }
                let gr = o[8] + v * r;
                for j in 0..r {
                    grad[gr + j] += dh[j] * hb0[j];
                    dh0[j] = self.x[gr + j] * dh[j];
                }
                for j in 0..r {
                    let vr = o[7] + j * k;
                    for m in 0..k {
                        grad[vr + m] += dh0[j] * cp[m];
                        gn[m] += self.x[vr + m] * dh0[j];
                    }
                }
            }
            gc.copy_from_slice(&gn);
        }
        for i in 0..k {
            grad[o[0] + i] += gc[i];
        }
        let mut tot = 0.0;
        for t in 1..=pos {
            tot += ce[t];
        }
        tot * inv
    }

    /// The tables file's bytes: the sheet's "KGT1".
    pub fn to_bytes(&self) -> Vec<u8> {
        let sh = self.shape;
        let form = match sh.form {
            Form::Factored(_) => 0i32,
            Form::Whole => 1,
        };
        let mut b = Vec::with_capacity(HEADER + 8 * self.x.len());
        b.extend_from_slice(MAGIC);
        for h in [form, sh.k as i32, sh.r() as i32, sh.numbers() as i32] {
            b.extend_from_slice(&h.to_le_bytes());
        }
        for x in &self.x {
            b.extend_from_slice(&x.to_le_bytes());
        }
        b
    }

    /// Reads a tables file; refused unless its magic is "KGT1", its header names a shape [`KShape::new`] takes with
    /// its count of numbers, and its size is the header's and the numbers'.
    pub fn from_bytes(b: &[u8]) -> Result<Kg, String> {
        if b.len() < HEADER {
            return Err(format!("{} bytes: shorter than the header", b.len()));
        }
        if &b[..4] != MAGIC {
            return Err("not a KGT1 file".into());
        }
        let h: Vec<i32> = (0..4).map(|q| i32::from_le_bytes(b[4 + 4 * q..8 + 4 * q].try_into().unwrap())).collect();
        if h.iter().any(|&x| x < 0) {
            return Err(format!("header {h:?}: a negative count"));
        }
        let form = match (h[0], h[2]) {
            (0, r) => Form::Factored(r as usize),
            (1, 0) => Form::Whole,
            _ => return Err(format!("header {h:?}: form 0 with a rank or form 1 with rank 0")),
        };
        let sh = KShape::new(h[1] as usize, form)?;
        if h[3] as usize != sh.numbers() {
            return Err(format!("header {h:?}: {} numbers for {}", sh.numbers(), sh.tag()));
        }
        if b.len() != HEADER + 8 * sh.numbers() {
            return Err(format!("{} bytes, {} for {}", b.len(), HEADER + 8 * sh.numbers(), sh.tag()));
        }
        let x = (0..sh.numbers()).map(|q| f64::from_le_bytes(b[HEADER + 8 * q..HEADER + 8 + 8 * q].try_into().unwrap())).collect();
        Ok(Kg { shape: sh, x, frozen: false })
    }

    pub fn save(&self, path: &Path) {
        std::fs::write(path, self.to_bytes()).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
    }

    pub fn load(path: &Path) -> Kg {
        let b = std::fs::read(path).unwrap_or_else(|e| panic!("{}: {e}", path.display()));
        Kg::from_bytes(&b).unwrap_or_else(|e| panic!("{}: {e}", path.display()))
    }
}

/// The descent of the module's head, steps 0 to `r.steps`; `draw` gives the next window; a line every 25 steps and
/// at the last. Stops at the first step whose batch loss is not finite.
pub fn train(t: &mut Kg, r: &Recipe, mut draw: impl FnMut() -> Vec<u8>, mut log: impl FnMut(kproc::Line)) -> Result<(), NotFinite> {
    let len = t.x.len();
    let decay = t.decay_mask();
    let mut m1 = vec![0.0; len];
    let mut m2 = vec![0.0; len];
    let mut grad = vec![0.0; len];
    let t0 = std::time::Instant::now();
    for step in 0..r.steps {
        grad.iter_mut().for_each(|z| *z = 0.0);
        let mut tot = 0.0;
        for _ in 0..r.batch {
            let win = draw();
            tot += t.loss_grad(&win, &mut grad);
        }
        if !tot.is_finite() {
            return Err(NotFinite(step));
        }
        let inv = 1.0 / r.batch as f64;
        grad.iter_mut().for_each(|z| *z *= inv);
        let norm = grad.iter().map(|z| z * z).sum::<f64>().sqrt();
        if norm > r.clip {
            let c = r.clip / norm;
            grad.iter_mut().for_each(|z| *z *= c);
        }
        let lr = train::rate(r, step);
        let c1 = 1.0 - r.beta1.powf(step as f64 + 1.0);
        let c2 = 1.0 - r.beta2.powf(step as f64 + 1.0);
        for q in 0..len {
            let g = grad[q];
            m1[q] = r.beta1 * m1[q] + (1.0 - r.beta1) * g;
            m2[q] = r.beta2 * m2[q] + (1.0 - r.beta2) * g * g;
            let mh = m1[q] / c1;
            let vh = m2[q] / c2;
            let mut upd = mh / (vh.sqrt() + 1e-8);
            if decay[q] {
                upd += r.wd * t.x[q];
            }
            t.x[q] -= lr * upd;
        }
        if step % 25 == 0 || step == r.steps - 1 {
            log((step, tot * inv / std::f64::consts::LN_2, norm, t0.elapsed().as_secs_f64()));
        }
    }
    Ok(())
}

/// Each window's bits a character (its mean nats over ln 2).
pub fn window_bits(t: &Kg, wins: &[&[u8]]) -> Vec<f64> {
    wins.iter().map(|w| t.nats(w) / std::f64::consts::LN_2).collect()
}

/// KD's sweep rule for windows held out of training (`examples/kd.rs`, `sweep`): the training stream's window starts
/// replayed (stream (`seed`, "kd windows"), `steps * 16` draws of the trainer's start rule), then starts drawn by the
/// same rule from the stream (`seed`, "kd held out"), each kept only when its 129 bytes share no byte with a training
/// window, until 400 are kept. Returns the 400 starts and the count drawn.
pub fn heldout_starts(len: usize, seed: u64, steps: usize) -> (Vec<usize>, usize) {
    use crate::rng::stream_seed;
    let draw_start = |rng: &mut SplitMix64| rng.below((len - 4 * WIN) as u64) as usize;
    let mut wr = SplitMix64(stream_seed(seed, "kd windows"));
    let mut used: Vec<usize> = (0..steps * train::RECIPE.batch).map(|_| draw_start(&mut wr)).collect();
    used.sort_unstable();
    let meets = |s: usize| {
        let i = used.partition_point(|&u| u + WIN <= s);
        i < used.len() && used[i] < s + WIN
    };
    let mut hr = SplitMix64(stream_seed(seed, "kd held out"));
    let mut held = Vec::new();
    let mut drawn = 0;
    while held.len() < 400 {
        let s = draw_start(&mut hr);
        drawn += 1;
        if !meets(s) {
            held.push(s);
        }
    }
    (held, drawn)
}

/// The paired read of a bar: the mean of `a - b` window by window, its standard error (sample deviation, `n - 1`,
/// over `sqrt n`), their ratio, and whether the mean is over three standard errors.
pub fn paired(a: &[f64], b: &[f64]) -> (f64, f64, f64, bool) {
    let (m, se, _) = crate::ntable::paired(a, b);
    (m, se, m / se, m > 3.0 * se)
}

/// The choice of `kg sweep` (a rate) and of `kg bar` (a context): the index of the least bits, the first of equal
/// values; a value that is not under every one before it (a NaN, or `+inf`) is never chosen. `None` when no value is
/// under `+inf`.
pub fn least(bits: &[f64]) -> Option<usize> {
    let mut best: Option<usize> = None;
    for (i, &b) in bits.iter().enumerate() {
        if b < best.map_or(f64::INFINITY, |j| bits[j]) {
            best = Some(i);
        }
    }
    best
}
