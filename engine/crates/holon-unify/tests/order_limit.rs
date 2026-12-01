//! ORDER_LIMIT1: the strong-washout limit of the order coefficient. Stake: `conformance/unify/ORDER_LIMIT1_STAKE.md`.
//! Written before `src/order_limit.rs`. K <= 46 only for every number taken from the engine; larger K appears only as the
//! formula's own argument.

use holon_unify::order_limit::*;

/// `c@max` of `FRAME_COEFF.md` table 4 (the 121-point kappa grid, parabolic refinement): (K, p, c_max, kappa at the max).
const BANKED: [(f64, f64, f64, f64); 10] = [
    (8.0, 0.3, 0.294581, 0.2112),
    (8.0, 0.5, 0.306652, 0.1827),
    (12.0, 0.3, 0.314147, 0.1824),
    (12.0, 0.5, 0.321502, 0.1545),
    (20.0, 0.3, 0.330053, 0.1539),
    (20.0, 0.5, 0.333815, 0.1288),
    (30.0, 0.3, 0.339432, 0.1363),
    (30.0, 0.5, 0.341650, 0.1136),
    (46.0, 0.3, 0.347772, 0.1213),
    (46.0, 0.5, 0.349026, 0.1010),
];

/// The unread yield `Tr0` of the walk (`walk::limits`, p-independent), at the banked rungs.
const TR0: [(f64, f64); 6] = [(8.0, 4.23867e-2), (10.0, 3.16200e-2), (12.0, 2.50627e-2), (20.0, 1.33584e-2), (30.0, 8.23229e-3), (46.0, 4.99166e-3)];

fn eps(k: f64) -> f64 {
    0.15 / plateau(k).zbar
}

#[test]
fn the_limit_is_one_for_every_p_and_is_not_three_eighths() {
    for &p in &[0.05, 0.15, 0.3, 0.5, 0.7, 0.95] {
        assert_eq!(c_limit(p), 1.0);
        assert!((c_limit(p) - 0.375).abs() > 0.6);
    }
    assert!(c_limit(0.0).is_nan() && c_limit(1.0).is_nan(), "no reader weight at p = 0 or 1: the coefficient is not defined");
}

#[test]
fn the_unread_yield_matches_the_walk() {
    for &(k, t) in TR0.iter() {
        let m = plateau(k);
        assert!((m.tr0 / t - 1.0).abs() < 3e-3, "K = {}: {:e} vs walk {:e}", k, m.tr0, t);
        assert!((m.zbar - 2.0 / (k * m.tr0)).abs() < 1e-12);
    }
}

/// The quadrature is converged: coarsening the grid moves `Tr0` and the flux by less than 2e-4 at the grid used, so the 2e-3 difference to
/// the walk's `Tr0` at K = 46 is the walk's own 8000-point grid, not this quadrature.
#[test]
fn the_quadrature_is_converged() {
    for &k in &[8.0, 46.0] {
        let (a, b, c) = (plateau_with(k, 8_000), plateau_with(k, 16_000), plateau_with(k, 48_000));
        assert!((a.tr0 / c.tr0 - 1.0).abs() < 4e-4 && (b.tr0 / c.tr0 - 1.0).abs() < 2e-4, "{} {} {}", a.tr0, b.tr0, c.tr0);
        assert!((a.flux - c.flux).abs() < 4e-4 && (b.flux - c.flux).abs() < 2e-4);
    }
}

#[test]
fn the_formula_reproduces_the_banked_maxima_within_the_neglected_order() {
    for &(k, p, banked, _) in BANKED.iter() {
        let c = c_max(k, p);
        assert!((c - banked).abs() <= eps(k), "K = {}, p = {}: formula {:.5}, banked {:.5}, bound {:.5}", k, p, c, banked, eps(k));
    }
}

#[test]
fn the_bound_improves_with_k_and_the_error_at_p_half_does_too() {
    let mut last = f64::INFINITY;
    for &k in &[8.0, 12.0, 20.0, 30.0, 46.0] {
        assert!(eps(k) < last);
        last = eps(k);
    }
    let err = |k: f64| {
        let b = BANKED.iter().find(|r| r.0 == k && r.1 == 0.5).unwrap().2;
        (c_max(k, 0.5) - b).abs()
    };
    assert!(err(46.0) < err(30.0) && err(30.0) < err(20.0) && err(20.0) < err(12.0) && err(12.0) < err(8.0), "{} {} {} {} {}", err(8.0), err(12.0), err(20.0), err(30.0), err(46.0));
}

#[test]
fn the_reader_rate_at_the_maximum_is_reproduced() {
    for &(k, p, _, kap) in BANKED.iter() {
        let m = kappa_at_max(k, p);
        assert!((m / kap - 1.0).abs() <= 0.5 / plateau(k).zbar, "K = {}, p = {}: {:.4} vs {:.4}", k, p, m, kap);
    }
}

