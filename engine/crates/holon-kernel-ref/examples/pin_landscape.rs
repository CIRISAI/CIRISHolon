//! Writes the pins of tier LANDSCAPE (`kernel/SPEC_LANDSCAPE.md` section 10, amendment 1), run on the referee before
//! the kernel is run on them:
//! - `engine/kernel/pins_landscape.json`: one JSON object per line. Line 1 is the head: the node rows with their
//!   masses and offsets from the exact nodes (G-LS2's `B_node`, amendment 1 item 9), the closing strengths (G-LS3),
//!   the eleven floor points `F_n` with the referee's `ls_gap_at` at `lam = 0` and `1` (G-LS6, pinned by this first
//!   run), and the eight descent starts (G-LS5). Then one line per G-LS1 script: each call with its arguments (f64 as
//!   16 hex digits) and result, the header, STYLE, PAINT, NODES, NODEG, H and DEPTH as base64 (`"="` when byte-equal
//!   to the same region after the script's previous call), the mark records as an offset and a length into the marks
//!   side file (or `"="`), `ls_digest`, `ls_h` at four cells, `ls_nodeg` at four rows, `ls_gap_at` at the script's 64
//!   points; after `ls_table`, the digests of `S`, `VV`, `G`.
//! - `engine/kernel/pins_landscape_marks.bin`: the mark records, raw.
//! - `engine/kernel/pins_landscape.sha256`: the sha256 of the two files.
//!
//! usage: cargo run --release -p holon-kernel-ref --example pin_landscape [-- <out dir>]

