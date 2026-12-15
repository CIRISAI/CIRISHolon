//! JOIN-RATE-2's referee quadrature (amendment 2): an independent evaluation of the instrument's three nested integrals
//! by composite Gauss-Legendre rules on panels graded geometrically toward every breakpoint (`p` cuts, `K` cuts, the light
//! cone `k0 = +-K`, the `k0` interval ends, and in the fermion-exchange integral the HTL quasiparticle energies). Separate
//! code from the instrument's tanh-sinh and adaptive Gauss-Kronrod rules; only the integrands are shared.
use crate::join_rate2::{gauss_legendre, htl_poles, w6};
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
