//! Writes `engine/kernel/pins4l.json`, the scripts of `kernel/briefs/LIMIT.md` (B6) run on the referee, and
//! `engine/kernel/src_s4l/98b_table4l.wat`, the declared spaces and the index tables that the kernel's text reads.
//! `engine/kernel/PINS4L_SHAPE.md` says what stands in both.
//!
//! With `--table` it writes the table alone. With a script's name behind `--only` it runs that script and prints its
//! energies, its codes and its cost. `--pairs` and `--thirds` read lines `name x*18` and `name x*27` in bohr, each
//! water as O, H, H, solve them by `l_pair` and `l_third` and print the parts in kJ/mol.

use holon_kernel_ref::lim4::{clock, pins_json, records, run, scripts, table_wat, Call, Lim4};
use std::io::BufRead;

const KJ: f64 = 2625.4996394799;

/// A script's calls one by one: what stands after each solve.
fn only(name: &str) {
    let all = scripts();
    let calls = &all.iter().find(|s| s.0 == name).expect("a script").1;
    let mut k = Lim4::new();
    for &c in calls {
        let before = k.head.refusals;
        let start = clock();
        let ret = run(&mut k, c);
        let h = &k.head;
        if h.refusals > before {
            println!("{c:?}: refused, code {}", h.why);
        } else if matches!(c, Call::Solve(..) | Call::Pair | Call::Third | Call::Bend | Call::Bent(..)) {
            println!(
                "{c:?}: {ret}, {} functions, steps {:?}, {:?}, squares {:?}, {:.2} s",
                h.functions,
                h.steps,
                h.sums,
                h.squares,
                clock() - start
            );
            for l in h.level.iter().filter(|l| l[0] != 0.0) {
                println!("  {:.10} {:.10}", l[0], l[1]);
            }
            println!("  third {:.9}, dipole {:.6?}, trace {:.10}, resid {:.1e}", h.third, h.dipole, h.trace, h.resid);
            println!("  parts {:.6?} kJ/mol", h.part.map(|v| v * KJ));
        }
    }
}

/// Places from the lines of the input, solved one after another.
fn places(sides: usize) {
    let mut k = Lim4::new();
    for line in std::io::stdin().lock().lines() {
        let line = line.expect("a line");
        let mut t = line.split_whitespace();
        let name = t.next().expect("a name");
        let x: Vec<f64> = t.map(|v| v.parse().expect("a number")).collect();
        assert_eq!(x.len(), 9 * sides);
        k.init();
        for (i, r) in x.chunks(3).enumerate() {
            let (z, a) = if i % 3 == 0 { (8, 16) } else { (1, 1) };
            assert!(k.atom(3, (i / 3) as i32, z, a, r[0], r[1], r[2]) >= 0);
        }
        k.time = [0.0; 4];
        let start = clock();
        let ret = if sides == 2 { k.limit_pair() } else { k.limit_third() };
        assert_eq!(ret, 1, "code {}", k.head.why);
        let cost = clock() - start;
        let part: Vec<String> = k.head.part.iter().map(|v| format!("{:.6}", v * KJ)).collect();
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
        return places(2);
    }
    if has("--thirds").is_some() {
        return places(3);
    }
    if let Some(i) = has("--only") {
        return only(&args[i + 1]);
    }
    let kernel = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
    std::fs::create_dir_all(format!("{kernel}/src_s4l")).expect("make src_s4l");
    std::fs::write(format!("{kernel}/src_s4l/98b_table4l.wat"), table_wat()).expect("write 98b_table4l.wat");
    println!("wrote {kernel}/src_s4l/98b_table4l.wat");
    if has("--table").is_some() {
        return;
    }
    let all = scripts();
    let done: Vec<String> = all
        .iter()
        .map(|(name, calls)| {
            let start = clock();
            let r = records(calls);
            println!("{name}: {} calls, {:.1} s", calls.len(), clock() - start);
            r
        })
        .collect();
    let pins = pins_json(&done);
    std::fs::write(format!("{kernel}/pins4l.json"), &pins).expect("write pins4l.json");
    println!("wrote {kernel}/pins4l.json, {} bytes", pins.len());
}
