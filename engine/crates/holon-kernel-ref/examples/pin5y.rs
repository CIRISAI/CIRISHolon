//! Writes S5y's pins (`engine/kernel/briefs/GROWN.md`, B7): `engine/kernel/pins5y.json`, the scripts `fit`, `nodes`,
//! `turn`, `sweep`, `box`, `back` and `refuse` run on the referee's contact function (`water5::poly5`,
//! `water5::fit5y`, `water5y`), with the steps of each as calls that the kernel's gate repeats.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5y            # the file, and the fit beside the trial's
//! cargo run --release -p holon-kernel-ref --example pin5y -- --print # the readings printed, nothing written
//! cargo run --release -p holon-kernel-ref --example pin5y -- --time  # the native time of the fit and of a step
//! cargo run --release -p holon-kernel-ref --example pin5y -- --work <file>
//! ```
//!
//! `--work` writes `$YWORK5` as the fit of the whole map leaves it, 243,296 f64, low byte first. A text whose digest
//! differs finds its first wrong word there.
//!
//! The map is read back from `src_s5y/9r_map5y.wat`, which `map5y` writes, S5x's from `src_s5x/9y_map5x.wat`, and
//! CONST5, SCENE0 and SCENE1 from `src_s5/9a_table5.wat`. It refuses to run without `--release`.

use holon_kernel_ref::water5::fit5y::{remainder, row, RIDGES};
use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l};
use holon_kernel_ref::water5::poly5::REC3;
use holon_kernel_ref::water5::{parse_table_wat, Mirror};
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{parse_map_wat, shifts, BOND_R};
use holon_kernel_ref::water5y::*;
use std::time::Instant;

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

/// The fit beside the trial's (`s5y_runs/trial/form.txt`), in kJ/mol.
fn beside_the_trial(m: &Mirror, h: &Hashes, map: &[u8]) {
    let mut m = m.clone();
    let n = rows(map);
    let unit = Record::read(&m.laws.bank[REC3..]).unit_e;
    let walls: [f64; 6] = std::array::from_fn(|k| m.x_const(k as i32));
    let place = |i: i32, l: i32| 8 + RIDGES as i32 * i + l;
    let [rate, ridge, left, at] = [1, 2, 3, 4].map(|k| m.y_const(k));
    let (slow, fast) = (m.y_const(place(0, 3)).sqrt(), m.y_const(place(4, 3)).sqrt());
    println!("  {n} pairs, 136 numbers: rate {rate} a bohr, ridge {ridge:e}; the weighted error of a pair left out");
    println!(
        "  {:.4} kJ/mol, {:.4} at the pairs; {:.4} at the rate 0.4 and {:.4} at 0.8 with the ridge 1e-7",
        left * unit,
        at * unit,
        slow * unit,
        fast * unit
    );
    let q = m.y_const(7);
    assert_eq!(m.y_fit(FIRST, h.get("fy336")), 0);
    let (mut sum, mut most) = (0.0f64, 0.0f64);
    for i in FIRST..n {
        let miss = (m.y_pair(i) - remainder(&row(map, i as usize), q, &walls)) * unit;
        sum += miss * miss;
        most = most.max(miss.abs());
    }
    println!(
        "  the first {FIRST} pairs (rate {}, ridge {:e}) read the last {}",
        m.y_const(1),
        m.y_const(2),
        n - FIRST
    );
    println!("  within {:.4} kJ/mol, the largest miss {most:.3}", (sum / f64::from(n - FIRST)).sqrt());
}

