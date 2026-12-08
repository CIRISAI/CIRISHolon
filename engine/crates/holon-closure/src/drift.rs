//! DRIFT-1: the instrument. Stake `conformance/omega/DRIFT1_STAKE.md` and amendment `DRIFT1_AMEND1.md` (both frozen). The reading of each
//! section, and everything not implemented, is in `conformance/omega/DRIFT1_CODE_NOTES.md`. Every tolerance used by the campaign is named
//! at its use, with the stake's section. Std only, no randomness except the deterministic generator of `lipschitz_check`.
//!
//! Three things live here, so that the example `drift1` is a thin caller:
//!
//! 1. the MODE LEVEL: the symmetric lift, the driven beat (`beat_driven`), the jets of `omega` to third order (`omega_jets`), the closed
//!    forms `c1`, `c2` and the exact driven velocity (T1, T3), the swing and ratchet profiles, the adiabatic cycle displacement (T5),
//!    the exact spinor product with its `k` derivative (`exact_cycle`) and the leakage into the lower band;
//! 2. the PATTERNS: the 108 held patterns of the diagonal read and their `sigma` orbits (HELD-CHARGE-1's list, unchanged), the charge,
//!    the statistics of the branches (Pearson, Spearman, the critical `r`);
//! 3. the WALKER: the driven lattice walker (`Walker`), its transforms, the Gaussian packet and its centre of weight.
//!
//! Nothing here prints. `Fault` carries the deliberate faults of the stake's section 10 that live in library code (and the amendment's
//! two); the numbering is the stake's, the amendment's are 117 and 118.
use crate::held_charge::{self, sigma_cyc, HeldMode};
use crate::held_reads::*;
use std::f64::consts::PI;
use std::sync::OnceLock;

// ------------------------------------------------------------------------------------------------------------------------------
// faults (stake section 10, amendment plants)
// ------------------------------------------------------------------------------------------------------------------------------

/// A deliberate fault. `Fault(0)` is none. The library honours the ones that live in library code; the example honours the rest.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct Fault(pub u16);
impl Fault {
    pub const NONE: Fault = Fault(0);
    pub fn is(self, n: u16) -> bool {
        self.0 == n
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// small complex 2x2 algebra
// ------------------------------------------------------------------------------------------------------------------------------

pub type C = (f64, f64);
pub type V2 = [C; 2];
pub type M2 = [[C; 2]; 2];

#[inline]
pub fn cadd(a: C, b: C) -> C {
    (a.0 + b.0, a.1 + b.1)
}
#[inline]
pub fn csub(a: C, b: C) -> C {
    (a.0 - b.0, a.1 - b.1)
}
#[inline]
pub fn cmul(a: C, b: C) -> C {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
#[inline]
pub fn cconj(a: C) -> C {
    (a.0, -a.1)
}
#[inline]
pub fn cnorm2(a: C) -> f64 {
    a.0 * a.0 + a.1 * a.1
}

pub const M2_ID: M2 = [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (1.0, 0.0)]];
pub const M2_ZERO: M2 = [[(0.0, 0.0); 2]; 2];

pub fn m2mul(x: &M2, y: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            let mut s = (0.0, 0.0);
            for k in 0..2 {
                s = cadd(s, cmul(x[i][k], y[k][j]));
            }
            o[i][j] = s;
        }
    }
    o
}

pub fn m2add(x: &M2, y: &M2) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cadd(x[i][j], y[i][j]);
        }
    }
    o
}

pub fn m2apply(m: &M2, v: V2) -> V2 {
    [cadd(cmul(m[0][0], v[0]), cmul(m[0][1], v[1])), cadd(cmul(m[1][0], v[0]), cmul(m[1][1], v[1]))]
}

/// `<a|b>`.
pub fn vdot(a: V2, b: V2) -> C {
    cadd(cmul(cconj(a[0]), b[0]), cmul(cconj(a[1]), b[1]))
}

/// The matrix of the unit quaternion `q = (u0, u)` in the walk's convention (`rot(0, th)` is `exp(-i th sigma_x)`, so `q` is
/// `u0 - i u . sigma`): the product of quaternions (`held_reads::mul`) is the product of these matrices, newest on the left. The matrix is
/// LINEAR in `q`, so the same map turns a derivative of a quaternion into the derivative of its matrix.
pub fn mat_of_q(q: Q) -> M2 {
    [[(q[0], -q[3]), (-q[2], -q[1])], [(q[2], -q[1]), (q[0], q[3])]]
}

/// The band `+`: the eigenvector of `n . sigma` for `+1`, `n = u/|u|`, which is the eigenvector of the beat matrix with eigenvalue
/// `exp(-i omega)`; an undriven packet built on it moves by `+d omega/dk` cells per beat (stake section 2, "the band and the sign").
pub fn eig_plus(q: Q) -> V2 {
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let (n1, n2, n3) = (q[1] / vn, q[2] / vn, q[3] / vn);
    if n3 >= 0.0 {
        let nrm = (2.0 * (1.0 + n3)).sqrt();
        [((1.0 + n3) / nrm, 0.0), (n1 / nrm, n2 / nrm)]
    } else {
        let nrm = (2.0 * (1.0 - n3)).sqrt();
        [(n1 / nrm, -n2 / nrm), ((1.0 - n3) / nrm, 0.0)]
    }
}

/// The orthogonal complement of `v`: the band `-`.
pub fn perp(v: V2) -> V2 {
    [(-v[1].0, v[1].1), (v[0].0, -v[0].1)]
}

/// Multiply `v` by the phase that makes `<reference|v>` real and positive.
pub fn fix_gauge(reference: V2, v: V2) -> V2 {
    let o = vdot(reference, v);
    let m = cnorm2(o).sqrt();
    if m < 1e-300 {
        return v;
    }
    let ph = (o.0 / m, -o.1 / m);
    [cmul(ph, v[0]), cmul(ph, v[1])]
}

// ------------------------------------------------------------------------------------------------------------------------------
// the lift (stake section "Which k_a is scaled")
// ------------------------------------------------------------------------------------------------------------------------------

/// Every component into `(-pi, pi]`.
pub fn lift(k: [f64; 3]) -> [f64; 3] {
    k.map(|x| {
        let y = x.rem_euclid(2.0 * PI);
        if y > PI {
            y - 2.0 * PI
        } else {
            y
        }
    })
}

/// Every component into `[-pi, pi)`, the other lift for an edge component.
pub fn lift_minus(k: [f64; 3]) -> [f64; 3] {
    k.map(|x| {
        let y = x.rem_euclid(2.0 * PI);
        if y >= PI {
            y - 2.0 * PI
        } else {
            y
        }
    })
}

/// The symmetric lift of the held momentum `m32` (multiples of 4), exactly `pi j / 4` with `j` in `-3..=4`.
pub fn lift_m32(m32: [usize; 3]) -> [f64; 3] {
    m32.map(|m| {
        let j = (m / 4) as i64;
        let j = if j > 4 { j - 8 } else { j };
        PI * j as f64 / 4.0
    })
}

/// `k` with the driven component on the other side of the edge: `+pi -> -pi` (only the driven axis matters, stake section 2).
pub fn with_minus_edge(k: [f64; 3], a: usize) -> [f64; 3] {
    let mut o = k;
    if (o[a] - PI).abs() < 1e-12 {
        o[a] = -PI;
    }
    o
}

/// The drive's momentum map `S_a(lambda) k`.
pub fn scaled(k: [f64; 3], a: usize, lam: f64) -> [f64; 3] {
    let mut o = k;
    o[a] *= 1.0 + lam;
    o
}

// ------------------------------------------------------------------------------------------------------------------------------
// the beat, the driven beat, the gradient of the beat
// ------------------------------------------------------------------------------------------------------------------------------

/// The coefficient of the angle of sub-step `s`: `SUBS` gives the size in half-cells, the angle is `z k_a / 2`.
fn coef(s: usize) -> f64 {
    SUBS[s].1 / 2.0
}

/// T1's literal construction: the walk with every turn angle of axis `a` multiplied by `1 + lambda`, in the grouping of `held_reads::beat`.
/// Faults 1 (only the half-angle sub-steps scaled), 2 (axis `a + 1` scaled), 11 (`(1 + lambda)^2`).
pub fn beat_driven(k: [f64; 3], a: usize, lam: f64, fault: Fault) -> Q {
    let ax = if fault.is(2) { (a + 1) % 3 } else { a };
    let f = if fault.is(11) { (1.0 + lam) * (1.0 + lam) } else { 1.0 + lam };
    let frame_d = |o: [usize; 3]| -> Q {
        let sc = |i: usize, half: bool| if o[i] == ax && !(fault.is(1) && !half) { f } else { 1.0 };
        let a_ = rot(o[0], sc(0, true) * (k[o[0]] / 2.0));
        let b_ = rot(o[1], sc(1, true) * (k[o[1]] / 2.0));
        let c_ = rot(o[2], sc(2, false) * k[o[2]]);
        mul(a_, mul(b_, mul(c_, mul(b_, a_))))
    };
    mul(frame_d([2, 0, 1]), mul(frame_d([1, 2, 0]), frame_d([0, 1, 2])))
}

/// The beat quaternion and its three partial derivatives in the momentum components, by the product rule on the 15 factors.
pub fn beat_grad(k: [f64; 3]) -> (Q, [Q; 3]) {
    let mut t = [[0.0f64; 4]; 15];
    let mut dt = [[0.0f64; 4]; 15];
    for s in 0..15 {
        let (ax, _) = SUBS[s];
        let th = coef(s) * k[ax];
        t[s] = rot(ax, th);
        let c = coef(s);
        let mut d = [0.0f64; 4];
        d[0] = -c * th.sin();
        d[ax + 1] = c * th.cos();
        dt[s] = d;
    }
    let mut prefix = [[1.0, 0.0, 0.0, 0.0]; 16];
    for s in 0..15 {
        prefix[s + 1] = mul(t[s], prefix[s]);
    }
    let mut suffix = [[1.0, 0.0, 0.0, 0.0]; 16];
    // suffix[s] = T14 ... T_s (product of the factors from s to 14), suffix[15] = identity
    for s in (0..15).rev() {
        suffix[s] = mul(suffix[s + 1], t[s]);
    }
    let mut dq = [[0.0f64; 4]; 3];
    for s in 0..15 {
        let (ax, _) = SUBS[s];
        let term = mul(suffix[s + 1], mul(dt[s], prefix[s]));
        for c in 0..4 {
            dq[ax][c] += term[c];
        }
    }
    (prefix[15], dq)
}

/// `omega = atan2(|u|, u0)` of the beat at `k` and its gradient in `k`, from `beat_grad`.
pub fn omega_grad(k: [f64; 3]) -> (f64, [f64; 3]) {
    let (q, dq) = beat_grad(k);
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let n2 = vn * vn + q[0] * q[0];
    let mut g = [0.0f64; 3];
    for b in 0..3 {
        let dvn = (q[1] * dq[b][1] + q[2] * dq[b][2] + q[3] * dq[b][3]) / vn;
        g[b] = (q[0] * dvn - vn * dq[b][0]) / n2;
    }
    (vn.atan2(q[0]), g)
}

/// The velocity of the undriven beat at `k` in cells per frame: `grad omega / 3` (stake section 2). Fault 5: not divided by three.
pub fn v_of(k: [f64; 3], fault: Fault) -> [f64; 3] {
    let (_, g) = omega_grad(k);
    let d = if fault.is(5) { 1.0 } else { 3.0 };
    [g[0] / d, g[1] / d, g[2] / d]
}

/// T3: `v(k; lambda) = S_a v(S_a k)`. Fault 3: the `S_a` factor omitted.
pub fn v_driven(k: [f64; 3], a: usize, lam: f64, fault: Fault) -> [f64; 3] {
    let mut v = v_of(scaled(k, a, lam), Fault::NONE);
    if !fault.is(3) {
        v[a] *= 1.0 + lam;
    }
    v
}

// ------------------------------------------------------------------------------------------------------------------------------
// jets of omega to third order
// ------------------------------------------------------------------------------------------------------------------------------

const NMON: usize = 20;

struct Tab {
    e: [[usize; 3]; NMON],
    pairs: Vec<(usize, usize, usize)>,
}

