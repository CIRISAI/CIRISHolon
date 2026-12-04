//! LORENTZ-3C referee tool (`conformance/unify/LORENTZ3C_STAKE.md`). The integrals are the GPU lane's; this is the Rust side of its gates.
//!   pt <list> <F|B|W> <sigma|diff> <z> <p0> <p1> <p2> [nocontact|halfcontact]   pointwise values for `l0 l1 l2` lines on stdin (CG1, CP3)
//!   vs <list> <mu>            v_j of the driver at p = 0.8 mu e_j (CG1v)
//!   ward                      CG7
//!   rev                       CG7b
//!   soft                      CG9
//!   cell                      CG5 (planes, vertices, brute-force membership, volume)
//!   sphere                    CG6 and the record of every soft point (photon W)
//!   cpu <mu> <tol>            CG2b: A and B_j of beat/W, no cut, by the Rust cubature
use holon_unify::lorentz::{gauss_legendre, Closing, C, M2};
use holon_unify::lorentz3::*;
use std::f64::consts::PI;
use std::io::Read;

fn list_of(n: &str) -> Vec<Sub> {
    match n {
        "frame" => frame_list(),
        "beat" => beat_list(),
        "rev" => beat_rev_list(),
        "control" => control_list(),
        "triple" => triple_list(),
        _ => {
            eprintln!("bad list {n}");
            std::process::exit(1)
        }
    }
}

fn comp(m: M2, i: usize) -> C {
    let b = if i == 0 { M2::id() } else { M2::sigma(i - 1) };
    b.mul(m).tr() * C::new(0.5, 0.0)
}

struct Lcg(u64);
impl Lcg {
    fn u(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        ((self.0 >> 11) as f64) / (1u64 << 53) as f64
    }
    fn s(&mut self, h: f64) -> f64 {
        (2.0 * self.u() - 1.0) * h
    }
}

/// the point value of the arm: photon F (frame clock), B (one field per beat) or W (the list's band, per frame)
fn eval(list: &[Sub], ph: &str, z: f64, p: [f64; 3], l: [f64; 3], o: &PlantOpts) -> M2 {
    match ph {
        "F" => sigma_total_l_opt(list, z, p, 1.0, Closing::Inside, l, o),
        "W" => sigma_total_band(list, z, p, l, o),
        "B" => sigma_point_b(&whole_list(list), z, p, l, ArmB::default()),
        _ => {
            eprintln!("bad photon {ph}");
            std::process::exit(1)
        }
    }
}

fn soft_points(list: &[Sub], reach: i32) -> Vec<[f64; 3]> {
    let mut out: Vec<[f64; 3]> = Vec::new();
    for k in node_list(list) {
        for m0 in -reach..=reach {
            for m1 in -reach..=reach {
                for m2 in -reach..=reach {
                    let c = [2.0 * k[0] + 4.0 * PI * m0 as f64, 2.0 * k[1] + 4.0 * PI * m1 as f64, 2.0 * k[2] + 4.0 * PI * m2 as f64];
                    if !out.iter().any(|d| (0..3).all(|a| (d[a] - c[a]).abs() < 1e-7)) {
                        out.push(c);
                    }
                }
            }
        }
    }
    out
}

