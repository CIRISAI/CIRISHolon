//! STABFID-6B instrument tests (`conformance/rank/STABFID6B_PREREG.md`). Development uses
//! n = 1, 2, 3 (where theorems decide everything) and PLANTED objectives only: no test runs the
//! minimiser on the real 4-qubit objective.
use holon::stabalign::{check_complex, pauli_mul_sign, Opts};
use holon::stabfid::*;
use holon::stabfid_min::*;

fn sqrt3() -> f64 {
    3f64.sqrt()
}

/// `|F>`: Bloch vector (1,1,1)/sqrt3.
fn face_amps() -> [(f64, f64); 2] {
    let c = ((1.0 + 1.0 / sqrt3()) / 2.0).sqrt();
    let s = ((1.0 - 1.0 / sqrt3()) / 2.0).sqrt();
    let w = std::f64::consts::FRAC_PI_4;
    [(c, 0.0), (s * w.cos(), s * w.sin())]
}

fn face_power(n: usize) -> Vec<f64> {
    let f = face_amps();
    let dim = 1usize << n;
    let mut v = vec![0.0; 2 * dim];
    for x in 0..dim {
        let (mut re, mut im) = (1.0f64, 0.0f64);
        for q in 0..n {
            let (a, b) = f[(x >> q) & 1];
            let (r2, i2) = (re * a - im * b, re * b + im * a);
            re = r2;
            im = i2;
        }
        v[x] = re;
        v[dim + x] = im;
    }
    v
}

fn exhaustive() -> Opts {
    Opts { prune: false, ..Default::default() }
}

#[test]
fn isotropic_counts_match_the_closed_forms() {
    let c = |n: usize| (1..=n).map(|r| isotropic_subspaces(n, r).len()).collect::<Vec<_>>();
    assert_eq!(c(3), vec![63, 315, 135]);
    assert_eq!((1..=3).map(|r| isotropic_subspaces(3, r).len() << r).sum::<usize>(), 2_466);
    assert_eq!(c(4), vec![255, 5_355, 11_475, 2_295]);
    let p4: Vec<usize> = (1..=4).map(|r| isotropic_subspaces(4, r).len() << r).collect();
    assert_eq!(p4, vec![510, 21_420, 91_800, 36_720]);
    assert_eq!(p4.iter().sum::<usize>(), 150_450);
}

#[test]
fn product_of_commuting_paulis_has_the_stated_sign() {
    // on 2 qubits XX * ZZ = -YY (stab-align's sign function, which enumeration B and the alignment search share)
    let n = 2;
    let xx = 0b11u32;
    let zz = 0b11u32 << n;
    assert_eq!(pauli_mul_sign(xx, zz, n), -1);
    assert_eq!(pauli_mul_sign(zz, xx, n), -1);
}

#[test]
fn enumerations_a_and_b_agree_as_sets_modulo_phase_n1_to_4() {
    for (n, count) in [(1usize, 6usize), (2, 60), (3, 1_080), (4, 36_720)] {
        let a = enumerate_a(n);
        let b = enumerate_b(n);
        assert_eq!(a.len(), count, "A count at n={n}");
        assert_eq!(b.len(), count, "B count at n={n}");
        assert!(tables_equal_mod_phase(&a, &b), "A and B differ at n={n}");
    }
}

#[test]
fn pb2_one_dropped_state_is_caught_by_count_and_by_set_equality() {
    let a = enumerate_a(4);
    let b = enumerate_b(4);
    let mut keep = vec![true; a.len()];
    keep[12_345] = false;
    let a_dropped = a.filter(&keep);
    assert_ne!(a_dropped.len(), b.len(), "the count check must fire");
    assert!(!tables_equal_mod_phase(&a_dropped, &b), "the set check must fire");
}

#[test]
fn canonical_phases_removes_a_global_unit() {
    let ph = [4u8, 3, 1, 4, 0, 4, 4, 2];
    let c = canonical_phases(&ph);
    assert_eq!(c, vec![4, 0, 2, 4, 1, 4, 4, 3]);
    let shifted: Vec<u8> = ph.iter().map(|&e| if e == 4 { 4 } else { (e + 3) & 3 }).collect();
    assert_eq!(canonical_phases(&shifted), c);
}

#[test]
fn certifier_decides_the_one_qubit_boundary_exactly() {
    // F_min(n=1) = (3+sqrt3)/6 = 0.788675...: the rounded face state is below 0.7887 and not below 0.7886
    let t = enumerate_a(1);
    let v = round_zi(&face_power(1), 20);
    assert!(certified_below(&v, &t, 7887, 10_000));
    assert!(!certified_below(&v, &t, 7886, 10_000));
    assert!(!certified_below_quarter(&v, &t) == true);
    let ((num, den), _) = max_fidelity(&v, &t);
    let f = num as f64 / den as f64;
    assert!((f - (3.0 + sqrt3()) / 6.0).abs() < 1e-5, "{f}");
}

