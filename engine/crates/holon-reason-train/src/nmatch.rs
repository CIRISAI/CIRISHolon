//! R42, KC: a match on the window's own bytes beside the counted table (REASON.md part 6.3, row "KC the window's
//! own bytes: a match beside the table").
//!
//! **The match at a place.** At the place that predicts byte `w[t + 1]` (bytes `w[lo ..= t]` known), `m` is the
//! largest length in 1..=16 such that the run `w[t - m + 1 ..= t]` also ends at an earlier index `j < t`
//! (`w[j - m + 1 ..= j]` equal to it, `j - m + 1 >= lo`; the run may overlap itself), the latest such `j` where several
//! give that largest `m`; `b* = w[j + 1]`. Since `j < t`, `j + 1 <= t` and `b*` is a known byte, never the byte being
//! predicted. `m = 0` where `w[t]` does not occur earlier. On a stream the earlier end is at most `reach` bytes back:
//! `j >= t - reach`. In a window `lo = 0` and the reach is the window.
//!
//! Two searches give it: [`match_plain`] tries every earlier end; [`Matcher`] keeps, for each length `L` in 1..=16, a
//! table from a 64-bit hash of the last `L` bytes to the latest place where those `L` bytes ended, asks it from the
//! longest length down (from `m` of the place before plus one, since a run of `L` ending at `t` and `j` gives a run of
//! `L - 1` ending at `t - 1` and `j - 1`), checks the bytes of every answer against the text (a hash that names other
//! bytes is a collision: counted, and that length gives no match), and writes the place after the question, so it
//! never answers with `t` itself. The latest place of a length is the nearest, so a place out of reach means none of
//! that length is in reach. The two agree wherever no collision is met (tests/nmatch.rs).
//!
//! **KC's distribution.** `q = lambda_b [x = b*] + (1 - lambda_b) p_T(x)`, `b` the bin of `m` ([`bin_m`]: 0; 1; 2;
//! 3; 4; 5 to 6; 7 to 8; 9 to 12; 13 to 16), `lambda_0 = 0`, and for each other bin `lambda = k / 20`, `k` in 0..=19,
//! the least sum of bits over the bin's places on the held-out windows, the least `k` on a tie; a bin with no
//! held-out place gets `k = 0` ([`fit`]). At `lambda = 0` the bits are `-log2 p_T` bit for bit: `0 * h + 1 * p` is `p`.
//!
//! **The held-out windows** ([`draw_heldout`]): starts drawn by the trainer's rule (one draw `below(len - 4 * 129)` a
//! window, as `train::draw_full`) from the stream (seed, "kc dev"); a start under `first` (3,072,000, the bytes the
//! table counts) is refused.
//!
//! Arithmetic is f64.

use crate::ntable::{NTable, Predict};
use crate::rng::SplitMix64;
use crate::train::T;
use std::collections::HashMap;
use std::hash::{BuildHasherDefault, Hasher};

pub const WIN: usize = T + 1;
/// The longest match.
pub const MMAX: usize = 16;
/// The bins of `m`.
pub const NBM: usize = 9;
/// The weights are `k / KDEN`, `k` in 0..KDEN (0, 0.05, ..., 0.95).
pub const KDEN: usize = 20;
/// The first byte of TinyStories-valid not counted by the table.
pub const FIRST: usize = 3_072_000;
/// KM's entropy edges (bits); a value equal to an edge goes to the upper bin.
pub const EDGES: [f64; 7] = [0.25, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0];
pub const NBH: usize = 8;
/// The bin names of `m`.
pub const BIN_NAMES: [&str; NBM] = ["0", "1", "2", "3", "4", "5-6", "7-8", "9-12", "13-16"];
const LN2: f64 = std::f64::consts::LN_2;

/// The bin of a match length.
pub fn bin_m(m: usize) -> usize {
    match m {
        0..=4 => m,
        5 | 6 => 5,
        7 | 8 => 6,
        9..=12 => 7,
        13..=16 => 8,
        _ => panic!("a match is at most {MMAX} bytes"),
    }
}

/// The bin of an entropy in bits: the count of edges at or under it.
pub fn bin_h(h: f64) -> usize {
    EDGES.iter().filter(|&&e| e <= h).count()
}

/// A match: its length and the earlier end `j` (meaningful when `m > 0`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Match {
    pub m: usize,
    pub j: usize,
}

impl Match {
    /// `b*`, the byte that followed the earlier run, when there is a match.
    pub fn bstar(&self, w: &[u8]) -> Option<u8> {
        if self.m > 0 {
            Some(w[self.j + 1])
        } else {
            None
        }
    }
}

