//! FRAME-THIRDS-1: the read placed among a frame's axis steps. Stake `conformance/omega/FRAME_THIRDS1_STAKE.md`.
//! A frame of the ladder `n` is `parts` frames of the ladder `parts * n`. Placement `j`: `j` sub-steps of travel, one read of the whole
//! frame's width, then the rest.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;
use holon_closure::frame::washout_k;

const LADDER: [f64; 3] = [32.0, 64.0, 128.0];
const KAPPA: f64 = 0.0358;
const P: f64 = 0.5;

/// The trace of the excess at the end, for a read after `j` of each frame's `parts` sub-steps.
fn trace(t: &Ticks, parts: usize, j: usize) -> f64 {
    let s2 = 2.0 * (P * (1.0 - P)).sqrt();
    let c2 = 2.0 * P - 1.0;
    let vec3 = [s2, -s2, c2];
    let eq = N_EQ_PER_FLAVOUR;
    let m = t.h.len();
    let mut y = [eq, eq, 0.0f64];
    let read = |y: &mut [f64; 3], hh: f64| {
        let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
        let f = ((-KAPPA * hh).exp() - 1.0) * c;
        for i in 0..3 {
            y[i] += f * vec3[i];
        }
    };
    let mut k = 0;
    while k < m {
        let q = parts.min(m - k); // the last frame is truncated
        let width: f64 = t.h[k..k + q].iter().sum();
        let at = j.min(q);
        for i in 0..q {
            if i == at {
                read(&mut y, width);
            }
            y[0] = eq + (y[0] - eq) * (-t.om[k + i]).exp() + t.sv[k + i];
            y[2] *= (-0.5 * t.om[k + i]).exp();
        }
        if at == q {
            read(&mut y, width);
        }
        k += q;
    }
    y[0] + y[1] - 2.0 * eq
}

fn main() {
    let kk = washout_k(2.24, 228.75, 0.9996, 2.0, 174.0).unwrap();
    let s = source(kk);
    for parts in [3usize, 2] {
        // the nesting the stake requires
        for &n in &LADDER {
            let (c, f) = (edges_tau(n, Z0, Z1), edges_tau(parts as f64 * n, Z0, Z1));
            for (i, e) in c.iter().enumerate().take(c.len() - 1) {
                assert!((f[parts * i] / e - 1.0).abs() < 1e-12, "edges do not nest at n = {n}, edge {i}");
            }
        }
        let rungs: Vec<(f64, Ticks)> = LADDER.iter().map(|&n| (n, Ticks::new(&s, &edges_tau(parts as f64 * n, Z0, Z1)))).collect();
        let a = |j: usize, i: usize| -> ([f64; 3], f64) {
            let mut f = [0.0; 3];
            for (r, (n, t)) in rungs.iter().enumerate() {
                f[r] = SOURCE_SHARE * n * (trace(t, parts, j) - trace(t, parts, i)) / t.decays;
            }
            (f, 2.0 * f[2] - f[1])
        };
        let (_, full) = a(parts, 0);
        println!("=== a frame of {} sub-steps (edges nest: yes). K = {:.4}, kappa = {}", parts, kk, KAPPA);
        println!("A({} | 0) = {:+.6e}; over FRAME-CHECKS-1's 1.152116e-3: {:.5}", parts, full, full / 1.152116e-3);
        for j in 0..=parts {
            let (f, ri) = a(j, 0);
            println!("placement {} of {}: rungs {:+.6e} {:+.6e} {:+.6e}  Richardson {:+.6e}  over A({} | 0) = {:.5}  ({}/{} = {:.5}; off by {:+.3} %)",
                j, parts, f[0], f[1], f[2], ri, parts, ri / full, j, parts, j as f64 / parts as f64, if j > 0 { (ri / full / (j as f64 / parts as f64) - 1.0) * 100.0 } else { 0.0 });
        }
        if parts == 3 {
            let (d21, d31) = (a(2, 1).1, a(3, 1).1);
            println!("additivity: A(2|1) = {:+.9e}, A(2|0) - A(1|0) = {:+.9e};  A(3|1) = {:+.9e}, A(3|0) - A(1|0) = {:+.9e}", d21, a(2, 0).1 - a(1, 0).1, d31, a(3, 0).1 - a(1, 0).1);
        }
        println!();
    }
}
