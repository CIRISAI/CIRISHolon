//! The superpartner spectrum at the engine's unification point (`conformance/unify/SPECTRUM1_STAKE.md`).
//!
//! Boundary conditions at `M_U`: the gauge couplings and the unified third-family Yukawa of MASSES1
//! ([`crate::masses`]), `tan beta = 48.9`, an SO(10)-like soft sector (universal gaugino mass, one scalar
//! mass for the 16, separate Higgs soft masses, one trilinear). The gauge and Yukawa couplings run at two
//! loops with the equations of [`crate::running`] and [`crate::masses`]; the soft terms run at one loop
//! (Martin, hep-ph/9709356, Sec. 6.5). At the partner scale `Q = sqrt(m_t1 m_t2)` electroweak symmetry
//! breaking is imposed at tree level, the mass matrices are diagonalised, and `Delta_b` (SPA convention,
//! hep-ph/0511344 Eq. 27), the effective threshold `T_SUSY` (Carena-Pokorski-Wagner, hep-ph/9303202
//! Eq. 16) and the dimension-five `p -> K+ nu-bar` lifetime are read off.
//!
//! State vector (`ln Q` is the time): see [`State`].

use crate::masses::{self, yuk_beta_parts, V_EW};
use crate::running::MSSM_2L;
use crate::units::*;
use crate::{Refuse, R};
use std::f64::consts::{PI, SQRT_2};

const L16: f64 = 16.0 * PI * PI;
/// One-loop MSSM beta coefficients `(33/5, 1, -3)` of the gauge couplings (and of the gaugino masses).
const B1: [f64; 3] = [33.0 / 5.0, 1.0, -3.0];
/// Charged kaon mass, GeV (PDG).
pub const M_K_GEV: f64 = 0.493_677;
/// CKM `|V_us|` and `|V_td|` (PDG 2024, from memory; not opened).
pub const V_US: f64 = 0.2243;
pub const V_TD: f64 = 0.0086;
/// `m_s` at `M_Z`, run from the 2 GeV value `masses::MS_2GEV_PDG` by the engine's QCD ladder.
pub fn m_s_mz() -> f64 {
    let (_, lm) = masses::qcd_run(masses::ALPHA_S_PDG.0 / PI, M_Z_GEV, 2.0);
    masses::MS_2GEV_PDG.0 / lm.exp()
}

/// An injected error for the plants: a deliberately wrong sign in one equation.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Fault {
    None,
    /// Sign of every `- g^2 M^2` term in the scalar-mass equations flipped.
    ScalarGaugino,
    /// Sign of the `+ (32/3) g_3^2 M_3` term in `dA_t/dt` flipped.
    AtGluino,
}

/// Switches of the run.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Opts {
    /// Two-loop gauge and Yukawa equations (false: one loop).
    pub two_loop_gauge: bool,
    /// Third-family Yukawas (false: they are set to zero and stay zero).
    pub yukawa: bool,
    pub fault: Fault,
}
impl Opts {
    pub fn standard() -> Opts { Opts { two_loop_gauge: true, yukawa: true, fault: Fault::None } }
}
/// RK4 step in `ln Q`.
const STEP: f64 = 0.02;

/// Everything at one scale.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct State {
    /// `1/alpha_a`, GUT normalisation.
    pub inv: [f64; 3],
    /// `y_t, y_b, y_tau`.
    pub y: [f64; 3],
    /// Gaugino masses `M_1, M_2, M_3`.
    pub m: [f64; 3],
    /// Trilinears `A_t, A_b, A_tau`.
    pub a: [f64; 3],
    pub mhu2: f64,
    pub mhd2: f64,
    /// Third-family soft masses squared.
    pub mq3: f64,
    pub mu3: f64,
    pub md3: f64,
    pub ml3: f64,
    pub me3: f64,
    /// First and second families (degenerate).
    pub mq1: f64,
    pub mu1: f64,
    pub md1: f64,
    pub ml1: f64,
    pub me1: f64,
}
const N: usize = 24;
impl State {
    fn to_arr(&self) -> [f64; N] {
        [
            self.inv[0], self.inv[1], self.inv[2], self.y[0], self.y[1], self.y[2], self.m[0], self.m[1], self.m[2],
            self.a[0], self.a[1], self.a[2], self.mhu2, self.mhd2, self.mq3, self.mu3, self.md3, self.ml3, self.me3,
            self.mq1, self.mu1, self.md1, self.ml1, self.me1,
        ]
    }
    fn from_arr(s: &[f64; N]) -> State {
        State {
            inv: [s[0], s[1], s[2]], y: [s[3], s[4], s[5]], m: [s[6], s[7], s[8]], a: [s[9], s[10], s[11]],
            mhu2: s[12], mhd2: s[13], mq3: s[14], mu3: s[15], md3: s[16], ml3: s[17], me3: s[18],
            mq1: s[19], mu1: s[20], md1: s[21], ml1: s[22], me1: s[23],
        }
    }
}

/// Couplings at the boundary scale.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Boundary {
    pub m_u: f64,
    pub inv: [f64; 3],
    pub y: [f64; 3],
    pub tan_beta: f64,
}
impl Boundary {
    /// Equal gauge couplings and `y_t = y_b = y_tau = y_u`.
    pub fn unified(m_u: f64, inv_u: f64, y_u: f64, tan_beta: f64) -> Boundary {
        Boundary { m_u, inv: [inv_u; 3], y: [y_u; 3], tan_beta }
    }
}

/// Soft terms at the boundary: `m0` and `a0` for every field of the 16; Higgs masses squared signed.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Soft {
    pub m_half: f64,
    pub m0: f64,
    pub a0: f64,
    pub mhu2: f64,
    pub mhd2: f64,
}

