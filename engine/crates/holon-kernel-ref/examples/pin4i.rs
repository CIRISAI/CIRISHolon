//! Writes `engine/kernel/pins4i.json`, the scripts of `kernel/briefs/INNER.md` (B5) run on the referee, `lim4.rs`
//! within `S4I`, and `engine/kernel/src_s4i/98b_table4i.wat`, the four spaces and the index tables that the kernel's
//! text reads. `engine/kernel/PINS4I_SHAPE.md` says what stands in both.
//!
//! With `--table` it writes the table alone. `--to DIR` writes both files into another folder. With `--print` it runs
//! the scripts, or the one named behind it, prints what stands after each solve, and writes nothing. `--pairs` reads
//! lines `name x*18` in bohr, each water as O, H, H, solves them by `i_pair` and prints the parts in kJ/mol.

use holon_kernel_ref::lim4::{clock, pins_of, records_in, run, scripts_i, table_wat_i, Call, Lim4, S4I};
use std::io::BufRead;

const KJ: f64 = 2625.4996394799;

fn print(only: Option<&String>) {
    for (name, calls) in scripts_i() {
        if only.is_some_and(|o| *o != name) {
            continue;
        }
        let mut k = Lim4::within(S4I);
        for c in calls {
            let (start, before) = (clock(), k.head.refusals);
            let ret = run(&mut k, c);
            let h = &k.head;
            if h.refusals > before {
                println!("{name} {c:?}: refused, code {}, {:.2} s", h.why, clock() - start);
            } else if !matches!(c, Call::Atom(..)) && (ret == 1) {
                println!(
                    "{name} {c:?}: {} functions, steps {:?}, squares {:?}, {:.2} s",
                    h.functions,
                    h.sums,
                    h.squares,
                    clock() - start
                );
                for l in h.level.iter().filter(|l| l[0] != 0.0) {
                    println!("  {:.10} {:.10} {:.10} {:.10}", l[0], l[1] - l[0], l[2] - l[0], l[3]);
                }
                println!("  the mass {:.10}, the contact {:.10}", h.light[0], h.light[1]);
                if matches!(c, Call::Inner) {
                    println!("  parts {:.6?} kJ/mol", h.part.map(|v| v * KJ));
                }
            }
        }
    }
}

/// Pairs of waters, a line a pair on the standard stream, solved one after another.
fn pairs() {
    let mut k = Lim4::within(S4I);
    for line in std::io::stdin().lock().lines() {
        let line = line.expect("a line");
        let mut t = line.split_whitespace();
        let name = t.next().expect("a name");
        let x: Vec<f64> = t.map(|v| v.parse().expect("a number")).collect();
        assert_eq!(x.len(), 18);
        k.init();
        for (i, r) in x.chunks(3).enumerate() {
            let (z, a) = if i % 3 == 0 { (8, 16) } else { (1, 1) };
            assert!(k.atom(2, (i / 3) as i32, z, a, r[0], r[1], r[2]) >= 0);
        }
        k.time = [0.0; 4];
        let start = clock();
        assert_eq!(k.inner_pair(), 1, "code {}", k.head.why);
        let cost = clock() - start;
        let part: Vec<String> = k.head.part[..8].iter().map(|v| format!("{:.6}", v * KJ)).collect();
        println!(
            "{name} {} squares {:?} steps {} cost {cost:.2} s: rows {:.2} squares {:.2} field {:.2} second {:.2}",
            part.join(" "),
            k.head.squares,
            k.head.sums[0],
            k.time[0],
            k.time[1],
            k.time[2],
            k.time[3]
        );
    }
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let has = |name: &str| args.iter().position(|a| a == name);
    if has("--pairs").is_some() {
        return pairs();
    }
    if let Some(i) = has("--print") {
        return print(args.get(i + 1));
    }
    let kernel = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel").to_string();
    let to = has("--to").map_or(kernel, |i| args[i + 1].clone());
    std::fs::create_dir_all(format!("{to}/src_s4i")).expect("make src_s4i");
    let table = table_wat_i();
    std::fs::write(format!("{to}/src_s4i/98b_table4i.wat"), &table).expect("write 98b_table4i.wat");
    println!("wrote {to}/src_s4i/98b_table4i.wat, {} bytes", table.len());
    if has("--table").is_some() {
        return;
    }
    let all = scripts_i();
    let mut done = Vec::new();
    for (name, calls) in &all {
        let start = clock();
        done.push(records_in(S4I, calls));
        println!("{name}: {} calls, {:.1} s", calls.len(), clock() - start);
    }
    let pins = pins_of(&all, &done);
    std::fs::write(format!("{to}/pins4i.json"), &pins).expect("write pins4i.json");
    println!("wrote {to}/pins4i.json, {} bytes", pins.len());
}
