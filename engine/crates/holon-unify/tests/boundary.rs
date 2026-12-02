//! TRIPLET-C1 (`conformance/unify/TRIPLET_C1_STAKE.md`): the plants, the level coefficients and weights, the
//! tower sums, and the hand numbers at the stake's median inputs. Written before `src/boundary.rs`.
//! The verdicts C1 to C6 are data printed by the example `triplet_c1`, not assertions: only the plants and
//! the exact checks must hold.

use holon_unify::boundary::*;
use holon_unify::triplet::{self, Setup, DOUBLET_PAIR, TRIPLET_PAIR};
use holon_unify::split::Verdict;
use holon_unify::{proton, Refuse};
use std::f64::consts::PI;
use std::sync::OnceLock;

fn rel(a: f64, b: f64) -> f64 { (a - b).abs() / b.abs().max(1e-300) }

/// TRIPLET1's median-tau survivor and its setup (index 2576 in the staked survivor list).
fn median() -> &'static (usize, Setup) {
    static M: OnceLock<(usize, Setup)> = OnceLock::new();
    M.get_or_init(|| {
        let sv = triplet::survivors();
        let idx = representatives(sv)[0].1;
        (idx, triplet::setup_for(&sv[idx]))
    })
}

// ------------------------------------------------------------------ P-parity

#[test]
fn p_parity_the_parities_come_from_p_prime_on_the_weights() {
    let (v, a) = (vector_weights(), adjoint_weights());
    assert_eq!(v.len(), 10);
    assert_eq!(a.len(), 45);
    // P' = diag(-1 x 6, +1 x 4): phase class 0 is eigenvalue +1, class 2 is -1
    let c45 = phase_classes(Element::PatiSalam, &a);
    let c10 = phase_classes(Element::PatiSalam, &v);
    assert_eq!(c45, [21, 0, 24, 0], "45 under P'");
    assert_eq!(c10, [4, 0, 6, 0], "10 under P'");
    // the odd 6 of the 10 are exactly the colour triplets
    let tri = triplet_weights();
    assert_eq!(tri.len(), 6);
    let mut odd: Vec<_> = v.iter().filter(|w| Element::PatiSalam.phase(w) == 2).cloned().collect();
    let mut t = tri.clone();
    odd.sort();
    t.sort();
    assert_eq!(odd, t, "the P'-odd components of the 10 are the triplets");
    assert!(triplets_separated(Element::PatiSalam));
    // the 24 odd generators are the (6,2,2)
    assert_eq!(coset_generators(), 24);
}

#[test]
fn p_parity_the_order_four_element_does_not_separate_the_triplets() {
    let (v, a) = (vector_weights(), adjoint_weights());
    let c45 = phase_classes(Element::J, &a);
    assert_eq!(c45, [25, 0, 20, 0], "45 under conjugation by J: 25 even, 20 odd");
    let c10 = phase_classes(Element::J, &v);
    assert_eq!(c10, [0, 5, 0, 5], "J has eigenvalue +i on the 5 and -i on the 5-bar");
    // every class holds a whole 5 or 5-bar: triplet and doublet components together
    let tri = triplet_weights();
    for ph in [1, 3] {
        let class: Vec<_> = v.iter().filter(|w| Element::J.phase(w) == ph).cloned().collect();
        assert_eq!(class.len(), 5);
        assert!(class.iter().any(|w| tri.contains(w)), "class {ph} holds triplet components");
        assert!(class.iter().any(|w| !tri.contains(w)), "class {ph} holds doublet components");
    }
    assert!(!triplets_separated(Element::J), "no class (or union of classes) equals the triplets");
}

