//! `kernel/pins5s.json` (`engine/kernel/briefs/FINE.md`, brief 31, B12; `kernel/PINS5S_SHAPE.md`): the scripts of law
//! 7, the record the referee leaves at each step, the record of numbers they lay, and the forming's own answers.
//!
//! ```text
//! cargo run --release -p holon-kernel-ref --example pin5s              # writes kernel/pins5s.json
//! cargo run --release -p holon-kernel-ref --example pin5s -- --print   # every check, and nothing written
//! ```
//!
//! Every script runs on a new instance of this tier's module, [`Module`]. The numbers are the module's own where
//! `src_s5s/9n_numbers5.wat` has them, and random ones of a law's sizes where it does not ([`dice`]). Laws 3 to 6 are
//! S5u's scripts, which the gate asks of the module by `pins5u.json`'s own lists. `tests/kernel5s_ref.rs` takes this
//! file as a module. It refuses to run without `--release`.

use holon_kernel_ref::nucleus3::fnv_bytes;
use holon_kernel_ref::water5::fine5::*;
use holon_kernel_ref::water5::law::{Record, LBANK_HEAD, LNODE5_BASE, LNODE_HEAD, LNODE_ROW, LREC_BYTES};
use holon_kernel_ref::water5::seat5::{JROW5_BASE, SEAT};
use holon_kernel_ref::water5::whole5::{self, COL_FAR, COL_NEAR, COL_SECOND, COL_WAVES};
use holon_kernel_ref::water5::{fit5u, form5, Mirror, CONST5_BASE, TERM5_OFF};
use holon_kernel_ref::water5l::Cell;
use holon_kernel_ref::water5x::{parse_map_wat, Arg, Reads, Step, BOX, BOX_BATH, WINDOW};
use holon_kernel_ref::water5z::{cell_json, rows, step_json, Hashes};
use std::time::Instant;
use Arg::{F, H, I};

#[allow(dead_code)]
#[path = "pin5u.rs"]
pub mod five;
use five::{From, Run, KERNEL, WU5};

/// The scripts, in the order of the pins, and those of `pins5u.json` that S0 asks back under laws 0 to 6.
pub const NAMES: [&str; 6] = ["small", "off", "liquid", "weighed", "few", "refuse"];
pub const BACK: [&str; 7] = ["small", "off", "liquid", "weighed", "few", "doubt", "refuse"];
/// A hartree in kJ/mol, for what is printed.
const HARTREE: f64 = 2625.4996;
/// S5u's fields that stand in every record, before the eight of a frame.
pub const U_CELLS: usize = 73;
const INTS: [(&str, usize); 5] = [("s_refused", 0), ("s_reason", 4), ("s_off", 16), ("s_pairs", 20), ("s_near", 24)];

pub fn fields() -> Vec<&'static str> {
    let u = five::fields();
    let ints = INTS.map(|(n, _)| n);
    [&u[..U_CELLS], &ints[..], &["s_third", "s_hash"][..], &u[U_CELLS..]].concat()
}

// ------------------------------------------------------------------------------------------- the numbers

/// A row of numbers in `[-1, 1)`, one after another.
pub struct Dice(pub u64);
impl Dice {
    pub fn next(&mut self) -> f64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        ((self.0 >> 11) as f64) / ((1u64 << 52) as f64) - 1.0
    }
}

/// The kinds of the 68 columns: a square's place, its side, the first of the field's columns, how many are plain or
/// slopes, and whether the first one is the seat's.
const KINDS: [(usize, usize, usize, usize, bool); 4] =
    [(0, 28, 19, 5, true), (784, 20, 12, 4, true), (1184, 15, 8, 3, true), (1409, 5, 3, 2, false)];

