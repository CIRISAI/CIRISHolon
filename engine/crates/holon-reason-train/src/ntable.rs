//! R36, KN: tables of counts at 0 to 8 bytes of context, read with back-off (REASON.md part 6.3, row KN).
//!
//! For a context `s` of `c` bytes, `n(s, x)` counts byte `x` after `s`, `n(s)` is their sum and `u(s)` the count of
//! different bytes seen after `s`:
//!
//! ```text
//! p_c(x | s) = (n(s, x) + u(s) p_{c-1}(x | s')) / (n(s) + u(s)),   p_{-1} = 1/256,
//! ```
//!
//! `s'` the nearest `c - 1` bytes, and a context never counted passes `p_{c-1}` on unchanged. This is interpolated
//! Witten-Bell smoothing (Witten and Bell 1991; the name is Chen and Goodman's, 1996): PPM's method-C escape count
//! `u(s)` (Moffat 1990), blended over every length of context without exclusion, after Cleary and Witten's (1984)
//! blending.
//!
//! What a byte costs to read: for each length found, one multiply, two adds and one divide for one byte's
//! probability (at most `c + 1` of each), 256 multiplies and 256 divides for the whole distribution; and for each
//! length a binary search of its keys and one of the context's bytes.
//!
//! What is counted: a list of segments of bytes and a first place `j0`. In a segment, the byte at place `j` is counted
//! after its `l` bytes before for every length `l` with `j - l >= 0` and `j >= j0`: contiguous text has `j0 = 0`, so
//! on `N` bytes the counts at length `l` sum to `N - l`; a training window of 129 bytes has `j0 = 1`, its 128
//! predictions, each counted only with contexts inside the window.
//!
//! What is read: at place `t` of a scoring window (0 to 127, predicting `win[t + 1]`) the table sees `win[..= t]`
//! and no byte before the window's first, so a table of `c` bytes reads `min(c, t + 1)` of them.
//!
//! Arithmetic is f64; counts are u32 (the longest text counted is 19,447,282 bytes) and sums u64.

use crate::data::Text;
use crate::rng::{stream_seed, SplitMix64};
use crate::train::{draw_full, RECIPE, T};

/// The longest context counted.
pub const CMAX: usize = 8;

/// A context's key: its bytes as a big-endian number, the oldest byte the most significant.
#[inline]
pub fn ctx_key(s: &[u8]) -> u64 {
    let mut k = 0u64;
    for &b in s {
        k = (k << 8) | b as u64;
    }
    k
}

/// The counts at one length of context: the contexts in increasing key order, and for context `i` the bytes seen
/// after it in increasing order at `byte[start[i] .. start[i + 1]]` with their counts.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct Level {
    pub ctx: Vec<u64>,
    pub start: Vec<u32>,
    pub total: Vec<u64>,
    pub byte: Vec<u8>,
    pub count: Vec<u32>,
}

impl Level {
    #[inline]
    pub fn find(&self, key: u64) -> Option<usize> {
        self.ctx.binary_search(&key).ok()
    }
    /// `(n(s, x), n(s), u(s))` of context `i`.
    #[inline]
    pub fn get(&self, i: usize, x: u8) -> (u64, u64, u64) {
        let (a, b) = (self.start[i] as usize, self.start[i + 1] as usize);
        let nx = match self.byte[a..b].binary_search(&x) {
            Ok(k) => self.count[a + k] as u64,
            Err(_) => 0,
        };
        (nx, self.total[i], (b - a) as u64)
    }
    pub fn entries(&self) -> usize {
        self.byte.len()
    }
}

/// A table of counts at lengths 0 to `levels.len() - 1`.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct NTable {
    pub levels: Vec<Level>,
}

/// Anything that gives a byte's probability with back-off over at most `c` bytes of context.
pub trait Predict {
    fn order(&self) -> usize;
    /// `p_c(x | hist)` with `c = min(c, order, hist.len())`, reading the last bytes of `hist`.
    fn prob(&self, hist: &[u8], x: u8, c: usize) -> f64;
    /// The 256 values of `p_c(. | hist)`.
    fn dist(&self, hist: &[u8], c: usize, out: &mut [f64; 256]);
}

