//! LORENTZ-1R (`conformance/unify/LORENTZ1R_STAKE.md`): the `ln mu` coefficients of `A` and `B_j` at a point of `{0, pi}^3`, image by
//! image, from the instrument's own points, against the law `G_A = 1 - sum kappa_a^2`, `G_B,j = G_A - 2 (1 - kappa_j^2)`.
//!
//! usage: lorentz1r SEEN | SCOPE | BLIND | BLINDWRONG | BLINDG3 | POINTS | GATES | PLANTS
use holon_unify::lorentz::{gauss_legendre, Closing, C, M2};
use holon_unify::lorentz3::{
    beat_list, beat_rev_list, broken_reversal_list, control_list, frame_list, sig_diff_point, sigma_total_l_opt, triple_list, vertex_phi_frame,
    vertex_spatial_l, vertex_spatial_l_opt, vs_of, walk_matrix, PlantOpts, Sub,
};
use std::f64::consts::PI;

const BAR: f64 = 2e-3;

fn frames(orders: &[[usize; 3]]) -> Vec<Sub> {
    let mut v = Vec::new();
    for (m, o) in orders.iter().enumerate() {
        for (axis, alpha) in [(o[0], 0.5), (o[1], 0.5), (o[2], 1.0), (o[1], 0.5), (o[0], 0.5)] {
            v.push(Sub { axis, alpha, frame: m });
        }
    }
    v
}

fn nframes(list: &[Sub]) -> f64 {
    list.iter().map(|q| q.frame).max().unwrap() as f64 + 1.0
}

fn shift(e: usize) -> [f64; 3] {
    [2.0 * PI * (e & 1) as f64, 2.0 * PI * ((e >> 1) & 1) as f64, 2.0 * PI * ((e >> 2) & 1) as f64]
}

/// `(1/2) tr(b m)` for `b` the identity (`i = 0`) or `sigma_{i-1}`.
fn comp(m: M2, i: usize) -> C {
    let b = if i == 0 { M2::id() } else { M2::sigma(i - 1) };
    b.mul(m).tr() * C::new(0.5, 0.0)
}

/// The strength products `(tau_out tau_in, kappa_0^out kappa_0^in, ..)` on an image at the origin, from three directions; `None` where
/// a vertex sum is not `-i N tau` or `i N kappa_a sigma_a` to `1e-6`, or the three directions differ by more than `1e-6`.
/// The out-vertex takes `+(l + 2 pi e)` at `k = -(l + 2 pi e)`; the in-vertex takes `-(l + 2 pi e)` at `p = 0`.
fn strengths(list: &[Sub], e: usize, drop: Option<usize>) -> [Option<f64>; 4] {
    let dirs = [[0.36, 0.48, 0.8], [-0.6, 0.64, 0.48], [0.8, -0.36, -0.48]];
    let s = 1e-9;
    let sh = shift(e);
    let nf = nframes(list);
    let mut all: Vec<[Option<f64>; 4]> = Vec::new();
    for n in dirs {
        let l = [s * n[0] + sh[0], s * n[1] + sh[1], s * n[2] + sh[2]];
        let k = [-l[0], -l[1], -l[2]];
        let mut one = [None; 4];
        let sides = [(l, k), (k, [0.0; 3])];
        let mut prod = [Some(1.0f64); 4];
        for (q, at) in sides {
            let mut phi = M2::ZERO;
            for m in 0..nf as usize {
                phi = phi.add(vertex_phi_frame(list, m, q, at));
            }
            let c0 = comp(phi, 0);
            let rest: f64 = (1..4).map(|i| comp(phi, i).re.abs() + comp(phi, i).im.abs()).sum();
            prod[0] = if c0.re.abs() < 1e-6 && rest < 1e-6 { prod[0].map(|x| x * (-c0.im / nf)) } else { None };
            for a in 0..3 {
                let v = vertex_spatial_l_opt(list, a, q, at, drop);
                let ca = comp(v, a + 1);
                let other: f64 = (0..4).filter(|&i| i != a + 1).map(|i| comp(v, i).re.abs() + comp(v, i).im.abs()).sum();
                prod[1 + a] = if ca.re.abs() < 1e-6 && other < 1e-6 { prod[1 + a].map(|x| x * (ca.im / nf)) } else { None };
            }
        }
        for i in 0..4 {
            one[i] = prod[i];
        }
        all.push(one);
    }
    let mut out = [None; 4];
    for i in 0..4 {
        if let (Some(a), Some(b), Some(c)) = (all[0][i], all[1][i], all[2][i]) {
            if (a - b).abs() < 1e-6 && (a - c).abs() < 1e-6 {
                out[i] = Some(a);
            }
        }
    }
    let _ = vertex_spatial_l;
    out
}

