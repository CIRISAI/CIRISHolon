//! JOIN-RATE-1 (`conformance/unify/JOIN_RATE1_STAKE.md`, frozen at `c41d2a36`; amendment 1): the referee's closed forms and
//! integrations, in the operation order the host (`engine/kernel/join_rate1.mjs`) uses, for G-ARITH.
//!
//! Transcribed from Garbrecht, Glowna and Schwaller, arXiv:1303.5498v1 (page numbers of the PDF): Eq. (21) (page 10), Eq. (58)
//! (page 19), Eq. (60) (page 20), Eq. (96) (page 30), Eq. (97) (page 31), Eq. (104) and Eq. (105) (Appendix A, page 36), Table 1
//! (page 37). The engine's read `read0` is `holon-kernel-ref`'s `Ts::read_y` kind 0, in its operation order. The secondary row's
//! running calls the record's `running::run_one_loop` with `running::MSSM` and the one-loop part of `masses::yuk_beta_parts`.
use crate::masses::yuk_beta_parts;
use crate::running::{run_one_loop, MSSM};
use std::f64::consts::PI;

/// The engine's kind-0 read on `(A, B, X)`: `Ts::read_y` kind 0, operation for operation.
pub fn read0(y: &mut [f64; 3], s2: f64, c2: f64, e: f64) {
    let vec3 = [s2, -s2, c2];
    let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
    let f = (e - 1.0) * c;
    for j in 0..3 {
        y[j] += f * vec3[j];
    }
}
/// Plant P-ENG-T: `(y0 + y1)` in place of `(y0 - y1)`.
pub fn read0_plant(y: &mut [f64; 3], s2: f64, c2: f64, e: f64) {
    let vec3 = [s2, -s2, c2];
    let c = 0.5 * s2 * (y[0] + y[1]) + c2 * y[2];
    let f = (e - 1.0) * c;
    for j in 0..3 {
        y[j] += f * vec3[j];
    }
}
/// The tau-basis off-diagonal of `(A, B, X)` as the read computes it.
pub fn offdiag(y: &[f64; 3], s2: f64, c2: f64) -> f64 {
    0.5 * s2 * (y[0] - y[1]) + c2 * y[2]
}

/// Eq. (21)'s off-diagonal system, `q_R` held at zero: classical RK4 on the symmetric `q_l = (a, b, x)`, `h = diag(ht, ho)`,
/// `gamma`; `half` false is plant P-INT-HALF. Returns `-ln(x(t_end)) / t_end` after `n` steps of `dt` from `x = 1`.
pub fn int_rate(gamma: f64, ht: f64, ho: f64, n: usize, dt: f64, half: bool) -> f64 {
    let (h1, h2) = (ht * ht, ho * ho);
    let k = if half { gamma / 2.0 } else { gamma };
    let rhs = |q: [f64; 3]| -> [f64; 3] { [-k * (h1 * q[0] + q[0] * h1), -k * (h2 * q[1] + q[1] * h2), -k * (h1 * q[2] + q[2] * h2)] };
    let mut q = [0.0, 0.0, 1.0];
    for _ in 0..n {
        let k1 = rhs(q);
        let k2 = rhs([q[0] + 0.5 * dt * k1[0], q[1] + 0.5 * dt * k1[1], q[2] + 0.5 * dt * k1[2]]);
        let k3 = rhs([q[0] + 0.5 * dt * k2[0], q[1] + 0.5 * dt * k2[1], q[2] + 0.5 * dt * k2[2]]);
        let k4 = rhs([q[0] + dt * k3[0], q[1] + dt * k3[1], q[2] + dt * k3[2]]);
        for j in 0..3 {
            q[j] += dt / 6.0 * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
        }
    }
    -q[2].ln() / (n as f64 * dt)
}
/// The off-diagonal closed form, `(gamma / 2)(ht^2 + ho^2)`.
pub fn int_closed(gamma: f64, ht: f64, ho: f64) -> f64 {
    gamma / 2.0 * (ht * ht + ho * ho)
}
/// `F_half`, the two named closed forms' ratio: `((c / 2)(y^2 + ho^2)) / (c y^2)`.
pub fn f_half(c: f64, y: f64, ho: f64) -> f64 {
    (c / 2.0 * (y * y + ho * ho)) / (c * y * y)
}

