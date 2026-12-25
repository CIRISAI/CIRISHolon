//! S5l's scripts on the law of the window's molecule (`engine/kernel/briefs/LAW.md`, B12), run on the referee's
//! `water5::law`, and the records `examples/pin5l.rs` writes as `kernel/pins5l.json`.
//!
//! A script is a list of steps: a call of the module's, which leaves a record, or the gate's own write into the
//! module's memory, which leaves none. The kernel's gate writes the same lists from the brief in `scripts5l.mjs`.

use crate::nucleus3::fnv_bytes;
use crate::water5::bench::ice_table;
use crate::water5::law::{Dimer, Table5l, LBANK_HEAD, LREC_BYTES, PRINTS};
use crate::water5::{Mirror, Table5, DT5, MT_CONS, MT_NCONS, MT_NSITES, TERM5_OFF};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 6] = ["law0", "nodes", "sweep", "col1", "frame1", "refuse"];

/// A record's fields. The last eight stand in the records of a frame alone.
pub const FIELDS: [&str; 27] = [
    "return",
    "l_digest",
    "m_state_digest",
    "k_digest",
    "m_e_pot",
    "m_e_kin",
    "l_now",
    "l_off",
    "l_refusals",
    "l_why",
    "m_init_refusals",
    "k_refusals",
    "k_why",
    "m_n",
    "scene5",
    "side5",
    "floor5",
    "ceil5",
    "F5",
    "m_energy",
    "m_work",
    "m_wander",
    "m_transitions",
    "ledger_count",
    "l0_5",
    "q",
    "m_marks_digest",
];

/// The hashes a script names (B12), each over the module's own bytes at its boot.
#[derive(Clone, Copy, Debug)]
pub struct Hashes {
    /// The bench's ice table, and S5's slab (`SCENE1`).
    pub fnv: u64,
    pub fnv1: u64,
    /// The bank's two records.
    pub lf0: u64,
    pub lf1: u64,
    /// The dimers.
    pub lfn: u64,
}

pub fn hashes(t: &Table5, l: &Table5l) -> Hashes {
    Hashes {
        fnv: fnv_bytes(ice_table()),
        fnv1: fnv_bytes(&t.scene1),
        lf0: fnv_bytes(l.record(0)),
        lf1: fnv_bytes(l.record(1)),
        lfn: fnv_bytes(&l.nodes),
    }
}

/// The hash a script passes with a record of the bank: the pin's of record 0 or 1, that of record 1 with its lowest
/// bit turned, or the hash of record 1's bytes as the gate changed them.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Key {
    Lf0,
    Lf1,
    Lf1Turned,
    Lf1Changed,
}

/// The gate's word, and where it writes it: an offset in CONST5, in MOLTYPE5 or in the bank.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum At {
    Const(usize),
    Type(usize),
    Bank(usize),
}
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Word {
    I(i32),
    F(f64),
    /// The eight bytes that stand at an offset in CONST5.
    Same(usize),
}

/// A step of a script.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Step {
    /// `m_boot()`, `k_reset()`.
    Boot,
    Reset,
    /// `l_law(k, off, hash)`.
    Law(i32, i32, Key),
    /// `l_dimer(k, sx, sy, sz, lfn)`, or with that hash's lowest bit turned when the flag is false.
    Dimer(i32, [f64; 3], bool),
    /// `k_column(nz, side, rise, head, fnv)`.
    Column(i32, f64, f64, f64),
    /// `m_set_bath(on, t0, tau)`, `k_hold(on)`, `k_steps(n)`, `m_advance(n)`.
    Bath(i32, f64, f64),
    Hold(i32),
    Steps(i32),
    Advance(i32),
    /// `m_set_frame(cx, cy, cz, half)`, `m_frame(1)`.
    SetFrame(f64, f64, f64, f64),
    Frame,
    /// `m_init(scene, fnv1)`; `m_init_b(scene, fnv1)`, the hash 0 for scene 4; `m_init_m(scene, fnv1)`.
    Init(i32),
    InitB(i32),
    InitM(i32),
    /// The gate's write of a word, and every written word put back.
    Write(At, Word),
    Back,
    /// The record of the call before it reads a frame's fields too.
    AtFrame,
}

/// `nodes`' columns left out: none; the field; the walls O-O, H-O, H-H and the contacts H-O, H-H, each alone in.
pub const MASKS: [i32; 7] = [0, 124, 121, 117, 109, 93, 61];

/// `sweep`'s shifts along z (Å).
pub fn shifts() -> Vec<f64> {
    let mut v: Vec<f64> = (0..=600).map(|i| 2.0 + ((i as f64) * 0.01)).collect();
    v.push(f64::from_bits(0x400b_99dc_7680_06d6));
    v.push(f64::from_bits(0x4012_08af_26f7_1e54));
    v
}

