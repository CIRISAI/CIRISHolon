//! S5y's scripts on the contact's function (`engine/kernel/briefs/GROWN.md`, B8), run on the referee's
//! `water5::poly5` and `water5::fit5y`, and the records `examples/pin5y.rs` writes as `kernel/pins5y.json`.
//!
//! A script is a list of steps in the forms of `water5x`: a call of the module's export of that name, which leaves a
//! record, or a write of the gate's into the module's memory, whose name begins with `@`, which leaves none. The pins
//! carry the lists as `calls`, so the kernel's gate repeats them from the pins.

use crate::nucleus3::fnv_bytes;
use crate::water5::fit5y::{self, HEAD, ROW, ROWS};
use crate::water5::law::{Table5l, DIMERS, LNODE5_BASE, LNODE_HEAD, LNODE_ROW};
use crate::water5::poly5::{COL_POLY, LBANK4_BYTES, POLY, POLY_ROW, REC3, YMAP5_BASE};
use crate::water5::{Mirror, Table5, CONST5_BASE, CONST5_BYTES, TERM5_OFF};
use crate::water5l::Cell;
use crate::water5x::{self, arc, shifts, turns, Arg, Reads, Step, BOND, BOX, BOX_BATH, TIE, WINDOW};
use Arg::{F, H, I};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 7] = ["fit", "nodes", "turn", "sweep", "box", "back", "refuse"];

/// The pairs before the last walks' (B8, `fit`), the rows of the trial's map before its last 120.
pub const FIRST: i32 = 336;
/// The pairs of `fit`'s last fit. The kernel's text takes them four and twelve at a time, and both 336 and the whole
/// map are multiples of twelve. This count leaves one over the fours and five over the twelves.
pub const ODD: i32 = 341;
/// `nodes` reads every fourth row of the map, 57 to a table of the dimers.
pub const EVERY: usize = 4;
pub const BATCH: usize = 57;
const _: () = assert!(BATCH <= DIMERS);

/// A record's fields: S5x's twenty-five, four of this module, and the law's eight of a frame.
pub fn fields() -> Vec<&'static str> {
    let x = water5x::fields();
    [&x[..X_CELLS], &["y_hash", "y_refusals", "y_why", "y_digests"], &x[X_CELLS..]].concat()
}
/// S5x's fields that stand in every record.
pub const X_CELLS: usize = water5x::LAW_CELLS + 6;

/// The boot image, the law's tables, S5x's map and this tier's.
pub type Tables<'a> = (&'a Table5, &'a Table5l, &'a [u8], &'a [u8]);

/// The rows a map's head lays.
pub fn rows(map: &[u8]) -> i32 {
    i32::from_le_bytes(map[..4].try_into().unwrap())
}

// ------------------------------------------------------------------------------------------- the hashes

