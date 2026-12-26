//! S5z's scripts on what a third water adds (`engine/kernel/briefs/THIRD.md`, B8), run on the referee's
//! `water5::sum5` and `water5::fit5z`, and the records `examples/pin5z.rs` writes as `kernel/pins5z.json`.
//!
//! A script is a list of steps in the forms of `water5x`: a call of the module's export of that name, which leaves a
//! record, or a write of the gate's into the module's memory, whose name begins with `@`, which leaves none. The pins
//! carry the lists as `calls`, so the kernel's gate repeats them from the pins.

use crate::nucleus3::fnv_bytes;
use crate::water5::fit5z::{HEAD, NUMS, ROW, ROWS};
use crate::water5::law::{Table5l, LNODE5_BASE};
use crate::water5::poly5::{COL_POLY, POLY_ROW};
use crate::water5::sum5::{COL_SUM, LBANK5_BYTES, MATRIX, REC4, ZMAP5_BASE, ZROW5_BASE};
use crate::water5::{Mirror, Table5, CONST5_BASE, CONST5_BYTES, TERM5_OFF};
use crate::water5l::Cell;
use crate::water5x::{Arg, Reads, Step, BOND, BOX, BOX_BATH, WINDOW};
use crate::water5y;
use Arg::{F, H, I};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 5] = ["fit", "lay", "box", "back", "refuse"];

/// The triples before the last sixty of the first map (`fit`), and a count of triples that is odd.
pub const FIRST: i32 = 300;
pub const ODD: i32 = 241;
/// `lay` takes every fourth row of the map.
pub const EVERY: usize = 4;

/// A record's fields: S5y's twenty-nine, eight of this module, and the law's eight of a frame.
pub fn fields() -> Vec<&'static str> {
    let y = water5y::fields();
    let mine = ["z_hash", "z_refusals", "z_why", "z_energy", "z_kept(0)", "z_kept(1)", "z_digests", "z_forces"];
    [&y[..Y_CELLS], &mine[..], &y[Y_CELLS..]].concat()
}
/// S5y's fields that stand in every record.
pub const Y_CELLS: usize = water5y::X_CELLS + 4;

/// The boot image, the law's tables, S5x's map, S5y's and this tier's.
pub type Tables<'a> = (&'a Table5, &'a Table5l, &'a [u8], &'a [u8], &'a [u8]);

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

/// S5y's hashes that these scripts hand on.
const FROM_Y: [&str; 10] = ["fnv", "lf0", "lf1", "lf2", "lf3", "lfn", "lfn2", "lfn3", "fx", "fy"];

/// The map with an infinite coordinate, the first oxygen's x in row 0: a number that is a NaN, and no pivot.
fn broken(map: &[u8]) -> Vec<u8> {
    let mut b = map.to_vec();
    b[HEAD..HEAD + 8].copy_from_slice(&f64::INFINITY.to_le_bytes());
    b
}