/// The offset in CONST5 of TERM5 row `row`'s `p[k]`, of its `ta` and of its `tb`.
fn p(row: usize, k: usize) -> usize {
    TERM5_OFF + 64 * row + 16 + 8 * k
}
fn ta(row: usize) -> usize {
    TERM5_OFF + 64 * row + 4
}
fn tb(row: usize) -> usize {
    TERM5_OFF + 64 * row + 8
}

const ZERO: [f64; 3] = [0.0; 3];

/// The column of law 1's scripts, warmed from rest and held.
fn warm_column(v: &mut Vec<Step>) {
    v.extend([Step::Column(2, 29.5, 10.22, 30.0), Step::Bath(1, 60.0, 0.05), Step::Hold(1), Step::Steps(16)]);
}

/// The steps of a script of B12.
pub fn script(name: &str) -> Vec<Step> {
    use Step::*;
    let mut v = vec![Boot, Reset];
    match name {
        "law0" => {
            v.extend([Law(1, 1, Key::Lf1), Law(0, 0, Key::Lf0)]);
            v.extend([Column(2, 22.0, 7.62, 30.0), Bath(1, 100.0, 0.05), Hold(1), Steps(16)]);
            v.extend([Steps(8); 3]);
        }
        "nodes" => {
            for off in MASKS {
                v.extend([Boot, Law(1, off, Key::Lf1)]);
                v.extend((0..65).map(|k| Dimer(k, ZERO, true)));
            }
        }
        "sweep" => {
            v.push(Law(1, 1, Key::Lf1));
            v.extend(shifts().into_iter().map(|z| Dimer(5, [0.0, 0.0, z], true)));
        }
        "col1" => {
            v.push(Law(1, 0, Key::Lf1));
            warm_column(&mut v);
            v.extend([Steps(8); 3]);
        }
        "frame1" => {
            v.push(Law(1, 0, Key::Lf1));
            warm_column(&mut v);
            v.extend([Bath(0, 60.0, 0.5), AtFrame]);
            v.extend([Frame, AtFrame].repeat(16));
            v.extend([Boot, Reset]);
            warm_column(&mut v);
            v.extend([Bath(0, 60.0, 0.5), SetFrame(14.75, 14.75, 10.22, 4.0), AtFrame]);
            v.extend([Frame, AtFrame].repeat(16));
        }
        "refuse" => refuse(&mut v),
        _ => panic!("no script {name}"),
    }
    v
}

/// `refuse` past its opening two: B12's thirteen parts, 57 calls.
fn refuse(v: &mut Vec<Step>) {
    use Step::*;
    let first = Dimer(0, ZERO, true);
    let far = Dimer(0, [16.5, 0.0, 0.0], true);
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    let za = LBANK_HEAD + LREC_BYTES + 8;
    let wi = |at: At, x: i32| Write(at, Word::I(x));
    let wf = |at: usize, x: f64| Write(At::Const(at), Word::F(x));
    let cuts = |x: f64| [p(0, 1), p(1, 2), p(4, 5), p(5, 5), p(6, 5)].map(|at| wf(at, x));
    // 1
    v.extend([Law(2, 0, Key::Lf1), Law(-1, 0, Key::Lf1), Law(1, 2, Key::Lf1Turned), Law(1, 2, Key::Lf1)]);
    v.push(Law(0, 4, Key::Lf0));
    // 2
    v.extend([wi(At::Bank(za), 8), wi(At::Bank(za + 4), 15), Law(1, 2, Key::Lf1Changed)]);
    v.extend([wi(At::Type(MT_NCONS), 2), Law(1, 0, Key::Lf1Changed), Back]);
    // 3
    let second = [(MT_CONS + 16, 1), (MT_CONS + 20, 2)];
    for w in [&[(MT_NCONS, 2)][..], &[(MT_NCONS, 4)], &[(MT_NSITES, 2)], &second] {
        v.extend(w.iter().map(|&(at, x)| wi(At::Type(at), x)));
        v.extend([Law(1, 0, Key::Lf1), Back]);
    }
    // 4
    v.push(Law(1, 0, Key::Lf1));
    // 5
    v.extend([Dimer(65, ZERO, false), Dimer(-1, ZERO, true), Dimer(0, ZERO, false)]);
    // 6
    for w in [
        wi(At::Const(ta(4)), -1),
        wi(At::Const(tb(4)), 2),
        wi(At::Const(tb(6)), 0),
        wi(At::Const(tb(5)), 0),
        wf(p(4, 0), 1.0e301),
        wf(p(5, 2), -1.0e301),
        wf(p(4, 1), 0.0),
        wf(p(5, 3), 0.0),
        wf(p(4, 4), -1.0),
        Write(At::Const(p(4, 4)), Word::Same(p(4, 5))),
        wf(p(4, 5), 7.5),
        wf(p(4, 1), 100.0),
        wf(p(5, 3), 100.0),
    ] {
        v.extend([w, first, Back]);
    }
    // 7
    for at in [p(4, 1), p(4, 0), p(5, 2)] {
        v.extend([wf(at, nan), first, Back]);
    }
    v.extend([wi(At::Type(MT_NCONS), 7), far, Back, wf(p(1, 2), 5.0), first, Back]);
    // 8
    v.extend([far, Dimer(0, [0.0, -16.5, 0.0], true), Dimer(0, [0.0, 0.0, nan], true), Dimer(0, [16.0; 3], true)]);
    // 9
    v.extend(cuts(30.5));
    v.extend([first, far, Boot, InitM(6), Back]);
    // 10
    v.extend(cuts(7.0));
    v.extend([Init(1), Boot, InitB(5), Back]);
    // 11
    v.extend([Init(1), InitB(4), InitB(5), InitM(6)]);
    // 12
    v.extend([Law(1, 0, Key::Lf1Turned), Law(2, 0, Key::Lf0), Advance(1), Dimer(5, ZERO, true), Law(0, 0, Key::Lf0)]);
    // 13
    v.extend([Boot, Law(0, 0, Key::Lf0), Dimer(0, ZERO, false), wi(At::Type(MT_NCONS), 7), first, Back]);
}

