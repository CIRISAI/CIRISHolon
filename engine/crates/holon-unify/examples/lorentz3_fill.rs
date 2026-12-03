//! LORENTZ-3 diagnostic (campaign 108): where the beat's two bands approach quasi-energy pi, and how much of the zone the
//! frame-referred filling differs from the beat matrix's lower band. `lorentz3_fill <list> <n>` on an n^3 midpoint grid.
use holon_unify::lorentz3::*;
use std::f64::consts::PI;

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let list = match a[1].as_str() {
        "frame" => frame_list(),
        "beat" => beat_list(),
        "triple" => triple_list(),
        "rev" => beat_rev_list(),
        "control" => control_list(),
        _ => panic!("list"),
    };
    let n: usize = a[2].parse().unwrap();
    let h = 2.0 * PI / n as f64;
    let (mut min_gap, mut at) = (f64::MAX, [0.0; 3]);
    let mut hist = [0u64; 10];
    let (mut swapped, mut mixed) = (0u64, 0u64);
    let mut score_hist = [0u64; 12];
    for i in 0..n {
        for j in 0..n {
            for l in 0..n {
                let k = [-PI + (i as f64 + 0.5) * h, -PI + (j as f64 + 0.5) * h, -PI + (l as f64 + 0.5) * h];
                let om = omega_of(walk_matrix(&list, k));
                let g = PI - om;
                if g < min_gap {
                    min_gap = g;
                    at = k;
                }
                hist[((om / PI) * 10.0).min(9.0) as usize] += 1;
                let sc = fill_score(&list, k);
                let nb = frame_blocks(&list).len() as f64;
                score_hist[((sc / nb) * 12.0).min(11.0) as usize] += 1;
                if sc < 0.5 * nb {
                    swapped += 1;
                }
                if (sc / nb - 0.5).abs() < 0.25 {
                    mixed += 1;
                }
            }
        }
    }
    let t = (n * n * n) as f64;
    println!("list={} n={} min(pi - Omega)={:.6e} at k=({:.4},{:.4},{:.4})", a[1], n, min_gap, at[0], at[1], at[2]);
    println!("Omega/pi histogram (tenths): {:?}", hist.map(|c| (c as f64 / t * 1e4).round() / 1e4));
    println!("score/nb histogram (twelfths): {:?}", score_hist.map(|c| (c as f64 / t * 1e4).round() / 1e4));
    println!("swapped fraction={:.6} mixed (score/nb within 0.25 of 0.5)={:.6}", swapped as f64 / t, mixed as f64 / t);
}
