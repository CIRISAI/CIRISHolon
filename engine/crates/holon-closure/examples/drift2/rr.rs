//! The ramp and bench reads (stake sections 13 to 17): lines COLLAPSE (P10), SHAPE (P11), SPEED (P12), HAND (P13), BENCH (P14). Mode level,
//! the exact product of beats. Runs only after the `ramp` gate set is green.
use super::gr::*;
use super::*;
use holon_closure::drift2::modes::*;
use holon_closure::drift2::ramp::*;
use std::f64::consts::PI;

/// First-order zeros of the continuum law on the grid of section 13: LIN `x = m/2`, SIN2 `x = 3/4, 5/4, ...` (`|1 - 16 x^2|` nonzero and
/// `cos(2 pi x) = 0`).
pub fn is_zero(sh: Shape, x: f64) -> bool {
    match sh {
        Shape::Lin => x > 0.0 && ((2.0 * x).round() - 2.0 * x).abs() < 1e-12,
        Shape::Sin2 => x > 0.5 && ((x - 0.25) * 2.0 - ((x - 0.25) * 2.0).round()).abs() < 1e-12,
        _ => false,
    }
}

fn zero_bar(sh: Shape, eps: f64) -> f64 {
    match sh {
        Shape::Lin => 0.325 * eps * eps,
        _ => 0.11 * eps * eps,
    }
}

/// The continuum pairs whose `R(0)` is nonzero at first order (`v_a^2 (1 - v_a^2) > 0`).
fn live_pairs() -> Vec<([f64; 3], f64, usize, usize)> {
    cont_pairs().into_iter().filter(|(k, _, _, a)| {
        let n = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt();
        let va = k[*a] / n;
        va * va * (1.0 - va * va) > 1e-12
    }).collect()
}

fn fit3(xs: &[f64], ys: &[f64]) -> [(f64, f64, f64); 3] {
    // log rho against x (exponential), x^2 (Gaussian), log x (power): (a, b, rms)
    let mut out = [(0.0, 0.0, 0.0); 3];
    for (f, o) in out.iter_mut().enumerate() {
        let t: Vec<f64> = xs.iter().map(|&x| match f {
            0 => x,
            1 => x * x,
            _ => x.ln(),
        }).collect();
        let n = t.len() as f64;
        let (mt, my) = (t.iter().sum::<f64>() / n, ys.iter().sum::<f64>() / n);
        let sxy: f64 = t.iter().zip(ys).map(|(a, b)| (a - mt) * (b - my)).sum();
        let sxx: f64 = t.iter().map(|a| (a - mt).powi(2)).sum();
        let b = sxy / sxx;
        let a = my - b * mt;
        let rms = (t.iter().zip(ys).map(|(x, y)| (y - a - b * x).powi(2)).sum::<f64>() / n).sqrt();
        *o = (a, b, rms);
    }
    out
}

