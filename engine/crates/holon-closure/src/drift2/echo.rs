//! Amendment 1 (`DRIFT2_AMEND1.md`): the m-tick region `U_m = W_slab^{m-1} W_full`, the inverse slab beat, the echo with its wall-free
//! twin and the per-sub-step touch counters, the kick, the frozen region, the entry runs and the root tables of E4.
//!
//! The walker `EL` repeats the arithmetic of `line::Line` (the same `to_pq`/`from_pq`, the same `rot_mat`, the same per-site order), so the
//! forward beat and the forward slab beat are bit for bit the stake's `Line` with `cfg_s2t` (gate G-U2-SAME checks it). It works on an active
//! window of sites `[lo, hi)` that grows by the hop size at every hop on the line axis: amplitudes outside the window are exactly zero, and
//! every per-site operation is the same as on the whole ring, so the window changes no bit (an image that would land outside the window
//! carries an exact zero; a nonzero one is counted in `spill`, which every caller asserts to be zero).
use super::modes::*;
use super::plant;
use crate::drift::*;
use crate::held_reads::*;
use std::f64::consts::PI;

pub const R2: f64 = std::f64::consts::FRAC_1_SQRT_2;

#[inline]
pub fn to_pq(a: usize, u: C, d: C) -> (C, C) {
    match a {
        0 => (((u.0 + d.0) * R2, (u.1 + d.1) * R2), ((u.0 - d.0) * R2, (u.1 - d.1) * R2)),
        1 => (((u.0 + d.1) * R2, (u.1 - d.0) * R2), ((u.0 - d.1) * R2, (u.1 + d.0) * R2)),
        _ => (u, d),
    }
}

#[inline]
pub fn from_pq(a: usize, p: C, q: C) -> (C, C) {
    match a {
        0 => (((p.0 + q.0) * R2, (p.1 + q.1) * R2), ((p.0 - q.0) * R2, (p.1 - q.1) * R2)),
        1 => {
            let s = ((p.0 - q.0) * R2, (p.1 - q.1) * R2);
            (((p.0 + q.0) * R2, (p.1 + q.1) * R2), (-s.1, s.0))
        }
        _ => (p, q),
    }
}

/// The 15 sub-steps of the beat in time order, `(axis, size in half-cells)`: frames `[0,1,2]`, `[1,2,0]`, `[2,0,1]`, each `a b c(2) b a`.
pub fn sub_list() -> [(usize, usize); 15] {
    let orders = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]];
    let mut out = [(0usize, 0usize); 15];
    for (f, o) in orders.iter().enumerate() {
        let seq = [(o[0], 1usize), (o[1], 1), (o[2], 2), (o[1], 1), (o[0], 1)];
        for i in 0..5 {
            out[5 * f + i] = seq[i];
        }
    }
    out
}

// ------------------------------------------------------------------------------------------------------------------------------
// the permutation maps (images as `sector n + site`, sector 0 = P = +, sector 1 = Q = -)
// ------------------------------------------------------------------------------------------------------------------------------

pub const NONE: u32 = u32::MAX;

/// The plain conditional shift on the whole ring, sense `dir` (+1 forward: P by +z, Q by -z; -1 the inverse).
pub fn plain_map(n: usize, z: usize, dir: i32) -> Vec<u32> {
    let mut img = vec![0u32; 2 * n];
    for y in 0..n {
        let (yp, ym) = ((y + z) % n, (y + n - z % n) % n);
        if dir > 0 {
            img[y] = yp as u32;
            img[n + y] = (n + ym) as u32;
        } else {
            img[y] = ym as u32;
            img[n + y] = (n + yp) as u32;
        }
    }
    img
}

/// `Rf_s` of section 1 (the stake's reflecting shift), images of the slab states; `NONE` outside the slab. Plant 47: a periodic wrap inside
/// the slab, spin kept.
pub fn rf_map(n: usize, x0: usize, x1: usize, z: usize) -> Vec<u32> {
    let mut img = vec![NONE; 2 * n];
    let (x0i, x1i, zi, w) = (x0 as i64, x1 as i64, z as i64, (x1 - x0) as i64);
    for y in x0..x1 {
        let yi = y as i64;
        if plant(47) {
            img[y] = (x0i + (yi - x0i + zi).rem_euclid(w)) as u32;
            img[n + y] = (n as i64 + x0i + (yi - x0i - zi).rem_euclid(w)) as u32;
            continue;
        }
        img[y] = if yi <= x1i - 1 - zi { (yi + zi) as u32 } else { (n as i64 + 2 * x1i - 1 - yi - zi) as u32 };
        img[n + y] = if yi >= x0i + zi { (n as i64 + yi - zi) as u32 } else { (2 * x0i - 1 - yi + zi) as u32 };
    }
    img
}

