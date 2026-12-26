//! Writes S5j's pins (`engine/kernel/briefs/JOINED.md`, B9): `engine/kernel/pins5j.json`, the scripts `same`, `own`,
//! `wide`, `turn`, `slabs` and `refuse` run on the referee's law 5 (`water5::seat5`, `water5j`), with the steps of each as
//! calls that the kernel's gate repeats. `kernel/PINS5J_SHAPE.md` has the form.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5j               # the file, and the readings
//! cargo run --release -p holon-kernel-ref --example pin5j -- --print    # the readings, nothing written
//! cargo run --release -p holon-kernel-ref --example pin5j -- --work <y> <z>
//! cargo run --release -p holon-kernel-ref --example pin5j -- --wide <file>
//! ```
//!
//! The two wide maps are the pins' own words, `wide_pairs` and `wide_triples`: a run reads them from the file and
//! writes them back. `--wide` takes them from two lines of hex digits. `--work` writes `$YWORK5` and `$ZWORK5` as the
//! wide maps' fits leave them, f64, low byte first: a text whose digest differs finds its first wrong word there. The
//! module's own maps are `src_s5j/9r_map5j.wat` and `9u_map5j.wat`, which `map5j.mjs` writes, and the older ones are
//! formed from `src_s5y/9r_map5y.wat` and `src_s5z/9u_map5z.wat`.

use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l};
use holon_kernel_ref::water5::seat5::REC5;
use holon_kernel_ref::water5::{parse_table_wat, Mirror};
use holon_kernel_ref::water5j::*;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::parse_map_wat;
use holon_kernel_ref::water5z::Tables;
use std::time::Instant;

const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");

fn read(name: &str) -> String {
    std::fs::read_to_string(format!("{KERNEL}/{name}")).unwrap_or_else(|e| panic!("{name}: {e}"))
}

/// A cell read as a double.
fn real(c: &Cell) -> f64 {
    match c {
        Cell::Bits(b) => f64::from_bits(*b),
        other => panic!("{other:?} is no double"),
    }
}

/// Two fits' readings, in kJ/mol.
fn readings(m: &Mirror) {
    let mut m = m.clone();
    let unit = Record::read(&m.laws.bank[REC5..]).unit_e;
    let y = [0, 1, 2, 3, 4].map(|k| m.y_const(k));
    let (out, at) = (y[3] * unit, y[4] * unit);
    println!("  {} pairs: rate {} a bohr, ridge {:e}, left out {out:.3}, at them {at:.3}", y[0], y[1], y[2]);
    let z = [0, 1, 2, 3, 4, 36, 38, 39, 40, 41, 48].map(|k| m.z_const(k));
    let [out, at, of] = [3, 4, 5].map(|k| z[k] * unit);
    println!("  {} triples: rate {}, ridge {:e}, left out {out:.4}, at them {at:.4}, of {of:.4}", z[0], z[1], z[2]);
    let [out, at, of] = [8, 9, 10].map(|k| z[k] * unit);
    if z[6] == 0.0 {
        return;
    }
    println!("  {} flagged: ridge {:e}, left out {out:.4}, at them {at:.4}, of {of:.4}", z[6], z[7]);
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5j: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let args: Vec<String> = std::env::args().skip(1).collect();
    let word = args.first().map_or("", String::as_str);
    if !matches!((word, args.len()), ("", 0) | ("--print", 1) | ("--work", 3) | ("--wide", 2)) {
        eprintln!("pin5j: unknown arguments {args:?} (none, --print, --work <y> <z> or --wide <file>)");
        std::process::exit(2);
    }
    let own = ["src_s5j/9r_map5j.wat", "src_s5j/9u_map5j.wat"].map(|f| parse_map_wat(&read(f)));
    let wide = if word == "--wide" {
        let text = std::fs::read_to_string(&args[1]).unwrap_or_else(|e| panic!("{}: {e}", args[1]));
        let mut lines = text.lines().map(bytes);
        Wide { own, pairs: lines.next().expect("the pairs"), triples: lines.next().expect("the triples") }
    } else {
        Wide::read(&read("pins5j.json"), own)
    };
    let clock = Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let [xmap, ymap, map] =
        ["src_s5x/9y_map5x.wat", "src_s5y/9r_map5y.wat", "src_s5z/9u_map5z.wat"].map(|f| parse_map_wat(&read(f)));
    let (ymap, map) = older_maps(&l, &ymap, &map);
    let tables: Tables = (&t, &l, &xmap, &ymap, &map);
    let (h, m, w) = hashes(tables, &wide);
    if word == "--work" {
        for (file, v) in args[1..].iter().zip([&w.poly.work.w, &w.sum.fit.w]) {
            let b: Vec<u8> = v.iter().flat_map(|x| x.to_le_bytes()).collect();
            std::fs::write(file, &b).unwrap_or_else(|e| panic!("{file}: {e}"));
            println!("pin5j: wrote {file}, {} bytes", b.len());
        }
        return;
    }
    println!("pin5j: the fits, {:.2} s", clock.elapsed().as_secs_f64());
    for (name, x) in &h.0 {
        println!("  {name} 0x{x:016x}");
    }
    println!("  the module's own maps:");
    readings(&m);
    println!("  the pins' wide maps:");
    readings(&w);
    let runs = run_all(tables, &h, &wide);
    println!("pin5j: the scripts on Mirror, {:.2} s", clock.elapsed().as_secs_f64());
    let at = |name: &str| fields().iter().position(|x| *x == name).expect("a field");
    for r in &runs {
        println!("  {}: {} records", r.name, r.recs.len());
    }
    let last = runs.iter().find(|r| r.name == "wide").expect("a script").recs.iter().find(|r| matches!(r[at("j_points")], Cell::Int(x) if x > 0)).expect("a column");
    let (own, sheet) = (real(&last[at("j_own")]), real(&last[at("j_sheet")]));
    println!("  own {own:.4} kJ/mol a molecule, the sheets {sheet:.3} kJ/mol");
    let json = pins_json(&h, &m, &w, tables, &wide, &runs);
    assert!(json.len() < 3_000_000, "the pins are {} bytes", json.len());
    if word == "--print" {
        return println!("pin5j: --print, nothing written ({} bytes)", json.len());
    }
    std::fs::write(format!("{KERNEL}/pins5j.json"), &json).expect("pins5j.json");
    println!("pin5j: wrote kernel/pins5j.json, {} bytes", json.len());
}