/// A record of random numbers under a map's head: symmetric squares with the seat's three at 0.0, the pair's own on
/// the field's columns alone, and a size a power.
pub fn dice(head: &[u8]) -> Vec<u8> {
    let mut d = Dice(0x9e37_79b9_7f4a_7c15);
    let mut b = vec![0u8; RECORD];
    b[..fit5u::HEAD].copy_from_slice(&head[..fit5u::HEAD]);
    b[..8].copy_from_slice(&[1, 0, 0, 0, 0, 0, 0, 0]);
    let mut put = |at: usize, x: f64| b[at..at + 8].copy_from_slice(&x.to_le_bytes());
    put(fit5u::AT_B, 2.8);
    put(fit5u::AT_B + 8, 300.0);
    put(fit5u::AT_B + 16, 0.0);
    put(fit5u::AT_B + 24, 0.0);
    for (at, from_field) in [(AT_C, false), (AT_D, true)] {
        for (square, n, field, plain, seat) in KINDS {
            let size = |a: usize| if (field..field + plain).contains(&a) { 10.0 } else { 1.0 };
            for p in if from_field { field } else { 0 }..n {
                for q in p..n {
                    let x = ((5.0e-5 * size(p)) * size(q)) * d.next();
                    if seat && p == field && q == field {
                        continue;
                    }
                    put(at + (8 * ((square + (n * p)) + q)), x);
                    put(at + (8 * ((square + (n * q)) + p)), x);
                }
            }
        }
    }
    for (k, size) in [1e-3, 1e-2, 5e-2, 0.2, 0.5, 1.0].into_iter().enumerate() {
        (0..34).for_each(|i| put(AT_CONTACTS + (8 * ((34 * k) + i)), size * d.next()));
    }
    for (k, size) in [2e-3, 5e-2, 1.0, 10.0].into_iter().enumerate() {
        (0..19).for_each(|i| put(AT_TURNS + (8 * ((19 * k) + i)), size * d.next()));
    }
    (0..4).for_each(|k| put(AT_SOURCES + (8 * k), 1e-3 * d.next()));
    (0..3).for_each(|k| put(AT_FINER + (8 * k), 1e-4 * d.next()));
    seal(&mut b);
    b
}

/// The module's own numbers where they are formed, or the random ones; and whether they are its own. A record whose
/// head tells one row or none is a stand-in.
pub fn numbers(s: &From) -> (Vec<u8>, bool) {
    let own = std::fs::read_to_string(format!("{KERNEL}/src_s5s/9n_numbers5.wat")).map(|t| parse_map_wat(&t));
    match own {
        Ok(b) if b.len() == RECORD && i32::from_le_bytes([b[0], b[1], b[2], b[3]]) > 1 => (b, true),
        _ => (dice(&s.triples), false),
    }
}

/// What the scripts are laid from: S5u's tables and maps, and the numbers.
pub struct Laid {
    pub s: From,
    pub numbers: Vec<u8>,
    pub own: bool,
}

impl Laid {
    pub fn read() -> Laid {
        let s = From::read();
        let (numbers, own) = numbers(&s);
        Laid { s, numbers, own }
    }
    /// A new instance, its record of numbers empty.
    pub fn module(&self) -> Module {
        Module::new(whole5::Module::new(&self.s.t, &self.s.l, &self.s.xmap, &self.s.pairs, &self.s.triples), &[])
    }
    /// The coordinates of a row of the pairs, bohr, from its first oxygen.
    fn pair(&self, i: usize) -> Vec<f64> {
        let at = fit5u::HEAD + (fit5u::ROW2 * i);
        let of = |k: usize| f64::from_le_bytes(self.s.pairs[at + (8 * k)..][..8].try_into().unwrap());
        (0..18).map(|k| of(k) - of(k % 3)).collect()
    }
    /// The sixty rows of the pairs' map that `few` lays, and its forty triples.
    fn sixty(&self) -> Vec<usize> {
        let n = rows(&self.s.pairs) as usize;
        (0..60).map(|k| (k * n) / 60).collect()
    }
    fn forty(&self) -> Vec<i32> {
        let n = rows(&self.s.triples);
        (0..40).map(|k| (k * n) / 40).collect()
    }
    /// The dimers with law 7's word, and with the sixty pairs over their first rows.
    fn nodes(&self, over: bool) -> Vec<u8> {
        let mut b = self.s.l.nodes.clone();
        b[4..8].copy_from_slice(&SEVEN.to_le_bytes());
        for (k, i) in self.sixty().into_iter().enumerate().filter(|_| over) {
            for (c, x) in self.pair(i).into_iter().enumerate() {
                b[LNODE_HEAD + (LNODE_ROW * k) + (8 * c)..][..8].copy_from_slice(&x.to_le_bytes());
            }
        }
        b
    }
}