/// `Rf_s^{-1}` of section 1. Plant 47: the wrap reversed. Plant 49: the forward wall rule at the walls with the staying shifts reversed.
pub fn rfi_map(n: usize, x0: usize, x1: usize, z: usize) -> Vec<u32> {
    let mut img = vec![NONE; 2 * n];
    let (x0i, x1i, zi, w) = (x0 as i64, x1 as i64, z as i64, (x1 - x0) as i64);
    for y in x0..x1 {
        let yi = y as i64;
        if plant(47) {
            img[y] = (x0i + (yi - x0i - zi).rem_euclid(w)) as u32;
            img[n + y] = (n as i64 + x0i + (yi - x0i + zi).rem_euclid(w)) as u32;
            continue;
        }
        if plant(49) {
            // (y,+) mirrored at the right wall as in Rf; the staying shifts reversed
            img[y] = if yi >= x1i - zi {
                (n as i64 + 2 * x1i - 1 - yi - zi) as u32
            } else if yi >= x0i + zi {
                (yi - zi) as u32
            } else {
                (n as i64 + 2 * x0i - 1 - yi + zi) as u32
            };
            img[n + y] = if yi <= x0i + zi - 1 {
                (2 * x0i - 1 - yi + zi) as u32
            } else if yi <= x1i - 1 - zi {
                (n as i64 + yi + zi) as u32
            } else {
                (2 * x1i - 1 - yi - zi) as u32
            };
            continue;
        }
        img[y] = if yi >= x0i + zi { (yi - zi) as u32 } else { (n as i64 + 2 * x0i - 1 - yi + zi) as u32 };
        img[n + y] = if yi <= x1i - 1 - zi { (n as i64 + yi + zi) as u32 } else { (2 * x1i - 1 - yi - zi) as u32 };
    }
    img
}

// ------------------------------------------------------------------------------------------------------------------------------
// the walker
// ------------------------------------------------------------------------------------------------------------------------------

/// One operation of a schedule: a sub-step `(axis, z)` of the plain beat (`Plain`), its inverse (`PlainInv`), the slab beat (`Slab`) or the
/// inverse slab beat (`SlabInv`).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Op {
    Plain(usize, usize),
    PlainInv(usize, usize),
    Slab(usize, usize),
    SlabInv(usize, usize),
}

impl Op {
    /// The wall-free twin of the op: the slab ops become plain ops on the whole ring.
    pub fn free(self) -> Op {
        match self {
            Op::Slab(a, z) => Op::Plain(a, z),
            Op::SlabInv(a, z) => Op::PlainInv(a, z),
            o => o,
        }
    }
    pub fn is_slab(self) -> bool {
        matches!(self, Op::Slab(..) | Op::SlabInv(..))
    }
}

pub fn beat_ops() -> Vec<Op> {
    sub_list().iter().map(|&(a, z)| Op::Plain(a, z)).collect()
}

pub fn beat_inv_ops() -> Vec<Op> {
    sub_list().iter().rev().map(|&(a, z)| Op::PlainInv(a, z)).collect()
}

pub fn slab_ops() -> Vec<Op> {
    sub_list().iter().map(|&(a, z)| Op::Slab(a, z)).collect()
}

/// The inverse slab beat `B^{-1} = Rf_1^{-1} ... Rf_15^{-1}`: the inverted sub-steps in the order `s = 15 .. 1`. Plant 44: the forward order.
pub fn slab_inv_ops() -> Vec<Op> {
    if plant(44) {
        return sub_list().iter().map(|&(a, z)| Op::SlabInv(a, z)).collect();
    }
    sub_list().iter().rev().map(|&(a, z)| Op::SlabInv(a, z)).collect()
}

/// One tick of `U_m = W_slab^{m-1} W_full`. Plants: 45 (`m = -1` with one inverse slab beat), 46 (`m = 0` with two), 56 (the order
/// swapped: `W_full W_slab^{m-1}`), 57 (`m = 3` with one forward slab beat).
pub fn tick_ops(m: i32) -> Vec<Op> {
    let mut slab = Vec::new();
    let mut reps = (m - 1).abs() as usize;
    if plant(45) && m == -1 {
        reps = 1;
    }
    if plant(46) && m == 0 {
        reps = 2;
    }
    if plant(57) && m == 3 {
        reps = 1;
    }
    for _ in 0..reps {
        if m >= 2 {
            slab.extend(slab_ops());
        } else if m <= 0 {
            slab.extend(slab_inv_ops());
        }
    }
    let mut v = Vec::new();
    if plant(56) {
        v.extend(slab);
        v.extend(beat_ops());
    } else {
        v.extend(beat_ops());
        v.extend(slab);
    }
    v
}

#[derive(Clone)]
pub struct EL {
    pub n: usize,
    pub a: usize,
    pub x0: usize,
    pub x1: usize,
    pub kh: [f64; 3],
    pub u: Vec<C>,
    pub d: Vec<C>,
    pub lo: usize,
    pub hi: usize,
    /// nonzero amplitudes that would have left the window (must stay 0)
    pub spill: usize,
    maps: std::sync::Arc<Maps>,
    pq: Vec<C>,
    out: Vec<C>,
}

