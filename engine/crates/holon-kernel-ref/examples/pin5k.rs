//! Writes S5k's pins (`engine/kernel/briefs/BENCH.md`, B10): `engine/kernel/pins5k.json`, the scripts `col2`,
//! `zone3`, `two3`, `film6`, `col10` and `refuse` run on the referee's bench (`holon_kernel_ref::water5::bench`,
//! `water5k`), and `engine/kernel/src_s5k/9j_table5k.wat`, the ice table's bytes. The shape of the pins is
//! `kernel/PINS5K_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5k            # the two files, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5k -- --print # the readings printed, nothing written
//! ```
//!
//! CONST5, SCENE0 and SCENE1 are read back from `src_s5/9a_table5.wat`, which `pin5` writes. Like `pin5`, it
//! refuses to run without `--release`.

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::bench::{ice, ice_table, ice_table_wat};
use holon_kernel_ref::water5::{parse_table_wat, Table5};
use holon_kernel_ref::water5k::*;

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("src_s5/9a_table5.wat (pin5 writes it)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5k: the table is the release build's; run with --release");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(other) => {
            eprintln!("pin5k: unknown argument {other:?} (none or `--print`)");
            std::process::exit(2);
        }
    };
    let t = table();
    let ic = ice();
    println!(
        "pin5k: the ice table: hash 0x{:016x}; lean ({}, {}, {}) after {} turns kept against it",
        fnv_bytes(ice_table()),
        ic.lean[0],
        ic.lean[1],
        ic.lean[2],
        ic.lean_kept
    );
    let clock = std::time::Instant::now();
    let runs = run_all(&t);
    println!("pin5k: the scripts on Mirror, {:.1} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        let last = r.calls.last().expect("a script has calls");
        println!(
            "  {}: {} calls; n5 {}, T {:.2} K, E_pot {:.3}, E_kin {:.3} kJ/mol; steps {}; heats {:.4} {:.4} {:.4} {:.4}, held {:.3e}; refusals {}",
            r.name,
            r.calls.len(),
            r.read.n5,
            r.read.temp,
            last.epot,
            last.ekin,
            r.read.count,
            last.heat[0],
            last.heat[1],
            last.heat[2],
            last.heat[3],
            last.held,
            last.refusals
        );
    }
    let json = pins_json(&runs);
    let wat = ice_table_wat(ice_table());
    if write {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5k.json");
        std::fs::write(path, &json).expect("write pins5k.json");
        println!("pin5k: wrote kernel/pins5k.json, {} bytes", json.len());
        let dir = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5k");
        std::fs::create_dir_all(dir).expect("src_s5k");
        std::fs::write(format!("{dir}/9j_table5k.wat"), &wat).expect("write 9j_table5k.wat");
        println!("pin5k: wrote kernel/src_s5k/9j_table5k.wat, {} bytes", wat.len());
    } else {
        println!("pin5k: --print, nothing written ({} and {} bytes)", json.len(), wat.len());
    }
}
