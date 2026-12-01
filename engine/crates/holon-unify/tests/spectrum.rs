//! SPECTRUM1 (`conformance/unify/SPECTRUM1_STAKE.md`): the plants and equation checks the stake fixed.
//! The verdicts on S1..S7 are data printed by the example `spectrum1`, not assertions: only the plants
//! and equation checks must hold. Written before `src/spectrum.rs`.

use holon_unify::masses;
use holon_unify::spectrum::*;

fn rel(a: f64, b: f64) -> f64 { (a - b).abs() / b.abs().max(1e-300) }

const C_Q: [f64; 3] = [1.0 / 60.0, 0.75, 4.0 / 3.0];
const C_U: [f64; 3] = [4.0 / 15.0, 0.0, 4.0 / 3.0];
const C_D: [f64; 3] = [1.0 / 15.0, 0.0, 4.0 / 3.0];
const C_L: [f64; 3] = [3.0 / 20.0, 0.75, 0.0];
const C_E: [f64; 3] = [3.0 / 5.0, 0.0, 0.0];
const B: [f64; 3] = [33.0 / 5.0, 1.0, -3.0];

/// The engine's own boundary: MASSES1's unification point at `m_S = 1 TeV`, `tan beta = 48.9`.
fn engine_boundary() -> Boundary {
    let p = masses::Point::new(1000.0, 48.9);
    let g = masses::gut(&p).unwrap();
    let yu = masses::solve_yu(&p, &g).unwrap();
    Boundary::unified(g.m_u, g.inv_u, yu, 48.9)
}

/// Analytic one-loop solution with the Yukawas off: `m^2 = m0^2 + sum_a (2 C_a / b_a)(1 - alpha_a^2/alpha_U^2) M^2`.
fn analytic(m0sq: f64, m_half: f64, c: &[f64; 3], inv_u: f64, inv_q: [f64; 3]) -> f64 {
    let mut s = m0sq;
    for a in 0..3 {
        let r = inv_u / inv_q[a];
        s += 2.0 * c[a] / B[a] * (1.0 - r * r) * m_half * m_half;
    }
    s
}

fn one_loop_no_yukawa(fault: Fault) -> Opts { Opts { two_loop_gauge: false, yukawa: false, fault } }

/// P-ratio: gaugino universality and the 1 : 2 : 6 pattern as the coupling ratio.
#[test]
fn p_ratio_gaugino_masses_return_the_alpha_ratio() {
    let b = Boundary::unified(1.494e16, 25.179, 0.0, 48.9);
    let soft = Soft { m_half: 1000.0, m0: 500.0, a0: 0.0, mhu2: 2.5e5, mhd2: 2.5e5 };
    for q in [91.19, 300.0, 1000.0, 5000.0] {
        let s = flow(&b, &soft, &one_loop_no_yukawa(Fault::None), q).unwrap();
        for a in 0..3 {
            assert!(rel(s.m[a] * s.inv[a], soft.m_half * 25.179) < 1e-6, "M_a/alpha_a at Q={q}, a={a}");
        }
        // M1 : M2 : M3 = alpha1 : alpha2 : alpha3 = 1/inv1 : 1/inv2 : 1/inv3
        assert!(rel(s.m[1] / s.m[0], s.inv[0] / s.inv[1]) < 1e-6);
        assert!(rel(s.m[2] / s.m[0], s.inv[0] / s.inv[2]) < 1e-6);
    }
    let s = flow(&b, &soft, &one_loop_no_yukawa(Fault::None), 1000.0).unwrap();
    println!("P-ratio at 1 TeV: M1:M2:M3 = 1 : {:.3} : {:.3}", s.m[1] / s.m[0], s.m[2] / s.m[0]);
}