fn deriv(s: &[f64; N], o: &Opts) -> [f64; N] {
    let st = State::from_arr(s);
    let gs = [4.0 * PI / s[0], 4.0 * PI / s[1], 4.0 * PI / s[2]];
    let y = if o.yukawa { st.y } else { [0.0; 3] };
    let (yt, yb, yl) = (y[0], y[1], y[2]);
    let (t2, b2, l2) = (yt * yt, yb * yb, yl * yl);
    let mut d = [0.0; N];
    // gauge: one loop, two loops and Yukawa terms as running.rs
    for i in 0..3 {
        let mut v = -MSSM_2L.b[i] / (2.0 * PI);
        if o.two_loop_gauge {
            for j in 0..3 { v -= MSSM_2L.bij[i][j] / s[j] / (8.0 * PI * PI); }
            if o.yukawa {
                v += (MSSM_2L.c[i][0] * t2 + MSSM_2L.c[i][1] * b2 + MSSM_2L.c[i][2] * l2) / (32.0 * PI * PI * PI);
            }
        }
        d[i] = v;
    }
    // Yukawas
    if o.yukawa {
        let (one, two) = yuk_beta_parts(gs, y);
        for k in 0..3 {
            d[3 + k] = one[k] / L16 + if o.two_loop_gauge { two[k] / (L16 * L16) } else { 0.0 };
        }
    }
    let (g1, g2, g3) = (gs[0], gs[1], gs[2]);
    // gauginos
    for a in 0..3 { d[6 + a] = 2.0 * B1[a] * gs[a] * st.m[a] / L16; }
    // trilinears
    let (m1, m2, m3) = (st.m[0], st.m[1], st.m[2]);
    let (at, ab, al) = (st.a[0], st.a[1], st.a[2]);
    let gl_sign = if o.fault == Fault::AtGluino { -1.0 } else { 1.0 };
    d[9] = (12.0 * t2 * at + 2.0 * b2 * ab + gl_sign * 32.0 / 3.0 * g3 * m3 + 6.0 * g2 * m2 + 26.0 / 15.0 * g1 * m1) / L16;
    d[10] = (12.0 * b2 * ab + 2.0 * t2 * at + 2.0 * l2 * al + 32.0 / 3.0 * g3 * m3 + 6.0 * g2 * m2 + 14.0 / 15.0 * g1 * m1) / L16;
    d[11] = (8.0 * l2 * al + 6.0 * b2 * ab + 6.0 * g2 * m2 + 18.0 / 5.0 * g1 * m1) / L16;
    // scalar masses squared
    let sg = if o.fault == Fault::ScalarGaugino { -1.0 } else { 1.0 };
    let (g1m, g2m, g3m) = (g1 * m1 * m1, g2 * m2 * m2, g3 * m3 * m3);
    let gaug = |c1: f64, c2: f64, c3: f64| -sg * (c1 * g1m + c2 * g2m + c3 * g3m);
    let tr = st.mhu2 - st.mhd2
        + (st.mq3 - 2.0 * st.mu3 + st.md3 - st.ml3 + st.me3)
        + 2.0 * (st.mq1 - 2.0 * st.mu1 + st.md1 - st.ml1 + st.me1);
    let g1s = g1 * tr;
    let xt = st.mhu2 + st.mq3 + st.mu3 + at * at;
    let xb = st.mhd2 + st.mq3 + st.md3 + ab * ab;
    let xl = st.mhd2 + st.ml3 + st.me3 + al * al;
    d[12] = (6.0 * t2 * xt + gaug(6.0 / 5.0, 6.0, 0.0) + 0.6 * g1s) / L16;
    d[13] = (6.0 * b2 * xb + 2.0 * l2 * xl + gaug(6.0 / 5.0, 6.0, 0.0) - 0.6 * g1s) / L16;
    d[14] = (t2 * xt + b2 * xb + gaug(2.0 / 15.0, 6.0, 32.0 / 3.0) + 0.2 * g1s) / L16;
    d[15] = (2.0 * t2 * xt + gaug(32.0 / 15.0, 0.0, 32.0 / 3.0) - 0.8 * g1s) / L16;
    d[16] = (2.0 * b2 * xb + gaug(8.0 / 15.0, 0.0, 32.0 / 3.0) + 0.4 * g1s) / L16;
    d[17] = (l2 * xl + gaug(6.0 / 5.0, 6.0, 0.0) - 0.6 * g1s) / L16;
    d[18] = (2.0 * l2 * xl + gaug(24.0 / 5.0, 0.0, 0.0) + 1.2 * g1s) / L16;
    d[19] = (gaug(2.0 / 15.0, 6.0, 32.0 / 3.0) + 0.2 * g1s) / L16;
    d[20] = (gaug(32.0 / 15.0, 0.0, 32.0 / 3.0) - 0.8 * g1s) / L16;
    d[21] = (gaug(8.0 / 15.0, 0.0, 32.0 / 3.0) + 0.4 * g1s) / L16;
    d[22] = (gaug(6.0 / 5.0, 6.0, 0.0) - 0.6 * g1s) / L16;
    d[23] = (gaug(24.0 / 5.0, 0.0, 0.0) + 1.2 * g1s) / L16;
    d
}

fn bad(s: &[f64; N]) -> bool {
    s.iter().any(|x| !x.is_finite()) || s[0] <= 0.0 || s[1] <= 0.0 || s[2] <= 0.0 || s[3..6].iter().any(|y| y.abs() > 20.0)
        || s[6..12].iter().any(|x| x.abs() > 1e9) || s[12..].iter().any(|x| x.abs() > 1e16)
}

