//! R39, KM: the counted table and a trained arm read together (REASON.md part 6.3, row "KM the table and the arm
//! together"). Two predictors on the same 128 places of a window of 129 bytes:
//!
//! - `T`: KN's table (`ntable`), its whole distribution at a place from [`Predict::dist`], its probability at the
//!   target from [`Predict::prob`] (KN's own reading, so `T`'s bits are KN's bit for bit), the context cut at the
//!   window's first byte;
//! - `A`: an arm's 128 rows of 256 log-probabilities (`logp::rows`, `ln` in f64 stored as f32), its bits at the target
//!   `-ln p / ln 2` from the stored f32, so `A`'s bits are the log-probability path's.
//!
//! `H(t)` is the entropy in bits of `T`'s distribution at place `t`; its bin is the count of the edges 0.25, 0.5, 1,
//! 1.5, 2, 3, 4 at or under it, so a value equal to an edge goes to the upper bin ([`bin`]).
//!
//! **The mix** `q = w p_T + (1 - w) p_A`, `w = k / 20`, `k` in 0..=20, one `k` a bin, each the least sum of bits over
//! that bin's places of the held-out windows, the least `k` on a tie; a bin with no held-out place gets `k = 20`, the
//! table alone. At `k = 20` the bits are `T`'s and at `k = 0` `A`'s, each bit for bit ([`Place::mix_bits`]).
//!
//! **The gate at `f`**, `f` held in thousandths `m` (1000, 500, 250, 100, 50): `h_f` is the value at index
//! `ceil((1000 - m) N / 1000) - 1` of the held-out places' `H` sorted ascending (integer arithmetic, `N` the count of
//! held-out places); at `f = 1` there is no threshold and every place takes the mix. At a place whose `H` is over
//! `h_f` (strictly greater) the gate is the mix with its bin's weight, at the others `T` alone ([`quantile`],
//! [`gate_bits`]).
//!
//! The weights and thresholds are set by [`fit`] on the held-out windows alone; [`read`] takes them as an input and
//! reads the scoring windows; [`km`] is the two in that order, and nothing of the scoring windows reaches [`fit`].
//!
//! The held-out windows ([`draw_heldout`]): starts drawn by the trainer's rule (`draw_full`: one draw
//! `below(len - 4 * 129)` a window) from the stream (seed, "km dev"); a start under `first` (3,072,000, the bytes the
//! table counts) is refused, and a start whose 129 bytes share a byte with one of the arm's training windows is
//! refused. The arm's training windows are the stream (seed, "windows") of the same rule ([`training_starts`]), the
//! stream `run::run` draws for every arm of a seed.
//!
//! Arithmetic is f64; the arm's rows are read from f32.

use crate::beat::{Net, V};
use crate::logp;
use crate::ntable::{NTable, Predict};
use crate::rng::{stream_seed, SplitMix64};
use crate::train::{RECIPE, T};

pub const WIN: usize = T + 1;
pub const EDGES: [f64; 7] = [0.25, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0];
pub const NBIN: usize = 8;
/// The weights are `k / KMAX`.
pub const KMAX: usize = 20;
/// The gate's shares `f` in thousandths.
pub const GATES: [u32; 5] = [1000, 500, 250, 100, 50];
/// The product's powers are `i / 4`, `i` in 0..=6.
pub const PMAX: usize = 6;
const LN2: f64 = std::f64::consts::LN_2;

/// The bound on `|sum exp(row) - 1|` for an arm's stored row. The net's softmax in f32 (`beat::Net::forward`): each
/// `e_v = exp(x_v - max)` is one f32 value used in both the sum and the quotient; the sum `s` of 256 of them in f32 is
/// `S (1 + theta)` with `|theta| <= 255 u`, and each quotient adds one rounding `u` (`u = 2^-24`), so the probabilities
/// sum to `(1 + delta) / (1 + theta)`, within `256 u` of 1. The stored `ln p` rounded to f32 is off by at most
/// `u |ln p|`, so `exp` of it is off by `p |ln p| u` and the 256 together by at most `u` times the entropy in nats,
/// at most `ln 256 = 8 ln 2`. One more `u` for the f64 sum and second-order terms.
pub const ARM_SUM_TOL: f64 = (256.0 + 8.0 * LN2 + 1.0) * (f32::EPSILON as f64 / 2.0);

