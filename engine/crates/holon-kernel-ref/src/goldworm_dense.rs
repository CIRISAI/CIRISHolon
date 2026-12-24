//! GoldWorm v6's dense forward in f32: the reasoning tier's reference, off the kernel
//! (`engine/kernel/briefs/REASON.md`, part 4.1), and the files it gives the reader (`engine/kernel/reason/SHEET.md`,
//! sections 2 and 7.4). Six blocks of width 192, four heads of 48, a context of 256 bytes, the output table tied to
//! the byte embedding. It is accepted on its score under CAL-1's protocol, not on its bits.
//!
//! The norm, the exponential and GELU (its tanh form) are the vendored trace engine's functions. Every sum of products
//! runs through [`add_columns`]: each output adds its products from `+0.0` in index order, so its bits are the vendored
//! `sum_dot`'s and the compiler can take several outputs at once.
//!
//! **Stages.** Stage 0 is the embedding (byte row plus position row). Stage `2 l + 1` is the stream after block `l`'s
//! attention write and stage `2 l + 2` the stream after its feed-forward write, so stage 12 is what the last norm reads.

use holon_unify::splitmix::at;
use std::collections::BTreeMap;
use std::f64::consts::LN_2;
use std::fs::File;
use std::ops::Range;
use std::os::unix::fs::FileExt;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicUsize, Ordering};
use trace_engine::{exp_, gelu, ln, CTX, D, FF, HD, NH, NL, VOC};

/// The embedding and the twelve writes.
pub const STAGES: usize = 1 + 2 * NL;
/// F32 tensors in the weights file.
pub const TENSORS: usize = 5 + 8 * NL;
/// Bytes of the weights file.
pub const WEIGHTS_BYTES: usize = 11_231_288;

/// CAL-1's protocol, as the model's own evaluation record states it.
pub mod cal1 {
    /// The held-out region of TinyStories-valid, first byte and end.
    pub const REGION: (usize, usize) = (17_764_697, 19_447_282);
    pub const FIRST: usize = 17_764_705;
    pub const STRIDE: usize = 13;
    pub const POSITIONS: usize = 129_429;
    /// Consecutive positions that share one window.
    pub const PER_WINDOW: usize = 16;
    pub const TARGET: f64 = 1.007349040;
    pub const BAR: f64 = 1e-3;
}

/// The most windows a set holds.
pub const WINDOWS: usize = 4096;
/// Bytes of one window's states at one stage, and of its log-probabilities.
pub const STATE_BYTES: usize = CTX * D * 4;
pub const LOGP_BYTES: usize = CTX * VOC * 4;

/// First byte of window `j` of a set (256 bytes each).
pub fn window_start(j: usize) -> usize {
    cal1::REGION.0 + 410 * j
}

/// Outputs taken at once by a stored map.
const PANEL: usize = 32;

/// A stored matrix `out x inp`, kept in panels of [`PANEL`] outputs: a panel holds its outputs' entries for input 0,
/// then for input 1, and so on, so one panel stays in the near cache while every position passes over it.
struct Map {
    out: usize,
    inp: usize,
    panels: Vec<f32>,
}

impl Map {
    fn new(rows: &[f32], out: usize, inp: usize) -> Map {
        assert!(rows.len() == out * inp && out % PANEL == 0);
        let mut panels = Vec::with_capacity(out * inp);
        for p in (0..out).step_by(PANEL) {
            for i in 0..inp {
                panels.extend((p..p + PANEL).map(|o| rows[o * inp + i]));
            }
        }
        Map { out, inp, panels }
    }

    /// The map of each row of `xs`, row by row.
    fn apply(&self, xs: &[f32]) -> Vec<f32> {
        let mut ys = vec![0f32; xs.len() / self.inp * self.out];
        for (p, panel) in self.panels.chunks_exact(PANEL * self.inp).enumerate() {
            for (x, y) in xs.chunks_exact(self.inp).zip(ys.chunks_exact_mut(self.out)) {
                add_columns(panel, PANEL, x, &mut y[p * PANEL..][..PANEL]);
            }
        }
        ys
    }
}

/// `y[o] = ((y[o] + c_0[o] x_0) + c_1[o] x_1) + ...`, column `c_i` at `cols[i * stride ..]`.
fn add_columns(cols: &[f32], stride: usize, x: &[f32], y: &mut [f32]) {
    #[cfg(target_arch = "x86_64")]
    if std::arch::is_x86_feature_detected!("avx") {
        // SAFETY: the processor has AVX, checked on the line above.
        return unsafe { columns_avx(cols, stride, x, y) };
    }
    columns(cols, stride, x, y)
}