#[test]
fn g4_known_answer_states_are_not_below_a_quarter_at_n4() {
    let t = enumerate_a(4);
    let tb = enumerate_b(4);
    for bits in [20u32, 16] {
        let v = round_zi(&face_power(4), bits);
        assert!(!certified_below_quarter(&v, &t));
        assert!(!certified_below_quarter(&v, &tb));
        let ((num, den), _) = max_fidelity(&v, &t);
        let f = num as f64 / den as f64;
        let want = (7.0 + 4.0 * sqrt3()) / 36.0; // ((3+sqrt3)/6)^4 = 0.386894...
        assert!((f - want).abs() < 1e-4, "bits {bits}: {f} vs {want}");
        assert!((0.38689..0.38690).contains(&(want + 4e-7)) || (want - 0.38689).abs() < 1e-5);
    }
    // a stabilizer state reads F = 1
    let mut z = vec![(0i64, 0i64); 16];
    z[0] = (1 << 20, 0);
    assert_eq!(max_fidelity(&z, &t).0, (1, 1));
    assert_eq!(max_fidelity(&z, &tb).0, (1, 1));
    assert!(!certified_below_quarter(&z, &t));
}

#[test]
fn alignment_lemma11_holds_at_n3_and_the_projector_route_gives_the_same_f0() {
    let t = enumerate_a(3);
    for seed in 1..=16u64 {
        let v = round_zi(&haar_state(900_000 + seed, 8), 10);
        let al = check_complex(3, &v, &exhaustive());
        assert_eq!((1..=3).map(|r| (al.nodes[r] as usize) << r).sum::<usize>(), 2_466);
        assert!(al.aligned, "every state on at most 3 qubits is aligned (Corollary 3), seed {seed}");
        let ((num, den), _) = max_fidelity(&v, &t);
        assert_eq!(holon_reduce(al.p, al.q), (num, den), "F_0 by projectors vs by the stabilizer list");
    }
}

fn holon_reduce(a: u128, b: u128) -> (u128, u128) {
    reduce(a, b)
}

#[test]
fn alignment_g1_at_n4_on_64_seeded_states() {
    let t = enumerate_a(4);
    for seed in 1..=64u64 {
        let v = round_zi(&haar_state(900_000 + seed, 16), 10);
        let al = check_complex(4, &v, &exhaustive());
        assert_eq!((1..=4).map(|r| (al.nodes[r] as usize) << r).sum::<usize>(), 150_450);
        assert!(!al.violated.iter().any(|r| (1..=3).contains(r)), "seed {seed}: Lemma 11 violated");
        assert!(al.p * 100_000 >= 23_636 * al.q, "seed {seed}: below the chain floor");
        let ((num, den), _) = max_fidelity(&v, &t);
        assert_eq!(reduce(al.p, al.q), (num, den));
    }
}

#[test]
fn alignment_check_fires_on_a_synthetic_violation() {
    // a control that can fail: a state whose F_0 is below 1/4 would flag rank 0 (F_4 = 1/4 > F_0) -
    // here the verdict function is fed a Raw with F_1 > F_0 at n = 4 and must name the ranks
    use holon::stabalign::{verdict, Raw, RankMax};
    let rm = |r: usize, a: i64| RankMax { r, a, gens: vec![], s: 0 };
    let raw = Raw { n: 4, norm: 1, ranks: vec![rm(0, 1), rm(1, 16), rm(2, 16), rm(3, 16), rm(4, 4)], nodes: vec![0; 5] };
    let al = verdict(&raw);
    assert!(!al.aligned);
    assert!(al.violated.contains(&1) && al.violated.contains(&2) && al.violated.contains(&3));
}

#[test]
fn planted_reduction_removes_exactly_the_states_at_or_above_t_and_reads_below_a_quarter() {
    let full = enumerate_a(4);
    let centre = round_zi(&haar_state(100_001 + 4 * 8, 16), 20); // a rung-0.2475 centre
    let (tn, td) = (99u128, 400u128);
    let (keep, removed) = planted_reduction(&full, &centre, tn, td);
    assert_eq!(keep.iter().filter(|&&k| !k).count(), removed);
    assert!(removed > 0 && removed < full.len());
    let red = full.filter(&keep);
    assert_eq!(red.len(), full.len() - removed);
    // F_red(phi0) < t by construction, hence below 1/4 on the reduced set (PB1) and NOT on the full set (G8)
    assert!(certified_below(&centre, &red, tn, td));
    assert!(certified_below_quarter(&centre, &red));
    assert!(!certified_below_quarter(&centre, &full), "G8: the centre is not a violation");
    // both enumerations agree on the reduced set and on the reduced verdict
    let b = enumerate_b(4);
    let (keep_b, removed_b) = planted_reduction(&b, &centre, tn, td);
    assert_eq!(removed_b, removed);
    assert!(certified_below_quarter(&centre, &b.filter(&keep_b)));
    assert!(!certified_below_quarter(&centre, &b));
}

