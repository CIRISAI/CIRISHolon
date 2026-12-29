//! Writes S8a's pins (`engine/kernel/briefs/SPLASH.md`): `engine/kernel/pins8a.json`, every script of
//! `kernel/scripts8a.txt` run on the referee. The shape is `kernel/PINS8A_SHAPE.md`.
//!
//! ```text
//! cargo run --release -p holon-splash-ref --example pin8a                   # the file, and a line a script
//! cargo run --release -p holon-splash-ref --example pin8a -- --print        # the lines printed, no file
//! cargo run --release -p holon-splash-ref --example pin8a -- --print dam.1  # those scripts alone
//! ```
//!
//! The one input is the text of the scripts. They are made in `kernel/scripts8a.mjs`, and
//! `node scripts8a.mjs --write` prints them to the file that this reads. It refuses to run without `--release`.

use holon_splash_ref::{script, sha::sha256, Splash, ICE0, STEPS};
use std::time::Instant;

pub const KERNEL: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel");
/// One step, in seconds.
pub const DT: f32 = 1.0 / 60.0;
/// The numbers of a record, in their order.
pub const FIELDS: [&str; 14] = [
    "frame", "parcels", "ice", "steam", "owed", "rounds", "rounds_volume", "cells", "faces", "meetings", "pieces",
    "fastest", "state", "look",
];
/// The calls that give a number back.
const GIVES: [&str; 8] = ["begin", "world", "fill", "put", "thing", "pour", "drain", "free"];

/// One script and what the referee gives on it. `called` holds the steps that are made call by call, 18 digests each.
pub struct Run {
    pub name: String,
    pub text: String,
    pub steps: usize,
    pub gives: Vec<i64>,
    pub records: Vec<String>,
    pub called: Vec<Vec<String>>,
}

/// The scripts of the text by name: each stands behind a line `script <name>`.
pub fn scripts(text: &str) -> Vec<(String, String)> {
    let mut all: Vec<(String, String)> = vec![];
    for line in text.lines() {
        if let Some(name) = line.strip_prefix("script ") {
            all.push((name.to_string(), String::new()));
        } else if let Some((_, lines)) = all.last_mut() {
            lines.push_str(line);
            lines.push('\n');
        }
    }
    all
}

/// The state and what goes with it, as a row of the file.
pub fn record(s: &Splash) -> String {
    let mut look = vec![];
    s.look(&mut look);
    let look: Vec<u8> = look.iter().flatten().flat_map(|v| v.to_le_bytes()).collect();
    let pieces = s.mv[ICE0..].iter().filter(|m| m.on != 0).count();
    format!(
        "[{},{},{},{},{},{},{},{},{},{},{},\"0x{:08x}\",\"{}\",\"{}\"]",
        s.frame,
        s.n,
        s.nice,
        s.nsteam,
        s.owed(),
        s.it,
        s.itv,
        s.cells,
        s.jv.len(),
        s.hits.len(),
        pieces,
        s.vmax.to_bits(),
        sha256(&s.bytes()),
        sha256(&look)
    )
}

/// The bytes of plain numbers.
fn raw<T>(v: &[T]) -> &[u8] {
    // SAFETY: every entry is made of plain numbers of 1, 2, 4 or 8 bytes with no gap between them (`state.rs` holds
    // the sizes), and the view does not outlive the slice.
    unsafe { std::slice::from_raw_parts(v.as_ptr() as *const u8, std::mem::size_of_val(v)) }
}

/// The numbers of the state, in the order of the kernel's `w_num`.
fn numbers(s: &Splash) -> [f64; 39] {
    let count = |k: usize| k as f64;
    let (int, real) = (|k: i32| k as f64, |x: f32| x as f64);
    [
        count(s.n), count(s.rows.len()), count(s.blocks.len()), count(s.jv.len()), count(s.hits.len()),
        count(s.pairs.len()), count(s.blows.len()), count(s.world.len()), int(s.nice), int(s.nsteam), int(s.hot),
        int(s.cells), int(s.it), int(s.itv), real(s.res), real(s.vmax), s.t, int(s.frame), s.rng as f64, count(s.nx),
        count(s.ny), count(s.nz), real(s.v0), count(s.sz), count(s.nc), int(s.closed), int(s.ppc), real(s.rp),
        real(s.ici), real(s.icw), real(s.ics), int(s.lm), int(s.lv), int(s.hb), real(s.gs), real(s.pull[0]),
        real(s.pull[1]), real(s.pull[2]), real(s.pull[3]),
    ]
}

