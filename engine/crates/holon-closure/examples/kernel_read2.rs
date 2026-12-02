//! KERNEL-READ-2: the thirds on the walk's own axes. Stake `conformance/omega/KERNEL_READ2_STAKE.md`.
//! Each momentum mode carries a flavour Bloch vector `f`. Sub-step `(axis a, size c, weight w)` of frame `t` rotates `f` about flavour `z`
//! by `w delta_t g(c k_a)`; a read of width `h_t` keeps the part of `f` along `n` and multiplies the rest by `exp(-h_t)`.
const L: usize = 16;

#[derive(Clone, Copy)]
struct Sub {
    axis: usize,
    c: f64,
    w: f64,
}

/// Mean over modes of `f . n` after `t_n` frames, the read after `j` sub-steps. `flat_g`: the phase is `c` itself (beat K0).
/// `still`: `delta` and `h` held at their `t = 0` values (plant ii).
fn run(beat: &[Sub], j: usize, t_n: usize, flat_g: bool, still: bool, phi: f64) -> f64 {
    let pi = std::f64::consts::PI;
    let chi = pi / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let tf = t_n as f64;
    let sched: Vec<(f64, f64)> = (0..t_n)
        .map(|t| {
            let x = if still { 0.0 } else { t as f64 / tf };
            (phi / tf * (1.0 + x), 2.0 / tf * (1.5 - x))
        })
        .collect();
    let mut acc = 0.0f64;
    for m0 in 0..L {
        for m1 in 0..L {
            for m2 in 0..L {
                let k = [m0, m1, m2].map(|m| 2.0 * pi * (m as f64 + 0.5) / L as f64);
                let g: Vec<f64> = beat.iter().map(|s| s.w * if flat_g { s.c } else { 1.0 - (s.c * k[s.axis]).cos() }).collect();
                let mut f = n;
                let read = |f: &mut [f64; 3], h: f64| {
                    let e = (-h).exp();
                    let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
                    for i in 0..3 {
                        f[i] = n[i] * d + e * (f[i] - n[i] * d);
                    }
                };
                for &(delta, h) in &sched {
                    for (i, gi) in g.iter().enumerate() {
                        if i == j {
                            read(&mut f, h);
                        }
                        let (c, s) = ((delta * gi).cos(), (delta * gi).sin());
                        let (x, y) = (f[0], f[1]);
                        f[0] = c * x - s * y;
                        f[1] = s * x + c * y;
                    }
                    if j == beat.len() {
                        read(&mut f, h);
                    }
                }
                acc += f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
            }
        }
    }
    acc / (L * L * L) as f64
}

/// `T x D(j)` by Richardson on (256, 512) and on (128, 256).
fn table(beat: &[Sub], flat_g: bool, still: bool, phi: f64) -> (Vec<f64>, Vec<f64>) {
    let ts = [128usize, 256, 512];
    let mut d = vec![[0.0f64; 3]; beat.len() + 1];
    for (ti, &t) in ts.iter().enumerate() {
        let p0 = run(beat, 0, t, flat_g, still, phi);
        for j in 0..=beat.len() {
            d[j][ti] = t as f64 * (run(beat, j, t, flat_g, still, phi) - p0);
        }
    }
    (d.iter().map(|x| 2.0 * x[2] - x[1]).collect(), d.iter().map(|x| 2.0 * x[1] - x[0]).collect())
}