impl NTable {
    pub fn order(&self) -> usize {
        self.levels.len() - 1
    }
    /// The count of (context, byte) pairs with a nonzero count at lengths 0 to `c`.
    pub fn entries(&self, c: usize) -> usize {
        self.levels[..=c].iter().map(|l| l.entries()).sum()
    }
    /// The table of lengths 0 to `c` alone.
    pub fn upto(&self, c: usize) -> NTable {
        NTable { levels: self.levels[..=c].to_vec() }
    }
}

impl Predict for NTable {
    fn order(&self) -> usize {
        self.levels.len() - 1
    }
    fn prob(&self, hist: &[u8], x: u8, c: usize) -> f64 {
        let c = c.min(self.order()).min(hist.len());
        let mut p = 1.0 / 256.0;
        for l in 0..=c {
            let lev = &self.levels[l];
            if let Some(i) = lev.find(ctx_key(&hist[hist.len() - l..])) {
                let (nx, n, u) = lev.get(i, x);
                p = (nx as f64 + u as f64 * p) / (n as f64 + u as f64);
            }
        }
        p
    }
    fn dist(&self, hist: &[u8], c: usize, out: &mut [f64; 256]) {
        let c = c.min(self.order()).min(hist.len());
        out.fill(1.0 / 256.0);
        for l in 0..=c {
            let lev = &self.levels[l];
            if let Some(i) = lev.find(ctx_key(&hist[hist.len() - l..])) {
                let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                let u = (b - a) as f64;
                let d = lev.total[i] as f64 + u;
                for v in out.iter_mut() {
                    *v = u * *v / d;
                }
                for k in a..b {
                    out[lev.byte[k] as usize] += lev.count[k] as f64 / d;
                }
            }
        }
    }
}

/// Counts every segment from place `j0` at lengths 0 to `cmax` (the module's rule).
pub fn count(segs: &[&[u8]], j0: usize, cmax: usize) -> NTable {
    let mut levels = Vec::with_capacity(cmax + 1);
    for l in 0..=cmax {
        let mut keys: Vec<u128> = Vec::new();
        for s in segs {
            for j in l.max(j0)..s.len() {
                keys.push(((ctx_key(&s[j - l..j]) as u128) << 8) | s[j] as u128);
            }
        }
        keys.sort_unstable();
        let mut lev = Level::default();
        let mut i = 0;
        while i < keys.len() {
            let k = keys[i];
            let mut e = i + 1;
            while e < keys.len() && keys[e] == k {
                e += 1;
            }
            let ctx = (k >> 8) as u64;
            if lev.ctx.last() != Some(&ctx) {
                lev.ctx.push(ctx);
                lev.start.push(lev.byte.len() as u32);
                lev.total.push(0);
            }
            lev.byte.push(k as u8);
            lev.count.push(u32::try_from(e - i).expect("a count fits u32"));
            *lev.total.last_mut().unwrap() += (e - i) as u64;
            i = e;
        }
        lev.start.push(lev.byte.len() as u32);
        levels.push(lev);
    }
    NTable { levels }
}

/// The three ways of counting of row KN.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    /// The first `n` bytes of the training text, contiguous.
    First(usize),
    /// The `16 x steps` windows of 129 bytes the training stream `(seed, "windows")` draws, as
    /// [`crate::table::count_windows`] draws them, each window's 128 predictions.
    Windows { seed: u64, steps: usize },
    /// The whole training text, contiguous.
    Whole,
}

impl Mode {
    pub fn name(&self) -> String {
        match self {
            Mode::First(n) => format!("first {n} bytes"),
            Mode::Windows { seed, steps } => format!("{} windows of seed {seed} in {steps} steps", steps * RECIPE.batch),
            Mode::Whole => "whole file".into(),
        }
    }
}

/// The windows the trainer's sampler draws at `(seed, steps)`.
pub fn drawn_windows(train: &Text, seed: u64, steps: usize) -> Vec<Vec<u8>> {
    let mut rng = SplitMix64(stream_seed(seed, "windows"));
    (0..steps * RECIPE.batch).map(|_| draw_full(train, &mut rng)).collect()
}

