//! Writes S5z's pins (`engine/kernel/briefs/THIRD.md`, B8): `engine/kernel/pins5z.json`, the scripts `fit`, `lay`,
//! `box`, `back` and `refuse` run on the referee's third water (`water5::sum5`, `water5::fit5z`, `water5z`), with the
//! steps of each as calls that the kernel's gate repeats.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5z            # the file, and the fit's readings
//! cargo run --release -p holon-kernel-ref --example pin5z -- --print # the readings printed, nothing written
//! cargo run --release -p holon-kernel-ref --example pin5z -- --time  # the native time of the fit and of the term
//! cargo run --release -p holon-kernel-ref --example pin5z -- --work <file>
//! ```
//!
//! `--work` writes `$ZWORK5` as the fit of the whole map leaves it, 79,990 f64, low byte first. A text whose digest
//! differs finds its first wrong word there.
//!
//! The maps are read back from `src_s5z/9u_map5z.wat`, which `map5z` writes, `src_s5y/9r_map5y.wat` and
//! `src_s5x/9y_map5x.wat`, and CONST5, SCENE0 and SCENE1 from `src_s5/9a_table5.wat`. It refuses to run without
//! `--release`.

use holon_kernel_ref::water5::fit5z::{row, CN, RATES, RIDGES};
use holon_kernel_ref::water5::law::{dimers, shape, Record, Table5l};
use holon_kernel_ref::water5::sum5::{Kept, Served, Work, MOL, REC4};
use holon_kernel_ref::water5::{parse_table_wat, Mirror};
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::parse_map_wat;
use holon_kernel_ref::water5z::*;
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

/// The fit's readings, in kJ/mol.
fn readings(m: &Mirror, h: &Hashes, map: &[u8]) {
    let mut m = m.clone();
    let n = rows(map);
    let unit = Record::read(&m.laws.bank[REC4..]).unit_e;
    let [rate, ridge, left, at, _, _, q] = [1, 2, 3, 4, 5, 6, 7].map(|k| m.z_const(k));
    println!("  {n} triples, 57 numbers: rate {rate} a bohr, ridge {ridge:e}, the hydrogen's charge {q:.6} e");
    println!(
        "  the error of a triple left out {:.4} kJ/mol, {:.4} at the triples, of thirds of {:.4}",
        left * unit,
        at * unit,
        m.z_const(36) * unit
    );
    for i in 0..RATES as i32 {
        let place = |l: i32| m.sum.fit.w[CN + 8 + (5 * i + l) as usize].sqrt() * unit;
        let v: Vec<String> = (0..RIDGES as i32).map(|l| format!("{:.4}", place(l))).collect();
        println!("  rate {:.1}: left out {}", 0.7 + 0.2 * f64::from(i), v.join(" "));
    }
    assert_eq!(m.z_fit(FIRST, h.get("fz300")), 0);
    let (mut sum, mut most) = (0.0f64, 0.0f64);
    for i in FIRST..n {
        let miss = (m.z_triple(i) - row(map, i as usize)[27]) * unit;
        sum += miss * miss;
        most = most.max(miss.abs());
    }
    let rms = (sum / f64::from(n - FIRST)).sqrt();
    let last = n - FIRST;
    println!("  the first {FIRST} triples read the last {last} within {rms:.4} kJ/mol, the largest miss {most:.3}");
}

