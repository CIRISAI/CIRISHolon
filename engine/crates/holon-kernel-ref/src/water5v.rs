//! S5v's scripts (`engine/kernel/briefs/SHEET.md`, B4) on the referee's book, `water5::press`, and on its flow with
//! the six numbers handed, `water5::flow`, and the records `examples/pin5v.rs` writes as `kernel/pins5v.json`
//! (`kernel/PINS5V_SHAPE.md`).
//!
//! A walk's script is a list of steps in the forms of `water5x`, as `water5y`'s are: a call of the module's export of
//! that name, which leaves a record, or a write of the gate's into the module's memory, whose name begins with `@`,
//! which leaves none. A flow's script is one of `water5f`'s with `f_law` before it. The pins carry the calls, so the
//! kernel's gate repeats them from the pins.
//!
//! The law under the walk is named in one place: [`LAW`], [`opening`] and [`start`]. A next law changes those three.

use crate::water5::flow::Flow;
use crate::water5::phase::Phases;
use crate::water5::Mirror;
use crate::water5f::{self, Call, Run, ATM, G0, HEAT};
use crate::water5l::Cell;
use crate::water5x::{Arg, Reads, Step};
use crate::water5y::{self, Hashes, Tables};
use Arg::{F, H, I};

// ------------------------------------------------------------------------------------------- the law under the walk

/// The law's tier, whose fragments the module takes.
pub const LAW: &str = "s5y";

/// The calls that lay the law: the boot, the two fits, record 3.
pub fn opening(map: &[u8]) -> Vec<Step> {
    vec![
        call("m_boot", &[]),
        call("k_reset", &[]),
        call("x_fit", &[H("fx", false)]),
        call("y_fit", &[I(water5y::rows(map)), H("fy", false)]),
        call("y_law", &[I(3), I(0), H("lf3", false)]),
    ]
}

/// A new instance of the law's module.
pub fn start((t, l, xmap, map): Tables) -> Mirror {
    Mirror::new_grown(t, l, xmap, map)
}

