//! The referee's own checks of the arms' shared answer (`engine/kernel/briefs/SHARED.md`, brief 41), read before any
//! other S4s test. A test that reads a formula also breaks it, and the broken one stands past the bar.
//!
//! (a) `pins4s.json` is what this referee computes; (b) the state's answer is S4m's by bits, and its vector is a
//! state of the matrix; (c) what the added pull gives, counted once and carried, is the joint answer of equal linear
//! arms;
//! (d) the line leaves nothing of a list that is a line; (e) `t_pair` and `t_triple` are S4m's calls by bits, and
//! their three words are what those calls hold; (f) the spread's pull is counted once, what it adds is
//! the answer to it less half of what it gives.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel4s_ref -- --nocapture --test-threads=1
//! ```

#[path = "../examples/pin4s.rs"]
mod pins;

use holon_kernel_ref::water5::shared4::{lowest, RECORD};
use pins::{lay, pins_json, Laid, KERNEL};
use std::sync::OnceLock;

fn laid() -> &'static Laid {
    static A: OnceLock<Laid> = OnceLock::new();
    A.get_or_init(Laid::read)
}

#[test]
fn a_the_pins_are_the_referees() {
    let stood = std::fs::read_to_string(format!("{KERNEL}/pins4s.json")).expect("read pins4s.json");
    assert!(stood == pins_json(laid()), "pins4s.json is not what the referee computes: run examples/pin4s.rs");
}

#[test]
fn b_the_vector_is_a_state() {
    let at = laid();
    let (mut f, s, mut h) = at.fresh(&[0u8; RECORD]);
    for p in &at.places {
        assert_eq!(h.t_state(&mut f, &s, p.sum).to_bits(), s.answer(&p.sum).to_bits(), "A20 is not S4m's");
        let m = s.matrix(&p.sum);
        let (low, u) = lowest(&mut m.clone());
        let off = |x: f64| {
            (0..u.len()).fold(0.0f64, |a, i| {
                let r = (0..u.len()).fold(0.0f64, |r, j| r + (m[i][j] * u[j]));
                a.max((r - (x * u[i])).abs())
            })
        };
        assert!(off(low) < 1e-13, "the turns' vector is no state: {}", off(low));
        // broken: a level off by a millionth of a hartree
        assert!(off(low + 1e-6) > 1e-8, "the state does not tell its level");
    }
}

#[test]
fn c_counted_once() {
    let at = laid();
    let (mut f, _, mut h) = at.fresh(&[0u8; RECORD]);
    for q in 1..=40 {
        // a spring k, a pull p outward and a shared pull t k, the sum over the other arms
        let (k, p, t) = (0.3 + (0.01 * q as f64), 0.0007 * q as f64, 0.012 * q as f64);
        let (one, more) = (p / k, t * p);
        let two = (p + more) / k;
        let level = |x: f64| -0.5 * x * x / k;
        let all = level(p) + h.t_once(&mut f, level(p), level(p + more), -(more * two), one, two);
        let joint = -0.5 * p * p / (k * (1.0 - t));
        assert!((all - joint).abs() < 1e-15, "the shared answer misses the joint one: {all} for {joint}");
        // broken: the half left on
        let twice = level(p) + h.t_once(&mut f, level(p), level(p + more), 0.0, one, two);
        assert!((twice - joint).abs() > 1e-9, "the half is nothing");
    }
    assert_eq!(f.refused, 0);
}