/// Eq. (97) over `T`: `g1sq` in the Standard Model's normalisation, `ln` natural (`log10` with `ten`, plant P-LOG10).
pub fn gamma97(g1sq: f64, g2sq: f64, htsq: f64, ten: bool) -> f64 {
    let lg = |x: f64| if ten { x.log10() } else { x.ln() };
    let g = 0.5 * (3.0 * g2sq + g1sq);
    1.32e-3 * htsq + 3.72e-3 * g + 8.31e-4 * g * lg(1.0 / g) + 4.74e-3 * g1sq + 1.67e-3 * g1sq * lg(1.0 / g1sq) + 1.7e-3 * g
}
/// `G_l = (1/2)(3 g2^2 + g1^2)` and `G_R = 2 g1^2`.
pub fn gl(g1sq: f64, g2sq: f64) -> f64 {
    0.5 * (3.0 * g2sq + g1sq)
}
pub fn gr(g1sq: f64) -> f64 {
    2.0 * g1sq
}
/// Eq. (97) with the two t-channel terms moved from fit (60) to the semi-analytic (58).
pub fn gamma58(g1sq: f64, g2sq: f64, htsq: f64) -> f64 {
    let mut r = gamma97(g1sq, g2sq, htsq, false);
    for g in [gl(g1sq, g2sq), gr(g1sq)] {
        r += (4.40e-3 - 3.72e-3) * g - (9.33e-4 - 8.31e-4) * g * g.ln();
    }
    r
}
/// The band's terms at one row's couplings: `(d58, dNLO, d12)`.
pub fn band_terms(g1sq: f64, g2sq: f64, htsq: f64) -> (f64, f64, f64) {
    let r = gamma97(g1sq, g2sq, htsq, false);
    let d58 = (gamma58(g1sq, g2sq, htsq) - r).abs() / r;
    let dnlo = 0.20 * (gl(g1sq, g2sq) / 0.3);
    let d12 = 0.15 * (1.7e-3 * gl(g1sq, g2sq)) / r;
    (d58, dnlo, d12)
}

