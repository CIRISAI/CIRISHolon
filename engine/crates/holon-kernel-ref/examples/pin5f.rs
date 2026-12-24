//! Writes S5f's pins (`engine/kernel/briefs/FLOW.md`, B14): `engine/kernel/pins5f.json`, the 26 short scripts,
//! `refuse`, the nine scenes and the bench column run on the referee's flow (`holon_kernel_ref::water5::flow`,
//! `water5f`). The shape of the pins is `kernel/PINS5F_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5f              # pins5f.json, and the readings printed
//! cargo run --release -p holon-kernel-ref --example pin5f -- --print   # the readings printed, nothing written
//! cargo run --release -p holon-kernel-ref --example pin5f -- --print rest5 wave9   # those scripts alone
//! ```
//!
//! The flow's one input is the sheet, `engine/kernel/sheet5.bin`, checked against brief 3's length and sha256
//! before a script runs. Like `pin5`, this example refuses to run without `--release`.

use holon_kernel_ref::water5f::*;
use std::fmt::Write as _;

fn h(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}

fn list<T: std::fmt::Display>(v: &[T]) -> String {
    v.iter().map(|x| format!("\"{x}\"")).collect::<Vec<_>>().join(",")
}

fn rec_json(r: &Rec) -> String {
    let chain = match r.chain {
        Some(c) => format!(",{}", hd(c)),
        None => String::new(),
    };
    format!("[\"{}\",{},{},[{}],[{}],[{}],{}{}]", r.label, hd(r.digest), h(r.time), list(&r.counts), list(&r.acc), list(&r.books), hd(r.state), chain)
}

fn ret_json(r: Ret) -> String {
    match r {
        Ret::I(v) => v.to_string(),
        Ret::F(v) => h(v),
        Ret::L(v) => format!("\"{v}\""),
    }
}

fn record_json(r: &Record) -> String {
    let mut o = String::new();
    write!(o, "{{\"name\":\"{}\",\"calls\":{},\n\"records\":[\n", r.name, r.calls).unwrap();
    o.push_str(&r.recs.iter().map(rec_json).collect::<Vec<_>>().join(",\n"));
    o.push(']');
    if !r.answers.is_empty() {
        o.push_str(",\n\"answers\":[\n");
        o.push_str(&r.answers.iter().map(|a| format!("[\"{}\",{},{},{}]", a.call, ret_json(a.ret), a.why, a.refusals)).collect::<Vec<_>>().join(",\n"));
        o.push(']');
    }
    o.push('}');
    o
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5f: run with --release (the pins are the release build's, as pin5's are)");
        std::process::exit(2);
    }
    let args: Vec<String> = std::env::args().skip(1).collect();
    let print = args.first().map(|a| a == "--print").unwrap_or(false);
    let names: Vec<&'static str> = if print && args.len() > 1 {
        all().into_iter().filter(|n| args[1..].iter().any(|a| a == n)).collect()
    } else if print || args.is_empty() {
        all()
    } else {
        eprintln!("pin5f: unknown argument {}", args[0]);
        std::process::exit(2);
    };
    let sheet = sheet_bytes(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/sheet5.bin"));
    let records: Vec<Record> = names
        .iter()
        .map(|name| {
            let t0 = std::time::Instant::now();
            let r = script(name, &sheet);
            let last = r.recs.last().expect("a script has a record");
            println!(
                "{}: {} calls, {} records, {} ticks, off {} guards {} isoFail {} bad {}, digest 0x{:016x}, state 0x{:016x}{} ({:.1} s)",
                r.name,
                r.calls,
                r.recs.len(),
                last.counts[0],
                last.counts[1],
                last.counts[2],
                last.counts[3],
                last.counts[4],
                last.digest,
                last.state,
                last.chain.map(|c| format!(", chain 0x{c:016x}")).unwrap_or_default(),
                t0.elapsed().as_secs_f64()
            );
            r
        })
        .collect();
    let mut json = String::new();
    json.push_str("{\n\"tier\":\"S5f\",\n\"brief\":\"engine/kernel/briefs/FLOW.md\",\n");
    writeln!(json, "\"sheet\":{{\"file\":\"sheet5.bin\",\"bytes\":{},\"sha256\":\"{}\"}},", sheet.len(), holon_kernel_ref::water5p::SHEET_SHA256).unwrap();
    json.push_str("\"record_fields\":[\"label\",\"digest\",\"time\",\"counts x 5\",\"accounts x 33\",\"ledgers x 5\",\"state\",\"chain, in a short script and in refuse\"],\n");
    json.push_str("\"answer_fields\":[\"call\",\"ret\",\"why\",\"refusals\"],\n");
    writeln!(json, "\"accounts\":[{}],", list(&holon_kernel_ref::water5::flow::ACCOUNTS)).unwrap();
    json.push_str("\"scripts\":[\n");
    json.push_str(&records.iter().map(record_json).collect::<Vec<_>>().join(",\n"));
    json.push_str("\n]\n}\n");
    if print {
        println!("pin5f: --print, nothing written ({} bytes of pins)", json.len());
    } else {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pins5f.json");
        std::fs::write(path, &json).expect("write pins5f.json");
        println!("pin5f: wrote kernel/pins5f.json, {} bytes", json.len());
    }
}
