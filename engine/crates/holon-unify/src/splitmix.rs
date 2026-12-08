//! SplitMix64 (Steele, Lea and Flood, "Fast splittable pseudorandom number generators", OOPSLA 2014; Vigna's `splitmix64.c`),
//! counter-based: the `n`-th output of the stream seeded `seed` is `mix(seed + n * GAMMA)`. RIPPLES lanes ruling 2: the one
//! referee of the kernel's `src/01_splitmix.wat` (`$sm64_mix`, `$sm64_at`), for lane D, lane GW and the ladder's trace.

/// The golden-ratio increment.
pub const GAMMA: u64 = 0x9E37_79B9_7F4A_7C15;

/// The finaliser.
pub fn mix(z: u64) -> u64 {
    let z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    let z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

/// Output `n` of the stream seeded `seed`.
pub fn at(seed: u64, n: u64) -> u64 {
    mix(seed.wrapping_add(n.wrapping_mul(GAMMA)))
}

#[cfg(test)]
mod tests {
    use super::*;
    /// The published vector: `splitmix64.c` seeded 0, first output (`next()` adds `GAMMA` before mixing: `at(0, 1)`).
    #[test]
    fn published_vector() {
        assert_eq!(at(0, 1), 0xE220_A839_7B1D_CDAF);
        assert_eq!(mix(GAMMA), 0xE220_A839_7B1D_CDAF);
    }
}
