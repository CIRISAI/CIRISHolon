//! S5k, the bench on the window's molecules (`engine/kernel/briefs/BENCH.md`, brief 8): the scripts of B11 on
//! the referee's bench (`water5::bench`), and the records `examples/pin5k.rs` writes as `kernel/pins5k.json`
//! (`kernel/PINS5K_SHAPE.md`).
//!
//! A script is a list of calls. The kernel's gate writes the same lists from the brief and reads its own text
//! of them against `ops_fnv`, so the two are known to run one program.

use crate::nucleus3::fnv_bytes;
use crate::water5::bench::{ice, ice_table, Bin, Zone};
use crate::water5::{Mirror, Table5, DT5, TERM5_OFF};
use std::fmt::Write as _;

/// The scripts' column: its side, the height of a cell and the room above and below (Å).
pub const SIDE: f64 = 22.0;
pub const RISE: f64 = 7.62;
pub const HEAD: f64 = 30.0;

/// One call of a script.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Op {
    /// `m_boot()`.
    Boot,
    /// `k_reset()`.
    Reset,
    /// `k_column(nz, side, rise, head, fnv)`: `fnv` the table's hash, or that hash with its lowest bit turned
    /// when the flag is false.
    Column(i32, f64, f64, f64, bool),
    /// `m_init_m(6, fnv1)`.
    InitM,
    /// `m_set_bath(on, t0, tau)`.
    Bath(i32, f64, f64),
    /// `k_hold(on)`.
    Hold(i32),
    /// `k_zone(i, on, lo, hi, t0, tau)`.
    Zone(i32, i32, f64, f64, f64, f64),
    /// `k_bins(nb, lo, hi)`.
    Bins(i32, f64, f64),
    /// `k_steps(n)`.
    Steps(i32),
    /// `m_set_frame(0.0, 0.0, 0.0, 4.0)`.
    Frame,
    /// The gate's write into CONST5: the first TERM5 row's kind to 0, so that S5's table is refused.
    Break,
    /// The row's kind written back.
    Mend,
}

fn hx(v: f64) -> String {
    format!("0x{:016x}", v.to_bits())
}

impl Op {
    /// The call as text: its name, then its arguments, integers in decimal and doubles as their 64 bits.
    pub fn text(&self) -> String {
        match *self {
            Op::Boot => "boot".to_string(),
            Op::Reset => "reset".to_string(),
            Op::Column(nz, side, rise, head, good) => {
                format!("column {nz} {} {} {} {}", hx(side), hx(rise), hx(head), good as i32)
            }
            Op::InitM => "initm".to_string(),
            Op::Bath(on, t0, tau) => format!("bath {on} {} {}", hx(t0), hx(tau)),
            Op::Hold(on) => format!("hold {on}"),
            Op::Zone(i, on, lo, hi, t0, tau) => {
                format!("zone {i} {on} {} {} {} {}", hx(lo), hx(hi), hx(t0), hx(tau))
            }
            Op::Bins(nb, lo, hi) => format!("bins {nb} {} {}", hx(lo), hx(hi)),
            Op::Steps(n) => format!("steps {n}"),
            Op::Frame => "frame".to_string(),
            Op::Break => "break".to_string(),
            Op::Mend => "mend".to_string(),
        }
    }

    /// The call made on a mirror; its return as the kernel's, widened (0 where the kernel's call returns
    /// nothing).
    pub fn run(&self, m: &mut Mirror, t: &Table5) -> i64 {
        match *self {
            Op::Boot => {
                m.m_boot();
                0
            }
            Op::Reset => {
                m.k_reset();
                0
            }
            Op::Column(nz, side, rise, head, good) => {
                let fnv = fnv_bytes(ice_table());
                m.k_column(nz, side, rise, head, if good { fnv } else { fnv ^ 1 }) as i64
            }
            Op::InitM => m.m_init_m(6, fnv_bytes(&t.scene1)) as i64,
            Op::Bath(on, t0, tau) => {
                m.m_set_bath(on, t0, tau);
                0
            }
            Op::Hold(on) => {
                m.k_hold(on);
                0
            }
            Op::Zone(i, on, lo, hi, t0, tau) => m.k_zone(i, on, lo, hi, t0, tau) as i64,
            Op::Bins(nb, lo, hi) => m.k_bins(nb, lo, hi) as i64,
            Op::Steps(n) => m.k_steps(n) as i64,
            Op::Frame => {
                m.m_set_frame(0.0, 0.0, 0.0, 4.0);
                0
            }
            Op::Break => {
                m.write_const5(TERM5_OFF, &0i32.to_le_bytes());
                0
            }
            Op::Mend => {
                m.write_const5(TERM5_OFF, &t.const5[TERM5_OFF..TERM5_OFF + 4]);
                0
            }
        }
    }
}