#[test]
fn d_a_line_is_found() {
    let at = laid();
    let (mut f, _, mut h) = at.fresh(&[0u8; RECORD]);
    let b = [[-1e-4, 0.57, 1.54, 1.52], [2e-4, 0.1, -0.2, 0.3], [-3e-4, 0.0, 0.4, 0.05], [1e-4, 0.01, 0.02, 0.03]];
    h.t_begin();
    for r in &at.level {
        for (w, b) in b.iter().enumerate() {
            let y = b[0] + (b[1] * r[1]) + (b[2] * r[2]) + (b[3] * r[3]);
            assert_eq!(h.t_row(&mut f, w as i32, y, [r[1], r[2], r[3]]), 0);
        }
    }
    assert_eq!(h.t_line(&mut f, 0.0, [0.0; 3]), 0);
    for k in 0..4 {
        let want = b[0][k] + b[1][k] + b[2][k] + b[3][k];
        let got = h.t_number(&mut f, 1 + k as i32);
        // a list's numbers are a rounding of its squares, 1e-16, over the least of them that is its own
        assert!((got - want).abs() < 1e-8, "number {k}: {got} for {want}");
    }
    let r = at.level[0];
    let whole = h.t_by(&mut f, [r[1], r[2], r[3]]);
    let less = h.t_number(&mut f, 1) + (h.t_number(&mut f, 2) * r[1]);
    assert!((whole - less).abs() > 1e-6, "the triples are nothing");
}

#[test]
fn e_the_words_are_the_calls() {
    let at = laid();
    let (mut f, mut s, mut h) = at.fresh(&[0u8; RECORD]);
    let (mut g, mut t, _) = at.fresh(&[0u8; RECORD]);
    h.t_open(&mut s);
    t.a_open();
    let (mut pairs, mut triples) = (0.0f64, 0.0f64);
    for x in &at.pairs {
        lay(&mut f, 0, x, 0.0);
        lay(&mut g, 0, x, 0.0);
        let a = h.t_pair(&mut f, &mut s, 0);
        assert_eq!(a.to_bits(), t.a_pair(&mut g, 0).to_bits());
        pairs += a;
    }
    for (x, far) in &at.triples {
        lay(&mut f, 0, x, 0.0);
        lay(&mut g, 0, x, 0.0);
        let a = h.t_triple(&mut f, &mut s, 0, *far);
        assert_eq!(a.to_bits(), t.a_triple(&mut g, 0, *far).to_bits());
        triples += a;
    }
    h.t_take(&mut f, &mut s);
    let w: Vec<f64> = (36..40).map(|k| h.t_said(&mut f, k)).collect();
    assert_eq!(w[0].to_bits(), pairs.to_bits(), "the pairs' words");
    assert!(((w[1] + w[2]) - triples).abs() < 1e-15, "the triples' two words are not their calls'");
    assert_eq!(w[3], (at.pairs.len() + at.triples.len()) as f64, "the count");
    assert!(w[1].abs() > 1e-6 && w[2].abs() > 1e-6, "one of the triples' words is nothing");
}

#[test]
fn f_the_spread_is_counted_once() {
    let at = laid();
    let (mut f, mut s, mut h) = at.fresh(&[0u8; RECORD]);
    for p in at.places.iter().filter(|p| !p.units.is_empty()) {
        let (_, bare, _, _) = pins::answered(&mut f, &mut s, &mut h, p, [0.0; 3]);
        assert_eq!((bare[48], bare[49]), (0.0, 1.0), "a spread of nothing adds something");
        let (_, w, _, _) = pins::answered(&mut f, &mut s, &mut h, p, [0.35, 0.70, 0.017161]);
        let with: [f64; 6] = std::array::from_fn(|k| p.sum[k] + w[42 + k]);
        h.t_state(&mut f, &s, with);
        let q = h.said;
        let give = (0..3).fold(0.0f64, |a, k| a + (w[42 + k] * q[1 + k]) + (0.5 * w[45 + k] * q[4 + k]));
        let one = (s.answer(&with) - s.answer(&p.sum)) - (0.5 * give);
        assert!((w[48] - one).abs() < 1e-15, "the spread's part is not the answer to it, counted once");
        // broken: counted whole
        assert!((w[48] - (one + (0.5 * give))).abs() > 1e-7, "the spread adds nothing");
        // the slopes are the parts' by their shares
        let s2 = 0.35 * 0.017161 / p.grown;
        for a in 0..2 {
            assert!((w[42 + a] - ((s2 * w[28 + a]) + (2.0 * s2 * w[32 + a]))).abs() < 1e-16);
        }
    }
}
