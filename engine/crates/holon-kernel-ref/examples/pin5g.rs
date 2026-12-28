//! `kernel/pins5g.json` (`engine/kernel/briefs/SPREAD.md`, brief 34, B11; `kernel/PINS5G_SHAPE.md`): the scripts of
//! the spread walk and the record the referee leaves at each step.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5g              # writes kernel/pins5g.json
//! cargo run --release -p holon-kernel-ref --example pin5g -- --print   # every script, and nothing written
//! ```
//!
//! Every script runs on a new instance of the fine law's module with the module's own numbers laid, as the kernel's
//! data holds them. `tests/kernel5g_ref.rs` takes this file as a module. It refuses to run without `--release`.

use holon_kernel_ref::water5::fine5::{Module, SEVEN};
use holon_kernel_ref::water5::Mirror;
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5n::{drawn_velocities, V5_BASE};
use holon_kernel_ref::water5x::{Arg, Reads, Step, BOX, BOX_BATH};
use holon_kernel_ref::water5z::{cell_json, step_json, Hashes};
use std::time::Instant;
use Arg::{F, H, I};

#[allow(dead_code)]
#[path = "pin5s.rs"]
pub mod seven;
pub use seven::five::{Run, KERNEL};
pub use seven::Laid;

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 7] = ["zero", "spread", "three", "own", "spring", "refuse", "noise"];
/// A record's fields.
pub const FIELDS: [&str; 9] =
    ["ret", "m_steps", "m_state_digest", "m_e_pot", "m_e_kin", "g_digest", "g_refusals", "g_why", "side"];
/// The squares of the widths that the scripts give: travel's, Å², and the three turnings', rad².
pub const WIDTHS: [f64; 4] = [0.000908, 0.02083, 0.00776, 0.01161];
/// The spring of `spring`, kJ/mol/Å², the bath of its waters, K, and the room over them, Å.
pub const SPRING: f64 = 1600.0;
pub const COLD: f64 = 240.0;
pub const ROOM: f64 = 1.0e6;
/// Law 1 with every column of its function left out: waters free of each other.
pub const NO_LAW: i32 = 125;

/// The hashes the scripts hand the calls: the ice's table, the bank's record 1 and the numbers' digest.
pub fn hashes(l: &Laid) -> Hashes {
    let mut h = seven::hashes(l);
    h.0.retain(|(n, _)| ["fnv", "lf1", "sf7"].contains(n));
    h
}

// ------------------------------------------------------------------------------------------- the steps

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn one(name: &'static str, i: i32) -> Step {
    call(name, &[I(i)])
}
fn seven_law() -> Step {
    call("s_law", &[I(SEVEN), I(0), H("sf7", false)])
}
/// The bench's column in its bath, its drift held.
fn column(nz: i32) -> [Step; 3] {
    let (_, side, rise, head) = BOX;
    [
        call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]),
        call("m_set_bath", &[I(1), F(BOX_BATH.0), F(BOX_BATH.1)]),
        one("k_hold", 1),
    ]
}
fn still() -> Step {
    call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)])
}
fn start(kind: i32, seed: i32) -> Step {
    call("g_start", &[I(kind), I(seed)])
}
fn widths(w: [f64; 4]) -> Step {
    call("g_widths", &w.map(F))
}
fn baths(hold: f64) -> Step {
    call("g_baths", &[I(1), F(hold)])
}
fn noise(g0: f64, g1: f64) -> Step {
    call("g_noise", &[F(g0), F(g1)])
}
fn own(on: i32, t: f64, keep: f64) -> Step {
    call("g_own", &[I(on), F(t), F(keep)])
}
fn side(sg: i32, sx: f64) -> Step {
    call("g_side", &[I(sg), F(sx)])
}
fn draw(step: i32, molecule: i32, motion: i32) -> Step {
    call("g_draw", &[I(step), I(molecule), I(motion)])
}
fn width(molecule: i32, kind: i32) -> Step {
    call("g_width", &[I(molecule), I(kind)])
}
fn wide(k: f64, m: f64, t: f64) -> Step {
    call("g_wide", &[F(k), F(m), F(t)])
}
fn beat() -> Step {
    call("o_beat", &[F(0.0025), I(4), I(2)])
}
fn reads(v: &mut Vec<Step>, ks: impl IntoIterator<Item = i32>) {
    v.extend(ks.into_iter().map(|k| one("g_read", k)));
}

