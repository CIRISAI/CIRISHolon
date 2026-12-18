//! Unit tests of `read` (stake `conformance/omega/READ1_STAKE.md`): the identities the gates of `examples/read1` rest on, at the clean instrument.
use crate::drift::{cmul, C};
use crate::held_charge;
use crate::held_reads::*;
use crate::read::*;

fn e_list() -> [f64; 4] {
    [(-0.02f64).exp(), (-0.005859f64).exp(), 0.5, (-(2.0f64 + 1.0 / 512.0)).exp()]
}

#[test]
fn read_kraus_equals_read_matrix() {
    for e in e_list() {
        let n = chi_axis();
        assert!(max_diff3(&kraus_matrix(e, n, Plant::NONE), &read_matrix(n, e)) < 5e-15);
        assert!(max_diff3(&kraus_matrix(e, n, Plant(3)), &read_matrix(n, e)) > 1e-3, "plant 3 must differ");
    }
}

#[test]
fn read_dilation_is_unitary_and_reduces_to_e() {
    for e in e_list() {
        let n = unit3([1.0, 1.0, 1.0]);
        let u = dilate(e, n, Plant::NONE);
        assert!(unitary_err(&u) < 5e-15);
        assert!(max_diff3(&reduce(&u), &read_matrix(n, e)) < 5e-15);
        assert!(max_diff3(&reduce(&dilate(e, n, Plant(4))), &read_matrix(n, e)) > 1e-3);
        assert!(max_diff3(&reduce(&dilate(e, n, Plant(5))), &read_matrix(n, e)) > 1e-3);
    }
}

#[test]
fn read_reader_states_overlap_is_sqrt_one_minus_mu_squared() {
    for mu in [0.1, 0.5, 0.9] {
        let (rp, rm) = reader_states(mu, Plant::NONE);
        let o = vdot_v(&rp, &rm);
        assert!((o.0 - (1.0 - mu * mu).sqrt()).abs() < 1e-15 && o.1.abs() < 1e-15);
        let (rp, rm) = reader_states(mu, Plant(38));
        assert!((vdot_v(&rp, &rm).0 - (1.0 - mu * mu).sqrt()).abs() > 1e-3);
    }
}

#[test]
fn read_dilation_of_a_complex_overlap_rotates_by_minus_arg() {
    // reader states with overlap |z| e^{i phi}: the reduced map is E(|z|, -phi) in the convention of `rho_e_of_matrix`
    let phi = 0.4f64;
    let c = 0.8f64;
    let s = (1.0 - c * c).sqrt();
    let rp: Vec<C> = vec![(1.0, 0.0), (0.0, 0.0)];
    let rm: Vec<C> = vec![(c * phi.cos(), c * phi.sin()), (s, 0.0)];
    let n = [0.0, 0.0, 1.0];
    let u = dilate_pair(n, &rp, &rm, Plant::NONE);
    assert!(unitary_err(&u) < 5e-15);
    let (e, rho) = rho_e_of_matrix(&reduce_with(&u, 2, &rp), n);
    assert!((e - c).abs() < 5e-15);
    assert!((rho.abs() - phi).abs() < 5e-15, "rho {}", rho);
}

#[test]
fn read_p_modes_strength_one_is_p_modes_bit_for_bit() {
    let ks: Vec<[f64; 3]> = held_charge::half_modes().into_iter().step_by(97).collect();
    let places = [0.0, 5.0, 10.0, 15.0];
    let a = held_charge::p_modes(&ks, &places, 32, NO_DRIVE, chi_axis(), 2);
    let b = held_charge::p_modes_strength(&ks, &places, 32, NO_DRIVE, chi_axis(), 2, &|_, _, _| 1.0);
    for (x, y) in a.iter().zip(b.iter()) {
        for (u, v) in x.iter().zip(y.iter()) {
            assert_eq!(u.to_bits(), v.to_bits());
        }
    }
    let c = held_charge::p_modes_read(&ks, &places, 32, NO_DRIVE, chi_axis(), 2, &|_, _, _| 1.0, None, 9);
    assert!(a.iter().zip(c.iter()).any(|(x, y)| x.iter().zip(y.iter()).any(|(u, v)| u.to_bits() != v.to_bits())));
}

#[test]
fn read_partners_are_84_in_two_classes_of_42() {
    let parts = partners(32, 2, Plant::NONE);
    assert_eq!(parts.len(), 84);
    assert_eq!(omega_classes(&parts, Plant::NONE), (42, 42));
    assert_eq!(partners(32, 2, Plant(16)).len(), 108);
    for p in &parts {
        let w = omega_pair(p, Plant::NONE).abs();
        let want = if p.period == 6 { std::f64::consts::PI / 3.0 } else { 2.0 * std::f64::consts::PI / 3.0 };
        assert!((w - want).abs() < 1e-9, "omega {} period {}", w, p.period);
    }
}