/// The maps per size `z` (index `z - 1`).
pub struct Maps {
    pub plain: [Vec<u32>; 2],
    pub plain_inv: [Vec<u32>; 2],
    pub rf: [Vec<u32>; 2],
    pub rfi: [Vec<u32>; 2],
}

impl Maps {
    pub fn new(n: usize, x0: usize, x1: usize) -> Maps {
        Maps {
            plain: [plain_map(n, 1, 1), plain_map(n, 2, 1)],
            plain_inv: [plain_map(n, 1, -1), plain_map(n, 2, -1)],
            rf: [rf_map(n, x0, x1, 1), rf_map(n, x0, x1, 2)],
            rfi: [rfi_map(n, x0, x1, 1), rfi_map(n, x0, x1, 2)],
        }
    }
}

impl EL {
    pub fn new(n: usize, a: usize, x0: usize, x1: usize, kh: [f64; 3]) -> EL {
        EL::with_maps(n, a, x0, x1, kh, std::sync::Arc::new(Maps::new(n, x0, x1)))
    }

    pub fn with_maps(n: usize, a: usize, x0: usize, x1: usize, kh: [f64; 3], maps: std::sync::Arc<Maps>) -> EL {
        EL { n, a, x0, x1, kh, u: vec![(0.0, 0.0); n], d: vec![(0.0, 0.0); n], lo: 0, hi: n, spill: 0, maps, pq: vec![(0.0, 0.0); 2 * n], out: vec![(0.0, 0.0); 2 * n] }
    }

    pub fn clear(&mut self) {
        for x in self.u.iter_mut() {
            *x = (0.0, 0.0);
        }
        for x in self.d.iter_mut() {
            *x = (0.0, 0.0);
        }
        self.spill = 0;
    }

    /// Delta start at half-cell `x`, spin `s` (standard basis); the window is the site.
    pub fn set_delta(&mut self, x: usize, s: usize) {
        self.clear();
        if s == 0 {
            self.u[x] = (1.0, 0.0);
        } else {
            self.d[x] = (1.0, 0.0);
        }
        self.lo = x;
        self.hi = x + 1;
    }

    /// A general state on the whole ring (window = ring).
    pub fn set_state(&mut self, u: &[C], d: &[C]) {
        self.clear();
        self.u.copy_from_slice(u);
        self.d.copy_from_slice(d);
        self.lo = 0;
        self.hi = self.n;
    }

    /// Shrink the window to the sites with a nonzero amplitude (everything outside is an exact zero, so no bit changes).
    pub fn shrink(&mut self) {
        let nz = |y: usize| self.u[y] != (0.0, 0.0) || self.d[y] != (0.0, 0.0);
        let (mut lo, mut hi) = (self.hi, self.lo);
        for y in self.lo..self.hi {
            if nz(y) {
                lo = lo.min(y);
                hi = hi.max(y + 1);
            }
        }
        if lo < hi {
            self.lo = lo;
            self.hi = hi;
        }
    }

    pub fn full(&mut self) {
        self.lo = 0;
        self.hi = self.n;
    }

    pub fn weight(&self, y: usize) -> f64 {
        ((self.u[y].0 * self.u[y].0 + self.u[y].1 * self.u[y].1) + self.d[y].0 * self.d[y].0) + self.d[y].1 * self.d[y].1
    }

    pub fn norm(&self) -> f64 {
        (0..self.n).map(|y| self.weight(y)).sum()
    }

    pub fn region(&self, lo: usize, hi: usize) -> f64 {
        (lo..hi).map(|y| self.weight(y)).sum()
    }

    fn grow(&mut self, z: usize) {
        if self.lo == 0 && self.hi == self.n {
            return;
        }
        if self.lo < z + 1 || self.hi + z + 1 > self.n {
            self.lo = 0;
            self.hi = self.n;
        } else {
            self.lo -= z;
            self.hi += z;
        }
    }

    /// Apply the map `img` to the states of the sites `[lo, hi)`, writing images that land in `[lo, hi)` (others must be exact zeros).
    fn perm_range(&mut self, which: u8, z: usize, lo: usize, hi: usize) {
        let (n, a) = (self.n, self.a);
        if lo >= hi {
            return;
        }
        let maps = self.maps.clone();
        let img: &Vec<u32> = match which {
            0 => &maps.plain[z - 1],
            1 => &maps.plain_inv[z - 1],
            2 => &maps.rf[z - 1],
            _ => &maps.rfi[z - 1],
        };
        for y in lo..hi {
            let (p, q) = to_pq(a, self.u[y], self.d[y]);
            self.pq[y] = p;
            self.pq[n + y] = q;
            self.out[y] = (0.0, 0.0);
            self.out[n + y] = (0.0, 0.0);
        }
        for s in 0..2usize {
            for y in lo..hi {
                let i = s * n + y;
                let t = img[i];
                let v = self.pq[i];
                if t == NONE {
                    if v.0 != 0.0 || v.1 != 0.0 {
                        self.spill += 1;
                    }
                    continue;
                }
                let ty = t as usize % n;
                if ty >= lo && ty < hi {
                    self.out[t as usize] = v;
                } else if v.0 != 0.0 || v.1 != 0.0 {
                    self.spill += 1;
                }
            }
        }
        for y in lo..hi {
            let (u, d) = from_pq(a, self.out[y], self.out[n + y]);
            self.u[y] = u;
            self.d[y] = d;
        }
    }

