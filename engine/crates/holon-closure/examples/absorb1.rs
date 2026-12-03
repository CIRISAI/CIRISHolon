//! ABSORB-1: the excess with the damping off. Stake `conformance/omega/ABSORB1_STAKE.md`.
//! DIAL-1's undriven model with the read's damping scaled by `lambda` and the history optionally still.
const L: usize = 16;
const PI: f64 = std::f64::consts::PI;
const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];

/// Which parts of the history move with `t`. Still values: `delta = 1.5 Phi / T`, `h = 2 / T`.
#[derive(Clone, Copy)]
struct Hist {
    delta_moves: bool,
    h_moves: bool,
}
const MOVING: Hist = Hist { delta_moves: true, h_moves: true };

/// `P(j)` for `j = 0, 5, 10, 15`, the mean over the modes, in one pass.
fn p_all(t_n: usize, lam: f64, hist: Hist) -> [f64; 4] {
    let chi = PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let tf = t_n as f64;
    let phi = 2.0;
    // (delta_t, om_t) with om = 1 - exp(-lam h_t); exactly 0 when lam = 0.
    let sched: Vec<(f64, f64)> = (0..t_n)
        .map(|t| {
            let x = t as f64 / tf;
            let delta = phi / tf * if hist.delta_moves { 1.0 + x } else { 1.5 };
            let h = 2.0 / tf * if hist.h_moves { 1.5 - x } else { 1.0 };
            (delta, -(-lam * h).exp_m1())
        })
        .collect();
    let mut acc = [0.0f64; 4];
    for m0 in 0..L {
        for m1 in 0..L {
            for m2 in 0..L {
                let k = [m0, m1, m2].map(|m| 2.0 * PI * (m as f64 + 0.5) / L as f64);
                let g: Vec<f64> = SUBS.iter().map(|(a, c)| 1.0 - (c * k[*a]).cos()).collect();
                for (ji, j) in [0usize, 5, 10, 15].iter().enumerate() {
                    let mut f = n;
                    for &(delta, om) in &sched {
                        for i in 0..=15 {
                            if i == *j {
                                let dd = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                                for q in 0..3 {
                                    f[q] -= om * (f[q] - n[q] * dd);
                                }
                            }
                            if i < 15 {
                                let th = delta * g[i];
                                let (c, s) = (th.cos(), th.sin());
                                let (a, b) = (f[0], f[1]);
                                f[0] = c * a - s * b;
                                f[1] = s * a + c * b;
                            }
                        }
                    }
                    acc[ji] += f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                }
            }
        }
    }
    acc.map(|a| a / (L * L * L) as f64)
}

struct Read {
    /// `D(5), D(10), D(15)` by `2 D_512 - D_256`.
    d: [f64; 3],
    /// Largest `|P(j) - P(0)|` over `j` and over `T = 256, 512`.
    spread: f64,
}

fn read(lam: f64, hist: Hist) -> Read {
    let mut dd = [[0.0f64; 2]; 3];
    let mut spread = 0.0f64;
    for (ti, t) in [256usize, 512].iter().enumerate() {
        let p = p_all(*t, lam, hist);
        for j in 0..3 {
            dd[j][ti] = *t as f64 * (p[j + 1] - p[0]);
            spread = spread.max((p[j + 1] - p[0]).abs());
        }
    }
    Read { d: [0, 1, 2].map(|j| 2.0 * dd[j][1] - dd[j][0]), spread }
}