/// The steps of a script.
pub fn script(name: &str) -> Vec<Step> {
    let mut v = vec![call("m_boot", &[]), call("k_reset", &[])];
    let liquid = |v: &mut Vec<Step>| {
        v.push(seven_law());
        v.extend(column(1));
    };
    match name {
        "zero" => {
            liquid(&mut v);
            v.extend([start(1, 7), widths([0.0; 4]), one("g_every", 4), one("g_mode", 1)]);
            v.extend([1, 7, 32].map(|n| one("k_steps", n)));
            v.extend([still(), beat(), one("o_beats", 1), one("o_beats", 3)]);
            v.extend([one("g_mode", 2), one("o_beats", 2), one("g_mode", 0), one("o_beats", 1)]);
            reads(&mut v, 0..5);
        }
        "spread" => {
            liquid(&mut v);
            v.push(one("k_steps", 4));
            v.extend([start(1, 20260), widths(WIDTHS), baths(0.25), one("g_every", 4), one("g_mode", 1)]);
            v.extend([1, 3, 12].map(|n| one("k_steps", n)));
            reads(&mut v, (0..14).chain(23..28));
            v.extend([side(1, 1.002), side(-1, 0.998), side(0, 1.0)]);
            v.extend([one("g_mode", 2), one("k_steps", 5)]);
            reads(&mut v, 0..5);
            v.extend([draw(16, 0, 0), draw(16, 0, 5), draw(16, 119, 3), draw(-1, 7, 2), draw(i32::MAX, 5, 1)]);
            v.extend([one("g_mode", 1), still(), beat(), one("o_beats", 2), call("g_digest", &[])]);
        }
        "three" => {
            liquid(&mut v);
            v.extend([start(2, 99), widths(WIDTHS), baths(0.0), one("g_every", 3), one("g_mode", 1)]);
            v.extend([2, 9].map(|n| one("k_steps", n)));
            reads(&mut v, 0..14);
            v.extend([call("g_fill", &[I(123_456), I(120)]), call("g_fill", &[I(-5), I(3)])]);
            v.extend([draw(-5, 0, 0), draw(-5, 2, 5), draw(123_456, 119, 5), draw(0, 0, 0), draw(0, -1, 9)]);
            v.push(side(1, 1.0));
        }
        "own" => {
            liquid(&mut v);
            v.push(one("k_steps", 2));
            v.extend([start(1, 5), own(1, 300.0, 50.0), baths(1.0), one("g_every", 5), one("g_mode", 1)]);
            v.extend([1, 20].map(|n| one("k_steps", n)));
            for m in [0, 7, 119] {
                v.extend((0..4).map(|q| width(m, q)));
            }
            v.extend([own(0, 0.0, 0.0), width(7, 1), one("k_steps", 2)]);
            v.extend([own(1, COLD, 2.0), one("k_steps", 3)]);
            v.extend((0..4).map(|q| width(7, q)));
            v.push(side(-1, 1.002));
            reads(&mut v, (5..14).chain(23..28));
            // the classical walk reads its own springs at the gap's steps
            v.extend([one("g_mode", 2), one("k_steps", 11)]);
            v.extend((0..4).map(|q| width(7, q)));
            reads(&mut v, 0..5);
        }
        "spring" => {
            let (nz, side_of, rise, _) = BOX;
            v.push(call("s_law", &[I(1), I(NO_LAW), H("lf1", false)]));
            v.push(call("k_column", &[I(nz), F(side_of), F(rise), F(ROOM), H("fnv", false)]));
            v.extend([call("m_set_bath", &[I(1), F(COLD), F(BOX_BATH.1)]), one("k_hold", 0)]);
            v.extend([start(1, 11), call("g_spring", &[F(SPRING)])]);
            let mut write = vec![I(V5_BASE as i32)];
            write.extend(drawn_velocities(COLD, 0x7370_7269_6e67).into_iter().map(F));
            v.push(call("@f64", &write));
            v.extend([wide(SPRING, 18.0, COLD), wide(0.0, 18.0, COLD), wide(-3.0, 0.63, 300.0)]);
            v.extend([wide(1.0e-9, 18.0, COLD), wide(1.0e-3, 0.63, COLD), wide(4447.0, 18.0, COLD)]);
            v.extend([wide(5.0, 1.16, 77.0), wide(f64::NAN, 18.0, COLD)]);
            v.extend([widths([0.0012, 0.0, 0.0, 0.0]), baths(0.0), one("g_mode", 1), one("k_steps", 10)]);
            v.extend([own(1, COLD, 100.0), one("k_steps", 10)]);
            v.extend([width(0, 0), width(0, 1), width(1, 0), width(2, 0), width(2, 3)]);
            v.extend([call("g_spring", &[F(0.0)]), one("k_steps", 2)]);
            reads(&mut v, 5..9);
        }
        "refuse" => refuse(&mut v),
        // the fourth edition (water_runs/notes/BATHS2.md, B8''): the four baths draw noise, 40 steps at rates of 10
        // and 40 a ps; then one kind's rate at 0.0, the classical walk, the drift free, and the rates' bounds
        "noise" => {
            v.push(noise(10.0, 40.0));
            liquid(&mut v);
            v.push(one("k_steps", 2));
            v.extend([start(1, 31), widths(WIDTHS), baths(0.25), noise(10.0, 40.0)]);
            v.extend([one("g_every", 4), one("g_mode", 1)]);
            v.extend([1, 7, 32].map(|n| one("k_steps", n)));
            reads(&mut v, (5..14).chain(23..30));
            v.extend([noise(0.0, 40.0), one("k_steps", 3), noise(10.0, 0.0), one("k_steps", 3)]);
            reads(&mut v, (5..14).chain(23..30));
            v.extend([noise(10.0, 40.0), one("g_mode", 2), one("k_steps", 5), one("k_hold", 0), one("k_steps", 2)]);
            v.extend([noise(-1.0, 0.0), noise(0.0, 2000.0), noise(f64::NAN, 1.0), noise(1.0, f64::NAN)]);
            v.extend([noise(1000.0, 1000.0), one("k_steps", 1), baths(0.0), one("k_steps", 1)]);
            v.extend([noise(0.0, 0.0), one("k_steps", 2), call("g_digest", &[])]);
            reads(&mut v, (5..14).chain(23..30));
        }
        _ => panic!("no script {name}"),
    }
    v
}