    fn rot_range(&mut self, ax: usize, phi: f64, lo: usize, hi: usize) {
        let m = rot_mat(ax, phi);
        for y in lo..hi {
            let (u, d) = (self.u[y], self.d[y]);
            self.u[y] = cadd(cmul(m[0][0], u), cmul(m[0][1], d));
            self.d[y] = cadd(cmul(m[1][0], u), cmul(m[1][1], d));
        }
    }

    /// Apply one op.
    pub fn op(&mut self, o: Op) {
        let a = self.a;
        match o {
            Op::Plain(ax, z) | Op::PlainInv(ax, z) => {
                let inv = matches!(o, Op::PlainInv(..));
                if ax == a {
                    self.grow(z);
                    let (lo, hi) = (self.lo, self.hi);
                    self.perm_range(if inv { 1 } else { 0 }, z, lo, hi);
                } else {
                    let phi = z as f64 * self.kh[ax];
                    let (lo, hi) = (self.lo, self.hi);
                    self.rot_range(ax, if inv { -phi } else { phi }, lo, hi);
                }
            }
            Op::Slab(ax, z) | Op::SlabInv(ax, z) => {
                let inv = matches!(o, Op::SlabInv(..));
                if ax == a {
                    self.grow(z);
                }
                let (lo, hi) = (self.lo.max(self.x0), self.hi.min(self.x1));
                if ax == a {
                    if inv && plant(63) {
                        // the inverse without the reflecting wall: plain S^{-1} on the slab sites (images leaving the slab are lost)
                        self.perm_range_leak(z, lo, hi);
                    } else if inv && plant(48) {
                        self.perm_range(2, z, lo, hi);
                    } else {
                        self.perm_range(if inv { 3 } else { 2 }, z, lo, hi);
                    }
                } else {
                    let phi = z as f64 * self.kh[ax];
                    self.rot_range(ax, if inv { -phi } else { phi }, lo, hi);
                }
            }
        }
    }

    /// Plant 63: plain inverse shift restricted to the slab sites; amplitude whose image leaves `[lo, hi)` is dropped.
    fn perm_range_leak(&mut self, z: usize, lo: usize, hi: usize) {
        let s = self.spill;
        self.perm_range(1, z, lo, hi);
        self.spill = s;
    }

    pub fn ops(&mut self, v: &[Op]) {
        for &o in v {
            self.op(o);
        }
    }

    /// The weight of the components the real rule treats differently from the plain rule at op `o` (section 1, "the two touch weights").
    /// Plant 58: only the slab components whose plain image leaves the slab (the outside components not counted).
    pub fn touch_weight(&self, o: Op) -> f64 {
        let (ax, z, inv) = match o {
            Op::Slab(ax, z) => (ax, z, false),
            Op::SlabInv(ax, z) => (ax, z, true),
            _ => return 0.0,
        };
        let (n, a) = (self.n, self.a);
        let mut w = 0.0;
        let (lo, hi) = (self.lo, self.hi);
        for y in lo..hi {
            let inside = y >= self.x0 && y < self.x1;
            if !inside {
                if !plant(58) {
                    w += self.weight(y);
                }
                continue;
            }
            if ax != a {
                continue;
            }
            let (p, q) = to_pq(a, self.u[y], self.d[y]);
            // plain images: forward P +z, Q -z; inverse the opposite
            let (dp, dq): (i64, i64) = if inv { (-(z as i64), z as i64) } else { (z as i64, -(z as i64)) };
            let yi = y as i64;
            let outp = yi + dp < self.x0 as i64 || yi + dp >= self.x1 as i64;
            let outq = yi + dq < self.x0 as i64 || yi + dq >= self.x1 as i64;
            if outp {
                w += cnorm2(p);
            }
            if outq {
                w += cnorm2(q);
            }
        }
        let _ = n;
        w
    }
}

/// The largest amplitude difference between two walkers (over the union of their windows).
pub fn max_diff(x: &EL, y: &EL) -> f64 {
    let (lo, hi) = (x.lo.min(y.lo), x.hi.max(y.hi));
    let mut m = 0.0f64;
    for i in lo..hi {
        for (p, q) in [(x.u[i], y.u[i]), (x.d[i], y.d[i])] {
            m = m.max((p.0 - q.0).abs()).max((p.1 - q.1).abs());
        }
    }
    m
}