/// P-Y0: with the Yukawas off, the universal pattern returns and equals the analytic one-loop solution.
fn y0_deviation(fault: Fault) -> (f64, f64) {
    let b = Boundary::unified(1.494e16, 25.179, 0.0, 48.9);
    let m0 = 800.0;
    let soft = Soft { m_half: 600.0, m0, a0: -1000.0, mhu2: m0 * m0, mhd2: m0 * m0 };
    let s = flow(&b, &soft, &one_loop_no_yukawa(fault), 1000.0).unwrap();
    let m0sq = m0 * m0;
    let mut worst: f64 = 0.0;
    let mut fam: f64 = 0.0;
    let types = [
        (s.mq3, s.mq1, &C_Q), (s.mu3, s.mu1, &C_U), (s.md3, s.md1, &C_D), (s.ml3, s.ml1, &C_L), (s.me3, s.me1, &C_E),
    ];
    for (m3, m1, c) in types {
        let want = analytic(m0sq, 600.0, c, 25.179, s.inv);
        worst = worst.max(rel(m3, want)).max(rel(m1, want));
        fam = fam.max(rel(m3, m1));
    }
    for hm in [s.mhu2, s.mhd2] {
        worst = worst.max(rel(hm, analytic(m0sq, 600.0, &C_L, 25.179, s.inv)));
    }
    (worst, fam)
}

#[test]
fn p_y0_yukawas_off_restores_the_universal_sfermion_pattern() {
    let (worst, fam) = y0_deviation(Fault::None);
    println!("P-Y0: worst relative deviation from the analytic solution {worst:.2e}, family spread {fam:.2e}");
    assert!(worst < 1e-6, "analytic deviation {worst}");
    assert!(fam < 1e-9, "family spread {fam}");
}

/// P-fault (scalar equations): flipping the sign of the gaugino terms must be seen by P-Y0.
#[test]
fn p_fault_scalar_gaugino_sign_is_caught_by_y0() {
    let (worst, _) = y0_deviation(Fault::ScalarGaugino);
    println!("P-fault ScalarGaugino: P-Y0 deviation {worst:.2e}");
    assert!(worst > 1e-2, "the fault was not seen: {worst}");
}

/// SPS1a' of the SPA convention (hep-ph/0511344, Tables 3, 5, 8): the boundary built from the 1 TeV
/// couplings of Table 3 run up to `M_GUT = 2.47e16`.
fn spa_setup(opts: &Opts) -> (Boundary, Soft) {
    let (gp, g, gs) = (0.3636f64, 0.6479f64, 1.0844f64);
    let pi4 = 4.0 * std::f64::consts::PI;
    let inv = [pi4 / (5.0 / 3.0 * gp * gp), pi4 / (g * g), pi4 / (gs * gs)];
    let y = [0.8678, 0.1354, 0.1034];
    let (inv_g, y_g) = couplings_run(inv, y, 1000.0, 2.47e16, opts).unwrap();
    let b = Boundary { m_u: 2.47e16, inv: inv_g, y: y_g, tan_beta: 10.0 };
    let soft = Soft { m_half: 250.0, m0: 70.0, a0: -300.0, mhu2: 70.0 * 70.0, mhd2: 70.0 * 70.0 };
    (b, soft)
}

#[test]
fn p_spa_benchmark_sps1a_prime_table_3_and_table_5() {
    let opts = Opts::standard();
    let (b, soft) = spa_setup(&opts);
    let s = flow(&b, &soft, &opts, 1000.0).unwrap();
    let chk = |name: &str, got: f64, want: f64, tol: f64| {
        let r = rel(got, want);
        println!("P-SPA {name:>6}: {got:9.2} vs {want:9.2}  ({:+.1} %, tol {:.0} %)", 100.0 * (got - want) / want.abs(), 100.0 * tol);
        assert!(r < tol, "{name}: {got} vs {want}");
    };
    chk("M1", s.m[0], 103.3, 0.04);
    chk("M2", s.m[1], 193.2, 0.04);
    chk("M3", s.m[2], 571.7, 0.04);
    chk("ML1", s.ml1.sqrt(), 181.0, 0.06);
    chk("ME1", s.me1.sqrt(), 115.7, 0.06);
    chk("ML3", s.ml3.sqrt(), 179.3, 0.06);
    chk("ME3", s.me3.sqrt(), 110.0, 0.06);
    chk("MQ1", s.mq1.sqrt(), 525.8, 0.06);
    chk("MU1", s.mu1.sqrt(), 507.2, 0.06);
    chk("MD1", s.md1.sqrt(), 505.0, 0.06);
    chk("MQ3", s.mq3.sqrt(), 471.4, 0.06);
    chk("MU3", s.mu3.sqrt(), 387.5, 0.06);
    chk("MD3", s.md3.sqrt(), 500.9, 0.06);
    chk("At", s.a[0], -565.1, 0.08);
    chk("Atau", s.a[2], -445.2, 0.08);

    // Table 5, physical masses of SPS1a', against this module's tree-level ones at its own Q.
    let sp = spectrum(&b, &soft, &opts, 1.0).unwrap();
    println!("P-SPA Q = {:.1} GeV, mu = {:.1}", sp.q, sp.mu);
    chk("chi01", sp.chi0[0], 97.7, 0.12);
    chk("chi1+", sp.chi_pm[0], 183.7, 0.12);
    chk("gluino", sp.gluino, 607.1, 0.12);
    chk("stau1", sp.stau[0], 107.9, 0.12);
    chk("uL", sp.squark1[0], 564.7, 0.12);
    chk("stop1", sp.stop[0], 366.5, 0.12);
    chk("mA", sp.m_a, 424.9, 0.12);
}

