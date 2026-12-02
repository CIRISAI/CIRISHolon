//! COLOUR-1: colour as which frame comes before the read. Stake `conformance/omega/COLOUR1_STAKE.md`.
//! DIAL-1's model with the beat's fifteen sub-steps turned by 0, 5 or 10 places.
const L: usize = 16;
const PI: f64 = std::f64::consts::PI;
const SUBS: [(usize, f64); 15] = [(0, 1.0), (1, 1.0), (2, 2.0), (1, 1.0), (0, 1.0), (1, 1.0), (2, 1.0), (0, 2.0), (2, 1.0), (1, 1.0), (2, 1.0), (0, 1.0), (1, 2.0), (0, 1.0), (2, 1.0)];

#[derive(Clone, Copy)]
struct Drive {
    eps: f64,
    axes: [bool; 3],
    /// `Some(phi)`: `c(t) = cos(2 pi 4 t / T + phi)`.
    phi: f64,
}
const NONE: Drive = Drive { eps: 0.0, axes: [false; 3], phi: 0.0 };

/// `T (P(j) - P(0))` for the three read places `js`, the beat turned by `turn` sub-steps.
fn d_of(t_n: usize, turn: usize, js: [usize; 3], d: Drive) -> [f64; 3] {
    let chi = PI / 3.0;
    let n = [chi.sin(), 0.0, chi.cos()];
    let tf = t_n as f64;
    let subs: Vec<(usize, f64)> = (0..15).map(|i| SUBS[(i + turn) % 15]).collect();
    let sched: Vec<(f64, f64, f64)> = (0..t_n)
        .map(|t| {
            let x = t as f64 / tf;
            (2.0 / tf * (1.0 + x), 2.0 / tf * (1.5 - x), 1.0 + d.eps * (2.0 * PI * 4.0 * x + d.phi).cos())
        })
        .collect();
    let mut acc = [0.0f64; 4];
    for m0 in 0..L {
        for m1 in 0..L {
            for m2 in 0..L {
                let k = [m0, m1, m2].map(|m| 2.0 * PI * (m as f64 + 0.5) / L as f64);
                let g: Vec<f64> = subs.iter().map(|(a, c)| 1.0 - (c * k[*a]).cos()).collect();
                for (ji, j) in [0usize, js[0], js[1], js[2]].iter().enumerate() {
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
                                let th = delta * g[i] * if d.axes[subs[i].0] { boost } else { 1.0 };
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

/// `(F_1, F_2)` of colour `c` (0, 1, 2) by `2 D_512 - D_256`.
fn fr(c: usize, d: Drive) -> (f64, f64) {
    let (a, b) = (d_of(256, 5 * c, [5, 10, 15], d), d_of(512, 5 * c, [5, 10, 15], d));
    let r = [0, 1, 2].map(|j| 2.0 * b[j] - a[j]);
    (r[0] / r[2], r[1] / r[2])
}
fn len(z: (f64, f64)) -> f64 {
    (z.0 * z.0 + z.1 * z.1).sqrt()
}

fn main() {
    let u: Vec<(f64, f64)> = (0..3).map(|c| fr(c, NONE)).collect();
    println!("=== undriven: colour 1 F_1 = {:.6}, F_2 = {:.6}", u[0].0, u[0].1);
    println!("K0: {}", if format!("{:.6}", u[0].0) == "0.333129" && format!("{:.6}", u[0].1) == "0.666519" { "holds" } else { "FAILS" });

    let spread = |d: Drive, plant: bool| -> f64 {
        let mut worst = 0.0f64;
        for t in [256usize, 512] {
            let v: Vec<[f64; 3]> = (0..3).map(|c| if plant { let x = d_of(t, 0, [5, 10, 15], d); [x[c], x[c], x[c]] } else { d_of(t, 5 * c, [5, 10, 15], d) }).collect();
            for j in 0..3 {
                for c in 1..3 {
                    worst = worst.max(((v[c][j] - v[0][j]) / v[0][j]).abs());
                }
            }
        }
        worst
    };
    let even = Drive { eps: 0.05, axes: [true; 3], phi: 0.0 };
    let (k1a, k1b) = (spread(NONE, false), spread(even, false));
    println!("K1: largest relative difference of D across colours: undriven {:.3e}, even drive {:.3e}  ({})", k1a, k1b, if k1a < 1e-9 && k1b < 1e-9 { "holds" } else { "FAILS" });
    let p1 = spread(NONE, true);
    println!("plant (i), the read turned and not the beat: {:.3e}  ({})", p1, if p1 < 1e-9 { "PASSES K1: fault" } else { "K1 fails, as it must" });

    // the axis-1 drive; `with_beat`: plant (ii), the drive turned with the beat.
    let run = |with_beat: bool| -> (Vec<Vec<(f64, f64)>>, [[(f64, f64); 3]; 2]) {
        let mut sh = vec![vec![(0.0, 0.0); 4]; 3];
        for c in 0..3 {
            // the turn by 5c carries axis 1 to the axis that leads frame c
            let a = if with_beat { SUBS[5 * c].0 } else { 0 };
            for p in 0..4 {
                let f = fr(c, Drive { eps: 0.05, axes: [a == 0, a == 1, a == 2], phi: p as f64 * PI / 2.0 });
                sh[c][p] = (f.0 - u[c].0, f.1 - u[c].1);
            }
        }
        let z1 = [0, 1, 2].map(|c| ((sh[c][0].0 - sh[c][2].0) / 2.0, (sh[c][1].0 - sh[c][3].0) / 2.0));
        let z2 = [0, 1, 2].map(|c| ((sh[c][0].1 - sh[c][2].1) / 2.0, (sh[c][1].1 - sh[c][3].1) / 2.0));
        (sh, [z1, z2])
    };
    let (sh, z) = run(false);
    println!("=== the swinging drive on axis 1 (eps = 0.05, four cycles)");
    for c in 0..3 {
        println!("  colour {}: dF_1 at the four phases [{:+.6}, {:+.6}, {:+.6}, {:+.6}]; z = ({:+.6}, {:+.6}), |z| = {:.6}", c + 1, sh[c][0].0, sh[c][1].0, sh[c][2].0, sh[c][3].0, z[0][c].0, z[0][c].1, len(z[0][c]));
    }
    let k2 = |z: &[(f64, f64); 3]| -> (f64, f64) {
        let big = z.iter().map(|x| len(*x)).fold(0.0f64, f64::max);
        let mut diff = 0.0f64;
        for a in 0..3 {
            for b in 0..a {
                diff = diff.max(len((z[a].0 - z[b].0, z[a].1 - z[b].1)));
            }
        }
        (big, diff)
    };
    let (big, diff) = k2(&z[0]);
    println!("K2: largest |z_c| = {:.6}, largest |z_c - z_c'| = {:.6}  ({})", big, diff, if big > 7e-4 && diff > 7e-4 { "holds" } else { "FAILS" });
    let sum = |z: &[(f64, f64); 3]| len((z[0].0 + z[1].0 + z[2].0, z[0].1 + z[1].1 + z[2].1));
    let cmax = (0..3).max_by(|a, b| len(z[0][*a]).partial_cmp(&len(z[0][*b])).unwrap()).unwrap();
    let mut prot = 0.0f64;
    let mut one = 0.0f64;
    for p in 0..4 {
        let s: f64 = (0..3).map(|c| sh[c][p].0).sum();
        println!("  phase {}: proton, one of each colour: {:+.6}; three of colour {}: {:+.6}", p, -s, cmax + 1, -3.0 * sh[cmax][p].0);
        prot = prot.max(s.abs());
        one = one.max((3.0 * sh[cmax][p].0).abs());
    }
    let r3 = sum(&z[0]) / big;
    println!("K3: |sum z| / largest = {:.5}; proton's largest shift {:.6}; one colour's {:.6}  ({})", r3, prot, one, if r3 < 0.15 && prot < 1e-4 && one > 2e-3 { "holds" } else { "FAILS" });
    let big2 = z[1].iter().map(|x| len(*x)).fold(0.0f64, f64::max);
    let r4 = sum(&z[1]) / big2;
    println!("K4: F_2: |z_c| = {:.6}, {:.6}, {:.6}; |sum z| / largest = {:.5}  ({})", len(z[1][0]), len(z[1][1]), len(z[1][2]), r4, if r4 < 0.15 { "holds" } else { "FAILS" });
    let (_, zp) = run(true);
    let (bigp, diffp) = k2(&zp[0]);
    println!("plant (ii), the drive turned with the beat: largest |z_c| = {:.6}, largest |z_c - z_c'| = {:.3e}  ({})", bigp, diffp, if diffp > 7e-4 { "PASSES K2: fault" } else { "K2 fails, as it must" });
}
