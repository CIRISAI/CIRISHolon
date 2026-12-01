//! The frame's walk (`holon_closure::walk`): unitary, inside the light cone, and Konno's spread.

use holon_closure::walk::*;

#[test]
fn the_walk_is_unitary_and_never_outruns_light() {
    let mut w = Walk::new(COIN_A, 8);
    for t in 1..=150u64 {
        w.step();
        assert!((w.norm() - 1.0).abs() < 1e-12, "norm at frame {t}: {}", w.norm());
        assert!(w.reach() <= t as i64, "amplitude {} cells out after {t} frames", w.reach());
    }
    assert!(w.reach() >= 148, "the amplitude does reach the light cone's edge: {}", w.reach());
}

#[test]
fn the_spread_is_konnos() {
    // <x^2> / t^2 -> 1 - sqrt(1 - a^2), at the Hadamard coin and at the scene's own
    for a in [std::f64::consts::FRAC_1_SQRT_2, COIN_A, 0.5] {
        let mut w = Walk::new(a, 0);
        for _ in 0..180 {
            w.step();
        }
        let got = w.second_moment() / (180.0 * 180.0);
        let want = 1.0 - (1.0 - a * a).sqrt();
        assert!((got - want).abs() < 0.02 * want, "a = {a}: {got} against {want}");
    }
}

#[test]
fn the_spread_is_left_right_symmetric() {
    let mut w = Walk::new(COIN_A, 0);
    for _ in 0..90 {
        w.step();
    }
    for j in 1..=90 {
        let (p, m) = (w.density(j), w.density(-j));
        assert!(((p[0] + p[1]) - (m[0] + m[1])).abs() < 1e-12, "cell {j}");
    }
}

#[test]
fn the_walk_is_deterministic_and_restarts_at_the_lattice_edge() {
    let (mut a, mut b) = (Walk::new(COIN_A, 4), Walk::new(COIN_A, 4));
    for _ in 0..77 {
        a.step();
        b.step();
    }
    for j in -80..=80 {
        assert_eq!(a.density(j)[0].to_bits(), b.density(j)[0].to_bits());
    }
    for _ in 0..(HALF_WIDTH + 5) {
        a.step();
    }
    assert!(a.frames() < HALF_WIDTH as u64, "restarted");
    assert!((a.norm() - 1.0).abs() < 1e-12);
}

#[test]
fn history_holds_the_last_frames() {
    let mut w = Walk::new(COIN_A, 5);
    for _ in 0..10 {
        w.step();
    }
    assert_eq!(w.held(), 5);
    let now = w.row(0).unwrap();
    let d = w.density(3);
    assert_eq!(now[HALF_WIDTH + 3][0], d[0] as f32);
    assert!(w.row(5).is_none());
}

#[test]
fn counted_rows_gain_one_per_twentieth_decade() {
    let mut c = CountedWalk::new();
    for _ in 0..150 {
        c.step();
    }
    let n = c.rows().len();
    // frames 0..12 each, then 0.05 decade apart up to 150
    assert!(n > 12 && n < 12 + 25, "{n} rows");
    for (_, r) in c.rows() {
        let s: f32 = r.iter().map(|x| x[0]).sum();
        assert!(s.is_finite() && s > 0.0);
    }
}
