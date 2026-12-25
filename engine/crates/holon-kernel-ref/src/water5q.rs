//! S5q, the allocator's price for each composite (`engine/kernel/briefs/PRICE.md`): the scripts of B10 on the
//! referee's price (`water5::price`), and the records `examples/pin5q.rs` writes as `kernel/pins5q.json` and,
//! for `worth5`, as `kernel/pins5q_w.json` (`kernel/PINS5Q_SHAPE.md`).
//!
//! A script is a list of calls. The kernel's gate writes the same lists from the brief and reads its own text
//! of them against `ops_fnv`, so the two are known to run one program.

use crate::nucleus3::fnv_bytes;
use crate::water5::price::{fnv_on, FNV_BASIS};
use crate::water5::{Mirror, Table5};
use std::fmt::Write as _;

/// LAW(3)'s guard, angstrom.
pub const GUARD: f64 = 1.0e-6;
/// `cap5`'s two words: a NaN by its bits, and 1.0e160.
pub const NAN_BITS: u64 = 0x7FF8_0000_0000_0000;
pub const BIG: f64 = 1.0e160;

/// One call of a script.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Op {
    /// `m_boot()`.
    Boot,
    /// `m_init(1, fnv1)`.
    Init,
    /// `m_init_b(5, fnv1)`.
    InitB,
    /// `m_set_bath(on, t0, tau)`.
    Bath(i32, f64, f64),
    /// `m_frame(1)`.
    Frame,
    /// `m_drain()`.
    Drain,
    /// FOCUS: `m_set_focus(0.5 side5, 0.5 side5, cz)`, `cz` the mean of the molecules' site-0 z now.
    Focus,
    /// `m_set_rule(r)`.
    Rule(i32),
    /// `m_set_guard(g)`.
    Guard(f64),
    /// `q_alloc(sel, budget)`.
    QAlloc(i32, i64),
    /// `m_alloc(kind, budget)`.
    MAlloc(i32, i64),
    /// `m_use_alloc()`.
    UseAlloc,
    /// `m_set_frame(0.5 side5, 0.5 side5, cz, half)`, `cz` the last FOCUS's.
    SetFrame(f64),
    /// `cap5`'s write: these bits over the x word of V5 at the first site of the lowest member of the first
    /// candidate whose `g` is 2 or more.
    Poke(u64),
}

fn hx(v: f64) -> String {
    format!("0x{:016x}", v.to_bits())
}

/// What a script carries from one call to a later one: the last FOCUS's `cz`.
#[derive(Clone, Copy, Debug, Default)]
pub struct Ctx {
    pub cz: f64,
}

/// `cz` of FOCUS: the `n5` site-0 z summed from 0.0 ascending, divided by `f64(n5)`.
pub fn mean_z(m: &Mirror) -> f64 {
    let n = m.m_n() as usize;
    let r = m.r5();
    let mut cz = 0.0f64;
    for i in 0..n {
        cz = cz + r[3 * i][2];
    }
    cz / (n as f64)
}

impl Op {
    /// The call as text: its name, then its arguments, integers in decimal and doubles as their 64 bits.
    pub fn text(&self) -> String {
        match *self {
            Op::Boot => "boot".to_string(),
            Op::Init => "init".to_string(),
            Op::InitB => "initb".to_string(),
            Op::Bath(on, t0, tau) => format!("bath {on} {} {}", hx(t0), hx(tau)),
            Op::Frame => "frame".to_string(),
            Op::Drain => "drain".to_string(),
            Op::Focus => "focus".to_string(),
            Op::Rule(r) => format!("rule {r}"),
            Op::Guard(g) => format!("guard {}", hx(g)),
            Op::QAlloc(sel, b) => format!("q {sel} {b}"),
            Op::MAlloc(kind, b) => format!("m {kind} {b}"),
            Op::UseAlloc => "use".to_string(),
            Op::SetFrame(half) => format!("setframe {}", hx(half)),
            Op::Poke(bits) => format!("poke 0x{bits:016x}"),
        }
    }

