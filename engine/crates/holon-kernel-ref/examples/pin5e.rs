//! `kernel/pins5e.json` (`engine/kernel/briefs/KEPT.md`, brief 38, B9; `kernel/PINS5E_SHAPE.md`): the scripts of the
//! kept sheet's fork of the spread walk and the record the referee leaves at each step.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5e              # writes kernel/pins5e.json
//! cargo run --release -p holon-kernel-ref --example pin5e -- --print   # every script, and nothing written
//! ```
//!
//! The scripts are `pin5g`'s seven, each with the kept sums read at its end, and `sums`, which reads them after a
//! step, under given widths, under the molecules' own, under the classical walk's looks, under a beat and after a new
//! start. Every script runs on a new instance whose referee has `sums` set (`Mirror::g_kept`). The records' fields
//! are `pin5g`'s. `tests/kernel5e_ref.rs` takes this file as a module. It refuses to run without `--release`.

use holon_kernel_ref::water5::fine5::Module;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{Arg, Reads, Step};
use holon_kernel_ref::water5z::{cell_json, step_json, Hashes};
use std::time::Instant;
use Arg::{F, I};

#[allow(dead_code)]
#[path = "pin5g.rs"]
pub mod spread;
pub use spread::{hashes, run_steps, Laid, Run, FIELDS, KERNEL, WIDTHS};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 8] = ["zero", "spread", "three", "own", "spring", "refuse", "noise", "sums"];
/// The first and the last of the kept readings of `g_read`, and the first past them.
pub const FIRST: i32 = 30;
pub const LAST: i32 = 46;

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn one(name: &'static str, i: i32) -> Step {
    call(name, &[I(i)])
}
/// The kept readings, and the one past them.
fn kept(v: &mut Vec<Step>) {
    v.extend((FIRST..=LAST + 1).map(|k| one("g_read", k)));
}

/// The steps of a script.
pub fn script(name: &str) -> Vec<Step> {
    if name != "sums" {
        let mut v = spread::script(name);
        kept(&mut v);
        return v;
    }
    let mut v = spread::script("zero");
    // the liquid's opening of `zero`: the boot, the bench, law 7, the column, its bath and its hold
    v.truncate(6);
    v.push(one("k_steps", 2));
    v.push(call("g_start", &[I(1), I(38)]));
    v.push(call("g_widths", &WIDTHS.map(F)));
    v.extend([call("g_baths", &[I(1), F(0.25)]), one("g_every", 3), one("g_mode", 1), one("k_steps", 1)]);
    kept(&mut v);
    v.push(one("k_steps", 5));
    kept(&mut v);
    v.extend([call("g_own", &[I(1), F(300.0), F(50.0)]), one("k_steps", 6)]);
    kept(&mut v);
    v.extend([one("g_mode", 2), one("k_steps", 7)]);
    kept(&mut v);
    v.extend([call("m_set_bath", &[I(0), F(300.0), F(0.05)]), call("o_beat", &[F(0.0025), I(4), I(2)])]);
    v.extend([one("o_beats", 2), one("g_mode", 1), one("o_beats", 2)]);
    kept(&mut v);
    v.push(call("g_start", &[I(1), I(39)]));
    kept(&mut v);
    v.push(call("g_digest", &[]));
    v
}

/// A new instance with the module's own numbers laid, its referee the fork's.
pub fn module(l: &Laid) -> Module {
    let mut s = spread::module(l);
    s.u.m.g_kept(true);
    s
}

/// A script of [`NAMES`] on a new instance.
pub fn run(name: &str, l: &Laid, h: &Hashes) -> Run {
    let mut s = module(l);
    Run { name: name.to_string(), recs: run_steps(&mut s, &script(name), h, |_, _| ()) }
}

/// Every script, one after another, in the order of [`NAMES`].
pub fn run_all(l: &Laid, h: &Hashes) -> Vec<Run> {
    NAMES.iter().map(|n| run(n, l, h)).collect()
}

/// `pins5e.json`'s text (`kernel/PINS5E_SHAPE.md`).
pub fn pins_json(h: &Hashes, runs: &[Run]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"0x{x:016x}\"")).collect();
    let quoted: Vec<String> = FIELDS.iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5e\",\n\"brief\":\"engine/kernel/briefs/KEPT.md\",\n\"hashes\":{{{}}},\n\"fields\":[{}],\n\
         \"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}

#[allow(dead_code)]
fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5e: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let arg = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&arg.as_str()) {
        eprintln!("pin5e: unknown argument {arg:?} (none or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let l = Laid::read();
    let h = hashes(&l);
    println!("pin5e: the numbers' digest 0x{:016x}; {:.2} s", h.get("sf7"), clock.elapsed().as_secs_f64());
    let mut runs = Vec::new();
    for name in NAMES {
        let at = Instant::now();
        let r = run(name, &l, &h);
        println!("  {name}: {} records, {:.2} s", r.recs.len(), at.elapsed().as_secs_f64());
        runs.push(r);
    }
    let json = pins_json(&h, &runs);
    assert!(json.len() < 1_000_000, "the pins are {} bytes", json.len());
    if arg == "--print" {
        return println!("pin5e: --print, nothing written ({} bytes)", json.len());
    }
    std::fs::write(format!("{KERNEL}/pins5e.json"), &json).expect("pins5e.json");
    println!("pin5e: wrote kernel/pins5e.json, {} bytes", json.len());
}
