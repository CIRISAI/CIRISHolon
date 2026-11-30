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
