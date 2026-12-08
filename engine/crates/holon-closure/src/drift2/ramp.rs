//! Sections 13 to 17: the ramp curve at mode level (exact product of beats, per-beat and per-sub-step drive), the four ramp shapes and their
//! transforms, the first-order law, the long-wave patterns, the Floquet vertices and the textbook model of a switched uniform medium.
use super::modes::*;
use super::plant;
use crate::drift::*;
use crate::held_reads::*;
use std::f64::consts::PI;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Shape {
    Lin,
    Sin2,
    Exp,
    Erf,
}

pub const SHAPES: [Shape; 4] = [Shape::Lin, Shape::Sin2, Shape::Exp, Shape::Erf];
pub const LN9: f64 = 2.197224577336219;
pub const ERF_K: f64 = 2.563;

impl Shape {
    pub fn name(self) -> &'static str {
        match self {
            Shape::Lin => "LIN",
            Shape::Sin2 => "SIN2",
            Shape::Exp => "EXP",
            Shape::Erf => "ERF",
        }
    }

    /// The width parameter: `theta` (EXP), `sigma` (ERF); for LIN and SIN2 the duration `tau`.
    pub fn scale(self, tau: f64) -> f64 {
        match self {
            Shape::Lin | Shape::Sin2 => tau,
            Shape::Exp => tau / LN9,
            Shape::Erf => tau / ERF_K,
        }
    }

    /// The beats over which the ramp is run: `tau` (LIN, SIN2), `20 theta` (EXP), `16 sigma` (ERF, centred at `8 sigma`).
    pub fn duration(self, tau: f64) -> f64 {
        match self {
            Shape::Lin | Shape::Sin2 => tau,
            Shape::Exp => 20.0 * self.scale(tau),
            Shape::Erf => 16.0 * self.scale(tau),
        }
    }

    /// `s(t)`, rising from 0 to 1 (plant 23: the LIN `tau` read as a 10-to-90 time, so the full duration is `tau/0.8`).
    pub fn s(self, t: f64, tau: f64) -> f64 {
        let tau = if plant(23) && self == Shape::Lin { tau / 0.8 } else { tau };
        match self {
            Shape::Lin => (t / tau).clamp(0.0, 1.0),
            Shape::Sin2 => {
                if t >= tau {
                    1.0
                } else if t <= 0.0 {
                    0.0
                } else {
                    (PI * t / (2.0 * tau)).sin().powi(2)
                }
            }
            Shape::Exp => {
                if t <= 0.0 {
                    0.0
                } else {
                    1.0 - (-t / self.scale(tau)).exp()
                }
            }
            Shape::Erf => {
                let s = self.scale(tau);
                0.5 * (1.0 + erf((t - 8.0 * s) / (std::f64::consts::SQRT_2 * s)))
            }
        }
    }

    /// `s'(t)`.
    pub fn sp(self, t: f64, tau: f64) -> f64 {
        let tau = if plant(23) && self == Shape::Lin { tau / 0.8 } else { tau };
        match self {
            Shape::Lin => {
                if t >= 0.0 && t <= tau {
                    1.0 / tau
                } else {
                    0.0
                }
            }
            Shape::Sin2 => {
                if t >= 0.0 && t <= tau {
                    PI / (2.0 * tau) * (PI * t / tau).sin()
                } else {
                    0.0
                }
            }
            Shape::Exp => {
                if t < 0.0 {
                    0.0
                } else {
                    let th = self.scale(tau);
                    (-t / th).exp() / th
                }
            }
            Shape::Erf => {
                let s = self.scale(tau);
                (-(t - 8.0 * s).powi(2) / (2.0 * s * s)).exp() / (s * (2.0 * PI).sqrt())
            }
        }
    }

    /// `|s^'(Omega)|`, the closed form (the transform of `s'`).
    pub fn sprime_abs(self, omega: f64, tau: f64) -> f64 {
        let tau = if plant(23) && self == Shape::Lin { tau / 0.8 } else { tau };
        match self {
            Shape::Lin => sinc(omega * tau / 2.0).abs(),
            Shape::Sin2 => {
                let d = 1.0 - (omega * tau / PI).powi(2);
                if d.abs() < 1e-9 {
                    PI / 4.0
                } else {
                    ((omega * tau / 2.0).cos() / d).abs()
                }
            }
            Shape::Exp => {
                let th = self.scale(tau);
                1.0 / (1.0 + (omega * th).powi(2)).sqrt()
            }
            Shape::Erf => {
                let s = self.scale(tau);
                (-(omega * s).powi(2) / 2.0).exp()
            }
        }
    }
}