/// The hashes, and the Mirror after its three fits.
pub fn hashes((t, l, xmap, ymap, map): Tables) -> (Hashes, Mirror) {
    let (y, _) = water5y::hashes((t, l, xmap, ymap));
    let upto = |n: i32| &map[..HEAD + ROW * n as usize];
    let n = rows(map);
    let mut m = Mirror::new_third(t, l, xmap, ymap, map);
    let fz = fnv_bytes(upto(n));
    let fits = (m.x_fit(y.get("fx")), m.y_fit(water5y::rows(ymap), y.get("fy")), m.z_fit(n, fz));
    assert_eq!(fits, (0, 0, 0), "the three fits stand, code {}", m.z_why());
    let mut h: Vec<(&str, u64)> = FROM_Y.iter().map(|&k| (k, y.get(k))).collect();
    let mut nodes = l.nodes.clone();
    nodes[4..8].copy_from_slice(&4i32.to_le_bytes());
    h.extend([
        ("lf4", fnv_bytes(&m.laws.bank[REC4..LBANK5_BYTES])),
        ("lfn4", fnv_bytes(&nodes)),
        ("fz", fz),
        ("fz300", fnv_bytes(upto(FIRST))),
        ("fz241", fnv_bytes(upto(ODD))),
        ("fzinf", fnv_bytes(&broken(upto(n)))),
    ]);
    (Hashes(h), m)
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
fn y_fit(n: i32) -> Step {
    reading(Reads::Digests, call("y_fit", &[I(n), H("fy", false)]))
}
fn z_fit(n: i32, h: &'static str) -> Step {
    reading(Reads::Digests, call("z_fit", &[I(n), H(h, false)]))
}
fn law(k: i32, off: i32, h: &'static str) -> Step {
    call("z_law", &[I(k), I(off), H(h, false)])
}
fn dimer(k: i32, h: &'static str) -> Step {
    reading(Reads::Forces, call("l_dimer", &[I(k), F(0.0), F(0.0), F(0.0), H(h, false)]))
}
fn lay(i: i32) -> Step {
    reading(Reads::Forces, call("z_lay", &[I(i)]))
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

/// The word of the dimers' table that names their law, and the first coordinate of the map.
const NODES_LAW: u32 = LNODE5_BASE + 4;
const FIRST_X: u32 = ZMAP5_BASE + HEAD as u32;

/// The steps of a script of B8 on the two maps.
pub fn script(name: &str, ymap: &[u8], map: &[u8]) -> Vec<Step> {
    let (ny, n) = (water5y::rows(ymap), rows(map));
    let mut v = vec![boot(), call("k_reset", &[])];
    if name != "refuse" {
        v.extend([x_fit(), y_fit(ny), z_fit(n, "fz")]);
    }
    match name {
        "fit" => {
            v.extend((0..64).map(|k| one("z_const", k)));
            v.extend((0..MATRIX as i32).map(|j| one("z_number", j)));
            for r in ["z_left", "z_doubt", "z_triple"] {
                v.extend((0..n).map(|i| one(r, i)));
            }
            v.push(z_fit(FIRST, "fz300"));
            v.extend((FIRST..n).map(|i| one("z_triple", i)));
            v.push(z_fit(FIRST, "fz300"));
            // an odd count: its last triple, and the next, which is a row of the map and none of the fit
            v.extend([z_fit(ODD, "fz241"), one("z_left", ODD - 1), one("z_left", ODD)]);
        }
        "lay" => {
            for off in [0, COL_SUM] {
                v.extend([boot(), law(4, off, "lf4")]);
                v.extend((0..n).step_by(EVERY).map(lay));
            }
        }
        "box" => {
            // S5y's calls under law 4: 0.4 ps in the bath, then 1.6 ps in which the window takes molecules in and
            // lets them out
            v.push(law(4, 0, "lf4"));
            v.extend(column(BOX, BOX_BATH));
            v.extend([one("k_steps", 64), one("k_steps", 96)]);
            v.push(call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)]));
            v.push(reading(Reads::Frame, call("m_set_frame", &WINDOW.map(F))));
            v.extend(std::iter::repeat_with(|| reading(Reads::Frame, one("m_frame", 4))).take(20));
        }
        "back" => {
            v.extend([wi(NODES_LAW, 4), law(4, 0, "lf4"), dimer(BOND, "lfn4"), lay(0), boot(), back(1)]);
            // S5y's own `back` past its opening, its laws laid by `z_law`
            v.extend([wi(NODES_LAW, 3), law(3, 0, "lf3"), dimer(BOND, "lfn3"), boot(), back(1)]);
            v.extend([wi(NODES_LAW, 2), law(2, 0, "lf2"), dimer(BOND, "lfn2"), boot(), back(1)]);
            v.extend([law(1, 0, "lf1"), dimer(BOND, "lfn"), boot(), law(0, 0, "lf0")]);
            v.extend(column((2, 22.0, 7.62, 30.0), (100.0, 0.05)));
            v.push(one("k_steps", 16));
            v.extend(std::iter::repeat_with(|| one("k_steps", 8)).take(3));
        }
        "refuse" => refuse(&mut v, ny, n),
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
fn refuse(v: &mut Vec<Step>, ny: i32, n: i32) {
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    let p = |k: u32| ZROW5_BASE + 16 + 8 * k;
    let seven = CONST5_BASE + (TERM5_OFF + 64 * POLY_ROW) as u32 + 16;
    let first = |h: &'static str| call("l_dimer", &[I(0), F(0.0), F(0.0), F(0.0), H(h, false)]);
    let readings = ["z_const", "z_number", "z_left", "z_doubt", "z_triple", "z_lay"];
    // 1. before `y_fit` there is no record 3; before a fit there is no reading and no record 4
    v.push(z_fit(n, "fz"));
    v.extend(readings.map(|r| one(r, 0)));
    v.extend([x_fit(), z_fit(n, "fz"), y_fit(ny), law(4, 0, "lf4")]);
    // 2. the hash, and too few and too many rows, which are read before the hash is
    v.push(call("z_fit", &[I(n), H("fz", true)]));
    v.extend([NUMS as i32, ROWS as i32 + 1, -1].map(|n| z_fit(n, "fz")));
    // 3. a map with an infinite coordinate: no pivot, before a fit stands and after, when every reading stands too
    v.extend([wf(FIRST_X, &[f64::INFINITY]), z_fit(n, "fzinf"), one("z_triple", 1), back(1)]);
    v.push(z_fit(n, "fz"));
    v.extend([wf(FIRST_X, &[f64::INFINITY]), z_fit(n, "fzinf"), back(1)]);
    v.extend(readings[..5].iter().map(|r| one(r, 1)));
    // 4. each reading at its last place and out of its range
    for (r, most) in readings[..5].iter().zip([64, MATRIX as i32, n, ROWS as i32, ROWS as i32]) {
        v.extend([most - 1, most, -1].map(|i| one(r, i)));
    }
    v.extend([one("z_lay", ROWS as i32), one("z_lay", -1)]);
    // 5. a mask past law 4's nine bits, and past law 3's eight
    v.extend([law(4, 512, "lf4"), law(4, -1, "lf4"), law(3, 256, "lf3")]);
    // 6. the law's own codes through `z_law`: the index, the hash, two columns law 4 has not
    v.extend([law(5, 0, "lf4"), call("z_law", &[I(4), I(0), H("lf4", true)])]);
    v.extend([law(4, 32, "lf4"), law(4, 2, "lf4")]);
    // 7. law 4 taken: the dimers of law 1, then their law's word, then a live scene
    v.extend([law(4, 0, "lf4"), first("lfn"), wi(NODES_LAW, 4), first("lfn4")]);
    v.extend([z_fit(n, "fz"), y_fit(ny), law(4, 0, "lf4"), boot()]);
    // 8. the rules of the row of kind 8: its amplitude, its rates, its start and its cut, on two molecules and on
    // three
    for (at, x) in [
        (p(0), 1.0e301),
        (p(1), 0.0),
        (p(2), 0.0),
        (p(3), 0.0),
        (p(4), -1.0),
        (p(5), 3.0),
        (p(5), 7.5),
        (p(0), nan),
        (p(1), nan),
        (p(2), nan),
        (p(3), nan),
        (p(4), nan),
        (p(5), nan),
        (seven, 1.0e301),
        (seven + 16, 0.0),
    ] {
        v.extend([wf(at, &[x]), first("lfn4"), one("z_lay", 0), back(1)]);
    }
    // 9. `y_law` lays law 3 and leaves the row of kind 8, which is refused there, and `z_law` takes it away
    v.extend([back(1), wi(NODES_LAW, 3)]);
    v.extend([call("y_law", &[I(3), I(0), H("lf3", false)]), first("lfn3"), law(3, 0, "lf3"), first("lfn3"), boot()]);
    // 10. law 4 without its third water, without the contact's function, and without both
    v.extend([back(1), wi(NODES_LAW, 4)]);
    for off in [COL_SUM, COL_POLY, COL_SUM + COL_POLY] {
        v.extend([law(4, off, "lf4"), lay(1), boot()]);
    }
    // 11. `y_fit` again takes record 4 out of reach until `z_fit` has run
    v.extend([y_fit(ny), law(4, 0, "lf4"), z_fit(n, "fz"), law(4, 0, "lf4"), lay(1)]);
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
    } else if within(ZROW5_BASE, m.sum.row.len()) {
        (at - ZROW5_BASE as usize, &mut m.sum.row)
    } else {
        assert!(within(ZMAP5_BASE, m.sum.map.len()), "the gate writes at 0x{at:x}");
        (at - ZMAP5_BASE as usize, &mut m.sum.map)
    };
    let old = region[o..o + n].to_vec();
    region[o..o + n].copy_from_slice(b);
    old
}

