//! S5o's scripts on the looks, the clocks they pick and the beat (`engine/kernel/briefs/LOOKS.md`, B8), run on the
//! referee's `water5::look5`, and the records `examples/pin5o.rs` writes as `kernel/pins5o.json`.
//!
//! A script is a list of steps in the forms of `water5x`: a call of the module's export of that name, which leaves a
//! record, or a write of the gate's into the module's memory, whose name begins with `@`, which leaves none. The pins
//! carry the lists as `calls`, so the kernel's gate repeats them from the pins.

use crate::water5::look5::{self, ALL, BEAT, E, J, LOOK, LOOKS, LOOKS_MAX, M, OPEN, OTAB5_BASE, OW5_BASE, POT, S};
use crate::water5::look5::{TAU, W3, WF, WN};
use crate::water5::Mirror;
use crate::water5l::Cell;
use crate::water5x::{Arg, Reads, Step, BOND, BOX, BOX_BATH, WINDOW};
use crate::water5y;
use crate::water5z::{self, rows, Hashes, Tables};
use Arg::{F, H, I};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 4] = ["one", "beat", "look", "refuse"];

/// S5z's fields that stand in every record.
pub const Z_CELLS: usize = water5z::Y_CELLS + 8;
const MINE: [&str; 16] = [
    "o_refusals", "o_why", "m", "j", "s", "looks", "open", "tau", "wn", "wf", "w3", "pot", "o_level", "e", "all",
    "beat",
];

/// A record's fields: S5z's thirty-seven, sixteen of this module, and the law's eight of a frame.
pub fn fields() -> Vec<&'static str> {
    let z = water5z::fields();
    [&z[..Z_CELLS], &MINE[..], &z[Z_CELLS..]].concat()
}

/// The laws `beat` walks under, with their records' hashes; the steps and the third water's looks of its beats of 10
/// fs; and the beats a call takes, four calls a choice.
pub const LAWS: [(i32, &str); 3] = [(4, "lf4"), (3, "lf3"), (0, "lf0")];
pub const CHOICES: [(i32, i32); 3] = [(3, 3), (4, 2), (2, 2)];
pub const BEATS: i32 = 5;
/// The step of a look (ps), and the looks `look` takes.
pub const LOOK_STEP: f64 = 0.00125;
pub const TAKEN: i32 = 64;
/// The table `look` lays: its looks, their temperature (K), and a part's first look and twice the cosine of its turn
/// from one look to the next. Each part is a wave of one pitch, so its third looks grow a little slower than a cube.
pub const LAID: usize = 400;
pub const LAID_T: f64 = 300.0;
const WAVES: [(f64, f64); 3] = [(7600.0, 1.72), (270.0, 1.87), (1100.0, 1.73)];
/// The mean temperatures the table is picked at.
pub const PICKED: [f64; 8] = [300.0, 40.0, 80.0, 150.0, 600.0, 1200.0, 3000.0, 8000.0];

/// The laid table's words.
pub fn laid() -> Vec<f64> {
    let mut v = vec![0.0; 8 * LAID];
    for (p, (a, c)) in WAVES.into_iter().enumerate() {
        let (mut x, mut y) = (a, a * (0.5 * c));
        for q in 0..LAID {
            v[(8 * q) + p] = x;
            (x, y) = (y, (c * y) - x);
        }
    }
    (0..LAID).for_each(|q| v[(8 * q) + 4] = LAID_T);
    v
}

