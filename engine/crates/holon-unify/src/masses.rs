//! The particle masses from the measured unification point (`conformance/unify/MASSES1_STAKE.md`).
//!
//! Inputs: `M_U` and `alpha_U` from [`crate::running`], the superpartner scale, the reader's `tan beta`, one
//! measured mass per family (`m_tau`, `m_mu`, `m_e`). The unified Yukawa `y_U` is fixed by `m_tau`; then
//! `y_t = y_b = y_tau` at `M_U` (SO(10), one 10) predicts `m_t` and `m_b`, Georgi-Jarlskog predicts `m_s`
//! and `m_d`, the gauge run from `(M_U, alpha_U)` predicts `alpha_s(M_Z)`, `Lambda_QCD` and the proton, and
//! the seesaw at the heavy neutrino predicts a light neutrino mass.
//!
//! State vector (`ln mu` is the time): `[1/alpha_1, 1/alpha_2, 1/alpha_3, y_t, y_b, y_tau, ln kappa,
//! ln y_s, ln y_mu, ln(y_c/y_t)]`. The last four are log-changes along the run (they start at 0 at `M_U`).

use crate::running::{self, Config, MSSM_2L, SM_2L};
use crate::units::*;
use crate::{finite, Refuse, R};
use std::f64::consts::PI;

const L16: f64 = 16.0 * PI * PI;
/// Electroweak vev, GeV (the RUNNING1 value: `y = sqrt(2) m / v`).
pub const V_EW: f64 = 246.22;
const SQRT2: f64 = std::f64::consts::SQRT_2;

// ---- measured inputs (PDG 2024 unless stated; see the stake's "Sources not opened") ----
pub const M_TAU_POLE: f64 = 1.77693;
pub const M_MU_POLE: f64 = 0.105_658_375_5;
pub const M_E_POLE: f64 = 0.510_998_95e-3;
/// (value, uncertainty) pairs.
pub const MT_POLE_PDG: (f64, f64) = (172.57, 0.29);
pub const MB_MB_PDG: (f64, f64) = (4.183, 0.004);
pub const MS_2GEV_PDG: (f64, f64) = (0.0935, 0.0005);
pub const MD_2GEV_PDG: (f64, f64) = (0.00470, 0.00004);
pub const ALPHA_S_PDG: (f64, f64) = (0.1179, 0.0009);
/// FLAG 2024 (arXiv:2411.04268), `Lambda^(3)_MSbar` in GeV, taken from a search summary.
pub const LAMBDA3_FLAG: (f64, f64) = (0.338, 0.010);
pub const MC_MC_PDG: f64 = 1.273;
pub const MU_2GEV_PDG: f64 = 0.00216;
/// Heavy-quark thresholds for the QCD ladder.
const MB0: f64 = 4.183;
const MC0: f64 = 1.273;
/// The theory budget of the stake, each side.
pub const THEORY: f64 = 0.03;

// =============================== two-loop MSSM Yukawas ===============================

/// Casimirs `(C_1 = 3/5 Y^2, C_2, C_3)` per multiplet.
const CQ: [f64; 3] = [1.0 / 60.0, 0.75, 4.0 / 3.0];
const CU: [f64; 3] = [4.0 / 15.0, 0.0, 4.0 / 3.0];
const CD: [f64; 3] = [1.0 / 15.0, 0.0, 4.0 / 3.0];
const CL: [f64; 3] = [0.15, 0.75, 0.0];
const CE: [f64; 3] = [0.6, 0.0, 0.0];
const CH: [f64; 3] = [0.15, 0.75, 0.0];
const B_MSSM: [f64; 3] = [33.0 / 5.0, 1.0, -3.0];

/// Gauge-only part of `gamma^(2)` for a multiplet: `2 sum_a g_a^4 C_a (b_a + 2 C_a)`; `gs` are `g_a^2`.
fn gauge_only(c: &[f64; 3], gs: [f64; 3]) -> f64 {
    (0..3).map(|a| 2.0 * gs[a] * gs[a] * c[a] * (B_MSSM[a] + 2.0 * c[a])).sum()
}

/// `d y / dt` split as `(one-loop x 16 pi^2, two-loop x (16 pi^2)^2)` for `(y_t, y_b, y_tau)`, closed forms
/// (Barger-Berger-Ohmann; the gauge-Yukawa parts derived here from the Martin-Vaughn bracket). `gs = g_a^2`.
pub fn yuk_beta_parts(gs: [f64; 3], y: [f64; 3]) -> ([f64; 3], [f64; 3]) {
    let (g1, g2, g3) = (gs[0], gs[1], gs[2]);
    let (t2, b2, l2) = (y[0] * y[0], y[1] * y[1], y[2] * y[2]);
    let one = [
        y[0] * (6.0 * t2 + b2 - 16.0 / 3.0 * g3 - 3.0 * g2 - 13.0 / 15.0 * g1),
        y[1] * (t2 + 6.0 * b2 + l2 - 16.0 / 3.0 * g3 - 3.0 * g2 - 7.0 / 15.0 * g1),
        y[2] * (3.0 * b2 + 4.0 * l2 - 3.0 * g2 - 9.0 / 5.0 * g1),
    ];
    let go_t = gauge_only(&CQ, gs) + gauge_only(&CH, gs) + gauge_only(&CU, gs);
    let go_b = gauge_only(&CQ, gs) + gauge_only(&CH, gs) + gauge_only(&CD, gs);
    let go_l = gauge_only(&CL, gs) + gauge_only(&CH, gs) + gauge_only(&CE, gs);
    let two = [
        y[0] * (-22.0 * t2 * t2 - 5.0 * b2 * b2 - 5.0 * t2 * b2 - b2 * l2
            + t2 * (16.0 * g3 + 6.0 * g2 + 1.2 * g1) + b2 * 0.4 * g1 + go_t),
        y[1] * (-22.0 * b2 * b2 - 5.0 * t2 * t2 - 5.0 * t2 * b2 - 3.0 * b2 * l2 - 3.0 * l2 * l2
            + b2 * (16.0 * g3 + 6.0 * g2 + 0.4 * g1) + l2 * 1.2 * g1 + t2 * 0.8 * g1 + go_b),
        y[2] * (-10.0 * l2 * l2 - 9.0 * b2 * b2 - 3.0 * t2 * b2 - 9.0 * b2 * l2
            + l2 * (6.0 * g2 + 1.2 * g1) + b2 * (16.0 * g3 - 0.4 * g1) + go_l),
    ];
    (one, two)
}