/// The bound on `|sum p_T - 1|` for a table read at up to 8 bytes of context: each of at most 9 levels changes every
/// value with at most four f64 roundings (`u * v`, `/ d`, `count / d`, the addition), and the sum of 256 values adds
/// 255 more: `(4 * 9 + 256) 2^-53`.
pub const TABLE_SUM_TOL: f64 = (4.0 * 9.0 + 256.0) * (f64::EPSILON / 2.0);

/// The bin of an entropy: the count of edges at or under it (a value equal to an edge goes to the upper bin).
pub fn bin(h: f64) -> usize {
    EDGES.iter().filter(|&&e| h >= e).count()
}

/// The entropy in bits of a distribution over the 256 bytes.
pub fn entropy_bits(p: &[f64; 256]) -> f64 {
    let mut s = 0.0;
    for &x in p {
        if x > 0.0 {
            s -= x * x.log2();
        }
    }
    s
}

/// The mix of two distributions at weight `k / KMAX` on the first.
pub fn mix_dist(k: usize, pt: &[f64; 256], pa: &[f64; 256]) -> [f64; 256] {
    let w = k as f64 / KMAX as f64;
    core::array::from_fn(|x| w * pt[x] + (1.0 - w) * pa[x])
}

/// The product `q ∝ p_T^a p_A^b`, `a = ia / 4`, `b = ib / 4`, normalised over the 256 bytes, as `ln q`. A power of
/// zero drops its factor (so a byte the arm gives probability 0 is not `0 * -inf`).
pub fn product_ln(ia: usize, ib: usize, ln_t: &[f64], ln_a: &[f32], out: &mut [f64; 256]) {
    let (a, b) = (ia as f64 / 4.0, ib as f64 / 4.0);
    let mut mx = f64::NEG_INFINITY;
    for x in 0..256 {
        let mut z = 0.0;
        if ia > 0 {
            z += a * ln_t[x];
        }
        if ib > 0 {
            z += b * ln_a[x] as f64;
        }
        out[x] = z;
        mx = mx.max(z);
    }
    let s: f64 = out.iter().map(|z| (z - mx).exp()).sum();
    let lse = mx + s.ln();
    for z in out.iter_mut() {
        *z -= lse;
    }
}

/// One place: `T`'s entropy, `T`'s probability at the target (KN's `prob`) and the arm's stored `ln p` there.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Place {
    pub h: f64,
    pub t_p: f64,
    pub a_ln: f64,
}

impl Place {
    pub fn t_bits(&self) -> f64 {
        -self.t_p.log2()
    }
    pub fn a_bits(&self) -> f64 {
        -self.a_ln / LN2
    }
    /// The mix's bits at weight `k / KMAX`: `T`'s own at `k = KMAX`, `A`'s own at `k = 0`.
    pub fn mix_bits(&self, k: usize) -> f64 {
        if k == KMAX {
            self.t_bits()
        } else if k == 0 {
            self.a_bits()
        } else {
            let w = k as f64 / KMAX as f64;
            -(w * self.t_p + (1.0 - w) * self.a_ln.exp()).log2()
        }
    }
}

/// The whole distributions of a set, for the product: `T`'s `ln p` (f64) and the arm's rows (f32), `256` a place, and
/// each place's target.
pub struct Full<'a> {
    pub ln_t: &'a [f64],
    pub ln_a: &'a [f32],
    pub y: Vec<u8>,
}

/// A set of windows: `128` places a window, in window order.
pub struct Set<'a> {
    pub places: Vec<Place>,
    pub full: Option<Full<'a>>,
}

