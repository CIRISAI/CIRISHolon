//! Fresh weights for the reasoning tier (`engine/kernel/briefs/REASON.md` parts 6.1 and 6.2).
//!
//! - [`origin_engine`]: RATCHET's kindscope engine (`experiments/kindscope/wasm/src/lib.rs`), copied unchanged; its
//!   digest, RATCHET's commit and the source path are in `ORIGIN.sha256`, checked by `tests/origin.rs`.
//! - [`train`]: F1, ORIGIN-1's training script (`origin_train.py`, condition `full`) ported on that engine.
//! - [`beat`]: F2, the four arms of part 6.1 and arms (e) and (f) of part 6.2, each with its exact reverse pass.
//! - [`run`]: F2's command line (`examples/f2.rs`): the flags, the run and the files it writes.
//! - [`data`], [`rng`], [`sha256`]: the texts by digest and the sealed range; the random streams; the digest.
//! - R22, the writers and readers of a trained arm (`examples/f2r.rs`): [`armio`] (texts by digest, weights into a
//!   net, the window rules, the manifest), [`logp`], [`stageset`], [`split`], [`table`] (K0).

#[allow(warnings, clippy::all)]
pub mod origin_engine;

pub mod armio;
pub mod beat;
pub mod data;
pub mod kproc;
pub mod logp;
pub mod ncost;
pub mod nescape;
pub mod nky;
pub mod nprune;
pub mod ntable;
pub mod ntree;
pub mod rng;
pub mod run;
pub mod sha256;
pub mod split;
pub mod stageset;
pub mod table;
pub mod train;
