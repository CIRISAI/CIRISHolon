//! S5w's scripts on the referee's [`Mirror`] (`engine/kernel/SPEC_S5.md` Amendment 26 items 11 to 13, as
//! Amendment 27 completes them): `home`, `walk`, `cross`, `hop`, `stay`, `edge` and `refuse`, their records, and
//! W0 (b)'s second run, the plain referee on scene 6.
//!
//! `examples/pin5w.rs` writes the records to `kernel/pins5w.json`; `tests/kernel5w_ref.rs` is W0. The fold, the
//! placement and the counts themselves are in `water5::walk`.

use crate::nucleus3::fnv_bytes;
use crate::water5::*;

/// The addresses of item 11.
pub const A0: [i64; 3] = [4, 4, 0];
pub const A1: [i64; 3] = [13, 4, 0];
pub const A0Z: [i64; 3] = [4, 4, 1];
pub const A4: [i64; 3] = [4 + 9 * (1i64 << 32), 4, 0];
pub const A2: [i64; 3] = [POW3_25 + 4, POW3_25 + 4, 423_644_304_721];
pub const A3: [i64; 3] = [POW3_26 - 5, POW3_26 - 5, POW3_25 - 1];
pub const A3W: [i64; 3] = [POW3_26 - 14, POW3_26 - 5, POW3_25 - 1];
pub const E0: [i64; 3] = [8, 4, 0];
pub const E2: [i64; 3] = [POW3_25 - 1, 4, 0];

/// The frames W0 (b) compares at.
pub const COMPARED: [usize; 4] = [16, 32, 48, 64];
/// The floor's move and W0 (c)'s, in Å.
pub const FLOOR_MOVE: f64 = 1e-10;
pub const PLANT_MOVE: f64 = 0.01;

/// One call of a script: a look at `(u, v)`, a frame, the frame away, a placement, the counts.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Op {
    Look(u32, u32),
    Frame,
    Away,
    Place([i64; 3]),
    Counts,
}

/// A script of item 11 at its address or addresses.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Script {
    Home([i64; 3]),
    Walk([i64; 3]),
    Cross([i64; 3]),
    Hop([i64; 3], [i64; 3]),
    Stay([i64; 3]),
    Edge([i64; 3]),
}

fn plus(a: [i64; 3], d: [i64; 3]) -> [i64; 3] {
    [a[0] + d[0], a[1] + d[1], a[2] + d[2]]
}

impl Script {
    /// The script's name in the pins: `hop(4,4,0;13,4,0)`.
    pub fn name(&self) -> String {
        let a = |x: &[i64; 3]| format!("{},{},{}", x[0], x[1], x[2]);
        match self {
            Script::Home(x) => format!("home({})", a(x)),
            Script::Walk(x) => format!("walk({})", a(x)),
            Script::Cross(x) => format!("cross({})", a(x)),
            Script::Hop(x, y) => format!("hop({};{})", a(x), a(y)),
            Script::Stay(x) => format!("stay({})", a(x)),
            Script::Edge(x) => format!("edge({})", a(x)),
        }
    }

    /// The address `m_walk_begin` takes.
    pub fn start(&self) -> [i64; 3] {
        match *self {
            Script::Home(a) | Script::Walk(a) | Script::Cross(a) | Script::Stay(a) | Script::Edge(a) => a,
            Script::Hop(a, _) => a,
        }
    }

    /// A look after a placement is a look at a new place in a `hop` alone (item 13).
    pub fn is_hop(&self) -> bool {
        matches!(self, Script::Hop(..))
    }