fn main() {
    let r1 = read(1.0, MOVING);
    let (f1, f2) = (r1.d[0] / r1.d[2], r1.d[1] / r1.d[2]);
    println!("=== lambda = 1: D(15) = {:+.6e}; F_1 = {:.6}, F_2 = {:.6}", r1.d[2], f1, f2);
    let a0 = format!("{:.6}", f1) == "0.333129" && format!("{:.6}", f2) == "0.666519" && format!("{:.6e}", r1.d[2]) == "-8.818109e-2";
    println!("A0: {}", if a0 { "holds" } else { "FAILS" });

    println!("=== A1, no read: lambda = 0");
    let r0 = read(0.0, MOVING);
    let a1 = r0.spread < 1e-12 && r0.d[2].abs() < 1e-12;
    println!("  largest |P(j) - P(0)| = {:.3e}; D(15) = {:+.3e}  ({})", r0.spread, r0.d[2], if a1 { "holds" } else { "FAILS" });
    println!("A1: {}", if a1 { "holds" } else { "FAILS" });

    println!("=== A2, linear at small damping (reported: D(15) and fractions)");
    let mut d15 = Vec::new();
    for lam in [0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1.0, 2.0] {
        let r = read(lam, MOVING);
        println!("  lambda = {:>6}: D(15) = {:+.6e}; F_1 = {:.6}, F_2 = {:.6}", lam, r.d[2], r.d[0] / r.d[2], r.d[1] / r.d[2]);
        d15.push((lam, r.d[2]));
    }
    for w in d15.windows(2) {
        println!("  D(15; {}) / D(15; {}) = {:.4}", w[1].0, w[0].0, w[1].1 / w[0].1);
    }
    let (dq, dh) = (d15[0].1, d15[1].1);
    let a2 = if dq.abs() < 1e-8 {
        println!("A2: undefined (|D(15; 0.025)| = {:.3e})", dq.abs());
        None
    } else {
        let ratio = dh / dq;
        let ok = (1.8..=2.1).contains(&ratio);
        println!("A2: D(15; 0.05) / D(15; 0.025) = {:.4}  ({})", ratio, if ok { "holds" } else { "FAILS" });
        Some(ok)
    };

    println!("=== A3, still history (lambda = 1)");
    let both = read(1.0, Hist { delta_moves: false, h_moves: false });
    let hconst = read(1.0, Hist { delta_moves: true, h_moves: false });
    let dconst = read(1.0, Hist { delta_moves: false, h_moves: true });
    println!("  delta and h still: D(5) = {:+.6e}, D(10) = {:+.6e}, D(15) = {:+.3e}", both.d[0], both.d[1], both.d[2]);
    println!("  h still, delta moving: D(5) = {:+.6e}, D(10) = {:+.6e}, D(15) = {:+.3e}", hconst.d[0], hconst.d[1], hconst.d[2]);
    println!("  reported, delta still, h moving: D(5) = {:+.6e}, D(10) = {:+.6e}, D(15) = {:+.6e}", dconst.d[0], dconst.d[1], dconst.d[2]);
    let a3 = both.d[2].abs() < 1e-10 && hconst.d[2].abs() < 1e-10;
    println!("A3: {}", if a3 { "holds" } else { "FAILS" });

    println!("=== plant: a no-read arm with lambda = 1e-3 instead of zero");
    let rp = read(1e-3, MOVING);
    let plant_a1 = rp.spread < 1e-12 && rp.d[2].abs() < 1e-12;
    println!("  largest |P(j) - P(0)| = {:.3e}; D(15) = {:+.3e}; A1's test returns {}", rp.spread, rp.d[2], plant_a1);
    let plant = !plant_a1;
    println!("plant: {}", if plant { "pass (convicted)" } else { "FAIL" });

    let branch = if !a0 || !plant {
        "B1: instrument fault"
    } else if !a1 {
        "B2: the excess does not live in the damping alone"
    } else if !a3 {
        "B3: the excess depends on more than the change of h"
    } else if a2 == Some(false) {
        "B4: D(15) is not linear at lambda 0.025 to 0.05"
    } else if a2.is_none() {
        "B4b: A2 undefined, no scaling shown"
    } else {
        "B5: D(15) vanishes with the damping off or still, and is linear in the damping at 0.025 to 0.05"
    };
    println!("branch: {}", branch);
}