/// Prints the fractions; returns (later-pair fractions, earlier-pair fractions, T x D(last)).
fn show(name: &str, beat: &[Sub], flat_g: bool, phi: f64, want: Option<&[f64]>) -> (Vec<f64>, Vec<f64>, f64) {
    let (d, e) = table(beat, flat_g, false, phi);
    let last = beat.len();
    println!("=== {} (Phi = {}): T x D(last), Richardson on (256, 512): {:+.6e}; on (128, 256): {:+.6e}", name, phi, d[last], e[last]);
    let (mut fl, mut fe) = (Vec::new(), Vec::new());
    for j in 1..last {
        let (a, b) = (d[j] / d[last], e[j] / e[last]);
        fl.push(a);
        fe.push(b);
        match want {
            Some(w) => println!("  placement {}: fraction {:+.6} (earlier pair {:+.6}); staked {:.6}; off by {:+.4} % (earlier {:+.4} %)", j, a, b, w[j - 1], (a / w[j - 1] - 1.0) * 100.0, (b / w[j - 1] - 1.0) * 100.0),
            None => println!("  placement {}: fraction {:+.6} (earlier pair {:+.6})", j, a, b),
        }
    }
    (fl, fe, d[last])
}

fn within(f: &[f64], w: &[f64], pct: f64) -> bool {
    f.iter().zip(w).all(|(a, b)| ((a / b - 1.0) * 100.0).abs() < pct)
}

fn worst(f: &[f64], w: &[f64]) -> f64 {
    f.iter().zip(w).fold(0.0f64, |m, (a, b)| m.max((a / b - 1.0).abs()))
}

fn main() {
    let s = |axis: usize, c: f64, w: f64| Sub { axis, c, w };
    let beat_c = [s(0, 1.0, 1.0), s(1, 1.0, 1.0), s(2, 1.0, 1.0)];
    let beat_k = [s(0, 1.0, 1.0), s(1, 1.0, 1.0), s(2, 2.0, 1.0), s(1, 1.0, 1.0), s(0, 1.0, 1.0)];
    let beat_p = [s(0, 1.0, 1.0), s(1, 1.0, 1.0), s(2, 1.0, 2.0)];
    let thirds = [1.0 / 3.0, 2.0 / 3.0];
    let mut c1: Option<bool> = None;
    for phi in [6.0, 5.0, 4.0] {
        let (fl, fe, dl) = show("beat C (S1 S2 S3)", &beat_c, false, phi, Some(&thirds));
        if c1.is_none() && dl.abs() > 0.05 {
            c1 = Some(within(&fl, &thirds, 1.0) && worst(&fl, &thirds) <= worst(&fe, &thirds) + 1e-9);
            println!("  C1 is read here (|T x D(3)| > 0.05): {}", if c1.unwrap() { "holds" } else { "FAILS" });
        }
    }
    if c1.is_none() {
        println!("  C1: no Phi with |T x D(3)| > 0.05: FAILS");
    }
    let sixths = [1.0 / 6.0, 2.0 / 6.0, 4.0 / 6.0, 5.0 / 6.0];
    let (fl, fe, _) = show("beat K0 (kernel order, phase by step size)", &beat_k, true, 2.0, Some(&sixths));
    println!("  K0: {}", if within(&fl, &sixths, 1.0) && worst(&fl, &sixths) < worst(&fe, &sixths) { "holds" } else { "FAILS" });
    show("beat K (kernel order and sizes, g = 1 - cos)", &beat_k, false, 6.0, None);
    let (fl, _, _) = show("plant (i): beat C with the third weight doubled", &beat_p, false, 6.0, Some(&thirds));
    let off = ((fl[0] * 3.0 - 1.0).abs() > 0.05) && ((fl[1] * 1.5 - 1.0).abs() > 0.05);
    let two = (fl[1] / fl[0] / 2.0 - 1.0).abs() < 0.01;
    println!("  plant (i): off the thirds by more than 5 %: {}; j = 2 over j = 1 = {:.5}: {}", if off { "yes" } else { "NO" }, fl[1] / fl[0], if off && two { "convicted" } else { "NOT as staked" });
    let (d, _) = table(&beat_c, false, true, 6.0);
    println!("=== plant (ii): beat C with delta and h held still: T x D(3) = {:+.3e}  ({})", d[3], if d[3].abs() < 1e-9 { "pass" } else { "FAIL" });
}