impl Set<'_> {
    pub fn n_win(&self) -> usize {
        self.places.len() / T
    }
}

/// The least sum of bits over `places` among `k` in 0..=KMAX, the least `k` on a tie; `None` when there is no place.
pub fn search_k<'p>(places: impl Iterator<Item = &'p Place> + Clone) -> Option<usize> {
    if places.clone().next().is_none() {
        return None;
    }
    let (mut least, mut best_k) = (f64::INFINITY, 0usize);
    for k in 0..=KMAX {
        let s: f64 = places.clone().map(|p| p.mix_bits(k)).sum();
        if s < least {
            (least, best_k) = (s, k);
        }
    }
    Some(best_k)
}

/// The value at index `ceil((1000 - m) N / 1000) - 1` of `hs` sorted ascending; `None` at `m = 1000`.
pub fn quantile(hs: &[f64], m: u32) -> Option<f64> {
    if m >= 1000 {
        return None;
    }
    let mut s = hs.to_vec();
    s.sort_by(|a, b| a.total_cmp(b));
    let idx = ((1000 - m) as usize * s.len()).div_ceil(1000) - 1;
    Some(s[idx])
}

/// What the held-out windows set.
#[derive(Clone, Debug, PartialEq)]
pub struct Fit {
    /// The weight index of each bin (`k / KMAX`).
    pub bin_k: [usize; NBIN],
    /// The held-out places in each bin.
    pub held_count: [usize; NBIN],
    /// One weight for all places.
    pub one_k: usize,
    /// `h_f` for each of [`GATES`].
    pub h: [Option<f64>; 5],
    /// The product's powers `(ia, ib)`, when the set carries whole distributions.
    pub prod: Option<(usize, usize)>,
}

/// The product's bits at a place of a set with whole distributions.
pub fn product_bits(full: &Full, i: usize, ia: usize, ib: usize, buf: &mut [f64; 256]) -> f64 {
    product_ln(ia, ib, &full.ln_t[i * 256..(i + 1) * 256], &full.ln_a[i * 256..(i + 1) * 256], buf);
    -buf[full.y[i] as usize] / LN2
}

/// The weights and thresholds, from the held-out set alone.
pub fn fit(held: &Set) -> Fit {
    let mut bin_k = [KMAX; NBIN];
    let mut held_count = [0usize; NBIN];
    for b in 0..NBIN {
        let it = held.places.iter().filter(move |p| bin(p.h) == b);
        held_count[b] = it.clone().count();
        if let Some(k) = search_k(it) {
            bin_k[b] = k;
        }
    }
    let one_k = search_k(held.places.iter()).unwrap_or(KMAX);
    let hs: Vec<f64> = held.places.iter().map(|p| p.h).collect();
    let h = GATES.map(|m| quantile(&hs, m));
    let prod = held.full.as_ref().map(|full| {
        let mut buf = [0f64; 256];
        let mut best = (f64::INFINITY, (0, 0));
        for ia in 0..=PMAX {
            for ib in 0..=PMAX {
                let s: f64 = (0..held.places.len()).map(|i| product_bits(full, i, ia, ib, &mut buf)).sum();
                if s < best.0 {
                    best = (s, (ia, ib));
                }
            }
        }
        best.1
    });
    Fit { bin_k, held_count, one_k, h, prod }
}

/// The gate's bits at a place: the mix with the place's bin weight where `H` is over `h_f`, `T` alone elsewhere; the
/// mix everywhere when there is no threshold.
pub fn gate_bits(p: &Place, fit: &Fit, gi: usize) -> f64 {
    let mixed = p.mix_bits(fit.bin_k[bin(p.h)]);
    match fit.h[gi] {
        None => mixed,
        Some(h) => {
            if p.h > h {
                mixed
            } else {
                p.t_bits()
            }
        }
    }
}

/// Whether the gate at `gi` takes the mix at a place.
pub fn gate_keeps(p: &Place, fit: &Fit, gi: usize) -> bool {
    match fit.h[gi] {
        None => true,
        Some(h) => p.h > h,
    }
}