    /// The call made on a mirror; its return as the kernel's, widened (0 where the kernel's call returns
    /// nothing).
    pub fn run(&self, m: &mut Mirror, t: &Table5, ctx: &mut Ctx) -> i64 {
        match *self {
            Op::Boot => {
                m.m_boot();
                0
            }
            Op::Init => m.m_init(1, t.fnv1()) as i64,
            Op::InitB => m.m_init_b(5, t.fnv1()) as i64,
            Op::Bath(on, t0, tau) => {
                m.m_set_bath(on, t0, tau);
                0
            }
            Op::Frame => m.m_frame(1) as i64,
            Op::Drain => m.m_drain() as i64,
            Op::Focus => {
                ctx.cz = mean_z(m);
                let half = 0.5 * m.m_side();
                m.m_set_focus(half, half, ctx.cz);
                0
            }
            Op::Rule(r) => m.m_set_rule(r) as i64,
            Op::Guard(g) => m.m_set_guard(g) as i64,
            Op::QAlloc(sel, b) => m.q_alloc(sel, b) as i64,
            Op::MAlloc(kind, b) => m.m_alloc(kind, b) as i64,
            Op::UseAlloc => {
                m.m_use_alloc();
                0
            }
            Op::SetFrame(half) => {
                let c = 0.5 * m.m_side();
                m.m_set_frame(c, c, ctx.cz, half);
                0
            }
            Op::Poke(bits) => {
                let j = m.q_rows().iter().position(|r| r.g >= 2).expect("a candidate of two members or more");
                let first = m.q_rows()[j].first as usize;
                m.q_poke_v(3 * first, 0, bits);
                j as i64
            }
        }
    }
}

/// A script's calls as one text, the calls joined by `;`. Its FNV-1a 64 is pinned.
pub fn ops_text(ops: &[Op]) -> String {
    ops.iter().map(|o| o.text()).collect::<Vec<_>>().join(";")
}

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 11] =
    ["price5", "rows5", "book5", "ends5a1", "ends5a3", "ends5u", "ends5b1", "ends5b3", "cap5n", "cap5b", "refuse"];

/// `price5`'s and the arms' budgets of marks.
pub const BUDGETS: [i64; 6] = [72, 144, 216, 288, 360, 432];

/// START(w) of B10.
fn start(v: &mut Vec<Op>, w: usize) {
    v.push(Op::Boot);
    v.push(Op::Init);
    v.push(Op::Bath(0, 300.0, 0.5));
    for _ in 0..w {
        v.push(Op::Frame);
        v.push(Op::Drain);
    }
}

/// LAW(r) of B10.
fn law(v: &mut Vec<Op>, r: i32) {
    v.push(Op::Rule(r));
    if r == 3 {
        v.push(Op::Guard(GUARD));
    }
}

