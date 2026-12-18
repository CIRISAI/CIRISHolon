//! HAND-8's survey of each form before any carrier integral (`conformance/unify/HAND8_STAKE.md` section 3, "The survey of
//! each form"): HAND-6's G-Z0 procedure on the four-band carrier with the form's mass, at `lam = 1` (and a closing plant
//! strength on request): the half-gap's minima off the origin, the strips (through the minima, the `3 x 48^2` family, and the
//! three axis lines through each of HAND-1's 20 ridge points), the grid, G-Z3's forecast, G-Z8's cut and bars, the ridges'
//! bound with the form's mass, and G-M2's node masses.
//!
//!   cargo run --release -p holon-kernel-ref --example hand8_survey -- <F0|F3|F5> [lam]
use holon_unify::hand6::{gap_minima_f, grids, half_gap_f, mass, ridge_bound_f, strip_at_f, strips_f, Form};
use std::f64::consts::PI;

fn add(a: [f64; 3], b: [f64; 3]) -> [f64; 3] { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }

fn ridge_points() -> Vec<[f64; 3]> {
    // as hand6_checks.rs: HAND-1's records (conformance/unify/hand1_runs/DRIVE3_POINTWISE2.txt)
    let n0 = [PI / 3.0, 0.0, 0.0];
    let n1 = [0.0, PI / 3.0, 0.0];
    let d0 = [[-0.113, -0.425, 0.425], [-0.113, 0.425, -0.425], [-0.125, -0.450, 0.438], [-0.125, 0.450, -0.438], [-0.138, -0.463, 0.463], [-0.138, 0.463, -0.463]];
    let d1 = [[0.250, -0.038, -0.238], [-0.250, -0.038, 0.238], [-0.288, -0.050, 0.288], [0.288, -0.050, -0.288], [-0.413, -0.100, 0.388], [0.413, -0.100, -0.388],
              [-0.325, -0.063, 0.313], [0.325, -0.063, -0.313], [0.388, -0.088, -0.375], [-0.388, -0.088, 0.375], [0.363, -0.075, -0.338], [-0.363, -0.075, 0.338]];
    let mut v: Vec<[f64; 3]> = d0.iter().map(|d| add(n0, *d)).collect();
    v.extend(d1.iter().map(|d| add(n1, *d)));
    v.push(add(n1, [-0.65375, -0.38096, 0.66624]));
    v.push(add(n1, [0.65375, -0.38096, -0.66624]));
    v
}

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let form = match a.first().map(|s| s.as_str()) { Some("F0") => Form::F0, Some("F3") => Form::F3, Some("F5") => Form::F5, _ => panic!("form F0|F3|F5") };
    let lam: f64 = a.get(1).map(|s| s.parse().unwrap()).unwrap_or(1.0);
    println!("HAND-8 survey, form {:?}, lam {lam}", form);

    // G-M2: the node masses at the ten orbit representatives (NoLogAtOne.rep)
    let th = ((5f64.sqrt() - 1.0) / 2.0).asin();
    let reps = [[0.0, 0.0, 0.0], [PI / 3.0, 0.0, 0.0], [2.0 * PI / 3.0, 0.0, 0.0], [PI, 0.0, 0.0], [PI, PI, 0.0], [PI, PI, PI],
                [PI / 2.0, PI / 2.0, PI / 2.0], [PI / 2.0, PI / 2.0, -PI / 2.0], [th, th, -th], [PI - th, PI - th, -(PI - th)]];
    for (i, k) in reps.iter().enumerate() {
        let m = mass(form, lam, *k);
        let r = m.rem_euclid(PI);
        println!("  node orbit {i}: m = {:.10}, half-gap dist(m, pi Z) = {:.6}", m, r.min(PI - r));
    }

    // G-Z0: minima, strips, grid
    let mins = gap_minima_f(form, lam, 60, 0.3);
    println!("G-Z0: {} minima of the half-gap off the origin (|k|_T > 0.3) on a 60^3 grid, polished", mins.len());
    let mut shown: Vec<f64> = Vec::new();
    for m in &mins {
        let g = (m.gap * 1e5).round() / 1e5;
        if !shown.contains(&g) && shown.len() < 8 {
            shown.push(g);
            let cnt = mins.iter().filter(|x| (x.gap - m.gap).abs() < 1e-7).count();
            println!("  half-gap {:.5} x {cnt} at ({:.4}, {:.4}, {:.4}) pi", m.gap, m.k[0] / PI, m.k[1] / PI, m.k[2] / PI);
        }
    }
    let g = mins[0].gap;
    let (s_min, fam, q01, med, failed, failed_gap) = strips_f(form, lam, &mins, 48, 512, 0.9);
    let rp = ridge_points();
    let mut s_ridge = f64::INFINITY;
    let mut ridge_failed = 0usize;
    for k in &rp {
        for d in 0..3 {
            let mut p = *k;
            let t0 = p[d];
            p[d] = 0.0;
            let x = strip_at_f(form, lam, p, d, t0);
            if x.is_finite() { s_ridge = s_ridge.min(x); } else { ridge_failed += 1; }
        }
    }
    let delta = s_min.min(fam).min(s_ridge);
    let (n, np, npp) = grids(delta);
    println!("  strips: through the minima {:.5}; the 3 x 48^2 family smallest {:.5}, 1 % {:.4}, median {:.4}; through the 20 ridge points {:.5} ({ridge_failed} not converged); delta {:.5}",
        s_min, fam, q01, med, s_ridge, delta);
    println!("  grid: N = {n}, N' = {np}, N'' = {npp}; Newton runs not converged {failed} (smallest half-gap at their seeds {failed_gap:.4})");
    let pts = |nn: usize| (nn * nn * nn) as f64;
    println!("  points: exterior N^3 = {:.4e}, N'^3 = {:.4e}, N''^3 = {:.4e}", pts(n), pts(np), pts(npp));
    // G-Z3's forecast: 3 directions x 2 P (delta N)^(1/2) e^(-delta N), P = 0.4
    let fc = |nn: usize| { let x = delta * nn as f64; 3.0 * 2.0 * 0.4 * x.sqrt() * (-x).exp() };
    println!("  G-Z3 forecast: {:.2e} at N'' = {npp}, {:.2e} at N' = {np}, {:.2e} at N = {n}", fc(npp), fc(np), fc(n));
    // G-Z8
    let rc = (2.0 * g / 3.0).max(0.1);
    println!("G-Z8: g_f = {:.5}; r_c = max(0.1, 2 g / 3) = {:.4}; bar 0.99 g = {:.5}; denominator bound 1 / (2 sin(0.99 g)) = {:.4}",
        g, rc, 0.99 * g, 1.0 / (2.0 * (0.99 * g).sin()));
    // ridges
    let (mut worst_excess, mut bmin, mut hgmin) = (f64::INFINITY, f64::INFINITY, f64::INFINITY);
    for k in &rp {
        let hg = half_gap_f(form, lam, *k);
        let b = ridge_bound_f(form, lam, *k);
        worst_excess = worst_excess.min(hg - b);
        bmin = bmin.min(b);
        hgmin = hgmin.min(hg);
    }
    println!("ridges: {} points; smallest half-gap {:.4}; smallest half-gap minus the bound {:.3e} (>= -1e-12); smallest bound {:.4} (>= 0.95, else held by the strip); half-gap >= g_f: {}",
        rp.len(), hgmin, worst_excess, bmin, hgmin >= g);
    println!("G-Z0 bar g_f >= 0.05: {}", if g >= 0.05 { "green" } else { "NOT READ" });
}