fn tab() -> &'static Tab {
    static T: OnceLock<Tab> = OnceLock::new();
    T.get_or_init(|| {
        let mut e = [[0usize; 3]; NMON];
        let mut n = 0;
        for d in 0..=3usize {
            for i in 0..=d {
                for j in 0..=(d - i) {
                    e[n] = [i, j, d - i - j];
                    n += 1;
                }
            }
        }
        let find = |x: [usize; 3]| e.iter().position(|y| *y == x);
        let mut pairs = Vec::new();
        for p in 0..NMON {
            for q in 0..NMON {
                let s = [e[p][0] + e[q][0], e[p][1] + e[q][1], e[p][2] + e[q][2]];
                if s[0] + s[1] + s[2] <= 3 {
                    pairs.push((p, q, find(s).unwrap()));
                }
            }
        }
        Tab { e, pairs }
    })
}

fn mono(e: [usize; 3]) -> usize {
    tab().e.iter().position(|y| *y == e).unwrap()
}

type SJ = [f64; NMON];
type QJ = [Q; NMON];

fn sjmul(a: &SJ, b: &SJ) -> SJ {
    let mut o = [0.0f64; NMON];
    for &(p, q, r) in &tab().pairs {
        o[r] += a[p] * b[q];
    }
    o
}

fn qjmul(a: &QJ, b: &QJ) -> QJ {
    let mut o = [[0.0f64; 4]; NMON];
    for &(p, q, r) in &tab().pairs {
        let m = mul(a[p], b[q]);
        for c in 0..4 {
            o[r][c] += m[c];
        }
    }
    o
}

/// `rot(ax, c (k + h))` as a jet in `h` (the variable `ax`), to third order: `d/dth rot(a, th) = rot(a, th + pi/2)` exactly.
fn rot_jet(ax: usize, c: f64, kax: f64) -> QJ {
    let th = c * kax;
    let (s, co) = th.sin_cos();
    let rots = [[co, s], [-s, co], [-co, -s], [s, -co]];
    let mut j = [[0.0f64; 4]; NMON];
    let mut fact = 1.0;
    for n in 0..4usize {
        if n > 0 {
            fact *= n as f64;
        }
        let mut e = [0usize; 3];
        e[ax] = n;
        let m = mono(e);
        let (cc, ss) = (rots[n][0], rots[n][1]);
        let w = c.powi(n as i32) / fact;
        j[m][0] = w * cc;
        j[m][ax + 1] = w * ss;
    }
    j
}

/// Everything the closed forms need: `omega` and its partial derivatives to third order at `k`.
#[derive(Clone, Debug)]
pub struct OmegaJets {
    pub u0: f64,
    pub omega: f64,
    pub d1: [f64; 3],
    pub d2: [[f64; 3]; 3],
    pub d3: [[[f64; 3]; 3]; 3],
    /// the partials of `u0 = Re q_P` to third order, first and second.
    pub u1: [f64; 3],
    pub u2: [[f64; 3]; 3],
}

fn deriv(c: &SJ, idx: &[usize]) -> f64 {
    let mut e = [0usize; 3];
    for &i in idx {
        e[i] += 1;
    }
    let f = |n: usize| (1..=n).map(|x| x as f64).product::<f64>();
    c[mono(e)] * f(e[0]) * f(e[1]) * f(e[2])
}

/// The jets of `omega = arccos Re q_P` at `k` to third order (stake T3): the product rule on the 15 factors, then the `arccos` rule.
pub fn omega_jets(k: [f64; 3]) -> OmegaJets {
    let mut acc: QJ = [[0.0; 4]; NMON];
    acc[0] = [1.0, 0.0, 0.0, 0.0];
    for s in 0..15 {
        let (ax, _) = SUBS[s];
        let f = rot_jet(ax, coef(s), k[ax]);
        acc = qjmul(&f, &acc);
    }
    let mut u: SJ = [0.0; NMON];
    for m in 0..NMON {
        u[m] = acc[m][0];
    }
    let u0 = u[0];
    let s = (1.0 - u0 * u0).sqrt();
    let (f1, f2, f3) = (-1.0 / s, -u0 / (s * s * s), -(1.0 + 2.0 * u0 * u0) / s.powi(5));
    let mut dl = u;
    dl[0] = 0.0;
    let d2 = sjmul(&dl, &dl);
    let d3 = sjmul(&d2, &dl);
    let mut w: SJ = [0.0; NMON];
    for m in 0..NMON {
        w[m] = f1 * dl[m] + f2 / 2.0 * d2[m] + f3 / 6.0 * d3[m];
    }
    w[0] = u0.clamp(-1.0, 1.0).acos();
    let mut o = OmegaJets {
        u0,
        omega: w[0],
        d1: [0.0; 3],
        d2: [[0.0; 3]; 3],
        d3: [[[0.0; 3]; 3]; 3],
        u1: [0.0; 3],
        u2: [[0.0; 3]; 3],
    };
    for a in 0..3 {
        o.d1[a] = deriv(&w, &[a]);
        o.u1[a] = deriv(&u, &[a]);
        for b in 0..3 {
            o.d2[a][b] = deriv(&w, &[a, b]);
            o.u2[a][b] = deriv(&u, &[a, b]);
            for c in 0..3 {
                o.d3[a][b][c] = deriv(&w, &[a, b, c]);
            }
        }
    }
    o
}

/// T3: `c1^a` and `c2^a` at `k` (the lift is the caller's choice): `c1_b = delta_ab v_a + k_a H_ab`,
/// `c2_b = k_a^2/6 d_a d_a d_b omega + delta_ab k_a H_aa`, `H_ab = d_a d_b omega/3`. Fault 3 drops the `delta_ab` terms.
pub fn c1c2(k: [f64; 3], a: usize, fault: Fault) -> ([f64; 3], [f64; 3]) {
    let j = omega_jets(k);
    let mut c1 = [0.0f64; 3];
    let mut c2 = [0.0f64; 3];
    for b in 0..3 {
        let h = j.d2[a][b] / 3.0;
        let kro = if b == a && !fault.is(3) { 1.0 } else { 0.0 };
        c1[b] = kro * j.d1[a] / 3.0 + k[a] * h;
        c2[b] = k[a] * k[a] / 6.0 * j.d3[a][a][b] + kro * k[a] * j.d2[a][a] / 3.0;
    }
    (c1, c2)
}

// ------------------------------------------------------------------------------------------------------------------------------
// the check path of G-J: no use of T1's formula
// ------------------------------------------------------------------------------------------------------------------------------

/// The central difference (step `h`) of the phase of `beat_driven` in `k`, divided by three: the driven group velocity.
pub fn v_fd_driven(k: [f64; 3], a: usize, lam: f64, h: f64, fault: Fault) -> [f64; 3] {
    let mut v = [0.0f64; 3];
    for b in 0..3 {
        let (mut kp, mut km) = (k, k);
        kp[b] += h;
        km[b] -= h;
        let (op, om) = (omega_of(beat_driven(kp, a, lam, fault)), omega_of(beat_driven(km, a, lam, fault)));
        v[b] = (op - om) / (2.0 * h) / 3.0;
    }
    v
}

/// G-J's `c1`, `c2` by Richardson with step `h` (stake: `0.0125`; fault 12: `0.1`).
pub fn c1c2_check(k: [f64; 3], a: usize, h: f64, fault: Fault) -> ([f64; 3], [f64; 3]) {
    let hh = if fault.is(12) { 0.1 } else { h };
    let st = 1e-6;
    let vv = |e: f64| v_fd_driven(k, a, e, st, Fault::NONE);
    let v0 = vv(0.0);
    let d_of = |e: f64| {
        let (p, m) = (vv(e), vv(-e));
        [0, 1, 2].map(|b| (p[b] - m[b]) / (2.0 * e))
    };
    let e_of = |e: f64| {
        let (p, m) = (vv(e), vv(-e));
        [0, 1, 2].map(|b| (p[b] + m[b] - 2.0 * v0[b]) / (2.0 * e * e))
    };
    let (d1, d2) = (d_of(hh), d_of(2.0 * hh));
    let (e1, e2) = (e_of(hh), e_of(2.0 * hh));
    (
        [0, 1, 2].map(|b| (4.0 * d1[b] - d2[b]) / 3.0),
        [0, 1, 2].map(|b| (4.0 * e1[b] - e2[b]) / 3.0),
    )
}

/// The sizes of the sixth-order terms printed after G-J: `|c1_fd(h) - c1_fd(h/2)|` and the same for `c2`, as an estimate of the truncation.
pub fn truncation_estimate(k: [f64; 3], a: usize, h: f64) -> (f64, f64) {
    let (c1a, c2a) = c1c2_check(k, a, h, Fault::NONE);
    let (c1b, c2b) = c1c2_check(k, a, h / 2.0, Fault::NONE);
    let m = |x: [f64; 3], y: [f64; 3]| (0..3).map(|b| (x[b] - y[b]).abs()).fold(0.0, f64::max);
    (m(c1a, c1b), m(c2a, c2b))
}

// ------------------------------------------------------------------------------------------------------------------------------
// profiles, T5
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug)]
pub enum Prof {
    /// steady
    H,
    /// swing
    S,
    /// ratchet with phase `psi`
    R(f64),
}

/// `c_t` over one cycle of `nc` beats (`T = 4 nc`, `m = 4`, `phi = 0`). Faults 6 (`m = 4.3`), 7 (the ratchet's mean `0.2` not removed).
pub fn profile(p: Prof, nc: usize, fault: Fault) -> Vec<f64> {
    let m = if fault.is(6) { 4.3 } else { 4.0 };
    let t_n = 4.0 * nc as f64;
    (0..nc)
        .map(|t| {
            let th = 2.0 * PI * m * t as f64 / t_n;
            match p {
                Prof::H => 1.0,
                Prof::S => th.cos(),
                Prof::R(psi) => {
                    let c = (2.0 / 3.0) * (th.cos() + 0.5 * (2.0 * th + psi).cos());
                    if fault.is(7) {
                        c + 0.2
                    } else {
                        c
                    }
                }
            }
        })
        .collect()
}

/// `lambda_t = eps c_t`.
pub fn schedule(p: Prof, nc: usize, eps: f64, fault: Fault) -> Vec<f64> {
    profile(p, nc, fault).into_iter().map(|c| eps * c).collect()
}

/// The time reverse of a ratchet is `psi -> -psi`; fault 8: `eps -> -eps` instead (returns the schedule).
pub fn schedule_rev(psi: f64, nc: usize, eps: f64, fault: Fault) -> Vec<f64> {
    if fault.is(8) {
        schedule(Prof::R(psi), nc, -eps, Fault::NONE)
    } else {
        schedule(Prof::R(-psi), nc, eps, Fault::NONE)
    }
}

/// T5: `D_adiabatic = 3 sum_t [v(k; lambda_t) - v(k)]` over the cycle, cells per cycle (a vector).
pub fn adiabatic_disp(k: [f64; 3], a: usize, lam: &[f64]) -> [f64; 3] {
    let v0 = v_of(k, Fault::NONE);
    let mut d = [0.0f64; 3];
    for &l in lam {
        let v = v_driven(k, a, l, Fault::NONE);
        for b in 0..3 {
            d[b] += 3.0 * (v[b] - v0[b]);
        }
    }
    d
}

// ------------------------------------------------------------------------------------------------------------------------------
// the exact spinor product
// ------------------------------------------------------------------------------------------------------------------------------

/// The band `+` eigenvector of the beat at drive value `lam` and momentum `k` (the lift is the caller's), gauge as `eig_plus` gives it.
pub fn dressed_eigvec(k: [f64; 3], a: usize, lam: f64) -> V2 {
    eig_plus(beat_driven(k, a, lam, Fault::NONE))
}

/// The result of one exact run of the mode-level product.
#[derive(Clone, Copy, Debug)]
pub struct Exact {
    /// `<chi0| U^dagger i d_k U |chi0>`: the centre's total displacement in cells, a vector.
    pub d_tot: [f64; 3],
    /// the weight of the final state in the band `-` of the beat at `lam_end`.
    pub p_minus: f64,
}