/// The same quantities by explicit contraction of the general Martin-Vaughn anomalous dimensions over the
/// 19 component fields (`Q`: 6, `U`: 3, `D`: 3, `L`: 2, `E`: 1, `H_u`: 2, `H_d`: 2). Slow; used by the test.
pub fn yuk_beta_tensor(gs: [f64; 3], y: [f64; 3]) -> ([f64; 3], [f64; 3]) {
    const N: usize = 19;
    let q = |c: usize, w: usize| c * 2 + w;
    let u = |c: usize| 6 + c;
    let d = |c: usize| 9 + c;
    let l = |w: usize| 12 + w;
    let e = 14;
    let hu = |w: usize| 15 + w;
    let hd = |w: usize| 17 + w;
    let mut yt = vec![0.0f64; N * N * N];
    let mut put = |a: usize, b: usize, c: usize, v: f64| {
        for (i, j, k) in [(a, b, c), (a, c, b), (b, a, c), (b, c, a), (c, a, b), (c, b, a)] {
            yt[(i * N + j) * N + k] = v;
        }
    };
    for c in 0..3 {
        put(q(c, 0), hu(1), u(c), y[0]);
        put(q(c, 1), hu(0), u(c), -y[0]);
        put(q(c, 0), hd(1), d(c), y[1]);
        put(q(c, 1), hd(0), d(c), -y[1]);
    }
    put(l(0), hd(1), e, y[2]);
    put(l(1), hd(0), e, -y[2]);
    let mut cas = vec![[0.0f64; 3]; N];
    for c in 0..3 {
        for w in 0..2 { cas[q(c, w)] = CQ; }
        cas[u(c)] = CU;
        cas[d(c)] = CD;
    }
    cas[l(0)] = CL; cas[l(1)] = CL; cas[e] = CE;
    for w in 0..2 { cas[hu(w)] = CH; cas[hd(w)] = CH; }
    let y3 = |i: usize, j: usize, k: usize| yt[(i * N + j) * N + k];
    // gamma^(1), gamma^(2) diagonals
    let mut g1 = vec![0.0f64; N];
    let mut g2 = vec![0.0f64; N];
    for i in 0..N {
        let mut yy = 0.0;
        for m in 0..N { for n in 0..N { yy += y3(i, m, n).powi(2); } }
        g1[i] = 0.5 * yy - 2.0 * (0..3).map(|a| gs[a] * cas[i][a]).sum::<f64>();
        // -1/2 Y_imn Y^npq Y_pqr Y^mri
        let mut quartic = 0.0;
        for m in 0..N {
            for n in 0..N {
                let a = y3(i, m, n);
                if a == 0.0 { continue; }
                for p in 0..N {
                    for qq in 0..N {
                        let b = y3(n, p, qq);
                        if b == 0.0 { continue; }
                        for r in 0..N {
                            let c = y3(p, qq, r);
                            if c == 0.0 { continue; }
                            quartic += a * b * c * y3(m, r, i);
                        }
                    }
                }
            }
        }
        let mut gy = 0.0;
        for a in 0..3 {
            let mut s = 0.0;
            for p in 0..N { for qq in 0..N { s += y3(i, p, qq).powi(2) * (2.0 * cas[p][a] - cas[i][a]); } }
            gy += gs[a] * s;
        }
        let go: f64 = (0..3).map(|a| 2.0 * gs[a] * gs[a] * cas[i][a] * (B_MSSM[a] + 2.0 * cas[i][a])).sum();
        g2[i] = -0.5 * quartic + gy + go;
    }
    // beta of the elements Y(Q_c0 Hu_1 U_c), Y(Q_c0 Hd_1 D_c), Y(L_0 Hd_1 E)
    let tr = |i: usize, j: usize, k: usize, g: &Vec<f64>| y3(i, j, k) * (g[i] + g[j] + g[k]);
    let one = [tr(q(0, 0), hu(1), u(0), &g1), tr(q(0, 0), hd(1), d(0), &g1), tr(l(0), hd(1), e, &g1)];
    let two = [tr(q(0, 0), hu(1), u(0), &g2), tr(q(0, 0), hd(1), d(0), &g2), tr(l(0), hd(1), e, &g2)];
    (one, two)
}

// =============================== QCD ladder, Lambda, leptons ===============================

fn qcd_beta(nf: f64) -> [f64; 3] {
    [(11.0 - 2.0 * nf / 3.0) / 4.0, (102.0 - 38.0 * nf / 3.0) / 16.0,
     (2857.0 / 2.0 - 5033.0 * nf / 18.0 + 325.0 * nf * nf / 54.0) / 64.0]
}
fn qcd_gamma(nf: f64) -> [f64; 3] {
    let z3 = 1.202_056_903_159_594;
    [1.0, (202.0 / 3.0 - 20.0 * nf / 9.0) / 16.0,
     (1249.0 + (-2216.0 / 27.0 - 160.0 * z3 / 3.0) * nf - 140.0 * nf * nf / 81.0) / 64.0]
}
/// `d ln m / d ln mu` from the 3-loop QCD mass anomalous dimension, `a = alpha_s / pi`.
fn dlnm_dlnmu(a: f64, nf: f64) -> f64 {
    let g = qcd_gamma(nf);
    -2.0 * (g[0] * a + g[1] * a * a + g[2] * a * a * a)
}

