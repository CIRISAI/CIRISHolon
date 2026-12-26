//! Writes `engine/kernel/pins4b.json`, the scripts of `kernel/briefs/WIDE.md` (B8) run on the referee, and
//! `engine/kernel/src_s4b/98b_table4b.wat`, the declared spaces and the index tables that the kernel's text reads.
//!
//! `pins4b.json` is an object. A script's name gives its records, one after every call. `"calls"` gives an object of
//! the same names, each the list of its calls: `[export, argument, ...]`, a whole number as it is, an f64 as `0x` and
//! the 16 hex digits of its bits. A script starts on a fresh module. A record:
//!
//! ```text
//! [return, atoms, electrons, functions, solves, refusals, why, b_steps(0), b_steps(1), passes,   ten whole numbers
//!  b_level(0, 0), b_level(0, 1), ... b_level(6, 3),                                      28 f64 by their bits
//!  the energy of each solve of the last call, 7,                                         as far as it went
//!  third, repulsion, resid, dipole x, dipole y, dipole z, trace,
//!  arm x, arm z, slope x, slope z, charge,
//!  b_response(0), ... b_response(6), t_alpha(0), t_alpha(1), t_alpha(2),
//!  b_stage(0), ... b_stage(11)]                                                          12 digests, 16 hex digits
//! ```
//!
//! `return` is 0 after a call that returns nothing. `wide4.rs` and `amps4.rs` lay out the bytes of each stage.
//!
//! With `--cost` it writes nothing: it times two waters at `linear_R2.9` in the wide space, part by part, and behind
//! `--cost --three` a ring of three as `t_solve` takes them. With a
//! script's name behind `--only` it runs that script and prints its energies and its codes.

use holon_kernel_ref::wide4::{bond, clock, pins_json, records, ring, run, scripts, table_wat, Call, Wide4};

fn cost(three: bool) {
    let mut k = Wide4::new();
    let (tier, list, turns) = if three { ('t', ring(), 1) } else { ('p', bond(), 2) };
    for n in list {
        assert!(run(&mut k, Call::Atom(tier, n)) >= 0);
    }
    for _ in 0..turns {
        k.time = [0.0; 4];
        let start = clock();
        assert_eq!(run(&mut k, Call::Solve(tier, 3)), 1, "code {}", k.head.why);
        let whole = clock() - start;
        let [a, b, c, d] = k.time;
        println!("integrals {a:.3}, mean field {b:.3}, turn {c:.3}, second half {d:.3} s");
        println!("  the solves {whole:.3} s, {:?}, third {:.9}", k.head.sums, k.head.third);
    }
}

/// A script's calls one by one: what stands after each solve.
fn only(name: &str) {
    let all = scripts();
    let calls = &all.iter().find(|s| s.0 == name).expect("a script").1;
    let mut k = Wide4::new();
    for &c in calls {
        let before = k.head.refusals;
        let start = clock();
        let ret = run(&mut k, c);
        let h = &k.head;
        if h.refusals > before {
            println!("{c:?}: refused, code {}", h.why);
        } else if matches!(c, Call::Solve(..) | Call::Bend | Call::Bent(..)) {
            println!(
                "{c:?}: {ret}, {} functions, steps {:?}, {:?}, {:.2} s",
                h.functions,
                h.steps,
                h.sums,
                clock() - start
            );
            for l in h.level.iter().filter(|l| l[0] != 0.0) {
                println!("  {:.10} {:.10} {:.10} {:.10}", l[0], l[1], l[2], l[3]);
            }
            println!("  third {:.9}, dipole {:.6?}, trace {:.10}, resid {:.1e}", h.third, h.dipole, h.trace, h.resid);
            println!(
                "  arm {:.9?}, slope e9 {:.3?}, charge {:.6}, response {:.6?}, alpha {:.6?}",
                h.arm,
                h.slope.map(|v| v * 1e9),
                h.charge,
                h.response,
                h.alpha
            );
        }
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.iter().any(|a| a == "--cost") {
        return cost(args.iter().any(|a| a == "--three"));
    }
    if let Some(i) = args.iter().position(|a| a == "--only") {
        return only(&args[i + 1]);
    }
    let kernel = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
    std::fs::create_dir_all(format!("{kernel}/src_s4b")).expect("make src_s4b");
    std::fs::write(format!("{kernel}/src_s4b/98b_table4b.wat"), table_wat()).expect("write 98b_table4b.wat");
    println!("wrote {kernel}/src_s4b/98b_table4b.wat");
    // two scripts at a time
    let all = scripts();
    let mut done: Vec<String> = vec![String::new(); all.len()];
    let next = std::sync::atomic::AtomicUsize::new(0);
    let got: Vec<Vec<(usize, String)>> = std::thread::scope(|s| {
        let work = || {
            let mut mine = Vec::new();
            loop {
                let i = next.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
                if i >= all.len() {
                    return mine;
                }
                let start = clock();
                mine.push((i, records(&all[i].1)));
                println!("{}: {} calls, {:.1} s", all[i].0, all[i].1.len(), clock() - start);
            }
        };
        let (a, b) = (s.spawn(work), s.spawn(work));
        vec![a.join().expect("a script"), b.join().expect("a script")]
    });
    for (i, r) in got.into_iter().flatten() {
        done[i] = r;
    }
    let pins = pins_json(&done);
    std::fs::write(format!("{kernel}/pins4b.json"), &pins).expect("write pins4b.json");
    println!("wrote {kernel}/pins4b.json, {} bytes", pins.len());
}
