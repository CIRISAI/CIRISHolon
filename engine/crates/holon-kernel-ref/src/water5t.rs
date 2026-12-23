//! S5t, the coarse clock with heat and phase on it (`engine/kernel/briefs/CLOCK.md`, brief 2): the scripts of
//! B11 on the referee's clock (`water5::clock`), and the records `examples/pin5t.rs` writes as
//! `kernel/pins5t.json` (B12; `kernel/PINS5T_SHAPE.md`).
//!
//! A script is a list of calls. The kernel's gate writes the same lists from the brief and reads its own text
//! of them against `ops_fnv`, so the two are known to run one program.

use crate::nucleus3::fnv_bytes;
use crate::water5::clock::{pow3, Clock};
pub use crate::water5::POW3_25;
use crate::water5w;

/// The rows of B11: `al_s`, `al_l` (Å²/ps), `ell` (kJ/mol), `c_s`, `c_l` (kJ/mol/K), `t_m` (K).
pub const WATER: [f64; 6] = [115.0, 14.0, 6.0, 0.0375, 0.075, 273.0];
pub const EVEN: [f64; 6] = [115.0, 115.0, 6.0, 0.0375, 0.075, 273.0];

/// The fold's `E2`: every ancestor from level 2 to level 25 stands at the x+ side of its block.
pub const C1: [i64; 3] = [POW3_25 - 1, 4, 0];
/// The fold's `A2`, in the cube's middle.
pub const C2: [i64; 3] = [POW3_25 + 4, POW3_25 + 4, 423_644_304_721];
/// At the cube's x- face: every level's x- side is the face.
pub const C3: [i64; 3] = [4, POW3_25 + 4, 423_644_304_721];

/// One call of a script.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Op {
    Law([f64; 6]),
    Begin([i64; 3], i32, i32, f64, f64, f64),
    Face(i32, i32, f64),
    Paint(i32, i32, f64),
    Tick(i64),
    Settle,
    Place([i64; 3], i32, i32),
}

fn hx(v: f64) -> String {
    format!("0x{:016x}", v.to_bits())
}

impl Op {
    /// The call as text: its name, then its arguments, integers in decimal and doubles as their 64 bits.
    pub fn text(&self) -> String {
        match self {
            Op::Law(r) => format!("law {}", r.iter().map(|v| hx(*v)).collect::<Vec<_>>().join(" ")),
            Op::Begin(a, f, p, fo, kz, u0) => {
                format!("begin {} {} {} {f} {p} {} {} {}", a[0], a[1], a[2], hx(*fo), hx(*kz), hx(*u0))
            }
            Op::Face(s, k, u) => format!("face {s} {k} {}", hx(*u)),
            Op::Paint(l, j, u) => format!("paint {l} {j} {}", hx(*u)),
            Op::Tick(n) => format!("tick {n}"),
            Op::Settle => "settle".to_string(),
            Op::Place(a, f, p) => format!("place {} {} {} {f} {p}", a[0], a[1], a[2]),
        }
    }

    /// The call made on a clock; its return as the kernel's, widened.
    pub fn run(&self, c: &mut Clock) -> i64 {
        match *self {
            Op::Law(r) => c.c_law(r[0], r[1], r[2], r[3], r[4], r[5]) as i64,
            Op::Begin(a, f, p, fo, kz, u0) => c.c_begin(a[0], a[1], a[2], f, p, fo, kz, u0) as i64,
            Op::Face(s, k, u) => c.c_face(s, k, u) as i64,
            Op::Paint(l, j, u) => c.c_paint(l, j, u) as i64,
            Op::Tick(n) => c.c_tick(n),
            Op::Settle => c.c_settle() as i64,
            Op::Place(a, f, p) => c.c_place(a[0], a[1], a[2], f, p) as i64,
        }
    }
}

/// A script's calls as one text, the calls joined by `;`. Its FNV-1a 64 is pinned.
pub fn ops_text(ops: &[Op]) -> String {
    ops.iter().map(|o| o.text()).collect::<Vec<_>>().join(";")
}

/// `c_u(t)` under a row.
pub fn u_of(row: &[f64; 6], t: f64) -> f64 {
    let mut c = Clock::new();
    c.c_law(row[0], row[1], row[2], row[3], row[4], row[5]);
    c.c_u(t)
}