/// The reads on a set, window by window (each a window's mean over its 128 places).
#[derive(Clone, Debug)]
pub struct Reads {
    pub t: Vec<f64>,
    pub a: Vec<f64>,
    pub mix: Vec<f64>,
    pub gate: [Vec<f64>; 5],
    /// Places each gate gives the mix.
    pub kept: [usize; 5],
    pub one: Vec<f64>,
    pub prod: Option<Vec<f64>>,
    pub floor: Vec<f64>,
    pub count: [usize; NBIN],
    pub n_places: usize,
}

fn per_window(places: &[Place], mut f: impl FnMut(usize, &Place) -> f64) -> Vec<f64> {
    places
        .chunks(T)
        .enumerate()
        .map(|(w, ch)| ch.iter().enumerate().map(|(t, p)| f(w * T + t, p)).sum::<f64>() / T as f64)
        .collect()
}

/// The reads of a set under weights and thresholds set elsewhere.
pub fn read(set: &Set, fit: &Fit) -> Reads {
    let ps = &set.places;
    let mut count = [0usize; NBIN];
    for p in ps {
        count[bin(p.h)] += 1;
    }
    let gate: [Vec<f64>; 5] = core::array::from_fn(|gi| per_window(ps, |_, p| gate_bits(p, fit, gi)));
    let kept: [usize; 5] = core::array::from_fn(|gi| ps.iter().filter(|p| gate_keeps(p, fit, gi)).count());
    let prod = match (&set.full, fit.prod) {
        (Some(full), Some((ia, ib))) => {
            let mut buf = [0f64; 256];
            Some(per_window(ps, |i, _| product_bits(full, i, ia, ib, &mut buf)))
        }
        _ => None,
    };
    Reads {
        t: per_window(ps, |_, p| p.t_bits()),
        a: per_window(ps, |_, p| p.a_bits()),
        mix: per_window(ps, |_, p| p.mix_bits(fit.bin_k[bin(p.h)])),
        gate,
        kept,
        one: per_window(ps, |_, p| p.mix_bits(fit.one_k)),
        prod,
        floor: per_window(ps, |_, p| p.t_bits().min(p.a_bits())),
        count,
        n_places: ps.len(),
    }
}

/// The weights set on the held-out set, then the scoring set read under them.
pub fn km(held: &Set, score: &Set) -> (Fit, Reads) {
    let f = fit(held);
    let r = read(score, &f);
    (f, r)
}

/// A paired difference a window, `a - b`.
#[derive(Clone, Copy, Debug)]
pub struct Paired {
    pub mean: f64,
    /// The sample standard deviation, denominator `n - 1`.
    pub sd: f64,
    /// `sd / sqrt(n)`.
    pub se: f64,
    pub ratio: f64,
}

pub fn paired(a: &[f64], b: &[f64]) -> Paired {
    assert_eq!(a.len(), b.len());
    let n = a.len() as f64;
    let d: Vec<f64> = a.iter().zip(b).map(|(x, y)| x - y).collect();
    let mean = d.iter().sum::<f64>() / n;
    let var = d.iter().map(|x| (x - mean) * (x - mean)).sum::<f64>() / (n - 1.0);
    let sd = var.sqrt();
    let se = sd / n.sqrt();
    Paired { mean, sd, se, ratio: mean / se }
}

/// A bar of the row: the mean over zero and over three standard errors.
pub fn verdict(p: &Paired) -> &'static str {
    if p.mean > 0.0 && p.ratio > 3.0 {
        "MET"
    } else {
        "MISSED"
    }
}

pub fn mean(xs: &[f64]) -> f64 {
    xs.iter().sum::<f64>() / xs.len() as f64
}

// ---------------------------------------------------------------------------------------------------------------
// The held-out windows.

