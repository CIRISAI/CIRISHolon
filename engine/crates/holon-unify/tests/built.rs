//! The modules that are built: running couplings, charges, the proton.

use holon_unify::{charges::*, proton::*, running::*, units::*};

fn close(a: f64, b: f64, tol: f64) -> bool { (a - b).abs() <= tol }

#[test]
fn inverse_couplings_at_mz_are_the_measured_ones() {
    let a = inverse_couplings_at_mz();
    assert!(close(a[0], 59.01, 0.01), "{}", a[0]);
    assert!(close(a[1], 29.58, 0.01), "{}", a[1]);
    assert!(close(a[2], 8.4746, 0.001), "{}", a[2]);
}

#[test]
fn standard_model_at_the_join_epoch() {
    let a = run_one_loop(inverse_couplings_at_mz(), SM, M_Z_GEV, EPOCH_JOIN_GEV).unwrap();
    assert!(close(a[0], 37.72, 0.02) && close(a[1], 46.02, 0.02) && close(a[2], 44.83, 0.02), "{a:?}");
}

#[test]
fn with_superpartners_at_a_tev_the_three_come_within_half_a_unit() {
    let a = run_with_threshold(1.0e3, EPOCH_JOIN_GEV).unwrap();
    assert!(close(a[0], 25.69, 0.03) && close(a[1], 25.98, 0.03) && close(a[2], 25.58, 0.03), "{a:?}");
    assert!(spread(a) < 0.5);
}

#[test]
fn supersymmetric_crossings_bracket_the_epoch() {
    let at_s = run_one_loop(inverse_couplings_at_mz(), SM, M_Z_GEV, 1.0e3).unwrap();
    let x12 = crossing(at_s, MSSM, 1.0e3, 0, 1).unwrap();
    let x13 = crossing(at_s, MSSM, 1.0e3, 0, 2).unwrap();
    let x23 = crossing(at_s, MSSM, 1.0e3, 1, 2).unwrap();
    assert!(x12 > 9.0e15 && x12 < 1.1e16, "{x12:e}");
    assert!(x13 > 1.3e16 && x13 < 1.6e16, "{x13:e}");
    assert!(x23 > 2.2e16 && x23 < 2.8e16, "{x23:e}");
    assert!(x12 < EPOCH_JOIN_GEV && EPOCH_JOIN_GEV < x23);
}

#[test]
fn running_is_additive_and_refuses_bad_scales() {
    let a = inverse_couplings_at_mz();
    let one = run_one_loop(a, SM, M_Z_GEV, 1.0e10).unwrap();
    let two = run_one_loop(run_one_loop(a, SM, M_Z_GEV, 1.0e5).unwrap(), SM, 1.0e5, 1.0e10).unwrap();
    for i in 0..3 { assert!(close(one[i], two[i], 1e-10)); }
    assert!(run_one_loop(a, SM, 0.0, 1.0).is_err());
    assert!(crossing(a, SM, M_Z_GEV, 1, 1).is_err());
}

#[test]
fn one_generation_conserves_the_count() {
    assert_eq!(anomaly_sums(&GENERATION), [0; 4]);
    assert!(count_is_conserved(&GENERATION));
}

#[test]
fn a_generation_with_one_charge_moved_does_not() {
    for k in 0..GENERATION.len() {
        let mut g = GENERATION;
        g[k].y6 += 1;
        assert!(!count_is_conserved(&g), "field {k}");
    }
    assert!(!count_is_conserved(&GENERATION[..4]));
}

#[test]
fn proton_lifetime_at_the_join_epoch_clears_the_bound() {
    let t = lifetime_years(EPOCH_JOIN_GEV, 25.7, 1.0).unwrap();
    assert!(t > 6.0e35 && t < 6.6e35, "{t:e}");
    assert!(lifetime_years(EPOCH_JOIN_GEV, 25.7, 0.1).unwrap() > SUPER_K_E_PI0_YEARS);
    assert!(lifetime_years(EPOCH_GEV.1, 25.7, 1.0).unwrap() > t);
    assert!(lifetime_years(-1.0, 25.7, 1.0).is_err());
}
