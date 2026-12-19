//! HAND-9's survey on `f = 9` before any carrier integral (`conformance/unify/HAND9_STAKE.md` section 3, "The survey,
//! before any carrier integral", and "The node balls"): HAND-8 amendment 2's survey with the kept form's mass, the node
//! balls first. For each of the 36 nodes of `kept_nodes.mjs` (the record's start): the mass, the half-gap, `R_n`, the
//! least half-gap `g_n` in `r_n < R_n` by descent from the node and its place, the velocity matrix's largest speed
//! `v_max`, `r_0 = g_n / (32 v_max)` and the ball's point counts (rule and step-halved rule); a node is balled when
//! `g_n < 0.1`. Then the exterior with the balled nodes' cores `r_n < R_n / 2` left out: the half-gap's minima off the
//! origin and the least half-gap on each core's sphere, `g_f`, the strips (through the minima, the `3 x 48^2` family,
//! HAND-1's 20 ridge points), `delta`, the grid and its counts, G-Z3's forecast, G-Z8's cut and bars, the ridges'
//! bound; `max |d_j m|` and the series-side stencil bound; the origin's gap law at `|k| = 0.1` and out to `0.27`.
//!
//!   cargo run --release -p holon-kernel-ref --example hand9_survey -- <K9|K10|K11|F0> [lam] [--no-balls]
//! `--no-balls` runs the exterior with no node left out (the check on F0: HAND-6's `0.11104` and `0.0687`).
use holon_unify::hand6::{GapMin, Z, strip_zero_at_f, cos_omega, gap_minima_f, grids, half_gap_f, mass, node_velocity, ridge_bound_f, torus_r, Form};
use std::f64::consts::PI;

fn add(a: [f64; 3], b: [f64; 3]) -> [f64; 3] { [a[0] + b[0], a[1] + b[1], a[2] + b[2]] }
fn sub(a: [f64; 3], b: [f64; 3]) -> [f64; 3] { [a[0] - b[0], a[1] - b[1], a[2] - b[2]] }
fn wrap(x: f64) -> f64 { (x + PI).rem_euclid(2.0 * PI) - PI }

