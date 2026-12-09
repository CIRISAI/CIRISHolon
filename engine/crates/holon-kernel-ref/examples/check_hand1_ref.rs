//! Deliverable 3 check (`engine/kernel/SPEC_HAND1.md` section 6):
//! compares the bit referee (`holon_kernel_ref::hand1`) against the mathematical reference
//! (`holon_unify::lorentz3::pol_integrand_l`) at 4,096 fixed points for each of the 5 lists
//! and 4 fields (81,920 evaluations), with `q` along each axis at 0.4 and 0.0125.
//! Bar: |ref - math| / (1 + |math|) <= 1e-10 on both real and imaginary parts.
//! No sum or average of the integrand is taken or printed.

use holon_kernel_ref::beat2::scripts::G;
use holon_kernel_ref::hand1::{
    build_list, pol_integrand, FIELD_NAMES, LIST_NAMES, PLANT_PH2, PLANT_PH3, PLANT_PH4, PLANT_PH8, Q_VECS,
};
use holon_unify::lorentz3::{
    beat_list, beat_rev_list, control_list, frame_list, pol_integrand_l, slots_from_labels, triple_list, FieldL,
    PolPlant, Sub as USub,
};
use std::f64::consts::PI;

const SEED: u64 = 0x4831_2025;
const PTS_PER_PAIR: usize = 4096;
const BAR: f64 = 1e-10;

fn math_list(list_id: usize) -> Vec<USub> {
    match list_id {
        0 => beat_list(),
        1 => beat_rev_list(),
        2 => triple_list(),
        3 => control_list(),
        4 => frame_list(),
        _ => unreachable!(),
    }
}

fn math_field(field: usize) -> FieldL {
    match field {
        0 => FieldL::Phi,
        1 => FieldL::A(0),
        2 => FieldL::A(1),
        3 => FieldL::A(2),
        _ => unreachable!(),
    }
}

fn plant_to_polplant(plants: u32) -> PolPlant {
    PolPlant {
        no_link_d2: (plants & PLANT_PH2) != 0,
        no_cross_frame: (plants & PLANT_PH8) != 0,
        drop: if (plants & PLANT_PH3) != 0 { Some(7) } else { None },
        shift_axis: (plants & PLANT_PH4) != 0,
    }
}

