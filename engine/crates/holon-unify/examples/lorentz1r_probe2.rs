//! Exploration for LORENTZ-1R: the `ln mu` coefficient of `A` at the origin, image by image, for the single frame, three equal
//! frames as a beat, and beat P, from the instrument's own point in double precision (`mu << s << 1`, two radii, extrapolated).
use holon_unify::lorentz::gauss_legendre;
use holon_unify::lorentz3::{beat_list, frame_list, sig_diff_point, triple_list, Sub};
use std::f64::consts::PI;

fn coeff(list: &[Sub], sh: [f64; 3], s: f64, mu: f64) -> (f64, f64) {
    let (x, w) = gauss_legendre(16);
    let nph = 32;
    let nf = list.iter().map(|q| q.frame).max().unwrap() as f64 + 1.0;
    let zb1 = (-nf * mu).exp() - 1.0;
    let (mut re, mut im) = (0.0, 0.0);
    for i in 0..16 {
        let st = (1.0 - x[i] * x[i]).sqrt();
        for k in 0..nph {
            let ph = 2.0 * PI * (k as f64 + 0.37) / nph as f64;
            let l = [s * st * ph.cos(), s * st * ph.sin(), s * x[i]];
            let (dr, di) = sig_diff_point(list, mu, 1.0, l, &[sh]);
            let wt = w[i] * 2.0 * PI / nph as f64 * s * s * s / zb1;
            re += wt * dr;
            im += wt * di;
        }
    }
    let unit = 1.0 / (16.0 * PI * PI);
    (re / (8.0 * PI * PI * PI) / unit, im / (8.0 * PI * PI * PI) / unit)
}

fn main() {
    let mu = 1e-7;
    for (name, list) in [("single frame", frame_list()), ("three equal frames", triple_list()), ("beat P", beat_list())] {
        println!("== {name}: coefficient of ln mu in A at the origin, units of 1/(16 pi^2)");
        let mut mean = 0.0;
        for e in 0..8usize {
            let sh = [2.0 * PI * (e & 1) as f64, 2.0 * PI * ((e >> 1) & 1) as f64, 2.0 * PI * ((e >> 2) & 1) as f64];
            let (a1, i1) = coeff(&list, sh, 2e-3, mu);
            let (a2, i2) = coeff(&list, sh, 1e-3, mu);
            let a0 = 2.0 * a2 - a1;
            mean += a0 / 8.0;
            println!("image ({},{},{})  s=2e-3 {:+.5}  s=1e-3 {:+.5}  extrapolated {:+.5}   (im {:.1e})", e & 1, (e >> 1) & 1, (e >> 2) & 1, a1, a2, a0, i1.abs().max(i2.abs()));
        }
        println!("mean of the eight: {:+.5}", mean);
    }
}