pub fn sinc(x: f64) -> f64 {
    if x.abs() < 1e-8 {
        1.0 - x * x / 6.0
    } else {
        x.sin() / x
    }
}

/// `erf`, to a few ulp. Below `|x| = 0.5` the Maclaurin series (its alternating terms cancel by at most `e^{x^2} < 1.3`). From `0.5` up,
/// `erf = 1 - erfc` with `erfc(x) = e^{-x^2} / (sqrt(pi) (x + 1/2/(x + 1/(x + 3/2/(x + ...)))))`, Laplace's continued fraction run backward
/// from at least twice the terms past which more change nothing at the smallest `x` of each range (1000 at 0.5, 200 at 1, 60 at 2); `e^{-x^2}` takes the rounding of `x^2` back through
/// `e^{-(h + l)} = e^{-h} (1 - l)`, `l = fma(x, x, -h)`. (Instrument fix, not an amendment: the earlier version ran the Maclaurin series up
/// to `|x| < 3`, where the cancellation (up to `e^{9}`) cost up to 279 ulp, `3.1e-14`, at `x = 3`.)
pub fn erf(x: f64) -> f64 {
    let ax = x.abs();
    let r = if ax < 0.5 {
        // Maclaurin series, the terms after the first summed smallest first
        let mut term = ax;
        let x2 = ax * ax;
        let mut adds = Vec::with_capacity(24);
        for n in 1..200 {
            term *= -x2 / n as f64;
            let add = term / (2 * n + 1) as f64;
            adds.push(add);
            if add.abs() < 1e-18 {
                break;
            }
        }
        let tail: f64 = adds.iter().rev().sum();
        std::f64::consts::FRAC_2_SQRT_PI * (ax + tail)
    } else {
        1.0 - erfc_pos(ax)
    };
    if x < 0.0 {
        -r
    } else {
        r
    }
}

/// `erfc(x)` for `x >= 0.5` (see `erf`).
pub fn erfc_pos(ax: f64) -> f64 {
    let terms = if ax < 1.0 {
        2000
    } else if ax < 2.0 {
        400
    } else {
        100
    };
    let mut f = 0.0f64;
    for k in (1..terms).rev() {
        f = (k as f64 / 2.0) / (ax + f);
    }
    let h = ax * ax;
    let l = ax.mul_add(ax, -h);
    (-h).exp() * (1.0 - l) * (0.5 * std::f64::consts::FRAC_2_SQRT_PI) / (ax + f)
}

/// Gauss-Legendre nodes and weights on `[-1, 1]`, `n` points.
pub fn gauss_legendre(n: usize) -> Vec<(f64, f64)> {
    let mut out = Vec::new();
    for i in 0..n {
        let mut x = (PI * (i as f64 + 0.75) / (n as f64 + 0.5)).cos();
        for _ in 0..100 {
            let (mut p0, mut p1) = (1.0f64, x);
            for k in 2..=n {
                let p2 = ((2 * k - 1) as f64 * x * p1 - (k - 1) as f64 * p0) / k as f64;
                p0 = p1;
                p1 = p2;
            }
            let dp = n as f64 * (x * p1 - p0) / (x * x - 1.0);
            let dx = p1 / dp;
            x -= dx;
            if dx.abs() < 1e-16 {
                break;
            }
        }
        let (mut p0, mut p1) = (1.0f64, x);
        for k in 2..=n {
            let p2 = ((2 * k - 1) as f64 * x * p1 - (k - 1) as f64 * p0) / k as f64;
            p0 = p1;
            p1 = p2;
        }
        let dp = n as f64 * (x * p1 - p0) / (x * x - 1.0);
        out.push((x, 2.0 / ((1.0 - x * x) * dp * dp)));
    }
    out
}