/// Run `(a, ln m)` from `mu_hi` down to `mu_lo` (both inside `[MC0, ...]`) with `n_f` = 5 above `m_b(m_b)`
/// and 4 below, decoupling `a -> a (1 + 11/72 a^2)` at `m_b(m_b)`. Returns `(a at mu_lo, ln m(mu_lo)/m(mu_hi))`.
pub fn qcd_run(a_hi: f64, mu_hi: f64, mu_lo: f64) -> (f64, f64) {
    let mut a = a_hi;
    let mut lm = 0.0;
    let mut mu = mu_hi;
    let mut seg = |a: &mut f64, lm: &mut f64, from: f64, to: f64, nf: f64| {
        if to >= from { return; }
        let b = qcd_beta(nf);
        let n = (((from / to).ln().abs() / 0.01).ceil() as usize).max(1);
        let h = 2.0 * (to / from).ln() / n as f64; // step in ln mu^2
        let f = |a: f64| (-(b[0] * a * a + b[1] * a * a * a + b[2] * a * a * a * a), 0.5 * dlnm_dlnmu(a, nf));
        for _ in 0..n {
            let (k1, m1) = f(*a);
            let (k2, m2) = f(*a + 0.5 * h * k1);
            let (k3, m3) = f(*a + 0.5 * h * k2);
            let (k4, m4) = f(*a + h * k3);
            *a += h / 6.0 * (k1 + 2.0 * k2 + 2.0 * k3 + k4);
            *lm += h / 6.0 * (m1 + 2.0 * m2 + 2.0 * m3 + m4);
        }
    };
    if mu > MB0 {
        let to = mu_lo.max(MB0);
        seg(&mut a, &mut lm, mu, to, 5.0);
        mu = to;
        if mu_lo < MB0 {
            a *= 1.0 + 11.0 / 72.0 * a * a;
        }
    }
    if mu > mu_lo {
        seg(&mut a, &mut lm, mu, mu_lo, 4.0);
    }
    (a, lm)
}

/// `m(mu_lo)` from `m(M_Z)`, given `alpha_s(M_Z)`.
fn mass_below_mz(m_mz: f64, as_mz: f64, mu: f64) -> f64 {
    let (_, lm) = qcd_run(as_mz / PI, M_Z_GEV, mu);
    m_mz * lm.exp()
}

/// `m_b(m_b)` from `m_b(M_Z)` and `alpha_s(M_Z)`: the fixed point `m(mu) = mu`.
pub fn mb_at_mb(m_mz: f64, as_mz: f64) -> f64 {
    let (mut lo, mut hi) = (2.5, 8.0);
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        let m = m_mz * qcd_run_to(as_mz / PI, mid);
        if m > mid { lo = mid } else { hi = mid }
    }
    0.5 * (lo + hi)
}
fn qcd_run_to(a: f64, mu: f64) -> f64 {
    // above m_b the whole run is nf = 5; for mu slightly below MB0 the 4-flavour piece is included by qcd_run
    qcd_run(a, M_Z_GEV, mu).1.exp()
}

/// `m_b(M_Z)` that gives a stated `m_b(m_b)` (inverse of [`mb_at_mb`], by bisection).
pub fn mass_at_mz_from_mb(mb: f64, as_mz: f64) -> R<f64> {
    let (mut lo, mut hi) = (1.0, 6.0);
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if mb_at_mb(mid, as_mz) < mb { lo = mid } else { hi = mid }
    }
    finite(0.5 * (lo + hi), "m_b(M_Z)")
}

/// A lepton's MS-bar mass at `M_Z` from its pole mass: one-loop QED with a log-averaged `alpha = 1/133`.
pub fn lepton_mz(m_pole: f64) -> f64 {
    let al = 1.0 / 133.0;
    m_pole * (1.0 - al / PI - 3.0 * al / (2.0 * PI) * (M_Z_GEV / m_pole).ln())
}

/// PDG 3-loop `alpha_s(mu)` for `Lambda`.
fn alpha_s_of_lambda(mu: f64, lam: f64, nf: f64) -> f64 {
    let b0 = (33.0 - 2.0 * nf) / (12.0 * PI);
    let b1 = (153.0 - 19.0 * nf) / (24.0 * PI * PI);
    let b2 = (2857.0 - 5033.0 * nf / 9.0 + 325.0 * nf * nf / 27.0) / (128.0 * PI * PI * PI);
    let t = (mu * mu / (lam * lam)).ln();
    let lt = t.ln();
    1.0 / (b0 * t) * (1.0 - b1 / (b0 * b0) * lt / t + (b1 * b1 * (lt * lt - lt - 1.0) + b0 * b2) / (b0.powi(4) * t * t))
}
/// `Lambda_MSbar` in GeV for `alpha_s(mu)` and `n_f`.
pub fn lambda_from_alpha(alpha: f64, mu: f64, nf: f64) -> f64 {
    let (mut lo, mut hi) = (1e-3, 0.9 * mu);
    for _ in 0..100 {
        let mid = 0.5 * (lo + hi);
        // alpha_s falls with Lambda smaller: alpha(mid) increasing in mid
        if alpha_s_of_lambda(mu, mid, nf) < alpha { lo = mid } else { hi = mid }
    }
    0.5 * (lo + hi)
}

#[derive(Debug, Clone, Copy)]
pub struct LambdaChain { pub lambda5: f64, pub lambda3: f64 }

/// `Lambda^(5)` from `alpha_s(M_Z)` and `Lambda^(3)` through the thresholds at `m_b(m_b)` and `m_c(m_c)`.
pub fn lambda_msbar_chain(as_mz: f64) -> R<LambdaChain> {
    let lambda5 = lambda_from_alpha(as_mz, M_Z_GEV, 5.0);
    let (a_c, _) = qcd_run(as_mz / PI, M_Z_GEV, MC0);
    let a3 = a_c * (1.0 + 11.0 / 72.0 * a_c * a_c);
    let lambda3 = lambda_from_alpha(a3 * PI, MC0, 3.0);
    finite(lambda3, "Lambda3")?;
    Ok(LambdaChain { lambda5, lambda3 })
}

// =============================== the run ===============================

/// One configuration of the run.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Point {
    pub m_s: f64,
    pub tan_beta: f64,
    /// Threshold `Delta_b` for the down-type quarks: `m_q = y_q v cos(beta) / sqrt 2 / (1 + delta)`.
    pub delta: f64,
    /// Yukawa terms in the gauge equations (false is the plant).
    pub yukawa_in_gauge: bool,
}
impl Point {
    pub fn new(m_s: f64, tan_beta: f64) -> Point { Point { m_s, tan_beta, delta: 0.0, yukawa_in_gauge: true } }
}

/// The unification point of the engine at this configuration.
#[derive(Debug, Clone, Copy)]
pub struct Gut { pub m_u: f64, pub inv_u: f64 }

pub fn gut(p: &Point) -> R<Gut> {
    let cfg = Config { tan_beta: p.tan_beta, yukawa: p.yukawa_in_gauge, ..Config::stake(p.m_s) };
    let u = running::unification_scale(&cfg)?;
    Ok(Gut { m_u: u.m_u, inv_u: u.inv_u })
}

type S = [f64; 10];

