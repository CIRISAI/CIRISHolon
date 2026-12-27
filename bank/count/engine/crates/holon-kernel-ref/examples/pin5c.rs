//! Writes S5c's pins (`engine/kernel/briefs/STEP.md`, B7): `engine/kernel/pins5c.json`, the scripts `hear`, `cosine`,
//! `two` and `refuse` run on the referee's count with the walk's step in its weight (`water5::count5c`, `water5c`),
//! with the steps of each as calls that the kernel's gate repeats.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5c            # the file, and what each script reads
//! cargo run --release -p holon-kernel-ref --example pin5c -- --print # the readings printed, nothing written
//! ```
//!
//! The two maps are read back from `src_s5x/9y_map5x.wat` and `src_s5y/9r_map5y.wat`, and CONST5, SCENE0 and SCENE1
//! from `src_s5/9a_table5.wat`. It refuses to run without `--release`.

use holon_kernel_ref::water5::count5c::STEP;
use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::{parse_table_wat, Mirror};
use holon_kernel_ref::water5c::*;
use holon_kernel_ref::water5n::hashes;
use holon_kernel_ref::water5x::{parse_map_wat, Arg};
use holon_kernel_ref::water5y::Tables;
use std::time::Instant;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn read(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

/// The count at a temperature under the step in the word: the whole's free energy, energy, first order and the first
/// order of the walk's own pushes in kJ/mol a molecule, and the heats of travel, the turnings and the whole.
fn say(name: &str, t: f64, m: &Mirror) {
    let kt = holon_render::tip3p::K_B * t;
    let step = f64::from_le_bytes(m.count.page[STEP..STEP + 8].try_into().unwrap());
    let r: Vec<String> = [0, 1, 3, 5].iter().map(|&k| format!("{:.4}", m.c_read(k, 4) * kt)).collect();
    let heat: Vec<String> = (0..5).map(|q| format!("{:.4}", m.c_heat(q))).collect();
    println!(
        "  {name} at {t} K, a step of {:.2} fs: free energy, energy, first order, the pushes' {}; heats {}",
        1000.0 * step,
        r.join(", "),
        heat.join(", ")
    );
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5c: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let word = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&word.as_str()) {
        eprintln!("pin5c: unknown argument {word:?} (none or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let xmap = parse_map_wat(&read("src_s5x/9y_map5x.wat"));
    let map = parse_map_wat(&read("src_s5y/9r_map5y.wat"));
    let tables: Tables = (&t, &l, &xmap, &map);
    let h = hashes(tables);
    for name in ["hear", "cosine", "two"] {
        let mut m = Mirror::new_grown(&t, &l, &xmap, &map);
        run_steps(&mut m, &script(name, &map), &h, |s, m| {
            if let ("u_count", Some(&Arg::F(t))) = (s.name, s.args.first()) {
                if m.u_taken() >= 512 {
                    say(name, t, m);
                }
            }
        });
    }
    let runs = run_all(tables, &h);
    println!("pin5c: the scripts on Mirror, {:.2} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        println!("  {}: {} records", r.name, r.recs.len());
    }
    let json = pins_json(&h, &map, &runs);
    assert!(json.len() < 1_000_000, "the pins are {} bytes", json.len());
    if word.is_empty() {
        std::fs::write(format!("{KERNEL}/pins5c.json"), &json).expect("pins5c.json");
        println!("pin5c: wrote kernel/pins5c.json, {} bytes", json.len());
    } else {
        println!("pin5c: --print, nothing written ({} bytes)", json.len());
    }
}
