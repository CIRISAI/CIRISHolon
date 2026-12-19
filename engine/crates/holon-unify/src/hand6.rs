//! HAND-6's mathematics referee (`conformance/unify/HAND6_STAKE.md`, frozen): the four-band carrier's band structure (the half-gap,
//! its minima off the origin, the strips by the nearest complex zero of `1 - cos^2 omega cos^2 m` on lines), the ridges' bound, the
//! closings, the origin's closed forms (`f_{j,a}`, `Phi_E`, `Phi_B`), the continuum cone's constants `C_O` and `C_long` as integrals
//! over `|u| < U`, and the nodes' velocity matrices. `S` itself is [`crate::hand6_jet`].
use crate::hand6_jet::{vs_of, walk_matrix, Sc};
use crate::lorentz3::beat_list;
use std::f64::consts::PI;
use std::ops::{Add, Div, Mul, Neg, Sub};

// ----- a complex scalar, for the analytic continuation in a line's parameter ------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Z {
    pub re: f64,
    pub im: f64,
}
impl Z {
    pub fn new(re: f64, im: f64) -> Z { Z { re, im } }
    pub fn abs(self) -> f64 { self.re.hypot(self.im) }
}
impl Add for Z { type Output = Z; fn add(self, o: Z) -> Z { Z::new(self.re + o.re, self.im + o.im) } }
impl Sub for Z { type Output = Z; fn sub(self, o: Z) -> Z { Z::new(self.re - o.re, self.im - o.im) } }
impl Neg for Z { type Output = Z; fn neg(self) -> Z { Z::new(-self.re, -self.im) } }
impl Mul for Z { type Output = Z; fn mul(self, o: Z) -> Z { Z::new(self.re * o.re - self.im * o.im, self.re * o.im + self.im * o.re) } }
impl Div for Z {
    type Output = Z;
    fn div(self, o: Z) -> Z {
        let n = o.re * o.re + o.im * o.im;
        Z::new((self.re * o.re + self.im * o.im) / n, (self.im * o.re - self.re * o.im) / n)
    }
}
impl Sc for Z {
    fn c(x: f64) -> Z { Z::new(x, 0.0) }
    fn v(self) -> f64 { self.re }
    fn sin(self) -> Z { Z::new(self.re.sin() * self.im.cosh(), self.re.cos() * self.im.sinh()) }
    fn cos(self) -> Z { Z::new(self.re.cos() * self.im.cosh(), -self.re.sin() * self.im.sinh()) }
    fn sqrt(self) -> Z {
        let r = self.abs().sqrt();
        let t = self.im.atan2(self.re) / 2.0;
        Z::new(r * t.cos(), r * t.sin())
    }
}

// ----- the band structure ---------------------------------------------------------------------------------------------------------

/// `G(k) = sum_s 1 - cos(2 alpha_s k_a)` over the beat's fifteen hops, in any scalar.
pub fn turn_g<T: Sc>(k: [T; 3]) -> T {
    let mut g = T::c(0.0);
    for s in beat_list() {
        g = g + (T::c(1.0) - (T::c(2.0 * s.alpha) * k[s.axis]).cos());
    }
    g
}

/// HAND-8's form selector (`engine/kernel/SPEC_HAND8_MASS.md`): `F0` the mass `G / 3`, `F3` `mu = K_b = 1 - prod_s r_s`,
/// `F5` `Gamma = -sum_s ln r_s`, with `r_s = (2 + cos(2 alpha_s k_a)) / 3` the hop's keep (`ReadLeak.hop_keep`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Form {
    F0,
    F3,
    F5,
    /// HAND-9 (`SPEC_HAND9_MASS.md`): the kept leak, `pi/60` a hop; the strength inside the reads
    K9,
    /// the kept leak by size
    K10,
    /// `-ln(1 - L)` of K9's leak
    K11,
}

impl Form {
    /// The form word's form (`word & 0xff`), `None` outside `{0, 3, 5, 9, 10, 11}`.
    pub fn of_word(w: i32) -> Option<Form> {
        match w & 0xff { 0 => Some(Form::F0), 3 => Some(Form::F3), 5 => Some(Form::F5), 9 => Some(Form::K9), 10 => Some(Form::K10), 11 => Some(Form::K11), _ => None }
    }
    fn kept(self, lam: f64) -> Option<crate::kept9::KeptG> {
        match self { Form::K9 => Some(crate::kept9::KeptG::new(9, lam)), Form::K10 => Some(crate::kept9::KeptG::new(10, lam)), Form::K11 => Some(crate::kept9::KeptG::new(11, lam)), _ => None }
    }
}