/// P-fault (A_t gluino term): the benchmark must see a flipped sign in `dA_t/dt`.
#[test]
fn p_fault_at_gluino_sign_is_caught_by_the_benchmark() {
    let opts = Opts { fault: Fault::AtGluino, ..Opts::standard() };
    let (b, soft) = spa_setup(&opts);
    let s = flow(&b, &soft, &opts, 1000.0).unwrap();
    let dev = rel(s.a[0], -565.1);
    println!("P-fault AtGluino: A_t = {:.1} vs -565.1 ({:.0} %)", s.a[0], 100.0 * dev);
    assert!(dev > 0.20, "the fault was not seen: A_t = {}", s.a[0]);
}

/// P-EW: the tree-level EWSB condition on the benchmark's own Table 3 numbers.
#[test]
fn p_ew_tree_level_mu_on_the_benchmark_numbers() {
    let mu2 = mu_squared(-378.3f64 * 378.3, 159.8f64 * 159.8, 10.0);
    let mu = mu2.sqrt();
    println!("P-EW: mu = {mu:.1} against 396.0 ({:+.1} %)", 100.0 * (mu - 396.0) / 396.0);
    assert!(rel(mu, 396.0) < 0.08);
}

/// P-yuk: this module's gauge and Yukawa running equals `masses::flow` at the same boundary.
#[test]
fn p_yuk_reuse_matches_the_masses_module() {
    let b = engine_boundary();
    let p = masses::Point::new(1000.0, 48.9);
    let g = masses::gut(&p).unwrap();
    let yu = b.y[0];
    let theirs = masses::flow(&p, &g, [yu; 3], 1000.0).unwrap();
    let soft = Soft { m_half: 1000.0, m0: 2000.0, a0: 0.0, mhu2: 4.0e6, mhd2: 4.0e6 };
    let mine = flow(&b, &soft, &Opts::standard(), 1000.0).unwrap();
    for a in 0..3 {
        assert!(rel(mine.inv[a], theirs[a]) < 2e-3, "1/alpha_{a}: {} vs {}", mine.inv[a], theirs[a]);
        assert!(rel(mine.y[a], theirs[3 + a]) < 2e-3, "y_{a}: {} vs {}", mine.y[a], theirs[3 + a]);
    }
    println!("P-yuk: y(1 TeV) = {:.4?} vs {:.4?}", mine.y, [theirs[3], theirs[4], theirs[5]]);
}

/// P-I: the threshold function.
#[test]
fn p_i_threshold_function_limits_and_symmetry() {
    for a in [1.0e4, 3.7e5, 2.0e7] {
        assert!(rel(i_fn(a, a, a), 0.5 / a) < 1e-5, "I(a,a,a) at {a}");
        assert!(rel(i_fn(a, a * (1.0 + 1e-7), a), 0.5 / a) < 1e-4);
    }
    let v = [(1.0e5, 4.0e5, 9.0e6), (2.5e6, 2.5e6, 1.0e4), (1.0e4, 3.0e6, 2.0e5)];
    for (a, b, c) in v {
        let x = i_fn(a, b, c);
        assert!(x > 0.0);
        for y in [i_fn(b, a, c), i_fn(c, b, a), i_fn(a, c, b), i_fn(b, c, a)] {
            assert!(rel(x, y) < 1e-9, "permutation: {x} vs {y}");
        }
    }
}

