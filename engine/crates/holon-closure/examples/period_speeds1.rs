//! PERIOD-SPEEDS-1: the speed of the walk's modes, period by period. Stake `conformance/omega/PERIOD_SPEEDS1_STAKE.md`.
//! The walk's quaternion, its phase and `period` are MASS-PERIOD-1's (`mass_period1.rs`), copied unchanged.
type Q = [f64; 4];
const PI: f64 = std::f64::consts::PI;

fn mul(a: Q, b: Q) -> Q {
    let (v1, v2) = ([a[1], a[2], a[3]], [b[1], b[2], b[3]]);
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    [a[0] * b[0] - dot, a[0] * v2[0] + b[0] * v1[0] + cr[0], a[0] * v2[1] + b[0] * v1[1] + cr[1], a[0] * v2[2] + b[0] * v1[2] + cr[2]]
}

fn rot(a: usize, th: f64) -> Q {
    let mut q = [th.cos(), 0.0, 0.0, 0.0];
    q[a + 1] = th.sin();
    q
}

fn frame(o: [usize; 3], k: [f64; 3]) -> Q {
    let (a, b, c) = (rot(o[0], k[o[0]] / 2.0), rot(o[1], k[o[1]] / 2.0), rot(o[2], k[o[2]]));
    mul(a, mul(b, mul(c, mul(b, a))))
}

fn beat(p: bool, k: [f64; 3]) -> Q {
    if !p {
        return frame([0, 1, 2], k);
    }
    mul(frame([2, 0, 1], k), mul(frame([1, 2, 0], k), frame([0, 1, 2], k)))
}

fn period(om: f64, tol: f64) -> usize {
    for n in 1..=128usize {
        let x = n as f64 * om;
        if ((x.cos() - 1.0).powi(2) + x.sin().powi(2)).sqrt() < tol {
            return n;
        }
    }
    0
}

/// `(|v|, omega)` of the walk's quaternion at `k`.
fn phase(p: bool, k: [f64; 3]) -> (f64, f64) {
    let u = beat(p, k);
    let vn = (u[1] * u[1] + u[2] * u[2] + u[3] * u[3]).sqrt();
    (vn, vn.atan2(u[0]))
}

#[derive(Clone)]
struct Row {
    n: usize,
    cone: usize,
    rest: usize,
    lo: [f64; 3],
    hi: [f64; 3],
    slo: f64,
    shi: f64,
}

