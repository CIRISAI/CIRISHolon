//! The strong-washout limit of the order coefficient. Measured: `c` rises from `0.2946` (washout 8) to `0.3490` (washout 46) on the
//! fixed-count ladder. Campaign: derive `c` at infinite washout in closed form and compare with `3/8`.
//! Stake `conformance/unify/ORDER_LIMIT1_STAKE.md`; results `conformance/unify/ORDER_LIMIT1_RESULTS.md`.
//!
//! # The derivation in one page
//!
//! The walk of `holon-baryo` is linear in the state `(A, B, X) = (N_pp, N_qq, N_pq)`. In its continuum limit, with `s2 = 2 sqrt(p (1-p))`,
//! `c2 = 2p - 1` and the flavour coherence `o = (s2/2)(A - B) + c2 X`:
//!
//! ```text
//!   A' = g - W A - kappa s2 o      B' = kappa s2 o      X' = -(W/2) X - kappa c2 o
//! ```
//!
//! 1. **The source is the washout.** `g = D (N_N - N_eq)` and `-N_eq' = z^2 K1 / 2`, `W = K z^3 K1 / 4`, so `g = W a` with
//!    `a(z) = 2 / (K z)` up to the heavy neutrino's lag (relative size `1/(K z)`, exponentially small in the freeze-out position).
//! 2. **The unread yield is the plateau value.** At `kappa = 0`, `A = a` while the washout is strong, `Tr0 = <a>_rho = 2 / (K zbar)`, with
//!    `rho(z) = W exp(-Int_z W)` the density of the freeze-out position (unit mass), `zbar = 2 / (K Tr0)` and `zf = <z>_rho`.
//! 3. **The reader moves the plateau into the unwashed direction.** In the strong-washout plateau `A` is quasi-static, so
//!    `B' = lambda (a - B)`, `lambda = kappa s2^2 / 2 = 2 kappa p (1-p)`: `B` collects the flux `lambda a` and decays at `lambda`.
//!    The coefficient `1/W` multiplies `kappa` in `A`, `X` and in the `c2` coupling and drops out here; what remains is
//!    `lambda a = 2 lambda / (K z)`, a flux per unit `ln z`, which does not fall with `z`.
//! 4. **First order in the reader across the freeze-out zone** (the Born step; every neglected term is second order in
//!    `kappa` times the zone): the final trace is `Tr = Tr0 + Int B' (1 - exp(-Int_z W)) dz = Tr0 + <B>_rho` (by parts).
//! 5. **The flux integrates to a logarithm of K.** `Int a dz = (2/K) ln (z / z_i)`, and the lower cutoff `z_i` is where the heavy
//!    neutrino and `A` relax: in `s = K^(1/3) z` the early system `d delta/ds = -s^2 delta/2 + s/2`, `dA/ds = s^2 delta/2 - s^2 A/4`
//!    is universal and gives `Int_0^S A ds = 2 ln S + C0` with `C0 = -1.2399` (a pure number). So the flux is
//!    `(2/K) (ln z + (1/3) ln K + C0/2)`: the logarithm of K is `(1/3) ln K`.
//! 6. **Result.** With `x = lambda zf` (proportional to `kappa`), `Lambda = ln zf + (1/3) ln K + C0/2 - gamma` and `r = zbar / zf`,
//!
//!    ```text
//!      Tr / Tr0 = F(x) = 1 + r x e^{-x} [ Lambda - ln x + Ei(x) ],     c = d ln F / d ln x = x F' / F
//!    ```
//!
//!    `p` enters only through `x = 2 p (1-p) kappa zf`, a rescaling of `kappa`, so `max c` does not depend on `p` at this order.
//!    For `Lambda -> infinity`, `c_max = 1 - 2 / sqrt(Lambda + gamma) + O(1 / Lambda)` and `Lambda ~ (1/3) ln K + ln ln K`,
//!    so **`c_inf = 1`** for every `p` in `(0, 1)`: reached only as `ln K -> infinity`.
//!
//! `plateau(k)` evaluates items 1 to 2 and the exact flux integral of item 5 by quadrature of the `kappa = 0` system with the exact
//! Bessel functions (`flux`); `lambda_closed` is the closed asymptotic form of item 6. Zero dependencies, std only.

/// Euler's constant.
pub const EULER_GAMMA: f64 = 0.5772156649015329;
/// The early-flux constant `C0 = lim_{S -> inf} ( Int_0^S A ds - 2 ln S )` of the universal early system (see [`early_constant`]).
pub const C0_EARLY: f64 = -1.2399;

/// The order coefficient's limit as the washout strength goes to infinity, maximised over the reader's rate: `1` for every
/// flavour mix `p` strictly between 0 and 1 (`NaN` at 0 and 1, where the reader has no weight). Not `3/8`.
pub fn c_limit(p: f64) -> f64 {
    if p > 0.0 && p < 1.0 {
        1.0
    } else {
        f64::NAN
    }
}

