//! Writes S6c's pins (`engine/kernel/briefs/OPEN.md`, O3): `engine/kernel/pins6c.json`, S6a's scripts and four
//! pressed ones run on the referee's beat with the tow on and the two clauses laid in the read (`water5::flow`,
//! `water6c`). The shape is `kernel/PINS5H_SHAPE.md`. It prints how many composites the bar alone opened, and how
//! many pushes of lost ones the second clause moved, which no pin holds.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin6c                   # the file, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin6c -- --print        # the readings printed, no file
//! cargo run --release -p holon-kernel-ref --example pin6c -- --print odd.3  # those scripts alone
//! ```
//!
//! The one input is the sheet, `engine/kernel/sheet5.bin`, checked against its length and sha256. It refuses to run
//! without `--release`.

use holon_kernel_ref::water5f::{sheet_bytes, ATM};
use holon_kernel_ref::water5h::Run;
use holon_kernel_ref::water6c::*;
use std::time::Instant;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin6c: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let args: Vec<String> = std::env::args().skip(1).collect();
    let print = args.first().is_some_and(|a| a == "--print");
    if !print && !args.is_empty() {
        eprintln!("pin6c: unknown argument {:?} (none, or `--print` and names)", args[0]);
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
                 off {} guards {} isoFail {} bad {}, air to {:.2} atm, opened {}, followed {}, \
                 state 0x{:016x} ({:.2} s)",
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
                most_air(&r) / ATM,
                r.cells.flow.opened,
                r.cells.flow.followed,
                last.state,
                t.elapsed().as_secs_f64()
            );
            r
        })
        .collect();
    println!("pin6c: {} scripts, {:.2} s", runs.len(), clock.elapsed().as_secs_f64());
    let json = pins_json(&sheet, &runs);
    if print {
        println!("pin6c: --print, nothing written ({} bytes)", json.len());
    } else {
        std::fs::write(format!("{KERNEL}/pins6c.json"), &json).expect("pins6c.json");
        println!("pin6c: wrote kernel/pins6c.json, {} bytes", json.len());
    }
}
