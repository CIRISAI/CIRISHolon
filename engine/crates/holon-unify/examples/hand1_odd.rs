//! HAND-1 amendment 3: theorem T1 on three equal frames, pointwise. `U(k + pi e_2) = -U(k)` for the frame and for its cube, so the
//! integrand of `E2` at `k + pi e_2` is minus its value at `k`. Checked at 4,096 fixed points for each field and each of the 6 `q`,
//! on `triple_list` (must hold), `frame_list` (must hold) and `control_list` (plant P-H1: must not). No integral is taken.
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

fn main() {
    let none = PolPlant::default();
    let mut red = 0;
    for (name, list, want_odd) in [("triple_list", triple_list(), true), ("frame_list", frame_list(), true), ("control_list (P-H1)", control_list(), false)] {
        let mut s: u64 = 0x9E3779B97F4A7C15;
        let mut nxt = || { s = s.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407); ((s >> 11) as f64) / ((1u64 << 53) as f64) };
        let mut worst = 0.0f64;
        for _ in 0..4096 {
            let k = [(2.0 * nxt() - 1.0) * PI, (2.0 * nxt() - 1.0) * PI, (2.0 * nxt() - 1.0) * PI];
            let ks = [k[0], k[1], k[2] + PI];
            let j = (nxt() * 3.0) as usize % 3;
            let q = [0.4, 0.2, 0.1, 0.05, 0.025, 0.0125][(nxt() * 6.0) as usize % 6];
            let mut qv = [0.0; 3];
            qv[j] = q;
            for f in [FieldL::Phi, FieldL::A(0), FieldL::A(1), FieldL::A(2)] {
                if f == FieldL::A(j) { continue; }
                let (a, b) = (pol_integrand_l(&list, f, qv, k, &none), pol_integrand_l(&list, f, qv, ks, &none));
                worst = worst.max((a[0] + b[0]).abs() / (1.0 + a[0].abs()));
            }
        }
        let odd = worst <= 1e-12;
        println!("{name}: largest |f(k) + f(k + pi e_2)| / (1 + |f(k)|) over 4,096 points = {:.3e}  {}", worst,
            if odd == want_odd { if want_odd { "ok" } else { "caught" } } else { red += 1; "RED" });
    }
    std::process::exit(if red == 0 { 0 } else { 1 });
}