/// The hashes that the calls name: the law's own of them, and the slab table's for the scene of three types.
pub fn hashes(tables: Tables) -> Hashes {
    let (h, _) = water5y::hashes(tables);
    let mut own: Vec<(&'static str, u64)> = ["fnv", "fx", "fy", "lf3"].map(|n| (n, h.get(n))).to_vec();
    own.push(("fnv1", tables.0.fnv1()));
    Hashes(own)
}

// ------------------------------------------------------------------------------------------- the walk's scripts

/// The walk's scripts, in the order of the pins.
pub const NAMES: [&str; 5] = ["gas", "box", "slab", "kinds", "refuse"];

/// A record's fields.
pub const FIELDS: [&str; 14] = [
    "return", "v_count", "kinetic", "virial", "floor", "ceiling", "walls_height", "v_digest", "k_digest", "m_state_digest",
    "m_e_pot", "m_e_kin", "k_count", "k_why",
];

/// The header's word `floor5`, with `ceil5` after it: where the gate's write moves the walls.
pub const WALLS_AT: i32 = 656;

/// A column of three cells, 360 molecules: side, rise and head (Å), then the walls it is given, floor and ceiling,
/// or the column's own.
type Laid = ([f64; 3], Option<[f64; 2]>);
/// The three boxes. The gas is W3's column and the slab W2's of three cells. The box is W1's at 0.80 g/cm³. The gas's
/// walls stand 0.33 Å inside its outermost molecules and the box's 0.25 Å, so that both walls push in every step
/// booked first.
pub const GAS: Laid = ([60.0, 40.0, 20.0], Some([7.0, 113.0]));
pub const DENSE: Laid = ([21.1, 7.57, 10.0], Some([1.5, 21.2]));
pub const SLAB: Laid = ([22.4, 7.93, 25.0], None);

fn call(name: &'static str, args: &[Arg]) -> Step {
    Step { name, args: args.to_vec(), reads: Reads::Plain }
}
fn walls(at: [f64; 2]) -> Step {
    call("@f64", &[I(WALLS_AT), F(at[0]), F(at[1])])
}
fn steps(n: i32) -> Step {
    call("v_steps", &[I(n)])
}

/// The steps of a script of B4 on the law's map.
pub fn script(name: &str, map: &[u8]) -> Vec<Step> {
    // 200 steps with the bath off and 40 with it on, a record each 20 steps
    let boxed = |([side, rise, head], at): Laid, hold: i32| {
        let mut v = opening(map);
        v.push(call("v_reset", &[]));
        v.push(call("k_column", &[I(3), F(side), F(rise), F(head), H("fnv", false)]));
        v.extend(at.map(walls));
        v.push(call("k_hold", &[I(hold)]));
        v.push(call("m_set_bath", &[I(0), F(400.0), F(0.05)]));
        v.extend(vec![steps(20); 10]);
        v.push(call("m_set_bath", &[I(1), F(400.0), F(0.05)]));
        v.extend(vec![steps(20); 2]);
        v
    };
    match name {
        "gas" => boxed(GAS, 0),
        "box" => boxed(DENSE, 0),
        "slab" => boxed(SLAB, 1),
        // S5b's scene of molecules of three, two and one site under law 0, its walls drawn in on both sides
        "kinds" => {
            let mut v = vec![call("m_boot", &[]), call("k_reset", &[]), call("v_reset", &[])];
            v.push(call("m_init_b", &[I(5), H("fnv1", false)]));
            v.push(walls(KINDS_WALLS));
            v.extend(vec![steps(8); 5]);
            v
        }
        "refuse" => refuse(map),
        _ => panic!("no script {name}"),
    }
}

/// `kinds`' walls (Å): some of the scene's molecules of every type stand past each.
pub const KINDS_WALLS: [f64; 2] = [-4.0, 4.0];

/// `refuse`: the book with no molecule, with no step, at the ends of its readings, under a frame and cleared.
fn refuse(map: &[u8]) -> Vec<Step> {
    let sums = |v: &mut Vec<Step>| v.extend([-1, 0, 1, 2, 3, 4, 5].map(|i| call("v_sum", &[I(i)])));
    let mut v = opening(map);
    v.push(call("v_reset", &[]));
    // 1. no molecule is laid: nothing is stepped, nothing is booked, and nothing is refused
    v.push(steps(2));
    sums(&mut v);
    // 2. no step is asked for; then three
    v.push(call("k_column", &[I(1), F(22.0), F(7.62), F(30.0), H("fnv", false)]));
    v.push(walls([3.0, 6.0]));
    v.extend([0, -3, 3].map(steps));
    sums(&mut v);
    v.push(call("v_count", &[]));
    // 3. under a frame the first step is refused, and the book stays
    v.push(call("m_set_frame", &[F(11.0), F(11.0), F(4.0), F(6.0)]));
    v.push(steps(3));
    sums(&mut v);
    // 4. the book cleared; the walk's own step goes on and the book does not
    v.push(call("m_boot", &[]));
    v.push(call("k_column", &[I(1), F(22.0), F(7.62), F(30.0), H("fnv", false)]));
    v.push(walls([3.0, 6.0]));
    v.push(steps(2));
    v.push(call("v_reset", &[]));
    v.push(call("k_steps", &[I(2)]));
    v.push(steps(1));
    v
}

/// A script's records.
#[derive(Clone)]
pub struct VRun {
    pub name: &'static str,
    pub recs: Vec<Vec<Cell>>,
    pub end: Mirror,
}

/// The record after a call, in the order of [`FIELDS`].
pub fn record(m: &Mirror, ret: Cell) -> Vec<Cell> {
    let real = |x: f64| Cell::Bits(x.to_bits());
    let mut r = vec![ret, Cell::Int(m.v_count())];
    r.extend((0..5).map(|i| real(m.v_sum(i))));
    r.extend([m.v_digest(), m.k_digest(), m.m_state_digest()].map(Cell::Bits));
    r.extend([real(m.m_e_pot()), real(m.m_e_kin()), Cell::Int(m.k_count()), Cell::Int(m.k_why() as i64)]);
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
        "v_sum" => return Cell::Bits(m.v_sum(i(0)).to_bits()),
        "v_count" => return Cell::Int(m.v_count()),
        "v_steps" => m.v_steps(i(0)),
        "v_reset" => nothing(m.v_reset()),
        "x_fit" => m.x_fit(hash(0)),
        "y_fit" => m.y_fit(i(0), hash(1)),
        "y_law" => m.y_law(i(0), i(1), hash(2)),
        "m_boot" => nothing(m.m_boot()),
        "m_init_b" => m.m_init_b(i(0), hash(1)),
        "m_set_bath" => nothing(m.m_set_bath(i(0), f(1), f(2))),
        "m_set_frame" => nothing(m.m_set_frame(f(0), f(1), f(2), f(3))),
        "k_reset" => nothing(m.k_reset()),
        "k_column" => m.k_column(i(0), f(1), f(2), f(3), hash(4)),
        "k_hold" => nothing(m.k_hold(i(0))),
        "k_steps" => m.k_steps(i(0)),
        other => panic!("no export {other}"),
    };
    Cell::Int(ret as i64)
}

/// A script of [`NAMES`] on a new instance.
pub fn run(name: &'static str, tables: Tables, h: &Hashes) -> VRun {
    let mut m = start(tables);
    let mut recs = Vec::new();
    for s in script(name, tables.3) {
        if s.name == "@f64" {
            match s.args[..] {
                [I(WALLS_AT), F(lo), F(hi)] => m.write_walls(lo, hi),
                _ => panic!("the scripts write the walls and nothing else"),
            }
            continue;
        }
        let ret = export(&mut m, h, &s);
        recs.push(record(&m, ret));
    }
    VRun { name, recs, end: m }
}

