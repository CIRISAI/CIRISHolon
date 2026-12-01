//! Referee tests for S. Bevins, arXiv:2610.17500 (see `holon::bevins`). Exact arithmetic only.
//! `m = 20` and the plants at `m = 20` are `#[ignore]`d here (debug-build speed); the example
//! `bevins_verify` runs them in release.

use holon::bevins::*;

fn upstream_path() -> String {
    format!("{}/../../../conformance/rank/bevins/upstream_qubit_T-m10-upper-15.json", env!("CARGO_MANIFEST_DIR"))
}

// ------------------------------------------------------------------ the ring ----

#[test]
fn ring_minimal_polynomials_and_identities() {
    let z = Q24::z();
    // Phi_24(zeta) = zeta^8 - zeta^4 + 1 = 0, zeta^24 = 1, zeta^12 = -1
    let zeta = Q24::zeta(1);
    assert!(zeta.pow(8).sub(&zeta.pow(4)).add(&Q24::one()).is_zero());
    assert_eq!(zeta.pow(24), Q24::one());
    assert_eq!(zeta.pow(12), Q24::int(-1));
    // z = (1 + i sqrt3)/2 : primitive sixth root, z^2 = z - 1, z^3 = -1, z(1-z) = 1
    let z_direct = Q24::one().add(&Q24::i().mul(&Q24::sqrt3())).mul(&Q24::ratio(1, 2));
    assert_eq!(z, z_direct);
    assert_eq!(z.mul(&z), z.sub(&Q24::one()));
    assert_eq!(z.pow(3), Q24::int(-1));
    assert_eq!(z.mul(&Q24::one().sub(&z)), Q24::one());
    assert!(z.mul(&z).sub(&z).add(&Q24::one()).is_zero(), "x^2 - x + 1 is z's minimal polynomial");
    // radicals
    assert_eq!(Q24::i().mul(&Q24::i()), Q24::int(-1));
    assert_eq!(Q24::sqrt2().mul(&Q24::sqrt2()), Q24::int(2));
    assert_eq!(Q24::sqrt3().mul(&Q24::sqrt3()), Q24::int(3));
    assert_eq!(Q24::sqrt6().mul(&Q24::sqrt6()), Q24::int(6));
    // sqrt2 is the e^{i pi/4} + e^{-i pi/4}; zeta^3 = (1+i)/sqrt2
    assert_eq!(Q24::zeta(3).mul(&Q24::sqrt2()), Q24::one().add(&Q24::i()));
}

#[test]
fn ring_conjugation_norm_inverse() {
    let z = Q24::z();
    assert_eq!(z.conj(), Q24::one().sub(&z), "conj z = 1 - z");
    assert_eq!(z.mul(&z.conj()), Q24::one(), "|z| = 1");
    assert_eq!(Q24::i().conj(), Q24::i().neg());
    assert_eq!(Q24::sqrt3().conj(), Q24::sqrt3());
    assert_eq!(Q24::sqrt2().conj(), Q24::sqrt2());
    let x = Q24::one().add(&Q24::sqrt3()).add(&Q24::i().mul(&Q24::sqrt2()));
    assert_eq!(x.conj().conj(), x);
    // x * conj x is real (fixed by conjugation)
    let a = x.mul(&x.conj());
    assert_eq!(a.conj(), a);
    // the field norm of a unit root is 1, of 2 is 2^8, of (1+i) is 2^4
    assert_eq!(z.norm(), Q24::one());
    assert_eq!(Q24::int(2).norm(), Q24::int(256));
    assert_eq!(Q24::one().add(&Q24::i()).norm(), Q24::int(16));
    // exact inverse
    for v in [x, Q24::one().add(&Q24::sqrt3()), Q24::sqrt6().add(&Q24::z()), norm_n(), kappa()] {
        assert_eq!(v.mul(&v.inv().unwrap()), Q24::one());
    }
    assert!(Q24::zero().inv().is_none());
    // |f|^2 = (1+sqrt3)^2 + |1+i|^2 = 6 + 2 sqrt3
    let f0 = Q24::one().add(&Q24::sqrt3());
    let f1 = Q24::one().add(&Q24::i());
    assert_eq!(f0.mul(&f0.conj()).add(&f1.mul(&f1.conj())), norm_n());
    // Galois: sigma_5 sends i -> ? (zeta^6 -> zeta^30 = zeta^6): i is fixed; sqrt3 -> sqrt3? check consistency
    assert_eq!(Q24::i().galois(5), Q24::i());
}