// ------------------------------------------------------------------------------------------- the steps

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn framed(s: Step) -> Step {
    Step { reads: Reads::Frame, ..s }
}
fn one(name: &'static str, i: i32) -> Step {
    call(name, &[I(i)])
}
fn beat(tau: f64, m: i32, j: i32) -> Step {
    call("o_beat", &[F(tau), I(m), I(j)])
}
fn look() -> Step {
    call("o_look", &[])
}
fn pick() -> Step {
    call("o_pick", &[])
}
fn law(k: i32, h: &'static str) -> Step {
    call("z_law", &[I(k), I(0), H(h, false)])
}
fn bath(on: i32) -> Step {
    call("m_set_bath", &[I(on), F(BOX_BATH.0), F(BOX_BATH.1)])
}
fn window() -> Step {
    framed(call("m_set_frame", &WINDOW.map(F)))
}
/// The gate's writes, and the last `n` of them taken back.
fn write_int(at: usize, x: i32) -> Step {
    call("@i32", &[I(OW5_BASE as i32 + at as i32), I(x)])
}
fn write_looks(row: usize, word: usize, x: &[f64]) -> Step {
    let mut a = vec![I(OTAB5_BASE as i32 + (LOOK * row + 8 * word) as i32)];
    a.extend(x.iter().map(|&x| F(x)));
    call("@f64", &a)
}
fn back(n: i32) -> Step {
    call("@back", &[I(n)])
}
/// The bench's column of 120 waters, as S5z's `box` lays it.
fn column() -> [Step; 3] {
    let (nz, side, rise, head) = BOX;
    [call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]), bath(1), one("k_hold", 1)]
}

/// The steps of a script of B8 on the two maps.
pub fn script(name: &str, ymap: &[u8], map: &[u8]) -> Vec<Step> {
    if name == "one" {
        let mut v = water5z::script("box", ymap, map);
        let at = 1 + v.iter().position(|s| s.name == "k_column").expect("the box lays a column");
        v.insert(at, beat(0.0025, 1, 1));
        return v;
    }
    let mut v = vec![call("m_boot", &[]), call("k_reset", &[])];
    if name != "refuse" {
        v.extend([
            Step { reads: Reads::Digests, ..call("x_fit", &[H("fx", false)]) },
            Step { reads: Reads::Digests, ..call("y_fit", &[I(water5y::rows(ymap)), H("fy", false)]) },
            Step { reads: Reads::Digests, ..call("z_fit", &[I(rows(map)), H("fz", false)]) },
        ]);
    }
    match name {
        "beat" => {
            for (k, h) in LAWS {
                v.extend([call("m_boot", &[]), law(k, h)]);
                v.extend(column());
                v.extend([one("k_steps", 64), one("k_steps", 96), bath(0)]);
                for (m, j) in CHOICES {
                    v.push(beat(0.01 / f64::from(m), m, j));
                    v.extend((0..4).map(|_| one("o_beats", BEATS)));
                }
                v.extend([one("m_advance", 1), framed(one("m_frame", 1)), window(), framed(one("m_frame", 1))]);
            }
        }
        "look" => {
            v.push(law(4, "lf4"));
            v.extend(column());
            v.extend([one("k_steps", 160), bath(0), beat(LOOK_STEP, 1, 1), look()]);
            for _ in 0..TAKEN {
                v.extend([one("m_advance", 1), look()]);
            }
            let third = |p: i32, k: i32| call("o_third", &[I(p), I(k)]);
            v.extend((0..3).flat_map(|p| (1..9).map(move |k| third(p, k))));
            // a table of 64 looks holds two threes 31 apart and none 32 apart
            v.extend([third(2, 31), third(0, 32), third(0, 0), third(3, 1), third(-1, 1)]);
            let power = |p: i32, q: i32| call("o_power", &[I(p), I(q)]);
            v.extend((0..8).map(|p| power(p, 0)));
            v.extend([power(2, TAKEN - 1), power(2, TAKEN), power(2, -1), power(8, 0), power(-1, 0)]);
            v.push(call("o_level", &[]));
            // no step between two looks, one, and two
            v.extend([look(), one("m_advance", 1), look(), one("m_advance", 2), look(), one("m_advance", 1), look()]);
            // the table laid, and the pick at each mean temperature: the first look's word carries the change
            v.push(write_looks(0, 0, &laid()));
            for t in PICKED {
                let first = LAID_T + LAID as f64 * (t - LAID_T);
                v.extend([beat(LOOK_STEP, 1, 1), write_int(LOOKS, LAID as i32), write_looks(0, 4, &[first])]);
                v.extend([third(0, 2), third(1, 4), pick(), one("o_beats", 1)]);
            }
        }
        "refuse" => refuse(&mut v),
        _ => panic!("no script {name}"),
    }
    v
}

