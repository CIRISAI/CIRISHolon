//! The three gauge couplings run to a scale.
//!
//! One loop: `1/alpha_i(mu) = 1/alpha_i(M_Z) - (b_i / 2 pi) ln(mu / M_Z)`, with the hypercharge in
//! the unified normalisation `alpha_1 = (5/3) alpha_Y`. Two loops and thresholds are this module's
//! campaign (`CAMPAIGNS.md`): do the three meet inside the frame's epoch range?

use crate::{finite, units::*, Refuse, R};

/// One-loop coefficients `(b_1, b_2, b_3)`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Beta(pub [f64; 3]);

/// The Standard Model alone.
pub const SM: Beta = Beta([41.0 / 10.0, -19.0 / 6.0, -7.0]);
/// The minimal supersymmetric content.
pub const MSSM: Beta = Beta([33.0 / 5.0, 1.0, -3.0]);

/// `1/alpha_i` at `M_Z` in the unified normalisation, from the measured inputs of [`crate::units`].
pub fn inverse_couplings_at_mz() -> [f64; 3] {
    let c2 = 1.0 - SIN2_THETA_W_MZ;
    [0.6 * c2 * ALPHA_EM_INV_MZ, SIN2_THETA_W_MZ * ALPHA_EM_INV_MZ, 1.0 / ALPHA_S_MZ]
}

/// Run `1/alpha_i` from `mu0` to `mu` (GeV) at one loop with coefficients `b`.
pub fn run_one_loop(inv: [f64; 3], b: Beta, mu0: f64, mu: f64) -> R<[f64; 3]> {
    if !(mu0 > 0.0 && mu > 0.0) {
        return Err(Refuse::OutOfRange("scales must be positive"));
    }
    let t = finite((mu / mu0).ln(), "ln(mu/mu0)")? / (2.0 * std::f64::consts::PI);
    Ok([inv[0] - b.0[0] * t, inv[1] - b.0[1] * t, inv[2] - b.0[2] * t])
}

/// `1/alpha_i(mu)` with the Standard Model below `m_susy` and the supersymmetric content above it.
pub fn run_with_threshold(m_susy: f64, mu: f64) -> R<[f64; 3]> {
    let at_mz = inverse_couplings_at_mz();
    if mu <= m_susy {
        return run_one_loop(at_mz, SM, M_Z_GEV, mu);
    }
    let at_s = run_one_loop(at_mz, SM, M_Z_GEV, m_susy)?;
    run_one_loop(at_s, MSSM, m_susy, mu)
}

/// The scale (GeV) at which couplings `i` and `j` cross, running from `mu0` with coefficients `b`.
pub fn crossing(inv: [f64; 3], b: Beta, mu0: f64, i: usize, j: usize) -> R<f64> {
    if i > 2 || j > 2 || i == j {
        return Err(Refuse::OutOfRange("i and j are two different couplings of 0, 1, 2"));
    }
    let db = b.0[i] - b.0[j];
    if db == 0.0 {
        return Err(Refuse::OutOfRange("equal coefficients never cross"));
    }
    let t = (inv[i] - inv[j]) / db;
    finite(mu0 * (2.0 * std::f64::consts::PI * t).exp(), "crossing scale")
}

/// Largest minus smallest of three inverse couplings.
pub fn spread(inv: [f64; 3]) -> f64 {
    let hi = inv.iter().cloned().fold(f64::MIN, f64::max);
    let lo = inv.iter().cloned().fold(f64::MAX, f64::min);
    hi - lo
}

// ======================= two loops, thresholds, the unification scale (RUNNING1) =======================
//
// `conformance/unify/RUNNING1_STAKE.md` fixes every input below with its source. The system is
// `d(1/alpha_i)/d ln mu = -b_i/(2 pi) - (1/(8 pi^2)) sum_j b_ij alpha_j + (1/(32 pi^3)) sum_k c_ik y_k^2`
// with one-loop Yukawa running for the third family.

use std::f64::consts::PI;