/// The form's mass at strength `lam`, `m = lam F(k)`, at real `k`. `F0` is `lam G / 3` exactly as HAND-6 computes it.
pub fn mass(form: Form, lam: f64, k: [f64; 3]) -> f64 {
    if let Some(kg) = form.kept(lam) {
        return kg.m(k);
    }
    match form {
        Form::F0 => lam * turn_g(k) / 3.0,
        Form::F3 => {
            let mut p = 1.0f64;
            for s in beat_list() { p *= (2.0 + (2.0 * s.alpha * k[s.axis]).cos()) / 3.0; }
            lam * (1.0 - p)
        }
        Form::F5 => {
            let mut g = 0.0f64;
            for s in beat_list() { g += -((2.0 + (2.0 * s.alpha * k[s.axis]).cos()) / 3.0).ln(); }
            lam * g
        }
        Form::K9 | Form::K10 | Form::K11 => unreachable!(),
    }
}

fn z_ln(z: Z) -> Z { Z::new(z.abs().ln(), z.im.atan2(z.re)) }

/// The form's mass at complex `k`, for the strips. `F0` is HAND-6's `(lam / 3) G` in its own order.
pub fn mass_z(form: Form, lam: f64, k: [Z; 3]) -> Z {
    if let Some(kg) = form.kept(lam) {
        return kg.m(k);
    }
    match form {
        Form::F0 => Z::c(lam / 3.0) * turn_g(k),
        Form::F3 => {
            let mut p = Z::c(1.0);
            for s in beat_list() { p = p * ((Z::c(2.0) + (Z::c(2.0 * s.alpha) * k[s.axis]).cos()) / Z::c(3.0)); }
            Z::c(lam) * (Z::c(1.0) - p)
        }
        Form::F5 => {
            let mut g = Z::c(0.0);
            for s in beat_list() { g = g - z_ln((Z::c(2.0) + (Z::c(2.0 * s.alpha) * k[s.axis]).cos()) / Z::c(3.0)); }
            Z::c(lam) * g
        }
        Form::K9 | Form::K10 | Form::K11 => unreachable!(),
    }
}

/// `cos omega(k)`, the beat's half trace, in any scalar.
pub fn cos_omega<T: Sc>(k: [T; 3]) -> T {
    vs_of(walk_matrix(&beat_list(), k)).1
}