#[test]
fn the_kaluza_klein_table_and_the_horizon_wall() {
    // (P, P') and the mass index (2n, 2n+1, 2n+2) as the stake's table
    assert_eq!(parities(Kind::V, 1), (1, 1));
    assert_eq!(parities(Kind::V, -1), (1, -1));
    assert_eq!(parities(Kind::Sigma, 1), (-1, -1));
    assert_eq!(parities(Kind::Sigma, -1), (-1, 1));
    assert_eq!(parities(Kind::H, 1), (1, 1));
    assert_eq!(parities(Kind::H, -1), (1, -1));
    assert_eq!(parities(Kind::Hc, 1), (-1, -1));
    assert_eq!(parities(Kind::Hc, -1), (-1, 1));
    assert!(has_zero_mode((1, 1)));
    for p in [(1, -1), (-1, 1), (-1, -1)] { assert!(!has_zero_mode(p)); }
    for n in 0..5u32 {
        assert_eq!(kk_mass_index((1, 1), n), 2 * n);
        assert_eq!(kk_mass_index((1, -1), n), 2 * n + 1);
        assert_eq!(kk_mass_index((-1, 1), n), 2 * n + 1);
        assert_eq!(kk_mass_index((-1, -1), n), 2 * n + 2);
    }
    // the horizon-wall clause of C4: none of the 24 (6,2,2) vectors is even there at any level n <= 64
    assert_eq!(horizon_even_gauge_states(64), 0);
    // on the SO(10) wall every one of them is nonzero at every level
    assert_eq!(so10_wall_gauge_states(64), 24 * 65);
}

// ------------------------------------------------------------------ P-weights

#[test]
fn p_weights_the_level_coefficients_are_the_stake_table() {
    let close = |a: [f64; 3], b: [f64; 3]| (0..3).all(|i| (a[i] - b[i]).abs() < 1e-12);
    assert!(close(vec_odd(), [-16.0, -12.0, -10.0]), "odd vectors {:?}", vec_odd());
    assert!(close(vec_even(), [0.0, -4.0, -6.0]), "even vectors {:?}", vec_even());
    let (to, te) = (higgs_pairs(true), higgs_pairs(false));
    assert!(close(to.b, [4.0 / 5.0, 0.0, 2.0]), "odd Higgs {:?}", to.b);
    assert!(close(te.b, [6.0 / 5.0, 2.0, 0.0]), "even Higgs {:?}", te.b);
    // the whole levels
    let odd = level_delta(1, Variant::Standard).b;
    let even = level_delta(2, Variant::Standard).b;
    assert!(close(odd, [-16.0 + 0.8, -12.0, -10.0 + 2.0]), "odd level {odd:?}");
    assert!(close(even, [1.2, -2.0, -6.0]), "even level {even:?}");
    // an odd plus an even level is a complete SO(10) level: universal (-14, -14, -14)
    assert!(close([odd[0] + even[0], odd[1] + even[1], odd[2] + even[2]], [-14.0; 3]));
    // levels alternate
    assert_eq!(level_delta(3, Variant::Standard), level_delta(1, Variant::Standard));
    assert_eq!(level_delta(4, Variant::Standard), level_delta(2, Variant::Standard));
    // the Higgs levels carry two times the two-loop b_ij of the pairs; the vector levels carry none
    for i in 0..3 {
        for j in 0..3 {
            assert!((level_delta(1, Variant::Standard).bij[i][j] - 2.0 * TRIPLET_PAIR.bij[i][j]).abs() < 1e-12);
            assert!((level_delta(2, Variant::Standard).bij[i][j] - 2.0 * DOUBLET_PAIR.bij[i][j]).abs() < 1e-12);
        }
    }
}

#[test]
fn p_weights_k_and_l_weights() {
    let w = |b: [f64; 3]| (k_weight(b), l_weight(b));
    let near = |a: f64, b: f64| (a - b).abs() < 1e-12;
    // MSSM
    assert!(near(k_weight([33.0 / 5.0, 1.0, -3.0]), 12.0 / 5.0) && near(l_weight([33.0 / 5.0, 1.0, -3.0]), 36.0));
    // vectors: K = 0, L = -24 (odd), +24 (even)
    assert!(near(w(vec_odd()).0, 0.0) && near(w(vec_odd()).1, -24.0), "odd vectors {:?}", w(vec_odd()));
    assert!(near(w(vec_even()).0, 0.0) && near(w(vec_even()).1, 24.0), "even vectors {:?}", w(vec_even()));
    // Higgs: K = -24/5 (odd), +24/5 (even), L = 0
    assert!(near(w(higgs_pairs(true).b).0, -24.0 / 5.0) && near(w(higgs_pairs(true).b).1, 0.0));
    assert!(near(w(higgs_pairs(false).b).0, 24.0 / 5.0) && near(w(higgs_pairs(false).b).1, 0.0));
    // a triplet pair and a doublet pair
    assert!(near(k_weight(TRIPLET_PAIR.b), -12.0 / 5.0) && near(k_weight(DOUBLET_PAIR.b), 12.0 / 5.0));
    // a whole SO(10) level is universal: both weights vanish
    let (o, e) = (level_delta(1, Variant::Standard).b, level_delta(2, Variant::Standard).b);
    let sum = [o[0] + e[0], o[1] + e[1], o[2] + e[2]];
    assert!(near(w(sum).0, 0.0) && near(w(sum).1, 0.0));
    // the light species: MSSM minus SM has Db = (5/2, 25/6, 4): K 2, L -8
    let light = [5.0 / 2.0, 25.0 / 6.0, 4.0];
    assert!(near(k_weight(light), 2.0) && near(l_weight(light), -8.0));
}