/// One content's coefficients: one-loop `b`, two-loop gauge `bij`, Yukawa `c` (columns top, bottom, tau).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Coeffs {
    pub b: [f64; 3],
    pub bij: [[f64; 3]; 3],
    pub c: [[f64; 3]; 3],
}

/// Standard Model: Machacek-Vaughn (Langacker-Polonsky Table 3; Buttazzo et al. App. B for `c`).
pub const SM_2L: Coeffs = Coeffs {
    b: [41.0 / 10.0, -19.0 / 6.0, -7.0],
    bij: [[199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0], [9.0 / 10.0, 35.0 / 6.0, 12.0], [11.0 / 10.0, 9.0 / 2.0, -26.0]],
    c: [[17.0 / 10.0, 1.0 / 2.0, 3.0 / 2.0], [3.0 / 2.0, 3.0 / 2.0, 1.0 / 2.0], [2.0, 2.0, 0.0]],
};

/// Minimal supersymmetric content: Martin-Vaughn, Phys. Rev. D50, 2282, Eqs. 4.4 and 4.5.
pub const MSSM_2L: Coeffs = Coeffs {
    b: [33.0 / 5.0, 1.0, -3.0],
    bij: [[199.0 / 25.0, 27.0 / 5.0, 88.0 / 5.0], [9.0 / 5.0, 25.0, 24.0], [11.0 / 5.0, 9.0, 14.0]],
    c: [[26.0 / 5.0, 14.0 / 5.0, 18.0 / 5.0], [6.0, 6.0, 2.0], [4.0, 4.0, 0.0]],
};

/// The three inputs at `M_Z` (MS-bar).
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Inputs {
    pub inv_alpha_em: f64,
    pub sin2_theta_w: f64,
    pub alpha_s: f64,
}

impl Inputs {
    /// PDG 2024, as fixed by the stake.
    pub const PDG24: Inputs = Inputs {
        inv_alpha_em: PDG24_ALPHA_EM_INV_MZ,
        sin2_theta_w: PDG24_SIN2_THETA_W_MZ,
        alpha_s: PDG24_ALPHA_S_MZ,
    };
    /// `1/alpha_i(M_Z)` in the unified normalisation.
    pub fn inverse_couplings(&self) -> [f64; 3] {
        [0.6 * (1.0 - self.sin2_theta_w) * self.inv_alpha_em, self.sin2_theta_w * self.inv_alpha_em, 1.0 / self.alpha_s]
    }
}

/// The run's switches. `Config::stake(m_s)` is the staked configuration.
#[derive(Debug, Clone, PartialEq)]
pub struct Config {
    pub inputs: Inputs,
    /// Common superpartner scale, GeV (ignored when `supersymmetric` is false).
    pub m_susy: f64,
    pub supersymmetric: bool,
    pub tan_beta: f64,
    /// Two-loop gauge and Yukawa terms (false: one loop).
    pub two_loop: bool,
    /// Third-family Yukawa couplings: their running and their terms in the gauge equations.
    pub yukawa: bool,
    /// Multiplier on the top column of `c` (1 staked; 0.5 is the plant).
    pub top_term: f64,
    /// MS-bar to DR-bar conversion at `m_susy`.
    pub dr_conversion: bool,
    /// Exchange `b_1` and `b_2` (one-loop vector only): the plant.
    pub swap_b12: bool,
    /// Fixed RK4 step in `ln mu`.
    pub step: f64,
}

impl Config {
    /// The staked configuration: PDG 2024 inputs, tan beta 50, two loops, Yukawa terms, DR-bar at `m_s`.
    pub fn stake(m_s: f64) -> Config {
        Config {
            inputs: Inputs::PDG24,
            m_susy: m_s,
            supersymmetric: true,
            tan_beta: 50.0,
            two_loop: true,
            yukawa: true,
            top_term: 1.0,
            dr_conversion: true,
            swap_b12: false,
            step: 0.02,
        }
    }
    /// Gauge terms only, no Yukawa, no scheme conversion (the published reproductions).
    pub fn gauge_only(m_s: f64) -> Config {
        Config { yukawa: false, dr_conversion: false, ..Config::stake(m_s) }
    }
    /// The Standard Model alone (top Yukawa term, MS-bar).
    pub fn standard_model_alone() -> Config {
        Config { supersymmetric: false, dr_conversion: false, ..Config::stake(1.0e3) }
    }
}