/// The calls of a script of B10. `ends5a<r>` is `ends5(r)`'s framed run, `ends5u` the unframed run beside it,
/// `ends5b<r>` its second instance; `cap5n` and `cap5b` are `cap5`'s two instances.
pub fn script(name: &str) -> Vec<Op> {
    let mut v = Vec::new();
    match name {
        "price5" => {
            start(&mut v, 12);
            v.push(Op::Focus);
            for r in [0, 1, 3] {
                law(&mut v, r);
                for b in BUDGETS {
                    v.push(Op::QAlloc(0, b));
                    v.push(Op::MAlloc(1, b));
                    v.push(Op::QAlloc(1, b));
                }
            }
        }
        "rows5" => {
            v.push(Op::Boot);
            v.push(Op::InitB);
            v.push(Op::Bath(0, 300.0, 0.5));
            for _ in 0..3 {
                v.push(Op::Frame);
                v.push(Op::Drain);
            }
            v.push(Op::Focus);
            law(&mut v, 1);
            v.push(Op::QAlloc(1, 216));
            law(&mut v, 3);
            v.push(Op::QAlloc(1, 216));
            v.push(Op::UseAlloc);
            v.push(Op::Frame);
            v.push(Op::Drain);
            v.push(Op::QAlloc(1, 216));
        }
        "book5" => {
            start(&mut v, 12);
            v.push(Op::Focus);
            for k in 0..12 {
                v.push(Op::QAlloc(1, 216));
                if k == 0 {
                    v.push(Op::UseAlloc);
                }
                v.push(Op::Frame);
                v.push(Op::Drain);
            }
        }
        "ends5a1" | "ends5a3" => {
            let r = if name == "ends5a1" { 1 } else { 3 };
            start(&mut v, 12);
            v.push(Op::Focus);
            law(&mut v, r);
            v.push(Op::QAlloc(1, 432));
            v.push(Op::UseAlloc);
            for _ in 0..16 {
                v.push(Op::Frame);
                v.push(Op::Drain);
                v.push(Op::QAlloc(1, 432));
            }
        }
        "ends5u" => start(&mut v, 28),
        "ends5b1" | "ends5b3" => {
            let r = if name == "ends5b1" { 1 } else { 3 };
            start(&mut v, 12);
            v.push(Op::Focus);
            law(&mut v, r);
            v.push(Op::QAlloc(1, 0));
        }
        "cap5n" | "cap5b" => {
            start(&mut v, 12);
            v.push(Op::Focus);
            law(&mut v, 1);
            v.push(Op::QAlloc(1, 216));
            v.push(Op::Poke(if name == "cap5n" { NAN_BITS } else { BIG.to_bits() }));
            v.push(Op::QAlloc(1, 216));
        }
        "refuse" => {
            v.push(Op::Boot);
            v.push(Op::QAlloc(1, 216));
            v.push(Op::Init);
            v.push(Op::Bath(0, 300.0, 0.5));
            for _ in 0..12 {
                v.push(Op::Frame);
                v.push(Op::Drain);
            }
            v.push(Op::Focus);
            v.push(Op::QAlloc(2, 216));
            v.push(Op::QAlloc(-1, 216));
            v.push(Op::QAlloc(1, -1));
            v.push(Op::QAlloc(2, -1));
            v.push(Op::Rule(2));
            v.push(Op::QAlloc(1, 216));
            v.push(Op::Rule(1));
            v.push(Op::QAlloc(1, 216));
            v.push(Op::SetFrame(6.0));
            v.push(Op::QAlloc(1, 216));
        }
        other => panic!("no script {other}"),
    }
    v
}

/// `refuse`'s `q_alloc` calls in order: the return and `q_why` after it, as B10 lists them. The call that is
/// taken returns its count, written here as 0 and read from the run.
pub const REFUSE_CODES: [(i32, i32); 8] = [(-1, 3), (-1, 1), (-1, 1), (-1, 2), (-1, 1), (-1, 5), (0, 5), (-1, 4)];

/// What a script returned and stood at after one call.
#[derive(Clone, Copy, Debug)]
pub struct QCall {
    pub ret: i64,
    pub why: i32,
    pub refusals: i32,
    /// `q_digest` and `m_state_digest`.
    pub qdig: u64,
    pub state: u64,
    /// FNV-1a 64 of the `n5` bytes `afine[m]`.
    pub afine: u64,
    pub spent: i64,
    pub held: i64,
    pub over: i64,
    /// After an `m_alloc`: the hashes of CAND5's rows and of ORDER5's entries, and 0. After an `m_frame`: the
    /// first ledger row whose `dir` is 1, 2 or 4, as its `dir`, its quantity's bits and its price word's bits
    /// (three zeros when the frame posts none). Else zeros.
    pub extra: [u64; 3],
}

/// FNV-1a 64 of the `n5` bytes the gate reads at MOL5 `+ 32 m + 24`.
pub fn afine_fnv(m: &Mirror) -> u64 {
    let n = m.m_n() as usize;
    fnv_bytes(&m.afine_bytes()[..n])
}

/// The first ledger row whose `dir` is 1, 2 or 4: `(dir, quantity, price word)`.
pub fn hand_row(m: &Mirror) -> Option<(i32, f64, f64)> {
    for k in 0..m.ledger_count() as usize {
        let (_, _, dir, quantity, price) = m.ledger_row(k);
        if dir == 1 || dir == 2 || dir == 4 {
            return Some((dir, quantity, price));
        }
    }
    None
}

pub fn call_rec(m: &Mirror, op: &Op, ret: i64) -> QCall {
    let extra = match op {
        Op::MAlloc(..) => {
            let nc = m.ncand();
            [fnv_bytes(&m.cand_bytes()[..48 * nc]), fnv_bytes(&m.order_bytes()[..4 * nc]), 0]
        }
        Op::Frame => match hand_row(m) {
            Some((dir, q, p)) => [dir as u64, q.to_bits(), p.to_bits()],
            None => [0, 0, 0],
        },
        _ => [0, 0, 0],
    };
    QCall {
        ret,
        why: m.q_why(),
        refusals: m.q_refusals(),
        qdig: m.q_digest(),
        state: m.m_state_digest(),
        afine: afine_fnv(m),
        spent: m.q_spent(),
        held: m.q_heldmarks(),
        over: m.q_over(),
        extra,
    }
}