#[test]
fn ring_sympy_round_trip_and_zeta_table() {
    // the sympy-style strings stabrank uses, parsed exactly
    let s = "-2/9 + 2*sqrt(3)/9 + I*(2/9 + 2*sqrt(3)/9)";
    let v = Q24::parse(s).unwrap();
    let want = Q24::ratio(-2, 9)
        .add(&Q24::ratio(2, 9).mul(&Q24::sqrt3()))
        .add(&Q24::i().mul(&Q24::ratio(2, 9).add(&Q24::ratio(2, 9).mul(&Q24::sqrt3()))));
    assert_eq!(v, want);
    assert_eq!(Q24::parse("4*sqrt(2)/9").unwrap(), Q24::int(4).mul(&Q24::sqrt2()).mul(&Q24::ratio(1, 9)));
    assert_eq!(Q24::parse("2*sqrt(6)/27 - 2*sqrt(2)*I/9").unwrap().to_sympy(), "2*sqrt(6)/27 + I*(-2*sqrt(2)/9)");
    // to_sympy . parse is the identity on every zeta power (this checks the expansion table)
    for j in 0..24 {
        let q = Q24::zeta(j);
        assert_eq!(Q24::parse(&q.to_sympy()).unwrap(), q, "zeta^{j}: {}", q.to_sympy());
    }
    for q in [Q24::z(), Q24::sqrt6().mul(&Q24::ratio(5, 12)), kappa(), norm_n().inv().unwrap()] {
        assert_eq!(Q24::parse(&q.to_sympy()).unwrap(), q);
    }
    assert!(Q24::parse("sqrt(5)").is_err());
}

// ---------------------------------------------------------------- the paper ----

#[test]
fn dictionary_eq5_eq6() {
    check_dictionary().unwrap();
}

#[test]
fn eq7_base_identity_reduced_and_dense() {
    let e7 = paper_eq7();
    assert_eq!(reduced_check(&e7), Ok(()));
    let terms = terms_from_words(&e7);
    let r = run(&terms, &target_t(4), Plant::None);
    assert!(r.equal, "{:?}", r.first_bad);
    assert_eq!((r.terms, r.nonzero, r.stabilizer, r.distinct), (3, 3, 3, 3));
}

#[test]
fn eq8_fifteen_words_reduced_and_dense_m10() {
    let e8 = paper_eq8();
    assert_eq!(e8.terms.len(), 15);
    assert_eq!(reduced_check(&e8), Ok(()));
    let r = run(&terms_from_words(&e8), &target_t(10), Plant::None);
    assert!(r.equal, "{:?}", r.first_bad);
    assert_eq!((r.terms, r.nonzero, r.stabilizer, r.distinct), (15, 15, 15, 15));
}

#[test]
fn upstream_json_m10_exact() {
    let text = std::fs::read_to_string(upstream_path()).unwrap();
    let (m, terms) = terms_from_witness_json(&text).unwrap();
    assert_eq!(m, 10);
    let r = run(&terms, &target_t(10), Plant::None);
    assert!(r.equal, "{:?} proportional={:?}", r.first_bad, r.proportional.map(|q| q.to_sympy()));
    assert_eq!((r.terms, r.nonzero, r.stabilizer, r.distinct), (15, 15, 15, 15));
}

#[test]
fn symmetry_and_gluing_statements() {
    let e8 = paper_eq8();
    let g = glue(&e8);
    assert_eq!(g.shared.len(), 6, "supports overlap in exactly six words");
    assert!(g.alpha_eq_z_beta_on_shared, "alpha_w = z beta_w on each shared word");
    assert!(g.table11_ok, "Eq. (11) as printed");
    assert_eq!((g.unmatched_alpha, g.unmatched_beta), (9, 9));
    assert_eq!(g.sum.terms.len(), 24);
    // tau^3 = I, tau(v) = -z v, S fixes v^{⊗5}
    for l in 0..3u8 {
        let (a, s1) = tau(l);
        let (b, s2) = tau(a);
        let (c, s3) = tau(b);
        assert_eq!((c, s1 * s2 * s3), (l, 1));
    }
    // S v^{⊗5} = v^{⊗5} in V^{⊗5} coordinates: expand the image of every v-word under S
    let ab = |ws: &WordSum| expand_ab(ws);
    let vfive = WordSum { k: 5, terms: e8.terms.iter().map(|(w, c)| apply_s(w, c)).collect() };
    assert_eq!(ab(&vfive), v_pow_ab(5), "S(eq8) is a second fifteen-word identity for v^{{⊗5}}");
}

#[test]
fn glued_sum_is_the_printed_table1() {
    let g = glue(&paper_eq8());
    let t1 = paper_table1();
    assert_eq!(t1.terms.len(), 24);
    let mut bad = Vec::new();
    for (w, c) in &g.sum.terms {
        match t1.get(w) {
            Some(c2) if c2 == *c => {}
            other => bad.push((word_str(w), c.to_sympy(), other.map(|q| q.to_sympy()))),
        }
    }
    assert!(bad.is_empty(), "rebuilt vs printed Table 1 differ at {bad:?}");
    assert_eq!(t1.terms.iter().filter(|(w, _)| w[0] == 0).count(), 8);
    assert_eq!(t1.terms.iter().filter(|(w, _)| w[0] == 1).count(), 8);
    assert_eq!(t1.terms.iter().filter(|(w, _)| w[0] == 2).count(), 8);
    let mut suffixes: Vec<_> = t1.terms.iter().map(|(w, _)| w[1..].to_vec()).collect();
    suffixes.sort();
    suffixes.dedup();
    assert_eq!(suffixes.len(), 24, "all 24 suffixes distinct");
}