/// The outputs in runs of 32, then of 8, then one at a time.
#[inline(always)]
fn columns(cols: &[f32], stride: usize, x: &[f32], y: &mut [f32]) {
    let at = held::<PANEL>(cols, stride, x, y, 0);
    let at = held::<8>(cols, stride, x, y, at);
    held::<1>(cols, stride, x, y, at);
}

/// From output `at`, whole runs of `N` outputs, each run held apart from memory until its last input. Returns the first
/// output not reached.
#[inline(always)]
fn held<const N: usize>(cols: &[f32], stride: usize, x: &[f32], y: &mut [f32], mut at: usize) -> usize {
    while at + N <= y.len() {
        let mut s: [f32; N] = y[at..at + N].try_into().unwrap();
        for (c, v) in cols[at..].chunks(stride).zip(x) {
            let c: &[f32; N] = c[..N].try_into().unwrap();
            for o in 0..N {
                s[o] += c[o] * v;
            }
        }
        y[at..at + N].copy_from_slice(&s);
        at += N;
    }
    at
}

/// The same loop compiled for eight lanes. Rust never fuses a multiply and an add, so the bits are the same.
#[cfg(target_arch = "x86_64")]
#[target_feature(enable = "avx")]
unsafe fn columns_avx(cols: &[f32], stride: usize, x: &[f32], y: &mut [f32]) {
    columns(cols, stride, x, y)
}

struct Norm {
    w: Vec<f32>,
    b: Vec<f32>,
}

impl Norm {
    /// The norm of each row of `xs`.
    fn apply(&self, xs: &[f32]) -> Vec<f32> {
        xs.chunks_exact(D).flat_map(|x| ln(x, &self.w, &self.b)).collect()
    }
}

struct Block {
    ln1: Norm,
    qkv: Map,
    attn_proj: Map,
    ln2: Norm,
    fc: Map,
    mlp_proj: Map,
}

/// A chart file's `k` orthonormal rows of 192. The file's last row, the chart's own mean, takes no part in a removal.
pub struct Chart {
    q: Vec<f64>,
}

impl Chart {
    /// The sheet's chart file: `k + 1` rows of 192 f64, little-endian, no header. Refused unless every number is finite,
    /// `k <= 192` and the rows are orthonormal to 1e-9.
    pub fn from_bytes(bytes: &[u8]) -> Result<Chart, String> {
        if bytes.is_empty() || bytes.len() % (8 * D) != 0 || bytes.len() > 8 * D * (D + 1) {
            return Err(format!("a chart file holds k + 1 rows of {D} f64, k <= {D}: got {} bytes", bytes.len()));
        }
        let mut q = doubles(bytes);
        if q.iter().any(|v| !v.is_finite()) {
            return Err("a number of the chart is not finite".into());
        }
        q.truncate(q.len() - D);
        for (i, a) in q.chunks_exact(D).enumerate() {
            for (j, b) in q.chunks_exact(D).enumerate().take(i + 1) {
                let dot: f64 = a.iter().zip(b).map(|(a, b)| a * b).sum();
                if (dot - if i == j { 1.0 } else { 0.0 }).abs() > 1e-9 {
                    return Err(format!("rows {i} and {j} of the chart are not orthonormal: their product is {dot}"));
                }
            }
        }
        Ok(Chart { q })
    }

    pub fn k(&self) -> usize {
        self.q.len() / D
    }

    /// `x <- x - sum_i Q[i] c_i`, `c_i = sum_a Q[i][a] (x[a] - mean[a])`: the chart's coordinates become the mean's and
    /// the other directions stay. Formed in f64 and rounded once. With no row no bit changes.
    pub fn remove(&self, x: &mut [f32], mean: &[f64]) {
        if self.k() == 0 {
            return;
        }
        let off: Vec<f64> = x.iter().zip(mean).map(|(a, m)| *a as f64 - m).collect();
        let mut taken = [0f64; D];
        for row in self.q.chunks_exact(D) {
            let c: f64 = row.iter().zip(&off).map(|(q, d)| q * d).sum();
            taken.iter_mut().zip(row).for_each(|(t, q)| *t += q * c);
        }
        x.iter_mut().zip(taken).for_each(|(a, t)| *a = (*a as f64 - t) as f32);
    }