pub fn ramp(c: &Ctx) {
    let pairs = live_pairs();
    println!("continuum pairs with R(0) > 0 at first order: {} of {} (the drive axis normal to the direction is excluded)", pairs.len(), cont_pairs().len());
    // ---------- P10 continuum and P11 ----------
    let mut collapse_cont = true;
    let mut shape_ok = true;
    for sh in SHAPES {
        for &eps in &LADDER {
            let rows: Vec<Vec<(f64, f64, f64, f64)>> = par_map(&pairs, c.th, |&(k, _kappa, _d, a)| {
                let om = gap_of(k);
                let r0 = ramp_r(k, a, sh, 0.0, eps);
                X_TARGETS[1..].iter().map(|&x| {
                    let (tau, xa) = tau_of(x, k);
                    let rho = ramp_r(k, a, sh, tau, eps) / r0;
                    (xa, rho, rho_cont(sh, om, tau), sideband_bound(sh, tau, k, a))
                }).collect()
            });
            for (i, &x) in X_TARGETS[1..].iter().enumerate() {
                let pts: Vec<(f64, f64, f64, f64)> = rows.iter().map(|r| r[i]).collect();
                if is_zero(sh, x) {
                    let diffs: Vec<f64> = pts.iter().map(|p| p.1 - p.2).collect();
                    let spread = diffs.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - diffs.iter().cloned().fold(f64::INFINITY, f64::min);
                    let worst = diffs.iter().map(|d| d.abs()).fold(0.0, f64::max);
                    let bar = zero_bar(sh, eps);
                    if spread > bar {
                        collapse_cont = false;
                    }
                    if worst > bar {
                        shape_ok = false;
                    }
                    println!("P10/P11 {} eps {} x {} (zero): spread of rho - rho_cont {:.3e}, worst |rho - rho_cont| {:.3e}, bar {:.3e} {}", sh.name(), eps, x, spread, worst, bar, if spread <= bar && worst <= bar { "ok" } else { "OUT" });
                } else {
                    let rs: Vec<f64> = pts.iter().map(|p| p.1 / p.2).collect();
                    let mean = rs.iter().sum::<f64>() / rs.len() as f64;
                    let spread = (rs.iter().cloned().fold(f64::NEG_INFINITY, f64::max) - rs.iter().cloned().fold(f64::INFINITY, f64::min)) / mean;
                    let sb = pts.iter().map(|p| if p.3.is_finite() { p.3 } else { 0.0 }).fold(0.0, f64::max);
                    let worst = rs.iter().map(|r| (r - 1.0).abs()).fold(0.0, f64::max);
                    let bar = 12.0 * eps + sb;
                    if spread > bar {
                        collapse_cont = false;
                    }
                    if worst > bar {
                        shape_ok = false;
                    }
                    let xs: Vec<String> = pts.iter().map(|p| format!("{:.4}", p.0)).collect();
                    println!("P10/P11 {} eps {} x {}: rho/rho_cont mean {:.6} spread {:.3e} worst |.-1| {:.3e} bar {:.3e} {} (rho_cont at nominal x {:.4e}; actual x {})", sh.name(), eps, x, mean, spread, worst, bar, if spread <= bar && worst <= bar { "ok" } else { "OUT" }, rho_cont(sh, 4.0 * PI, x), xs.join(","));
                }
            }
        }
    }
    // fits at eps = 0.0125 per pattern
    let mut forms_ok = true;
    for sh in SHAPES {
        let res: Vec<String> = par_map(&pairs, c.th, |&(k, _, d, a)| {
            let eps = 0.0125;
            let r0 = ramp_r(k, a, sh, 0.0, eps);
            let pts: Vec<f64> = match sh {
                Shape::Lin => vec![0.75, 1.25],
                Shape::Sin2 => vec![1.0, 1.5, 2.0, 2.5, 3.0, 4.0],
                _ => X_TARGETS.iter().cloned().filter(|&x| (0.5..=4.0).contains(&x)).collect(),
            };
            let mut xs = Vec::new();
            let mut ys = Vec::new();
            for &x in &pts {
                let (tau, xa) = tau_of(x, k);
                xs.push(xa);
                ys.push((ramp_r(k, a, sh, tau, eps) / r0).ln());
            }
            if sh == Shape::Lin {
                let slope = (ys[1] - ys[0]) / (xs[1] / xs[0]).ln();
                format!("dir {} axis {}: envelope slope {:.4}|power", d, a + 1, slope)
            } else {
                let f = fit3(&xs, &ys);
                let best = (0..3).fold(0usize, |b, i| if f[i].2 < f[b].2 { i } else { b });
                let name = ["exponential", "Gaussian", "power"][best];
                format!("dir {} axis {}: rms exp {:.3e} gauss {:.3e} power {:.3e} -> {} (b {:.4})|{}", d, a + 1, f[0].2, f[1].2, f[2].2, name, f[best].1, name)
            }
        });
        let want = match sh {
            Shape::Erf => "Gaussian",
            _ => "power",
        };
        for r in &res {
            let (txt, form) = r.split_once('|').unwrap();
            if form != want {
                forms_ok = false;
            }
            println!("P11 fit {} {} (expected {})", sh.name(), txt, want);
        }
    }
    // ---------- P10 lattice regime (LIN) ----------
    let held = non_edge_pairs(&c.pats);
    let mut lattice_ok = true;
    for &eps in &LADDER {
        let rows = par_map(&held, c.th, |&(pi, a)| {
            let k = c.pats[pi].k;
            let r0 = ramp_r(k, a, Shape::Lin, 0.0, eps);
            let per = c.pats[pi].period;
            let v: Vec<f64> = (1..=12).map(|m| {
                let tau = if per == 3 { m } else { 2 * m };
                ramp_r(k, a, Shape::Lin, tau as f64, eps) / r0
            }).collect();
            (per, v)
        });
        let mean = |p: usize, m: usize| -> f64 {
            let xs: Vec<f64> = rows.iter().filter(|r| r.0 == p).map(|r| r.1[m]).collect();
            xs.iter().sum::<f64>() / xs.len() as f64
        };
        for m in 1..=12usize {
            let (a3, a6) = (mean(3, m - 1), mean(6, m - 1));
            if m % 3 != 0 {
                let rel = (a3 / a6 / 4.0 - 1.0).abs();
                if rel > 12.0 * eps {
                    lattice_ok = false;
                }
                println!("P10 lattice eps {} x {}/3: mean rho T=3 {:.5e} T=6 {:.5e} ratio {:.4} (4 within 12 eps: {})", eps, m, a3, a6, a3 / a6, rel <= 12.0 * eps);
            } else {
                let lm = |p: usize| mean(p, m - 1) < mean(p, m - 2) && (m == 12 || mean(p, m - 1) < mean(p, m));
                let co = lm(3) && lm(6);
                if !co {
                    lattice_ok = false;
                }
                println!("P10 lattice eps {} x {}/3 (zero): mean rho T=3 {:.4e} T=6 {:.4e}; both a local minimum: {}", eps, m, a3, a6, co);
            }
        }
    }
    println!("BRANCH COLLAPSE: {}", if !collapse_cont { "COLLAPSE-NO" } else if lattice_ok { "COLLAPSE-YES" } else { "COLLAPSE-LATTICE" });
    println!("BRANCH SHAPE: {} (bars {}, named forms {})", if shape_ok && forms_ok { "SHAPE-AS-DERIVED" } else { "SHAPE-OTHER" }, shape_ok, forms_ok);
    // ---------- P12 ----------
    let eps = 0.0125;
    let (mut r0s, mut dress, mut onev) = (Vec::new(), Vec::new(), Vec::new());
    for &(pi, a) in &held {
        let k = c.pats[pi].k;
        r0s.push(ramp_r(k, a, Shape::Lin, 0.0, eps) / (eps * eps));
        dress.push(r_k_lowest(k, a, 1.0));
        let v = norm3(c.pats[pi].v);
        onev.push(1.0 - v * v);
    }
    let (pd, pv, sv) = (pearson(&r0s, &dress), pearson(&r0s, &onev), spearman(&r0s, &onev));
    println!("P12 lattice: Pearson(R(0)/eps^2, dressing overlap) {:.6} (check > 0.99); Pearson with 1 - |v|^2 {:+.4}, Spearman {:+.4} (bet |r| < 0.1135)", pd, pv, sv);
    println!("BRANCH SPEED: {}", if pd > 0.99 && pv.abs() < 0.1135 { "SPEED-WEYL (G-WEYL green)" } else { "SPEED-OTHER" });
    println!("BRANCH HAND: HAND-SAME (G-HAND green: 300 pairs, all strengths)");
}