/// A field of a record: an integer, or the bits of a double or of a digest, or the ledger's quantities as bits.
#[derive(Clone, Debug, PartialEq)]
pub enum Cell {
    Int(i64),
    Bits(u64),
    Row(Vec<u64>),
}

/// The record after a call, in the order of [`FIELDS`]; `frame` adds S5's reads at a frame.
pub fn record(m: &Mirror, ret: i32, frame: bool) -> Vec<Cell> {
    use Cell::*;
    let f = |x: f64| Bits(x.to_bits());
    let i = |x: i32| Int(x as i64);
    let mut r = vec![
        i(ret),
        Bits(m.l_digest()),
        Bits(m.m_state_digest()),
        Bits(m.k_digest()),
        f(m.m_e_pot()),
        f(m.m_e_kin()),
        i(m.l_now()),
        i(m.l_off()),
        i(m.l_refusals()),
        i(m.l_why()),
        i(m.m_init_refusals()),
        i(m.k_refusals()),
        i(m.k_why()),
        i(m.m_n()),
        i(m.scene5()),
        f(m.m_side()),
        f(m.floor5()),
        f(m.ceil5()),
        Bits(m.f5_digest()),
    ];
    if frame {
        let rows = m.ledger_count();
        r.extend([
            f(m.m_energy()),
            f(m.m_work()),
            f(m.m_wander()),
            Int(m.m_transitions()),
            i(rows),
            f(m.l0_5()),
            Row((0..rows as usize).map(|k| m.ledger_row(k).3.to_bits()).collect()),
            Bits(m.m_marks_digest()),
        ]);
    }
    r
}

/// A script's records, and `N`: the steps since the last `m_boot` at whose refresh `m_transitions` changed.
#[derive(Clone, Debug)]
pub struct LRun {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
    pub n: u64,
}

/// The memory the gate writes into, and the bytes it found there.
fn swap(m: &mut Mirror, at: At, b: &[u8]) -> Vec<u8> {
    let n = b.len();
    match at {
        At::Const(o) => {
            let old = m.const5()[o..o + n].to_vec();
            m.write_const5(o, b);
            old
        }
        At::Type(o) => {
            let old = m.moltype()[o..o + n].to_vec();
            m.write_moltype(o, b);
            old
        }
        At::Bank(o) => {
            let old = m.laws.bank[o..o + n].to_vec();
            m.laws.bank[o..o + n].copy_from_slice(b);
            old
        }
    }
}

