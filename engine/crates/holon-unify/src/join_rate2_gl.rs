//! JOIN-RATE-2's referee quadrature (amendment 2): an independent evaluation of the instrument's three nested integrals
//! by composite Gauss-Legendre rules on panels graded geometrically toward every breakpoint (`p` cuts, `K` cuts, the light
//! cone `k0 = +-K`, the `k0` interval ends, and in the fermion-exchange integral the HTL quasiparticle energies). Separate
//! code from the instrument's tanh-sinh and adaptive Gauss-Kronrod rules; only the integrands are shared.
use crate::join_rate2::{fe_point_flt, gauss_legendre, htl_poles, w6, FeFault};
use crate::join_rate2_cone::{fe_cone, range};
use std::f64::consts::PI;

/// The rule: Gauss-Legendre `order` points on each panel, `levels` geometric panels (ratio `0.15`) toward each end of
/// every segment between breakpoints.
#[derive(Clone, Copy, Debug)]
pub struct Rule {
    pub order: usize,
    pub levels: usize,
}

/// Panels of `[a, b]` graded toward both ends.
fn panels(a: f64, b: f64, levels: usize) -> Vec<(f64, f64)> {
    let mid = 0.5 * (a + b);
    let mut v = vec![];
    // toward a: a + (mid - a) * 0.15^j
    let mut edges_a = vec![mid];
    let mut x = 1.0;
    for _ in 0..levels {
        x *= 0.15;
        edges_a.push(a + (mid - a) * x);
    }
    edges_a.push(a);
    edges_a.reverse();
    for w in edges_a.windows(2) {
        if w[1] > w[0] {
            v.push((w[0], w[1]));
        }
    }
    let mut edges_b = vec![mid];
    let mut y = 1.0;
    for _ in 0..levels {
        y *= 0.15;
        edges_b.push(b - (b - mid) * y);
    }
    edges_b.push(b);
    for w in edges_b.windows(2) {
        if w[1] > w[0] {
            v.push((w[0], w[1]));
        }
    }
    v
}
/// Nodes and weights over `[a, b]` split at `cuts`, each segment graded.
pub fn nodes(a: f64, b: f64, cuts: &[f64], r: &Rule, gl: &(Vec<f64>, Vec<f64>)) -> Vec<(f64, f64)> {
    let mut pts = vec![a, b];
    for &c in cuts {
        if c > a && c < b {
            pts.push(c);
        }
    }
    pts.sort_by(|x, y| x.partial_cmp(y).unwrap());
    pts.dedup_by(|x, y| (*x - *y).abs() <= 1e-13 * (1.0 + x.abs()));
    let mut out = vec![];
    for seg in pts.windows(2) {
        for (pa, pb) in panels(seg[0], seg[1], r.levels) {
            let (h, m) = (0.5 * (pb - pa), 0.5 * (pa + pb));
            for (xi, wi) in gl.0.iter().zip(gl.1.iter()) {
                out.push((m + h * xi, wi * h));
            }
        }
    }
    out
}

/// The referee's version of the instrument's `nested`: the same variables, cuts and normalisation,
/// `sum_s s / (32 pi^4) int dp w(s p) int K dK int dk0 F`, with `poles_g` the coupling whose HTL quasiparticle energies
/// are added as `k0` breakpoints (`None` for the Higgs exchange).
pub fn nested_gl(centre_sign: f64, f: &(dyn Fn(f64, f64, f64, f64) -> f64 + Sync), r: Rule, poles_g: Option<f64>, threads: usize) -> f64 {
    let gl = gauss_legendre(r.order);
    let mut tot = 0.0;
    for &s in &[1.0f64, -1.0] {
        let pn = nodes(0.0, 30.0, &[0.5, 2.0, 6.0], &r, &gl);
        let per = |p: f64| -> f64 {
            let kn = nodes(0.0, 40.0, &[p, 2.0 * p, 1.0, 4.0], &r, &gl);
            let kc = centre_sign * s * p;
            let mut sum = 0.0;
            for (kk, wk) in kn {
                let lo = (kk - p).abs();
                let mut cuts = vec![kk, -kk];
                if let Some(g) = poles_g {
                    let (wp, wm) = htl_poles(g, kk);
                    for w in [wp, wm].into_iter().flatten() {
                        cuts.push(w);
                        cuts.push(-w);
                    }
                }
                let mut a = 0.0;
                for (lo_i, hi_i) in [(kc - kk - p, kc - lo), (kc + lo, kc + kk + p)] {
                    if hi_i <= lo_i {
                        continue;
                    }
                    for (k0, w0) in nodes(lo_i, hi_i, &cuts, &r, &gl) {
                        let v = f(s, p, kk, k0);
                        if v.is_finite() {
                            a += w0 * v;
                        }
                    }
                }
                sum += wk * kk * a;
            }
            w6(s * p) * sum
        };
        let chunk = (pn.len() + threads - 1) / threads.max(1);
        let parts: Vec<f64> = std::thread::scope(|sc| {
            let hs: Vec<_> = pn.chunks(chunk.max(1)).map(|ch| sc.spawn(move || ch.iter().map(|&(p, wp)| wp * per(p)).collect::<Vec<f64>>())).collect();
            hs.into_iter().flat_map(|h| h.join().unwrap()).collect()
        });
        tot += s * parts.iter().sum::<f64>() / (32.0 * PI.powi(4));
    }
    tot
}

