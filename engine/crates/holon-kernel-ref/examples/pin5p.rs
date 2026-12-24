//! Writes S5p's pins (`engine/kernel/briefs/PHASES.md`, B13): `engine/kernel/pins5p.json`, the scripts `heat`,
//! `press`, `scenes`, `lines`, `each`, `search`, `corners`, `edge`, `chain`, `triple`, `refuse` and `bent` run on
//! the referee's reader (`holon_kernel_ref::water5::phase`, `water5p`). The shape of the pins is
//! `kernel/PINS5P_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5p            # pins5p.json, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5p -- --print # the readings printed, nothing written
//! ```
//!
//! The reader's one input is the sheet, `engine/kernel/sheet5.bin`, checked against the brief's length and
//! sha256 before a script runs. Like `pin5`, this example refuses to run without `--release`.

use holon_kernel_ref::water5p::*;
use std::fmt::Write as _;

fn h(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}

fn ret_json(r: Ret) -> String {
    match r {
        Ret::I(v) => v.to_string(),
        Ret::F(v) => h(v),
        Ret::D(v) => format!("\"{v}\""),
    }
}

fn counts_json(c: &[i64; 5]) -> String {
    c.iter().map(|v| format!("\"{v}\"")).collect::<Vec<_>>().join(",")
}

fn record_json(r: &Record) -> String {
    let mut o = String::new();
    write!(
        o,
        "{{\"name\":\"{}\",\"calls\":{},\"ops_fnv\":{},\"counts\":[{}],\"refusals\":{},",
        r.name,
        r.calls,
        hd(r.ops_fnv),
        counts_json(&r.counts),
        r.refusals
    )
    .unwrap();
    if in_full(r.name) {
        o.push_str("\n\"full\":[\n");
        let rows: Vec<String> = r
            .full
            .iter()
            .map(|f| {
                format!(
                    "[{},{},{},{},{},{},{},{},{},{},{}]",
                    ret_json(f.ret),
                    f.last,
                    f.refusals,
                    f.why,
                    h(f.tph),
                    f.out.iter().map(|v| h(*v)).collect::<Vec<_>>().join(","),
                    counts_json(&f.counts),
                    f.kind,
                    f.phase[0],
                    f.phase[1],
                    f.phase[2]
                )
            })
            .collect();
        o.push_str(&rows.join(",\n"));
        o.push_str("]}");
    } else {
        write!(o, "\n\"marks\":[{}]}}", r.marks.iter().map(|m| hd(*m)).collect::<Vec<_>>().join(",")).unwrap();
    }
    o
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5p: run with --release (the pins are the release build's, as pin5's are)");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(a) => {
            eprintln!("pin5p: unknown argument {a}");
            std::process::exit(2);
        }
    };
    let sheet = read_sheet(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/sheet5.bin"));
    let mut booted = holon_kernel_ref::water5::phase::Phases::new();
    assert_eq!(booted.p_boot(&sheet.bytes), SHEET_NE, "the sheet boots");
    let digest = booted.p_digest() as u64;
    println!("sheet5.bin: {} bytes, {} nodes, {} elements, digest 0x{digest:016x}; lists of {} and {} entries", sheet.bytes.len(), sheet.nn(), sheet.ne(), booted.listed[0], booted.listed[1]);
    let records: Vec<Record> = SCRIPTS
        .iter()
        .map(|name| {
            let t0 = std::time::Instant::now();
            let r = script(name, &sheet, None);
            println!(
                "{}: {} calls, counts {:?}, refusals {}, ops 0x{:016x}, hash 0x{:016x} ({} {}; {:.1} s)",
                r.name,
                r.calls,
                r.counts,
                r.refusals,
                r.ops_fnv,
                r.fnv,
                if in_full(r.name) { r.full.len() } else { r.marks.len() },
                if in_full(r.name) { "rows in full" } else { "marks" },
                t0.elapsed().as_secs_f64()
            );
            r
        })
        .collect();
    let mut json = String::new();
    json.push_str("{\n\"tier\":\"S5p\",\n\"brief\":\"engine/kernel/briefs/PHASES.md\",\n");
    writeln!(
        json,
        "\"sheet\":{{\"file\":\"sheet5.bin\",\"bytes\":{},\"sha256\":\"{}\",\"nn\":{},\"ne\":{},\"digest\":{}}},",
        sheet.bytes.len(),
        SHEET_SHA256,
        sheet.nn(),
        sheet.ne(),
        hd(digest)
    )
    .unwrap();
    json.push_str("\"full_fields\":[\"ret\",\"last\",\"refusals\",\"why\",\"tph\",\"out x 14\",\"counts x 5\",\"kind\",\"phase x 3\"],\n");
    json.push_str("\"scripts\":[\n");
    json.push_str(&records.iter().map(record_json).collect::<Vec<_>>().join(",\n"));
    json.push_str("\n]\n}\n");
    if write {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5p.json");
        std::fs::write(path, &json).expect("write pins5p.json");
        println!("pin5p: wrote kernel/pins5p.json, {} bytes", json.len());
    } else {
        println!("pin5p: --print, nothing written ({} bytes of pins)", json.len());
    }
}