/// `exp(z) K_nu(z)` for `nu = 1, 2` and `z > 0`, from the integral representation `Int_0^inf exp(-z (cosh t - 1)) cosh(nu t) dt` (trapezoid).
fn bessel_k_scaled(nu: u32, z: f64) -> f64 {
    let h = 0.05;
    let mut sum = 0.5;
    let mut i = 1u32;
    loop {
        let t = h * (i as f64);
        let expo = -z * (t.cosh() - 1.0);
        let term = expo.exp() * ((nu as f64) * t).cosh();
        sum += term;
        if expo < -745.0 || (expo < -30.0 && term < 1e-30 * sum) || i > 200_000 {
            break;
        }
        i += 1;
    }
    sum * h
}

/// The `kappa = 0` problem of washout `K`, solved with the exact Bessel functions on a geometric grid.
#[derive(Clone, Copy, Debug)]
pub struct Plateau {
    /// The unread yield `Tr0 = Int g exp(-Int_z W) dz`.
    pub tr0: f64,
    /// `2 / (K Tr0)`: the freeze-out position as the source `2 / (K z)` weighs it.
    pub zbar: f64,
    /// `<z>_rho`, the mean freeze-out position.
    pub zf: f64,
    /// `K/2 Int A0 (1 - exp(-Int_z W)) dz`: the plateau flux in units of `2/K`, the logarithm of K with its constant.
    pub flux: f64,
    /// The same integral restricted to `z >= zf - 2` (the flux of the freeze-out zone alone: plant P1).
    pub flux_zone: f64,
}

/// Quadrature of the `kappa = 0` system `delta' = -D delta + z^2 K1/2`, `A' = D delta - W A` (with `D = K z K1/K2`, `W = K z^3 K1/4`),
/// the exponential integrator on a grid uniform in `ln z` from `0.02 K^(-1/3)` to a point far beyond the freeze-out.
pub fn plateau(k: f64) -> Plateau {
    plateau_with(k, 16_000)
}

/// [`plateau`] on `n` grid cells (the convergence test compares two `n`).
pub fn plateau_with(k: f64, n: usize) -> Plateau {
    let lk = k.ln();
    let z_lo = 0.02 * (-lk / 3.0).exp();
    let z_hi = lk.max(0.0) + 3.0 * (lk.max(0.0) + 10.0).ln() + 45.0;
    let dt = (z_hi / z_lo).ln() / (n as f64);
    let (mut zs, mut hs, mut ws, mut gs, mut as_) = (Vec::with_capacity(n), Vec::with_capacity(n), Vec::with_capacity(n), Vec::with_capacity(n), Vec::with_capacity(n));
    let (mut delta, mut a) = (0.0f64, 0.0f64);
    for i in 0..n {
        let z0 = z_lo * ((i as f64) * dt).exp();
        let z1 = z_lo * (((i + 1) as f64) * dt).exp();
        let zm = (z0 * z1).sqrt();
        let h = z1 - z0;
        let (k1, k2) = (bessel_k_scaled(1, zm), bessel_k_scaled(2, zm));
        let d = k * zm * k1 / k2;
        let w = 0.25 * k * zm.powi(3) * k1 * (-zm).exp();
        let f = 0.5 * zm * zm * k1 * (-zm).exp();
        let e = (-d * h).exp();
        let dn = delta * e + f * (1.0 - e) / d;
        let gint = f * h - (dn - delta);
        let wh = w * h;
        let (ew, mix) = ((-wh).exp(), if wh > 1e-12 { (1.0 - (-wh).exp()) / wh } else { 1.0 });
        let an = a * ew + gint * mix;
        zs.push(zm);
        hs.push(h);
        ws.push(w);
        gs.push(gint);
        as_.push(0.5 * (a + an));
        delta = dn;
        a = an;
    }
    // cw at the midpoint of each cell: the washout still to come
    let mut cw = vec![0.0; n];
    let mut acc = 0.0;
    for i in (0..n).rev() {
        cw[i] = acc + 0.5 * ws[i] * hs[i];
        acc += ws[i] * hs[i];
    }
    let (mut tr0, mut m0, mut m1, mut fl) = (0.0, 0.0, 0.0, 0.0);
    for i in 0..n {
        let surv = (-cw[i]).exp();
        tr0 += gs[i] * surv;
        let rho = ws[i] * surv * hs[i];
        m0 += rho;
        m1 += rho * zs[i];
        fl += as_[i] * (1.0 - surv) * hs[i];
    }
    let zf = m1 / m0;
    let mut flz = 0.0;
    for i in 0..n {
        if zs[i] >= zf - 2.0 {
            flz += as_[i] * (1.0 - (-cw[i]).exp()) * hs[i];
        }
    }
    Plateau { tr0, zbar: 2.0 / (k * tr0), zf, flux: 0.5 * k * fl, flux_zone: 0.5 * k * flz }
}