/// The table of `mode` on `train`, lengths 0 to `cmax`.
pub fn count_mode(train: &Text, mode: Mode, cmax: usize) -> NTable {
    match mode {
        Mode::First(n) => count(&[&train.bytes[..n]], 0, cmax),
        Mode::Whole => count(&[&train.bytes[..]], 0, cmax),
        Mode::Windows { seed, steps } => {
            let ws = drawn_windows(train, seed, steps);
            let segs: Vec<&[u8]> = ws.iter().map(|w| w.as_slice()).collect();
            count(&segs, 1, cmax)
        }
    }
}

/// The bits of the 128 predictions of the scoring window at `start` of `text`: at place `t` the context is
/// `text[start ..= start + t]`, cut at the window's first byte.
pub fn window_bits<P: Predict>(p: &P, text: &[u8], start: usize, c: usize) -> Vec<f64> {
    (0..T)
        .map(|t| {
            let hist = &text[start..start + t + 1];
            -p.prob(hist, text[start + t + 1], c).log2()
        })
        .collect()
}

/// The mean over a window's 128 predictions.
pub fn mean(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

/// A table counted by `mode` on `train` and read at `c` on the windows of `score` at `starts`: the table and each
/// window's mean bits. Nothing of `score` is counted.
pub fn read(train: &Text, mode: Mode, score: &[u8], starts: &[usize], c: usize) -> (NTable, Vec<f64>) {
    let table = count_mode(train, mode, c);
    let bits = starts.iter().map(|&s| mean(&window_bits(&table, score, s, c))).collect();
    (table, bits)
}

/// The paired difference a window, `a - b`: its mean, the standard error (the sample standard deviation of the
/// differences, denominator `n - 1`, over the square root of `n`) and their ratio.
pub fn paired(a: &[f64], b: &[f64]) -> (f64, f64, f64) {
    assert_eq!(a.len(), b.len());
    let n = a.len() as f64;
    let d: Vec<f64> = a.iter().zip(b).map(|(x, y)| x - y).collect();
    let m = d.iter().sum::<f64>() / n;
    let v = d.iter().map(|x| (x - m) * (x - m)).sum::<f64>() / (n - 1.0);
    let se = v.sqrt() / n.sqrt();
    (m, se, m / se)
}

// ---------------------------------------------------------------------------------------------------------------
// The bars of rows KN and KP, as REASON.md part 6.3 writes them.

/// The training budget of a 1,500-step run: `RECIPE.steps x RECIPE.batch` windows of `T` predictions, 3,072,000.
pub const FIRST: usize = 3_072_000;
/// KN's bar is read on the table at this many bytes of context, counted on the first [`FIRST`] bytes.
pub const BAR_CONTEXT: usize = 5;
/// The bar's multiple of the standard error of the paired difference a window.
pub const BAR_RATIO: f64 = 3.0;

/// Whether a table counted by `mode` and read at `c` bytes of context is the cell KN's bar is read on.
pub fn is_kn_bar_cell(mode: Mode, c: usize) -> bool {
    mode == Mode::First(FIRST) && c == BAR_CONTEXT
}

/// A bar of part 6.3 on a paired difference: met when the difference is over zero by more than [`BAR_RATIO`] times
/// its standard error.
pub fn verdict(m: f64, ratio: f64) -> &'static str {
    if m > 0.0 && ratio > BAR_RATIO {
        "MET"
    } else {
        "MISSED"
    }
}

/// KN's bar: the arm's bits less the table's, window by window (the order of the brief), its mean, standard error,
/// ratio and verdict.
pub fn kn_bar(arm: &[f64], table: &[f64]) -> (f64, f64, f64, &'static str) {
    let (m, se, r) = paired(arm, table);
    (m, se, r, verdict(m, r))
}

/// A second draw of `n` scoring windows of `T + 1` bytes from a text of `len` bytes, none overlapping another or any
/// window at `avoid`: starts drawn from `[0, len - T - 2)`, the range of `train::score_starts`, on the stream
/// `(seed, "kn second draw")`, a start whose window meets one already held drawn again. Returned in the order drawn.
pub fn second_draw(len: usize, avoid: &[usize], n: usize, seed: u64) -> Vec<usize> {
    let w = T + 1;
    let mut rng = SplitMix64(stream_seed(seed, "kn second draw"));
    let mut held: Vec<usize> = avoid.to_vec();
    let mut out = Vec::with_capacity(n);
    while out.len() < n {
        let s = rng.below((len - T - 2) as u64) as usize;
        if held.iter().all(|&h| s + w <= h || h + w <= s) {
            held.push(s);
            out.push(s);
        }
    }
    out
}