fn deriv(s: &S, mssm: bool, p: &Point, t: f64) -> S {
    let gs = [4.0 * PI / s[0], 4.0 * PI / s[1], 4.0 * PI / s[2]];
    let (yt, yb, yl) = (s[3], s[4], s[5]);
    let (t2, b2, l2) = (yt * yt, yb * yb, yl * yl);
    let co = if mssm { &MSSM_2L } else { &SM_2L };
    let mut d = [0.0; 10];
    for i in 0..3 {
        let mut v = -co.b[i] / (2.0 * PI);
        for j in 0..3 { v -= co.bij[i][j] / s[j] / (8.0 * PI * PI); }
        if p.yukawa_in_gauge {
            v += (co.c[i][0] * t2 + co.c[i][1] * b2 + co.c[i][2] * l2) / (32.0 * PI * PI * PI);
        }
        d[i] = v;
    }
    let (g1, g2, g3) = (gs[0], gs[1], gs[2]);
    if mssm {
        let (one, two) = yuk_beta_parts(gs, s[3..6].try_into().unwrap());
        for k in 0..3 { d[3 + k] = one[k] / L16 + two[k] / (L16 * L16); }
        d[6] = (6.0 * t2 + 2.0 * l2 - 6.0 * g2 - 1.2 * g1) / L16;
        let hd_gy = b2 * (16.0 * g3 - 0.4 * g1) + l2 * 1.2 * g1;
        let hd_go = gauge_only(&CH, gs);
        d[7] = (3.0 * b2 + l2 - 16.0 / 3.0 * g3 - 3.0 * g2 - 7.0 / 15.0 * g1) / L16
            + (gauge_only(&CQ, gs) + gauge_only(&CD, gs) + hd_go + hd_gy) / (L16 * L16);
        d[8] = (3.0 * b2 + l2 - 3.0 * g2 - 1.8 * g1) / L16
            + (gauge_only(&CL, gs) + gauge_only(&CE, gs) + hd_go + hd_gy) / (L16 * L16);
        d[9] = -(3.0 * t2 + b2) / L16;
    } else {
        let nf = if t > MT_RUN.ln() { 6.0 } else { 5.0 };
        let a = g3 / (4.0 * PI * PI);
        let qcd = dlnm_dlnmu(a, nf);
        let y2 = 3.0 * t2 + 3.0 * b2 + l2;
        d[3] = yt * ((4.5 * t2 + 1.5 * b2 + l2 - 8.0 * g3 - 2.25 * g2 - 0.85 * g1) / L16
            + (-12.0 * t2 * t2 + t2 * (36.0 * g3 + 225.0 / 16.0 * g2 + 393.0 / 80.0 * g1)
                + 1187.0 / 600.0 * g1 * g1 - 9.0 / 20.0 * g1 * g2 + 19.0 / 15.0 * g1 * g3 - 23.0 / 4.0 * g2 * g2
                + 9.0 * g2 * g3 - 108.0 * g3 * g3) / (L16 * L16));
        d[4] = yb * ((4.5 * b2 + 1.5 * t2 + l2 - 2.25 * g2 - 0.25 * g1) / L16 + qcd);
        d[5] = yl * (2.5 * l2 + 3.0 * t2 + 3.0 * b2 - 2.25 * g2 - 2.25 * g1) / L16;
        d[6] = (6.0 * t2 + 6.0 * b2 - l2 - 3.0 * g2) / L16;
        d[7] = (y2 - 2.25 * g2 - 0.25 * g1) / L16 + qcd;
        d[8] = (y2 - 2.25 * g2 - 2.25 * g1) / L16;
        d[9] = (-1.5 * t2 + 1.5 * b2) / L16;
    }
    d
}
/// Top mass scale for the flavour switch of the Standard Model stage.
const MT_RUN: f64 = 173.0;

fn bad(s: &S) -> bool {
    s.iter().any(|x| !x.is_finite()) || s[0] <= 0.0 || s[1] <= 0.0 || s[2] <= 0.0 || s[3..6].iter().any(|y| y.abs() > 20.0)
}

fn integrate(mut s: S, mssm: bool, p: &Point, t0: f64, t1: f64) -> R<S> {
    if t0 == t1 { return Ok(s); }
    let n = (((t1 - t0).abs() / 0.02).ceil() as usize).max(1);
    let h = (t1 - t0) / n as f64;
    let mut t = t0;
    for _ in 0..n {
        let add = |s: &S, k: &S, f: f64| -> S { let mut o = *s; for i in 0..10 { o[i] += f * k[i]; } o };
        let k1 = deriv(&s, mssm, p, t);
        let k2 = deriv(&add(&s, &k1, h / 2.0), mssm, p, t + h / 2.0);
        let k3 = deriv(&add(&s, &k2, h / 2.0), mssm, p, t + h / 2.0);
        let k4 = deriv(&add(&s, &k3, h), mssm, p, t + h);
        for i in 0..10 { s[i] += h / 6.0 * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]); }
        if bad(&s) { return Err(Refuse::NotFinite("a coupling reaches a pole")); }
        t += h;
    }
    Ok(s)
}

/// Run top-down from `(M_U, alpha_U)` with `y3` at `M_U` to `mu_end`: MSSM to `m_S`, DR-bar to MS-bar and
/// tree-level matching there, Standard Model below.
pub fn flow(p: &Point, g: &Gut, y3: [f64; 3], mu_end: f64) -> R<S> {
    let mut s: S = [g.inv_u, g.inv_u, g.inv_u, y3[0], y3[1], y3[2], 0.0, 0.0, 0.0, 0.0];
    let (tu, ts, te) = (g.m_u.ln(), p.m_s.ln(), mu_end.ln());
    if te >= ts { return integrate(s, true, p, tu, te); }
    s = integrate(s, true, p, tu, ts)?;
    for (i, c) in [0.0, 2.0, 3.0].iter().enumerate() { s[i] += c / (12.0 * PI); }
    let beta = p.tan_beta.atan();
    let (sb, cb) = (beta.sin(), beta.cos());
    s[3] *= sb;
    s[4] *= cb / (1.0 + p.delta);
    s[5] *= cb;
    s[7] += cb.ln() - (1.0 + p.delta).ln();
    s[8] += cb.ln();
    integrate(s, false, p, ts, te)
}

