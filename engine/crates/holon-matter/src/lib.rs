//! Matter on one engine.
//!
//! * [`md`]: the molecular-dynamics core, moved here from `holon-render/src/species_md.rs`
//!   (plus the constant-enthalpy ensemble direct melting coexistence needs).
//! * [`props`]: the committed property table (typed rows, typed refusals, interpolation that
//!   never extrapolates), loaded from `data/props_v1.json` under its manifest digest.
//! * [`gen`]: the table's generator as a library (bulk runs and melting coexistence become rows).
//! * [`json`]: the minimal JSON reader both use.
//!
//! std and `holon-closure` only; no thread, clock or file.

pub mod gen;
pub mod json;
pub mod md;
pub mod props;