/// A script's calls as one text, the calls joined by `;`. Its FNV-1a 64 is pinned.
pub fn ops_text(ops: &[Op]) -> String {
    ops.iter().map(|o| o.text()).collect::<Vec<_>>().join(";")
}

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 6] = ["col2", "zone3", "two3", "film6", "col10", "refuse"];

/// `W` of B11: the column warmed from rest, held.
fn warm(v: &mut Vec<Op>) {
    v.push(Op::Bath(1, 100.0, 0.05));
    v.push(Op::Hold(1));
    v.push(Op::Steps(16));
}

/// The calls of a script of B11.
pub fn script(name: &str) -> Vec<Op> {
    let mut v = vec![Op::Boot, Op::Reset];
    let col = |nz: i32| Op::Column(nz, SIDE, RISE, HEAD, true);
    match name {
        "col2" => {
            v.push(col(2));
            warm(&mut v);
            v.extend(std::iter::repeat(Op::Steps(8)).take(3));
        }
        "zone3" => {
            v.push(col(3));
            warm(&mut v);
            v.push(Op::Bath(0, 100.0, 0.5));
            v.push(Op::Zone(0, 1, 0.0, 6.0, 140.0, DT5));
            v.push(Op::Zone(1, 1, 16.0, 23.0, 60.0, 0.5));
            v.push(Op::Zone(2, 1, 8.0, 14.0, 100.0, 1.0e30));
            v.push(Op::Bins(8, 0.0, 23.0));
            v.extend(std::iter::repeat(Op::Steps(1)).take(8));
            v.extend(std::iter::repeat(Op::Steps(8)).take(4));
            v.push(Op::Zone(0, 0, 0.0, 6.0, 140.0, DT5));
            v.push(Op::Zone(1, 0, 16.0, 23.0, 60.0, 0.5));
            v.push(Op::Zone(2, 0, 8.0, 14.0, 100.0, 1.0e30));
            v.extend(std::iter::repeat(Op::Steps(1)).take(2));
        }
        "two3" => {
            v.push(col(3));
            warm(&mut v);
            v.push(Op::Bath(0, 100.0, 0.5));
            v.push(Op::Zone(0, 1, 0.0, 12.0, 200.0, DT5));
            v.push(Op::Zone(1, 1, 8.0, 23.0, 100.0, DT5));
            v.extend(std::iter::repeat(Op::Steps(1)).take(8));
        }
        "film6" => {
            v.push(Op::InitM);
            v.push(Op::Bath(0, 300.0, 0.5));
            v.push(Op::Zone(0, 1, -11.0, -7.0, 330.0, DT5));
            v.push(Op::Zone(1, 1, -3.0, 12.0, 270.0, DT5));
            v.push(Op::Bins(16, -11.0, 5.0));
            v.extend(std::iter::repeat(Op::Steps(1)).take(4));
            v.push(Op::Steps(4));
        }
        "col10" => {
            v.push(col(10));
            warm(&mut v);
        }
        "refuse" => {
            let nan = f64::NAN;
            v.push(col(2));
            warm(&mut v);
            v.push(Op::Zone(0, 1, 0.0, 6.0, 140.0, DT5));
            v.push(Op::Steps(1));
            // 1: the cells
            v.push(col(0));
            v.push(col(11));
            // 6: S5's table
            v.push(Op::Break);
            v.push(col(2));
            v.push(Op::Mend);
            // 2, 3, 4: the side, the rise, the room
            v.push(Op::Column(2, 10.0, RISE, HEAD, true));
            v.push(Op::Column(2, nan, RISE, HEAD, true));
            v.push(Op::Column(2, 2.0e6, RISE, HEAD, true));
            v.push(Op::Column(2, SIDE, 0.0, HEAD, true));
            v.push(Op::Column(2, SIDE, nan, HEAD, true));
            v.push(Op::Column(2, SIDE, RISE, 5.0, true));
            v.push(Op::Column(2, SIDE, RISE, nan, true));
            // 5: the table's hash
            v.push(Op::Column(2, SIDE, RISE, HEAD, false));
            // 7 to 10: a zone
            v.push(Op::Zone(4, 1, 0.0, 5.0, 100.0, DT5));
            v.push(Op::Zone(-1, 1, 0.0, 5.0, 100.0, DT5));
            v.push(Op::Zone(1, 1, 5.0, 5.0, 100.0, DT5));
            v.push(Op::Zone(1, 1, 5.0, nan, 100.0, DT5));
            v.push(Op::Zone(1, 1, 0.0, 5.0, 0.0, DT5));
            v.push(Op::Zone(1, 1, 0.0, 5.0, nan, DT5));
            v.push(Op::Zone(1, 1, 0.0, 5.0, 2.0e6, DT5));
            v.push(Op::Zone(1, 1, 0.0, 5.0, 100.0, 0.001));
            v.push(Op::Zone(1, 1, 0.0, 5.0, 100.0, nan));
            // 11, 12: the bins
            v.push(Op::Bins(-1, 0.0, 1.0));
            v.push(Op::Bins(65, 0.0, 1.0));
            v.push(Op::Bins(4, 3.0, 3.0));
            v.push(Op::Bins(4, 3.0, nan));
            // a step that is taken, then 13: a frame
            v.push(Op::Steps(1));
            v.push(Op::Frame);
            v.push(Op::Steps(1));
            v.push(Op::Steps(4));
        }
        _ => panic!("no script {name}"),
    }
    v
}