/// The Fourier integral `|int s'(t) e^{i Omega t} dt|` by composite Gauss-Legendre on `[0, duration]` (`panels` panels of 12 points).
pub fn sprime_numeric(shape: Shape, omega: f64, tau: f64, panels: usize) -> f64 {
    let gl = gauss_legendre(12);
    let dur = shape.duration(tau);
    let (mut re, mut im) = (0.0, 0.0);
    for p in 0..panels {
        let (a, b) = (dur * p as f64 / panels as f64, dur * (p + 1) as f64 / panels as f64);
        for &(x, w) in &gl {
            let t = 0.5 * (a + b) + 0.5 * (b - a) * x;
            let f = shape.sp(t, tau) * 0.5 * (b - a) * w;
            re += f * (omega * t).cos();
            im += f * (omega * t).sin();
        }
    }
    (re * re + im * im).sqrt()
}

/// The continuum law `rho = |s^'(Omega)|^2`.
pub fn rho_cont(shape: Shape, omega: f64, tau: f64) -> f64 {
    shape.sprime_abs(omega, tau).powi(2)
}

// ------------------------------------------------------------------------------------------------------------------------------
// the exact product
// ------------------------------------------------------------------------------------------------------------------------------

/// The strengths of the beats of a ramp of rise time `tau` to `eps`: beat `t` carries `eps s(t + 1)` (plant 27: `s(t - 1)`); `tau = 0` is
/// the sudden step (no beats).
pub fn schedule(shape: Shape, tau: f64, eps: f64) -> Vec<f64> {
    if tau <= 0.0 {
        return Vec::new();
    }
    let nb = shape.duration(tau).ceil() as usize;
    (0..nb)
        .map(|t| {
            let ts = if plant(27) { t as f64 - 1.0 } else { t as f64 + 1.0 };
            eps * shape.s(ts, tau)
        })
        .collect()
}

/// The weight in `u_-(k; eps)` after the beats `lams`, the state starting as the undriven `u_+` (`tau = 0`: the sudden overlap).
pub fn weight_after(k: [f64; 3], a: usize, eps: f64, lams: &[f64]) -> f64 {
    let mut psi = eig_plus(beat_driven(k, a, 0.0, Fault::NONE));
    for &l in lams {
        let b = mat_of_q(beat_driven(k, a, l, Fault::NONE));
        psi = m2apply(&b, psi);
    }
    let up = eig_plus(beat_driven(k, a, eps, Fault::NONE));
    cnorm2(vdot(perp(up), psi))
}

/// `R(tau; eps)` of the shape, per-beat drive.
pub fn ramp_r(k: [f64; 3], a: usize, shape: Shape, tau: f64, eps: f64) -> f64 {
    weight_after(k, a, eps, &schedule(shape, tau, eps))
}

/// The per-sub-step drive (15 per beat): sub-step `s` of beat `t` carries `eps S((t + (s + 1)/15)/ tau)` with the LIN `S`; `tau` in beats (it
/// may be below one: then every sub-step after the first `tau` beats carries `eps`). The drive extra is the sub-step's own extra rotation.
pub fn ramp_r_substep(k: [f64; 3], a: usize, eps: f64, tau: f64) -> f64 {
    let nb = tau.ceil().max(1.0) as usize;
    let mut psi = eig_plus(beat_driven(k, a, 0.0, Fault::NONE));
    for t in 0..nb {
        let mut acc: Q = [1.0, 0.0, 0.0, 0.0];
        for s in 0..15 {
            let (ax, z) = SUBS[s];
            let time = t as f64 + (s as f64 + 1.0) / 15.0;
            let lam = eps * (time / tau).clamp(0.0, 1.0);
            let f = if ax == a { 1.0 + lam } else { 1.0 };
            acc = mul(rot(ax, f * z / 2.0 * k[ax]), acc);
        }
        psi = m2apply(&mat_of_q(acc), psi);
    }
    let up = eig_plus(beat_driven(k, a, eps, Fault::NONE));
    cnorm2(vdot(perp(up), psi))
}