/// A window's mean bits over the places `lo` to `hi`, both included; place 1 is the window's first prediction.
pub fn band(w: &[f64; T], lo: usize, hi: usize) -> f64 {
    w[lo - 1..hi].iter().sum::<f64>() / (hi - lo + 1) as f64
}

/// A window's gain from far places, `G = m(9..32) - m(65..128)` (row KP).
pub fn gain(w: &[f64; T]) -> f64 {
    band(w, 9, 32) - band(w, 65, 128)
}

/// KP's bar: `G(arm) - G(table)`, window by window, its mean, standard error, ratio and verdict.
pub fn kp_bar(arm: &[[f64; T]], table: &[[f64; T]]) -> (f64, f64, f64, &'static str) {
    let ga: Vec<f64> = arm.iter().map(gain).collect();
    let gt: Vec<f64> = table.iter().map(gain).collect();
    let (m, se, r) = paired(&ga, &gt);
    (m, se, r, verdict(m, r))
}

// ---------------------------------------------------------------------------------------------------------------
// The packed layout.

/// What the layout needs to know of one length.
#[derive(Clone, Copy, Debug, Default)]
pub struct LevelShape {
    pub nctx: usize,
    pub npairs: usize,
    pub max_total: u64,
    pub max_count: u64,
}

/// The width in bytes, 1, 2 or 4, that holds `max`.
pub fn width(max: u64) -> usize {
    if max < 1 << 8 {
        1
    } else if max < 1 << 16 {
        2
    } else {
        assert!(max < 1 << 32);
        4
    }
}

/// A key's width: 4 bytes for a context of 4 bytes or fewer, 8 above.
pub fn key_width(l: usize) -> usize {
    if l <= 4 {
        4
    } else {
        8
    }
}

/// The file's header comment, ASCII.
pub const LAYOUT: &str = "KNT1: a table of counts with back-off, read with no parsing. All numbers little-endian. \
Bytes 0..4 'KNT1'; 4..8 u32 C, the longest context; 8..12 u32 H, this comment's length; 12..16 u32 D, the directory's \
offset; 16..16+H this comment. At D, for each length l = 0..C, ten u32: nctx, npairs, kw (key width, 4 or 8), tw \
(n(s) width, 1, 2 or 4), cw (count width, 1, 2 or 4), and the offsets of five arrays: keys (nctx keys of kw bytes, a \
context's bytes as a big-endian number, oldest byte most significant, stored as a little-endian u32 or u64, in \
increasing order), start (nctx + 1 u32: context i's bytes are pairs start[i] .. start[i+1], so u(s) = start[i+1] - \
start[i]), total (nctx n(s) of tw bytes), bytes (npairs u8, increasing within a context) and counts (npairs n(s, x) \
of cw bytes). Every array starts on a multiple of 8. A lookup of context s of length l: binary search of s's key in \
level l's keys; then binary search of x in its bytes. p = 1/256, then for l = 0..min(C, bytes seen): if s is found, \
p = (n(s, x) + u(s) p) / (n(s) + u(s)).";

fn pad8(x: usize) -> usize {
    (x + 7) & !7
}

/// The directory entries (ten u32 a length) and the file's size, from the shapes.
pub fn layout(shapes: &[LevelShape]) -> (Vec<[u32; 10]>, usize) {
    let h = LAYOUT.len();
    let d = pad8(16 + h);
    let mut off = pad8(d + 40 * shapes.len());
    let mut dir = Vec::with_capacity(shapes.len());
    for (l, s) in shapes.iter().enumerate() {
        let (kw, tw, cw) = (key_width(l), width(s.max_total), width(s.max_count));
        let keys = off;
        off = pad8(off + s.nctx * kw);
        let start = off;
        off = pad8(off + (s.nctx + 1) * 4);
        let total = off;
        off = pad8(off + s.nctx * tw);
        let bytes = off;
        off = pad8(off + s.npairs);
        let counts = off;
        off = pad8(off + s.npairs * cw);
        let u = |x: usize| u32::try_from(x).expect("the file is under 4 GB");
        dir.push([u(s.nctx), u(s.npairs), u(kw), u(tw), u(cw), u(keys), u(start), u(total), u(bytes), u(counts)]);
    }
    (dir, off)
}