pub fn inner(x: &EL, y: &EL) -> C {
    let (lo, hi) = (x.lo.max(y.lo), x.hi.min(y.hi));
    let mut s = (0.0, 0.0);
    for i in lo..hi {
        s = cadd(s, cmul(cconj(x.u[i]), y.u[i]));
        s = cadd(s, cmul(cconj(x.d[i]), y.d[i]));
    }
    s
}

/// `<x | Pi_[lo,hi) y>`.
pub fn inner_on(x: &EL, y: &EL, lo: usize, hi: usize) -> C {
    let mut s = (0.0, 0.0);
    for i in lo.max(x.lo).max(y.lo)..hi.min(x.hi).min(y.hi) {
        s = cadd(s, cmul(cconj(x.u[i]), y.u[i]));
        s = cadd(s, cmul(cconj(x.d[i]), y.d[i]));
    }
    s
}

// ------------------------------------------------------------------------------------------------------------------------------
// the echo
// ------------------------------------------------------------------------------------------------------------------------------

/// The echo schedule: `n` plain beats, then `n` ticks of `U_{-1}`.
pub fn echo_ops(n: usize) -> Vec<Op> {
    let mut v = Vec::new();
    for _ in 0..n {
        v.extend(beat_ops());
    }
    for _ in 0..n {
        v.extend(tick_ops(-1));
    }
    v
}

/// A kick `rot(b, theta)` at the half-cell site `y` (plant 61: `theta/2`; plant 62: on the `u` component only, as a phase).
#[derive(Clone, Copy, Debug)]
pub struct Kick {
    pub y: usize,
    pub b: usize,
    pub theta: f64,
}

pub fn apply_kick(e: &mut EL, k: Kick) {
    let th = if plant(61) { k.theta / 2.0 } else { k.theta };
    if plant(62) {
        let ph = (th.cos(), -th.sin());
        e.u[k.y] = cmul(ph, e.u[k.y]);
        return;
    }
    let m = rot_mat(k.b, th);
    let (u, d) = (e.u[k.y], e.d[k.y]);
    e.u[k.y] = cadd(cmul(m[0][0], u), cmul(m[0][1], d));
    e.d[k.y] = cadd(cmul(m[1][0], u), cmul(m[1][1], d));
}

/// The result of one echo on one line.
#[derive(Clone, Debug, Default)]
pub struct EchoOne {
    /// `<psi_0 | psi_end>` and `<psi_0 | Pi_slab psi_end>`
    pub amp: C,
    pub amp_slab: C,
    pub q: f64,
    /// weights of `psi_end` within `r` cells of the start (r = 3, 12, 48), and of `psi_0`
    pub win: [f64; 3],
    pub win0: [f64; 3],
    pub touch_real: f64,
    pub touch_free: f64,
    pub first_real: Option<usize>,
    pub first_free: Option<usize>,
    /// the touch weights at the first touch sub-step
    pub w_first_real: f64,
    pub w_first_free: f64,
    /// the largest |real - free| amplitude difference before the first free touch
    pub pre_diff: f64,
    /// `d_hat = 2 sum sqrt(w_free)`
    pub d_hat: f64,
    pub mu: f64,
    pub nu: f64,
    pub norm_end: f64,
    /// the summed real touch weight on the sub-steps of the first backward tick, and its largest single sub-step
    pub touch_first_tick_max: f64,
    pub spill: usize,
    /// per sub-step touch weights of the real run and of the wall-free twin
    pub wr_t: Vec<f64>,
    pub wf_t: Vec<f64>,
    /// the windows moved off the start (centre + r cells + one half-cell, so the start is outside): plant 59 reads these
    pub win_off: [f64; 3],
    pub win0_off: [f64; 3],
    /// `psi_end` (kept only when asked)
    pub end: Option<(Vec<C>, Vec<C>)>,
    /// the real state's weight on the slab sites `[x0, x1)` before every sub-step and after the last (kept only with `keep_end`;
    /// amendment 3, A3-2, G-ECHO-CONTROL (b))
    pub slab_t: Vec<f64>,
}

pub fn ring_window(n: usize, c: usize, r_half: usize) -> (usize, usize) {
    (c.saturating_sub(r_half), (c + r_half + 1).min(n))
}