/// The steps on a new instance of the law's module.
pub fn run_steps(name: &str, steps: &[Step], t: &Table5, l: &Table5l) -> LRun {
    let h = hashes(t, l);
    let mut m = Mirror::new_law(t, l);
    let mut recs: Vec<Vec<Cell>> = Vec::with_capacity(steps.len());
    let mut kept: Vec<(At, Vec<u8>)> = Vec::new();
    let (mut ret, mut from) = (0, 0);
    for s in steps {
        ret = match *s {
            Step::Boot => {
                m.m_boot();
                from = m.report().trans_steps;
                0
            }
            Step::Reset => {
                m.k_reset();
                0
            }
            Step::Law(k, off, key) => {
                let fnv = match key {
                    Key::Lf0 => h.lf0,
                    Key::Lf1 => h.lf1,
                    Key::Lf1Turned => h.lf1 ^ 1,
                    Key::Lf1Changed => fnv_bytes(&m.laws.bank[LBANK_HEAD + LREC_BYTES..]),
                };
                m.l_law(k, off, fnv)
            }
            Step::Dimer(k, [x, y, z], good) => m.l_dimer(k, x, y, z, if good { h.lfn } else { h.lfn ^ 1 }),
            Step::Column(nz, side, rise, head) => m.l_column(nz, side, rise, head, h.fnv),
            Step::Bath(on, t0, tau) => {
                m.m_set_bath(on, t0, tau);
                0
            }
            Step::Hold(on) => {
                m.k_hold(on);
                0
            }
            Step::Steps(n) => {
                // the bench's steps take the constant DT5, and both laws hold it
                assert_eq!(m.dt5().to_bits(), DT5.to_bits(), "the bench's step is law 0's");
                m.k_steps(n)
            }
            Step::Advance(n) => {
                m.m_advance(n);
                0
            }
            Step::SetFrame(x, y, z, half) => {
                m.m_set_frame(x, y, z, half);
                0
            }
            Step::Frame => m.m_frame(1),
            Step::Init(scene) => m.m_init(scene, h.fnv1),
            Step::InitB(scene) => m.m_init_b(scene, if scene == 4 { 0 } else { h.fnv1 }),
            Step::InitM(scene) => m.m_init_m(scene, h.fnv1),
            Step::Write(at, w) => {
                let b = match w {
                    Word::I(x) => x.to_le_bytes().to_vec(),
                    Word::F(x) => x.to_le_bytes().to_vec(),
                    Word::Same(o) => m.const5()[o..o + 8].to_vec(),
                };
                let old = swap(&mut m, at, &b);
                kept.push((at, old));
                continue;
            }
            Step::Back => {
                while let Some((at, b)) = kept.pop() {
                    swap(&mut m, at, &b);
                }
                continue;
            }
            Step::AtFrame => {
                recs.pop();
                recs.push(record(&m, ret, true));
                continue;
            }
        };
        recs.push(record(&m, ret, false));
    }
    LRun { name: name.to_string(), recs, n: m.report().trans_steps - from }
}

/// A script of [`NAMES`].
pub fn run(name: &str, t: &Table5, l: &Table5l) -> LRun {
    run_steps(name, &script(name), t, l)
}

/// Every script, each on a thread of its own, in the order of [`NAMES`].
pub fn run_all(t: &Table5, l: &Table5l) -> Vec<LRun> {
    std::thread::scope(|s| {
        let runs: Vec<_> = NAMES.iter().map(|n| s.spawn(move || run(n, t, l))).collect();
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

/// `pins5l.json`'s text: the hashes, `N` of `frame1`, the dimers' names and six prints as the record prints them,
/// and the records of the scripts, a line each.
pub fn pins_json(t: &Table5, l: &Table5l, dimers: &[Dimer], runs: &[LRun]) -> String {
    let quoted = |v: &[&str]| v.iter().map(|x| format!("\"{x}\"")).collect::<Vec<_>>().join(",");
    let h = hashes(t, l);
    let n = runs.iter().find(|r| r.name == "frame1").expect("frame1 ran").n;
    let rows: Vec<String> = dimers
        .iter()
        .map(|d| {
            let p: Vec<&str> = d.prints.iter().map(|x| x.as_str()).collect();
            format!("[\"{}\",{}]", d.name, quoted(&p))
        })
        .collect();
    let scripts: Vec<String> = runs
        .iter()
        .map(|r| {
            let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
            format!("\"{}\":[\n{}]", r.name, r.recs.iter().map(rec).collect::<Vec<_>>().join(",\n"))
        })
        .collect();
    format!(
        "{{\n\"tier\":\"S5l\",\n\"brief\":\"engine/kernel/briefs/LAW.md\",\n\
         \"hashes\":{{\"fnv\":\"{}\",\"fnv1\":\"{}\",\"lf0\":\"{}\",\"lf1\":\"{}\",\"lfn\":\"{}\"}},\n\
         \"N\":{n},\n\"print_fields\":[\"node\",{}],\n\"prints\":[\n{}],\n\
         \"fields\":[{}],\n\"scripts\":{{\n{}\n}}\n}}\n",
        hex(h.fnv),
        hex(h.fnv1),
        hex(h.lf0),
        hex(h.lf1),
        hex(h.lfn),
        quoted(&PRINTS),
        rows.join(",\n"),
        quoted(&FIELDS),
        scripts.join(",\n")
    )
}