    /// The removal at every position of a window, each with its own row of the position means.
    pub fn remove_all(&self, x: &mut [f32], means: &[f64]) {
        assert_eq!(means.len(), CTX * D);
        x.chunks_exact_mut(D).zip(means.chunks_exact(D)).for_each(|(row, m)| self.remove(row, m));
    }
}

/// The sheet's position-mean file: 256 rows of 192 f64.
pub fn position_means(bytes: &[u8]) -> Result<Vec<f64>, String> {
    let m = doubles(bytes);
    if bytes.len() != 8 * CTX * D || m.iter().any(|v| !v.is_finite()) {
        return Err(format!("a position-mean file holds {CTX} rows of {D} finite f64: got {} bytes", bytes.len()));
    }
    Ok(m)
}

/// One window's forward, `len` positions.
pub struct Run {
    pub len: usize,
    /// [`STAGES`] stages of `len x 192`. At the stage of a removal this is the stream after the removal.
    pub states: Vec<Vec<f32>>,
    /// `len x 256`: natural log-probabilities of the next byte.
    pub logp: Vec<f32>,
}

pub struct Model {
    wte: Vec<f32>,
    wpe: Vec<f32>,
    blocks: Vec<Block>,
    ln_f: Norm,
    head: Map,
}

fn doubles(bytes: &[u8]) -> Vec<f64> {
    bytes.chunks_exact(8).map(|c| f64::from_le_bytes(c.try_into().unwrap())).collect()
}

fn floats(bytes: &[u8]) -> Vec<f32> {
    bytes.chunks_exact(4).map(|c| f32::from_le_bytes(c.try_into().unwrap())).collect()
}

impl Model {
    /// Builds the model from a source of tensors by name and shape, in the weights file's names, rows first.
    pub fn from_tensors(mut get: impl FnMut(&str, &[usize]) -> Result<Vec<f32>, String>) -> Result<Model, String> {
        let mut take = |name: &str, shape: &[usize]| -> Result<Vec<f32>, String> {
            let v = get(name, shape)?;
            if v.len() != shape.iter().product::<usize>() {
                return Err(format!("{name}: {} numbers for the shape {shape:?}", v.len()));
            }
            if v.iter().any(|x| !x.is_finite()) {
                return Err(format!("{name}: a number is not finite"));
            }
            Ok(v)
        };
        let mut blocks = Vec::new();
        for l in 0..NL {
            let mut t = |name: &str, shape: &[usize]| take(&format!("blocks.{l}.{name}"), shape);
            blocks.push(Block {
                ln1: Norm { w: t("ln1.weight", &[D])?, b: t("ln1.bias", &[D])? },
                qkv: Map::new(&t("attn.qkv.weight", &[3 * D, D])?, 3 * D, D),
                attn_proj: Map::new(&t("attn.proj.weight", &[D, D])?, D, D),
                ln2: Norm { w: t("ln2.weight", &[D])?, b: t("ln2.bias", &[D])? },
                fc: Map::new(&t("mlp.fc.weight", &[FF, D])?, FF, D),
                mlp_proj: Map::new(&t("mlp.proj.weight", &[D, FF])?, D, FF),
            });
        }
        let ln_f = Norm { w: take("ln_f.weight", &[D])?, b: take("ln_f.bias", &[D])? };
        let wte = take("wte.weight", &[VOC, D])?;
        let wpe = take("wpe.weight", &[CTX, D])?;
        let head = take("head.weight", &[VOC, D])?;
        if head.iter().zip(&wte).any(|(a, b)| a.to_bits() != b.to_bits()) {
            return Err("the output table is not the byte embedding: the model's output is tied".into());
        }
        Ok(Model { head: Map::new(&head, VOC, D), wte, wpe, blocks, ln_f })
    }

