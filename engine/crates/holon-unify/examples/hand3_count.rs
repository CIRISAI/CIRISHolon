//! HAND-2 note, the count under the read (`conformance/unify/HAND2_NOTE.md`): how much of each of the beat's 36 cones is left after the
//! record's read has run its history, and the logarithm of light's response those shares leave. The read's rate is NODES-READ-1's
//! (`gamma` below is copied from `holon-closure/examples/nodes_read1.rs`, unchanged); the cones' weights are HAND-1 amendment 1's.
//! The link between the two, a cone counting by the share of it that is left, is this note's and is not on the record.
//! No integral is taken and no response of light is computed.
use holon_unify::lorentz3::*;

fn gamma(phi: f64, h: f64, s: f64) -> f64 {
    let eps = (-h).exp();
    let beta = -(-h).exp_m1();
    let sig = 2.0 * (phi / 2.0).sin().powi(2); // 1 - cos(phi)
    let p0 = beta * (1.0 + eps) * s * sig;
    let a2 = 2.0 * beta + sig * (2.0 * eps + beta * s);
    let d1 = beta * beta + sig * (2.0 * eps + (2.0 + eps) * beta * s);
    let e1 = 1.0 + 2.0 * eps - sig * (2.0 * eps + beta * s);
    let g = |u: f64| ((u - a2) * u + d1) * u - p0;
    // the largest real root lambda = 1 - u, the smallest u: scan up from below it, then bisect
    let u1 = if p0 == 0.0 {
        0.0
    } else {
        let mut lo = 0.0f64;
        let mut hi = 1e-3 * p0 / d1;
        let mut guard = 0;
        while g(hi) < 0.0 && guard < 20000 {
            lo = hi;
            hi *= 1.01;
            guard += 1;
        }
        for _ in 0..200 {
            let mid = 0.5 * (lo + hi);
            if g(mid) < 0.0 { lo = mid } else { hi = mid }
        }
        0.5 * (lo + hi)
    };
    let lam = 1.0 - u1;
    let g_real = -2.0 * (-u1).ln_1p();
    // the other two roots: lambda^2 + b lambda + c0, with product eps^2 / lam
    let b = lam - e1;
    let c0 = eps * eps / lam;
    let disc = b * b - 4.0 * c0;
    let g_pair = if disc < 0.0 {
        2.0 * h + (-u1).ln_1p() // modulus squared is c0
    } else {
        let r = 0.5 * (b.abs() + disc.sqrt());
        -2.0 * r.ln()
    };
    g_real.min(g_pair)
}

fn nodes() -> Vec<[f64; 3]> {
    let pi = std::f64::consts::PI;
    let mut v = vec![[0.0; 3]];
    for a in 0..3 {
        for n in [1.0, -1.0, 2.0, -2.0] {
            let mut k = [0.0; 3];
            k[a] = n * pi / 3.0;
            v.push(k);
        }
    }
    for m in 1..8 {
        v.push([(m & 1) as f64 * pi, (m >> 1 & 1) as f64 * pi, (m >> 2 & 1) as f64 * pi]);
    }
    let th = ((5.0f64.sqrt() - 1.0) / 2.0).asin();
    for m in 0..8 {
        let e = [if m & 1 == 1 { -1.0 } else { 1.0 }, if m >> 1 & 1 == 1 { -1.0 } else { 1.0 }, if m >> 2 & 1 == 1 { -1.0 } else { 1.0 }];
        v.push([e[0] * pi / 2.0, e[1] * pi / 2.0, e[2] * pi / 2.0]);
        if e[0] * e[1] * e[2] < 0.0 {
            v.push([e[0] * th, e[1] * th, e[2] * th]);
            v.push([e[0] * (pi - th), e[1] * (pi - th), e[2] * (pi - th)]);
        }
    }
    v
}


fn main() {
    let pi = std::f64::consts::PI;
    let c0 = 1.0 / (12.0 * pi * pi);
    let beat = beat_list();
    let big_g = |k: [f64; 3]| (0..3).map(|a| 4.0 * (1.0 - k[a].cos()) + (1.0 - (2.0 * k[a]).cos())).sum::<f64>();
    let s60 = 0.75; // sin^2 60 deg, the record's read axis
    for (name, t, phi_tot, h_tot) in [("the record's standing read (Phi = 2: delta = 3 / T, h = 2 / T, T = 512)", 512.0, 3.0, 2.0), ("ten times delta", 512.0, 30.0, 2.0), ("h T = 4", 512.0, 6.0, 4.0), ("h T = 8", 512.0, 12.0, 8.0), ("h T = 16", 512.0, 24.0, 16.0)] {
        let (delta, h) = (phi_tot / t, h_tot / t);
        let (mut le, mut lb, mut wmin, mut wmax) = (0.0f64, 0.0f64, f64::INFINITY, 0.0f64);
        for k in nodes() {
            let (_, s0) = vs_of(walk_matrix(&beat, k));
            let s = if s0 > 0.0 { 1.0 } else { -1.0 };
            let mut vm = [[0.0f64; 3]; 3];
            for b in 0..3 {
                let (mut kp, mut km) = (k, k);
                kp[b] += 1e-5;
                km[b] -= 1e-5;
                let (vp, _) = vs_of(walk_matrix(&beat, kp));
                let (vn, _) = vs_of(walk_matrix(&beat, km));
                for a in 0..3 { vm[a][b] = (vp[a] - vn[a]) / 2e-5 / 3.0; }
            }
            let det = (vm[0][0] * (vm[1][1] * vm[2][2] - vm[1][2] * vm[2][1]) - vm[0][1] * (vm[1][0] * vm[2][2] - vm[1][2] * vm[2][0]) + vm[0][2] * (vm[1][0] * vm[2][1] - vm[1][1] * vm[2][0])).abs();
            let gg = |i: usize, j: usize| (0..3).map(|a| vm[a][i] * vm[a][j]).sum::<f64>();
            let e_part = s * gg(0, 0) / det;
            let b_part = s * (gg(0, 0) * gg(1, 1) - gg(0, 1) * gg(0, 1)) / det;
            let rate = gamma(delta * big_g(k), h, s60);
            let w = (-rate * t).exp();
            if big_g(k) > 1e-9 { wmin = wmin.min(w); wmax = wmax.max(w); }
            le += w * e_part;
            lb += w * b_part;
        }
        println!("{name}: share left of each of the 35 cones {:.6} to {:.6}; electric {:+.4}, magnetic {:+.4} cones; L = {:+.6}", wmin, wmax, le, lb, (le - lb) * c0);
    }
}
