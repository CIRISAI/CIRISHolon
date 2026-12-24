//! Fresh weights for the reasoning tier (`engine/kernel/briefs/REASON.md` part 6.1).
//!
//! - [`origin_engine`]: RATCHET's kindscope engine (`experiments/kindscope/wasm/src/lib.rs`), copied unchanged; its
//!   digest, RATCHET's commit and the source path are in `ORIGIN.sha256`, checked by `tests/origin.rs`.
//! - [`train`]: F1, ORIGIN-1's training script (`origin_train.py`, condition `full`) ported on that engine.
//! - [`beat`]: F2, the four arms, each with its exact reverse pass.
//! - [`code3`], [`u1`]: U1's three-unit code, and its text in seven scripts with the windows and the count (R25).
//! - [`data`], [`rng`], [`sha256`]: the texts by digest and the sealed range; the random streams; the digest.

#[allow(warnings, clippy::all)]
pub mod origin_engine;

pub mod beat;
pub mod code3;
pub mod data;
pub mod rng;
pub mod sha256;
pub mod train;
pub mod u1;