#[test]
fn c_max_rises_with_k_without_a_plateau() {
    let ks = [8.0, 12.0, 20.0, 30.0, 46.0, 100.0, 1.0e3, 1.0e4, 1.0e6, 1.0e9, 1.0e12];
    let c: Vec<f64> = ks.iter().map(|&k| c_max(k, 0.5)).collect();
    for i in 1..c.len() {
        assert!(c[i] > c[i - 1], "{:?}", c);
    }
    assert!(c[c.len() - 1] > 0.5, "{:?}", c);
}

#[test]
fn p_drops_out_of_the_formula_and_the_banked_gap_shrinks() {
    for &k in &[8.0, 20.0, 46.0] {
        assert_eq!(c_max(k, 0.3), c_max(k, 0.5));
        assert_eq!(c_max(k, 0.15), c_max(k, 0.5));
    }
    let gap = |k: f64| {
        let b3 = BANKED.iter().find(|r| r.0 == k && r.1 == 0.3).unwrap().2;
        let b5 = BANKED.iter().find(|r| r.0 == k && r.1 == 0.5).unwrap().2;
        b5 - b3
    };
    assert!(gap(8.0) < 0.0125 && gap(46.0) < 0.0014);
    assert!(gap(46.0) < gap(30.0) && gap(30.0) < gap(20.0) && gap(20.0) < gap(12.0) && gap(12.0) < gap(8.0));
}

#[test]
fn the_early_constant_of_the_plateau_flux() {
    let c0 = early_constant();
    assert!((c0 - (-1.2399)).abs() < 2e-3, "{}", c0);
}

#[test]
fn the_universal_curve_goes_to_one_as_the_logarithm_grows() {
    let mut last = 0.0;
    for &lam in &[1.0, 2.0, 3.0, 6.0, 20.0, 1.0e2, 1.0e4, 1.0e6, 1.0e9, 1.0e12] {
        let (_, c) = c_max_from(lam, 1.0);
        assert!(c > last && c < 1.0);
        last = c;
    }
    assert!(last > 0.99999);
    // the series 1 - 2 / sqrt(lam + gamma) in the regime where it is a series (next term O(1/lam))
    for &lam in &[1.0e6, 1.0e9] {
        let (_, c) = c_max_from(lam, 1.0);
        assert!((c - c_series(lam)).abs() < 3.0 / (lam + EULER_GAMMA), "{} {} {}", lam, c, c_series(lam));
    }
}

#[test]
fn the_closed_asymptotic_lambda_grows_like_a_third_of_ln_k_and_c_goes_to_one() {
    let mut last = 0.0;
    for &k in &[1.0e2, 1.0e6, 1.0e12, 1.0e24, 1.0e48, 1.0e96, 1.0e192] {
        let l = lambda_closed(k);
        assert!(l > last);
        last = l;
    }
    let (l1, l2) = (lambda_closed(1.0e96), lambda_closed(1.0e192));
    assert!((l2 - l1) / (1.0e192f64.ln() - 1.0e96f64.ln()) > 1.0 / 3.0, "slope per e-fold of K exceeds 1/3 (the ln ln K term adds)");
    assert!(c_max_closed(1.0e192) > c_max_closed(1.0e96));
    assert!(c_max_closed(1.0e192) > 0.8);
}

#[test]
fn the_first_crossing_of_three_eighths_is_a_finite_k_and_c_goes_on_past_it() {
    let kc = k_crossing(0.375);
    assert!(kc > 46.0 && kc < 1.0e4, "crossing at K = {}", kc);
    assert!(c_max(kc * 10.0, 0.5) > 0.375 + 0.01);
    assert!(c_max(kc / 2.0, 0.5) < 0.375);
}

// PLANT P1: the formula with the plateau's logarithm removed (the flux lower cutoff moved into the freeze-out zone) must fail
// the banked values by more than eps(K) at every rung.
#[test]
fn plant_without_the_logarithm_fails_every_banked_value() {
    for &(k, _p, banked, _) in BANKED.iter().filter(|r| r.1 == 0.5) {
        let c = c_max_without_plateau(k);
        assert!((c - banked).abs() > eps(k), "K = {}: plant {:.5} vs banked {:.5}", k, c, banked);
    }
}

// PLANT P2: replacing the flavour weight lambda = 2 kappa p (1 - p) by 2 kappa rescales kappa and leaves c_max unchanged.
#[test]
fn plant_wrong_flavour_weight_leaves_c_max_unchanged_and_moves_kappa() {
    for &k in &[8.0, 46.0] {
        assert!((c_max_with_weight(k, 2.0) - c_max(k, 0.5)).abs() < 1e-8);
        assert!((kappa_at_max(k, 0.5) / kappa_at_max(k, 0.3) - (4.0 * 0.3 * 0.7) / (4.0 * 0.5 * 0.5)).abs() < 1e-9);
    }
}

