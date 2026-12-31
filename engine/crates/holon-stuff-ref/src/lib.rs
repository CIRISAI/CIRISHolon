//! The referee of kernel tier S8b, *the stuff* (`engine/kernel/briefs/STUFF.md`): S8a's splash with a stuff under every parcel.
//!
//! A parcel's kind holds its state (liquid, solid, gas) and its stuff. Each stuff has its own weight, heats, melting and
//! boiling points, and the heat at which it burns; a thing is a piece of solid parcels of its stuff, as S8a's ice is a piece
//! of frozen water. So a thing takes any heat, melts, boils, burns and breaks by the calls that carry ice. A world of water
//! alone gives S8a's bytes on every script. The flow is a declared model; the stuffs' numbers are a table (`table.rs`).
//!
//! Lengths are in cells, times in seconds, masses in cells of water. Every operation is an f32, i32, i64 or f64 one
//! that WebAssembly has, in the order written here, so that the hand-written kernel can give the same bits.
#![allow(clippy::needless_range_loop, clippy::too_many_arguments, clippy::many_single_char_names, clippy::new_without_default)]

mod body;
mod flow;
mod heat;
mod ice;
pub mod script;
pub mod table;
pub mod sha;
pub mod state;
#[cfg(target_arch = "wasm32")]
pub mod wasm;

pub use state::*;
pub use table::*;