/// `Ei(x)` for `0 < x <= 12`, by the power series.
fn ei(x: f64) -> f64 {
    let (mut s, mut t) = (0.0, 1.0);
    for j in 1..400 {
        let jf = j as f64;
        t *= x / jf;
        s += t / jf;
        if t / jf < 1e-17 * s {
            break;
        }
    }
    EULER_GAMMA + x.ln() + s
}

/// The universal yield `F(x) = Tr/Tr0` at `x = lambda zf`.
pub fn yield_ratio(x: f64, lambda_big: f64, r: f64) -> f64 {
    1.0 + r * x * (-x).exp() * (lambda_big - x.ln() + ei(x))
}

/// `c = d ln F / d ln x`, analytically: `x F' = r x [ e^-x (1 - x) H + 1 - e^-x ]`, `H = Lambda - ln x + Ei(x)`.
pub fn c_of_x(x: f64, lambda_big: f64, r: f64) -> f64 {
    let h = lambda_big - x.ln() + ei(x);
    r * x * ((-x).exp() * (1.0 - x) * h + 1.0 - (-x).exp()) / yield_ratio(x, lambda_big, r)
}

/// The maximum over `x` of `c`: `(x*, c_max)`.
pub fn c_max_from(lambda_big: f64, r: f64) -> (f64, f64) {
    let (lo, hi, n) = ((1e-14f64).ln(), (6.0f64).ln(), 1600usize);
    let f = |l: f64| c_of_x(l.exp(), lambda_big, r);
    let mut bi = 0;
    let mut bv = f64::NEG_INFINITY;
    for i in 0..=n {
        let v = f(lo + (hi - lo) * (i as f64) / (n as f64));
        if v > bv {
            bv = v;
            bi = i;
        }
    }
    let step = (hi - lo) / (n as f64);
    let (mut a, mut b) = (lo + step * ((bi.max(1) - 1) as f64), lo + step * ((bi + 1).min(n) as f64));
    let g = 0.5 * (5.0f64.sqrt() - 1.0);
    for _ in 0..80 {
        let (c, d) = (b - g * (b - a), a + g * (b - a));
        if f(c) > f(d) {
            b = d;
        } else {
            a = c;
        }
    }
    let l = 0.5 * (a + b);
    (l.exp(), f(l))
}

/// The leading series of the maximum at large `Lambda`: `1 - 2 / sqrt(Lambda + gamma)` (next term `O(1/Lambda)`).
pub fn c_series(lambda_big: f64) -> f64 {
    1.0 - 2.0 / (lambda_big + EULER_GAMMA).sqrt()
}

/// `c_max(K)`, the order coefficient's maximum over the reader's rate, from the exact plateau flux (first order in the reader across the
/// freeze-out zone). `p` must lie in `(0, 1)` and does not enter: it rescales `kappa` ([`kappa_at_max`]).
pub fn c_max(k: f64, p: f64) -> f64 {
    assert!(p > 0.0 && p < 1.0);
    let m = plateau(k);
    c_max_from(m.flux - EULER_GAMMA, m.zbar / m.zf).1
}

/// The reader's rate at the maximum: `kappa = x* / (2 p (1 - p) zf)`.
pub fn kappa_at_max(k: f64, p: f64) -> f64 {
    assert!(p > 0.0 && p < 1.0);
    let m = plateau(k);
    let (x, _) = c_max_from(m.flux - EULER_GAMMA, m.zbar / m.zf);
    x / (2.0 * p * (1.0 - p) * m.zf)
}

/// Plant P1: the maximum with the plateau's logarithm removed (the flux of the freeze-out zone alone).
pub fn c_max_without_plateau(k: f64) -> f64 {
    let m = plateau(k);
    c_max_from(m.flux_zone - EULER_GAMMA, m.zbar / m.zf).1
}

