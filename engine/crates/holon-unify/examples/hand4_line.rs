//! The one-line weight (`lorentz3::line_kept_sum`), pointwise. No integral is taken.
use holon_unify::lorentz::C;
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

fn main() {
    let n = [(PI / 3.0).sin(), 0.0, (PI / 3.0).cos()];
    let ap = |m: &[[f64; 3]; 3], v: [f64; 3]| [0, 1, 2].map(|a| m[a][0] * v[0] + m[a][1] * v[1] + m[a][2] * v[2]);
    let mut red = 0;
    // equal turns: the weight is c(t) = n . M^t n
    let mut worst = 0.0f64;
    for i in 0..10 {
        let (phi, h, z) = (0.2 + 0.31 * i as f64, 0.05, C::exp_i(0.7 * i as f64));
        let m = beat_matrix(phi, h);
        let (mut v, mut zt, mut tot) = (n, C::ONE, C::ZERO);
        for _ in 0..4000 {
            tot = tot + zt.scale((0..3).map(|a| n[a] * v[a]).sum::<f64>());
            v = ap(&m, v);
            zt = zt * z;
        }
        let s = line_kept_sum(phi, phi, h, z);
        worst = worst.max(((s.re - tot.re).powi(2) + (s.im - tot.im).powi(2)).sqrt());
    }
    println!("L1  equal turns: the line's sum against sum_t c(t) z^t over 4,000 beats, 10 cases: largest difference {:.2e}  {}", worst, if worst <= 1e-9 { "ok" } else { red += 1; "RED" });
    // no turn at all: nothing lost
    let mut worst = 0.0f64;
    for i in 0..20 {
        let z = C::exp_i(0.1 + 0.3 * i as f64);
        let (s, w) = (line_kept_sum(0.0, 0.0, 0.02 * (1 + i) as f64, z), (C::ONE - z).inv());
        worst = worst.max(((s.re - w.re).powi(2) + (s.im - w.im).powi(2)).sqrt());
    }
    println!("L2  no turn: |S - 1 / (1 - z)| at most {:.2e}  {}", worst, if worst <= 1e-12 { "ok" } else { red += 1; "RED" });
    // how long a line lasts at the 35 nodes' turns, against the two-things weight of HAND-3 as frozen
    for (h, delta) in [(2.0 / 512.0, 3.0 / 512.0), (0.005, 0.0075), (0.01, 0.015), (0.02, 0.03)] {
        let (mut lo, mut hi, mut lo2, mut hi2) = (f64::INFINITY, 0.0f64, f64::INFINITY, 0.0f64);
        for g in [3.5, 4.858, 7.5, 8.0, 16.0, 18.0, 23.73, 24.0] {
            let (a, b) = (line_kept_sum(delta * g, delta * g, h, C::ONE).re, pair_kept_sum(delta * g, delta * g, h, C::ONE).re);
            lo = lo.min(a * h); hi = hi.max(a * h); lo2 = lo2.min(b * h); hi2 = hi2.max(b * h);
        }
        println!("L3  h = {:.6}: a line at one of the 35 nodes lasts {:.4} / h to {:.4} / h beats (two things read apart: {:.4} / h to {:.4} / h)", h, lo, hi, lo2, hi2);
    }
    // a small difference of turns: the count part comes in at second order
    let (s0, s1) = (line_kept_sum(0.3, 0.3, 0.02, C::exp_i(0.4)), line_kept_sum(0.3 + 1e-3, 0.3 - 1e-3, 0.02, C::exp_i(0.4)));
    println!("L4  turns apart by 2e-3 about 0.3: the sum moves by {:.2e} (second order in the difference)", ((s0.re - s1.re).powi(2) + (s0.im - s1.im).powi(2)).sqrt());
    std::process::exit(if red == 0 { 0 } else { 1 });
}
