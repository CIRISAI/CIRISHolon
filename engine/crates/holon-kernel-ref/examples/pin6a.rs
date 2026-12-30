//! Writes S6a's pins (`engine/kernel/briefs/TOW.md`, T4): `engine/kernel/pins6a.json`, S5h's scripts and four
//! pushed ones run on the referee's beat with the tow on (`water5::beat5`, `water6a`). The shape is
//! `kernel/PINS5H_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin6a                   # the file, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin6a -- --print        # the readings printed, no file
//! cargo run --release -p holon-kernel-ref --example pin6a -- --print odd.3  # those scripts alone
//! ```
//!
//! The one input is the sheet, `engine/kernel/sheet5.bin`, checked against its length and sha256. It refuses to run
//! without `--release`.

use holon_kernel_ref::water5f::sheet_bytes;
use holon_kernel_ref::water5h::Run;
use holon_kernel_ref::water6a::*;
use std::time::Instant;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin6a: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let args: Vec<String> = std::env::args().skip(1).collect();
    let print = args.first().is_some_and(|a| a == "--print");
    if !print && !args.is_empty() {
        eprintln!("pin6a: unknown argument {:?} (none, or `--print` and names)", args[0]);
        std::process::exit(2);
    }
    let sheet = sheet_bytes(&format!("{KERNEL}/sheet5.bin"));
    let clock = Instant::now();
    let runs: Vec<Run> = names()
        .iter()
        .filter(|n| args.len() < 2 || args[1..].contains(n))
        .map(|n| {
            let t = Instant::now();
            let r = script(n, &sheet);
            let last = r.recs.last().expect("a script has a record");
            println!(
                "{n}: {} steps, {} records, {} beats, {} ticks, {:.1} s of water, next {}, look {:.3} of {}, \
                 off {} guards {} isoFail {} bad {}, state 0x{:016x} ({:.2} s)",
                r.rows.len(),
                r.recs.len(),
                last.cells[4],
                last.cells[5],
                last.time,
                last.cells[0],
                last.cells[1],
                last.cells[2],
                last.counts[1],
                last.counts[2],
                last.counts[3],
                last.counts[4],
                last.state,
                t.elapsed().as_secs_f64()
            );
            r
        })
        .collect();
    println!("pin6a: {} scripts, {:.2} s", runs.len(), clock.elapsed().as_secs_f64());
    let json = pins_json(&sheet, &runs);
    if print {
        println!("pin6a: --print, nothing written ({} bytes)", json.len());
    } else {
        std::fs::write(format!("{KERNEL}/pins6a.json"), &json).expect("pins6a.json");
        println!("pin6a: wrote kernel/pins6a.json, {} bytes", json.len());
    }
}
