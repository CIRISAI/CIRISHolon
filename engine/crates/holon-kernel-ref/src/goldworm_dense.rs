//! GoldWorm v6's dense forward in f32: the reasoning tier's reference, off the kernel
//! (`engine/kernel/briefs/REASON.md`, part 4.1). Six blocks of width 192, four heads of 48, a context of 256 bytes,
//! the output table tied to the byte embedding. It is accepted on its score under CAL-1's protocol, not on its bits.
//!
//! The norm, the exponential, GELU (its tanh form) and the attention scores are the vendored trace engine's
//! functions. A stored map is applied by columns ([`Map::apply`]): every output adds its products from `+0.0` in
//! index order, so its bits are `sum_dot`'s and the compiler can take several outputs at once.
//!
//! **Stages.** Stage 0 is the embedding (byte row plus position row). Stage `2 l + 1` is the stream after block `l`'s
//! attention write and stage `2 l + 2` the stream after its feed-forward write, so stage 12 is what the last norm reads.

use std::sync::atomic::{AtomicUsize, Ordering};
use trace_engine::{exp_, gelu, ln, sum_dot, CTX, D, FF, HD, NH, NL, VOC};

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

/// First byte of window `j` of the build's own windows (256 bytes each, 4,096 of them).
pub fn window_start(j: usize) -> usize {
    cal1::REGION.0 + 410 * j
}

/// A stored matrix `out x inp`, kept by columns.
struct Map {
    out: usize,
    cols: Vec<f32>,
}

impl Map {
    fn new(rows: &[f32], out: usize, inp: usize) -> Map {
        assert!(rows.len() == out * inp && inp % 8 == 0);
        let mut cols = vec![0f32; out * inp];
        for o in 0..out {
            for i in 0..inp {
                cols[i * out + o] = rows[o * inp + i];
            }
        }
        Map { out, cols }
    }

    fn apply(&self, x: &[f32]) -> Vec<f32> {
        let n = self.out;
        assert_eq!(x.len() * n, self.cols.len());
        let mut y = vec![0f32; n];
        #[cfg(target_arch = "x86_64")]
        if std::arch::is_x86_feature_detected!("avx") {
            // SAFETY: the processor has AVX, checked on the line above.
            unsafe { columns_avx(&self.cols, x, &mut y) };
            return y;
        }
        columns(&self.cols, x, &mut y);
        y
    }
}

/// `y[o] = ((y[o] + c_0[o] x_0) + c_1[o] x_1) + ...`, eight columns a pass, the order of the inputs kept. Every map
/// here has 192 or 768 inputs.
#[inline(always)]
fn columns(cols: &[f32], x: &[f32], y: &mut [f32]) {
    let n = y.len();
    for (cols, x) in cols.chunks_exact(8 * n).zip(x.chunks_exact(8)) {
        let c: [&[f32]; 8] = std::array::from_fn(|j| &cols[j * n..][..n]);
        for o in 0..n {
            let mut s = y[o];
            for j in 0..8 {
                s += c[j][o] * x[j];
            }
            y[o] = s;
        }
    }
}

/// The same loop compiled for eight lanes. Rust never fuses a multiply and an add, so the bits are the same.
#[cfg(target_arch = "x86_64")]
#[target_feature(enable = "avx")]
unsafe fn columns_avx(cols: &[f32], x: &[f32], y: &mut [f32]) {
    columns(cols, x, y)
}

struct Norm {
    w: Vec<f32>,
    b: Vec<f32>,
}