#[derive(Clone, Debug)]
pub struct QRun {
    pub name: String,
    pub ops: Vec<Op>,
    pub ops_fnv: u64,
    pub calls: Vec<QCall>,
}

/// A script on a new mirror of the walk's size (the flow module's `N_MAX`, 1,440).
pub fn run(name: &str, t: &Table5) -> QRun {
    run_with(name, t, 0, &mut |_, _, _, _| {})
}

/// The same with one of the referee's planted faults (`water5::price::Price::plant`; 0: none), and a reader
/// called after every call with the call's index, the call, its return and the mirror.
pub fn run_with(name: &str, t: &Table5, plant: u32, see: &mut dyn FnMut(usize, &Op, i64, &Mirror)) -> QRun {
    let ops = script(name);
    let mut m = Mirror::new_walk(t);
    m.price.plant = plant;
    let mut ctx = Ctx::default();
    let mut calls = Vec::with_capacity(ops.len());
    for (k, op) in ops.iter().enumerate() {
        let ret = op.run(&mut m, t, &mut ctx);
        calls.push(call_rec(&m, op, ret));
        see(k, op, ret, &m);
    }
    QRun { name: name.to_string(), ops_fnv: fnv_bytes(ops_text(&ops).as_bytes()), ops, calls }
}

/// Every script, in the order of `NAMES`.
pub fn run_all(t: &Table5) -> Vec<QRun> {
    NAMES.iter().map(|n| run(n, t)).collect()
}

// --------------------------------------------------------------------------------------------------- worth5

/// An arm of `worth5` (B10): `O(B)` reads 1 for every candidate at budget B; `P(B)` reads the price at the
/// marks `O(B)`'s rule spends on the same state.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Arm {
    O(i64),
    P(i64),
}

impl Arm {
    pub fn text(&self) -> String {
        match *self {
            Arm::O(b) => format!("O{b}"),
            Arm::P(b) => format!("P{b}"),
        }
    }
}

/// An arm's standing at one of the reads.
#[derive(Clone, Copy, Debug)]
pub struct WRead {
    pub h: i32,
    pub chain: u64,
    /// `d(h)`, angstrom.
    pub d: f64,
    /// `q_spent`, `q_heldmarks` and `q_over` of the last call.
    pub spent: i64,
    pub held: i64,
    pub over: i64,
    pub trans: i64,
    pub work: f64,
    pub refusals: i32,
}

/// An arm from one start.
#[derive(Clone, Debug, Default)]
pub struct WCell {
    /// The allocations made: the calls whose marks the frames run on.
    pub allocs: i32,
    /// `q_spent` summed over them.
    pub spent: i64,
    /// `P`: the marks selector 0 spent before each, summed; 0 for `O`.
    pub s: i64,
    /// `P`: the allocations whose `q_spent` is above its `s`.
    pub above: i32,
    /// The allocations whose `q_over` is above 0, and those with a price at the cap.
    pub overs: i32,
    pub caps: i32,
    pub reads: Vec<WRead>,
}

#[derive(Clone, Debug)]
pub struct WRule {
    pub rule: i32,
    pub arms: Vec<Arm>,
    /// `cells[arm][start]`.
    pub cells: Vec<Vec<WCell>>,
}

/// The arms of several laws from the starts of one unframed run.
#[derive(Clone, Debug)]
pub struct WSet {
    pub w0: i32,
    pub stride: i32,
    pub starts: usize,
    pub frames: i32,
    pub reads: Vec<i32>,
    /// U's `m_state_digest` at each start, and at each read after it.
    pub u_start: Vec<u64>,
    pub u_read: Vec<Vec<u64>>,
    pub rules: Vec<WRule>,
}

