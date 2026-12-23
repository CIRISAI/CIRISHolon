//! Writes `engine/kernel/pinsrsn.json`: the referee's values after every call of every script of
//! `holon_kernel_ref::reason::scripts` (`engine/kernel/PINSRSN_SHAPE.md`). `--print` writes nothing.

use holon_kernel_ref::reason::{apply, fill, scripts, Op, Reason};
use std::fmt::Write as _;

fn h(x: u64) -> String {
    format!("\"0x{x:016x}\"")
}

fn main() {
    let print = std::env::args().any(|a| a == "--print");
    let mut o = String::new();
    o.push_str("{\n  \"tier\": \"rsn\", \"brief\": \"engine/kernel/briefs/REASON.md\",\n");
    o.push_str("  \"call_fields\": [ \"op\", \"ret\", \"why\", \"refusals\", \"digest\", \"lg\" ],\n  \"scripts\": [\n");
    let all = scripts();
    for (si, sc) in all.iter().enumerate() {
        let mut r = Reason::new();
        fill(&mut r, sc.seed, sc.k, sc.maps, sc.gain);
        write!(o, "    {{ \"name\": \"{}\", \"seed\": {}, \"k\": {}, \"maps\": {}, \"gain\": {}, \"calls\": [\n", sc.name, sc.seed, sc.k, sc.maps, sc.gain).unwrap();
        for (ci, op) in sc.ops.iter().enumerate() {
            let row = apply(&mut r, *op);
            let ops = match *op {
                Op::Law(m, k, p, n) => format!("[\"law\", {m}, {k}, {p}, {n}]"),
                Op::Reset => "[\"reset\"]".to_string(),
                Op::Step(v) => format!("[\"step\", {v}]"),
                Op::Set(i, x) => format!("[\"set\", {i}, {}]", h(x.to_bits())),
                Op::Logits => "[\"logits\"]".to_string(),
            };
            let end = if ci + 1 == sc.ops.len() { "" } else { "," };
            writeln!(o, "      [ {ops}, \"{}\", {}, {}, {}, {} ]{end}", row.ret, row.why, row.refusals, h(row.digest), h(row.lg)).unwrap();
        }
        o.push_str(if si + 1 == all.len() { "    ] }\n" } else { "    ] },\n" });
    }
    o.push_str("  ]\n}\n");
    if print {
        print!("{o}");
    } else {
        let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/pinsrsn.json");
        std::fs::write(path, &o).unwrap();
        eprintln!("wrote {path}: {} scripts, {} bytes", all.len(), o.len());
    }
}