fn plus(a: [i64; 3], d: [i64; 3]) -> [i64; 3] {
    [a[0] + d[0], a[1] + d[1], a[2] + d[2]]
}

/// The frames of the fold's script that `both` ticks beside.
pub fn both_frames(g: &str) -> usize {
    let prog = match g {
        "hop" => water5w::Script::Hop(water5w::A0, water5w::A1).program(),
        "edge" => water5w::Script::Edge(water5w::E0).program(),
        _ => panic!("no fold script {g}"),
    };
    prog.iter().filter(|o| **o == water5w::Op::Frame).count()
}

/// The scripts, in the order of the pins.
pub const NAMES: [&str; 13] = [
    "cool(1/12)",
    "cool(1/24)",
    "cool(1/48)",
    "front",
    "deep",
    "move",
    "still",
    "both(hop)",
    "both(edge)",
    "refuse",
    "live(1)",
    "live(2)",
    "live(3)",
];

/// `deep`'s law, begin and paints: all 25 levels present, 651 leaves, one cold composite at the bottom and one
/// at the top.
fn deep_head(v: &mut Vec<Op>) {
    v.push(Op::Law(WATER));
    v.push(Op::Begin(C1, 2, 1, 1.0 / 12.0, 0.0, u_of(&WATER, 277.0)));
    v.push(Op::Paint(2, 14, u_of(&WATER, 253.0)));
    v.push(Op::Paint(26, 1, u_of(&WATER, 253.0)));
}

/// The calls of a script of B11.
pub fn script(name: &str) -> Vec<Op> {
    let tw = 1.0 / 12.0;
    let mut v = Vec::new();
    match name {
        "cool(1/12)" | "cool(1/24)" | "cool(1/48)" => {
            let (fo, per) = match name {
                "cool(1/12)" => (1.0 / 12.0, 6561),
                "cool(1/24)" => (1.0 / 24.0, 13122),
                _ => (1.0 / 48.0, 26244),
            };
            v.push(Op::Law(EVEN));
            v.push(Op::Begin(C1, 22, 1, fo, 0.5625, u_of(&EVEN, 303.0)));
            v.push(Op::Face(0, 1, u_of(&EVEN, 283.0)));
            v.extend(std::iter::repeat(Op::Tick(per)).take(8));
        }
        "front" => {
            v.push(Op::Law(WATER));
            v.push(Op::Begin(C2, 24, 3, tw, 0.0, u_of(&WATER, 277.0)));
            v.push(Op::Face(0, 1, u_of(&WATER, 253.0)));
            v.extend(std::iter::repeat(Op::Tick(64)).take(67));
        }
        "deep" => {
            deep_head(&mut v);
            v.extend(std::iter::repeat(Op::Tick(729)).take(9));
            v.push(Op::Settle);
            v.push(Op::Tick(100));
            v.push(Op::Settle);
        }
        "move" | "still" => {
            v.push(Op::Law(WATER));
            v.push(Op::Begin(C2, 20, 2, tw, 0.0, u_of(&WATER, 277.0)));
            if name == "move" {
                v.push(Op::Paint(20, 364, u_of(&WATER, 253.0)));
            }
            v.push(Op::Tick(300));
            v.push(Op::Place(plus(C2, [pow3(22), 0, 0]), 20, 2));
            v.push(Op::Tick(300));
            v.push(Op::Place(C2, 20, 2));
            v.push(Op::Settle);
            v.push(Op::Place(plus(C2, [0, POW3_25, 0]), 23, 1));
            v.push(Op::Place(C2, 20, 2));
            v.push(Op::Tick(300));
            v.push(Op::Place(C2, 11, 2));
            v.push(Op::Tick(300));
            v.push(Op::Place(C1, 20, 3));
            v.push(Op::Tick(30));
        }
        "both(hop)" | "both(edge)" => {
            deep_head(&mut v);
            let frames = both_frames(if name == "both(hop)" { "hop" } else { "edge" });
            v.extend(std::iter::repeat(Op::Tick(81)).take(frames));
        }
        "refuse" => {
            let b = |a: [i64; 3], f: i32, p: i32, fo: f64, kz: f64, u0: f64| Op::Begin(a, f, p, fo, kz, u0);
            let nan = f64::NAN;
            v.push(b(C2, 9, 1, tw, 0.0, 1.0));
            v.push(Op::Tick(1));
            v.push(Op::Face(0, 1, -0.75));
            v.push(Op::Place(C2, 9, 1));
            v.push(Op::Law([0.0, 14.0, 6.0, 0.0375, 0.075, 273.0]));
            v.push(Op::Law([115.0, 14.0, 6.0, 0.0375, 0.075, nan]));
            v.push(Op::Law(WATER));
            v.push(b([3 * POW3_25, 4, 0], 9, 1, tw, 0.0, 1.0));
            v.push(b([4, 4, -1], 9, 1, tw, 0.0, 1.0));
            v.push(b(C2, 1, 1, tw, 0.0, 1.0));
            v.push(b(C2, 9, 4, tw, 0.0, 1.0));
            v.push(b(C2, 25, 3, tw, 0.0, 1.0));
            v.push(b(C2, 9, 1, 0.0, 0.0, 1.0));
            v.push(b(C2, 9, 1, 0.0834, 0.0, 1.0));
            v.push(b(C2, 9, 1, tw, -0.5, 1.0));
            v.push(b(C2, 9, 1, tw, 0.0, 4096.0));
            v.push(b(C2, 9, 1, tw, 0.0, nan));
            v.push(b(C2, 9, 1, tw, 0.0, 1.0));
            v.push(Op::Face(6, 1, 0.0));
            v.push(Op::Face(0, 2, 0.0));
            v.push(Op::Face(0, 1, 4096.0));
            v.push(Op::Paint(9, 27, 0.0));
            v.push(Op::Paint(12, 9, 0.0));
            v.push(Op::Paint(27, 0, 0.0));
            v.push(Op::Place([3 * POW3_25, 4, 0], 9, 1));
            v.push(Op::Place(C2, 1, 1));
            v.push(Op::Tick(-1));
        }
        "live(1)" | "live(2)" | "live(3)" => {
            let p = name[5..6].parse::<i32>().expect("live(p)");
            v.push(Op::Law(WATER));
            v.push(Op::Begin(C3, 11, p, tw, 0.5625, u_of(&WATER, 273.0) + 6.0));
            v.push(Op::Face(0, 1, u_of(&WATER, 263.0)));
            v.extend(std::iter::repeat(Op::Tick(if p == 3 { 50 } else { 1000 })).take(4));
        }
        _ => panic!("no script {name}"),
    }
    v
}