/// The couplings: `1/alpha_i` and the third-family Yukawas `(y_t, y_b, y_tau)`.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct State {
    pub inv: [f64; 3],
    pub y: [f64; 3],
}

/// Where `alpha_1 = alpha_2`, the common `1/alpha`, and `D = 1/alpha_3 - 1/alpha_U` there.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Unification {
    pub m_u: f64,
    pub inv_u: f64,
    pub d: f64,
    pub state: State,
}

/// The five outcomes of the stake.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Outcome {
    Met,
    MissScaleLow,
    MissScaleHigh,
    MissMismatch,
    NoMeet,
}

/// The staked band on `|D|`: three sigma of `alpha_s` (0.194) plus the one-loop threshold spread over 1 to 10 TeV (0.497).
pub const D_BAND: f64 = 0.69;

/// The stake's verdict, on cell edges (an edge belongs to the band).
pub fn classify(u: Option<&Unification>) -> Outcome {
    match u {
        None => Outcome::NoMeet,
        Some(u) if u.m_u < EPOCH_GEV.0 => Outcome::MissScaleLow,
        Some(u) if u.m_u > EPOCH_GEV.1 => Outcome::MissScaleHigh,
        Some(u) if u.d.abs() <= D_BAND => Outcome::Met,
        Some(_) => Outcome::MissMismatch,
    }
}

/// Upper end of the search, GeV.
const T_MAX: f64 = 43.749_115_281_5; // ln(1e19)

fn gsq(inv: f64) -> f64 { 4.0 * PI / inv }

/// Right-hand side: `d(1/alpha_i)/dt` and `dy/dt`, `t = ln mu`.
fn deriv(s: &State, cfg: &Config, susy: bool) -> ([f64; 3], [f64; 3]) {
    let co = if susy { MSSM_2L } else { SM_2L };
    let mut b = co.b;
    if cfg.swap_b12 { b.swap(0, 1); }
    let mut dinv = [0.0; 3];
    for i in 0..3 {
        dinv[i] = -b[i] / (2.0 * PI);
        if cfg.two_loop {
            for j in 0..3 { dinv[i] -= co.bij[i][j] / s.inv[j] / (8.0 * PI * PI); }
            if cfg.yukawa {
                let mut yy = 0.0;
                for k in 0..3 {
                    let w = if k == 0 { cfg.top_term } else { 1.0 };
                    yy += w * co.c[i][k] * s.y[k] * s.y[k];
                }
                dinv[i] += yy / (32.0 * PI * PI * PI);
            }
        }
    }
    let mut dy = [0.0; 3];
    if cfg.yukawa {
        let (g1, g2, g3) = (gsq(s.inv[0]), gsq(s.inv[1]), gsq(s.inv[2]));
        let l = 16.0 * PI * PI;
        let (yt, yb, yl) = (s.y[0], s.y[1], s.y[2]);
        if susy {
            dy[0] = yt / l * (6.0 * yt * yt + yb * yb - 16.0 / 3.0 * g3 - 3.0 * g2 - 13.0 / 15.0 * g1);
            dy[1] = yb / l * (yt * yt + 6.0 * yb * yb + yl * yl - 16.0 / 3.0 * g3 - 3.0 * g2 - 7.0 / 15.0 * g1);
            dy[2] = yl / l * (3.0 * yb * yb + 4.0 * yl * yl - 3.0 * g2 - 9.0 / 5.0 * g1);
        } else {
            dy[0] = yt / l * (4.5 * yt * yt - 8.0 * g3 - 2.25 * g2 - 0.85 * g1);
        }
    }
    (dinv, dy)
}

