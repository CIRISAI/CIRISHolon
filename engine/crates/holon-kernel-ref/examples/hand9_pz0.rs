//! HAND-9 P-Z0's pre-check (HAND9_AMEND2 section 4): with the ball at (pi, pi, pi) removed, the exterior's G-Z8 (i)
//! evaluates that node's neighbourhood, the points of the exterior grid within R_35 = 0.25 of it and every step's
//! points (h = min(r / 64, 2^-11), the 6 offsets a component as hand6_checks' gz8i); it must fail against 0.99 g_f.
//! Usage: hand9_pz0 <N> <g_f>
use holon_unify::hand6::{half_gap_f, torus_r, Form};
use std::f64::consts::PI;

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let n: usize = a[0].parse().unwrap();
    let g: f64 = a[1].parse().unwrap();
    let (lam, form, big_r, hmax) = (1.0, Form::K9, 0.25, 2f64.powi(-11));
    let c = [PI, PI, PI];
    let hh = 2.0 * PI / n as f64;
    let (mut gmin, mut cnt) = (f64::INFINITY, 0u64);
    for i in 0..n { for j in 0..n { for l in 0..n {
        let k = [-PI + (i as f64 + 0.5) * hh, -PI + (j as f64 + 0.5) * hh, -PI + (l as f64 + 0.5) * hh];
        if torus_r([k[0] - c[0], k[1] - c[1], k[2] - c[2]]) >= big_r { continue; }
        let h = (torus_r(k) / 64.0).min(hmax);
        gmin = gmin.min(half_gap_f(form, lam, k));
        cnt += 1;
        for x in 0..3 { for s in [h, -h, 0.5 * h, -0.5 * h, 0.25 * h, -0.25 * h] {
            let mut kk = k; kk[x] += s; gmin = gmin.min(half_gap_f(form, lam, kk)); cnt += 1;
        } }
    } } }
    let ok = gmin >= 0.99 * g;
    println!("P-Z0 (f = 9, lam 1, the ball at (pi, pi, pi) removed): the exterior's G-Z8 (i) at N = {n} over the {cnt} points within R_35 = 0.25 of the node; smallest half-gap {gmin:.6e} against 0.99 g_f = {:.5}: {} (the bound there 1 / (2 sin g) = {:.4e} against {:.4}); the plant {}",
        0.99 * g, if ok { "green" } else { "RED" }, 1.0 / (2.0 * gmin.sin()), 1.0 / (2.0 * (0.99 * g).sin()), if ok { "NOT CONVICTED" } else { "convicts" });
}