/// A script's records.
#[derive(Clone, Debug)]
pub struct ZRun {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
}

/// The record after a call, in the order of [`fields`].
pub fn record(m: &Mirror, ret: Cell, reads: Reads) -> Vec<Cell> {
    let mut r = water5y::record(m, ret, reads);
    let frame = r.split_off(Y_CELLS);
    let digests = if reads == Reads::Digests { m.z_digests().to_vec() } else { Vec::new() };
    let forces = if reads == Reads::Forces && m.m_n() == 3 {
        m.f5().iter().take(9).flatten().map(|x| x.to_bits()).collect()
    } else {
        Vec::new()
    };
    r.extend([
        Cell::Bits(m.z_hash()),
        Cell::Int(m.z_refusals() as i64),
        Cell::Int(m.z_why() as i64),
        Cell::Bits(m.z_energy().to_bits()),
        Cell::Int(m.z_kept(0) as i64),
        Cell::Int(m.z_kept(1) as i64),
        Cell::Row(digests),
        Cell::Row(forces),
    ]);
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
        "z_triple" => return real(m.z_triple(i(0))),
        "z_doubt" => return real(m.z_doubt(i(0))),
        "z_left" => return real(m.z_left(i(0))),
        "z_number" => return real(m.z_number(i(0))),
        "z_const" => return real(m.z_const(i(0))),
        "z_lay" => m.z_lay(i(0)),
        "z_fit" => m.z_fit(i(0), hash(1)),
        "z_law" => m.z_law(i(0), i(1), hash(2)),
        "y_fit" => m.y_fit(i(0), hash(1)),
        "y_law" => m.y_law(i(0), i(1), hash(2)),
        "x_fit" => m.x_fit(hash(0)),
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
pub fn run(name: &str, tables: Tables, h: &Hashes) -> ZRun {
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
    ZRun { name: name.to_string(), recs }
}

/// Every script, each on a thread of its own, in the order of [`NAMES`].
pub fn run_all(tables: Tables, h: &Hashes) -> Vec<ZRun> {
    std::thread::scope(|s| {
        let runs: Vec<_> = NAMES.iter().map(|n| s.spawn(move || run(n, tables, h))).collect();
        runs.into_iter().map(|r| r.join().expect("a script runs")).collect()
    })
}

// ------------------------------------------------------------------------------------------- the pins' text

fn hex(x: u64) -> String {
    format!("0x{x:016x}")
}

pub fn cell_json(c: &Cell) -> String {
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

pub fn step_json(s: &Step) -> String {
    let args = s.args.iter().map(arg_json).collect::<Vec<_>>().join(",");
    let reads = match s.reads {
        Reads::Plain => "",
        Reads::Digests => ",\"digests\"",
        Reads::Forces => ",\"forces\"",
        Reads::Frame => ",\"frame\"",
    };
    format!("[\"{}\",[{args}]{reads}]", s.name)
}

/// `pins5z.json`'s text, in the form of `pins5y.json`: the hashes, what the fit writes, the fields, the scripts'
/// steps, and their records, a line each. `m` is the Mirror after its three fits.
pub fn pins_json(h: &Hashes, m: &Mirror, ymap: &[u8], map: &[u8], runs: &[ZRun]) -> String {
    let bytes = |b: &[u8]| b.iter().map(|x| format!("{x:02x}")).collect::<String>();
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"{}\"", hex(*x))).collect();
    let quoted: Vec<String> = fields().iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let steps = |n: &str| script(n, ymap, map).iter().map(step_json).collect();
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, steps(n))).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5z\",\n\"brief\":\"engine/kernel/briefs/THIRD.md\",\n\"hashes\":{{{}}},\n\
         \"ztab5\":\"{}\",\n\"zcon5\":\"{}\",\n\"record4\":\"{}\",\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        bytes(&m.sum.tab),
        bytes(&m.sum.con),
        bytes(&m.laws.bank[REC4..LBANK5_BYTES]),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}