/// The match at `t` by trying every earlier end: history `w[lo ..= t]`, earlier ends `j` in `max(lo, t - reach) .. t`.
pub fn match_plain(w: &[u8], lo: usize, t: usize, reach: usize) -> Match {
    let mut best = Match { m: 0, j: 0 };
    let jlo = lo.max(t.saturating_sub(reach));
    for j in (jlo..t).rev() {
        let mut l = 0;
        while l < MMAX && j >= lo + l && w[j - l] == w[t - l] {
            l += 1;
        }
        if l > best.m {
            best = Match { m: l, j };
        }
    }
    best
}

/// The window's 128 matches (place `t` predicts `w[t + 1]`).
pub fn window_matches(w: &[u8]) -> Vec<Match> {
    (0..T).map(|t| match_plain(w, 0, t, usize::MAX)).collect()
}

/// A hasher that passes a mixed 64-bit key through.
#[derive(Default)]
pub struct Pass(u64);

impl Hasher for Pass {
    fn finish(&self) -> u64 {
        self.0
    }
    fn write(&mut self, _: &[u8]) {
        unreachable!("keys are u64")
    }
    fn write_u64(&mut self, x: u64) {
        self.0 = x;
    }
}

type Map = HashMap<u64, u32, BuildHasherDefault<Pass>>;

fn fmix(mut z: u64) -> u64 {
    z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
    z ^ (z >> 31)
}

/// The hashed search a stream needs (the module's head).
pub struct Matcher {
    pub reach: usize,
    levels: Vec<Map>,
    prev: usize,
    next_t: Option<usize>,
    /// The bits of the hash kept (all 64 in use; fewer only to test the check against collisions).
    pub mask: u64,
    /// Answers whose bytes were not the asked bytes.
    pub collisions: u64,
}

impl Matcher {
    pub fn new(reach: usize) -> Matcher {
        Matcher::with_mask(reach, u64::MAX)
    }

    /// A matcher keeping only the hash bits of `mask`.
    pub fn with_mask(reach: usize, mask: u64) -> Matcher {
        Matcher { reach, levels: (0..MMAX).map(|_| Map::default()).collect(), prev: 0, next_t: None, mask, collisions: 0 }
    }

    /// The match at `t` on history `w[lo ..= t]`, then `t` written into the tables. Called for every `t` from `lo` in
    /// order.
    pub fn step(&mut self, w: &[u8], lo: usize, t: usize) -> Match {
        assert!(t >= lo && self.next_t.map_or(t == lo, |n| n == t), "steps go in order from lo");
        self.next_t = Some(t + 1);
        let lmax = MMAX.min(t - lo + 1);
        let mut keys = [0u64; MMAX];
        let mut s = 0u64;
        for l in 1..=lmax {
            s = (s ^ (w[t + 1 - l] as u64 + 1)).wrapping_mul(0x9e37_79b9_7f4a_7c15).rotate_left(29);
            keys[l - 1] = fmix(s ^ l as u64) & self.mask;
        }
        let mut found = Match { m: 0, j: 0 };
        let top = lmax.min(self.prev + 1);
        for l in (1..=top).rev() {
            if let Some(&jj) = self.levels[l - 1].get(&keys[l - 1]) {
                let j = jj as usize;
                if t - j > self.reach {
                    continue;
                }
                if j + 1 >= lo + l && w[j + 1 - l..=j] == w[t + 1 - l..=t] {
                    found = Match { m: l, j };
                    break;
                }
                self.collisions += 1;
            }
        }
        for l in 1..=lmax {
            self.levels[l - 1].insert(keys[l - 1], u32::try_from(t).expect("a place fits u32"));
        }
        self.prev = found.m;
        found
    }

    /// The entries held: the count of distinct runs kept over the 16 lengths (one entry each). Nothing is removed, so
    /// the count is the same at every reach.
    pub fn held(&self) -> usize {
        self.levels.iter().map(|m| m.len()).sum()
    }
}

/// The hashed search over a whole window.
pub fn window_matches_hashed(w: &[u8]) -> (Vec<Match>, u64) {
    let mut mt = Matcher::new(usize::MAX);
    let v = (0..T).map(|t| mt.step(w, 0, t)).collect();
    (v, mt.collisions)
}

/// One place: its match bin, whether `b*` is the byte that comes, `p_T` at that byte, the table's entropy.
#[derive(Clone, Copy, Debug)]
pub struct Place {
    pub bm: usize,
    pub hit: bool,
    pub p: f64,
    pub h: f64,
}

/// Bits at a place under weight `lam`: `-log2(lam [hit] + (1 - lam) p)`.
#[inline]
pub fn bits(lam: f64, hit: bool, p: f64) -> f64 {
    let h = if hit { 1.0 } else { 0.0 };
    -(lam * h + (1.0 - lam) * p).log2()
}

