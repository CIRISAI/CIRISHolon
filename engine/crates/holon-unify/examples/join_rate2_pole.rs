//! JOIN-RATE-2, amendment 4: the spike of the exchanged particle above the light cone, looked at point by point. It reads no line of the
//! stake's read.
//!   `point <G> <p> <K>`: the spikes of one cell, and the part above the cone by the program's rule, by the separate rule, and by the two
//!   rules of before the amendment.
//!   `old <G> <level> [threads]`: what the program's rule of before the amendment leaves out, over its own outer nodes, per unit `G`.
//!   `oldref <G> <order> <levels> [threads]`: the same for the separate rule of before the amendment, over its own.
//!   `form`: points on, beside and away from the spikes, as exact binary numbers, with the new form's value and the weight a difference there has
//!   in the cell's part, for `spike_form.gp`.
use holon_unify::join_rate2::{adapt, fe_point_flt, gauss_legendre, htl_poles, tanh_sinh, w6, FeFault};
use holon_unify::join_rate2_cone::{above, fe_cone, range, spikes};
use holon_unify::join_rate2_gl::{above_gl, nodes, Rule};
use std::f64::consts::PI;
fn flat(g: f64, p: f64, k: f64, k0: f64) -> f64 {
    let v = fe_point_flt(g, 1.0, p, k, k0, &FeFault::default());
    if v.is_finite() { v } else { 0.0 }
}
/// The part above the cone as amendment 1's rule takes it, in `k0`, the mean of the two signs of `s`.
fn old_above(g: f64, p: f64, k: f64) -> f64 {
    let (a, b) = range(p, k);
    let at = |s: f64, k0: f64| {
        let v = fe_point_flt(g, s, p, k, k0, &FeFault::default());
        if v.is_finite() { v } else { 0.0 }
    };
    0.5 * (adapt(&mut |k0| at(1.0, k0), k + a, k + b, 1e-14, 1e-7, 40) - adapt(&mut |k0| at(-1.0, k0), -k - b, -k - a, 1e-14, 1e-7, 40))
}
/// The same as the separate rule takes it: `nested_gl`'s panels in `k0`, cut at the HTL quasiparticles' energies.
fn old_above_gl(g: f64, p: f64, k: f64, r: &Rule, gl: &(Vec<f64>, Vec<f64>)) -> f64 {
    let (a, b) = range(p, k);
    let (x, y) = htl_poles(g, k);
    let cuts: Vec<f64> = [x, y].into_iter().flatten().collect();
    nodes(k + a, k + b, &cuts, r, gl).iter().map(|&(k0, w)| w * flat(g, p, k, k0)).sum()
}
/// `2 int dp w(p) int K dK [new - old](p, K) / (32 pi^4 G)` over the nodes given, and the new part itself.
fn sum(g: f64, pn: &[(f64, f64)], kn: &(dyn Fn(f64) -> Vec<(f64, f64)> + Sync), cell: &(dyn Fn(f64, f64) -> (f64, f64) + Sync), threads: usize) -> (f64, f64) {
    let parts: Vec<(f64, f64)> = std::thread::scope(|sc| {
        let hs: Vec<_> = pn.chunks(pn.len().div_ceil(threads)).map(|ch| {
            sc.spawn(move || {
                ch.iter().fold((0.0, 0.0), |t, &(p, wp)| {
                    kn(p).into_iter().fold(t, |t, (k, wk)| {
                        let ((x, y), c) = (cell(p, k), wp * w6(p) * wk * k);
                        (t.0 + c * (x - y), t.1 + c * x)
                    })
                })
            })
        }).collect();
        hs.into_iter().map(|h| h.join().unwrap()).collect()
    });
    let c = 2.0 / (32.0 * PI.powi(4) * g);
    (c * parts.iter().map(|t| t.0).sum::<f64>(), c * parts.iter().map(|t| t.1).sum::<f64>())
}
/// A number as `mantissa exponent`, exactly.
fn bits(x: f64) -> String {
    if x == 0.0 {
        return "0 0".into();
    }
    let (b, s) = (x.to_bits(), if x < 0.0 { "-" } else { "" });
    let (e, m) = (((b >> 52) & 0x7ff) as i64, b & ((1 << 52) - 1));
    if e == 0 { format!("{s}{m} -1074") } else { format!("{s}{} {}", m | (1 << 52), e - 1075) }
}
fn main() {
    let a: Vec<String> = std::env::args().collect();
    let num = |i: usize| a[i].parse::<f64>().unwrap();
    let whole = |i: usize, d: usize| a.get(i).map_or(d, |s| s.parse().unwrap());
    let flt = FeFault::default();
    match a[1].as_str() {
        "point" => {
            let (g, p, k) = (num(2), num(3), num(4));
            let r = Rule { order: 16, levels: 10 };
            println!("G = {g:e}, p = {p}, K = {k}: spikes (distance above the cone, half-width) {}", spikes(g, p, k, &flt).iter().map(|s| format!("({:.6e}, {:.3e})", s.0, s.1)).collect::<Vec<_>>().join(" "));
            println!("  the program {:.10e}   the separate rule {:.10e}", above(g, p, k, &flt), above_gl(g, p, k, &flt, &r));
            println!("  before the amendment: the program {:.10e}   the separate rule {:.10e}", old_above(g, p, k), old_above_gl(g, p, k, &r, &gauss_legendre(16)));
        }
        "old" => {
            let (g, level) = (num(2), whole(3, 4) as u32);
            let t = std::time::Instant::now();
            let pn: Vec<_> = [0.0, 0.5, 2.0, 6.0, 30.0].windows(2).flat_map(|w| tanh_sinh(w[0], w[1], level)).collect();
            let kn = |p: f64| {
                let mut c = vec![0.0, 40.0, 1.0, 4.0];
                c.extend([p, 2.0 * p].into_iter().filter(|&x| x > 0.0 && x < 40.0));
                c.sort_by(|x, y| x.partial_cmp(y).unwrap());
                c.dedup_by(|x, y| (*x - *y).abs() < 1e-12);
                c.windows(2).flat_map(|w| tanh_sinh(w[0], w[1], level)).collect::<Vec<_>>()
            };
            let (miss, whole_part) = sum(g, &pn, &kn, &|p, k| (above(g, p, k, &flt), old_above(g, p, k)), whole(4, 2));
            println!("G = {g:e}, the program's outer nodes, level {level}: above the cone {whole_part:.10e}; its rule of before leaves out {miss:.6e}; {:.0} s", t.elapsed().as_secs_f64());
        }
        "oldref" => {
            let g = num(2);
            let r = Rule { order: whole(3, 12), levels: whole(4, 8) };
            let gl = gauss_legendre(r.order);
            let t = std::time::Instant::now();
            let pn = nodes(0.0, 30.0, &[0.5, 2.0, 6.0], &r, &gl);
            let kn = |p: f64| nodes(0.0, 40.0, &[p, 2.0 * p, 1.0, 4.0], &r, &gl);
            let (miss, whole_part) = sum(g, &pn, &kn, &|p, k| (above_gl(g, p, k, &flt, &r), old_above_gl(g, p, k, &r, &gl)), whole(5, 2));
            println!("G = {g:e}, the separate rule's outer nodes, ({}, {}): above the cone {whole_part:.10e}; its rule of before leaves out {miss:.6e}; {:.0} s", r.order, r.levels, t.elapsed().as_secs_f64());
        }
        "form" => {
            let modes = [("none", flt), ("half", FeFault { half: true, ..flt }), ("no_i0", FeFault { no_i0: true, ..flt }), ("no_sh", FeFault { no_sh: true, ..flt })];
            for g in [1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 0.2, 1.0, 3.0] {
                for (i, (p, k)) in [(1.0, 1.5), (0.3, 0.31), (1e-2, 0.7), (4.0, 3.9), (2.5, 9.0), (0.02, 0.021), (8.0, 8.1), (0.3, 1e-2), (2e-3, 0.05)].into_iter().enumerate() {
                    let (name, flt) = &modes[if i == 0 { 0 } else { i % 4 }];
                    let (a, b) = range(p, k);
                    let mut us: Vec<f64> = [1e-12, 1e-6, 1e-2, 0.3, 0.999].iter().map(|z| a + z * (b - a)).collect();
                    let sp = spikes(g, p, k, flt);
                    for &(w, h) in &sp {
                        us.extend([-30.0, -3.0, -1.0, -0.3, 0.0, 0.3, 1.0, 3.0, 30.0].iter().map(|t| w + t * h));
                    }
                    let part = above(g, p, k, flt).abs();
                    for u in us.into_iter().filter(|&u| u > a && u < b) {
                        // the stretch of `u` the point stands for, over the cell's part
                        let weight = sp.iter().map(|&(w, h)| (u - w).abs() + h).fold(u, f64::min) / part;
                        println!("{name} {} {} {} {} {} {weight:e}", bits(g), bits(p), bits(k), bits(u), bits(fe_cone(g, p, k, u, flt).0));
                    }
                }
            }
        }
        _ => panic!("usage: join_rate2_pole point <G> <p> <K> | old <G> <level> [threads] | oldref <G> <order> <levels> [threads] | form"),
    }
}