/// `worth5`'s plan (B10): the laws and their arms.
pub fn worth5_plan() -> Vec<(i32, Vec<Arm>)> {
    vec![
        (1, vec![Arm::O(288), Arm::O(360), Arm::O(432), Arm::P(288), Arm::P(360)]),
        (3, vec![Arm::O(144), Arm::O(216), Arm::O(288), Arm::O(360), Arm::P(144), Arm::P(216), Arm::P(288)]),
    ]
}

/// `arms5`'s plan: the same calls from two starts the brief's scratch runs read, eight frames an arm.
pub fn arms5_plan() -> Vec<(i32, Vec<Arm>)> {
    vec![(1, vec![Arm::O(288), Arm::P(288)]), (3, vec![Arm::O(216), Arm::P(216)])]
}

/// Site 0 of every molecule.
fn site0(m: &Mirror) -> Vec<[f64; 3]> {
    let n = m.m_n() as usize;
    let r = m.r5();
    (0..n).map(|i| r[3 * i]).collect()
}

/// `d(h)` of B10: the root of the mean over the molecules of the squared distance of site 0, the sum from 0.0
/// over m ascending, a term `(dx dx + dy dy) + dz dz`.
pub fn apart(a: &[[f64; 3]], u: &[[f64; 3]]) -> f64 {
    let mut acc = 0.0f64;
    for m in 0..a.len() {
        let dx = a[m][0] - u[m][0];
        let dy = a[m][1] - u[m][1];
        let dz = a[m][2] - u[m][2];
        acc = acc + (((dx * dx) + (dy * dy)) + (dz * dz));
    }
    (acc / (a.len() as f64)).sqrt()
}

fn link(chain: &mut u64, v: u64) {
    *chain = fnv_on(*chain, &v.to_le_bytes());
}

/// One allocation of an arm: its calls linked into the chain and counted into the cell.
fn arm_alloc(a: &mut Mirror, arm: Arm, chain: &mut u64, cell: &mut WCell) {
    match arm {
        Arm::O(b) => {
            let r = a.q_alloc(0, b);
            link(chain, r as i64 as u64);
            link(chain, a.q_digest());
        }
        Arm::P(b) => {
            let r0 = a.q_alloc(0, b);
            link(chain, r0 as i64 as u64);
            link(chain, a.q_digest());
            let s = a.q_spent();
            let r1 = a.q_alloc(1, s);
            link(chain, r1 as i64 as u64);
            link(chain, a.q_digest());
            cell.s += s;
            if a.q_spent() > s {
                cell.above += 1;
            }
        }
    }
    cell.allocs += 1;
    cell.spent += a.q_spent();
    if a.q_over() > 0 {
        cell.overs += 1;
    }
    if a.price.qcap > 0 {
        cell.caps += 1;
    }
}

/// An arm from a start: `snap` is U at the start, `uo[k]` U's site 0 after frame `reads[k]`.
pub fn run_arm(snap: &Mirror, rule: i32, arm: Arm, uo: &[Vec<[f64; 3]>], frames: i32, reads: &[i32]) -> WCell {
    let mut a = snap.clone();
    assert_eq!(a.m_set_rule(rule), 0, "m_set_rule({rule}) is taken");
    if rule == 3 {
        assert_eq!(a.m_set_guard(GUARD), 0, "m_set_guard is taken");
    }
    let cz = mean_z(&a);
    let half = 0.5 * a.m_side();
    a.m_set_focus(half, half, cz);
    let mut chain = FNV_BASIS;
    let mut cell = WCell::default();
    arm_alloc(&mut a, arm, &mut chain, &mut cell);
    a.m_use_alloc();
    for h in 1..=frames {
        let r = a.m_frame(1);
        link(&mut chain, r as i64 as u64);
        link(&mut chain, a.m_state_digest());
        a.m_drain();
        if let Some(k) = reads.iter().position(|&x| x == h) {
            cell.reads.push(WRead {
                h,
                chain,
                d: apart(&site0(&a), &uo[k]),
                spent: a.q_spent(),
                held: a.q_heldmarks(),
                over: a.q_over(),
                trans: a.m_transitions(),
                work: a.m_work(),
                refusals: a.m_refusals(),
            });
        }
        if h < frames {
            arm_alloc(&mut a, arm, &mut chain, &mut cell);
        }
    }
    cell
}