/// Every array that is held after each call, by its name in `kernel/map8a.mjs`: all but the picture's and the working
/// room, the pressure's (`r z s q`) and the meetings' (`pairs`).
pub fn arrays(s: &Splash) -> Vec<(&'static str, &[u8])> {
    let one = std::slice::from_ref;
    vec![
        ("law", raw(&s.law)), ("books", raw(one(&s.books))), ("tools", raw(&s.tools)), ("world", raw(&s.world)),
        ("blows", raw(&s.blows)), ("mv", raw(&s.mv)), ("shapes", raw(&s.shapes)), ("hits", raw(&s.hits)),
        ("rl", &s.rl), ("rr", &s.rr), ("al", &s.al), ("ar", &s.ar), ("ul", &s.ul), ("ur", &s.ur), ("hl", &s.hl),
        ("hr", &s.hr), ("rows", raw(&s.rows)), ("blocks", raw(&s.blocks)), ("ji", raw(&s.ji)), ("jv", raw(&s.jv)),
        ("px", raw(&s.px)), ("pv", raw(&s.pv)), ("ph", raw(&s.ph)), ("pt", raw(&s.pt)), ("pk", &s.pk),
        ("pl", &s.pl), ("wn", &s.wn), ("ty", &s.ty), ("lc", &s.lc), ("ln", &s.ln), ("nm", raw(&s.nm)),
        ("cc", raw(&s.cc)), ("fu", raw(&s.fu)), ("fv", raw(&s.fv)), ("fw", raw(&s.fw)), ("hq", raw(&s.hq)),
        ("ex", raw(&s.ex)), ("su", raw(&s.su)), ("sv", raw(&s.sv)), ("sw", raw(&s.sw)), ("kx", raw(&s.kx)),
        ("ky", raw(&s.ky)), ("kz", raw(&s.kz)), ("ax", raw(&s.ax)), ("ay", raw(&s.ay)), ("az", raw(&s.az)),
        ("dg", raw(&s.dg)), ("di", raw(&s.di)), ("p", raw(&s.p)), ("e", raw(&s.e)), ("ma0", raw(&s.ma[0])),
        ("ma1", raw(&s.ma[1])), ("ma2", raw(&s.ma[2])), ("mb0", raw(&s.mb[0])), ("mb1", raw(&s.mb[1])),
        ("mb2", raw(&s.mb[2])), ("mc0", raw(&s.mc[0])), ("mc1", raw(&s.mc[1])), ("mc2", raw(&s.mc[2])),
        ("du0", raw(&s.du[0])), ("du1", raw(&s.du[1])), ("du2", raw(&s.du[2])), ("vu0", raw(&s.vu[0])),
        ("vu1", raw(&s.vu[1])), ("vu2", raw(&s.vu[2])), ("wu", raw(&s.wu)), ("wv", raw(&s.wv)), ("ww", raw(&s.ww)),
        ("wc", raw(&s.wc)), ("gu", raw(&s.gu)), ("gv", raw(&s.gv)), ("gw", raw(&s.gw)), ("iu", raw(&s.iu)),
        ("iv", raw(&s.iv)), ("iw", raw(&s.iw)), ("ts", raw(&s.ts)), ("hs", raw(&s.hs)), ("cn", raw(&s.cn)),
        ("up", raw(&s.up)), ("un", raw(&s.un)),
    ]
}

/// One step made call by call, `each` after every one. A call's digest is over all that it changed: the numbers, then
/// the arrays in their order, each behind its name. The first 16 digits of a SHA-256.
fn by_calls(s: &mut Splash, dt: f32, each: &mut impl FnMut(&Splash, usize)) -> Vec<String> {
    let mut kept = numbers(s);
    let mut was: Vec<Vec<u8>> = arrays(s).iter().map(|(_, b)| b.to_vec()).collect();
    let mut digests = vec![];
    for k in 0..STEPS {
        s.call(k, dt);
        each(s, k);
        let (mut bytes, now) = (vec![], numbers(s));
        if raw(&kept) != raw(&now) {
            bytes.extend_from_slice(b"numbers");
            bytes.extend_from_slice(raw(&now));
            kept = now;
        }
        for (old, (name, now)) in was.iter_mut().zip(arrays(s)) {
            if old != now {
                bytes.extend_from_slice(name.as_bytes());
                bytes.extend_from_slice(now);
                old.clear();
                old.extend_from_slice(now);
            }
        }
        digests.push(sha256(&bytes)[..16].to_string());
    }
    digests
}

