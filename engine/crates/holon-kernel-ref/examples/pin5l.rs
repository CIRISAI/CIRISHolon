//! Writes S5l's pins (`engine/kernel/briefs/LAW.md`, B11): `engine/kernel/pins5l.json`, the scripts `law0`, `nodes`,
//! `sweep`, `col1`, `frame1` and `refuse` run on the referee's law of the window's molecule
//! (`holon_kernel_ref::water5::law`, `water5l`), and `engine/kernel/src_s5l/9l_table5l.wat`, the bank of laws and the
//! record's dimers.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5l            # the two files, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5l -- --print # the readings printed, nothing written
//! ```
//!
//! CONST5, SCENE0 and SCENE1 are read back from `src_s5/9a_table5.wat`, which `pin5` writes. Like `pin5`, it refuses
//! to run without `--release`.

use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l};
use holon_kernel_ref::water5::{parse_table_wat, Table5};
use holon_kernel_ref::water5l::*;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn table() -> Table5 {
    let path = format!("{KERNEL}/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("src_s5/9a_table5.wat (pin5 writes it)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5l: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(other) => {
            eprintln!("pin5l: unknown argument {other:?} (none or `--print`)");
            std::process::exit(2);
        }
    };
    let clock = std::time::Instant::now();
    let t = table();
    let ds = dimers();
    let l = Table5l::new(&t, shape(), &ds);
    let h = hashes(&t, &l);
    println!(
        "pin5l: the hashes: fnv 0x{:016x} fnv1 0x{:016x} lf0 0x{:016x} lf1 0x{:016x} lfn 0x{:016x}",
        h.fnv, h.fnv1, h.lf0, h.lf1, h.lfn
    );
    println!("pin5l: record 0: {:?}", Record::read(l.record(0)));
    println!("pin5l: record 1: {:?}", Record::read(l.record(1)));
    let runs = run_all(&t, &l);
    println!("pin5l: the scripts on Mirror, {:.1} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        println!("  {}: {} records; the last {:?}", r.name, r.recs.len(), r.recs.last().expect("a script has calls"));
    }
    println!("pin5l: N {}", runs.iter().find(|r| r.name == "frame1").expect("frame1 ran").n);
    let json = pins_json(&t, &l, &ds, &runs);
    let wat = l.wat();
    if write {
        std::fs::create_dir_all(format!("{KERNEL}/src_s5l")).expect("src_s5l");
        for (name, text) in [("pins5l.json", &json), ("src_s5l/9l_table5l.wat", &wat)] {
            std::fs::write(format!("{KERNEL}/{name}"), text).unwrap_or_else(|e| panic!("{name}: {e}"));
            println!("pin5l: wrote kernel/{name}, {} bytes", text.len());
        }
    } else {
        println!("pin5l: --print, nothing written ({} and {} bytes)", json.len(), wat.len());
    }
}