/// The beat's quasi-energy `omega in [0, pi]` at real `k`.
pub fn omega(k: [f64; 3]) -> f64 {
    let (v, s) = vs_of(walk_matrix(&beat_list(), k));
    (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt().atan2(s)
}

/// The four-band carrier's half-gap `min(Phi, pi - Phi)`, `cos Phi = cos omega cos m`, `m = lam G / 3`.
pub fn half_gap(lam: f64, k: [f64; 3]) -> f64 {
    half_gap_f(Form::F0, lam, k)
}

/// [`half_gap`] with the form's mass.
pub fn half_gap_f(form: Form, lam: f64, k: [f64; 3]) -> f64 {
    let c = (cos_omega(k) * mass(form, lam, k).cos()).clamp(-1.0, 1.0);
    let p = c.acos();
    p.min(PI - p)
}

/// `dist(x, pi Z)`.
pub fn dist_pi_z(x: f64) -> f64 {
    let r = x.rem_euclid(PI);
    r.min(PI - r)
}

/// The ridges' bound of stake section 5: `max(dist(omega, pi Z), dist(lam G / 3, pi Z))`.
pub fn ridge_bound(lam: f64, k: [f64; 3]) -> f64 {
    ridge_bound_f(Form::F0, lam, k)
}

/// [`ridge_bound`] with the form's mass.
pub fn ridge_bound_f(form: Form, lam: f64, k: [f64; 3]) -> f64 {
    dist_pi_z(omega(k)).max(dist_pi_z(mass(form, lam, k)))
}

fn wrap(x: f64) -> f64 {
    let y = (x + PI).rem_euclid(2.0 * PI) - PI;
    y
}

/// `|k|_T`, the distance to the origin on the torus.
pub fn torus_r(k: [f64; 3]) -> f64 {
    let w = [wrap(k[0]), wrap(k[1]), wrap(k[2])];
    (w[0] * w[0] + w[1] * w[1] + w[2] * w[2]).sqrt()
}

/// A minimum of the half-gap off the origin: its place and value.
#[derive(Clone, Copy, Debug)]
pub struct GapMin {
    pub k: [f64; 3],
    pub gap: f64,
}

/// The half-gap's minima off the origin (`|k|_T > r_excl`): the local minima of an `n^3` grid (shifted by half a step), each polished
/// by a pattern search to `1e-12` in `k`; minima within `1e-6` of one another merged.
pub fn gap_minima(lam: f64, n: usize, r_excl: f64) -> Vec<GapMin> {
    gap_minima_f(Form::F0, lam, n, r_excl)
}

/// [`gap_minima`] with the form's mass.
pub fn gap_minima_f(form: Form, lam: f64, n: usize, r_excl: f64) -> Vec<GapMin> {
    let h = 2.0 * PI / n as f64;
    let at = |i: usize| -PI + (i as f64 + 0.5) * h;
    let mut vals = vec![0.0f64; n * n * n];
    for i in 0..n { for j in 0..n { for l in 0..n { vals[(i * n + j) * n + l] = half_gap_f(form, lam, [at(i), at(j), at(l)]); } } }
    let idx = |i: isize, j: isize, l: isize| -> usize {
        let m = n as isize;
        ((((i + m) % m) * m + (j + m) % m) * m + (l + m) % m) as usize
    };
    let mut out: Vec<GapMin> = Vec::new();
    for i in 0..n as isize {
        for j in 0..n as isize {
            for l in 0..n as isize {
                let v = vals[idx(i, j, l)];
                let k0 = [at(i as usize), at(j as usize), at(l as usize)];
                if torus_r(k0) <= r_excl { continue; }
                let mut is_min = true;
                'nb: for di in -1..=1 { for dj in -1..=1 { for dl in -1..=1 {
                    if (di, dj, dl) != (0, 0, 0) && vals[idx(i + di, j + dj, l + dl)] < v { is_min = false; break 'nb; }
                } } }
                if !is_min { continue; }
                // pattern search
                let mut k = k0;
                let mut f = v;
                let mut step = h / 2.0;
                while step > 1e-12 {
                    let mut moved = false;
                    for d in 0..3 {
                        for sgn in [1.0, -1.0] {
                            let mut kt = k;
                            kt[d] += sgn * step;
                            let ft = half_gap_f(form, lam, kt);
                            if ft < f { k = kt; f = ft; moved = true; }
                        }
                    }
                    if !moved { step *= 0.5; }
                }
                if torus_r(k) <= r_excl { continue; }
                let kw = [wrap(k[0]), wrap(k[1]), wrap(k[2])];
                if !out.iter().any(|m| (0..3).all(|d| (wrap(m.k[d] - kw[d])).abs() < 1e-6)) {
                    out.push(GapMin { k: kw, gap: f });
                }
            }
        }
    }
    out.sort_by(|a, b| a.gap.total_cmp(&b.gap));
    out
}

/// `F(t) = 1 - cos^2 omega cos^2 m` on the line `p + t e_d`, at complex `t`.
fn line_f(form: Form, lam: f64, p: [f64; 3], d: usize, t: Z) -> Z {
    let mut k = [Z::c(p[0]), Z::c(p[1]), Z::c(p[2])];
    k[d] = k[d] + t;
    let co = cos_omega(k);
    let cm = mass_z(form, lam, k).cos();
    let x = co * cm;
    Z::c(1.0) - x * x
}

/// The strip of the line `p + t e_d` near real `t0`: `|Im t|` of the zero of `F` Newton reaches from `t0 + i sqrt(2 F / F'')`.
pub fn strip_at(lam: f64, p: [f64; 3], d: usize, t0: f64) -> f64 {
    strip_at_f(Form::F0, lam, p, d, t0)
}

/// [`strip_at`] with the form's mass.
pub fn strip_at_f(form: Form, lam: f64, p: [f64; 3], d: usize, t0: f64) -> f64 {
    match strip_zero_at_f(form, lam, p, d, t0) { Some(t) => t.im.abs(), None => f64::NAN }
}

