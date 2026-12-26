//! S5x's scripts on the crossing (`engine/kernel/briefs/CROSSING.md`, B9), run on the referee's `water5::cross`, and
//! the records `examples/pin5x.rs` writes as `kernel/pins5x.json`.
//!
//! A script is a list of steps, a name and its arguments each. A step is a call of the module's export of that name,
//! which leaves a record, or a write of the gate's into the module's memory, whose name begins with `@`, which leaves
//! none. The pins carry the lists as `calls`, so the kernel's gate repeats them from the pins.

use crate::nucleus3::fnv_bytes;
use crate::water5::bench::ice_table;
use crate::water5::cross::{COL_CROSS, CROSS_ROW, LBANK3_BYTES, OFF_ARGMIN, REC2, XMAP5_BASE, XMAP_HEAD, XMAP_ROW};
use crate::water5::law::{Table5l, LNODE5_BASE, LNODE_HEAD, LNODE_ROW};
use crate::water5::{Mirror, Table5, CONST5_BASE, CONST5_BYTES, TERM5_OFF};
use crate::water5l::{self, Cell};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 7] = ["fit", "nodes", "turn", "sweep", "box", "back", "refuse"];

/// A record's fields: the law's nineteen, six of this module, and the law's eight of a frame, which stand in the
/// records of a frame alone. `digests` and `forces` are empty where a step does not read them.
pub fn fields() -> Vec<&'static str> {
    let l = water5l::FIELDS;
    let mine = ["x_hash", "x_refusals", "x_why", "m_mom_bound", "digests", "forces"];
    [&l[..LAW_CELLS], &mine[..], &l[LAW_CELLS..]].concat()
}
/// The law's fields that stand in every record.
pub const LAW_CELLS: usize = 19;

// ------------------------------------------------------------------------------------------- the hashes

/// The hashes the scripts hand the calls, each an FNV-1a 64 over the module's own bytes.
#[derive(Clone, Copy, Debug)]
pub struct Hashes {
    /// The bench's ice table.
    pub fnv: u64,
    /// The bank's three records, the third as the fit writes it.
    pub lf0: u64,
    pub lf1: u64,
    pub lf2: u64,
    /// The dimers: at the boot, with the law's word 2, and with `turn`'s tie in row 5 too.
    pub lfn: u64,
    pub lfn2: u64,
    pub lfnt: u64,
    /// The map: at the boot, and with its 64 fitted rows zero.
    pub fx: u64,
    pub fx0: u64,
}

impl Hashes {
    pub fn named(&self) -> [(&'static str, u64); 9] {
        [
            ("fnv", self.fnv),
            ("lf0", self.lf0),
            ("lf1", self.lf1),
            ("lf2", self.lf2),
            ("lfn", self.lfn),
            ("lfn2", self.lfn2),
            ("lfnt", self.lfnt),
            ("fx", self.fx),
            ("fx0", self.fx0),
        ]
    }
    fn get(&self, name: &str) -> u64 {
        self.named().iter().find(|(n, _)| *n == name).unwrap_or_else(|| panic!("no hash {name}")).1
    }
}

/// The hashes, and the Mirror after its fit.
pub fn hashes(t: &Table5, l: &Table5l, map: &[u8]) -> (Hashes, Mirror) {
    let mut m = Mirror::new_cross(t, l, map);
    let fx = fnv_bytes(map);
    assert_eq!(m.x_fit(fx), 0, "the map is fitted");
    let mut nodes = l.nodes.clone();
    nodes[4..8].copy_from_slice(&2i32.to_le_bytes());
    let lfn2 = fnv_bytes(&nodes);
    for (i, x) in TIE.iter().enumerate() {
        nodes[TIE_AT + 8 * i..][..8].copy_from_slice(&x.to_le_bytes());
    }
    let mut empty = map.to_vec();
    empty[XMAP_HEAD..][..FITTED_BYTES].fill(0);
    let h = Hashes {
        fnv: fnv_bytes(ice_table()),
        lf0: fnv_bytes(l.record(0)),
        lf1: fnv_bytes(l.record(1)),
        lf2: fnv_bytes(&m.laws.bank[REC2..LBANK3_BYTES]),
        lfn: fnv_bytes(&l.nodes),
        lfn2,
        lfnt: fnv_bytes(&nodes),
        fx,
        fx0: fnv_bytes(&empty),
    };
    (h, m)
}

// ------------------------------------------------------------------------------------------- the steps

/// An argument: an i32, an f64, or a hash by its name, with its lowest bit turned where the flag says so.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Arg {
    I(i32),
    F(f64),
    H(&'static str, bool),
}

/// What a step's record reads past the fields of every record.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Reads {
    Plain,
    /// The fit's five digests.
    Digests,
    /// The forces on the six sites of a pair.
    Forces,
    /// S5's reads at a frame.
    Frame,
}