/// The unified Yukawa for which the run gives the measured `m_tau`.
pub fn solve_yu(p: &Point, g: &Gut) -> R<f64> {
    let target = lepton_mz(M_TAU_POLE);
    let f = |y: f64| -> f64 {
        match flow(p, g, [y; 3], M_Z_GEV) {
            Ok(s) => s[5] * V_EW / SQRT2 - target,
            Err(_) => 1.0,
        }
    };
    let (mut lo, mut hi) = (0.05, 1.5);
    if f(lo) > 0.0 { return Err(Refuse::OutOfRange("m_tau too small at the lower bracket")); }
    for _ in 0..70 {
        let mid = 0.5 * (lo + hi);
        if f(mid) < 0.0 { lo = mid } else { hi = mid }
    }
    Ok(0.5 * (lo + hi))
}

/// `(m_t pole, m_t(m_t))` from the run.
pub fn top_mass(p: &Point, g: &Gut, yu: f64) -> R<(f64, f64)> {
    let f = |mu: f64| -> R<(f64, S)> {
        let s = flow(p, g, [yu; 3], mu)?;
        Ok((s[3] * V_EW / SQRT2 - mu, s))
    };
    let (mut lo, mut hi) = (60.0, 300.0);
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        if f(mid)?.0 > 0.0 { lo = mid } else { hi = mid }
    }
    let mu = 0.5 * (lo + hi);
    let s = f(mu)?.1;
    let a = 4.0 * PI / s[2] / (4.0 * PI * PI);
    Ok((mu * (1.0 + 4.0 / 3.0 * a + 8.236 * a * a), mu))
}

/// SCAN-8PI-1 (`conformance/unify/SCAN_EIGHT_PI1_STAKE.md`): `flow` with species offsets `off` subtracted from
/// `1/alpha_i` at `m_S` on the DR-bar side, after the MSSM stage and before the DR-bar to MS-bar step (the inverse of
/// `triplet::unify`'s `st0.inv[i] + s.offsets[i]`). At `off = [0; 3]` it is `flow` operation for operation.
pub fn flow_off(p: &Point, g: &Gut, y3: [f64; 3], mu_end: f64, off: [f64; 3]) -> R<S> {
    let mut s: S = [g.inv_u, g.inv_u, g.inv_u, y3[0], y3[1], y3[2], 0.0, 0.0, 0.0, 0.0];
    let (tu, ts, te) = (g.m_u.ln(), p.m_s.ln(), mu_end.ln());
    if te >= ts { return integrate(s, true, p, tu, te); }
    s = integrate(s, true, p, tu, ts)?;
    for i in 0..3 { s[i] -= off[i]; }
    for (i, c) in [0.0, 2.0, 3.0].iter().enumerate() { s[i] += c / (12.0 * PI); }
    let beta = p.tan_beta.atan();
    let (sb, cb) = (beta.sin(), beta.cos());
    s[3] *= sb;
    s[4] *= cb / (1.0 + p.delta);
    s[5] *= cb;
    s[7] += cb.ln() - (1.0 + p.delta).ln();
    s[8] += cb.ln();
    integrate(s, false, p, ts, te)
}

/// `solve_yu` on `flow_off`.
pub fn solve_yu_off(p: &Point, g: &Gut, off: [f64; 3]) -> R<f64> {
    let target = lepton_mz(M_TAU_POLE);
    let f = |y: f64| -> f64 {
        match flow_off(p, g, [y; 3], M_Z_GEV, off) {
            Ok(s) => s[5] * V_EW / SQRT2 - target,
            Err(_) => 1.0,
        }
    };
    let (mut lo, mut hi) = (0.05, 1.5);
    if f(lo) > 0.0 { return Err(Refuse::OutOfRange("m_tau too small at the lower bracket")); }
    for _ in 0..70 {
        let mid = 0.5 * (lo + hi);
        if f(mid) < 0.0 { lo = mid } else { hi = mid }
    }
    Ok(0.5 * (lo + hi))
}

/// `top_mass` on `flow_off`: `(m_t pole, m_t(m_t))`.
pub fn top_mass_off(p: &Point, g: &Gut, yu: f64, off: [f64; 3]) -> R<(f64, f64)> {
    let f = |mu: f64| -> R<(f64, S)> {
        let s = flow_off(p, g, [yu; 3], mu, off)?;
        Ok((s[3] * V_EW / SQRT2 - mu, s))
    };
    let (mut lo, mut hi) = (60.0, 300.0);
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        if f(mid)?.0 > 0.0 { lo = mid } else { hi = mid }
    }
    let mu = 0.5 * (lo + hi);
    let s = f(mu)?.1;
    let a = 4.0 * PI / s[2] / (4.0 * PI * PI);
    Ok((mu * (1.0 + 4.0 / 3.0 * a + 8.236 * a * a), mu))
}

/// Everything the stake predicts at one configuration.
#[derive(Debug, Clone, Copy)]
pub struct Pred {
    pub point: Point,
    pub m_u: f64,
    pub inv_u: f64,
    pub y_u: f64,
    pub m_t_pole: f64,
    pub m_b_mb: f64,
    pub m_b_mz: f64,
    pub m_s_2gev: f64,
    pub m_d_2gev: f64,
    pub alpha_s: f64,
    pub inv1_mz: f64,
    pub inv2_mz: f64,
    /// `exp(ln kappa)` from `M_U` to `M_Z` (Weinberg-operator running factor).
    pub r_kappa: f64,
    /// `y_c / y_t` at `M_U` from the measured `m_c(m_c)` (secondary), and `y_u / y_t`.
    pub charm_over_top: f64,
    pub up_over_top: f64,
    pub m_t_mz: f64,
}