/// One exact run: the state starts as the band `+` of the beat at `lam_start` (dressed; the undriven eigenvector when `lam_start = 0`),
/// is carried by the beats `lam[0], lam[1], ...` (each `q_P(S_a(lam_t) k)`), and `d_tot` is `<chi0| U^dag i d_k U |chi0>`, with the
/// derivative taken in `k` (`d/dk_b` of a beat at `S_a(lam) k` is `(1 + lam delta_ab)` times the gradient at the scaled point).
/// `p_minus` is read against the band `-` of the beat at `lam_end`. Fault 21: `u_-` taken for `u_+`.
pub fn exact_run(k: [f64; 3], a: usize, lam: &[f64], lam_start: f64, lam_end: f64, fault: Fault) -> Exact {
    let q0 = beat_driven(k, a, lam_start, Fault::NONE);
    let mut chi0 = eig_plus(q0);
    if fault.is(21) {
        chi0 = perp(chi0);
    }
    let mut u = M2_ID;
    let mut du = [M2_ZERO; 3];
    for &l in lam {
        let ks = scaled(k, a, l);
        let (q, dq) = beat_grad(ks);
        let b = mat_of_q(q);
        for c in 0..3 {
            let f = if c == a { 1.0 + l } else { 1.0 };
            let dm = mat_of_q(dq[c]);
            let dmf: M2 = [[(dm[0][0].0 * f, dm[0][0].1 * f), (dm[0][1].0 * f, dm[0][1].1 * f)], [(dm[1][0].0 * f, dm[1][0].1 * f), (dm[1][1].0 * f, dm[1][1].1 * f)]];
            du[c] = m2add(&m2mul(&dmf, &u), &m2mul(&b, &du[c]));
        }
        u = m2mul(&b, &u);
    }
    let psi = m2apply(&u, chi0);
    let mut d_tot = [0.0f64; 3];
    for c in 0..3 {
        let w = m2apply(&du[c], chi0);
        let o = vdot(psi, w);
        // Re( i <psi| dU chi0> ) = - Im <psi| dU chi0>
        d_tot[c] = -o.1;
    }
    let qe = beat_driven(k, a, lam_end, Fault::NONE);
    let mut up = eig_plus(qe);
    if fault.is(21) {
        up = perp(up);
    }
    let um = perp(up);
    let p_minus = cnorm2(vdot(um, psi));
    Exact { d_tot, p_minus }
}

/// A linear ramp of `tau` beats from `0` to `eps`: `lambda_t = eps (t + 1)/tau`, so that `tau = 1` is the sudden step (reading taken, notes).
pub fn ramp(eps: f64, tau: usize) -> Vec<f64> {
    (0..tau).map(|t| eps * (t + 1) as f64 / tau as f64).collect()
}

/// The weight in the band `-` of the beat at `lambda = eps`, after a turn-on from `0` over `tau` beats (the undriven `u_+` carried by the
/// ramp beats). `tau = 0`: sudden, `|<u_-(eps)|u_+(0)>|^2`, no beat taken. Fault 117: the sudden step is made over two beats.
/// Fault 118: the weight is read in the band `+`.
pub fn r_k(k: [f64; 3], a: usize, eps: f64, tau: usize, fault: Fault) -> f64 {
    let chi0 = eig_plus(beat_driven(k, a, 0.0, Fault::NONE));
    let lam = if tau == 0 {
        if fault.is(117) {
            vec![eps * 0.5, eps]
        } else {
            vec![]
        }
    } else {
        ramp(eps, tau)
    };
    let mut psi = chi0;
    for &l in &lam {
        let b = mat_of_q(beat_driven(k, a, l, Fault::NONE));
        psi = m2apply(&b, psi);
    }
    let up = eig_plus(beat_driven(k, a, eps, Fault::NONE));
    let band = if fault.is(118) { up } else { perp(up) };
    cnorm2(vdot(band, psi))
}

/// The velocity of a band at `k`: `<u| i U^dag d_k U |u>` of the driven beat, per beat, divided by three, a vector in cells per frame. For
/// an eigenvector this is `d Omega/dk`, gauge free. `plus` selects the band.
pub fn band_velocity(k: [f64; 3], a: usize, lam: f64, plus: bool) -> [f64; 3] {
    let ks = scaled(k, a, lam);
    let (q, dq) = beat_grad(ks);
    let u = mat_of_q(q);
    let up = eig_plus(q);
    let psi_in = if plus { up } else { perp(up) };
    let psi = m2apply(&u, psi_in);
    let mut v = [0.0f64; 3];
    for c in 0..3 {
        let f = if c == a { 1.0 + lam } else { 1.0 };
        let dm = mat_of_q(dq[c]);
        let w = m2apply(&dm, psi_in);
        let o = vdot(psi, w);
        v[c] = -o.1 * f / 3.0;
    }
    v
}

/// The lowest-order sudden-turn-on weight, `eps^2 |k_a <u_-|d_a u_+>|^2` (amendment, "Derived"): `<u_-|d_a u_+>` by a central difference
/// of the gauge-fixed `u_+` in `k_a` (the matrix element is gauge free because `u_-` is orthogonal to `u_+`).
pub fn r_k_lowest(k: [f64; 3], a: usize, eps: f64) -> f64 {
    let h = 1e-5;
    let (mut kp, mut km) = (k, k);
    kp[a] += h;
    km[a] -= h;
    let u0 = eig_plus(beat_driven(k, a, 0.0, Fault::NONE));
    let up = fix_gauge(u0, eig_plus(beat_driven(kp, a, 0.0, Fault::NONE)));
    let um = fix_gauge(u0, eig_plus(beat_driven(km, a, 0.0, Fault::NONE)));
    let d = [((up[0].0 - um[0].0) / (2.0 * h), (up[0].1 - um[0].1) / (2.0 * h)), ((up[1].0 - um[1].0) / (2.0 * h), (up[1].1 - um[1].1) / (2.0 * h))];
    let o = vdot(perp(u0), d);
    eps * eps * k[a] * k[a] * cnorm2(o)
}

// ------------------------------------------------------------------------------------------------------------------------------
// 3x3 symmetric, statistics
// ------------------------------------------------------------------------------------------------------------------------------

/// The spectral norm (largest `|eigenvalue|`) of a symmetric real 3x3 matrix, by the trigonometric solution of the cubic.
pub fn spectral_norm_sym3(m: &[[f64; 3]; 3]) -> f64 {
    let p1 = m[0][1] * m[0][1] + m[0][2] * m[0][2] + m[1][2] * m[1][2];
    let q = (m[0][0] + m[1][1] + m[2][2]) / 3.0;
    if p1 < 1e-300 {
        return m[0][0].abs().max(m[1][1].abs()).max(m[2][2].abs());
    }
    let p2 = (m[0][0] - q).powi(2) + (m[1][1] - q).powi(2) + (m[2][2] - q).powi(2) + 2.0 * p1;
    let p = (p2 / 6.0).sqrt();
    let b = [[(m[0][0] - q) / p, m[0][1] / p, m[0][2] / p], [m[1][0] / p, (m[1][1] - q) / p, m[1][2] / p], [m[2][0] / p, m[2][1] / p, (m[2][2] - q) / p]];
    let det = b[0][0] * (b[1][1] * b[2][2] - b[1][2] * b[2][1]) - b[0][1] * (b[1][0] * b[2][2] - b[1][2] * b[2][0]) + b[0][2] * (b[1][0] * b[2][1] - b[1][1] * b[2][0]);
    let r = (det / 2.0).clamp(-1.0, 1.0);
    let phi = r.acos() / 3.0;
    let e1 = q + 2.0 * p * phi.cos();
    let e3 = q + 2.0 * p * (phi + 2.0 * PI / 3.0).cos();
    let e2 = 3.0 * q - e1 - e3;
    e1.abs().max(e2.abs()).max(e3.abs())
}

pub fn pearson(x: &[f64], y: &[f64]) -> f64 {
    let n = x.len() as f64;
    let (mx, my) = (x.iter().sum::<f64>() / n, y.iter().sum::<f64>() / n);
    let (mut sxy, mut sxx, mut syy) = (0.0, 0.0, 0.0);
    for i in 0..x.len() {
        sxy += (x[i] - mx) * (y[i] - my);
        sxx += (x[i] - mx).powi(2);
        syy += (y[i] - my).powi(2);
    }
    if sxx <= 0.0 || syy <= 0.0 {
        return f64::NAN;
    }
    sxy / (sxx * syy).sqrt()
}

fn ranks(x: &[f64]) -> Vec<f64> {
    let mut idx: Vec<usize> = (0..x.len()).collect();
    idx.sort_by(|&i, &j| x[i].partial_cmp(&x[j]).unwrap());
    let mut r = vec![0.0; x.len()];
    let mut i = 0;
    while i < idx.len() {
        let mut j = i;
        while j + 1 < idx.len() && x[idx[j + 1]] == x[idx[i]] {
            j += 1;
        }
        let avg = (i + j) as f64 / 2.0 + 1.0;
        for t in i..=j {
            r[idx[t]] = avg;
        }
        i = j + 1;
    }
    r
}

/// Spearman's `rho`: Pearson of the mid-ranks.
pub fn spearman(x: &[f64], y: &[f64]) -> f64 {
    pearson(&ranks(x), &ranks(y))
}

fn ln_gamma(x: f64) -> f64 {
    // Lanczos
    let g = 7.0;
    let c = [0.999_999_999_999_809_9, 676.520_368_121_885_1, -1_259.139_216_722_402_8, 771.323_428_777_653_1, -176.615_029_162_140_6, 12.507_343_278_686_905, -0.138_571_095_265_720_12, 9.984_369_578_019_572e-6, 1.505_632_735_149_311_6e-7];
    let x = x - 1.0;
    let mut a = c[0];
    let t = x + g + 0.5;
    for (i, ci) in c.iter().enumerate().skip(1) {
        a += ci / (x + i as f64);
    }
    0.5 * (2.0 * PI).ln() + (x + 0.5) * t.ln() - t + a.ln()
}

fn betacf(a: f64, b: f64, x: f64) -> f64 {
    let (qab, qap, qam) = (a + b, a + 1.0, a - 1.0);
    let tiny = 1e-300;
    let mut c = 1.0;
    let mut d = 1.0 - qab * x / qap;
    if d.abs() < tiny {
        d = tiny;
    }
    d = 1.0 / d;
    let mut h = d;
    for m in 1..400 {
        let m = m as f64;
        let m2 = 2.0 * m;
        let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
        d = 1.0 + aa * d;
        if d.abs() < tiny {
            d = tiny;
        }
        c = 1.0 + aa / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        h *= d * c;
        let aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
        d = 1.0 + aa * d;
        if d.abs() < tiny {
            d = tiny;
        }
        c = 1.0 + aa / c;
        if c.abs() < tiny {
            c = tiny;
        }
        d = 1.0 / d;
        let del = d * c;
        h *= del;
        if (del - 1.0).abs() < 1e-15 {
            break;
        }
    }
    h
}

/// The regularised incomplete beta `I_x(a, b)`.
pub fn inc_beta(a: f64, b: f64, x: f64) -> f64 {
    if x <= 0.0 {
        return 0.0;
    }
    if x >= 1.0 {
        return 1.0;
    }
    let bt = (ln_gamma(a + b) - ln_gamma(a) - ln_gamma(b) + a * x.ln() + b * (1.0 - x).ln()).exp();
    if x < (a + 1.0) / (a + b + 2.0) {
        bt * betacf(a, b, x) / a
    } else {
        1.0 - bt * betacf(b, a, 1.0 - x) / b
    }
}

/// The two-sided tail `P(|T| > t)` of Student's `t` with `df` degrees of freedom.
pub fn t_two_sided(t: f64, df: f64) -> f64 {
    inc_beta(df / 2.0, 0.5, df / (df + t * t))
}