fn in_scope(st: &[Option<f64>; 4]) -> Option<[f64; 3]> {
    match (st[0], st[1], st[2], st[3]) {
        (Some(t), Some(a), Some(b), Some(c)) if (t - 1.0).abs() < 1e-6 => Some([a, b, c]),
        _ => None,
    }
}

/// `(G_A, G_B0, G_B1, G_B2)` at radius `s` around the point `c` on image `e`, units of `1 / (16 pi^2)`; the largest imaginary part.
fn coeffs(list: &[Sub], c: [f64; 3], e: usize, s: f64, mu: f64, nth: usize, nph: usize, po: &PlantOpts) -> ([f64; 4], f64) {
    let (x, w) = gauss_legendre(nth);
    let nf = nframes(list);
    let zb1 = (-nf * mu).exp() - 1.0;
    let zb = (-nf * 0.6 * mu).exp();
    let unit = 1.0 / (16.0 * PI * PI);
    let sh = shift(e);
    let mut out = [0.0f64; 4];
    let mut imax = 0.0f64;
    let mut im = [0.0f64; 4];
    for i in 0..nth {
        let st = (1.0 - x[i] * x[i]).sqrt();
        for k in 0..nph {
            let ph = 2.0 * PI * (k as f64 + 0.37) / nph as f64;
            let l = [c[0] + s * st * ph.cos(), c[1] + s * st * ph.sin(), c[2] + s * x[i]];
            let wt = w[i] * 2.0 * PI / nph as f64 * s * s * s / (8.0 * PI * PI * PI) / unit;
            let (dr, di) = sig_diff_point(list, mu, 1.0, l, &[sh]);
            out[0] += wt * dr / zb1;
            im[0] += wt * di / zb1;
            let ls = [l[0] + sh[0], l[1] + sh[1], l[2] + sh[2]];
            for j in 0..3 {
                let mut p = [0.0; 3];
                p[j] = 0.8 * mu;
                let m = [-p[0], -p[1], -p[2]];
                let cp = comp(sigma_total_l_opt(list, zb, p, 1.0, Closing::Inside, ls, po), j + 1);
                let cm = comp(sigma_total_l_opt(list, zb, m, 1.0, Closing::Inside, ls, po), j + 1);
                let (v, _) = vs_of(walk_matrix(list, p));
                let b = C::I * (cp - cm) * C::new(0.5 / v[j], 0.0);
                out[1 + j] -= wt * b.re;
                im[1 + j] -= wt * b.im;
            }
        }
    }
    for v in im {
        imax = imax.max(v.abs());
    }
    (out, imax)
}

/// The value at `s = 0` by the quadratic through `4e-3, 2e-3, 1e-3`, and by the line through the two smallest.
fn extrap(list: &[Sub], c: [f64; 3], e: usize, mu: f64, nth: usize, nph: usize, po: &PlantOpts) -> ([f64; 4], [f64; 4], f64) {
    let (c4, i4) = coeffs(list, c, e, 4e-3, mu, nth, nph, po);
    let (c2, i2) = coeffs(list, c, e, 2e-3, mu, nth, nph, po);
    let (c1, i1) = coeffs(list, c, e, 1e-3, mu, nth, nph, po);
    let mut q = [0.0; 4];
    let mut lin = [0.0; 4];
    for n in 0..4 {
        lin[n] = 2.0 * c1[n] - c2[n];
        q[n] = (8.0 * c1[n] - 6.0 * c2[n] + c4[n]) / 3.0;
    }
    (q, lin, i4.max(i2).max(i1))
}

/// The law from the strength products `pi_a = kappa_a^out kappa_a^in`.
fn law(k: [f64; 3], wrong: bool) -> [f64; 4] {
    let ga = 1.0 - (k[0] + k[1] + k[2]);
    let f = if wrong { 1.0 } else { 2.0 };
    [ga, ga - f * (1.0 - k[0]), ga - f * (1.0 - k[1]), ga - f * (1.0 - k[2])]
}

