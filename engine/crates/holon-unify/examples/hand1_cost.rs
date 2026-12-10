//! HAND-1: the cost of the referee's integrand, and gate G-H1 (three equal frames, zero by theorem T1) at one `q`. No staked list is read.
use holon_unify::lorentz3::*;
use std::time::Instant;

fn main() {
    let (triple, beat, none) = (triple_list(), beat_list(), PolPlant::default());
    let t = Instant::now();
    let mut acc = 0.0;
    let n = 200_000;
    for i in 0..n {
        let x = i as f64 * 1e-5;
        // timing only: the values are summed and discarded, never printed
        acc += pol_integrand_l(&beat, FieldL::A(1), [0.05, 0.0, 0.0], [0.3 + x, -1.1 + 0.5 * x, 2.0 - x], &none)[0];
    }
    let dt = t.elapsed().as_secs_f64();
    std::hint::black_box(acc);
    println!("integrand on the 15 sub-steps: {:.0} evaluations a second on one thread", n as f64 / dt);
    for (name, f) in [("scalar", FieldL::Phi), ("A_1", FieldL::A(1))] {
        for tol in [1e-6, 1e-8] {
            let t = Instant::now();
            let (v, im, boxes, capped) = polarization_l(&triple, f, 0, 0.05, &none, tol);
            println!("G-H1  three equal frames, {name}, q = 0.05 e_0, tolerance {tol:.0e}: E2 = {:+.3e} (imaginary {:+.1e}), {boxes} boxes, {capped} capped, {:.1} s", v, im, t.elapsed().as_secs_f64());
        }
    }
}
