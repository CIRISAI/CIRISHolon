//! Limiting speeds of walker and link at one loop. Campaign LORENTZ1; stake `conformance/unify/LORENTZ1_STAKE.md`.
//!
//! The walk is `U(k) = A B C B A` with `A = exp(-i k1 s1/2)`, `B = exp(-i k2 s2/2)`, `C = exp(-i k3 s3)`, so that
//! `U = s - i v.sigma`, `cos(omega) = cos k1 cos k2 cos k3`. A U(1) link couples at the level of the sub-step (the hop
//! acquires a Peierls phase at its midpoint) and a scalar phase after the frame. This module evaluates, by adaptive
//! tensor Gauss-Legendre cubature, the static polarisation of the filled Floquet band (`Z_E`, `Z_B`) and the fermion
//! self-energy at the origin node (`A`, `B_j`). Everything is per `e^2` unless `Opts::e` says otherwise. Zero dependencies.

use std::f64::consts::PI;
use std::ops::{Add, Mul, Neg, Sub};

// ---------------------------------------------------------------------------------------------------------------------
// Complex numbers and 2x2 matrices
// ---------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, Default, PartialEq)]
pub struct C {
    pub re: f64,
    pub im: f64,
}

impl C {
    pub const ZERO: C = C { re: 0.0, im: 0.0 };
    pub const ONE: C = C { re: 1.0, im: 0.0 };
    pub const I: C = C { re: 0.0, im: 1.0 };
    pub fn new(re: f64, im: f64) -> C {
        C { re, im }
    }
    pub fn exp_i(t: f64) -> C {
        C { re: t.cos(), im: t.sin() }
    }
    pub fn conj(self) -> C {
        C { re: self.re, im: -self.im }
    }
    pub fn norm2(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    pub fn inv(self) -> C {
        let n = self.norm2();
        C { re: self.re / n, im: -self.im / n }
    }
    pub fn scale(self, s: f64) -> C {
        C { re: self.re * s, im: self.im * s }
    }
    pub fn mul(self, o: C) -> C {
        C { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
    pub fn sub(self, o: C) -> C {
        C { re: self.re - o.re, im: self.im - o.im }
    }
}
impl Add for C {
    type Output = C;
    fn add(self, o: C) -> C {
        C { re: self.re + o.re, im: self.im + o.im }
    }
}
impl Sub for C {
    type Output = C;
    fn sub(self, o: C) -> C {
        C { re: self.re - o.re, im: self.im - o.im }
    }
}
impl Mul for C {
    type Output = C;
    fn mul(self, o: C) -> C {
        C { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
}
impl Neg for C {
    type Output = C;
    fn neg(self) -> C {
        C { re: -self.re, im: -self.im }
    }
}

#[derive(Clone, Copy, Debug)]
pub struct M2 {
    pub m: [[C; 2]; 2],
}

impl M2 {
    pub const ZERO: M2 = M2 { m: [[C::ZERO; 2]; 2] };
    pub fn id() -> M2 {
        M2 { m: [[C::ONE, C::ZERO], [C::ZERO, C::ONE]] }
    }
    /// Pauli matrix `a = 0,1,2` for `s1, s2, s3`.
    pub fn sigma(a: usize) -> M2 {
        match a {
            0 => M2 { m: [[C::ZERO, C::ONE], [C::ONE, C::ZERO]] },
            1 => M2 { m: [[C::ZERO, -C::I], [C::I, C::ZERO]] },
            _ => M2 { m: [[C::ONE, C::ZERO], [C::ZERO, -C::ONE]] },
        }
    }
    pub fn mul(self, o: M2) -> M2 {
        let mut r = M2::ZERO;
        for i in 0..2 {
            for j in 0..2 {
                r.m[i][j] = self.m[i][0] * o.m[0][j] + self.m[i][1] * o.m[1][j];
            }
        }
        r
    }
    pub fn add(self, o: M2) -> M2 {
        let mut r = self;
        for i in 0..2 {
            for j in 0..2 {
                r.m[i][j] = r.m[i][j] + o.m[i][j];
            }
        }
        r
    }
    pub fn sub(self, o: M2) -> M2 {
        let mut r = self;
        for i in 0..2 {
            for j in 0..2 {
                r.m[i][j] = r.m[i][j] - o.m[i][j];
            }
        }
        r
    }
    pub fn sc(self, c: C) -> M2 {
        let mut r = self;
        for i in 0..2 {
            for j in 0..2 {
                r.m[i][j] = r.m[i][j] * c;
            }
        }
        r
    }
    pub fn tr(self) -> C {
        self.m[0][0] + self.m[1][1]
    }
    pub fn adj(self) -> M2 {
        M2 { m: [[self.m[0][0].conj(), self.m[1][0].conj()], [self.m[0][1].conj(), self.m[1][1].conj()]] }
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// The walk
// ---------------------------------------------------------------------------------------------------------------------

/// The one-frame step: the palindromic split `A B C B A` of the record, or the axis-symmetric Cayley step of GENERATIONS1,
/// `U = (1 - i X)/(1 + i X)`, `X = h.sigma/2`, `h = (sin k1, sin k2, sin k3)` (single-cell hops on every axis, all eight zone
/// corners are `omega = 0` nodes).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Walk {
    Split,
    Cayley,
}

thread_local! {
    static WALK: std::cell::Cell<Walk> = const { std::cell::Cell::new(Walk::Split) };
}

/// Selects the walk for the calling thread (default `Walk::Split`).
pub fn set_walk(w: Walk) {
    WALK.with(|c| c.set(w));
}

fn walk() -> Walk {
    WALK.with(|c| c.get())
}

fn cay_x(k: [f64; 3]) -> M2 {
    let mut x = M2::ZERO;
    for a in 0..3 {
        x = x.add(M2::sigma(a).sc(C::new(0.5 * k[a].sin(), 0.0)));
    }
    x
}

/// `G = (1 + iX)^{-1} = (1 - iX)/(1 + |h|^2/4)`; `U = -1 + 2 G`.
fn cay_g(k: [f64; 3]) -> M2 {
    let hh = (k[0].sin().powi(2) + k[1].sin().powi(2) + k[2].sin().powi(2)) / 4.0;
    M2::id().sub(cay_x(k).sc(C::I)).sc(C::new(1.0 / (1.0 + hh), 0.0))
}

fn cay_u(k: [f64; 3]) -> M2 {
    cay_g(k).sc(C::new(2.0, 0.0)).sub(M2::id())
}

/// Second-order terms of `U = -1 + 2 G` for the link `A_a` and the pair of modes `(+q, -q)` at unit correlator: the same-hop term
/// `-2 G (i X''/2 * 2) G` (weight 1 per pair when `pair`, weight 1/2 per equal-time correlator otherwise) and the chain
/// `2 G i V G' i V G` through the intermediate momentum `k + q` (both orderings `+-q` when `pair`).
fn cay_contact(a: usize, q: [f64; 3], k: [f64; 3], pair: bool) -> M2 {
    let g0 = cay_g(k);
    let xpp = M2::sigma(a).sc(C::new(-0.5 * k[a].sin(), 0.0)); // X'' = -sigma_a sin(k_a)/2
    let wsame = if pair { 1.0 } else { 0.5 };
    let mut tot = g0.mul(xpp).mul(g0).sc(C::new(0.0, -2.0 * wsame));
    let sgs: &[f64] = if pair { &[1.0, -1.0] } else { &[1.0] };
    for &sg in sgs {
        let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
        let vx = M2::sigma(a).sc(C::new(-0.5 * (k[a] + 0.5 * sg * q[a]).cos(), 0.0)); // delta1 X = -(sigma_a/2) cos(mid)
        let chain = g0.mul(vx).mul(cay_g(kq)).mul(vx).mul(g0).sc(C::new(-2.0, 0.0)); // 2 G (iVx) G' (iVx) G
        tot = tot.add(chain);
    }
    tot
}

/// Axis of each sub-step of `A B C B A`, left to right (the product is applied right to left).
const AX: [usize; 5] = [0, 1, 2, 1, 0];
/// Hop length of each sub-step, in cells.
const AL: [f64; 5] = [0.5, 0.5, 1.0, 0.5, 0.5];

fn xs(s: usize, c: f64, order: u8) -> M2 {
    // X = exp(-i alpha k sigma) = cos(alpha k) - i sin(alpha k) sigma;  X' = -i alpha sigma X;  X'' = -alpha^2 X
    let a = AL[s];
    let (cs, sn) = ((a * c).cos(), (a * c).sin());
    let x = M2::id().sc(C::new(cs, 0.0)).add(M2::sigma(AX[s]).sc(C::new(0.0, -sn)));
    match order {
        0 => x,
        1 => M2::sigma(AX[s]).mul(x).sc(C::new(0.0, -a)),
        _ => x.sc(C::new(-a * a, 0.0)),
    }
}

/// Product of the five sub-steps; `c[s]` is the momentum component along the axis of sub-step `s`, `ord[s]` its derivative order.
fn prod(c: [f64; 5], ord: [u8; 5]) -> M2 {
    let mut r = xs(0, c[0], ord[0]);
    for s in 1..5 {
        r = r.mul(xs(s, c[s], ord[s]));
    }
    r
}

fn comps(k: [f64; 3]) -> [f64; 5] {
    [k[0], k[1], k[2], k[1], k[0]]
}

/// The frame operator `U(k)`.
pub fn frame(k: [f64; 3]) -> M2 {
    if walk() == Walk::Cayley {
        return cay_u(k);
    }
    prod(comps(k), [0; 5])
}

/// Quasi-energy `omega in [0, pi]`: `cos(omega) = cos k1 cos k2 cos k3`.
pub fn omega(k: [f64; 3]) -> f64 {
    let (v, s) = vs(k);
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt().atan2(s)
}

fn vs(k: [f64; 3]) -> ([f64; 3], f64) {
    if walk() == Walk::Cayley {
        let hh = (k[0].sin().powi(2) + k[1].sin().powi(2) + k[2].sin().powi(2)) / 4.0;
        return ([k[0].sin() / (1.0 + hh), k[1].sin() / (1.0 + hh), k[2].sin() / (1.0 + hh)], (1.0 - hh) / (1.0 + hh));
    }
    let (c, sn) = ([k[0].cos(), k[1].cos(), k[2].cos()], [k[0].sin(), k[1].sin(), k[2].sin()]);
    ([sn[0] * c[1] * c[2], sn[1] * c[2], sn[2]], c[0] * c[1] * c[2])
}

struct Band {
    pu: M2,
    pl: M2,
    lu: C,
    ll: C,
}

fn band(k: [f64; 3]) -> Band {
    let (v, s) = vs(k);
    let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    let n = if vn > 1e-14 { [v[0] / vn, v[1] / vn, v[2] / vn] } else { [0.0, 0.0, 1.0] };
    let mut ns = M2::ZERO;
    for a in 0..3 {
        ns = ns.add(M2::sigma(a).sc(C::new(n[a], 0.0)));
    }
    let h = C::new(0.5, 0.0);
    let w = vn.atan2(s);
    Band { pu: M2::id().add(ns).sc(h), pl: M2::id().sub(ns).sc(h), lu: C::exp_i(-w), ll: C::exp_i(w) }
}

/// Photon walk `P(rho)`: `sin^2(w/2) = S1 - rho S2 + rho^2 S3`, `s_j = sin^2(l_j/2)`. `rho = 1` is `cos(w/2) = prod cos(l_j/2)`.
/// NaN where `sin^2 > 1` (unstable).
pub fn photon_omega(rho: f64, l: [f64; 3]) -> f64 {
    let s = [(l[0] / 2.0).sin().powi(2), (l[1] / 2.0).sin().powi(2), (l[2] / 2.0).sin().powi(2)];
    let v = s_val(rho, s);
    if !(0.0..=1.0 + 1e-12).contains(&v) {
        return f64::NAN;
    }
    2.0 * v.min(1.0).sqrt().asin()
}

fn s_val(rho: f64, s: [f64; 3]) -> f64 {
    s[0] + s[1] + s[2] - rho * (s[0] * s[1] + s[0] * s[2] + s[1] * s[2]) + rho * rho * s[0] * s[1] * s[2]
}

/// True when `sin^2(w/2) in [0,1]` on the whole zone (checked on the corners of the cube `s in [0,1]^3` and a fine grid).
pub fn stable(rho: f64) -> bool {
    let n = 24;
    for i in 0..=n {
        for j in 0..=n {
            for k in 0..=n {
                let v = s_val(rho, [i as f64 / n as f64, j as f64 / n as f64, k as f64 / n as f64]);
                if !(-1e-12..=1.0 + 1e-12).contains(&v) {
                    return false;
                }
            }
        }
    }
    true
}

// ---------------------------------------------------------------------------------------------------------------------
// Vertices (first order and contact), minimal coupling at the sub-step, midpoint rule
// ---------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug)]
pub struct Opts {
    /// the charge (every output carries `e^2`)
    pub e: f64,
    /// plant: scales the contact terms of the polarisation (1 is the exact gauge vertex)
    pub contact_scale: f64,
}

impl Default for Opts {
    fn default() -> Opts {
        Opts { e: 1.0, contact_scale: 1.0 }
    }
}

fn add3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}
fn neg3(a: [f64; 3]) -> [f64; 3] {
    [-a[0], -a[1], -a[2]]
}

/// First-order vertex of the link `A_a` for transfer `q` from momentum `k`: `-sum_s [prod_{t<s} X_t(k+q)] X'_s(k_a + q_a/2) [prod_{t>s} X_t(k)]`
/// (the factor `-1` is the minimal substitution `k -> k - eA`; the amplitude and `e` are not included).
pub fn vertex_spatial(a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    vertex_spatial_opt(a, q, k, None)
}

/// As `vertex_spatial`, with one sub-step's insertion dropped (a plant: the broken gauge vertex).
pub fn vertex_spatial_opt(a: usize, q: [f64; 3], k: [f64; 3], drop: Option<usize>) -> M2 {
    if walk() == Walk::Cayley {
        // V = -D, D = -2 G(k+q) i (sigma_a/2) cos(k_a + q_a/2) G(k)  (first-order term of U = -1 + 2 G)
        let d = cay_g(add3(k, q)).mul(M2::sigma(a)).mul(cay_g(k)).sc(C::new(0.0, -(k[a] + 0.5 * q[a]).cos()));
        return d.sc(C::new(-1.0, 0.0));
    }
    let mut tot = M2::ZERO;
    let kq = add3(k, q);
    for s in 0..5 {
        if AX[s] != a || drop == Some(s) {
            continue;
        }
        let mut c = [0.0; 5];
        let mut ord = [0u8; 5];
        for t in 0..5 {
            c[t] = if t < s { kq[AX[t]] } else if t > s { k[AX[t]] } else { k[a] + 0.5 * q[a] };
        }
        ord[s] = 1;
        tot = tot.add(prod(c, ord));
    }
    tot.sc(C::new(-1.0, 0.0))
}

/// First-order vertex of the scalar potential: `-i U(k)` (the on-site phase after the frame; the incoming momentum).
pub fn vertex_phi(k: [f64; 3]) -> M2 {
    frame(k).sc(C::new(0.0, -1.0))
}

/// Contact (second order, net transfer zero, one pair of modes `+q`, `-q`, unit amplitude) of the link `A_a`.
fn contact_spatial_pair(a: usize, q: [f64; 3], k: [f64; 3]) -> M2 {
    if walk() == Walk::Cayley {
        return cay_contact(a, q, k, true);
    }
    let mut tot = M2::ZERO;
    let slots: Vec<usize> = (0..5).filter(|&s| AX[s] == a).collect();
    for &s in &slots {
        let mut ord = [0u8; 5];
        ord[s] = 2;
        tot = tot.add(prod(comps(k), ord));
    }
    for (i, &s) in slots.iter().enumerate() {
        for &sp in &slots[i + 1..] {
            for sg in [1.0, -1.0] {
                let kq = [k[0] + sg * q[0], k[1] + sg * q[1], k[2] + sg * q[2]];
                let mut c = [0.0; 5];
                let mut ord = [0u8; 5];
                for t in 0..5 {
                    c[t] = if t < s || t > sp { k[AX[t]] } else { kq[AX[t]] };
                }
                c[s] = k[a] + 0.5 * sg * q[a];
                c[sp] = k[a] + 0.5 * sg * q[a];
                ord[s] = 1;
                ord[sp] = 1;
                tot = tot.add(prod(c, ord));
            }
        }
    }
    tot
}

#[derive(Clone, Copy, Debug)]
pub enum Field {
    Phi,
    A(usize),
}

fn v1(field: Field, q: [f64; 3], k: [f64; 3]) -> M2 {
    match field {
        Field::Phi => vertex_phi(k),
        Field::A(a) => vertex_spatial(a, q, k),
    }
}

// ---------------------------------------------------------------------------------------------------------------------
// Cubature
// ---------------------------------------------------------------------------------------------------------------------

const GX: [f64; 4] = [-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526];
const GW: [f64; 4] = [0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538];

#[derive(Clone, Copy, Debug)]
pub struct Cub<const N: usize> {
    pub value: [f64; N],
    pub boxes: u64,
    /// boxes accepted at the depth limit with the error test still failed
    pub capped: u64,
}

fn rule<const N: usize>(f: &dyn Fn([f64; 3]) -> [f64; N], c: [f64; 3], h: [f64; 3]) -> [f64; N] {
    let mut r = [0.0; N];
    for i in 0..4 {
        for j in 0..4 {
            for k in 0..4 {
                let w = GW[i] * GW[j] * GW[k] * h[0] * h[1] * h[2];
                let v = f([c[0] + h[0] * GX[i], c[1] + h[1] * GX[j], c[2] + h[2] * GX[k]]);
                for n in 0..N {
                    r[n] += w * v[n];
                }
            }
        }
    }
    r
}

/// Adaptive tensor Gauss-Legendre cubature over `[lo, hi]`: a box is accepted when its 4-point rule and the sum of its
/// eight children's 4-point rules agree to `tol * (box volume / total volume)` in every component.
pub fn cubature_box<const N: usize>(f: &dyn Fn([f64; 3]) -> [f64; N], lo: [f64; 3], hi: [f64; 3], tol: f64, max_depth: u32) -> Cub<N> {
    let c0 = [(lo[0] + hi[0]) / 2.0, (lo[1] + hi[1]) / 2.0, (lo[2] + hi[2]) / 2.0];
    let h0 = [(hi[0] - lo[0]) / 2.0, (hi[1] - lo[1]) / 2.0, (hi[2] - lo[2]) / 2.0];
    let mut out = Cub { value: [0.0; N], boxes: 1, capped: 0 };
    let mut stack: Vec<([f64; 3], [f64; 3], [f64; N], u32)> = vec![(c0, h0, rule(f, c0, h0), 0)];
    while let Some((c, h, val, d)) = stack.pop() {
        let hc = [h[0] / 2.0, h[1] / 2.0, h[2] / 2.0];
        let mut kids: Vec<([f64; 3], [f64; 3], [f64; N], u32)> = Vec::with_capacity(8);
        let mut sum = [0.0; N];
        for sx in [-1.0, 1.0] {
            for sy in [-1.0, 1.0] {
                for sz in [-1.0, 1.0] {
                    let cc = [c[0] + sx * hc[0], c[1] + sy * hc[1], c[2] + sz * hc[2]];
                    let v = rule(f, cc, hc);
                    for n in 0..N {
                        sum[n] += v[n];
                    }
                    kids.push((cc, hc, v, d + 1));
                }
            }
        }
        out.boxes += 8;
        let err = (0..N).map(|n| (sum[n] - val[n]).abs()).fold(0.0, f64::max);
        let share = (h[0] * h[1] * h[2]) / (h0[0] * h0[1] * h0[2]);
        if (err <= tol * share && d + 1 >= 3) || d + 1 >= max_depth {
            if err > tol * share {
                out.capped += 1;
            }
            for n in 0..N {
                out.value[n] += sum[n];
            }
        } else {
            stack.extend(kids);
        }
    }
    out
}

/// Cubature over the zone `[-pi, pi]^3` (the integral, not divided by `(2 pi)^3`).
pub fn cubature3<const N: usize>(f: &dyn Fn([f64; 3]) -> [f64; N], tol: f64, max_depth: u32) -> Cub<N> {
    cubature_box(f, [-PI; 3], [PI; 3], tol, max_depth)
}


// ---------------------------------------------------------------------------------------------------------------------
// Singular points: smooth partition of unity, polar quadrature in the balls, cubature on the remainder
// ---------------------------------------------------------------------------------------------------------------------

/// Gauss-Legendre nodes and weights on `[-1, 1]` (Newton on `P_n`).
pub fn gauss_legendre(n: usize) -> (Vec<f64>, Vec<f64>) {
    let mut x = vec![0.0; n];
    let mut w = vec![0.0; n];
    for i in 0..n {
        let mut z = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        let mut dp = 1.0;
        for _ in 0..100 {
            let (mut p0, mut p1) = (1.0, z);
            for k in 2..=n {
                let p2 = ((2 * k - 1) as f64 * z * p1 - (k - 1) as f64 * p0) / k as f64;
                p0 = p1;
                p1 = p2;
            }
            dp = n as f64 * (z * p1 - p0) / (z * z - 1.0);
            let dz = p1 / dp;
            z -= dz;
            if dz.abs() < 1e-15 {
                break;
            }
        }
        x[i] = z;
        w[i] = 2.0 / ((1.0 - z * z) * dp * dp);
    }
    (x, w)
}

fn bump(t: f64) -> f64 {
    if t <= 0.0 {
        1.0
    } else if t >= 1.0 {
        0.0
    } else {
        let a = (-1.0 / t).exp();
        let b = (-1.0 / (1.0 - t)).exp();
        b / (a + b)
    }
}

/// Smooth radial cutoff: 1 for `r <= rs/2`, 0 for `r >= rs`.
fn psi(r: f64, rs: f64) -> f64 {
    bump((r - rs / 2.0) / (rs / 2.0))
}

fn dist(a: [f64; 3], b: [f64; 3]) -> f64 {
    ((a[0] - b[0]).powi(2) + (a[1] - b[1]).powi(2) + (a[2] - b[2]).powi(2)).sqrt()
}

/// Integral over the zone of `f`, with the singular points `centers` (pairwise farther apart than `2 rs`) integrated in polar
/// coordinates against the cutoff `psi` and the rest, `f (1 - sum psi)`, by the adaptive cubature.
pub fn integrate_with_balls<const N: usize>(f: &dyn Fn([f64; 3]) -> [f64; N], centers: &[[f64; 3]], rs: f64, tol: f64, max_depth: u32) -> Cub<N> {
    let g = |l: [f64; 3]| {
        let mut fac = 1.0;
        for c in centers {
            fac -= psi(dist(l, *c), rs);
        }
        if fac == 0.0 {
            return [0.0; N];
        }
        let mut v = f(l);
        for n in 0..N {
            v[n] *= fac;
        }
        v
    };
    let mut out = cubature3(&g, tol, max_depth);
    let (xr, wr) = gauss_legendre(24);
    let (xt, wt) = gauss_legendre(20);
    let nph = 40;
    for c in centers {
        for ir in 0..xr.len() {
            let r = rs * (xr[ir] + 1.0) / 2.0;
            let wrr = wr[ir] * rs / 2.0 * r * r * psi(r, rs);
            for it in 0..xt.len() {
                let ct = xt[it];
                let st = (1.0 - ct * ct).sqrt();
                for ip in 0..nph {
                    let ph = 2.0 * PI * (ip as f64 + 0.5) / nph as f64;
                    let l = [c[0] + r * st * ph.cos(), c[1] + r * st * ph.sin(), c[2] + r * ct];
                    let v = f(l);
                    let w = wrr * wt[it] * 2.0 * PI / nph as f64;
                    for n in 0..N {
                        out.value[n] += w * v[n];
                    }
                }
            }
        }
    }
    out
}

const NORM: f64 = 1.0 / (8.0 * PI * PI * PI);

// ---------------------------------------------------------------------------------------------------------------------
// Static polarisation of the filled lower band
// ---------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug)]
pub struct Pol {
    /// `E^(2)` per unit field amplitude squared and per cell (real part)
    pub e2: f64,
    pub imag: f64,
    pub boxes: u64,
    pub capped: u64,
}

fn tr4(a: M2, b: M2, c: M2, d: M2) -> C {
    a.mul(b).mul(c).mul(d).tr()
}

pub fn pol_integrand(field: Field, q: [f64; 3], o: &Opts, k: [f64; 3]) -> [f64; 2] {
    let b0 = band(k);
    // diagonal contact
    let d2 = match field {
        Field::Phi => frame(k).sc(C::new(-1.0, 0.0)),
        Field::A(a) => contact_spatial_pair(a, q, k),
    };
    let mut tot = b0.pl.mul(d2).tr().scale(o.contact_scale);
    let mut pff = C::ZERO;
    for sg in [1.0f64, -1.0] {
        let qs = [sg * q[0], sg * q[1], sg * q[2]];
        let kq = add3(k, qs);
        let bq = band(kq);
        let out = v1(field, qs, k);
        let back = v1(field, neg3(qs), kq);
        let den = b0.ll - bq.lu;
        tot = tot + tr4(b0.pl, back, bq.pu, out) * den.inv();
        if sg > 0.0 {
            pff = tr4(b0.pl, back, bq.pl, out) * (b0.ll * bq.ll).inv();
        }
    }
    let r = C::I * b0.ll.inv() * tot - C::I * pff;
    [r.re, r.im]
}

/// `E^(2)` of the filled lower band for a static field `field` of momentum `q e_axis`, per `e^2` times `o.e^2`.
pub fn polarization(field: Field, axis_q: usize, q: f64, o: &Opts, tol: f64) -> Pol {
    let mut qv = [0.0; 3];
    qv[axis_q] = q;
    let f = |k: [f64; 3]| pol_integrand(field, qv, o, k);
    let c = cubature3(&f, tol * (2.0 * PI).powi(3), 22);
    Pol { e2: c.value[0] * NORM * o.e * o.e, imag: c.value[1] * NORM * o.e * o.e, boxes: c.boxes, capped: c.capped }
}

/// `Z_E^(j)(q)`: the static scalar-potential response, `-E^(2)/q^2`.
pub fn z_e(j: usize, q: f64, o: &Opts, tol: f64) -> f64 {
    if o.e == 0.0 {
        return 0.0;
    }
    -polarization(Field::Phi, j, q, o, tol).e2 / (q * q)
}

/// `Z_B^(c)(q)` from the link `A_a` at `q e_j`, `c` the third axis: `+E^(2)/q^2`.
pub fn z_b(j: usize, a: usize, q: f64, o: &Opts, tol: f64) -> f64 {
    if o.e == 0.0 {
        return 0.0;
    }
    polarization(Field::A(a), j, q, o, tol).e2 / (q * q)
}

/// Longitudinal response `E^(2)[A_a, q e_a]/q^2`: must be `O(q^2)` (transversality).
pub fn pi_long(a: usize, q: f64, o: &Opts, tol: f64) -> f64 {
    polarization(Field::A(a), a, q, o, tol).e2 / (q * q)
}

// ---------------------------------------------------------------------------------------------------------------------
// Fermion self-energy at the origin node
// ---------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Closing {
    Inside,
    Outside,
}

#[derive(Clone, Copy, Debug)]
pub struct SigmaVal {
    /// `(1/2) tr(M)`, `(1/2) tr(s1 M)`, `(1/2) tr(s2 M)`, `(1/2) tr(s3 M)` of `Sigma`
    pub comps: [C; 4],
    pub boxes: u64,
    pub capped: u64,
}

fn half_tr_comps(m: M2) -> [C; 4] {
    let h = C::new(0.5, 0.0);
    [m.tr() * h, M2::sigma(0).mul(m).tr() * h, M2::sigma(1).mul(m).tr() * h, M2::sigma(2).mul(m).tr() * h]
}

/// The loop part of `Sigma(z, p)` at photon momentum `l` (Feynman gauge, frame-frequency integral by residues).
fn sigma_loop(z: f64, p: [f64; 3], rho: f64, closing: Closing, l: [f64; 3]) -> M2 {
    let w = photon_omega(rho, l);
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let bk = band(k);
    let sh = (w / 2.0).sin();
    let eiw = C::exp_i(w);
    let emw = C::exp_i(-w);
    let zc = C::new(z, 0.0);
    let (cu, cl) = match closing {
        Closing::Inside => {
            // T1 + T2 with the coincident poles combined: c_u = 1/(4 sh (z e^{iw} - lu)), c_l = 1/(4 sh (z e^{-iw} - ll))
            ((zc * eiw - bk.lu).inv().scale(0.25 / sh), (zc * emw - bk.ll).inv().scale(0.25 / sh))
        }
        Closing::Outside => {
            // photon pole z e^{iw} and the lower fermion pole, with the factor g/(2 sin w) = 1/(4 sh)
            let g = (w / 2.0).cos();
            let cu = (zc * eiw - bk.lu).inv().scale(0.25 / sh);
            let a = zc * eiw;
            let b = zc * emw;
            let t = (a - bk.ll).inv().scale(1.0 / (2.0 * w.sin())) + (C::I * zc) * ((bk.ll - a) * (bk.ll - b)).inv();
            (cu, t.scale(g))
        }
    };
    let tm = bk.pu.sc(cu).add(bk.pl.sc(cl));
    let mut tot = M2::ZERO;
    // eps_0 = -1 (scalar potential), eps_i = +1
    let vin0 = vertex_phi(p);
    let vout0 = vertex_phi(k);
    tot = tot.sub(vout0.mul(tm).mul(vin0));
    for a in 0..3 {
        let vin = vertex_spatial(a, neg3(l), p);
        let vout = vertex_spatial(a, l, k);
        tot = tot.add(vout.mul(tm).mul(vin));
    }
    tot
}

/// The contact part (second order in the link, equal-time photon `D(0,l) = 1/(4 sin(w/2))`) at photon momentum `l`.
fn sigma_contact(p: [f64; 3], rho: f64, l: [f64; 3]) -> M2 {
    let w = photon_omega(rho, l);
    let d0 = 0.25 / (w / 2.0).sin();
    if walk() == Walk::Cayley {
        let mut t = frame(p).sc(C::new(0.5, 0.0));
        for a in 0..3 {
            t = t.add(cay_contact(a, l, p, false));
        }
        return t.sc(C::new(d0, 0.0));
    }
    // scalar potential +1/2 U(p); same-slot link terms -U(p): together -1/2 U(p)
    let mut tot = frame(p).sc(C::new(-0.5, 0.0));
    for a in 0..2 {
        let slots: Vec<usize> = (0..5).filter(|&s| AX[s] == a).collect();
        let (s, sp) = (slots[0], slots[1]);
        let pl = [p[0] + l[0], p[1] + l[1], p[2] + l[2]];
        let mut c = [0.0; 5];
        let mut ord = [0u8; 5];
        for t in 0..5 {
            c[t] = if t < s || t > sp { p[AX[t]] } else { pl[AX[t]] };
        }
        c[s] = p[a] + 0.5 * l[a];
        c[sp] = p[a] + 0.5 * l[a];
        ord[s] = 1;
        ord[sp] = 1;
        tot = tot.add(prod(c, ord));
    }
    tot.sc(C::new(d0, 0.0))
}

fn sing_centers(p: [f64; 3]) -> Vec<[f64; 3]> {
    if p == [0.0; 3] { vec![[0.0; 3]] } else { vec![[0.0; 3], p] }
}

fn ball_radius(p: [f64; 3], z: f64) -> f64 {
    let pn = (p[0] * p[0] + p[1] * p[1] + p[2] * p[2]).sqrt();
    0.45 * if pn > 0.0 { pn } else { -z.ln() }
}

/// `Sigma(z, p)` (per `e^2`, times `o.e^2`): loop plus contact, `z` real (Euclidean frame frequency), `p` the momentum from the node.
pub fn sigma(z: f64, p: [f64; 3], rho: f64, closing: Closing, o: &Opts, tol: f64) -> SigmaVal {
    if o.e == 0.0 {
        return SigmaVal { comps: [C::ZERO; 4], boxes: 0, capped: 0 };
    }
    let f = |l: [f64; 3]| {
        let m = sigma_loop(z, p, rho, closing, l).add(sigma_contact(p, rho, l));
        let c = half_tr_comps(m);
        [c[0].re, c[0].im, c[1].re, c[1].im, c[2].re, c[2].im, c[3].re, c[3].im]
    };
    let c = integrate_with_balls(&f, &sing_centers(p), ball_radius(p, z), tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    let v = c.value;
    SigmaVal {
        comps: [C::new(v[0] * s, v[1] * s), C::new(v[2] * s, v[3] * s), C::new(v[4] * s, v[5] * s), C::new(v[6] * s, v[7] * s)],
        boxes: c.boxes,
        capped: c.capped,
    }
}

/// `A(mu)`: the frequency renormalisation at `z = e^{-mu}`, `p = 0`; returns (real part, imaginary part).
pub fn big_a(mu: f64, rho: f64, o: &Opts, tol: f64) -> (f64, f64) {
    if o.e == 0.0 {
        return (0.0, 0.0);
    }
    let z = (-mu).exp();
    let f = |l: [f64; 3]| {
        let d = sigma_loop(z, [0.0; 3], rho, Closing::Inside, l).sub(sigma_loop(1.0, [0.0; 3], rho, Closing::Inside, l));
        let c = d.tr() * C::new(0.5, 0.0);
        [c.re, c.im]
    };
    let c = integrate_with_balls(&f, &[[0.0; 3]], ball_radius([mu, 0.0, 0.0], 1.0), tol * (2.0 * PI).powi(3), 20);
    let s = NORM * o.e * o.e;
    // A = -(Sigma_s(z) - Sigma_s(1))/(z - 1)
    (-c.value[0] * s / (z - 1.0), -c.value[1] * s / (z - 1.0))
}

/// `B_j(mu)`: the momentum renormalisation along axis `j` at `z = e^{-0.6 mu}`, `p = 0.8 mu e_j`: `B = i s_j / v_j`.
pub fn big_b(j: usize, mu: f64, rho: f64, o: &Opts, tol: f64) -> (f64, f64) {
    if o.e == 0.0 {
        return (0.0, 0.0);
    }
    // equal footing with A(mu): the same Euclidean invariant P^2 = mu^2, split as frame frequency 0.6 mu and momentum 0.8 mu
    let mut p = [0.0; 3];
    p[j] = 0.8 * mu;
    let s = sigma((-0.6 * mu).exp(), p, rho, Closing::Inside, o, tol);
    let (v, _) = vs(p);
    let b = C::I * s.comps[1 + j] * C::new(1.0 / v[j], 0.0);
    (b.re, b.im)
}

// ---------------------------------------------------------------------------------------------------------------------
// Least squares
// ---------------------------------------------------------------------------------------------------------------------

/// Least-squares coefficients of `y ~ sum c_i basis_i(x)` by the normal equations (Gaussian elimination, partial pivoting).
pub fn fit(xs: &[f64], ys: &[f64], basis: &[fn(f64) -> f64]) -> Vec<f64> {
    let m = basis.len();
    let mut a = vec![vec![0.0; m + 1]; m];
    for (x, y) in xs.iter().zip(ys) {
        let b: Vec<f64> = basis.iter().map(|f| f(*x)).collect();
        for i in 0..m {
            for j in 0..m {
                a[i][j] += b[i] * b[j];
            }
            a[i][m] += b[i] * y;
        }
    }
    for c in 0..m {
        let mut piv = c;
        for r in c + 1..m {
            if a[r][c].abs() > a[piv][c].abs() {
                piv = r;
            }
        }
        a.swap(c, piv);
        for r in 0..m {
            if r != c {
                let f = a[r][c] / a[c][c];
                for k in c..=m {
                    a[r][k] -= f * a[c][k];
                }
            }
        }
    }
    (0..m).map(|i| a[i][m] / a[i][i]).collect()
}

// ---------------------------------------------------------------------------------------------------------------------
// Gauge invariance: the link momentum, the Ward identity of the vertices, and the pure-gauge part of the photon propagator
// ---------------------------------------------------------------------------------------------------------------------

/// Link momentum of axis `a`: `(2/l) sin(l q/2)` with the hop length `l` of that axis (`1/2` on axes 0 and 1, `1` on axis 2).
/// The link variable (the Peierls phase of a hop) shifts by `chi(x + l) - chi(x)` under a gauge transformation, so the
/// Ward identity of the vertices of this module is `sum_a qhat_a (-V_a) = U(k+q) - U(k)` exactly.
pub fn qhat(a: usize, q: f64) -> f64 {
    let l = if a == 2 || walk() == Walk::Cayley { 1.0 } else { 0.5 };
    2.0 / l * (l * q / 2.0).sin()
}

/// `sum_a qhat_a(q_a) (-V_a(q; k)) - (U(k+q) - U(k))` in the max-norm: zero to machine precision. With `link = false` the
/// continuum momentum `q_a` is used instead of the link momentum (the band-limited reading), which fails at `O(q^3)`.
pub fn ward_residual(q: [f64; 3], k: [f64; 3], link: bool, drop: Option<usize>) -> f64 {
    let mut lhs = M2::ZERO;
    for a in 0..3 {
        let f = if link { qhat(a, q[a]) } else { q[a] };
        lhs = lhs.add(vertex_spatial_opt(a, q, k, drop).sc(C::new(-f, 0.0)));
    }
    let d = frame(add3(k, q)).sub(frame(k));
    let r = lhs.sub(d);
    (0..2).flat_map(|i| (0..2).map(move |j| r.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

/// The temporal Ward identity with the frame variable: with `phi = -(e^{-i Om} - 1) chi` and `A_a = i qhat_a chi`,
/// `-i phi_coef U(k)... ` i.e. `(-i)(-(e^{-iOm} - 1)) U(k) + sum_a i qhat_a V_a = i (e^{-iOm} U(k) - U(k+q))`.
pub fn ward_residual_full(q: [f64; 3], om: f64, k: [f64; 3]) -> f64 {
    let e = C::exp_i(-om);
    let mut lhs = frame(k).sc(C::I * (e - C::ONE));
    for a in 0..3 {
        lhs = lhs.add(vertex_spatial(a, q, k).sc(C::new(0.0, qhat(a, q[a]))));
    }
    let rhs = frame(k).sc(e).sub(frame(add3(k, q))).sc(C::I);
    let r = lhs.sub(rhs);
    (0..2).flat_map(|i| (0..2).map(move |j| r.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

/// Pure-gauge photon propagator `n_mu n_nu* F` (F the scalar Feynman function): contracted with the vertices it factorises as
/// `L_out T L_in`. `variant` selects the sign `s` and the orientation of the frame variable in the temporal gauge vector
/// (`bit 0`: sign, `bit 1`: `zeta -> 1/zeta`); exactly one variant is the gauge vector of this walk, found by the gate.
pub fn gauge_l(variant: u8, zeta: C, l: [f64; 3], k: [f64; 3], p: [f64; 3]) -> (M2, M2) {
    let s = if variant & 1 == 0 { 1.0 } else { -1.0 };
    let zt = if variant & 2 == 0 { zeta } else { zeta.inv() };
    let n_out = (C::ONE - zt.inv()).scale(s); // field mode +l at the outgoing vertex
    let n_in = (C::ONE - zt).scale(s); // mode -l at the incoming vertex
    let mut lo = vertex_phi(k).sc(n_out);
    let mut li = vertex_phi(p).sc(n_in);
    for a in 0..3 {
        let u = qhat(a, l[a]);
        lo = lo.add(vertex_spatial(a, l, k).sc(C::new(0.0, u)));
        li = li.add(vertex_spatial(a, neg3(l), p).sc(C::new(0.0, -u)));
    }
    (lo, li)
}

fn sigma_gauge_loop(z: f64, p: [f64; 3], rho: f64, variant: u8, l: [f64; 3]) -> M2 {
    let w = photon_omega(rho, l);
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let bk = band(k);
    let sh = (w / 2.0).sin();
    let g = (w / 2.0).cos();
    let (eiw, emw) = (C::exp_i(w), C::exp_i(-w));
    let zc = C::new(z, 0.0);
    // T1: fermion upper pole, zeta = z / lambda_u
    let z1 = zc * bk.lu.inv();
    let (lo1, li1) = gauge_l(variant, z1, l, k, p);
    let c1 = (C::new(0.0, -g) * zc) * ((bk.lu - zc * eiw) * (bk.lu - zc * emw)).inv();
    let t1 = lo1.mul(bk.pu).mul(li1).sc(c1);
    // T2: photon pole z e^{-iw}, zeta = e^{iw}
    let (lo2, li2) = gauge_l(variant, eiw, l, k, p);
    let a = zc * emw;
    let gm = bk.pu.sc((a - bk.lu).inv()).add(bk.pl.sc((a - bk.ll).inv()));
    let t2 = lo2.mul(gm).mul(li2).sc(C::new(0.25 / sh, 0.0));
    // the weight zeta^{+1} of the right gauge vector (variant 2) puts a simple pole of the frame-frequency integrand at w = 0,
    // inside the contour: residue +i g U(k)
    let t0 = if variant == 2 { frame(k).sc(C::new(0.0, g)) } else { M2::ZERO };
    t1.add(t2).add(t0)
}



/// Spatial second-order terms of a pure-gauge link `A_a = i qhat_a chi` for the mode pair `(+l, -l)` at unit correlator:
/// same-slot and cross-slot chains. The gauge variation `e^{i chi} U e^{-i chi}` fixes it: `U(p+l) - U(p)` (checked in the tests).
pub fn gauge_contact_spatial(p: [f64; 3], l: [f64; 3]) -> M2 {
    let u = [qhat(0, l[0]), qhat(1, l[1]), qhat(2, l[2])];
    let pl = add3(p, l);
    let mut tot = M2::ZERO;
    for s in 0..5 {
        let mut ord = [0u8; 5];
        ord[s] = 2;
        tot = tot.add(prod(comps(p), ord).sc(C::new(0.5 * u[AX[s]] * u[AX[s]], 0.0)));
    }
    for s in 0..5 {
        for sp in s + 1..5 {
            let mut c = [0.0; 5];
            let mut ord = [0u8; 5];
            for t in 0..5 {
                c[t] = if t < s || t > sp { p[AX[t]] } else { pl[AX[t]] };
            }
            c[s] = p[AX[s]] + 0.5 * l[AX[s]];
            c[sp] = p[AX[sp]] + 0.5 * l[AX[sp]];
            ord[s] = 1;
            ord[sp] = 1;
            tot = tot.add(prod(c, ord).sc(C::new(u[AX[s]] * u[AX[sp]], 0.0)));
        }
    }
    tot
}

/// Second-order (contact) part of the pure-gauge photon: same-slot, cross-slot, scalar-scalar and scalar-link terms, all at
/// equal frame with the frame correlators `F(0) = 1/(4 sin(w/2))`, `F(+-1) = e^{-iw} F(0)`.
fn sigma_gauge_contact(p: [f64; 3], rho: f64, l: [f64; 3]) -> M2 {
    let w = photon_omega(rho, l);
    let f0 = 0.25 / (w / 2.0).sin();
    let u = [qhat(0, l[0]), qhat(1, l[1]), qhat(2, l[2])];
    let emw = C::exp_i(-w);
    let pl = add3(p, l);
    // scalar-scalar: -(1/2) <phi phi> U, <phi phi> = F0 (2 - 2 e^{-iw})
    let mut tot = frame(p).sc((C::new(2.0, 0.0) - emw.scale(2.0)).scale(-0.5 * f0));
    tot = tot.add(gauge_contact_spatial(p, l).sc(C::new(f0, 0.0)));
    // scalar-link: (-i) V_a(+l; p) <phi(-l) A_a(+l)>, <phi A_a> = i u_a F0 (1 - e^{-iw})
    for a in 0..3 {
        let cf = (C::ONE - emw).scale(u[a] * f0);
        tot = tot.add(vertex_spatial(a, l, p).sc(cf));
    }
    tot
}

/// `(A_L, B_L,j)` of the pure-gauge part (unit weight) at scale `mu`, same footing as `big_a` and `big_b`: the gauge-parameter
/// dependence of `A - B_j` is `(A_L - B_L,j)` times the gauge parameter, and must vanish for the right gauge vector.
pub fn gauge_part(variant: u8, mu: f64, rho: f64, tol: f64) -> (f64, [f64; 3]) {
    let z = (-mu).exp();
    let fa = |l: [f64; 3]| {
        let d = sigma_gauge_loop(z, [0.0; 3], rho, variant, l).sub(sigma_gauge_loop(1.0, [0.0; 3], rho, variant, l));
        let c = d.tr() * C::new(0.5, 0.0);
        [c.re, c.im]
    };
    let ca = integrate_with_balls(&fa, &[[0.0; 3]], 0.45 * mu, tol * (2.0 * PI).powi(3), 20);
    let a = -ca.value[0] * NORM / (z - 1.0);
    let mut b = [0.0; 3];
    for j in 0..3 {
        let mut p = [0.0; 3];
        p[j] = 0.8 * mu;
        let zb = (-0.6 * mu).exp();
        let fb = |l: [f64; 3]| {
            let c = M2::sigma(j).mul(sigma_gauge_loop(zb, p, rho, variant, l).add(sigma_gauge_contact(p, rho, l))).tr() * C::new(0.5, 0.0);
            [c.re, c.im]
        };
        let cb = integrate_with_balls(&fb, &sing_centers(p), ball_radius(p, zb), tol * (2.0 * PI).powi(3), 20);
        let s = C::new(cb.value[0] * NORM, cb.value[1] * NORM);
        let (v, _) = vs(p);
        b[j] = (C::I * s * C::new(1.0 / v[j], 0.0)).re;
    }
    (a, b)
}

/// Integrand-level check of the gauge identity: at each photon momentum the pure-gauge loop plus contact (symmetrised in `l`)
/// equals `-F0 S + S H S` with `S = z - U(p)` and `H = oint F zeta^{-1} G(w,k)` (by residues), up to terms odd in `l` that
/// integrate to zero. Returns the max-norm residual of the `l`-symmetrised combination.
pub fn gauge_loop_residual(variant: u8, z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> f64 {
    let w = photon_omega(rho, l);
    let k = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
    let bk = band(k);
    let sh = (w / 2.0).sin();
    let g = (w / 2.0).cos();
    let (eiw, emw) = (C::exp_i(w), C::exp_i(-w));
    let zc = C::new(z, 0.0);
    let z1 = zc * bk.lu.inv();
    let c1 = (C::new(0.0, -g) * zc) * ((bk.lu - zc * eiw) * (bk.lu - zc * emw)).inv() * z1.inv();
    let a = zc * emw;
    let gm = bk.pu.sc((a - bk.lu).inv()).add(bk.pl.sc((a - bk.ll).inv()));
    let h = bk.pu.sc(c1).add(gm.sc(emw.scale(0.25 / sh)));
    let s = M2::id().sc(C::new(z, 0.0)).sub(frame(p));
    let f0 = 0.25 / sh;
    let pred = M2::id().sc(C::new(z * f0, 0.0)).sub(frame(k).sc(emw.scale(f0))).sub(s.sc(C::new(2.0 * f0, 0.0))).add(s.mul(h).mul(s));
    let r = sigma_gauge_loop(z, p, rho, variant, l).sub(pred);
    (0..2).flat_map(|i| (0..2).map(move |j| r.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}

pub fn gauge_identity_residual(variant: u8, z: f64, p: [f64; 3], rho: f64, l: [f64; 3]) -> f64 {
    let sym = |f: &dyn Fn([f64; 3]) -> M2| f(l).add(f(neg3(l))).sc(C::new(0.5, 0.0));
    let tot = sym(&|ll| sigma_gauge_loop(z, p, rho, variant, ll).add(sigma_gauge_contact(p, rho, ll)));
    let h = sym(&|ll| {
        let w = photon_omega(rho, ll);
        let k = [p[0] - ll[0], p[1] - ll[1], p[2] - ll[2]];
        let bk = band(k);
        let sh = (w / 2.0).sin();
        let g = (w / 2.0).cos();
        let (eiw, emw) = (C::exp_i(w), C::exp_i(-w));
        let zc = C::new(z, 0.0);
        let z1 = zc * bk.lu.inv();
        // F(zeta) zeta^{-1} G: fermion pole weight zeta1^{-1}, photon pole weight e^{-iw}
        let c1 = (C::new(0.0, -g) * zc) * ((bk.lu - zc * eiw) * (bk.lu - zc * emw)).inv() * z1.inv();
        let t1 = bk.pu.sc(c1);
        let a = zc * emw;
        let gm = bk.pu.sc((a - bk.lu).inv()).add(bk.pl.sc((a - bk.ll).inv()));
        let t2 = gm.sc(emw.scale(0.25 / sh));
        t1.add(t2)
    });
    let s = M2::id().sc(C::new(z, 0.0)).sub(frame(p));
    let f0 = {
        let w = photon_omega(rho, l);
        0.25 / (w / 2.0).sin()
    };
    let pred = s.sc(C::new(-f0, 0.0)).add(s.mul(h).mul(s));
    let r = tot.sub(pred);
    (0..2).flat_map(|i| (0..2).map(move |j| r.m[i][j].norm2().sqrt())).fold(0.0, f64::max)
}