/// Returns (G1 counts by period, G2 worst, P1 worst |v_a|, rest modes (count, not period 4), P3 violations, light modes).
fn survey(name: &str, p: bool, l: usize, div: f64, print: bool) -> (Vec<(usize, usize)>, f64, f64, (usize, usize), usize, usize) {
    let h = 1e-6;
    let mut rows = std::collections::BTreeMap::<usize, Row>::new();
    let (mut g2, mut p1, mut rest_n, mut rest_bad, mut p3_bad, mut light) = (0.0f64, 0.0f64, 0usize, 0usize, 0usize, 0usize);
    let mut worst = ([0usize; 3], 0usize, 0.0f64);
    for m0 in 0..l {
        for m1 in 0..l {
            for m2 in 0..l {
                let m = [m0, m1, m2];
                let k = m.map(|x| 2.0 * PI * x as f64 / l as f64);
                let (vn, om) = phase(p, k);
                let n = period(om, 1e-10);
                let r = rows.entry(n).or_insert(Row { n, cone: 0, rest: 0, lo: [f64::INFINITY; 3], hi: [0.0; 3], slo: f64::INFINITY, shi: 0.0 });
                r.n += 0;
                if vn < 1e-12 {
                    r.cone += 1;
                    r.n = n;
                    continue;
                }
                let mut v = [0.0f64; 3];
                for a in 0..3 {
                    let (mut kp, mut km) = (k, k);
                    kp[a] += h;
                    km[a] -= h;
                    v[a] = (phase(p, kp).1 - phase(p, km).1) / (2.0 * h) / div;
                }
                let s = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
                for a in 0..3 {
                    r.lo[a] = r.lo[a].min(v[a].abs());
                    r.hi[a] = r.hi[a].max(v[a].abs());
                    if v[a].abs() > p1 {
                        p1 = v[a].abs();
                        worst = (m, a, v[a]);
                    }
                }
                r.slo = r.slo.min(s);
                r.shi = r.shi.max(s);
                if s < 1e-9 {
                    r.rest += 1;
                    rest_n += 1;
                    rest_bad += (n != 4) as usize;
                }
                if !p {
                    let (c, sn) = (k.map(f64::cos), k.map(f64::sin));
                    let so = om.sin();
                    for a in 0..3 {
                        let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
                        if so > 1e-3 {
                            g2 = g2.max((v[a] - sn[a] * c[b] * c[cc] / so).abs());
                        }
                        if v[a].abs() > 1.0 - 1e-6 {
                            light += 1;
                            let ends = |i: usize| m[i] == 0 || 2 * m[i] == l;
                            p3_bad += (!(ends(b) && ends(cc))) as usize;
                        }
                    }
                }
            }
        }
    }
    let counts: Vec<(usize, usize)> = {
        let mut c = std::collections::BTreeMap::<usize, usize>::new();
        for m0 in 0..l {
            for m1 in 0..l {
                for m2 in 0..l {
                    let k = [m0, m1, m2].map(|x| 2.0 * PI * x as f64 / l as f64);
                    *c.entry(period(phase(p, k).1, 1e-10)).or_insert(0) += 1;
                }
            }
        }
        c.into_iter().collect()
    };
    if print {
        println!("=== {} ({} modes per axis), speeds in cells per frame, light = 1", name, l);
        println!("  period |  modes | on a cone | at rest | |v_1| min..max      | |v_2| min..max      | |v_3| min..max      | |v| min..max");
        for (n, c) in &counts {
            let r = &rows[n];
            let f = |lo: f64, hi: f64| if lo.is_finite() { format!("{:.6}..{:.6}", lo, hi) } else { "      (cone only)  ".to_string() };
            println!("  {:>6} | {:>6} | {:>9} | {:>7} | {} | {} | {} | {}", if *n == 0 { "none".to_string() } else { n.to_string() }, c, r.cone, r.rest,
                f(r.lo[0], r.hi[0]), f(r.lo[1], r.hi[1]), f(r.lo[2], r.hi[2]), f(r.slo, r.shi));
        }
        println!("  largest |v_a| over all modes: {:.9} at m = {:?}, axis {} (v = {:+.9})", p1, worst.0, worst.1 + 1, worst.2);
    }
    (counts, g2, p1, (rest_n, rest_bad), p3_bad, light)
}

fn main() {
    let want_f = [(1usize, 4usize), (2, 4), (3, 48), (4, 5768), (6, 48), (8, 48), (16, 96), (32, 192)];
    let want_p = [(1usize, 8usize), (2, 8), (3, 72), (4, 720), (6, 72), (8, 96), (16, 192), (32, 384)];
    let f = survey("the frame", false, 32, 1.0, true);
    let p = survey("beat P", true, 32, 3.0, true);
    let g1 = |got: &Vec<(usize, usize)>, want: &[(usize, usize)]| want.iter().all(|w| got.contains(w)) && got.iter().filter(|(n, _)| *n != 0).count() == want.len();
    let (g1f, g1p) = (g1(&f.0, &want_f), g1(&p.0, &want_p));
    println!("=== G1 period counts equal MASS-PERIOD-1's: frame {}, beat P {}", g1f, g1p);
    println!("=== G2 central difference against the closed form, worst: {:.3e}  ({})", f.1, if f.1 < 1e-6 { "holds" } else { "FAILS" });
    println!("=== P1 no |v_a| above 1 + 1e-6: frame {:.9} ({}), beat P {:.9} ({})", f.2, if f.2 <= 1.0 + 1e-6 { "holds" } else { "FAILS" }, p.2, if p.2 <= 1.0 + 1e-6 { "holds" } else { "FAILS" });
    println!("=== P2 the frame's modes at rest: {}, of which not period 4: {}  ({})", (f.3).0, (f.3).1, if (f.3).0 == 368 && (f.3).1 == 0 { "holds" } else { "FAILS" });
    println!("=== P3 the frame's (mode, axis) pairs at light's speed: {}, of which with another momentum off 0 and pi: {}  ({})", f.5, f.4, if f.4 == 0 { "holds" } else { "FAILS" });
    println!("    beat P's modes at rest: {}, of which not period 4: {}", (p.3).0, (p.3).1);
    let plant = survey("plant, beat P not divided by three", true, 32, 1.0, false);
    println!("=== plant: beat P's largest |v_a| undivided: {:.9}  (P1 {})", plant.2, if plant.2 <= 1.0 + 1e-6 { "holds: the plant is NOT caught" } else { "fails: caught" });
}