pub fn shapes(t: &NTable, c: usize) -> Vec<LevelShape> {
    t.levels[..=c]
        .iter()
        .map(|l| LevelShape {
            nctx: l.ctx.len(),
            npairs: l.byte.len(),
            max_total: l.total.iter().copied().max().unwrap_or(0),
            max_count: l.count.iter().copied().max().unwrap_or(0) as u64,
        })
        .collect()
}

/// The bytes of the packed file of `t` at lengths 0 to `c`.
pub fn packed_size(t: &NTable, c: usize) -> usize {
    layout(&shapes(t, c)).1
}

fn put(buf: &mut [u8], at: usize, w: usize, v: u64) {
    buf[at..at + w].copy_from_slice(&v.to_le_bytes()[..w]);
}

/// The packed file of `t` at lengths 0 to `c`.
pub fn pack(t: &NTable, c: usize) -> Vec<u8> {
    let (dir, size) = layout(&shapes(t, c));
    let mut buf = vec![0u8; size];
    buf[0..4].copy_from_slice(b"KNT1");
    put(&mut buf, 4, 4, c as u64);
    put(&mut buf, 8, 4, LAYOUT.len() as u64);
    let d = pad8(16 + LAYOUT.len());
    put(&mut buf, 12, 4, d as u64);
    buf[16..16 + LAYOUT.len()].copy_from_slice(LAYOUT.as_bytes());
    for (l, e) in dir.iter().enumerate() {
        for (k, &v) in e.iter().enumerate() {
            put(&mut buf, d + 40 * l + 4 * k, 4, v as u64);
        }
        let lev = &t.levels[l];
        let [nctx, npairs, kw, tw, cw, keys, start, total, bytes, counts] = e.map(|x| x as usize);
        for i in 0..nctx {
            put(&mut buf, keys + i * kw, kw, lev.ctx[i]);
            put(&mut buf, total + i * tw, tw, lev.total[i]);
        }
        for i in 0..=nctx {
            put(&mut buf, start + 4 * i, 4, lev.start[i] as u64);
        }
        for k in 0..npairs {
            buf[bytes + k] = lev.byte[k];
            put(&mut buf, counts + k * cw, cw, lev.count[k] as u64);
        }
    }
    buf
}

/// A packed file read in place: the directory is the only thing taken out of it.
pub struct Packed {
    pub buf: Vec<u8>,
    pub dir: Vec<[usize; 10]>,
}

#[inline]
fn rd(buf: &[u8], at: usize, w: usize) -> u64 {
    match w {
        1 => buf[at] as u64,
        2 => u16::from_le_bytes([buf[at], buf[at + 1]]) as u64,
        4 => u32::from_le_bytes(buf[at..at + 4].try_into().unwrap()) as u64,
        _ => u64::from_le_bytes(buf[at..at + 8].try_into().unwrap()),
    }
}

impl Packed {
    pub fn open(buf: Vec<u8>) -> Result<Packed, String> {
        if buf.len() < 16 || &buf[0..4] != b"KNT1" {
            return Err("not a KNT1 file".into());
        }
        let c = rd(&buf, 4, 4) as usize;
        let d = rd(&buf, 12, 4) as usize;
        let dir = (0..=c).map(|l| core::array::from_fn(|k| rd(&buf, d + 40 * l + 4 * k, 4) as usize)).collect();
        Ok(Packed { buf, dir })
    }
    /// Context `key`'s index at length `l`.
    #[inline]
    fn find(&self, l: usize, key: u64) -> Option<usize> {
        let e = &self.dir[l];
        let (n, kw, keys) = (e[0], e[2], e[5]);
        let (mut lo, mut hi) = (0usize, n);
        while lo < hi {
            let mid = (lo + hi) / 2;
            let k = rd(&self.buf, keys + mid * kw, kw);
            if k < key {
                lo = mid + 1;
            } else if k > key {
                hi = mid;
            } else {
                return Some(mid);
            }
        }
        None
    }
    #[inline]
    fn span(&self, l: usize, i: usize) -> (usize, usize, u64) {
        let e = &self.dir[l];
        let a = rd(&self.buf, e[6] + 4 * i, 4) as usize;
        let b = rd(&self.buf, e[6] + 4 * i + 4, 4) as usize;
        (a, b, rd(&self.buf, e[7] + i * e[3], e[3]))
    }
}

