//! S5c's scripts on the count with the walk's step right (`engine/kernel/briefs/STEP.md`, B7), run on the referee's
//! `water5::count5c`, and the records `examples/pin5c.rs` writes as `kernel/pins5c.json`.
//!
//! The steps, the hashes and the records are `water5n`'s forms. A call named `u_start`, `u_count` or `u_read` is
//! S5c's, and `u_step` and `u_heat` are its two calls more. The pins carry the lists as `calls`, so the kernel's gate
//! repeats them from the pins.

use crate::water5::count5::{TAKEN, USUM, UW5_BASE};
use crate::water5::count5::{KEPT, PAGE_BYTES};
use crate::water5::Mirror;
use crate::water5l::Cell;
use crate::water5n::{cosine_sums, record, Hashes, NRun, Step, GAP, WAVES};
use crate::water5x::{Arg, BOX, BOX_BATH};
use crate::water5y::{rows, Tables};
use Arg::{F, H, I};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 4] = ["hear", "cosine", "two", "refuse"];

/// `two`: the second cosine of each motion, waves a centimetre, and its heat over the first one's.
pub const WAVES2: [f64; 4] = [450.0, 900.0, 300.0, 1500.0];
pub const HEAT2: [f64; 4] = [0.5, 0.75, 0.25, 0.125];
/// The steps that `hear`, `cosine` and `two` weigh under after the walk's own, ps: a walk of 5 fs read at every step,
/// one of 1.25 fs read at every fourth, and S5n's reading.
pub const STEPS: [f64; 3] = [0.005, 0.00125, 0.0];
/// The time between two readings of `cosine` and `two`, ps.
pub const APART: f64 = 0.005;

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), ring: false }
}
fn wi(at: u32, x: i32) -> Step {
    call("@i32", &[I(at as i32), I(x)])
}
fn wf(at: u32, x: &[f64]) -> Step {
    let mut a = vec![I(at as i32)];
    a.extend(x.iter().map(|&x| F(x)));
    call("@f64", &a)
}
fn start(gap: i32, lo: f64, hi: f64) -> Step {
    call("u_start", &[I(gap), F(lo), F(hi)])
}
fn steps(n: i32) -> Step {
    call("u_steps", &[I(n)])
}
fn count(t: f64) -> Step {
    call("u_count", &[F(t)])
}
fn step(t: f64) -> Step {
    call("u_step", &[F(t)])
}
fn column() -> [Step; 3] {
    let (nz, side, rise, head) = BOX;
    [
        call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]),
        call("m_set_bath", &[I(1), F(BOX_BATH.0), F(BOX_BATH.1)]),
        call("k_hold", &[I(1)]),
    ]
}

/// Every reading: the thirty of the count, the heats, the widths, and the shares and waves at a few frequencies.
fn readings(v: &mut Vec<Step>) {
    for motion in 0..5 {
        v.extend((0..6).map(|kind| call("u_read", &[I(kind), I(motion)])));
        v.push(call("u_heat", &[I(motion)]));
    }
    v.extend((0..3).map(|site| call("u_width", &[I(site)])));
    for j in [0, 1, 40, 200, 1023] {
        v.push(call("u_wave", &[I(j)]));
        v.extend((0..5).map(|motion| call("u_power", &[I(j), I(motion)])));
    }
}

/// The sums of a ring whose four motions are each two cosines, the second of [`HEAT2`] times the first one's heat:
/// 256 rows of four f64 and a count of one.
pub fn two_sums(apart: f64) -> Vec<f64> {
    let (a, b) = (cosine_sums(WAVES, apart), cosine_sums(WAVES2, apart));
    let mut v = Vec::with_capacity(5 * KEPT);
    for k in 0..KEPT {
        for q in 0..4 {
            v.push(a[5 * k + q] + (HEAT2[q] * b[5 * k + q]));
        }
        v.push(a[5 * k + 4]);
    }
    v
}

/// The whole's six reads and its heat. Every other word of a count stands in the record's `u_digest`.
fn whole(v: &mut Vec<Step>) {
    v.extend((0..6).map(|kind| call("u_read", &[I(kind), I(4)])));
    v.push(call("u_heat", &[I(4)]));
}

/// The counts of a written ring: under the walk's own step and under each of [`STEPS`], at 250 and 300 K.
fn written(v: &mut Vec<Step>, sums: &[f64]) {
    v.push(call("l_law", &[I(1), I(0), H("lf1", false)]));
    v.extend(column());
    v.push(start(GAP, -100.0, 100.0));
    v.push(wf(UW5_BASE + USUM as u32, sums));
    v.push(wi(UW5_BASE + TAKEN as u32, 512));
    v.push(count(250.0));
    readings(v);
    v.push(count(300.0));
    for t in STEPS {
        v.extend([step(t), count(250.0)]);
        whole(v);
        v.push(count(300.0));
    }
}