/// The 5 % two-sided critical `r` for `n` points (stake P4): `r_crit(n) = t / sqrt(t^2 + n - 2)`, `t` the two-sided 5 % quantile at `n - 2`
/// degrees of freedom (`0.329` at `n = 36`, `0.576` at `n = 12`).
pub fn r_crit(n: usize) -> f64 {
    let df = (n as f64) - 2.0;
    let (mut lo, mut hi) = (0.0f64, 100.0f64);
    for _ in 0..200 {
        let mid = 0.5 * (lo + hi);
        if t_two_sided(mid, df) > 0.05 {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    let t = 0.5 * (lo + hi);
    t / (t * t + df).sqrt()
}

pub fn median(v: &[f64]) -> f64 {
    if v.is_empty() {
        return f64::NAN;
    }
    let mut s = v.to_vec();
    s.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = s.len();
    if n % 2 == 1 {
        s[n / 2]
    } else {
        0.5 * (s[n / 2 - 1] + s[n / 2])
    }
}

pub fn norm3(v: [f64; 3]) -> f64 {
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt()
}

// ------------------------------------------------------------------------------------------------------------------------------
// the Lipschitz check and the finite-row weights
// ------------------------------------------------------------------------------------------------------------------------------

/// A deterministic generator (splitmix64), uniform in `[0, 1)`.
pub struct Rng(pub u64);
impl Rng {
    pub fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^= z >> 31;
        (z >> 11) as f64 / (1u64 << 53) as f64
    }
}

/// G-LIPS: the largest `|omega(k + d e_a) - omega(k)| / (3 |d|)` over `n` random `k` in the zone and `d` in `[-1, 1]` (the bound of C3c is
/// `1`; fault 22 compares with `|d|` instead of `3 |d|`, so the ratio it reports is three times as large).
pub fn lipschitz_check(n: usize, seed: u64, fault: Fault) -> f64 {
    let mut r = Rng(seed);
    let mut worst = 0.0f64;
    for _ in 0..n {
        let k = [(r.next() * 2.0 - 1.0) * PI, (r.next() * 2.0 - 1.0) * PI, (r.next() * 2.0 - 1.0) * PI];
        let a = (r.next() * 3.0) as usize % 3;
        let d = r.next() * 2.0 - 1.0;
        if d == 0.0 {
            continue;
        }
        let mut k2 = k;
        k2[a] += d;
        let (o1, o2) = (omega_of(beat(true, k)), omega_of(beat(true, k2)));
        let den = if fault.is(22) { d.abs() } else { 3.0 * d.abs() };
        worst = worst.max((o2 - o1).abs() / den);
    }
    worst
}

/// The weights of the extra fractional hop on a row of `l` cells, by direct summation of the multiplier `exp(-i beta k)` over the row's
/// momenta `k = 2 pi m / l`, `m = -l/2 + 1 .. l/2` (the symmetric lift): `w_n = (1/l) sum_m exp(i k (n - beta))`, `n = 0 .. l - 1` (cell
/// positions taken mod `l`, `n` and `n - l` the same cell). Returns `(re, im)` per cell.
pub fn kernel_weights(beta: f64, l: usize) -> Vec<C> {
    let lf = l as f64;
    (0..l)
        .map(|n| {
            let mut s = (0.0, 0.0);
            let lo = -(l as i64) / 2 + 1;
            for m in lo..=(l as i64) / 2 {
                let ph = 2.0 * PI * m as f64 * (n as f64 - beta) / lf;
                s = cadd(s, (ph.cos(), ph.sin()));
            }
            (s.0 / lf, s.1 / lf)
        })
        .collect()
}

/// The stake's closed form `w_n = (1/L) e^{-i pi x/L} sin(pi x)/sin(pi x/L)`, `x = beta - n` (the phase sign is the one this convention of
/// the shift gives; the stake prints `e^{+i pi x/L}`, the other sign of the shift; the modulus is the stake's, see the notes).
pub fn kernel_closed(beta: f64, l: usize, n: usize) -> C {
    let lf = l as f64;
    let x = beta - n as f64;
    if x.abs() < 1e-14 {
        return (1.0, 0.0);
    }
    let mag = (PI * x).sin() / (lf * (PI * x / lf).sin());
    let ph = -PI * x / lf;
    (mag * ph.cos(), mag * ph.sin())
}

// ------------------------------------------------------------------------------------------------------------------------------
// the 108 patterns
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Debug)]
pub struct Pat {
    pub m32: [usize; 3],
    /// the symmetric lift `(-pi, pi]`, `pi j/4`
    pub k: [f64; 3],
    pub j: [i64; 3],
    pub places: Vec<usize>,
    pub period: usize,
    pub v: [f64; 3],
    /// `C_k = sum_i w_i x_k(p_i)`
    pub charge: f64,
    pub orbit: usize,
    /// `j_a = 4`
    pub edge: [bool; 3],
}

#[derive(Clone, Debug)]
pub struct Orb {
    pub members: Vec<usize>,
    /// some member has a component at `+-pi`
    pub edge: bool,
    pub one_place: bool,
}

/// The held list of lattice `l` (a divisor of 32 holding the multiples of `2 pi/8`), its patterns and orbits.
pub fn build(l: usize, threads: usize) -> (Vec<Pat>, Vec<Orb>) {
    let list = held_charge::held_list(l, held_charge::Plant::None, threads);
    patterns_of(&list)
}

pub fn patterns_of(list: &[HeldMode]) -> (Vec<Pat>, Vec<Orb>) {
    let orbs = held_charge::orbits(list, sigma_cyc::<usize>);
    let mut orb_of = vec![0usize; list.len()];
    for (oi, o) in orbs.iter().enumerate() {
        for &m in &o.members {
            orb_of[m] = oi;
        }
    }
    let mut pats = Vec::new();
    for (i, h) in list.iter().enumerate() {
        let k = lift_m32(h.m32);
        let j = h.m32.map(|m| {
            let j = (m / 4) as i64;
            if j > 4 {
                j - 8
            } else {
                j
            }
        });
        let w = held_charge::place_weights(h.k, &h.places);
        let charge: f64 = h.places.iter().zip(w.iter()).map(|(&p, ww)| ww.1 * held_charge::x_exact(h.m32, p).map(|x| x.to_f64()).unwrap_or(f64::NAN)).sum();
        pats.push(Pat { m32: h.m32, k, j, places: h.places.clone(), period: beat_period(h.m32), v: v_of(k, Fault::NONE), charge, orbit: orb_of[i], edge: j.map(|x| x == 4) });
    }
    let orbits: Vec<Orb> = orbs
        .iter()
        .map(|o| Orb { members: o.members.clone(), edge: o.members.iter().any(|&m| pats[m].edge.iter().any(|&e| e)), one_place: o.members.iter().all(|&m| pats[m].places.len() == 1) })
        .collect();
    (pats, orbits)
}

/// `F_O^own` of a one-place orbit: `(1/3) sum_j x_{sigma^j k}(p_j)`, exactly from `x_exact`.
pub fn f_own(pats: &[Pat], o: &Orb) -> f64 {
    o.members.iter().map(|&m| held_charge::x_exact(pats[m].m32, pats[m].places[0]).map(|x| x.to_f64()).unwrap_or(f64::NAN)).sum::<f64>() / o.members.len() as f64
}

/// The sizing of section 7: `Lambda_1` (largest spectral norm of the driven Jacobian `S_a H(S_a k) S_a` over patterns, axes and
/// `lambda in {-0.05 .. 0.05}`) and `Lambda_2` (largest `|laplacian v|`).
pub fn lambdas(pats: &[Pat]) -> (f64, f64) {
    let mut l1 = 0.0f64;
    let mut l2 = 0.0f64;
    for p in pats {
        for a in 0..3 {
            for &lam in &[-0.05, -0.025, 0.0, 0.025, 0.05] {
                let ks = scaled(p.k, a, lam);
                let j = omega_jets(ks);
                let mut m = [[0.0f64; 3]; 3];
                for b in 0..3 {
                    for c in 0..3 {
                        let sb = if b == a { 1.0 + lam } else { 1.0 };
                        let sc = if c == a { 1.0 + lam } else { 1.0 };
                        m[b][c] = sb * sc * j.d2[b][c] / 3.0;
                    }
                }
                l1 = l1.max(spectral_norm_sym3(&m));
            }
        }
        let j = omega_jets(p.k);
        let mut lap = [0.0f64; 3];
        for b in 0..3 {
            for a in 0..3 {
                lap[b] += j.d3[a][a][b] / 3.0;
            }
        }
        l2 = l2.max(norm3(lap));
    }
    (l1, l2)
}

