//! Writes S5o's pins (`engine/kernel/briefs/LOOKS.md`, B8): `engine/kernel/pins5o.json`, the scripts `one`, `beat`,
//! `look` and `refuse` run on the referee's looks and beat (`water5::look5`, `water5o`), with the steps of each as
//! calls that the kernel's gate repeats.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5o            # the file, and the looks' readings
//! cargo run --release -p holon-kernel-ref --example pin5o -- --print # the readings printed, nothing written
//! ```
//!
//! The maps and the tables are those `pin5z` reads. It refuses to run without `--release`.

use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::parse_table_wat;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5o::*;
use holon_kernel_ref::water5x::parse_map_wat;
use holon_kernel_ref::water5z::{hashes, Tables};
use std::time::Instant;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn read(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

/// A record's word by its field's name.
fn word(r: &[Cell], name: &str) -> f64 {
    match &r[fields().iter().position(|x| *x == name).expect("a field")] {
        Cell::Bits(b) => f64::from_bits(*b),
        Cell::Int(i) => *i as f64,
        other => panic!("{other:?} is no number"),
    }
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5o: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let arg = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&arg.as_str()) {
        eprintln!("pin5o: unknown argument {arg:?} (none or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let [xmap, ymap, map] =
        ["src_s5x/9y_map5x.wat", "src_s5y/9r_map5y.wat", "src_s5z/9u_map5z.wat"].map(|f| parse_map_wat(&read(f)));
    let tables: Tables = (&t, &l, &xmap, &ymap, &map);
    let (h, _) = hashes(tables);
    let runs = run_all(tables, &h);
    println!("pin5o: the scripts on Mirror, {:.2} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        println!("  {}: {} records", r.name, r.recs.len());
        let steps = script(&r.name, &ymap, &map);
        let calls = steps.iter().filter(|s| !s.name.starts_with('@'));
        for (s, c) in calls.zip(&r.recs) {
            let w = |n: &str| word(c, n);
            let n = w("m_n").max(1.0);
            let level = 1e3 * w("o_level") / n;
            match s.name {
                "o_beat" | "o_pick" => println!(
                    "    {} gives {}: {} steps, {} looks, tau {:.3} fs; code {}; e {:.2}, {:.2}, {:.2} J/mol",
                    s.name,
                    word(c, fields()[0]),
                    w("m"),
                    w("j"),
                    1e3 * w("tau"),
                    w("o_why"),
                    1e3 * w("e"),
                    1e3 * w("all"),
                    1e3 * w("beat")
                ),
                "o_beats" => println!("    o_beats: the level {level:.2} J/mol a molecule"),
                "o_third" => println!("    o_third {:?}: {:.4} J/mol a molecule", s.args, 1e3 * word(c, fields()[0])),
                _ => {}
            }
        }
    }
    let json = pins_json(&h, &ymap, &map, &runs);
    assert!(json.len() < 3_000_000, "the pins are {} bytes", json.len());
    if arg.is_empty() {
        std::fs::write(format!("{KERNEL}/pins5o.json"), &json).expect("pins5o.json");
        println!("pin5o: wrote kernel/pins5o.json, {} bytes", json.len());
    } else {
        println!("pin5o: --print, nothing written ({} bytes)", json.len());
    }
}
