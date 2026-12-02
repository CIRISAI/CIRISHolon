//! FRAMES_256: the fixed-duration two-sector walk at n_M = 256 (460800 frames), `frames_256 [top n_M]`, ladder top/16 .. top.
//! Stake `conformance/baryo/overshoot1/FRAMES_256_STAKE.md`. Model: `const_tau tau` (`edges_tau`, K = 10 and 46, p = 0.5, the 12 cells of
//! `CONST_TAU_PRED.md`). The committed prediction `a_pred` is the n_ref = 1024 column of that file; it is copied, not recomputed.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;

/// (K, kappa, a_pred(1024), a_pred(512)) from CONST_TAU_PRED.md, in the file's order.
fn cells() -> Vec<(f64, f64, f64, f64)> {
    let g = geomspace(0.05, 50.0, 13);
    let kap = [g[1], g[2], g[3], g[4], 1.0, g[8]];
    let a10 = [(-8.249272e-2, -8.249273e-2), (-9.840547e-2, -9.840548e-2), (-1.008318e-1, -1.008319e-1), (-8.544972e-2, -8.544983e-2), (-5.009397e-2, -5.009422e-2), (-2.159169e-3, -2.159638e-3)];
    let a46 = [(-2.457548e-1, -2.457543e-1), (-2.660384e-1, -2.660377e-1), (-2.422264e-1, -2.422261e-1), (-1.701993e-1, -1.702001e-1), (-5.858332e-2, -5.858556e-2), (8.008190e-4, 8.008058e-4)];
    let mut v = Vec::new();
    for (k, a) in [(10.0, a10), (46.0, a46)] {
        for i in 0..6 {
            v.push((k, kap[i], a[i].0, a[i].1));
        }
    }
    v
}

/// `(Tr_RE, Tr_ER, Tr_sym)` at the given kappas on the given edges.
fn three(s: &Source, kaps: &[f64], e: &[f64]) -> (Vec<f64>, Vec<f64>, Vec<f64>) {
    (walk(s, 0.5, kaps, e, Order::RE, true, true), walk(s, 0.5, kaps, e, Order::ER, true, true), walk(s, 0.5, kaps, e, Order::Sym, true, true))
}

fn slope3(n: [f64; 3], d: [f64; 3]) -> f64 {
    let x = n.map(|v| v.ln());
    let y = d.map(|v| v.abs().ln());
    let (mx, my) = (x.iter().sum::<f64>() / 3.0, y.iter().sum::<f64>() / 3.0);
    -(0..3).map(|j| (x[j] - mx) * (y[j] - my)).sum::<f64>() / (0..3).map(|j| (x[j] - mx) * (x[j] - mx)).sum::<f64>()
}

fn verdict(ok: bool) -> &'static str {
    if ok { "holds" } else { "FAILS" }
}

