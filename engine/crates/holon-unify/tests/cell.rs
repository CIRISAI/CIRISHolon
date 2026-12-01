//! CELL1: the entropy per boundary cell of the walk. Stake: conformance/unify/CELL1_STAKE.md.
//! Fast tests run by default; the campaign runs are `#[ignore]` and print their numbers.

use holon_unify::cell::*;
use std::f64::consts::PI;

fn lcg(s: &mut u64) -> f64 {
    *s = s.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
    ((*s >> 11) as f64) / ((1u64 << 53) as f64)
}

#[test]
fn eigenvalues_of_a_toeplitz_tridiagonal() {
    let n = 40;
    let mut a = vec![0.0; n * n];
    for i in 0..n {
        if i + 1 < n {
            a[(i + 1) * n + i] = 1.0;
            a[i * n + i + 1] = 1.0;
        }
    }
    let ev = eig_sym(&mut a, n);
    let mut want: Vec<f64> = (1..=n).map(|j| 2.0 * (j as f64 * PI / (n as f64 + 1.0)).cos()).collect();
    want.sort_by(|x, y| x.partial_cmp(y).unwrap());
    for (x, y) in ev.iter().zip(&want) {
        assert!((x - y).abs() < 1e-12, "{x} {y}");
    }
}

#[test]
fn eigenvalues_of_a_dense_symmetric_match_trace_and_frobenius() {
    let n = 30;
    let mut s = 7u64;
    let mut a = vec![0.0; n * n];
    for i in 0..n {
        for j in 0..=i {
            let v = lcg(&mut s) - 0.5;
            a[i * n + j] = v;
            a[j * n + i] = v;
        }
    }
    let tr: f64 = (0..n).map(|i| a[i * n + i]).sum();
    let fro: f64 = a.iter().map(|x| x * x).sum();
    let ev = eig_sym(&mut a.clone(), n);
    assert!((ev.iter().sum::<f64>() - tr).abs() < 1e-12);
    assert!((ev.iter().map(|x| x * x).sum::<f64>() - fro).abs() < 1e-11);
}

#[test]
fn hermitian_eigenvalues_pauli_y_chain() {
    // [[0,-i],[i,0]] has eigenvalues -1, +1
    let ev = eig_herm(&[0.0, 0.0, 0.0, 0.0], &[0.0, -1.0, 1.0, 0.0], 2);
    assert!((ev[0] + 1.0).abs() < 1e-14 && (ev[1] - 1.0).abs() < 1e-14, "{ev:?}");
}

#[test]
fn walk_scalar_part_is_the_product_of_cosines_exactly() {
    let mut s = 3u64;
    for _ in 0..200 {
        let q = [(lcg(&mut s) - 0.5) * 2.0 * PI, (lcg(&mut s) - 0.5) * 2.0 * PI, (lcg(&mut s) - 0.5) * 2.0 * PI];
        let (w, _) = walk_quat(q, false);
        assert!((w - q[0].cos() * q[1].cos() * q[2].cos()).abs() < 1e-12);
    }
}

#[test]
fn walk_is_two_pi_periodic_in_each_momentum() {
    let q = [0.7, -1.3, 2.1];
    let (w0, v0) = walk_quat(q, false);
    for ax in 0..3 {
        let mut p = q;
        p[ax] += 2.0 * PI;
        let (w1, v1) = walk_quat(p, false);
        assert!((w0 - w1).abs() < 1e-12);
        for i in 0..3 {
            assert!((v0[i] - v1[i]).abs() < 1e-12);
        }
    }
}

#[test]
fn eight_cones_for_the_walk_and_the_naive_row() {
    assert_eq!(count_cones(Row::Walk), 8);
    assert_eq!(count_cones(Row::Naive), 8);
}

#[test]
fn p4_wrong_sign_breaks_the_time_symmetry() {
    let q = [0.9, 1.1, 0.6];
    let w = walk_quat(q, true).0;
    assert!((w - q[0].cos() * q[1].cos() * q[2].cos()).abs() > 1e-3, "{w}");
}

