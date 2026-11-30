//! RUNNING1 (`conformance/unify/RUNNING1_STAKE.md`): two-loop running, thresholds, the scale at which
//! `alpha_1 = alpha_2`, and the plants and reproductions the stake fixed before any code.

use holon_unify::{proton::lifetime_years, running::*, units::*, Refuse};

fn close(a: f64, b: f64, tol: f64) -> bool { (a - b).abs() <= tol }

fn old_inputs() -> Inputs {
    Inputs { inv_alpha_em: ALPHA_EM_INV_MZ, sin2_theta_w: SIN2_THETA_W_MZ, alpha_s: ALPHA_S_MZ }
}

// ---- coefficients, entry by entry (Martin-Vaughn 4.4-4.5; Langacker-Polonsky Table 3; Buttazzo B.1) ----

#[test]
fn mssm_coefficients_are_martin_vaughn() {
    assert_eq!(MSSM_2L.b, [33.0 / 5.0, 1.0, -3.0]);
    assert_eq!(MSSM_2L.bij, [[199.0 / 25.0, 27.0 / 5.0, 88.0 / 5.0], [9.0 / 5.0, 25.0, 24.0], [11.0 / 5.0, 9.0, 14.0]]);
    assert_eq!(MSSM_2L.c, [[26.0 / 5.0, 14.0 / 5.0, 18.0 / 5.0], [6.0, 6.0, 2.0], [4.0, 4.0, 0.0]]);
}

#[test]
fn standard_model_coefficients_are_machacek_vaughn() {
    assert_eq!(SM_2L.b, [41.0 / 10.0, -19.0 / 6.0, -7.0]);
    assert_eq!(SM_2L.bij, [[199.0 / 50.0, 27.0 / 10.0, 44.0 / 5.0], [9.0 / 10.0, 35.0 / 6.0, 12.0], [11.0 / 10.0, 9.0 / 2.0, -26.0]]);
    assert_eq!(SM_2L.c, [[17.0 / 10.0, 1.0 / 2.0, 3.0 / 2.0], [3.0 / 2.0, 3.0 / 2.0, 1.0 / 2.0], [2.0, 2.0, 0.0]]);
    // Langacker-Polonsky Table 3 decimals
    assert!(close(SM_2L.bij[0][0], 3.98, 1e-9) && close(SM_2L.bij[0][1], 2.7, 1e-9) && close(SM_2L.bij[0][2], 8.8, 1e-9));
    assert!(close(MSSM_2L.bij[0][0], 7.96, 1e-9) && close(MSSM_2L.bij[0][2], 17.6, 1e-9));
}

// ---- the integrator against what is built ----

#[test]
fn one_loop_mode_reproduces_the_built_one_loop_running() {
    let mut cfg = Config::gauge_only(1.0e3);
    cfg.two_loop = false;
    cfg.inputs = old_inputs();
    for mu in [1.0e3 * 1.0001, 1.35e16, 1.0e10] {
        let st = run_two_loop(&cfg, mu).unwrap();
        let want = run_with_threshold(1.0e3, mu).unwrap();
        for i in 0..3 { assert!(close(st.inv[i], want[i], 1e-6), "mu {mu:e} i {i}: {} vs {}", st.inv[i], want[i]); }
    }
    let mut sm = Config::standard_model_alone();
    sm.two_loop = false;
    sm.inputs = old_inputs();
    let st = run_two_loop(&sm, 1.35e16).unwrap();
    let want = run_one_loop(inverse_couplings_at_mz(), SM, M_Z_GEV, 1.35e16).unwrap();
    for i in 0..3 { assert!(close(st.inv[i], want[i], 1e-6)); }
}

#[test]
fn running_is_additive_across_a_midpoint() {
    let cfg = Config::stake(3.0e3);
    let st0 = run_two_loop(&cfg, 1.0e4).unwrap();
    let (t0, tm, t1) = (1.0e4_f64.ln(), 1.0e9_f64.ln(), 1.0e15_f64.ln());
    let direct = advance(&st0, &cfg, true, t0, t1).unwrap();
    let mid = advance(&st0, &cfg, true, t0, tm).unwrap();
    let via = advance(&mid, &cfg, true, tm, t1).unwrap();
    for i in 0..3 { assert!(close(direct.inv[i], via.inv[i], 1e-6), "{i}"); }
    for k in 0..3 { assert!(close(direct.y[k], via.y[k], 1e-6), "y{k}"); }
}

