//! Writes the pins of tier LINE (`kernel/SPEC_LINE.md` section 3, G-LN1), run on the referee before the kernel is run
//! on them, in the form of COPIES' pins (`pin_copies.rs`):
//! - `engine/kernel/pins_line.json`: line 1 the head; then one line per G-LN1 script (seed 4): each call with its
//!   arguments (f64 as 16 hex digits), its result, the header, BLOCKS, LOG, the LINE block (amendment 1), OUT, STYLE
//!   and PAINT as base64 (`"="` when byte-equal to the same region after the previous call), the mark records as an
//!   offset and a length into the marks side file (or `"="`), `cp_digest`, `cp_cells_digest(v, l)` for v 0 to 3 and
//!   l 0, 1, and `cp_out(k)` for k = -1 to 64.
//! - `engine/kernel/pins_line_marks.bin`, `pins_line_cells.bin` (CELLS whole after each script's last call),
//!   `pins_line_tail.bin` (MARKS whole after each script's last call).
//! - `engine/kernel/pins_line.sha256`: the sha256 of the four files.
//!
//! usage: cargo run --release -p holon-kernel-ref --example pin_line [-- <out dir>]

use holon_kernel_ref::line::pins::{apply, scripts, Call};
use holon_kernel_ref::line::Line;
use std::fmt::Write as _;
use std::io::Write as _;
use std::path::PathBuf;

fn hx(x: f64) -> String {
    format!("\"{:016x}\"", x.to_bits())
}

const B64: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
fn b64(b: &[u8]) -> String {
    let mut s = String::with_capacity(b.len().div_ceil(3) * 4);
    for ch in b.chunks(3) {
        let v = (ch[0] as u32) << 16 | (*ch.get(1).unwrap_or(&0) as u32) << 8 | *ch.get(2).unwrap_or(&0) as u32;
        s.push(B64[(v >> 18) as usize & 63] as char);
        s.push(B64[(v >> 12) as usize & 63] as char);
        s.push(if ch.len() > 1 { B64[(v >> 6) as usize & 63] as char } else { '=' });
        s.push(if ch.len() > 2 { B64[v as usize & 63] as char } else { '=' });
    }
    s
}

fn call_json(c: &Call) -> String {
    match *c {
        Call::Init(s) => format!("\"fn\":\"cp_init\",\"args\":[{s}]"),
        Call::Frame(k) => format!("\"fn\":\"cp_frame\",\"args\":[{k}]"),
        Call::Back(k) => format!("\"fn\":\"cp_back\",\"args\":[{k}]"),
        Call::SetRead(k, u) => format!("\"fn\":\"cp_set_read\",\"args\":[{k},{}]", hx(u)),
        Call::Style(s, v) => format!("\"fn\":\"cp_style\",\"args\":[{s},{}]", hx(v)),
        Call::Paint(s, v) => format!("\"fn\":\"cp_paint\",\"args\":[{s},{v}]"),
        Call::Budget(m) => format!("\"fn\":\"cp_set_budget\",\"args\":[{m}]"),
        Call::Marks => "\"fn\":\"cp_marks\",\"args\":[]".to_string(),
        Call::SetLine(k, u, a) => format!("\"fn\":\"ln_set_line\",\"args\":[{k},{},{a}]", hx(u)),
        Call::Now(k, u, a) => format!("\"fn\":\"ln_now\",\"args\":[{k},{},{a}]", hx(u)),
        Call::Clear(k) => format!("\"fn\":\"ln_clear\",\"args\":[{k}]"),
    }
}

fn region(name: &str, bytes: &[u8], last: &mut Option<Vec<u8>>) -> String {
    let same = last.as_deref() == Some(bytes);
    let v = if same { "\"=\"".to_string() } else { format!("\"{}\"", b64(bytes)) };
    *last = Some(bytes.to_vec());
    format!("\"{name}\":{v}")
}

fn sha(path: &std::path::Path) -> String {
    let out = std::process::Command::new("sha256sum").arg(path).output().expect("sha256sum");
    String::from_utf8_lossy(&out.stdout).split_whitespace().next().unwrap_or("").to_string()
}

