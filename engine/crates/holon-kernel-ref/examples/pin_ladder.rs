//! Writes `engine/kernel/pins_ladder.json` and `engine/kernel/pins_ladder.sha256`: the 128 scripts of
//! gate G-L1 (`kernel/SPEC_LADDER.md` section 8), run on the referee before the kernel is run on them,
//! with every per-call record the gate compares.
//!
//! The file holds one JSON object per line: line 1 is the head (format, counts), then one line per
//! script. A script line carries its calls in order; each call carries its export name, its arguments
//! (every f64 as its 16-hex-digit bit pattern), the export's result, and the records read after it:
//! the header, CELLS and FLASH over 601 cells (WALK) or PAIR (MEET), OUT, STYLE, PAINT, MARKS over
//! `mark_count x 52` bytes, each as base64; `ld_digest`; `ld_out(k)` for k = -1, 0 to 13, 31, 32; and in a
//! WALK script `ld_norm`, `ld_left`, `ld_mean`, the three class totals at k = -1 to 3, and `ld_share`
//! for m1, m2 in -1 to 3 and part 0, 1. A region that is byte-equal to the same region after the
//! previous call of the same script is written as `"="`.
//!
//! usage: cargo run --release -p holon-kernel-ref --example pin_ladder [-- <out dir>]

use holon_kernel_ref::ladder::pins::{apply, scripts, Call};
use holon_kernel_ref::ladder::Ladder;
use std::fmt::Write as _;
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
        Call::WalkInit { hop, period, cls, n, order, start, a } => {
            format!("\"fn\":\"ld_walk_init\",\"args\":[{hop},{period},{cls},{n},{order},{start},{}]", hx(a))
        }
        Call::MeetInit { t, p } => format!(
            "\"fn\":\"ld_meet_init\",\"args\":[{},{},{},{},{},{}]",
            hx(t[0]),
            hx(t[1]),
            hx(t[2]),
            hx(p[0]),
            hx(p[1]),
            hx(p[2])
        ),
        Call::MeetSet { s, kept } => {
            let a: Vec<String> = s.iter().map(|&v| hx(v)).collect();
            format!("\"fn\":\"ld_meet_set\",\"args\":[{},{kept}]", a.join(","))
        }
        Call::Frame(k) => format!("\"fn\":\"ld_frame\",\"args\":[{k}]"),
        Call::SetCls(c) => format!("\"fn\":\"ld_set_cls\",\"args\":[{c}]"),
        Call::SetA(a) => format!("\"fn\":\"ld_set_a\",\"args\":[{}]", hx(a)),
        Call::SetLanes(v) => format!("\"fn\":\"ld_set_lanes\",\"args\":[{}]", hx(v)),
        Call::Style(s, v) => format!("\"fn\":\"ld_style\",\"args\":[{s},{}]", hx(v)),
        Call::Paint(s, v) => format!("\"fn\":\"ld_paint\",\"args\":[{s},{v}]"),
        Call::Budget(m) => format!("\"fn\":\"ld_set_budget\",\"args\":[{m}]"),
    }
}

/// One region, or `"="` when it equals the last call's.
fn region(name: &str, bytes: &[u8], last: &mut Option<Vec<u8>>) -> String {
    let same = last.as_deref() == Some(bytes);
    let v = if same { "\"=\"".to_string() } else { format!("\"{}\"", b64(bytes)) };
    *last = Some(bytes.to_vec());
    format!("\"{name}\":{v}")
}

fn main() {
    let out_dir: PathBuf = std::env::args().nth(1).map(PathBuf::from).unwrap_or_else(|| {
        PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../kernel")
    });
    let all = scripts();
    let mut text = String::new();
    let _ = writeln!(text, "{{\"format\":\"pins_ladder/1\",\"spec\":\"SPEC_LADDER.md\",\"seed\":1,\"walk\":64,\"meet\":64}}");
    let mut calls_total = 0usize;
    for (si, script) in all.iter().enumerate() {
        let walk = si < 64;
        let mut l = Ladder::new();
        let mut last: [Option<Vec<u8>>; 8] = Default::default();
        let mut recs: Vec<String> = Vec::with_capacity(script.len());
        for c in script {
            apply(&mut l, c);
            let ret = match c {
                Call::Frame(_) => format!(",\"ret\":{}", l.ld_mark_count()),
                _ => String::new(),
            };
            let mut r = format!("{{{}{}", call_json(c), ret);
            let _ = write!(r, ",{}", region("header", l.header_bytes(), &mut last[0]));
            if walk {
                let _ = write!(r, ",{}", region("cells", l.cells_bytes(), &mut last[1]));
                let _ = write!(r, ",{}", region("flash", l.flash_bytes(), &mut last[2]));
            } else {
                let _ = write!(r, ",{}", region("pair", l.pair_bytes(), &mut last[1]));
            }
            let _ = write!(r, ",{}", region("out", l.out_bytes(), &mut last[3]));
            let _ = write!(r, ",{}", region("style", l.style_bytes(), &mut last[4]));
            let _ = write!(r, ",{}", region("paint", l.paint_bytes(), &mut last[5]));
            let _ = write!(r, ",{}", region("marks", l.marks_bytes(), &mut last[6]));
            let _ = write!(r, ",\"digest\":\"{:016x}\"", l.ld_digest() as u64);
            let outs: Vec<String> = [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 31, 32].iter().map(|&k| hx(l.ld_out(k))).collect();
            let _ = write!(r, ",\"ld_out\":[{}]", outs.join(","));
            if walk {
                let ks = [-1, 0, 1, 2, 3];
                let cl = |f: &dyn Fn(i32) -> f64| ks.iter().map(|&k| hx(f(k))).collect::<Vec<_>>().join(",");
                let _ = write!(
                    r,
                    ",\"norm\":{},\"left\":{},\"mean\":{},\"norm_class\":[{}],\"left_class\":[{}],\"mean_class\":[{}]",
                    hx(l.ld_norm()),
                    hx(l.ld_left()),
                    hx(l.ld_mean()),
                    cl(&|k| l.ld_norm_class(k)),
                    cl(&|k| l.ld_left_class(k)),
                    cl(&|k| l.ld_mean_class(k))
                );
                let mut sh: Vec<String> = Vec::with_capacity(50);
                for m1 in -1..=3 {
                    for m2 in -1..=3 {
                        for part in 0..2 {
                            sh.push(hx(l.ld_share(m1, m2, part)));
                        }
                    }
                }
                let _ = write!(r, ",\"share\":[{}]", sh.join(","));
            }
            r.push('}');
            recs.push(r);
            calls_total += 1;
        }
        let _ = writeln!(text, "{{\"script\":{si},\"scene\":\"{}\",\"calls\":[{}]}}", if walk { "walk" } else { "meet" }, recs.join(","));
    }
    let path = out_dir.join("pins_ladder.json");
    std::fs::write(&path, &text).expect("write pins_ladder.json");
    // the digest file: sha256 of the pin file, computed by the system's sha256sum
    let sum = std::process::Command::new("sha256sum").arg(&path).output().expect("sha256sum");
    let line = String::from_utf8_lossy(&sum.stdout);
    let hash = line.split_whitespace().next().unwrap_or("").to_string();
    std::fs::write(out_dir.join("pins_ladder.sha256"), format!("{hash} pins_ladder.json\n")).expect("write sha256");
    eprintln!("pins_ladder.json: {} scripts, {} calls, {} bytes, sha256 {hash}", all.len(), calls_total, text.len());
}
