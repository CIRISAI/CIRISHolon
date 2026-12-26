//! Writes S5v's pins (`engine/kernel/briefs/SHEET.md`, B4): `engine/kernel/pins5v.json`, the walk's scripts `gas`,
//! `box`, `slab`, `kinds` and `refuse` run on the referee's book (`water5::press`), four of S5f's scripts on the flow
//! with six numbers handed that no text types, and the handing's refusals (`water5::flow`, `water5v`).
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5v            # the file, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5v -- --print # the readings printed, nothing written
//! ```
//!
//! The law's tables are read as `pin5y` reads them and the flow's sheet is `sheet5.bin`. It refuses to run without
//! `--release`.

use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::parse_table_wat;
use holon_kernel_ref::water5f::sheet_bytes;
use holon_kernel_ref::water5v::*;
use holon_kernel_ref::water5x::parse_map_wat;
use std::time::Instant;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
/// MPa in a kJ/mol/Å³.
const MPA: f64 = 1660.539;

fn read(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5v: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let word = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&word.as_str()) {
        eprintln!("pin5v: unknown argument {word:?} (none, or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let xmap = parse_map_wat(&read("src_s5x/9y_map5x.wat"));
    let map = parse_map_wat(&read("src_s5y/9r_map5y.wat"));
    let tables = (&t, &l, &xmap[..], &map[..]);
    let h = hashes(tables);
    let runs = run_all(tables, &h);
    println!("pin5v: the walk's scripts, {:.2} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        let m = &r.end;
        let (n, s) = (m.v_count() as f64, [0, 1, 2, 3, 4].map(|i| m.v_sum(i)));
        let (area, push) = (m.m_side() * m.m_side(), s[2] + s[3]);
        // the walls' pressure, their arm, and the molecules' over the arm, or over the box where no wall is pushed
        let arm = if push > 0.0 { -2.0 * s[4] / push } else { m.ceil5() - m.floor5() };
        println!(
            "  {}: {} records, {n} steps booked, {} molecules: the walls {:.3} MPa over an arm of {arm:.3} Å, the molecules {:.3} MPa",
            r.name,
            r.recs.len(),
            m.m_n(),
            push / (2.0 * area * n) * MPA,
            (s[0] + s[1]) / (area * arm * n) * MPA
        );
    }
    let sheet = sheet_bytes(&format!("{KERNEL}/sheet5.bin"));
    let flows = FLOWS.map(|name| (name, flow_run(name, &sheet, SIX)));
    for (name, r) in &flows {
        let last = r.recs.last().expect("a script has a record");
        println!("  {name} on the six: {} calls, {} records, guards {}, digest 0x{:016x}", r.calls, r.recs.len(), last.counts[2], last.digest);
    }
    let hand = hand_run(&sheet);
    println!("  the handing: {} calls, {} of them refused", hand.len(), hand.last().expect("it has calls").3);
    println!("pin5v: every script, {:.2} s", clock.elapsed().as_secs_f64());
    let json = pins_json(&h, &map, &runs, &flows, &hand);
    if word.is_empty() {
        std::fs::write(format!("{KERNEL}/pins5v.json"), &json).expect("pins5v.json");
        println!("pin5v: wrote kernel/pins5v.json, {} bytes", json.len());
    } else {
        println!("pin5v: --print, nothing written ({} bytes)", json.len());
    }
}
