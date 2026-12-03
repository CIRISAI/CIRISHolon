//! ORDER_K261: the order coefficient of the two-sector walk at washout strength K = 261 (default), `order_k261 [K]`.
//! Stake `conformance/baryo/overshoot1/ORDER_K261_STAKE.md`. The method is table 6 of `two_sector_walk` (121-point kappa grid,
//! `defect_coefficient_scan` on `FRAME_LADDER`, `peak`) with K as an argument. The closed form is `holon-unify`'s `order_limit.rs`,
//! included by path (std only, no dependency edge is added to any Cargo.toml).
#[allow(dead_code)]
#[path = "../../holon-unify/src/order_limit.rs"]
mod order_limit;

use holon_baryo::two_sector::*;
use holon_baryo::walk::*;

struct Row {
    kmax: f64,
    cmax: f64,
    inter: bool,
    order: f64,
    cerr: f64,
}

fn row(s: &Source, p: f64, kg: &[f64], lk: &[f64]) -> Row {
    let sc = defect_coefficient_scan(s, p, kg, &FRAME_LADDER);
    let c: Vec<f64> = sc.iter().map(|t| t.0).collect();
    let (km, cm, inter) = peak(lk, &c);
    let i = (0..kg.len()).min_by(|&x, &y| (lk[x] - km.ln()).abs().partial_cmp(&(lk[y] - km.ln()).abs()).unwrap()).unwrap();
    Row { kmax: km, cmax: cm, inter, order: sc[i].2, cerr: sc[i].1 }
}

fn verdict(ok: bool) -> &'static str {
    if ok { "holds" } else { "FAILS" }
}