/// `refuse` past its opening two: every code of the brief's ninth choice.
fn refuse(v: &mut Vec<Step>) {
    let nan = f64::NAN;
    // 1. no scene, code 1; no start, code 3
    v.extend([start(1, 1), one("g_mode", 1), widths(WIDTHS), baths(0.0), one("g_every", 1), side(0, 1.0)]);
    v.extend([own(1, 300.0, 10.0), call("g_spring", &[F(1.0)]), call("g_fill", &[I(0), I(1)])]);
    v.extend([draw(0, 0, 0), width(0, 0), one("g_read", 0), call("g_digest", &[])]);
    // 2. a scene under law 0, code 8
    v.extend(column(1));
    v.push(start(1, 1));
    // 3. law 7: the kind of draw, code 2, and a start
    v.extend([call("m_boot", &[]), seven_law()]);
    v.extend(column(1));
    v.extend([start(0, 1), start(3, 1), start(-1, 1), start(1, -1)]);
    // 4. a width or a mode out of bounds, code 4
    v.extend([widths([-1.0e-9, 0.0, 0.0, 0.0]), widths([1.5, 0.0, 0.0, 0.0]), widths([0.0, 0.05, 0.05, 0.05])]);
    v.extend([widths([nan, 0.0, 0.0, 0.0]), widths([0.0, 0.0, 0.0, nan]), widths([1.0, 0.0, 0.0, 0.0])]);
    v.extend([one("g_mode", 3), one("g_mode", -1), call("g_spring", &[F(-1.0)]), call("g_spring", &[F(2.0e9)])]);
    v.extend([call("g_spring", &[F(nan)]), side(2, 1.0), side(-2, 1.0), side(0, 0.5), side(0, 2.0), side(0, nan)]);
    v.extend([call("g_baths", &[I(1), F(0.001)]), call("g_baths", &[I(1), F(2000.0)])]);
    v.extend([
        call("g_baths", &[I(1), F(-1.0)]),
        call("g_baths", &[I(1), F(nan)]),
        call("g_baths", &[I(2), F(0.01)]),
    ]);
    // 5. a temperature, code 5, and a count of steps, code 6
    v.extend([own(1, 0.5, 10.0), own(1, 20000.0, 10.0), own(1, 20.0, 10.0), own(1, nan, 10.0)]);
    v.extend([own(1, 300.0, 0.5), own(1, 300.0, 2.0e6), own(1, 300.0, nan), own(0, nan, nan)]);
    v.extend([one("g_every", -1), one("g_every", 100_001), one("g_every", 100_000)]);
    v.extend([call("g_fill", &[I(0), I(121)]), call("g_fill", &[I(0), I(-1)]), call("g_fill", &[I(0), I(0)])]);
    // 6. the readings past their ranges give 0.0
    v.extend([one("g_read", 28), one("g_read", -1), width(-1, 0), width(0, 4), width(120, 0), width(0, -1)]);
    // 7. a scene of another size, code 3, and the walk goes on as it stood
    v.extend([one("g_mode", 1), call("m_boot", &[]), seven_law()]);
    v.extend(column(2));
    v.extend([one("g_mode", 1), side(0, 1.0), one("k_steps", 1), call("g_digest", &[])]);
}