/// Every script, each on a thread of its own, in the order of [`NAMES`].
pub fn run_all(tables: Tables, h: &Hashes) -> Vec<VRun> {
    std::thread::scope(|s| {
        let runs: Vec<_> = NAMES.iter().map(|n| s.spawn(move || run(n, tables, h))).collect();
        runs.into_iter().map(|r| r.join().expect("a script runs")).collect()
    })
}

// ------------------------------------------------------------------------------------------- the flow's scripts

/// Six numbers that no text types, in `f_law`'s order: W/m/K for ice, liquid and vapour, J/kg/K for the three. They
/// are declared, each apart from the typed one, so that a number left in the text shows.
pub const SIX: [f64; 6] = [1.4, 0.8, 0.045, 3400.0, 5300.0, 2500.0];
/// S5f's scripts that run on them: water that freezes from its top and boils over its floor, its hot and its cold
/// walls, and a box whose guard gives heat. Between them they read all six (V0 (e)).
pub const FLOWS: [&str; 4] = ["freeze5", "hot5", "cold5", "rise"];
pub const FLOW_FIELDS: [&str; 5] = ["label", "digest", "time", "state", "chain"];

/// S5f's script on a flow that is handed `law` first.
pub fn flow_run(name: &str, sheet: &[u8], law: [f64; 6]) -> Run<'static> {
    let mut run = Run::new(Phases::new(), 0, water5f::is_short(name), None);
    run.flow = Flow::new_unhanded(water5f::booted(sheet));
    let [a, b, c, d, e, f] = law;
    assert_eq!(run.flow.f_law(a, b, c, d, e, f), 0, "the six are taken");
    run.steps(&water5f::steps(name));
    run
}

/// A step of the handing's own script.
#[derive(Clone, Copy, Debug)]
pub enum Hand {
    /// The sheet's boot.
    Boot,
    Law([f64; 6]),
    Flow(Call),
}

/// The handing (B3): every refusal of `f_law` and of `f_begin` before it, and what a refused or a second handing
/// leaves of a box that is laid.
pub fn hand_list() -> Vec<Hand> {
    let c = water5f::cube(5);
    let begin = |nx: i32, dx: f64| Hand::Flow(Call::Begin(nx, c.1, c.2, dx, c.4, c.5, ATM, G0));
    let mut v = vec![begin(5, c.3), Hand::Boot, begin(5, c.3), begin(0, c.3)];
    for k in 0..6 {
        for bad in [0.0, -1.0, 1.0e6, f64::INFINITY, f64::NAN] {
            let mut six = SIX;
            six[k] = bad;
            v.push(Hand::Law(six));
        }
    }
    v.extend([begin(5, c.3), Hand::Law(SIX), begin(0, c.3), begin(5, 0.0), begin(5, c.3)]);
    v.extend([Call::Pool(300.0, 2.5 * c.5), Call::Settle(20, 1700.0), Call::Heat(HEAT), Call::Face(4, 1, 640.0)].map(Hand::Flow));
    v.push(Hand::Flow(Call::Ticks(20)));
    // a refused handing leaves the six as they stood; a second one changes the ticks after it
    v.extend([Hand::Law([0.0; 6]), Hand::Flow(Call::Ticks(20)), Hand::Law(crate::water5::flow::TYPED)]);
    v.extend([Hand::Flow(Call::Ticks(20)), begin(5, c.3)]);
    // the ends of the range: the least double over 0.0 and the greatest under 1.0e6
    v.push(Hand::Law([f64::from_bits(1), 999_999.999_999_999_9, 1.0, 1.0, 1.0, 1.0]));
    v
}

/// The handing's calls and their answers: the call, its return, `f_why`, `f_refusals` and `f_digest` after it.
pub fn hand_run(sheet: &[u8]) -> Vec<(Hand, i32, i32, i32, u64)> {
    let mut f = Flow::new_unhanded(Phases::new());
    let mut out = Vec::new();
    for s in hand_list() {
        let ret = match s {
            Hand::Boot => {
                assert_eq!(f.ph.p_boot(sheet), crate::water5p::SHEET_NE, "the sheet boots");
                0
            }
            Hand::Law([a, b, c, d, e, g]) => f.f_law(a, b, c, d, e, g),
            Hand::Flow(c) => match c.on(&mut f) {
                water5f::Ret::I(r) => r,
                other => panic!("{other:?} is no i32"),
            },
        };
        out.push((s, ret, f.f_why(), f.f_refusals(), f.f_digest()));
    }
    out
}

// ------------------------------------------------------------------------------------------- the pins' text

fn hex(x: u64) -> String {
    format!("\"0x{x:016x}\"")
}