#[test]
fn p_weights_the_sharp_sum_and_its_zeta_envelope() {
    // S is zero up to 1, ln x on [1, 2], flat on [2n, 2n+1], rising on [2n+1, 2n+2]
    assert_eq!(s_sharp(0.5), 0.0);
    assert_eq!(s_sharp(1.0), 0.0);
    for x in [1.1, 1.27, 1.5, 1.99] { assert!((s_sharp(x) - x.ln()).abs() < 1e-12, "S({x})"); }
    assert!((s_sharp(2.0) - 2f64.ln()).abs() < 1e-12);
    assert!((s_sharp(2.5) - 2f64.ln()).abs() < 1e-12, "flat on [2, 3]");
    assert!((s_sharp(3.0) - 2f64.ln()).abs() < 1e-12);
    // on (3, 4]: ln(2x/3)
    for x in [3.2, 3.46, 4.0] { assert!((s_sharp(x) - (2.0 * x / 3.0).ln()).abs() < 1e-12, "S({x})"); }
    assert_eq!(levels_below(0.9), 0);
    assert_eq!(levels_below(1.0), 0);
    assert_eq!(levels_below(1.27), 1);
    assert_eq!(levels_below(3.46), 3);
    assert_eq!(levels_below(100.0), 99);
    // never negative
    let mut x = 1.0;
    while x < 60.0 { assert!(s_sharp(x) >= -1e-15, "S({x}) = {}", s_sharp(x)); x += 0.173; }
    // Wallis: the envelope
    assert!((s_zeta(1000.0) - 0.5 * (PI * 500.0).ln()).abs() < 1e-12);
    assert!((s_sharp(1000.99) - s_zeta(1000.99)).abs() < 1e-3, "S(1000.99) {} vs {}", s_sharp(1000.99), s_zeta(1000.99));
    assert!((s_sharp(1000.0) - 3.6799).abs() < 5e-4, "S(1000) = {}", s_sharp(1000.0));
    // inverse
    for t in [0.05, 0.2388, 0.5497, 0.835, 1.5] {
        let x = x_for_s_sharp(t).unwrap();
        assert!((s_sharp(x) - t).abs() < 1e-9, "S^-1({t}) = {x}");
    }
    assert!(x_for_s_sharp(0.0).is_none() && x_for_s_sharp(-0.1).is_none());
}

// ------------------------------------------------------------------ the hand numbers at the stake's median inputs

#[test]
fn hand_numbers_at_the_median_survivor() {
    let a = analytic(6.173e15, 8.487e15).unwrap();
    assert!((a.s_req - 0.2388).abs() < 5e-4, "S_req {}", a.s_req);
    assert!((a.x_sharp.ln() - 0.2388).abs() < 5e-4 && (a.x_sharp - 1.270).abs() < 2e-3, "x {}", a.x_sharp);
    assert_eq!(a.levels, 1);
    assert!(rel(a.m_s, 9.95e15) < 5e-3, "M_s {:e}", a.m_s);
    assert!(rel(a.m_c, 7.84e15) < 5e-3, "M_c {:e}", a.m_c);
    // the zeta rule: x = 1.026, M_c = (pi/2) M_HC = 9.70e15, M_s the same
    assert!((a.x_zeta - 1.026).abs() < 2e-3, "zeta x {}", a.x_zeta);
    assert!(rel(a.m_c_zeta, 9.70e15) < 5e-3, "zeta M_c {:e}", a.m_c_zeta);
    assert!(rel(a.m_c_zeta * a.x_zeta, a.m_s) < 1e-12);
    // M_c = M_HC^(1/4) M_G^(3/4)
    assert!(rel(a.m_c, 6.173e15f64.powf(0.25) * 8.487e15f64.powf(0.75)) < 1e-9);
}