/// Run the real echo and its wall-free twin from `start` (an `EL` holding `psi_0`), `n` echo beats; `centre` the start's site (for the windows);
/// `kick` applied between the forward and backward parts (plant 52: before the forward part). `near_left`: the nearer wall is `x0`.
pub fn echo_one(start: &EL, n: usize, centre: usize, kick: Option<Kick>, keep_end: bool) -> EchoOne {
    let mut re = start.clone();
    let mut fr = start.clone();
    let ops = echo_ops(n);
    let nfwd = 15 * n;
    let mut r = EchoOne::default();
    let mut touched_free = false;
    if let (Some(k), true) = (kick, plant(52)) {
        apply_kick(&mut re, k);
        apply_kick(&mut fr, k);
    }
    for (t, &o) in ops.iter().enumerate() {
        if t == nfwd {
            if let (Some(k), false) = (kick, plant(52)) {
                apply_kick(&mut re, k);
                apply_kick(&mut fr, k);
            }
        }
        // mu, nu: the wall-free psi_{n+1}, after the first backward tick's full beat
        if t == nfwd + 15 {
            let (x0, x1) = (start.x0, start.x1);
            r.mu = fr.region(0, x0) + fr.region(x1, fr.n);
            let left = centre < (x0 + x1) / 2;
            r.nu = if left { fr.region(0, (x0 + 6).min(fr.n)) } else { fr.region(x1 - 6, fr.n) };
        }
        let wr = re.touch_weight(o);
        // the wall-free twin is counted with the real op's classification (the same kind of components, section 1)
        let wf = fr.touch_weight(o);
        if !touched_free {
            if wf > 0.0 {
                touched_free = true;
            } else {
                r.pre_diff = r.pre_diff.max(max_diff(&re, &fr));
            }
        }
        if wr > 0.0 && r.first_real.is_none() {
            r.first_real = Some(t);
            r.w_first_real = wr;
        }
        if wf > 0.0 && r.first_free.is_none() {
            r.first_free = Some(t);
            r.w_first_free = wf;
        }
        if keep_end {
            r.slab_t.push(re.region(start.x0, start.x1));
        }
        r.touch_real += wr;
        r.touch_free += wf;
        r.wr_t.push(wr);
        r.wf_t.push(wf);
        r.d_hat += 2.0 * wf.sqrt();
        if t >= nfwd && t < nfwd + 45 {
            r.touch_first_tick_max = r.touch_first_tick_max.max(wr);
        }
        re.op(o);
        fr.op(o.free());
    }
    r.spill = re.spill + fr.spill;
    r.amp = inner(start, &re);
    r.amp_slab = inner_on(start, &re, start.x0, start.x1);
    r.q = re.region(start.x0, start.x1);
    r.norm_end = re.norm();
    if keep_end {
        r.slab_t.push(re.region(start.x0, start.x1));
        r.end = Some((re.u.clone(), re.d.clone()));
    }
    for (i, rc) in [3usize, 12, 48].iter().enumerate() {
        let (lo, hi) = ring_window(start.n, centre, 2 * rc);
        r.win[i] = re.region(lo, hi);
        r.win0[i] = start.region(lo, hi);
        let (lo, hi) = ring_window(start.n, centre + 2 * rc + 1, 2 * rc);
        r.win_off[i] = re.region(lo, hi);
        r.win0_off[i] = start.region(lo, hi);
    }
    r
}

// ------------------------------------------------------------------------------------------------------------------------------
// margins and classes (section 6)
// ------------------------------------------------------------------------------------------------------------------------------

/// The echo margin of a start with site support `[s_lo, s_hi]` in half-cells: `min(s_lo - x0, x1 - 1 - s_hi)`. Plant 54: `x1 - s_hi` on the
/// right. Plant 53: the right margin one site short.
pub fn margin(x0: usize, x1: usize, s_lo: usize, s_hi: usize) -> i64 {
    let left = s_lo as i64 - x0 as i64;
    let mut right = if plant(54) { x1 as i64 - s_hi as i64 } else { x1 as i64 - 1 - s_hi as i64 };
    if plant(53) {
        right -= 1;
    }
    left.min(right)
}

/// E2(b): the exact-return region. Plant 50: `3 n` cells (`6 n` half-cells) in place of `3 (n + 1)`.
pub fn exact_region(mg: i64, n: usize) -> bool {
    let need = if plant(50) { 6 * n as i64 } else { 6 * (n as i64 + 1) };
    mg >= need
}

