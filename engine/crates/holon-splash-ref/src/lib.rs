//! The referee of kernel tier S8a, *the splash* (`engine/kernel/briefs/SPLASH.md`): water at the size of a pool.
//!
//! The water is carried by parcels of one mass each. A step lays their speeds on a staggered grid, finds the pressure
//! that keeps the water's volume, and hands the change back. Things float or sink in it, ice forms, breaks and melts
//! in it, and heat is counted in whole numbers. The flow is a declared model and no result of the walk; the water's
//! melting point, boiling point and heats are read off the water cube's own sheet and handed in as numbers.
//!
//! Lengths are in cells, times in seconds, masses in cells of water. Every operation is an f32, i32, i64 or f64 one
//! that WebAssembly has, in the order written here, so that the hand-written kernel can give the same bits.
#![allow(clippy::needless_range_loop, clippy::too_many_arguments, clippy::many_single_char_names, clippy::new_without_default)]

mod body;
mod flow;
mod heat;
mod ice;
pub mod script;
pub mod sha;
pub mod state;
#[cfg(target_arch = "wasm32")]
pub mod wasm;

pub use state::*;