/// The calls after which a script is read (B12), as the number of calls made by then.
pub fn reads_after(name: &str, ops: &[Op]) -> Vec<usize> {
    let n = ops.len();
    match name {
        "cool(1/12)" | "cool(1/24)" | "cool(1/48)" => vec![5, 7, 11],
        // from tick 512 on: the 8th call of 64 ticks is the 11th call
        "front" => (11..=n).collect(),
        "deep" => (4..=n).collect(),
        "move" | "still" => (2..=n).collect(),
        _ => vec![n],
    }
}

/// What a script returned and stood at after one call.
#[derive(Clone, Copy, Debug)]
pub struct TCall {
    pub ret: i64,
    pub why: i32,
    pub refusals: i32,
    pub digest: u64,
}

/// A read (B12): the clock's words, and every leaf's `h` or a digest of them.
#[derive(Clone, Debug)]
pub struct TRead {
    /// The calls made before the read.
    pub after: usize,
    pub ticks: i64,
    pub leaves: i32,
    /// Levels 2 to 26: the six registers, `rem`, `book`, `digit`.
    pub rows: Vec<[i64; 9]>,
    pub walls: [i64; 6],
    /// Every leaf above the finest block: its level, its `j`, its `h`.
    pub upper: Vec<(i32, i32, i64)>,
    /// The finest block: its cells, the FNV-1a 64 of their `h` in the order of `j` (eight bytes each,
    /// little-endian), and the `h` themselves when the block has 729 cells or fewer.
    pub fine_cells: usize,
    pub fine_fnv: u64,
    pub fine: Option<Vec<i64>>,
    /// `c_temp` and `c_ice` of the first leaf of each level present.
    pub probe: Vec<(i32, i32, f64, f64)>,
    /// `front` alone: `h` and `c_ice` of the 27 cells of the row `jy = jz = 13`.
    pub row13: Option<(Vec<i64>, Vec<f64>)>,
}