/// `refuse`'s calls that are refused, as (the call's number from 1, its return, its code).
pub fn refused_calls() -> Vec<(usize, i64, i32)> {
    let ops = script("refuse");
    let first = ops.iter().position(|o| *o == Op::Column(0, SIDE, RISE, HEAD, true)).expect("refuse has its first refusal") + 1;
    let codes: [(i64, i32); 28] = [
        (0, 1),
        (0, 1),
        (9, 0), // break: not a refusal
        (0, 6),
        (9, 0), // mend
        (0, 2),
        (0, 2),
        (0, 2),
        (0, 3),
        (0, 3),
        (0, 4),
        (0, 4),
        (0, 5),
        (-1, 7),
        (-1, 7),
        (-1, 8),
        (-1, 8),
        (-1, 9),
        (-1, 9),
        (-1, 9),
        (-1, 10),
        (-1, 10),
        (-1, 11),
        (-1, 11),
        (-1, 12),
        (-1, 12),
        (9, 0), // the step that is taken
        (9, 0), // the frame
    ];
    let mut out = Vec::new();
    for (k, &(ret, code)) in codes.iter().enumerate() {
        if code != 0 {
            out.push((first + k, ret, code));
        }
    }
    out.push((first + codes.len(), -1, 13));
    out.push((first + codes.len() + 1, -1, 13));
    out
}

/// What a script returned and stood at after one call.
#[derive(Clone, Copy, Debug)]
pub struct KCall {
    pub ret: i64,
    pub why: i32,
    pub refusals: i32,
    pub init_refusals: i32,
    /// `m_state_digest` and `k_digest`.
    pub state: u64,
    pub kdig: u64,
    pub epot: f64,
    pub ekin: f64,
    pub heat: [f64; 4],
    pub held: f64,
}

/// A script's last state in full: the header's numbers, the bench's words and its bins.
#[derive(Clone, Debug)]
pub struct KRead {
    pub n5: i32,
    pub scene5: i32,
    pub side5: f64,
    pub floor5: f64,
    pub ceil5: f64,
    pub temp: f64,
    pub count: i64,
    pub hold: i32,
    pub zones: [Zone; 4],
    pub knb: i32,
    pub kblo: f64,
    pub kbw: f64,
    pub bins: Vec<Bin>,
}

#[derive(Clone, Debug)]
pub struct KRun {
    pub name: String,
    pub ops: Vec<Op>,
    pub ops_fnv: u64,
    pub calls: Vec<KCall>,
    pub read: KRead,
}

pub fn call_rec(m: &Mirror, ret: i64) -> KCall {
    KCall {
        ret,
        why: m.k_why(),
        refusals: m.k_refusals(),
        init_refusals: m.m_init_refusals(),
        state: m.m_state_digest(),
        kdig: m.k_digest(),
        epot: m.m_e_pot(),
        ekin: m.m_e_kin(),
        heat: [m.k_heat(0), m.k_heat(1), m.k_heat(2), m.k_heat(3)],
        held: m.k_held(),
    }
}

pub fn read(m: &Mirror) -> KRead {
    KRead {
        n5: m.m_n(),
        scene5: m.scene5(),
        side5: m.m_side(),
        floor5: m.floor5(),
        ceil5: m.ceil5(),
        temp: m.m_temp(),
        count: m.k_count(),
        hold: m.bench.khold,
        zones: m.bench.zones,
        knb: m.bench.knb,
        kblo: m.bench.kblo,
        kbw: m.bench.kbw,
        bins: m.bench.bins[..m.bench.knb as usize].to_vec(),
    }
}

/// A script on a new mirror of the walk's size (the flow module's `N_MAX`, 1,440).
pub fn run(name: &str, t: &Table5) -> KRun {
    run_planted(name, t, 0)
}

/// The same with one of the referee's planted faults (`water5::bench::Bench::plant`; 0: none).
pub fn run_planted(name: &str, t: &Table5, plant: u32) -> KRun {
    let ops = script(name);
    let mut m = Mirror::new_walk(t);
    m.bench.plant = plant;
    let mut calls = Vec::with_capacity(ops.len());
    for op in &ops {
        let ret = op.run(&mut m, t);
        calls.push(call_rec(&m, ret));
    }
    KRun { name: name.to_string(), ops_fnv: fnv_bytes(ops_text(&ops).as_bytes()), ops, calls, read: read(&m) }
}