#[derive(Clone, Debug, PartialEq)]
pub struct Step {
    pub name: &'static str,
    pub args: Vec<Arg>,
    pub reads: Reads,
}

use Arg::{F, H, I};

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn reading(reads: Reads, s: Step) -> Step {
    Step { reads, ..s }
}
fn fit() -> Step {
    reading(Reads::Digests, call("x_fit", &[H("fx", false)]))
}
fn law(k: i32, off: i32, h: &'static str) -> Step {
    call("x_law", &[I(k), I(off), H(h, false)])
}
fn dimer(k: i32, [x, y, z]: [f64; 3], h: &'static str) -> Step {
    reading(Reads::Forces, call("l_dimer", &[I(k), F(x), F(y), F(z), H(h, false)]))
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
/// The word of the dimers' table that names their law.
const NODES_LAW: u32 = LNODE5_BASE + 4;
/// The dimer that `turn` and `sweep` move, `linear_R2.9`, and its O-O distance (Å).
pub const BOND: i32 = 5;
pub const BOND_R: f64 = 2.9;
/// The map's fitted rows.
const FITTED_BYTES: usize = 64 * XMAP_ROW;
/// The tie by bits: the six sites (bohr) that `turn` writes over the bond's row. The donor's two hydrogens mirror
/// each other across the y, z plane, in which the acceptor's oxygen stands, and the acceptor's own hydrogens do not.
pub const TIE: [f64; 18] =
    [0.0, 0.0, 0.0, 1.5, 0.0, 1.25, -1.5, 0.0, 1.25, 0.0, 0.0, 5.5, 1.25, 0.5, 6.75, -0.5, 1.5, 6.25];
const TIE_AT: usize = LNODE_HEAD + LNODE_ROW * BOND as usize;

/// `nodes`' masks: all seven columns and the crossing alone, each by the blend and by the shortest contact.
pub const MASKS: [i32; 4] = [0, OFF_ARGMIN, 125, 125 + OFF_ARGMIN];

/// `turn`'s places on its arc, `t` the tangent of half the angle from the donor's first arm: the tie stands near
/// 0.4492, 81 places lie 0.001 apart about it and eight more 0.01 apart at each end.
pub fn turns() -> Vec<f64> {
    let far = |s: i32| (0..8).map(move |i| s * (50 + 10 * i));
    let mut v: Vec<i32> = far(-1).chain(-40..=40).chain(far(1)).collect();
    v.sort();
    v.into_iter().map(|i| 0.4492 + ((i as f64) * 0.001)).collect()
}

/// The acceptor's shift that carries its oxygen to `t` on the arc about the donor's oxygen (Å).
pub fn arc(t: f64) -> [f64; 3] {
    let n = 1.0 + (t * t);
    [BOND_R * ((2.0 * t) / n), 0.0, BOND_R * (((1.0 - (t * t)) / n) - 1.0)]
}

/// `sweep`'s shifts along z (Å): O-O from 2.2125 to 8.025 by a sixteenth.
pub fn shifts() -> Vec<f64> {
    (0..94).map(|i| ((i - 11) as f64) / 16.0).collect()
}

/// The steps of a script of B9.
pub fn script(name: &str) -> Vec<Step> {
    let mut v = vec![boot(), call("k_reset", &[])];
    if name != "refuse" {
        v.push(fit());
    }
    match name {
        "fit" => {
            let pairs = || (0..65).map(|k| call("x_pair", &[I(k)]));
            v.extend(pairs());
            v.push(law(2, OFF_ARGMIN, "lf2"));
            v.extend(pairs());
            v.push(fit());
        }
        "nodes" => {
            v.push(wi(NODES_LAW, 2));
            for off in MASKS {
                v.extend([boot(), law(2, off, "lf2")]);
                v.extend((0..65).map(|k| dimer(k, ZERO, "lfn2")));
            }
        }
        "turn" => {
            v.push(wi(NODES_LAW, 2));
            for off in [0, OFF_ARGMIN] {
                v.extend([boot(), law(2, off, "lf2")]);
                v.extend(turns().into_iter().map(|t| dimer(BOND, arc(t), "lfn2")));
            }
            v.push(wf(LNODE5_BASE + TIE_AT as u32, &TIE));
            for off in [0, OFF_ARGMIN] {
                v.extend([boot(), law(2, off, "lf2"), dimer(BOND, ZERO, "lfnt")]);
            }
        }
        "sweep" => {
            v.push(wi(NODES_LAW, 2));
            for off in [0, COL_CROSS] {
                v.extend([boot(), law(2, off, "lf2")]);
                v.extend(shifts().into_iter().map(|z| dimer(BOND, [0.0, 0.0, z], "lfn2")));
            }
        }
        "box" => {
            v.push(law(2, 0, "lf2"));
            v.extend(column(BOX, BOX_BATH));
            // 0.1 ps in the bath and 0.4 after it, at law 2's step: the window then takes molecules in and out
            v.extend([call("k_steps", &[I(64)]), call("k_steps", &[I(96)])]);
            v.push(call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)]));
            v.push(reading(Reads::Frame, call("m_set_frame", &WINDOW.map(F))));
            v.extend(std::iter::repeat_with(|| reading(Reads::Frame, call("m_frame", &[I(4)]))).take(20));
        }
        "back" => {
            v.extend([wi(NODES_LAW, 2), law(2, 0, "lf2"), dimer(BOND, ZERO, "lfn2"), boot(), back(1)]);
            v.extend([law(1, 0, "lf1"), dimer(BOND, ZERO, "lfn"), boot(), law(0, 0, "lf0")]);
            // the law's own script `law0` from here on
            v.extend(column((2, 22.0, 7.62, 30.0), (100.0, 0.05)));
            v.push(call("k_steps", &[I(16)]));
            v.extend(std::iter::repeat_with(|| call("k_steps", &[I(8)])).take(3));
        }
        "refuse" => refuse(&mut v),
        _ => panic!("no script {name}"),
    }
    v
}

