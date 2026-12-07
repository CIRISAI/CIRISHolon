//! The mode level of DRIFT-2: coefficients, the literal extra-rotation beat, closed forms, the symbol of every candidate and its band
//! velocity, the zone sup, the cut lists and the roots of the wall rule (A6). Stake sections 2 to 4 and 6.
use super::plant;
use crate::drift::*;
use crate::held_reads::*;
use std::f64::consts::PI;

// ------------------------------------------------------------------------------------------------------------------------------
// small complex helpers
// ------------------------------------------------------------------------------------------------------------------------------

pub fn cdiv(a: C, b: C) -> C {
    let d = b.0 * b.0 + b.1 * b.1;
    ((a.0 * b.0 + a.1 * b.1) / d, (a.1 * b.0 - a.0 * b.1) / d)
}

pub fn csqrt(a: C) -> C {
    let m = (a.0 * a.0 + a.1 * a.1).sqrt();
    if m == 0.0 {
        return (0.0, 0.0);
    }
    let re = ((m + a.0) / 2.0).max(0.0).sqrt();
    let im = ((m - a.0) / 2.0).max(0.0).sqrt();
    (re, if a.1 < 0.0 { -im } else { im })
}

pub fn cscale(a: C, s: f64) -> C {
    (a.0 * s, a.1 * s)
}

pub fn mscale(m: &M2, c: C) -> M2 {
    let mut o = M2_ZERO;
    for i in 0..2 {
        for j in 0..2 {
            o[i][j] = cmul(c, m[i][j]);
        }
    }
    o
}

pub fn sig(a: usize) -> M2 {
    match a {
        0 => [[(0.0, 0.0), (1.0, 0.0)], [(1.0, 0.0), (0.0, 0.0)]],
        1 => [[(0.0, 0.0), (0.0, -1.0)], [(0.0, 1.0), (0.0, 0.0)]],
        _ => [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (-1.0, 0.0)]],
    }
}

