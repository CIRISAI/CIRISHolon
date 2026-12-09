//! HAND-1, amendment 1 (`conformance/unify/HAND1_AMEND1.md`): the logarithms of light's static response on the beat, from the 36 nodes.
//! Near a node the list's matrix is `+-(1 - i sigma.(J dk))`; with the per-frame velocity matrix `V = J / N_f`, `G = V^T V` and the
//! node's sign `s` (`+1` at `U = +1`, `-1` at `U = -1`, where the filled band is the cone's upper half), the coefficient of `ln(1/q)` is
//! `c_E(j) = sum s G_jj / (12 pi^2 |det V|)` in `Z_E^(j)` and `c_B(j, a) = sum s (G_jj G_aa - G_ja^2) / (12 pi^2 |det V|)` in `Z_B` for
//! the link `A_a` at `q e_j`. No integral is taken and no value of `Z_E`, `Z_B` or `delta_gamma` is computed.
use holon_unify::lorentz3::*;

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
    let c0 = 1.0 / (12.0 * std::f64::consts::PI.powi(2));
    for (name, list) in [("frame", frame_list()), ("beat", beat_list())] {
        let nf = frame_count(&list) as f64;
        let pts: Vec<[f64; 3]> = if name == "frame" {
            (0..8).map(|m| [(m & 1) as f64, (m >> 1 & 1) as f64, (m >> 2 & 1) as f64].map(|x| x * std::f64::consts::PI)).collect()
        } else {
            nodes()
        };
        let (mut ce, mut cb, mut worst, mut mindet) = ([0.0f64; 3], [[0.0f64; 3]; 3], 0.0f64, f64::INFINITY);
        let (mut plus, mut minus) = (0, 0);
        for k in &pts {
            let (v0, s0) = vs_of(walk_matrix(&list, *k));
            worst = worst.max(v0.iter().map(|x| x.abs()).fold(0.0, f64::max));
            let s = if s0 > 0.0 { 1.0 } else { -1.0 };
            if s > 0.0 { plus += 1 } else { minus += 1 }
            let h = 1e-5;
            let mut vm = [[0.0f64; 3]; 3]; // vm[a][b] = d v_a / d k_b, per frame
            for b in 0..3 {
                let (mut kp, mut km) = (*k, *k);
                kp[b] += h;
                km[b] -= h;
                let (vp, _) = vs_of(walk_matrix(&list, kp));
                let (vn, _) = vs_of(walk_matrix(&list, km));
                for a in 0..3 {
                    vm[a][b] = (vp[a] - vn[a]) / (2.0 * h) / nf;
                }
            }
            let det = (vm[0][0] * (vm[1][1] * vm[2][2] - vm[1][2] * vm[2][1]) - vm[0][1] * (vm[1][0] * vm[2][2] - vm[1][2] * vm[2][0])
                + vm[0][2] * (vm[1][0] * vm[2][1] - vm[1][1] * vm[2][0]))
                .abs();
            mindet = mindet.min(det);
            let g = |i: usize, j: usize| (0..3).map(|a| vm[a][i] * vm[a][j]).sum::<f64>();
            if name == "beat" {
                let tr = g(0, 0) + g(1, 1) + g(2, 2);
                let b: f64 = (0..3).map(|j| g(j, j) * g((j + 1) % 3, (j + 1) % 3) - g(j, (j + 1) % 3).powi(2)).sum();
                println!("  node ({:+.4}, {:+.4}, {:+.4}) pi  U = {:+.0}  |det V| = {:.6}  tr G = {:.6}  E part {:+.4}  B part {:+.4}",
                    k[0] / std::f64::consts::PI, k[1] / std::f64::consts::PI, k[2] / std::f64::consts::PI, s, det, tr, s * tr / det / 3.0, s * b / det / 3.0);
            }
            for j in 0..3 {
                ce[j] += s * g(j, j) / det;
                for a in 0..3 {
                    if a != j {
                        cb[j][a] += s * (g(j, j) * g(a, a) - g(j, a) * g(j, a)) / det;
                    }
                }
            }
        }
        println!("{name}: {} nodes ({plus} at U = +1, {minus} at U = -1), largest |v| at a node {:.1e}, smallest |det V| {:.4}", pts.len(), worst, mindet);
        println!("  c_E(j) x 12 pi^2, j = 0, 1, 2: {:.6} {:.6} {:.6}", ce[0], ce[1], ce[2]);
        for j in 0..3 {
            let (a1, a2) = ((j + 1) % 3, (j + 2) % 3);
            println!("  q along {j}: c_B x 12 pi^2 for A_{a1}: {:.6}, for A_{a2}: {:.6};  L(j; a) = c_E(a) - c_B(j, a): {:.6e} and {:.6e}",
                cb[j][a1], cb[j][a2], (ce[a1] - cb[j][a1]) * c0, (ce[a2] - cb[j][a2]) * c0);
        }
    }
}
