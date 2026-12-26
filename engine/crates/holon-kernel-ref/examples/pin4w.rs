//! Writes `engine/kernel/pins4w.json`, the scripts of `kernel/briefs/DEEP.md` (B3) run on the referee: `"wide"` on
//! `lim4.rs` within `S4W`, `"deep"` on `wide4.rs` within `S4C`. `engine/kernel/PINS4W_SHAPE.md` says what stands
//! in it.
//!
//! With `--print` it runs the scripts, prints what stands after each solve, and writes nothing.

use holon_kernel_ref::{lim4, wide4};

const KJ: f64 = 2625.4996394799;

fn print() {
    for (name, calls) in lim4::scripts_w() {
        let mut k = lim4::Lim4::within(lim4::S4W);
        for c in calls {
            let (start, before) = (lim4::clock(), k.head.refusals);
            let ret = lim4::run(&mut k, c);
            if k.head.refusals > before {
                println!("wide {name} {c:?}: refused, code {}", k.head.why);
            } else if !matches!(c, lim4::Call::Atom(..)) && (ret == 1) {
                let h = &k.head;
                println!(
                    "wide {name} {c:?}: {} functions, squares {:?}, third {:.9} hartree, {:.1} s",
                    h.functions,
                    h.squares,
                    h.third,
                    lim4::clock() - start
                );
                println!("  parts {:.6?} kJ/mol", h.part.map(|v| v * KJ));
            }
        }
    }
    for (name, calls) in wide4::scripts_w() {
        let mut k = wide4::Wide4::within(wide4::S4C);
        for c in calls {
            let (start, before) = (wide4::clock(), k.head.refusals);
            let ret = wide4::run(&mut k, c);
            if k.head.refusals > before {
                println!("deep {name} {c:?}: refused, code {}", k.head.why);
            } else if !matches!(c, wide4::Call::Atom(..)) && (ret == 1) {
                let h = &k.head;
                println!(
                    "deep {name} {c:?}: reach {}, {} functions, passes {:?}, third {:.9} hartree, {:.1} s",
                    k.reach,
                    h.functions,
                    h.sums,
                    h.third,
                    wide4::clock() - start
                );
            }
        }
    }
}

fn main() {
    if std::env::args().any(|a| a == "--print") {
        return print();
    }
    let said = |group: &str, name: &str, calls: usize, start: f64| {
        println!("{group} {name}: {calls} calls, {:.1} s", lim4::clock() - start);
    };
    let all = lim4::scripts_w();
    let mut done = Vec::new();
    for (name, calls) in &all {
        let start = lim4::clock();
        done.push(lim4::records_in(lim4::S4W, calls));
        said("wide", name, calls.len(), start);
    }
    let wide = lim4::pins_of(&all, &done);
    let all = wide4::scripts_w();
    let mut done = Vec::new();
    for (name, calls) in &all {
        let start = lim4::clock();
        done.push(wide4::records_in(wide4::S4C, calls));
        said("deep", name, calls.len(), start);
    }
    let deep = wide4::pins_of(&all, &done);
    let pins = format!("{{\n\"wide\":{},\n\"deep\":{}}}\n", wide.trim_end(), deep);
    let to = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins4w.json");
    std::fs::write(to, &pins).expect("write pins4w.json");
    println!("wrote {to}, {} bytes", pins.len());
}
