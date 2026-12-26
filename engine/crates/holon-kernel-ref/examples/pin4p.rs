//! Writes `engine/kernel/pins4p.json`, the scripts of `kernel/briefs/PAIR.md` (B9) run on the referee.
//!
//! `pins4p.json` is an object. A script's name gives its records, one after every call. `"calls"` gives an object of
//! the same names, each the list of its calls: `[export, argument, ...]`, a whole number as it is, an f64 as `0x` and
//! the 16 hex digits of its bits. A script starts on a fresh module, and each of its pairs at `p_init`. A record:
//!
//! ```text
//! [return, atoms, electrons, strings, determinants, passes, refusals, why,               eight whole numbers
//!  E_A, E_B, E_es, E_HL, E_no, E,                                                        twelve f64 by their bits
//!  step 0, step 1, step 2, step 3, resid, norm,
//!  stage 0, stage 1, ... stage 5]                                                        six digests, 16 hex digits
//! ```
//!
//! `return` is 0 after `p_init`, which returns nothing. `pair4.rs` lays out the bytes of each stage.
//!
//! With `--cost` it writes nothing. It times two waters at `linear_R2.9`: a pass over every string, a pass with no
//! crossing, and the solve at each depth.

use holon_kernel_ref::pair4::{pairs, pins_json, run, scripts, Call, Pair4};
use std::time::Instant;

/// The least and the median of `turns` times of `f`, in seconds.
fn least_and_median(turns: usize, mut f: impl FnMut()) -> (f64, f64) {
    let mut t: Vec<f64> = (0..turns)
        .map(|_| {
            let start = Instant::now();
            f();
            start.elapsed().as_secs_f64()
        })
        .collect();
    t.sort_by(|a, b| a.partial_cmp(b).expect("a time"));
    (t[0], t[turns / 2])
}

fn cost() {
    let mut p = Pair4::new();
    for (s, z, a, r) in pairs().into_iter().find(|s| s.0 == "waters").expect("a script").1.remove(0).1 {
        assert!(p.atom(s, z, a, r[0], r[1], r[2]) >= 0);
    }
    println!("two waters at linear_R2.9: least and median, s");
    for (depth, turns) in [(1, 9), (2, 5), (3, 5)] {
        let (a, b) = least_and_median(turns, || assert_eq!(p.solve(depth), 1));
        println!("depth {depth}, {:2} passes            {a:.3} {b:.3}", p.head.passes[0] + p.head.passes[1]);
    }
    for (name, all) in [("a pass over 1,001 strings  ", true), ("a pass with no crossing    ", false)] {
        let (a, b) = least_and_median(15, || p.pass_again(all));
        println!("{name} {a:.3} {b:.3}");
    }
}

fn main() {
    if std::env::args().any(|a| a == "--cost") {
        return cost();
    }
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4p.json");
    let pins = pins_json();
    std::fs::write(path, &pins).expect("write pins4p.json");
    println!("wrote {path}, {} bytes", pins.len());
    // the passes of every solve that stood, a script a line: with no crossing, the product's counted, then of all
    for (name, calls) in scripts() {
        let mut p = Pair4::new();
        let (mut passes, mut codes, mut worst) = (Vec::new(), Vec::new(), 0.0f64);
        for &c in &calls {
            let before = p.head.refusals;
            if (run(&mut p, c) == 1) && matches!(c, Call::Solve(_)) {
                passes.push(p.head.passes);
                worst = worst.max(p.head.resid);
            }
            if p.head.refusals > before {
                codes.push(p.head.why);
            }
        }
        println!("{name}: {} calls, passes {passes:?}, the largest residual {worst:.3e}, refused {codes:?}", calls.len());
    }
}