/// The hashes the scripts hand the calls: S5u's, the numbers' digest and the dimers' under law 7.
pub fn hashes(l: &Laid) -> Hashes {
    let (mut h, _) = five::hashes(&l.s);
    h.0.retain(|(n, _)| ["fnv", "lf1", "fx", "uy", "uz", "uf6"].contains(n));
    h.0.push(("sf7", digest(&l.numbers)));
    h.0.push(("lfn7", fnv_bytes(&l.nodes(false))));
    h.0.push(("lfn70", fnv_bytes(&l.nodes(true))));
    h
}

// ------------------------------------------------------------------------------------------- the steps

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn one(name: &'static str, i: i32) -> Step {
    call(name, &[I(i)])
}
fn forces(s: Step) -> Step {
    Step { reads: Reads::Forces, ..s }
}
fn boot() -> Step {
    call("m_boot", &[])
}
fn law(k: i32, off: i32, h: &'static str) -> Step {
    call("s_law", &[I(k), I(off), H(h, false)])
}
fn seven(off: i32) -> Step {
    law(SEVEN, off, "sf7")
}
fn beat(m: i32, j: i32) -> Step {
    call("o_beat", &[F(0.01 / f64::from(m)), I(m), I(j)])
}
fn wi(at: u32, x: i32) -> Step {
    call("@i32", &[I(at as i32), I(x)])
}
fn wf(at: u32, x: &[f64]) -> Step {
    let mut a = vec![I(at as i32)];
    a.extend(x.iter().map(|&x| F(x)));
    call("@f64", &a)
}
fn back(n: i32) -> Step {
    call("@back", &[I(n)])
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

/// The masks of `off`: each part left out alone, and the near third by itself.
pub const OFFS: [i32; 8] = [
    128,
    COL_NEAR,
    COL_FAR,
    COL_WAVES,
    COL_SECOND,
    COL_OWN,
    COL_SOURCES,
    128 | COL_FAR | COL_WAVES | COL_SECOND | COL_SOURCES,
];

/// The steps of a script.
pub fn script(name: &str, l: &Laid) -> Vec<Step> {
    let mut v = vec![call("@numbers", &[]), boot(), call("k_reset", &[])];
    match name {
        "small" => {
            v.push(seven(0));
            v.extend(column(1));
            v.extend([one("k_steps", 1), one("k_steps", 7), one("k_steps", 24), still()]);
            v.extend((0..6).map(|k| one("u_energy", k)));
            v.extend([one("s_energy", 0), one("s_energy", 1), one("m_advance", 1), one("m_advance", 4)]);
            v.extend((0..WORDS).step_by(97).map(|k| one("s_number", k)));
        }
        "off" => {
            for off in OFFS {
                v.extend([boot(), seven(off)]);
                v.extend(column(1));
                v.extend([one("k_steps", 2), still(), beat(4, 2), one("o_beats", 1)]);
            }
            // the reaches are words of the head: another near cloud's, another far one's, more waves
            v.extend([boot(), seven(0)]);
            v.extend(column(1));
            for (at, x) in [(40, 12.0), (32, 16.0), (48, 0.45)] {
                v.extend([wf(WU5 + at, &[x]), one("m_advance", 1), back(1)]);
            }
        }
        "liquid" => {
            v.push(seven(0));
            v.extend(column(5));
            v.extend([one("k_steps", 1), one("k_steps", 3), still(), beat(3, 3), one("o_beats", 1)]);
            v.extend([beat(4, 2), one("o_beats", 1)]);
        }
        "weighed" => {
            v.push(seven(0));
            v.extend(column(1));
            v.extend([one("k_steps", 16), still()]);
            for (m, j) in [(3, 3), (4, 2), (2, 2), (4, 4)] {
                v.extend([beat(m, j), one("o_beats", 1), one("o_beats", 2)]);
            }
            v.extend([call("o_beat", &[F(0.0025), I(1), I(1)]), call("o_look", &[])]);
            for _ in 0..3 {
                v.extend([one("m_advance", 1), call("o_look", &[])]);
            }
            v.push(call("o_pick", &[]));
        }
        "few" => {
            let older = [rows(&l.s.pairs).min(five::OLDER[0]), rows(&l.s.triples).min(five::OLDER[1])];
            v.extend([
                call("x_fit", &[H("fx", false)]),
                call("y_fit", &[I(older[0]), H("uy", false)]),
                call("z_fit", &[I(older[1]), H("uz", false)]),
                call("u_fit", &[]),
                wi(LNODE5_BASE + 4, SEVEN),
            ]);
            for (k, i) in l.sixty().into_iter().enumerate() {
                v.push(wf(LNODE5_BASE + (LNODE_HEAD + (LNODE_ROW * k)) as u32, &l.pair(i)));
            }
            v.push(seven(0));
            let laid = |k: i32| call("l_dimer", &[I(k), F(0.0), F(0.0), F(0.0), H("lfn70", false)]);
            v.extend((0..60).map(|k| forces(laid(k))));
            v.extend(l.forty().into_iter().map(|i| forces(one("z_lay", i))));
            // law 6 by this tier's own call, and law 7 again
            for law in [law(6, 0, "uf6"), seven(0)] {
                v.extend([boot(), law]);
                v.extend(column(1));
                v.push(one("k_steps", 2));
            }
        }
        "refuse" => refuse(&mut v),
        _ => panic!("no script {name}"),
    }
    v
}

/// `refuse` past its opening three.
fn refuse(v: &mut Vec<Step>) {
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    let first = |k: i32| call("l_dimer", &[I(k), F(0.0), F(0.0), F(0.0), H("lfn7", false)]);
    let turned = call("s_law", &[I(SEVEN), I(0), H("sf7", true)]);
    // 1. no numbers stand, code 5; the digest is not theirs, code 13: a number, the digest itself, the host's word
    for w in [wi(SNUM5_BASE, 0), wf(SNUM5_BASE + 128, &[0.25]), wi(SNUM5_BASE + AT_FNV as u32, 1)] {
        v.extend([w, seven(0), back(1)]);
    }
    v.push(turned);
    // 2. the mask, code 7, and a bit that no column has, `l_law`'s own code
    v.extend([512, 2048, 65536, -1, 1].map(seven));
    // 3. the readings past their ranges, code 6
    v.extend([one("s_number", WORDS), one("s_number", -1), one("s_energy", 7)]);
    // 4. the earlier laws' calls with no fit made, and law 7 by theirs
    v.extend([law(6, 0, "uf6"), law(-1, 0, "sf7"), call("u_law", &[I(SEVEN), I(0), H("sf7", false)])]);
    // 5. the rules of the rows under law 7
    v.extend([seven(0), wi(LNODE5_BASE + 4, SEVEN)]);
    let (nine, cloud) = (JROW5_BASE + 16, CONST5_BASE + TERM5_OFF as u32 + 32);
    for (at, x) in [(nine, nan), (nine + 32, 0.0), (nine + 40, 7.5), (cloud, 3.0), (cloud, nan)] {
        v.extend([wf(at, &[x]), first(0), back(1)]);
    }
    v.extend([wi(JROW5_BASE + 64, SEAT), first(0), back(1), first(0)]);
    // 6. a scene is live, code 1; a frame and an allotment, code 12 of the whole answer's words
    v.extend([seven(0), call("m_set_frame", &WINDOW.map(F)), call("m_use_alloc", &[]), one("m_advance", 1)]);
    // 7. law 1 by this tier's call, a frame's own calls free again, and law 7 after it
    v.extend([boot(), law(1, 0, "lf1"), boot(), seven(0)]);
    v.extend(column(1));
    v.push(one("m_advance", 1));
}

// ------------------------------------------------------------------------------------------- the runs

/// The memory the gate writes into, by the module's addresses, and the bytes it found there.
fn swap(s: &mut Module, at: u32, b: &[u8]) -> Vec<u8> {
    let (at, n) = (at as usize, b.len());
    let within = |base: u32, bytes: usize| at >= base as usize && at + n <= base as usize + bytes;
    let u = &mut s.u;
    if within(CONST5_BASE, u.m.const5().len()) {
        let o = at - CONST5_BASE as usize;
        let old = u.m.const5()[o..o + n].to_vec();
        u.m.write_const5(o, b);
        return old;
    }
    let head = within(WU5, u.f.words.len());
    let (base, region) = if head {
        (WU5, &mut u.f.words)
    } else if within(LNODE5_BASE, u.m.laws.nodes.len()) {
        (LNODE5_BASE, &mut u.m.laws.nodes)
    } else if within(JROW5_BASE, u.m.joined.row.len()) {
        (JROW5_BASE, &mut u.m.joined.row)
    } else {
        assert!(within(SNUM5_BASE, RECORD), "the gate writes at 0x{at:x}");
        (SNUM5_BASE, &mut s.numbers)
    };
    let o = at - base as usize;
    let old = region[o..o + n].to_vec();
    region[o..o + n].copy_from_slice(b);
    if head {
        s.reform();
    }
    old
}

/// The record after a call, in the order of [`fields`].
pub fn record(s: &Module, ret: Cell, reads: Reads) -> Vec<Cell> {
    let mut r = five::record(&s.u, ret, reads);
    let frame = r.split_off(U_CELLS);
    let int = |at: usize| i32::from_le_bytes(s.words[at..at + 4].try_into().unwrap());
    r.extend(INTS.map(|(_, at)| Cell::Int(int(at) as i64)));
    r.push(Cell::Bits(s.s_energy(0).to_bits()));
    r.push(Cell::Bits(s.s_hash()));
    r.extend(frame);
    r
}

/// A call of the module's by its export's name.
fn export(s: &mut Module, h: &Hashes, t: &Step) -> Cell {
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
    let nothing = |_: ()| 0;
    match t.name {
        "s_number" => return Cell::Bits(s.s_number(i(0)).to_bits()),
        "s_energy" => return Cell::Bits(s.s_energy(i(0)).to_bits()),
        "u_energy" => return Cell::Bits(s.u.u_energy(i(0)).to_bits()),
        _ => {}
    }
    let ret = match t.name {
        "s_law" => s.s_law(i(0), i(1), hash(2)),
        "u_law" => s.u.u_law(i(0), i(1), hash(2)),
        "u_fit" => s.u.u_fit(),
        "m_set_frame" | "m_use_alloc" if s.framed() => 0,
        _ => s.call(|m: &mut Mirror| match t.name {
            "x_fit" => m.x_fit(hash(0)),
            "y_fit" => m.y_fit(i(0), hash(1)),
            "z_fit" => m.z_fit(i(0), hash(1)),
            "z_lay" => m.z_lay(i(0)),
            "l_dimer" => m.l_dimer(i(0), f(1), f(2), f(3), hash(4)),
            "o_beat" => m.o_beat(f(0), i(1), i(2)),
            "o_beats" => m.o_beats(i(0)),
            "o_look" => m.o_look(),
            "o_pick" => m.o_pick(),
            "m_boot" => nothing(m.m_boot()),
            "k_reset" => nothing(m.k_reset()),
            "k_column" => m.k_column(i(0), f(1), f(2), f(3), hash(4)),
            "m_set_bath" => nothing(m.m_set_bath(i(0), f(1), f(2))),
            "k_hold" => nothing(m.k_hold(i(0))),
            "k_steps" => m.k_steps(i(0)),
            "m_advance" => nothing(m.m_advance(i(0))),
            other => panic!("no export {other}"),
        }),
    };
    Cell::Int(ret as i64)
}

/// A script of [`NAMES`] on a new instance of this tier's module.
pub fn run(name: &str, l: &Laid, h: &Hashes) -> Run {
    run_on(l.module(), name, l, h)
}

/// The same script on an instance that the caller made: the heavy fork's pins take it (`pin_heavy.rs`).
pub fn run_on(mut s: Module, name: &str, l: &Laid, h: &Hashes) -> Run {
    let mut kept: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut recs = Vec::new();
    for t in script(name, l) {
        let Some(write) = t.name.strip_prefix('@') else {
            let ret = export(&mut s, h, &t);
            recs.push(record(&s, ret, t.reads));
            continue;
        };
        if write == "numbers" {
            s.numbers.copy_from_slice(&l.numbers);
            continue;
        }
        let I(at) = t.args[0] else { panic!("{} takes an i32 first", t.name) };
        if write == "back" {
            for _ in 0..at {
                let (at, b) = kept.pop().expect("a write to take back");
                swap(&mut s, at, &b);
            }
            continue;
        }
        let word = |a: &Arg| match *a {
            I(x) => x.to_le_bytes().to_vec(),
            F(x) => x.to_le_bytes().to_vec(),
            H(..) => panic!("a write takes no hash"),
        };
        let b: Vec<u8> = t.args[1..].iter().flat_map(word).collect();
        kept.push((at as u32, swap(&mut s, at as u32, &b)));
    }
    Run { name: name.to_string(), recs }
}

/// Every script, two at a time, in the order of [`NAMES`].
pub fn run_all(l: &Laid, h: &Hashes) -> Vec<Run> {
    let mut out = Vec::new();
    for two in NAMES.chunks(2) {
        std::thread::scope(|k| {
            let runs: Vec<_> = two.iter().map(|&n| k.spawn(move || run(n, l, h))).collect();
            out.extend(runs.into_iter().map(|r| r.join().expect("a script runs")));
        });
    }
    out
}

/// The forming's scripts and their answers, by name ([`form5::pins`]), under the walls of the bank's record 1.
pub fn forming(l: &Laid) -> Vec<(&'static str, String)> {
    let one = Record::read(&l.module().u.m.laws.bank[LBANK_HEAD + LREC_BYTES..][..LREC_BYTES]);
    form5::pins(std::array::from_fn(|k| one.slots[k / 2][k % 2]))
}

/// `pins5s.json`'s text (`kernel/PINS5S_SHAPE.md`); `forming` is what `form5.rs` hands over.
pub fn pins_json(h: &Hashes, l: &Laid, runs: &[Run], forming: &[(&'static str, String)]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"0x{x:016x}\"")).collect();
    let quote = |v: &[&str]| v.iter().map(|x| format!("\"{x}\"")).collect::<Vec<_>>().join(",");
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n, l).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    let forming: Vec<String> = forming.iter().map(|(n, x)| format!("\"{n}\":{x}")).collect();
    let hex: String = l.numbers.iter().map(|b| format!("{b:02x}")).collect();
    format!(
        "{{\n\"tier\":\"S5s\",\n\"brief\":\"engine/kernel/briefs/FINE.md\",\n\"hashes\":{{{}}},\n\
         \"back\":{{\"pins\":\"pins5u.json\",\"scripts\":[{}],\"cells\":{U_CELLS}}},\n\"own\":{},\n\
         \"numbers\":\"{hex}\",\n\"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}},\n\
         \"forming\":{{\n{}\n}}\n}}\n",
        named.join(","),
        quote(&BACK),
        l.own,
        quote(&fields()),
        calls.join(",\n"),
        scripts.join(",\n"),
        forming.join(",\n")
    )
}

fn main() {
    if cfg!(debug_assertions) {
        eprintln!("pin5s: the pins are the release build's; run with --release");
        std::process::exit(2);
    }
    let arg = std::env::args().nth(1).unwrap_or_default();
    if !["", "--print"].contains(&arg.as_str()) {
        eprintln!("pin5s: unknown argument {arg:?} (none or `--print`)");
        std::process::exit(2);
    }
    let clock = Instant::now();
    let l = Laid::read();
    let h = hashes(&l);
    let whose = if l.own { "the module's own" } else { "random" };
    println!(
        "pin5s: the numbers are {whose}, digest 0x{:016x}; {:.2} s",
        h.get("sf7"),
        clock.elapsed().as_secs_f64()
    );
    let place = |f: &str| fields().iter().position(|x| *x == f).expect("a field");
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
        let n = real(last, "m_n").max(1.0);
        let part = ["u_near", "u_bend", "u_far", "u_charges"].map(|f| (real(last, f) * HARTREE) / n);
        let (k, pairs, near) = (r.recs.len(), real(last, "s_pairs"), real(last, "s_near"));
        println!(
            "  {name}: {k} records, {:.2} s; {n} waters, {pairs} pairs under 14 bohr and {near} under 10, \
             {part:.4?} kJ/mol a molecule",
            at.elapsed().as_secs_f64()
        );
        runs.push(r);
    }
    let refused = runs.iter().find(|r| r.name == "refuse").expect("a script");
    let met: std::collections::BTreeSet<i64> = refused.recs.iter().map(|r| real(r, "s_reason") as i64).collect();
    println!("  refuse meets the codes {met:?}");
    let forming = forming(&l);
    println!("pin5s: the forming, {} scripts, {:.2} s", forming.len(), clock.elapsed().as_secs_f64());
    let json = pins_json(&h, &l, &runs, &forming);
    assert!(json.len() < 3_000_000, "the pins are {} bytes", json.len());
    if arg == "--print" {
        return println!("pin5s: --print, nothing written ({} bytes)", json.len());
    }
    std::fs::write(format!("{KERNEL}/pins5s.json"), &json).expect("pins5s.json");
    println!("pin5s: wrote kernel/pins5s.json, {} bytes", json.len());
}
