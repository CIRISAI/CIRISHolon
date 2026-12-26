//! Writes S5x's pins (`engine/kernel/briefs/CROSSING.md`, B8): `engine/kernel/pins5x.json`, the scripts `fit`,
//! `nodes`, `turn`, `sweep`, `box`, `back` and `refuse` run on the referee's crossing
//! (`holon_kernel_ref::water5::cross`, `water5x`), with the steps of each as calls that the kernel's gate repeats.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5x            # the file, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5x -- --print # the readings printed, nothing written
//! ```
//!
//! The map is read back from `src_s5x/9y_map5x.wat`, which `map5x` writes, and CONST5, SCENE0 and SCENE1 from
//! `src_s5/9a_table5.wat`, which `pin5` writes. Like `pin5`, it refuses to run without `--release`.

use holon_kernel_ref::water5::law::{dimers, shape, Table5l};
use holon_kernel_ref::water5::parse_table_wat;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::*;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn read(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

/// A cell read as a double.
fn f(c: &Cell) -> f64 {
    match c {
        Cell::Bits(b) => f64::from_bits(*b),
        other => panic!("{other:?} is no double"),
    }
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5x: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(other) => {
            eprintln!("pin5x: unknown argument {other:?} (none or `--print`)");
            std::process::exit(2);
        }
    };
    let clock = std::time::Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let map = parse_map_wat(&read("src_s5x/9y_map5x.wat"));
    let (h, m) = hashes(&t, &l, &map);
    println!("pin5x: the fit, {:.2} s; its digests {:016x?}", clock.elapsed().as_secs_f64(), m.x_digests());
    for (name, x) in h.named() {
        println!("  {name} 0x{x:016x}");
    }
    let runs = run_all((&t, &l, &map), &h);
    println!("pin5x: the scripts on Mirror, {:.2} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        println!("  {}: {} records", r.name, r.recs.len());
    }
    // the bond of `sweep`, all seven columns and the first six
    let (sweep, places) = (&runs[3].recs, shifts());
    let opening = sweep.len() - 2 * (places.len() + 2);
    for (half, name) in ["law 2", "law 2 without the crossing"].iter().enumerate() {
        let from = opening + half * (places.len() + 2) + 2;
        let least = (0..places.len()).min_by(|&a, &b| f(&sweep[from + a][4]).total_cmp(&f(&sweep[from + b][4])));
        let at = least.expect("the sweep has places");
        println!("  the bond under {name}: {:.3} kJ/mol at {:.4} Å", f(&sweep[from + at][4]), BOND_R + places[at]);
    }
    let last = runs[4].recs.last().expect("the box has frames");
    let cell = |name: &str| &last[fields().iter().position(|x| *x == name).expect("a field")];
    let (energy, bound) = (f(cell("m_energy")), f(cell("m_mom_bound")));
    let (Cell::Int(moves), Cell::Int(rows)) = (cell("m_transitions"), cell("ledger_count")) else {
        panic!("the counts are integers")
    };
    println!("  the box's last frame: {energy:.3} kJ/mol, {moves} transitions, {rows} ledger rows");
    println!("  the momentum's bound there: {bound:.3e} u Å/ps");
    let json = pins_json(&h, &m, &runs);
    if write {
        std::fs::write(format!("{KERNEL}/pins5x.json"), &json).expect("pins5x.json");
        println!("pin5x: wrote kernel/pins5x.json, {} bytes", json.len());
    } else {
        println!("pin5x: --print, nothing written ({} bytes)", json.len());
    }
}
