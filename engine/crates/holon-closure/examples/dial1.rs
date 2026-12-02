//! DIAL-1: can a slow drive move where a read falls? Stake `conformance/omega/DIAL1_STAKE.md`.
//! BEAT-CYCLE-1's read on beat P with a drive multiplying the turn of chosen sub-steps by `1 + eps c(t)`.
const L: usize = 16;
const PI: f64 = std::f64::consts::PI;
const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];

#[derive(Clone, Copy)]
struct Drive {
    eps: f64,
    /// Which axes are driven.
    axes: [bool; 3],
    /// `Some(phi)`: `c(t) = cos(2 pi 4 t / T + phi)`; `None`: `c = 1`.
    swing: Option<f64>,
}

const NONE: Drive = Drive { eps: 0.0, axes: [false; 3], swing: None };

fn p_of(j: usize, t_n: usize, d: Drive) -> f64 {
    let chi = PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let tf = t_n as f64;
    let sched: Vec<(f64, f64, f64)> = (0..t_n)
        .map(|t| {
            let x = t as f64 / tf;
            let c = match d.swing {
                Some(phi) => (2.0 * PI * 4.0 * x + phi).cos(),
                None => 1.0,
            };
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), 1.0 + d.eps * c)
        })
        .collect();
    let mut acc = 0.0;
    for m0 in 0..L {
        for m1 in 0..L {
            for m2 in 0..L {
                let k = [m0, m1, m2].map(|m| 2.0 * PI * (m as f64 + 0.5) / L as f64);
                let g: Vec<f64> = SUBS.iter().map(|(a, c)| 1.0 - (c * k[*a]).cos()).collect();
                let mut f = n;
                for &(delta, h, boost) in &sched {
                    for i in 0..=15 {
                        if i == j {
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
                acc += f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
            }
        }
    }
    acc / (L * L * L) as f64
}

/// `(D(15), F_1, F_2)` by Richardson on 256 and 512.
fn fractions(d: Drive) -> (f64, f64, f64) {
    let mut dd = [[0.0f64; 2]; 3];
    for (ti, t) in [256usize, 512].iter().enumerate() {
        let p0 = p_of(0, *t, d);
        for (ji, j) in [5usize, 10, 15].iter().enumerate() {
            dd[ji][ti] = *t as f64 * (p_of(*j, *t, d) - p0);
        }
    }
    let r: Vec<f64> = dd.iter().map(|x| 2.0 * x[1] - x[0]).collect();
    (r[2], r[0] / r[2], r[1] / r[2])
}

fn main() {
    let (d0, f1, f2) = fractions(NONE);
    println!("=== undriven: D(15) = {:+.6e}; F_1 = {:.6}, F_2 = {:.6}", d0, f1, f2);
    println!("D0: {}", if format!("{:.6}", f1) == "0.333129" && format!("{:.6}", f2) == "0.666519" { "pass" } else { "FAIL" });
    let show = |name: &str, d: Drive| -> (f64, f64) {
        let (dd, a, b) = fractions(d);
        println!("  {}: D(15) = {:+.6e} ({:+.3} %); F_1 = {:.6} (dF_1 = {:+.6}); F_2 = {:.6} (dF_2 = {:+.6})", name, dd, (dd / d0 - 1.0) * 100.0, a, a - f1, b, b - f2);
        (a - f1, b - f2)
    };
    let bar = 0.0007;
    println!("=== A, the even drive (eps = 0.06, four cycles)");
    let all = [true; 3];
    let a0 = show("phi = 0", Drive { eps: 0.06, axes: all, swing: Some(0.0) });
    let a1 = show("phi = pi/2", Drive { eps: 0.06, axes: all, swing: Some(PI / 2.0) });
    let amax = [a0.0, a0.1, a1.0, a1.1].iter().fold(0.0f64, |m, x| m.max(x.abs()));
    println!("D1: largest shift {:.6}  ({})", amax, if amax < bar { "holds" } else { "FAILS" });
    println!("=== B, the still axis drive (axis 1)");
    let ax1 = [true, false, false];
    let b3 = show("eps = 0.03", Drive { eps: 0.03, axes: ax1, swing: None });
    let b6 = show("eps = 0.06", Drive { eps: 0.06, axes: ax1, swing: None });
    let (big6, big3) = if b6.0.abs() >= b6.1.abs() { (b6.0, b3.0) } else { (b6.1, b3.1) };
    let d2 = big6.abs() > bar && big6.abs() > 4.0 * amax && (big6 / big3) > 1.6 && (big6 / big3) < 2.4;
    println!("D2: larger shift at 0.06 = {:+.6}; over the even drive's largest: {:.2}; over its value at 0.03: {:.3}  ({})", big6, big6.abs() / amax, big6 / big3, if d2 { "holds" } else { "FAILS" });
    println!("=== C, the swinging axis drive (axis 1, eps = 0.05, four cycles)");
    let mut c = Vec::new();
    for (i, nm) in ["phi = 0", "phi = pi/2", "phi = pi", "phi = 3pi/2"].iter().enumerate() {
        c.push(show(nm, Drive { eps: 0.05, axes: ax1, swing: Some(i as f64 * PI / 2.0) }));
    }
    let mut d3 = true;
    for (nm, v) in [("F_1", [c[0].0, c[1].0, c[2].0, c[3].0]), ("F_2", [c[0].1, c[1].1, c[2].1, c[3].1])] {
        let (a, b, cc) = ((v[0] - v[2]) / 2.0, (v[1] - v[3]) / 2.0, (v[0] + v[1] + v[2] + v[3]) / 4.0);
        let alt = (v[0] - v[1] + v[2] - v[3]) / 4.0;
        let amp = (a * a + b * b).sqrt();
        println!("  {}: a = {:+.6}, b = {:+.6}, c = {:+.6}; amplitude {:.6}; alternating part {:+.6} ({:.1} % of the amplitude)", nm, a, b, cc, amp, alt, alt.abs() / amp * 100.0);
        if nm == "F_1" {
            d3 = amp > bar && alt.abs() < 0.3 * amp;
        }
    }
    println!("D3: {}", if d3 { "holds" } else { "FAILS" });
    println!("=== plant: the still drive on all three axes alike (eps = 0.06)");
    let p = show("all axes", Drive { eps: 0.06, axes: all, swing: None });
    println!("plant: {}", if p.0.abs() < bar && p.1.abs() < bar { "pass" } else { "FAIL" });
}