/// The starts of the windows the trainer draws for `seed` in `steps` steps (`run::run`: the stream (seed, "windows"),
/// one `draw_full` a window, `RECIPE.batch` windows a step), on a text of `len` bytes.
pub fn training_starts(len: usize, seed: u64, steps: usize) -> Vec<usize> {
    let mut r = SplitMix64(stream_seed(seed, "windows"));
    (0..steps * RECIPE.batch).map(|_| r.below((len - 4 * WIN) as u64) as usize).collect()
}

/// Whether the window at `s` shares a byte with one of the windows at `sorted` (ascending).
pub fn meets(sorted: &[usize], s: usize) -> bool {
    let i = sorted.partition_point(|&u| u + WIN <= s);
    i < sorted.len() && sorted[i] < s + WIN
}

/// The held-out draw and its refusals.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Draw {
    pub starts: Vec<usize>,
    pub drawn: usize,
    /// Starts under `first`.
    pub refused_first: usize,
    /// Starts whose window shares a byte with a training window.
    pub refused_trained: usize,
}

/// `n` starts on a text of `len` bytes by the trainer's rule from `rng`, refusing a start under `first` and a start
/// whose window meets one of the windows at `used`.
pub fn draw_heldout(len: usize, first: usize, used: &[usize], rng: &mut SplitMix64, n: usize) -> Draw {
    let mut u = used.to_vec();
    u.sort_unstable();
    let mut d = Draw { starts: Vec::with_capacity(n), drawn: 0, refused_first: 0, refused_trained: 0 };
    while d.starts.len() < n {
        let s = rng.below((len - 4 * WIN) as u64) as usize;
        d.drawn += 1;
        if s < first {
            d.refused_first += 1;
        } else if meets(&u, s) {
            d.refused_trained += 1;
        } else {
            d.starts.push(s);
        }
    }
    d
}

// ---------------------------------------------------------------------------------------------------------------
// The two predictors on real windows.

/// The table on windows: each place's `H`, `T`'s probability at the target, `T`'s whole `ln p` (256 a place), and the
/// largest `|sum p - 1|` met.
pub struct TablePart {
    pub h: Vec<f64>,
    pub t_p: Vec<f64>,
    pub ln_t: Vec<f64>,
    pub max_dev: f64,
}

pub fn table_part(tab: &NTable, c: usize, wins: &[&[u8]]) -> TablePart {
    let n = wins.len() * T;
    let mut tp = TablePart { h: Vec::with_capacity(n), t_p: Vec::with_capacity(n), ln_t: Vec::with_capacity(n * 256), max_dev: 0.0 };
    let mut d = [0f64; 256];
    for w in wins {
        for t in 0..T {
            let hist = &w[..=t];
            tab.dist(hist, c, &mut d);
            let s: f64 = d.iter().sum();
            tp.max_dev = tp.max_dev.max((s - 1.0).abs());
            tp.h.push(entropy_bits(&d));
            tp.t_p.push(tab.prob(hist, w[t + 1], c));
            tp.ln_t.extend(d.iter().map(|x| x.ln()));
        }
    }
    tp
}

/// The arm on windows: its stored rows (f32, 256 a place), each window's bits by the log-probability path
/// (`logp::window_nats / ln 2`), and the largest `|sum exp(row) - 1|` met.
pub struct ArmPart {
    pub rows: Vec<f32>,
    pub win: Vec<f64>,
    pub max_dev: f64,
}

pub fn arm_part(net: &mut Net, wins: &[&[u8]]) -> ArmPart {
    let mut ap = ArmPart { rows: Vec::with_capacity(wins.len() * T * V), win: Vec::with_capacity(wins.len()), max_dev: 0.0 };
    let mut lp = vec![0f32; T * V];
    for w in wins {
        net.forward(w);
        logp::rows(net, &mut lp);
        for t in 0..T {
            let s: f64 = lp[t * V..(t + 1) * V].iter().map(|&x| (x as f64).exp()).sum();
            ap.max_dev = ap.max_dev.max((s - 1.0).abs());
        }
        ap.win.push(logp::window_nats(w, &lp) / LN2);
        ap.rows.extend_from_slice(&lp);
    }
    ap
}