#[test]
fn read_c3_returning_census_is_1552_of_32768_under_the_beat_period() {
    let (c, n, by) = returning_census(32, Plant::NONE);
    assert_eq!((c, n), (1552, 32768));
    assert_eq!(by, [8, 8, 72, 720, 72, 96, 192, 384]);
    assert!(returning_sigma_closed(32));
    let (c17, _, _) = returning_census(32, Plant(17));
    assert_ne!(c17, 1552, "plant 17 must change the census");
}

#[test]
fn read_ipf_parity_is_ln2_and_independent_is_zero() {
    let par = class_xor_triple(0.5, Plant::NONE);
    assert!((share_ipf(&par, Plant::NONE) - std::f64::consts::LN_2).abs() < 1e-12);
    assert!(share_ipf(&[0.125; 8], Plant::NONE).abs() < 1e-12);
    for w in [0.0409, 0.25, 0.5, 0.00288] {
        assert!((share_ipf(&class_xor_triple(w, Plant::NONE), Plant::NONE) - h_b(w, Plant::NONE)).abs() < 1e-10);
    }
    for mu in [0.1, 0.198017, 0.5, 0.9] {
        assert!((share_ipf(&lock_family(mu, Plant::NONE), Plant::NONE) - lock_share_closed(mu)).abs() < 1e-12);
    }
    assert!((share_ipf(&class_xor_triple(0.5, Plant(35)), Plant::NONE) - std::f64::consts::LN_2).abs() > 1e-3);
}

#[test]
fn read_words_and_groupings() {
    let words = word_states(Plant::NONE);
    assert_eq!(words.len(), 16);
    let mut ms: Vec<(i32, i32)> = words.iter().map(t3_y_sixths).collect();
    ms.sort();
    let mut want = sixteen_multiset();
    want.sort();
    assert_eq!(ms, want);
    let mut odd: Vec<(i32, i32)> = word_states(Plant(41)).iter().map(t3_y_sixths).collect();
    odd.sort();
    assert_ne!(odd, want);
    let gr = groupings(5, 3);
    assert_eq!(gr.len(), 25);
    for gp in &gr {
        let groups = [gp[0].clone(), gp[1].clone(), gp[2].clone()];
        let (p, dims) = word_distribution(&words, &groups);
        assert!((share_ipf_dims(&p, dims, Plant::NONE).0 - std::f64::consts::LN_2).abs() < 1e-12);
    }
}

#[test]
fn read_score_of_a_rule_with_zero_reads_fails() {
    let n = Numbers { rho: Some(0.0), s: Some(0.0), gamma: Some(1.0), q: Some(1.0), r6: Some(1.0), reads: 0 };
    assert!(score(&n, &BARS, Plant::NONE).iter().all(|x| !*x));
    assert!(score(&n, &BARS, Plant(43)).iter().all(|x| *x));
    let u = Numbers { reads: 5, ..Default::default() };
    assert!(score(&u, &BARS, Plant::NONE).iter().all(|x| !*x), "undefined entries fail");
}

#[test]
fn read_ramp_sum_is_eight_and_a_half() {
    let s: f64 = ramp_drive(1.0, RAMP_TAU, Plant::NONE).iter().sum();
    assert!((s - 8.5).abs() < 1e-15);
    assert!((n_eff(3, RAMP_TAU, Plant::NONE) - 11.5).abs() < 1e-15);
    assert!((ramp_drive(1.0, RAMP_TAU, Plant(15)).iter().sum::<f64>() - 1.5).abs() < 1e-15);
}

#[test]
fn read_c1_engine_overlap_equals_quaternion_form() {
    let parts = partners(8, 2, Plant::NONE);
    assert!(!parts.is_empty());
    for p in &parts {
        let z = imprint_z(p.k, 0.007, ALL_AXES, 1, 0, 0.0, Plant::NONE);
        let q = z_quat(p.k, 0.007, ALL_AXES, 1, 0, 0.0);
        assert!(((z.0 - q.0).powi(2) + (z.1 - q.1).powi(2)).sqrt() < 1e-14);
        assert!((branch_overlap(p.k, 0.007, 0.0, Plant::NONE) - branch_overlap_eig(p.k, 0.007, 0.0)).abs() < 1e-12);
    }
}

#[test]
fn read_coin_unitary_and_ordered() {
    let st = [(1.0 / 2f64.sqrt(), 0.0), (0.0, 1.0 / 2f64.sqrt())];
    let mut sim = CoinSim::new(0.9, st, 100, Plant::NONE);
    for _ in 0..100 {
        sim.step();
    }
    let (a, _, b, _) = sim.record();
    assert!((a + b - 1.0).abs() < 1e-12);
    let mut bad = CoinSim::new(0.9, st, 100, Plant(49));
    for _ in 0..100 {
        bad.step();
    }
    let (a, _, b, _) = bad.record();
    assert!((a + b - 1.0).abs() > 1e-6);
    let _ = cmul((1.0, 0.0), (1.0, 0.0));
}