/// The hashes the scripts hand the calls, each an FNV-1a 64 over the module's own bytes, by name.
#[derive(Clone, Debug)]
pub struct Hashes(pub Vec<(&'static str, u64)>);

impl Hashes {
    pub fn get(&self, name: &str) -> u64 {
        self.0.iter().find(|(n, _)| *n == name).unwrap_or_else(|| panic!("no hash {name}")).1
    }
}

/// The rows of the map that `nodes` reads, the dimers' tables that hold them, and those tables' names.
fn batches(map: &[u8]) -> Vec<(&'static str, Vec<usize>)> {
    let every: Vec<usize> = (0..rows(map) as usize).step_by(EVERY).collect();
    let names = ["lfna", "lfnb", "lfnc", "lfnd", "lfne"];
    every.chunks(BATCH).map(|v| v.to_vec()).enumerate().map(|(i, v)| (names[i], v)).collect()
}

/// The dimers' table with a law's word and rows written over its own, from row `at` on.
fn nodes(l: &Table5l, law: i32, over: &[(usize, Vec<f64>)]) -> Vec<u8> {
    let mut b = l.nodes.clone();
    b[4..8].copy_from_slice(&law.to_le_bytes());
    for (k, x) in over {
        for (i, x) in x.iter().enumerate() {
            b[LNODE_HEAD + LNODE_ROW * k + 8 * i..][..8].copy_from_slice(&x.to_le_bytes());
        }
    }
    b
}

/// The map with an infinite coordinate, the donor's oxygen's x in row 0: a cosine that is a NaN, and no pivot.
fn broken(map: &[u8]) -> Vec<u8> {
    let mut b = map.to_vec();
    b[HEAD..HEAD + 8].copy_from_slice(&f64::INFINITY.to_le_bytes());
    b
}

/// The hashes, and the Mirror after its two fits.
pub fn hashes((t, l, xmap, map): Tables) -> (Hashes, Mirror) {
    let (x, _) = water5x::hashes(t, l, xmap);
    let (n, first) = (rows(map), HEAD + ROW * FIRST as usize);
    let mut m = Mirror::new_grown(t, l, xmap, map);
    let fy = fnv_bytes(&map[..HEAD + ROW * n as usize]);
    assert_eq!((m.x_fit(x.fx), m.y_fit(n, fy)), (0, 0), "the two fits stand, code {}", m.y_why());
    let mut h: Vec<(&str, u64)> = x.named().into_iter().filter(|(n, _)| !["lfnt", "fx0"].contains(n)).collect();
    h.extend([
        ("lf3", fnv_bytes(&m.laws.bank[REC3..LBANK4_BYTES])),
        ("lfn3", fnv_bytes(&nodes(l, 3, &[]))),
        ("lfnt3", fnv_bytes(&nodes(l, 3, &[(BOND as usize, TIE.to_vec())]))),
        ("fy", fy),
        ("fy336", fnv_bytes(&map[..first])),
        ("fy341", fnv_bytes(&map[..HEAD + ROW * ODD as usize])),
        ("fyinf", fnv_bytes(&broken(&map[..HEAD + ROW * n as usize]))),
    ]);
    for (name, v) in batches(map) {
        let over: Vec<(usize, Vec<f64>)> = v.iter().enumerate().map(|(k, &i)| (k, places(map, i))).collect();
        h.push((name, fnv_bytes(&nodes(l, 3, &over))));
    }
    (Hashes(h), m)
}

/// The eighteen coordinates of a row of the map.
fn places(map: &[u8], i: usize) -> Vec<f64> {
    fit5y::row(map, i)[..18].to_vec()
}

// ------------------------------------------------------------------------------------------- the steps

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn reading(reads: Reads, s: Step) -> Step {
    Step { reads, ..s }
}
fn x_fit() -> Step {
    reading(Reads::Digests, call("x_fit", &[H("fx", false)]))
}
fn y_fit(n: i32, h: &'static str) -> Step {
    reading(Reads::Digests, call("y_fit", &[I(n), H(h, false)]))
}
fn law(k: i32, off: i32, h: &'static str) -> Step {
    call("y_law", &[I(k), I(off), H(h, false)])
}
fn dimer(k: i32, [x, y, z]: [f64; 3], h: &'static str) -> Step {
    reading(Reads::Forces, call("l_dimer", &[I(k), F(x), F(y), F(z), H(h, false)]))
}
fn one(name: &'static str, i: i32) -> Step {
    call(name, &[I(i)])
}
fn boot() -> Step {
    call("m_boot", &[])
}
/// The gate's write of i32 or f64 words at an address, and the last `n` writes taken back, the last first.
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

const ZERO: [f64; 3] = [0.0; 3];
/// The word of the dimers' table that names their law, and the first place of its row `k`.
const NODES_LAW: u32 = LNODE5_BASE + 4;
fn node(k: usize) -> u32 {
    LNODE5_BASE + (LNODE_HEAD + LNODE_ROW * k) as u32
}

/// The steps of a script of B8 on a map.
pub fn script(name: &str, map: &[u8]) -> Vec<Step> {
    let n = rows(map);
    let mut v = vec![boot(), call("k_reset", &[])];
    if name != "refuse" {
        v.extend([x_fit(), y_fit(n, "fy")]);
    }
    match name {
        "fit" => {
            v.extend((0..64).map(|k| one("y_const", k)));
            v.extend((0..136).map(|j| one("y_number", j)));
            for r in ["y_left", "y_doubt", "y_pair"] {
                v.extend((0..n).map(|i| one(r, i)));
            }
            v.push(y_fit(FIRST, "fy336"));
            v.extend((FIRST..n).map(|i| one("y_pair", i)));
            v.push(y_fit(FIRST, "fy336"));
            // its last pair, and the next, which is a row of the map and none of the fit
            v.extend([y_fit(ODD, "fy341"), one("y_left", ODD - 1), one("y_left", ODD)]);
        }
        "nodes" => {
            v.push(wi(NODES_LAW, 3));
            for (h, rows) in batches(map) {
                v.extend(rows.iter().enumerate().map(|(k, &i)| wf(node(k), &places(map, i))));
                for off in [0, COL_POLY] {
                    v.extend([boot(), law(3, off, "lf3")]);
                    v.extend((0..rows.len()).map(|k| dimer(k as i32, ZERO, h)));
                }
                v.push(back(rows.len() as i32));
            }
        }
        "turn" => {
            v.extend([wi(NODES_LAW, 3), law(3, 0, "lf3")]);
            v.extend(turns().into_iter().map(|t| dimer(BOND, arc(t), "lfn3")));
            v.extend([wf(node(BOND as usize), &TIE), boot(), law(3, 0, "lf3"), dimer(BOND, ZERO, "lfnt3")]);
        }
        "sweep" => {
            v.push(wi(NODES_LAW, 3));
            for off in [0, COL_POLY] {
                v.extend([boot(), law(3, off, "lf3")]);
                v.extend(shifts().into_iter().map(|z| dimer(BOND, [0.0, 0.0, z], "lfn3")));
            }
        }
        "box" => {
            // S5x's calls at law 3's step: 0.4 ps in the bath, then 1.6 ps in which the window takes molecules in and
            // lets them out
            v.push(law(3, 0, "lf3"));
            v.extend(column(BOX, BOX_BATH));
            v.extend([one("k_steps", 64), one("k_steps", 96)]);
            v.push(call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)]));
            v.push(reading(Reads::Frame, call("m_set_frame", &WINDOW.map(F))));
            v.extend(std::iter::repeat_with(|| reading(Reads::Frame, one("m_frame", 4))).take(20));
        }
        "back" => {
            v.extend([wi(NODES_LAW, 3), law(3, 0, "lf3"), dimer(BOND, ZERO, "lfn3"), boot(), back(1)]);
            // S5x's own `back` past its opening, its laws laid by `y_law`
            v.extend([wi(NODES_LAW, 2), law(2, 0, "lf2"), dimer(BOND, ZERO, "lfn2"), boot(), back(1)]);
            v.extend([law(1, 0, "lf1"), dimer(BOND, ZERO, "lfn"), boot(), law(0, 0, "lf0")]);
            v.extend(column((2, 22.0, 7.62, 30.0), (100.0, 0.05)));
            v.push(one("k_steps", 16));
            v.extend(std::iter::repeat_with(|| one("k_steps", 8)).take(3));
        }
        "refuse" => refuse(&mut v, n),
        _ => panic!("no script {name}"),
    }
    v
}