    /// The calls after the script's beginning, in order.
    pub fn program(&self) -> Vec<Op> {
        let mut p = Vec::new();
        match *self {
            Script::Home(_) => {
                p.push(Op::Look(512, 512));
                p.extend(std::iter::repeat(Op::Frame).take(64));
                p.push(Op::Counts);
            }
            Script::Walk(a) => {
                let mut at = 0u32;
                for h in 1..=512u32 {
                    let u = 512 + 6 * (h - 1);
                    if u / 1024 > at {
                        at = u / 1024;
                        p.push(Op::Place(plus(a, [at as i64, 0, 0])));
                    }
                    p.push(Op::Look(u % 1024, 512));
                    p.push(Op::Frame);
                }
                p.push(Op::Counts);
            }
            Script::Cross(a) => {
                let (mut ax, mut ay) = (0u32, 0u32);
                for h in 1..=64u32 {
                    let (u, v) = (928 + 12 * (h - 1), 784 + 12 * (h - 1));
                    if u / 1024 > ax {
                        ax = u / 1024;
                        p.push(Op::Place(plus(a, [ax as i64, ay as i64, 0])));
                    }
                    if v / 1024 > ay {
                        ay = v / 1024;
                        p.push(Op::Place(plus(a, [ax as i64, ay as i64, 0])));
                    }
                    p.push(Op::Look(u % 1024, v % 1024));
                    p.push(Op::Frame);
                }
                p.push(Op::Counts);
            }
            Script::Hop(a, b) => {
                p.push(Op::Look(512, 512));
                p.extend(std::iter::repeat(Op::Frame).take(24));
                p.extend([Op::Away, Op::Frame, Op::Place(b), Op::Look(512, 512)]);
                p.extend(std::iter::repeat(Op::Frame).take(16));
                p.extend([Op::Away, Op::Frame, Op::Place(a), Op::Look(512, 512)]);
                p.extend(std::iter::repeat(Op::Frame).take(24));
                p.push(Op::Counts);
            }
            Script::Stay(a) => {
                p.push(Op::Look(512, 512));
                p.extend(std::iter::repeat(Op::Frame).take(24));
                p.extend([Op::Away, Op::Frame, Op::Place(a)]);
                p.extend(std::iter::repeat(Op::Frame).take(16));
                p.extend([Op::Away, Op::Frame, Op::Place(a), Op::Look(512, 512)]);
                p.extend(std::iter::repeat(Op::Frame).take(24));
                p.push(Op::Counts);
            }
            Script::Edge(_) => {
                p.push(Op::Look(942, 512));
                p.push(Op::Counts);
                for h in 1..=128 {
                    p.push(Op::Frame);
                    if h % 8 == 0 {
                        p.push(Op::Counts);
                    }
                }
            }
        }
        p
    }
}

/// The calls as text, for the pins: `L512,512;F;A;P13,4,0;C`. Its FNV-1a is pinned, so that the gate's own
/// program is known to be this one.
pub fn ops_text(ops: &[Op]) -> String {
    let parts: Vec<String> = ops
        .iter()
        .map(|o| match o {
            Op::Look(u, v) => format!("L{u},{v}"),
            Op::Frame => "F".to_string(),
            Op::Away => "A".to_string(),
            Op::Place(a) => format!("P{},{},{}", a[0], a[1], a[2]),
            Op::Counts => "C".to_string(),
        })
        .collect();
    parts.join(";")
}

/// Every script of item 11 but `refuse`, in its order.
pub fn scripts() -> Vec<Script> {
    let mut v = Vec::new();
    v.extend([A0, A1, A2, A3].map(Script::Home));
    v.extend([A0, A2, A3W].map(Script::Walk));
    v.extend([A0, A2].map(Script::Cross));
    v.extend([(A0, A1), (A0, A0Z), (A0, A4), (A0, A3), (A3, A0), (A0, plus(A0, [3, 0, 0])), (A2, plus(A2, [3, 0, 0]))].map(|(a, b)| Script::Hop(a, b)));
    v.extend([A0, A3].map(Script::Stay));
    v.extend([E0, E2].map(Script::Edge));
    v
}

/// Item 12's record after a frame.
#[derive(Clone, Copy, Debug)]
pub struct WFrame {
    pub state: u64,
    pub walk: u64,
    pub marks: u64,
    pub work: f64,
    pub ground: [f64; 3],
    pub ekin: f64,
    pub epot: f64,
    pub n: i32,
    pub live: i32,
    pub fine: i64,
    pub skip: i64,
    pub transitions: i64,
    pub refusals: i32,
    pub across: i32,
    pub span: [f64; 2],
    pub touched: i32,
    pub rows: i32,
    pub rows_fnv: u64,
}

/// Item 12's record after a placement; `before` is the frame that follows it.
#[derive(Clone, Copy, Debug)]
pub struct WPlace {
    pub before: usize,
    pub ret: i32,
    pub n: i32,
    pub bank: i32,
    pub bank_digest: u64,
    pub touched: i32,
    pub walk: u64,
    pub legs: i32,
    pub work: f64,
    pub ground: [f64; 3],
    pub addr: [i64; 3],
}

/// The counts after `after` frames: `m_walk_count(L, j, w)` in the order `L`, `j`, `w`, 1,424 words; and the
/// focus they were read at.
#[derive(Clone, Debug)]
pub struct WCounts {
    pub after: usize,
    pub addr: [i64; 3],
    pub words: Vec<u64>,
}

