//! DIAL-2: the shape of the slow handle. Stake `conformance/omega/DIAL2_STAKE.md`.
//! DIAL-1's model with a third history length and a drive on any axis with any cycle count.
const L: usize = 16;
const PI: f64 = std::f64::consts::PI;
const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];

#[derive(Clone, Copy)]
struct Drive {
    eps: f64,
    axes: [bool; 3],
    /// `Some((m, phi))`: `c(t) = cos(2 pi m t / T + phi)`; `None`: `c = 1`.
    swing: Option<(f64, f64)>,
}
const NONE: Drive = Drive { eps: 0.0, axes: [false; 3], swing: None };

/// `T (P(j) - P(0))` for `j = 5, 10, 15` in one pass over the modes.
fn d_of(t_n: usize, d: Drive) -> [f64; 3] {
    let chi = PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let tf = t_n as f64;
    let sched: Vec<(f64, f64, f64)> = (0..t_n)
        .map(|t| {
            let x = t as f64 / tf;
            let c = match d.swing {
                Some((m, phi)) => (2.0 * PI * m * x + phi).cos(),
                None => 1.0,
            };
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), 1.0 + d.eps * c)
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
                    for &(delta, h, boost) in &sched {
                        for i in 0..=15 {
                            if i == *j {
                                let e = (-h).exp();
                                let dd = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                                for q in 0..3 {
                                    f[q] = n[q] * dd + e * (f[q] - n[q] * dd);
                                }
                            }
                            if i < 15 {
                                let th = delta * g[i] * if d.axes[SUBS[i].0] { boost } else { 1.0 };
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

/// The three frames' shares by `E_a`, `E_b`, and the three-point estimate.
fn shares(d: Drive) -> [[f64; 3]; 3] {
    let (a, b, c) = (d_of(256, d), d_of(512, d), d_of(1024, d));
    let sh = |x: [f64; 3]| [x[0] / x[2], (x[1] - x[0]) / x[2], 1.0 - x[1] / x[2]];
    let mix = |w: [f64; 3]| sh([0, 1, 2].map(|j| w[0] * a[j] + w[1] * b[j] + w[2] * c[j]));
    [mix([-1.0, 2.0, 0.0]), mix([0.0, -1.0, 2.0]), mix([1.0 / 3.0, -2.0, 8.0 / 3.0])]
}

fn sub3(a: [f64; 3], b: [f64; 3]) -> [f64; 3] {
    [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}
fn len(z: (f64, f64)) -> f64 {
    (z.0 * z.0 + z.1 * z.1).sqrt()
}

/// The fitted vectors `z_i` of the three shares for a swinging drive, by `E_b`.
fn zfit(eps: f64, axes: [bool; 3], m: f64, base: [f64; 3]) -> [(f64, f64); 3] {
    let v: Vec<[f64; 3]> = (0..4).map(|i| sub3(shares(Drive { eps, axes, swing: Some((m, i as f64 * PI / 2.0)) })[1], base)).collect();
    [0, 1, 2].map(|i| ((v[0][i] - v[2][i]) / 2.0, (v[1][i] - v[3][i]) / 2.0))
}

fn main() {
    let u = shares(NONE);
    println!("=== undriven");
    println!("  E_a: F_1 = {:.6}, F_2 = {:.6}", u[0][0], 1.0 - u[0][2]);
    println!("  E_b: F_1 = {:.6}, F_2 = {:.6}", u[1][0], 1.0 - u[1][2]);
    println!("  three-point: F_1 = {:.6}, F_2 = {:.6}", u[2][0], 1.0 - u[2][2]);
    let e0 = format!("{:.6}", u[0][0]) == "0.333129" && format!("{:.6}", 1.0 - u[0][2]) == "0.666519" && (u[1][0] - 1.0 / 3.0).abs() < 3e-4 && (1.0 - u[1][2] - 2.0 / 3.0).abs() < 3e-4;
    println!("E0: {}", if e0 { "holds" } else { "FAILS" });

    println!("=== the constant drive on axis 1 (shifts of the three shares; E_a then E_b)");
    let ax = |a: usize| [a == 0, a == 1, a == 2];
    let mut curve = Vec::new();
    for eps in [0.005, 0.01, 0.02, 0.03, 0.04, 0.06, 0.08, 0.10] {
        let s = shares(Drive { eps, axes: ax(0), swing: None });
        let (da, db) = (sub3(s[0], u[0]), sub3(s[1], u[1]));
        println!("  eps = {:.3}: E_a [{:+.6}, {:+.6}, {:+.6}]  E_b [{:+.6}, {:+.6}, {:+.6}]", eps, da[0], da[1], da[2], db[0], db[1], db[2]);
        curve.push((eps, da, db));
    }
    let mut e1 = true;
    for (eps, da, db) in curve.iter().filter(|c| c.0 == 0.03 || c.0 == 0.06) {
        let tol = (0.25 * da[0].abs()).max(1e-4);
        let ok = (db[0] - da[0]).abs() < tol;
        println!("E1 at eps = {:.2}: ds_1 E_a {:+.6}, E_b {:+.6}, difference {:.6} against {:.6}  ({})", eps, da[0], db[0], (db[0] - da[0]).abs(), tol, if ok { "holds" } else { "FAILS" });
        e1 &= ok;
    }
    let (b5, b10) = (curve[0].2, curve[1].2);
    let i = (0..3).max_by(|a, b| b5[*a].abs().partial_cmp(&b5[*b].abs()).unwrap()).unwrap();
    if b5[i].abs() < 1e-4 {
        println!("E2: undefined (largest shift at 0.005 is {:+.6})", b5[i]);
    } else {
        let r = b10[i] / b5[i];
        println!("E2: frame {} shift {:+.6} at 0.005, {:+.6} at 0.01, ratio {:.3}  ({})", i + 1, b5[i], b10[i], r, if r > 1.6 && r < 2.4 { "holds" } else { "FAILS" });
    }

    println!("=== the swinging drive on axis 1, four cycles, against strength (E_b)");
    let mut z1 = Vec::new();
    for eps in [0.025, 0.05, 0.1] {
        let z = zfit(eps, ax(0), 4.0, u[1]);
        println!("  eps = {:.3}: |z_1| = {:.6}, |z_2| = {:.6}, |z_3| = {:.6}", eps, len(z[0]), len(z[1]), len(z[2]));
        z1.push(len(z[0]));
    }
    let r = z1[1] / z1[0];
    println!("E3: ratio {:.4}  ({}); 0.1 over 0.05: {:.4}", r, if r > 1.7 && r < 2.3 { "holds" } else { "FAILS" }, z1[2] / z1[1]);

    println!("=== the double step (swinging, four cycles, eps = 0.05, E_b)");
    let dbl = [1usize, 2, 0]; // driven axis 0, 1, 2 -> frame index holding it as the double step
    let mut e4 = true;
    for a in 0..3 {
        let z = zfit(0.05, ax(a), 4.0, u[1]);
        let i = dbl[a];
        let (j, k) = ((i + 1) % 3, (i + 2) % 3);
        let djk = len((z[j].0 - z[k].0, z[j].1 - z[k].1));
        let dij = len((z[i].0 + 2.0 * z[j].0, z[i].1 + 2.0 * z[j].1));
        let ok = djk < 0.25 * len(z[j]) && dij < 0.25 * len(z[i]) && len(z[j]) > 3e-4;
        println!("  axis {}: z_1 = ({:+.6}, {:+.6}), z_2 = ({:+.6}, {:+.6}), z_3 = ({:+.6}, {:+.6}); double step in frame {}", a + 1, z[0].0, z[0].1, z[1].0, z[1].1, z[2].0, z[2].1, i + 1);
        println!("    |z_j - z_k| / |z_j| = {:.4}; |z_i + 2 z_j| / |z_i| = {:.4}; |z_j| = {:.6}  ({})", djk / len(z[j]), dij / len(z[i]), len(z[j]), if ok { "holds" } else { "FAILS" });
        e4 &= ok;
    }
    println!("E4: {}", if e4 { "holds" } else { "FAILS" });
    println!("E1: {}", if e1 { "holds" } else { "FAILS" });

    println!("=== reported: |z_1| on axis 1 against the number of cycles (eps = 0.05, E_b)");
    for m in [1.0, 2.0, 4.0, 8.0, 16.0] {
        let z = zfit(0.05, ax(0), m, u[1]);
        println!("  m = {:>2}: |z_1| = {:.6}  z_1 = ({:+.6}, {:+.6})", m, len(z[0]), z[0].0, z[0].1);
    }
    println!("=== plant: the swinging drive on all three axes alike (eps = 0.05, four cycles)");
    let z = zfit(0.05, [true; 3], 4.0, u[1]);
    let worst = z.iter().map(|x| len(*x)).fold(0.0f64, f64::max);
    println!("  largest |z_i| = {:.6}  ({})", worst, if worst < 2e-4 { "pass" } else { "FAIL" });
}