/// The steps of a script of B7 on a map.
pub fn script(name: &str, map: &[u8]) -> Vec<Step> {
    let mut v = vec![call("m_boot", &[]), call("k_reset", &[])];
    match name {
        "hear" => {
            // S5n's walk of `hear`: S5y's box under law 3, 0.4 ps in the bath, then 1,200 steps heard at every second
            v.extend([call("x_fit", &[H("fx", false)]), call("y_fit", &[I(rows(map)), H("fy", false)])]);
            v.push(call("y_law", &[I(3), I(0), H("lf3", false)]));
            v.extend(column());
            v.push(call("k_steps", &[I(160)]));
            v.push(call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)]));
            v.push(start(GAP, -100.0, 100.0));
            v.extend((0..24).map(|_| steps(50)));
            // the same takes under the walk's own step, then under three more
            v.push(count(300.0));
            readings(&mut v);
            for t in STEPS {
                v.extend([step(t), count(300.0)]);
                whole(&mut v);
            }
            // a start writes the walk's own step again, and a count needs its 512 takes again
            v.extend([start(GAP, -100.0, 100.0), steps(5), count(300.0), step(0.005), steps(3)]);
            v.push(call("k_steps", &[I(8)]));
        }
        "cosine" => written(&mut v, &cosine_sums(WAVES, APART)),
        "two" => written(&mut v, &two_sums(APART)),
        "refuse" => {
            let nan = f64::from_bits(0x7ff8_0000_0000_0000);
            // before a scene and before a start no step is taken, and the reads are 0
            v.extend([step(0.0025), call("u_heat", &[I(0)]), call("u_read", &[I(5), I(0)])]);
            v.push(call("l_law", &[I(1), I(0), H("lf1", false)]));
            v.extend(column());
            v.extend([step(0.0), start(2, -100.0, 100.0)]);
            // under 0, over the time between two readings, and no number
            v.extend([-1.0e-9, -1.0, 0.0050001, 1.0, nan, f64::INFINITY, f64::NEG_INFINITY].map(step));
            // the bound itself, a zero of either sign, and the walk's own again
            v.extend([0.005, -0.0, 0.0, 0.0025].map(step));
            // a refused start leaves the word, and a new start writes the walk's own
            v.extend([step(0.004), start(9, 0.0, 9.0), start(4, -100.0, 100.0), step(0.0100001), step(0.01)]);
            // no count stands: fewer than 512 takes; then a written ring is counted and read out of range
            v.extend([steps(8), count(300.0)]);
            v.push(wf(UW5_BASE + USUM as u32, &cosine_sums(WAVES, 0.01)));
            v.extend([wi(UW5_BASE + TAKEN as u32, 512), count(300.0)]);
            v.extend([[5, -1], [5, 5], [6, 0], [-1, 0], [5, 4], [3, 4]].map(|[k, m]| call("u_read", &[I(k), I(m)])));
            v.extend([-1, 5, 4].map(|m| call("u_heat", &[I(m)])));
            // a count at a step of zero takes the ten words back to zero
            v.extend([step(0.0), count(300.0)]);
            v.extend([call("u_heat", &[I(4)]), call("u_read", &[I(5), I(4)]), call("u_read", &[I(3), I(4)])]);
        }
        _ => panic!("no script {name}"),
    }
    v
}

// ------------------------------------------------------------------------------------------- the runs

/// A call of the module's by its export's name; `u_start`, `u_count` and `u_read` are S5c's.
fn export(m: &mut Mirror, h: &Hashes, s: &Step) -> Cell {
    let i = |k: usize| match s.args[k] {
        I(x) => x,
        _ => panic!("{} takes an i32 at {k}", s.name),
    };
    let f = |k: usize| match s.args[k] {
        F(x) => x,
        _ => panic!("{} takes an f64 at {k}", s.name),
    };
    let hash = |k: usize| match s.args[k] {
        H(n, turned) => h.get(n) ^ turned as u64,
        _ => panic!("{} takes a hash at {k}", s.name),
    };
    let nothing = |_: ()| 0;
    let real = |x: f64| Cell::Bits(x.to_bits());
    let ret = match s.name {
        "u_read" => return real(m.c_read(i(0), i(1))),
        "u_heat" => return real(m.c_heat(i(0))),
        "u_power" => return real(m.u_power(i(0), i(1))),
        "u_wave" => return real(m.u_wave(i(0))),
        "u_width" => return real(m.u_width(i(0))),
        "u_start" => m.c_start(i(0), f(1), f(2)),
        "u_step" => m.c_step(f(0)),
        "u_steps" => m.u_steps(i(0)),
        "u_take" => m.u_take(),
        "u_count" => m.c_count(f(0)),
        "x_fit" => m.x_fit(hash(0)),
        "y_fit" => m.y_fit(i(0), hash(1)),
        "y_law" => m.y_law(i(0), i(1), hash(2)),
        "l_law" => m.l_law(i(0), i(1), hash(2)),
        "m_boot" => nothing(m.m_boot()),
        "k_reset" => nothing(m.k_reset()),
        "k_column" => m.k_column(i(0), f(1), f(2), f(3), hash(4)),
        "m_set_bath" => nothing(m.m_set_bath(i(0), f(1), f(2))),
        "k_hold" => nothing(m.k_hold(i(0))),
        "k_steps" => m.k_steps(i(0)),
        other => panic!("no export {other}"),
    };
    Cell::Int(ret as i64)
}

