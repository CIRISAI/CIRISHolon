//! Writes `engine/kernel/pins4e.json`, the scripts of `kernel/briefs/EXACT.md` (B10) run on the referee, and
//! `engine/kernel/src_s4e/98e_table4e.wat`, the numbers and the index tables that the kernel's text reads.
//!
//! `pins4e.json` is an object. A script's name gives its records, one after every call. `"calls"` gives an object of
//! the same names, each the list of its calls: `[export, argument, ...]`, a whole number as it is, an f64 as `0x` and
//! the 16 hex digits of its bits. A script starts on a fresh module, and each of its molecules at `e_init`. A record:
//!
//! ```text
//! [return, atoms, electrons, orbitals, determinants, passes, solves, refusals, why,      nine whole numbers
//!  energy, repulsion, resid, dipole x, dipole y, dipole z, trace,                        twelve f64 by their bits
//!  arm x, arm z, slope x, slope z, charge,
//!  stage 0, stage 1, ... stage 8]                                                        nine digests, 16 hex digits
//! ```
//!
//! `return` is 0 after `e_init`, which returns nothing. `exact4.rs` lays out the bytes of each stage.
//!
//! With `--cost` it writes nothing. It times a solve of water at the engine's pin stage by stage, the shape of water,
//! and the solve by the count of the mean field's sweeps.

use holon_kernel_ref::exact4::{molecules, pins_json, scripts, table_wat, Call, Exact4, SWEEPS};
use std::time::Instant;

/// The least and the median of a list of times, in microseconds.
fn least_and_median(t: &mut [f64]) -> (f64, f64) {
    t.sort_by(|a, b| a.partial_cmp(b).expect("a time"));
    (1e6 * t[0], 1e6 * t[t.len() / 2])
}

/// A molecule of a script, its nuclei set.
fn set(k: &mut Exact4, script: &str, name: &str) {
    let all = molecules();
    let list = &all.iter().find(|s| s.0 == script).expect("a script").1;
    k.init();
    for &(z, a, r) in &list.iter().find(|m| m.0 == name).expect("a molecule").1 {
        assert!(k.atom(z, a, r[0], r[1], r[2]) >= 0);
    }
}

fn cost() {
    const STAGES: [&str; 10] = [
        "pairs", "attraction", "repulsion", "mean matrix", "orbitals", "over them", "strings", "spin matrices", "state", "density",
    ];
    const TURNS: usize = 2000;
    let mut k = Exact4::new();
    set(&mut k, "many", "H2O");
    assert_eq!(k.solve(), 1);
    println!("water at the pin: {} orbitals, {} determinants, {} sweeps, {} passes", k.head.orbitals, k.head.dets, SWEEPS, k.head.steps);
    let mut t: Vec<Vec<f64>> = vec![Vec::with_capacity(TURNS); STAGES.len()];
    let mut whole = Vec::with_capacity(TURNS);
    for _ in 0..TURNS {
        for (i, list) in t.iter_mut().enumerate() {
            let start = Instant::now();
            match i {
                0 => {
                    k.lay_shells();
                    k.lay_rows()
                }
                1 => k.lay_pull(),
                2 => k.lay_push(),
                3 => k.lay_mean(),
                4 => assert!(k.lay_orbitals()),
                5 => k.lay_over(),
                6 => k.lay_strings(),
                7 => k.lay_spins(),
                8 => assert!(k.lay_state().0 > 0),
                _ => k.lay_density(),
            }
            list.push(start.elapsed().as_secs_f64());
        }
        let start = Instant::now();
        assert_eq!(k.solve(), 1);
        whole.push(start.elapsed().as_secs_f64());
    }
    println!("us, of {TURNS}      least   median");
    for (name, list) in STAGES.iter().zip(t.iter_mut()) {
        let (a, b) = least_and_median(list);
        println!("{name:14} {a:8.1} {b:8.1}");
    }
    let (a, b) = least_and_median(&mut whole);
    println!("one solve      {a:8.1} {b:8.1}");
    let mut shape = Vec::new();
    for _ in 0..40 {
        k.init();
        let start = Instant::now();
        assert_eq!(k.bent(8, 16, 1, 1, 1.5, 1.0), 1);
        shape.push(start.elapsed().as_secs_f64());
    }
    let (a, b) = least_and_median(&mut shape);
    println!("the shape from (1.5, 1.0), {} solves: least {:.2} ms, median {:.2} ms", k.head.solves, a / 1e3, b / 1e3);
    println!("sweeps: passes of water, least and median us of a solve");
    for sweeps in 1..=8 {
        set(&mut k, "many", "H2O");
        k.sweeps = sweeps;
        let mut t = Vec::new();
        for _ in 0..800 {
            let start = Instant::now();
            assert_eq!(k.solve(), 1);
            t.push(start.elapsed().as_secs_f64());
        }
        let (a, b) = least_and_median(&mut t);
        println!("{sweeps}: {} {a:.1} {b:.1}", k.head.steps);
    }
}

fn main() {
    if std::env::args().any(|a| a == "--cost") {
        return cost();
    }
    let kernel = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
    std::fs::create_dir_all(format!("{kernel}/src_s4e")).expect("make src_s4e");
    std::fs::write(format!("{kernel}/src_s4e/98e_table4e.wat"), table_wat()).expect("write 98e_table4e.wat");
    println!("wrote {kernel}/src_s4e/98e_table4e.wat");
    let pins = pins_json();
    std::fs::write(format!("{kernel}/pins4e.json"), &pins).expect("write pins4e.json");
    println!("wrote {kernel}/pins4e.json, {} bytes", pins.len());
    // the passes of every solve and shape, a script a line
    for (name, calls) in scripts() {
        let mut k = Exact4::new();
        let (mut passes, mut worst) = (Vec::new(), 0.0f64);
        for &c in &calls {
            let stood = holon_kernel_ref::exact4::run(&mut k, c) == 1;
            if stood && matches!(c, Call::Solve | Call::Bent(..)) {
                passes.push(k.head.steps);
                worst = worst.max(k.head.resid);
            }
        }
        let (n, most) = (passes.len(), *passes.iter().max().expect("a solve"));
        if n > 20 {
            passes.drain(..n - 4);
            print!("{name}: {} calls, {} solves, the last four", calls.len(), n);
        } else {
            print!("{name}: {} calls, {} solves", calls.len(), n);
        }
        println!(" in {passes:?} passes, the most {most}, the largest residual {worst:.3e}");
    }
}