/// Plant P2: the maximum over `kappa` when the flavour weight `lambda = w kappa` is given directly (`w = 2 p (1-p)` is the model's;
/// `w = 2` is the wrong one). A pure rescaling of `kappa`: the value must not move.
pub fn c_max_with_weight(k: f64, w: f64) -> f64 {
    let m = plateau(k);
    let (lam, r) = (m.flux - EULER_GAMMA, m.zbar / m.zf);
    let (lo, hi) = ((1e-5f64).ln(), (12.0 / (w * m.zf)).ln());
    let f = |lk: f64| c_of_x(w * lk.exp() * m.zf, lam, r);
    let mut best = f64::NEG_INFINITY;
    let n = 3000;
    let mut bi = 0;
    for i in 0..=n {
        let v = f(lo + (hi - lo) * (i as f64) / (n as f64));
        if v > best {
            best = v;
            bi = i;
        }
    }
    let step = (hi - lo) / (n as f64);
    let (mut a, mut b) = (lo + step * ((bi.max(1) - 1) as f64), lo + step * ((bi + 1).min(n) as f64));
    let g = 0.5 * (5.0f64.sqrt() - 1.0);
    for _ in 0..80 {
        let (c, d) = (b - g * (b - a), a + g * (b - a));
        if f(c) > f(d) {
            b = d;
        } else {
            a = c;
        }
    }
    f(0.5 * (a + b))
}

/// `C0` by integrating the universal early system `d delta/ds = -s^2 delta/2 + s/2`, `dA/ds = s^2 delta/2 - s^2 A/4`, `dI/ds = A`
/// (RK4) to `S = 12`: `C0 = I(S) - 2 ln S + 4 / S^3` (the tail of `A = 2/s + 12/s^4`).
pub fn early_constant() -> f64 {
    let smax = 12.0f64;
    let n = 240_000usize;
    let h = smax / (n as f64);
    let f = |s: f64, y: [f64; 3]| [-0.5 * s * s * y[0] + 0.5 * s, 0.5 * s * s * y[0] - 0.25 * s * s * y[1], y[1]];
    let (mut y, mut s) = ([0.0f64; 3], 0.0f64);
    for _ in 0..n {
        let k1 = f(s, y);
        let k2 = f(s + 0.5 * h, [y[0] + 0.5 * h * k1[0], y[1] + 0.5 * h * k1[1], y[2] + 0.5 * h * k1[2]]);
        let k3 = f(s + 0.5 * h, [y[0] + 0.5 * h * k2[0], y[1] + 0.5 * h * k2[1], y[2] + 0.5 * h * k2[2]]);
        let k4 = f(s + h, [y[0] + h * k3[0], y[1] + h * k3[1], y[2] + h * k3[2]]);
        for j in 0..3 {
            y[j] += h / 6.0 * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
        }
        s += h;
    }
    y[2] - 2.0 * smax.ln() + 4.0 / smax.powi(3)
}

/// The freeze-out position `z_B` with `W(z_B) = 1` at large `z`: `(K/4) sqrt(pi/2) z^(5/2) e^-z (1 + 3/(8z)) = 1`, by fixed-point iteration.
fn zb_asym_ln(lk: f64) -> f64 {
    let c1 = lk + (0.25 * (std::f64::consts::PI / 2.0).sqrt()).ln();
    let mut z = c1.max(2.0) + 2.5 * c1.max(2.0).ln();
    for _ in 0..200 {
        z = c1 + 2.5 * z.ln() + (1.0 + 3.0 / (8.0 * z)).ln();
    }
    z
}

/// The closed asymptotic `Lambda(K) = ln (z_B + gamma) + (1/3) ln K + C0/2 - gamma`, no quadrature (valid for any `K` the float holds).
pub fn lambda_closed(k: f64) -> f64 {
    lambda_closed_ln(k.ln())
}

/// [`lambda_closed`] as a function of `ln K`, for `K` beyond the float range.
pub fn lambda_closed_ln(lk: f64) -> f64 {
    (zb_asym_ln(lk) + EULER_GAMMA).ln() + lk / 3.0 + C0_EARLY / 2.0 - EULER_GAMMA
}

/// `c_max` from the closed asymptotic `Lambda` with `r = 1`.
pub fn c_max_closed(k: f64) -> f64 {
    c_max_from(lambda_closed(k), 1.0).1
}

/// `ln K` at which the closed-form `c_max` reaches `target` (bisection; `target < 1`).
pub fn ln_k_crossing_closed(target: f64) -> f64 {
    let (mut lo, mut hi) = (2.0f64, 1.0e7f64);
    for _ in 0..200 {
        let mid = 0.5 * (lo + hi);
        if c_max_from(lambda_closed_ln(mid), 1.0).1 < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    0.5 * (lo + hi)
}

/// The `K` at which `c_max` first reaches `target`, by bisection in `ln K` on the quadrature (`target` below `c_max(1e12)`; beyond that
/// use [`ln_k_crossing_closed`]).
pub fn k_crossing(target: f64) -> f64 {
    let c = |lk: f64| {
        let k = lk.exp();
        c_max(k, 0.5)
    };
    let (mut lo, mut hi) = ((8.0f64).ln(), (1.0e12f64).ln());
    for _ in 0..38 {
        let mid = 0.5 * (lo + hi);
        if c(mid) < target {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    (0.5 * (lo + hi)).exp()
}