// ------------------------------------------------------------------------------------------- the runs

/// The record after a call, in the order of [`FIELDS`].
pub fn record(s: &Module, ret: Cell) -> Vec<Cell> {
    let m = &s.u.m;
    let real = |x: f64| Cell::Bits(x.to_bits());
    vec![
        ret,
        Cell::Int(m.m_steps()),
        Cell::Bits(m.m_state_digest()),
        real(m.m_e_pot()),
        real(m.m_e_kin()),
        Cell::Bits(m.g_digest()),
        Cell::Int(m.g_refusals() as i64),
        Cell::Int(m.g_why() as i64),
        Cell::Bits(m.g_side_word()),
    ]
}

/// A call of the module's by its export's name.
pub fn export(s: &mut Module, h: &Hashes, t: &Step) -> Cell {
    let i = |k: usize| match t.args[k] {
        I(x) => x,
        _ => panic!("{} takes an i32 at {k}", t.name),
    };
    let f = |k: usize| match t.args[k] {
        F(x) => x,
        _ => panic!("{} takes an f64 at {k}", t.name),
    };
    let hash = |k: usize| match t.args[k] {
        H(n, turned) => h.get(n) ^ turned as u64,
        _ => panic!("{} takes a hash at {k}", t.name),
    };
    if t.name == "s_law" {
        return Cell::Int(s.s_law(i(0), i(1), hash(2)) as i64);
    }
    let nothing = |_: ()| 0;
    let real = |x: f64| Cell::Bits(x.to_bits());
    s.call(|m: &mut Mirror| match t.name {
        "g_draw" => real(m.g_draw(i(0), i(1), i(2))),
        "g_wide" => real(m.g_wide(f(0), f(1), f(2))),
        "g_width" => real(m.g_width(i(0), i(1))),
        "g_read" => real(m.g_read(i(0))),
        "g_digest" => Cell::Bits(m.g_digest()),
        name => Cell::Int(match name {
            "g_start" => m.g_start(i(0), i(1)),
            "g_mode" => m.g_mode(i(0)),
            "g_widths" => m.g_widths(f(0), f(1), f(2), f(3)),
            "g_own" => m.g_own(i(0), f(1), f(2)),
            "g_baths" => m.g_baths(i(0), f(1)),
            "g_noise" => m.g_noise(f(0), f(1)),
            "g_every" => m.g_every(i(0)),
            "g_spring" => m.g_spring(f(0)),
            "g_fill" => m.g_fill(i(0), i(1)),
            "g_side" => m.g_side(i(0), f(1)),
            "o_beat" => m.o_beat(f(0), i(1), i(2)),
            "o_beats" => m.o_beats(i(0)),
            "m_boot" => nothing(m.m_boot()),
            "k_reset" => nothing(m.k_reset()),
            "k_column" => m.k_column(i(0), f(1), f(2), f(3), hash(4)),
            "m_set_bath" => nothing(m.m_set_bath(i(0), f(1), f(2))),
            "k_hold" => nothing(m.k_hold(i(0))),
            "k_steps" => m.k_steps(i(0)),
            other => panic!("no export {other}"),
        } as i64),
    })
}

