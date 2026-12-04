//! The galaxy integrator on the `libm` crate path.
//!
//! An integration test links the library as built for its users: `#![no_std]`, so every
//! `x.ln()`, `x.exp()`, `x.sin_cos()` in `gravity::galaxy` resolves to `gravity::Fm`, that is to
//! the `libm` crate, which is the same code on every host. (The library's own `#[cfg(test)]`
//! tests are different: the test harness links `std`, whose inherent `f64` methods take priority
//! and call the host's libm, glibc or Apple's, which differ in the last bit.) So this test pins the
//! bits that `gravity`'s "bit-reproducible" claim is about: the run of 4,000 steps of 0.5 Myr
//! of the 400-particle start, no wave, must end on EXACTLY these energies on every host.
#![cfg(feature = "alloc")]
use ciris_sim_core::gravity::galaxy::*;

#[test]
fn the_libm_path_run_is_bit_identical_on_every_host() {
    let mut s = GalaxySim::new(400, 0, 0);
    s.pot = Potential::milky_way();
    let e0 = s.whole.energy(&s.pot, 0.0);
    for _ in 0..4000 {
        s.advance(0.5, 1);
    }
    let e = s.whole.energy(&s.pot, s.t);
    assert_eq!(e0.to_bits(), E0_BITS, "start energy {e0:?} bits {:#x}", e0.to_bits());
    assert_eq!(e.to_bits(), E_BITS, "end energy {e:?} bits {:#x}", e.to_bits());
}
const E0_BITS: u64 = 0xc04fae4b1f595fd6;
const E_BITS: u64 = 0xc04f9c4d779be5aa;