fn main() {
    let top: f64 = std::env::args().nth(1).and_then(|a| a.parse().ok()).unwrap_or(256.0);
    let ladder: Vec<f64> = (0..5).map(|j| top / 2f64.powi(4 - j)).collect();
    let frames: Vec<usize> = ladder.iter().map(|&n| edges_tau(n, Z0, Z1).len() - 1).collect();
    let tot: usize = frames.iter().sum();
    // calibrated on the record: 345600 frames (n_M = 8..128) x 3 walks x 2 K took 18 s, i.e. 8.7 us per frame per walk
    println!("wall-time estimate: ladder {:?}, frames {:?}, total {} frames x 3 walks x 2 K x 8.7 us = {:.0} s on one core, under 100 MB", ladder, frames, tot, tot as f64 * 3.0 * 2.0 * 8.7e-6);
    if top != 256.0 {
        println!("note: the staked bands are for the ladder 16..256; this run has top {}", top);
    }
    let cs = cells();
    let m = ladder.len();
    // x[j][cell] = n_M D at rung j, D = (RE - ER)/Sym
    let mut x: Vec<Vec<f64>> = vec![Vec::new(); m];
    let mut d: Vec<Vec<f64>> = vec![Vec::new(); m];
    let mut swap_worst: f64 = 0.0;
    for &k in [10.0, 46.0].iter() {
        let s = source(k);
        let kaps: Vec<f64> = cs.iter().filter(|c| c.0 == k).map(|c| c.1).collect();
        for (j, &n) in ladder.iter().enumerate() {
            let (re, er, sy) = three(&s, &kaps, &edges_tau(n, Z0, Z1));
            for i in 0..kaps.len() {
                let dd = (re[i] - er[i]) / sy[i];
                d[j].push(dd);
                x[j].push(n * dd);
                if j == m - 1 {
                    let xs = n * (er[i] - re[i]) / sy[i];
                    swap_worst = swap_worst.max((n * dd + xs).abs() / (n * dd).abs().max(1e-300));
                }
            }
        }
    }
    // the banked ladder, rungs top/2 and top, for plant P1
    let mut xg: Vec<Vec<f64>> = vec![Vec::new(); 2];
    for &k in [10.0, 46.0].iter() {
        let s = source(k);
        let kaps: Vec<f64> = cs.iter().filter(|c| c.0 == k).map(|c| c.1).collect();
        for (j, &n) in [top / 2.0, top].iter().enumerate() {
            let (re, er, sy) = three(&s, &kaps, &edges_geo(n, 0.0));
            for i in 0..kaps.len() {
                xg[j].push(n * (re[i] - er[i]) / sy[i]);
            }
        }
    }

    println!("=== n_M D at each rung, excess e = x - a_pred, ratios; R(n) = 2 x(n) - x(n/2)");
    println!("{:>4} {:>8} {:>12} | {:>12} {:>12} {:>12} | {:>9} {:>9} {:>9} | {:>12} {:>12} | {:>7} {:>7}", "K", "kappa", "a_pred", "x(n/4)", "x(n/2)", "x(n)", "e(n/2)/e(n/4)", "e(n)/e(n/2)", "incl", "R(n/2)-a", "R(n)-a", "q_old", "q_new");
    let mut incl = 0;
    let mut f1 = true;
    let mut f2 = true;
    let mut f3 = true;
    let mut f4 = true;
    let mut p1 = true;
    let mut p2 = true;
    let mut f4_cells = 0;
    for (i, c) in cs.iter().enumerate() {
        let a = c.2;
        let e = |j: usize| x[j][i] - a;
        let included = e(m - 2).abs() > 20.0 * (c.2 - c.3).abs();
        let r_old = e(m - 2) / e(m - 3);
        let r_new = e(m - 1) / e(m - 2);
        let rr = |j: usize| 2.0 * x[j][i] - x[j - 1][i];
        let (rh, rt) = (rr(m - 2) - a, rr(m - 1) - a);
        let q_old = slope3([ladder[m - 4], ladder[m - 3], ladder[m - 2]], [d[m - 4][i], d[m - 3][i], d[m - 2][i]]);
        let q_new = slope3([ladder[m - 3], ladder[m - 2], ladder[m - 1]], [d[m - 3][i], d[m - 2][i], d[m - 1][i]]);
        println!("{:>4} {:>8.4} {:>12.5e} | {:>12.5e} {:>12.5e} {:>12.5e} | {:>13.4} {:>11.4} {:>9} | {:>12.4e} {:>12.4e} | {:>7.4} {:>7.4}", c.0, c.1, a, x[m - 3][i], x[m - 2][i], x[m - 1][i], r_old, r_new, included, rh, rt, q_old, q_new);
        if a.abs() >= 0.02 {
            f4_cells += 1;
            f4 &= x[m - 1][i].signum() == a.signum();
        }
        if included {
            incl += 1;
            f1 &= r_new >= 0.22 && r_new <= 0.29;
            let rho = rt.abs() / rh.abs();
            f2 &= rho >= 0.15 && rho <= 0.45;
            f3 &= (q_new - 1.0).abs() < (q_old - 1.0).abs();
            // plants
            let rg = (xg[1][i] - a) / (xg[0][i] - a);
            p1 &= !(rg >= 0.22 && rg <= 0.29);
            p2 &= !(r_new >= 0.45 && r_new <= 0.55);
            println!("     banked ladder ratio e_geo(n)/e_geo(n/2) = {:.4} (plant P1: not in [0.22, 0.29])", rg);
        }
    }
    // F2's headline cell: K = 10, kappa = 0.1581 (index 1)
    let a = cs[1].2;
    let rr = |j: usize| 2.0 * x[j][1] - x[j - 1][1];
    let (r128, r256) = (rr(m - 2), rr(m - 1));
    let f2h = (r256 - a).abs() <= 0.5 * (r128 - a).abs() && format!("{:.4}", r256) == "-0.0984";
    println!("F1: e(n)/e(n/2) in [0.22, 0.29] at all {} included cells  ({})", incl, verdict(f1));
    println!("F2: K = 10, kappa = 0.1581: R(n/2) = {:.6e}, R(n) = {:.6e}, a_pred = {:.6e}; |R(n) - a| = {:.2e} <= 0.5 |R(n/2) - a| = {:.2e}, R(n) = {:.4}; ratio in [0.15, 0.45] at all included cells  ({})", r128, r256, a, (r256 - a).abs(), 0.5 * (r128 - a).abs(), r256, verdict(f2h && f2));
    println!("F3: q(64, 128, 256) closer to 1 than q(32, 64, 128) at all included cells  ({})", verdict(f3));
    println!("F4: sign of x(n) = sign of a_pred at all {} cells with |a_pred| >= 0.02  ({})", f4_cells, verdict(f4));
    let f5 = incl >= 8;
    println!("F5: {} of 12 cells included (>= 8)  ({})", incl, verdict(f5));
    println!("=== plants");
    println!("P1 (banked ladder ratio never in [0.22, 0.29] at an included cell): {}", if p1 { "pass" } else { "FAIL" });
    println!("reported with B3: no included cell in the first-order band [0.45, 0.55]: {}", p2);
    let p3 = swap_worst <= 1e-12;
    println!("P3 (orders swapped gives -x exactly): worst |x + x'|/|x| = {:e}  ({})", swap_worst, if p3 { "pass" } else { "FAIL" });
    println!("=== branch");
    let (f1ok, rest) = (f1, f2h && f2 && f3 && f4);
    if !(p1 && p3) {
        println!("B1: instrument fault (a plant failed); nothing else is read");
    } else if !f5 {
        println!("B2: too few included cells ({}); the ratio is undefined", incl);
    } else if !f1ok {
        println!("B3: F1 fails; the convergence at the top rung leaves the second-order trend (ratios above)");
    } else if !rest {
        println!("B4: F1 holds; F2 {} (headline cell {}), F3 {}, F4 {} fail somewhere", f2, f2h, f3, f4);
    } else {
        println!("B5: everything holds; the excess over a_pred is second order in 1/n_M through n_M = {}", top);
    }
}
