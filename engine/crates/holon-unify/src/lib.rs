//! `holon-unify`: the forces on the walk.
//!
//! The frame gives the origin of matter at `1.25e16` to `1.85e16` GeV (`OBJECT.md`, "The frame's own
//! walk: the measured result"). This crate carries the campaigns that build the forces at that scale.
//! One module per campaign; every module is declared here, so a lane fills its own file and its own
//! `tests/<module>.rs` and never edits this one.
//!
//! | module | what it computes | state |
//! |---|---|---|
//! | [`units`] | measured inputs and the frame's epoch, each with its source | values |
//! | [`running`] | the three gauge couplings run to a scale | one loop built; two loops and thresholds to add |
//! | [`charges`] | hypercharges from the conserved count (anomaly sums, exact) | one generation built |
//! | [`proton`] | the proton lifetime at a unification scale | built |
//! | [`order_limit`] | the strong-washout limit of the order coefficient (toward `3/8`) | to build |
//! | [`links`] | SU(N) links on the walk, after the U(1) chain of `q8-mps` | to build |
//! | [`weak`] | the left-only coupling through the reversal amplitude | to build |
//! | [`cell`] | the horizon entropy per boundary cell of the walk | to build |
//! | [`lorentz`] | limiting speeds of walker and link at one loop | to build |
//! | [`lorentz2`] | the superpartners in the electron's one-loop speed shift (selectron, photino, Yukawa vertex) | built |

pub mod cell;
pub mod charges;
pub mod links;
pub mod lorentz;
pub mod lorentz2;
pub mod lorentz3;
pub mod hand5;
pub mod hand5e;
pub mod hand6;
pub mod hand6_jet;
pub mod hand9_box;
pub mod kept9;
pub mod lorentz3d;
pub mod lorentz3_ref;
pub mod bandprice_dial;
pub mod route_r;
pub mod order_limit;
pub mod price_form1;
pub mod price_form2;
pub mod proton;
pub mod rcharges;
pub mod running;
// JOIN-RATE-1 (conformance/unify/JOIN_RATE1_STAKE.md): the referee of the join's reader rate, its half and its couplings.
pub mod join_rate1;
pub mod join_product1;
pub mod join_rate2;
pub mod join_rate2_cone;
pub mod join_rate2_gl;
pub mod join_rate2_store;
pub mod units;
pub mod weak;

/// Why a function refuses: every refusal names its reason, as elsewhere in the engine.
#[derive(Debug, Clone, PartialEq)]
pub enum Refuse {
    /// An input is outside the range the formula holds on.
    OutOfRange(&'static str),
    /// A non-finite number was passed or produced.
    NotFinite(&'static str),
}

pub type R<T> = Result<T, Refuse>;

pub(crate) fn finite(x: f64, what: &'static str) -> R<f64> {
    if x.is_finite() { Ok(x) } else { Err(Refuse::NotFinite(what)) }
}
pub mod masses;
pub mod generations;
pub mod group;
pub mod spectrum;
/// HIGGS-2: the EFT Higgs with multi-TeV stops, and the B_s and heavy-Higgs limits (`HIGGS2_STAKE.md`).
pub mod higgs2;
pub mod split;

pub mod triplet;

pub mod boundary;

// SPEC_S1X amendment 7: lanes C and D (RIPPLES-1, RIPPLES-2), the bound referee.
pub mod ripples_c;
pub mod ripples_d;
pub mod ripples_dw;

// RIPPLES lanes ruling 2: the one SplitMix64 (lane D, lane GW, the ladder's trace).
pub mod splitmix;