use holon_kernel_ref::landscape::pins::{apply, scripts, Call};
use holon_kernel_ref::landscape::{closings, floor_points, fnv, gap_at, node_offset, node_rows, orbit_mass, Landscape, FNV0, PI};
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
        Call::Table => "\"fn\":\"ls_table\",\"args\":[]".to_string(),
        Call::SetLambda(x) => format!("\"fn\":\"ls_set_lambda\",\"args\":[{}]", hx(x)),
        Call::Frame => "\"fn\":\"ls_frame\",\"args\":[]".to_string(),
        Call::Style(s, v) => format!("\"fn\":\"ls_style\",\"args\":[{s},{}]", hx(v)),
        Call::Paint(s, v) => format!("\"fn\":\"ls_paint\",\"args\":[{s},{v}]"),
        Call::Marks => "\"fn\":\"ls_marks\",\"args\":[]".to_string(),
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

    // ---- the head ----
    let rows: Vec<String> = node_rows()
        .iter()
        .map(|r| {
            let off = node_offset(r);
            format!(
                "{{\"orbit\":{},\"idx\":[{},{},{}],\"k\":[{},{},{}],\"mass\":{},\"off\":{}}}",
                r.orbit,
                r.idx[0],
                r.idx[1],
                r.idx[2],
                hx(r.k[0]),
                hx(r.k[1]),
                hx(r.k[2]),
                hx(orbit_mass(r.orbit as usize)),
                hx(off)
            )
        })
        .collect();
    let cl: Vec<String> = closings().iter().map(|&(o, j, l)| format!("{{\"orbit\":{o},\"j\":{j},\"lam\":{}}}", hx(l))).collect();
    let floor: Vec<String> = floor_points()
        .iter()
        .map(|(p, f)| {
            format!(
                "{{\"p\":[{},{},{}],\"f\":[{},{},{}],\"g0\":{},\"g1\":{}}}",
                hx(p[0]),
                hx(p[1]),
                hx(p[2]),
                hx(f[0]),
                hx(f[1]),
                hx(f[2]),
                hx(gap_at(f[0], f[1], f[2], 0.0)),
                hx(gap_at(f[0], f[1], f[2], 1.0))
            )
        })
        .collect();
    let s52 = 0.52 * PI;
    let mut starts = Vec::new();
    for sx in [1.0, -1.0] {
        for sy in [1.0, -1.0] {
            for sz in [1.0, -1.0] {
                starts.push(format!("[{},{},{}]", hx(sx * s52), hx(sy * s52), hx(sz * s52)));
            }
        }
    }
    let mut text = String::new();
    let _ = writeln!(
        text,
        "{{\"format\":\"pins_landscape/1\",\"spec\":\"SPEC_LANDSCAPE.md\",\"amend\":1,\"seed\":3,\"scripts\":24,\"rows\":[{}],\"closings\":[{}],\"floor\":[{}],\"starts\":[{}]}}",
        rows.join(","),
        cl.join(","),
        floor.join(","),
        starts.join(",")
    );

    // ---- the scripts ----
    let mut marks_file = std::io::BufWriter::new(std::fs::File::create(dir.join("pins_landscape_marks.bin")).expect("marks bin"));
    let mut marks_off: u64 = 0;
    let mut calls_total = 0usize;
    for (si, script) in scripts().iter().enumerate() {
        let mut t = Landscape::new();
        let mut last: [Option<Vec<u8>>; 8] = Default::default();
        let mut recs = Vec::with_capacity(script.calls.len());
        for call in &script.calls {
            let ret = apply(&mut t, call);
            let mut r = format!("{{{}", call_json(call));
            if let Some(v) = ret {
                let _ = write!(r, ",\"ret\":{v}");
            }
            if *call == Call::Table {
                let d: Vec<String> = t.table_bytes().iter().map(|b| format!("\"{:016x}\"", fnv(FNV0, b))).collect();
                let _ = write!(r, ",\"table\":[{}]", d.join(","));
            }
            let _ = write!(r, ",{}", region("header", t.header_bytes(), &mut last[0]));
            let _ = write!(r, ",{}", region("style", t.style_bytes(), &mut last[1]));
            let _ = write!(r, ",{}", region("paint", t.paint_bytes(), &mut last[2]));
            let _ = write!(r, ",{}", region("nodes", t.nodes_bytes(), &mut last[3]));
            let _ = write!(r, ",{}", region("nodeg", t.nodeg_bytes(), &mut last[4]));
            let _ = write!(r, ",{}", region("h", t.h_bytes(), &mut last[5]));
            let _ = write!(r, ",{}", region("depth", t.depth_bytes(), &mut last[6]));
            let mb = t.marks_bytes();
            if last[7].as_deref() == Some(mb) {
                let _ = write!(r, ",\"marks\":\"=\"");
            } else {
                marks_file.write_all(mb).expect("marks write");
                let _ = write!(r, ",\"marks\":[{marks_off},{}]", mb.len());
                marks_off += mb.len() as u64;
                last[7] = Some(mb.to_vec());
            }
            let _ = write!(r, ",\"digest\":\"{:016x}\"", t.ls_digest() as u64);
            let hs: Vec<String> = [(-1, 0), (0, 0), (59, 59), (60, 0)].iter().map(|&(i, j)| hx(t.ls_h(i, j))).collect();
            let _ = write!(r, ",\"ls_h\":[{}]", hs.join(","));
            let ns: Vec<String> = [-1, 0, 35, 36].iter().map(|&k| hx(t.ls_nodeg(k))).collect();
            let _ = write!(r, ",\"ls_nodeg\":[{}]", ns.join(","));
            let gs: Vec<String> = script.points.iter().map(|p| hx(t.ls_gap_at(p[0], p[1], p[2], p[3]))).collect();
            let _ = write!(r, ",\"gap_at\":[{}]}}", gs.join(","));
            recs.push(r);
            calls_total += 1;
        }
        let pts: Vec<String> =
            script.points.iter().map(|p| format!("[{},{},{},{}]", hx(p[0]), hx(p[1]), hx(p[2]), hx(p[3]))).collect();
        let _ = writeln!(text, "{{\"script\":{si},\"points\":[{}],\"calls\":[{}]}}", pts.join(","), recs.join(","));
    }
    marks_file.flush().unwrap();
    drop(marks_file);
    let json = dir.join("pins_landscape.json");
    std::fs::write(&json, &text).expect("write json");
    let mut sums = String::new();
    for name in ["pins_landscape.json", "pins_landscape_marks.bin"] {
        let _ = writeln!(sums, "{} {name}", sha(&dir.join(name)));
    }
    std::fs::write(dir.join("pins_landscape.sha256"), &sums).expect("write sha256");
    eprintln!("pins_landscape: 24 scripts, {calls_total} calls, json {} bytes, marks {marks_off} bytes\n{sums}", text.len());
}