#[test]
fn m12_both_routes_exact() {
    for (name, ws) in [("rebuilt by the recipe", glue(&paper_eq8()).sum), ("Table 1 as printed", paper_table1())] {
        assert_eq!(reduced_check(&ws), Ok(()), "{name}");
        let r = run(&terms_from_words(&ws), &target_t(12), Plant::None);
        assert!(r.equal, "{name}: {:?}", r.first_bad);
        assert_eq!((r.terms, r.nonzero, r.stabilizer, r.distinct), (24, 24, 24, 24), "{name}");
    }
}

#[test]
fn substitution_identities_eq15_eq16_eq17() {
    let v6 = paper_table1();
    let e = subst_from(&v6);
    // A + C = U, B + C = zU in V^{⊗5}
    let coords = |terms: &Vec<(Word, Q24)>| expand_ab(&WordSum { k: 5, terms: terms.clone() });
    let (c, a1, b1) = (coords(&e.image[0]), coords(&e.image[1]), coords(&e.image[2]));
    let z = Q24::z();
    let omz = Q24::one().sub(&z);
    let u = v_pow_ab(5);
    // E(b) = (1-z) A, E(c) = -z B, E(a) = C
    for x in 0..32 {
        let a_x = a1[x].mul(&omz.inv().unwrap());
        let b_x = b1[x].mul(&z.neg().inv().unwrap());
        assert_eq!(a_x.add(&c[x]), u[x], "A + C = U at {x}");
        assert_eq!(b_x.add(&c[x]), z.mul(&u[x]), "B + C = zU at {x}");
        assert_eq!(c[x].add(&a1[x]), b1[x], "E(a)+E(b)=E(c) at {x}");
        // E(v) = E(a) + z E(b) = U
        assert_eq!(c[x].add(&z.mul(&a1[x])), u[x], "E(v) = U at {x}");
    }
    // each image has 8 words and the three supports are disjoint
    for im in &e.image {
        assert_eq!(im.len(), 8);
    }
    let mut all: Vec<_> = e.image.iter().flat_map(|im| im.iter().map(|(w, _)| w.clone())).collect();
    all.sort();
    all.dedup();
    assert_eq!(all.len(), 24);
}

#[test]
fn e_applied_to_eq7_gives_v6_and_to_it_v10() {
    let e = subst_from(&paper_table1());
    let (v6, col, zero) = apply_e(&e, &paper_eq7());
    assert_eq!((v6.terms.len(), col, zero), (24, 0, 0));
    assert_eq!(reduced_check(&v6), Ok(()));
    let (v10, col, zero) = apply_e(&e, &paper_table1());
    assert_eq!((v10.terms.len(), col, zero), (192, 0, 0));
    assert_eq!(reduced_check(&v10), Ok(()));
}

// ----------------------------------------------------------------- plants ----

fn plants_convict(label: &str, terms: &[Term], target: &Target) {
    for p in [Plant::Coef, Plant::Phase, Plant::Word, Plant::TargetH] {
        let r = run(terms, target, p);
        assert!(!r.equal, "{label}: plant {p:?} was NOT convicted");
        assert!(r.first_bad.is_some());
        if p == Plant::TargetH {
            assert!(r.proportional.is_none(), "{label}: H-type target must not even be proportional");
        }
    }
}

#[test]
fn plants_fail_at_m4_m10_m12() {
    plants_convict("m4", &terms_from_words(&paper_eq7()), &target_t(4));
    plants_convict("m10 words", &terms_from_words(&paper_eq8()), &target_t(10));
    let text = std::fs::read_to_string(upstream_path()).unwrap();
    let (_, up) = terms_from_witness_json(&text).unwrap();
    plants_convict("m10 upstream", &up, &target_t(10));
    plants_convict("m12", &terms_from_words(&paper_table1()), &target_t(12));
}

// ------------------------------------------------------------------- m = 20 ----

#[test]
#[ignore = "dense 2^20: run in release (the example does)"]
fn m20_exact_dense() {
    let e = subst_from(&paper_table1());
    let (v10, _, _) = apply_e(&e, &paper_table1());
    let r = run(&terms_from_words(&v10), &target_t(20), Plant::None);
    assert!(r.equal, "{:?}", r.first_bad);
    assert_eq!((r.terms, r.nonzero, r.stabilizer, r.distinct), (192, 192, 192, 192));
}
