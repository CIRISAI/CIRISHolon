//! MOVING-READ-1 (`conformance/omega/MOVING_READ1_STAKE.md`, frozen at b0dbf878): a read with a place.
//!
//! The record's read acts on every momentum mode at once and so has no position. A1 gives the read a place:
//! channel (a) (C1), with Kraus operators `{P_off + (1 - 2p)^(1/2) P_on, (2p)^(1/2) P_on s_n}`, `2p = 1 - e^-h`,
//! `s_n` the spin along `(1,1,1)/sqrt 3`, acting on the plane `x1 + x2 + x3 = c + (d/3) S(n) mod L` (C2, C3),
//! once per beat at one place (C4).
//!
//! Two representations of the same walk:
//! - [`Block`]: the plane is invariant under translations with `t1 + t2 + t3 = 0`, so a plane wave `k` couples
//!   only to `k + q(1,1,1)`, `q in (2 pi / L) {0..2L-1}`. A block is `2 x 2L`, its density matrix `(4L)^2`.
//! - [`BoxWalk`]: the full box of paper 2, sites `n in Z_{2L}^3` (half-cells, `x = n/2`), two spin components;
//!   used for the gates that the blocks cannot see (T1 over all 27 translations, colour, and G5's check of
//!   the reduction itself).
//!
//! Conventions. A sub-step `(a, size)` at momentum `kappa` is the quaternion `rot(a, kappa_a size / 2)` of
//! [`held_reads::beat_from_n`], i.e. `exp(-i theta sigma_a)`; in position it moves the `sigma_a = +1`
//! component by `+size` half-cells and the `-1` component by `-size`. A plane wave is `e^{i k.x}`, `x = n/2`.
//! The front sum advances by `size / 2` cells per sub-step.

use crate::held_reads::{self, beat_from_n, dot3, Q};
use std::f64::consts::PI;

// ------------------------------------------------------------------------------------------------------------------------------
// complex numbers and 2x2 matrices (std only)
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq, Default)]
pub struct C {
    pub re: f64,
    pub im: f64,
}