/// The referee's own readings over a script (item 13).
#[derive(Clone, Copy, Debug)]
pub struct WRef {
    /// `r` of section 15.8, the reach of a fine oxygen, and the framed passes read.
    pub r: f64,
    pub reach_fine: f64,
    pub passes: u64,
    pub visited: u64,
    pub skip_shadow: i64,
    pub walk_miss: u64,
    pub rest_moved: u64,
    pub ret_neq: u64,
    /// The record: the elements alive and the molecules in one, right after the beginning.
    pub live0: i32,
    pub in_elements0: usize,
    /// Over the script: the most stacks the referee held outside the window, the most the kernel banks, the
    /// most and the fewest molecules in the window, the most fine molecules after a frame.
    pub outside_most: usize,
    pub bank_most: i32,
    pub n_most: i32,
    pub n_least: i32,
    pub fine_most: usize,
}

/// A script's run.
#[derive(Clone, Debug)]
pub struct WRun {
    pub script: Script,
    pub ops_fnv: u64,
    pub begin_ret: i32,
    pub begin_addr: [i64; 3],
    pub side: f64,
    pub cz: f64,
    /// The four values each look hands `m_set_frame`.
    pub looks: Vec<[f64; 4]>,
    pub frames: Vec<WFrame>,
    pub places: Vec<WPlace>,
    pub counts: Vec<WCounts>,
    pub refe: WRef,
    /// The referee's own, for W0 (b): at each compared frame, by name, the oxygen of each molecule that has stood
    /// in the window since the walk began.
    pub trace: Vec<Vec<Option<[f64; 3]>>>,
}

/// The beginning of every script but `refuse` (item 11), on a fresh instance of the walk module.
pub fn begin(t: &Table5, a: [i64; 3]) -> (Mirror, i32) {
    let mut m = Mirror::new_walk(t);
    m.m_boot();
    assert_eq!(m.m_init_m(6, t.fnv1()), 1, "m_init_m(6, fnv1) on the walk module");
    assert_eq!(m.m_set_rule(3), 0);
    let g = m.m_side() / 9.0;
    assert_eq!(m.m_set_guard(g), 0);
    let r = m.m_walk_begin(a[0], a[1], a[2]);
    (m, r)
}

/// Every `m_walk_count(L, j, w)` of item 9, in the order `L`, `j`, `w`.
pub fn counts(m: &mut Mirror) -> Vec<u64> {
    let mut out = Vec::with_capacity(1424);
    for l in 1..=27 {
        let nj = if l == 1 {
            36
        } else if l == 27 {
            1
        } else {
            27
        };
        for j in 0..nj {
            for w in 0..2 {
                out.push(m.m_walk_count(l, j, w) as u64);
            }
        }
    }
    out
}

fn frame_rec(m: &mut Mirror) -> WFrame {
    let rows = m.ledger_bytes();
    let rec = WFrame {
        state: m.m_state_digest(),
        walk: m.m_walk_digest(),
        marks: m.m_marks_digest(),
        work: m.m_work(),
        ground: [m.m_ground(0), m.m_ground(1), m.m_ground(2)],
        ekin: m.m_e_kin(),
        epot: m.m_e_pot(),
        n: m.m_n(),
        live: m.m_live(),
        fine: m.m_fine(),
        skip: m.m_skip(),
        transitions: m.m_transitions(),
        refusals: m.m_refusals(),
        across: m.m_across(),
        span: [m.m_walk_span(0), m.m_walk_span(1)],
        touched: m.m_walk_touched(),
        rows: m.ledger_count(),
        rows_fnv: fnv_bytes(&rows),
    };
    let k = m.m_drain();
    assert_eq!(k, rec.rows);
    rec
}