/// A new instance with the module's own numbers laid.
pub fn module(l: &Laid) -> Module {
    assert!(l.own, "the numbers of law 7 are the module's own (src_s5s/9n_numbers5.wat)");
    let mut s = l.module();
    s.numbers.copy_from_slice(&l.numbers);
    s
}

/// The steps on an instance; `after` reads the module after each call's record.
pub fn run_steps(
    s: &mut Module,
    steps: &[Step],
    h: &Hashes,
    mut after: impl FnMut(&Step, &Module),
) -> Vec<Vec<Cell>> {
    let mut recs = Vec::new();
    for t in steps {
        if t.name == "@f64" {
            let I(at) = t.args[0] else { panic!("a write takes an i32 first") };
            let x: Vec<f64> =
                t.args[1..].iter().map(|a| if let F(x) = *a { x } else { panic!("a write of f64") }).collect();
            assert!(at as u32 >= V5_BASE, "the scripts write at $V5 alone");
            s.u.m.write_v5((at as u32 - V5_BASE) as usize / 8, &x);
            continue;
        }
        let ret = export(s, h, t);
        recs.push(record(s, ret));
        after(t, s);
    }
    recs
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

/// `pins5g.json`'s text (`kernel/PINS5G_SHAPE.md`).
pub fn pins_json(h: &Hashes, runs: &[Run]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"0x{x:016x}\"")).collect();
    let quoted: Vec<String> = FIELDS.iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5g\",\n\"brief\":\"engine/kernel/briefs/SPREAD.md\",\n\"hashes\":{{{}}},\n\"fields\":[{}],\n\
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
        eprintln!("pin5g: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let arg = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&arg.as_str()) {
        eprintln!("pin5g: unknown argument {arg:?} (none or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let l = Laid::read();
    let h = hashes(&l);
    println!("pin5g: the numbers' digest 0x{:016x}; {:.2} s", h.get("sf7"), clock.elapsed().as_secs_f64());
    let place = |f: &str| FIELDS.iter().position(|x| *x == f).expect("a field");
    let real = |r: &[Cell], f: &str| match r[place(f)] {
        Cell::Bits(b) => f64::from_bits(b),
        Cell::Int(i) => i as f64,
        _ => f64::NAN,
    };
    let mut runs = Vec::new();
    for name in NAMES {
        let at = Instant::now();
        let r = run(name, &l, &h);
        let last = r.recs.last().expect("a record");
        println!(
            "  {name}: {} records, {:.2} s; {} steps, the potential {:.3} kJ/mol, {} refusals",
            r.recs.len(),
            at.elapsed().as_secs_f64(),
            real(last, "m_steps"),
            real(last, "m_e_pot"),
            real(last, "g_refusals")
        );
        runs.push(r);
    }
    let refused = runs.iter().find(|r| r.name == "refuse").expect("a script");
    let met: std::collections::BTreeSet<i64> = refused.recs.iter().map(|r| real(r, "g_why") as i64).collect();
    println!("  refuse meets the codes {met:?}");
    let json = pins_json(&h, &runs);
    assert!(json.len() < 1_000_000, "the pins are {} bytes", json.len());
    if arg == "--print" {
        return println!("pin5g: --print, nothing written ({} bytes)", json.len());
    }
    std::fs::write(format!("{KERNEL}/pins5g.json"), &json).expect("pins5g.json");
    println!("pin5g: wrote kernel/pins5g.json, {} bytes", json.len());
}