fn integrate(mut s: [f64; N], o: &Opts, t0: f64, t1: f64) -> R<[f64; N]> {
    if t0 == t1 { return Ok(s); }
    let n = (((t1 - t0).abs() / STEP).ceil() as usize).max(1);
    let h = (t1 - t0) / n as f64;
    for _ in 0..n {
        let add = |s: &[f64; N], k: &[f64; N], f: f64| -> [f64; N] { let mut r = *s; for i in 0..N { r[i] += f * k[i]; } r };
        let k1 = deriv(&s, o);
        let k2 = deriv(&add(&s, &k1, h / 2.0), o);
        let k3 = deriv(&add(&s, &k2, h / 2.0), o);
        let k4 = deriv(&add(&s, &k3, h), o);
        for i in 0..N { s[i] += h / 6.0 * (k1[i] + 2.0 * k2[i] + 2.0 * k3[i] + k4[i]); }
        if bad(&s) { return Err(Refuse::NotFinite("a coupling or a soft mass reaches a pole")); }
    }
    Ok(s)
}

/// The state at the boundary scale.
pub fn gut_state(b: &Boundary, s: &Soft, o: &Opts) -> State {
    let m0sq = s.m0 * s.m0;
    State {
        inv: b.inv, y: if o.yukawa { b.y } else { [0.0; 3] }, m: [s.m_half; 3], a: [s.a0; 3],
        mhu2: s.mhu2, mhd2: s.mhd2, mq3: m0sq, mu3: m0sq, md3: m0sq, ml3: m0sq, me3: m0sq,
        mq1: m0sq, mu1: m0sq, md1: m0sq, ml1: m0sq, me1: m0sq,
    }
}

/// Run from the boundary scale down (or up) to `q` (GeV).
pub fn flow(b: &Boundary, s: &Soft, o: &Opts, q: f64) -> R<State> {
    if !(q > 0.0) { return Err(Refuse::OutOfRange("scale must be positive")); }
    let r = integrate(gut_state(b, s, o).to_arr(), o, b.m_u.ln(), q.ln())?;
    Ok(State::from_arr(&r))
}

/// HIGGS-2's `run_state`: the full State from `q0` to `q1` (GeV) by the same equations as [`flow`] (`integrate`).
pub fn run_state(s: &State, o: &Opts, q0: f64, q1: f64) -> R<State> {
    if !(q0 > 0.0 && q1 > 0.0) { return Err(Refuse::OutOfRange("scale must be positive")); }
    Ok(State::from_arr(&integrate(s.to_arr(), o, q0.ln(), q1.ln())?))
}

/// Gauge and Yukawa couplings only, from `mu0` to `mu1` (either direction), by the same equations.
pub fn couplings_run(inv: [f64; 3], y: [f64; 3], mu0: f64, mu1: f64, o: &Opts) -> R<([f64; 3], [f64; 3])> {
    let st = State {
        inv, y, m: [0.0; 3], a: [0.0; 3], mhu2: 0.0, mhd2: 0.0, mq3: 0.0, mu3: 0.0, md3: 0.0, ml3: 0.0, me3: 0.0,
        mq1: 0.0, mu1: 0.0, md1: 0.0, ml1: 0.0, me1: 0.0,
    };
    let r = State::from_arr(&integrate(st.to_arr(), o, mu0.ln(), mu1.ln())?);
    Ok((r.inv, r.y))
}

// =============================== electroweak symmetry breaking ===============================

/// Tree-level `mu^2 = (m_Hd^2 - m_Hu^2 tan^2 beta)/(tan^2 beta - 1) - M_Z^2/2` from the soft masses squared.
pub fn mu_squared(mhu2: f64, mhd2: f64, tan_beta: f64) -> f64 {
    let t2 = tan_beta * tan_beta;
    (mhd2 - mhu2 * t2) / (t2 - 1.0) - 0.5 * M_Z_GEV * M_Z_GEV
}

// =============================== linear algebra ===============================

/// Eigenvalues (ascending) and eigenvectors (`vecs[k]` belongs to `vals[k]`) of a real symmetric 4 by 4
/// matrix, cyclic Jacobi.
pub fn eig_sym(a: [[f64; 4]; 4]) -> ([f64; 4], [[f64; 4]; 4]) {
    let mut m = a;
    let mut v = [[0.0; 4]; 4];
    for i in 0..4 { v[i][i] = 1.0; }
    for _ in 0..100 {
        let mut off = 0.0;
        for i in 0..4 { for j in 0..4 { if i != j { off += m[i][j] * m[i][j]; } } }
        if off < 1e-30 { break; }
        for p in 0..3 {
            for q in (p + 1)..4 {
                if m[p][q].abs() < 1e-300 { continue; }
                let th = (m[q][q] - m[p][p]) / (2.0 * m[p][q]);
                let t = th.signum() / (th.abs() + (th * th + 1.0).sqrt());
                let t = if th == 0.0 { 1.0 } else { t };
                let c = 1.0 / (t * t + 1.0).sqrt();
                let s = t * c;
                for k in 0..4 {
                    let (mkp, mkq) = (m[k][p], m[k][q]);
                    m[k][p] = c * mkp - s * mkq;
                    m[k][q] = s * mkp + c * mkq;
                }
                for k in 0..4 {
                    let (mpk, mqk) = (m[p][k], m[q][k]);
                    m[p][k] = c * mpk - s * mqk;
                    m[q][k] = s * mpk + c * mqk;
                }
                for k in 0..4 {
                    let (vkp, vkq) = (v[k][p], v[k][q]);
                    v[k][p] = c * vkp - s * vkq;
                    v[k][q] = s * vkp + c * vkq;
                }
            }
        }
    }
    let mut idx = [0usize, 1, 2, 3];
    idx.sort_by(|&i, &j| m[i][i].partial_cmp(&m[j][j]).unwrap());
    let mut vals = [0.0; 4];
    let mut vecs = [[0.0; 4]; 4];
    for (k, &i) in idx.iter().enumerate() {
        vals[k] = m[i][i];
        for r in 0..4 { vecs[k][r] = v[r][i]; }
    }
    (vals, vecs)
}