#[test]
fn qp_matches_a_hand_solution() {
    // two constraints in 1-D: p0 + 1*d <= tau ; p1 - 1*d <= tau ; p0 = 0.30, p1 = 0.28. mu = 0.1
    // min tau + d^2/(2 mu): tau = max(0.30 + d, 0.28 - d); minimiser at 0.30 + d = 0.28 - d -> d = -0.01 (|d| small enough that
    // the quadratic term does not move it: derivative of the active branch is 1 + d/mu on the 0.30 side, i.e. d < -mu crosses),
    // so the optimum is d = -0.01 only if ... check numerically against the dual: d* = -mu*(l0*g0 + l1*g1), l0 + l1 = 1.
    let (d, tau, _) = solve_qp(&[0.30, 0.28], &[vec![1.0], vec![-1.0]], 0.1, 500, 1e-12);
    // l0 = l, l1 = 1 - l, d = -0.1 (2 l - 1), tau = 0.30 + d = 0.28 - d  =>  d = -0.01, l = 0.55
    assert!((d[0] + 0.01).abs() < 1e-9, "{d:?}");
    assert!((tau - 0.29).abs() < 1e-9, "{tau}");
    // trust region binds when the model is lopsided: p0 = 0.30, p1 = 0.0: tau = 0.30 + d, minimised by d = -mu = -0.1
    let (d, tau, _) = solve_qp(&[0.30, 0.0], &[vec![1.0], vec![-1.0]], 0.1, 500, 1e-12);
    assert!((d[0] + 0.1).abs() < 1e-9 && (tau - 0.20).abs() < 1e-9, "{d:?} {tau}");
}

#[test]
fn pipeline_at_n1_returns_the_one_qubit_minimum_within_1e9() {
    let t = enumerate_a(1);
    let obj = Obj::new(&t);
    let cfg = Cfg::frozen();
    let want = (3.0 + sqrt3()) / 6.0;
    for seed in 1..=8u64 {
        let r = minimise(&obj, &haar_state(seed, 2), &cfg);
        assert!((r.f - want).abs() < 1e-9, "seed {seed}: {} vs {want} ({:?})", r.f, r.exit);
    }
}

#[test]
fn pipeline_at_n2_and_n3_never_goes_below_the_chain_floor() {
    // theorems decide: F >= c1 c2 / 2 = 0.5705 at n = 2, >= 0.3805 at n = 3 (paper chain, rounded down here)
    for (n, floor) in [(2usize, 0.5705f64), (3, 0.3805)] {
        let t = enumerate_a(n);
        let obj = Obj::new(&t);
        let cfg = Cfg::frozen();
        for seed in 1..=3u64 {
            let r = minimise(&obj, &haar_state(seed, 1 << n), &cfg);
            assert!(r.f >= floor - 1e-9, "n={n} seed {seed}: {} below the proved floor {floor}", r.f);
            assert!(r.exit != Exit::Failed);
        }
    }
}

#[test]
fn pb1_power_a_start_at_the_planted_centre_stays_a_hit() {
    let full = enumerate_a(4);
    let (tn, td) = (99u128, 400u128);
    let centre = round_zi(&haar_state(100_001 + 8 * 4, 16), 20);
    let (keep, _) = planted_reduction(&full, &centre, tn, td);
    let red = full.filter(&keep);
    let obj = Obj::new(&red);
    let cfg = Cfg::frozen();
    let r = polish(&obj, &zi_to_f64(&centre), cfg.mu0, &cfg);
    assert!(r.f <= obj.max_p(&zi_to_f64(&centre)) + 1e-12, "the polish never raises the true maximum");
    let v = round_zi(&r.phi, 20);
    assert!(certified_below_quarter(&v, &red), "polished state must certify on the reduced set");
}

#[test]
fn flat_surrogate_is_deterministic_and_lowers_the_fourth_moment() {
    let (phi, it, f, g) = flat_start(8_192, 4);
    let (phi2, it2, f2, _) = flat_start(8_192, 4);
    assert_eq!((phi.clone(), it, f), (phi2, it2, f2));
    assert!(it <= 2_000);
    let h = haar_state(8_192, 16);
    assert!(f < pauli_fourth(&h, 4), "the surrogate must decrease from the Haar start");
    assert!(g >= 0.0);
}