/// `box`: the column (cells of 120 molecules, side, rise and head in Å), its bath (K, ps) and its window (Å).
pub const BOX: (i32, f64, f64, f64) = (1, 29.5, 10.22, 30.0);
pub const BOX_BATH: (f64, f64) = (300.0, 0.05);
pub const WINDOW: [f64; 4] = [14.75, 14.75, 5.11, 6.0];

/// The bench's column, its bath on, its drift held.
fn column((nz, side, rise, head): (i32, f64, f64, f64), (t, tau): (f64, f64)) -> [Step; 3] {
    [
        call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]),
        call("m_set_bath", &[I(1), F(t), F(tau)]),
        call("k_hold", &[I(1)]),
    ]
}

/// `refuse` past its opening two.
fn refuse(v: &mut Vec<Step>) {
    let nan = f64::from_bits(0x7ff8_0000_0000_0000);
    let row = |r: usize| CONST5_BASE + (TERM5_OFF + 64 * r) as u32;
    let p = |k: u32| row(CROSS_ROW) + 16 + 8 * k;
    let first = |h: &'static str| call("l_dimer", &[I(0), F(0.0), F(0.0), F(0.0), H(h, false)]);
    let pair = |k: i32| call("x_pair", &[I(k)]);
    // 1. before a fit there is no record 2 and no pair's crossing
    v.extend([law(2, 0, "lf2"), pair(0)]);
    // 2. the map's hash, and a map whose 64 fitted rows are zero, on which the table's box has no width
    v.push(call("x_fit", &[H("fx", true)]));
    v.push(call("@zero", &[I((XMAP5_BASE as usize + XMAP_HEAD) as i32), I(FITTED_BYTES as i32)]));
    v.extend([reading(Reads::Digests, call("x_fit", &[H("fx0", false)])), back(1)]);
    // 3. a mask past the nine bits
    v.extend([law(1, 512, "lf1"), law(1, -1, "lf1")]);
    // 4. the fit, and a row that is no pair's
    v.extend([fit(), pair(65), pair(-1)]);
    // 5. the law's own codes through `x_law`: the index, the hash, the mask
    v.extend([law(3, 0, "lf2"), call("x_law", &[I(2), I(0), H("lf2", true)]), law(2, 2, "lf2")]);
    // 6. law 2 taken: the dimers of law 1, then their law's word, then a live scene
    v.extend([law(2, 0, "lf2"), first("lfn"), wi(NODES_LAW, 2), first("lfn2")]);
    v.extend([fit(), law(2, 0, "lf2"), boot()]);
    // 7. the rules of the row of kind 6: its place, its amplitude, its rates, its start and its cut
    for w in [
        wi(row(4), 6),
        wf(p(0), &[1.0e301]),
        wf(p(1), &[0.0]),
        wf(p(2), &[0.0]),
        wf(p(3), &[-1.0]),
        wf(p(4), &[-1.0]),
        wf(p(5), &[4.0]),
        wf(p(5), &[7.5]),
        wf(p(0), &[nan]),
        wf(p(1), &[nan]),
        wf(p(2), &[nan]),
        wf(p(3), &[nan]),
        wf(p(4), &[nan]),
        wf(p(5), &[nan]),
    ] {
        v.extend([w, first("lfn2"), back(1)]);
    }
    // 8. `l_law` leaves row 7 as it is: a row of kind 6 under law 1 is refused, and `x_law` takes it away
    v.extend([call("l_law", &[I(1), I(0), H("lf1", false)]), back(1), first("lfn")]);
    v.extend([law(1, 0, "lf1"), first("lfn")]);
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
        assert!(within(XMAP5_BASE, m.cross.map.len()), "the gate writes at 0x{at:x}");
        (at - XMAP5_BASE as usize, &mut m.cross.map)
    };
    let old = region[o..o + n].to_vec();
    region[o..o + n].copy_from_slice(b);
    old
}

