//! MASS-PERIOD-1: returning and jumping patterns of the walk. Stake `conformance/omega/MASS_PERIOD1_STAKE.md`.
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

fn cross_norm(v: [f64; 3], n: [f64; 3]) -> f64 {
    let c = [v[1] * n[2] - v[2] * n[1], v[2] * n[0] - v[0] * n[2], v[0] * n[1] - v[1] * n[0]];
    (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]).sqrt()
}

fn gcd(a: i64, b: i64) -> i64 {
    if b == 0 { a.abs() } else { gcd(b, a % b) }
}

struct Out {
    periods: Vec<(usize, usize)>,
    agree: bool,
}

fn survey(name: &str, p: bool, l: usize, full: bool) -> Out {
    let s3 = 1.0 / 3.0f64.sqrt();
    let axes = [[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0], [s3, s3, s3]];
    let mut count = std::collections::BTreeMap::<usize, usize>::new();
    let mut stable = vec![std::collections::BTreeMap::<usize, usize>::new(); 4];
    let (mut agree, mut vzero, mut rest_n, mut rest_bad, mut m3_bad) = (true, 0usize, 0usize, 0usize, 0usize);
    let mut gap = [f64::INFINITY; 4];
    let mut plant3 = None;
    let mut modes: Vec<([f64; 3], f64, [f64; 3])> = Vec::new();
    for m0 in 0..l {
        for m1 in 0..l {
            for m2 in 0..l {
                let m = [m0, m1, m2];
                let k = m.map(|x| 2.0 * PI * x as f64 / l as f64);
                let u = beat(p, k);
                let v = [u[1], u[2], u[3]];
                let vn = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
                let om = vn.atan2(u[0]);
                let n = period(om, 1e-10);
                agree &= n == period(om, 1e-13);
                *count.entry(n).or_insert(0) += 1;
                if vn < 1e-12 {
                    vzero += 1;
                } else {
                    modes.push((k, om, v));
                    for (i, ax) in axes.iter().enumerate() {
                        let c = cross_norm(v, *ax);
                        if c < 1e-12 {
                            *stable[i].entry(n).or_insert(0) += 1;
                            if plant3.is_none() && i == 2 {
                                plant3 = Some(v);
                            }
                        } else {
                            gap[i] = gap[i].min(c);
                        }
                    }
                }
                if !p {
                    let (c, s) = (k.map(f64::cos), k.map(f64::sin));
                    let so = om.sin();
                    if so > 1e-6 && (0..3).all(|a| (s[a] * c[(a + 1) % 3] * c[(a + 2) % 3] / so).abs() < 1e-12) {
                        rest_n += 1;
                        rest_bad += (n != 4) as usize;
                    }
                    for a in 0..3 {
                        let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
                        if (m[b] == 0 || 2 * m[b] == l) && (m[cc] == 0 || 2 * m[cc] == l) && vn > 1e-12 {
                            let g = gcd(m[a] as i64, l as i64) as usize;
                            let ok = cross_norm(v, axes[a]) < 1e-12 && (n == l / g || n == 2 * l / g) && n <= l;
                            m3_bad += (!ok) as usize;
                        }
                    }
                }
            }
        }
    }
    println!("=== {} ({} modes per axis): {} modes, {} with v = 0; two passes agree: {}", name, l, l * l * l, vzero, agree);
    println!("  period: count  {}", count.iter().map(|(n, c)| format!("{}: {}", if *n == 0 { "none".to_string() } else { n.to_string() }, c)).collect::<Vec<_>>().join(", "));
    if full {
        for (i, nm) in ["e_1", "e_2", "e_3", "(1,1,1)"].iter().enumerate() {
            println!("  read along {}: modes with a state left alone, by period: {}; smallest |v x n| above the threshold {:.3e}", nm,
                stable[i].iter().map(|(n, c)| format!("{}: {}", if *n == 0 { "none".to_string() } else { n.to_string() }, c)).collect::<Vec<_>>().join(", "), gap[i]);
        }
        if !p {
            println!("  at rest: {} modes, of which not period 4: {}  (M4 {})", rest_n, rest_bad, if rest_n > 0 && rest_bad == 0 { "holds" } else { "FAILS" });
            println!("  M3, axis modes failing: {}  ({})", m3_bad, if m3_bad == 0 { "holds" } else { "FAILS" });
            if let Some(v) = plant3 {
                let t = 1e-6f64;
                let w = [v[0] + t * v[2], v[1], v[2] - t * v[0]];
                println!("  plant (iii): a parallel v turned by 1e-6: |v x e_3| = {:.3e}  ({})", cross_norm(w, axes[2]), if cross_norm(w, axes[2]) >= 1e-12 { "not counted: pass" } else { "FAIL" });
            }
        }
        let mut fam: Vec<(usize, usize, [i64; 3])> = Vec::new();
        for n in 1..=6i64 {
            for d0 in -n..=n {
                for d1 in -n..=n {
                    for d2 in -n..=n {
                        if gcd(gcd(n, d0), gcd(d1, d2)) != 1 {
                            continue;
                        }
                        let c = modes.iter().filter(|(k, om, _)| {
                            let x = n as f64 * om - (k[0] * d0 as f64 + k[1] * d1 as f64 + k[2] * d2 as f64);
                            (x.cos() - 1.0).abs() < 1e-12 && x.sin().abs() < 1e-10
                        }).count();
                        fam.push((c, n as usize, [d0, d1, d2]));
                    }
                }
            }
        }
        fam.sort_by(|a, b| b.0.cmp(&a.0).then(a.1.cmp(&b.1)).then(a.2.cmp(&b.2)));
        println!("  jump families (modes, N, d), the twelve largest:");
        for f in fam.iter().take(12) {
            println!("    {:6} modes: every {} frame(s) by ({}, {}, {})", f.0, f.1, f.2[0], f.2[1], f.2[2]);
        }
        if !p {
            for a in 0..3 {
                let mut d = [0i64; 3];
                d[a] = 1;
                let size = fam.iter().find(|f| f.1 == 1 && f.2 == d).map(|f| f.0).unwrap_or(0);
                let axis_in = modes.iter().filter(|(k, om, _)| k[(a + 1) % 3] == 0.0 && k[(a + 2) % 3] == 0.0 && {
                    let x = om - k[a];
                    (x.cos() - 1.0).abs() < 1e-12 && x.sin().abs() < 1e-10
                }).count();
                println!("  J1 axis {}: family (1, e_{}) has {} modes; axis modes with v != 0 in it: {} of 31", a + 1, a + 1, size, axis_in);
            }
        }
    }
    Out { periods: count.into_iter().collect(), agree }
}

fn main() {
    let allowed = [1usize, 2, 4, 8, 16, 32, 3, 6];
    let f = survey("the frame", false, 32, true);
    let p = survey("beat P", true, 32, true);
    let m1 = |o: &Out| o.periods.iter().all(|(n, _)| *n == 0 || allowed.contains(n));
    let has = |o: &Out, n: usize| o.periods.iter().any(|(m, c)| *m == n && *c > 0);
    println!("=== M1: frame {}, P {}; M2 (frame has periods 3 and 6): {}; two-pass agreement: {}", m1(&f), m1(&p), has(&f, 3) && has(&f, 6), f.agree && p.agree);
    let a = survey("plant (i), the frame", false, 15, false);
    println!("  periods 5 and 15 appear: {}", has(&a, 5) && has(&a, 15));
    let b = survey("plant (ii), the frame", false, 12, false);
    println!("  period 12 appears and 16 does not: {}", has(&b, 12) && !has(&b, 16));
}
