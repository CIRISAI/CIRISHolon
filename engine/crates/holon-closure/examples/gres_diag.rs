//! Diagnostic for G-RES (DRIFT-2 amendment 4): is the per-sub-step one-beat ramp's first-order law the Floquet sum,
//! and does truncating it at |m| <= 3 matter? Reads nothing staked.
use holon_closure::drift::*;
use holon_closure::drift2::ramp::*;
use std::f64::consts::PI;
fn ff(k: [f64; 3], a: usize, mmax: i32) -> f64 {
    let gap = gap_of(k);
    let ms: Vec<i32> = (-mmax..=mmax).collect();
    let hs = floquet_harmonics(k, a, &ms);
    let mut s = (0.0, 0.0);
    for (m, am) in hs {
        let w = gap + 2.0 * PI * m as f64;
        let x = w / 2.0;
        s = cadd(s, cmul(am, ((x.cos()) * sinc(x), (x.sin()) * sinc(x))));
    }
    cnorm2(s)
}
fn main() {
    for (k, kappa) in longwave_patterns() {
        for a in 0..3 {
            if k[a].abs() < 1e-9 { continue; }
            let mut line = format!("kappa {:.2} k ({:.3},{:.3},{:.3}) axis {}:", kappa, k[0], k[1], k[2], a + 1);
            for &eps in &[0.0125, 1e-4] {
                let r0 = ramp_r(k, a, Shape::Lin, 0.0, eps);
                let rs = ramp_r_substep(k, a, eps, 1.0);
                line += &format!(" eps {:e}: Rsub/R0 {:.6}", eps, rs / r0);
            }
            for &mm in &[3, 7, 15, 60] { line += &format!(" ff(|m|<={}) {:.6}", mm, ff(k, a, mm)); }
            println!("{line}");
        }
    }
}