/// One list: every image, the strengths, the coefficients, the law. Returns (images in scope, images out of scope, worst difference).
fn run_list(name: &str, list: &[Sub], drop: Option<usize>, wrong: bool, po: &PlantOpts) -> (usize, usize, f64) {
    println!("== {name}: {} sub-steps, {} frames", list.len(), nframes(list));
    let (mut inn, mut out, mut worst) = (0usize, 0usize, 0.0f64);
    for e in 0..8 {
        let st = strengths(list, e, drop);
        let (g, lin, im) = extrap(list, [0.0; 3], e, 1e-7, 16, 32, po);
        let ext: f64 = (0..4).map(|n| (g[n] - lin[n]).abs()).fold(0.0, f64::max);
        let tag = format!("image ({},{},{})", e & 1, (e >> 1) & 1, (e >> 2) & 1);
        let got = format!("A {:+.5} B {:+.5} {:+.5} {:+.5}", g[0], g[1], g[2], g[3]);
        match in_scope(&st) {
            Some([k0, k1, k2]) => {
                let w = law([k0, k1, k2], wrong);
                let d: f64 = (0..4).map(|n| (g[n] - w[n]).abs()).fold(0.0, f64::max);
                worst = worst.max(d);
                inn += 1;
                println!(
                    "{tag} kk {:+.4} {:+.4} {:+.4} | {got} | law A {:+.5} B {:+.5} {:+.5} {:+.5} | diff {:.1e} {} | extrap {:.1e} im {:.1e}",
                    k0,
                    k1,
                    k2,
                    w[0],
                    w[1],
                    w[2],
                    w[3],
                    d,
                    if d <= BAR { "ok" } else { "OVER" },
                    ext,
                    im
                );
            }
            _ => {
                out += 1;
                println!("{tag} OUTSIDE the law: tau tau {:?} kk {:?} {:?} {:?} | {got} | extrap {:.1e} im {:.1e}", st[0], st[1], st[2], st[3], ext, im);
            }
        }
    }
    println!("{name}: {inn} images in scope, {out} outside, worst difference {:.2e}", worst);
    (inn, out, worst)
}

fn blind() -> Vec<(&'static str, Vec<Sub>)> {
    vec![
        ("control_list", control_list()),
        ("beat_rev_list", beat_rev_list()),
        ("broken_reversal_list", broken_reversal_list()),
        ("F(1,2,0)", frames(&[[1, 2, 0]])),
        ("F(2,0,1)", frames(&[[2, 0, 1]])),
        ("F(1,2,0) F(0,1,2)", frames(&[[1, 2, 0], [0, 1, 2]])),
        ("triple_list", triple_list()),
    ]
}

