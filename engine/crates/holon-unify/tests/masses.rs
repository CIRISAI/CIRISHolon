//! MASSES1 (`conformance/unify/MASSES1_STAKE.md`): the plants and equation checks the stake fixed, and the
//! printed table. The verdicts on the predictions (HIT, MISS, THRESHOLD-ALLOWED) are data printed by
//! `report`, not assertions: only the plants and the equation checks must hold.

use holon_unify::masses::*;

fn rel(a: f64, b: f64) -> f64 { (a - b).abs() / b.abs().max(1e-300) }

/// P-eq: the closed-form two-loop Yukawa equations equal the explicit contraction of the general
/// Martin-Vaughn anomalous dimensions over the 19 component fields, to 1e-12 relative.
#[test]
fn p_eq_closed_forms_equal_the_explicit_contraction() {
    let points = [
        ([0.40, 0.55, 1.20], [0.9, 0.3, 0.2]),
        ([0.35, 0.50, 1.10], [0.6, 0.6, 0.6]),
        ([0.02, 0.45, 0.95], [1.0, 0.01, 0.0]),
        ([0.30, 0.40, 0.70], [0.1, 0.5, 0.7]),
    ];
    for (gs, y) in points {
        let (o1, o2) = yuk_beta_parts(gs, y);
        let (t1, t2) = yuk_beta_tensor(gs, y);
        for k in 0..3 {
            assert!(rel(o1[k], t1[k]) < 1e-12, "one loop {k}: {} vs {}", o1[k], t1[k]);
            assert!(rel(o2[k], t2[k]) < 1e-12, "two loop {k} at {gs:?} {y:?}: closed {} vs tensor {}", o2[k], t2[k]);
        }
    }
}

/// P-QED/QCD: the lepton conversion and the Lambda chain.
#[test]
fn p_qed_qcd_conversions() {
    let m = lepton_mz(1.77693);
    assert!(rel(m, 1.7462) < 3e-3, "m_tau(M_Z) = {m}");
    let l5 = lambda_msbar_chain(0.1179).unwrap().lambda5;
    assert!(l5 > 0.200 && l5 < 0.225, "Lambda5 = {l5}");
    // the 3-loop mass running reproduces m_b(m_b) = 4.183 -> m_b(M_Z) near 2.86 (the value units.rs uses)
    let mz = mass_at_mz_from_mb(4.183, 0.1179).unwrap();
    assert!(rel(mz, 2.86) < 0.03, "m_b(M_Z) = {mz}");
}

/// P-SM: Standard Model content alone fails t-b-tau unification: the Yukawas are not within a factor 10.
#[test]
fn p_sm_alone_fails_third_family_unification() {
    let (t_tau, t_b, b_tau) = sm_alone_ratios(1.35e16).unwrap();
    println!("P-SM at 1.35e16 GeV: y_t/y_tau = {t_tau:.2}, y_t/y_b = {t_b:.2}, y_b/y_tau = {b_tau:.2}");
    assert!(t_tau >= 10.0 && t_b >= 10.0);
}

/// P-lowtb: at tan beta = 10 the supersymmetric run still fails: y_t / y_tau >= 3 at M_U.
#[test]
fn p_lowtb_fails_at_low_tan_beta() {
    let r10 = lowtb_ratio(1000.0, 10.0).unwrap();
    let r50 = lowtb_ratio(1000.0, 50.0).unwrap();
    println!("y_t/y_tau at M_U (bottom-up, tree matching), m_S 1 TeV: tan beta 10 -> {r10:.3}; tan beta 50 -> {r50:.3}");
    assert!(r10 >= 3.0);
}

/// P-close: the top-down run from (M_U, alpha_U) reproduces the electroweak inputs at M_Z.
#[test]
fn p_close_top_down_reproduces_alpha_1_and_alpha_2() {
    let (i1, i2) = closure(1000.0, 50.0).unwrap();
    println!("top-down 1/alpha_1, 1/alpha_2 at M_Z: {i1:.3}, {i2:.3} (inputs 58.97, 29.58)");
    assert!((i1 - 58.97).abs() < 0.3 && (i2 - 29.58).abs() < 0.3);
}

/// P-Y: switching the Yukawa terms off in the gauge running moves the predicted 1/alpha_s(M_Z) by what
/// RUNNING1 measured, 0.115, inside [0.086, 0.144] (3 TeV, tan beta 50).
#[test]
fn p_y_yukawa_terms_move_alpha_s_by_the_running1_amount() {
    let d = plant_y(3000.0, 50.0).unwrap();
    println!("P-Y: change of predicted 1/alpha_s(M_Z) with the Yukawa terms off = {d:.4}");
    assert!(d.abs() >= 0.086 && d.abs() <= 0.144, "{d}");
}

/// The predictions, with their bands and verdicts, printed for the results file.
#[test]
fn the_table() {
    let rep = report().unwrap();
    println!("{rep}");
    assert!(rep.contains("m_t"));
}