/// The arms of `plan` from `starts` starts of one unframed run of scene 1: start i is the run after
/// `w0 + stride i` frames. `see` is called as each start is done.
pub fn worth_set(
    t: &Table5,
    plan: &[(i32, Vec<Arm>)],
    w0: i32,
    stride: i32,
    starts: usize,
    frames: i32,
    reads: &[i32],
    see: &mut dyn FnMut(usize),
) -> WSet {
    assert!(frames <= stride, "an arm ends before the next start");
    let mut u = Mirror::new_walk(t);
    u.m_boot();
    assert_eq!(u.m_init(1, t.fnv1()), 1, "m_init(1, fnv1) is taken");
    u.m_set_bath(0, 300.0, 0.5);
    let mut rules: Vec<WRule> =
        plan.iter().map(|(rule, arms)| WRule { rule: *rule, arms: arms.clone(), cells: vec![Vec::new(); arms.len()] }).collect();
    let mut u_start = Vec::new();
    let mut u_read = Vec::new();
    let mut frame = 0;
    for i in 0..starts {
        let w = w0 + stride * i as i32;
        while frame < w {
            u.m_frame(1);
            u.m_drain();
            frame += 1;
        }
        let snap = u.clone();
        u_start.push(u.m_state_digest());
        let mut uo = Vec::new();
        let mut ur = Vec::new();
        for h in 1..=frames {
            u.m_frame(1);
            u.m_drain();
            frame += 1;
            if reads.contains(&h) {
                uo.push(site0(&u));
                ur.push(u.m_state_digest());
            }
        }
        u_read.push(ur);
        for wr in rules.iter_mut() {
            for (k, arm) in wr.arms.clone().iter().enumerate() {
                wr.cells[k].push(run_arm(&snap, wr.rule, *arm, &uo, frames, reads));
            }
        }
        see(i);
    }
    WSet { w0, stride, starts, frames, reads: reads.to_vec(), u_start, u_read, rules }
}

/// `arms5`: the arms' calls from starts 10 and 50, eight frames an arm, read after frames 1, 2, 4, 8.
pub fn arms5(t: &Table5) -> WSet {
    worth_set(t, &arms5_plan(), 10, 40, 2, 8, &[1, 2, 4, 8], &mut |_| {})
}

/// `worth5` (B10): twenty starts from frame 810, 40 frames apart, 32 frames an arm.
pub fn worth5(t: &Table5, see: &mut dyn FnMut(usize)) -> WSet {
    worth_set(t, &worth5_plan(), 810, 40, 20, 32, &[1, 2, 4, 8, 16, 32], see)
}

// ------------------------------------------------------------------------------------------- the pins' text

fn h(x: f64) -> String {
    format!("\"0x{:016x}\"", x.to_bits())
}

fn hd(x: u64) -> String {
    format!("\"0x{:016x}\"", x)
}

fn call_json(c: &QCall, op: &Op) -> String {
    let mut s = format!(
        "[{},{},{},{},{},{},{},{},{}",
        c.ret,
        c.why,
        c.refusals,
        hd(c.qdig),
        hd(c.state),
        hd(c.afine),
        c.spent,
        c.held,
        c.over
    );
    match op {
        Op::MAlloc(..) => {
            let _ = write!(s, ",{},{}", hd(c.extra[0]), hd(c.extra[1]));
        }
        Op::Frame => {
            let _ = write!(s, ",{},{},{}", c.extra[0], hd(c.extra[1]), hd(c.extra[2]));
        }
        _ => {}
    }
    s.push(']');
    s
}