/// The least of five native times of the fit, and the native time of the term alone on a column of 1,200 molecules,
/// its places and its pairs taken as the pass takes them.
fn times(m: &Mirror, h: &Hashes, map: &[u8]) {
    let mut a = m.clone();
    let mut least = f64::INFINITY;
    for _ in 0..5 {
        let clock = Instant::now();
        assert_eq!(a.z_fit(rows(map), h.get("fz")), 0);
        least = least.min(clock.elapsed().as_secs_f64());
    }
    println!("pin5z: z_fit on {} rows, native: {:.1} ms, the least of five", rows(map), least * 1e3);
    let mut b = m.clone();
    assert_eq!(b.z_law(4, 0, h.get("lf4")), 0);
    assert_eq!((b.k_column(10, 22.0, 7.62, 30.0, h.get("fnv")), b.m_n()), (1, 1200));
    b.m_set_bath(1, 300.0, 0.05);
    let clock = Instant::now();
    assert_eq!(b.k_steps(20), 0);
    println!("pin5z: a step of 1,200 molecules under law 4, native: {:.2} ms", clock.elapsed().as_secs_f64() * 50.0);
    println!("pin5z: the term keeps {} pairs, {} of them with a contact", b.z_kept(0), b.z_kept(1));
    let r = Record::read(&b.laws.bank[REC4..]);
    let t = Served::new(&b.sum.tab, [r.unit_e, 1.0 / r.unit_l, 0.0, 0.0, 0.0, 0.0], b.laws.exp);
    let pairs: Vec<Kept> = b.sum.work.pairs.clone();
    let mut w = Work::default();
    let mut best = f64::INFINITY;
    let mut e = 0.0;
    for _ in 0..40 {
        let clock = Instant::now();
        w.open(1200);
        for (s, x) in b.r5()[..3600].iter().enumerate() {
            for c in 0..3 {
                w.mol[MOL * (s / 3) + 3 * (s % 3) + c] = x[c] * t.p[1];
            }
        }
        for k in &pairs {
            w.keep(k.i as usize, k.j as usize, [k.shx, k.shy], 0);
        }
        e = w.run(&t, 1200).e * r.unit_e / 1200.0;
        best = best.min(clock.elapsed().as_secs_f64());
    }
    println!("pin5z: the term over them, native: {:.2} ms, the least of 40; {e:.3} kJ/mol a molecule", best * 1e3);
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5z: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let word = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print", "--time", "--work"].contains(&word.as_str()) {
        eprintln!("pin5z: unknown argument {word:?} (none, `--print`, `--time` or `--work <file>`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let t = parse_table_wat(&read("src_s5/9a_table5.wat")).expect("9a_table5.wat parses");
    let l = Table5l::new(&t, shape(), &dimers());
    let [xmap, ymap, map] =
        ["src_s5x/9y_map5x.wat", "src_s5y/9r_map5y.wat", "src_s5z/9u_map5z.wat"].map(|f| parse_map_wat(&read(f)));
    let tables: Tables = (&t, &l, &xmap, &ymap, &map);
    let (h, m) = hashes(tables);
    if word == "--time" {
        return times(&m, &h, &map);
    }
    if word == "--work" {
        let file = std::env::args().nth(2).expect("--work takes a file");
        let bytes: Vec<u8> = m.sum.fit.w.iter().flat_map(|x| x.to_le_bytes()).collect();
        std::fs::write(&file, &bytes).unwrap_or_else(|e| panic!("{file}: {e}"));
        return println!("pin5z: wrote {file}, {} bytes", bytes.len());
    }
    println!("pin5z: the fits, {:.2} s; the digests {:016x?}", clock.elapsed().as_secs_f64(), m.z_digests());
    for (name, x) in &h.0 {
        println!("  {name} 0x{x:016x}");
    }
    readings(&m, &h, &map);
    let runs = run_all(tables, &h);
    println!("pin5z: the scripts on Mirror, {:.2} s", clock.elapsed().as_secs_f64());
    for r in &runs {
        println!("  {}: {} records", r.name, r.recs.len());
    }
    let last = runs[2].recs.last().expect("the box has frames");
    let cell = |name: &str| &last[fields().iter().position(|x| *x == name).expect("a field")];
    let (Cell::Int(moves), Cell::Int(ledger)) = (cell("m_transitions"), cell("ledger_count")) else {
        panic!("the counts are integers")
    };
    println!("  the box's last frame: {:.3} kJ/mol, the third's {:.3}", f(cell("m_energy")), f(cell("z_energy")));
    println!("  {moves} transitions, {ledger} ledger rows");
    let json = pins_json(&h, &m, &ymap, &map, &runs);
    assert!(json.len() < 3_000_000, "the pins are {} bytes", json.len());
    if word.is_empty() {
        std::fs::write(format!("{KERNEL}/pins5z.json"), &json).expect("pins5z.json");
        println!("pin5z: wrote kernel/pins5z.json, {} bytes", json.len());
    } else {
        println!("pin5z: --print, nothing written ({} bytes)", json.len());
    }
}