/// Every script, in the order of `NAMES`.
pub fn run_all(t: &Table5) -> Vec<KRun> {
    NAMES.iter().map(|n| run(n, t)).collect()
}

// ------------------------------------------------------------------------------------------- the pins' text

fn h(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}

fn call_json(c: &KCall) -> String {
    format!(
        "[\"{}\",{},{},{},{},{},{},{},{},{},{},{},{}]",
        c.ret,
        c.why,
        c.refusals,
        c.init_refusals,
        hd(c.state),
        hd(c.kdig),
        h(c.epot),
        h(c.ekin),
        h(c.heat[0]),
        h(c.heat[1]),
        h(c.heat[2]),
        h(c.heat[3]),
        h(c.held)
    )
}

fn read_json(r: &KRead) -> String {
    let mut o = String::new();
    write!(
        o,
        "{{\"n5\":{},\"scene5\":{},\"side5\":{},\"floor5\":{},\"ceil5\":{},\"temp\":{},\"count\":\"{}\",\"hold\":{},",
        r.n5,
        r.scene5,
        h(r.side5),
        h(r.floor5),
        h(r.ceil5),
        h(r.temp),
        r.count,
        r.hold
    )
    .unwrap();
    let zones: Vec<String> = r
        .zones
        .iter()
        .map(|z| {
            format!(
                "[{},{},{},{},{},{},{},{},{}]",
                z.on,
                z.n,
                z.dof,
                h(z.lo),
                h(z.hi),
                h(z.t0),
                h(z.tau),
                h(z.heat),
                h(z.tz)
            )
        })
        .collect();
    write!(o, "\"zones\":[{}],", zones.join(",")).unwrap();
    write!(o, "\"knb\":{},\"kblo\":{},\"kbw\":{},", r.knb, h(r.kblo), h(r.kbw)).unwrap();
    let bins: Vec<String> = r.bins.iter().map(|b| format!("[\"{}\",\"{}\",{}]", b.n, b.dof, h(b.ke))).collect();
    write!(o, "\"bins\":[{}]}}", bins.join(",")).unwrap();
    o
}

fn run_json(r: &KRun) -> String {
    let calls: Vec<String> = r.calls.iter().map(call_json).collect();
    format!(
        "{{\"name\":\"{}\",\"ops\":{},\"ops_fnv\":{},\n\"calls\":[\n{}],\n\"read\":{}}}",
        r.name,
        r.ops.len(),
        hd(r.ops_fnv),
        calls.join(",\n"),
        read_json(&r.read)
    )
}

/// `pins5k.json`'s text.
pub fn pins_json(runs: &[KRun]) -> String {
    let ic = ice();
    let mut json = String::new();
    json.push_str("{\n\"tier\":\"S5k\",\n\"brief\":\"engine/kernel/briefs/BENCH.md\",\n");
    writeln!(
        json,
        "\"ice\":{{\"fnv\":{},\"cells\":[5,10,3],\"molecules\":1200,\"seed\":{},\"turns\":20000,\"lean_turns_kept\":{},\"lean\":[\"{}\",\"{}\",\"{}\"]}},",
        hd(fnv_bytes(ice_table())),
        hd(crate::water5::bench::ICE_SEED),
        ic.lean_kept,
        ic.lean[0],
        ic.lean[1],
        ic.lean[2]
    )
    .unwrap();
    writeln!(json, "\"column\":{{\"side\":{},\"rise\":{},\"head\":{}}},", h(SIDE), h(RISE), h(HEAD)).unwrap();
    writeln!(json, "\"dt\":{},", h(DT5)).unwrap();
    json.push_str(
        "\"call_fields\":[\"ret\",\"why\",\"refusals\",\"init_refusals\",\"state\",\"kdig\",\"epot\",\"ekin\",\"heat0\",\"heat1\",\"heat2\",\"heat3\",\"held\"],\n",
    );
    json.push_str("\"zone_fields\":[\"on\",\"n\",\"dof\",\"lo\",\"hi\",\"t0\",\"tau\",\"heat\",\"tz\"],\n");
    json.push_str("\"bin_fields\":[\"n\",\"dof\",\"ke\"],\n");
    let refused: Vec<String> = refused_calls().iter().map(|(k, ret, code)| format!("[{k},{ret},{code}]")).collect();
    writeln!(json, "\"refused\":[{}],", refused.join(",")).unwrap();
    json.push_str("\"scripts\":[\n");
    json.push_str(&runs.iter().map(run_json).collect::<Vec<_>>().join(",\n"));
    json.push_str("\n]\n}\n");
    json
}