fn ridge_points() -> Vec<[f64; 3]> {
    // as hand8_survey.rs: HAND-1's records (conformance/unify/hand1_runs/DRIVE3_POINTWISE2.txt)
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

/// The 36 nodes of `kept_nodes.mjs`, in its order (as hand9_gates.rs).
fn nodes() -> Vec<(String, [f64; 3])> {
    let th0 = ((5f64.sqrt() - 1.0) / 2.0).asin();
    let mut v: Vec<(String, [f64; 3])> = vec![("origin".into(), [0.0, 0.0, 0.0])];
    for a in 0..3 {
        for sg in [1.0, -1.0] {
            let mut k1 = [0.0; 3];
            k1[a] = sg * PI / 3.0;
            v.push(("(pi/3) e_a".into(), k1));
            let mut k2 = [0.0; 3];
            k2[a] = sg * 2.0 * PI / 3.0;
            v.push(("(2pi/3) e_a".into(), k2));
        }
    }
    for m in 0..8 {
        let e = [if m & 1 != 0 { 1.0 } else { -1.0 }, if m & 2 != 0 { 1.0 } else { -1.0 }, if m & 4 != 0 { 1.0 } else { -1.0 }];
        let pr = e[0] * e[1] * e[2];
        v.push((if pr > 0.0 { "(pi/2)^3 +" } else { "(pi/2)^3 -" }.into(), [e[0] * PI / 2.0, e[1] * PI / 2.0, e[2] * PI / 2.0]));
        if pr < 0.0 {
            v.push(("theta eps".into(), [e[0] * th0, e[1] * th0, e[2] * th0]));
            v.push(("(pi-theta) eps".into(), [e[0] * (PI - th0), e[1] * (PI - th0), e[2] * (PI - th0)]));
        }
    }
    for k in [[PI, 0.0, 0.0], [0.0, PI, 0.0], [0.0, 0.0, PI]] { v.push(("pi e_a".into(), k)); }
    for k in [[PI, PI, 0.0], [0.0, PI, PI], [PI, 0.0, PI]] { v.push(("(pi,pi,0)".into(), k)); }
    v.push(("(pi,pi,pi)".into(), [PI, PI, PI]));
    v
}

/// The largest singular value of `V` (power iteration on `V^T V`).
fn smax(v: [[f64; 3]; 3]) -> f64 {
    let mut a = [[0.0; 3]; 3];
    for i in 0..3 { for j in 0..3 { for k in 0..3 { a[i][j] += v[k][i] * v[k][j]; } } }
    let mut x = [1.0, 0.7, 0.4];
    let mut lam = 0.0;
    for _ in 0..500 {
        let y = [0, 1, 2].map(|i| a[i][0] * x[0] + a[i][1] * x[1] + a[i][2] * x[2]);
        let n = (y[0] * y[0] + y[1] * y[1] + y[2] * y[2]).sqrt();
        lam = n;
        x = [y[0] / n, y[1] / n, y[2] / n];
    }
    lam.sqrt()
}

struct Ball { i: usize, c: [f64; 3], big_r: f64, g: f64 }

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    let form = match a.first().map(|s| s.as_str()) { Some("K9") => Form::K9, Some("K10") => Form::K10, Some("K11") => Form::K11, Some("F0") => Form::F0, _ => panic!("form K9|K10|K11|F0") };
    let lam: f64 = a.get(1).filter(|s| !s.starts_with("--")).map(|s| s.parse().unwrap()).unwrap_or(1.0);
    let no_balls = a.iter().any(|s| s == "--no-balls");
    println!("HAND-9 survey, form {:?}, lam {lam}{}", form, if no_balls { ", no node left out" } else { "" });
    let hg = |k: [f64; 3]| half_gap_f(form, lam, k);

    // ---- the nodes and their balls
    let nd = nodes();
    let mut balls: Vec<Ball> = Vec::new();
    println!("the nodes (record's start): mass, half-gap at the node, R_n, g_n (descent in r_n < R_n) and its place, v_max, r_0, shells and points");
    for (i, (name, c)) in nd.iter().enumerate() {
        let m = mass(form, lam, *c);
        let h0 = hg(*c);
        if i == 0 {
            println!("  node 0 {name}: m {m:.6e}, half-gap {h0:.6e}; the origin's own ball (HAND-6)");
            continue;
        }
        let dnn = nd.iter().enumerate().filter(|(j, _)| *j != i).map(|(_, (_, o))| torus_r(sub(*c, *o))).fold(f64::INFINITY, f64::min);
        let big_r = 0.25f64.min(dnn / 2.0).min(torus_r(*c) - 0.9);
        // descent from the node, kept in r_n < R_n
        let (mut k, mut f, mut step) = (*c, h0, big_r / 4.0);
        while step > 1e-12 {
            let mut moved = false;
            for d in 0..3 {
                for sg in [1.0, -1.0] {
                    let mut kt = k;
                    kt[d] += sg * step;
                    if torus_r(sub(kt, *c)) >= big_r { continue; }
                    let ft = hg(kt);
                    if ft < f { k = kt; f = ft; moved = true; }
                }
            }
            if !moved { step *= 0.5; }
        }
        let off = sub(k, *c);
        let (v, _) = node_velocity(*c);
        let vmax = smax(v);
        let r0 = f / (32.0 * vmax);
        let ns = (big_r / r0).log2().ceil() as usize;
        let ns2 = (2.0 * (big_r / r0).log2()).ceil() as usize;
        let pts = (16 * ns + 8) * 48 * 96;
        let pts2 = (24 * ns2 + 16) * 64 * 128;
        let balled = f < 0.1 && !no_balls;
        println!("  node {i} {name}: m {m:.6e}, half-gap {h0:.6e}; R_n {big_r:.5} (nearest node {dnn:.4}, |n|_T - 0.9 {:.4}); g_n {f:.6e} at offset ({:.2e}, {:.2e}, {:.2e}); v_max {vmax:.5}; r_0 {r0:.4e}; shells {ns}, points {pts}; step-halved shells {ns2}, points {pts2}{}",
            torus_r(*c) - 0.9, off[0], off[1], off[2], if balled { "; BALLED" } else { "" });
        if balled { balls.push(Ball { i, c: *c, big_r, g: f }); }
    }
    let nb = balls.len();
    let (tot, tot2): (usize, usize) = balls.iter().map(|b| {
        let (v, _) = node_velocity(b.c);
        let r0 = b.g / (32.0 * smax(v));
        let ns = (b.big_r / r0).log2().ceil() as usize;
        let ns2 = (2.0 * (b.big_r / r0).log2()).ceil() as usize;
        ((16 * ns + 8) * 48 * 96, (24 * ns2 + 16) * 64 * 128)
    }).fold((0, 0), |s, x| (s.0 + x.0, s.1 + x.1));
    println!("balled nodes: {nb} (g_n < 0.1); their points: rule {tot}, step-halved rule {tot2}; smallest g_n {:.6e} (node {})",
        balls.iter().map(|b| b.g).fold(f64::INFINITY, f64::min), balls.iter().min_by(|x, y| x.g.total_cmp(&y.g)).map(|b| b.i).unwrap_or(0));
    let in_core = |k: [f64; 3]| balls.iter().any(|b| torus_r(sub(k, b.c)) < b.big_r / 2.0);

    // ---- the exterior: minima off the origin, the cores left out, and each core's sphere
    let mins_all = gap_minima_f(form, lam, 60, 0.3);
    // the exterior's own minima: the 60^3 grid with the cores' points left out, each local minimum polished by the same
    // pattern search with every step into a core or into |k|_T <= 0.3 refused (a minimum on a core's sphere is found so)
    let mins: Vec<GapMin> = {
        let n = 60usize;
        let h = 2.0 * PI / n as f64;
        let at = |i: usize| -PI + (i as f64 + 0.5) * h;
        let out_of = |k: [f64; 3]| torus_r(k) <= 0.3 || in_core(k);
        let mut vals = vec![f64::INFINITY; n * n * n];
        for i in 0..n { for j in 0..n { for l in 0..n {
            let k = [at(i), at(j), at(l)];
            if !out_of(k) { vals[(i * n + j) * n + l] = hg(k); }
        } } }
        let idx = |i: isize, j: isize, l: isize| -> usize { let m = n as isize; ((((i + m) % m) * m + (j + m) % m) * m + (l + m) % m) as usize };
        let mut out: Vec<GapMin> = Vec::new();
        for i in 0..n as isize { for j in 0..n as isize { for l in 0..n as isize {
            let v = vals[idx(i, j, l)];
            if !v.is_finite() { continue; }
            let mut is_min = true;
            'nb: for di in -1..=1 { for dj in -1..=1 { for dl in -1..=1 {
                if (di, dj, dl) != (0, 0, 0) && vals[idx(i + di, j + dj, l + dl)] < v { is_min = false; break 'nb; }
            } } }
            if !is_min { continue; }
            let (mut k, mut fv, mut step) = ([at(i as usize), at(j as usize), at(l as usize)], v, h / 2.0);
            while step > 1e-12 {
                let mut moved = false;
                for d in 0..3 { for sg in [1.0, -1.0] {
                    let mut kt = k;
                    kt[d] += sg * step;
                    if out_of(kt) { continue; }
                    let ft = hg(kt);
                    if ft < fv { k = kt; fv = ft; moved = true; }
                } }
                if !moved { step *= 0.5; }
            }
            let kw = [wrap(k[0]), wrap(k[1]), wrap(k[2])];
            if !out.iter().any(|m| (0..3).all(|d| wrap(m.k[d] - kw[d]).abs() < 1e-6)) { out.push(GapMin { k: kw, gap: fv }); }
        } } }
        out.sort_by(|a, b| a.gap.total_cmp(&b.gap));
        out
    };
    println!("G-Z0: {} minima of the half-gap off the origin (|k|_T > 0.3) on a 60^3 grid, polished, the balls' cores in; {} minima of the exterior (the cores left out, steps into a core refused)", mins_all.len(), mins.len());
    for m in mins.iter().take(8) {
        let near = balls.iter().map(|b| (torus_r(sub(m.k, b.c)) / b.big_r, b.i)).fold((f64::INFINITY, 0), |x, y| if y.0 < x.0 { y } else { x });
        println!("    exterior minimum {:.5} at ({:.4}, {:.4}, {:.4}) pi; nearest ball node {} at r_n / R_n = {:.4}", m.gap, m.k[0] / PI, m.k[1] / PI, m.k[2] / PI, near.1, near.0);
    }
    let mut shown: Vec<f64> = Vec::new();
    for m in &mins {
        let g = (m.gap * 1e5).round() / 1e5;
        if !shown.contains(&g) && shown.len() < 8 {
            shown.push(g);
            let cnt = mins.iter().filter(|x| (x.gap - m.gap).abs() < 1e-7).count();
            println!("  half-gap {:.5} x {cnt} at ({:.4}, {:.4}, {:.4}) pi", m.gap, m.k[0] / PI, m.k[1] / PI, m.k[2] / PI);
        }
    }
    let mut g_sph = f64::INFINITY;
    let mut g_sph_at = 0usize;
    for b in &balls {
        let rr = b.big_r / 2.0;
        let mut best = f64::INFINITY;
        for it in 0..48 {
            let ct = -1.0 + (it as f64 + 0.5) * 2.0 / 48.0;
            let st = (1.0 - ct * ct).sqrt();
            for ip in 0..96 {
                let ph = (ip as f64 + 0.5) * 2.0 * PI / 96.0;
                let k = add(b.c, [rr * st * ph.cos(), rr * st * ph.sin(), rr * ct]);
                if in_core(k) { continue; }
                best = best.min(hg(k));
            }
        }
        if best < g_sph { g_sph = best; g_sph_at = b.i; }
    }
    if nb > 0 { println!("  the cores' spheres r_n = R_n / 2 (48 x 96 each): least half-gap {g_sph:.5} (node {g_sph_at})"); }
    let g_min = mins.first().map(|m| m.gap).unwrap_or(f64::INFINITY);
    let g = g_min.min(g_sph);
    println!("  g_f = {g:.5} (the minima {g_min:.5}, the spheres {g_sph:.5})");

    // strips (HAND9_AMEND2 as ruled): each strip's complex zero is placed by its real part; a zero whose place lies in a
    // balled node's core is that node's own and is the ball's, so the exterior's strip leaves it out (counted)
    // --own-ball: a zero anywhere in a ball (r_n < R_n) counts as the ball's, not only in its core (beside, for the ruling)
    let own_ball = a.iter().any(|s| s == "--own-ball");
    let in_ball = |k: [f64; 3]| balls.iter().any(|b| torus_r(sub(k, b.c)) < b.big_r);
    let own = |p: [f64; 3], d: usize, t: Z| { let mut k = p; k[d] = t.re; if own_ball { in_ball(k) } else { in_core(k) } };
    let on_sphere = |k: [f64; 3]| balls.iter().any(|b| (torus_r(sub(k, b.c)) / b.big_r - 0.5).abs() < 1e-6);
    let g_off = mins.iter().filter(|m| !on_sphere(m.k)).map(|m| m.gap).fold(f64::INFINITY, f64::min);
    let n_off = mins.iter().filter(|m| !on_sphere(m.k)).count();
    println!("  of the exterior's minima {} lie on a core's sphere and {n_off} off them, the least of those off them {g_off:.5}", mins.len() - n_off);
    // through the minima
    let (mut s_min, mut s_min_all, mut failed, mut own_min) = (f64::INFINITY, f64::INFINITY, 0usize, 0usize);
    for m in &mins {
        for d in 0..3 {
            let mut p = m.k;
            let t0 = p[d];
            p[d] = 0.0;
            match strip_zero_at_f(form, lam, p, d, t0) {
                Some(t) => { s_min_all = s_min_all.min(t.im.abs()); if own(p, d, t) { own_min += 1; } else { s_min = s_min.min(t.im.abs()); } }
                None => failed += 1,
            }
        }
    }
    // the 3 x 48^2 family, 512 samples a line, the origin's ball (0.9) and the balls' cores left out
    let (mm, ns) = (48usize, 512usize);
    let (hm, hs) = (2.0 * PI / mm as f64, 2.0 * PI / ns as f64);
    let (mut fam, mut fam_all): (Vec<f64>, Vec<f64>) = (Vec::new(), Vec::new());
    let (mut fam_failed, mut own_fam) = (0usize, 0usize);
    let mut fam_best = (f64::INFINITY, [0.0f64; 3]);
    for d in 0..3 {
        for i in 0..mm {
            for j in 0..mm {
                let mut p = [0.0; 3];
                p[(d + 1) % 3] = -PI + (i as f64 + 0.5) * hm;
                p[(d + 2) % 3] = -PI + (j as f64 + 0.5) * hm;
                let mut best = (f64::INFINITY, 0.0);
                for s in 0..ns {
                    let t = -PI + (s as f64 + 0.5) * hs;
                    let mut k = p;
                    k[d] = t;
                    if torus_r(k) < 0.9 || in_core(k) { continue; }
                    let x = cos_omega(k) * mass(form, lam, k).cos();
                    let f = 1.0 - x * x;
                    if f < best.0 { best = (f, t); }
                }
                if best.0.is_finite() {
                    match strip_zero_at_f(form, lam, p, d, best.1) {
                        Some(t) => { fam_all.push(t.im.abs()); if own(p, d, t) { own_fam += 1; } else { fam.push(t.im.abs()); if t.im.abs() < fam_best.0 { let mut k = p; k[d] = t.re; fam_best = (t.im.abs(), k); } } }
                        None => fam_failed += 1,
                    }
                }
            }
        }
    }
    fam.sort_by(|x, y| x.total_cmp(y));
    fam_all.sort_by(|x, y| x.total_cmp(y));
    let q = |x: f64| fam[((fam.len() as f64 - 1.0) * x) as usize];
    // HAND-1's ridge points: those in a ball's core are the ball's (as ruled); the rest carry the ridge clause
    let rp_all = ridge_points();
    let rp_in = rp_all.iter().filter(|k| in_core(**k)).count();
    let rp: Vec<[f64; 3]> = rp_all.iter().copied().filter(|k| !in_core(*k)).collect();
    let (mut s_ridge, mut s_ridge_all, mut ridge_failed, mut own_ridge) = (f64::INFINITY, f64::INFINITY, 0usize, 0usize);
    for k in &rp_all {
        for d in 0..3 {
            let mut p = *k;
            let t0 = p[d];
            p[d] = 0.0;
            match strip_zero_at_f(form, lam, p, d, t0) {
                Some(t) => {
                    s_ridge_all = s_ridge_all.min(t.im.abs());
                    if in_core(*k) || own(p, d, t) { own_ridge += 1; } else { s_ridge = s_ridge.min(t.im.abs()); }
                }
                None => ridge_failed += 1,
            }
        }
    }
    let delta = s_min.min(fam[0]).min(s_ridge);
    let delta_all = s_min_all.min(fam_all[0]).min(s_ridge_all);
    let (n, np, npp) = grids(delta);
    println!("  strips, a balled node's own zero left out: through the minima {:.5} ({own_min} own zeros left out, {failed} not converged); the 3 x 48^2 family smallest {:.5}, 1 % {:.4}, median {:.4} ({} lines, {own_fam} own zeros left out, {fam_failed} not converged); through the {} ridge points outside the cores {:.5} ({own_ridge} left out, {ridge_failed} not converged); delta {:.5}",
        s_min, fam[0], q(0.01), q(0.5), fam.len(), rp.len(), s_ridge, delta);
    { let k = fam_best.1; let near = balls.iter().map(|b| (torus_r(sub(k, b.c)) / b.big_r, b.i)).fold((f64::INFINITY, 0), |x, y| if y.0 < x.0 { y } else { x });
      println!("  the family's smallest strip {:.5}: its zero's real place ({:.4}, {:.4}, {:.4}) pi, nearest ball node {} at r_n / R_n = {:.3}", fam_best.0, k[0] / PI, k[1] / PI, k[2] / PI, near.1, near.0); }
    println!("  beside, deciding nothing: every zero counted, delta {delta_all:.5} (minima {s_min_all:.5}, family {:.5}, ridges {s_ridge_all:.5})", fam_all[0]);
    println!("  grid: N = {n}, N' = {np}, N'' = {npp}");
    let pts = |nn: usize| (nn * nn * nn) as f64;
    println!("  points: exterior N^3 = {:.4e}, N'^3 = {:.4e}, N''^3 = {:.4e}", pts(n), pts(np), pts(npp));
    let fc = |nn: usize| { let x = delta * nn as f64; 3.0 * 2.0 * 0.4 * x.sqrt() * (-x).exp() };
    println!("  G-Z3 forecast: {:.2e} at N'' = {npp}, {:.2e} at N' = {np}, {:.2e} at N = {n}", fc(npp), fc(np), fc(n));
    let rc = (2.0 * g / 3.0).max(0.1);
    println!("G-Z8 (i), the exterior: g_f = {:.5}; r_c = max(0.1, 2 g / 3) = {:.4}; bar 0.99 g = {:.5}; denominator bound 1 / (2 sin(0.99 g)) = {:.4}",
        g, rc, 0.99 * g, 1.0 / (2.0 * (0.99 * g).sin()));
    for b in &balls {
        println!("G-Z8 (i), ball of node {}: 0.99 g_n = {:.6e}; bound 1 / (2 sin(0.99 g_n)) = {:.4e}", b.i, 0.99 * b.g, 1.0 / (2.0 * (0.99 * b.g).sin()));
    }
    let (mut worst_excess, mut bmin, mut hgmin) = (f64::INFINITY, f64::INFINITY, f64::INFINITY);
    for k in &rp {
        let h = hg(*k);
        let b = ridge_bound_f(form, lam, *k);
        worst_excess = worst_excess.min(h - b);
        bmin = bmin.min(b);
        hgmin = hgmin.min(h);
    }
    let held = bmin >= 0.95 || (s_ridge >= delta && hgmin >= g);
    let ridge_ok = worst_excess >= -1e-12 && held;
    println!("G-Z0's ridge clause (HAND9_AMEND2: the {rp_in} of HAND-1's 20 points in a ball's core are the ball's): {} points; smallest half-gap {:.4}; smallest half-gap minus the bound {:.3e} (>= -1e-12); smallest bound {:.4} (>= 0.95, else held by the strip: ridge strip {s_ridge:.5} >= delta {delta:.5}, half-gap >= g_f {g:.5}); {}",
        rp.len(), hgmin, worst_excess, bmin, if ridge_ok { "green" } else { "RED" });

    // ---- max |d_j m|: a 128^3 grid (central differences at 1e-5), the 40 largest polished by a pattern search, and a bound
    // over the continuum from the grid's spacing and the largest second derivative sampled (doubled)
    let dm = |k: [f64; 3], d: usize| { let e = 1e-5; let mut kp = k; kp[d] += e; let mut km = k; km[d] -= e; (mass(form, lam, kp) - mass(form, lam, km)) / (2.0 * e) };
    let ng = 128usize;
    let hgd = 2.0 * PI / ng as f64;
    let mut cand: Vec<(f64, [f64; 3], usize)> = Vec::new();
    let mut hmax = 0.0f64;
    for i in 0..ng { for j in 0..ng { for l in 0..ng {
        let k = [-PI + (i as f64 + 0.5) * hgd, -PI + (j as f64 + 0.5) * hgd, -PI + (l as f64 + 0.5) * hgd];
        for d in 0..3 {
            cand.push((dm(k, d).abs(), k, d));
            // |grad (d_j m)|, central differences at 1e-4
            let e = 1e-4;
            let mut s2 = 0.0;
            for c in 0..3 { let mut kp = k; kp[c] += e; let mut km = k; km[c] -= e; let x = (dm(kp, d) - dm(km, d)) / (2.0 * e); s2 += x * x; }
            hmax = hmax.max(s2.sqrt());
        }
    } } }
    cand.sort_by(|a, b| b.0.total_cmp(&a.0));
    let dmax = cand[0].0;
    let dmax_at = cand[0].1;
    let mut pol = 0.0f64;
    let mut pol_at = [0.0; 3];
    for &(v0, k0, d) in cand.iter().take(40) {
        let (mut k, mut v, mut st) = (k0, v0, hgd / 2.0);
        while st > 1e-9 {
            let mut moved = false;
            for c in 0..3 { for sg in [1.0, -1.0] { let mut kt = k; kt[c] += sg * st; let vt = dm(kt, d).abs(); if vt > v { k = kt; v = vt; moved = true; } } }
            if !moved { st *= 0.5; }
        }
        if v > pol { pol = v; pol_at = k; }
    }
    let bound = dmax + 3f64.sqrt() / 2.0 * hgd * (2.0 * hmax);
    let st = |m: f64, h: f64| 0.5 * m * h;
    println!("max |d_j m|: the 128^3 grid {dmax:.5} at ({:.4}, {:.4}, {:.4}) pi; polished from the 40 largest {pol:.5} at ({:.4}, {:.4}, {:.4}) pi; the largest |grad d_j m| sampled {hmax:.4}; bound over the continuum grid + (sqrt 3 / 2) spacing x 2 x that = {bound:.4}",
        dmax_at[0] / PI, dmax_at[1] / PI, dmax_at[2] / PI, pol_at[0] / PI, pol_at[1] / PI, pol_at[2] / PI);
    println!("  the series-side stencil bound 0.5 max |d_j m| h_max: at h_max = 2^-10, {:.3e} (polished), {:.3e} (bound); at h_max = 2^-11, {:.3e} (polished), {:.3e} (bound); at h_max = 2^-12, {:.3e} (polished), {:.3e} (bound); against 1e-3",
        st(pol, 2f64.powi(-10)), st(bound, 2f64.powi(-10)), st(pol, 2f64.powi(-11)), st(bound, 2f64.powi(-11)), st(pol, 2f64.powi(-12)), st(bound, 2f64.powi(-12)));

    // ---- the origin's gap law: 4,000 directions (a Fibonacci sphere)
    let dirs: Vec<[f64; 3]> = (0..4000).map(|i| {
        let z = 1.0 - (i as f64 + 0.5) * 2.0 / 4000.0;
        let r = (1.0 - z * z).sqrt();
        let ph = i as f64 * PI * (3.0 - 5f64.sqrt());
        [r * ph.cos(), r * ph.sin(), z]
    }).collect();
    let at = |rr: f64| -> (f64, f64) {
        let mut lo = f64::INFINITY;
        let mut hi = 0.0f64;
        for u in &dirs { let x = hg([rr * u[0], rr * u[1], rr * u[2]]); lo = lo.min(x); hi = hi.max(x); }
        (lo, hi)
    };
    let (lo, hi) = at(0.1);
    let mut rel = 0.0f64;
    let mut rel_lo = 0.0f64;
    let mut rr = 0.01;
    while rr <= 0.27 + 1e-12 {
        let (l, h) = at(rr);
        rel = rel.max(((l - 3.0 * rr) / (3.0 * rr)).abs()).max(((h - 3.0 * rr) / (3.0 * rr)).abs());
        rel_lo = rel_lo.max(((l - 3.0 * rr) / (3.0 * rr)).abs());
        rr += 0.01;
    }
    println!("the origin's gap law: half-gap at |k| = 0.1 over 4,000 directions {lo:.5} to {hi:.5} (3 |k| = 0.30000); largest |half-gap - 3 |k|| / 3 |k| out to |k| = 0.27: the minimum over directions {rel_lo:.3e}, every direction {rel:.3e}");
    println!("G-Z0: no bar on g_f (HAND9_AMEND2: the 0.05 dropped as underived); g_f enters through G-Z8 (i)");
    let _ = wrap(0.0);
}
