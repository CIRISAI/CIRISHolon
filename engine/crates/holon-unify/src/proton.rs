//! The proton lifetime at a unification scale: `tau = k M^4 / (alpha_G^2 m_p^5)`.

use crate::{finite, units::*, Refuse, R};

/// Lifetime in years for a gauge-boson mass `m_gev`, inverse unified coupling `alpha_inv` and
/// prefactor `k` (of order one; `1.0` is the bare formula).
pub fn lifetime_years(m_gev: f64, alpha_inv: f64, k: f64) -> R<f64> {
    if !(m_gev > 0.0 && alpha_inv > 0.0 && k > 0.0) {
        return Err(Refuse::OutOfRange("mass, inverse coupling and prefactor must be positive"));
    }
    let per_gev = k * m_gev.powi(4) * alpha_inv * alpha_inv / M_PROTON_GEV.powi(5);
    finite(per_gev * HBAR_GEV_S / YEAR_S, "lifetime")
}

/// Super-Kamiokande's lower limit on `p -> e+ pi0`, years.
pub const SUPER_K_E_PI0_YEARS: f64 = 2.4e34;
