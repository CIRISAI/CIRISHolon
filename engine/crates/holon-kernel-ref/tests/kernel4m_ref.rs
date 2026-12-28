//! The referee's own checks of the summed pull (`engine/kernel/briefs/SUMMED.md`, brief 33), read before any other
//! S4m test. A test that reads a formula also breaks it, and the broken one stands past the bar.
//!
//! (a) `pins4m.json` is what this referee computes; (b) the turns' lowest level is a level: the matrix less it has a
//! pivot that vanishes, and twenty states stand at or under S4r's ten; (c) a triple with its two others exchanged
//! keeps its own pull; (d) what the words miss is the answer to the sum less the calls' own answers.
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel4m_ref -- --nocapture --test-threads=1
//! ```

#[path = "../examples/pin4m.rs"]
mod pins;

use holon_kernel_ref::water5::pull4::{Pull, Pulls};
use holon_kernel_ref::water5::sum4::{self, STATES};
use pins::{lay, molecule, pins_json, Laid, KERNEL};
use std::sync::OnceLock;

fn laid() -> &'static Laid {
    static A: OnceLock<Laid> = OnceLock::new();
    A.get_or_init(Laid::read)
}

#[test]
fn a_the_pins_are_the_referees() {
    let stood = std::fs::read_to_string(format!("{KERNEL}/pins4m.json")).expect("read pins4m.json");
    assert!(stood == pins_json(laid()), "pins4m.json is not what the referee computes: run examples/pin4m.rs");
}

/// The least pivot of a symmetric matrix less `x` on its diagonal, by elimination with the largest pivot first.
fn least_pivot(mut a: [[f64; STATES]; STATES], x: f64) -> f64 {
    for m in 0..STATES {
        a[m][m] -= x;
    }
    let mut least = f64::INFINITY;
    let mut left: Vec<usize> = (0..STATES).collect();
    while !left.is_empty() {
        let (at, &p) = left.iter().enumerate().max_by(|a1, b1| a[*a1.1][*a1.1].abs().total_cmp(&a[*b1.1][*b1.1].abs())).unwrap();
        least = least.min(a[p][p].abs());
        left.remove(at);
        if a[p][p] == 0.0 {
            break;
        }
        for &r in &left {
            let f = a[r][p] / a[p][p];
            for &c in &left {
                a[r][c] -= f * a[p][c];
            }
        }
    }
    least
}

#[test]
fn b_the_lowest_level_is_a_level() {
    let at = laid();
    let (_, s) = at.fresh(&at.record);
    let ten = Pulls::read(&at.pulls);
    for v in &at.six {
        let h = s.matrix(v);
        let low = sum4::lowest(&mut h.clone());
        assert!(least_pivot(h, low) < 1e-12, "the turns' lowest level is no level of the matrix");
        // broken: a level off by a millionth of a hartree leaves every pivot standing
        assert!(least_pivot(h, low + 1e-6) > 1e-9, "the pivots do not tell a level from its neighbourhood");
        let a20 = s.answer(v);
        let (a10, _) = ten.answer(&Pull { g: [v[0], v[1], v[2]], c: [v[3], v[4], v[5]] }).expect("ten states");
        assert!(a20 <= a10 + 1e-15, "twenty states stand over ten: {a20} over {a10}");
    }
    assert_eq!(s.answer(&[0.0; 6]), 0.0, "a water that nothing pulls gives nothing back");
}

#[test]
fn c_the_others_exchanged() {
    let at = laid();
    let (mut f, mut s) = at.fresh(&at.record);
    for (x, far) in at.molecules[0].triples.iter().filter(|t| t.1 == 0).take(20) {
        let other: Vec<f64> = [&x[0..9], &x[18..27], &x[9..18]].concat();
        lay(&mut f, 0, x);
        lay(&mut f, 1, &other);
        s.a_open();
        s.a_triple(&mut f, 0, *far);
        let one: Vec<f64> = (9..15).map(|k| s.a_said(&mut f, k)).collect();
        s.a_triple(&mut f, 1, *far);
        let two: Vec<f64> = (9..15).map(|k| s.a_said(&mut f, k)).collect();
        for k in 0..6 {
            assert!((one[k] - two[k]).abs() < 1e-15, "the own pull moves with the order of the others");
        }
        // broken: the molecule itself exchanged with a neighbour is another pull
        let wrong: Vec<f64> = [&x[9..18], &x[0..9], &x[18..27]].concat();
        lay(&mut f, 1, &wrong);
        s.a_triple(&mut f, 1, *far);
        assert!((0..6).any(|k| (s.a_said(&mut f, 9 + k as i32) - one[k]).abs() > 1e-12), "another water has the same pull");
    }
}

#[test]
fn d_what_the_words_miss() {
    let at = laid();
    let (mut f, mut s) = at.fresh(&at.record);
    for m in &at.molecules {
        let (said, level) = molecule(&mut f, &mut s, m);
        let sum: [f64; 6] = std::array::from_fn(|k| s.a_said(&mut f, k as i32));
        let held = said.iter().fold(0.0f64, |a, x| a + x);
        assert_eq!(level.to_bits(), (s.answer(&sum) - held).to_bits(), "a_level is not the answer less the calls'");
        assert_eq!(s.a_said(&mut f, 8), said.len() as f64, "the count");
        // broken: the level with what the words hold added is far off
        assert!(((s.answer(&sum) + held) - level).abs() > 1e-6, "what the words hold is nothing");
    }
}
