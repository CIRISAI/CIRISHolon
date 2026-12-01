//! TRIPLET1 (`conformance/unify/TRIPLET1_STAKE.md`): the plants and exact checks the stake fixed.
//! The verdicts on T1..T8 and TC1..TC3 are data printed by the example `triplet1`, not assertions:
//! only the plants and equation checks must hold. Written before `src/triplet.rs`.

use holon_unify::running::{self, Config, Inputs, MSSM_2L};
use holon_unify::triplet::{self, read, *};
use holon_unify::{charges::Colour, proton, spectrum};

fn rel(a: f64, b: f64) -> f64 { (a - b).abs() / b.abs().max(1e-300) }

// ------------------------------------------------------------------ P-K: the species and the two-loop rule

#[test]
fn p_k_species_sums_and_weights() {
    let mut tot = [0.0f64; 3];
    let mut kw = 0.0;
    let mut per_family = [0.0f64; 3];
    let mut per_family_k = 0.0;
    for s in species() {
        for i in 0..3 { tot[i] += s.db[i] * s.count as f64; }
        kw += k_weight(s.db) * s.count as f64;
        if s.count == 3 {
            for i in 0..3 { per_family[i] += s.db[i]; }
            per_family_k += k_weight(s.db);
        }
    }
    let want = [5.0 / 2.0, 25.0 / 6.0, 4.0];
    for i in 0..3 { assert!((tot[i] - want[i]).abs() < 1e-12, "species sum {i}: {} vs {}", tot[i], want[i]); }
    assert!((kw - 2.0).abs() < 1e-12, "K weights sum {kw}");
    assert!(per_family_k.abs() < 1e-12, "a family's K weight {per_family_k}");
    // a family is a complete SU(5) content: equal Db on the three couplings (2/3 each)
    for i in 0..3 { assert!((per_family[i] - 2.0 / 3.0).abs() < 1e-12, "family Db {i}: {}", per_family[i]); }
    // a complete 5 + 5-bar: triplet pair plus doublet pair
    let five = [TRIPLET_PAIR.b[0] + DOUBLET_PAIR.b[0], TRIPLET_PAIR.b[1] + DOUBLET_PAIR.b[1], TRIPLET_PAIR.b[2] + DOUBLET_PAIR.b[2]];
    for i in 0..3 { assert!((five[i] - 1.0).abs() < 1e-12, "5+5bar Db {i}: {}", five[i]); }
    assert!((k_weight(TRIPLET_PAIR.b) + 12.0 / 5.0).abs() < 1e-12);
    assert!((k_weight(DOUBLET_PAIR.b) - 12.0 / 5.0).abs() < 1e-12);
}

#[test]
fn p_k_two_loop_rule_returns_the_mssm() {
    let got = b_ij_from(&mssm_chiral_content(), [0.0, 2.0, 3.0]);
    for i in 0..3 {
        for j in 0..3 {
            assert!(rel(got[i][j], MSSM_2L.bij[i][j]) < 1e-12, "b_{}{}: {} vs {}", i + 1, j + 1, got[i][j], MSSM_2L.bij[i][j]);
        }
    }
    // and the added pairs are the staked numbers
    let t = TRIPLET_PAIR.bij;
    let want_t = [[8.0 / 75.0, 0.0, 32.0 / 15.0], [0.0, 0.0, 0.0], [4.0 / 15.0, 0.0, 34.0 / 3.0]];
    let d = DOUBLET_PAIR.bij;
    let want_d = [[9.0 / 25.0, 9.0 / 5.0, 0.0], [3.0 / 5.0, 7.0, 0.0], [0.0, 0.0, 0.0]];
    for i in 0..3 {
        for j in 0..3 {
            assert!((t[i][j] - want_t[i][j]).abs() < 1e-12, "triplet bij {i}{j}");
            assert!((d[i][j] - want_d[i][j]).abs() < 1e-12, "doublet bij {i}{j}");
        }
    }
}

// ------------------------------------------------------------------ P-reduce, P-epi, P-1loop, P-fault

#[test]
fn p_reduce_no_thresholds_is_the_engine() {
    for m_s in [1000.0, 3000.0] {
        let cfg = Config { tan_beta: 50.0, ..Config::stake(m_s) };
        let want = running::unification_scale(&cfg).unwrap();
        let got = unify(&Setup::new(cfg.clone()), &[]).unwrap();
        assert!(rel(got.m_g, want.m_u) < 1e-6, "M_U {} vs {}", got.m_g, want.m_u);
        assert!(rel(got.inv_g, want.inv_u) < 1e-6, "1/alpha_U {} vs {}", got.inv_g, want.inv_u);
        assert!((got.d - want.d).abs() < 1e-6, "D {} vs {}", got.d, want.d);
    }
}

