//! Writes the pins of tier COPIES (`kernel/SPEC_COPIES.md` section 9), run on the referee before the kernel is run on
//! them:
//! - `engine/kernel/pins_copies.json`: one JSON object per line. Line 1 is the head, with G-C2's mirror digests (the
//!   referee's own reflected `F2, F1, F0` walk, frames 1 to 9). Then one line per G-C1 script: each call with its
//!   arguments (f64 as 16 hex digits), its result, the header, BLOCKS, LOG, OUT, STYLE and PAINT as base64 (`"="`
//!   when byte-equal to the same region after the script's previous call), the mark records as an offset and a length
//!   into the marks side file (or `"="`), `cp_digest`, `cp_cells_digest(v, l)` for v 0 to 3 and l 0, 1, and
//!   `cp_out(k)` for k = -1, 0 to 43, 63, 64.
//! - `engine/kernel/pins_copies_marks.bin`: the mark records, raw.
//! - `engine/kernel/pins_copies_cells.bin`: CELLS whole after the last call of each script, 48 x 14,047,232 bytes.
//! - `engine/kernel/pins_copies_tail.bin`: MARKS whole (41,168 x 52 bytes) after the last call of each script, the
//!   records past the list included, compared byte for byte (the reading of G-C1's MARKS clause taken; see
//!   `COPIES_RESULTS.md`).
//! - `engine/kernel/pins_copies.sha256`: the sha256 of the four files.
//!
//! usage: cargo run --release -p holon-kernel-ref --example pin_copies [-- <out dir>]

use holon_kernel_ref::copies::pins::{apply, scripts, Call};
use holon_kernel_ref::copies::{mirror_beat_reference, Copies};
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
    let mirror: Vec<String> = mirror_beat_reference(9).iter().map(|h| format!("\"{h:016x}\"")).collect();
    let mut text = String::new();
    let _ = writeln!(
        text,
        "{{\"format\":\"pins_copies/1\",\"spec\":\"SPEC_COPIES.md\",\"seed\":3,\"scripts\":48,\"cells_bytes\":{},\"mirror\":[{}]}}",
        holon_kernel_ref::copies::CELLS_BYTES,
        mirror.join(",")
    );
    let mut marks_file = std::io::BufWriter::new(std::fs::File::create(dir.join("pins_copies_marks.bin")).expect("marks bin"));
    let mut cells_file = std::io::BufWriter::new(std::fs::File::create(dir.join("pins_copies_cells.bin")).expect("cells bin"));
    let mut tail_file = std::io::BufWriter::new(std::fs::File::create(dir.join("pins_copies_tail.bin")).expect("tail bin"));
    let mut marks_off: u64 = 0;
    let mut calls_total = 0usize;
    for (si, script) in scripts().iter().enumerate() {
        let mut c = Copies::new();
        let mut last: [Option<Vec<u8>>; 7] = Default::default();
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
            let ks: Vec<i32> = std::iter::once(-1).chain(0..=43).chain([63, 64]).collect();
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
    let json = dir.join("pins_copies.json");
    std::fs::write(&json, &text).expect("write json");
    let mut sums = String::new();
    for name in ["pins_copies.json", "pins_copies_marks.bin", "pins_copies_cells.bin", "pins_copies_tail.bin"] {
        let _ = writeln!(sums, "{} {name}", sha(&dir.join(name)));
    }
    std::fs::write(dir.join("pins_copies.sha256"), &sums).expect("write sha256");
    eprintln!("pins_copies: 48 scripts, {calls_total} calls, json {} bytes, marks {marks_off} bytes\n{sums}", text.len());
}
