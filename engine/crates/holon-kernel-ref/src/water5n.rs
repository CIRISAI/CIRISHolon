//! S5n's scripts on the count of the walk's own motions (`engine/kernel/briefs/COUNT.md`, B9), run on the referee's
//! `water5::count5`, and the records `examples/pin5n.rs` writes as `kernel/pins5n.json`.
//!
//! A script is a list of steps in the forms of `water5y`: a call of the module's export of that name, which leaves a
//! record, or a write of the gate's into the module's memory, whose name begins with `@`, which leaves none. `@f64`
//! and `@i32` take an address and the words, `@back` takes the last writes back. The pins carry the lists as `calls`,
//! so the kernel's gate repeats them from the pins. An address inside the count's first page follows `$UW5`.

use crate::nucleus3::fnv_bytes;
use crate::water5::bench::ice_table;
use crate::water5::count5::{self, KEPT, PAGE_BYTES, TAKEN, USUM, UW5_BASE};
use crate::water5::law::{Record, LBANK_HEAD, LREC_BYTES};
use crate::water5::poly5::{LBANK4_BYTES, REC3};
use crate::water5::{dd_round, dd_sin_cos, Mirror, MOLTYPE5_BASE, MOLTYPE_BYTES, MT_MASS};
use crate::water5l::{self, Cell};
use crate::water5x::{Arg, BOX, BOX_BATH};
use crate::water5y::{rows, Tables};
use holon_chem::scalar::{Dd, Scalar};
use holon_render::tip3p::{ACCEL, K_B};
use Arg::{F, H, I};

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 5] = ["hear", "odd", "cosine", "free", "refuse"];

/// A record's fields: the law's nineteen and four of this module. `ring` stands where a step reads it, and is empty
/// elsewhere.
pub fn fields() -> Vec<&'static str> {
    [&water5l::FIELDS[..LAW_CELLS], &["u_digest", "u_refusals", "u_why", "ring"]].concat()
}
/// The law's fields that stand in every record.
pub const LAW_CELLS: usize = 19;

/// `$V5`'s address and its bytes for the bench's 120 waters.
pub const V5_BASE: u32 = 0x1EA_A000;
const V5_BYTES: usize = 120 * 72;

/// `cosine`: the waves a centimetre of travel and of the three turnings, and the steps between two readings.
pub const WAVES: [f64; 4] = [200.0, 600.0, 1000.0, 600.0];
pub const GAP: i32 = 2;
/// `free`: every column of law 1 left out, the room over and under the column (Å), and the temperature (K) that the
/// waters' velocities are drawn at.
pub const NO_LAW: i32 = 125;
pub const ROOM: f64 = 1.0e6;
pub const DRAWN: f64 = 300.0;

#[derive(Clone, Debug, PartialEq)]
pub struct Step {
    pub name: &'static str,
    pub args: Vec<Arg>,
    /// The record reads the whole ring.
    pub ring: bool,
}

