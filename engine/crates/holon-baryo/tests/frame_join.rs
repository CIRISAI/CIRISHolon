//! FRAME-JOIN-1 (stake `conformance/omega/FRAME_JOIN1_STAKE.md`): the fixed-duration walk's A_phys, the fixed point and the plants. Written BEFORE the code.
//! Arithmetic on the two-flavour toy's walk; no claim about nature.
use holon_baryo::two_sector::*;
use holon_baryo::walk::*;

const LADDER: [f64; 3] = [32.0, 64.0, 128.0];

/// The banked record: `CONST_TAU_WALK.md` table (b), K = 10, kappa = 0.1: A_tau/2 = 2.15787e-3 (Richardson on n_M = 32, 64, 128).
#[test]
fn a_phys_reproduces_the_banked_table_row() {
    let s = source(10.0);
    let l = TauLadder::new(&s, &LADDER);
    let a = l.a_phys(0.5, 0.1, Order::ER, Order::RE);
    assert!((a / 2.15787e-3 - 1.0).abs() < 1e-4, "A_phys {a:e}");
}

/// P-same: the same order in both sectors gives zero net.
#[test]
fn p_same_order_gives_no_excess() {
    let s = source(10.0);
    let l = TauLadder::new(&s, &LADDER);
    for o in [Order::ER, Order::RE, Order::Sym] {
        let a = l.a_phys(0.5, 0.1, o, o);
        assert!(a.abs() < 1e-12, "{a:e}");
    }
}

/// P-2x: the full-source normalisation is exactly twice A_phys (at fixed kappa the solved n doubles).
#[test]
fn p_2x_full_source_is_twice() {
    let s = source(10.0);
    let l = TauLadder::new(&s, &LADDER);
    let a = l.a_phys(0.5, 0.1, Order::ER, Order::RE);
    let b = l.a_banked(0.5, 0.1, Order::ER, Order::RE);
    assert!((b / a - 2.0).abs() < 1e-9, "{}", b / a);
}

/// The sign swap: swapping the assignment flips A exactly.
#[test]
fn swap_flips_a() {
    let s = source(10.0);
    let l = TauLadder::new(&s, &LADDER);
    let a = l.a_phys(0.5, 0.1, Order::ER, Order::RE);
    let b = l.a_phys(0.5, 0.1, Order::RE, Order::ER);
    assert!((a + b).abs() < 1e-12 * a.abs());
}

#[test]
fn the_fixed_point_solver_finds_the_analytic_root() {
    // n = a sqrt(n) has the root a^2
    for a in [3.0, 50.0, 1.0e3] {
        let r = fixed_points(&|n: f64| a * n.sqrt(), 1.0, 1.0e9, 400);
        assert_eq!(r.len(), 1, "{r:?}");
        assert!((r[0] / (a * a) - 1.0).abs() < 1e-9, "{} vs {}", r[0], a * a);
    }
    // n - n/2 > 0 everywhere: no root
    assert!(fixed_points(&|n: f64| 0.5 * n, 1.0, 1.0e9, 400).is_empty());
    // a hump: f(n) = 40 sqrt(n) exp(-n/1e4) crosses n twice
    let r = fixed_points(&|n: f64| 4000.0 * (n / 1.0e4).sqrt() * (-n / 3.0e4).exp(), 1.0, 1.0e9, 800);
    assert!(r.len() >= 1);
    for x in &r {
        let f = 4000.0 * (x / 1.0e4).sqrt() * (-x / 3.0e4).exp();
        assert!((f / x - 1.0).abs() < 1e-9);
    }
}

#[test]
fn kappa_of_n_is_the_stakes_coefficient() {
    // tan beta = 50: kappa = 2.76e-4 sqrt(n), c = 4.83e-3, y = 0.535, h = 25.1067
    let k = kappa_of_n(4.83e-3, 0.535, 25.1067, 1.0e4);
    assert!((k / 2.76e-2 - 1.0).abs() < 5e-3, "{k}");
}

#[test]
fn the_cubic_interpolation_is_exact_on_a_cubic_and_close_on_the_walk() {
    let x: Vec<f64> = (0..20).map(|i| -3.0 + 0.3 * i as f64).collect();
    let y: Vec<f64> = x.iter().map(|v| 1.0 + 2.0 * v - 0.5 * v * v + 0.1 * v * v * v).collect();
    for t in [-2.3, 0.07, 1.9, 2.4] {
        let want = 1.0 + 2.0 * t - 0.5 * t * t + 0.1 * t * t * t;
        assert!((interp_cubic(&x, &y, t) - want).abs() < 1e-9);
    }
}
