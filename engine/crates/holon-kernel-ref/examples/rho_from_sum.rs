//! A check across two tiers: the WC tier's held share of one mode under one read a beat against the HAND tier's
//! kept sum of one thing at a real point, `rho = a S(1 - a)`, `S(z) = sum_t c(t) z^t`, `c(t) = n . M^t n`.
//! WORD-COST-1's run A gives the corners' rents; by the pump's identity `rho = 1 - r (1 - a) / a`.
//! usage: rho_from_sum <delta> <h> <a> <phi-units ...>     (phi = delta x units; the corners turn 8, 16, 24)
use holon_kernel_ref::hand1::{line_sum, pair_sum};
use holon_unify::lorentz::C;

fn main() {
    let args: Vec<f64> = std::env::args().skip(1).map(|s| s.parse().expect("a number")).collect();
    let (delta, h, a) = (args[0], args[1], args[2]);
    let eps = (-h).exp();
    for &units in &args[3..] {
        let phi = delta * units;
        let z = C { re: 1.0 - a, im: 0.0 };
        let s1 = line_sum(phi, phi, eps, z, 0);
        let s2 = pair_sum(phi, phi, eps, z, 0);
        println!(
            "phi = {delta} x {units}: one thing, a S(1 - a) = {:.9}  (im {:.1e});  two things read apart, a S2(1 - a) = {:.9}",
            a * s1.re, a * s1.im, a * s2.re
        );
    }
}