/// A script on the fold. `plant` is W0 (c)'s move of every arriving generated row (0.0 for none); `trace_at`
/// the frames whose oxygens are kept for W0 (b).
pub fn run_script(t: &Table5, s: &Script, plant: f64, trace_at: &[usize]) -> WRun {
    let a = s.start();
    let (mut m, begin_ret) = begin(t, a);
    assert_eq!(begin_ret, 1, "{}: m_walk_begin is refused ({})", s.name(), m.m_walk_why());
    if plant != 0.0 {
        m.walk_plant(plant);
    }
    let side = m.m_side();
    let e = side / 9.0;
    let cz = m.m_walk_cz();
    let half = side / 12.0;
    let ops = s.program();
    let (live0, in_elements0) = m.walk_elements();
    let mut run = WRun {
        script: *s,
        ops_fnv: fnv_bytes(ops_text(&ops).as_bytes()),
        begin_ret,
        begin_addr: [m.m_walk_addr(0), m.m_walk_addr(1), m.m_walk_addr(2)],
        side,
        cz,
        looks: Vec::new(),
        frames: Vec::new(),
        places: Vec::new(),
        counts: Vec::new(),
        refe: WRef {
            r: 0.0,
            reach_fine: 0.0,
            passes: 0,
            visited: 0,
            skip_shadow: 0,
            walk_miss: 0,
            rest_moved: 0,
            ret_neq: 0,
            live0,
            in_elements0,
            outside_most: 0,
            bank_most: 0,
            n_most: m.m_n(),
            n_least: m.m_n(),
            fine_most: 0,
        },
        trace: Vec::new(),
    };
    for op in &ops {
        match *op {
            Op::Look(u, v) => {
                let (ox, oy) = (((u as f64) / 1024.0) * e, ((v as f64) / 1024.0) * e);
                assert_eq!(m.m_walk_look(ox, oy, cz, half), 0, "{}: a look is refused ({})", s.name(), m.m_walk_why());
                let fc = m.fc();
                run.looks.push([fc[0], fc[1], fc[2], m.m_fhalf()]);
            }
            Op::Away => {
                assert_eq!(m.m_walk_away(), 0);
            }
            Op::Frame => {
                m.m_frame(1);
                let rec = frame_rec(&mut m);
                run.frames.push(rec);
                let h = run.frames.len();
                let fine = (0..m.m_n() as usize).filter(|&i| m.m_coarse(i) == 0).count();
                run.refe.fine_most = run.refe.fine_most.max(fine);
                if trace_at.contains(&h) {
                    let mut by_name = vec![None; N_MESH];
                    let (names, since) = (m.walk_names().to_vec(), m.walk_since().to_vec());
                    for i in 0..m.m_n() as usize {
                        if since[i] {
                            assert!(by_name[names[i] as usize].is_none(), "two molecules of one name since the beginning");
                            by_name[names[i] as usize] = Some(m.r5()[3 * i]);
                        }
                    }
                    run.trace.push(by_name);
                }
            }
            Op::Place(b) => {
                let ret = m.m_walk_place(b[0], b[1], b[2]);
                assert!(ret >= 0, "{}: the placement at {:?} is refused ({})", s.name(), b, m.m_walk_why());
                run.places.push(WPlace {
                    before: run.frames.len() + 1,
                    ret,
                    n: m.m_n(),
                    bank: m.m_walk_bank(),
                    bank_digest: m.m_walk_bank_digest(),
                    touched: m.m_walk_touched(),
                    walk: m.m_walk_digest(),
                    legs: m.m_walk_legs(),
                    work: m.m_walk_work(),
                    ground: [m.m_walk_ground(0), m.m_walk_ground(1), m.m_walk_ground(2)],
                    addr: [m.m_walk_addr(0), m.m_walk_addr(1), m.m_walk_addr(2)],
                });
                run.refe.outside_most = run.refe.outside_most.max(m.walk_outside());
                run.refe.bank_most = run.refe.bank_most.max(m.m_walk_bank());
                run.refe.n_most = run.refe.n_most.max(m.m_n());
                run.refe.n_least = run.refe.n_least.min(m.m_n());
            }
            Op::Counts => {
                let words = counts(&mut m);
                run.counts.push(WCounts { after: run.frames.len(), addr: [m.m_walk_addr(0), m.m_walk_addr(1), m.m_walk_addr(2)], words });
            }
        }
    }
    let mr = m.mesh_read();
    run.refe.r = mr.reach_pair;
    run.refe.reach_fine = mr.reach_fine;
    run.refe.passes = mr.reach_passes;
    run.refe.visited = mr.visited;
    run.refe.skip_shadow = mr.skip_shadow;
    run.refe.walk_miss = mr.walk_miss;
    run.refe.rest_moved = mr.rest_moved;
    run.refe.ret_neq = mr.ret_neq;
    run
}

/// After each call of `refuse`: its return (0 for a call that returns nothing), `m_walk_why`,
/// `m_walk_refusals` and `m_walk_digest`.
#[derive(Clone, Copy, Debug)]
pub struct RCall {
    pub ret: i64,
    pub why: i32,
    pub refusals: i32,
    pub walk: u64,
}

