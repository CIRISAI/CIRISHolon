//! Writes S5t's pins (`engine/kernel/briefs/CLOCK.md`, B12): `engine/kernel/pins5t.json`, the scripts `cool`,
//! `front`, `deep`, `move`, `still`, `both`, `refuse` and `live` run on the referee's clock
//! (`holon_kernel_ref::water5::clock`, `water5t`). The shape of the pins is `kernel/PINS5T_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5t            # pins5t.json, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5t -- --print # the readings printed, nothing written
//! ```
//!
//! The clock reads no table and no scene, so this example reads no file. Like `pin5`, it refuses to run
//! without `--release`.

use holon_kernel_ref::water5t::*;
use std::fmt::Write as _;

fn h(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}

fn s(x: i64) -> String {
    format!("\"{x}\"")
}

fn addr(a: &[i64; 3]) -> String {
    format!("[\"{}\",\"{}\",\"{}\"]", a[0], a[1], a[2])
}

fn read_json(r: &TRead) -> String {
    let mut o = String::new();
    write!(o, "{{\"after\":{},\"ticks\":{},\"leaves\":{},", r.after, s(r.ticks), r.leaves).unwrap();
    let rows: Vec<String> = r
        .rows
        .iter()
        .map(|w| {
            format!(
                "[{},{},{},{},{},{},{},{},{}]",
                s(w[0]),
                s(w[1]),
                s(w[2]),
                s(w[3]),
                s(w[4]),
                s(w[5]),
                s(w[6]),
                s(w[7]),
                w[8]
            )
        })
        .collect();
    write!(o, "\"rows\":[{}],", rows.join(",")).unwrap();
    write!(o, "\"walls\":[{}],", r.walls.iter().map(|w| s(*w)).collect::<Vec<_>>().join(",")).unwrap();
    let upper: Vec<String> = r.upper.iter().map(|(l, j, v)| format!("[{l},{j},{}]", s(*v))).collect();
    write!(o, "\"upper\":[{}],", upper.join(",")).unwrap();
    write!(o, "\"fine_cells\":{},\"fine_fnv\":{},", r.fine_cells, hd(r.fine_fnv)).unwrap();
    match &r.fine {
        Some(f) => write!(o, "\"fine\":[{}],", f.iter().map(|v| s(*v)).collect::<Vec<_>>().join(",")).unwrap(),
        None => write!(o, "\"fine\":null,").unwrap(),
    }
    let probe: Vec<String> = r.probe.iter().map(|(l, j, t, i)| format!("[{l},{j},{},{}]", h(*t), h(*i))).collect();
    write!(o, "\"probe\":[{}]", probe.join(",")).unwrap();
    if let Some((hs, ice)) = &r.row13 {
        write!(
            o,
            ",\"row13_h\":[{}],\"row13_ice\":[{}]",
            hs.iter().map(|v| s(*v)).collect::<Vec<_>>().join(","),
            ice.iter().map(|v| h(*v)).collect::<Vec<_>>().join(",")
        )
        .unwrap();
    }
    o.push('}');
    o
}

fn run_json(r: &TRun) -> String {
    let calls: Vec<String> =
        r.calls.iter().map(|c| format!("[{},{},{},{}]", s(c.ret), c.why, c.refusals, hd(c.digest))).collect();
    let reads: Vec<String> = r.reads.iter().map(read_json).collect();
    format!(
        "{{\"name\":\"{}\",\"ops\":{},\"ops_fnv\":{},\n\"calls\":[{}],\n\"reads\":[\n{}]}}",
        r.name,
        r.ops.len(),
        hd(r.ops_fnv),
        calls.join(","),
        reads.join(",\n")
    )
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5t: run with --release (the pins are the release build's, as pin5's are)");
        std::process::exit(2);
    }
    let write = match std::env::args().nth(1).as_deref() {
        None => true,
        Some("--print") => false,
        Some(a) => {
            eprintln!("pin5t: unknown argument {a}");
            std::process::exit(2);
        }
    };
    let runs = run_all();
    let mut json = String::new();
    json.push_str("{\n\"tier\":\"S5t\",\n\"brief\":\"engine/kernel/briefs/CLOCK.md\",\n");
    writeln!(json, "\"water\":[{}],", WATER.iter().map(|v| h(*v)).collect::<Vec<_>>().join(",")).unwrap();
    writeln!(json, "\"even\":[{}],", EVEN.iter().map(|v| h(*v)).collect::<Vec<_>>().join(",")).unwrap();
    writeln!(json, "\"c1\":{},\"c2\":{},\"c3\":{},", addr(&C1), addr(&C2), addr(&C3)).unwrap();
    writeln!(
        json,
        "\"both_frames\":{{\"hop\":{},\"edge\":{}}},",
        both_frames("hop"),
        both_frames("edge")
    )
    .unwrap();
    json.push_str("\"call_fields\":[\"ret\",\"why\",\"refusals\",\"digest\"],\n");
    json.push_str("\"row_fields\":[\"reg0\",\"reg1\",\"reg2\",\"reg3\",\"reg4\",\"reg5\",\"rem\",\"book\",\"digit\"],\n");
    json.push_str("\"scripts\":[\n");
    json.push_str(&runs.iter().map(run_json).collect::<Vec<_>>().join(",\n"));
    json.push_str("\n]\n}\n");
    for r in &runs {
        let last = r.calls.last().expect("a script has calls");
        println!(
            "{}: {} calls, {} reads, {} leaves, ticks {}, refusals {}, digest 0x{:016x}",
            r.name,
            r.calls.len(),
            r.reads.len(),
            r.clock.c_leaves(),
            r.clock.c_ticks(),
            last.refusals,
            last.digest
        );
    }
    if write {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5t.json");
        std::fs::write(path, &json).expect("write pins5t.json");
        println!("pin5t: wrote kernel/pins5t.json, {} bytes", json.len());
    } else {
        println!("pin5t: --print, nothing written ({} bytes of pins)", json.len());
    }
}
