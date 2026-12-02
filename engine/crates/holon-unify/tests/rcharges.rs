//! RCHARGES1: plants and stakes. The stake is `conformance/unify/RCHARGES1_STAKE.md` (frozen).

use holon_unify::rcharges::*;

const NMAX: u32 = 48;

fn sorted(mut v: Vec<ArmA>) -> Vec<ArmA> {
    v.sort();
    v
}

// ---------------------------------------------------------------- plants

/// P-naive: "The congruence search agrees, set for set, with a second routine that builds each
/// term's charge by summing field charges from a term list."
#[test]
fn p_naive_term_list_agrees_with_the_congruences() {
    for sw in [Switches::FULL, Switches::NO_GAUGINO] {
        assert_eq!(sorted(arm_a(NMAX, sw)), sorted(arm_a_naive(NMAX, sw)));
    }
    assert!(!arm_a(NMAX, Switches::FULL).is_empty());
}

/// P-anomaly: "With the gaugino contribution removed from A5, arm A's solution set over N = 3..48
/// is empty (A_3 - A_2 becomes 1 - h = 1)."
#[test]
fn p_anomaly_without_the_gaugino_arm_a_is_empty() {
    assert!(arm_a(NMAX, Switches::NO_GAUGINO).is_empty());
    let (a3, a2) = anomalies(4, 1, 0, false);
    assert_eq!(a3 - a2, 1);
}

/// P-count: "From the fermion content, (A_3, A_2) at (N, q, h) = (4, 1, 0) is (3, 1); at (6, 1, 0)
/// it is (3, 1) and A5 fails (2 != 0 mod 3)."
#[test]
fn p_count_anomalies_from_the_fermion_content() {
    assert_eq!(anomalies(4, 1, 0, true), (3, 1));
    assert!(a5_holds(4, 1, 0, true));
    assert_eq!(anomalies(6, 1, 0, true), (3, 1));
    assert_eq!(eta(6), 3);
    assert!(!a5_holds(6, 1, 0, true));
    // The hand values hold for every (q, h): A_3 = 6(q-1)+3, A_2 = 6(q-1)+(h-1)+2.
    for q in 0..8u32 {
        for h in 0..8u32 {
            let (qi, hi) = (q as i64, h as i64);
            assert_eq!(anomalies(4, q, h, true), (6 * (qi - 1) + 3, 6 * (qi - 1) + (hi - 1) + 2));
        }
    }
}

/// P-texture: "(N, q, h, h', a) = (6, 2, 4, 1, 3) is a texture, with g = 3. (4, 1, 0, 1, 0) is not
/// (B2 fails)."
#[test]
fn p_texture_known_member_and_non_member() {
    assert!(is_texture(6, 2, 4, 1, 3));
    let t = Texture { n: 6, q: 2, h: 4, hp: 1, a: 3 };
    assert_eq!(residual(&t), 3);
    assert!(textures(NMAX).contains(&t));
    assert!(!is_texture(4, 1, 0, 1, 0));
    assert!(!textures(NMAX).contains(&Texture { n: 4, q: 1, h: 0, hp: 1, a: 0 }));
}

/// P-residual: "At the texture (9, 2, 7, 1, 3) the full group forbids the proton operator (4q = 8
/// != 2 mod 9) and the surviving Z_3^R allows it (8 = 2 mod 3). A search that tests the full group
/// instead of the surviving one reports a count above 0 for R3; the test asserts that it does."
#[test]
fn p_residual_full_group_test_reports_a_false_count() {
    assert!(is_texture(9, 2, 7, 1, 3));
    let t = Texture { n: 9, q: 2, h: 7, hp: 1, a: 3 };
    assert_eq!(residual(&t), 3);
    assert!(full_group_forbids_proton(&t));
    assert!(!residual_forbids_proton(&t));
    let wrong = textures(NMAX).iter().filter(|t| full_group_forbids_proton(t)).count();
    assert!(wrong > 0);
}

// ---------------------------------------------------------------- stakes

/// R1: "HIT iff the solution set over N = 3..48 is exactly {(4, 1, 0), (4, 3, 0)}."
#[test]
fn r1_arm_a_is_unique() {
    assert_eq!(
        sorted(arm_a(NMAX, Switches::FULL)),
        vec![ArmA { n: 4, q: 1, h: 0 }, ArmA { n: 4, q: 3, h: 0 }]
    );
}

/// R2: "At each arm-A solution: 16 16 16 16 forbidden (4q != 2), 10 10 forbidden, and the
/// matter-parity-breaking charge counts 16 10 (q + h), 16 16 16 (3q) and 16 10 10 (q + 2h) all
/// different from 2. HIT iff all hold at every solution. No verdict if arm A has no solution."
#[test]
fn r2_the_solution_forbids_the_decay_and_the_parity_breakers() {
    let sols = arm_a(NMAX, Switches::FULL);
    assert!(!sols.is_empty(), "no verdict: arm A has no solution");
    let two = |t: &[&str], s: &ArmA| (term_charge(t, s.q, s.h) - 2).rem_euclid(s.n as i64) == 0;
    for s in &sols {
        assert!(!two(&["16", "16", "16", "16"], s), "{s:?}: 16 16 16 16 allowed");
        assert!(!two(&MU, s), "{s:?}: 10 10 allowed");
        assert!(!two(&["16", "10"], s), "{s:?}: 16 10 allowed");
        assert!(!two(&["16", "16", "16"], s), "{s:?}: 16 16 16 allowed");
        assert!(!two(&["16", "10", "10"], s), "{s:?}: 16 10 10 allowed");
    }
}

/// R3: "Over all textures with N = 3..48: the number whose surviving symmetry forbids the proton
/// operator is 0. HIT iff textures exist (count above 0) and that number is 0."
#[test]
fn r3_four_dimensions_cannot_hold_it() {
    let ts = textures(NMAX);
    assert!(!ts.is_empty(), "no verdict: no texture exists");
    let n = ts.iter().filter(|t| residual_forbids_proton(t)).count();
    assert_eq!(n, 0);
}

/// R4: "Over the same textures: the number whose surviving symmetry forbids 10 10 is 0. HIT iff
/// textures exist and that number is 0."
#[test]
fn r4_nor_the_higgsino_mass() {
    let ts = textures(NMAX);
    assert!(!ts.is_empty(), "no verdict: no texture exists");
    let n = ts.iter().filter(|t| residual_forbids_mu(t)).count();
    assert_eq!(n, 0);
}