/// `refuse` (item 11), on one instance of the walk module: the calls' records, and the referee's own readings
/// (sites at rest that moved, returned pairs unequal) over each of its two walks.
pub fn run_refuse(t: &Table5) -> (Vec<RCall>, [(u64, u64); 2]) {
    let mut m = Mirror::new_walk(t);
    let mut out: Vec<RCall> = Vec::new();
    fn rec(out: &mut Vec<RCall>, m: &Mirror, ret: i64) {
        out.push(RCall { ret, why: m.m_walk_why(), refusals: m.m_walk_refusals(), walk: m.m_walk_digest() });
    }
    let fnv1 = t.fnv1();
    m.m_boot();
    rec(&mut out, &m, 0);
    let r = m.m_walk_begin(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let r = m.m_init_m(6, fnv1);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_begin(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let r = m.m_set_rule(3);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_begin(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let side = m.m_side();
    let e = side / 9.0;
    let half = side / 12.0;
    let r = m.m_set_guard(side / 9.0);
    rec(&mut out, &m, r as i64);
    for a in [[3, 4, 0], [POW3_26 - 4, 4, 0], [4, 4, POW3_25], [4, 4, -1]] {
        let r = m.m_walk_begin(a[0], a[1], a[2]);
        rec(&mut out, &m, r as i64);
    }
    let r = m.m_walk_place(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_look(0.5 * e, 0.5 * e, 0.0, half);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_away();
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_count(2, 0, 0);
    rec(&mut out, &m, r);
    let r = m.m_walk_cap(8);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_begin(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let cz = m.m_walk_cz();
    let r = m.m_walk_begin(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_place(3, 4, 0);
    rec(&mut out, &m, r as i64);
    for (ox, hf) in [(e, half), (-1.0e-9, half), (0.5 * e, 1.0000001 * half), (f64::NAN, half)] {
        let r = m.m_walk_look(ox, 0.5 * e, cz, hf);
        rec(&mut out, &m, r as i64);
    }
    for (l, j, w) in [(0, 0, 0), (1, 36, 0), (2, 27, 0), (27, 1, 0), (28, 0, 0), (2, 0, 2)] {
        let r = m.m_walk_count(l, j, w);
        rec(&mut out, &m, r);
    }
    for k in [0, 257] {
        let r = m.m_walk_cap(k);
        rec(&mut out, &m, r as i64);
    }
    let r = m.m_walk_look(0.5 * e, 0.5 * e, cz, half);
    rec(&mut out, &m, r as i64);
    for _ in 0..4 {
        let r = m.m_frame(1);
        m.m_drain();
        rec(&mut out, &m, r as i64);
    }
    let r = m.m_walk_place(A1[0], A1[1], A1[2]);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_place(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    m.m_advance(1);
    rec(&mut out, &m, 0);
    let r = m.m_walk_place(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let first = (m.mesh_read().rest_moved, m.mesh_read().ret_neq);
    // on the same instance, the beginning of every other script
    m.m_boot();
    rec(&mut out, &m, 0);
    let r = m.m_init_m(6, fnv1);
    rec(&mut out, &m, r as i64);
    let r = m.m_set_rule(3);
    rec(&mut out, &m, r as i64);
    let r = m.m_set_guard(m.m_side() / 9.0);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_begin(A0[0], A0[1], A0[2]);
    rec(&mut out, &m, r as i64);
    let cz = m.m_walk_cz();
    let r = m.m_walk_cap(1);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_look(0.5 * e, 0.5 * e, cz, half);
    rec(&mut out, &m, r as i64);
    for _ in 0..24 {
        let r = m.m_frame(1);
        m.m_drain();
        rec(&mut out, &m, r as i64);
    }
    let r = m.m_walk_away();
    rec(&mut out, &m, r as i64);
    let r = m.m_frame(1);
    m.m_drain();
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_place(A1[0], A1[1], A1[2]);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_cap(256);
    rec(&mut out, &m, r as i64);
    let r = m.m_walk_place(A1[0], A1[1], A1[2]);
    rec(&mut out, &m, r as i64);
    let second = (m.mesh_read().rest_moved, m.mesh_read().ret_neq);
    (out, [first, second])
}

/// `refuse`'s returns and codes as item 11 counts them by hand: `(return, why)` after each call, `None` where
/// the call's return is a frame's mark count; and `m_walk_refusals` after the call.
pub fn refuse_by_hand() -> Vec<(Option<i64>, i32, i32)> {
    let mut v: Vec<(Option<i64>, i32, i32)> = Vec::new();
    let mut n = 0;
    let mut why = 0;
    let ok = |v: &mut Vec<(Option<i64>, i32, i32)>, ret: Option<i64>, n: i32, why: i32| v.push((ret, why, n));
    let no = |v: &mut Vec<(Option<i64>, i32, i32)>, ret: i64, code: i32, n: &mut i32, why: &mut i32| {
        *n += 1;
        *why = code;
        v.push((Some(ret), code, *n));
    };
    ok(&mut v, Some(0), n, why); // m_boot
    no(&mut v, -1, 1, &mut n, &mut why); // m_walk_begin before a scene
    ok(&mut v, Some(1), n, why); // m_init_m
    no(&mut v, -1, 1, &mut n, &mut why); // before the rule
    ok(&mut v, Some(0), n, why); // m_set_rule(3)
    no(&mut v, -1, 1, &mut n, &mut why); // before the guard
    ok(&mut v, Some(0), n, why); // m_set_guard
    for _ in 0..4 {
        no(&mut v, -1, 3, &mut n, &mut why); // outside the interior
    }
    no(&mut v, -1, 1, &mut n, &mut why); // m_walk_place
    no(&mut v, -1, 1, &mut n, &mut why); // m_walk_look
    no(&mut v, -1, 1, &mut n, &mut why); // m_walk_away
    no(&mut v, 0, 1, &mut n, &mut why); // m_walk_count
    no(&mut v, -1, 1, &mut n, &mut why); // m_walk_cap
    ok(&mut v, Some(1), n, why); // m_walk_begin(A0)
    no(&mut v, -1, 1, &mut n, &mut why); // a second beginning
    no(&mut v, -1, 3, &mut n, &mut why); // m_walk_place(3, 4, 0)
    for _ in 0..4 {
        no(&mut v, -1, 8, &mut n, &mut why); // the four looks
    }
    for _ in 0..6 {
        no(&mut v, 0, 9, &mut n, &mut why); // the six counts
    }
    for _ in 0..2 {
        no(&mut v, -1, 9, &mut n, &mut why); // the two caps
    }
    ok(&mut v, Some(0), n, why); // a look at (512, 512)
    for _ in 0..4 {
        ok(&mut v, None, n, why); // four frames
    }
    no(&mut v, -1, 4, &mut n, &mut why); // m_walk_place(A1): a column that changes is not at rest
    ok(&mut v, Some(0), n, why); // m_walk_place(A0): no column changes
    ok(&mut v, Some(0), n, why); // m_advance(1)
    no(&mut v, -1, 2, &mut n, &mut why); // m_walk_place(A0): the last step closed no frame
    assert_eq!(n, 28);
    ok(&mut v, Some(0), n, why); // m_boot
    ok(&mut v, Some(1), n, why); // m_init_m
    ok(&mut v, Some(0), n, why); // m_set_rule(3)
    ok(&mut v, Some(0), n, why); // m_set_guard
    ok(&mut v, Some(1), n, why); // m_walk_begin(A0)
    ok(&mut v, Some(0), n, why); // m_walk_cap(1)
    ok(&mut v, Some(0), n, why); // a look
    for _ in 0..24 {
        ok(&mut v, None, n, why); // 24 frames
    }
    ok(&mut v, Some(0), n, why); // m_walk_away
    ok(&mut v, None, n, why); // a frame
    no(&mut v, -1, 5, &mut n, &mut why); // m_walk_place(A1): more stacks to bank than the cap leaves
    ok(&mut v, Some(0), n, why); // m_walk_cap(256)
    ok(&mut v, Some(81), n, why); // m_walk_place(A1)
    assert_eq!(n, 29);
    v
}

// ------------------------------------------------------------------ W0 (b): the second run

/// W0 (b)'s second run (item 13): the plain referee on scene 6, the cube modulo the record's period.
#[derive(Clone, Debug)]
pub struct Plain {
    /// For each look at a new place, the molecules with every site inside the box, and the frames done then.
    pub sets: Vec<Vec<usize>>,
    pub set_after: Vec<usize>,
    /// At each compared frame, every molecule's oxygen.
    pub at: Vec<Vec<[f64; 3]>>,
    /// `r` over the run's framed passes after its beginning, to the last compared frame.
    pub r: f64,
}

/// The plain referee's run of a fold's script: the beginning's own calls, then for each look `m_set_frame` with
/// the four values the fold's `m_walk_look` handed it (`dx` less in x), for each `m_walk_away` `fcz <- 1.0e6`, a
/// frame for a frame, and nothing for a placement. `nudge`: the molecules whose oxygen is moved `FLOOR_MOVE` in x
/// before the first look (the floor's run). It stops at the last frame of `trace_at`.
pub fn run_plain(t: &Table5, s: &Script, looks: &[[f64; 4]], dx: f64, nudge: &[usize], trace_at: &[usize]) -> Plain {
    let mut m = Mirror::new_mesh(t);
    m.m_boot();
    assert_eq!(m.m_init_m(6, t.fnv1()), 1);
    assert_eq!(m.m_set_rule(3), 0);
    let side = m.m_side();
    assert_eq!(m.m_set_guard(side / 9.0), 0);
    m.m_frame(3);
    m.m_set_frame(0.0, 0.0, AWAY_Z, side / 12.0);
    m.m_frame(1);
    m.m_drain();
    m.reach_reset();
    for &i in nudge {
        m.nudge(3 * i, 0, FLOOR_MOVE);
    }
    let n = m.m_n() as usize;
    let mut out = Plain { sets: Vec::new(), set_after: Vec::new(), at: Vec::new(), r: 0.0 };
    let (mut look, mut frames, mut placed) = (0usize, 0usize, false);
    let last = trace_at.iter().copied().max().unwrap_or(usize::MAX);
    for op in &s.program() {
        if frames >= last {
            break;
        }
        match *op {
            Op::Look(..) => {
                let l = looks[look];
                m.m_set_frame(l[0] - dx, l[1], l[2], l[3]);
                if look == 0 || (s.is_hop() && placed) {
                    let mut set = Vec::new();
                    for i in 0..n {
                        let all = (0..3).all(|k| {
                            let p = m.r5()[3 * i + k];
                            m.m_in(p)
                        });
                        if all {
                            set.push(i);
                        }
                    }
                    out.sets.push(set);
                    out.set_after.push(frames);
                }
                look += 1;
                placed = false;
            }
            Op::Away => {
                let fc = m.fc();
                m.m_set_focus(fc[0], fc[1], AWAY_Z);
            }
            Op::Frame => {
                m.m_frame(1);
                m.m_drain();
                frames += 1;
                if trace_at.contains(&frames) {
                    out.at.push((0..n).map(|i| m.r5()[3 * i]).collect());
                }
            }
            Op::Place(_) => placed = true,
            Op::Counts => {}
        }
    }
    out.r = m.mesh_read().reach_pair;
    out
}

/// The distance between two oxygens: x and y by the minimum image on `side`, z as it stands; squared.
fn dist2(side: f64, a: [f64; 3], b: [f64; 3]) -> f64 {
    let mut dx = a[0] - b[0];
    dx = dx - (side * (dx / side).round());
    let mut dy = a[1] - b[1];
    dy = dy - (side * (dy / side).round());
    let dz = a[2] - b[2];
    ((dx * dx) + (dy * dy)) + (dz * dz)
}

/// One compared frame of W0 (b): the frame, the set's size, the fold's distance from the second run and the
/// floor's, root mean square over the set.
#[derive(Clone, Copy, Debug)]
pub struct Unfold {
    pub frame: usize,
    pub set: usize,
    pub fold: f64,
    pub floor: f64,
}

/// W0 (b) for one script: the fold's run against the second run, and the second run against the floor's.
/// `back`: the stacks the second run's frame stands back in x, a multiple of three; the fold's molecule `(t, q)`
/// is then paired with the copy that many stacks back. W0 (b) reads every script at `back` 0 (Amendment 28
/// item 1); `edge(E0)` three stacks back, as first staked, is [`translated`]'s and is reported.
#[derive(Clone, Debug)]
pub struct Unfolded {
    pub script: Script,
    pub rows: Vec<Unfold>,
    /// `r` over the fold's script, and the second run's.
    pub r_fold: f64,
    pub r_plain: f64,
    /// The stacks the fold's referee held outside the window at the most, and the kernel's bank at the most.
    pub outside_most: usize,
    pub bank_most: i32,
}

pub fn unfolded(t: &Table5, s: &Script, back: usize, plant: f64) -> Unfolded {
    assert!(back % 3 == 0, "the record repeats by three stacks");
    let fold = run_script(t, s, plant, &COMPARED);
    let e = fold.side / 9.0;
    let dx = (back as f64) * e;
    let plain = run_plain(t, s, &fold.looks, dx, &[], &COMPARED);
    let lowest: Vec<usize> = plain.sets.iter().map(|set| *set.first().expect("a look's box holds no molecule whole")).collect();
    let floor = run_plain(t, s, &fold.looks, dx, &lowest, &COMPARED);
    // the fold's name of the second run's molecule `i`: the copy `back / 3` slabs on in x
    let slabs = back / 3;
    let fold_name = |i: usize| {
        let (tt, q) = (i / 144, i % 144);
        let (tx, ty) = (tt % 3, tt / 3);
        (((tx + slabs) % 3) + 3 * ty) * 144 + q
    };
    let mut rows = Vec::new();
    for (k, &h) in COMPARED.iter().enumerate() {
        if k >= fold.trace.len() || k >= plain.at.len() {
            break;
        }
        // the set of the last look at a new place
        let which = (0..plain.sets.len()).filter(|&w| plain.set_after[w] < h).last().expect("no look before the frame");
        let set = &plain.sets[which];
        let (mut a, mut b) = (0.0f64, 0.0f64);
        for &i in set {
            let f = fold.trace[k][fold_name(i)].unwrap_or_else(|| panic!("{}: molecule {} of the set has not stood in the window since the beginning", s.name(), fold_name(i)));
            let f = [f[0] - dx, f[1], f[2]];
            a = a + dist2(fold.side, f, plain.at[k][i]);
            b = b + dist2(fold.side, floor.at[k][i], plain.at[k][i]);
        }
        let c = set.len() as f64;
        rows.push(Unfold { frame: h, set: set.len(), fold: (a / c).sqrt(), floor: (b / c).sqrt() });
    }
    Unfolded { script: *s, rows, r_fold: fold.refe.r, r_plain: plain.r, outside_most: fold.refe.outside_most, bank_most: fold.refe.bank_most }
}

/// Amendment 28 item 1, REPORTED: one compared frame of the comparison `back` stacks back. `fold` is the fold's
/// distance from the plain referee `back` stacks back, `plain` the plain referee's own (at the fold's looks,
/// against itself `back` stacks back), `floor` the floor of the run that stands back.
#[derive(Clone, Copy, Debug)]
pub struct Translate {
    pub frame: usize,
    pub set: usize,
    pub fold: f64,
    pub plain: f64,
    pub floor: f64,
}

pub fn translated(t: &Table5, s: &Script, back: usize) -> Vec<Translate> {
    assert!(back % 3 == 0 && back > 0, "the record repeats by three stacks");
    let fold = run_script(t, s, 0.0, &COMPARED);
    let e = fold.side / 9.0;
    let dx = (back as f64) * e;
    let here = run_plain(t, s, &fold.looks, 0.0, &[], &COMPARED);
    let there = run_plain(t, s, &fold.looks, dx, &[], &COMPARED);
    let lowest: Vec<usize> = there.sets.iter().map(|set| *set.first().expect("a look's box holds no molecule whole")).collect();
    let floor = run_plain(t, s, &fold.looks, dx, &lowest, &COMPARED);
    let slabs = back / 3;
    let name = |i: usize| {
        let (tt, q) = (i / 144, i % 144);
        ((((tt % 3) + slabs) % 3) + 3 * (tt / 3)) * 144 + q
    };
    let mut rows = Vec::new();
    for (k, &h) in COMPARED.iter().enumerate() {
        if k >= fold.trace.len() || k >= there.at.len() {
            break;
        }
        let which = (0..there.sets.len()).filter(|&w| there.set_after[w] < h).last().expect("no look before the frame");
        let set = &there.sets[which];
        let (mut a, mut b, mut c) = (0.0f64, 0.0f64, 0.0f64);
        for &i in set {
            let f = fold.trace[k][name(i)].unwrap_or_else(|| panic!("{}: molecule {} of the set has not stood in the window since the beginning", s.name(), name(i)));
            let p = here.at[k][name(i)];
            a = a + dist2(fold.side, [f[0] - dx, f[1], f[2]], there.at[k][i]);
            b = b + dist2(fold.side, [p[0] - dx, p[1], p[2]], there.at[k][i]);
            c = c + dist2(fold.side, floor.at[k][i], there.at[k][i]);
        }
        let n = set.len() as f64;
        rows.push(Translate { frame: h, set: set.len(), fold: (a / n).sqrt(), plain: (b / n).sqrt(), floor: (c / n).sqrt() });
    }
    rows
}

/// Every script of item 11, `refuse` last, each on its own instance; on as many threads as the machine has
/// cores. A script's values do not depend on the thread it ran on.
pub fn run_all(t: &Table5) -> (Vec<WRun>, Vec<RCall>, [(u64, u64); 2]) {
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::sync::Mutex;
    let list = scripts();
    let runs: Vec<Mutex<Option<WRun>>> = list.iter().map(|_| Mutex::new(None)).collect();
    let refuse: Mutex<Option<(Vec<RCall>, [(u64, u64); 2])>> = Mutex::new(None);
    let next = AtomicUsize::new(0);
    let threads = std::thread::available_parallelism().map(|n| n.get()).unwrap_or(1).min(list.len() + 1);
    std::thread::scope(|sc| {
        let mut hs = Vec::new();
        for _ in 0..threads {
            let h = std::thread::Builder::new()
                .stack_size(256 << 20)
                .spawn_scoped(sc, || loop {
                    let k = next.fetch_add(1, Ordering::SeqCst);
                    if k < list.len() {
                        let r = run_script(t, &list[k], 0.0, &[]);
                        *runs[k].lock().unwrap() = Some(r);
                    } else if k == list.len() {
                        *refuse.lock().unwrap() = Some(run_refuse(t));
                    } else {
                        break;
                    }
                })
                .expect("spawn");
            hs.push(h);
        }
        for h in hs {
            h.join().expect("a script of S5w");
        }
    });
    let runs: Vec<WRun> = runs.into_iter().map(|m| m.into_inner().unwrap().expect("a script did not run")).collect();
    let (calls, read) = refuse.into_inner().unwrap().expect("refuse did not run");
    (runs, calls, read)
}