/// The hashes the scripts hand the calls, each an FNV-1a 64 over the module's own bytes, by name.
#[derive(Clone, Debug)]
pub struct Hashes(pub Vec<(&'static str, u64)>);

impl Hashes {
    pub fn get(&self, name: &str) -> u64 {
        self.0.iter().find(|(n, _)| *n == name).unwrap_or_else(|| panic!("no hash {name}")).1
    }
}

/// The ice table, the bank's records 0, 1 and 3, and the two maps.
pub fn hashes((t, l, xmap, map): Tables) -> Hashes {
    let used = count_map(map);
    let mut m = Mirror::new_grown(t, l, xmap, map);
    let (fx, fy) = (fnv_bytes(xmap), fnv_bytes(&map[..used]));
    assert_eq!((m.x_fit(fx), m.y_fit(rows(map), fy)), (0, 0), "the two fits stand");
    Hashes(vec![
        ("fnv", fnv_bytes(ice_table())),
        ("lf0", fnv_bytes(l.record(0))),
        ("lf1", fnv_bytes(l.record(1))),
        ("lf3", fnv_bytes(&m.laws.bank[REC3..LBANK4_BYTES])),
        ("fx", fx),
        ("fy", fy),
    ])
}

fn count_map(map: &[u8]) -> usize {
    crate::water5::fit5y::HEAD + crate::water5::fit5y::ROW * rows(map) as usize
}

// ------------------------------------------------------------------------------------------- the steps

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), ring: false }
}
fn ring(s: Step) -> Step {
    Step { ring: true, ..s }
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
fn start(gap: i32, lo: f64, hi: f64) -> Step {
    call("u_start", &[I(gap), F(lo), F(hi)])
}
fn steps(n: i32) -> Step {
    call("u_steps", &[I(n)])
}
fn count(t: f64) -> Step {
    call("u_count", &[F(t)])
}

/// The bench's column of 120 waters with `head` of room, its bath on, its drift held.
fn column(head: f64) -> [Step; 3] {
    let (nz, side, rise, _) = BOX;
    [
        call("k_column", &[I(nz), F(side), F(rise), F(head), H("fnv", false)]),
        call("m_set_bath", &[I(1), F(BOX_BATH.0), F(BOX_BATH.1)]),
        call("k_hold", &[I(1)]),
    ]
}
fn bath_off() -> Step {
    call("m_set_bath", &[I(0), F(BOX_BATH.0), F(BOX_BATH.1)])
}

/// Every reading: the twenty-five of the count, the widths, and the shares and waves at a few frequencies.
fn readings(v: &mut Vec<Step>) {
    for motion in 0..5 {
        v.extend((0..5).map(|kind| call("u_read", &[I(kind), I(motion)])));
    }
    v.extend((0..3).map(|site| call("u_width", &[I(site)])));
    for j in [0, 1, 40, 200, 1023] {
        v.push(call("u_wave", &[I(j)]));
        v.extend((0..5).map(|motion| call("u_power", &[I(j), I(motion)])));
    }
}

/// The sums of a ring whose four motions are each one cosine: 256 rows of four f64 and a count of one, low word
/// first. Each cosine of `k` turns comes from the two before it, in double-doubles.
pub fn cosine_sums(waves: [f64; 4], apart: f64) -> Vec<f64> {
    let turn = 2.0 * std::f64::consts::PI * count5::LIGHT;
    let one = Dd::ONE;
    let mut now = [[one; 2]; 4];
    let step = waves.map(|w| dd_sin_cos((turn * w) * apart).1);
    for q in 0..4 {
        now[q][1] = step[q];
    }
    let mut v = Vec::with_capacity(5 * KEPT);
    for _ in 0..KEPT {
        for q in 0..4 {
            let [a, b] = now[q];
            v.push(dd_round(a).0);
            now[q] = [b, (Dd::from_f64(2.0) * step[q]) * b - a];
        }
        v.push(f64::from_bits(1));
    }
    v
}

/// Velocities of 120 waters drawn at a temperature, each a sum of twelve even draws less six (Å a picosecond).
pub fn drawn_velocities(t: f64, seed: u64) -> Vec<f64> {
    let mut state = seed;
    let mut even = || {
        state = state.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = state;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        ((z ^ (z >> 31)) >> 11) as f64 / 9_007_199_254_740_992.0
    };
    let width = [16.0f64, 1.0, 1.0].map(|m| (((K_B * t) * ACCEL) / m).sqrt());
    (0..V5_BYTES / 8).map(|i| width[(i / 3) % 3] * ((0..12).map(|_| even()).sum::<f64>() - 6.0)).collect()
}

/// The steps of a script of B9 on a map.
pub fn script(name: &str, map: &[u8]) -> Vec<Step> {
    let mut v = vec![call("m_boot", &[]), call("k_reset", &[])];
    let law1 = |off: i32| call("l_law", &[I(1), I(off), H("lf1", false)]);
    match name {
        "hear" => {
            // the walk of S5y's box under law 3, 0.4 ps in the bath, then 1,200 steps heard at every second
            v.extend([call("x_fit", &[H("fx", false)]), call("y_fit", &[I(rows(map)), H("fy", false)])]);
            v.push(call("y_law", &[I(3), I(0), H("lf3", false)]));
            v.extend(column(BOX.3));
            v.extend([call("k_steps", &[I(160)]), bath_off(), start(GAP, -100.0, 100.0)]);
            v.extend([steps(1), steps(1), steps(3), steps(45)]);
            v.extend((0..22).map(|_| steps(50)));
            v.extend([ring(steps(50)), count(300.0)]);
            readings(&mut v);
            v.push(count(250.0));
            v.extend((0..5).map(|kind| call("u_read", &[I(kind), I(4)])));
            // the walk's own next steps, and its last place
            v.push(call("k_steps", &[I(8)]));
        }
        "odd" => {
            // an odd count of names at every third step, past the ring's 256 rows, the bath on
            v.push(law1(0));
            v.extend(column(BOX.3));
            v.extend([call("k_steps", &[I(40)]), start(3, 1.0, 8.5)]);
            v.extend((0..8).map(|_| steps(100)));
            v.extend([ring(steps(7)), count(250.0)]);
            // a new start clears the readings; one molecule, a take at every step, and a take asked for
            v.extend([start(1, 1.0, 1.3), ring(steps(5)), call("u_take", &[]), ring(call("u_take", &[]))]);
            v.extend((0..5).map(|kind| call("u_read", &[I(kind), I(4)])));
        }
        "cosine" => {
            v.push(law1(0));
            v.extend(column(BOX.3));
            v.push(start(GAP, -100.0, 100.0));
            v.push(wf(UW5_BASE + USUM as u32, &cosine_sums(WAVES, 0.005)));
            v.push(wi(UW5_BASE + TAKEN as u32, 512));
            for t in [250.0, 300.0] {
                v.push(count(t));
                readings(&mut v);
            }
            v.extend([1.0, 10.0, 10000.0].map(count));
        }
        "free" => {
            v.push(law1(NO_LAW));
            v.extend(column(ROOM));
            v.extend([bath_off(), call("k_hold", &[I(0)])]);
            v.push(wf(V5_BASE, &drawn_velocities(DRAWN, 0x636f_756e_74)));
            v.push(start(GAP, -ROOM, ROOM));
            v.extend((0..11).map(|_| steps(100)));
            v.push(count(DRAWN));
            readings(&mut v);
        }
        "refuse" => {
            let nan = f64::from_bits(0x7ff8_0000_0000_0000);
            // before a scene there is no water, before a start no name, and no reading is over nothing
            v.extend([start(2, 0.0, 9.0), steps(1), call("u_take", &[]), count(300.0)]);
            v.extend([call("u_read", &[I(0), I(4)]), call("u_width", &[I(0)]), call("u_wave", &[I(1)])]);
            // law 0 is written in kJ/mol and Å, and its record holds no electron's unit
            v.push(call("l_law", &[I(0), I(0), H("lf0", false)]));
            v.extend(column(BOX.3));
            v.extend([start(2, -100.0, 100.0), call("m_boot", &[])]);
            v.push(law1(0));
            v.extend(column(BOX.3));
            // two hydrogens of unlike mass
            v.extend([wf(MOLTYPE5_BASE + MT_MASS as u32 + 16, &[2.0]), start(2, -100.0, 100.0), back(1)]);
            v.extend([start(0, -100.0, 100.0), start(9, -100.0, 100.0), start(-1, -100.0, 100.0)]);
            v.extend([start(2, nan, 1.0), start(2, 1.0, nan), start(2, 1.0, 0.5), start(2, 500.0, 600.0)]);
            v.extend([start(8, 0.0, 9.0), steps(20), count(300.0)]);
            // a refused start leaves the last one as it stands
            v.extend([start(9, 0.0, 9.0), steps(4)]);
            v.extend([wi(UW5_BASE + TAKEN as u32, 512), count(300.0)]);
            v.extend([0.0, -1.0, 0.5, 10001.0, nan, f64::INFINITY].map(count));
            v.extend([wf(UW5_BASE + USUM as u32 + 16, &[0.0]), count(300.0), back(2)]);
            // readings out of their ranges
            v.extend([[-1, 0], [5, 0], [0, -1], [0, 5]].map(|[k, m]| call("u_read", &[I(k), I(m)])));
            v.extend([[-1, 0], [1024, 0], [0, -1], [0, 5]].map(|[j, m]| call("u_power", &[I(j), I(m)])));
            v.extend([-1, 1024].map(|j| call("u_wave", &[I(j)])));
            v.extend([-1, 3].map(|s| call("u_width", &[I(s)])));
            // the walk moved by another call, and the scene laid again
            v.extend([steps(0), call("k_steps", &[I(1)]), steps(1), call("m_boot", &[]), steps(1)]);
            v.push(call("u_take", &[]));
        }
        _ => panic!("no script {name}"),
    }
    v
}

// ------------------------------------------------------------------------------------------- the runs

/// The memory the gate writes into, by the module's addresses, and the bytes it found there.
fn swap(m: &mut Mirror, at: u32, b: &[u8]) -> Vec<u8> {
    let (at, n) = (at as usize, b.len());
    let within = |base: u32, bytes: usize| at >= base as usize && at + n <= base as usize + bytes;
    if within(V5_BASE, V5_BYTES) {
        let x: Vec<f64> = b.chunks_exact(8).map(|c| f64::from_le_bytes(c.try_into().unwrap())).collect();
        return m.write_v5((at - V5_BASE as usize) / 8, &x).iter().flat_map(|x| x.to_le_bytes()).collect();
    }
    if within(MOLTYPE5_BASE, MOLTYPE_BYTES) {
        let o = at - MOLTYPE5_BASE as usize;
        let old = m.moltype()[o..o + n].to_vec();
        m.write_moltype(o, b);
        return old;
    }
    assert!(within(UW5_BASE, PAGE_BYTES), "the gate writes at 0x{at:x}");
    let o = at - UW5_BASE as usize;
    let old = m.count.page[o..o + n].to_vec();
    m.write_count(o, b);
    old
}

/// A script's records.
#[derive(Clone, Debug)]
pub struct NRun {
    pub name: String,
    pub recs: Vec<Vec<Cell>>,
}

/// The record after a call, in the order of [`fields`].
pub fn record(m: &Mirror, ret: Cell, ring: bool) -> Vec<Cell> {
    let mut r = water5l::record(m, 0, false);
    r[0] = ret;
    r.extend([Cell::Bits(m.u_digest()), Cell::Int(m.u_refusals() as i64), Cell::Int(m.u_why() as i64)]);
    r.push(Cell::Row(if ring { vec![m.ring_word()] } else { Vec::new() }));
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
        "u_read" => return real(m.u_read(i(0), i(1))),
        "u_power" => return real(m.u_power(i(0), i(1))),
        "u_wave" => return real(m.u_wave(i(0))),
        "u_width" => return real(m.u_width(i(0))),
        "u_start" => m.u_start(i(0), f(1), f(2)),
        "u_steps" => m.u_steps(i(0)),
        "u_take" => m.u_take(),
        "u_count" => m.u_count(f(0)),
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

/// The steps on an instance; `after` reads the Mirror after each call's record.
pub fn run_steps(
    m: &mut Mirror,
    steps: &[Step],
    h: &Hashes,
    mut after: impl FnMut(&Step, &Mirror),
) -> Vec<Vec<Cell>> {
    let mut kept: Vec<(u32, Vec<u8>)> = Vec::new();
    let mut recs = Vec::new();
    for s in steps {
        let Some(write) = s.name.strip_prefix('@') else {
            let ret = export(m, h, s);
            recs.push(record(m, ret, s.ring));
            after(s, m);
            continue;
        };
        let I(at) = s.args[0] else { panic!("{} takes an i32 first", s.name) };
        if write == "back" {
            for _ in 0..at {
                let (at, b) = kept.pop().expect("a write to take back");
                swap(m, at, &b);
            }
            continue;
        }
        let word = |a: &Arg| match *a {
            I(x) => x.to_le_bytes().to_vec(),
            F(x) => x.to_le_bytes().to_vec(),
            H(..) => panic!("a write takes no hash"),
        };
        let b: Vec<u8> = s.args[1..].iter().flat_map(word).collect();
        kept.push((at as u32, swap(m, at as u32, &b)));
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

/// The unit of action a record's units give (kJ/mol ps), by the referee's own words.
pub fn action(rec: &[u8]) -> f64 {
    assert_eq!(rec.len(), LREC_BYTES);
    let r = Record::read(rec);
    r.unit_l * (r.unit_e / (ACCEL * holon_chem::elements::M_E_PER_U)).sqrt()
}
/// Record 1 of a bank.
pub fn record1(bank: &[u8]) -> &[u8] {
    &bank[LBANK_HEAD + LREC_BYTES..][..LREC_BYTES]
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

/// `pins5n.json`'s text: the hashes, `$UW5`, the fields, the scripts' steps, and their records, a line each.
pub fn pins_json(h: &Hashes, map: &[u8], runs: &[NRun]) -> String {
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":\"{}\"", hex(*x))).collect();
    let quoted: Vec<String> = fields().iter().map(|x| format!("\"{x}\"")).collect();
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n, map).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(&r.name, r.recs.iter().map(rec).collect())).collect();
    format!(
        "{{\n\"tier\":\"S5n\",\n\"brief\":\"engine/kernel/briefs/COUNT.md\",\n\"hashes\":{{{}}},\n\
         \"uw5\":{UW5_BASE},\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}}\n}}\n",
        named.join(","),
        quoted.join(","),
        calls.join(",\n"),
        scripts.join(",\n")
    )
}
