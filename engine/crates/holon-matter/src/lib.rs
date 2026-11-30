//! Matter on one engine.
//!
//! * [`md`]: the molecular-dynamics core, moved here unchanged in behaviour from
//!   `holon-render/src/species_md.rs`.
//!
//! std and `holon-closure` only; no thread, clock or file.

pub mod md;