fn main() {
    let mode = std::env::args().nth(1).unwrap_or_default();
    let po = PlantOpts::default();
    match mode.as_str() {
        "SEEN" => {
            let a = run_list("single frame", &frame_list(), None, false, &po);
            let b = run_list("beat P", &beat_list(), None, false, &po);
            println!("G0 {}", if a.2 <= BAR && b.2 <= BAR && a.1 == 0 && b.1 == 0 { "PASS" } else { "FAIL" });
        }
        "SCOPE" => {
            // The strength products of every image of every blind list, before any coefficient is computed.
            for (n, l) in &blind() {
                println!("== {n}");
                for e in 0..8 {
                    let st = strengths(l, e, None);
                    println!("image ({},{},{})  tau tau {:?}  kk {:?} {:?} {:?}  {}", e & 1, (e >> 1) & 1, (e >> 2) & 1, st[0], st[1], st[2], st[3], if in_scope(&st).is_some() { "in scope" } else { "OUTSIDE" });
                }
            }
        }
        "BLIND" | "BLINDWRONG" | "BLINDG3" => {
            if mode == "BLINDG3" {
                let mut g3 = 0.0f64;
                for (_, l) in &blind() {
                    for e in 0..8 {
                        let (q, _, _) = extrap(l, [0.0; 3], e, 1e-7, 16, 32, &po);
                        let (q3, _, _) = extrap(l, [0.0; 3], e, 1e-7, 24, 48, &po);
                        for n in 0..4 {
                            g3 = g3.max((q[n] - q3[n]).abs());
                        }
                    }
                }
                println!("G3 on the blind lists: {:.2e} (bar 1e-6) {}", g3, if g3 < 1e-6 { "PASS" } else { "FAIL" });
                return;
            }
            let wrong = mode == "BLINDWRONG";
            let (mut inn, mut out, mut worst) = (0, 0, 0.0f64);
            for (n, l) in &blind() {
                let r = run_list(n, l, None, wrong, &po);
                inn += r.0;
                out += r.1;
                worst = worst.max(r.2);
            }
            println!("scope: {inn} images in the law's scope, {out} outside");
            let verdict = if worst > BAR { "MISSED" } else if out > 0 { "NOT GENERAL" } else { "MET" };
            println!("{} {} (worst difference in scope {:.2e}, bar {:.0e})", if wrong { "P3 against the wrong law:" } else { "R1" }, verdict, worst, BAR);
        }
        "POINTS" => {
            let mut ok = true;
            for (name, list) in [("single frame", frame_list()), ("beat P", beat_list())] {
                for ci in 1..8usize {
                    let c = [PI * (ci & 1) as f64, PI * ((ci >> 1) & 1) as f64, PI * ((ci >> 2) & 1) as f64];
                    let mut wl = 0.0f64;
                    let mut wr = f64::INFINITY;
                    for e in 0..8 {
                        let (c2, _) = coeffs(&list, c, e, 2e-3, 1e-7, 16, 32, &po);
                        let (c1, _) = coeffs(&list, c, e, 1e-3, 1e-7, 16, 32, &po);
                        for n in 0..4 {
                            wl = wl.max(c1[n].abs());
                            if c1[n].abs() > 1e-5 {
                                wr = wr.min(c2[n].abs() / c1[n].abs());
                            }
                        }
                    }
                    let pass = wl < 1e-2 && wr >= 1.8;
                    ok &= pass;
                    println!("{name} point {ci}: largest |G| at s = 1e-3 {:.2e}, smallest fall from 2e-3 {:.2}  {}", wl, wr, if pass { "ok" } else { "OVER" });
                }
            }
            println!("R4 {}", if ok { "MET" } else { "MISSED" });
        }
        "GATES" => {
            for (name, list) in [("single frame", frame_list()), ("beat P", beat_list())] {
                let (mut g2, mut g3, mut g4) = (0.0f64, 0.0f64, 0.0f64);
                for e in 0..8 {
                    let (q, lin, _) = extrap(&list, [0.0; 3], e, 1e-7, 16, 32, &po);
                    let (q3, _, _) = extrap(&list, [0.0; 3], e, 1e-7, 24, 48, &po);
                    let (q4, _, _) = extrap(&list, [0.0; 3], e, 1e-8, 16, 32, &po);
                    for n in 0..4 {
                        g2 = g2.max((q[n] - lin[n]).abs());
                        g3 = g3.max((q[n] - q3[n]).abs());
                        g4 = g4.max((q[n] - q4[n]).abs());
                    }
                }
                println!("{name}: G2 extrapolation {:.2e} (bar 2e-4) {}; G3 sphere {:.2e} (bar 1e-6) {}; G4 regulator {:.2e} (bar 2e-4) {}", g2, if g2 < 2e-4 { "PASS" } else { "FAIL" }, g3, if g3 < 1e-6 { "PASS" } else { "FAIL" }, g4, if g4 < 2e-4 { "PASS" } else { "FAIL" });
            }
        }
        "PLANTS" => {
            let r = run_list("P1 single frame, the first half sub-step's vertex dropped from kappa", &frame_list(), Some(0), false, &po);
            println!("P1 {}", if r.2 > BAR { "CAUGHT" } else { "NOT CAUGHT" });
            let nc = PlantOpts { no_contact: true, ..PlantOpts::default() };
            let a = run_list("P2 single frame, contact dropped", &frame_list(), None, false, &nc);
            let b = run_list("P2 beat P, contact dropped", &beat_list(), None, false, &nc);
            println!("P2 {} (the contact must not matter)", if a.2 <= BAR && b.2 <= BAR { "UNCHANGED" } else { "CHANGED" });
            let w = run_list("P3 beat P against the wrong law", &beat_list(), None, true, &po);
            println!("P3 on a seen list {} (the staked plant is on the blind lists, read from BLIND's table)", if w.2 > BAR { "CAUGHT" } else { "NOT CAUGHT" });
        }
        _ => panic!("usage: lorentz1r SEEN | BLIND | POINTS | GATES | PLANTS"),
    }
}