/// The complex zero [`strip_at_f`] reaches (HAND-9: its real part places it, so the exterior can tell a balled node's own
/// zero); `None` when Newton does not converge. [`strip_at_f`] is `|Im t|` of it, bit for bit.
pub fn strip_zero_at_f(form: Form, lam: f64, p: [f64; 3], d: usize, t0: f64) -> Option<Z> {
    let fr = |t: f64| line_f(form, lam, p, d, Z::c(t)).re;
    let e = 1e-4;
    let (f0, fp, fm) = (fr(t0), fr(t0 + e), fr(t0 - e));
    let f2 = ((fp + fm - 2.0 * f0) / (e * e)).max(1e-12);
    let mut t = Z::new(t0, (2.0 * f0.max(0.0) / f2).sqrt().max(1e-4));
    // Newton, each step cut to at most 0.05 so that it stays with the zero nearest the seed
    let mut conv = false;
    for _ in 0..400 {
        let hh = 1e-7;
        let f = line_f(form, lam, p, d, t);
        let df = (line_f(form, lam, p, d, t + Z::c(hh)) - line_f(form, lam, p, d, t - Z::c(hh))) / Z::c(2.0 * hh);
        let mut dt = f / df;
        if !(dt.re.is_finite() && dt.im.is_finite()) { break; }
        let a = dt.abs();
        if a > 0.05 { dt = Z::new(dt.re * 0.05 / a, dt.im * 0.05 / a); }
        t = t - dt;
        if a < 1e-13 { conv = true; break; }
    }
    if conv { Some(t) } else { None }
}

/// The smallest strip over the three axis lines through each minimum, and over the `3 x m^2` family of axis lines (`ns` samples a
/// line, samples in the origin's ball `|k|_T < r_ball` left out, Newton from each line's smallest `F`). Returns
/// `(through the minima, family smallest, family 1 % quantile, family median, Newton runs that did not converge, the smallest half-gap at their lines' seeds)`.
pub fn strips(lam: f64, mins: &[GapMin], m: usize, ns: usize, r_ball: f64) -> (f64, f64, f64, f64, usize, f64) {
    strips_f(Form::F0, lam, mins, m, ns, r_ball)
}

/// [`strips`] with the form's mass.
pub fn strips_f(form: Form, lam: f64, mins: &[GapMin], m: usize, ns: usize, r_ball: f64) -> (f64, f64, f64, f64, usize, f64) {
    let mut s_min = f64::INFINITY;
    let mut failed = 0usize;
    let mut failed_gap = f64::INFINITY;
    for g in mins {
        for d in 0..3 {
            let mut p = g.k;
            let t0 = p[d];
            p[d] = 0.0;
            let x = strip_at_f(form, lam, p, d, t0);
            if x.is_finite() { s_min = s_min.min(x); } else { failed += 1; }
        }
    }
    let mut fam = Vec::new();
    let hm = 2.0 * PI / m as f64;
    let hs = 2.0 * PI / ns as f64;
    for d in 0..3 {
        for i in 0..m {
            for j in 0..m {
                let (a, b) = (-PI + (i as f64 + 0.5) * hm, -PI + (j as f64 + 0.5) * hm);
                let mut p = [0.0; 3];
                let (oa, ob) = ((d + 1) % 3, (d + 2) % 3);
                p[oa] = a;
                p[ob] = b;
                let mut best = (f64::INFINITY, 0.0);
                for s in 0..ns {
                    let t = -PI + (s as f64 + 0.5) * hs;
                    let mut k = p;
                    k[d] = t;
                    if torus_r(k) < r_ball { continue; }
                    let f = line_f(form, lam, p, d, Z::c(t)).re;
                    if f < best.0 { best = (f, t); }
                }
                if best.0.is_finite() {
                    let x = strip_at_f(form, lam, p, d, best.1);
                    if x.is_finite() { fam.push(x); } else {
                        failed += 1;
                        let mut k = p;
                        k[d] = best.1;
                        failed_gap = failed_gap.min(half_gap_f(form, lam, k));
                    }
                }
            }
        }
    }
    fam.sort_by(|a, b| a.total_cmp(b));
    let q = |x: f64| fam[((fam.len() as f64 - 1.0) * x) as usize];
    (s_min, fam[0], q(0.01), q(0.5), failed, failed_gap)
}

