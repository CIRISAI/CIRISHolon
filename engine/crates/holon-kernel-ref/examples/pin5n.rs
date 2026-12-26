//! Writes S5n's pins (`engine/kernel/briefs/COUNT.md`, B9): `engine/kernel/pins5n.json`, the scripts `hear`, `odd`,
//! `cosine`, `free` and `refuse` run on the referee's count (`water5::count5`, `water5n`), with the steps of each as
//! calls that the kernel's gate repeats.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5n            # the file, and what each script reads
//! cargo run --release -p holon-kernel-ref --example pin5n -- --print # the readings printed, nothing written
//! ```
//!
//! The two maps are read back from `src_s5x/9y_map5x.wat` and `src_s5y/9r_map5y.wat`, and CONST5, SCENE0 and SCENE1
//! from `src_s5/9a_table5.wat`. It refuses to run without `--release`.

use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::{parse_table_wat, Mirror};
use holon_kernel_ref::water5n::*;
use holon_kernel_ref::water5x::{parse_map_wat, Arg};
use holon_kernel_ref::water5y::Tables;
use std::time::Instant;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn read(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

/// The count at a temperature: the four sums of the whole in kJ/mol a molecule and the widths of the two nuclei (Å).
fn say(name: &str, t: f64, m: &Mirror) {
    let kt = holon_render::tip3p::K_B * t;
    let r: Vec<String> = (0..4).map(|k| format!("{:.4}", m.u_read(k, 4) * kt)).collect();
    let turn: Vec<String> = (0..4).map(|q| format!("{:.4}", m.u_read(0, q) * kt)).collect();
    let taken = m.u_taken();
    println!("  {name} at {t} K, {taken} takes: free energy, energy, kT times heat, first order {}", r.join(", "));
    println!(
        "    free energy of travel and the three turnings {}; widths O {:.4}, H {:.4} Å",
        turn.join(", "),
        m.u_width(0).max(0.0).sqrt(),
        m.u_width(1).max(0.0).sqrt()
    );
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5n: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let word = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&word.as_str()) {
        eprintln!("pin5n: unknown argument {word:?} (none or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let xmap = parse_map_wat(&read("src_s5x/9y_map5x.wat"));
    let map = parse_map_wat(&read("src_s5y/9r_map5y.wat"));
    let tables: Tables = (&t, &l, &xmap, &map);
    let h = hashes(tables);
    println!("pin5n: the unit of action {} kJ/mol ps", action(record1(&l.bank)));
    for name in ["hear", "cosine", "free"] {
        let mut m = Mirror::new_grown(&t, &l, &xmap, &map);
        run_steps(&mut m, &script(name, &map), &h, |s, m| {
            if let ("u_count", Some(&Arg::F(t))) = (s.name, s.args.first()) {
                say(name, t, m);
            }
        });
    }
    let runs = run_all(tables, &h);
    println!("pin5n: the scripts on Mirror, {:.2} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        println!("  {}: {} records", r.name, r.recs.len());
    }
    let json = pins_json(&h, &map, &runs);
    assert!(json.len() < 1_000_000, "the pins are {} bytes", json.len());
    if word.is_empty() {
        std::fs::write(format!("{KERNEL}/pins5n.json"), &json).expect("pins5n.json");
        println!("pin5n: wrote kernel/pins5n.json, {} bytes", json.len());
    } else {
        println!("pin5n: --print, nothing written ({} bytes)", json.len());
    }
}