pub fn lift1(k: f64) -> f64 {
    let y = k.rem_euclid(2.0 * PI);
    if y > PI {
        y - 2.0 * PI
    } else {
        y
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the three windows (section 2) and A5
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Kind {
    /// the DRIFT-1 drive, `g(k) = lift(k)`, `g' = 1`
    N,
    Flat,
    Rect,
    Fej,
}

impl Kind {
    pub fn name(self) -> &'static str {
        match self {
            Kind::N => "N",
            Kind::Flat => "flat",
            Kind::Rect => "rect",
            Kind::Fej => "fej",
        }
    }
}

pub fn binom(n: usize, k: usize) -> f64 {
    let mut r = 1.0f64;
    for i in 0..k {
        r = r * (n - i) as f64 / (i + 1) as f64;
    }
    r
}

pub fn binom_i(n: usize, k: usize) -> i128 {
    let mut r = 1i128;
    for i in 0..k {
        r = r * (n - i) as i128 / (i + 1) as i128;
    }
    r
}

/// `gamma_R = 4^R/binom(2R, R)` (plant 2: `2^R/binom(2R, R)`).
pub fn gamma_r(r: usize) -> f64 {
    let base: f64 = if plant(2) { 2.0 } else { 4.0 };
    base.powi(r as i32) / binom(2 * r, r)
}

/// `c_1 .. c_R` of `g(k) = sum c_n sin(n k)`. Plant 1: the flat coefficients with the alternating sign dropped. Empty for N.
pub fn coeffs(kind: Kind, r: usize) -> Vec<f64> {
    (1..=r)
        .map(|n| {
            let s = if n % 2 == 1 { 1.0 } else { -1.0 };
            let nf = n as f64;
            match kind {
                Kind::N => 0.0,
                Kind::Flat => {
                    let mut p = 1.0f64;
                    for j in 1..=n {
                        p *= (r - j + 1) as f64 / (r + j) as f64;
                    }
                    let sg = if plant(1) { 1.0 } else { s };
                    2.0 * sg * p / nf
                }
                Kind::Rect => 2.0 * s / nf,
                Kind::Fej => 2.0 * s / nf * (1.0 - nf / (r as f64 + 1.0)),
            }
        })
        .collect()
}

pub fn g_of(kind: Kind, r: usize, k: f64) -> f64 {
    if kind == Kind::N {
        return lift1(k);
    }
    coeffs(kind, r).iter().enumerate().map(|(i, c)| c * ((i + 1) as f64 * k).sin()).sum()
}

pub fn gp_of(kind: Kind, r: usize, k: f64) -> f64 {
    if kind == Kind::N {
        return 1.0;
    }
    coeffs(kind, r).iter().enumerate().map(|(i, c)| c * (i + 1) as f64 * ((i + 1) as f64 * k).cos()).sum()
}

/// The closed forms of A5 for `g'`. Rect is `1 - D_R(k + pi)` and fej is `1 - F_R(k + pi)`, with the Dirichlet kernel
/// `D_R(x) = sin((R + 1/2) x)/sin(x/2)` and the Fejer kernel `F_R(x) = sin^2((R + 1) x/2)/((R + 1) sin^2(x/2))` (A5's proof).
/// Both kernels are 2 pi-periodic and even, so `D_R(k + pi) = D_R(x)` with the reduced argument `x = k - PI` for `k > 0` and
/// `x = k + PI` for `k <= 0`, `x` in `[-pi, pi]` (the same for `F_R`). This is the same function as the quotient forms
/// `1 - (-1)^R cos((R + 1/2) k)/cos(k/2)` and `1 - sin^2((R + 1)(k + pi)/2)/((R + 1) cos^2(k/2))` used before; those are ratios of two
/// small numbers near `k = +-pi` and lost digits there (G-GP red at 126 points, worst 4.047e-12). Near `k = +-pi` the subtraction
/// `k -+ PI` is exact (Sterbenz), and the kernels are smooth and even at `x = 0`, so the error of `PI` against pi does not enter at
/// first order. At `x = 0` the kernels take their limits `2R + 1` and `R + 1`.
pub fn gp_closed(kind: Kind, r: usize, k: f64) -> f64 {
    let rf = r as f64;
    let x = if k > 0.0 { k - PI } else { k + PI };
    match kind {
        Kind::N => 1.0,
        Kind::Flat => 1.0 - gamma_r(r) * (k / 2.0).sin().powi(2 * r as i32),
        Kind::Rect => {
            let d = if x == 0.0 { 2.0 * rf + 1.0 } else { ((rf + 0.5) * x).sin() / (x / 2.0).sin() };
            1.0 - d
        }
        Kind::Fej => {
            let f = if x == 0.0 { rf + 1.0 } else { ((rf + 1.0) * x / 2.0).sin().powi(2) / ((rf + 1.0) * (x / 2.0).sin().powi(2)) };
            1.0 - f
        }
    }
}

/// The exact moments of the flat coefficients: `n c_n = 2 (-1)^{n+1} binom(2R, R-n)/binom(2R, R)`, so the odd Taylor coefficients of `g`
/// are, up to the factor `(-1)^m/(2m+1)!`, `M_m = sum n^{2m+1} c_n` with `M_0 = 1` and `M_m = 0` for `m = 1 .. R-1`. Recovers the integers
/// `(-1)^{n+1} binom(2R, R-n)` from the coefficients in use and returns `(largest deviation of a moment from its value, largest
/// distance of a recovered integer from the integer)`; the sums are exact in `i128`.
pub fn flat_moments_exact(r: usize) -> (f64, f64) {
    let c = coeffs(Kind::Flat, r);
    let cb = binom_i(2 * r, r);
    let mut resid = 0.0f64;
    let mut nums = Vec::new();
    for n in 1..=r {
        let x = n as f64 * c[n - 1] * cb as f64 / 2.0;
        resid = resid.max((x - x.round()).abs());
        nums.push(x.round() as i128);
    }
    let mut dev = 0.0f64;
    for m in 0..r {
        let s: i128 = nums.iter().enumerate().map(|(i, &v)| v * ((i + 1) as i128).pow(2 * m as u32)).sum();
        let want: i128 = if m == 0 { cb / 2 } else { 0 };
        dev = dev.max(((s - want) as f64 / cb as f64).abs());
    }
    (dev, resid)
}

/// `phi(k) = k + lambda g(k_a) e_a`.
pub fn phi_of(k: [f64; 3], a: usize, lam: f64, kind: Kind, r: usize) -> [f64; 3] {
    let mut o = k;
    o[a] += lam * g_of(kind, r, k[a]);
    o
}

/// The literal construction (A4's check path): one extra quaternion factor after each sub-step on `a`, `rot(a, lambda (z/2) g(k_a))`.
/// Plant 3: the extra rotation on axis `a + 1`. Plant 4: only after the `z = 2` sub-step.
pub fn beat_ext(k: [f64; 3], a: usize, lam: f64, kind: Kind, r: usize) -> Q {
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    let ga = g_of(kind, r, k[a]);
    for s in 0..15 {
        let (ax, z) = SUBS[s];
        acc = mul(rot(ax, z / 2.0 * k[ax]), acc);
        if ax == a && !(plant(4) && z != 2.0) {
            let axp = if plant(3) { (a + 1) % 3 } else { a };
            acc = mul(rot(axp, lam * z / 2.0 * ga), acc);
        }
    }
    acc
}

/// `c1`, `c2` of A4 in closed form: `c1_b = delta_ab g' v_a + g H_ab`, `c2_b = delta_ab g' g H_aa + (g^2/2) d_a d_a d_b omega/3`.
pub fn c1c2_gen(k: [f64; 3], a: usize, kind: Kind, r: usize) -> ([f64; 3], [f64; 3]) {
    let j = omega_jets(k);
    let (g, gp) = (g_of(kind, r, k[a]), gp_of(kind, r, k[a]));
    let mut c1 = [0.0f64; 3];
    let mut c2 = [0.0f64; 3];
    for b in 0..3 {
        let h = j.d2[a][b] / 3.0;
        let kro = if b == a { 1.0 } else { 0.0 };
        c1[b] = kro * gp * j.d1[a] / 3.0 + g * h;
        c2[b] = kro * gp * g * j.d2[a][a] / 3.0 + g * g / 2.0 * j.d3[a][a][b] / 3.0;
    }
    (c1, c2)
}

/// The finite-difference velocity of `beat_ext` (central, step `st`), cells per frame.
pub fn v_fd_ext(k: [f64; 3], a: usize, lam: f64, kind: Kind, r: usize, st: f64) -> [f64; 3] {
    let mut v = [0.0f64; 3];
    for b in 0..3 {
        let (mut kp, mut km) = (k, k);
        kp[b] += st;
        km[b] -= st;
        v[b] = (omega_of(beat_ext(kp, a, lam, kind, r)) - omega_of(beat_ext(km, a, lam, kind, r))) / (2.0 * st) / 3.0;
    }
    v
}

/// Richardson `c1`, `c2` of `beat_ext` with step `h` (DRIFT-1 ruling 1: `h = 0.003125`).
pub fn c1c2_ext_check(k: [f64; 3], a: usize, kind: Kind, r: usize, h: f64) -> ([f64; 3], [f64; 3]) {
    let st = 1e-6;
    let vv = |e: f64| v_fd_ext(k, a, e, kind, r, st);
    let v0 = vv(0.0);
    let d_of = |e: f64| {
        let (p, m) = (vv(e), vv(-e));
        [0, 1, 2].map(|b| (p[b] - m[b]) / (2.0 * e))
    };
    let e_of = |e: f64| {
        let (p, m) = (vv(e), vv(-e));
        [0, 1, 2].map(|b| (p[b] + m[b] - 2.0 * v0[b]) / (2.0 * e * e))
    };
    let (d1, d2) = (d_of(h), d_of(2.0 * h));
    let (e1, e2) = (e_of(h), e_of(2.0 * h));
    ([0, 1, 2].map(|b| (4.0 * d1[b] - d2[b]) / 3.0), [0, 1, 2].map(|b| (4.0 * e1[b] - e2[b]) / 3.0))
}

/// G-C1's growth of the coefficient: `max(1, max |g|/pi, max |g'|)` rounded up to one decimal, per kind and `R` (section 7).
pub fn growth(kind: Kind, r: usize) -> f64 {
    let n = 4096;
    let mut mg = 0.0f64;
    let mut mgp = 0.0f64;
    for i in 0..n {
        let k = -PI + 2.0 * PI * (i as f64 + 0.5) / n as f64;
        mg = mg.max(g_of(kind, r, k).abs());
        mgp = mgp.max(gp_of(kind, r, k).abs());
    }
    // the endpoint values of g' (k = pi) are the maxima for rect and fej; include them exactly
    mgp = mgp.max(gp_of(kind, r, PI).abs());
    ((1.0f64).max(mg / PI).max(mgp) * 10.0 - 1e-9).ceil() / 10.0
}

// ------------------------------------------------------------------------------------------------------------------------------
// A3, A5a, B4: the edge jump and the price of the truncated kernel
// ------------------------------------------------------------------------------------------------------------------------------

/// `Delta(lambda; k_b, k_c) = Re q_P((1 + lambda) pi) - Re q_P(-(1 + lambda) pi)` on the edge plane of axis `a`. Plant 19: the same lift at
/// both edges.
pub fn edge_delta(kb: f64, kc: f64, a: usize, lam: f64) -> f64 {
    let (b, c) = ((a + 1) % 3, (a + 2) % 3);
    let mut kp = [0.0f64; 3];
    kp[a] = (1.0 + lam) * PI;
    kp[b] = kb;
    kp[c] = kc;
    let mut km = kp;
    km[a] = if plant(19) { kp[a] } else { -(1.0 + lam) * PI };
    beat(true, kp)[0] - beat(true, km)[0]
}

/// The first-order law `-6 pi lambda sin(omega) v_a` on the edge plane (`k_a = pi`), and `sin(omega) v_a`.
pub fn edge_law(kb: f64, kc: f64, a: usize, lam: f64) -> (f64, f64) {
    let (b, c) = ((a + 1) % 3, (a + 2) % 3);
    let mut k = [0.0f64; 3];
    k[a] = PI;
    k[b] = kb;
    k[c] = kc;
    let q = beat(true, k);
    let sin_om = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let v = omega_grad(k).1[a] / 3.0;
    (-6.0 * PI * lam * sin_om * v, sin_om * v)
}

/// `eta_R(k) = g_R^rect(k)^2 - pi^2/3 - 4 sum (-1)^n cos(nk)/n^2` (B4).
pub fn eta_r(r: usize, k: f64) -> f64 {
    let g = g_of(Kind::Rect, r, k);
    let s: f64 = (1..=r).map(|n| (if n % 2 == 0 { 1.0 } else { -1.0 }) * (n as f64 * k).cos() / (n * n) as f64).sum();
    g * g - PI * PI / 3.0 - 4.0 * s
}

pub fn eta_bar(r: usize) -> f64 {
    2.0 * (1..=r).map(|n| 1.0 / (n * n) as f64).sum::<f64>() - PI * PI / 3.0
}

/// The infinite-row taps `w_n = sin(pi (beta - n))/(pi (beta - n))`, `n = -R .. R` (index `n + R`).
pub fn taps_row(beta: f64, r: usize) -> Vec<f64> {
    (-(r as i64)..=r as i64)
        .map(|n| {
            let x = beta - n as f64;
            if x.abs() < 1e-14 {
                1.0
            } else {
                (PI * x).sin() / (PI * x)
            }
        })
        .collect()
}

/// `t_R(k) = sum w_n e^{-i n k}` (infinite-row taps) and its derivative in `k`.
pub fn t_symbol(beta: f64, r: usize, k: f64) -> (C, C) {
    let w = taps_row(beta, r);
    let mut t = (0.0, 0.0);
    let mut dt = (0.0, 0.0);
    for (i, wn) in w.iter().enumerate() {
        let n = i as f64 - r as f64;
        let e = ((n * k).cos(), -(n * k).sin());
        t = cadd(t, cscale(e, *wn));
        dt = cadd(dt, cmul((0.0, -n), cscale(e, *wn)));
    }
    (t, dt)
}

/// The ring taps of the kernel of `exp(-i beta lift(k))` on a ring of `l` cells: `w_n = (1/l) sum_m exp(i k_m (n - beta))`,
/// `k_m = 2 pi m/l`, `m = -l/2 + 1 .. l/2`, for `n = -R .. R` (index `n + R`; at `R = l/2` the taps `n = -l/2` and `l/2` are the same cell and
/// only `n = -l/2 + 1 .. l/2` are used by the caller). Plant 39: the infinite-row taps in their place.
pub fn kernel_taps(beta: f64, r: usize, l: usize) -> Vec<C> {
    if plant(39) {
        return taps_row(beta, r).into_iter().map(|w| (w, 0.0)).collect();
    }
    let lf = l as f64;
    (-(r as i64)..=r as i64)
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

// ------------------------------------------------------------------------------------------------------------------------------
// the symbol of every candidate and its band velocity
// ------------------------------------------------------------------------------------------------------------------------------

/// A candidate extra operator on the drive axis, as a mode-level symbol.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Ext {
    None,
    /// generator `g` (kind, R); `G(Kind::N, 0)` is the DRIFT-1 drive
    G(Kind, usize),
    /// truncated kernel, infinite-row taps, range R
    K(usize),
    WhA,
    WhB,
    /// every hop `m` times as long, `m = 2, 3`
    D(usize),
    /// O1: a constant turn `eps` about `a` after each sub-step on `a`
    O1,
}

/// The symbol of the beat at `k` along the drive axis `a` and its derivative in `k_a`, as 2x2 matrices (product of the 15 sub-steps and
/// their extras, newest on the left). `lam` is the strength (`beta = lam z/2` per sub-step) or `eps` for O1.
pub fn symbol(ext: Ext, a: usize, lam: f64, k: [f64; 3]) -> (M2, M2) {
    let mut u = M2_ID;
    let mut du = M2_ZERO;
    let apply = |u: &mut M2, du: &mut M2, f: &M2, df: &M2| {
        let nd = m2add(&m2mul(df, u), &m2mul(f, du));
        *du = nd;
        *u = m2mul(f, u);
    };
    for s in 0..15 {
        let (ax, zf) = SUBS[s];
        let c = zf / 2.0;
        if ax != a {
            let f = rot_mat(ax, c * k[ax]);
            apply(&mut u, &mut du, &f, &M2_ZERO);
            continue;
        }
        let ka = k[a];
        let beta = lam * c;
        // (angle, d angle/d k_a) of the rotation about a that holds the hop and, where it is a rotation, the extra
        let (ang, dang) = match ext {
            Ext::None | Ext::K(_) => (c * ka, c),
            Ext::G(kind, r) => (c * ka + beta * g_of(kind, r, ka), c + beta * gp_of(kind, r, ka)),
            Ext::WhA => {
                if zf == 2.0 {
                    ((c + 0.5) * ka, c + 0.5)
                } else {
                    (c * ka, c)
                }
            }
            Ext::WhB => {
                if zf == 1.0 {
                    ((c + 0.5) * ka, c + 0.5)
                } else {
                    (c * ka, c)
                }
            }
            Ext::D(m) => {
                let mm = if plant(15) { 1.0 } else { m as f64 };
                (mm * c * ka, mm * c)
            }
            Ext::O1 => (c * ka + lam, c),
        };
        // plant 17: the O1 turn about `b = a + 1` instead of `a` (applied as its own factor after the hop)
        let o1_off = plant(17) && ext == Ext::O1;
        let ang = if o1_off { ang - lam } else { ang };
        let f = rot_mat(a, ang);
        let df = mscale(&m2mul(&sig(a), &f), (0.0, -dang));
        apply(&mut u, &mut du, &f, &df);
        if o1_off {
            apply(&mut u, &mut du, &rot_mat((a + 1) % 3, lam), &M2_ZERO);
        }
        if let Ext::K(r) = ext {
            let (t, dt) = t_symbol(beta, r, ka);
            // diag(t, conj t) in the sigma_a basis = Re t I + i Im t sigma_a
            let s_a = sig(a);
            let build = |t: C| -> M2 { m2add(&mscale(&M2_ID, (t.0, 0.0)), &mscale(&s_a, (0.0, t.1))) };
            apply(&mut u, &mut du, &build(t), &build(dt));
        }
    }
    (u, du)
}

/// The band `+` (eigenvalue `e^{-i omega}`, `omega` in `[0, pi]`) velocity along the differentiated axis, cells per frame, of a 2x2
/// symbol `u` with derivative `du`: `d mu = (tr' mu - det')/(mu - mu')`, `omega' = Re(i mu'/mu)`. `None` where the bands touch.
pub fn band_vel(u: &M2, du: &M2) -> Option<f64> {
    let t = cadd(u[0][0], u[1][1]);
    let det = csub(cmul(u[0][0], u[1][1]), cmul(u[0][1], u[1][0]));
    let disc = csqrt(csub(cmul(t, t), cscale(det, 4.0)));
    let m1 = cscale(cadd(t, disc), 0.5);
    let m2 = cscale(csub(t, disc), 0.5);
    let (mu, mo) = if m1.1 <= m2.1 { (m1, m2) } else { (m2, m1) };
    let gap = csub(mu, mo);
    if cnorm2(gap).sqrt() < 1e-9 {
        return None;
    }
    let dt = cadd(du[0][0], du[1][1]);
    let ddet = csub(cadd(cmul(du[0][0], u[1][1]), cmul(u[0][0], du[1][1])), cadd(cmul(du[0][1], u[1][0]), cmul(u[0][1], du[1][0])));
    let dmu = cdiv(csub(cmul(dt, mu), ddet), gap);
    let w = cdiv(dmu, mu);
    // omega' = Re(i dmu/mu)
    Some(-w.1 / 3.0)
}

/// The velocity `v_a` of the candidate at `k`.
pub fn v_ext(ext: Ext, a: usize, lam: f64, k: [f64; 3]) -> Option<f64> {
    let (u, du) = symbol(ext, a, lam, k);
    band_vel(&u, &du)
}

/// The range per frame of the candidate on axis `a` (cells): the hard front of A1.
pub fn range_per_frame(ext: Ext) -> f64 {
    match ext {
        Ext::None | Ext::G(_, _) | Ext::O1 => 1.0,
        Ext::K(r) => (3.0 + 5.0 * r as f64) / 3.0,
        Ext::WhA => 7.0 / 6.0,
        Ext::WhB => 5.0 / 3.0,
        Ext::D(m) => m as f64,
    }
}

pub fn ext_name(ext: Ext) -> String {
    match ext {
        Ext::None => "undriven".into(),
        Ext::G(Kind::N, _) => "N".into(),
        Ext::G(k, r) => format!("G_{}^{}", r, k.name()),
        Ext::K(r) => format!("K_{}", r),
        Ext::WhA => "WH-A".into(),
        Ext::WhB => "WH-B".into(),
        Ext::D(m) => format!("D_{}", m),
        Ext::O1 => "O1".into(),
    }
}

// ------------------------------------------------------------------------------------------------------------------------------
// the zone sup (section 6)
// ------------------------------------------------------------------------------------------------------------------------------

pub fn lattice_k(m: [usize; 3], l: usize) -> [f64; 3] {
    m.map(|x| {
        let x = x as i64;
        let xi = if 2 * x > l as i64 { x - l as i64 } else { x };
        2.0 * PI * xi as f64 / l as f64
    })
}

#[derive(Clone, Copy, Debug)]
pub struct Sup {
    pub lattice: f64,
    pub random: f64,
    pub axis: f64,
    pub read: usize,
}

impl Sup {
    pub fn all(&self) -> f64 {
        self.lattice.max(self.random).max(self.axis)
    }
}

/// `sup |v_a|` over all `l^3` modes, `n_rand` random `k` (fixed seed) and the axis wave on `n_axis` points of `k_a`.
pub fn zone_sup(ext: Ext, a: usize, lam: f64, l: usize, n_rand: usize, n_axis: usize, seed: u64, threads: usize) -> Sup {
    let idx: Vec<usize> = (0..l * l * l).collect();
    let chunk = chunks(idx.len(), threads * 4);
    let rs = par_map(&chunk, threads, |&(lo, hi)| {
        let mut m = 0.0f64;
        let mut n = 0usize;
        for i in lo..hi {
            let k = lattice_k([i / (l * l), (i / l) % l, i % l], l);
            if let Some(v) = v_ext(ext, a, lam, k) {
                m = m.max(v.abs());
                n += 1;
            }
        }
        (m, n)
    });
    let lattice = rs.iter().map(|x| x.0).fold(0.0, f64::max);
    let mut read: usize = rs.iter().map(|x| x.1).sum();
    let mut rng = Rng(seed);
    let ks: Vec<[f64; 3]> = (0..n_rand).map(|_| [(rng.next() * 2.0 - 1.0) * PI, (rng.next() * 2.0 - 1.0) * PI, (rng.next() * 2.0 - 1.0) * PI]).collect();
    let chunk = chunks(ks.len(), threads * 4);
    let rr = par_map(&chunk, threads, |&(lo, hi)| {
        let mut m = 0.0f64;
        let mut n = 0usize;
        for k in &ks[lo..hi] {
            if let Some(v) = v_ext(ext, a, lam, *k) {
                m = m.max(v.abs());
                n += 1;
            }
        }
        (m, n)
    });
    let random = rr.iter().map(|x| x.0).fold(0.0, f64::max);
    read += rr.iter().map(|x| x.1).sum::<usize>();
    let mut axis = 0.0f64;
    for i in 0..n_axis {
        let mut k = [0.0f64; 3];
        k[a] = -PI + 2.0 * PI * (i as f64 + 0.5) / n_axis as f64;
        if let Some(v) = v_ext(ext, a, lam, k) {
            axis = axis.max(v.abs());
            read += 1;
        }
    }
    Sup { lattice, random, axis, read }
}

// ------------------------------------------------------------------------------------------------------------------------------
// cuts (A7, section 4 B7)
// ------------------------------------------------------------------------------------------------------------------------------

/// The pieces of one frame `a b c b a` (sizes 1,1,2,1,1 half-cells) cut by the 7-bit `mask`: bit 0 halves the first `a`, bit 1 the first `b`,
/// bits 2, 3, 4 cut `c` at 0.5, 1, 1.5, bit 5 halves the second `b`, bit 6 the second `a`. `(axis position in the frame, size in half-cells)`;
/// `m = 5 + popcount(mask)` pieces (5 to 12).
pub fn cut_pieces(mask: u32) -> Vec<(usize, f64)> {
    let mut out = Vec::new();
    let bit = |i: u32| mask >> i & 1 == 1;
    let halve = |pos: usize, b: bool, out: &mut Vec<(usize, f64)>| {
        if b {
            out.push((pos, 0.5));
            out.push((pos, 0.5));
        } else {
            out.push((pos, 1.0));
        }
    };
    halve(0, bit(0), &mut out);
    halve(1, bit(1), &mut out);
    let mut cuts = vec![0.0f64];
    for (i, x) in [0.5, 1.0, 1.5].iter().enumerate() {
        if bit(2 + i as u32) {
            cuts.push(*x);
        }
    }
    cuts.push(2.0);
    for w in cuts.windows(2) {
        out.push((2, w[1] - w[0]));
    }
    halve(1, bit(5), &mut out);
    halve(0, bit(6), &mut out);
    out
}

/// The beat (three frames, axis orders `[0,1,2]`, `[1,2,0]`, `[2,0,1]`) of the cut `mask` as `(axis, coefficient size/2)` in time order, rotated
/// by `offset` pieces. Plant 18: the first `c` piece of the first frame is dropped.
pub fn cut_beat(mask: u32, offset: usize) -> Vec<(usize, f64)> {
    let orders = [[0usize, 1, 2], [1, 2, 0], [2, 0, 1]];
    let mut out = Vec::new();
    for (fi, o) in orders.iter().enumerate() {
        let mut pieces = cut_pieces(mask);
        if plant(18) && fi == 0 {
            if let Some(p) = pieces.iter().position(|x| x.0 == 2) {
                pieces.remove(p);
            }
        }
        for (pos, size) in pieces {
            out.push((o[pos], size / 2.0));
        }
    }
    if !out.is_empty() {
        let off = offset % out.len();
        out.rotate_left(off);
    }
    out
}

pub fn q_of_list(list: &[(usize, f64)], k: [f64; 3]) -> Q {
    let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
    for &(ax, c) in list {
        acc = mul(rot(ax, c * k[ax]), acc);
    }
    acc
}

/// `omega` and its gradient for a piece list (the product rule of `beat_grad`).
pub fn omega_grad_list(list: &[(usize, f64)], k: [f64; 3]) -> (f64, [f64; 3]) {
    let n = list.len();
    let mut t = vec![[0.0f64; 4]; n];
    let mut dt = vec![[0.0f64; 4]; n];
    for (s, &(ax, c)) in list.iter().enumerate() {
        let th = c * k[ax];
        t[s] = rot(ax, th);
        let mut d = [0.0f64; 4];
        d[0] = -c * th.sin();
        d[ax + 1] = c * th.cos();
        dt[s] = d;
    }
    let mut prefix = vec![[1.0, 0.0, 0.0, 0.0]; n + 1];
    for s in 0..n {
        prefix[s + 1] = mul(t[s], prefix[s]);
    }
    let mut suffix = vec![[1.0, 0.0, 0.0, 0.0]; n + 1];
    for s in (0..n).rev() {
        suffix[s] = mul(suffix[s + 1], t[s]);
    }
    let mut dq = [[0.0f64; 4]; 3];
    for s in 0..n {
        let term = mul(suffix[s + 1], mul(dt[s], prefix[s]));
        for c in 0..4 {
            dq[list[s].0][c] += term[c];
        }
    }
    let q = prefix[n];
    let vn = (q[1] * q[1] + q[2] * q[2] + q[3] * q[3]).sqrt();
    let n2 = vn * vn + q[0] * q[0];
    let mut g = [0.0f64; 3];
    for b in 0..3 {
        let dvn = (q[1] * dq[b][1] + q[2] * dq[b][2] + q[3] * dq[b][3]) / vn;
        g[b] = (q[0] * dvn - vn * dq[b][0]) / n2;
    }
    (vn.atan2(q[0]), g)
}

// ------------------------------------------------------------------------------------------------------------------------------
// A6: the roots of the wall rule
// ------------------------------------------------------------------------------------------------------------------------------

/// The solution `k'` of `phi(k') = k_a` in `(-pi, pi]` (`phi` is monotone for `|lambda g'| < 1`), by bisection.
pub fn phi_root(kind: Kind, r: usize, lam: f64, ka: f64) -> f64 {
    let f = |x: f64| x + lam * g_of(kind, r, x) - ka;
    let (mut lo, mut hi) = (-PI - 1e-12, PI + 1e-12);
    if kind == Kind::N {
        return ka / (1.0 + lam);
    }
    for _ in 0..200 {
        let mid = 0.5 * (lo + hi);
        if f(mid) > 0.0 {
            hi = mid;
        } else {
            lo = mid;
        }
    }
    0.5 * (lo + hi)
}

/// `phi'(k')` for the kind.
pub fn phi_prime(kind: Kind, r: usize, lam: f64, kp: f64) -> f64 {
    1.0 + lam * gp_of(kind, r, kp)
}

/// One row of the root table of an incident mode `k` on axis `a` against the outside (undriven) walk: the reflected root, i.e. the solution
/// `k''` of `omega(k'', k_b, k_c) = omega(k)` of the opposite velocity sign along `a`, nearest to `k_a` in `|k'' - k_a|` (mod `2 pi`).
#[derive(Clone, Debug)]
pub struct Reflect {
    pub v_inc: f64,
    pub roots: Vec<(f64, f64)>,
    /// the chosen reflected root `(k'', v'')`, if any
    pub chosen: Option<(f64, f64)>,
    pub dk: f64,
    pub ratio: f64,
    pub retrace: bool,
}

pub fn reflected_roots(k: [f64; 3], a: usize) -> Reflect {
    let om = |x: f64| {
        let mut kk = k;
        kk[a] = x;
        omega_of(beat(true, kk))
    };
    let (o0, g0) = omega_grad(k);
    let v_inc = g0[a] / 3.0;
    let n = 4096usize;
    let mut roots = Vec::new();
    let f = |x: f64| om(x) - o0;
    let mut prev = f(-PI);
    let mut xprev = -PI;
    for i in 1..=n {
        let x = -PI + 2.0 * PI * i as f64 / n as f64;
        let cur = f(x);
        if prev * cur < 0.0 {
            let (mut lo, mut hi, mut flo) = (xprev, x, prev);
            for _ in 0..100 {
                let mid = 0.5 * (lo + hi);
                let fm = f(mid);
                if fm * flo > 0.0 {
                    lo = mid;
                    flo = fm;
                } else {
                    hi = mid;
                }
            }
            let r = 0.5 * (lo + hi);
            let mut kk = k;
            kk[a] = r;
            let v = omega_grad(kk).1[a] / 3.0;
            roots.push((r, v));
        }
        prev = cur;
        xprev = x;
    }
    let wrapd = |x: f64| lift1(x).abs();
    let mut chosen: Option<(f64, f64)> = None;
    for &(r, v) in &roots {
        if v * v_inc < 0.0 && (chosen.is_none() || wrapd(r - k[a]) < wrapd(chosen.unwrap().0 - k[a])) {
            chosen = Some((r, v));
        }
    }
    let (dk, ratio) = match chosen {
        Some((r, v)) => (wrapd(r - k[a]), v.abs() / v_inc.abs()),
        None => (f64::NAN, f64::NAN),
    };
    Reflect { v_inc, roots, chosen, dk, ratio, retrace: chosen.is_some() && (ratio - 1.0).abs() < 1e-3 }
}

/// The slab-mode roots of the two-tick slab: `k'` with `2 theta(k') = -omega(k)` mod `2 pi` for band `+` (`theta = -omega`) or band `-`
/// (`theta = +omega`), i.e. the tick multiplier `exp(-+ 2 i omega')` equals the incident `exp(-i omega)`. Returns `(k', v_in per outside
/// frame, band sign)` for the roots whose velocity has the sign of the incident one.
pub fn s2t_roots(k: [f64; 3], a: usize) -> Vec<(f64, f64, i32)> {
    let (o0, g0) = omega_grad(k);
    let vinc = g0[a] / 3.0;
    let n = 8192usize;
    let mut out = Vec::new();
    for band in [1i32, -1] {
        // phase of the tick multiplier: band + : -2 omega', band - : +2 omega'; target -omega: wrap(phase + omega) = 0
        let f = |x: f64| {
            let mut kk = k;
            kk[a] = x;
            let o = omega_of(beat(true, kk));
            let ph = -(band as f64) * 2.0 * o;
            lift1(ph + o0)
        };
        let mut xprev = -PI;
        let mut prev = f(xprev);
        for i in 1..=n {
            let x = -PI + 2.0 * PI * i as f64 / n as f64;
            let cur = f(x);
            if prev * cur < 0.0 && (prev - cur).abs() < 3.0 {
                let (mut lo, mut hi, mut flo) = (xprev, x, prev);
                for _ in 0..100 {
                    let mid = 0.5 * (lo + hi);
                    let fm = f(mid);
                    if fm * flo > 0.0 {
                        lo = mid;
                        flo = fm;
                    } else {
                        hi = mid;
                    }
                }
                let r = 0.5 * (lo + hi);
                let mut kk = k;
                kk[a] = r;
                let v = band as f64 * 2.0 * omega_grad(kk).1[a] / 3.0;
                if v * vinc > 0.0 {
                    out.push((r, v, band));
                }
            }
            prev = cur;
            xprev = x;
        }
    }
    out
}

// ------------------------------------------------------------------------------------------------------------------------------
// the held set
// ------------------------------------------------------------------------------------------------------------------------------

/// The non-edge (pattern, axis) pairs: the axis is not at `j_a = 4`.
pub fn non_edge_pairs(pats: &[Pat]) -> Vec<(usize, usize)> {
    let mut v = Vec::new();
    for (pi, p) in pats.iter().enumerate() {
        for a in 0..3 {
            if !p.edge[a] {
                v.push((pi, a));
            }
        }
    }
    v
}

// ------------------------------------------------------------------------------------------------------------------------------
// tests
// ------------------------------------------------------------------------------------------------------------------------------

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn symbol_matches_quaternion_beat_and_velocity() {
        let k = [0.37, -1.1, 0.8];
        for a in 0..3 {
            let (u, du) = symbol(Ext::None, a, 0.0, k);
            let q = beat(true, k);
            let m = mat_of_q(q);
            for i in 0..2 {
                for j in 0..2 {
                    assert!((u[i][j].0 - m[i][j].0).abs() < 1e-13 && (u[i][j].1 - m[i][j].1).abs() < 1e-13);
                }
            }
            let v = band_vel(&u, &du).unwrap();
            let vv = omega_grad(k).1[a] / 3.0;
            assert!((v - vv).abs() < 1e-10, "{} {}", v, vv);
        }
    }

    #[test]
    fn generator_symbol_is_phi() {
        let k = [0.5, 0.3, -0.7];
        let (u, _) = symbol(Ext::G(Kind::Flat, 3), 1, 0.05, k);
        let q = beat_ext(k, 1, 0.05, Kind::Flat, 3);
        let m = mat_of_q(q);
        for i in 0..2 {
            for j in 0..2 {
                assert!((u[i][j].0 - m[i][j].0).abs() < 1e-13 && (u[i][j].1 - m[i][j].1).abs() < 1e-13);
            }
        }
        let p = phi_of(k, 1, 0.05, Kind::Flat, 3);
        let q2 = beat(true, p);
        for c in 0..4 {
            assert!((q[c] - q2[c]).abs() < 1e-13);
        }
    }

    #[test]
    fn closed_forms_agree() {
        for kind in [Kind::Flat, Kind::Rect, Kind::Fej] {
            for r in [1usize, 2, 4, 8] {
                for i in 0..50 {
                    let k = -PI + 2.0 * PI * (i as f64 + 0.37) / 50.0;
                    assert!((gp_of(kind, r, k) - gp_closed(kind, r, k)).abs() < 1e-11, "{:?} {} {}", kind, r, k);
                }
            }
        }
        for r in [1usize, 2, 4, 8] {
            let (dev, res) = flat_moments_exact(r);
            assert!(dev == 0.0 && res < 1e-6, "{} {} {}", r, dev, res);
        }
    }

    #[test]
    fn cut_same_map() {
        let k = [0.4, -0.9, 1.3];
        let q0 = beat(true, k);
        for mask in [0u32, 0x14, 0x55, 0x7f] {
            let q = q_of_list(&cut_beat(mask, 0), k);
            for c in 0..4 {
                assert!((q[c] - q0[c]).abs() < 1e-13);
            }
        }
        assert_eq!(cut_pieces(0x7f).len(), 12);
    }

    #[test]
    fn range_bounds() {
        let k = [0.9, 0.2, -0.4];
        for e in [Ext::WhA, Ext::WhB, Ext::D(2), Ext::None] {
            let v = v_ext(e, 0, 0.0, k).unwrap();
            assert!(v.abs() <= range_per_frame(e) * (1.0 + 1e-12));
        }
    }
}