/// The box of section 7 for the number of frames `n_frames`: `(L cells, sigma_k, sigma_tot)`; `sigma_k` the multiple of the grid step
/// `2 pi/L` nearest the optimum `1/sqrt(2 Lambda_1 N)`, `L` the smallest power of two with `L/2 >= 6.5 sigma_tot` (from 128).
pub fn box_for(lambda1: f64, n_frames: f64) -> (usize, f64, f64) {
    let opt = 1.0 / (2.0 * lambda1 * n_frames).sqrt();
    let mut l = 128usize;
    loop {
        let step = 2.0 * PI / l as f64;
        let sk = ((opt / step).round().max(1.0)) * step;
        let sx = 1.0 / (2.0 * sk);
        let sp = sk * lambda1 * n_frames;
        let st = (sx * sx + sp * sp).sqrt();
        if l as f64 / 2.0 >= 6.5 * st || l >= 4096 {
            return (l, sk, st);
        }
        l *= 2;
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the driven lattice walker
// ------------------------------------------------------------------------------------------------------------------------------

/// HELD-CHARGE-1's flavour drive as an argument the walker must IGNORE (C-F, G-FL). Fault 17 makes the walker read it as a spinor drive.
#[derive(Clone, Copy, Debug)]
pub struct FlavourDrive {
    pub eps: f64,
    pub axes: [bool; 3],
}

#[derive(Clone, Copy)]
struct SendPtr(*mut f64);
unsafe impl Send for SendPtr {}
unsafe impl Sync for SendPtr {}
impl SendPtr {
    #[inline]
    fn get(self) -> *mut f64 {
        self.0
    }
}

/// In-place radix-2 transform of `re + i im`, length a power of two. `tw[m] = exp(+2 pi i m/n)`. `inverse = false` is `exp(-i k x)`
/// (unnormalised); `inverse = true` is `exp(+i k x)` (unnormalised).
pub fn fft(re: &mut [f64], im: &mut [f64], tw: &[C], inverse: bool) {
    let n = re.len();
    let mut j = 0usize;
    for i in 1..n {
        let mut bit = n >> 1;
        while j & bit != 0 {
            j ^= bit;
            bit >>= 1;
        }
        j ^= bit;
        if i < j {
            re.swap(i, j);
            im.swap(i, j);
        }
    }
    let mut len = 2;
    while len <= n {
        let step = n / len;
        let half = len / 2;
        let mut s = 0;
        while s < n {
            for m in 0..half {
                let w = tw[m * step];
                let (wr, wi) = if inverse { (w.0, w.1) } else { (w.0, -w.1) };
                let (a, b) = (s + m, s + m + half);
                let (xr, xi) = (re[b] * wr - im[b] * wi, re[b] * wi + im[b] * wr);
                re[b] = re[a] - xr;
                im[b] = im[a] - xi;
                re[a] += xr;
                im[a] += xi;
            }
            s += len;
        }
        len <<= 1;
    }
}

pub fn twiddles(n: usize) -> Vec<C> {
    (0..n).map(|m| ((2.0 * PI * m as f64 / n as f64).cos(), (2.0 * PI * m as f64 / n as f64).sin())).collect()
}

/// The spinor rotation about `axis` by `phi` as a matrix: `exp(-i phi sigma_axis)`, the walk's `rot`.
pub fn rot_mat(axis: usize, phi: f64) -> M2 {
    let (s, c) = phi.sin_cos();
    match axis {
        0 => [[(c, 0.0), (0.0, -s)], [(0.0, -s), (c, 0.0)]],
        1 => [[(c, 0.0), (-s, 0.0)], [(s, 0.0), (c, 0.0)]],
        _ => [[(c, -s), (0.0, 0.0)], [(0.0, 0.0), (c, s)]],
    }
}

/// The walker's state: two complex components per site on a periodic lattice of `n` half-cells per axis (`n/2` cells), site `x + n (y + n z)`,
/// four `f64` per site `[u_re, u_im, d_re, d_im]` (the layout of `Walk3`, whose arithmetic the undriven hop is). The lean layout (ruling 1,
/// item 6): one state only, every pass (hop, extra turn, transform) runs in place line by line, so the resident state is 32 B per site.
pub struct Walker {
    pub n: usize,
    lg: usize,
    pub cells: Vec<f64>,
    pub t: u64,
    pub cycle: bool,
    pub threads: usize,
    pub fault: Fault,
    tw: Vec<C>,
}

/// The `k_a` of the half-cell momentum index `j` on a row of `n` half-cells, in the lift: `2 pi m'/n`, `m' = 2j mod n` in `(-n/2, n/2]`
/// (`+pi` at the edge) or `-pi` when `minus`. Fault 20: the lift in `[0, 2 pi)`.
pub fn ka_of_index(j: usize, n: usize, minus: bool, fault: Fault) -> f64 {
    let m = (2 * j) % n;
    let mi = if fault.is(20) {
        m as i64
    } else if m > n / 2 {
        m as i64 - n as i64
    } else if m == n / 2 && minus {
        -((n / 2) as i64)
    } else {
        m as i64
    };
    2.0 * PI * mi as f64 / n as f64
}

impl Walker {
    pub fn new_delta(n: usize, threads: usize, fault: Fault) -> Walker {
        assert!(n.is_power_of_two() && n >= 8);
        let nn = n * n * n;
        let mut cells = vec![0.0f64; 4 * nn];
        let c = n / 2;
        cells[4 * (c + n * (c + n * c))] = 1.0;
        Walker { n, lg: n.trailing_zeros() as usize, cells, t: 0, cycle: true, threads, fault, tw: twiddles(n) }
    }

    pub fn from_cells(n: usize, cells: Vec<f64>, threads: usize, fault: Fault) -> Walker {
        assert_eq!(cells.len(), 4 * n * n * n);
        Walker { n, lg: n.trailing_zeros() as usize, cells, t: 0, cycle: true, threads, fault, tw: twiddles(n) }
    }

    fn nn(&self) -> usize {
        self.n * self.n * self.n
    }

    /// One sub-step's undriven hop, `Walk3::sub`'s arithmetic on a lattice of `n` per axis. Fault 19 strides along the wrong axis.
    fn hop(&mut self, axis: usize, z: usize) {
        let n = self.n;
        let gax = if self.fault.is(19) { (axis + 1) % 3 } else { axis };
        let mask = n - 1;
        self.lines(gax, move |ur, ui, dr, di| {
            let cu = (ur.to_vec(), ui.to_vec(), dr.to_vec(), di.to_vec());
            for c in 0..n {
                let mi = (c + n - z) & mask;
                let pi = (c + z) & mask;
                let m = [cu.0[mi], cu.1[mi], cu.2[mi], cu.3[mi]];
                let p = [cu.0[pi], cu.1[pi], cu.2[pi], cu.3[pi]];
                let mut o = [0.0f64; 4];
                match axis {
                    0 => {
                        for j in 0..2 {
                            let t1 = m[j] + m[j + 2];
                            let t2 = p[j] - p[j + 2];
                            o[j] = 0.5 * (t1 + t2);
                            o[j + 2] = 0.5 * (t1 - t2);
                        }
                    }
                    1 => {
                        let p_re = m[0] + m[3];
                        let p_im = m[1] - m[2];
                        let q_re = p[0] - p[3];
                        let q_im = p[1] + p[2];
                        o[0] = 0.5 * (p_re + q_re);
                        o[1] = 0.5 * (p_im + q_im);
                        o[2] = 0.5 * (q_im - p_im);
                        o[3] = 0.5 * (p_re - q_re);
                    }
                    _ => {
                        o = [m[0], m[1], p[2], p[3]];
                    }
                }
                ur[c] = o[0];
                ui[c] = o[1];
                dr[c] = o[2];
                di[c] = o[3];
            }
        });
    }

    /// Run `f` on every line along `axis` (the four real arrays `u_re, u_im, d_re, d_im` of the line), in place: each thread loads its line into
    /// its own buffers, applies `f`, and writes the line back to the same sites. The lines are disjoint, so the writes through the raw pointer
    /// do not overlap, and no second state is held.
    fn lines<F: Fn(&mut [f64], &mut [f64], &mut [f64], &mut [f64]) + Sync>(&mut self, axis: usize, f: F) {
        let n = self.n;
        let stride = |x: usize| 1usize << (self.lg * x);
        let others: Vec<usize> = (0..3).filter(|&x| x != axis).collect();
        let (sb, sc_, sa) = (stride(others[0]), stride(others[1]), stride(axis));
        let parts = chunks(n * n, self.threads);
        let out = SendPtr(self.cells.as_mut_ptr());
        let fref = &f;
        std::thread::scope(|sc| {
            for &(lo, hi) in &parts {
                let out = out;
                sc.spawn(move || {
                    let mut ur = vec![0.0f64; n];
                    let mut ui = vec![0.0f64; n];
                    let mut dr = vec![0.0f64; n];
                    let mut di = vec![0.0f64; n];
                    for line in lo..hi {
                        let base = (line % n) * sb + (line / n) * sc_;
                        for t in 0..n {
                            let s = 4 * (base + t * sa);
                            unsafe {
                                ur[t] = *out.get().add(s);
                                ui[t] = *out.get().add(s + 1);
                                dr[t] = *out.get().add(s + 2);
                                di[t] = *out.get().add(s + 3);
                            }
                        }
                        fref(&mut ur, &mut ui, &mut dr, &mut di);
                        for t in 0..n {
                            let s = 4 * (base + t * sa);
                            unsafe {
                                *out.get().add(s) = ur[t];
                                *out.get().add(s + 1) = ui[t];
                                *out.get().add(s + 2) = dr[t];
                                *out.get().add(s + 3) = di[t];
                            }
                        }
                    }
                });
            }
        });
    }

    /// The extra turn `rot(a, lambda z k_a / 2)` of the sub-step: forward transform along `a`, the 2x2 matrix at each `k_a`, inverse.
    /// `k_a` is the lift of `2 k_h` (`minus`: the other lift at the edge). Fault 18: the turn rounded to a whole number of half-cells.
    fn extra(&mut self, axis: usize, z: usize, lam: f64, minus: bool) {
        let n = self.n;
        let mats: Vec<M2> = (0..n)
            .map(|j| {
                let phi = if self.fault.is(18) {
                    let r = (lam * z as f64).round();
                    let kh = 2.0 * PI * (if j > n / 2 { j as f64 - n as f64 } else { j as f64 }) / n as f64;
                    r * kh
                } else {
                    lam * z as f64 * ka_of_index(j, n, minus, self.fault) / 2.0
                };
                rot_mat(axis, phi)
            })
            .collect();
        let tw = self.tw.clone();
        let inv_n = 1.0 / n as f64;
        let gax = if self.fault.is(19) { (axis + 1) % 3 } else { axis };
        self.lines(gax, move |ur, ui, dr, di| {
            fft(ur, ui, &tw, false);
            fft(dr, di, &tw, false);
            for j in 0..n {
                let m = &mats[j];
                let u = (ur[j], ui[j]);
                let d = (dr[j], di[j]);
                let nu = cadd(cmul(m[0][0], u), cmul(m[0][1], d));
                let nd = cadd(cmul(m[1][0], u), cmul(m[1][1], d));
                ur[j] = nu.0;
                ui[j] = nu.1;
                dr[j] = nd.0;
                di[j] = nd.1;
            }
            fft(ur, ui, &tw, true);
            fft(dr, di, &tw, true);
            for j in 0..n {
                ur[j] *= inv_n;
                ui[j] *= inv_n;
                dr[j] *= inv_n;
                di[j] *= inv_n;
            }
        });
    }

    /// The extra turn of one sub-step alone (G-LIFT a).
    pub fn extra_turn(&mut self, axis: usize, z: usize, lam: f64, minus: bool) {
        self.extra(axis, z, lam, minus);
    }

    /// Fault 4: a drive that depends on position, `1 + eps cos(2 pi x/32)` (`x` in cells), as a real-space turn about `axis` of the sub-step.
    fn pos_turn(&mut self, axis: usize, z: usize, lam: f64) {
        let n = self.n;
        let lg = self.lg;
        let sh = lg * axis;
        let mask = n - 1;
        let nn = self.nn();
        for i in 0..nn {
            let x = ((i >> sh) & mask) as f64 / 2.0;
            let phi = lam * z as f64 / 2.0 * (2.0 * PI * x / 32.0).cos();
            let m = rot_mat(axis, phi);
            let u = (self.cells[4 * i], self.cells[4 * i + 1]);
            let d = (self.cells[4 * i + 2], self.cells[4 * i + 3]);
            let nu = cadd(cmul(m[0][0], u), cmul(m[0][1], d));
            let nd = cadd(cmul(m[1][0], u), cmul(m[1][1], d));
            self.cells[4 * i] = nu.0;
            self.cells[4 * i + 1] = nu.1;
            self.cells[4 * i + 2] = nd.0;
            self.cells[4 * i + 3] = nd.1;
        }
    }

    /// One frame (five sub-steps, `Walk3`'s order with `cycle`), then `t += 1`. `drive = Some((axis, lambda))`: the extra turn after each
    /// sub-step on that axis, skipped at `lambda = 0` (so the walker is `Walk3`'s arithmetic). `fd` is the flavour drive argument, ignored.
    pub fn frame(&mut self, drive: Option<(usize, f64)>, fd: Option<&FlavourDrive>, minus: bool) {
        let mut drive = drive;
        if self.fault.is(17) {
            if let Some(f) = fd {
                if let Some(a) = (0..3).find(|&a| f.axes[a]) {
                    drive = Some((a, f.eps));
                }
            }
        }
        let r = if self.cycle { (self.t % 3) as usize } else { 0 };
        let orders = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]];
        let o = orders[r];
        let seq = [(o[0], 1usize), (o[1], 1), (o[2], 2), (o[1], 1), (o[0], 1)];
        for &(ax, z) in &seq {
            self.hop(ax, z);
            if let Some((a, lam)) = drive {
                if ax == a && lam != 0.0 {
                    if self.fault.is(4) {
                        self.pos_turn(ax, z, lam);
                    } else {
                        self.extra(ax, z, lam, minus);
                    }
                }
            }
        }
        self.t += 1;
    }

    /// One beat: three frames in the cyclic axis orders (the beat starts when `t` is a multiple of three).
    pub fn beat(&mut self, drive: Option<(usize, f64)>, fd: Option<&FlavourDrive>, minus: bool) {
        for _ in 0..3 {
            self.frame(drive, fd, minus);
        }
    }

    pub fn norm(&self) -> f64 {
        let mut s = 0.0;
        for i in 0..self.nn() {
            let c = &self.cells[4 * i..4 * i + 4];
            s += ((c[0] * c[0] + c[1] * c[1]) + c[2] * c[2]) + c[3] * c[3];
        }
        s
    }

    /// The marginal weights along each axis, summed over the other two (unnormalised).
    pub fn marginals(&self) -> [Vec<f64>; 3] {
        let n = self.n;
        let mut m = [vec![0.0f64; n], vec![0.0f64; n], vec![0.0f64; n]];
        let mask = n - 1;
        for i in 0..self.nn() {
            let c = &self.cells[4 * i..4 * i + 4];
            let w = ((c[0] * c[0] + c[1] * c[1]) + c[2] * c[2]) + c[3] * c[3];
            m[0][i & mask] += w;
            m[1][(i >> self.lg) & mask] += w;
            m[2][(i >> (2 * self.lg)) & mask] += w;
        }
        m
    }

    /// The centre of weight in half-cells, `x` unwrapped about `reference` (per axis: the minimum image of each site about the reference).
    /// `None` reference: the raw `sum x |psi|^2` (fault 15). Returns `(centre, shell)`: `shell` is the weight within one cell of the face
    /// (minimum-image distance from the reference above `n/2 - 2` half-cells on any axis), the reading of G-WRAP (notes).
    pub fn centre(&self, reference: Option<[f64; 3]>) -> ([f64; 3], f64) {
        let n = self.n as f64;
        let m = self.marginals();
        let tot: f64 = m[0].iter().sum();
        let mut c = [0.0f64; 3];
        let mut shell = 0.0f64;
        for a in 0..3 {
            match reference {
                Some(r) => {
                    let mut s = 0.0;
                    let mut sh = 0.0;
                    for (x, w) in m[a].iter().enumerate() {
                        let d = ((x as f64 - r[a] + n / 2.0).rem_euclid(n)) - n / 2.0;
                        s += w * d;
                        if d.abs() > n / 2.0 - 2.0 {
                            sh += w;
                        }
                    }
                    c[a] = r[a] + s / tot;
                    shell = shell.max(sh / tot);
                }
                None => {
                    c[a] = m[a].iter().enumerate().map(|(x, w)| x as f64 * w).sum::<f64>() / tot;
                }
            }
        }
        (c, shell)
    }

    /// Three forward transforms in place (unnormalised), `exp(-i k x)`: the state becomes its momentum-space amplitudes.
    pub fn fwd_inplace(&mut self) {
        for axis in 0..3 {
            let tw = self.tw.clone();
            self.lines(axis, move |ur, ui, dr, di| {
                fft(ur, ui, &tw, false);
                fft(dr, di, &tw, false);
            });
        }
    }

    /// The inverse of `fwd_inplace` (each axis scaled by `1/n`): the round trip is exact to rounding.
    pub fn inv_inplace(&mut self) {
        let inv_n = 1.0 / self.n as f64;
        for axis in 0..3 {
            let tw = self.tw.clone();
            self.lines(axis, move |ur, ui, dr, di| {
                fft(ur, ui, &tw, true);
                fft(dr, di, &tw, true);
                for j in 0..ur.len() {
                    ur[j] *= inv_n;
                    ui[j] *= inv_n;
                    dr[j] *= inv_n;
                    di[j] *= inv_n;
                }
            });
        }
    }

    /// Read a state held in momentum space: the total weight over every site and the four numbers at each listed site; no array of the
    /// grid's size is made.
    pub fn k_read(&self, sites: &[usize]) -> (f64, Vec<[f64; 4]>) {
        let mut tot = 0.0;
        for i in 0..self.nn() {
            let c = &self.cells[4 * i..4 * i + 4];
            tot += ((c[0] * c[0] + c[1] * c[1]) + c[2] * c[2]) + c[3] * c[3];
        }
        let at = sites.iter().map(|&s| [self.cells[4 * s], self.cells[4 * s + 1], self.cells[4 * s + 2], self.cells[4 * s + 3]]).collect();
        (tot, at)
    }

    /// The bytes this walker holds: the state, the twiddles and the per-thread line buffers (the hop copies a line once more).
    pub fn bytes(&self) -> usize {
        self.cells.len() * 8 + self.tw.len() * 16 + self.threads * 8 * self.n * 8
    }

    /// The state in momentum space: three forward transforms (unnormalised), `exp(-i k x)`, index `j` of each axis.
    pub fn to_k(&self) -> Vec<f64> {
        let mut w = Walker { n: self.n, lg: self.lg, cells: self.cells.clone(), t: 0, cycle: true, threads: self.threads, fault: Fault::NONE, tw: self.tw.clone() };
        w.fwd_inplace();
        w.cells
    }

    /// `|psi(k)|^2` at every `k`, normalised to sum one.
    pub fn k_weights(&self) -> Vec<f64> {
        let k = self.to_k();
        let nn = self.nn();
        let mut w = vec![0.0f64; nn];
        let mut s = 0.0;
        for i in 0..nn {
            let c = &k[4 * i..4 * i + 4];
            w[i] = ((c[0] * c[0] + c[1] * c[1]) + c[2] * c[2]) + c[3] * c[3];
            s += w[i];
        }
        for x in w.iter_mut() {
            *x /= s;
        }
        w
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the packet
// ------------------------------------------------------------------------------------------------------------------------------

/// One support point of the packet: grid indices, the lifted momentum `k_a = 2 pi j/L`, and the normalised weight `|f|^2`.
#[derive(Clone, Debug)]
pub struct Support {
    pub j: [i64; 3],
    pub k: [f64; 3],
    pub w: f64,
}

/// The Gaussian's support about `k0` (weight `exp(-|dk|^2/(2 sigma^2))` kept above `4e-18`, stake section 7), the grid of cell momenta
/// `2 pi j/L`, normalised to total weight one.
pub fn packet_support(k0: [f64; 3], sigma: f64, l_cells: usize) -> Vec<Support> {
    let step = 2.0 * PI / l_cells as f64;
    let reach = sigma * (2.0 * (1.0f64 / 4e-18).ln()).sqrt();
    let mut ranges = Vec::new();
    for a in 0..3 {
        let lo = ((k0[a] - reach) / step).floor() as i64;
        let hi = ((k0[a] + reach) / step).ceil() as i64;
        ranges.push((lo, hi));
    }
    let mut out = Vec::new();
    let mut tot = 0.0;
    for jx in ranges[0].0..=ranges[0].1 {
        for jy in ranges[1].0..=ranges[1].1 {
            for jz in ranges[2].0..=ranges[2].1 {
                let k = [jx as f64 * step, jy as f64 * step, jz as f64 * step];
                let d2 = (k[0] - k0[0]).powi(2) + (k[1] - k0[1]).powi(2) + (k[2] - k0[2]).powi(2);
                let w = (-d2 / (2.0 * sigma * sigma)).exp();
                if w >= 4e-18 {
                    out.push(Support { j: [jx, jy, jz], k, w });
                    tot += w;
                }
            }
        }
    }
    for s in out.iter_mut() {
        s.w /= tot;
    }
    out
}

/// The packet's spinor at each support point: the band `+` of the beat driven on axis `a` at `lam0` (dressed), gauge fixed against the
/// beat at `k0` by `<u_+(k0)|u_+(k)> > 0`. Fault 14: the undriven eigenvector, labelled dressed.
pub fn packet_spinors(sup: &[Support], k0: [f64; 3], a: usize, lam0: f64, fault: Fault) -> Vec<V2> {
    let l = if fault.is(14) { 0.0 } else { lam0 };
    let pick = |k: [f64; 3]| if fault.is(21) { perp(dressed_eigvec(k, a, l)) } else { dressed_eigvec(k, a, l) };
    let r = pick(k0);
    sup.iter().map(|s| fix_gauge(r, pick(s.k))).collect()
}

/// The packet in real space: amplitude `sqrt(w) chi` at the cell momentum `k_a = 2 pi j/L` (half-cell index `j`), the phase
/// `exp(-i k_h c)` putting the centre at the box centre `c = n/2`, one inverse transform in each of the three axes; normalised to norm one.
pub fn packet_cells(sup: &[Support], chi: &[V2], l_cells: usize, threads: usize) -> Vec<f64> {
    let n = 2 * l_cells;
    let nn = n * n * n;
    let mut cells = vec![0.0f64; 4 * nn];
    let c = (n / 2) as f64;
    for (s, x) in sup.iter().zip(chi.iter()) {
        let idx = |j: i64| -> usize { j.rem_euclid(n as i64) as usize };
        let site = idx(s.j[0]) + n * (idx(s.j[1]) + n * idx(s.j[2]));
        let kh_sum: f64 = s.j.iter().map(|&j| 2.0 * PI * j as f64 / n as f64).sum();
        let ph = -kh_sum * c;
        let amp = s.w.sqrt();
        let p = (ph.cos() * amp, ph.sin() * amp);
        let u = cmul(p, x[0]);
        let d = cmul(p, x[1]);
        cells[4 * site] = u.0;
        cells[4 * site + 1] = u.1;
        cells[4 * site + 2] = d.0;
        cells[4 * site + 3] = d.1;
    }
    let mut w = Walker::from_cells(n, cells, threads, Fault::NONE);
    for axis in 0..3 {
        let tw = w.tw.clone();
        w.lines(axis, move |ur, ui, dr, di| {
            fft(ur, ui, &tw, true);
            fft(dr, di, &tw, true);
        });
    }
    w.cells
}

pub struct PacketSpec {
    pub k0: [f64; 3],
    pub a: usize,
    pub sigma_k: f64,
    pub l_cells: usize,
    /// `lambda` of each beat, one entry per beat
    pub lam: Vec<f64>,
    /// the drive value the packet is dressed to (the schedule's value at `t = 0`)
    pub lam0: f64,
    pub fault: Fault,
    pub flavour: Option<FlavourDrive>,
    pub threads: usize,
    pub minus: bool,
}

pub struct PacketResult {
    pub start: [f64; 3],
    pub end: [f64; 3],
    /// centre displacement in cells
    pub disp: [f64; 3],
    pub norm0: f64,
    pub norm1: f64,
    /// largest change of a momentum weight over the whole grid
    pub kdev: f64,
    /// largest shell weight over every beat read (G-WRAP)
    pub wrap_max: f64,
    /// the weight in the band `-` of the beat at `lam0`, read from the real-space state at the start (G-DRESS)
    pub dress_p_minus: f64,
    /// `sum_k w <chi0| U^dag i d_k U |chi0>`, cells
    pub pred: [f64; 3],
    /// the point-mode value `3 N v(k0; lam)` summed over the schedule (centre value, not the packet average), cells
    pub point: [f64; 3],
    pub n_support: usize,
    /// the bytes the run holds: the walker's state, twiddles and line buffers, and the support's arrays (the lean layout)
    pub peak_bytes: usize,
    /// the largest `|k_a|` over the support: the packet lives in `(-pi, pi]` only if this is at most `pi`
    pub max_ka: f64,
}

/// Run a packet through the walker for `lam.len()` beats and read it against the mode-level prediction (stake section 7).
pub fn run_packet(sp: &PacketSpec) -> PacketResult {
    let sup = packet_support(sp.k0, sp.sigma_k, sp.l_cells);
    let chi = packet_spinors(&sup, sp.k0, sp.a, sp.lam0, sp.fault);
    let cells = packet_cells(&sup, &chi, sp.l_cells, sp.threads);
    let n = 2 * sp.l_cells;
    let mut w = Walker::from_cells(n, cells, sp.threads, sp.fault);
    let norm0 = w.norm();
    let n0 = norm0;
    for x in w.cells.iter_mut() {
        *x /= n0.sqrt();
    }
    let norm0 = w.norm();
    // the momentum weights are read on the packet's support only, from one in-place transform of the state itself (no second state, no grid-sized
    // weight array); the weight outside the support is one number. The state is transformed back before the beats.
    let sites: Vec<usize> = sup
        .iter()
        .map(|s| {
            let idx = |j: i64| -> usize { j.rem_euclid(n as i64) as usize };
            idx(s.j[0]) + n * (idx(s.j[1]) + n * idx(s.j[2]))
        })
        .collect();
    w.fwd_inplace();
    let (tot0, at0) = w.k_read(&sites);
    w.inv_inplace();
    let supp_w = |tot: f64, at: &Vec<[f64; 4]>| -> (Vec<f64>, f64) {
        let ws: Vec<f64> = at.iter().map(|c| (((c[0] * c[0] + c[1] * c[1]) + c[2] * c[2]) + c[3] * c[3]) / tot).collect();
        let outside = (1.0 - ws.iter().sum::<f64>()).max(0.0);
        (ws, outside)
    };
    let (kw0, out0) = supp_w(tot0, &at0);
    // G-DRESS: the weight in the band `-` of the driven beat at lam0, read from the real-space state through that transform
    let dress = {
        let mut tot = 0.0;
        let mut low = 0.0;
        for (s, c) in sup.iter().zip(at0.iter()) {
            let psi: V2 = [(c[0], c[1]), (c[2], c[3])];
            let um = perp(eig_plus(beat_driven(s.k, sp.a, sp.lam0, Fault::NONE)));
            tot += cnorm2(psi[0]) + cnorm2(psi[1]);
            low += cnorm2(vdot(um, psi));
        }
        low / tot
    };
    let unwrap = !sp.fault.is(15);
    let (mut c, _) = w.centre(if unwrap { Some([n as f64 / 2.0; 3]) } else { None });
    let start = c;
    let mut wrap_max = 0.0f64;
    for &lam in &sp.lam {
        w.beat(Some((sp.a, lam)), sp.flavour.as_ref(), sp.minus);
        let (cc, sh) = w.centre(if unwrap { Some(c) } else { None });
        c = cc;
        wrap_max = wrap_max.max(sh);
    }
    let norm1 = w.norm();
    let peak_bytes = w.bytes() + sup.len() * (std::mem::size_of::<Support>() + 2 * std::mem::size_of::<V2>() + 3 * 8) + sites.len() * 8;
    w.fwd_inplace();
    let (tot1, at1) = w.k_read(&sites);
    let (kw1, out1) = supp_w(tot1, &at1);
    // the largest change of a momentum weight: over the support point by point, and over every point outside it bounded by the larger of the
    // two outside totals (a weight that is not negative changes by at most the larger of its two values, and is at most its total).
    let kdev = kw0.iter().zip(kw1.iter()).map(|(a, b)| (a - b).abs()).fold(out0.max(out1), f64::max);
    let lam_end = *sp.lam.last().unwrap_or(&0.0);
    let _ = lam_end;
    let reads: Vec<[f64; 3]> = par_map(&sup, sp.threads, |s| exact_run(s.k, sp.a, &sp.lam, sp.lam0, sp.lam0, Fault::NONE).d_tot);
    let mut pred = [0.0f64; 3];
    for (s, r) in sup.iter().zip(reads.iter()) {
        for b in 0..3 {
            pred[b] += s.w * r[b];
        }
    }
    let mut point = [0.0f64; 3];
    for &l in &sp.lam {
        let v = v_driven(sp.k0, sp.a, l, Fault::NONE);
        for b in 0..3 {
            point[b] += 3.0 * v[b];
        }
    }
    let end = c;
    PacketResult { start, end, disp: [(end[0] - start[0]) / 2.0, (end[1] - start[1]) / 2.0, (end[2] - start[2]) / 2.0], norm0, norm1, kdev, wrap_max, dress_p_minus: dress, pred, point, n_support: sup.len(), peak_bytes, max_ka: sup.iter().map(|s| s.k.iter().map(|x| x.abs()).fold(0.0, f64::max)).fold(0.0, f64::max) }
}

/// The amendment's G-TB at the walker: a packet dressed at `lambda = 0`, one beat at `eps` (sudden), then the weight in the band `-` of
/// the beat at `eps`, read from the real-space state; returns `(walker, mode rule)`, both averaged with the packet's weights.
/// Fault 117: the turn-on is made over two beats (`eps/2`, `eps`). Fault 118: the weight is read in the band `+`.
pub fn tb_packet(k0: [f64; 3], a: usize, eps: f64, sigma_k: f64, l_cells: usize, threads: usize, fault: Fault) -> (f64, f64) {
    let sup = packet_support(k0, sigma_k, l_cells);
    let chi = packet_spinors(&sup, k0, a, 0.0, Fault::NONE);
    let cells = packet_cells(&sup, &chi, l_cells, threads);
    let n = 2 * l_cells;
    let mut w = Walker::from_cells(n, cells, threads, Fault::NONE);
    // the sudden step: the state is the undriven band `+`; the band weights of the beat at eps do not change under that beat, so one beat at
    // eps (or two, fault 117) is taken and the weights read afterwards.
    let seq: Vec<f64> = if fault.is(117) { vec![eps * 0.5, eps] } else { vec![eps] };
    for &l in &seq {
        w.beat(Some((a, l)), None, false);
    }
    w.fwd_inplace();
    let sites: Vec<usize> = sup
        .iter()
        .map(|s| {
            let idx = |j: i64| -> usize { j.rem_euclid(n as i64) as usize };
            idx(s.j[0]) + n * (idx(s.j[1]) + n * idx(s.j[2]))
        })
        .collect();
    let (_, at) = w.k_read(&sites);
    let mut tot = 0.0;
    let mut low = 0.0;
    let mut mode = 0.0;
    for (s, c) in sup.iter().zip(at.iter()) {
        let psi: V2 = [(c[0], c[1]), (c[2], c[3])];
        let up = eig_plus(beat_driven(s.k, a, eps, Fault::NONE));
        let band = if fault.is(118) { up } else { perp(up) };
        tot += cnorm2(psi[0]) + cnorm2(psi[1]);
        low += cnorm2(vdot(band, psi));
        mode += s.w * r_k(s.k, a, eps, 0, Fault::NONE);
    }
    (low / tot, mode)
}

// ------------------------------------------------------------------------------------------------------------------------------
// tests (small: nothing here runs a staked box or lattice)
// ------------------------------------------------------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    const KS: [[f64; 3]; 3] = [[0.7853981633974483, -1.1780972450961724, 0.39269908169872414], [1.5707963267948966, 0.7853981633974483, -0.7853981633974483], [-2.356194490192345, 0.39269908169872414, 2.748893571891069]];

    fn maxdiff(a: [f64; 4], b: [f64; 4]) -> f64 {
        (0..4).map(|i| (a[i] - b[i]).abs()).fold(0.0, f64::max)
    }

    #[test]
    fn drift_t1_driven_beat_is_the_scaled_beat() {
        for k in KS {
            for a in 0..3 {
                for lam in [-0.05, -0.0125, 0.0, 0.025, 0.05] {
                    let d = maxdiff(beat_driven(k, a, lam, Fault::NONE), beat(true, scaled(k, a, lam)));
                    assert!(d < 1e-15, "k {:?} a {} lam {} diff {:e}", k, a, lam, d);
                }
            }
        }
        // the faults are caught
        let k = KS[0];
        for f in [1u16, 2, 11] {
            let d = maxdiff(beat_driven(k, 0, 0.05, Fault(f)), beat(true, scaled(k, 0, 0.05)));
            assert!(d > 1e-6, "fault {} not caught: {:e}", f, d);
        }
    }

    #[test]
    fn drift_velocity_matches_banked_central_difference() {
        for k in KS {
            let v = v_of(k, Fault::NONE);
            let w = group_velocity_beat(k);
            for b in 0..3 {
                assert!((v[b] - w[b]).abs() < 1e-8, "{} {} {}", b, v[b], w[b]);
            }
            let v5 = v_of(k, Fault(5));
            assert!((v5[0] - 3.0 * v[0]).abs() < 1e-12);
        }
    }

    #[test]
    fn drift_jets_agree_with_beat_grad_and_closed_forms_with_finite_differences() {
        for k in KS {
            let j = omega_jets(k);
            let (om, g) = omega_grad(k);
            assert!((j.omega - om).abs() < 1e-12);
            for b in 0..3 {
                assert!((j.d1[b] - g[b]).abs() < 1e-12);
            }
            for a in 0..3 {
                let (c1, c2) = c1c2(k, a, Fault::NONE);
                let (f1, f2) = c1c2_check(k, a, 0.0125, Fault::NONE);
                for b in 0..3 {
                    assert!((c1[b] - f1[b]).abs() < 1e-5, "c1 a{} b{} {} {}", a, b, c1[b], f1[b]);
                    assert!((c2[b] - f2[b]).abs() < 2e-5, "c2 a{} b{} {} {}", a, b, c2[b], f2[b]);
                }
                let (g1, _) = c1c2_check(k, a, 0.1, Fault::NONE);
                let (p1, _) = c1c2_check(k, a, 0.0125, Fault(12));
                let _ = (g1, p1);
            }
            // fault 3 is caught on the driven component
            let (c1, _) = c1c2(k, 0, Fault(3));
            let (f1, _) = c1c2_check(k, 0, 0.0125, Fault::NONE);
            assert!((c1[0] - f1[0]).abs() > 1e-4 || j.d1[0].abs() < 3e-4);
        }
    }

    #[test]
    fn drift_light_speed_pattern_c_l() {
        let k = [0.3, 0.0, 0.0];
        let (c1, c2) = c1c2(k, 0, Fault::NONE);
        assert!((c1[0] - 1.0).abs() < 1e-12 && c1[1].abs() < 1e-12 && c1[2].abs() < 1e-12);
        assert!(c2.iter().all(|x| x.abs() < 1e-12));
        let v = v_driven(k, 0, 0.05, Fault::NONE);
        assert!((v[0] - 1.05).abs() < 1e-12);
        let v2 = v_driven(k, 1, 0.05, Fault::NONE);
        assert!((v2[0] - 1.0).abs() < 1e-12);
    }

    #[test]
    fn drift_exact_steady_drive_is_three_n_v() {
        for k in KS {
            for a in 0..3 {
                let lam = vec![0.05; 20];
                let e = exact_run(k, a, &lam, 0.05, 0.05, Fault::NONE);
                let v = v_driven(k, a, 0.05, Fault::NONE);
                for b in 0..3 {
                    assert!((e.d_tot[b] - 60.0 * v[b]).abs() < 1e-9, "{} {} {}", b, e.d_tot[b], 60.0 * v[b]);
                }
                assert!(e.p_minus < 1e-24);
                // the undriven run
                let e0 = exact_run(k, a, &vec![0.0; 20], 0.0, 0.0, Fault::NONE);
                let v0 = v_of(k, Fault::NONE);
                for b in 0..3 {
                    assert!((e0.d_tot[b] - 60.0 * v0[b]).abs() < 1e-9);
                }
                // the band sign: u_- would move the other way
                let em = exact_run(k, a, &vec![0.0; 20], 0.0, 0.0, Fault(21));
                for b in 0..3 {
                    assert!((em.d_tot[b] + 60.0 * v0[b]).abs() < 1e-9);
                }
            }
        }
    }

    #[test]
    fn drift_band_velocity_and_sudden_weight() {
        for k in KS {
            let vp = band_velocity(k, 0, 0.0, true);
            let vm = band_velocity(k, 0, 0.0, false);
            let v = v_of(k, Fault::NONE);
            for b in 0..3 {
                assert!((vp[b] - v[b]).abs() < 1e-12);
                assert!((vm[b] + v[b]).abs() < 1e-12);
            }
            let r = r_k(k, 1, 0.025, 0, Fault::NONE);
            let r2 = r_k(k, 1, 0.05, 0, Fault::NONE);
            if r > 1e-10 {
                assert!((r2 / r - 4.0).abs() < 0.4, "ratio {}", r2 / r);
                assert!((r / r_k_lowest(k, 1, 0.025) - 1.0).abs() < 0.3, "lowest order {} {}", r, r_k_lowest(k, 1, 0.025));
                let (s, l) = (r_k(k, 1, 0.001, 0, Fault::NONE), r_k_lowest(k, 1, 0.001));
                assert!((s / l - 1.0).abs() < 0.02, "{} {}", s, l);
            }
        }
    }

    #[test]
    fn drift_swing_and_ratchet_profiles() {
        for nc in [64usize, 128] {
            let s: f64 = profile(Prof::S, nc, Fault::NONE).iter().sum();
            let r: f64 = profile(Prof::R(PI / 4.0), nc, Fault::NONE).iter().sum();
            assert!(s.abs() < 1e-13 && r.abs() < 1e-13);
            assert!(profile(Prof::S, nc, Fault(6)).iter().sum::<f64>().abs() > 1e-3);
            assert!(profile(Prof::R(PI / 4.0), nc, Fault(7)).iter().sum::<f64>().abs() > 1e-3);
            let c2: f64 = profile(Prof::S, nc, Fault::NONE).iter().map(|c| c * c).sum::<f64>() / nc as f64;
            assert!((c2 - 0.5).abs() < 1e-12);
            let c2: f64 = profile(Prof::R(PI / 4.0), nc, Fault::NONE).iter().map(|c| c * c).sum::<f64>() / nc as f64;
            assert!((c2 - 5.0 / 18.0).abs() < 1e-12);
            let c3: f64 = profile(Prof::R(PI / 4.0), nc, Fault::NONE).iter().map(|c| c * c * c).sum::<f64>() / nc as f64;
            assert!((c3 - 2f64.sqrt() / 18.0).abs() < 1e-12);
        }
        // the adiabatic part is the same for psi and -psi, and flips its odd part with eps
        let k = KS[0];
        let d1 = adiabatic_disp(k, 0, &schedule(Prof::R(PI / 4.0), 64, 0.05, Fault::NONE));
        let d2 = adiabatic_disp(k, 0, &schedule_rev(PI / 4.0, 64, 0.05, Fault::NONE));
        for b in 0..3 {
            assert!((d1[b] - d2[b]).abs() < 1e-12);
        }
        let d3 = adiabatic_disp(k, 0, &schedule_rev(PI / 4.0, 64, 0.05, Fault(8)));
        assert!((0..3).any(|b| (d1[b] - d3[b]).abs() > 1e-8));
    }

    #[test]
    fn drift_critical_r() {
        assert!((r_crit(36) - 0.329).abs() < 1e-3, "{}", r_crit(36));
        assert!((r_crit(12) - 0.576).abs() < 1e-3, "{}", r_crit(12));
    }

    #[test]
    fn drift_lipschitz_holds_and_plant_22_is_caught() {
        let r = lipschitz_check(20000, 7, Fault::NONE);
        assert!(r <= 1.0 + 1e-12, "{}", r);
        assert!(lipschitz_check(20000, 7, Fault(22)) > 1.0 + 1e-6);
    }

    #[test]
    fn drift_kernel_closed_form_matches_direct_sum() {
        for &(beta, l) in &[(0.05, 16usize), (0.0249, 32), (-0.05, 16)] {
            let w = kernel_weights(beta, l);
            let s: f64 = w.iter().map(|x| cnorm2(*x)).sum();
            assert!((s - 1.0).abs() < 1e-12);
            for n in 0..l {
                let c = kernel_closed(beta, l, n);
                assert!((c.0 - w[n].0).abs() < 1e-12 && (c.1 - w[n].1).abs() < 1e-12, "{} {:?} {:?}", n, c, w[n]);
            }
        }
    }

    #[test]
    fn drift_patterns_at_lattice_8() {
        let (pats, orbs) = build(8, 2);
        assert_eq!(pats.len(), 108);
        assert_eq!(orbs.len(), 36);
        assert!(orbs.iter().all(|o| o.members.len() == 3));
        assert_eq!(pats.iter().filter(|p| p.period == 3).count(), 54);
        assert_eq!(pats.iter().filter(|p| p.period == 6).count(), 54);
        // cyclic covariance (T4)
        for o in &orbs {
            let (k0, k1) = (&pats[o.members[0]], &pats[o.members[1]]);
            for i in 0..3 {
                assert!((k1.v[i] - k0.v[(i + 2) % 3]).abs() < 1e-12);
            }
        }
    }

    /// The lean walker (one state, every pass in place): the same bits on any thread count for a driven packet state, the transform round trip is
    /// exact to rounding, and the arithmetic of the bytes held at the staked box (256 cells = 512 half-cells) is under 6 GB.
    #[test]
    fn drift_lean_walker_threads_roundtrip_and_memory() {
        let sup = packet_support([0.6, 0.3, -0.4], 0.2, 16);
        let chi = packet_spinors(&sup, [0.6, 0.3, -0.4], 0, 0.05, Fault::NONE);
        let cells = packet_cells(&sup, &chi, 16, 2);
        let mut w1 = Walker::from_cells(32, cells.clone(), 1, Fault::NONE);
        let mut w3 = Walker::from_cells(32, cells.clone(), 3, Fault::NONE);
        for _ in 0..2 {
            w1.beat(Some((0, 0.05)), None, false);
            w3.beat(Some((0, 0.05)), None, false);
        }
        for i in 0..w1.cells.len() {
            assert_eq!(w1.cells[i].to_bits(), w3.cells[i].to_bits());
        }
        let before = w1.cells.clone();
        w1.fwd_inplace();
        w1.inv_inplace();
        let d = before.iter().zip(w1.cells.iter()).map(|(a, b)| (a - b).abs()).fold(0.0, f64::max);
        assert!(d < 1e-14, "round trip {}", d);
        let big = 4usize * 8 * 512 * 512 * 512 + 512 * 16 + 6 * 8 * 512 * 8;
        assert!(big < 4_400_000_000, "{}", big);
    }

    #[test]
    fn drift_walker_equals_walk3_undriven() {
        let mut w = Walker::new_delta(64, 2, Fault::NONE);
        let mut r = crate::walk3::Walk3::new();
        r.cycle = true;
        for _ in 0..6 {
            w.frame(None, None, false);
            r.step();
        }
        for i in 0..64 * 64 * 64 {
            let c = r.cell(i);
            for q in 0..4 {
                assert_eq!(w.cells[4 * i + q].to_bits(), c[q].to_bits());
            }
        }
    }

    /// One beat of the driven walker on a plane wave equals `q_P(S_a lift k)` (G-WK), the beat is the same at `k_h + pi` (G-LIFT b).
    #[test]
    fn drift_walker_plane_wave_beat_is_the_momentum_rule() {
        let n = 16usize;
        let lk = |j: [i64; 3]| -> [f64; 3] { j.map(|x| PI * x as f64 / 4.0) };
        let chi: V2 = [(0.6, 0.0), (0.0, 0.8)];
        for (a, lam) in [(0usize, 0.05), (1, -0.025), (2, 0.0125)] {
            let jk: [i64; 3] = [1, -2, 3];
            for shift in [false, true] {
                // half-cell momentum index m of the wave, k_a = 2 pi (2 m)/n = pi m / 4
                let mut m = jk;
                if shift {
                    m[a] += (n / 2) as i64;
                }
                let mut cells = vec![0.0f64; 4 * n * n * n];
                for z in 0..n {
                    for y in 0..n {
                        for x in 0..n {
                            let ph = 2.0 * PI * (m[0] * x as i64 + m[1] * y as i64 + m[2] * z as i64) as f64 / n as f64;
                            let (c, s) = (ph.cos(), ph.sin());
                            let i = x + n * (y + n * z);
                            cells[4 * i] = c * chi[0].0 - s * chi[0].1;
                            cells[4 * i + 1] = c * chi[0].1 + s * chi[0].0;
                            cells[4 * i + 2] = c * chi[1].0 - s * chi[1].1;
                            cells[4 * i + 3] = c * chi[1].1 + s * chi[1].0;
                        }
                    }
                }
                let mut w = Walker::from_cells(n, cells, 2, Fault::NONE);
                w.beat(Some((a, lam)), None, false);
                let u = mat_of_q(beat(true, scaled(lk(jk), a, lam)));
                let want = m2apply(&u, chi);
                // read the phase at site 0 (the wave is 1 there)
                let got: V2 = [(w.cells[0], w.cells[1]), (w.cells[2], w.cells[3])];
                for q in 0..2 {
                    assert!((got[q].0 - want[q].0).abs() < 1e-12 && (got[q].1 - want[q].1).abs() < 1e-12, "a{} shift {} {:?} {:?}", a, shift, got[q], want[q]);
                }
            }
        }
    }

    #[test]
    fn drift_extra_turn_on_a_delta_is_the_kernel() {
        let n = 32usize; // half-cells, 16 cells
        for (z, lam) in [(1usize, 0.05), (2, 0.05), (1, 0.0125)] {
            let mut w = Walker::new_delta(n, 2, Fault::NONE);
            // u = (1, 1)/sqrt2 is the +1 eigenvector of sigma_x: the extra turn about axis 0 is a pure shift by beta' cells
            let c = n / 2;
            let i0 = c + n * (c + n * c);
            w.cells[4 * i0] = std::f64::consts::FRAC_1_SQRT_2;
            w.cells[4 * i0 + 2] = std::f64::consts::FRAC_1_SQRT_2;
            w.extra(0, z, lam, false);
            let beta = lam * z as f64 / 2.0;
            let ker = kernel_weights(beta, n / 2);
            for cell in 0..n / 2 {
                let x = (c + 2 * cell) % n;
                let i = x + n * (c + n * c);
                let got = (w.cells[4 * i], w.cells[4 * i + 1]);
                let want = (ker[cell].0 * std::f64::consts::FRAC_1_SQRT_2, ker[cell].1 * std::f64::consts::FRAC_1_SQRT_2);
                assert!((got.0 - want.0).abs() < 1e-12 && (got.1 - want.1).abs() < 1e-12, "cell {} {:?} {:?}", cell, got, want);
                // odd half-cells are empty
                let io = ((x + 1) % n) + n * (c + n * c);
                assert!(w.cells[4 * io].abs() < 1e-12);
            }
        }
    }

    #[test]
    fn drift_small_packet_agrees_with_its_prediction() {
        // a small box and a short run: the walker's centre against the mode-level product
        let (pats, _) = build(8, 2);
        let l = 64usize;
        let sk = 2.0 * PI / l as f64;
        let p = pats
            .iter()
            .find(|p| {
                !p.edge.iter().any(|&e| e) && packet_support(p.k, sk, l).iter().all(|s| s.k.iter().all(|x| x.abs() < PI - 0.01) && {
                    let q = beat(true, s.k);
                    (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt() > 1e-2
                })
            })
            .expect("a pattern whose support stays off the cone and inside the zone");
        for (a, eps) in [(0usize, 0.05), (1, 0.0)] {
            let sp = PacketSpec { k0: p.k, a, sigma_k: sk, l_cells: l, lam: vec![eps; 6], lam0: eps, fault: Fault::NONE, flavour: None, threads: 2, minus: false };
            let r = run_packet(&sp);
            for b in 0..3 {
                assert!((r.disp[b] - r.pred[b]).abs() < 1e-6, "axis {} disp {} pred {}", b, r.disp[b], r.pred[b]);
            }
            assert!((r.norm1 - 1.0).abs() < 1e-9 && r.kdev < 1e-10, "norm {} kdev {}", r.norm1, r.kdev);
            assert!(r.dress_p_minus < 1e-15, "{}", r.dress_p_minus);
        }
    }

    /// A packet that crosses the box face: the centre read beat by beat (unwrapped) still equals the prediction; the raw centre (fault 15) does not.
    #[test]
    fn drift_packet_crossing_the_face_is_unwrapped() {
        let (pats, _) = build(8, 4);
        let l = 64usize;
        let sk = 2.0 * PI / l as f64;
        let ok = |p: &Pat| {
            !p.edge.iter().any(|&e| e)
                && packet_support(p.k, sk, l).iter().all(|s| {
                    s.k.iter().all(|x| x.abs() < PI - 0.01) && {
                        let q = beat(true, s.k);
                        (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt() > 1e-2
                    }
                })
        };
        let vmax = |p: &Pat| p.v.iter().map(|x| x.abs()).fold(0.0, f64::max);
        let p = pats.iter().filter(|p| ok(p)).max_by(|a, b| vmax(a).partial_cmp(&vmax(b)).unwrap()).unwrap();
        let beats = 26usize;
        let sp = PacketSpec { k0: p.k, a: 0, sigma_k: sk, l_cells: l, lam: vec![0.05; beats], lam0: 0.05, fault: Fault::NONE, flavour: None, threads: 4, minus: false };
        let r = run_packet(&sp);
        let big = r.disp.iter().cloned().fold(0.0, |m: f64, x| m.max(x.abs()));
        assert!(big > 33.0, "the packet must cross the face (half box 32 cells): {:?}", r.disp);
        for b in 0..3 {
            // the box is far below the rule of section 7 (the packet's tails wrap), so the tolerance here is the tail, not the packet bar
            assert!((r.disp[b] - r.pred[b]).abs() < 0.05, "axis {} disp {} pred {}", b, r.disp[b], r.pred[b]);
        }
        let raw = run_packet(&PacketSpec { fault: Fault(15), ..sp });
        assert!((0..3).any(|b| (raw.disp[b] - raw.pred[b]).abs() > 1.0), "plant 15 not caught: {:?} {:?}", raw.disp, raw.pred);
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// diagnostics for the rulings (no gate reads them)
// ------------------------------------------------------------------------------------------------------------------------------

/// `Lambda[d][b]`: for the drive on axis `d`, the largest over patterns and `lambda` in `{-0.05 .. 0.05}` of the Euclidean norm of row `b` of the
/// driven Jacobian `S_d H(S_d k) S_d` (the spread of `v_b` in the momentum width), the per-axis form of section 7's `Lambda_1`.
pub fn lambdas_axis(pats: &[Pat]) -> [[f64; 3]; 3] {
    let mut out = [[0.0f64; 3]; 3];
    for p in pats {
        for d in 0..3 {
            for &lam in &[-0.05, -0.025, 0.0, 0.025, 0.05] {
                let j = omega_jets(scaled(p.k, d, lam));
                for b in 0..3 {
                    let sb = if b == d { 1.0 + lam } else { 1.0 };
                    let r: f64 = (0..3).map(|c| { let sc = if c == d { 1.0 + lam } else { 1.0 }; (sb * sc * j.d2[b][c] / 3.0).powi(2) }).sum::<f64>().sqrt();
                    out[d][b] = out[d][b].max(r);
                }
            }
        }
    }
    out
}

/// G-J's check with three steps `h, 2h, 4h` (two Richardson levels: the `h^4` term is removed as well): `(c1, c2)`.
pub fn c1c2_check_rich3(k: [f64; 3], a: usize, h: f64) -> ([f64; 3], [f64; 3]) {
    let st = 1e-6;
    let vv = |e: f64| v_fd_driven(k, a, e, st, Fault::NONE);
    let v0 = vv(0.0);
    let d_of = |e: f64| { let (p, m) = (vv(e), vv(-e)); [0, 1, 2].map(|b| (p[b] - m[b]) / (2.0 * e)) };
    let e_of = |e: f64| { let (p, m) = (vv(e), vv(-e)); [0, 1, 2].map(|b| (p[b] + m[b] - 2.0 * v0[b]) / (2.0 * e * e)) };
    let comb = |f: &dyn Fn(f64) -> [f64; 3]| -> [f64; 3] {
        let (a1, a2, a4) = (f(h), f(2.0 * h), f(4.0 * h));
        [0, 1, 2].map(|b| {
            let r1 = (4.0 * a1[b] - a2[b]) / 3.0;
            let r2 = (4.0 * a2[b] - a4[b]) / 3.0;
            (16.0 * r1 - r2) / 15.0
        })
    };
    (comb(&d_of), comb(&e_of))
}