fn main() {
    // 1. Check list structure identity against lorentz3.rs
    for list_id in 0..5 {
        let (rl, rs) = build_list(list_id);
        let ml = math_list(list_id);
        let ms = slots_from_labels(&ml);
        assert_eq!(rl.len(), ml.len(), "list {list_id} length");
        assert_eq!(rs, ms, "list {list_id} slots");
        for (t, (a, b)) in rl.iter().zip(ml.iter()).enumerate() {
            assert_eq!(
                (a.axis, a.alpha.to_bits(), a.frame),
                (b.axis, b.alpha.to_bits(), b.frame),
                "list {list_id} entry {t}"
            );
        }
    }
    println!("LIST CHECK PASS: all 5 lists and slots identical to lorentz3.rs");

    // 2. Main check: 4,096 fixed points for each of 5 lists x 4 fields (81,920 evaluations)
    let two_pi = 2.0 * PI;
    let mut g = G::new(SEED);
    let mut overall_max_comp = 0.0f64;
    let mut overall_max_norm = 0.0f64;
    let mut worst_desc = String::new();
    let mut over_bar = 0usize;
    let mut non_finite = 0usize;
    let mut total = 0usize;
    let unplanted = PolPlant::default();

    for list_id in 0..5 {
        let ml = math_list(list_id);
        let mut list_max = 0.0f64;
        for field in 0..4 {
            let mf = math_field(field);
            for i in 0..PTS_PER_PAIR {
                let q = Q_VECS[i % 6];
                let k = [
                    (g.g() - 0.5) * two_pi,
                    (g.g() - 0.5) * two_pi,
                    (g.g() - 0.5) * two_pi,
                ];
                let r = pol_integrand(list_id, field, 0, q, k);
                let m = pol_integrand_l(&ml, mf, q, k, &unplanted);
                total += 1;
                if !r[0].is_finite() || !r[1].is_finite() || !m[0].is_finite() || !m[1].is_finite() {
                    non_finite += 1;
                    continue;
                }
                let dre = (r[0] - m[0]).abs();
                let dim = (r[1] - m[1]).abs();
                let rel_re = dre / (1.0 + m[0].abs());
                let rel_im = dim / (1.0 + m[1].abs());
                let rel_comp = rel_re.max(rel_im);
                let rel_norm = dre.hypot(dim) / (1.0 + m[0].hypot(m[1]));
                if rel_comp > list_max {
                    list_max = rel_comp;
                }
                if rel_comp > overall_max_comp {
                    overall_max_comp = rel_comp;
                    worst_desc = format!(
                        "{} {} q_idx={} pt={} (rel_comp={:.3e}, rel_norm={:.3e})",
                        LIST_NAMES[list_id],
                        FIELD_NAMES[field],
                        i % 6,
                        i,
                        rel_comp,
                        rel_norm
                    );
                }
                if rel_norm > overall_max_norm {
                    overall_max_norm = rel_norm;
                }
                if rel_comp > BAR {
                    over_bar += 1;
                }
            }
        }
        println!(
            "  {:<14} (4 fields x {} pts = {}): max_rel_comp = {:.6e}",
            LIST_NAMES[list_id],
            PTS_PER_PAIR,
            4 * PTS_PER_PAIR,
            list_max
        );
    }

    // 3. Plant mirror check: verify all 4 plants match lorentz3::PolPlant on 120 points each
    let mut plant_max = 0.0f64;
    let mut plant_over = 0usize;
    for &(pname, pbit) in &[("P-H2", PLANT_PH2), ("P-H3", PLANT_PH3), ("P-H4", PLANT_PH4), ("P-H8", PLANT_PH8)] {
        let mut pg = G::new(SEED ^ (pbit as u64));
        let pp = plant_to_polplant(pbit);
        let mut pmax = 0.0f64;
        for combo in 0..120usize {
            let list_id = (combo / 24) % 5;
            let field = (combo / 6) % 4;
            let q = Q_VECS[combo % 6];
            let k = [
                (pg.g() - 0.5) * two_pi,
                (pg.g() - 0.5) * two_pi,
                (pg.g() - 0.5) * two_pi,
            ];
            let ml = math_list(list_id);
            let r = pol_integrand(list_id, field, pbit, q, k);
            let m = pol_integrand_l(&ml, math_field(field), q, k, &pp);
            let rel = ((r[0] - m[0]).abs() / (1.0 + m[0].abs())).max((r[1] - m[1]).abs() / (1.0 + m[1].abs()));
            if rel > pmax {
                pmax = rel;
            }
            if rel > plant_max {
                plant_max = rel;
            }
            if rel > BAR || !rel.is_finite() {
                plant_over += 1;
            }
        }
        println!("  plant {pname} (120 combos): max_rel_comp = {:.6e}", pmax);
    }

    println!(
        "HAND-1 REFEREE VS MATH: total={} non_finite={} over_bar(1e-10)={} max_rel_comp={:.6e} max_rel_norm={:.6e} worst=[{}]",
        total, non_finite, over_bar, overall_max_comp, overall_max_norm, worst_desc
    );
    println!("HAND-1 PLANTS VS MATH: over_bar={} max_rel_comp={:.6e}", plant_over, plant_max);
    let pass = non_finite == 0 && over_bar == 0 && plant_over == 0 && overall_max_comp <= BAR && plant_max <= BAR;
    println!("CHECK {}", if pass { "PASS" } else { "FAIL" });
    if !pass {
        std::process::exit(1);
    }
}
