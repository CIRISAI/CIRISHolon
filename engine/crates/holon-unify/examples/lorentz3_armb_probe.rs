//! LORENTZ-3 arm B probe: is the beat-clock photon phase `w_P(l) = 2 omega_P(l/2)` periodic over the zone `[-pi, pi]^3`,
//! and where does its denominator `sin(w_P/2) = sin(omega_P(l/2))` vanish.
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

fn main() {
    let list = beat_list();
    let pts = [[0.3, -0.7, 1.1], [1.9, 0.4, -2.2], [-2.6, 2.9, 0.8]];
    for l in pts {
        let w0 = 2.0 * omega_of(walk_matrix(&list, [l[0] / 2.0, l[1] / 2.0, l[2] / 2.0]));
        for a in 0..3 {
            let mut m = l;
            m[a] += 2.0 * PI;
            let w1 = 2.0 * omega_of(walk_matrix(&list, [m[0] / 2.0, m[1] / 2.0, m[2] / 2.0]));
            println!("l=({:.1},{:.1},{:.1}) axis {} w_P={:.6} shifted by 2pi: {:.6} cos diff {:.3e}", l[0], l[1], l[2], a, w0, w1, (w0.cos() - w1.cos()).abs());
        }
    }
    let n = 200usize;
    let h = 2.0 * PI / n as f64;
    let (mut lo, mut hi, mut at_lo, mut at_hi) = (f64::MAX, 0.0f64, [0.0; 3], [0.0; 3]);
    let mut small = 0u64;
    for i in 0..n {
        for j in 0..n {
            for q in 0..n {
                let l = [-PI + (i as f64 + 0.5) * h, -PI + (j as f64 + 0.5) * h, -PI + (q as f64 + 0.5) * h];
                let om = omega_of(walk_matrix(&list, [l[0] / 2.0, l[1] / 2.0, l[2] / 2.0]));
                if om < lo {
                    lo = om;
                    at_lo = l;
                }
                if om > hi {
                    hi = om;
                    at_hi = l;
                }
                if om.sin() < 0.05 {
                    small += 1;
                }
            }
        }
    }
    println!("omega_P(l/2) over the zone: min {:.5} at ({:.3},{:.3},{:.3}), max {:.5} (pi - max = {:.3e}) at ({:.3},{:.3},{:.3})", lo, at_lo[0], at_lo[1], at_lo[2], hi, PI - hi, at_hi[0], at_hi[1], at_hi[2]);
    println!("fraction of the zone with sin(omega_P(l/2)) < 0.05: {:.6}", small as f64 / (n * n * n) as f64);
}