    /// Reads a safetensors file's bytes: an 8-byte length, a JSON header, the tensors.
    pub fn from_safetensors(bytes: &[u8]) -> Result<Model, String> {
        let head = bytes.get(..8).ok_or("no header length")?;
        let n = usize::try_from(u64::from_le_bytes(head.try_into().unwrap())).map_err(|e| e.to_string())?;
        let end = n.checked_add(8).ok_or("the header's length overflows")?;
        let text = std::str::from_utf8(bytes.get(8..end).ok_or("the header is cut short")?).map_err(|e| e.to_string())?;
        // no name in this file holds a blank, so the header can be read with its blanks taken out
        let text: String = text.chars().filter(|c| !c.is_whitespace()).collect();
        let data = &bytes[end..];
        let count = text.matches("\"dtype\":\"F32\"").count();
        if count != TENSORS || text.matches("\"dtype\":").count() != TENSORS {
            return Err(format!("the file holds {count} F32 tensors, not {TENSORS} and no other"));
        }
        let list = |body: &str, key: &str| -> Option<Vec<usize>> {
            let rest = body.split_once(&format!("\"{key}\":["))?.1;
            rest.split_once(']')?.0.split(',').map(|v| v.parse().ok()).collect()
        };
        Model::from_tensors(|name, shape| {
            let body = text.split_once(&format!("\"{name}\":{{")).and_then(|r| r.1.split_once('}')).ok_or(format!("{name}: not in the file"))?.0;
            if list(body, "shape").as_deref() != Some(shape) {
                return Err(format!("{name}: its shape is not {shape:?}"));
            }
            match list(body, "data_offsets").as_deref() {
                Some(&[a, b]) if a <= b && b - a == 4 * shape.iter().product::<usize>() => {
                    data.get(a..b).map(floats).ok_or(format!("{name}: its bytes are past the file's end"))
                }
                _ => Err(format!("{name}: its offsets do not hold its shape")),
            }
        })
    }

    /// The forward over a window of 1 to 256 bytes; with a chart taken out of the stream at a stage, by the position means.
    pub fn forward(&self, bytes: &[u8], removal: Option<(&Chart, &[f64], usize)>) -> Run {
        assert!(removal.map_or(true, |r| r.2 < STAGES), "a stage is 0 to {}", STAGES - 1);
        let mut states = Vec::with_capacity(STAGES);
        let mut x = self.embed(bytes);
        for stage in 0..STAGES {
            self.write(stage, &mut x);
            if let Some((chart, means, _)) = removal.filter(|r| r.2 == stage) {
                chart.remove_all(&mut x, means);
            }
            states.push(x.clone());
        }
        Run { len: bytes.len(), states, logp: self.log_probabilities(&x) }
    }

    /// The position table as the sheet's table file: 256 rows of 192 f32, little-endian, no header.
    pub fn position_table(&self) -> Vec<u8> {
        self.wpe.iter().flat_map(|v| v.to_le_bytes()).collect()
    }

    /// Stage 0 of a window.
    pub fn embed(&self, bytes: &[u8]) -> Vec<f32> {
        assert!((1..=CTX).contains(&bytes.len()), "a window is 1 to {CTX} bytes: got {}", bytes.len());
        let row = |(t, b): (usize, &u8)| {
            let (e, p) = (&self.wte[*b as usize * D..][..D], &self.wpe[t * D..][..D]);
            e.iter().zip(p).map(|(a, b)| a + b)
        };
        bytes.iter().enumerate().flat_map(row).collect()
    }

    /// Takes a window's stream from stage `stage - 1` to stage `stage`; stage 0 is where it stands.
    pub fn write(&self, stage: usize, x: &mut [f32]) {
        match stage {
            0 => {}
            s if s % 2 == 1 => self.blocks[s / 2].attention(x),
            s => self.blocks[s / 2 - 1].feed_forward(x),
        }
    }

    /// The log-probabilities of a window whose stream stands at `stage`.
    pub fn resume(&self, stage: usize, mut x: Vec<f32>) -> Vec<f32> {
        (stage + 1..STAGES).for_each(|s| self.write(s, &mut x));
        self.log_probabilities(&x)
    }

    fn log_probabilities(&self, x: &[f32]) -> Vec<f32> {
        let mut logp = Vec::with_capacity(x.len() / D * VOC);
        for lg in self.head.apply(&self.ln_f.apply(x)).chunks_exact(VOC) {
            let mx = lg.iter().fold(f64::NEG_INFINITY, |m, v| m.max(*v as f64));
            let z = mx + lg.iter().map(|v| (*v as f64 - mx).exp()).sum::<f64>().ln();
            logp.extend(lg.iter().map(|v| (*v as f64 - z) as f32));
        }
        logp
    }
}