// ---- amendment 4: the fermion exchange with the part above the light cone in the distance from the cone

/// The HTL quasiparticles' distances above the cone at `K` (GGS Eq. 53), each where its dispersion relation changes sign, by bisection in
/// `ln u`: `k0 - K = h0 - hs` for the particle and `k0 + K = h0 + hs` for the plasmino.
fn poles_above(g: f64, k: f64) -> [f64; 2] {
    let q = g / (32.0 * k);
    let l = |u: f64| ((2.0 * k + u) / u).ln();
    let f: [&dyn Fn(f64) -> f64; 2] = [&|u| u - q * (2.0 - u / k * l(u)), &|u| 2.0 * k + u - q * ((2.0 + u / k) * l(u) - 2.0)];
    f.map(|f| {
        let (mut a, mut b) = (2.0 * k * (-40.0f64).exp().min(q / k * 1e-6), 4.0 * (k + g.sqrt()));
        for _ in 0..400 {
            let m = (a * b).sqrt();
            if f(m) < 0.0 { a = m } else { b = m }
        }
        (a * b).sqrt()
    })
}
/// The referee's rule above the cone: Gauss-Legendre panels of ratio `0.15` toward the cone (`levels` of them) and toward each quasiparticle,
/// as many there as bring the last one under a quarter of the spike's half-width.
pub fn above_gl(g: f64, p: f64, k: f64, flt: &FeFault, r: &Rule) -> f64 {
    let gl = gauss_legendre(r.order);
    let (a, b) = range(p, k);
    let mut e = vec![a, b];
    let mut toward = |c: f64, least: f64| {
        let mut d = b;
        while d > least {
            d *= 0.15;
            e.push(c + d);
            e.push(c - d);
        }
        e.push(c);
    };
    toward(a, b * 0.15f64.powi(r.levels as i32));
    toward(0.0, b * 0.15f64.powi(r.levels as i32));
    for w in poles_above(g, k) {
        let d = 1e-4 * w;
        let (x1, x0) = (fe_cone(g, p, k, w + d, flt).1, fe_cone(g, p, k, w - d, flt).1);
        let h = (fe_cone(g, p, k, w, flt).2 * 2.0 * d / (x1 - x0)).abs();
        toward(w, (0.25 * h).max(1e-15 * w));
    }
    e.retain(|&x| (a..=b).contains(&x));
    e.sort_by(|x, y| x.partial_cmp(y).unwrap());
    e.dedup();
    let mut s = 0.0;
    for q in e.windows(2) {
        let (m, h) = (0.5 * (q[0] + q[1]), 0.5 * (q[1] - q[0]));
        for (x, w) in gl.0.iter().zip(gl.1.iter()) {
            let v = fe_cone(g, p, k, m + h * x, flt).0;
            if v.is_finite() {
                s += w * h * v;
            }
        }
    }
    s
}
/// The referee's fermion exchange: `nested_gl`'s outer rule and its panels below the cone at both signs of `s`, and `above_gl` above it. With
/// `htl_only` nothing stands above the cone.
pub fn fe_gl(g: f64, flt: &FeFault, r: Rule, threads: usize) -> f64 {
    let gl = gauss_legendre(r.order);
    let pn = nodes(0.0, 30.0, &[0.5, 2.0, 6.0], &r, &gl);
    let per = |p: f64| -> f64 {
        let mut sum = 0.0;
        for (kk, wk) in nodes(0.0, 40.0, &[p, 2.0 * p, 1.0, 4.0], &r, &gl) {
            let lo = (kk - p).abs();
            let mut a = 0.0;
            // below the cone: k0 in (-K, p - |K - p|) at s = +1, its mirror at s = -1
            for (s, x, y) in [(1.0, -kk, p - lo), (-1.0, lo - p, kk)] {
                for (k0, w0) in nodes(x, y, &[], &r, &gl) {
                    let v = fe_point_flt(g, s, p, kk, k0, flt);
                    if v.is_finite() {
                        a += s * w0 * v;
                    }
                }
            }
            if !flt.htl_only {
                a += 2.0 * above_gl(g, p, kk, flt, &r);
            }
            sum += wk * kk * a;
        }
        w6(p) * sum
    };
    let chunk = pn.len().div_ceil(threads.max(1));
    let parts: Vec<f64> = std::thread::scope(|sc| {
        let per = &per;
        let hs: Vec<_> = pn.chunks(chunk.max(1)).map(|ch| sc.spawn(move || ch.iter().map(|&(p, wp)| wp * per(p)).collect::<Vec<f64>>())).collect();
        hs.into_iter().flat_map(|h| h.join().unwrap()).collect()
    });
    parts.iter().sum::<f64>() / (32.0 * PI.powi(4))
}