fn sphere(list: &[Sub], c: [f64; 3], s: f64, mu: f64) -> [f64; 4] {
    let (nth, nph) = (64, 128);
    let (x, w) = gauss_legendre(nth);
    let zb1 = (-3.0 * mu).exp() - 1.0;
    let zb = (-1.8 * mu).exp();
    let unit = 1.0 / (16.0 * PI * PI);
    let po = PlantOpts::default();
    let mut out = [0.0f64; 4];
    for i in 0..nth {
        let st = (1.0 - x[i] * x[i]).sqrt();
        for k in 0..nph {
            let ph = 2.0 * PI * (k as f64 + 0.37) / nph as f64;
            let l = [c[0] + s * st * ph.cos(), c[1] + s * st * ph.sin(), c[2] + s * x[i]];
            if l.iter().any(|v| v.abs() > PI) {
                continue;
            }
            let wt = w[i] * 2.0 * PI / nph as f64 * s * s * s / (8.0 * PI * PI * PI) / unit;
            let d = sigma_total_band(list, zb1 + 1.0, [0.0; 3], l, &po).sub(sigma_total_band(list, 1.0, [0.0; 3], l, &po));
            out[0] += wt * comp(d, 0).re / zb1;
            for j in 0..3 {
                let mut p = [0.0; 3];
                p[j] = 0.8 * mu;
                let m = [-p[0], -p[1], -p[2]];
                let cp = comp(sigma_total_band(list, zb, p, l, &po), j + 1);
                let cm = comp(sigma_total_band(list, zb, m, l, &po), j + 1);
                let (v, _) = vs_of(walk_matrix(list, p));
                out[1 + j] -= wt * (C::I * (cp - cm) * C::new(0.5 / v[j], 0.0)).re;
            }
        }
    }
    out
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let mode = a.get(1).map(|s| s.as_str()).unwrap_or("");
    match mode {
        "pt" => {
            let list = list_of(&a[2]);
            let ph = a[3].as_str();
            let diff = a[4] == "diff";
            let z: f64 = a[5].parse().unwrap();
            let p = [a[6].parse().unwrap(), a[7].parse().unwrap(), a[8].parse().unwrap()];
            let plant = a.get(9).map(|s| s.as_str()).unwrap_or("none");
            let full = PlantOpts::default();
            let noc = PlantOpts { no_contact: true, ..PlantOpts::default() };
            let ev = |zz: f64, l: [f64; 3]| -> M2 {
                match plant {
                    "none" => eval(&list, ph, zz, p, l, &full),
                    "nocontact" => eval(&list, ph, zz, p, l, &noc),
                    "halfcontact" => eval(&list, ph, zz, p, l, &full).add(eval(&list, ph, zz, p, l, &noc)).sc(C::new(0.5, 0.0)),
                    _ => {
                        eprintln!("bad plant");
                        std::process::exit(1)
                    }
                }
            };
            if ph == "B" && plant != "none" {
                eprintln!("plants are for photons F and W");
                std::process::exit(1);
            }
            let mut s = String::new();
            std::io::stdin().read_to_string(&mut s).unwrap();
            let v: Vec<f64> = s.split_whitespace().map(|x| x.parse().unwrap()).collect();
            for c in v.chunks(3) {
                let l = [c[0], c[1], c[2]];
                if diff {
                    let t = comp(ev(z, l).sub(ev(1.0, l)), 0);
                    println!("{:.17e} {:.17e}", t.re, t.im);
                } else {
                    let m = ev(z, l);
                    let o: Vec<String> = (0..4).flat_map(|i| [format!("{:.17e}", comp(m, i).re), format!("{:.17e}", comp(m, i).im)]).collect();
                    println!("{}", o.join(" "));
                }
            }
        }
        "vs" => {
            let list = list_of(&a[2]);
            let mu: f64 = a[3].parse().unwrap();
            let mut o = Vec::new();
            for j in 0..3 {
                let mut p = [0.0; 3];
                p[j] = 0.8 * mu;
                let (v, _) = vs_of(walk_matrix(&list, p));
                o.push(format!("{:.17e}", v[j]));
            }
            println!("{}", o.join(" "));
        }
        "ward" => {
            let mut g = Lcg(0x3c07);
            let mut worst = 0.0f64;
            for name in ["beat", "rev", "control"] {
                let list = list_of(name);
                let mut w = 0.0f64;
                for _ in 0..20 {
                    let k = [g.s(PI), g.s(PI), g.s(PI)];
                    let q = [g.s(PI), g.s(PI), g.s(PI)];
                    w = w.max(ward_residual_l(&list, q, k));
                }
                println!("CG7 {name}: worst Ward residual over 20 points {w:.3e}");
                worst = worst.max(w);
            }
            println!("CG7 {} (bar 1e-12)", if worst <= 1e-12 { "PASS" } else { "FAIL" });
        }
        "rev" => {
            let mut g = Lcg(0x3c7b);
            let fwd = beat_list();
            let rv = beat_rev_list();
            let (mut wa, mut wb, mut wm) = (0.0f64, 0.0f64, 0.0f64);
            let mut wmin = 0.0f64;
            for i in 0..20 {
                let z = (-3.0 * 0.004 * (1.0 + g.u())).exp();
                let sc = if i < 10 { 0.01 } else { 1.0 };
                let p = [g.s(sc), g.s(sc), g.s(sc)];
                let l = [g.s(PI / 3.0), g.s(PI / 3.0), g.s(PI / 3.0)];
                let (ra, rb, rm) = reversal_band_candidates_for(&fwd, &rv, z, p, l);
                let fw = sigma_total_band(&fwd, z, p, l, &PlantOpts::default());
                let n = (0..4).map(|c| comp(fw, c).norm2().sqrt()).fold(1.0f64, f64::max);
                println!("  point {i:2}: A {:.3e}  B {:.3e}  mirror {:.3e}  (relative to max(1, |Sigma|) = {n:.3e})", ra / n, rb / n, rm / n);
                wa = wa.max(ra / n);
                wb = wb.max(rb / n);
                wm = wm.max(rm / n);
                wmin = wmin.max(ra.min(rb) / n);
            }
            println!("CG7b worst over 20 points: A {wa:.3e}  B {wb:.3e}  mirror {wm:.3e}  min(A, B) {wmin:.3e}");
            println!("CG7b {} (bar 1e-12 on min(A, B), LORENTZ-3's G8 residual)", if wmin <= 1e-12 { "PASS" } else { "FAIL" });
        }
        "soft" => {
            let mut ok = true;
            for name in ["beat", "rev", "control"] {
                let list = list_of(name);
                let nb = frame_blocks(&list).len() as f64;
                let nodes = node_list(&list);
                let mut w = 0.0f64;
                for k in &nodes {
                    w = w.max(nb * photon_w_band(&list, [2.0 * k[0], 2.0 * k[1], 2.0 * k[2]]));
                }
                let mut g = Lcg(0x50f7);
                let mut lo = f64::MAX;
                let mut n = 0;
                while n < 1000 {
                    let l = [g.s(PI / 3.0), g.s(PI / 3.0), g.s(PI / 3.0)];
                    if (l[0] * l[0] + l[1] * l[1] + l[2] * l[2]).sqrt() <= 0.05 {
                        continue;
                    }
                    n += 1;
                    lo = lo.min(nb * photon_w_band(&list, l));
                }
                let pass = w <= 1e-6 && lo > 1e-3;
                ok &= pass;
                println!("CG9 {name}: {} nodes, largest w_B(2 k_n) {w:.3e}; smallest w_B over 1000 points of the cube beyond 0.05 of l = 0: {lo:.6}  {}", nodes.len(), if pass { "pass" } else { "FAIL" });
            }
            println!("CG9 {}", if ok { "PASS" } else { "FAIL" });
        }
        "cell" => {
            let list = beat_list();
            let soft = soft_points(&list, 2);
            let h = PI / 3.0;
            // the off-axis soft points nearest l = 0 that are not on an axis and not at a corner
            let mut off: Vec<[f64; 3]> = soft.iter().cloned().filter(|c| c.iter().all(|v| v.abs() > 1e-6 && v.abs() < 2.0)).collect();
            off.sort_by(|x, y| x.partial_cmp(y).unwrap());
            println!("soft points 2 k_n + 4 pi m, |m_a| <= 2: {}", soft.len());
            for c in &off {
                let aa = c[0].abs();
                println!("  off-axis soft point ({:+.12}, {:+.12}, {:+.12}) = {:.6} pi (s); plane s.l = 3a/2 = {:.12}; tetrahedron vertices: corner ({:+.6},{:+.6},{:+.6}) and edge length {:.12}",
                    c[0], c[1], c[2], aa / PI, 1.5 * aa, c[0].signum() * h, c[1].signum() * h, c[2].signum() * h, 3.0 * h - 1.5 * aa);
            }
            assert_eq!(off.len(), 4);
            let a0 = off[0][0].abs();
            let vol = (2.0 * h).powi(3) - 4.0 * (3.0 * h - 1.5 * a0).powi(3) / 6.0;
            println!("cell volume from the tetrahedra: {:.12} = {:.6} of the zone", vol, vol / (2.0 * PI).powi(3));
            let mut g = Lcg(0xce11);
            let (mut inside, mut bad, mut ties) = (0u64, 0u64, 0u64);
            let n = 1_000_000;
            for _ in 0..n {
                let l = [g.s(h), g.s(h), g.s(h)];
                let d0 = l[0] * l[0] + l[1] * l[1] + l[2] * l[2];
                let mut best = f64::MAX;
                for c in &soft {
                    if c.iter().all(|v| v.abs() < 1e-7) {
                        continue;
                    }
                    let d = (l[0] - c[0]).powi(2) + (l[1] - c[1]).powi(2) + (l[2] - c[2]).powi(2);
                    best = best.min(d);
                }
                if (best - d0).abs() < 1e-9 {
                    ties += 1;
                    continue;
                }
                let brute = d0 < best;
                let formula = off.iter().all(|c| (c[0].signum() * l[0] + c[1].signum() * l[1] + c[2].signum() * l[2]) <= 1.5 * a0);
                if brute {
                    inside += 1;
                }
                if brute != formula {
                    bad += 1;
                }
            }
            println!("brute-force nearest-soft-point test on {n} points of the cube: {inside} inside ({:.6} of the cube, {:.6} of the zone), {ties} ties skipped, {bad} disagreements with cube-less-four-tetrahedra",
                inside as f64 / n as f64, inside as f64 / n as f64 / 27.0);
            println!("CG5 {}", if bad == 0 { "PASS" } else { "FAIL" });
        }
        "sphere" => {
            let list = beat_list();
            let mu = 1e-7;
            let soft = soft_points(&list, 1);
            let mut pts: Vec<[f64; 3]> = soft.into_iter().filter(|c| c.iter().all(|v| v.abs() <= PI + 1e-6)).collect();
            pts.sort_by(|x, y| {
                let (dx, dy) = (x.iter().map(|v| v * v).sum::<f64>(), y.iter().map(|v| v * v).sum::<f64>());
                dx.partial_cmp(&dy).unwrap().then(x.partial_cmp(y).unwrap())
            });
            let mut ok = true;
            for c in &pts {
                let c4 = sphere(&list, *c, 4e-3, mu);
                let c2 = sphere(&list, *c, 2e-3, mu);
                let c1 = sphere(&list, *c, 1e-3, mu);
                let mut gq = [0.0; 4];
                for n in 0..4 {
                    gq[n] = (8.0 * c1[n] - 6.0 * c2[n] + c4[n]) / 3.0;
                }
                let gd = [gq[0] - gq[1], gq[0] - gq[2], gq[0] - gq[3]];
                let r = (c[0] * c[0] + c[1] * c[1] + c[2] * c[2]).sqrt();
                let axis = c.iter().filter(|v| v.abs() > 1e-6).count() == 1;
                let gated = !axis;
                let pass = gd.iter().all(|v| v.abs() <= 2e-3);
                if gated {
                    ok &= pass;
                }
                println!("({:+.6},{:+.6},{:+.6}) |l|={:.4}  G_A={:+.5}  G_delta=({:+.5},{:+.5},{:+.5})  {}", c[0], c[1], c[2], r, gq[0], gd[0], gd[1], gd[2],
                    if gated { if pass { "gated: pass" } else { "gated: FAIL" } } else { "axis point: record" });
            }
            println!("CG6 {} (|G_delta,j| <= 2e-3 at l = 0, the four off-axis points and the eight corners; units 1/(16 pi^2))", if ok { "PASS" } else { "FAIL" });
        }
        "cpu" => {
            let list = beat_list();
            let mu: f64 = a[2].parse().unwrap();
            let tol: f64 = a[3].parse().unwrap();
            let po = PlantOpts::default();
            let za = (-3.0 * mu).exp();
            let zb = (-1.8 * mu).exp();
            let norm = 1.0 / (2.0 * PI).powi(3);
            let fa = |l: [f64; 3]| {
                let t = comp(sigma_total_band(&list, za, [0.0; 3], l, &po).sub(sigma_total_band(&list, 1.0, [0.0; 3], l, &po)), 0);
                [t.re, t.im]
            };
            let ca = integrate_with_balls_par(&fa, &[[0.0; 3]], 0.45 * mu, tol * (2.0 * PI).powi(3) * (1.0 - za), 20);
            let big_a = -ca.value[0] * norm / (za - 1.0);
            let mut o = format!("mu={mu} tol={tol} A={big_a:.10e} B=");
            for j in 0..3 {
                let mut p = [0.0; 3];
                p[j] = 0.8 * mu;
                let (v, _) = vs_of(walk_matrix(&list, p));
                let mut val = [C::ZERO; 2];
                for (i, sg) in [1.0, -1.0].iter().enumerate() {
                    let pp = [p[0] * sg, p[1] * sg, p[2] * sg];
                    let f = |l: [f64; 3]| {
                        let t = comp(sigma_total_band(&list, zb, pp, l, &po), j + 1);
                        [t.re, t.im]
                    };
                    let c = integrate_with_balls_par(&f, &[[0.0; 3], pp], 0.45 * 0.8 * mu, tol * (2.0 * PI).powi(3) * v[j].abs(), 20);
                    val[i] = C::new(c.value[0] * norm, c.value[1] * norm);
                }
                let b = C::I * (val[0] - val[1]) * C::new(0.5 / v[j], 0.0);
                o += &format!(" {:.10e}", b.re);
            }
            println!("{o}");
        }
        _ => {
            eprintln!("modes: pt vs ward rev soft cell sphere cpu");
            std::process::exit(1);
        }
    }
}