fn set_json(w: &WSet) -> String {
    let mut s = String::new();
    let _ = write!(
        s,
        "{{\"w0\":{},\"stride\":{},\"starts\":{},\"frames\":{},\"reads\":[{}],\n",
        w.w0,
        w.stride,
        w.starts,
        w.frames,
        w.reads.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(",")
    );
    let _ = write!(s, "\"u_start\":[{}],\n", w.u_start.iter().map(|x| hd(*x)).collect::<Vec<_>>().join(","));
    let _ = write!(
        s,
        "\"u_read\":[{}],\n",
        w.u_read
            .iter()
            .map(|r| format!("[{}]", r.iter().map(|x| hd(*x)).collect::<Vec<_>>().join(",")))
            .collect::<Vec<_>>()
            .join(",\n")
    );
    s.push_str("\"rules\":[\n");
    for (ri, wr) in w.rules.iter().enumerate() {
        let _ = write!(
            s,
            "{{\"rule\":{},\"arms\":[{}],\"cells\":[\n",
            wr.rule,
            wr.arms.iter().map(|a| format!("\"{}\"", a.text())).collect::<Vec<_>>().join(",")
        );
        for (ai, cells) in wr.cells.iter().enumerate() {
            s.push_str("[\n");
            for (ci, c) in cells.iter().enumerate() {
                let reads = c
                    .reads
                    .iter()
                    .map(|r| {
                        format!(
                            "[{},{},{},{},{},{},{},{},{}]",
                            r.h,
                            hd(r.chain),
                            h(r.d),
                            r.spent,
                            r.held,
                            r.over,
                            r.trans,
                            h(r.work),
                            r.refusals
                        )
                    })
                    .collect::<Vec<_>>()
                    .join(",");
                let _ = write!(
                    s,
                    "{{\"allocs\":{},\"spent\":{},\"s\":{},\"above\":{},\"overs\":{},\"caps\":{},\"reads\":[{}]}}{}\n",
                    c.allocs,
                    c.spent,
                    c.s,
                    c.above,
                    c.overs,
                    c.caps,
                    reads,
                    if ci + 1 < cells.len() { "," } else { "" }
                );
            }
            let _ = write!(s, "]{}\n", if ai + 1 < wr.cells.len() { "," } else { "" });
        }
        let _ = write!(s, "]}}{}\n", if ri + 1 < w.rules.len() { "," } else { "" });
    }
    s.push_str("]}");
    s
}

/// `pins5q.json`: the scripts' records and `arms5`'s.
pub fn pins_json(t: &Table5, runs: &[QRun], arms: &WSet) -> String {
    let mut s = String::new();
    s.push_str("{\n\"tier\":\"S5q\",\n\"brief\":\"engine/kernel/briefs/PRICE.md\",\n\"shape\":\"engine/kernel/PINS5Q_SHAPE.md\",\n");
    let _ = write!(s, "\"fnv1\":{},\n", hd(t.fnv1()));
    s.push_str("\"scripts\":[\n");
    for (k, r) in runs.iter().enumerate() {
        let _ = write!(s, "{{\"name\":\"{}\",\"ops_fnv\":{},\"ncalls\":{},\"calls\":[\n", r.name, hd(r.ops_fnv), r.calls.len());
        for (i, c) in r.calls.iter().enumerate() {
            let _ = write!(s, "{}{}\n", call_json(c, &r.ops[i]), if i + 1 < r.calls.len() { "," } else { "" });
        }
        let _ = write!(s, "]}}{}\n", if k + 1 < runs.len() { "," } else { "" });
    }
    s.push_str("],\n\"arms5\":");
    s.push_str(&set_json(arms));
    s.push_str("\n}\n");
    s
}

/// `pins5q_w.json`: `worth5`'s records.
pub fn worth_json(t: &Table5, w: &WSet) -> String {
    let mut s = String::new();
    s.push_str("{\n\"tier\":\"S5q\",\n\"brief\":\"engine/kernel/briefs/PRICE.md\",\n\"shape\":\"engine/kernel/PINS5Q_SHAPE.md\",\n");
    let _ = write!(s, "\"fnv1\":{},\n", hd(t.fnv1()));
    s.push_str("\"worth5\":");
    s.push_str(&set_json(w));
    s.push_str("\n}\n");
    s
}

// ------------------------------------------------------------------------------------- the worth, as text

/// The median: the middle value, or half the sum of the two middle values.
pub fn median(v: &[f64]) -> f64 {
    let mut b = v.to_vec();
    b.sort_by(|x, y| x.partial_cmp(y).expect("no NaN among the readings"));
    let n = b.len();
    if n % 2 == 1 {
        b[(n - 1) / 2]
    } else {
        0.5 * (b[n / 2 - 1] + b[n / 2])
    }
}