#[test]
fn p_epi_thresholds_off_is_running1() {
    for (m_s, want) in [(3000.0, 2.31e35), (1000.0, 9.05e35)] {
        let cfg = Config { tan_beta: 50.0, ..Config::stake(m_s) };
        let u = unify(&Setup::new(cfg), &[]).unwrap();
        let tau = proton::lifetime_years(u.m_g, u.inv_g, 1.0).unwrap();
        assert!(rel(tau, want) < 0.01, "e+ pi0 at {m_s}: {tau:.3e} vs {want:.3e}");
    }
}

fn one_loop_cfg(m_s: f64) -> Config {
    Config { two_loop: false, yukawa: false, dr_conversion: false, ..Config::stake(m_s) }
}

#[test]
fn p_1loop_matches_murayama_pierce_eq3() {
    for m_s in [300.0, 1000.0, 5000.0] {
        let cfg = one_loop_cfg(m_s);
        let (m_hc, u) = solve_m_hc(&Setup::new(cfg.clone())).unwrap();
        let want = one_loop_m_hc(cfg.inputs.inverse_couplings(), m_s);
        assert!(rel(m_hc, want) < 1e-6, "m_S {m_s}: {m_hc:.6e} vs {want:.6e}");
        assert!(u.d.abs() < 1e-6, "D at the solution {}", u.d);
    }
}

#[test]
fn p_fault_flipped_triplet_sign_is_caught() {
    let cfg = one_loop_cfg(1000.0);
    let want = one_loop_m_hc(cfg.inputs.inverse_couplings(), 1000.0);
    let s = Setup { fault: Fault::FlipTripletSign, ..Setup::new(cfg) };
    match solve_m_hc(&s) {
        Err(_) => {}
        Ok((m, _)) => assert!(rel(m, want) > 0.10, "flipped sign still gives {m:.3e} against {want:.3e}"),
    }
}

// ------------------------------------------------------------------ P-DW, P-wrong

#[test]
fn p_dw_matrix_and_effective_mass() {
    for (m, mp) in [(1.5e16, 1.5e13), (1.0e16, 3.0e16), (2.0e16, 5.0e10)] {
        let t = Texture { m11: 0.0, m_mix: m, m_prime: mp };
        let inv = t.inverse_11().unwrap();
        assert!(rel(inv, -mp / (m * m)) < 1e-12, "inverse (1,1) {inv} vs {}", -mp / (m * m));
        assert!(rel(t.m_eff().unwrap(), m * m / mp) < 1e-12);
        assert!(t.doublets_light());
        let x = t.triplet_masses();
        assert!(rel(x[0] * x[1], m * m) < 1e-9, "x+ x- = {}", x[0] * x[1]);
        assert!(rel(x[0] - x[1], mp) < 1e-9);
    }
    // M' = 0: the operator is absent
    let t0 = Texture { m11: 0.0, m_mix: 1.5e16, m_prime: 0.0 };
    assert!(t0.m_eff().is_none(), "M' = 0 must give no dimension-five operator");
    // a direct 10 10 mass is not DW
    let bad = Texture { m11: 1.0e16, m_mix: 1.5e16, m_prime: 1.0e15 };
    assert!(!bad.doublets_light());
}

#[test]
fn p_wrong_textures_restore_or_enhance_the_rate() {
    let m_u = 1.6e16;
    // (a) the 45 off and a direct 10 10 mass: M_eff = M_U, doublets not light
    let a = Texture { m11: m_u, m_mix: 0.0, m_prime: 0.0 };
    assert!(rel(a.m_eff().unwrap(), m_u) < 1e-12);
    assert!(!a.doublets_light());
    // (b) the DW texture at r = 1 and r = 100
    let b1 = Texture { m11: 0.0, m_mix: m_u, m_prime: m_u };
    assert!(rel(b1.m_eff().unwrap(), m_u) < 1e-12, "r = 1 loses the suppression");
    let b100 = Texture { m11: 0.0, m_mix: m_u, m_prime: 100.0 * m_u };
    assert!(rel(b100.m_eff().unwrap(), m_u / 100.0) < 1e-12);
}

// ------------------------------------------------------------------ P-C and TC2