fn main() {
    let k: f64 = std::env::args().nth(1).and_then(|a| a.parse().ok()).unwrap_or(261.0);
    // Cost: three rungs 128, 256, 512 -> about 7800 frames x 3 orders x 8.7 us per frame per walk = 0.2 s per (K, p), twice for K and the K = 60 check,
    // plus source() and the quadrature of the formula (a few s each time it is called) and the plants (72 two-sector calls of up to 4460 frames).
    println!("wall-time estimate: about 10 s on one core, under 100 MB (K = {})", k);
    if k != 261.0 {
        println!("note: the staked bands are for K = 261; this run is at K = {} and the bands are read relative to the formula only", k);
    }
    let kg = kgrid();
    let lk: Vec<f64> = kg.iter().map(|x| x.ln()).collect();

    // E0: the instrument at the banked K = 60 row.
    let s60 = source(60.0);
    let r60 = row(&s60, 0.5, &kg, &lk);
    let e0a = (r60.cmax - 0.35335).abs() <= 5e-5 && (r60.kmax - 0.0946).abs() <= 5e-4;
    println!("=== E0 (K = 60, p = 0.5): c_max {:.5} (banked 0.35335), kappa@max {:.4} (banked 0.0946)  ({})", r60.cmax, r60.kmax, verdict(e0a));

    let s = source(k);
    // grid check: the walk's unread yield against the quadrature's
    let tr0_walk = walk(&s, 0.5, &[0.0], &edges_geo(128.0, 0.0), Order::Sym, true, true)[0];
    let pl = order_limit::plateau(k);
    let tr0_512 = walk(&s, 0.5, &[0.0], &edges_geo(512.0, 0.0), Order::Sym, true, true)[0];
    println!("    Tr0 walk at n = 512: {:.6e}, relative difference {:.2e} (reported: frames against grid)", tr0_512, tr0_512 / pl.tr0 - 1.0);
    let e0b = (tr0_walk / pl.tr0 - 1.0).abs() <= 8e-3;
    println!("=== E0 (K = {}): Tr0 walk {:.6e}, quadrature {:.6e}, relative difference {:.2e}  ({})", k, tr0_walk, pl.tr0, tr0_walk / pl.tr0 - 1.0, verdict(e0b));

    // the formula
    let f5 = order_limit::c_max(k, 0.5);
    let f3 = order_limit::c_max(k, 0.3);
    let kf5 = order_limit::kappa_at_max(k, 0.5);
    println!("=== formula: c_max({}, 0.5) = {:.5}, c_max({}, 0.3) = {:.5} (same at this order), kappa@max(p = 0.5) = {:.4}; |F - 3/8| = {:.2e}", k, f5, k, f3, kf5, (f5 - 0.375).abs());

    // the walk
    let e0c = k != 261.0 || (f5 - 0.375).abs() <= 2e-4;
    let m5 = row(&s, 0.5, &kg, &lk);
    let m3 = row(&s, 0.3, &kg, &lk);
    println!("=== walk, 121-point grid, ladder 16..512, parabolic refinement");
    println!("{:>5} {:>10} {:>10} {:>10} {:>12} {:>10} {:>9} {:>10}", "p", "kappa@max", "c_max", "formula", "F - c_max", "interior", "order", "c_err/c");
    for (p, m) in [(0.5, &m5), (0.3, &m3)] {
        println!("{:>5} {:>10.4} {:>10.5} {:>10.5} {:>12.5} {:>10} {:>9.4} {:>10.2e}", p, m.kmax, m.cmax, f5, f5 - m.cmax, m.inter, m.order, m.cerr / m.cmax.abs());
    }

    let h1 = m5.cmax >= f5 - 0.0005 && m5.cmax <= f5 + 0.0005;
    println!("H1: p = 0.5, c_max {:.5} in [{:.5}, {:.5}]  ({})", m5.cmax, f5 - 0.0005, f5 + 0.0005, verdict(h1));
    let d3 = f5 - m3.cmax;
    let h2 = d3 >= -0.0006 && d3 <= 0.0006;
    println!("H2: p = 0.3, F - c_max = {:+.5} in [-0.0006, +0.0006]  ({})", d3, verdict(h2));
    let gap = m5.cmax - m3.cmax;
    let h3 = gap.abs() < 0.0002;
    println!("H3: c_max(0.5) - c_max(0.3) = {:.5} within 0.0002 of zero  ({})", gap, verdict(h3));
    let rel = m5.kmax / kf5 - 1.0;
    let h4 = rel >= 0.0 && rel <= 0.035 && m5.inter && m3.inter;
    println!("H4: kappa@max walk {:.4} against formula {:.4}, relative difference {:+.3} (in [0, 0.035]), interior p = 0.5: {}, p = 0.3: {}  ({})", m5.kmax, kf5, rel, m5.inter, m3.inter, verdict(h4));
    let h5 = [&m5, &m3].iter().all(|m| (m.order - 1.0).abs() <= 0.002 && m.cerr / m.cmax.abs() <= 5e-4);
    println!("H5: order {:.4} (p = 0.5), {:.4} (p = 0.3), each within 0.002 of 1; c_err/c {:.2e}, {:.2e} (<= 5e-4)  ({})", m5.order, m3.order, m5.cerr / m5.cmax.abs(), m3.cerr / m3.cmax.abs(), verdict(h5));
    let rise = m5.cmax - r60.cmax;
    let h6 = (rise - (f5 - 0.35335)).abs() <= 0.0006;
    println!("H6: c_max(K) - c_max(60) = {:.5} within 0.0006 of F - 0.35335  ({})", rise, verdict(h6));
    let pf = 0.3707 - 0.2255 / k.powf(0.607);
    let h7 = (m5.cmax - pf).abs() > 0.009;
    let h8 = f5 - m5.cmax < 0.0;
    println!("sign: F - c_max = {:+.5} at p = 0.5 (negative: {})", f5 - m5.cmax, h8);
    println!("H7: power-in-K fit gives {:.4}; |c_max - fit| = {:.5} (> 0.009)  ({})", pf, (m5.cmax - pf).abs(), verdict(h7));

    // plants
    println!("=== plants");
    let mut worst: f64 = 0.0;
    for &p in [0.3, 0.5].iter() {
        for &kap in [0.1, 0.3].iter() {
            for &n in FRAME_LADDER.iter() {
                let e = edges_geo(n, 0.0);
                for ord in [Order::ER, Order::RE, Order::Sym] {
                    let r = two_sector(&s, p, kap, &e, ord, ord, true, true);
                    worst = worst.max(r.net_per_decay.abs() / r.total_per_decay.abs());
                }
            }
        }
    }
    let p1 = worst <= 1e-12;
    println!("P1 (delta = 0, same order in both sectors): worst |net|/|total| = {:e}  ({})", worst, if p1 { "pass" } else { "FAIL" });
    let e = edges_geo(256.0, 0.0);
    let kk = [m5.kmax];
    let re = walk(&s, 0.5, &kk, &e, Order::RE, true, true)[0];
    let er = walk(&s, 0.5, &kk, &e, Order::ER, true, true)[0];
    let sy = walk(&s, 0.5, &kk, &e, Order::Sym, true, true)[0];
    let (d, dr) = ((re - er) / sy, (er - re) / sy);
    let p2 = d > 0.0;
    println!("P2 (sign of delta reversed, kappa {:.4}, n = 256): D = {:+.6e}, D' = {:+.6e}, D + D' = {:e}, D > 0: {}  ({})", m5.kmax, d, dr, d + dr, d > 0.0, if p2 { "pass" } else { "FAIL" });
    let nz = order_limit::c_max_without_plateau(k);
    let p3 = (nz - m5.cmax).abs() > 0.01;
    println!("P3 (plateau removed): formula {:.5}, walk {:.5}, miss {:.5} (> 0.01)  ({})", nz, m5.cmax, (nz - m5.cmax).abs(), if p3 { "pass" } else { "FAIL" });
    let w2 = order_limit::c_max_with_weight(k, 2.0);
    let p4 = (w2 - f5).abs() <= 1e-6;
    println!("P4 (weight 2 kappa): c_max {:.8} against {:.8}, difference {:e} (<= 1e-6)  ({})", w2, f5, (w2 - f5).abs(), if p4 { "pass" } else { "FAIL" });

    // branches
    println!("=== branch");
    let b1 = !(e0a && e0b && e0c && p1 && p2);
    let rest = h2 && h3 && h4 && h5 && h6 && h7 && p3 && p4;
    if b1 {
        println!("B1: instrument fault (E0, P1 or P2 failed); nothing else is read");
    } else if m5.cmax > f5 + 0.0005 {
        println!("B2: the walk is above the band (c_max {:.5} > {:.5}); the closed form's next order or the grid, not separated", m5.cmax, f5 + 0.0005);
    } else if m5.cmax < f5 - 0.0005 {
        println!("B3: the walk is below the band (c_max {:.5} < {:.5}); the second-order term does not keep falling, offset {:+.5}", m5.cmax, f5 - 0.0005, f5 - m5.cmax);
    } else if !rest {
        println!("B4: H1 holds, the structure around it does not (H2 {} H3 {} H4 {} H5 {} H6 {} H7 {} P3 {} P4 {})", h2, h3, h4, h5, h6, h7, p3, p4);
    } else {
        println!("B5: everything holds; c_max({}) = {:.5} against 3/8 = 0.375, offset from the formula {:+.5}", k, m5.cmax, f5 - m5.cmax);
    }
    println!("H1: {}", verdict(h1));
}
