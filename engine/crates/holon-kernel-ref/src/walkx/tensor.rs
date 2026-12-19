//! FIRST-HEAT-3 amendment 2 (SPEC_S1X amendment 10): TENSOR, lane M's mode function for one helicity of a tensor mode in H0's
//! radiation era. The source is the stake's text: per frame `diag(exp(-i p_n), exp(+i p_n))`, `p_n = p1 / sqrt(n)`, applied on the
//! step from frame `n` to `n + 1`. The state is `(c_+, c_-)`, started at `(0, +1/2)`, `(0, -1/2)`; `Mode::Kernel` takes L1's sine
//! and cosine (`loop1::sincos`), `Mode::Platform` Rust's `sin_cos`. Every operation is in the fragment's order (`f0_tensorx.wat`).
use super::trig::Mode;
use crate::loop1;

/// The largest `n_end` a record may name (`2^24`: `n` is exact as an f64).
pub const N_MAX: f64 = 16_777_216.0;

/// One record: inputs `I0 .. I15`, outputs `O0 .. O47` (lane M's layout). Returns the outputs; `O47 = 1.0` marks a refusal.
pub fn tensor_record(mode: Mode, i: &[f64; 16]) -> [f64; 48] {
    let mut o = [0.0f64; 48];
    let (p1, ns, ne) = (i[5], i[6], i[7]);
    let int_ok = |x: f64| x - x == 0.0 && x - x.trunc() == 0.0;
    let ok = (p1 - p1 == 0.0) && p1.abs() < 64.0 && int_ok(ns) && int_ok(ne) && ns >= 1.0 && ns <= ne && ne <= N_MAX;
    if !ok {
        o[47] = 1.0;
        return o;
    }
    let (mut ar, mut ai, mut br, mut bi) = (0.0f64, 0.5f64, 0.0f64, -0.5f64);
    let mut nf = ns;
    let mut steps = 0.0f64;
    while nf < ne {
        let p = p1 / nf.sqrt();
        let (s, c) = match mode {
            Mode::Kernel => loop1::sincos(p),
            Mode::Platform => p.sin_cos(),
        };
        let (ar2, ai2) = (ar * c + ai * s, ai * c - ar * s);
        let (br2, bi2) = (br * c - bi * s, bi * c + br * s);
        ar = ar2;
        ai = ai2;
        br = br2;
        bi = bi2;
        nf += 1.0;
        steps += 1.0;
    }
    o[0] = ar;
    o[1] = ai;
    o[2] = br;
    o[3] = bi;
    o[4] = (ar * ar + ai * ai) + (br * br + bi * bi);
    o[5] = steps;
    o
}