/// The least of five native times of the fit, and the mean time of a step of 600 molecules under laws 3 and 2 on the
/// referee, whose pass visits every pair.
fn times(m: &Mirror, h: &Hashes, map: &[u8]) {
    let mut a = m.clone();
    let mut least = f64::INFINITY;
    for _ in 0..5 {
        let clock = Instant::now();
        assert_eq!(a.y_fit(rows(map), h.get("fy")), 0);
        least = least.min(clock.elapsed().as_secs_f64());
    }
    println!("pin5y: y_fit on {} rows, native: {:.1} ms, the least of five", rows(map), least * 1e3);
    for (law, name) in [(3, "lf3"), (2, "lf2"), (3, "lf3"), (2, "lf2")] {
        let mut b = m.clone();
        assert_eq!(b.y_law(law, 0, h.get(name)), 0);
        assert_eq!((b.k_column(5, 29.5, 10.22, 10.0, h.get("fnv")), b.m_n()), (1, 600));
        b.m_set_bath(1, 300.0, 0.05);
        assert_eq!(b.k_steps(8), 0);
        let clock = Instant::now();
        assert_eq!(b.k_steps(40), 0);
        let ms = clock.elapsed().as_secs_f64() * 25.0;
        println!("pin5y: a step of 600 molecules under law {law}, native: {ms:.2} ms");
    }
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5y: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let word = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print", "--time", "--work"].contains(&word.as_str()) {
        eprintln!("pin5y: unknown argument {word:?} (none, `--print`, `--time` or `--work <file>`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let xmap = parse_map_wat(&read("src_s5x/9y_map5x.wat"));
    let map = parse_map_wat(&read("src_s5y/9r_map5y.wat"));
    let tables: Tables = (&t, &l, &xmap, &map);
    let (h, m) = hashes(tables);
    if word == "--time" {
        return times(&m, &h, &map);
    }
    if word == "--work" {
        let file = std::env::args().nth(2).expect("--work takes a file");
        let bytes: Vec<u8> = m.poly.work.w.iter().flat_map(|x| x.to_le_bytes()).collect();
        std::fs::write(&file, &bytes).unwrap_or_else(|e| panic!("{file}: {e}"));
        return println!("pin5y: wrote {file}, {} bytes", bytes.len());
    }
    println!("pin5y: the fits, {:.2} s; the digests {:016x?}", clock.elapsed().as_secs_f64(), m.y_digests());
    for (name, x) in &h.0 {
        println!("  {name} 0x{x:016x}");
    }
    beside_the_trial(&m, &h, &map);
    let runs = run_all(tables, &h);
    println!("pin5y: the scripts on Mirror, {:.2} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        println!("  {}: {} records", r.name, r.recs.len());
    }
    // the bond of `sweep`, with the term and without: past the opening four, each half a boot and a law
    let (sweep, places) = (&runs[3].recs, shifts());
    for (half, name) in ["law 3", "law 3 without its term"].iter().enumerate() {
        let from = 4 + half * (places.len() + 2) + 2;
        let e = |k: usize| f(&sweep[from + k][4]);
        let least = (0..places.len()).min_by(|&a, &b| e(a).total_cmp(&e(b))).expect("the sweep has places");
        println!("  the bond under {name}: {:.3} kJ/mol at {:.4} Å", e(least), BOND_R + places[least]);
    }
    let last = runs[4].recs.last().expect("the box has frames");
    let cell = |name: &str| &last[fields().iter().position(|x| *x == name).expect("a field")];
    let (Cell::Int(moves), Cell::Int(rows)) = (cell("m_transitions"), cell("ledger_count")) else {
        panic!("the counts are integers")
    };
    println!("  the box's last frame: {:.3} kJ/mol, {moves} transitions, {rows} ledger rows", f(cell("m_energy")));
    let json = pins_json(&h, &m, &map, &runs);
    assert!(json.len() < 3_000_000, "the pins are {} bytes", json.len());
    if word.is_empty() {
        std::fs::write(format!("{KERNEL}/pins5y.json"), &json).expect("pins5y.json");
        println!("pin5y: wrote kernel/pins5y.json, {} bytes", json.len());
    } else {
        println!("pin5y: --print, nothing written ({} bytes)", json.len());
    }
}