/// Runs a script. `go n` is `n` steps of 1/60 s, `say` takes a record, after `say calls n` the next `n` steps are
/// made call by call, and every other line is a call of `script::run`. `each` sees the world after every step, and in
/// those steps after every call, with the call's number: a step ends with the last one.
pub fn play(name: &str, text: &str, mut each: impl FnMut(&Splash, usize)) -> Run {
    let mut w: Option<Splash> = None;
    let (mut run, mut by) =
        (Run { name: name.into(), text: text.into(), steps: 0, gives: vec![], records: vec![], called: vec![] }, 0);
    let whole = |s: &str| s.parse::<usize>().unwrap_or_else(|_| panic!("{name}: {s} is no whole number"));
    for line in text.lines() {
        let (call, rest) = line.split_once(' ').unwrap_or((line, ""));
        match (call, rest.strip_prefix("calls ")) {
            ("" | "#", _) => {}
            ("say", Some(n)) => by = whole(n),
            ("say", None) => run.records.push(record(w.as_ref().expect("a world is begun"))),
            ("go" | "step", _) => {
                let s = w.as_mut().expect("a world is begun");
                let time = || rest.parse().unwrap_or_else(|_| panic!("{name}: {rest} is no time in seconds"));
                let (n, dt) = if call == "go" { (whole(rest), DT) } else { (1, time()) };
                for _ in 0..n {
                    if by > 0 {
                        by -= 1;
                        run.called.push(by_calls(s, dt, &mut each));
                    } else {
                        s.step(dt);
                        each(s, STEPS - 1);
                    }
                    run.steps += 1;
                }
            }
            _ => {
                let got = script::run(&mut w, line).unwrap_or_else(|| panic!("{name}: no such call: {line}"));
                if GIVES.contains(&call) {
                    run.gives.push(got as i64);
                }
            }
        }
    }
    run
}

/// The file `pins8a.json`.
pub fn pins_json(text: &str, runs: &[Run]) -> String {
    fn quoted<S: AsRef<str>>(v: &[S]) -> String {
        v.iter().map(|s| format!("\"{}\"", s.as_ref())).collect::<Vec<_>>().join(",")
    }
    let blank = Splash::new(8, 8, 8, 63, 8).expect("the smallest world");
    let names: Vec<&str> = arrays(&blank).iter().map(|(n, _)| *n).collect();
    let scripts: Vec<String> = runs
        .iter()
        .map(|r| {
            let gives = r.gives.iter().map(|v| v.to_string()).collect::<Vec<_>>().join(",");
            let called = r.called.iter().map(|c| format!("[{}]", quoted(c))).collect::<Vec<_>>().join(",\n");
            format!(
                "{{\"name\":\"{}\",\"sha256\":\"{}\",\n\"gives\":[{}],\n\"records\":[\n{}\n],\n\"called\":[\n{}\n]}}",
                r.name,
                sha256(r.text.as_bytes()),
                gives,
                r.records.join(",\n"),
                called
            )
        })
        .collect();
    format!(
        "{{\n\"tier\":\"S8a\",\n\"brief\":\"engine/kernel/briefs/SPLASH.md\",\n\"text\":{{\"file\":\"scripts8a.txt\",\
         \"bytes\":{},\"sha256\":\"{}\"}},\n\"record_fields\":[{}],\n\"arrays\":[{}],\n\"scripts\":[\n{}\n]\n}}\n",
        text.len(),
        sha256(text.as_bytes()),
        quoted(&FIELDS),
        quoted(&names),
        scripts.join(",\n")
    )
}

/// The text of the scripts.
pub fn text() -> String {
    std::fs::read_to_string(format!("{KERNEL}/scripts8a.txt")).unwrap_or_else(|e| panic!("scripts8a.txt: {e}"))
}

#[allow(dead_code)]
fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin8a: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let args: Vec<String> = std::env::args().skip(1).collect();
    let print = args.first().is_some_and(|a| a == "--print");
    if !print && !args.is_empty() {
        eprintln!("pin8a: unknown argument {:?} (none, or `--print` and names)", args[0]);
        std::process::exit(2);
    }
    let (text, clock) = (text(), Instant::now());
    let runs: Vec<Run> = scripts(&text)
        .iter()
        .filter(|(n, _)| args.len() < 2 || args[1..].contains(n))
        .map(|(name, lines)| {
            let t = Instant::now();
            let mut most = 0;
            let r = play(name, lines, |s, _| most = most.max(s.n));
            println!(
                "{name}: {} steps, at most {most} parcels, {} numbers given, {} records, the last {} ({:.2} s)",
                r.steps,
                r.gives.len(),
                r.records.len(),
                r.records.last().expect("a script has a record"),
                t.elapsed().as_secs_f64()
            );
            r
        })
        .collect();
    if print {
        return;
    }
    let json = pins_json(&text, &runs);
    std::fs::write(format!("{KERNEL}/pins8a.json"), &json).expect("pins8a.json is written");
    println!(
        "pin8a: wrote {} scripts, {} records to engine/kernel/pins8a.json, {} bytes ({:.1} s)",
        runs.len(),
        runs.iter().map(|r| r.records.len()).sum::<usize>(),
        json.len(),
        clock.elapsed().as_secs_f64()
    );
}