/// The grid of stake section 3 from the strip: `N' = 32 ceil(17.5 / (32 delta))`, `N = N' + 32`, `N'' = N - 64`.
pub fn grids(delta: f64) -> (usize, usize, usize) {
    let np = 32 * (17.5 / (32.0 * delta)).ceil() as usize;
    (np + 32, np, np + 32 - 64)
}

// ----- the origin's closed forms (stake section 2) ---------------------------------------------------------------------------------

/// `f_{j,a}(n) = -1/4 + n_a^2 / 2 + (3/4) n_j^2 - (5/2) n_a^2 n_j^2`.
pub fn f_ja(j: usize, a: usize, n: [f64; 3]) -> f64 {
    -0.25 + 0.5 * n[a] * n[a] + 0.75 * n[j] * n[j] - 2.5 * n[a] * n[a] * n[j] * n[j]
}

fn norm(u: [f64; 3]) -> f64 { (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]).sqrt() }
fn dot(u: [f64; 3], w: [f64; 3]) -> f64 { u[0] * w[0] + u[1] * w[1] + u[2] * w[2] }
fn shift(u: [f64; 3], d: usize, s: f64) -> [f64; 3] { let mut w = u; w[d] += s; w }

/// `Phi_E(u) = sum_+- (1 - u^.(u +- e_a)^) / (2 (|u| + |u +- e_a|))`.
pub fn phi_e(a: usize, u: [f64; 3]) -> f64 {
    let nu = norm(u);
    [1.0, -1.0].iter().map(|&s| { let w = shift(u, a, s); let nw = norm(w); (1.0 - dot(u, w) / (nu * nw)) / (2.0 * (nu + nw)) }).sum()
}

/// `Phi_B(u) = -[sum_+- M(u, u +- e_j) / (|u| + |u +- e_j|) - (1 - u^_a^2) / |u|]`, `M(u, w) = (1 - 2 u^_a w^_a + u^.w^) / 2`; with
/// `j = a` it is the longitudinal link's.
pub fn phi_b(j: usize, a: usize, u: [f64; 3]) -> f64 {
    let nu = norm(u);
    let s: f64 = [1.0, -1.0].iter().map(|&s| {
        let w = shift(u, j, s);
        let nw = norm(w);
        let m = (1.0 - 2.0 * (u[a] / nu) * (w[a] / nw) + dot(u, w) / (nu * nw)) / 2.0;
        m / (nu + nw)
    }).sum();
    -(s - (1.0 - (u[a] / nu) * (u[a] / nu)) / nu)
}

/// Gauss-Legendre nodes and weights on `[a, b]` (Newton on `P_n`).
pub fn gauss_legendre(n: usize, a: f64, b: f64) -> (Vec<f64>, Vec<f64>) {
    let mut xs = Vec::new();
    let mut ws = Vec::new();
    for i in 0..n {
        let mut x = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        let mut dp = 0.0;
        for _ in 0..100 {
            let (mut p0, mut p1) = (1.0, x);
            for k in 2..=n { let pk = ((2 * k - 1) as f64 * x * p1 - (k - 1) as f64 * p0) / k as f64; p0 = p1; p1 = pk; }
            dp = n as f64 * (x * p1 - p0) / (x * x - 1.0);
            let dx = p1 / dp;
            x -= dx;
            if dx.abs() < 1e-15 { break; }
        }
        xs.push((a + b) / 2.0 + (b - a) / 2.0 * x);
        ws.push((b - a) / 2.0 * 2.0 / ((1.0 - x * x) * dp * dp));
    }
    (xs, ws)
}