/// The neutralino mass matrix in `(B, W, H_d, H_u)` (SLHA signs), real parameters.
pub fn neutralino_matrix(m1: f64, m2: f64, mu: f64, tan_beta: f64) -> [[f64; 4]; 4] {
    let beta = tan_beta.atan();
    let (sb, cb) = (beta.sin(), beta.cos());
    let sw2 = SIN2_THETA_W_MZ;
    let (sw, cw) = (sw2.sqrt(), (1.0 - sw2).sqrt());
    let z = M_Z_GEV;
    [
        [m1, 0.0, -z * sw * cb, z * sw * sb],
        [0.0, m2, z * cw * cb, -z * cw * sb],
        [-z * sw * cb, z * cw * cb, 0.0, -mu],
        [z * sw * sb, -z * cw * sb, -mu, 0.0],
    ]
}

/// `(|mass|, composition)` of the lightest neutralino: the squared components of its eigenvector in
/// `(B, W, H_d, H_u)`.
pub fn neutralino_lightest(m1: f64, m2: f64, mu: f64, tan_beta: f64) -> (f64, [f64; 4]) {
    let (vals, vecs) = eig_sym(neutralino_matrix(m1, m2, mu, tan_beta));
    let k = (0..4).min_by(|&i, &j| vals[i].abs().partial_cmp(&vals[j].abs()).unwrap()).unwrap();
    let mut c = [0.0; 4];
    for r in 0..4 { c[r] = vecs[k][r] * vecs[k][r]; }
    (vals[k].abs(), c)
}

/// The four neutralino masses, ascending in `|m|`, and the lightest one's composition.
fn neutralinos(m1: f64, m2: f64, mu: f64, tan_beta: f64) -> ([f64; 4], [f64; 4]) {
    let (vals, vecs) = eig_sym(neutralino_matrix(m1, m2, mu, tan_beta));
    let mut idx = [0usize, 1, 2, 3];
    idx.sort_by(|&i, &j| vals[i].abs().partial_cmp(&vals[j].abs()).unwrap());
    let mut m = [0.0; 4];
    for (k, &i) in idx.iter().enumerate() { m[k] = vals[i].abs(); }
    let mut c = [0.0; 4];
    for r in 0..4 { c[r] = vecs[idx[0]][r] * vecs[idx[0]][r]; }
    (m, c)
}

/// Chargino masses (ascending) from the singular values of `[[M_2, sqrt2 M_W s_b], [sqrt2 M_W c_b, mu]]`.
fn charginos(m2: f64, mu: f64, tan_beta: f64) -> [f64; 2] {
    let beta = tan_beta.atan();
    let mw2 = M_Z_GEV * M_Z_GEV * (1.0 - SIN2_THETA_W_MZ);
    let tr = m2 * m2 + mu * mu + 2.0 * mw2;
    let det = m2 * mu - mw2 * (2.0 * beta).sin();
    let disc = (tr * tr - 4.0 * det * det).max(0.0).sqrt();
    [(0.5 * (tr - disc)).max(0.0).sqrt(), (0.5 * (tr + disc)).sqrt()]
}

/// `(m1^2, m2^2, cos^2 theta)` of the 2 by 2 matrix `[[a, c], [c, d]]`: `m1 <= m2`, `cos^2` the left
/// fraction of the lighter state.
fn mix2(a: f64, d: f64, c: f64) -> (f64, f64, f64) {
    let mean = 0.5 * (a + d);
    let r = (0.25 * (a - d) * (a - d) + c * c).sqrt();
    let (l1, l2) = (mean - r, mean + r);
    let den = c * c + (l1 - a) * (l1 - a);
    let cos2 = if den < 1e-300 { if a <= d { 1.0 } else { 0.0 } } else { c * c / den };
    (l1, l2, cos2)
}

// =============================== the threshold function and the spectrum ===============================

/// `I(a, b, c) = [a b ln(a/b) + b c ln(b/c) + c a ln(c/a)] / [(a-b)(b-c)(a-c)]`, arguments masses squared.
pub fn i_fn(a: f64, b: f64, c: f64) -> f64 {
    let near = |x: f64, y: f64| (x - y).abs() < 1e-4 * x.max(y);
    let two = |x: f64, z: f64| {
        if near(x, z) { 0.5 / x } else { (x - z - z * (x / z).ln()) / ((x - z) * (x - z)) }
    };
    if near(a, b) { return two(0.5 * (a + b), c); }
    if near(b, c) { return two(0.5 * (b + c), a); }
    if near(a, c) { return two(0.5 * (a + c), b); }
    (a * b * (a / b).ln() + b * c * (b / c).ln() + c * a * (c / a).ln()) / ((a - b) * (b - c) * (a - c))
}

/// Lightest partner.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Lsp { Neutralino, Chargino, Stau, Sneutrino, Slepton, Squark, Stop, Sbottom, Gluino }