#[test]
fn hand_numbers_at_the_other_representatives() {
    // shortest tau: S_req 0.835, x 3.46, three levels, M_c 9.25e15, M_s 3.20e16
    let s = analytic(6.018e15, 1.833e16).unwrap();
    assert!((s.s_req - 0.835).abs() < 2e-3 && (s.x_sharp - 3.46).abs() < 0.02 && s.levels == 3, "{s:?}");
    assert!(rel(s.m_c, 9.25e15) < 5e-3 && rel(s.m_s, 3.20e16) < 5e-3, "{s:?}");
    // lowest T_SUSY: 0.550, x 1.73, M_c 8.13e15, M_s 1.41e16
    let l = analytic(4.691e15, 9.767e15).unwrap();
    assert!((l.s_req - 0.550).abs() < 1e-3 && (l.x_sharp - 1.73).abs() < 0.01 && l.levels == 1, "{l:?}");
    assert!(rel(l.m_c, 8.13e15) < 5e-3 && rel(l.m_s, 1.41e16) < 5e-3, "{l:?}");
    // longest tau and highest T_SUSY: M_HC > M_G, S_req < 0, no tower
    for (hc, g, want) in [(1.121e16, 9.570e15, -0.119), (1.490e16, 1.358e16, -0.070)] {
        match analytic(hc, g) {
            Err(Refuse::OutOfRange(m)) => assert_eq!(m, NO_TOWER),
            other => panic!("expected the no-tower refusal, got {other:?}"),
        }
        assert!((0.75 * (g / hc).ln() - want).abs() < 2e-3);
    }
}

#[test]
fn hand_numbers_the_e_pi0_lifetimes_at_the_median() {
    // the T5 reference row: tau 1.043e35 yr at M_G = 8.509e15, 1/alpha = 26.34
    let t_ref = proton::lifetime_years(8.509e15, 26.34, 1.0).unwrap();
    assert!(rel(t_ref, 1.043e35) < 0.01, "reference {t_ref:e}");
    let a = analytic(6.173e15, 8.487e15).unwrap();
    // sharp: one level below M_s, M_eff = M_c / sqrt 2 : 1.88e34 ; the full tower, (2/pi) M_c : 1.23e34
    let one = tau_e_pi0(m_eff_sharp(a.m_c, a.x_sharp).unwrap(), 26.34).unwrap();
    let full = tau_e_pi0(m_eff_full_tower(a.m_c), 26.34).unwrap();
    assert!(rel(one, 1.88e34) < 0.03, "one level {one:e}");
    assert!(rel(full, 1.23e34) < 0.03, "full tower {full:e}");
    // zeta: M_eff = (2/pi) M_c,zeta = M_HC, 2.9e34
    let z = tau_e_pi0(m_eff_full_tower(a.m_c_zeta), 26.34).unwrap();
    assert!(rel(z, 2.9e34) < 0.04, "zeta {z:e}");
    assert!(z > proton::SUPER_K_E_PI0_YEARS && one < proton::SUPER_K_E_PI0_YEARS && full < proton::SUPER_K_E_PI0_YEARS);
    // one odd level: sum 1; the whole tower: pi^2 / 8
    assert!((sum_odd_inverse_squares(1.27) - 1.0).abs() < 1e-12);
    assert!((sum_odd_inverse_squares(1.0e6) - PI * PI / 8.0).abs() < 1e-6);
    assert!(m_eff_sharp(1.0e16, 0.9).is_none());
}

// ------------------------------------------------------------------ the solve on the survivors