fn add(s: &State, d: &([f64; 3], [f64; 3]), h: f64) -> State {
    let mut o = *s;
    for i in 0..3 { o.inv[i] += h * d.0[i]; o.y[i] += h * d.1[i]; }
    o
}

fn checked(s: State) -> R<State> {
    for i in 0..3 {
        finite(s.inv[i], "inverse coupling")?;
        finite(s.y[i], "Yukawa coupling")?;
        if s.inv[i] <= 0.0 { return Err(Refuse::NotFinite("gauge coupling at a pole")); }
        if s.y[i].abs() > 20.0 { return Err(Refuse::NotFinite("Yukawa coupling at a pole")); }
    }
    Ok(s)
}

/// One fourth-order Runge-Kutta step of size `h` in `ln mu`.
fn rk4(s: &State, cfg: &Config, susy: bool, h: f64) -> R<State> {
    let k1 = deriv(s, cfg, susy);
    let k2 = deriv(&add(s, &k1, h / 2.0), cfg, susy);
    let k3 = deriv(&add(s, &k2, h / 2.0), cfg, susy);
    let k4 = deriv(&add(s, &k3, h), cfg, susy);
    let mut o = *s;
    for i in 0..3 {
        o.inv[i] += h / 6.0 * (k1.0[i] + 2.0 * k2.0[i] + 2.0 * k3.0[i] + k4.0[i]);
        o.y[i] += h / 6.0 * (k1.1[i] + 2.0 * k2.1[i] + 2.0 * k3.1[i] + k4.1[i]);
    }
    checked(o)
}

fn steps(cfg: &Config, t0: f64, t1: f64) -> (usize, f64) {
    let n = (((t1 - t0).abs() / cfg.step).ceil() as usize).max(1);
    (n, (t1 - t0) / n as f64)
}

/// Integrate the content `susy` from `ln mu = t0` to `t1` (either direction) in equal steps of at most `cfg.step`.
pub fn advance(s: &State, cfg: &Config, susy: bool, t0: f64, t1: f64) -> R<State> {
    finite(t0, "t0")?;
    finite(t1, "t1")?;
    if t0 == t1 { return Ok(*s); }
    let (n, h) = steps(cfg, t0, t1);
    let mut st = *s;
    for _ in 0..n { st = rk4(&st, cfg, susy, h)?; }
    Ok(st)
}

/// The state at `M_Z`.
pub fn initial_state(cfg: &Config) -> State {
    State { inv: cfg.inputs.inverse_couplings(), y: [if cfg.yukawa { YT_SM_MZ } else { 0.0 }, 0.0, 0.0] }
}

/// The step at `m_susy`: MS-bar to DR-bar, and tree-level Yukawa matching at `tan beta`.
fn match_at_threshold(s: &State, cfg: &Config) -> State {
    let mut o = *s;
    if cfg.dr_conversion {
        for (i, c) in [0.0, 2.0, 3.0].iter().enumerate() { o.inv[i] -= c / (12.0 * PI); }
    }
    if cfg.yukawa {
        let beta = cfg.tan_beta.atan();
        o.y = [s.y[0] / beta.sin(), YB_SM_MZ / beta.cos(), YTAU_SM_MZ / beta.cos()];
    }
    o
}

fn check_scale(mu: f64) -> R<f64> {
    if !(mu > 0.0) { return Err(Refuse::OutOfRange("scale must be positive")); }
    finite(mu.ln(), "ln mu")
}

/// Run from `M_Z` to `mu` (GeV): the Standard Model stage below `m_susy`, the supersymmetric stage above.
pub fn run_two_loop(cfg: &Config, mu: f64) -> R<State> {
    let t = check_scale(mu)?;
    let t0 = M_Z_GEV.ln();
    let s0 = initial_state(cfg);
    if !cfg.supersymmetric {
        return advance(&s0, cfg, false, t0, t);
    }
    let ts = check_scale(cfg.m_susy)?.max(t0);
    if t <= ts {
        return advance(&s0, cfg, false, t0, t);
    }
    let at_s = match_at_threshold(&advance(&s0, cfg, false, t0, ts)?, cfg);
    advance(&at_s, cfg, true, ts, t)
}