/// The spectrum at the partner scale `q`. Masses in GeV.
#[derive(Debug, Clone, Copy)]
pub struct Spectrum {
    pub q: f64,
    pub state: State,
    pub tan_beta: f64,
    /// Signed `mu`.
    pub mu: f64,
    pub gluino: f64,
    pub stop: [f64; 2],
    pub sbottom: [f64; 2],
    pub stau: [f64; 2],
    pub snu_tau: f64,
    /// First and second family: `u_L, u_R, d_L, d_R`.
    pub squark1: [f64; 4],
    /// First and second family: `e_L, e_R, nu`.
    pub slepton1: [f64; 3],
    pub chi0: [f64; 4],
    /// Squared components `(B, W, H_d, H_u)` of the lightest neutralino.
    pub chi0_1: [f64; 4],
    pub chi_pm: [f64; 2],
    pub m_h: f64,
    pub m_hh: f64,
    pub m_a: f64,
    pub m_hpm: f64,
    /// `cos^2` of the stop and sbottom mixing angles (left fraction of the lighter state).
    pub cos2_t: f64,
    pub cos2_b: f64,
    pub delta_b: f64,
    pub lsp: Lsp,
    pub lsp_mass: f64,
}

fn sq(x: f64) -> f64 { x * x }

/// Build the spectrum from a state at scale `q`, for the sign of `mu` (`+1.0` or `-1.0`).
fn build(s: &State, q: f64, tb: f64, sign: f64) -> R<Spectrum> {
    let mu2 = mu_squared(s.mhu2, s.mhd2, tb);
    if !(mu2 > 0.0) { return Err(Refuse::OutOfRange("no electroweak symmetry breaking: mu^2 <= 0")); }
    let mu = sign.signum() * mu2.sqrt();
    let beta = tb.atan();
    let (sb, cb) = (beta.sin(), beta.cos());
    let c2b = (1.0 - tb * tb) / (1.0 + tb * tb);
    let mz2 = M_Z_GEV * M_Z_GEV;
    let sw2 = SIN2_THETA_W_MZ;
    let v = V_EW / SQRT_2;
    let (mt, mb, ml) = (s.y[0] * v * sb, s.y[1] * v * cb, s.y[2] * v * cb);
    let d_term = |t3: f64, qe: f64| (t3 - qe * sw2) * mz2 * c2b;

    let (st1, st2, cos2_t) = mix2(s.mq3 + mt * mt + d_term(0.5, 2.0 / 3.0), s.mu3 + mt * mt + d_term(0.0, -2.0 / 3.0), mt * (s.a[0] - mu / tb));
    let (sb1, sb2, cos2_b) = mix2(s.mq3 + mb * mb + d_term(-0.5, -1.0 / 3.0), s.md3 + mb * mb + d_term(0.0, 1.0 / 3.0), mb * (s.a[1] - mu * tb));
    let (ta1, ta2, _) = mix2(s.ml3 + ml * ml + d_term(-0.5, -1.0), s.me3 + ml * ml + d_term(0.0, 1.0), ml * (s.a[2] - mu * tb));
    let nu3 = s.ml3 + 0.5 * mz2 * c2b;
    let ul = s.mq1 + d_term(0.5, 2.0 / 3.0);
    let ur = s.mu1 + d_term(0.0, -2.0 / 3.0);
    let dl = s.mq1 + d_term(-0.5, -1.0 / 3.0);
    let dr = s.md1 + d_term(0.0, 1.0 / 3.0);
    let el = s.ml1 + d_term(-0.5, -1.0);
    let er = s.me1 + d_term(0.0, 1.0);
    let nu1 = s.ml1 + 0.5 * mz2 * c2b;
    let m_a2 = s.mhu2 + s.mhd2 + 2.0 * mu2;
    let all = [st1, st2, sb1, sb2, ta1, ta2, nu3, ul, ur, dl, dr, el, er, nu1, m_a2];
    if all.iter().any(|x| !(*x > 0.0)) { return Err(Refuse::OutOfRange("a mass squared is negative at the partner scale")); }
    let mw2 = mz2 * (1.0 - sw2);
    let c2 = c2b * c2b;
    let sum = m_a2 + mz2;
    let disc = (sum * sum - 4.0 * m_a2 * mz2 * c2).max(0.0).sqrt();
    let (mh2, mhh2) = (0.5 * (sum - disc), 0.5 * (sum + disc));

    let (chi0, chi0_1) = neutralinos(s.m[0], s.m[1], mu, tb);
    let chi_pm = charginos(s.m[1], mu, tb);
    let gl = s.m[2].abs();

    // Delta_b, SPA Eq. 27 (hep-ph/0511344)
    let a_s = 4.0 * PI / s.inv[2] / (4.0 * PI);
    let g2 = 4.0 * PI / s.inv[1];
    let m3 = s.m[2];
    let m2 = s.m[1];
    let gl_term = 2.0 * a_s / (3.0 * PI) * m3 * mu * tb * i_fn(sb1, sb2, m3 * m3);
    let top_term = sq(s.y[0]) / L16 * s.a[0] * mu * tb * i_fn(st1, st2, mu2);
    let wino = -g2 / L16 * m2 * mu * tb
        * (cos2_t * i_fn(st1, m2 * m2, mu2) + (1.0 - cos2_t) * i_fn(st2, m2 * m2, mu2)
            + 0.5 * (cos2_b * i_fn(sb1, m2 * m2, mu2) + (1.0 - cos2_b) * i_fn(sb2, m2 * m2, mu2)));
    let delta_b = gl_term + top_term + wino;

    let cand = [
        (chi0[0], Lsp::Neutralino), (chi_pm[0], Lsp::Chargino), (ta1.sqrt(), Lsp::Stau), (nu3.sqrt().min(nu1.sqrt()), Lsp::Sneutrino),
        (el.sqrt().min(er.sqrt()), Lsp::Slepton), (ul.sqrt().min(ur.sqrt()).min(dl.sqrt()).min(dr.sqrt()), Lsp::Squark),
        (st1.sqrt(), Lsp::Stop), (sb1.sqrt(), Lsp::Sbottom), (gl, Lsp::Gluino),
    ];
    let (lsp_mass, lsp) = cand.iter().fold((f64::INFINITY, Lsp::Gluino), |a, &(m, l)| if m < a.0 { (m, l) } else { a });
    Ok(Spectrum {
        q, state: *s, tan_beta: tb, mu, gluino: gl,
        stop: [st1.sqrt(), st2.sqrt()], sbottom: [sb1.sqrt(), sb2.sqrt()], stau: [ta1.sqrt(), ta2.sqrt()], snu_tau: nu3.sqrt(),
        squark1: [ul.sqrt(), ur.sqrt(), dl.sqrt(), dr.sqrt()], slepton1: [el.sqrt(), er.sqrt(), nu1.sqrt()],
        chi0, chi0_1, chi_pm, m_h: mh2.sqrt(), m_hh: mhh2.sqrt(), m_a: m_a2.sqrt(), m_hpm: (m_a2 + mw2).sqrt(),
        cos2_t, cos2_b, delta_b, lsp, lsp_mass,
    })
}