/// The bench's column, its bath on, its drift held.
fn column((nz, side, rise, head): (i32, f64, f64, f64), (t, tau): (f64, f64)) -> [Step; 3] {
    [
        call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]),
        call("m_set_bath", &[I(1), F(t), F(tau)]),
        one("k_hold", 1),
    ]
}

/// `refuse` past its opening two.
fn refuse(v: &mut Vec<Step>, n: i32) {
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    let row = |r: usize| CONST5_BASE + (TERM5_OFF + 64 * r) as u32;
    let p = |k: u32| row(POLY_ROW) + 16 + 8 * k;
    let first = |h: &'static str| call("l_dimer", &[I(0), F(0.0), F(0.0), F(0.0), H(h, false)]);
    let readings = ["y_const", "y_number", "y_left", "y_doubt", "y_pair"];
    // 1. before `x_fit` there are no walls; before a fit there is no reading and no record 3
    v.push(y_fit(n, "fy"));
    v.extend(readings.map(|r| one(r, 0)));
    v.extend([x_fit(), law(3, 0, "lf3")]);
    // 2. the hash, and too few and too many rows, which are read before the hash is
    v.push(call("y_fit", &[I(n), H("fy", true)]));
    v.extend([136, ROWS as i32 + 1, -1].map(|n| y_fit(n, "fy")));
    // 3. a map with an infinite coordinate: no pivot, before a fit stands and after, when every reading stands too
    v.extend([wf(YMAP5_BASE + HEAD as u32, &[f64::INFINITY]), y_fit(n, "fyinf"), one("y_pair", 1), back(1)]);
    v.push(y_fit(n, "fy"));
    v.extend([wf(YMAP5_BASE + HEAD as u32, &[f64::INFINITY]), y_fit(n, "fyinf"), back(1)]);
    v.extend(readings.map(|r| one(r, 1)));
    // 4. each reading at its last place and out of its range
    for (r, most) in readings.into_iter().zip([64, 136, n, ROWS as i32, ROWS as i32]) {
        v.extend([most - 1, most, -1].map(|i| one(r, i)));
    }
    // 5. a mask past law 3's eight bits, and past `x_law`'s nine
    v.extend([law(3, 256, "lf3"), law(3, -1, "lf3"), law(2, 512, "lf2")]);
    // 6. the law's own codes through `y_law`: the index, the hash, two columns law 3 has not
    v.extend([law(4, 0, "lf3"), call("y_law", &[I(3), I(0), H("lf3", true)]), law(3, 32, "lf3"), law(3, 2, "lf3")]);
    // 7. law 3 taken: the dimers of law 1, then their law's word, then a live scene
    v.extend([law(3, 0, "lf3"), first("lfn"), wi(NODES_LAW, 3), first("lfn3")]);
    v.extend([y_fit(n, "fy"), x_fit(), law(3, 0, "lf3"), boot()]);
    // 8. the rules of the row of kind 7: its place, its amplitude, its rates, its start and its cut
    for w in [
        wi(row(4), POLY),
        wf(p(0), &[1.0e301]),
        wf(p(1), &[0.0]),
        wf(p(2), &[0.0]),
        wf(p(4), &[-1.0]),
        wf(p(5), &[3.0]),
        wf(p(5), &[7.5]),
        wf(p(0), &[nan]),
        wf(p(1), &[nan]),
        wf(p(2), &[nan]),
        wf(p(4), &[nan]),
        wf(p(5), &[nan]),
    ] {
        v.extend([w, first("lfn3"), back(1)]);
    }
    // 9. `x_law` lays kind 6 under law 3, which is refused, and `y_law` lays kind 7 in its place
    v.extend([call("x_law", &[I(3), I(0), H("lf3", false)]), first("lfn3"), law(3, 0, "lf3"), first("lfn3"), boot()]);
    // 10. `l_law` leaves row 7 as it is: a row of kind 7 under law 2 is refused, and `y_law` lays law 2's own
    v.extend([back(1), wi(NODES_LAW, 2), call("l_law", &[I(2), I(0), H("lf2", false)]), first("lfn2")]);
    v.extend([law(2, 0, "lf2"), first("lfn2"), boot(), back(1)]);
    // 11. `x_fit` again takes record 3 out of reach until `y_fit` has run
    v.extend([x_fit(), law(3, 0, "lf3"), y_fit(n, "fy"), law(3, 0, "lf3")]);
}