// ---------------------------------------------------------------- the paper's Standard Model running (Appendix A)
/// Appendix A's inputs: `alpha_i(M_Z)` (alpha_1 in the unified normalisation), `h_t(M_Z)`, and `M_Z`.
pub const GGS_ALPHA_MZ: [f64; 3] = [0.0169, 0.0338, 0.1184];
pub const GGS_HT_MZ: f64 = 0.998;
pub const MZ: f64 = 91.1876;
pub const GGS_B: [f64; 3] = [41.0 / 10.0, -19.0 / 6.0, -7.0];
/// Eq. (104): `alpha_i(mu)`.
pub fn ggs_alpha(mu: f64) -> [f64; 3] {
    let l = (mu / MZ).ln();
    let mut a = [0.0; 3];
    for i in 0..3 {
        a[i] = 1.0 / (1.0 / GGS_ALPHA_MZ[i] - GGS_B[i] / (2.0 * PI) * l);
    }
    a
}
/// Eq. (105) read for `h_t^2`, RK4 in `ln mu`, `n` steps from `M_Z`: `k1` is `17/54` (printed) or `17/90` (plant P-1790).
pub fn ggs_htsq(mu: f64, k1: f64, n: usize) -> f64 {
    let rhs = |t: f64, s: f64| -> f64 {
        let a = ggs_alpha(t.exp());
        9.0 / 2.0 * (s / (8.0 * PI * PI)) * (s - 4.0 * PI * (k1 * a[0] + a[1] / 2.0 + 16.0 / 9.0 * a[2]))
    };
    let (t0, t1) = (MZ.ln(), mu.ln());
    let dt = (t1 - t0) / n as f64;
    let mut s = GGS_HT_MZ * GGS_HT_MZ;
    for i in 0..n {
        let t = t0 + dt * i as f64;
        let k_1 = rhs(t, s);
        let k_2 = rhs(t + 0.5 * dt, s + 0.5 * dt * k_1);
        let k_3 = rhs(t + 0.5 * dt, s + 0.5 * dt * k_2);
        let k_4 = rhs(t + dt, s + dt * k_3);
        s += dt / 6.0 * (k_1 + 2.0 * k_2 + 2.0 * k_3 + k_4);
    }
    s
}
/// The paper's couplings at `mu`: `(g1sq` in the Standard Model's normalisation, `g2sq, g3sq, htsq)`; `gut` true is plant P-G1.
pub fn ggs_couplings(mu: f64, k1: f64, n: usize, gut: bool) -> [f64; 4] {
    let a = ggs_alpha(mu);
    let n1 = if gut { 1.0 } else { 3.0 / 5.0 };
    [n1 * 4.0 * PI * a[0], 4.0 * PI * a[1], 4.0 * PI * a[2], ggs_htsq(mu, k1, n)]
}

// ---------------------------------------------------------------- the secondary row: the MSSM's one-loop running above M_U
/// From `M_U` at `1/alpha_i = inv` (unified normalisation) and `y = (y_t, y_b, y_tau)` to `mu`, `n` RK4 steps in `ln mu`:
/// `(g1sq` in the Standard Model's normalisation, `g2sq, htsq)`.
pub fn mssm_above(inv: f64, mu_u: f64, y0: [f64; 3], mu: f64, n: usize) -> [f64; 3] {
    let gs = |t: f64| -> [f64; 3] {
        let v = run_one_loop([inv; 3], MSSM, mu_u, t.exp()).expect("run_one_loop");
        [4.0 * PI / v[0], 4.0 * PI / v[1], 4.0 * PI / v[2]]
    };
    let rhs = |t: f64, y: [f64; 3]| -> [f64; 3] {
        let (one, _) = yuk_beta_parts(gs(t), y);
        let k = 16.0 * PI * PI;
        [one[0] / k, one[1] / k, one[2] / k]
    };
    let (t0, t1) = (mu_u.ln(), mu.ln());
    let dt = (t1 - t0) / n as f64;
    let mut y = y0;
    for i in 0..n {
        let t = t0 + dt * i as f64;
        let k1 = rhs(t, y);
        let k2 = rhs(t + 0.5 * dt, [y[0] + 0.5 * dt * k1[0], y[1] + 0.5 * dt * k1[1], y[2] + 0.5 * dt * k1[2]]);
        let k3 = rhs(t + 0.5 * dt, [y[0] + 0.5 * dt * k2[0], y[1] + 0.5 * dt * k2[1], y[2] + 0.5 * dt * k2[2]]);
        let k4 = rhs(t + dt, [y[0] + dt * k3[0], y[1] + dt * k3[1], y[2] + dt * k3[2]]);
        for j in 0..3 {
            y[j] += dt / 6.0 * (k1[j] + 2.0 * k2[j] + 2.0 * k3[j] + k4[j]);
        }
    }
    let g = gs(t1);
    [3.0 / 5.0 * g[0], g[1], y[0] * y[0]]
}

/// `T* = M_Pl / sqrt(h n')`, `h = hc sqrt(g*)`, as `third_join1.mjs` line 29 forms it.
pub fn t_star(pl: f64, hc: f64, gstar: f64, n: f64) -> f64 {
    pl / (hc * gstar.sqrt() * n).sqrt()
}