/// The partner scale `Q = sqrt(m_t1 m_t2)` by fixed-point iteration, and the spectrum there.
/// `q_start` is the first guess (GeV).
pub fn spectrum_from(b: &Boundary, s: &Soft, o: &Opts, sign: f64, q_start: f64) -> R<Spectrum> {
    let mut q = q_start.max(100.0);
    let mut st = flow(b, s, o, q)?;
    for it in 0..40 {
        let tb = b.tan_beta;
        let mu2 = mu_squared(st.mhu2, st.mhd2, tb);
        if !(mu2 > 0.0) { return Err(Refuse::OutOfRange("no electroweak symmetry breaking: mu^2 <= 0")); }
        let mu = mu2.sqrt();
        let beta = tb.atan();
        let c2b = (1.0 - tb * tb) / (1.0 + tb * tb);
        let mt = st.y[0] * V_EW / SQRT_2 * beta.sin();
        let mz2 = M_Z_GEV * M_Z_GEV;
        let a = st.mq3 + mt * mt + (0.5 - 2.0 / 3.0 * SIN2_THETA_W_MZ) * mz2 * c2b;
        let d = st.mu3 + mt * mt + 2.0 / 3.0 * SIN2_THETA_W_MZ * mz2 * c2b;
        let (l1, l2, _) = mix2(a, d, mt * (st.a[0] - mu / tb));
        if !(l1 > 0.0) { return Err(Refuse::OutOfRange("a mass squared is negative at the partner scale")); }
        let qn = (l1 * l2).sqrt().sqrt().clamp(100.0, 1.0e5);
        if (qn / q - 1.0).abs() < 1e-3 || it == 39 {
            return build(&st, q, tb, sign);
        }
        let r = integrate(st.to_arr(), o, q.ln(), qn.ln())?;
        st = State::from_arr(&r);
        q = qn;
    }
    build(&st, q, b.tan_beta, sign)
}

/// SPLIT-SPECTRUM-2's `spectrum_at`: the spectrum built from a state at scale `q` (the private `build`, reachable).
pub fn spectrum_at(s: &State, q: f64, tb: f64, sign: f64) -> R<Spectrum> { build(s, q, tb, sign) }

/// [`spectrum_from`] starting at 1 TeV.
pub fn spectrum(b: &Boundary, s: &Soft, o: &Opts, sign: f64) -> R<Spectrum> {
    spectrum_from(b, s, o, sign, 1000.0)
}

/// `Delta_b` of the spectrum (SPA convention, enters `m_b = y v cos(beta) / sqrt 2 / (1 + Delta_b)`).
pub fn delta_b(sp: &Spectrum) -> f64 { sp.delta_b }

/// Carena-Pokorski-Wagner effective supersymmetric threshold, hep-ph/9303202 Eq. 16.
pub fn t_susy(sp: &Spectrum) -> f64 {
    let ln_mean = |v: &[f64]| (v.iter().map(|x| x.max(M_Z_GEV).ln()).sum::<f64>() / v.len() as f64).exp();
    let sq_all = [
        sp.squark1[0], sp.squark1[1], sp.squark1[2], sp.squark1[3], sp.squark1[0], sp.squark1[1], sp.squark1[2], sp.squark1[3],
        sp.stop[0], sp.stop[1], sp.sbottom[0], sp.sbottom[1],
    ];
    let sl_all = [
        sp.slepton1[0], sp.slepton1[1], sp.slepton1[2], sp.slepton1[0], sp.slepton1[1], sp.slepton1[2],
        sp.stau[0], sp.stau[1], sp.snu_tau,
    ];
    let m_q = ln_mean(&sq_all);
    let m_l = ln_mean(&sl_all);
    let m_hino = sp.mu.abs().max(M_Z_GEV);
    let m_wino = sp.state.m[1].abs().max(M_Z_GEV);
    let m_g = sp.gluino.max(M_Z_GEV);
    let m_h = sp.m_a.max(M_Z_GEV);
    m_hino * (m_wino / m_g).powf(28.0 / 19.0)
        * ((m_l / m_q).powf(3.0 / 19.0) * (m_h / m_hino).powf(3.0 / 19.0) * (m_wino / m_hino).powf(4.0 / 19.0))
}