/// The set of the two parts on the same windows.
pub fn combine<'a>(tp: &'a TablePart, ap: &'a ArmPart, wins: &[&[u8]]) -> Set<'a> {
    let y: Vec<u8> = wins.iter().flat_map(|w| (0..T).map(move |t| w[t + 1])).collect();
    let places = (0..y.len())
        .map(|i| Place { h: tp.h[i], t_p: tp.t_p[i], a_ln: ap.rows[i * V + y[i] as usize] as f64 })
        .collect();
    Set { places, full: Some(Full { ln_t: &tp.ln_t, ln_a: &ap.rows, y }) }
}

// ---------------------------------------------------------------------------------------------------------------
// The two bars as the row states them, one place for the program and the tests.

/// The index in [`GATES`] of `f = 1` (every place takes the mix).
pub const GATE_ALL: usize = 0;
/// The index in [`GATES`] of `f = 0.25`, the gate the row's bar reads.
pub const GATE_BAR: usize = 2;

/// `g_w(f)` a window: `T`'s bits less the gate's bits at gate index `gi`.
pub fn gains(r: &Reads, gi: usize) -> Vec<f64> {
    r.t.iter().zip(&r.gate[gi]).map(|(x, y)| x - y).collect()
}

/// The mix bar's statistic: `T`'s bits less the mix's, paired window by window.
pub fn mix_stat(r: &Reads) -> Paired {
    paired(&r.t, &r.mix)
}

/// The gate bar's statistic: `g_w(0.25) - 0.5 g_w(1)`, paired window by window.
pub fn gate_stat(r: &Reads) -> Paired {
    let half: Vec<f64> = gains(r, GATE_ALL).iter().map(|x| 0.5 * x).collect();
    paired(&gains(r, GATE_BAR), &half)
}

/// The places whose `H` equals `h` exactly (the ties at a threshold).
pub fn ties(places: &[Place], h: f64) -> usize {
    places.iter().filter(|p| p.h == h).count()
}

// ---------------------------------------------------------------------------------------------------------------
// The checks of the real-data path: the places a set holds are the predictors' own bits.

/// The windows (of `ap.win`) whose places' `A` bits, summed in the order of `logp::window_nats`, equal the arm's own
/// window bits bit for bit: `s -= ln p` over the 128 places in order, then `/ 128`, then `/ ln 2`.
pub fn arm_windows_equal(set: &Set, ap: &ArmPart) -> usize {
    set.places
        .chunks(T)
        .zip(&ap.win)
        .filter(|(ch, &w)| {
            let mut s = 0.0f64;
            for p in ch.iter() {
                s -= p.a_ln;
            }
            (s / T as f64 / LN2).to_bits() == w.to_bits()
        })
        .count()
}

/// The places whose `T` bits equal `ntable::window_bits` bit for bit, the windows at `starts` of `text`.
pub fn table_places_equal(set: &Set, tab: &NTable, c: usize, text: &[u8], starts: &[usize]) -> usize {
    set.places
        .chunks(T)
        .zip(starts)
        .map(|(ch, &s)| {
            let kn = crate::ntable::window_bits(tab, text, s, c);
            ch.iter().zip(kn).filter(|(p, b)| p.t_bits().to_bits() == b.to_bits()).count()
        })
        .sum()
}

/// The count of distinct bytes of a text of `len` bytes covered by `[0, first)` and the windows of `WIN` bytes at
/// `starts`, and of those the count at or after `first`.
pub fn covered(len: usize, first: usize, starts: &[usize]) -> (usize, usize) {
    let mut m = vec![false; len];
    m[..first].iter_mut().for_each(|x| *x = true);
    for &s in starts {
        m[s..s + WIN].iter_mut().for_each(|x| *x = true);
    }
    let all = m.iter().filter(|&&x| x).count();
    (all, all - first)
}