pub fn predict(p: &Point) -> R<Pred> {
    let g = gut(p)?;
    let y_u = solve_yu(p, &g)?;
    let s = flow(p, &g, [y_u; 3], M_Z_GEV)?;
    let alpha_s = 1.0 / s[2];
    let m_b_mz = s[4] * V_EW / SQRT2;
    let m_b_mb = mb_at_mb(m_b_mz, alpha_s);
    let ratio = (s[7] - s[8]).exp();
    let m_s_mz = lepton_mz(M_MU_POLE) / 3.0 * ratio;
    let m_d_mz = 3.0 * lepton_mz(M_E_POLE) * ratio;
    let (m_t_pole, _) = top_mass(p, &g, y_u)?;
    let m_t_mz = s[3] * V_EW / SQRT2;
    // charm and up over top at M_U: measured light masses run to M_Z, divided by the top, then run up by the tracked log
    let mc_mz = MC_MC_PDG * qcd_mass_ratio_mz_from(MC_MC_PDG, alpha_s);
    let mu_mz = MU_2GEV_PDG / (qcd_run(alpha_s / PI * 0.0 + alpha_s / PI, M_Z_GEV, 2.0).1).exp();
    let c_t = mc_mz / m_t_mz * (-s[9]).exp();
    let u_t = mu_mz / m_t_mz * (-s[9]).exp();
    Ok(Pred {
        point: *p, m_u: g.m_u, inv_u: g.inv_u, y_u, m_t_pole, m_b_mb, m_b_mz,
        m_s_2gev: mass_below_mz(m_s_mz, alpha_s, 2.0), m_d_2gev: mass_below_mz(m_d_mz, alpha_s, 2.0),
        alpha_s, inv1_mz: s[0], inv2_mz: s[1], r_kappa: s[6].exp(), charm_over_top: c_t, up_over_top: u_t, m_t_mz,
    })
}

/// `m_c(M_Z) / m_c(m_c)` going up from `mu = m_c` (nf = 4 below `m_b`, 5 above), given `alpha_s(M_Z)`.
fn qcd_mass_ratio_mz_from(_m: f64, as_mz: f64) -> f64 {
    let (_, lm) = qcd_run(as_mz / PI, M_Z_GEV, MC0);
    (-lm).exp()
}

impl Pred {
    /// Light neutrino mass in meV from the seesaw at the heavy neutrino `m_star`: `(y_U v_u)^2 R_kappa / M*`,
    /// `v_u = (V_EW / sqrt 2) sin beta`.
    pub fn m_nu_mev(&self, m_star: f64) -> f64 {
        let sb = self.point.tan_beta.atan().sin();
        let vu = V_EW / SQRT2 * sb;
        (self.y_u * vu).powi(2) * self.r_kappa / m_star * 1e12
    }
}

// =============================== plants ===============================

/// P-SM: Standard Model content alone, `(y_t/y_tau, y_t/y_b, y_b/y_tau)` at `mu`.
pub fn sm_alone_ratios(mu: f64) -> R<(f64, f64, f64)> {
    let cfg = Config::standard_model_alone();
    let inv = cfg.inputs.inverse_couplings();
    let s: S = [inv[0], inv[1], inv[2], YT_SM_MZ, YB_SM_MZ, YTAU_SM_MZ, 0.0, 0.0, 0.0, 0.0];
    let p = Point::new(1000.0, 50.0);
    let o = integrate(s, false, &p, M_Z_GEV.ln(), mu.ln())?;
    Ok((o[3] / o[5], o[3] / o[4], o[4] / o[5]))
}

/// P-lowtb: `y_t / y_tau` at `M_U`, bottom-up with tree-level matching (the RUNNING1 machinery).
pub fn lowtb_ratio(m_s: f64, tan_beta: f64) -> R<f64> {
    let cfg = Config { tan_beta, ..Config::stake(m_s) };
    let u = running::unification_scale(&cfg)?;
    Ok(u.state.y[0] / u.state.y[2])
}

/// P-close: top-down `1/alpha_1`, `1/alpha_2` at `M_Z`.
pub fn closure(m_s: f64, tan_beta: f64) -> R<(f64, f64)> {
    let pr = predict(&Point::new(m_s, tan_beta))?;
    Ok((pr.inv1_mz, pr.inv2_mz))
}

/// P-Y: predicted `1/alpha_s(M_Z)` with the Yukawa terms off, minus with them on.
pub fn plant_y(m_s: f64, tan_beta: f64) -> R<f64> {
    let on = Point::new(m_s, tan_beta);
    let off = Point { yukawa_in_gauge: false, ..on };
    let (g_on, g_off) = (gut(&on)?, gut(&off)?);
    let y_u = solve_yu(&on, &g_on)?;
    let a = flow(&on, &g_on, [y_u; 3], M_Z_GEV)?[2];
    let b = flow(&off, &g_off, [y_u; 3], M_Z_GEV)?[2];
    Ok(b - a)
}

// =============================== the table ===============================

fn band(v: &[f64]) -> (f64, f64) {
    let lo = v.iter().cloned().fold(f64::INFINITY, f64::min);
    let hi = v.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
    (lo * (1.0 - THEORY), hi * (1.0 + THEORY))
}
fn overlaps(lo: f64, hi: f64, c: f64, s: f64) -> bool { hi >= c - s && lo <= c + s }

/// Solve `m_b(m_b) = PDG` for the threshold `delta` at one configuration (`Delta_req`).
fn delta_req_b(pr: &Pred) -> f64 {
    let (mut lo, mut hi) = (-0.9, 3.0);
    for _ in 0..80 {
        let mid = 0.5 * (lo + hi);
        if mb_at_mb(pr.m_b_mz * (1.0 + pr.point.delta) / (1.0 + mid), pr.alpha_s) > MB_MB_PDG.0 { lo = mid } else { hi = mid }
    }
    0.5 * (lo + hi)
}

fn verdict(hit: bool) -> &'static str { if hit { "HIT" } else { "MISS" } }