/// `1/alpha_3 - (1/alpha_1 + 1/alpha_2)/2` at `mu`.
pub fn mismatch_at(cfg: &Config, mu: f64) -> R<f64> {
    let s = run_two_loop(cfg, mu)?;
    Ok(s.inv[2] - 0.5 * (s.inv[0] + s.inv[1]))
}

/// Scan one segment for the sign change of `1/alpha_1 - 1/alpha_2`; bisect on one RK4 step inside the bracket.
fn scan(s: &State, cfg: &Config, susy: bool, t0: f64, t1: f64) -> R<Result<(State, f64), State>> {
    if t0 >= t1 { return Ok(Err(*s)); }
    let (n, h) = steps(cfg, t0, t1);
    let mut st = *s;
    let mut t = t0;
    for _ in 0..n {
        let next = rk4(&st, cfg, susy, h)?;
        if (st.inv[0] - st.inv[1]) > 0.0 && (next.inv[0] - next.inv[1]) <= 0.0 {
            let (mut lo, mut hi) = (0.0, h);
            for _ in 0..80 {
                let mid = 0.5 * (lo + hi);
                let m = rk4(&st, cfg, susy, mid)?;
                if m.inv[0] - m.inv[1] > 0.0 { lo = mid } else { hi = mid }
            }
            let at = rk4(&st, cfg, susy, 0.5 * (lo + hi))?;
            return Ok(Ok((at, t + 0.5 * (lo + hi))));
        }
        st = next;
        t += h;
    }
    Ok(Err(st))
}

/// The first scale above `M_Z` at which `alpha_1 = alpha_2`, the common `1/alpha` and `D` there.
/// Refuses (`OutOfRange`) when they do not meet below `1e19` GeV.
pub fn unification_scale(cfg: &Config) -> R<Unification> {
    let t0 = M_Z_GEV.ln();
    let s0 = initial_state(cfg);
    let ts = if cfg.supersymmetric { check_scale(cfg.m_susy)?.max(t0) } else { T_MAX };
    let pole = |e: Refuse| match e {
        Refuse::NotFinite("gauge coupling at a pole") => Refuse::OutOfRange("a gauge coupling reaches a pole before alpha_1 = alpha_2"),
        other => other,
    };
    let mut found = scan(&s0, cfg, false, t0, ts.min(T_MAX)).map_err(pole)?;
    if let Err(at_s) = found {
        if cfg.supersymmetric && ts < T_MAX {
            let m = match_at_threshold(&at_s, cfg);
            found = scan(&m, cfg, true, ts, T_MAX).map_err(pole)?;
        } else {
            found = Err(at_s);
        }
    }
    match found {
        Ok((st, t)) => {
            let inv_u = 0.5 * (st.inv[0] + st.inv[1]);
            Ok(Unification { m_u: t.exp(), inv_u, d: st.inv[2] - inv_u, state: st })
        }
        Err(_) => Err(Refuse::OutOfRange("alpha_1 and alpha_2 do not meet below 1e19 GeV")),
    }
}

/// Predict `alpha_s(M_Z)` from exact unification: `alpha_3 = alpha_1 = alpha_2` at `M_U`, run back down
/// through the supersymmetric content. Holds for `m_susy` at `M_Z` (the published reproductions).
pub fn predict_alpha_s(cfg: &Config) -> R<f64> {
    if !cfg.supersymmetric || cfg.m_susy > M_Z_GEV * (1.0 + 1e-9) {
        return Err(Refuse::OutOfRange("the prediction is defined here for superpartners at M_Z"));
    }
    let u = unification_scale(cfg)?;
    let mut s = u.state;
    s.inv[2] = u.inv_u;
    let back = advance(&s, cfg, true, u.m_u.ln(), M_Z_GEV.ln())?;
    Ok(1.0 / back.inv[2])
}