/// `|A| = |k_a <u_-|d_a u_+>|` (the first-order sudden amplitude per unit `eps`).
pub fn a_abs(k: [f64; 3], a: usize) -> f64 {
    r_k_lowest(k, a, 1.0).sqrt()
}

/// The first-order law `F(tau) = sum_t Delta s_t e^{i Omega t}` with `Delta s_t = s(t + 1) - s(t)` over the beats of the ramp; returns `|F|`.
/// Plant 21: the curve is `|F|` rather than `|F|^2` (applied by the caller through `rho1`).
pub fn f_abs(shape: Shape, tau: f64, omega_gap: f64) -> f64 {
    if tau <= 0.0 {
        return 1.0;
    }
    let nb = shape.duration(tau).ceil() as usize;
    let (mut re, mut im) = (0.0, 0.0);
    for t in 0..nb {
        let ds = shape.s(t as f64 + 1.0, tau) - shape.s(t as f64, tau);
        re += ds * (omega_gap * t as f64).cos();
        im += ds * (omega_gap * t as f64).sin();
    }
    (re * re + im * im).sqrt()
}

pub fn rho1(shape: Shape, tau: f64, omega_gap: f64) -> f64 {
    let f = f_abs(shape, tau, omega_gap);
    if plant(21) {
        f
    } else {
        f * f
    }
}

/// The closed form of the per-beat first-order law (LIN, EXP), and plant 22: the continuum law used for the per-beat drive.
pub fn rho1_closed(shape: Shape, tau: f64, omega_gap: f64) -> Option<f64> {
    if plant(22) {
        return Some(rho_cont(shape, omega_gap, tau));
    }
    match shape {
        Shape::Lin => {
            let n = tau;
            Some((omega_gap * n / 2.0).sin().powi(2) / (n * n * (omega_gap / 2.0).sin().powi(2)))
        }
        Shape::Exp => {
            let th = shape.scale(tau);
            let al = (-1.0 / th).exp();
            Some((1.0 - al).powi(2) / (1.0 - 2.0 * al * omega_gap.cos() + al * al))
        }
        _ => None,
    }
}

/// `omega` (undriven, `[0, pi]`) of the beat at `k` and the gap `Omega = 2 omega`.
pub fn gap_of(k: [f64; 3]) -> f64 {
    2.0 * omega_of(beat(true, k))
}

/// `M2`: the bound on the second-order Dyson term per unit `eps^2`, read as `max_{lambda in {-eps, 0, eps}} ||d^2_lambda P(lambda)||_F +
/// max ||d_lambda P||_F^2` (central differences with step `1e-3`, `P` the driven beat matrix).
pub fn m2_bound(k: [f64; 3], a: usize, eps: f64) -> f64 {
    let h = 1e-3;
    let p = |l: f64| mat_of_q(beat_driven(k, a, l, Fault::NONE));
    let fro = |m: &M2| -> f64 { (0..2).map(|i| (0..2).map(|j| cnorm2(m[i][j])).sum::<f64>()).sum::<f64>().sqrt() };
    let mut d1 = 0.0f64;
    let mut d2 = 0.0f64;
    for &l in &[-eps, 0.0, eps] {
        let (pp, pm, p0) = (p(l + h), p(l - h), p(l));
        let mut a1 = M2_ZERO;
        let mut a2 = M2_ZERO;
        for i in 0..2 {
            for j in 0..2 {
                a1[i][j] = ((pp[i][j].0 - pm[i][j].0) / (2.0 * h), (pp[i][j].1 - pm[i][j].1) / (2.0 * h));
                a2[i][j] = ((pp[i][j].0 - 2.0 * p0[i][j].0 + pm[i][j].0) / (h * h), (pp[i][j].1 - 2.0 * p0[i][j].1 + pm[i][j].1) / (h * h));
            }
        }
        d1 = d1.max(fro(&a1));
        d2 = d2.max(fro(&a2));
    }
    d2 + d1 * d1
}