/// The weight of index `k`.
#[inline]
pub fn lam_of(k: usize) -> f64 {
    k as f64 / KDEN as f64
}

/// The places of a window under the table at `c` bytes of context (context cut at the window's first byte, as
/// `ntable::window_bits`): `p` by [`Predict::prob`], KN's own reading, and `H` from [`Predict::dist`].
pub fn window_places(tab: &NTable, c: usize, w: &[u8]) -> Vec<Place> {
    let ms = window_matches(w);
    let mut d = [0f64; 256];
    (0..T)
        .map(|t| {
            let hist = &w[..=t];
            let x = w[t + 1];
            tab.dist(hist, c, &mut d);
            let h = -d.iter().filter(|&&v| v > 0.0).map(|&v| v * v.log2()).sum::<f64>();
            Place { bm: bin_m(ms[t].m), hit: ms[t].bstar(w) == Some(x), p: tab.prob(hist, x, c), h }
        })
        .collect()
}

/// The least `k` of the least sum of bits over `places` (all of one cell), `k` in 0..KDEN; `None` when empty.
pub fn best_k(places: &[&Place]) -> Option<usize> {
    if places.is_empty() {
        return None;
    }
    let mut best = (f64::INFINITY, 0usize);
    for k in 0..KDEN {
        let lam = lam_of(k);
        let s: f64 = places.iter().map(|q| bits(lam, q.hit, q.p)).sum();
        if s < best.0 {
            best = (s, k);
        }
    }
    Some(best.1)
}

/// One `k` a bin of `m` (bin 0 fixed at 0), each fitted on `held` alone, and the bins left empty.
pub fn fit(held: &[Place]) -> ([usize; NBM], Vec<usize>) {
    let mut ks = [0usize; NBM];
    let mut empty = Vec::new();
    for (b, kb) in ks.iter_mut().enumerate().skip(1) {
        let cell: Vec<&Place> = held.iter().filter(|q| q.bm == b).collect();
        match best_k(&cell) {
            Some(k) => *kb = k,
            None => empty.push(b),
        }
    }
    (ks, empty)
}

/// One `k` a cell of (bin of `m`, bin of `H`): a cell with under `min` held-out places takes its `m`-bin's `k`.
pub fn fit2(held: &[Place], ks: &[usize; NBM], min: usize) -> [[usize; NBH]; NBM] {
    let mut g = [[0usize; NBH]; NBM];
    for b in 1..NBM {
        for hb in 0..NBH {
            let cell: Vec<&Place> = held.iter().filter(|q| q.bm == b && bin_h(q.h) == hb).collect();
            g[b][hb] = if cell.len() < min { ks[b] } else { best_k(&cell).unwrap() };
        }
    }
    g
}

/// KC's whole distribution at a place: `lam` on `bstar`, the rest the table's `pt`; with no match (`m = 0`, no `bstar`)
/// the weight is `lambda_0 = 0` and `q` is the table's.
pub fn kc_dist(lam: f64, bstar: Option<u8>, pt: &[f64; 256], out: &mut [f64; 256]) {
    let lam = if bstar.is_some() { lam } else { 0.0 };
    for x in 0..256 {
        let h = if bstar == Some(x as u8) { 1.0 } else { 0.0 };
        out[x] = lam * h + (1.0 - lam) * pt[x];
    }
}

/// The held-out draw: starts and the counts drawn and refused.
pub struct Draw {
    pub starts: Vec<usize>,
    pub drawn: usize,
    pub refused: usize,
}

/// `n` held-out starts on a text of `len` bytes (the module's rule).
pub fn draw_heldout(len: usize, first: usize, rng: &mut SplitMix64, n: usize) -> Draw {
    let mut d = Draw { starts: Vec::with_capacity(n), drawn: 0, refused: 0 };
    while d.starts.len() < n {
        let s = rng.below((len - 4 * WIN) as u64) as usize;
        d.drawn += 1;
        if s < first {
            d.refused += 1;
        } else {
            d.starts.push(s);
        }
    }
    d
}