// =============================== the unification table (self-consistency in T_SUSY) ===============================

/// `M_U`, `1/alpha_U` and `y_U` at nine superpartner scales between 300 and 10000 GeV, interpolated in `ln m_S`.
#[derive(Debug, Clone)]
pub struct UnifTable {
    pub tan_beta: f64,
    ln_m: Vec<f64>,
    ln_mu: Vec<f64>,
    inv_u: Vec<f64>,
    y_u: Vec<f64>,
}
impl UnifTable {
    pub fn build(tan_beta: f64) -> R<UnifTable> {
        let (lo, hi) = (300.0f64.ln(), 10000.0f64.ln());
        let n = 9;
        let mut t = UnifTable { tan_beta, ln_m: vec![], ln_mu: vec![], inv_u: vec![], y_u: vec![] };
        for k in 0..n {
            let lm = lo + (hi - lo) * k as f64 / (n - 1) as f64;
            let p = masses::Point::new(lm.exp(), tan_beta);
            let g = masses::gut(&p)?;
            let yu = masses::solve_yu(&p, &g)?;
            t.ln_m.push(lm);
            t.ln_mu.push(g.m_u.ln());
            t.inv_u.push(g.inv_u);
            t.y_u.push(yu);
        }
        Ok(t)
    }
    fn interp(&self, v: &[f64], lm: f64) -> f64 {
        let lm = lm.clamp(self.ln_m[0], *self.ln_m.last().unwrap());
        let n = self.ln_m.len();
        let k = (0..n - 1).rev().find(|&k| self.ln_m[k] <= lm).unwrap_or(0);
        let f = (lm - self.ln_m[k]) / (self.ln_m[k + 1] - self.ln_m[k]);
        v[k] + f * (v[k + 1] - v[k])
    }
    /// The unified boundary for a superpartner scale `m_s` (GeV).
    pub fn boundary(&self, m_s: f64) -> Boundary {
        let lm = m_s.ln();
        Boundary::unified(self.interp(&self.ln_mu, lm).exp(), self.interp(&self.inv_u, lm), self.interp(&self.y_u, lm), self.tan_beta)
    }
}

/// Two passes: the table at `m_S = 1 TeV`, then at the first pass's `T_SUSY`. Returns the second
/// spectrum, its `T_SUSY`, and the boundary it used.
pub fn spectrum_self_consistent(tab: &UnifTable, s: &Soft, o: &Opts, sign: f64) -> R<(Spectrum, f64, Boundary)> {
    let b1 = tab.boundary(1000.0);
    let sp1 = spectrum(&b1, s, o, sign)?;
    let t1 = t_susy(&sp1);
    let b2 = tab.boundary(t1.clamp(300.0, 10000.0));
    let sp2 = spectrum_from(&b2, s, o, sign, sp1.q)?;
    let t2 = t_susy(&sp2);
    Ok((sp2, t2, b2))
}

// =============================== proton decay, dimension five ===============================

/// Inputs of the Higgsino-dressed `RRRR` amplitude for `p -> K+ nu-bar_tau`.
#[derive(Debug, Clone, Copy)]
pub struct ProtonInput {
    /// Coloured-Higgs(ino) mass, GeV.
    pub m_hc: f64,
    pub y_t: f64,
    pub y_tau: f64,
    pub y_s: f64,
    /// Higgsino mass `|mu|`, GeV.
    pub mu: f64,
    /// Right-handed stop and stau masses squared, GeV^2.
    pub m_stop_r2: f64,
    pub m_stau_r2: f64,
    /// Hadronic matrix element, GeV^2.
    pub w: f64,
    /// Short-distance factor.
    pub a_s: f64,
}

/// `f(mu, a, b) = mu/(a-b) [a/(mu^2-a) ln(mu^2/a) - b/(mu^2-b) ln(mu^2/b)]` (GeV^-1), `a`, `b` masses squared.
pub fn loop_f(mu: f64, a: f64, b: f64) -> f64 {
    let m2 = mu * mu;
    let g = |x: f64| {
        let d = m2 - x;
        if (d / m2).abs() < 1e-4 { x / m2 * (1.0 + 0.5 * d / m2) } else { x / d * (m2 / x).ln() }
    };
    let gp = |x: f64| {
        let d = m2 - x;
        if (d / m2).abs() < 1e-4 { (0.5 + d / m2 / 3.0) / m2 } else { ((m2 / x).ln() * m2 - d) / (d * d) }
    };
    if (a - b).abs() < 1e-6 * a.max(b) { mu * gp(0.5 * (a + b)) } else { mu * (g(a) - g(b)) / (a - b) }
}

/// Partial lifetime of `p -> K+ nu-bar_tau`, years.
pub fn proton_k_nu_years(p: &ProtonInput) -> R<f64> {
    if !(p.m_hc > 0.0 && p.mu > 0.0 && p.m_stop_r2 > 0.0 && p.m_stau_r2 > 0.0) {
        return Err(Refuse::OutOfRange("masses must be positive"));
    }
    let c = p.a_s / p.m_hc * (p.y_t * p.y_t * p.y_tau * p.y_s * V_US * V_TD / L16) * loop_f(p.mu, p.m_stop_r2, p.m_stau_r2);
    let gamma = M_PROTON_GEV / (32.0 * PI) * sq(1.0 - sq(M_K_GEV / M_PROTON_GEV)) * sq(c * p.w);
    if !(gamma > 0.0) { return Err(Refuse::OutOfRange("zero rate")); }
    crate::finite(HBAR_GEV_S / gamma / YEAR_S, "lifetime")
}