impl Block {
    fn attention(&self, x: &mut [f32]) {
        let len = x.len() / D;
        let sc = 1.0 / (HD as f32).sqrt();
        let qkv = self.qkv.apply(&self.ln1.apply(x));
        // key coordinate `i` of position `s` at `keys[i * len + s]`: a query meets every position's key at once
        let (mut keys, mut out) = (vec![0f32; x.len()], vec![0f32; x.len()]);
        for (t, row) in qkv.chunks_exact(3 * D).enumerate() {
            (0..D).for_each(|i| keys[i * len + t] = row[D + i]);
            for h in 0..NH {
                let mut a = vec![0f32; t + 1];
                add_columns(&keys[h * HD * len..], len, &row[h * HD..][..HD], &mut a);
                a.iter_mut().for_each(|v| *v *= sc);
                let mx = a.iter().fold(f32::NEG_INFINITY, |m, v| m.max(*v));
                a.iter_mut().for_each(|v| *v = exp_(*v - mx));
                let z: f32 = a.iter().sum();
                a.iter_mut().for_each(|v| *v /= z);
                add_columns(&qkv[2 * D + h * HD..], 3 * D, &a, &mut out[t * D + h * HD..][..HD]);
            }
        }
        add(x, &self.attn_proj.apply(&out));
    }

    fn feed_forward(&self, x: &mut [f32]) {
        let mut h = self.fc.apply(&self.ln2.apply(x));
        h.iter_mut().for_each(|a| *a = gelu(*a));
        add(x, &self.mlp_proj.apply(&h));
    }
}

fn add(x: &mut [f32], w: &[f32]) {
    x.iter_mut().zip(w).for_each(|(a, b)| *a += b);
}

/// `f(0) .. f(n - 1)` on `threads` threads (1 to 4), returned in order: the count of threads changes no value.
pub fn in_order<T: Send>(n: usize, threads: usize, f: impl Fn(usize) -> T + Sync) -> Vec<T> {
    let next = AtomicUsize::new(0);
    let mut all: Vec<(usize, T)> = std::thread::scope(|s| {
        let work = || {
            let mut mine = Vec::new();
            loop {
                let i = next.fetch_add(1, Ordering::Relaxed);
                if i >= n {
                    return mine;
                }
                mine.push((i, f(i)));
            }
        };
        let hands: Vec<_> = (0..threads.clamp(1, 4)).map(|_| s.spawn(work)).collect();
        hands.into_iter().flat_map(|h| h.join().expect("a thread of the forward ended early")).collect()
    });
    all.sort_by_key(|r| r.0);
    all.into_iter().map(|r| r.1).collect()
}

/// CAL-1's score: the mean of `-log2 p(true byte)` over its positions. One causal window serves 16 consecutive
/// positions; it ends at the last of them, is at most 256 bytes with that byte, and starts inside the region.
pub fn score(model: &Model, text: &[u8], threads: usize) -> Result<f64, String> {
    if text.len() != cal1::REGION.1 {
        return Err(format!("the text is {} bytes, not {}", text.len(), cal1::REGION.1));
    }
    let position = |n: usize| cal1::FIRST + cal1::STRIDE * n;
    let bits = in_order(cal1::POSITIONS.div_ceil(cal1::PER_WINDOW), threads, |w| {
        let of = w * cal1::PER_WINDOW..((w + 1) * cal1::PER_WINDOW).min(cal1::POSITIONS);
        let last = position(of.end - 1);
        let start = cal1::REGION.0.max(last + 1 - CTX);
        let logp = model.resume(0, model.embed(&text[start..last]));
        let bits = |p: usize| -(logp[(p - start - 1) * VOC + text[p] as usize] as f64) / LN_2;
        of.map(|n| bits(position(n))).collect::<Vec<f64>>()
    });
    let bits: Vec<f64> = bits.into_iter().flatten().collect();
    assert_eq!(bits.len(), cal1::POSITIONS);
    Ok(bits.iter().sum::<f64>() / bits.len() as f64)
}

// ------------------------------------------------------------------------------------- the control model DS

/// Tensors by name, each with its shape, in the order the weights file keeps them.
pub type Tensors = BTreeMap<String, (Vec<usize>, Vec<f32>)>;

/// `SEED_GW`, the seed of lane GW's synthetic cores and of the control model.
pub use crate::goldworm::SEED_GW;