/// A stream read: bytes `lo .. hi` of `text` predicted, each with history `text[hist_lo .. i]`; the table at `c`
/// (context cut at `hist_lo`) and the match of reach `reach` (or none). Returns, for each byte, its bin of `m`,
/// whether `b*` came and `p_T`.
pub fn stream_places<P: Predict>(
    tab: &P,
    c: usize,
    text: &[u8],
    hist_lo: usize,
    lo: usize,
    hi: usize,
    reach: Option<usize>,
) -> (Vec<Place>, u64, usize) {
    let mut mt = reach.map(Matcher::new);
    let mut out = Vec::with_capacity(hi - lo);
    // the match at place t (bytes up to t known) names a byte for t + 1, so the matcher steps over t = i - 1
    for i in hist_lo + 1..hi {
        let t = i - 1;
        let mm = mt.as_mut().map(|m| m.step(text, hist_lo, t));
        if i < lo {
            continue;
        }
        let x = text[i];
        let hist = &text[i.saturating_sub(c).max(hist_lo)..i];
        let p = tab.prob(hist, x, c);
        let (bm, hit) = match mm {
            Some(mm) => (bin_m(mm.m), mm.bstar(text) == Some(x)),
            None => (0, false),
        };
        out.push(Place { bm, hit, p, h: 0.0 });
    }
    if lo == hist_lo {
        // the first byte of a stream has no history: the table alone at no context
        let x = text[lo];
        out.insert(0, Place { bm: 0, hit: false, p: tab.prob(&[], x, c), h: 0.0 });
    }
    let held = mt.as_ref().map_or(0, |m| m.held());
    (out, mt.map_or(0, |m| m.collisions), held)
}

/// A bar's verdict: met when the paired mean is over zero and its ratio to the standard error is over 3 (a ratio of
/// exactly 3 is not over it).
pub fn verdict(ratio: f64, mean: f64) -> &'static str {
    if mean > 0.0 && ratio > 3.0 {
        "MET"
    } else {
        "MISSED"
    }
}

/// KC on two sets of windows: the weights are fitted on the held-out windows of `train` alone, and the scoring
/// windows of `score` are only read under them. Nothing of `score` reaches [`fit`].
pub struct KcRead {
    pub ks: [usize; NBM],
    pub empty: Vec<usize>,
    pub held: Vec<Place>,
    pub score: Vec<Vec<Place>>,
}

/// The places of windows of `text` at `starts` under the table at `c` bytes of context.
pub fn places_of(tab: &NTable, c: usize, text: &[u8], starts: &[usize]) -> Vec<Vec<Place>> {
    starts.iter().map(|&s| window_places(tab, c, &text[s..s + WIN])).collect()
}

/// The read of row KC: places on both sets, the weights fitted on the held-out places.
pub fn kc_read(tab: &NTable, c: usize, train: &[u8], held_starts: &[usize], score: &[u8], score_starts: &[usize]) -> KcRead {
    let held: Vec<Place> = places_of(tab, c, train, held_starts).concat();
    let (ks, empty) = fit(&held);
    let score = places_of(tab, c, score, score_starts);
    KcRead { ks, empty, held, score }
}

/// How a paired difference a window is spread over the windows.
#[derive(Clone, Debug, PartialEq)]
pub struct Spread {
    /// Windows with the difference over zero, and under zero.
    pub over: usize,
    pub under: usize,
    /// The median (the mean of the two middle values when the count is even).
    pub median: f64,
    /// Nearest-rank quantiles at 5, 25, 75 and 95 per cent (`sorted[ceil(p n) - 1]`), and the largest.
    pub q05: f64,
    pub q25: f64,
    pub q75: f64,
    pub q95: f64,
    pub max: f64,
    /// The share of the summed difference carried by the largest tenth of the windows (`n / 10`, rounded down).
    pub top_tenth_share: f64,
}

/// The spread of `d` (at least one value).
pub fn spread(d: &[f64]) -> Spread {
    let n = d.len();
    assert!(n > 0);
    let mut s = d.to_vec();
    s.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let rank = |p: f64| s[((p * n as f64).ceil() as usize).max(1) - 1];
    let median = if n % 2 == 1 { s[n / 2] } else { (s[n / 2 - 1] + s[n / 2]) / 2.0 };
    let total: f64 = s.iter().sum();
    let top: f64 = s[n - n / 10..].iter().sum();
    Spread {
        over: d.iter().filter(|&&x| x > 0.0).count(),
        under: d.iter().filter(|&&x| x < 0.0).count(),
        median,
        q05: rank(0.05),
        q25: rank(0.25),
        q75: rank(0.75),
        q95: rank(0.95),
        max: s[n - 1],
        top_tenth_share: top / total,
    }
}

/// Mean bits a byte of places under one `k` a bin.
pub fn mean_bits(places: &[Place], ks: &[usize; NBM]) -> f64 {
    places.iter().map(|q| bits(lam_of(ks[q.bm]), q.hit, q.p)).sum::<f64>() / places.len() as f64
}

/// Nats to bits.
pub fn to_bits(nats: f64) -> f64 {
    nats / LN2
}