#[test]
fn the_median_survivor_has_a_root_that_is_a_meeting_of_the_three_couplings() {
    let (_, s) = median();
    let t = solve_tower(s, Variant::Standard).expect("a tower at the median survivor");
    assert!(t.unif.d.abs() < 1e-6, "D at the root {}", t.unif.d);
    assert!(t.x > 1.0 && t.levels >= 1);
    assert!(rel(t.m_s, t.m_c * t.x) < 1e-12);
    assert!(rel(t.unif.m_g, t.m_s) < 1e-6, "the crossing is at the cutoff: {:e} vs {:e}", t.unif.m_g, t.m_s);
    assert!(t.m_s <= holon_unify::units::M_PLANCK_GEV);
}

// ------------------------------------------------------------------ the plants

#[test]
fn p_zero_mode_the_triplet_with_a_zero_mode_needs_a_cutoff_above_the_planck_mass() {
    // the stake's arithmetic: S_req = (3/4) ln(M_G M_HC / m_S^2) = +44.9 at the median
    let s_req = 0.75 * (8.487e15f64 * 6.173e15 / (714.1f64 * 714.1)).ln();
    assert!((s_req - 44.9).abs() < 0.1, "S_req {s_req}");
    // the levels swap: the odd Higgs level is now a doublet pair (K weight +24/5), the even level a triplet pair
    assert!((k_weight(level_delta(1, Variant::ZeroMode).b) - 24.0 / 5.0).abs() < 1e-12);
    assert!((k_weight(level_delta(2, Variant::ZeroMode).b) + 24.0 / 5.0).abs() < 1e-12);
    assert!((k_weight(level_delta(1, Variant::Standard).b) + 24.0 / 5.0).abs() < 1e-12);
    // the engine must refuse; a root would mean the instrument is wrong
    let (_, s) = median();
    match solve_tower(s, Variant::ZeroMode) {
        Err(Refuse::OutOfRange(m)) => assert_eq!(m, ABOVE_PLANCK),
        other => panic!("P-zero-mode must refuse with the Planck-mass reason, got {other:?}"),
    }
    // C5(c) gains a massless T_H at every truncation, and the standard assignment has none
    for n in [1usize, 2, 8, 64] {
        assert_eq!(massless_modes(&kk_triplet_matrix(n, 0.0, true)), 1, "N = {n}");
        assert_eq!(massless_modes(&kk_triplet_matrix(n, 0.0, false)), 0, "N = {n}");
    }
}

#[test]
fn p_complete_a_whole_so10_multiplet_per_level_leaves_no_differential_running() {
    for k in 1..=4u32 {
        let b = level_delta(k, Variant::Complete).b;
        assert!(k_weight(b).abs() < 1e-12 && l_weight(b).abs() < 1e-12, "level {k}: {b:?}");
        for i in 0..3 { assert!((b[i] + 14.0).abs() < 1e-12); }
    }
    let (_, s) = median();
    // one level of complete multiplets leaves D where the plain running has it; the staked tower removes it
    let plain = triplet::unify(s, &[]).unwrap().d;
    let (_, uc) = solve_fixed_x(s, Variant::Complete, 1.2765).unwrap().expect("a meeting at x = 1.2765");
    let (_, us) = solve_fixed_x(s, Variant::Standard, 1.2765).unwrap().expect("a meeting at x = 1.2765");
    assert!((uc.d - plain).abs() < 2e-3, "complete level: D {} against the plain {}", uc.d, plain);
    assert!(us.d.abs() < 2e-3 && plain.abs() > 0.05, "the staked level: D {} from {}", us.d, plain);
    // no short tower of complete multiplets meets: the solve refuses or needs a tower far outside C2's band
    match solve_tower(s, Variant::Complete) {
        Err(_) => {}
        Ok(t) => {
            assert!(t.x.ln() > 3.0, "a complete tower met at x = {}", t.x);
            assert!(matches!(c2(t.levels, t.x.ln()), Verdict::Miss(_)));
        }
    }
}

#[test]
fn p_double_arm_a_threshold_beside_the_tower_collapses_it() {
    let (_, s) = median();
    let (m_hc, ua) = triplet::solve_m_hc(s).unwrap();
    let t = solve_tower(s, Variant::Double { m_hc }).expect("the collapsed solve");
    assert!(rel(t.m_s, ua.m_g) < 1e-3, "M_s {:e} against M_G(A) {:e}", t.m_s, ua.m_g);
    assert!(t.levels == 0 && t.x.ln() < 0.10);
    match c2(t.levels, t.x.ln()) {
        Verdict::Miss(_) => {}
        v => panic!("C2 must miss on the collapsed tower, got {v:?}"),
    }
}