/// The whole of the results, as text.
pub fn report() -> R<String> {
    use std::fmt::Write;
    let mut o = String::new();
    let ms_grid = [522.0, 1000.0, 1724.0];
    let tb_grid = [45.0, 50.0, 55.0];
    let mut grid = Vec::new();
    for &m in &ms_grid { for &t in &tb_grid { grid.push(predict(&Point::new(m, t))?); } }
    let prim = predict(&Point::new(1000.0, 50.0))?;
    let col = |f: &dyn Fn(&Pred) -> f64| -> Vec<f64> { grid.iter().map(f).collect() };

    writeln!(o, "# grid (m_S, tan beta): M_U, 1/alpha_U, y_U, m_t pole, m_b(m_b), m_s, m_d, alpha_s, m_nu(M*=1.35e16)").unwrap();
    for g in &grid {
        writeln!(o, "{:6.0} {:4.0}  M_U {:.4e}  1/aU {:.3}  yU {:.4}  m_t {:.2}  m_b {:.3}  m_s {:.2} MeV  m_d {:.3} MeV  as {:.4}  m_nu {:.3} meV  R_k {:.3}",
            g.point.m_s, g.point.tan_beta, g.m_u, g.inv_u, g.y_u, g.m_t_pole, g.m_b_mb, g.m_s_2gev * 1e3, g.m_d_2gev * 1e3,
            g.alpha_s, g.m_nu_mev(EPOCH_JOIN_GEV), g.r_kappa).unwrap();
    }
    writeln!(o, "\n# primary point m_S = 1000, tan beta = 50: M_U {:.4e}, 1/alpha_U {:.3}, y_U {:.4}, 1/alpha_1, 1/alpha_2 at M_Z {:.3}, {:.3}",
        prim.m_u, prim.inv_u, prim.y_u, prim.inv1_mz, prim.inv2_mz).unwrap();

    writeln!(o, "\n| quantity | predicted (primary) | band | PDG | primary - PDG | verdict |\n|---|---|---|---|---|---|").unwrap();
    let mut row = |name: &str, unit: &str, prim_v: f64, v: &[f64], pdg: (f64, f64), scale: f64| {
        let (lo, hi) = band(v);
        let h = overlaps(lo, hi, pdg.0, pdg.1);
        writeln!(o, "| {name} | {:.4} {unit} | [{:.4}, {:.4}] | {:.4} +- {:.4} | {:+.4} ({:+.1} %) | {} |",
            prim_v * scale, lo * scale, hi * scale, pdg.0 * scale, pdg.1 * scale, (prim_v - pdg.0) * scale,
            100.0 * (prim_v / pdg.0 - 1.0), verdict(h)).unwrap();
    };
    row("m_t pole", "GeV", prim.m_t_pole, &col(&|g| g.m_t_pole), MT_POLE_PDG, 1.0);
    row("m_b(m_b), tree level", "GeV", prim.m_b_mb, &col(&|g| g.m_b_mb), MB_MB_PDG, 1.0);
    row("m_s(2 GeV), GJ", "MeV", prim.m_s_2gev, &col(&|g| g.m_s_2gev), MS_2GEV_PDG, 1e3);
    row("m_d(2 GeV), GJ", "MeV", prim.m_d_2gev, &col(&|g| g.m_d_2gev), MD_2GEV_PDG, 1e3);
    let ratio = |g: &Pred| g.m_s_2gev / g.m_d_2gev;
    let rpdg = (MS_2GEV_PDG.0 / MD_2GEV_PDG.0, MS_2GEV_PDG.0 / MD_2GEV_PDG.0 * ((MS_2GEV_PDG.1 / MS_2GEV_PDG.0).hypot(MD_2GEV_PDG.1 / MD_2GEV_PDG.0)));
    row("m_s / m_d", "", ratio(&prim), &col(&|g| ratio(g)), rpdg, 1.0);
    let (a_lo, a_hi) = band(&col(&|g| g.alpha_s));
    row("alpha_s(M_Z), no measured alpha_s", "", prim.alpha_s, &col(&|g| g.alpha_s), ALPHA_S_PDG, 1.0);
    // Lambda and proton from the alpha_s band
    let (lc_p, lc_lo, lc_hi) = (lambda_msbar_chain(prim.alpha_s)?, lambda_msbar_chain(a_lo)?, lambda_msbar_chain(a_hi)?);
    let r = M_PROTON_GEV / LAMBDA3_FLAG.0;
    writeln!(o, "| Lambda^(3) | {:.1} MeV | [{:.1}, {:.1}] | {:.1} +- {:.1} (FLAG) | {:+.1} MeV | {} |",
        lc_p.lambda3 * 1e3, lc_lo.lambda3 * 1e3, lc_hi.lambda3 * 1e3, LAMBDA3_FLAG.0 * 1e3, LAMBDA3_FLAG.1 * 1e3,
        (lc_p.lambda3 - LAMBDA3_FLAG.0) * 1e3,
        verdict(overlaps(lc_lo.lambda3, lc_hi.lambda3, LAMBDA3_FLAG.0, LAMBDA3_FLAG.1))).unwrap();
    writeln!(o, "| proton mass = {:.3} Lambda^(3) | {:.3} GeV | [{:.3}, {:.3}] | {:.4} | {:+.3} GeV | {} |",
        r, r * lc_p.lambda3, r * lc_lo.lambda3, r * lc_hi.lambda3, M_PROTON_GEV, r * lc_p.lambda3 - M_PROTON_GEV,
        verdict(overlaps(r * lc_lo.lambda3, r * lc_hi.lambda3, M_PROTON_GEV, 0.0))).unwrap();

    // neutrino: the grid with M* in the epoch
    let mut nu = Vec::new();
    for g in &grid { for m in [EPOCH_GEV.0, EPOCH_GEV.1] { nu.push(g.m_nu_mev(m)); } }
    let (n_lo, n_hi) = band(&nu);
    let n_p = prim.m_nu_mev(EPOCH_JOIN_GEV);
    writeln!(o, "| light neutrino from the seesaw (y_U, M* in the epoch) | {:.3} meV | [{:.3}, {:.3}] | 2.2404 (frame, unit Dirac Yukawa) | {:+.3} meV | {} |",
        n_p, n_lo, n_hi, n_p - 2.2404, verdict(n_lo <= 2.2404 && 2.2404 <= n_hi)).unwrap();
    let lam_needed = (2.2404e-12f64 * EPOCH_JOIN_GEV / ((V_EW / SQRT2 * prim.point.tan_beta.atan().sin()).powi(2) * prim.r_kappa)).sqrt();
    writeln!(o, "\nDirac Yukawa the frame's 2.2404 meV needs at M* = 1.35e16: {:.3} (with R_kappa {:.3}); unified y_U at the primary point: {:.3}",
        lam_needed, prim.r_kappa, prim.y_u).unwrap();
    let (m3, m2, m1) = (n_p, n_p * prim.charm_over_top.powi(2), n_p * prim.up_over_top.powi(2));
    writeln!(o, "Secondary (uses measured m_c, m_u, outside the one-mass rule): degenerate M*, up-type Dirac: m3, m2, m1 = {:.3}, {:.3e}, {:.3e} meV; m2/m3 = {:.2e} (measured 8.94/50.18 = 0.178); y_c/y_t at M_U = {:.2e}",
        m3, m2, m1, m2 / m3, prim.charm_over_top).unwrap();

    // thresholds
    writeln!(o, "\n# thresholds needed (Delta_req) at the primary point, and across the grid").unwrap();
    let d_b = delta_req_b(&prim);
    let d_s = prim.m_s_2gev / MS_2GEV_PDG.0 * (1.0 + prim.point.delta) - 1.0;
    let d_d = prim.m_d_2gev / MD_2GEV_PDG.0 * (1.0 + prim.point.delta) - 1.0;
    let allowed = 0.6 * prim.point.tan_beta / 50.0;
    writeln!(o, "Delta_req: b {:+.3}, s {:+.3}, d {:+.3}; allowed |Delta| <= {:.2}; |b - s| = {:.3} (S4d passes iff <= 0.10): {}",
        d_b, d_s, d_d, allowed, (d_b - d_s).abs(), if (d_b - d_s).abs() <= 0.10 { "PASS" } else { "FAIL" }).unwrap();
    for g in &grid {
        let b = delta_req_b(g);
        let s = g.m_s_2gev / MS_2GEV_PDG.0 - 1.0;
        let d = g.m_d_2gev / MD_2GEV_PDG.0 - 1.0;
        writeln!(o, "  m_S {:5.0} tan beta {:2.0}: Delta_req b {:+.3} s {:+.3} d {:+.3}  (allowed {:.2}; b within: {})",
            g.point.m_s, g.point.tan_beta, b, s, d, 0.6 * g.point.tan_beta / 50.0, b.abs() <= 0.6 * g.point.tan_beta / 50.0).unwrap();
    }

    // Georgi-Jarlskog products and ratios with PDG at M_Z
    let (_, lm2) = qcd_run(prim.alpha_s / PI, M_Z_GEV, 2.0);
    let ms_mz = MS_2GEV_PDG.0 / lm2.exp();
    let md_mz = MD_2GEV_PDG.0 / lm2.exp();
    let s_ratio = {
        let gu = gut(&prim.point)?;
        let s = flow(&prim.point, &gu, [prim.y_u; 3], M_Z_GEV)?;
        (s[7] - s[8]).exp()
    };
    let prod = (ms_mz * md_mz) / (lepton_mz(M_MU_POLE) * lepton_mz(M_E_POLE)) / (s_ratio * s_ratio);
    let ratio_q = (lepton_mz(M_MU_POLE) / lepton_mz(M_E_POLE)) / (ms_mz / md_mz);
    writeln!(o, "\nGJ with PDG masses run to M_U: (m_s m_d)/(m_mu m_e) = {:.4} (GJ says 1; S4c band 1 +- 3 %: {}); (m_mu/m_e)/(m_s/m_d) = {:.3} at low energy (GJ says 9)",
        prod, if (0.97..=1.03).contains(&prod) { "HIT" } else { "MISS" }, ratio_q).unwrap();
    writeln!(o, "THRESHOLD-ALLOWED (|Delta_req| <= {:.2}) at the primary point: b {}, s {}, d {}", allowed,
        d_b.abs() <= allowed, d_s.abs() <= allowed, d_d.abs() <= allowed).unwrap();
    writeln!(o, "m_s/m_d from GJ: (m_mu/m_e)/9 = {:.3}", lepton_mz(M_MU_POLE) / lepton_mz(M_E_POLE) / 9.0).unwrap();

    // mode B: tan beta from m_t
    writeln!(o, "\n# mode B (uses m_t = 172.57 as a second third-family input): tan beta at m_S = 1 TeV").unwrap();
    let f = |tb: f64| -> R<f64> { Ok(predict(&Point::new(1000.0, tb))?.m_t_pole - MT_POLE_PDG.0) };
    let mut prev: Option<(f64, f64)> = None;
    let mut found = None;
    for k in 0..=12 {
        let tb = 20.0 + 5.0 * k as f64;
        let v = match f(tb) { Ok(v) => v, Err(_) => { prev = None; continue; } };
        writeln!(o, "  tan beta {tb:.0}: m_t - 172.57 = {v:+.2}").unwrap();
        if let Some((t0, v0)) = prev { if v0 * v <= 0.0 && found.is_none() { found = Some((t0, tb)); } }
        prev = Some((tb, v));
    }
    match found {
        Some((mut lo, mut hi)) => {
            let flo = f(lo)?;
            for _ in 0..40 {
                let mid = 0.5 * (lo + hi);
                if f(mid)? * flo > 0.0 { lo = mid } else { hi = mid }
            }
            let tb = 0.5 * (lo + hi);
            let pr = predict(&Point::new(1000.0, tb))?;
            writeln!(o, "  mode B: tan beta = {tb:.2} (reader [45, 55]: {}); m_b(m_b) there = {:.3} GeV; y_U = {:.4}",
                if (45.0..=55.0).contains(&tb) { "inside" } else { "outside" }, pr.m_b_mb, pr.y_u).unwrap();
        }
        None => writeln!(o, "  mode B: no sign change of m_t - 172.57 over tan beta 20..80").unwrap(),
    }

    // plants
    writeln!(o, "\n# plants").unwrap();
    writeln!(o, "P-Y (3 TeV, tan beta 50): change of predicted 1/alpha_s(M_Z), Yukawa terms off minus on = {:+.4} (band [0.086, 0.144])", plant_y(3000.0, 50.0)?).unwrap();
    let (a, b, c) = sm_alone_ratios(1.35e16)?;
    writeln!(o, "P-SM at 1.35e16: y_t/y_tau {a:.2}, y_t/y_b {b:.2}, y_b/y_tau {c:.3} (stake: first two >= 10)").unwrap();
    writeln!(o, "P-lowtb (1 TeV): y_t/y_tau at M_U, bottom-up: tan beta 10 -> {:.3}, 50 -> {:.3} (stake: tan beta 10 >= 3)",
        lowtb_ratio(1000.0, 10.0)?, lowtb_ratio(1000.0, 50.0)?).unwrap();
    let (t1, t2) = (running::unification_scale(&Config { tan_beta: 50.0, ..Config::stake(1000.0) })?.state.y, prim.y_u);
    writeln!(o, "bottom-up y(t,b,tau) at M_U (RUNNING1 machinery, 1 TeV, tan beta 50): {:.3}, {:.3}, {:.3}; top-down unified y_U = {:.3}", t1[0], t1[1], t1[2], t2).unwrap();
    Ok(o)
}