impl Predict for Packed {
    fn order(&self) -> usize {
        self.dir.len() - 1
    }
    fn prob(&self, hist: &[u8], x: u8, c: usize) -> f64 {
        let c = c.min(self.order()).min(hist.len());
        let mut p = 1.0 / 256.0;
        for l in 0..=c {
            if let Some(i) = self.find(l, ctx_key(&hist[hist.len() - l..])) {
                let e = &self.dir[l];
                let (a, b, n) = self.span(l, i);
                let bytes = &self.buf[e[8] + a..e[8] + b];
                let nx = match bytes.binary_search(&x) {
                    Ok(k) => rd(&self.buf, e[9] + (a + k) * e[4], e[4]),
                    Err(_) => 0,
                };
                let u = (b - a) as f64;
                p = (nx as f64 + u * p) / (n as f64 + u);
            }
        }
        p
    }
    fn dist(&self, hist: &[u8], c: usize, out: &mut [f64; 256]) {
        let c = c.min(self.order()).min(hist.len());
        out.fill(1.0 / 256.0);
        for l in 0..=c {
            if let Some(i) = self.find(l, ctx_key(&hist[hist.len() - l..])) {
                let e = &self.dir[l];
                let (a, b, n) = self.span(l, i);
                let u = (b - a) as f64;
                let d = n as f64 + u;
                for v in out.iter_mut() {
                    *v = u * *v / d;
                }
                for k in a..b {
                    out[self.buf[e[8] + k] as usize] += rd(&self.buf, e[9] + k * e[4], e[4]) as f64 / d;
                }
            }
        }
    }
}

// ---------------------------------------------------------------------------------------------------------------
// The cut by count (the pursuit of row KN).