/// DS: v6's shape with every weight drawn, by lane GW's rule at the dense tensor index (KEY-BEAT-1's stake, section 4).
/// For tensor `k` and element `i`, `u = f32(at(SEED_GW, (k << 32) | i) >> 40) * 2^-23 - 1`; the entry is `u * 2^-2` in
/// `wte` and `wpe`, `u * 2^-3` in the four maps of a block, `u * 2^-5` in a norm's bias and `1 + u * 2^-3` in its weight.
/// The index: `wte`, `wpe`, `ln_f` (weight, bias), then for each block `ln1`, `qkv`, `proj`, `ln2`, `fc`, `proj`.
pub fn control() -> Tensors {
    let mut names: Vec<String> = ["wte.weight", "wpe.weight", "ln_f.weight", "ln_f.bias"].map(String::from).into();
    for l in 0..NL {
        let of = ["ln1.weight", "ln1.bias", "attn.qkv.weight", "attn.proj.weight", "ln2.weight", "ln2.bias", "mlp.fc.weight", "mlp.proj.weight"];
        names.extend(of.map(|n| format!("blocks.{l}.{n}")));
    }
    let mut t = Tensors::new();
    for (k, name) in names.into_iter().enumerate() {
        let norm = name.contains("ln");
        let shape = match name.rsplit_once("blocks.").map_or(name.as_str(), |r| &r.1[2..]) {
            "wte.weight" => vec![VOC, D],
            "wpe.weight" => vec![CTX, D],
            "attn.qkv.weight" => vec![3 * D, D],
            "attn.proj.weight" => vec![D, D],
            "mlp.fc.weight" => vec![FF, D],
            "mlp.proj.weight" => vec![D, FF],
            _ => vec![D],
        };
        let draw = |i: usize| {
            let u = (at(SEED_GW, ((k as u64) << 32) | i as u64) >> 40) as f32 * (1.0 / 8_388_608.0) - 1.0;
            match (norm, name.ends_with("bias"), k) {
                (true, true, _) => u * 0.03125,
                (true, false, _) => 1.0 + u * 0.125,
                (false, _, 0 | 1) => u * 0.25,
                _ => u * 0.125,
            }
        };
        let values = (0..shape.iter().product()).map(draw).collect();
        t.insert(name, (shape, values));
    }
    t.insert("head.weight".into(), t["wte.weight"].clone());
    t
}

/// A safetensors file of F32 tensors, laid out as v6's own: names in byte order, the header padded with blanks to 8.
pub fn safetensors(t: &Tensors) -> Vec<u8> {
    let (mut head, mut data) = (Vec::new(), Vec::new());
    for (name, (shape, values)) in t {
        let from = data.len();
        data.extend(values.iter().flat_map(|v| v.to_le_bytes()));
        let shape: Vec<String> = shape.iter().map(|n| n.to_string()).collect();
        head.push(format!("\"{name}\":{{\"dtype\":\"F32\",\"shape\":[{}],\"data_offsets\":[{from},{}]}}", shape.join(","), data.len()));
    }
    let mut head = format!("{{{}}}", head.join(","));
    while head.len() % 8 != 0 {
        head.push(' ');
    }
    [&(head.len() as u64).to_le_bytes()[..], head.as_bytes(), &data].concat()
}

// ------------------------------------------------------------------------------------------- the sheet's sets

pub fn stage_file(set: &Path, stage: usize) -> PathBuf {
    set.join(format!("stage_{stage:02}.f32"))
}

pub fn logp_file(set: &Path) -> PathBuf {
    set.join("logp.f32")
}

fn named(path: &Path) -> impl Fn(std::io::Error) -> String + '_ {
    move |e| format!("{}: {e}", path.display())
}

/// The bytes of window `w` and the byte after it.
fn window(text: &[u8], w: usize) -> Result<&[u8], String> {
    let s = window_start(w);
    text.get(s..s + CTX + 1).ok_or(format!("window {w} is past the text's end"))
}

/// A file of whole windows, written in any order under a name of its own and named when it is whole.
struct Part {
    file: File,
    path: PathBuf,
    each: usize,
}

impl Part {
    fn new(path: PathBuf, each: usize, n: usize) -> Result<Part, String> {
        let part = path.with_extension("part");
        let file = File::create(&part).map_err(named(&part))?;
        file.set_len((each * n) as u64).map_err(named(&part))?;
        Ok(Part { file, path, each })
    }

    fn put(&self, w: usize, values: &[f32]) -> Result<(), String> {
        let bytes: Vec<u8> = values.iter().flat_map(|v| v.to_le_bytes()).collect();
        assert_eq!(bytes.len(), self.each);
        self.file.write_all_at(&bytes, (w * self.each) as u64).map_err(named(&self.path))
    }

    fn done(self) -> Result<(), String> {
        std::fs::rename(self.path.with_extension("part"), &self.path).map_err(named(&self.path))
    }
}

/// A file of whole windows, read one window at a time.
struct Windows {
    file: File,
    path: PathBuf,
    each: usize,
    n: usize,
}