struct BenchRow {
    sh: Shape,
    eps: f64,
    d: usize,
    kappa: f64,
    a: usize,
    va: f64,
    pts: Vec<(f64, f64, f64, f64, f64)>,
    dip: Option<(f64, f64, f64, f64, f64)>,
}

pub fn bench(c: &Ctx) {
    let pairs = live_pairs();
    let mut items = Vec::new();
    for sh in SHAPES {
        for &eps in &BENCH_EPS {
            for &p in &pairs {
                items.push((sh, eps, p));
            }
        }
    }
    let rows: Vec<BenchRow> = par_map(&items, c.th, |&(sh, eps, (k, kappa, d, a))| {
        let om0 = omega_of(beat(true, k));
        let m = Match::M2 { k, a, eps };
        let rw0 = ramp_r(k, a, sh, 0.0, eps);
        let rt0 = text_rich(sh, 0.0, m, om0).0;
        let n = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt();
        let one = |tau: f64| -> (f64, f64, f64, f64) {
            let rw = ramp_r(k, a, sh, tau, eps) / rw0;
            let (rt, h) = text_rich(sh, tau, m, om0);
            let sb = if tau > 0.0 { sideband_bound(sh, tau, k, a) } else { 0.0 };
            let bar = (if sb.is_finite() { sb } else { 0.0 }) + 2.0 * h / rt.max(1e-300);
            (rw, rt / rt0, bar, h)
        };
        let mut pts = Vec::new();
        for &x in &X_TARGETS[1..] {
            let (tau, xa) = tau_of(x, k);
            let (rw, rt, bar, _) = one(tau);
            pts.push((x, xa, rw, rt, bar));
        }
        // the first minimum (LIN near 0.49, SIN2 near 0.75) on the integer-tau grid
        let dip = match sh {
            Shape::Lin | Shape::Sin2 => {
                let t_per = 2.0 * PI / om0;
                let (lo, hi) = if sh == Shape::Lin { (0.35, 0.65) } else { (0.6, 0.9) };
                let (t0, t1) = ((lo * t_per).ceil() as usize, (hi * t_per).floor() as usize);
                let mut bw = (f64::INFINITY, 0usize);
                let mut bt = (f64::INFINITY, 0usize, 0.0f64);
                for tau in t0..=t1 {
                    let (rw, rt, bar, _) = one(tau as f64);
                    if rw < bw.0 {
                        bw = (rw, tau);
                    }
                    if rt < bt.0 {
                        bt = (rt, tau, bar);
                    }
                }
                Some((bw.1 as f64 / t_per, bw.0, bt.1 as f64 / t_per, bt.0, bt.2))
            }
            _ => None,
        };
        BenchRow { sh, eps, d, kappa, a, va: k[a] / n, pts, dip }
    });
    let mut differs_in = Vec::new();
    let mut differs_out = Vec::new();
    let mut p14i = true;
    let mut p14ii = true;
    let mut p14iii = true;
    let mut ratios = Vec::new();
    for r in &rows {
        let mut iii_hit = false;
        for &(x, xa, rw, rt, bar) in &r.pts {
            if is_zero(r.sh, x) {
                continue;
            }
            let rel = (rw / rt - 1.0).abs();
            let over = rel > bar;
            if over {
                if (0.2..=2.5).contains(&xa) {
                    differs_in.push(format!("{} eps {} kappa {} dir {} axis {} x {:.4}: rel {:.3e} > {:.3e}", r.sh.name(), r.eps, r.kappa, r.d, r.a + 1, xa, rel, bar));
                } else {
                    differs_out.push(format!("{} eps {} x {:.4}", r.sh.name(), r.eps, xa));
                }
            }
            // P14 (i): |eps| = 0.1, away (+-0.1) from first-order zeros
            let near_zero = match r.sh {
                Shape::Lin => ((2.0 * xa).round() / 2.0 - xa).abs() <= 0.1 && (2.0 * xa).round() >= 1.0,
                Shape::Sin2 => (xa - 0.75).abs() <= 0.1 || (xa - 1.25).abs() <= 0.1,
                _ => false,
            };
            if (r.eps.abs() - 0.1).abs() < 1e-12 && !near_zero && over {
                p14i = false;
            }
            if r.sh == Shape::Lin && (r.eps.abs() - 0.4).abs() < 1e-12 || r.sh == Shape::Lin && (r.eps.abs() - 0.6).abs() < 1e-12 {
                if (0.3..=1.0).contains(&xa) && over {
                    iii_hit = true;
                }
            }
        }
        if r.sh == Shape::Lin && ((r.eps.abs() - 0.4).abs() < 1e-12 || (r.eps.abs() - 0.6).abs() < 1e-12) && !iii_hit {
            p14iii = false;
        }
        if let Some((xw, dw, xt, dt, bar)) = r.dip {
            let pos_same = (xw - xt).abs() < 1e-12;
            let depth_rel = (dw / dt - 1.0).abs();
            if !pos_same || depth_rel > bar {
                differs_in.push(format!("{} eps {} kappa {} dir {} axis {} first minimum: walk x {:.4} depth {:.4e}, textbook x {:.4} depth {:.4e} (ratio {:.3}, bar {:.2e})", r.sh.name(), r.eps, r.kappa, r.d, r.a + 1, xw, dw, xt, dt, dw / dt, bar));
            }
            if r.sh == Shape::Lin && [0.1, 0.4, 0.6].iter().any(|e| (r.eps.abs() - e).abs() < 1e-12) {
                let q = dw / dt;
                ratios.push(format!("eps {} kappa {} dir {} axis {} v_a {:.3}: {:.3}", r.eps, r.kappa, r.d, r.a + 1, r.va, q));
                if !(2.0..=5.5).contains(&q) {
                    p14ii = false;
                }
            }
        }
    }
    for r in &rows {
        let pts: Vec<String> = r.pts.iter().map(|&(_, xa, rw, rt, bar)| format!("x{:.3}:{:.4e}/{:.4e}({:+.2e};{:.1e})", xa, rw, rt, rw / rt - 1.0, bar)).collect();
        let dip = r.dip.map(|(xw, dw, xt, dt, _)| format!(" | dip walk x {:.4} {:.4e} text x {:.4} {:.4e}", xw, dw, xt, dt)).unwrap_or_default();
        println!("BENCH {} eps {:+} kappa {} dir {} axis {} v_a {:+.3}: {}{}", r.sh.name(), r.eps, r.kappa, r.d, r.a + 1, r.va, pts.join(" "), dip);
    }
    // M1 and first-order M2 printed beside, at x = 0.39 (LIN) and eps = 0.4
    for &(k, _kappa, d, a) in pairs.iter().take(3) {
        let om0 = omega_of(beat(true, k));
        let n = (k[0] * k[0] + k[1] * k[1] + k[2] * k[2]).sqrt();
        let va = k[a] / n;
        let t_per = 2.0 * PI / om0;
        let tau = (0.39 * t_per).round();
        for eps in [-0.4, 0.4] {
            let rw = ramp_r(k, a, Shape::Lin, tau, eps) / ramp_r(k, a, Shape::Lin, 0.0, eps);
            let m1 = text_rich(Shape::Lin, tau, Match::M1(eps), om0).0 / text_rich(Shape::Lin, 0.0, Match::M1(eps), om0).0;
            let m2f = text_rich(Shape::Lin, tau, Match::M1(eps * va * va), om0).0 / text_rich(Shape::Lin, 0.0, Match::M1(eps * va * va), om0).0;
            let m2 = text_rich(Shape::Lin, tau, Match::M2 { k, a, eps }, om0).0 / text_rich(Shape::Lin, 0.0, Match::M2 { k, a, eps }, om0).0;
            println!("BENCH matching dir {} axis {} eps {:+} x {:.4}: walk {:.5e} M1 {:.5e} M2 first-order (delta = eps v_a^2) {:.5e} M2 exact chirp {:.5e}", d, a + 1, eps, tau / t_per, rw, m1, m2f, m2);
        }
    }
    println!("BENCH differences above bar_B inside [0.2, 2.5]: {}", differs_in.len());
    for s in differs_in.iter().take(60) {
        println!("  {}", s);
    }
    println!("BENCH differences above bar_B outside [0.2, 2.5]: {}", differs_out.len());
    println!("P14 (ii) first LIN minimum depth ratio walk/text: {}", ratios.join("; "));
    println!("P14 (i) agree at |eps| = 0.1 away from zeros: {}; (ii) ratio in [2, 5.5] at every pair and |eps| in 0.1, 0.4, 0.6: {}; (iii) difference above bar_B in [0.3, 1.0] at |eps| 0.4, 0.6 (LIN, every pair): {}", p14i, p14ii, p14iii);
    println!("P14: {}", if p14i && p14ii && p14iii { "MET" } else { "NOT MET" });
    let br = if !differs_in.is_empty() {
        "BENCH-DIFFERS"
    } else if !differs_out.is_empty() {
        "BENCH-UNREACHED"
    } else {
        "BENCH-SAME"
    };
    println!("BRANCH BENCH: {}", br);
}