// ------------------------------------------------------------------------------------------- the runs

/// The memory the gate writes into, by the module's addresses, and the bytes it found there.
fn swap(m: &mut Mirror, at: u32, b: &[u8]) -> Vec<u8> {
    let (at, n) = (at as usize, b.len());
    let within = |base: u32, bytes: usize| at >= base as usize && at + n <= base as usize + bytes;
    if within(CONST5_BASE, CONST5_BYTES) {
        let o = at - CONST5_BASE as usize;
        let old = m.const5()[o..o + n].to_vec();
        m.write_const5(o, b);
        return old;
    }
    let (o, region) = if within(LNODE5_BASE, m.laws.nodes.len()) {
        (at - LNODE5_BASE as usize, &mut m.laws.nodes)
    } else {
        assert!(within(YMAP5_BASE, m.poly.map.len()), "the gate writes at 0x{at:x}");
        (at - YMAP5_BASE as usize, &mut m.poly.map)
    };
    let old = region[o..o + n].to_vec();
    region[o..o + n].copy_from_slice(b);
    old
}

/// A script's records.
#[derive(Clone, Debug)]
pub struct YRun {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
}

/// The record after a call, in the order of [`fields`].
pub fn record(m: &Mirror, ret: Cell, reads: Reads) -> Vec<Cell> {
    let mut r = water5x::record(m, ret, reads);
    let frame = r.split_off(X_CELLS);
    let digests = if reads == Reads::Digests { m.y_digests().to_vec() } else { Vec::new() };
    r.extend([Cell::Bits(m.y_hash()), Cell::Int(m.y_refusals() as i64), Cell::Int(m.y_why() as i64)]);
    r.push(Cell::Row(digests));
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
        "y_pair" => return real(m.y_pair(i(0))),
        "y_doubt" => return real(m.y_doubt(i(0))),
        "y_left" => return real(m.y_left(i(0))),
        "y_number" => return real(m.y_number(i(0))),
        "y_const" => return real(m.y_const(i(0))),
        "y_fit" => m.y_fit(i(0), hash(1)),
        "y_law" => m.y_law(i(0), i(1), hash(2)),
        "x_fit" => m.x_fit(hash(0)),
        "x_law" => m.x_law(i(0), i(1), hash(2)),
        "l_law" => m.l_law(i(0), i(1), hash(2)),
        "l_dimer" => m.l_dimer(i(0), f(1), f(2), f(3), hash(4)),
        "m_boot" => nothing(m.m_boot()),
        "k_reset" => nothing(m.k_reset()),
        "k_column" => m.k_column(i(0), f(1), f(2), f(3), hash(4)),
        "m_set_bath" => nothing(m.m_set_bath(i(0), f(1), f(2))),
        "k_hold" => nothing(m.k_hold(i(0))),
        "k_steps" => m.k_steps(i(0)),
        "m_set_frame" => nothing(m.m_set_frame(f(0), f(1), f(2), f(3))),
        "m_frame" => m.m_frame(i(0)),
        other => panic!("no export {other}"),
    };
    Cell::Int(ret as i64)
}