/// What a set's arms read, for the log: each arm's medians over the starts, and at each pair `P(B)`, `O(B)`
/// the count of starts with `d_P < d_O`, the median ratio, and, where `O(B + 72)` is run, the worth at frame 8
/// against the marks a call the price spent over `read = 1`'s (Q11).
pub fn worth_text(w: &WSet) -> String {
    let mut s = String::new();
    let nr = w.reads.len();
    let _ = writeln!(
        s,
        "{} starts w = {} + {} i of one unframed run of scene 1; {} frames an arm, read after frames {}",
        w.starts,
        w.w0,
        w.stride,
        w.frames,
        w.reads.iter().map(|x| x.to_string()).collect::<Vec<_>>().join(", ")
    );
    for wr in &w.rules {
        let _ = writeln!(s, "rule {}:", wr.rule);
        let col = |a: usize, k: usize| -> Vec<f64> { wr.cells[a].iter().map(|c| c.reads[k].d).collect() };
        let find = |arm: Arm| wr.arms.iter().position(|x| *x == arm);
        for (a, arm) in wr.arms.iter().enumerate() {
            let cells = &wr.cells[a];
            let allocs: i64 = cells.iter().map(|c| c.allocs as i64).sum();
            let spent: i64 = cells.iter().map(|c| c.spent).sum();
            let last = nr - 1;
            let _ = writeln!(
                s,
                "  {}: d, median: {}; marks a call {:.2} over {} calls; transitions {}; booked {:.1} kJ/mol; refusals {}; calls over the budget {}, at the cap {}, above s {}",
                arm.text(),
                (0..nr).map(|k| format!("{}:{:.4}", w.reads[k], median(&col(a, k)))).collect::<Vec<_>>().join(" "),
                spent as f64 / allocs as f64,
                allocs,
                median(&cells.iter().map(|c| c.reads[last].trans as f64).collect::<Vec<_>>()),
                median(&cells.iter().map(|c| c.reads[last].work).collect::<Vec<_>>()),
                cells.iter().map(|c| c.reads[last].refusals as i64).sum::<i64>(),
                cells.iter().map(|c| c.overs as i64).sum::<i64>(),
                cells.iter().map(|c| c.caps as i64).sum::<i64>(),
                cells.iter().map(|c| c.above as i64).sum::<i64>()
            );
        }
        for (a, arm) in wr.arms.iter().enumerate() {
            let Arm::P(b) = *arm else { continue };
            let Some(o) = find(Arm::O(b)) else { continue };
            let mut line = format!("  P({b}) against O({b}): starts with d_P < d_O [median d_P / d_O] at each read:");
            for k in 0..nr {
                let (dp, dq) = (col(a, k), col(o, k));
                let below = (0..dp.len()).filter(|&i| dp[i] < dq[i]).count();
                let ratio: Vec<f64> = (0..dp.len()).map(|i| dp[i] / dq[i]).collect();
                let _ = write!(line, " {}:{} [{:.4}]", w.reads[k], below, median(&ratio));
            }
            let _ = writeln!(s, "{line}");
            let _ = writeln!(
                s,
                "    transitions {} against {}; booked {:.1} against {:.1} kJ/mol",
                median(&wr.cells[a].iter().map(|c| c.reads[nr - 1].trans as f64).collect::<Vec<_>>()),
                median(&wr.cells[o].iter().map(|c| c.reads[nr - 1].trans as f64).collect::<Vec<_>>()),
                median(&wr.cells[a].iter().map(|c| c.reads[nr - 1].work).collect::<Vec<_>>()),
                median(&wr.cells[o].iter().map(|c| c.reads[nr - 1].work).collect::<Vec<_>>())
            );
            let (Some(up), Some(k8)) = (find(Arm::O(b + 72)), w.reads.iter().position(|&x| x == 8)) else { continue };
            let (mo, mp, mn) = (median(&col(o, k8)), median(&col(a, k8)), median(&col(up, k8)));
            let worth = 72.0 * ((mo - mp) / (mo - mn));
            let mean = |x: usize| {
                wr.cells[x].iter().map(|c| c.spent).sum::<i64>() as f64 / wr.cells[x].iter().map(|c| c.allocs as i64).sum::<i64>() as f64
            };
            let _ = writeln!(
                s,
                "    at frame 8: worth {:.1} marks (O({b}) {:.4}, O({}) {:.4}, P({b}) {:.4}); the price spent {:.2} marks a call over read = 1's",
                worth,
                mo,
                b + 72,
                mn,
                mp,
                mean(a) - mean(o)
            );
        }
    }
    s
}
