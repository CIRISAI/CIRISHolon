//! Writes `engine/kernel/pins4n.json`, the scripts of `kernel/briefs/NATURAL.md` (B6) run on the referee, `lim4.rs`
//! within `S4N` with `nat4.rs` and `amps4.rs`. `engine/kernel/PINS4N_SHAPE.md` says what stands in it.
//!
//! With `--print` it runs the scripts, prints what stands after each solve, and writes nothing.

use holon_kernel_ref::lim4::{clock, pins_of, records_in, run, scripts_n, Call, Lim4, S4N};

const KJ: f64 = 2625.4996394799;

fn print() {
    for (name, calls) in scripts_n() {
        let mut k = Lim4::within(S4N);
        for c in calls {
            let (start, before) = (clock(), k.head.refusals);
            let ret = run(&mut k, c);
            let h = &k.head;
            if h.refusals > before {
                println!("{name} {c:?}: refused, code {}", h.why);
            } else if !matches!(c, Call::Atom(..)) && (ret == 1) {
                println!(
                    "{name} {c:?}: reach {}, {} functions, passes {:?}, squares {:?}, kept {:?}, {:.2} s",
                    k.reach,
                    h.functions,
                    h.sums,
                    h.squares,
                    h.kept,
                    clock() - start
                );
                for l in h.level.iter().filter(|l| l[0] != 0.0) {
                    println!("  {l:.10?}");
                }
                if matches!(c, Call::Deep) {
                    let kj = |i: usize| if (i == 5) || (i == 6) { h.step[i] } else { h.step[i] * KJ };
                    println!("  parts {:.7?}, kJ/mol but 5 and 6", (0..12).map(kj).collect::<Vec<f64>>());
                }
            }
        }
    }
}

fn main() {
    if std::env::args().any(|a| a == "--print") {
        return print();
    }
    let all = scripts_n();
    let mut done = Vec::new();
    for (name, calls) in &all {
        let start = clock();
        done.push(records_in(S4N, calls));
        println!("{name}: {} calls, {:.1} s", calls.len(), clock() - start);
    }
    let pins = pins_of(&all, &done);
    let to = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4n.json");
    std::fs::write(to, &pins).expect("write pins4n.json");
    println!("wrote {to}, {} bytes", pins.len());
}