/// The continuum cone's integrals over the ball `|u| < U` (stake G-Z2 (iv)), each term written in bipolar coordinates about the
/// axis of its shift (`k1 = |u|`, `k2 = |u +- e|`, `d^3 u = 2 pi k1 k2 dk1 dk2`, the azimuth about the axis averaged in closed form,
/// the two shifts equal by `u -> -u`), shell by shell in `k1` with the subtracted `(1 - u^_a^2) / |u|` term's shell `(8 pi / 3) k1`
/// taken in the same shell. Returns `((2 pi)^-3 int (Phi_E - Phi_B), (2 pi)^-3 int Phi_long)`.
pub fn cone_constants(uu: f64, nq: usize) -> (f64, f64) {
    // panels in k1: [0, 1], [1, 2], [2, 4], ... to U
    let mut edges = vec![0.0, 1.0];
    while *edges.last().unwrap() < uu { let e = (2.0 * edges.last().unwrap()).min(uu); edges.push(e); }
    let (mut co, mut cl) = (0.0f64, 0.0f64);
    for w in edges.windows(2) {
        let (x1, w1) = gauss_legendre(nq, w[0], w[1]);
        for (i, &k1) in x1.iter().enumerate() {
            let (lo, hi) = ((k1 - 1.0).abs(), k1 + 1.0);
            let (x2, w2) = gauss_legendre(nq, lo, hi);
            let (mut se, mut sb, mut sl) = (0.0, 0.0, 0.0);
            for (jj, &k2) in x2.iter().enumerate() {
                let udotw = (k1 * k1 + k2 * k2 - 1.0) / 2.0; // u.(u + e)
                let ue = (k2 * k2 - k1 * k1 - 1.0) / 2.0; // u_e for the shift + e
                // scalar, shift along e_a: k1 k2 (1 - u.w/(k1 k2)) / (2 (k1 + k2))
                let ge = (k1 * k2 - udotw) / (2.0 * (k1 + k2));
                // transverse link, shift along e_j, a perpendicular: u_a w_a = u_a^2 -> rho^2 / 2, rho^2 = k1^2 - u_j^2
                let rho2 = k1 * k1 - ue * ue;
                let gb = (k1 * k2 - rho2 + udotw) / (2.0 * (k1 + k2));
                // longitudinal, shift along e_a: u_a w_a = u_a (u_a + 1)
                let gl = (k1 * k2 - 2.0 * ue * (ue + 1.0) + udotw) / (2.0 * (k1 + k2));
                se += w2[jj] * ge;
                sb += w2[jj] * gb;
                sl += w2[jj] * gl;
            }
            // shells: 2 (shifts) x 2 pi int dk2 ..., less the subtracted term's (8 pi / 3) k1 for the links
            let he = 4.0 * PI * se;
            let hb = -(4.0 * PI * sb - (8.0 * PI / 3.0) * k1);
            let hl = -(4.0 * PI * sl - (8.0 * PI / 3.0) * k1);
            co += w1[i] * (he - hb);
            cl += w1[i] * hl;
        }
    }
    let n = (2.0 * PI).powi(3);
    (co / n, cl / n)
}

// ----- the nodes -------------------------------------------------------------------------------------------------------------------

/// The per-frame velocity matrix `V = (1/3) dv/dk` of the beat at a node (central differences at `1e-6`), and `|det V|`.
pub fn node_velocity(k: [f64; 3]) -> ([[f64; 3]; 3], f64) {
    let v_at = |kk: [f64; 3]| vs_of(walk_matrix(&beat_list(), kk)).0;
    let e = 1e-6;
    let mut m = [[0.0; 3]; 3];
    for c in 0..3 {
        let (vp, vm) = (v_at(shift(k, c, e)), v_at(shift(k, c, -e)));
        for r in 0..3 { m[r][c] = (vp[r] - vm[r]) / (2.0 * e) / 3.0; }
    }
    let det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    (m, det.abs())
}

/// `V^-1 x` for a 3 by 3 `V`.
pub fn solve3(m: [[f64; 3]; 3], x: [f64; 3]) -> [f64; 3] {
    let det = m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
        + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    let mut out = [0.0; 3];
    for c in 0..3 {
        let mut mm = m;
        for r in 0..3 { mm[r][c] = x[r]; }
        let d = mm[0][0] * (mm[1][1] * mm[2][2] - mm[1][2] * mm[2][1]) - mm[0][1] * (mm[1][0] * mm[2][2] - mm[1][2] * mm[2][0])
            + mm[0][2] * (mm[1][0] * mm[2][1] - mm[1][1] * mm[2][0]);
        out[c] = d / det;
    }
    out
}

/// The closings `lam_c = 3 n pi / G_node` of a node orbit (`NoLogAtOne.closing_cases`), `n = 1, 2`.
pub fn closings(g_node: f64) -> [f64; 2] {
    [3.0 * PI / g_node, 6.0 * PI / g_node]
}
