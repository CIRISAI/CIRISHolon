//! SPEC_S1X amendment 8 section 7: lane W's pins. Runs every script on the referee in kernel mode and writes
//! - `<kernel>/w_calls/<script>.calls`: the call file, one call per line (`Call::line`), every f64 as its bits in hex;
//! - `<kernel>/pinsw.json`: per table its `m` and FNV-1a 64; per script its call count, the FNV-1a 64 of all its records
//!   (74 u64 per call, `walkw_scripts::record`) and its first 8 records in full;
//! - `<recs>/<script>.bin` (when a third argument is given): every record as little-endian u64, for `gatew.mjs` to name the calls
//!   that differ.
//! usage: pinw <tables_dir> <kernel_dir> [recs_dir]
use holon_kernel_ref::two_sector::Mode;
use holon_kernel_ref::two_sector_scripts::{fnv, Table};
use holon_kernel_ref::walkw_scripts as sc;
use std::collections::HashMap;
use std::fmt::Write as _;
use std::rc::Rc;

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let dir = args.get(1).cloned().expect("usage: pinw <tables_dir> <kernel_dir> [recs_dir]");
    let kdir = args.get(2).cloned().expect("usage: pinw <tables_dir> <kernel_dir> [recs_dir]");
    let rdir = args.get(3).cloned();
    std::fs::create_dir_all(format!("{}/w_calls", kdir)).unwrap();
    if let Some(r) = &rdir {
        std::fs::create_dir_all(r).unwrap();
    }
    let specs = sc::tables();
    let mut j = String::from("{\n  \"tables\": {\n");
    for (i, t) in specs.iter().enumerate() {
        let b = std::fs::read(format!("{}/{}.bin", dir, t.name)).unwrap();
        let d = fnv(b.chunks(8).map(|c| u64::from_le_bytes(c.try_into().unwrap())));
        let m = u64::from_le_bytes(b[0..8].try_into().unwrap());
        write!(j, "    \"{}\": {{ \"m\": {}, \"label\": {}, \"fnv\": \"{:016x}\" }}{}\n", t.name, m, t.label, d, if i + 1 < specs.len() { "," } else { "" }).unwrap();
    }
    j.push_str("  },\n  \"scripts\": {\n");
    let mut cache: HashMap<String, Rc<Table>> = HashMap::new();
    let mut tabs = |n: &str| -> Rc<Table> { cache.entry(n.to_string()).or_insert_with(|| Rc::new(Table::load(&dir, n))).clone() };
    let t0 = std::time::Instant::now();
    let scripts = sc::scripts(&mut tabs);
    eprintln!("pinw: scripts made ({:.1} s)", t0.elapsed().as_secs_f64());
    for (si, s) in scripts.iter().enumerate() {
        let lines: String = s.calls.iter().map(|c| c.line() + "\n").collect();
        std::fs::write(format!("{}/w_calls/{}.calls", kdir, s.name), &lines).unwrap();
        let t0 = std::time::Instant::now();
        let recs = sc::run(Mode::Kernel, s, &mut tabs);
        let d = fnv(recs.iter().flatten().copied());
        if let Some(r) = &rdir {
            let mut b = Vec::with_capacity(recs.len() * sc::REC_WORDS * 8);
            for v in recs.iter().flatten() {
                b.extend_from_slice(&v.to_le_bytes());
            }
            std::fs::write(format!("{}/{}.bin", r, s.name), &b).unwrap();
        }
        let first: Vec<String> = recs
            .iter()
            .take(8)
            .map(|r| format!("\"{}\"", r.iter().map(|v| format!("{:016x}", v)).collect::<Vec<_>>().join(" ")))
            .collect();
        write!(
            j,
            "    \"{}\": {{ \"calls\": {}, \"digest\": \"{:016x}\", \"first\": [\n      {}\n    ] }}{}\n",
            s.name,
            s.calls.len(),
            d,
            first.join(",\n      "),
            if si + 1 < scripts.len() { "," } else { "" }
        )
        .unwrap();
        eprintln!("pinw {}: {} calls, digest {:016x} ({:.1} s)", s.name, s.calls.len(), d, t0.elapsed().as_secs_f64());
    }
    j.push_str("  }\n}\n");
    std::fs::write(format!("{}/pinsw.json", kdir), j).unwrap();
}