#[test]
fn p_sign_every_level_flipped_has_no_root() {
    let a = level_delta(1, Variant::Standard);
    let f = level_delta(1, Variant::Sign);
    for i in 0..3 {
        assert!((f.b[i] + a.b[i]).abs() < 1e-12);
        for j in 0..3 { assert!((f.bij[i][j] + a.bij[i][j]).abs() < 1e-12); }
    }
    // S_req = -(3/4) ln(M_G/M_HC) = -0.239 at the median
    assert!((-0.75 * (8.487e15f64 / 6.173e15).ln() + 0.2388).abs() < 5e-4);
    let (_, s) = median();
    match solve_tower(s, Variant::Sign) {
        Err(Refuse::OutOfRange(m)) => assert_eq!(m, NO_TOWER),
        other => panic!("P-sign must refuse with 'no tower', got {other:?}"),
    }
}

#[test]
fn p_reduce_a_tower_above_the_cutoff_is_the_plain_running() {
    let (_, s) = median();
    // M_c above M_s: no level
    assert!(thresholds(2.0e16, 0.5, Variant::Standard).is_empty());
    assert!(thresholds(2.0e16, 1.0, Variant::Standard).is_empty());
    let got = crossing_with(s, 2.0e16, 1.0, Variant::Standard).unwrap();
    let want = triplet::unify(s, &[]).unwrap();
    assert!(rel(got.m_g, want.m_g) < 1e-6, "M_G {:e} vs {:e}", got.m_g, want.m_g);
    assert!(rel(got.inv_g, want.inv_g) < 1e-6, "1/alpha {} vs {}", got.inv_g, want.inv_g);
    // one level below the cutoff is one threshold at M_c
    let th = thresholds(1.0e16, 1.27, Variant::Standard);
    assert_eq!(th.len(), 1);
    assert!(rel(th[0].mass, 1.0e16) < 1e-15);
    assert_eq!(thresholds(1.0e16, 3.46, Variant::Standard).len(), 3);
}

#[test]
fn p_r_a_brane_mass_breaks_z4r_and_the_baryon_count_returns() {
    // with Z4R on: 54 flavour monomials of 7 field types, none violating baryon number, none Hu Hd
    let z = count_monomials(true);
    assert_eq!(z.total, 54, "{z:?}");
    assert_eq!(z.types.len(), 7, "{:?}", z.types);
    assert_eq!(z.b_violating, 0);
    assert_eq!(z.hu_hd, 0);
    for (name, n) in &z.per_type {
        let want = match name.as_str() {
            "Q uc Hu" | "Q dc Hd" | "L ec Hd" | "L Nc Hu" => 9,
            "Nc Nc" | "L L Hu Hu" | "Nc Nc Hu Hd" => 6,
            other => panic!("unexpected type {other}"),
        };
        assert_eq!(*n, want, "type {name}");
    }
    // with the R condition removed: 103 baryon-violating flavour monomials of 5 types
    let off = count_monomials(false);
    assert_eq!(off.b_violating, 103, "{off:?}");
    assert_eq!(off.b_types, 5, "{off:?}");
    // (b) a 16 bilinear with any component of H^c: charge 1 + 1 + 2 = 0 mod 4
    assert_eq!(bilinear_hc_count(), 0);
    // (c) the (T_H, Tbar_H) element of the inverse is exactly zero at every truncation N = 1..64
    assert!(c5c_all_levels_zero());
    for n in 1..=64usize {
        let (hh, cc) = hh_cc_max(n, 0.0).unwrap();
        assert!(hh == 0.0 && cc == 0.0, "N = {n}: {hh} {cc}");
    }
    // the brane mass epsilon H H at y = 0 puts a nonzero entry into the mass matrix, and the inverse
    // gains a nonzero block proportional to epsilon (the (T^c, Tbar^c) block: the inverse of
    // [[A, D], [D, 0]] is [[0, D^-1], [D^-1, -D^-1 A D^-1]])
    let m0 = kk_triplet_matrix(6, 0.0, false);
    let m1 = kk_triplet_matrix(6, 1.0e-3, false);
    assert_eq!(m0[0][0], 0.0);
    assert!(m1[0][0] != 0.0 && m1[0][2] != 0.0);
    let (hh1, cc1) = hh_cc_max(6, 1.0e-3).unwrap();
    let (hh2, cc2) = hh_cc_max(6, 2.0e-3).unwrap();
    assert!(cc1 > 0.0 && rel(cc2, 2.0 * cc1) < 1e-9, "cc block {cc1:e}, {cc2:e}");
    assert!(hh1 < 1e-9 * cc1 && hh2 < 1e-9 * cc1, "the (T_H, Tbar_H) block stays zero to rounding: {hh1:e} {hh2:e}");
    // the mass on the partner, eps H^c H^c: now the (T_H, Tbar_H) block is the one that moves, in proportion
    let (ph1, pc1) = hh_cc_max_partner(6, 1.0e-3).unwrap();
    let (ph2, _) = hh_cc_max_partner(6, 2.0e-3).unwrap();
    assert!(ph1 > 0.0 && rel(ph2, 2.0 * ph1) < 1e-9, "hh block {ph1:e}, {ph2:e}");
    assert!(pc1 < 1e-9 * ph1, "the (T^c, Tbar^c) block stays zero to rounding: {pc1:e}");
}