/// The cut of `t` at lengths 0 to `c` to at most `budget` bytes of the packed layout. The rule: every (context,
/// byte) entry is ordered by its count, smallest first, then by its context's length, longest first, then by its
/// place in the table (length, context key, byte); the shortest prefix of that order whose removal brings the packed
/// file to `budget` bytes or under is removed. `n(s)` and `u(s)` are formed again from the entries kept, and a context
/// left with none is removed, so every context kept gives a probability over the 256 bytes that sums to 1. Returns
/// the cut table and the count of entries removed.
pub fn cut(t: &NTable, c: usize, budget: usize) -> (NTable, usize) {
    // The global index of entry k at length l is base[l] + k.
    let mut base = vec![0usize; c + 2];
    for l in 0..=c {
        base[l + 1] = base[l] + t.levels[l].entries();
    }
    let e_all = base[c + 1];
    let mut order: Vec<(u32, u8, u32)> = Vec::with_capacity(e_all);
    for l in 0..=c {
        for (k, &n) in t.levels[l].count.iter().enumerate() {
            order.push((n, (CMAX - l) as u8, (base[l] + k) as u32));
        }
    }
    order.sort_unstable();
    let mut rank = vec![0u32; e_all];
    for (r, &(_, _, g)) in order.iter().enumerate() {
        rank[g as usize] = r as u32;
    }
    drop(order);
    let shapes_at = |m: usize| -> Vec<LevelShape> {
        (0..=c)
            .map(|l| {
                let lev = &t.levels[l];
                let mut s = LevelShape::default();
                for i in 0..lev.ctx.len() {
                    let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                    let mut tot = 0u64;
                    let mut kept = 0usize;
                    for k in a..b {
                        if rank[base[l] + k] as usize >= m {
                            kept += 1;
                            tot += lev.count[k] as u64;
                            s.max_count = s.max_count.max(lev.count[k] as u64);
                        }
                    }
                    if kept > 0 {
                        s.nctx += 1;
                        s.npairs += kept;
                        s.max_total = s.max_total.max(tot);
                    }
                }
                s
            })
            .collect()
    };
    let (mut lo, mut hi) = (0usize, e_all);
    while lo < hi {
        let mid = (lo + hi) / 2;
        if layout(&shapes_at(mid)).1 <= budget {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    let m = lo;
    let mut levels = Vec::with_capacity(c + 1);
    for l in 0..=c {
        let lev = &t.levels[l];
        let mut out = Level::default();
        for i in 0..lev.ctx.len() {
            let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
            let first = out.byte.len();
            let mut tot = 0u64;
            for k in a..b {
                if rank[base[l] + k] as usize >= m {
                    out.byte.push(lev.byte[k]);
                    out.count.push(lev.count[k]);
                    tot += lev.count[k] as u64;
                }
            }
            if out.byte.len() > first {
                out.ctx.push(lev.ctx[i]);
                out.start.push(first as u32);
                out.total.push(tot);
            }
        }
        out.start.push(out.byte.len() as u32);
        levels.push(out);
    }
    (NTable { levels }, m)
}

/// The cut by whole contexts, beside [`cut`]: every context of length 1 to `c` is ordered by its `n(s)`, smallest
/// first, then by its length, longest first, then by its place (length, key); the shortest prefix of that order whose
/// removal brings the packed file to `budget` bytes or under is removed, each context with all its entries. A context
/// kept keeps every count it had, so its `n(s)` and `u(s)` are those of the uncut table; a context removed passes the
/// shorter context's `p` on unchanged, as one never counted. Length 0 is never removed. Returns the cut table and the
/// count of contexts removed.
pub fn cut_contexts(t: &NTable, c: usize, budget: usize) -> (NTable, usize) {
    let mut order: Vec<(u64, u8, u32, u32)> = Vec::new();
    for l in 1..=c {
        for (i, &n) in t.levels[l].total.iter().enumerate() {
            order.push((n, (CMAX - l) as u8, l as u32, i as u32));
        }
    }
    order.sort_unstable();
    // gone_at[l][i]: the rank of context i of length l in the order
    let mut gone_at: Vec<Vec<u32>> = t.levels[..=c].iter().map(|lev| vec![u32::MAX; lev.ctx.len()]).collect();
    for (r, &(_, _, l, i)) in order.iter().enumerate() {
        gone_at[l as usize][i as usize] = r as u32;
    }
    let keeps = |l: usize, i: usize, m: usize| gone_at[l][i] == u32::MAX || gone_at[l][i] as usize >= m;
    let shapes_at = |m: usize| -> Vec<LevelShape> {
        (0..=c)
            .map(|l| {
                let lev = &t.levels[l];
                let mut s = LevelShape::default();
                for i in 0..lev.ctx.len() {
                    if keeps(l, i, m) {
                        let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                        s.nctx += 1;
                        s.npairs += b - a;
                        s.max_total = s.max_total.max(lev.total[i]);
                        s.max_count = s.max_count.max(lev.count[a..b].iter().copied().max().unwrap_or(0) as u64);
                    }
                }
                s
            })
            .collect()
    };
    let (mut lo, mut hi) = (0usize, order.len());
    while lo < hi {
        let mid = (lo + hi) / 2;
        if layout(&shapes_at(mid)).1 <= budget {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    let m = lo;
    let levels = (0..=c)
        .map(|l| {
            let lev = &t.levels[l];
            let mut kept = Level::default();
            for i in 0..lev.ctx.len() {
                if keeps(l, i, m) {
                    let (a, b) = (lev.start[i] as usize, lev.start[i + 1] as usize);
                    kept.ctx.push(lev.ctx[i]);
                    kept.start.push(kept.byte.len() as u32);
                    kept.total.push(lev.total[i]);
                    kept.byte.extend_from_slice(&lev.byte[a..b]);
                    kept.count.extend_from_slice(&lev.count[a..b]);
                }
            }
            kept.start.push(kept.byte.len() as u32);
            kept
        })
        .collect();
    (NTable { levels }, m)
}
