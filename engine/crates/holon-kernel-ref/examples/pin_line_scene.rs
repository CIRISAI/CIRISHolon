//! Writes the referee's numbers for scene 2's stream on tier LINE (`kernel/SPEC_LINE_AMEND4.md`, G-LN10):
//! `cp_init(4)`, `ln_clear(0)`, the first `ln_now(0, 0.125, 2)`, then nine of `cp_frame(1)` then
//! `ln_now(0, 0.125, 2)`. After `ln_clear` and after each of the ten reads it records `cp_out(k)` for
//! `k = 0` to `63` (f64 as 16 hex digits) in `engine/kernel/pins_line_scene.json`, and that file's
//! sha256 in `pins_line_scene.sha256`.
//!
//! usage: cargo run --release -p holon-kernel-ref --example pin_line_scene [-- <out dir>]

use holon_kernel_ref::line::Line;
use std::path::PathBuf;

fn outs(l: &Line) -> String {
    let v: Vec<String> = (0..64).map(|k| format!("\"{:016x}\"", l.cp_out(k).to_bits())).collect();
    format!("[{}]", v.join(","))
}

fn main() {
    let dir: PathBuf = std::env::args().nth(1).map(PathBuf::from).unwrap_or_else(|| PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../kernel"));
    let (u, a) = (0.125, 2);
    let mut l = Line::new();
    l.cp_init(4);
    l.ln_clear(0);
    let mut rows = vec![outs(&l)];
    l.ln_now(0, u, a);
    rows.push(outs(&l));
    for _ in 0..9 {
        l.cp_frame(1);
        rows.push(outs(&l));
        l.ln_now(0, u, a);
        rows.push(outs(&l));
    }
    let text = format!(
        "{{\"format\":\"pins_line_scene/1\",\"spec\":\"SPEC_LINE_AMEND4.md\",\"u\":0.125,\"axis\":2,\"read_every\":1,\"order\":\"after ln_clear; after read 1; then per frame: after cp_frame(1), after its read\",\"out\":[{}]}}\n",
        rows.join(",")
    );
    let json = dir.join("pins_line_scene.json");
    std::fs::write(&json, &text).expect("write json");
    let out = std::process::Command::new("sha256sum").arg(&json).output().expect("sha256sum");
    let sum = String::from_utf8_lossy(&out.stdout).split_whitespace().next().unwrap_or("").to_string();
    std::fs::write(dir.join("pins_line_scene.sha256"), format!("{sum} pins_line_scene.json\n")).expect("write sha256");
    eprintln!("pins_line_scene: {} rows, sha256 {sum}", rows.len());
}