#[test]
fn c6_the_counts() {
    assert_eq!(c6_counts(), (0, 1));
}

// ------------------------------------------------------------------ the verdict branches

fn is_miss(v: &Verdict, tag: &str) -> bool { matches!(v, Verdict::Miss(s) if s.contains(tag)) }

#[test]
fn the_verdict_functions_have_exactly_the_stake_branches() {
    let hit = Verdict::Hit;
    // C1
    assert_eq!(c1([true, true, false, true, false], 0.8), hit);
    assert!(is_miss(&c1([true, true, true, true, false], 0.8), "MISS-reps"));
    assert!(is_miss(&c1([true, true, false, true, false], 0.6), "MISS-fraction"));
    assert!(is_miss(&c1([true, true, false, true, false], 0.98), "MISS-fraction"));
    // C2
    assert_eq!(c2(1, 0.239), hit);
    assert!(is_miss(&c2(2, 0.3), "MISS-long"));
    assert!(is_miss(&c2(1, 0.05), "MISS-band"));
    assert!(is_miss(&c2(1, 0.5), "MISS-band"));
    assert!(is_miss(&c2(0, 0.0), "MISS-none"));
    // C2b
    assert_eq!(c2b(0.1092), hit);
    assert!(is_miss(&c2b(0.114), "MISS-high"));
    assert!(is_miss(&c2b(0.104), "MISS-low"));
    // C3
    assert_eq!(c3(7.84e15, 9.95e15), hit);
    assert!(is_miss(&c3(8.0e15, 1.3e16), "MISS-epoch"));
    assert!(is_miss(&c3(4.0e15, 9.0e15), "MISS-band"));
    assert!(is_miss(&c3(7.84e15, 6.0e15), "MISS-band"));
    // C4
    assert_eq!(c4(0.7, 0.3, 0), hit);
    assert!(is_miss(&c4(0.95, 0.3, 0), "MISS-sharp-high"));
    assert!(is_miss(&c4(0.4, 0.3, 0), "MISS-sharp-low"));
    assert!(is_miss(&c4(0.7, 0.6, 0), "MISS-zeta-high"));
    assert!(is_miss(&c4(0.7, 0.05, 0), "MISS-zeta-low"));
    assert!(is_miss(&c4(0.7, 0.3, 1), "horizon"));
    // C5, C6
    let z = count_monomials(true);
    assert_eq!(c5(&z, 0, true), hit);
    assert!(matches!(c5(&z, 1, true), Verdict::Miss(_)));
    assert!(matches!(c5(&z, 0, false), Verdict::Miss(_)));
    assert!(matches!(c5(&count_monomials(false), 0, true), Verdict::Miss(_)));
    assert_eq!(c6(0, 1), hit);
    assert!(matches!(c6(1, 1), Verdict::Miss(_)));
    assert!(matches!(c6(0, 0), Verdict::Miss(_)));
}