/// A script of [`NAMES`] on a new instance of this tier's module.
pub fn run(name: &str, tables: Tables, h: &Hashes) -> YRun {
    let (t, l, xmap, map) = tables;
    let mut m = Mirror::new_grown(t, l, xmap, map);
    let mut kept: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut recs = Vec::new();
    for s in script(name, map) {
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
    YRun { name: name.to_string(), recs }
}

/// Every script, each on a thread of its own, in the order of [`NAMES`].
pub fn run_all(tables: Tables, h: &Hashes) -> Vec<YRun> {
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

/// `pins5y.json`'s text: the hashes, what the fit writes, the fields, the scripts' steps, and their records, a line
/// each. `m` is the Mirror after its two fits.
pub fn pins_json(h: &Hashes, m: &Mirror, map: &[u8], runs: &[YRun]) -> String {
    let bytes = |b: &[u8]| b.iter().map(|x| format!("{x:02x}")).collect::<String>();
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"{}\"", hex(*x))).collect();
    let quoted: Vec<String> = fields().iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n, map).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5y\",\n\"brief\":\"engine/kernel/briefs/GROWN.md\",\n\"hashes\":{{{}}},\n\
         \"ytab5\":\"{}\",\n\"ycon5\":\"{}\",\n\"record3\":\"{}\",\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        bytes(&m.poly.tab),
        bytes(&m.poly.con),
        bytes(&m.laws.bank[REC3..LBANK4_BYTES]),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}