impl Windows {
    /// `None` when there is no such file.
    fn open(path: PathBuf, each: usize) -> Result<Option<Windows>, String> {
        let file = match File::open(&path) {
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
            f => f.map_err(named(&path))?,
        };
        let size = file.metadata().map_err(named(&path))?.len() as usize;
        if size == 0 || size % (each * 32) != 0 {
            return Err(format!("{}: {size} bytes are not a multiple of 32 windows of {each}", path.display()));
        }
        Ok(Some(Windows { file, path, each, n: size / each }))
    }

    fn get(&self, w: usize) -> Result<Vec<f32>, String> {
        let mut b = vec![0u8; self.each];
        self.file.read_exact_at(&mut b, (w * self.each) as u64).map_err(named(&self.path))?;
        Ok(floats(&b))
    }
}

/// Writes a set of `n` windows, `n` a multiple of 32: the stage files asked for and, when `logp`, the log-probability
/// file. The forward stops at the last stage asked for when `logp` is not.
pub fn write_set(model: &Model, text: &[u8], set: &Path, n: usize, stages: &[usize], logp: bool, threads: usize) -> Result<(), String> {
    if n == 0 || n % 32 != 0 || n > WINDOWS {
        return Err(format!("a set holds a multiple of 32 windows, at most {WINDOWS}: got {n}"));
    }
    if stages.iter().any(|s| *s >= STAGES) || (stages.is_empty() && !logp) {
        return Err(format!("the stages to write are 0 to {}", STAGES - 1));
    }
    std::fs::create_dir_all(set).map_err(named(set))?;
    let files = stages.iter().map(|s| Ok((*s, Part::new(stage_file(set, *s), STATE_BYTES, n)?))).collect::<Result<BTreeMap<_, _>, String>>()?;
    let last = if logp { Some(Part::new(logp_file(set), LOGP_BYTES, n)?) } else { None };
    let end = if logp { STAGES } else { stages.iter().max().map_or(0, |s| s + 1) };
    let each = in_order(n, threads, |w| -> Result<(), String> {
        let mut x = model.embed(&window(text, w)?[..CTX]);
        for stage in 0..end {
            model.write(stage, &mut x);
            if let Some(f) = files.get(&stage) {
                f.put(w, &x)?;
            }
        }
        last.as_ref().map_or(Ok(()), |f| f.put(w, &model.log_probabilities(&x)))
    });
    each.into_iter().collect::<Result<(), String>>()?;
    files.into_values().chain(last).try_for_each(Part::done)
}

/// What a removal read: bits a character by the sheet's section 7.4, over the windows asked for.
pub struct Removed {
    /// Whether each forward began at the set's stage file.
    pub resumed: bool,
    pub windows: Range<usize>,
    pub base: f64,
    pub bits: Vec<f64>,
}

