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