#[test]
fn the_integrator_refuses_bad_scales_and_poles() {
    let cfg = Config::stake(3.0e3);
    assert!(run_two_loop(&cfg, 0.0).is_err());
    assert!(run_two_loop(&cfg, -5.0).is_err());
    assert!(matches!(run_two_loop(&cfg, 1.0e30), Err(Refuse::NotFinite(_))));
}

#[test]
fn halving_the_step_does_not_move_the_answer() {
    let a = Config::stake(3.0e3);
    let mut b = a.clone();
    b.step = a.step / 2.0;
    let (ua, ub) = (unification_scale(&a).unwrap(), unification_scale(&b).unwrap());
    assert!(((ua.m_u - ub.m_u) / ub.m_u).abs() < 1e-4, "{:e} {:e}", ua.m_u, ub.m_u);
    assert!(close(ua.inv_u, ub.inv_u, 1e-4) && close(ua.d, ub.d, 1e-4));
}

// ---- published two-loop numbers ----

#[test]
fn pdg_2024_alpha_s_prediction_from_exact_unification() {
    // PDG 2024 "Grand Unified Theories", Eqs. 93.9, 93.10: 0.117 at one loop, 0.129 with the two-loop gauge shift.
    let mut one = Config::gauge_only(M_Z_GEV);
    one.two_loop = false;
    let a1 = predict_alpha_s(&one).unwrap();
    assert!(a1 > 0.116 && a1 < 0.118, "{a1}");
    let a2 = predict_alpha_s(&Config::gauge_only(M_Z_GEV)).unwrap();
    assert!(a2 > 0.127 && a2 < 0.131, "{a2}");
}

#[test]
fn langacker_polonsky_table_5b() {
    // Table 5b, inputs s^2 = 0.2324, 1/alpha = 127.9: alpha_s = 0.113 (one loop), 0.125 (two loops).
    let inp = Inputs { inv_alpha_em: 127.9, sin2_theta_w: 0.2324, alpha_s: 0.118 };
    let mut one = Config::gauge_only(M_Z_GEV);
    one.inputs = inp;
    one.two_loop = false;
    let a1 = predict_alpha_s(&one).unwrap();
    assert!(a1 > 0.111 && a1 < 0.115, "{a1}");
    let mut two = Config::gauge_only(M_Z_GEV);
    two.inputs = inp;
    let a2 = predict_alpha_s(&two).unwrap();
    assert!(a2 > 0.123 && a2 < 0.127, "{a2}");
}

// ---- the stake's regions, on cell edges ----

#[test]
fn the_five_outcomes_are_exclusive_and_edges_belong_to_the_band() {
    let u = |m: f64, d: f64| Unification { m_u: m, inv_u: 24.0, d, state: State { inv: [24.0; 3], y: [0.0; 3] } };
    assert_eq!(classify(Some(&u(1.25e16, 0.69))), Outcome::Met);
    assert_eq!(classify(Some(&u(1.85e16, -0.69))), Outcome::Met);
    assert_eq!(classify(Some(&u(1.2499e16, 0.0))), Outcome::MissScaleLow);
    assert_eq!(classify(Some(&u(1.8501e16, 0.0))), Outcome::MissScaleHigh);
    assert_eq!(classify(Some(&u(1.5e16, 0.6901))), Outcome::MissMismatch);
    assert_eq!(classify(Some(&u(1.5e16, -0.6901))), Outcome::MissMismatch);
    assert_eq!(classify(None), Outcome::NoMeet);
}

// ---- plants ----

#[test]
fn plant_standard_model_alone_does_not_meet() {
    let cfg = Config::standard_model_alone();
    let u = unification_scale(&cfg).unwrap();
    assert!(u.m_u < 1.25e16, "SM alpha1 = alpha2 at {:e}", u.m_u);
    let st = run_two_loop(&cfg, 1.35e16).unwrap();
    let hi = st.inv.iter().cloned().fold(f64::MIN, f64::max);
    let lo = st.inv.iter().cloned().fold(f64::MAX, f64::min);
    assert!(hi - lo > 6.0, "spread {}", hi - lo);
    assert!(u.d.abs() > 0.69, "D {}", u.d);
}

#[test]
fn plant_swapping_b1_and_b2_removes_the_meeting() {
    let mut cfg = Config::stake(3.0e3);
    cfg.swap_b12 = true;
    match unification_scale(&cfg) {
        Err(_) => {}
        Ok(u) => assert!(u.m_u < 1.25e16 || u.m_u > 1.85e16, "{:e}", u.m_u),
    }
    assert_eq!(classify(unification_scale(&cfg).ok().as_ref()), Outcome::NoMeet);
}