/// Takes each chart out of the stream at `stage` and runs the forward on, over the windows `range` of a set (by default
/// the read's half). The stream comes from the set's stage file when it is there and from one forward a window when it is
/// not. With `out`, each chart's log-probability file is written there as `<name>.logp.f32` at the set's own size: a window
/// outside `range` is left as zeros.
///
/// Refused when the files are not this model's on this text (the first window of `range` is run whole and compared by
/// bits) or when the position means are not this stage file's (the last position's row is formed again).
#[allow(clippy::too_many_arguments)]
pub fn remove(
    model: &Model, text: &[u8], set: &Path, stage: usize, means: &[f64], charts: &[(String, Chart)],
    range: Option<Range<usize>>, out: Option<&Path>, threads: usize,
) -> Result<Removed, String> {
    if stage >= STAGES || means.len() != CTX * D {
        return Err(format!("a stage is 0 to {} and the position means are {CTX} rows of {D}", STAGES - 1));
    }
    let states = Windows::open(stage_file(set, stage), STATE_BYTES)?;
    let logp = Windows::open(logp_file(set), LOGP_BYTES)?;
    let n = match (&states, &logp) {
        (Some(a), Some(b)) if a.n != b.n => return Err(format!("the set's files hold {} and {} windows", a.n, b.n)),
        (Some(a), _) | (None, Some(a)) => a.n,
        _ => return Err(format!("{}: neither the stage's file nor logp.f32 is there", set.display())),
    };
    // the reader finds a chart's line by its name
    let mut names: Vec<&str> = charts.iter().map(|c| c.0.as_str()).collect();
    names.sort();
    if names.windows(2).any(|p| p[0] == p[1]) || names.iter().any(|n| n.contains(|c: char| c == '"' || c == '\\' || c.is_control())) {
        return Err("two charts have one name, or a name holds a quote, a backslash or a control character".into());
    }
    let range = range.unwrap_or(n / 2..n);
    if range.is_empty() || range.end > n {
        return Err(format!("the windows {range:?} are not among the set's {n}"));
    }
    let run = model.forward(&window(text, range.start)?[..CTX], None);
    for (file, own) in [(&states, &run.states[stage]), (&logp, &run.logp)] {
        if let Some(f) = file {
            if !f.get(range.start)?.iter().zip(own).all(|(a, b)| a.to_bits() == b.to_bits()) {
                return Err(format!("{}: not this model's on this text at window {}", f.path.display(), range.start));
            }
        }
    }
    if let Some(f) = &states {
        let at = CTX - 1;
        let mut sum = [0f64; D];
        for w in 0..n / 2 {
            sum.iter_mut().zip(&f.get(w)?[at * D..]).for_each(|(s, x)| *s += *x as f64);
        }
        if sum.iter().zip(&means[at * D..]).any(|(s, m)| (s / (n / 2) as f64).to_bits() != m.to_bits()) {
            return Err(format!("the position means are not those of {}", f.path.display()));
        }
    }
    let mut files = Vec::new();
    if let Some(dir) = out {
        std::fs::create_dir_all(dir).map_err(named(dir))?;
        files = charts.iter().map(|(name, _)| Part::new(dir.join(format!("{name}.logp.f32")), LOGP_BYTES, n)).collect::<Result<_, _>>()?;
    }
    let sums = in_order(range.len(), threads, |i| -> Result<Vec<f64>, String> {
        let w = range.start + i;
        let bytes = window(text, w)?;
        let x = match &states {
            Some(f) => f.get(w)?,
            None => {
                let mut x = model.embed(&bytes[..CTX]);
                (0..=stage).for_each(|s| model.write(s, &mut x));
                x
            }
        };
        let term = |lp: &[f32]| (0..CTX - 1).map(|t| -(lp[t * VOC + bytes[t + 1] as usize] as f64)).fold(0.0, |s, v| s + v);
        let mut row = vec![term(&model.resume(stage, x.clone()))];
        for (c, (_, chart)) in charts.iter().enumerate() {
            let mut y = x.clone();
            chart.remove_all(&mut y, means);
            let lp = model.resume(stage, y);
            row.push(term(&lp));
            if let Some(f) = files.get(c) {
                f.put(w, &lp)?;
            }
        }
        Ok(row)
    });
    let sums = sums.into_iter().collect::<Result<Vec<_>, _>>()?;
    files.into_iter().try_for_each(Part::done)?;
    let total = |c: usize| sums.iter().fold(0.0, |s, row| s + row[c]) / (range.len() * (CTX - 1)) as f64 / LN_2;
    Ok(Removed { resumed: states.is_some(), windows: range.clone(), base: total(0), bits: (1..=charts.len()).map(total).collect() })
}

/// A real as the sheet's lines hold one: `d` is JavaScript's `String(v)`, `x` the 16 hexadecimal digits of its bits.
pub fn real(v: f64) -> String {
    let d = match v.abs() {
        _ if v.is_nan() => "\"NaN\"".into(),
        a if a.is_infinite() => format!("\"{}Infinity\"", if v < 0.0 { "-" } else { "" }),
        0.0 => "0".into(),
        a if a >= 1e21 => format!("{v:e}").replace('e', "e+"),
        a if a < 1e-6 => format!("{v:e}"),
        _ => format!("{v}"),
    };
    format!("{{\"d\":{d},\"x\":\"{:016x}\"}}", v.to_bits())
}

/// The sheet's removal lines (section 2) but the summary: the base's, then each chart's in the order given, with the
/// sha256 of its file.
pub fn removal_lines(stage: usize, charts: &[(String, Chart)], sha256: &[String], r: &Removed) -> String {
    let mut lines = format!("{{\"cmd\":\"remove\",\"kind\":\"base\",\"stage\":{stage},\"bits\":{}}}\n", real(r.base));
    for (((name, chart), bits), sha) in charts.iter().zip(&r.bits).zip(sha256) {
        lines += &format!(
            "{{\"cmd\":\"remove\",\"kind\":\"chart\",\"stage\":{stage},\"name\":\"{name}\",\"k\":{},\"bits\":{},\"rise\":{},\"sha256\":\"{sha}\"}}\n",
            chart.k(), real(*bits), real(bits - r.base)
        );
    }
    lines
}