impl Norm {
    fn apply(&self, x: &[f32]) -> Vec<f32> {
        ln(x, &self.w, &self.b)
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

/// A linear chart of the stream: `k` orthonormal rows of 192 and a mean.
pub struct Chart {
    q: Vec<f32>,
    mu: Vec<f32>,
}

impl Chart {
    /// Refused unless the rows are whole, finite, at most 192 and orthonormal to 1e-4.
    pub fn new(q: Vec<f32>, mu: Vec<f32>) -> Result<Chart, String> {
        if q.len() % D != 0 || q.len() > D * D || mu.len() != D {
            return Err(format!("a chart is k x {D} numbers with k <= {D} and a mean of {D}: got {} and {}", q.len(), mu.len()));
        }
        if q.iter().chain(&mu).any(|v| !v.is_finite()) {
            return Err("a number of the chart is not finite".into());
        }
        let row = |i: usize| &q[i * D..(i + 1) * D];
        for i in 0..q.len() / D {
            for j in 0..=i {
                let dot: f64 = row(i).iter().zip(row(j)).map(|(a, b)| *a as f64 * *b as f64).sum();
                if (dot - if i == j { 1.0 } else { 0.0 }).abs() > 1e-4 {
                    return Err(format!("rows {i} and {j} of the chart are not orthonormal: their product is {dot}"));
                }
            }
        }
        Ok(Chart { q, mu })
    }

    /// A chart file: little-endian f32, the `k` rows of 192 and then the mean's 192. `k` is read from the length.
    pub fn from_bytes(bytes: &[u8]) -> Result<Chart, String> {
        if bytes.len() % (4 * D) != 0 || bytes.is_empty() {
            return Err(format!("a chart file holds (k + 1) x {D} f32 numbers: got {} bytes", bytes.len()));
        }
        let mut q = floats(bytes);
        let mu = q.split_off(q.len() - D);
        Chart::new(q, mu)
    }

    pub fn k(&self) -> usize {
        self.q.len() / D
    }

    /// `x <- x - Q^T Q (x - mu)`, formed in f64 and rounded once. No row, no change of a bit.
    pub fn remove(&self, x: &mut [f32]) {
        if self.k() == 0 {
            return;
        }
        let off: Vec<f64> = x.iter().zip(&self.mu).map(|(a, m)| *a as f64 - *m as f64).collect();
        let mut y: Vec<f64> = x.iter().map(|a| *a as f64).collect();
        for row in self.q.chunks_exact(D) {
            let c: f64 = row.iter().zip(&off).map(|(q, d)| *q as f64 * d).sum();
            for (a, q) in y.iter_mut().zip(row) {
                *a -= *q as f64 * c;
            }
        }
        for (a, v) in x.iter_mut().zip(y) {
            *a = v as f32;
        }
    }
}

/// One window's forward, `len` positions.
pub struct Run {
    pub len: usize,
    /// [`STAGES`] stages of `len x 192`. At the stage of a removal this is the stream after the removal.
    pub states: Vec<Vec<f32>>,
    /// `len x 256`: natural log-probabilities of the next byte.
    pub logp: Vec<f32>,
}

impl Run {
    /// `-log2 p(byte)` for the byte that follows position `t`.
    pub fn bits(&self, t: usize, byte: u8) -> f64 {
        -(self.logp[t * VOC + byte as usize] as f64) / std::f64::consts::LN_2
    }
}

pub struct Model {
    wte: Vec<f32>,
    wpe: Vec<f32>,
    blocks: Vec<Block>,
    ln_f: Norm,
    head: Map,
}

fn floats(bytes: &[u8]) -> Vec<f32> {
    bytes.chunks_exact(4).map(|c| f32::from_le_bytes([c[0], c[1], c[2], c[3]])).collect()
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

    /// The forward over a window of 1 to 256 bytes; with a chart taken out of every position's stream at a stage.
    pub fn forward(&self, bytes: &[u8], removal: Option<(&Chart, usize)>) -> Run {
        let len = bytes.len();
        assert!((1..=CTX).contains(&len), "a window is 1 to {CTX} bytes: got {len}");
        assert!(removal.map_or(true, |r| r.1 < STAGES), "a stage is 0 to {}", STAGES - 1);
        let mut x = Vec::with_capacity(len * D);
        for (t, &b) in bytes.iter().enumerate() {
            let (e, p) = (&self.wte[b as usize * D..][..D], &self.wpe[t * D..][..D]);
            x.extend(e.iter().zip(p).map(|(a, b)| a + b));
        }
        let mut states = Vec::with_capacity(STAGES);
        for stage in 0..STAGES {
            if stage > 0 {
                let block = &self.blocks[(stage - 1) / 2];
                if stage % 2 == 1 {
                    block.attention(&mut x);
                } else {
                    block.feed_forward(&mut x);
                }
            }
            if let Some((chart, _)) = removal.filter(|r| r.1 == stage) {
                x.chunks_exact_mut(D).for_each(|row| chart.remove(row));
            }
            states.push(x.clone());
        }
        let mut logp = Vec::with_capacity(len * VOC);
        for row in x.chunks_exact(D) {
            let lg = self.head.apply(&self.ln_f.apply(row));
            let mx = lg.iter().fold(f64::NEG_INFINITY, |m, v| m.max(*v as f64));
            let z = mx + lg.iter().map(|v| (*v as f64 - mx).exp()).sum::<f64>().ln();
            logp.extend(lg.iter().map(|v| (*v as f64 - z) as f32));
        }
        Run { len, states, logp }
    }
}

impl Block {
    fn attention(&self, x: &mut [f32]) {
        let sc = 1.0 / (HD as f32).sqrt();
        let (mut keys, mut vals) = (Vec::with_capacity(x.len()), Vec::with_capacity(x.len()));
        for t in 0..x.len() / D {
            let row = &mut x[t * D..][..D];
            let qkv = self.qkv.apply(&self.ln1.apply(row));
            keys.extend_from_slice(&qkv[D..2 * D]);
            vals.extend_from_slice(&qkv[2 * D..]);
            let mut o = vec![0f32; D];
            for h in 0..NH {
                let at = |s: usize| s * D + h * HD..s * D + (h + 1) * HD;
                let mut a: Vec<f32> = (0..=t).map(|s| sum_dot(&qkv[at(0)], &keys[at(s)]) * sc).collect();
                let mx = a.iter().fold(f32::NEG_INFINITY, |m, v| m.max(*v));
                a.iter_mut().for_each(|v| *v = exp_(*v - mx));
                let z: f32 = a.iter().sum();
                for (s, w) in a.iter().enumerate() {
                    let w = w / z;
                    for (y, v) in o[at(0)].iter_mut().zip(&vals[at(s)]) {
                        *y += w * v;
                    }
                }
            }
            add(row, &self.attn_proj.apply(&o));
        }
    }

    fn feed_forward(&self, x: &mut [f32]) {
        for row in x.chunks_exact_mut(D) {
            let mut h = self.fc.apply(&self.ln2.apply(row));
            h.iter_mut().for_each(|a| *a = gelu(*a));
            add(row, &self.mlp_proj.apply(&h));
        }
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
        let run = model.forward(&text[start..last], None);
        of.map(|n| run.bits(position(n) - start - 1, text[position(n)])).collect::<Vec<f64>>()
    });
    let bits: Vec<f64> = bits.into_iter().flatten().collect();
    assert_eq!(bits.len(), cal1::POSITIONS);
    Ok(bits.iter().sum::<f64>() / bits.len() as f64)
}

/// Mean bits a character over all 256 positions of each of `count` of the build's windows, with a chart removed or
/// not. The last position of a window is scored on the byte that follows the window.
pub fn window_bits(model: &Model, text: &[u8], removal: Option<(&Chart, usize)>, first: usize, count: usize, threads: usize) -> Result<f64, String> {
    if count == 0 || first.checked_add(count).map_or(true, |n| n > 4096) || window_start(first + count - 1) + CTX >= text.len() {
        return Err(format!("windows {first} and {count} on are not among the text's 4,096"));
    }
    let sums = in_order(count, threads, |j| {
        let s = window_start(first + j);
        let run = model.forward(&text[s..s + CTX], removal);
        (0..CTX).map(|t| run.bits(t, text[s + t + 1])).sum::<f64>()
    });
    Ok(sums.iter().sum::<f64>() / (count * CTX) as f64)
}