// ------------------------------------------------------------------------------------------------------------------------------
// Floquet vertices (A12)
// ------------------------------------------------------------------------------------------------------------------------------

/// The vertex weights `y_s = Y_s/Y_tot` of the 15 sub-steps (zero off the drive axis), `Y_s = <u_-| W_s^+ (-i theta_s sigma_a) W_s |u_+>`, with
/// `sum_s y_s = 1`, and `a_m = sum_s y_s e^{i (Omega + 2 pi m) tau_s}/sum_s y_s e^{i Omega tau_s}`, `tau_s = (s + 1)/15` (reading in the notes).
pub fn floquet_harmonics(k: [f64; 3], a: usize, ms: &[i32]) -> Vec<(i32, C)> {
    let q0 = beat(true, k);
    let up = eig_plus(q0);
    let um = perp(up);
    let om = omega_of(q0);
    let gap = 2.0 * om;
    let (mut pp, mut pm) = (up, um);
    let mut ys = [(0.0, 0.0); 15];
    for s in 0..15 {
        let (ax, z) = SUBS[s];
        let m = rot_mat(ax, z / 2.0 * k[ax]);
        pp = m2apply(&m, pp);
        pm = m2apply(&m, pm);
        if ax == a {
            let th = z / 2.0 * k[a];
            let w = m2apply(&sig(a), pp);
            let w = [cmul((0.0, -th), w[0]), cmul((0.0, -th), w[1])];
            ys[s] = vdot(pm, w);
        }
    }
    let tot = ys.iter().fold((0.0, 0.0), |s, y| cadd(s, *y));
    let mut y = [(0.0, 0.0); 15];
    for s in 0..15 {
        y[s] = cdiv(ys[s], tot);
    }
    let sum_with = |w: f64| -> C {
        let mut s = (0.0, 0.0);
        for i in 0..15 {
            let ph = w * (i as f64 + 1.0) / 15.0;
            s = cadd(s, cmul(y[i], (ph.cos(), ph.sin())));
        }
        s
    };
    let den = sum_with(gap);
    ms.iter().map(|&m| (m, cdiv(sum_with(gap + 2.0 * PI * m as f64), den))).collect()
}

/// The sideband bound `sum_{m != 0} |a_m| |s^'(Omega + 2 pi m)|/|s^'(Omega)|` for `m` in `-3 ..= 3`.
pub fn sideband_bound(shape: Shape, tau: f64, k: [f64; 3], a: usize) -> f64 {
    let gap = gap_of(k);
    let base = shape.sprime_abs(gap, tau);
    if base < 1e-300 {
        return f64::INFINITY;
    }
    let hs = floquet_harmonics(k, a, &[-3, -2, -1, 1, 2, 3]);
    hs.iter().map(|(m, am)| cnorm2(*am).sqrt() * shape.sprime_abs(gap + 2.0 * PI * *m as f64, tau)).sum::<f64>() / base
}

// ------------------------------------------------------------------------------------------------------------------------------
// the long-wave patterns and the textbook
// ------------------------------------------------------------------------------------------------------------------------------

/// The continuum-regime momenta `kappa n^` of section 13.
pub fn longwave_patterns() -> Vec<([f64; 3], f64)> {
    let dirs = [[0.8f64, 0.6, 0.0], [0.6, 0.64, 0.48], [0.2, 0.3, 0.9330]];
    let mut out = Vec::new();
    for &kappa in &[0.02, 0.04] {
        for d in &dirs {
            let nrm = (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]).sqrt();
            out.push(([kappa * d[0] / nrm, kappa * d[1] / nrm, kappa * d[2] / nrm], kappa));
        }
    }
    out
}