#[test]
fn p_c_the_enumeration_recovers_the_standard_model() {
    let s16 = read::sixteen();
    let ten = read::ten();
    let name = |p: &(usize, usize)| format!("{} {}", s16[p.0].name, s16[p.1].name);
    let names = |c: &read::Member| read::couplings(c, &s16).iter().map(name).collect::<Vec<_>>();
    let d = ten.iter().find(|c| c.name == "D").unwrap();
    let dbar = ten.iter().find(|c| c.name == "Dbar").unwrap();
    let t = ten.iter().find(|c| c.name == "T").unwrap();
    let dn = names(d);
    let dbn = names(dbar);
    assert!(dn.contains(&"Q u^c".to_string()) && dn.contains(&"L N^c".to_string()), "D reads {dn:?}");
    assert!(dbn.contains(&"Q d^c".to_string()) && dbn.contains(&"L e^c".to_string()), "Dbar reads {dbn:?}");
    // fault: a wrong hypercharge on T removes every coupling
    let bad = read::Member { y6: 0, ..*t };
    assert!(read::couplings(&bad, &s16).is_empty(), "T with 6Y = 0 still couples");
    // and the right one does couple
    assert!(!read::couplings(t, &s16).is_empty());
}

#[test]
fn tc2_sixteen_times_sixteen_has_the_ten_once() {
    let parts = read::sixteen_squared();
    let mut dims: Vec<i128> = parts.iter().map(|p| p.0).collect();
    dims.sort();
    assert_eq!(dims, vec![10, 120, 126], "16 x 16 = {parts:?}");
    let ten = parts.iter().find(|p| p.0 == 10).unwrap();
    assert_eq!(ten.1, 1, "the 10 must occur once");
}

// ------------------------------------------------------------------ the survivors: P-4.7e27, P-scale, P-MP, P-MP gauge

#[test]
fn p_4_7e27_p_scale_on_the_survivors() {
    let sv = survivors();
    assert_eq!(sv.len(), 3851, "SPECTRUM-1's survivor count");
    let mut tau: Vec<f64> = sv.iter().map(|r| tau_k_nu(r, r.m_u).unwrap()).collect();
    tau.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let (min, med, max) = (tau[0], tau[tau.len() / 2], tau[tau.len() - 1]);
    assert!(rel(med, 4.71e27) < 0.01, "median {med:.3e}");
    assert!(rel(min, 1.43e27) < 0.01, "min {min:.3e}");
    assert!(rel(max, 4.52e28) < 0.01, "max {max:.3e}");
    // the lifetime scales as M_HC^2
    for k in [0usize, 1925, 3850] {
        let r = &sv[k];
        for m in [1.0e15, 1.0e16, 1.0e17] {
            let ratio = tau_k_nu(r, 2.0 * m).unwrap() / tau_k_nu(r, m).unwrap();
            assert!((ratio - 4.0).abs() < 1e-9, "scale ratio {ratio} at survivor {k}, M_HC {m:e}");
        }
    }
}

#[test]
fn p_mp_lifetime_half() {
    // M_HC = 7.6e16 at Murayama-Pierce's point: within a factor 10 of 6.7e32 yr (the staked W = 0.049 and the 0.139 reading)
    let lo = mp_point_tau(0.049).unwrap();
    let hi = mp_point_tau(0.139).unwrap();
    assert!(lo / 6.7e32 < 10.0 && lo / 6.7e32 > 0.1, "W = 0.049: {lo:.3e}");
    assert!(hi / 6.7e32 < 10.0 && hi / 6.7e32 > 0.1, "W = 0.139: {hi:.3e}");
}

#[test]
fn p_mp_gauge_half() {
    // Murayama-Pierce's central point and 90 % interval (hep-ph/0108104 Eq. 7: 3.5e14 .. 3.6e15 GeV)
    let (central, up, down) = mp_gauge_point(0.1185, 0.0033).unwrap();
    assert!(central > 1.75e14 && central < 7.2e15, "central {central:.3e}");
    let (lo, hi) = (down.min(up), down.max(up));
    assert!(hi >= 3.5e14 && lo <= 3.6e15, "interval [{lo:.3e}, {hi:.3e}] does not overlap [3.5e14, 3.6e15]");
}

// ------------------------------------------------------------------ the arm A offset on one survivor (used by T1)

#[test]
fn the_species_offsets_move_m_hc_as_the_one_loop_shift() {
    let sv = survivors();
    let r = &sv[sv.len() / 2];
    let s0 = Setup::new(Config { tan_beta: 48.9, ..Config::stake(r.t_susy) });
    let s1 = setup_for(r);
    let (m0, u0) = solve_m_hc(&s0).unwrap();
    let (m1, u1) = solve_m_hc(&s1).unwrap();
    assert!(u0.d.abs() < 1e-6 && u1.d.abs() < 1e-6);
    let lw = l_w(&r.sp, r.t_susy);
    // the one-loop shift between the two: exp((5/12) L_w), to the stake's factor-1.25 band
    let pred = (5.0 / 12.0 * lw).exp();
    let got = m1 / m0;
    assert!(got / pred > 0.8 && got / pred < 1.25, "offset shift {got} vs {pred}");
    // the types the example uses
    let _ = (Inputs::PDG24, spectrum::T_WINDOW, Colour::Triplet, triplet::SK_K_NU);
}
