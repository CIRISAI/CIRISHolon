//! Exploration for LORENTZ-1R: the `ln mu` coefficients of `A`, `B_j` and `delta_j = A - B_j` at the origin, image by image, for the
//! single frame and beat P, from the instrument's own points in double precision (`mu << s << 1`, two radii, extrapolated).
use holon_unify::lorentz::{gauss_legendre, Closing, C, M2};
use holon_unify::lorentz3::{beat_list, frame_list, sig_diff_point, sigma_total_l_opt, vs_of, walk_matrix, PlantOpts, Sub};
use std::f64::consts::PI;

fn coeffs(list: &[Sub], sh: [f64; 3], s: f64, mu: f64) -> [f64; 4] {
    let (x, w) = gauss_legendre(16);
    let nph = 32;
    let nf = list.iter().map(|q| q.frame).max().unwrap() as f64 + 1.0;
    let zb1 = (-nf * mu).exp() - 1.0;
    let zb = (-nf * 0.6 * mu).exp();
    let po = PlantOpts::default();
    let unit = 1.0 / (16.0 * PI * PI);
    let mut out = [0.0f64; 4];
    for i in 0..16 {
        let st = (1.0 - x[i] * x[i]).sqrt();
        for k in 0..nph {
            let ph = 2.0 * PI * (k as f64 + 0.37) / nph as f64;
            let l = [s * st * ph.cos(), s * st * ph.sin(), s * x[i]];
            let wt = w[i] * 2.0 * PI / nph as f64 * s * s * s / (8.0 * PI * PI * PI) / unit;
            let (dr, _) = sig_diff_point(list, mu, 1.0, l, &[sh]);
            out[0] += wt * dr / zb1;
            let ls = [l[0] + sh[0], l[1] + sh[1], l[2] + sh[2]];
            for j in 0..3 {
                let mut p = [0.0; 3];
                p[j] = 0.8 * mu;
                let m = [-p[0], -p[1], -p[2]];
                let cp = M2::sigma(j).mul(sigma_total_l_opt(list, zb, p, 1.0, Closing::Inside, ls, &po)).tr();
                let cm = M2::sigma(j).mul(sigma_total_l_opt(list, zb, m, 1.0, Closing::Inside, ls, &po)).tr();
                let (v, _) = vs_of(walk_matrix(list, p));
                let b = C::I * (cp - cm) * C::new(0.25 / v[j], 0.0);
                out[1 + j] -= wt * b.re;
            }
        }
    }
    out
}

fn main() {
    let mu = 1e-7;
    for (name, list) in [("single frame", frame_list()), ("beat P", beat_list())] {
        println!("== {name}: coefficients of ln mu at the origin, units of 1/(16 pi^2):  A | B_0 B_1 B_2 | delta_0 delta_1 delta_2");
        let mut mean = [0.0f64; 4];
        for e in 0..8usize {
            let sh = [2.0 * PI * (e & 1) as f64, 2.0 * PI * ((e >> 1) & 1) as f64, 2.0 * PI * ((e >> 2) & 1) as f64];
            let c1 = coeffs(&list, sh, 2e-3, mu);
            let c2 = coeffs(&list, sh, 1e-3, mu);
            let c: Vec<f64> = (0..4).map(|n| 2.0 * c2[n] - c1[n]).collect();
            for n in 0..4 {
                mean[n] += c[n] / 8.0;
            }
            println!("image ({},{},{})  {:+.4} | {:+.4} {:+.4} {:+.4} | {:+.4} {:+.4} {:+.4}", e & 1, (e >> 1) & 1, (e >> 2) & 1, c[0], c[1], c[2], c[3], c[0] - c[1], c[0] - c[2], c[0] - c[3]);
        }
        println!("mean of eight   {:+.4} | {:+.4} {:+.4} {:+.4} | {:+.4} {:+.4} {:+.4}", mean[0], mean[1], mean[2], mean[3], mean[0] - mean[1], mean[0] - mean[2], mean[0] - mean[3]);
    }
}
