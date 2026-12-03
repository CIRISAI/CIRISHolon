//! DIAL-3: the constant drive at a longer history. Stake `conformance/omega/DIAL3_STAKE.md`.
//! DIAL-2's model with `T = 2048` and only the constant drive; every `D_T` is computed once and kept.
use std::collections::HashMap;

const L: usize = 16;
const PI: f64 = std::f64::consts::PI;
const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];
const TS: [usize; 4] = [256, 512, 1024, 2048];

/// `T (P(j) - P(0))` for `j = 5, 10, 15` in one pass over the modes; the constant drive `eps` on `axes`.
fn d_of(t_n: usize, eps: f64, axes: [bool; 3]) -> [f64; 3] {
    let chi = PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let tf = t_n as f64;
    let sched: Vec<(f64, f64)> = (0..t_n)
        .map(|t| {
            let x = t as f64 / tf;
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x))
        })
        .collect();
    let mut acc = [0.0f64; 4];
    for m0 in 0..L {
        for m1 in 0..L {
            for m2 in 0..L {
                let k = [m0, m1, m2].map(|m| 2.0 * PI * (m as f64 + 0.5) / L as f64);
                let g: Vec<f64> = SUBS.iter().map(|(a, c)| (1.0 - (c * k[*a]).cos()) * if axes[*a] { 1.0 + eps } else { 1.0 }).collect();
                for (ji, j) in [0usize, 5, 10, 15].iter().enumerate() {
                    let mut f = n;
                    for &(delta, h) in &sched {
                        for i in 0..=15 {
                            if i == *j {
                                let e = (-h).exp();
                                let dd = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                                for q in 0..3 {
                                    f[q] = n[q] * dd + e * (f[q] - n[q] * dd);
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
    let nm = (L * L * L) as f64;
    [1, 2, 3].map(|ji| tf * (acc[ji] - acc[0]) / nm)
}

struct Cache {
    map: HashMap<(u64, [bool; 3], usize), [f64; 3]>,
    big: usize,
}

impl Cache {
    fn d(&mut self, t: usize, eps: f64, axes: [bool; 3]) -> [f64; 3] {
        let key = (eps.to_bits(), axes, t);
        if let Some(v) = self.map.get(&key) {
            return *v;
        }
        if t == 2048 {
            self.big += 1;
        }
        let v = d_of(t, eps, axes);
        self.map.insert(key, v);
        v
    }
    /// The three shares by estimate `w`: 0 `E_a`, 1 `E_b`, 2 `E_c`, 3 three-point. Only the `T`s with a weight are run.
    fn shares(&mut self, eps: f64, axes: [bool; 3], w: usize) -> [f64; 3] {
        let wt: [f64; 4] = [[-1.0, 2.0, 0.0, 0.0], [0.0, -1.0, 2.0, 0.0], [0.0, 0.0, -1.0, 2.0], [0.0, 1.0 / 3.0, -2.0, 8.0 / 3.0]][w];
        let mut x = [0.0f64; 3];
        for (ti, t) in TS.iter().enumerate() {
            if wt[ti] != 0.0 {
                let d = self.d(*t, eps, axes);
                for j in 0..3 {
                    x[j] += wt[ti] * d[j];
                }
            }
        }
        [x[0] / x[2], (x[1] - x[0]) / x[2], 1.0 - x[1] / x[2]]
    }
    /// Shift of the three shares from the undriven ones, same estimate.
    fn shift(&mut self, eps: f64, axes: [bool; 3], w: usize) -> [f64; 3] {
        let (s, u) = (self.shares(eps, axes, w), self.shares(0.0, [false; 3], w));
        [s[0] - u[0], s[1] - u[1], s[2] - u[2]]
    }
}

fn main() {
    let mut c = Cache { map: HashMap::new(), big: 0 };
    let ax1 = [true, false, false];
    let names = ["E_a", "E_b", "E_c", "E_3"];

    println!("=== undriven");
    let u: Vec<[f64; 3]> = (0..4).map(|w| c.shares(0.0, [false; 3], w)).collect();
    for w in 0..4 {
        println!("  {}: F_1 = {:.6}, F_2 = {:.6}", names[w], u[w][0], 1.0 - u[w][2]);
    }
    let f0 = format!("{:.6}", u[0][0]) == "0.333129"
        && format!("{:.6}", 1.0 - u[0][2]) == "0.666519"
        && (u[2][0] - 1.0 / 3.0).abs() < 1e-4
        && (1.0 - u[2][2] - 2.0 / 3.0).abs() < 1e-4
        && (u[3][0] - 1.0 / 3.0).abs() < 2e-5
        && (1.0 - u[3][2] - 2.0 / 3.0).abs() < 2e-5;
    println!("F0: {}", if f0 { "holds" } else { "FAILS" });

    println!("=== the constant drive on axis 1: shifts of the three shares by estimate");
    for eps in [0.01, 0.03, 0.04, 0.06, 0.08] {
        for w in 0..4 {
            let s = c.shift(eps, ax1, w);
            println!("  eps = {:.2} {}: [{:+.6}, {:+.6}, {:+.6}]", eps, names[w], s[0], s[1], s[2]);
        }
    }

    let mut f1 = true;
    for eps in [0.03, 0.06] {
        let (sb, sc) = (c.shift(eps, ax1, 1), c.shift(eps, ax1, 2));
        for i in 0..3 {
            let tol = (0.15 * sc[i].abs()).max(6e-5);
            let ok = (sc[i] - sb[i]).abs() < tol;
            println!("F1 eps = {:.2}, share {}: E_c {:+.6}, E_b {:+.6}, difference {:.6} against {:.6}  ({})", eps, i + 1, sc[i], sb[i], (sc[i] - sb[i]).abs(), tol, if ok { "holds" } else { "FAILS" });
            f1 &= ok;
        }
    }
    println!("F1: {}", if f1 { "holds" } else { "FAILS" });

    let mut f2 = true;
    let mut bracket = false;
    for w in 0..4 {
        let (a, b) = (c.shift(0.04, ax1, w)[1], c.shift(0.06, ax1, w)[1]);
        let ok = a < 0.0 && b > 0.0;
        println!("F2 {}: ds_2 at 0.04 = {:+.6}, at 0.06 = {:+.6}  ({})", names[w], a, b, if ok { "holds" } else { "FAILS" });
        f2 &= ok;
        if w == 2 {
            bracket = ok;
        }
    }
    println!("F2: {}", if f2 { "holds" } else { "FAILS" });

    let mut f3 = true;
    for eps in [0.01, 0.03, 0.08] {
        let s = c.shift(eps, ax1, 3);
        let ok = (s[0] - s[2]).abs() < 0.10 * s[0].abs();
        println!("F3 eps = {:.2}: ds_1 = {:+.6}, ds_3 = {:+.6}, difference {:.1} % of |ds_1|  ({})", eps, s[0], s[2], (s[0] - s[2]).abs() / s[0].abs() * 100.0, if ok { "holds" } else { "FAILS" });
        f3 &= ok;
    }
    println!("F3: {}", if f3 { "holds" } else { "FAILS" });

    println!("=== plant: the constant drive on all three axes alike (eps = 0.06, E_c)");
    let p = c.shift(0.06, [true; 3], 2);
    let worst = p.iter().fold(0.0f64, |m, x| m.max(x.abs()));
    let plant = worst < 5e-5;
    println!("  shifts [{:+.6}, {:+.6}, {:+.6}]; largest {:.6}  ({})", p[0], p[1], p[2], worst, if plant { "pass" } else { "FAIL" });

    println!("=== reported: the zero of ds_2 (E_c) between 0.04 and 0.06, five bisection steps");
    let zero = if bracket {
        let (mut lo, mut hi) = (0.04f64, 0.06f64);
        for _ in 0..5 {
            let mid = 0.5 * (lo + hi);
            let v = c.shift(mid, ax1, 2)[1];
            println!("  eps = {:.6}: ds_2 = {:+.6}", mid, v);
            if v < 0.0 {
                lo = mid;
            } else {
                hi = mid;
            }
        }
        let z = 0.5 * (lo + hi);
        println!("  zero crossing in [{:.6}, {:.6}], midpoint {:.6}", lo, hi, z);
        Some(z)
    } else {
        println!("  no bracket: E_c's ds_2 does not change sign between 0.04 and 0.06");
        None
    };
    // The quadratic s = a eps + b eps^2 through ds_2 (E_c) at 0.01 and 0.03.
    let (e1, e3) = (0.01f64, 0.03f64);
    let (s1, s3) = (c.shift(e1, ax1, 2)[1], c.shift(e3, ax1, 2)[1]);
    let b = (s3 / e3 - s1 / e1) / (e3 - e1);
    let a = s1 / e1 - b * e1;
    println!("  quadratic through 0.01, 0.03: a = {:+.6}, b = {:+.6}; predicted zero {:+.4}, extremum {:+.4}", a, b, -a / b, -a / (2.0 * b));
    if let Some(z) = zero {
        println!("  bisected zero over the quadratic's zero: {:.3}; half the bisected zero {:.4}", z / (-a / b), z / 2.0);
    }

    println!("T = 2048 cases run: {}", c.big);
    let branch = if !f0 || !plant {
        "B1: instrument fault"
    } else if !f1 {
        "B2: E_c and E_b still disagree; T = 4096 next"
    } else if !f2 {
        "B3: the sign change is not the same in all four estimates"
    } else if !f3 {
        "B4: the shares are not +d, -2d, +d within 10 %"
    } else {
        "B5: the remainder at 0.06 has converged; the second share changes sign in every estimate; the pattern holds"
    };
    println!("branch: {}", branch);
}