/// A script's records.
#[derive(Clone, Debug)]
pub struct XRun {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
}

/// The record after a call, in the order of [`fields`].
pub fn record(m: &Mirror, ret: Cell, reads: Reads) -> Vec<Cell> {
    let mut r = water5l::record(m, 0, reads == Reads::Frame);
    r[0] = ret;
    let frame = r.split_off(LAW_CELLS);
    let row = |on: bool, v: Vec<u64>| Cell::Row(if on { v } else { Vec::new() });
    let forces = m.f5().iter().flatten().take(18).map(|x| x.to_bits()).collect();
    r.extend([
        Cell::Bits(m.x_hash()),
        Cell::Int(m.x_refusals() as i64),
        Cell::Int(m.x_why() as i64),
        Cell::Bits(m.m_mom_bound().to_bits()),
        row(reads == Reads::Digests, m.x_digests().to_vec()),
        row(reads == Reads::Forces, forces),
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
    let ret = match s.name {
        "m_boot" => nothing(m.m_boot()),
        "k_reset" => nothing(m.k_reset()),
        "x_fit" => m.x_fit(hash(0)),
        "x_law" => m.x_law(i(0), i(1), hash(2)),
        "l_law" => m.l_law(i(0), i(1), hash(2)),
        "x_pair" => return Cell::Bits(m.x_pair(i(0)).to_bits()),
        "l_dimer" => m.l_dimer(i(0), f(1), f(2), f(3), hash(4)),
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

/// The steps on a new instance of the crossing's module; `after` reads the Mirror after each call's record.
pub fn run_steps(
    name: &str,
    steps: &[Step],
    (t, l, map): (&Table5, &Table5l, &[u8]),
    h: &Hashes,
    mut after: impl FnMut(&Mirror),
) -> XRun {
    let mut m = Mirror::new_cross(t, l, map);
    let mut kept: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut recs = Vec::with_capacity(steps.len());
    for s in steps {
        if let Some(write) = s.name.strip_prefix('@') {
            let at = |k: usize| match s.args[k] {
                I(x) => x as u32,
                _ => panic!("{} takes an i32 at {k}", s.name),
            };
            let word = |a: &Arg| match *a {
                I(x) => x.to_le_bytes().to_vec(),
                F(x) => x.to_le_bytes().to_vec(),
                H(..) => panic!("a write takes no hash"),
            };
            match write {
                "i32" | "f64" => {
                    let b: Vec<u8> = s.args[1..].iter().flat_map(word).collect();
                    let old = swap(&mut m, at(0), &b);
                    kept.push((at(0), old));
                }
                "zero" => {
                    let old = swap(&mut m, at(0), &vec![0; at(1) as usize]);
                    kept.push((at(0), old));
                }
                "back" => {
                    for _ in 0..at(0) {
                        let (at, b) = kept.pop().expect("a write to take back");
                        swap(&mut m, at, &b);
                    }
                }
                other => panic!("no write @{other}"),
            }
            continue;
        }
        let ret = export(&mut m, h, s);
        recs.push(record(&m, ret, s.reads));
        after(&m);
    }
    XRun { name: name.to_string(), recs }
}

/// A script of [`NAMES`].
pub fn run(name: &str, tables: (&Table5, &Table5l, &[u8]), h: &Hashes) -> XRun {
    run_steps(name, &script(name), tables, h, |_| ())
}

/// Every script, each on a thread of its own, in the order of [`NAMES`].
pub fn run_all(tables: (&Table5, &Table5l, &[u8]), h: &Hashes) -> Vec<XRun> {
    std::thread::scope(|s| {
        let runs: Vec<_> = NAMES.iter().map(|n| s.spawn(move || run(n, tables, h))).collect();
        runs.into_iter().map(|r| r.join().expect("a script runs")).collect()
    })
}

// ------------------------------------------------------------------------------------------- the pins' text

/// The bytes of the one data segment of `src_s5x/9y_map5x.wat`.
pub fn parse_map_wat(text: &str) -> Vec<u8> {
    let code: String = text.lines().filter(|l| !l.trim_start().starts_with(";;")).collect();
    code.split('\\').skip(1).map(|x| u8::from_str_radix(&x[..2], 16).expect("two hex digits")).collect()
}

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
            if s.len() <= 9 && x.is_finite() {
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

/// `pins5x.json`'s text: the hashes, what the fit writes, the fields, the scripts' steps, and their records, a line
/// each. `m` is the Mirror after its fit.
pub fn pins_json(h: &Hashes, m: &Mirror, runs: &[XRun]) -> String {
    let bytes = |b: &[u8]| b.iter().map(|x| format!("{x:02x}")).collect::<String>();
    let named: Vec<String> = h.named().iter().map(|(n, x)| format!("\"{n}\":\"{}\"", hex(*x))).collect();
    let quoted: Vec<String> = fields().iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5x\",\n\"brief\":\"engine/kernel/briefs/CROSSING.md\",\n\"hashes\":{{{}}},\n\
         \"xtab5\":\"{}\",\n\"xcon5\":\"{}\",\n\"record2\":\"{}\",\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        bytes(&m.cross.tab),
        bytes(&m.cross.con),
        bytes(&m.laws.bank[REC2..LBANK3_BYTES]),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}