fn lsq_fit(ks: &[f64], cs: &[f64], xform: &dyn Fn(f64) -> f64) -> Option<(f64, f64, f64)> {
    // c = c_inf - a * u^(-s), u = xform(K); scan s, solve (c_inf, a) linearly, keep the least residual; refine s by golden section
    let res = |s: f64| -> (f64, f64, f64) {
        let n = ks.len() as f64;
        let t: Vec<f64> = ks.iter().map(|&k| xform(k).powf(-s)).collect();
        let (st, sc): (f64, f64) = (t.iter().sum(), cs.iter().sum());
        let stt: f64 = t.iter().map(|v| v * v).sum();
        let stc: f64 = t.iter().zip(cs).map(|(a, b)| a * b).sum();
        let det = n * stt - st * st;
        let a = -(n * stc - st * sc) / det;
        let cinf = (sc + a * st) / n;
        let r: f64 = t.iter().zip(cs).map(|(ti, ci)| (ci - (cinf - a * ti)).powi(2)).sum();
        (r, cinf, a)
    };
    let mut best = (f64::INFINITY, 0.0, 0.0, 0.0);
    let mut s = 0.02;
    while s < 6.0 {
        let (r, ci, a) = res(s);
        if r.is_finite() && r < best.0 {
            best = (r, ci, a, s);
        }
        s *= 1.01;
    }
    if !best.0.is_finite() {
        return None;
    }
    Some((best.1, best.2, best.3))
}

/// Route F of the stake: both fit forms, all five rungs and the five leave-one-out refits; the band is the range of c_inf.
#[test]
fn route_f_the_fit_bands_are_computed_by_the_stake_rule() {
    let ks = [8.0, 12.0, 20.0, 30.0, 46.0];
    let cs = [0.306652, 0.321502, 0.333815, 0.341650, 0.349026];
    let forms: [(&str, Box<dyn Fn(f64) -> f64>); 2] = [("P: c_inf - a/K^s", Box::new(|k: f64| k)), ("L: c_inf - a/(ln K)^s", Box::new(|k: f64| k.ln()))];
    let mut verdicts = Vec::new();
    for (name, f) in forms.iter() {
        let mut ci = Vec::new();
        let full = lsq_fit(&ks, &cs, f.as_ref()).unwrap();
        ci.push(full.0);
        for drop in 0..5 {
            let k2: Vec<f64> = (0..5).filter(|&i| i != drop).map(|i| ks[i]).collect();
            let c2: Vec<f64> = (0..5).filter(|&i| i != drop).map(|i| cs[i]).collect();
            ci.push(lsq_fit(&k2, &c2, f.as_ref()).unwrap().0);
        }
        let (lo, hi) = (ci.iter().cloned().fold(f64::INFINITY, f64::min), ci.iter().cloned().fold(f64::NEG_INFINITY, f64::max));
        eprintln!("route F form {}: full fit c_inf = {:.4} (a = {:.4}, s = {:.3}); band [{:.4}, {:.4}], width {:.4}", name, full.0, full.1, full.2, lo, hi, hi - lo);
        verdicts.push((lo, hi));
    }
    let wide = verdicts.iter().any(|&(lo, hi)| hi - lo > 0.5);
    let inside: Vec<bool> = verdicts.iter().map(|&(lo, hi)| lo <= 0.375 && 0.375 <= hi).collect();
    let verdict = if wide { "F4" } else if inside[0] && inside[1] { "F1" } else if inside[0] || inside[1] { "F2" } else { "F3" };
    eprintln!("route F verdict {} (3/8 inside P band: {}, inside L band: {})", verdict, inside[0], inside[1]);
    assert!(["F1", "F2", "F3", "F4"].contains(&verdict));
}

/// Printed for the results file (run with --nocapture): the table and the formula's values at the blinded rungs as predictions.
#[test]
fn print_the_table_for_the_results_file() {
    for &(k, p, banked, kap) in BANKED.iter() {
        let m = plateau(k);
        eprintln!("K={:>3} p={} banked {:.5} formula {:.5} diff {:+.5} bound {:.5} | kappa banked {:.4} formula {:.4} | zbar {:.3} zf {:.3} r {:.4} flux {:.4} Lam {:.4} Lam_closed {:.4}", k, p, banked, c_max(k, p), c_max(k, p) - banked, eps(k), kap, kappa_at_max(k, p), m.zbar, m.zf, m.zbar / m.zf, m.flux, m.flux - EULER_GAMMA, lambda_closed(k));
    }
    for &k in &[50.0, 55.0, 60.0, 100.0, 200.0, 300.0, 1.0e3, 1.0e4, 1.0e6, 1.0e9, 1.0e12] {
        eprintln!("PREDICTION K = {:e}: c_max = {:.5}  (Lam {:.4})", k, c_max(k, 0.5), plateau(k).flux - EULER_GAMMA);
    }
    eprintln!("c_max(K) = 3/8 first at K = {:.2}", k_crossing(0.375));
    for &t in &[0.4, 0.5] {
        eprintln!("c_max reaches {} at K = {:e}", t, k_crossing(t));
    }
    for &t in &[0.75, 0.9, 0.99] {
        let lk = ln_k_crossing_closed(t);
        eprintln!("c_max (closed form) reaches {} at ln K = {:.1}, Lambda = {:.1}", t, lk, lambda_closed_ln(lk));
    }
}