/// `refuse` past its opening two.
fn refuse(v: &mut Vec<Step>) {
    let good = |v: &mut Vec<Step>| v.push(beat(0.0025, 1, 1));
    let dimer = || call("l_dimer", &[I(BOND), F(0.0), F(0.0), F(0.0), H("lfn", false)]);
    let all = |v: &mut Vec<Step>| v.extend([beat(0.0025, 0, 1), one("o_beats", 1), look(), pick()]);
    // 1. no scene is live
    v.push(law(1, "lf1"));
    all(v);
    v.push(dimer());
    // 4. the steps, the looks, the step's length, and a beat that does not fill a frame; the rule's own edge
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    for (m, j) in [(0, 1), (9, 1), (-1, 1), (4, 0), (4, 3), (4, 8), (4, -2)] {
        v.push(beat(0.0025, m, j));
    }
    for (tau, m) in [(0.0004, 1), (0.02, 1), (nan, 1), (-0.0025, 1), (0.003, 1), (0.005, 8), (0.0025, 3)] {
        v.push(beat(tau, m, 1));
    }
    let near = |e: i32| 0.0025 * (1.0 + 2f64.powi(e));
    v.extend([beat(near(-39), 1, 1), beat(near(-41), 1, 1), beat(0.0005, 8, 4), beat(0.01, 2, 1)]);
    // 3. a beat stands: no look and no pick
    v.extend([look(), pick(), one("o_beats", 2)]);
    // 5. a step that is not 1.25 fs, too few looks, and a full table
    good(v);
    v.extend([write_int(LOOKS, LAID as i32), pick(), back(1), beat(LOOK_STEP, 1, 1), pick()]);
    v.extend([write_int(LOOKS, LAID as i32 - 1), pick(), back(1)]);
    v.extend([write_int(LOOKS, LOOKS_MAX as i32), look(), back(1), look()]);
    // 6. the laid table a hair over absolute zero: no choice, and the beat that stood stands
    let mut cold = laid();
    (0..LAID).for_each(|q| cold[(8 * q) + 4] = 1.0e-3);
    v.extend([write_looks(0, 0, &cold), write_int(LOOKS, LAID as i32), pick(), one("o_beats", 1)]);
    // a scene laid while a beat stands, then a boot, and the law's own step back each time
    v.extend([beat(0.005, 2, 1), one("m_advance", 1), dimer(), one("m_advance", 1), beat(0.005, 4, 4)]);
    v.extend([call("m_boot", &[]), law(1, "lf1"), dimer(), one("m_advance", 1)]);
    // 2. a frame stands, set while a beat did
    v.extend([beat(0.01 / 3.0, 3, 1), one("m_advance", 4), window(), framed(one("m_advance", 1))]);
    all(v);
}

// ------------------------------------------------------------------------------------------- the runs

/// The memory the gate writes into, by the module's addresses, and the bytes it found there.
fn swap(m: &mut Mirror, at: u32, b: &[u8]) -> Vec<u8> {
    let (at, n) = (at as usize, b.len());
    let head = OW5_BASE as usize;
    let (o, region) = if at >= head && at + n <= head + look5::HEAD_BYTES {
        (at - head, &mut m.look.head)
    } else {
        let table = OTAB5_BASE as usize;
        assert!(at >= table && at + n <= table + LOOK * LOOKS_MAX, "the gate writes at 0x{at:x}");
        (at - table, &mut m.look.table)
    };
    let old = region[o..o + n].to_vec();
    region[o..o + n].copy_from_slice(b);
    old
}

/// A script's records.
#[derive(Clone, Debug)]
pub struct ORun {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
}

/// The record after a call, in the order of [`fields`].
pub fn record(m: &Mirror, ret: Cell, reads: Reads) -> Vec<Cell> {
    let mut r = water5z::record(m, ret, reads);
    let frame = r.split_off(Z_CELLS);
    let bits = |at: usize| Cell::Bits(m.look.real(at).to_bits());
    r.extend([Cell::Int(m.o_refusals() as i64), Cell::Int(m.o_why() as i64)]);
    r.extend([M, J, S, LOOKS, OPEN].map(|at| Cell::Int(m.look.int(at) as i64)));
    r.extend([TAU, WN, WF, W3, POT].map(bits));
    r.push(Cell::Bits(m.o_level().to_bits()));
    r.extend([E, ALL, BEAT].map(bits));
    r.extend(frame);
    r
}