/// Which index law the textbook follows: M1 `n = 1/(1 + delta s)`, M2 the exact chirp `n(t) = omega_0/omega_walk(t)` (the walk's quasi-energy at
/// the drive `eps s(t)`).
#[derive(Clone, Copy, Debug)]
pub enum Match {
    M1(f64),
    M2 { k: [f64; 3], a: usize, eps: f64 },
}

/// The index at the dimensionless drive fraction `s`. Plant 28: the strength mirrored in sign (`1 + delta s`).
pub fn index_at(m: Match, s: f64) -> f64 {
    match m {
        Match::M1(d) => {
            if plant(28) {
                1.0 + d * s
            } else {
                1.0 / (1.0 + d * s)
            }
        }
        Match::M2 { k, a, eps } => {
            let w0 = omega_of(beat(true, k));
            let w = omega_of(beat_driven(k, a, eps * s, Fault::NONE));
            w0 / w
        }
    }
}

/// The matching of D and B at `n_1 -> n_2` (`rho = n_2/n_1`): `d_+' = [(1 + rho) d_+ + (1 - rho) d_-]/2`, `d_-' = [(1 - rho) d_+ + (1 + rho) d_-]/2`.
/// Plant 24: E and B continuous instead (`d_+' + d_-' = (d_+ + d_-)/rho^2`, `d_+' - d_-' = rho (d_+ - d_-)`).
pub fn match_step(rho: f64, dp: C, dm: C) -> (C, C) {
    if plant(24) {
        let s = cscale(cadd(dp, dm), 1.0 / (rho * rho));
        let d = cscale(csub(dp, dm), rho);
        return (cscale(cadd(s, d), 0.5), cscale(csub(s, d), 0.5));
    }
    (cscale(cadd(cscale(dp, 1.0 + rho), cscale(dm, 1.0 - rho)), 0.5), cscale(cadd(cscale(dp, 1.0 - rho), cscale(dm, 1.0 + rho)), 0.5))
}

/// The reflected energy fraction of the sudden change `rho`: `(1 - rho)^2/(2 (1 + rho^2))` (the formula) and from `match_step`.
pub fn sudden_formula(rho: f64) -> f64 {
    (1.0 - rho).powi(2) / (2.0 * (1.0 + rho * rho))
}

pub fn sudden_from_step(rho: f64) -> f64 {
    let (dp, dm) = match_step(rho, (1.0, 0.0), (0.0, 0.0));
    cnorm2(dm) / (cnorm2(dp) + cnorm2(dm))
}

/// The textbook reflected fraction after a ramp of `ns` steps of the shape (`tau` beats; `tau = 0` is the sudden change), `omega_0` the
/// quasi-energy of the wave (rad per beat) with the index law `m`.
pub fn text_r(shape: Shape, tau: f64, m: Match, omega0: f64, ns: usize) -> f64 {
    let n_final = index_at(m, 1.0);
    if tau <= 0.0 {
        return sudden_from_step(n_final);
    }
    let dur = shape.duration(tau);
    let dt = dur / ns as f64;
    let (mut dp, mut dm) = ((1.0, 0.0), (0.0, 0.0));
    let mut n_prev = 1.0;
    for j in 0..ns {
        let tm = (j as f64 + 0.5) * dt;
        let nj = index_at(m, shape.s(tm, tau));
        let (a, b) = match_step(nj / n_prev, dp, dm);
        dp = a;
        dm = b;
        let ph = omega0 / nj * dt;
        dp = cmul((ph.cos(), -ph.sin()), dp);
        dm = cmul((ph.cos(), ph.sin()), dm);
        n_prev = nj;
    }
    let (a, b) = match_step(n_final / n_prev, dp, dm);
    cnorm2(b) / (cnorm2(a) + cnorm2(b))
}