/// The steps on an instance; `after` reads the Mirror after each call's record. A write stands in the count's first
/// page.
pub fn run_steps(
    m: &mut Mirror,
    steps: &[Step],
    h: &Hashes,
    mut after: impl FnMut(&Step, &Mirror),
) -> Vec<Vec<Cell>> {
    let mut recs = Vec::new();
    for s in steps {
        if !s.name.starts_with('@') {
            let ret = export(m, h, s);
            recs.push(record(m, ret, s.ring));
            after(s, m);
            continue;
        }
        let I(at) = s.args[0] else { panic!("{} takes an i32 first", s.name) };
        let word = |a: &Arg| match *a {
            I(x) => x.to_le_bytes().to_vec(),
            F(x) => x.to_le_bytes().to_vec(),
            H(..) => panic!("a write takes no hash"),
        };
        let b: Vec<u8> = s.args[1..].iter().flat_map(word).collect();
        let o = (at as u32 - UW5_BASE) as usize;
        assert!(o + b.len() <= PAGE_BYTES, "the gate writes at 0x{at:x}");
        m.write_count(o, &b);
    }
    recs
}

/// S5n's steps on S5c's calls, with the step's word at zero after every start that names a water (G3): the records,
/// each taken after the zero is written.
pub fn run_at_zero(m: &mut Mirror, steps: &[Step], h: &Hashes) -> Vec<Vec<Cell>> {
    let mut recs = Vec::new();
    for s in steps {
        if s.name.starts_with('@') {
            run_steps(m, std::slice::from_ref(s), h, |_, _| ());
            continue;
        }
        let ret = export(m, h, s);
        if s.name == "u_start" && matches!(ret, Cell::Int(n) if n > 0) {
            assert_eq!(m.c_step(0.0), 0, "a step of zero is taken");
        }
        recs.push(record(m, ret, s.ring));
    }
    recs
}

/// A script of [`NAMES`] on a new instance of this tier's module.
pub fn run(name: &str, (t, l, xmap, map): Tables, h: &Hashes) -> NRun {
    let mut m = Mirror::new_grown(t, l, xmap, map);
    NRun { name: name.to_string(), recs: run_steps(&mut m, &script(name, map), h, |_, _| ()) }
}

/// Every script, two at a time, in the order of [`NAMES`].
pub fn run_all(tables: Tables, h: &Hashes) -> Vec<NRun> {
    let (first, rest) = NAMES.split_at(1);
    std::thread::scope(|s| {
        let rest = s.spawn(move || rest.iter().map(|n| run(n, tables, h)).collect::<Vec<_>>());
        let mut runs = vec![run(first[0], tables, h)];
        runs.extend(rest.join().expect("the scripts run"));
        runs
    })
}

// ------------------------------------------------------------------------------------------- the pins' text

fn hex(x: u64) -> String {
    format!("0x{x:016x}")
}

fn cell_json(c: &Cell) -> String {
    match c {
        Cell::Int(x) => x.to_string(),
        Cell::Bits(x) => format!("\"{}\"", hex(*x)),
        Cell::Row(v) => format!("\"{}\"", v.iter().map(|&x| hex(x)).collect::<Vec<_>>().join(" ")),
    }
}

/// An f64 as a decimal of nine characters at the most, which reads back as itself, or else as its bits.
fn arg_json(a: &Arg) -> String {
    match *a {
        I(x) => x.to_string(),
        F(x) => {
            let s = format!("{x}");
            if s.len() <= 9 && x.is_finite() && x.to_bits() != (-0.0f64).to_bits() {
                s
            } else {
                format!("\"{}\"", hex(x.to_bits()))
            }
        }
        H(n, turned) => format!("\"{n}{}\"", if turned { " ^ 1" } else { "" }),
    }
}

fn step_json(s: &Step) -> String {
    let args = s.args.iter().map(arg_json).collect::<Vec<_>>().join(",");
    format!("[\"{}\",[{args}]{}]", s.name, if s.ring { ",\"ring\"" } else { "" })
}

/// `pins5c.json`'s text: the hashes, `$UW5`, the fields, the scripts' steps, and their records, a line each.
pub fn pins_json(h: &Hashes, map: &[u8], runs: &[NRun]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"{}\"", hex(*x))).collect();
    let quoted: Vec<String> = crate::water5n::fields().iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n, map).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5c\",\n\"brief\":\"engine/kernel/briefs/STEP.md\",\n\"hashes\":{{{}}},\n\
         \"uw5\":{UW5_BASE},\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}