#[test]
fn plant_halving_the_top_term_moves_alpha3_by_the_stated_amount() {
    let full = Config::stake(3.0e3);
    let mut half = full.clone();
    half.top_term = 0.5;
    let a = run_two_loop(&full, 1.35e16).unwrap().inv[2];
    let b = run_two_loop(&half, 1.35e16).unwrap().inv[2];
    let shift = a - b;
    assert!(shift > 0.02 && shift < 0.07, "1/alpha_3 shift {shift}");
}

// ---- the run (prints; read with --nocapture) ----

#[test]
fn run_report() {
    println!("RUNNING1 two-loop table (PDG 2024 inputs, tan beta 50, DR-bar at m_S)");
    for (ms, tb) in [(1.0e3, 50.0), (3.0e3, 50.0), (1.0e4, 50.0), (3.0e3, 45.0), (3.0e3, 55.0)] {
        let mut cfg = Config::stake(ms);
        cfg.tan_beta = tb;
        match unification_scale(&cfg) {
            Ok(u) => {
                let tau = lifetime_years(u.m_u, u.inv_u, 1.0).unwrap();
                println!(
                    "mS {ms:.0e} tb {tb}: M_U {:.4e}  1/aU {:.4}  1/a3 {:.4}  D {:+.4} ({:+.3}%)  verdict {:?}  tau_p {:.3e} yr  y(M_U) {:?}",
                    u.m_u, u.inv_u, u.state.inv[2], u.d, 100.0 * u.d / u.inv_u, classify(Some(&u)), tau, u.state.y
                );
            }
            Err(e) => println!("mS {ms:.0e} tb {tb}: {e:?}"),
        }
    }
    println!("m_S scan, tan beta 50 (secondary rows, no stake):");
    for ms in [M_Z_GEV, 300.0, 500.0, 1.0e3, 1.5e3, 2.0e3, 3.0e3, 5.0e3, 1.0e4, 3.0e4, 1.0e5] {
        let u = unification_scale(&Config::stake(ms)).unwrap();
        println!("  mS {ms:>9.1}: M_U {:.4e}  1/aU {:.4}  D {:+.4}  {:?}", u.m_u, u.inv_u, u.d, classify(Some(&u)));
    }
    for edge in [EPOCH_GEV.1, EPOCH_GEV.0] {
        let (mut lo, mut hi) = (M_Z_GEV.ln(), 1.0e6_f64.ln());
        for _ in 0..60 {
            let mid = 0.5 * (lo + hi);
            if unification_scale(&Config::stake(mid.exp())).unwrap().m_u > edge { lo = mid } else { hi = mid }
        }
        println!("  M_U = {edge:.2e} at m_S = {:.4e} GeV", (0.5 * (lo + hi)).exp());
    }
    let mut nc = Config::stake(3.0e3);
    nc.dr_conversion = false;
    let u = unification_scale(&nc).unwrap();
    println!("3 TeV, conversion off: M_U {:.4e} 1/aU {:.4} D {:+.4}", u.m_u, u.inv_u, u.d);
    let mut ny = Config::stake(3.0e3);
    ny.yukawa = false;
    let u = unification_scale(&ny).unwrap();
    println!("3 TeV, no Yukawa terms: M_U {:.4e} 1/aU {:.4} D {:+.4}", u.m_u, u.inv_u, u.d);
    let mut half = Config::stake(3.0e3);
    half.top_term = 0.5;
    let u = unification_scale(&half).unwrap();
    let a = run_two_loop(&Config::stake(3.0e3), 1.35e16).unwrap().inv[2];
    let b = run_two_loop(&half, 1.35e16).unwrap().inv[2];
    println!("P-top: shift of 1/a3 at 1.35e16 {:.4}; half-top M_U {:.4e} D {:+.4}", a - b, u.m_u, u.d);
    let sm = Config::standard_model_alone();
    let u = unification_scale(&sm).unwrap();
    let st = run_two_loop(&sm, 1.35e16).unwrap();
    println!("P-SM: M_U {:.4e} D {:+.4}; at 1.35e16 1/a = {:?}", u.m_u, u.d, st.inv);
    let mut sw = Config::stake(3.0e3);
    sw.swap_b12 = true;
    println!("P-swap: {:?}; 1/alpha at 1e16: {:?}", unification_scale(&sw).map(|u| u.m_u), run_two_loop(&sw, 1.0e16).map(|s| s.inv));
}