/// P1: the critical chain, c = 1: S(2L) - S(L) = (1/3) ln 2.
#[test]
fn p1_critical_chain_log_coefficient() {
    // H = -cos q, filled where cos q > 0
    let p = |q: f64| vec![(if q.cos() > 0.0 { 1.0 } else { 0.0 }, 0.0)];
    // the step function is not analytic: use a fine Fourier grid
    let s = |l: usize| chain_segment_entropy(&p, 1, l, 16384);
    let (s32, s64, s128) = (s(32), s(64), s(128));
    let want = (2.0f64).ln() / 3.0;
    assert!((s64 - s32 - want).abs() < 1e-2, "{} vs {}", s64 - s32, want);
    assert!((s128 - s64 - want).abs() < 1e-2, "{} vs {}", s128 - s64, want);
}

/// P1b: the naive chain at m = 0 has two cones, c = 2: S(2L) - S(L) = (2/3) ln 2.
#[test]
fn p1b_naive_chain_massless_has_two_cones() {
    // n = (sin q, 0, 0)/|sin q|, with a tiny mass along y so n is defined: m = 1e-9
    let p = |q: f64| {
        let d = [q.sin(), 1e-9, 0.0];
        let s = (d[0] * d[0] + d[1] * d[1]).sqrt();
        vec![(0.5, 0.0), (-d[0] / s / 2.0, d[1] / s / 2.0), (-d[0] / s / 2.0, -d[1] / s / 2.0), (0.5, 0.0)]
    };
    let s = |l: usize| chain_segment_entropy(&p, 2, l, 16384);
    let (s16, s32, s64) = (s(16), s(32), s(64));
    let want = 2.0 * (2.0f64).ln() / 3.0;
    assert!((s32 - s16 - want).abs() < 2e-2, "{}", s32 - s16);
    assert!((s64 - s32 - want).abs() < 2e-2, "{}", s64 - s32);
}

/// P2: the dimer with the singlet across the cell boundary has exactly ln 2 per cut; inside, 0.
#[test]
fn p2_dimer_chain_ln2_per_cut() {
    let across = |q: f64| vec![(0.5, 0.0), (-q.cos() / 2.0, q.sin() / 2.0), (-q.cos() / 2.0, -q.sin() / 2.0), (0.5, 0.0)];
    let inside = |_q: f64| vec![(0.5, 0.0), (-0.5, 0.0), (-0.5, 0.0), (0.5, 0.0)];
    for l in [4usize, 9] {
        let s = chain_segment_entropy(&across, 2, l, 256) / 2.0;
        assert!((s - (2.0f64).ln()).abs() < 1e-10, "{s}");
        let z = chain_segment_entropy(&inside, 2, l, 256) / 2.0;
        assert!(z.abs() < 1e-10, "{z}");
    }
}

/// P3 (staked: CTM and correlation matrix agree to 1e-6 per chain; else the mapping of ENTROPY.md 2
/// FAILS and the correlation matrix alone is the record). The measured outcome is FAILS: this test
/// asserts the disagreement, so the failed mapping cannot be re-used silently.
#[test]
fn p3_ctm_mapping_fails_against_the_correlation_matrix() {
    for &(qy, m) in &[(0.1f64.asin(), 0.1f64), (0.5f64.asin(), 0.5), (PI / 2.0, 1.0)] {
        let corr = s_cut(Row::Naive, 0, qy, 1e-12, 16.0, 128);
        let ctm = ctm_s1d(m);
        assert!((corr - ctm).abs() > 1e-2, "m={m}: corr {corr} ctm {ctm}");
    }
    // the correlation value at m = 1 is exactly (1/2) ln 2
    let c1 = s_cut(Row::Naive, 0, PI / 2.0, 1e-12, 16.0, 128);
    assert!((c1 - 0.5 * (2.0f64).ln()).abs() < 1e-9, "{c1}");
}

/// The CTM series agrees with itself where it is exact: lam -> 0 decouples (S -> 0) and lam -> 1 is critical (S grows).
#[test]
fn ctm_series_limits() {
    assert!(s_ti(1e-6) < 1e-9);
    assert!(s_ti(0.999) > s_ti(0.9));
}