/// Richardson in the step: `(2 R(4096) - R(2048), |R(4096) - R(2048)|)`.
pub fn text_rich(shape: Shape, tau: f64, m: Match, omega0: f64) -> (f64, f64) {
    if tau <= 0.0 {
        let r = text_r(shape, tau, m, omega0, 1);
        return (r, 0.0);
    }
    let (r1, r2) = (text_r(shape, tau, m, omega0, 2048), text_r(shape, tau, m, omega0, 4096));
    (2.0 * r2 - r1, (r2 - r1).abs())
}

// ------------------------------------------------------------------------------------------------------------------------------
// helicity (A10)
// ------------------------------------------------------------------------------------------------------------------------------

/// The Bloch vector `<u|sigma|u>` of a spinor.
pub fn bloch(u: V2) -> [f64; 3] {
    let mut s = [0.0f64; 3];
    for ax in 0..3 {
        let w = m2apply(&sig(ax), u);
        s[ax] = vdot(u, w).0;
    }
    s
}

/// `(s_+ . s_-, v_+ + v_- (max abs), helicity of +, helicity of -)` of the beat driven on axis `a` at `lam`. Plant 25: the band `-` taken as
/// `u_+` of the other side (so `s_-` equals `s_+`).
pub fn hand_read(k: [f64; 3], a: usize, lam: f64) -> (f64, f64, f64, f64) {
    let up = dressed_eigvec(k, a, lam);
    let um = if plant(25) { up } else { perp(up) };
    let (sp, sm) = (bloch(up), bloch(um));
    let vp = band_velocity(k, a, lam, true);
    let vm = band_velocity(k, a, lam, false);
    let dotp = |x: [f64; 3], y: [f64; 3]| x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
    let nv = |v: [f64; 3]| dotp(v, v).sqrt().max(1e-300);
    let vsum = (0..3).map(|i| (vp[i] + vm[i]).abs()).fold(0.0, f64::max);
    (dotp(sp, sm), vsum, dotp(sp, vp) / nv(vp), dotp(sm, vm) / nv(vm))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn closed_forms_match_numeric() {
        for sh in SHAPES {
            for &om in &[0.3, 1.7, 5.0, 12.0] {
                let c = sh.sprime_abs(om, 1.0);
                let n = sprime_numeric(sh, om, 1.0, 64);
                assert!((c - n).abs() < 1e-8, "{:?} {} {} {}", sh, om, c, n);
            }
        }
    }

    #[test]
    fn textbook_sudden() {
        for &r in &[0.3, 0.6, 1.7, 2.5] {
            assert!((sudden_formula(r) - sudden_from_step(r)).abs() < 1e-14);
        }
        // symmetric under rho -> 1/rho
        assert!((sudden_formula(1.6666666666666667) - sudden_formula(0.6)).abs() < 1e-14);
    }

    #[test]
    fn erf_values() {
        assert!((erf(0.5) - 0.5204998778130465).abs() < 1e-14);
        assert!((erf(3.5) - 0.9999992569016276).abs() < 1e-14);
    }

    /// `erf` against reference values computed to 100 digits (the Maclaurin series in `bc -l` at scale 100), at dyadic points (exact in
    /// binary), within 2 ulp of the reference, and odd.
    #[test]
    fn erf_ulp() {
        let refs: &[(f64, &str)] = &[
            (0.125, "0.140316204801333817393029446521"),
            (0.25, "0.276326390168236932985068267764"),
            (0.375, "0.404116909434822298323825085919"),
            (0.4375, "0.463898135749932973018661233918"),
            (0.5, "0.520499877813046537682746653891"),
            (0.75, "0.711155633653515131598937834591"),
            (1.0, "0.842700792949714869341220635082"),
            (1.25, "0.922900128256458230136523481197"),
            (1.5, "0.966105146475310727066976261645"),
            (1.875, "0.991990057670119970296463059691"),
            (2.0, "0.995322265018952734162069256367"),
            (2.5, "0.999593047982555041060435784260"),
            (2.75, "0.999899378077880363163095608024"),
            (2.875, "0.999952145160256226587002660303"),
            (2.96875, "0.999973124768752641525536360197"),
            (2.9990234375, "0.999977773114550837438198234759"),
            (3.0, "0.999977909503001414558627223870"),
            (3.03125, "0.999981876307993096328591125042"),
            (3.5, "0.999999256901627658587254476316"),
            (4.0, "0.999999984582742099719981147840"),
            (5.0, "0.999999999998462540205571965149"),
            (5.5, "0.999999999999992642152082025601"),
        ];
        for &(x, s) in refs {
            let r: f64 = s.parse().unwrap();
            let ulp = f64::from_bits(r.to_bits() + 1) - r;
            let e = erf(x);
            assert!((e - r).abs() <= 2.0 * ulp, "x {} erf {:e} ref {:e} ({} ulp)", x, e, r, (e - r) / ulp);
            assert_eq!(erf(-x), -e);
        }
    }

    /// One read of A12's first-order law against the exact product, LIN, per-beat drive, the first-order law scaled by `scale` (1 is the
    /// law; the plant is `1.02` or `0.98`). Returns the residual `|sqrt(R) - scale eps |A| |F||` at `eps` and its order `p`, the exponent
    /// of the residual between `eps / 2` and `eps`.
    ///
    /// The law's own remainder is second order: `|sqrt(R) - eps |A| |F|| = C(tau) eps^2 (1 + O(eps))`. At `tau = 1` (one beat, the sudden
    /// overlap `|<u_-(eps)|u_+(0)>|`) `C(1)` is the curvature of the eigenvector path, A11's first-order correction `-eps v_a^2` relative,
    /// `C(1) = |A| v_a^2` at long wave. An error in the law itself, `scale != 1`, leaves a first-order residual `|scale - 1| eps |A| |F|`.
    /// `p = 2 + log2(C(eps) / C(eps / 2))` and `p = 1` are the two cases; the bar is their midpoint `3/2`, which correct code crosses only if
    /// `C` falls by `1 - 2^{-1/2} = 29 %` between `eps / 2` and `eps`. (The example `drift2_first_order_remainder` reads `C` over
    /// `eps = 0.001 .. 0.032`: at this pattern it moves by at most 15 % per doubling, at `tau = 9`.)
    fn first_order_read(k: [f64; 3], a: usize, tau: f64, eps: f64, scale: f64) -> (f64, f64) {
        let om = gap_of(k);
        let res = |e: f64| (ramp_r(k, a, Shape::Lin, tau, e).sqrt() - scale * e * a_abs(k, a) * f_abs(Shape::Lin, tau, om)).abs();
        let (r1, r2) = (res(eps), res(eps / 2.0));
        (r1, (r1 / r2).log2())
    }

    /// The first-order ramp law (A12) leaves a second-order remainder against the exact product, at a pattern off the held set.
    #[test]
    fn first_order_matches_exact() {
        let k = [0.31, 0.12, -0.22];
        let eps = 0.0125;
        for tau in [1.0f64, 4.0, 9.0] {
            let (res, p) = first_order_read(k, 0, tau, eps, 1.0);
            assert!(p > 1.5, "tau {} residual {:e} order {}", tau, res, p);
        }
    }

    /// Plant: the first-order law off by 2 % either way. The read convicts it at every `tau`.
    #[test]
    fn first_order_plant_convicted() {
        let k = [0.31, 0.12, -0.22];
        let eps = 0.0125;
        for scale in [1.02, 0.98] {
            for tau in [1.0f64, 4.0, 9.0] {
                let (res, p) = first_order_read(k, 0, tau, eps, scale);
                assert!(p <= 1.5, "plant {} not convicted at tau {}: residual {:e} order {}", scale, tau, res, p);
            }
        }
    }
}
