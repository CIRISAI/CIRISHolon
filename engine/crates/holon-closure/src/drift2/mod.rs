//! DRIFT-2: the instrument. Stake `conformance/omega/DRIFT2_STAKE.md` (frozen). The reading taken wherever the stake left a choice,
//! every item not implemented, and the run order are in `conformance/omega/DRIFT2_CODE_NOTES.md`. Std only, no randomness except the
//! deterministic generator of `drift::Rng`. Nothing here prints; the example `drift2` is the gates, the reads and the plants.
//!
//! * `modes`  : the generators (flat, rect, fej), `beat_ext`, `c1_gen`, the edge jump, the kernel taps, the symbol of every candidate and
//!              its band velocity, the zone sup, the cut lists, the mode-level roots of the wall (A6).
//! * `line`   : the one-dimensional line walker (the reduction of section 2), the extra operators, the front runs.
//! * `slab`   : the slab arms S2 and S2T as explicit state permutations, the wall family, flux and bijection checks, the packet and the
//!              wall run, the wall search, the dense (Jacobi) exponential of the confined generator.
//! * `ramp`   : sections 13 to 17: the ramp curve, the shapes, the Floquet harmonics, the textbook model.
pub mod echo;
pub mod line;
pub mod modes;
pub mod ramp;
pub mod slab;
pub mod sym;

use std::sync::atomic::{AtomicU16, Ordering};

static PLANT: AtomicU16 = AtomicU16::new(0);

/// Select the plant `n` (1 to 43 of the stake, 44 to 69 of amendment 1); 0 is none. Library code that carries a plant reads it with `plant(n)`. The example sets it
/// around exactly one gate and resets it, so no plant can leak into a read.
pub fn set_plant(n: u16) {
    PLANT.store(n, Ordering::Relaxed);
}

pub fn plant(n: u16) -> bool {
    PLANT.load(Ordering::Relaxed) == n
}

/// Threads from `HELD_THREADS` (default 4). Every result is independent of this number (fixed blocks, sums in block order).
pub fn threads() -> usize {
    std::env::var("HELD_THREADS").ok().and_then(|s| s.parse().ok()).filter(|&t| t >= 1).unwrap_or(4)
}
