//! Measured inputs and the frame's epoch. Each constant names its source; a campaign that needs a
//! value not here adds it here with its source, so every module reads one table.

/// Planck mass, GeV (CODATA 2018), as `holon-closure::frame` uses.
pub const M_PLANCK_GEV: f64 = 1.220_890e19;
/// Z boson mass, GeV (PDG).
pub const M_Z_GEV: f64 = 91.1876;
/// Proton mass, GeV (CODATA 2018).
pub const M_PROTON_GEV: f64 = 0.938_272_088_16;
/// 1 / alpha_em at M_Z, MS-bar (PDG, grand-unification review).
pub const ALPHA_EM_INV_MZ: f64 = 127.930;
/// sin^2(theta_W) at M_Z, MS-bar (PDG).
pub const SIN2_THETA_W_MZ: f64 = 0.231_22;
/// alpha_s at M_Z (PDG).
pub const ALPHA_S_MZ: f64 = 0.1180;
/// hbar in GeV s.
pub const HBAR_GEV_S: f64 = 6.582_119_569e-25;
/// Seconds in a Julian year.
pub const YEAR_S: f64 = 3.155_76e7;

/// The origin of matter on the frame's own walk, GeV: lower and upper end
/// (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`, washout 10 and 46).
pub const EPOCH_GEV: (f64, f64) = (1.25e16, 1.85e16);
/// The epoch at which the joining relation meets the measured horizon, GeV
/// (`OBJECT.md`, "The frame's own walk: the measured result", item 4).
pub const EPOCH_JOIN_GEV: f64 = 1.35e16;
/// The epoch FRAME-JOIN-1 measured at its staked inputs, GeV (`conformance/omega/FRAME_JOIN1_RESULTS.md`).
pub const EPOCH_JOIN1_GEV: f64 = 1.88e16;

// ---- appended for RUNNING1 (`conformance/unify/RUNNING1_STAKE.md`), each with its source ----

/// 1 / alpha_em at M_Z, MS-bar: 127.951 +- 0.009 (PDG 2024, "Grand Unified Theories", Eq. 93.4).
pub const PDG24_ALPHA_EM_INV_MZ: f64 = 127.951;
/// sin^2(theta_W) at M_Z, MS-bar: 0.23122 +- 0.00004 (PDG 2024, "Grand Unified Theories", Eq. 93.5).
pub const PDG24_SIN2_THETA_W_MZ: f64 = 0.231_22;
/// alpha_s(M_Z): 0.1179 +- 0.0009 (PDG 2024, QCD review; the 0.1179 of "Grand Unified Theories" Eq. 93.9).
pub const PDG24_ALPHA_S_MZ: f64 = 0.1179;
/// Standard Model top Yukawa `sqrt(2) m_t / v` at M_Z: y_t(M_t = 173.15) = 0.93587 (Buttazzo et al.,
/// arXiv:1307.3536) run down one loop to M_Z gives 0.967, rounded.
pub const YT_SM_MZ: f64 = 0.97;
/// Standard Model bottom Yukawa at M_Z, `sqrt(2) m_b / v` with m_b(M_Z) = 2.86 GeV, v = 246.22 GeV.
pub const YB_SM_MZ: f64 = 0.0164;
/// Standard Model tau Yukawa at M_Z, `sqrt(2) m_tau / v` with m_tau = 1.7462 GeV, v = 246.22 GeV.
pub const YTAU_SM_MZ: f64 = 0.0100;
