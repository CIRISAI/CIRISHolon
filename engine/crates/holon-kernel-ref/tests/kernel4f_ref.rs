//! The referee's own checks of the triples' own pull (`engine/kernel/briefs/OWN.md`, brief 42), read before any other
//! S4f test. A test that reads a formula also breaks it, and the broken one stands past the bar.
//!
//! (a) `pins4f.json` is what this referee computes; (b) bent seats far apart answer each by itself, and two on a line
//! have the closed answer; (c) the parts do not know which neighbour is which, and turn with the room; (d) without
//! the field's numbers the own pull is S4m's by bits; (e) a refused call answers nothing and says its code.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel4f_ref -- --nocapture --test-threads=1
//! ```

#[path = "../examples/pin4f.rs"]
mod pins;

use holon_kernel_ref::water5::own4::bent;
use holon_kernel_ref::water5::sum4::{columns, gathered};
use pins::shared::{lay, Laid, KERNEL};
use std::sync::OnceLock;

fn laid() -> &'static Laid {
    static A: OnceLock<Laid> = OnceLock::new();
    A.get_or_init(pins::laid)
}

#[test]
fn a_the_pins_are_the_referees() {
    let stood = std::fs::read_to_string(format!("{KERNEL}/pins4f.json")).expect("read pins4f.json");
    assert!(stood == pins::pins_json(laid()), "pins4f.json is not what the referee computes: run examples/pin4f.rs");
}

#[test]
fn b_bent_seats() {
    let a = 9.0;
    let one = std::array::from_fn(|i| std::array::from_fn(|j| if i == j { a } else { 0.0 }));
    let none = [[0.0f64; 3]; 3];
    let f = [[0.01, -0.02, 0.005], [0.004, 0.0, 0.03], [-0.01, 0.02, 0.0]];
    let by = |f: &[f64; 3]| -0.5 * a * f.iter().map(|x| x * x).sum::<f64>();
    let free = bent(&[0, 1, 2], &[&one, &one, &one], &[none; 3], &f);
    assert!((free - f.iter().map(by).sum::<f64>()).abs() < 1e-16, "seats with no joint do not answer each by itself");
    // two seats on the x axis in fields along it: mu = a (F0 + t mu1), and the other way round
    for q in 1..=20 {
        let t = 0.004 * q as f64;
        let mut joint = none;
        joint[0][0] = t;
        let (x, y) = (0.01, 0.017);
        let got = bent(&[0, 2], &[&one, &one, &one], &[none, joint, none], &[[x, 0.0, 0.0], [y, 0.0, 0.0]]);
        let d = 1.0 - ((a * t) * (a * t));
        let want = -0.5 * a * ((x * x) + (y * y) + (2.0 * a * t * x * y)) / d;
        assert!((got - want).abs() < 1e-16, "two seats on a line: {got} for {want}");
        // broken: the first order of the joint alone
        assert!((got + 0.5 * a * ((x * x) + (y * y) + (2.0 * a * t * x * y))).abs() > 1e-7, "the joint is nothing");
    }
}

#[test]
fn c_the_parts_know_no_order_and_no_way() {
    let (_, _, field) = pins::fresh(laid());
    // a turning of the room about its three axes in turn, and a step
    let turned = |x: &[f64]| -> Vec<f64> {
        let mut v = x.to_vec();
        for (t, (i, j)) in [(0.7f64, (0, 1)), (1.9, (1, 2)), (-0.4, (0, 2))] {
            for p in v.chunks_mut(3) {
                let (a, b) = (p[i], p[j]);
                p[i] = (t.cos() * a) - (t.sin() * b);
                p[j] = (t.sin() * a) + (t.cos() * b);
            }
        }
        v.chunks_mut(3).for_each(|p| (0..3).for_each(|k| p[k] += [3.0, -1.0, 11.0][k]));
        v
    };
    for x in pins::triples() {
        let p = field.parts(&x);
        let other: Vec<f64> = [&x[..9], &x[18..], &x[9..18]].concat();
        let size = p.as_flattened().iter().fold(0.0f64, |a, v| a.max(v.abs()));
        for q in [field.parts(&other), field.parts(&turned(&x))] {
            for (a, b) in p.as_flattened().iter().zip(q.as_flattened()) {
                assert!((a - b).abs() < 1e-13 + (1e-12 * size), "a part knows an order or a way: {a} and {b}");
            }
        }
        // broken: another water first
        let first: Vec<f64> = [&x[9..18], &x[..9], &x[18..]].concat();
        let q = field.parts(&first);
        assert!(p.as_flattened().iter().zip(q.as_flattened()).any(|(a, b)| (a - b).abs() > 1e-3 * size));
    }
}

#[test]
fn d_without_the_numbers_it_is_the_older_pull() {
    let (f, mut s, field) = pins::fresh(laid());
    let lines = holon_kernel_ref::water5::pull4::Pulls::read(&f.pulls).lines;
    for x in pins::triples() {
        let g = gathered(&lines, &x);
        let (with, bare) = (s.own_of(&g, &x), s.own(&columns(&g)));
        let adds = field.adds(&field.parts(&x));
        for k in 0..6 {
            assert_eq!(with[k].to_bits(), (bare[k] + adds[k]).to_bits(), "the field does not join once");
        }
        let kept = s.field.as_mut().unwrap();
        kept.rec[0] = 1;
        assert_eq!(s.own_of(&g, &x).map(f64::to_bits), bare.map(f64::to_bits), "the constants alone pull");
        s.field.as_mut().unwrap().rec[0] = 3;
        assert!(adds.iter().any(|v| v.abs() > 1e-9), "the field adds nothing");
    }
}

#[test]
fn e_refusals() {
    let at = laid();
    let (mut f, s, field) = pins::fresh(at);
    lay(&mut f, 0, &at.pairs[0], 0.0);
    assert!(field.n_parts(&mut f, 0).is_none() && (f.refused, f.why) == (1, 6));
    assert!(field.n_pull(&mut f, &s, -1).is_none() && (f.refused, f.why) == (2, 6));
    lay(&mut f, 0, &at.triples[0].0, 0.0);
    assert!(field.n_parts(&mut f, 0).is_some() && f.refused == 2);
    f.pulls[0] = 0;
    f.pulls[1] = 0;
    assert!(field.n_pull(&mut f, &s, 0).is_none() && (f.refused, f.why) == (3, 5));
}