#[derive(Clone, Debug)]
pub struct TRun {
    pub name: String,
    pub ops: Vec<Op>,
    pub ops_fnv: u64,
    pub calls: Vec<TCall>,
    pub reads: Vec<TRead>,
    /// The clock as the script left it.
    pub clock: Clock,
}

/// A read of a clock that is on. Reads leaves only, so no reading is refused.
pub fn read(c: &mut Clock, name: &str, after: usize) -> TRead {
    let refusals = c.c_refusals();
    let mut rows = Vec::with_capacity(25);
    for l in 2..=26 {
        let mut r = [0i64; 9];
        for s in 0..6 {
            r[s as usize] = c.c_reg(l, s);
        }
        r[6] = c.c_rem(l);
        r[7] = c.c_book(l);
        r[8] = c.c_digit(l) as i64;
        rows.push(r);
    }
    let mut walls = [0i64; 6];
    for s in 0..6 {
        walls[s as usize] = c.c_wall(s);
    }
    let f = c.f;
    let cells = pow3(3 * c.p) as usize;
    let mut fine = Vec::with_capacity(cells);
    for j in 0..cells as i32 {
        fine.push(c.c_h(f, j));
    }
    let mut bytes = Vec::with_capacity(8 * cells);
    for h in &fine {
        bytes.extend_from_slice(&h.to_le_bytes());
    }
    // the leaves above, by level then j
    let mut upper = Vec::new();
    let mut probe = vec![(f, 0, c.c_temp(f, 0), c.c_ice(f, 0))];
    let levels: Vec<(i32, Vec<i32>)> = c
        .lev
        .iter()
        .skip(1)
        .map(|v| {
            let mut js = v.j.clone();
            js.sort_unstable();
            (v.l, js)
        })
        .collect();
    for (l, js) in levels {
        probe.push((l, js[0], c.c_temp(l, js[0]), c.c_ice(l, js[0])));
        for j in js {
            upper.push((l, j, c.c_h(l, j)));
        }
    }
    let row13 = if name == "front" {
        let js: Vec<i32> = (0..27).map(|jx| (13 * 27 + 13) * 27 + jx).collect();
        Some((js.iter().map(|&j| c.c_h(f, j)).collect(), js.iter().map(|&j| c.c_ice(f, j)).collect()))
    } else {
        None
    };
    assert_eq!(c.c_refusals(), refusals, "{name}: a reading of a leaf was refused");
    TRead {
        after,
        ticks: c.c_ticks(),
        leaves: c.c_leaves(),
        rows,
        walls,
        upper,
        fine_cells: cells,
        fine_fnv: fnv_bytes(&bytes),
        fine: if cells <= 729 { Some(fine) } else { None },
        probe,
        row13,
    }
}

/// A script on a new clock.
pub fn run(name: &str) -> TRun {
    let ops = script(name);
    let at = reads_after(name, &ops);
    let mut c = Clock::new();
    let mut calls = Vec::with_capacity(ops.len());
    let mut reads = Vec::with_capacity(at.len());
    for (k, op) in ops.iter().enumerate() {
        let ret = op.run(&mut c);
        calls.push(TCall { ret, why: c.c_why(), refusals: c.c_refusals(), digest: c.c_digest() });
        if at.contains(&(k + 1)) {
            reads.push(read(&mut c, name, k + 1));
        }
    }
    TRun { name: name.to_string(), ops_fnv: fnv_bytes(ops_text(&ops).as_bytes()), ops, calls, reads, clock: c }
}

/// Every script, in the order of `NAMES`.
pub fn run_all() -> Vec<TRun> {
    NAMES.iter().map(|n| run(n)).collect()
}

/// The ledger of B10 and C3 carried up to the cube's unit: every digit of levels 2 to 26 is 0 and the cube's
/// count is `h0`.
pub fn ledger_closes(c: &Clock, h0: i64) -> bool {
    let l = c.ledger_carried();
    (2..=26).all(|k| l[k] == 0) && l[27] == h0 as i128
}