/// A call of the module's by its export's name.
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
        "o_third" => return real(m.o_third(i(0), i(1))),
        "o_power" => return real(m.o_power(i(0), i(1))),
        "o_level" => return real(m.o_level()),
        "o_beat" => m.o_beat(f(0), i(1), i(2)),
        "o_beats" => m.o_beats(i(0)),
        "o_look" => m.o_look(),
        "o_pick" => m.o_pick(),
        "x_fit" => m.x_fit(hash(0)),
        "y_fit" => m.y_fit(i(0), hash(1)),
        "z_fit" => m.z_fit(i(0), hash(1)),
        "z_law" => m.z_law(i(0), i(1), hash(2)),
        "l_dimer" => m.l_dimer(i(0), f(1), f(2), f(3), hash(4)),
        "m_boot" => nothing(m.m_boot()),
        "k_reset" => nothing(m.k_reset()),
        "k_column" => m.k_column(i(0), f(1), f(2), f(3), hash(4)),
        "m_set_bath" => nothing(m.m_set_bath(i(0), f(1), f(2))),
        "k_hold" => nothing(m.k_hold(i(0))),
        "k_steps" => m.k_steps(i(0)),
        "m_advance" => nothing(m.m_advance(i(0))),
        "m_set_frame" => nothing(m.m_set_frame(f(0), f(1), f(2), f(3))),
        "m_frame" => m.m_frame(i(0)),
        other => panic!("no export {other}"),
    };
    Cell::Int(ret as i64)
}

/// A script of [`NAMES`] on a new instance of this tier's module.
pub fn run(name: &str, tables: Tables, h: &Hashes) -> ORun {
    let (t, l, xmap, ymap, map) = tables;
    let mut m = Mirror::new_third(t, l, xmap, ymap, map);
    let mut kept: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut recs = Vec::new();
    for s in script(name, ymap, map) {
        let Some(write) = s.name.strip_prefix('@') else {
            let ret = export(&mut m, h, &s);
            recs.push(record(&m, ret, s.reads));
            continue;
        };
        let I(at) = s.args[0] else { panic!("{} takes an i32 first", s.name) };
        if write == "back" {
            for _ in 0..at {
                let (at, b) = kept.pop().expect("a write to take back");
                swap(&mut m, at, &b);
            }
            continue;
        }
        let word = |a: &Arg| match *a {
            I(x) => x.to_le_bytes().to_vec(),
            F(x) => x.to_le_bytes().to_vec(),
            H(..) => panic!("a write takes no hash"),
        };
        let b: Vec<u8> = s.args[1..].iter().flat_map(word).collect();
        kept.push((at as u32, swap(&mut m, at as u32, &b)));
    }
    ORun { name: name.to_string(), recs }
}

/// Every script, each on a thread of its own, in the order of [`NAMES`].
pub fn run_all(tables: Tables, h: &Hashes) -> Vec<ORun> {
    std::thread::scope(|s| {
        let runs: Vec<_> = NAMES.iter().map(|n| s.spawn(move || run(n, tables, h))).collect();
        runs.into_iter().map(|r| r.join().expect("a script runs")).collect()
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
    let reads = match s.reads {
        Reads::Plain => "",
        Reads::Digests => ",\"digests\"",
        Reads::Forces => ",\"forces\"",
        Reads::Frame => ",\"frame\"",
    };
    format!("[\"{}\",[{args}]{reads}]", s.name)
}

/// `pins5o.json`'s text, in the form of `pins5z.json`: the hashes, the fields, the scripts' steps, and their records,
/// a line each.
pub fn pins_json(h: &Hashes, ymap: &[u8], map: &[u8], runs: &[ORun]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"{}\"", hex(*x))).collect();
    let quoted: Vec<String> = fields().iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let steps = |n: &str| script(n, ymap, map).iter().map(step_json).collect();
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, steps(n))).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5o\",\n\"brief\":\"engine/kernel/briefs/LOOKS.md\",\n\"hashes\":{{{}}},\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}