fn main() {
    let dir: PathBuf = std::env::args()
        .nth(1)
        .map(PathBuf::from)
        .unwrap_or_else(|| PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../kernel"));
    let mut text = String::new();
    let _ = writeln!(
        text,
        "{{\"format\":\"pins_line/1\",\"spec\":\"SPEC_LINE.md\",\"seed\":4,\"scripts\":48,\"cells_bytes\":{}}}",
        holon_kernel_ref::line::CELLS_BYTES
    );
    let mut marks_file = std::io::BufWriter::new(std::fs::File::create(dir.join("pins_line_marks.bin")).expect("marks bin"));
    let mut cells_file = std::io::BufWriter::new(std::fs::File::create(dir.join("pins_line_cells.bin")).expect("cells bin"));
    let mut tail_file = std::io::BufWriter::new(std::fs::File::create(dir.join("pins_line_tail.bin")).expect("tail bin"));
    let mut marks_off: u64 = 0;
    let mut calls_total = 0usize;
    for (si, script) in scripts().iter().enumerate() {
        let mut c = Line::new();
        let mut last: [Option<Vec<u8>>; 8] = Default::default();
        let mut recs = Vec::with_capacity(script.len());
        for call in script {
            let ret = apply(&mut c, call);
            let mut r = format!("{{{}", call_json(call));
            if let Some(v) = ret {
                let _ = write!(r, ",\"ret\":{v}");
            }
            let _ = write!(r, ",{}", region("header", c.header_bytes(), &mut last[0]));
            let _ = write!(r, ",{}", region("blocks", c.blocks_bytes(), &mut last[1]));
            let _ = write!(r, ",{}", region("log", c.log_bytes(), &mut last[2]));
            let _ = write!(r, ",{}", region("lineb", c.lineb_bytes(), &mut last[7]));
            let _ = write!(r, ",{}", region("out", c.out_bytes(), &mut last[3]));
            let _ = write!(r, ",{}", region("style", c.style_bytes(), &mut last[4]));
            let _ = write!(r, ",{}", region("paint", c.paint_bytes(), &mut last[5]));
            let mb = c.marks_bytes();
            if last[6].as_deref() == Some(mb) {
                let _ = write!(r, ",\"marks\":\"=\"");
            } else {
                marks_file.write_all(mb).expect("marks write");
                let _ = write!(r, ",\"marks\":[{marks_off},{}]", mb.len());
                marks_off += mb.len() as u64;
                last[6] = Some(mb.to_vec());
            }
            let _ = write!(r, ",\"digest\":\"{:016x}\"", c.cp_digest() as u64);
            let cd: Vec<String> =
                (0..4).flat_map(|v| (0..2).map(move |l| (v, l))).map(|(v, l)| format!("\"{:016x}\"", c.cp_cells_digest(v, l) as u64)).collect();
            let _ = write!(r, ",\"cells\":[{}]", cd.join(","));
            let ks: Vec<i32> = (-1..=64).collect();
            let outs: Vec<String> = ks.iter().map(|&k| hx(c.cp_out(k))).collect();
            let _ = write!(r, ",\"cp_out\":[{}]}}", outs.join(","));
            recs.push(r);
            calls_total += 1;
        }
        cells_file.write_all(c.cells_bytes()).expect("cells write");
        tail_file.write_all(c.marks_region()).expect("tail write");
        let _ = writeln!(text, "{{\"script\":{si},\"calls\":[{}]}}", recs.join(","));
    }
    marks_file.flush().unwrap();
    cells_file.flush().unwrap();
    tail_file.flush().unwrap();
    drop(tail_file);
    drop(marks_file);
    drop(cells_file);
    let json = dir.join("pins_line.json");
    std::fs::write(&json, &text).expect("write json");
    let mut sums = String::new();
    for name in ["pins_line.json", "pins_line_marks.bin", "pins_line_cells.bin", "pins_line_tail.bin"] {
        let _ = writeln!(sums, "{} {name}", sha(&dir.join(name)));
    }
    std::fs::write(dir.join("pins_line.sha256"), &sums).expect("write sha256");
    eprintln!("pins_line: 48 scripts, {calls_total} calls, json {} bytes, marks {marks_off} bytes\n{sums}", text.len());
}