/// The proton inputs of a spectrum: `M_HC = m_u`, Yukawas at `Q`, `y_s = m_s(M_Z)/(v cos beta)`.
pub fn proton_input(sp: &Spectrum, m_u: f64, w: f64) -> ProtonInput {
    let cb = sp.tan_beta.atan().cos();
    ProtonInput {
        m_hc: m_u, y_t: sp.state.y[0], y_tau: sp.state.y[2], y_s: m_s_mz() / (V_EW / SQRT_2 * cb), mu: sp.mu.abs(),
        m_stop_r2: sp.state.mu3, m_stau_r2: sp.state.me3, w, a_s: 1.25,
    }
}

// =============================== the scan ===============================

/// The staked grid.
#[derive(Debug, Clone)]
pub struct Grid {
    pub m_half: Vec<f64>,
    pub m0: Vec<f64>,
    pub a: Vec<f64>,
    pub rho: Vec<f64>,
    pub delta: Vec<f64>,
}
fn logspace(lo: f64, hi: f64, n: usize) -> Vec<f64> {
    (0..n).map(|k| (lo.ln() + (hi.ln() - lo.ln()) * k as f64 / (n - 1) as f64).exp()).collect()
}
impl Grid {
    pub fn stake() -> Grid {
        Grid {
            m_half: logspace(250.0, 4000.0, 12), m0: logspace(250.0, 20000.0, 14), a: vec![-3.0, -2.0, -1.0, 0.0, 1.0],
            rho: vec![0.8, 1.0, 1.2, 1.4], delta: vec![0.0, 0.25, 0.5, 1.0, 1.5, 2.0, 3.0],
        }
    }
    pub fn len(&self) -> usize { self.m_half.len() * self.m0.len() * self.a.len() * self.rho.len() * self.delta.len() }
}

/// The band `Delta_b` must lie in (MASSES1_RESULTS) and the window `T_SUSY` must lie in (RUNNING1_RESULTS).
pub const DELTA_B_BAND: (f64, f64) = (0.14, 0.26);
pub const T_WINDOW: (f64, f64) = (522.0, 1724.0);

/// One grid point that survives, for one sign of `mu`.
#[derive(Debug, Clone, Copy)]
pub struct Record {
    pub soft: Soft,
    pub sign: f64,
    pub sp: Spectrum,
    pub t_susy: f64,
    pub m_u: f64,
    pub inv_u: f64,
    pub tau_k_nu: f64,
    pub tau_k_nu_w_hi: f64,
}

/// Counts and survivors of a scan.
#[derive(Debug, Clone, Default)]
pub struct ScanOut {
    pub total: usize,
    pub no_ewsb: usize,
    pub tachyon: usize,
    pub pole: usize,
    pub ewsb_ok: usize,
    /// EWSB points with `T_SUSY` in the window (sign independent).
    pub ewsb_and_t: usize,
    /// Per sign `[+, -]`: EWSB and `Delta_b` in band; `Delta_b` in band and `T` in window (EWSB implied).
    pub ewsb_and_db: [usize; 2],
    pub all_three: [usize; 2],
    pub survivors: Vec<Record>,
}

pub fn scan(grid: &Grid, tab: &UnifTable, o: &Opts) -> ScanOut {
    let mut out = ScanOut::default();
    for &mh in &grid.m_half {
        for &m0 in &grid.m0 {
            for &a in &grid.a {
                for &rho in &grid.rho {
                    for &dl in &grid.delta {
                        out.total += 1;
                        let m0sq = m0 * m0;
                        let soft = Soft { m_half: mh, m0, a0: a * m0, mhu2: (rho * rho - 0.5 * dl) * m0sq, mhd2: (rho * rho + 0.5 * dl) * m0sq };
                        let plus = spectrum_self_consistent(tab, &soft, o, 1.0);
                        let (sp, t, bnd) = match plus {
                            Ok(x) => x,
                            Err(Refuse::OutOfRange(m)) if m.starts_with("no electroweak") => { out.no_ewsb += 1; continue; }
                            Err(Refuse::OutOfRange(_)) => { out.tachyon += 1; continue; }
                            Err(Refuse::NotFinite(_)) => { out.pole += 1; continue; }
                        };
                        out.ewsb_ok += 1;
                        let in_t = t >= T_WINDOW.0 && t <= T_WINDOW.1;
                        if in_t { out.ewsb_and_t += 1; }
                        // the sign of mu changes only Delta_b and the neutralino/chargino mixing: rebuild at the same Q
                        for (k, sign) in [1.0f64, -1.0].iter().enumerate() {
                            let spk = if k == 0 { sp } else {
                                match spectrum_from(&bnd, &soft, o, *sign, sp.q) { Ok(x) => x, Err(_) => continue }
                            };
                            let db = spk.delta_b;
                            let in_db = db >= DELTA_B_BAND.0 && db <= DELTA_B_BAND.1;
                            if in_db { out.ewsb_and_db[k] += 1; }
                            if in_db && in_t {
                                out.all_three[k] += 1;
                                let (w1, w2) = (0.049, 0.139);
                                let tau = proton_k_nu_years(&proton_input(&spk, bnd.m_u, w1)).unwrap_or(f64::INFINITY);
                                let tau2 = proton_k_nu_years(&proton_input(&spk, bnd.m_u, w2)).unwrap_or(f64::INFINITY);
                                out.survivors.push(Record {
                                    soft, sign: *sign, sp: spk, t_susy: t, m_u: bnd.m_u, inv_u: bnd.inv[0],
                                    tau_k_nu: tau, tau_k_nu_w_hi: tau2,
                                });
                            }
                        }
                    }
                }
            }
        }
    }
    out
}