/// P5: the naive row's cut entropy has the symmetries the fold would use.
#[test]
fn p5_naive_cut_symmetries() {
    let (a, b) = (0.7f64, 1.9f64);
    let s0 = s_cut(Row::Naive, 0, a, b, 16.0, 96);
    for (qy, qz) in [(b, a), (-a, b), (a, -b), (2.0 * PI - a, b)] {
        let s = s_cut(Row::Naive, 0, qy, qz, 16.0, 96);
        assert!((s - s0).abs() < 1e-9, "{s} {s0}");
    }
}

#[test]
fn entropy_formula_limits() {
    assert!(entropy_nu(&[0.0, 1.0]).abs() < 1e-15);
    assert!((entropy_nu(&[0.5]) - (2.0f64).ln()).abs() < 1e-15);
}

#[test]
fn species_rule_numbers() {
    let (lo, mid, hi) = species_total(0.0944);
    assert!(lo < mid && mid < hi);
    assert!((cell_length(1.0) - 2.0).abs() < 1e-15);
}

// ---- campaign runs (ignored by default) ----------------------------------------------------

fn parse_env<T: std::str::FromStr>(k: &str, d: T) -> T {
    std::env::var(k).ok().and_then(|v| v.parse().ok()).unwrap_or(d)
}

fn row_of(s: &str) -> Row {
    match s {
        "walk" => Row::Walk,
        "naive" => Row::Naive,
        _ => Row::WalkWrongSign,
    }
}

/// One piece of a campaign: CELL_ROW, CELL_AXIS, CELL_G, CELL_LFAC, CELL_LCAP, CELL_I0, CELL_I1.
/// Prints `PIECE row axis g lfac lcap i0 i1 sum` (the pieces add; k = total/g^2).
#[test]
#[ignore]
fn run_piece() {
    let row = row_of(&std::env::var("CELL_ROW").unwrap_or("walk".into()));
    let axis: usize = parse_env("CELL_AXIS", 0);
    let g: usize = parse_env("CELL_G", 32);
    let lfac: f64 = parse_env("CELL_LFAC", 16.0);
    let lcap: usize = parse_env("CELL_LCAP", 96);
    let i0: usize = parse_env("CELL_I0", 0);
    let i1: usize = parse_env("CELL_I1", g);
    let t = std::time::Instant::now();
    let s = k_cell_rows(row, axis, g, lfac, lcap, i0, i1);
    println!(
        "PIECE {:?} {} {} {} {} {} {} {:.17e} secs={:.1}",
        row, axis, g, lfac, lcap, i0, i1, s, t.elapsed().as_secs_f64()
    );
}

/// The CTM k of the naive row on a G grid.
#[test]
#[ignore]
fn run_ctm() {
    let g: usize = parse_env("CELL_G", 256);
    println!("CTM naive g={} k={:.10}", g, k_naive_ctm(g));
}

/// Diagnostic: for the naive chain, the correlation S_cut(m) against the CTM, and the lambda* that
/// would make 4 S_TI(lambda*) equal it.
#[test]
#[ignore]
fn run_p3_diagnostic() {
    for &m in &[0.05f64, 0.1, 0.2, 0.5, 0.8, 1.0, 1.2, 1.4] {
        let qy = m.min(1.0).asin();
        let mm = qy.sin();
        // add a z part to reach m: sin^2 qy + sin^2 qz = m^2; for m>1 use both
        let (qy, qz) = if m <= 1.0 { (qy, 1e-12) } else { ((m * m / 2.0).sqrt().asin(), (m * m / 2.0).sqrt().asin()) };
        let mm = if m <= 1.0 { mm } else { m };
        let sc = s_cut(Row::Naive, 0, qy, qz, 16.0, 192);
        let sc2 = s_cut(Row::Naive, 0, qy, qz, 32.0, 384);
        let (mut lo, mut hi) = (1e-12f64, 1.0 - 1e-12);
        for _ in 0..200 {
            let mid = 0.5 * (lo + hi);
            if 4.0 * s_ti(mid) > sc { hi = mid } else { lo = mid }
        }
        println!("m={mm:.4} corr={sc:.9} corr(2x)={sc2:.9} ctm={:.9} ratio={:.6} lam*={:.6} lam(map)={:.6}", ctm_s1d(mm), sc / ctm_s1d(mm), lo, (-2.0 * mm.asinh()).exp());
    }
}