/// E3: the core `[x0 + 6, x1 - 7]` (as a half-open range). Plant 53: `x1 - 7` taken as outside the core.
pub fn core_range(x0: usize, x1: usize) -> (usize, usize) {
    if plant(53) {
        (x0 + 6, x1 - 7)
    } else {
        (x0 + 6, x1 - 6)
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// band decomposition on the line (E4, G-REV-BAND, R-OPP)
// ------------------------------------------------------------------------------------------------------------------------------

/// The windowed spectrum of the sites `[lo, hi)` (Tukey taper about `centre`, flat to `10 sigma_x` cells, zero at `16 sigma_x`, as the stake's
/// `spectrum`), split into the two bands of the undriven beat at `k = (2 kh_a, 2 kh_b, 2 kh_c)` for every half-cell momentum `kh_a`.
/// Returns per half-cell bin `(k_a = lift(2 kh_a), weight in band +, weight in band -)`.
pub fn band_spectrum(u: &[C], d: &[C], a: usize, kh: [f64; 3], lo: usize, hi: usize, centre: f64, sigma_x_cells: f64) -> Vec<(f64, f64, f64)> {
    let n = u.len();
    let hh = 16.0 * sigma_x_cells;
    let fh = 10.0 * sigma_x_cells;
    let mut ur = vec![0.0f64; n];
    let mut ui = vec![0.0f64; n];
    let mut dr = vec![0.0f64; n];
    let mut di = vec![0.0f64; n];
    for y in lo..hi {
        let dd = (y as f64 - centre).abs();
        let w = if dd <= fh {
            1.0
        } else if dd < hh {
            0.5 * (1.0 + (PI * (dd - fh) / (hh - fh)).cos())
        } else {
            0.0
        };
        ur[y] = u[y].0 * w;
        ui[y] = u[y].1 * w;
        dr[y] = d[y].0 * w;
        di[y] = d[y].1 * w;
    }
    let tw = twiddles(n);
    fft(&mut ur, &mut ui, &tw, false);
    fft(&mut dr, &mut di, &tw, false);
    let mut out = Vec::with_capacity(n);
    for j in 0..n {
        // the forward transform sums psi(y) e^{-i 2 pi j y/n}: the component of the plane wave e^{+i kh y}, kh = 2 pi j/n
        let khj = 2.0 * PI * j as f64 / n as f64;
        let mut k = [2.0 * kh[0], 2.0 * kh[1], 2.0 * kh[2]];
        k[a] = 2.0 * khj;
        let q = beat(true, k);
        let up = eig_plus(q);
        let um = perp(up);
        let v: V2 = [(ur[j], ui[j]), (dr[j], di[j])];
        let s = 1.0 / n as f64;
        out.push((lift1(2.0 * khj), cnorm2(vdot(up, v)) * s, cnorm2(vdot(um, v)) * s));
    }
    out
}

/// Weight in the band (`plus`) within `+- half` of `root` (cell momentum).
pub fn band_at(spec: &[(f64, f64, f64)], root: f64, half: f64, plus: bool) -> f64 {
    spec.iter().filter(|x| lift1(x.0 - root).abs() <= half).map(|x| if plus { x.1 } else { x.2 }).sum()
}

// ------------------------------------------------------------------------------------------------------------------------------
// E4: the root tables
// ------------------------------------------------------------------------------------------------------------------------------

fn om_at(k: [f64; 3], a: usize, x: f64) -> f64 {
    let mut kk = k;
    kk[a] = x;
    omega_of(beat(true, kk))
}

/// All roots in `(-pi, pi]` of `f(x) = 0` for a function continuous on the scan (sign changes on `nscan` points, bisection to the bit); jumps of
/// the wrapped phase (`|f| > 1` on both sides of a sign change) are skipped.
pub fn roots_of<F: Fn(f64) -> f64>(f: F, nscan: usize) -> Vec<f64> {
    // the scan runs one step past +pi so that a root on the zone edge (where the sign changes across the wrap) is not missed; the roots are
    // lifted to (-pi, pi] and duplicates within 1e-9 dropped
    let mut raw: Vec<f64> = Vec::new();
    let out = &mut raw;
    let mut xp = -PI;
    let mut fp = f(xp);
    for i in 1..=nscan + 1 {
        let x = -PI + 2.0 * PI * i as f64 / nscan as f64;
        let fx = f(x);
        if fx == 0.0 {
            out.push(x);
        } else if fp * fx < 0.0 && (fp - fx).abs() < 2.0 {
            let (mut lo, mut hi, mut flo) = (xp, x, fp);
            for _ in 0..200 {
                let mid = 0.5 * (lo + hi);
                let fm = f(mid);
                if fm == 0.0 {
                    lo = mid;
                    hi = mid;
                    break;
                }
                if fm * flo > 0.0 {
                    lo = mid;
                    flo = fm;
                } else {
                    hi = mid;
                }
                if hi - lo <= 4.0 * f64::EPSILON * hi.abs().max(1e-300) {
                    break;
                }
            }
            out.push(0.5 * (lo + hi));
        }
        xp = x;
        fp = fx;
    }
    let mut res: Vec<f64> = Vec::new();
    for r in raw {
        let r = lift1(r);
        let r = if (r + PI).abs() < 1e-12 { PI } else { r };
        if !res.iter().any(|&q| lift1(q - r).abs() < 1e-9) {
            res.push(r);
        }
    }
    res
}

/// One root of E4: `(k', band sigma', slab velocity per outside frame, finite-difference velocity of the slab's `Q^m` band, residual of
/// `sigma' m omega(k') - sigma omega(k)` mod `2 pi`)`.
#[derive(Clone, Debug)]
pub struct Root {
    pub k: f64,
    pub band: i32,
    pub v: f64,
    pub v_fd: f64,
    pub resid: f64,
}

/// The phase `theta` of the eigenvalue `e^{-i theta}` of band `sigma'` of `Q(k)^m` at `k_a = x`, unwrapped near `ref_` : `sigma' m omega`.
fn slab_phase(k: [f64; 3], a: usize, x: f64, m: i32, band: i32) -> f64 {
    band as f64 * m as f64 * om_at(k, a, x)
}

/// The finite-difference velocity (per outside frame) of the band `sigma'` of `Q^m` at `k_a = x`: from the eigenvalue of the matrix power,
/// tracked by the band's eigenvector at `x` (not from `omega_grad`).
fn slab_vfd(k: [f64; 3], a: usize, x: f64, m: i32, band: i32) -> f64 {
    let h = 1e-6;
    let ph = |xx: f64| -> f64 {
        let mut kk = k;
        kk[a] = xx;
        let mut kk0 = k;
        kk0[a] = x;
        let q0 = beat(true, kk0);
        let v0 = if band > 0 { eig_plus(q0) } else { perp(eig_plus(q0)) };
        // the band vector at xx: the eigenvector of Q(xx) nearest v0
        let q = beat(true, kk);
        let (vp, vm) = (eig_plus(q), perp(eig_plus(q)));
        let v = if cnorm2(vdot(v0, vp)) >= cnorm2(vdot(v0, vm)) { vp } else { vm };
        let mut mat = M2_ID;
        let qm = mat_of_q(q);
        let mm = m.unsigned_abs() as usize;
        for _ in 0..mm {
            mat = m2mul(&qm, &mat);
        }
        let mut w = m2apply(&mat, v);
        if m < 0 {
            // inverse power: the adjoint
            let mut adj = M2_ZERO;
            for i in 0..2 {
                for j in 0..2 {
                    adj[i][j] = cconj(mat[j][i]);
                }
            }
            w = m2apply(&adj, v);
        }
        let e = vdot(v, w);
        // e = exp(-i theta)
        -e.1.atan2(e.0)
    };
    let (p, mm) = (ph(x + h), ph(x - h));
    lift1(p - mm) / (2.0 * h) / 3.0
}

/// The roots of E4 (ii) for the region `m` at the incident mode `k` of band `sigma` (+1), both slab band signs.
pub fn e4_roots(k: [f64; 3], a: usize, m: i32) -> Vec<Root> {
    let o0 = omega_of(beat(true, k));
    let mut out = Vec::new();
    if m == 0 {
        return out;
    }
    for band in [1i32, -1] {
        // e^{-i band m omega(k')} = e^{-i omega(k)}: wrap(band m omega(k') - omega(k)) = 0
        let f = |x: f64| lift1(slab_phase(k, a, x, m, band) - o0);
        for r in roots_of(f, 8192) {
            let mut kk = k;
            kk[a] = r;
            let v = band as f64 * m as f64 * omega_grad(kk).1[a] / 3.0;
            let v_fd = slab_vfd(k, a, r, m, band);
            out.push(Root { k: r, band, v, v_fd, resid: lift1(slab_phase(k, a, r, m, band) - o0).abs() });
        }
    }
    out
}

/// E4 (iv): `(N, N_R, N_L)` of the roots of `omega(k', k_b, k_c) = omega(k)` in the zone, right- and left-moving by `sigma omega'(k')`, `sigma = +`.
pub fn channel_count(k: [f64; 3], a: usize) -> (usize, usize, usize, Vec<(f64, f64)>) {
    let o0 = omega_of(beat(true, k));
    let rs = roots_of(|x| om_at(k, a, x) - o0, 8192);
    let mut nr = 0;
    let mut nl = 0;
    let mut v = Vec::new();
    for r in rs {
        let mut kk = k;
        kk[a] = r;
        let vel = omega_grad(kk).1[a] / 3.0;
        if vel > 0.0 {
            nr += 1;
        } else {
            nl += 1;
        }
        v.push((r, vel));
    }
    (nr + nl, nr, nl, v)
}

// ------------------------------------------------------------------------------------------------------------------------------
// the packet start (section 1, kinds P and H)
// ------------------------------------------------------------------------------------------------------------------------------

/// The cut radius `rho` (half-cells) of a state about the half-cell `c`: the smallest `rho` with the weight outside `[c - rho, c + rho]` at
/// most `eps`; returns `(rho, eps_cut)`.
pub fn cut_radius(e: &EL, c: usize, eps: f64) -> (usize, f64) {
    let n = e.n;
    let tot = e.norm();
    let mut inside = 0.0;
    for rho in 0..n / 2 {
        inside = if rho == 0 { e.weight(c) } else { inside + e.weight((c + n - rho) % n) + e.weight((c + rho) % n) };
        if tot - inside <= eps {
            return (rho, (tot - inside).max(0.0));
        }
    }
    (n / 2, 0.0)
}