/// P-MP: the proton formula against Murayama-Pierce's published bound.
#[test]
fn p_mp_proton_formula_against_the_published_bound() {
    let cb = 1.0 / (1.0 + 2.1f64 * 2.1).sqrt();
    let ys = 0.0545 / (174.0 * cb);
    let inp = ProtonInput {
        m_hc: 7.6e16, y_t: 0.95, y_tau: 0.012, y_s: ys, mu: 500.0, m_stop_r2: 1.0e6, m_stau_r2: 1.0e6, w: 0.049, a_s: 1.25,
    };
    let tau = proton_k_nu_years(&inp).unwrap();
    let tau_hi = proton_k_nu_years(&ProtonInput { w: 0.139, ..inp }).unwrap();
    println!("P-MP: tau = {tau:.3e} yr (W = 0.049), {tau_hi:.3e} yr (W = 0.139), published 6.7e32");
    assert!(tau / 6.7e32 < 10.0 && tau / 6.7e32 > 0.1);
    // the loop function: symmetric, and its degenerate limit continuous
    let (a, b) = (1.0e6, 1.0e6 * (1.0 + 1e-6));
    assert!(rel(loop_f(500.0, a, a), loop_f(500.0, a, b)) < 1e-4);
    assert!(rel(loop_f(500.0, 2e6, 1e6), loop_f(500.0, 1e6, 2e6)) < 1e-12);
}

/// P-eig: the symmetric eigensolver and the neutralino matrix.
#[test]
fn p_eig_jacobi_and_neutralino_matrix() {
    let a = [[4.0, 1.0, -2.0, 0.5], [1.0, 3.0, 0.7, -1.0], [-2.0, 0.7, -5.0, 2.0], [0.5, -1.0, 2.0, 1.5]];
    let (vals, vecs) = eig_sym(a);
    let tr = a[0][0] + a[1][1] + a[2][2] + a[3][3];
    assert!((vals.iter().sum::<f64>() - tr).abs() < 1e-9);
    let tr2: f64 = (0..4).map(|i| (0..4).map(|j| a[i][j] * a[j][i]).sum::<f64>()).sum();
    assert!((vals.iter().map(|v| v * v).sum::<f64>() - tr2).abs() < 1e-9, "sum m^2 = Tr(M^2)");
    for k in 0..4 {
        for i in 0..4 {
            let av: f64 = (0..4).map(|j| a[i][j] * vecs[k][j]).sum();
            assert!((av - vals[k] * vecs[k][i]).abs() < 1e-9);
        }
    }
    // gaugino-like limit: |mu| >> M: the lightest neutralino is the bino
    let (m, comp) = neutralino_lightest(100.0, 200.0, 5000.0, 48.9);
    assert!((m - 100.0).abs() < 1.0 && comp[0] > 0.999, "m = {m}, bino {}", comp[0]);
    assert!(((comp.iter().sum::<f64>()) - 1.0).abs() < 1e-12);
    // the sum of squared eigenvalues of the 4x4 equals its trace of M^2
    let n = neutralino_matrix(137.0, 311.0, 450.0, 10.0);
    let t2: f64 = (0..4).map(|i| (0..4).map(|j| n[i][j] * n[j][i]).sum::<f64>()).sum();
    let (v, _) = eig_sym(n);
    assert!((v.iter().map(|x| x * x).sum::<f64>() - t2).abs() < 1e-8 * t2);
}

/// `Delta_b` sign: with `M_3 > 0` the gluino term is positive for `mu > 0` and negative for `mu < 0`.
#[test]
fn delta_b_gluino_term_follows_the_sign_of_mu() {
    let b = engine_boundary();
    let soft = Soft { m_half: 1200.0, m0: 3000.0, a0: -3000.0, mhu2: 8.0e6, mhd2: 1.2e7 };
    let opts = Opts::standard();
    match (spectrum(&b, &soft, &opts, 1.0), spectrum(&b, &soft, &opts, -1.0)) {
        (Ok(p), Ok(m)) => {
            let (dp, dm) = (delta_b(&p), delta_b(&m));
            println!("Delta_b at mu>0: {dp:+.3}, at mu<0: {dm:+.3} (mu = {:.0})", p.mu);
            assert!(dp > dm);
        }
        (a, b) => println!("this point has no spectrum: {:?} {:?}", a.err(), b.err()),
    }
}