fn cell_json(c: &Cell) -> String {
    match c {
        Cell::Int(x) => x.to_string(),
        Cell::Bits(x) => hex(*x),
        Cell::Row(_) => panic!("no field of a record is a row"),
    }
}

/// An f64 as a decimal of nine characters at the most, which reads back as itself, or else as its bits.
fn real_json(x: f64) -> String {
    let s = format!("{x}");
    if s.len() <= 9 && x.is_finite() && x.to_bits() != (-0.0f64).to_bits() {
        s
    } else {
        hex(x.to_bits())
    }
}

fn step_json(s: &Step) -> String {
    let arg = |a: &Arg| match *a {
        I(x) => x.to_string(),
        F(x) => real_json(x),
        H(n, _) => format!("\"{n}\""),
    };
    format!("[\"{}\",[{}]]", s.name, s.args.iter().map(arg).collect::<Vec<_>>().join(","))
}

fn hand_json(s: &Hand) -> String {
    let (name, args): (&str, Vec<String>) = match *s {
        Hand::Boot => ("@boot", Vec::new()),
        Hand::Law(six) => ("f_law", six.map(real_json).to_vec()),
        Hand::Flow(c) => match c {
            Call::Begin(a, b, c, d, e, f, p, g) => {
                ("f_begin", [a, b, c].map(|x| x.to_string()).into_iter().chain([d, e, f, p, g].map(real_json)).collect())
            }
            Call::Pool(t, h) => ("f_pool", vec![real_json(t), real_json(h)]),
            Call::Settle(n, s) => ("f_settle", vec![n.to_string(), real_json(s)]),
            Call::Heat(r) => ("f_heat", vec![real_json(r)]),
            Call::Face(s, k, t) => ("f_face", vec![s.to_string(), k.to_string(), real_json(t)]),
            Call::Ticks(n) => ("f_ticks", vec![n.to_string()]),
            other => panic!("{other:?} is no call of the handing's"),
        },
    };
    format!("\"{name}\",[{}]", args.join(","))
}

/// `pins5v.json`'s text.
pub fn pins_json(h: &Hashes, map: &[u8], runs: &[VRun], flows: &[(&str, Run)], hand: &[(Hand, i32, i32, i32, u64)]) -> String {
    let quoted = |v: &[&str]| v.iter().map(|x| format!("\"{x}\"")).collect::<Vec<_>>().join(",");
    let lines = |name: &str, v: Vec<String>| format!("\"{name}\":[\n{}]", v.join(",\n"));
    let named: Vec<String> = h.0.iter().map(|(n, x)| format!("\"{n}\":{}", hex(*x))).collect();
    let calls: Vec<String> = NAMES.iter().map(|n| lines(n, script(n, map).iter().map(step_json).collect())).collect();
    let rec = |c: &Vec<Cell>| format!("[{}]", c.iter().map(cell_json).collect::<Vec<_>>().join(","));
    let scripts: Vec<String> = runs.iter().map(|r| lines(r.name, r.recs.iter().map(rec).collect())).collect();
    let flow = |(name, r): &(&str, Run)| {
        let one = |x: &water5f::Rec| {
            let chain = x.chain.map_or("null".to_string(), hex);
            format!("[\"{}\",{},{},{},{chain}]", x.label, hex(x.digest), hex(x.time.to_bits()), hex(x.state))
        };
        format!("{{\"name\":\"{name}\",\"calls\":{},\n\"records\":[\n{}]}}", r.calls, r.recs.iter().map(one).collect::<Vec<_>>().join(",\n"))
    };
    let answer = |(s, ret, why, refusals, digest): &(Hand, i32, i32, i32, u64)| {
        format!("[{},{ret},{why},{refusals},{}]", hand_json(s), hex(*digest))
    };
    format!(
        "{{\n\"tier\":\"S5v\",\n\"brief\":\"engine/kernel/briefs/SHEET.md\",\n\"law\":\"{LAW}\",\n\"hashes\":{{{}}},\n\
         \"fields\":[{}],\n\"calls\":{{\n{}\n}},\n\"scripts\":{{\n{}\n}},\n\
         \"six\":[{}],\n\"flow_fields\":[{}],\n\"flow\":[\n{}\n],\n\
         \"hand_fields\":[\"call\",\"arguments\",\"return\",\"f_why\",\"f_refusals\",\"f_digest\"],\n\"hand\":[\n{}\n]\n}}\n",
        named.join(","),
        quoted(&FIELDS),
        calls.join(",\n"),
        scripts.join(",\n"),
        SIX.map(real_json).join(","),
        quoted(&FLOW_FIELDS),
        flows.iter().map(flow).collect::<Vec<_>>().join(",\n"),
        hand.iter().map(answer).collect::<Vec<_>>().join(",\n")
    )
}