impl C {
    pub const ZERO: C = C { re: 0.0, im: 0.0 };
    pub const ONE: C = C { re: 1.0, im: 0.0 };
    pub fn new(re: f64, im: f64) -> C {
        C { re, im }
    }
    pub fn cis(t: f64) -> C {
        C { re: t.cos(), im: t.sin() }
    }
    pub fn conj(self) -> C {
        C { re: self.re, im: -self.im }
    }
    pub fn norm2(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    pub fn abs(self) -> f64 {
        self.norm2().sqrt()
    }
    pub fn scale(self, s: f64) -> C {
        C { re: self.re * s, im: self.im * s }
    }
}
impl std::ops::Add for C {
    type Output = C;
    fn add(self, o: C) -> C {
        C { re: self.re + o.re, im: self.im + o.im }
    }
}
impl std::ops::Sub for C {
    type Output = C;
    fn sub(self, o: C) -> C {
        C { re: self.re - o.re, im: self.im - o.im }
    }
}
impl std::ops::Mul for C {
    type Output = C;
    fn mul(self, o: C) -> C {
        C { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
}
impl std::ops::Neg for C {
    type Output = C;
    fn neg(self) -> C {
        C { re: -self.re, im: -self.im }
    }
}
impl std::ops::AddAssign for C {
    fn add_assign(&mut self, o: C) {
        self.re += o.re;
        self.im += o.im;
    }
}

pub type M2 = [[C; 2]; 2];

pub fn m2_mul(a: &M2, b: &M2) -> M2 {
    let mut r = [[C::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            r[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j];
        }
    }
    r
}

pub fn m2_dag(a: &M2) -> M2 {
    [[a[0][0].conj(), a[1][0].conj()], [a[0][1].conj(), a[1][1].conj()]]
}

pub fn m2_add(a: &M2, b: &M2) -> M2 {
    [[a[0][0] + b[0][0], a[0][1] + b[0][1]], [a[1][0] + b[1][0], a[1][1] + b[1][1]]]
}

pub fn m2_scale(a: &M2, s: C) -> M2 {
    [[a[0][0] * s, a[0][1] * s], [a[1][0] * s, a[1][1] * s]]
}

/// `w - i (x s1 + y s2 + z s3)`: the SU(2) matrix of the unit quaternion `[w, x, y, z]` (quaternion unit `i` is `-i s1`).
pub fn su2(q: Q) -> M2 {
    let (w, x, y, z) = (q[0], q[1], q[2], q[3]);
    [[C::new(w, -z), C::new(-y, -x)], [C::new(y, -x), C::new(w, z)]]
}

/// `n . sigma` for a real unit vector.
pub fn pauli_dot(n: [f64; 3]) -> M2 {
    [[C::new(n[2], 0.0), C::new(n[0], -n[1])], [C::new(n[0], n[1]), C::new(-n[2], 0.0)]]
}

/// The `+1` eigenvector of `n . sigma`.
pub fn up_along(n: [f64; 3]) -> [C; 2] {
    if n[2] > -0.5 {
        let a = C::new(1.0 + n[2], 0.0);
        let b = C::new(n[0], n[1]);
        let nn = (a.norm2() + b.norm2()).sqrt();
        [a.scale(1.0 / nn), b.scale(1.0 / nn)]
    } else {
        let a = C::new(n[0], -n[1]);
        let b = C::new(1.0 - n[2], 0.0);
        let nn = (a.norm2() + b.norm2()).sqrt();
        [a.scale(1.0 / nn), b.scale(1.0 / nn)]
    }
}

/// Bloch vector of a spinor.
pub fn bloch(u: [C; 2]) -> [f64; 3] {
    let x = 2.0 * (u[0].conj() * u[1]).re;
    let y = 2.0 * (u[0].conj() * u[1]).im;
    let z = u[0].norm2() - u[1].norm2();
    [x, y, z]
}

pub fn diag() -> [f64; 3] {
    let s = 1.0 / 3.0f64.sqrt();
    [s, s, s]
}

// ------------------------------------------------------------------------------------------------------------------------------
// the carriers: sub-step lists in time order, the front sum
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Carrier {
    /// Beat P (`held_reads::SUBS`), started at frame `s`.
    Beat { start: usize },
    /// The frame `U = ABCBA`, axis order `0, 1, 2`.
    Frame,
    /// Arm C's `U(3k)`: beat P with every sub-step three times larger, started at frame `s`.
    Vc { start: usize },
}

impl Carrier {
    /// Sub-steps in TIME order as `(axis, size)`; the half-angle at momentum `kappa` is `kappa_a size / 2`.
    pub fn subs(&self) -> Vec<(usize, f64)> {
        match *self {
            Carrier::Beat { start } => rotate(&held_reads::SUBS, 5 * start),
            Carrier::Frame => vec![(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0)],
            Carrier::Vc { start } => rotate(&held_reads::SUBS, 5 * start).into_iter().map(|(a, s)| (a, 3.0 * s)).collect(),
        }
    }
    pub fn period_len(&self) -> usize {
        self.subs().len()
    }
}

fn rotate(v: &[(usize, f64)], r: usize) -> Vec<(usize, f64)> {
    let n = v.len();
    (0..n).map(|i| v[(i + r) % n]).collect()
}

/// The front sum `S` after the first `j` sub-steps of `subs` (cells).
pub fn front_partial(subs: &[(usize, f64)], j: usize) -> f64 {
    subs.iter().take(j).map(|t| t.1 / 2.0).sum()
}

/// The front sum over a whole period (cells).
pub fn front_period(subs: &[(usize, f64)]) -> f64 {
    subs.iter().map(|t| t.1 / 2.0).sum()
}

/// Where the read sits: the plane `x1 + x2 + x3 = sigma (mod L)` at the `b`-th application at place `j`.
#[derive(Clone, Copy, Debug)]
pub struct Plane {
    pub c: f64,
    /// `+3`, `-3` or `0` (in units of the front: `d/3` of its advance).
    pub d: f64,
}

impl Plane {
    pub fn sigma(&self, subs: &[(usize, f64)], place: usize, b: usize, l: usize) -> f64 {
        let s = front_period(subs) * b as f64 + front_partial(subs, place);
        (self.c + self.d / 3.0 * s).rem_euclid(l as f64)
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the channels
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Channel {
    /// C1, channel (a), on the plane.
    A,
    /// The record's read with no place: the transverse Bloch vector times `e^-h` on every site.
    Global,
    /// G1's plant: `(1 - f) id + f (Global)`, the read with no place diluted by `f`.
    Diluted,
}

/// `2p = 1 - e^-h`.
pub fn two_p(h: f64) -> f64 {
    1.0 - (-h).exp()
}

// ------------------------------------------------------------------------------------------------------------------------------
// the block
// ------------------------------------------------------------------------------------------------------------------------------

/// One transverse-momentum block: momenta `k + q (1,1,1)`, `q = 2 pi m / L`, `m = 0..2L-1`, two spin components each.
pub struct Block {
    pub l: usize,
    pub k: [f64; 3],
    pub subs: Vec<(usize, f64)>,
    pub place: usize,
    pub qs: Vec<f64>,
    /// The period's operator from `place` to `place` at each `q`.
    pub bq: Vec<M2>,
    /// `s_n` for the read's spin axis.
    pub sn: M2,
    pub n_axis: [f64; 3],
}

impl Block {
    pub fn new(l: usize, k: [f64; 3], subs: Vec<(usize, f64)>, place: usize, n_axis: [f64; 3]) -> Block {
        let nq = 2 * l;
        let qs: Vec<f64> = (0..nq).map(|m| 2.0 * PI * m as f64 / l as f64).collect();
        let bq = qs.iter().map(|q| su2(beat_from_n(&subs, [k[0] + q, k[1] + q, k[2] + q], place as f64))).collect();
        Block { l, k, subs, place, qs, bq, sn: pauli_dot(n_axis), n_axis }
    }
    pub fn dim(&self) -> usize {
        2 * self.qs.len()
    }
    pub fn f(&self) -> f64 {
        1.0 / (2.0 * self.l as f64)
    }
    /// The period's quaternion at `q = 0`.
    pub fn quat0(&self) -> Q {
        beat_from_n(&self.subs, self.k, self.place as f64)
    }
    /// Band `+`: the `+1` eigenvector of the period's own axis at `q = 0` (`None` on the cone).
    pub fn band_plus(&self) -> Option<[C; 2]> {
        let q = self.quat0();
        let v = [q[1], q[2], q[3]];
        let vn = dot3(v, v).sqrt();
        if vn < held_reads::CONE_BAR {
            return None;
        }
        Some(up_along([v[0] / vn, v[1] / vn, v[2] / vn]))
    }
    /// `cos theta` between the period's axis at `q = 0` and the read axis, from the quaternion (independent of the spinor).
    pub fn cos_theta(&self) -> f64 {
        let q = self.quat0();
        let v = [q[1], q[2], q[3]];
        dot3(v, self.n_axis) / dot3(v, v).sqrt()
    }
    /// `phi(q) = f^(1/2) e^{-i q sigma}`: `P_on = |phi><phi| (x) I`.
    pub fn phi(&self, sigma: f64) -> Vec<C> {
        let sf = self.f().sqrt();
        self.qs.iter().map(|q| C::cis(-q * sigma).scale(sf)).collect()
    }
    pub fn pure(&self, u: [C; 2], qi: usize) -> Vec<C> {
        let n = self.dim();
        let mut rho = vec![C::ZERO; n * n];
        for s in 0..2 {
            for t in 0..2 {
                rho[(2 * qi + s) * n + 2 * qi + t] = u[s] * u[t].conj();
            }
        }
        rho
    }

    /// One period of the walk: `rho_{qq'} <- B_q rho_{qq'} B_q'^dag`.
    pub fn walk(&self, rho: &mut [C]) {
        let n = self.dim();
        let nq = self.qs.len();
        for i in 0..nq {
            let bi = self.bq[i];
            for j in 0..nq {
                let bj = m2_dag(&self.bq[j]);
                let blk = [[rho[(2 * i) * n + 2 * j], rho[(2 * i) * n + 2 * j + 1]], [rho[(2 * i + 1) * n + 2 * j], rho[(2 * i + 1) * n + 2 * j + 1]]];
                let r = m2_mul(&m2_mul(&bi, &blk), &bj);
                rho[(2 * i) * n + 2 * j] = r[0][0];
                rho[(2 * i) * n + 2 * j + 1] = r[0][1];
                rho[(2 * i + 1) * n + 2 * j] = r[1][0];
                rho[(2 * i + 1) * n + 2 * j + 1] = r[1][1];
            }
        }
    }

    /// The read at plane `sigma` with `2p = two_p(h)`; [`Channel::A`] on the plane, or the variants.
    pub fn read(&self, rho: &mut [C], ch: Channel, sigma: f64, h: f64) {
        let n = self.dim();
        let nq = self.qs.len();
        let tp = two_p(h);
        match ch {
            Channel::A => {
                let phi = self.phi(sigma);
                let c = 1.0 - (1.0 - tp).sqrt();
                // A = (phi^dag (x) I) rho  (2 x n);  Bm = rho (phi (x) I)  (n x 2);  M = (phi^dag (x) I) rho (phi (x) I)
                let mut a = vec![C::ZERO; 2 * n];
                let mut bm = vec![C::ZERO; n * 2];
                for i in 0..nq {
                    let pc = phi[i].conj();
                    for s in 0..2 {
                        for col in 0..n {
                            a[s * n + col] += pc * rho[(2 * i + s) * n + col];
                        }
                    }
                }
                for row in 0..n {
                    for j in 0..nq {
                        for s in 0..2 {
                            bm[row * 2 + s] += rho[row * n + 2 * j + s] * phi[j];
                        }
                    }
                }
                let mut m = [[C::ZERO; 2]; 2];
                for s in 0..2 {
                    for t in 0..2 {
                        let mut acc = C::ZERO;
                        for j in 0..nq {
                            acc += a[s * n + 2 * j + t] * phi[j];
                        }
                        m[s][t] = acc;
                    }
                }
                let sms = m2_mul(&m2_mul(&self.sn, &m), &self.sn);
                let core = m2_add(&m2_scale(&m, C::new(c * c, 0.0)), &m2_scale(&sms, C::new(tp, 0.0)));
                for i in 0..nq {
                    for s in 0..2 {
                        let r = 2 * i + s;
                        for j in 0..nq {
                            for t in 0..2 {
                                let col = 2 * j + t;
                                let pr = phi[i] * a[s * n + col];
                                let rp = bm[r * 2 + t] * phi[j].conj();
                                let ppp = phi[i] * core[s][t] * phi[j].conj();
                                rho[r * n + col] = rho[r * n + col] - (pr + rp).scale(c) + ppp;
                            }
                        }
                    }
                }
            }
            Channel::Global | Channel::Diluted => {
                let e = (-h).exp();
                let (al, be) = ((1.0 + e) / 2.0, (1.0 - e) / 2.0);
                let w = if ch == Channel::Global { 1.0 } else { self.f() };
                for i in 0..nq {
                    for j in 0..nq {
                        let blk = [[rho[(2 * i) * n + 2 * j], rho[(2 * i) * n + 2 * j + 1]], [rho[(2 * i + 1) * n + 2 * j], rho[(2 * i + 1) * n + 2 * j + 1]]];
                        let ss = m2_mul(&m2_mul(&self.sn, &blk), &self.sn);
                        let g = m2_add(&m2_scale(&blk, C::new(al, 0.0)), &m2_scale(&ss, C::new(be, 0.0)));
                        let out = m2_add(&m2_scale(&blk, C::new(1.0 - w, 0.0)), &m2_scale(&g, C::new(w, 0.0)));
                        rho[(2 * i) * n + 2 * j] = out[0][0];
                        rho[(2 * i) * n + 2 * j + 1] = out[0][1];
                        rho[(2 * i + 1) * n + 2 * j] = out[1][0];
                        rho[(2 * i + 1) * n + 2 * j + 1] = out[1][1];
                    }
                }
            }
        }
    }

    /// The derivative of the channel in `2p` at `p = 0`, applied to `rho` (exact): the first-order superoperator.
    /// Channel (a): `-(P rho + rho P)/2 + P s rho s P`. Global and Diluted: `w (s rho s - rho)/2`.
    pub fn read_deriv(&self, rho: &[C], ch: Channel, sigma: f64) -> Vec<C> {
        let n = self.dim();
        let nq = self.qs.len();
        let mut out = vec![C::ZERO; n * n];
        match ch {
            Channel::A => {
                let phi = self.phi(sigma);
                // P as an n x n matrix
                let mut p = vec![C::ZERO; n * n];
                for i in 0..nq {
                    for j in 0..nq {
                        for s in 0..2 {
                            p[(2 * i + s) * n + 2 * j + s] = phi[i] * phi[j].conj();
                        }
                    }
                }
                let mut sfull = vec![C::ZERO; n * n];
                for i in 0..nq {
                    for s in 0..2 {
                        for t in 0..2 {
                            sfull[(2 * i + s) * n + 2 * i + t] = self.sn[s][t];
                        }
                    }
                }
                let mm = |x: &[C], y: &[C]| -> Vec<C> {
                    let mut r = vec![C::ZERO; n * n];
                    for i in 0..n {
                        for kk in 0..n {
                            let xv = x[i * n + kk];
                            if xv.re == 0.0 && xv.im == 0.0 {
                                continue;
                            }
                            for j in 0..n {
                                r[i * n + j] += xv * y[kk * n + j];
                            }
                        }
                    }
                    r
                };
                let prho = mm(&p, rho);
                let rhop = mm(rho, &p);
                let ps = mm(&p, &sfull);
                let sp = mm(&sfull, &p);
                let psrsp = mm(&mm(&ps, rho), &sp);
                for i in 0..n * n {
                    out[i] = psrsp[i] - (prho[i] + rhop[i]).scale(0.5);
                }
            }
            Channel::Global | Channel::Diluted => {
                let w = if ch == Channel::Global { 1.0 } else { self.f() };
                for i in 0..nq {
                    for j in 0..nq {
                        let blk = [[rho[(2 * i) * n + 2 * j], rho[(2 * i) * n + 2 * j + 1]], [rho[(2 * i + 1) * n + 2 * j], rho[(2 * i + 1) * n + 2 * j + 1]]];
                        let ss = m2_mul(&m2_mul(&self.sn, &blk), &self.sn);
                        for s in 0..2 {
                            for t in 0..2 {
                                out[(2 * i + s) * n + 2 * j + t] = (ss[s][t] - blk[s][t]).scale(0.5 * w);
                            }
                        }
                    }
                }
            }
        }
        out
    }

    /// `<psi| rho |psi>` for `psi = u` at `q` index `qi`.
    pub fn fidelity(&self, rho: &[C], u: [C; 2], qi: usize) -> f64 {
        let n = self.dim();
        let mut acc = C::ZERO;
        for s in 0..2 {
            for t in 0..2 {
                acc += u[s].conj() * rho[(2 * qi + s) * n + 2 * qi + t] * u[t];
            }
        }
        acc.re
    }
}

/// A block vector: spinor `u` at `q` index `qi`.
pub fn block_vec(blk: &Block, u: [C; 2], qi: usize) -> Vec<C> {
    let mut v = vec![C::ZERO; blk.dim()];
    v[2 * qi] = u[0];
    v[2 * qi + 1] = u[1];
    v
}

impl Block {
    pub fn pure_vec(&self, psi: &[C]) -> Vec<C> {
        let n = self.dim();
        let mut rho = vec![C::ZERO; n * n];
        for i in 0..n {
            for j in 0..n {
                rho[i * n + j] = psi[i] * psi[j].conj();
            }
        }
        rho
    }
    pub fn fidelity_vec(&self, rho: &[C], psi: &[C]) -> f64 {
        let n = self.dim();
        let mut acc = C::ZERO;
        for i in 0..n {
            if psi[i].re == 0.0 && psi[i].im == 0.0 {
                continue;
            }
            let mut row = C::ZERO;
            for j in 0..n {
                row += rho[i * n + j] * psi[j];
            }
            acc += psi[i].conj() * row;
        }
        acc.re
    }
    /// Kraus branch `i` of channel (a) at `sigma`, then one period of the walk, on a block vector.
    pub fn kraus_period_vec(&self, v: &[C], i: usize, sigma: f64, h: f64) -> Vec<C> {
        let nq = self.qs.len();
        let tp = two_p(h);
        let phi = self.phi(sigma);
        // (phi^dag (x) I) v
        let mut a = [C::ZERO; 2];
        for j in 0..nq {
            for s in 0..2 {
                a[s] += phi[j].conj() * v[2 * j + s];
            }
        }
        let mut out = vec![C::ZERO; v.len()];
        if i == 0 {
            let c = 1.0 - (1.0 - tp).sqrt();
            for j in 0..nq {
                for s in 0..2 {
                    out[2 * j + s] = v[2 * j + s] - (phi[j] * a[s]).scale(c);
                }
            }
        } else {
            let sa = [self.sn[0][0] * a[0] + self.sn[0][1] * a[1], self.sn[1][0] * a[0] + self.sn[1][1] * a[1]];
            for j in 0..nq {
                for s in 0..2 {
                    out[2 * j + s] = (phi[j] * sa[s]).scale(tp.sqrt());
                }
            }
        }
        for j in 0..nq {
            let b = self.bq[j];
            let x = [out[2 * j], out[2 * j + 1]];
            out[2 * j] = b[0][0] * x[0] + b[0][1] * x[1];
            out[2 * j + 1] = b[1][0] * x[0] + b[1][1] * x[1];
        }
        out
    }
}

/// The run of a pure block state `psi` under the moving read: `F(t)` after each of `beats` periods (read, then walk).
pub fn fidelity_series(blk: &Block, psi: &[C], ch: Channel, plane: Plane, h: f64, beats: usize) -> Vec<f64> {
    let mut rho = blk.pure_vec(psi);
    let mut f = Vec::with_capacity(beats);
    for b in 0..beats {
        let sigma = plane.sigma(&blk.subs, blk.place, b, blk.l);
        blk.read(&mut rho, ch, sigma, h);
        blk.walk(&mut rho);
        f.push(blk.fidelity_vec(&rho, psi));
    }
    f
}

/// Minus the least-squares slope of `ln F(t)` over `t in [t0, t1]` (`F` indexed from `t = 1`).
pub fn rate_fit(f: &[f64], t0: usize, t1: usize) -> f64 {
    let (mut sx, mut sy, mut sxx, mut sxy, mut n) = (0.0, 0.0, 0.0, 0.0, 0.0);
    for t in t0..=t1 {
        let x = t as f64;
        let y = f[t - 1].ln();
        sx += x;
        sy += y;
        sxx += x * x;
        sxy += x * y;
        n += 1.0;
    }
    -(n * sxy - sx * sy) / (n * sxx - sx * sx)
}

/// The staked rate: fitted over 64 to 512 beats at `h` and `h/2`; first order `a = (4 G(h/2) - G(h)) / h`, second order
/// `b = (2 G(h) - 4 G(h/2)) / h^2` (Richardson).
pub struct Rates {
    pub g_h: f64,
    pub g_h2: f64,
    pub first: f64,
    pub second: f64,
}

pub fn rates(blk: &Block, psi: &[C], ch: Channel, plane: Plane, h: f64) -> Rates {
    let f1 = fidelity_series(blk, psi, ch, plane, h, 512);
    let f2 = fidelity_series(blk, psi, ch, plane, h / 2.0, 512);
    let g_h = rate_fit(&f1, 64, 512);
    let g_h2 = rate_fit(&f2, 64, 512);
    Rates { g_h, g_h2, first: (4.0 * g_h2 - g_h) / h, second: (2.0 * g_h - 4.0 * g_h2) / (h * h) }
}

/// G1: the exact first-order loss per application, `-<psi| dR/d(2p) (psi psi^dag) |psi>`, through the instrument's own channel.
pub fn first_order_loss(blk: &Block, u: [C; 2], ch: Channel, sigma: f64) -> f64 {
    let rho = blk.pure(u, 0);
    let d = blk.read_deriv(&rho, ch, sigma);
    -blk.fidelity(&d, u, 0)
}

// ------------------------------------------------------------------------------------------------------------------------------
// the full box (gates only)
// ------------------------------------------------------------------------------------------------------------------------------

/// The box of paper 2: `n in Z_{2L}^3` half-cells, two spin components; index `((n0 * 2L + n1) * 2L + n2) * 2 + s`.
pub struct BoxWalk {
    pub l: usize,
    pub m: usize,
}

impl BoxWalk {
    pub fn new(l: usize) -> BoxWalk {
        BoxWalk { l, m: 2 * l }
    }
    pub fn sites(&self) -> usize {
        self.m * self.m * self.m
    }
    pub fn dim(&self) -> usize {
        2 * self.sites()
    }
    pub fn site(&self, n: [usize; 3]) -> usize {
        (n[0] * self.m + n[1]) * self.m + n[2]
    }
    pub fn coords(&self, s: usize) -> [usize; 3] {
        [s / (self.m * self.m), (s / self.m) % self.m, s % self.m]
    }
    /// The front sum `x1 + x2 + x3` of a site, in cells, mod `L`.
    pub fn sum(&self, s: usize) -> f64 {
        let n = self.coords(s);
        ((n[0] + n[1] + n[2]) as f64 / 2.0).rem_euclid(self.l as f64)
    }
    /// One sub-step `exp(-i theta sigma_a)` in position: the `sigma_a = +1` part moves `+size` half-cells, `-1` moves `-size`.
    pub fn substep(&self, v: &[C], a: usize, size: f64) -> Vec<C> {
        let sz = size.round() as i64;
        assert!((size - sz as f64).abs() < 1e-12);
        let m = self.m as i64;
        let pa = pauli_dot([(a == 0) as u8 as f64, (a == 1) as u8 as f64, (a == 2) as u8 as f64]);
        let mut out = vec![C::ZERO; v.len()];
        for s in 0..self.sites() {
            let n = self.coords(s);
            // projections at the source site: P+ = (1 + sigma_a)/2, P- = (1 - sigma_a)/2
            let x = [v[2 * s], v[2 * s + 1]];
            let sx = [pa[0][0] * x[0] + pa[0][1] * x[1], pa[1][0] * x[0] + pa[1][1] * x[1]];
            let plus = [(x[0] + sx[0]).scale(0.5), (x[1] + sx[1]).scale(0.5)];
            let minus = [(x[0] - sx[0]).scale(0.5), (x[1] - sx[1]).scale(0.5)];
            let mut np = n;
            np[a] = ((n[a] as i64 + sz).rem_euclid(m)) as usize;
            let mut nm = n;
            nm[a] = ((n[a] as i64 - sz).rem_euclid(m)) as usize;
            let (tp, tm) = (self.site(np), self.site(nm));
            out[2 * tp] += plus[0];
            out[2 * tp + 1] += plus[1];
            out[2 * tm] += minus[0];
            out[2 * tm + 1] += minus[1];
        }
        out
    }
    /// The sub-steps of a period from `place` (one full period, cyclic), applied in time order.
    pub fn period(&self, v: &[C], subs: &[(usize, f64)], place: usize) -> Vec<C> {
        let nsub = subs.len();
        let mut w = v.to_vec();
        for j in 0..nsub {
            let (a, s) = subs[(place + j) % nsub];
            w = self.substep(&w, a, s);
        }
        w
    }
    /// The on-plane mask for a plane `sum(x) = sigma (mod L)` (or the tilted plant `x1 + x2 + 2 x3`).
    pub fn mask(&self, sigma: f64, tilted: bool, along_e1: bool) -> Vec<bool> {
        (0..self.sites())
            .map(|s| {
                let n = self.coords(s);
                let val = if along_e1 {
                    n[0] as f64 / 2.0
                } else if tilted {
                    (n[0] + n[1] + 2 * n[2]) as f64 / 2.0
                } else {
                    (n[0] + n[1] + n[2]) as f64 / 2.0
                };
                ((val - sigma).rem_euclid(self.l as f64)).abs() < 1e-9 || ((val - sigma).rem_euclid(self.l as f64) - self.l as f64).abs() < 1e-9
            })
            .collect()
    }
    /// Kraus operator `i` of channel (a) on vector `v`: `K0 = P_off + (1-2p)^(1/2) P_on`, `K1 = (2p)^(1/2) P_on s_n`.
    pub fn kraus(&self, v: &[C], mask: &[bool], i: usize, h: f64, n_axis: [f64; 3]) -> Vec<C> {
        let tp = two_p(h);
        let sn = pauli_dot(n_axis);
        let mut out = vec![C::ZERO; v.len()];
        for s in 0..self.sites() {
            let x = [v[2 * s], v[2 * s + 1]];
            if i == 0 {
                let w = if mask[s] { (1.0 - tp).sqrt() } else { 1.0 };
                out[2 * s] = x[0].scale(w);
                out[2 * s + 1] = x[1].scale(w);
            } else if mask[s] {
                let r = tp.sqrt();
                out[2 * s] = (sn[0][0] * x[0] + sn[0][1] * x[1]).scale(r);
                out[2 * s + 1] = (sn[1][0] * x[0] + sn[1][1] * x[1]).scale(r);
            }
        }
        out
    }
    pub fn plane_wave(&self, k: [f64; 3], u: [C; 2]) -> Vec<C> {
        let norm = 1.0 / (self.sites() as f64).sqrt();
        let mut v = vec![C::ZERO; self.dim()];
        for s in 0..self.sites() {
            let n = self.coords(s);
            let ph = (k[0] * n[0] as f64 + k[1] * n[1] as f64 + k[2] * n[2] as f64) / 2.0;
            let e = C::cis(ph).scale(norm);
            v[2 * s] = e * u[0];
            v[2 * s + 1] = e * u[1];
        }
        v
    }
    /// Multiply by the momentum translation `e^{i delta . x}`.
    pub fn translate_k(&self, v: &[C], delta: [f64; 3]) -> Vec<C> {
        let mut out = v.to_vec();
        for s in 0..self.sites() {
            let n = self.coords(s);
            let e = C::cis((delta[0] * n[0] as f64 + delta[1] * n[1] as f64 + delta[2] * n[2] as f64) / 2.0);
            out[2 * s] = out[2 * s] * e;
            out[2 * s + 1] = out[2 * s + 1] * e;
        }
        out
    }
    /// Colour `K` on the box: site `n -> rho n` with `rho(n0, n1, n2) = (n2, n0, n1)`, spin by `vq` (a unit quaternion),
    /// then a shift by `shift` half-cells along `(1,1,1)`.
    pub fn colour(&self, v: &[C], vq: Q, shift: i64) -> Vec<C> {
        let vm = su2(vq);
        let m = self.m as i64;
        let mut out = vec![C::ZERO; v.len()];
        for s in 0..self.sites() {
            let n = self.coords(s);
            let rn = [n[2], n[0], n[1]];
            let t = rn.map(|x| ((x as i64 + shift).rem_euclid(m)) as usize);
            let ts = self.site(t);
            let x = [v[2 * s], v[2 * s + 1]];
            out[2 * ts] = vm[0][0] * x[0] + vm[0][1] * x[1];
            out[2 * ts + 1] = vm[1][0] * x[0] + vm[1][1] * x[1];
        }
        out
    }
}

pub fn vnorm(v: &[C]) -> f64 {
    v.iter().map(|c| c.norm2()).sum::<f64>().sqrt()
}

pub fn vdiff(a: &[C], b: &[C]) -> f64 {
    a.iter().zip(b).map(|(x, y)| (*x - *y).norm2()).sum::<f64>().sqrt()
}

pub fn vdot(a: &[C], b: &[C]) -> C {
    let mut acc = C::ZERO;
    for (x, y) in a.iter().zip(b) {
        acc += x.conj() * *y;
    }
    acc
}

/// A deterministic pseudo-random complex vector (SplitMix64).
pub fn rand_vec(n: usize, seed: u64) -> Vec<C> {
    let mut st = seed;
    let mut next = || {
        st = st.wrapping_add(0x9E3779B97F4A7C15);
        let mut z = st;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
        z ^= z >> 31;
        (z >> 11) as f64 / (1u64 << 53) as f64 - 0.5
    };
    (0..n).map(|_| C::new(next(), next())).collect()
}

pub fn rand_u01(seed: &mut u64) -> f64 {
    *seed = seed.wrapping_add(0x9E3779B97F4A7C15);
    let mut z = *seed;
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
    z ^= z >> 31;
    (z >> 11) as f64 / (1u64 << 53) as f64
}

// ------------------------------------------------------------------------------------------------------------------------------
// the full-box density matrix (G5 only)
// ------------------------------------------------------------------------------------------------------------------------------

pub struct BoxRho {
    pub n: usize,
    pub rho: Vec<C>,
}

impl BoxRho {
    pub fn pure(v: &[C]) -> BoxRho {
        let n = v.len();
        let mut rho = vec![C::ZERO; n * n];
        for i in 0..n {
            for j in 0..n {
                rho[i * n + j] = v[i] * v[j].conj();
            }
        }
        BoxRho { n, rho }
    }
    /// `rho <- U rho U^dag` for a linear map `U` given as a function on vectors, `threads` in parallel over columns/rows.
    pub fn conj_by<F: Fn(&[C]) -> Vec<C> + Sync>(&mut self, u: F, threads: usize) {
        let n = self.n;
        // U rho: columns
        let cols: Vec<usize> = (0..n).collect();
        let rho = &self.rho;
        let newcols = held_reads::par_map(&cols, threads, |&j| {
            let col: Vec<C> = (0..n).map(|i| rho[i * n + j]).collect();
            u(&col)
        });
        let mut ur = vec![C::ZERO; n * n];
        for (j, c) in newcols.iter().enumerate() {
            for i in 0..n {
                ur[i * n + j] = c[i];
            }
        }
        // (U rho) U^dag: row r -> conj(U conj(r))
        let rows: Vec<usize> = (0..n).collect();
        let urr = &ur;
        let newrows = held_reads::par_map(&rows, threads, |&i| {
            let row: Vec<C> = (0..n).map(|j| urr[i * n + j].conj()).collect();
            u(&row).into_iter().map(|c| c.conj()).collect::<Vec<C>>()
        });
        for (i, r) in newrows.iter().enumerate() {
            self.rho[i * n..(i + 1) * n].copy_from_slice(r);
        }
    }
    /// `sum_i K_i rho K_i^dag` for channel (a) on a mask.
    pub fn read(&mut self, bw: &BoxWalk, mask: &[bool], h: f64, n_axis: [f64; 3], threads: usize) {
        let mut a = BoxRho { n: self.n, rho: self.rho.clone() };
        a.conj_by(|v| bw.kraus(v, mask, 0, h, n_axis), threads);
        let mut b = BoxRho { n: self.n, rho: self.rho.clone() };
        b.conj_by(|v| bw.kraus(v, mask, 1, h, n_axis), threads);
        for i in 0..self.rho.len() {
            self.rho[i] = a.rho[i] + b.rho[i];
        }
    }
    pub fn expect(&self, v: &[C]) -> C {
        let n = self.n;
        let mut acc = C::ZERO;
        for i in 0..n {
            if v[i].re == 0.0 && v[i].im == 0.0 {
                continue;
            }
            let mut row = C::ZERO;
            for j in 0..n {
                row += self.rho[i * n + j] * v[j];
            }
            acc += v[i].conj() * row;
        }
        acc
    }
    /// `<a| rho |b>`.
    pub fn elem(&self, a: &[C], b: &[C]) -> C {
        let n = self.n;
        let mut rb = vec![C::ZERO; n];
        for i in 0..n {
            let mut acc = C::ZERO;
            for j in 0..n {
                acc += self.rho[i * n + j] * b[j];
            }
            rb[i] = acc;
        }
        vdot(a, &rb)
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// R-c3 and bar X
// ------------------------------------------------------------------------------------------------------------------------------

pub fn legendre(j: usize, x: f64) -> f64 {
    if j == 0 {
        return 1.0;
    }
    let (mut p0, mut p1) = (1.0, x);
    for n in 1..j {
        let p2 = ((2 * n + 1) as f64 * x * p1 - n as f64 * p0) / (n + 1) as f64;
        p0 = p1;
        p1 = p2;
    }
    p1
}

/// `n` points on the unit sphere (Fibonacci lattice): the stake's "2,000-point sphere" and the orientation grid.
pub fn fibonacci_sphere(n: usize) -> Vec<[f64; 3]> {
    let ga = PI * (3.0 - 5.0f64.sqrt());
    (0..n)
        .map(|i| {
            let z = 1.0 - (2.0 * i as f64 + 1.0) / n as f64;
            let r = (1.0 - z * z).sqrt();
            let t = ga * i as f64;
            [r * t.cos(), r * t.sin(), z]
        })
        .collect()
}

/// Projections `c_j(n) = (2j+1)/N sum_p g(p) P_j(p . n)` for `j = 0..=jmax`, for each orientation `n`, normalised by `c_0`.
pub fn harmonic_profile(g: &[f64], pts: &[[f64; 3]], axes: &[[f64; 3]], jmax: usize, threads: usize) -> Vec<Vec<f64>> {
    let np = pts.len() as f64;
    held_reads::par_map(axes, threads, |n| {
        let mut c = vec![0.0; jmax + 1];
        for (p, gv) in pts.iter().zip(g) {
            let x = dot3(*p, *n);
            for j in 0..=jmax {
                c[j] += gv * legendre(j, x);
            }
        }
        let c0 = c[0] / np;
        (0..=jmax).map(|j| (2 * j + 1) as f64 * c[j] / np / c0).collect()
    })
}

/// One experiment of bar X: the value of `Dm2_32` (1e-3 eV^2), its symmetrised error, and its factors `a_j`.
#[derive(Clone, Debug)]
pub struct Exp {
    pub name: &'static str,
    pub y: f64,
    pub s: f64,
    pub a: Vec<f64>,
}

/// `chi^2` of `y_e = D0 (1 + sum_{j>=1} r_j a_{j,e})` with `D0` fitted (weighted least squares).
pub fn chi2(exps: &[Exp], r: &[f64]) -> f64 {
    let m: Vec<f64> = exps.iter().map(|e| 1.0 + (1..r.len()).map(|j| r[j] * e.a[j]).sum::<f64>()).collect();
    let (mut num, mut den) = (0.0, 0.0);
    for (e, mi) in exps.iter().zip(&m) {
        let w = 1.0 / (e.s * e.s);
        num += w * e.y * mi;
        den += w * mi * mi;
    }
    let d0 = num / den;
    exps.iter().zip(&m).map(|(e, mi)| ((e.y - d0 * mi) / e.s).powi(2)).sum()
}

pub const R_EARTH: f64 = 6371.0;

pub fn ecef(lat: f64, lon: f64) -> [f64; 3] {
    let (la, lo) = (lat.to_radians(), lon.to_radians());
    [R_EARTH * la.cos() * lo.cos(), R_EARTH * la.cos() * lo.sin(), R_EARTH * la.sin()]
}

/// The unit chord from site `a` to site `b` and its length.
pub fn chord(a: (f64, f64), b: (f64, f64)) -> ([f64; 3], f64) {
    let (pa, pb) = (ecef(a.0, a.1), ecef(b.0, b.1));
    let d = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
    let l = dot3(d, d).sqrt();
    ([d[0] / l, d[1] / l, d[2] / l], l)
}

/// Daya Bay (arXiv:1610.04802 Table 1; X due north): the six cores and the far hall EH3 (mean of AD4..AD7), metres.
pub const DYB_CORES: [(f64, f64); 6] = [(359.20, 411.49), (448.00, 411.00), (-319.67, -540.75), (-267.06, -469.21), (-543.28, -954.70), (-490.69, -883.15)];
pub const DYB_EH3: (f64, f64) = (941.0, -1419.5);
pub const DYB_LAT: f64 = 22.5953;

/// Bar X's fixed factors `a_j` (j = 0..=jmax) for T2K, NOvA, Daya Bay and Super-K, with the values the stake froze.
pub fn barx_fixed(jmax: usize) -> Vec<Exp> {
    let (ut2k, _) = chord((36.445, 140.606), (36.425722, 137.310306));
    let (unova, _) = chord((41.83194, -88.25722), (48.37917, -92.83361));
    let lat = DYB_LAT.to_radians();
    let mut w = Vec::new();
    let mut cz = Vec::new();
    for (x, y) in DYB_CORES {
        let (dx, dy) = (DYB_EH3.0 - x, DYB_EH3.1 - y);
        let l = (dx * dx + dy * dy).sqrt();
        w.push(1.0 / (l * l));
        cz.push(lat.cos() * dx / l);
    }
    let ws: f64 = w.iter().sum();
    let aj = |c: f64| -> Vec<f64> { (0..=jmax).map(|j| legendre(j, c)).collect() };
    let dyb: Vec<f64> = (0..=jmax).map(|j| w.iter().zip(&cz).map(|(wi, c)| wi * legendre(j, *c)).sum::<f64>() / ws).collect();
    let sk: Vec<f64> = (0..=jmax).map(|j| if j == 0 { 1.0 } else { 0.0 }).collect();
    vec![
        Exp { name: "T2K", y: 2.494, s: (0.041 + 0.058) / 2.0, a: aj(ut2k[2]) },
        Exp { name: "NOvA", y: 2.41, s: 0.07, a: aj(unova[2]) },
        Exp { name: "Daya Bay", y: 2.466, s: 0.060, a: dyb },
        Exp { name: "Super-K atm", y: 2.40, s: (0.07 + 0.09) / 2.0, a: sk },
    ]
}

/// IceCube DeepCore with a zenith weighting `w` over `nbin` equal sub-bins of `cos zenith in [-1, 0.04]` (at the Pole the zenith is
/// the angle to Earth's axis); the bin averages of `P_j` are taken on a fine grid.
pub fn icecube(w: &[f64], jmax: usize) -> Exp {
    let nb = w.len();
    let (lo, hi) = (-1.0, 0.04);
    let ws: f64 = w.iter().sum();
    let mut a = vec![0.0; jmax + 1];
    for (b, wb) in w.iter().enumerate() {
        let (c0, c1) = (lo + (hi - lo) * b as f64 / nb as f64, lo + (hi - lo) * (b + 1) as f64 / nb as f64);
        let ns = 64;
        for j in 0..=jmax {
            let mut s = 0.0;
            for i in 0..ns {
                let c = c0 + (c1 - c0) * (i as f64 + 0.5) / ns as f64;
                s += legendre(j, c);
            }
            a[j] += wb * s / ns as f64;
        }
    }
    for x in a.iter_mut() {
        *x /= ws;
    }
    Exp { name: "IceCube DeepCore", y: 2.40, s: (0.05 + 0.04) / 2.0, a }
}

/// IceCube purely vertical (the vertical corner).
pub fn icecube_vertical(jmax: usize) -> Exp {
    Exp { name: "IceCube DeepCore", y: 2.40, s: (0.05 + 0.04) / 2.0, a: (0..=jmax).map(|j| legendre(j, -1.0)).collect() }
}

/// The weightings searched for the least-excluding one: the segment uniform -> vertical (101 points; vertical is the lowest sub-bin
/// made a delta), and `nrand` random shapes over `nbin` sub-bins (powers 1, 3 and 10 of uniform draws, so spiky shapes too), plus each
/// sub-bin alone. Returned as the IceCube rows.
pub fn icecube_weightings(nbin: usize, nrand: usize, jmax: usize, seed: u64) -> (Vec<Exp>, Vec<Exp>) {
    let mut seg = Vec::new();
    for i in 0..=100 {
        let t = i as f64 / 100.0;
        let mut e = icecube(&vec![1.0; nbin], jmax);
        let v = icecube_vertical(jmax);
        for j in 0..=jmax {
            e.a[j] = (1.0 - t) * e.a[j] + t * v.a[j];
        }
        seg.push(e);
    }
    let mut rnd = Vec::new();
    let mut st = seed;
    for r in 0..nrand {
        let pw = [1.0, 3.0, 10.0][r % 3];
        let w: Vec<f64> = (0..nbin).map(|_| rand_u01(&mut st).powf(pw)).collect();
        rnd.push(icecube(&w, jmax));
    }
    for b in 0..nbin {
        let mut w = vec![0.0; nbin];
        w[b] = 1.0;
        rnd.push(icecube(&w, jmax));
    }
    (seg, rnd)
}

/// For one law (its harmonic profile over orientations) and one IceCube row: the smallest `Delta chi^2` over orientations, and the
/// fraction of orientations with `Delta chi^2 >= 9`.
pub fn barx_eval(fixed: &[Exp], ic: &Exp, profile: &[Vec<f64>]) -> (f64, f64) {
    let mut exps = fixed.to_vec();
    exps.push(ic.clone());
    let jmax = profile[0].len() - 1;
    let iso = chi2(&exps, &vec![0.0; jmax + 1]);
    let mut dmin = f64::INFINITY;
    let mut excl = 0usize;
    for r in profile {
        let d = chi2(&exps, r) - iso;
        if d < dmin {
            dmin = d;
        }
        if d >= 9.0 {
            excl += 1;
        }
    }
    (dmin, excl as f64 / profile.len() as f64)
}
