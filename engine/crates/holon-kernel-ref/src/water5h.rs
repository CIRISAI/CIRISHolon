//! S5h's scripts (`engine/kernel/briefs/CELLS.md`, B9) on the referee's beat, `water5::beat5`, and the records
//! `examples/pin5h.rs` writes as `kernel/pins5h.json` (`kernel/PINS5H_SHAPE.md`).
//!
//! A script calls the module's exports by their names, and the pins carry every call with its return, so that the
//! kernel's gate repeats them from the pins and holds no script of its own. The openings are S5f's
//! ([`crate::water5f::steps`]) with its ticks turned to beats. S6a's scripts stand on these (`water6a`).

use crate::water5::beat5::Cells;
use crate::water5::flow::{Flow, Fnv, ACCOUNTS, N_ACC, TYPED};
use crate::water5::phase::Phases;
use crate::water5f::{self, cube, Step, ATM, G0, HEAT};

/// An argument of a call.
#[derive(Clone, Copy, Debug)]
pub enum Arg {
    I(i32),
    F(f64),
}
use Arg::{F, I};

/// A call's return.
#[derive(Clone, Copy, Debug)]
pub enum Ret {
    I(i32),
    F(f64),
}

/// A step as the pins hold it: the name, the arguments, the return and `f_why` after it.
#[derive(Clone, Debug)]
pub struct Row {
    pub name: &'static str,
    pub args: Vec<Arg>,
    pub ret: Ret,
    pub why: i32,
}

/// A record, in the order of [`FIELDS`].
#[derive(Clone, Debug)]
pub struct Rec {
    pub label: String,
    pub cells: [f64; 10],
    pub head: ([i32; 4], f64),
    pub next: f64,
    pub time: f64,
    pub counts: [i64; 5],
    pub acc: [i128; N_ACC],
    pub books: [i128; 5],
    pub digest: u64,
    pub state: u64,
    pub chain: u64,
}

pub const FIELDS: [&str; 11] = ["label", "cells", "head", "next", "time", "counts", "accounts", "ledgers", "digest", "state", "chain"];

/// The scenes of S5f that are run at 1, 3 and 8 ticks a beat and at the pick.
pub const SCENES: [&str; 9] = ["rest5", "slosh5", "freeze5", "boil5", "triple5", "ice7_5", "vent5", "walls5", "odd"];
pub const HELD: [i32; 4] = [1, 3, 8, 0];
/// The scenes that leave the sheet when they are held at 8, where the pick beats at 1 to 3: they are not held there.
pub const LOUD: [&str; 3] = ["ice7_5", "walls5", "odd"];
/// The beats of a scene, and how many from one record to the next.
const BEATS: i32 = 200;
const EVERY: i32 = 50;
/// The beats of one call where nothing else moves.
const CALL: i32 = 10;
const FOREVER: f64 = f64::INFINITY;

/// Every script in the pins' order.
pub fn names() -> Vec<String> {
    let scenes = SCENES.iter().flat_map(|s| HELD.iter().filter(move |&&m| m != 8 || !LOUD.contains(s)).map(move |m| format!("{s}.{m}")));
    scenes.chain(["span", "fold", "slab", "tilt", "refuse"].map(String::from)).collect()
}

/// The opening of a tilted pool, half full: every wall held at 300 K, and the pull turned by 10 degrees along x.
pub fn tilted(side: i32) -> Vec<Step> {
    let c = cube(side);
    // the pull's parts, m/s²: 9.80665 times the cosine and the sine of 10 degrees
    let (down, along) = (9.657_665, 1.702_908);
    let pool = Step::Pool(300.0, 0.5 * side as f64);
    vec![Step::Box(c.0, c.1, c.2, c.3, c.4, c.5), pool, Step::Settle(300, 1700.0), Step::Heat(HEAT), Step::Faces("111111", 300.0), Step::Pull(down), Step::Push(along, 0.0)]
}

/// A script's run.
pub struct Run<'a> {
    pub name: String,
    pub cells: Cells,
    pub rows: Vec<Row>,
    pub recs: Vec<Rec>,
    chain: Fnv,
    sheet: &'a [u8],
    /// The beats of one call where nothing else moves, ten in the pins.
    pub per_call: i32,
    /// What the caller reads after every call.
    pub watch: Option<&'a mut dyn FnMut(&Cells)>,
}

impl<'a> Run<'a> {
    pub fn new(name: &str, sheet: &'a [u8]) -> Run<'a> {
        Run {
            name: name.to_string(),
            cells: Cells::new(Flow::new_unhanded(Phases::new())),
            rows: Vec::new(),
            recs: Vec::new(),
            chain: Fnv::default(),
            sheet,
            per_call: CALL,
            watch: None,
        }
    }

    /// The sheet's boot, which is no call.
    pub fn boot(&mut self) {
        assert_eq!(self.cells.flow.ph.p_boot(self.sheet), crate::water5p::SHEET_NE, "the sheet boots");
        self.rows.push(Row { name: "@boot", args: Vec::new(), ret: Ret::I(crate::water5p::SHEET_NE), why: 0 });
    }

    /// A call of the export of that name.
    pub fn call(&mut self, name: &'static str, args: &[Arg]) -> Ret {
        let i = |k: usize| match args[k] {
            I(x) => x,
            F(_) => panic!("{name} takes an i32 at {k}"),
        };
        let f = |k: usize| match args[k] {
            F(x) => x,
            I(_) => panic!("{name} takes an f64 at {k}"),
        };
        let c = &mut self.cells;
        let ret = match name {
            "f_law" => Ret::I(c.f_law([f(0), f(1), f(2), f(3), f(4), f(5)])),
            "f_begin" => Ret::I(c.f_begin(i(0), i(1), i(2), f(3), f(4), f(5), f(6), f(7))),
            "f_guard" => Ret::I(c.f_guard(f(0), f(1))),
            "f_pool" => Ret::I(c.f_pool(f(0), f(1))),
            "f_settle" => Ret::I(c.f_settle(i(0), f(1))),
            "f_heat" => Ret::I(c.f_heat(f(0))),
            "f_face" => Ret::I(c.f_face(i(0), i(1), f(2))),
            "f_lid" => Ret::I(c.f_lid(i(0))),
            "f_push" => Ret::I(c.f_push(f(0), f(1))),
            "f_pull" => Ret::I(c.f_pull(f(0))),
            "f_medium" => Ret::I(c.f_medium(f(0))),
            "f_tick" => Ret::I(c.f_tick(f(0))),
            "f_ticks" => Ret::I(c.f_ticks(i(0))),
            "f_beats" => Ret::I(c.f_beats(i(0), i(1), f(2))),
            "f_fold" => Ret::I(c.f_fold()),
            "f_open" => Ret::I(c.f_open()),
            "f_acuity" => Ret::I(c.f_acuity(f(0), f(1), f(2))),
            "f_at" => Ret::I(c.f_at(i(0), i(1), i(2))),
            "f_next" => Ret::F(c.f_next()),
            "f_cell" => Ret::F(c.f_cell(i(0))),
            other => panic!("no export {other}"),
        };
        match ret {
            Ret::I(v) => self.chain.i32(v),
            Ret::F(v) => self.chain.f64(v),
        }
        self.chain.i32(self.cells.f_why());
        self.chain.i32(self.cells.f_refusals());
        for k in 0..10 {
            self.chain.f64(self.cells.f_cell(k));
        }
        self.rows.push(Row { name, args: args.to_vec(), ret, why: self.cells.f_why() });
        if let Some(w) = self.watch.as_mut() {
            w(&self.cells);
        }
        ret
    }

    /// A call that the script expects to be answered.
    fn must(&mut self, name: &'static str, args: &[Arg]) -> i32 {
        match self.call(name, args) {
            Ret::I(r) if r >= 0 => r,
            r => panic!("{}: {name} {args:?} gives {r:?}, code {}", self.name, self.cells.f_why()),
        }
    }

    /// A record: what stands as the box is, then the digest, which opens it, then the state.
    pub fn rec(&mut self, label: impl Into<String>) {
        self.rows.push(Row { name: "@rec", args: Vec::new(), ret: Ret::I(self.recs.len() as i32), why: 0 });
        let c = &mut self.cells;
        let mut r = Rec {
            label: label.into(),
            cells: std::array::from_fn(|i| c.f_cell(i as i32)),
            head: ([c.head.seen, c.head.ask, c.head.fnx, c.head.fny], c.head.dp),
            next: c.f_next(),
            time: c.f_time(),
            counts: std::array::from_fn(|i| c.f_count(i as i32)),
            acc: std::array::from_fn(|i| c.f_acc(i as i32)),
            books: c.books(),
            digest: 0,
            state: 0,
            chain: self.chain.0,
        };
        r.digest = c.f_digest();
        r.state = c.state_hash();
        self.recs.push(r);
    }

    /// `n` beats held at `m`, or at the pick's where `m` is 0, by calls of ten; where the medium has an aim, one by
    /// one, each after the medium's step taken as many times as the beat has ticks.
    pub(crate) fn beats(&mut self, n: i32, m: i32, medium: &mut Medium) {
        let mut made = 0;
        while made < n {
            let mut one = self.per_call.min(n - made);
            if medium.now != medium.aim {
                let ticks = if m == 0 { self.cells.head.mnext } else { m };
                (0..ticks).for_each(|_| medium.step());
                self.must("f_medium", &[F(medium.now)]);
                one = 1;
            }
            assert_eq!(self.must("f_beats", &[I(one), I(m), F(FOREVER)]), one, "every beat is made");
            made += one;
        }
    }

    /// An opening's step, S5f's.
    pub(crate) fn step(&mut self, s: Step, medium: &mut Medium, dz: &mut f64) {
        match s {
            Step::Box(nx, ny, nz, dx, dy, dzz) => {
                self.must("f_begin", &[I(nx), I(ny), I(nz), F(dx), F(dy), F(dzz), F(ATM), F(G0)]);
                self.must("f_guard", &[F(780.0), F(208.0)]);
                *dz = dzz;
            }
            Step::Pool(t, layers) => {
                self.must("f_pool", &[F(t), F(layers * *dz)]);
            }
            Step::Settle(n, speed) => {
                self.must("f_settle", &[I(n), F(speed)]);
            }
            Step::Heat(rate) => {
                self.must("f_heat", &[F(rate)]);
            }
            Step::Faces(mask, t) => {
                for (s, d) in mask.bytes().enumerate() {
                    self.must("f_face", &[I(s as i32), I((d == b'1') as i32), F(t)]);
                }
            }
            Step::Face(s, kind, t) => {
                self.must("f_face", &[I(s), I(kind), F(t)]);
            }
            Step::Lid(mode) => {
                self.must("f_lid", &[I(mode)]);
            }
            Step::Guard(hot, cold) => {
                self.must("f_guard", &[F(hot), F(cold)]);
            }
            Step::Push(gx, gy) => {
                self.must("f_push", &[F(gx), F(gy)]);
            }
            Step::Pull(g) => {
                self.must("f_pull", &[F(g)]);
            }
            Step::Aim(p, factor) => (medium.aim, medium.factor) = (p, factor),
            Step::Tick(_) | Step::Ticks(..) | Step::Until(..) => panic!("a stage is made of beats"),
        }
    }

    /// The sheet and the six numbers.
    pub(crate) fn hand(&mut self) {
        self.boot();
        self.must("f_law", &TYPED.map(F));
    }

    /// A scene of S5f with its ticks turned to beats of `m`.
    fn scene(&mut self, scene: &str, m: i32) {
        self.hand();
        let steps = water5f::steps(scene);
        let ticks = |s: &Step| matches!(s, Step::Ticks(..));
        let n = BEATS / steps.iter().filter(|s| ticks(s)).count() as i32;
        let (mut medium, mut dz, mut made) = (Medium::still(), 0.0, 0);
        for s in steps {
            if ticks(&s) {
                for _ in 0..n / EVERY {
                    self.beats(EVERY, m, &mut medium);
                    made += EVERY;
                    self.rec(format!("beat {made}"));
                }
            } else {
                self.step(s, &mut medium, &mut dz);
            }
        }
    }

    /// The opening of a scene, up to its first tick.
    fn opening(&mut self, scene: &str) -> f64 {
        self.hand();
        let mut dz = 0.0;
        for s in water5f::steps(scene).into_iter().take_while(|s| !matches!(s, Step::Ticks(..))) {
            self.step(s, &mut Medium::still(), &mut dz);
        }
        dz
    }

    fn pick(&mut self, n: i32) {
        self.must("f_beats", &[I(n), I(0), F(FOREVER)]);
    }

    fn span(&mut self) {
        self.opening("freeze5");
        for t in [2.0, 2.0, 2.05, 1.0, 10.0, 10.001, 20.0, 20.6, 33.3, 40.0] {
            self.must("f_beats", &[I(1000), I(0), F(t)]);
            self.rec(format!("to {t}"));
        }
        for (n, m, t) in [(0, 0, FOREVER), (3, 8, 41.0), (7, 2, -FOREVER), (2, 5, FOREVER)] {
            self.must("f_beats", &[I(n), I(m), F(t)]);
        }
        self.rec("the end");
    }

    fn fold(&mut self) {
        let dz = self.opening("freeze5");
        self.must("f_fold", &[]);
        self.pick(40);
        self.must("f_face", &[I(1), I(0), F(0.0)]);
        self.must("f_push", &[F(0.0), F(0.0)]);
        self.pick(5);
        self.rec("folded");
        // a tick, the medium, the pull, the reader, a settling: the box stays folded through each
        self.pick(3);
        self.must("f_ticks", &[I(4)]);
        self.must("f_tick", &[F(0.05)]);
        self.must("f_medium", &[F(1.5 * ATM)]);
        self.pick(12);
        self.must("f_pull", &[F(9.0)]);
        self.must("f_acuity", &[F(0.05), F(5e-4), F(0.01)]);
        self.pick(20);
        self.must("f_face", &[I(4), I(1), F(640.0)]);
        self.pick(30);
        self.must("f_settle", &[I(6), F(1700.0)]);
        self.pick(10);
        for at in [[0, 0, 0], [4, 4, 4], [2, 3, 1], [5, 0, 0], [0, -1, 0]] {
            self.call("f_at", &at.map(I));
        }
        self.rec("folded, moved");
        // opened by a call, folded by the next beats
        self.pick(10);
        self.must("f_open", &[]);
        self.must("f_open", &[]);
        self.pick(10);
        // a wall held across x opens the box, and y folds again
        self.must("f_face", &[I(0), I(1), F(250.0)]);
        self.call("f_cell", &[I(3)]);
        self.pick(30);
        self.rec("a wall held across x");
        self.pick(10);
        self.must("f_face", &[I(3), I(1), F(400.0)]);
        self.must("f_fold", &[]);
        self.pick(20);
        self.rec("a wall held across y");
        self.must("f_face", &[I(0), I(0), F(0.0)]);
        self.must("f_face", &[I(3), I(0), F(0.0)]);
        self.must("f_fold", &[]);
        self.must("f_pool", &[F(290.0), F(3.4 * dz)]);
        self.pick(10);
        self.rec("laid again");
        // a pool laid on a folded box
        let c = cube(5);
        self.step(Step::Box(c.0, c.1, c.2, c.3, c.4, c.5), &mut Medium::still(), &mut 0.0);
        self.must("f_pool", &[F(300.0), F(2.0 * dz)]);
        self.must("f_heat", &[F(HEAT)]);
        self.pick(10);
        self.must("f_pool", &[F(310.0), F(5.0 * dz)]);
        self.pick(10);
        self.rec("a full box");
    }

    fn slab(&mut self) {
        let c = cube(5);
        self.hand();
        for s in [Step::Box(c.0, c.1, c.2, c.3, c.4, c.5), Step::Pool(300.0, 2.5), Step::Settle(300, 1700.0), Step::Push(0.5, 0.0)] {
            self.step(s, &mut Medium::still(), &mut c.5.clone());
        }
        self.must("f_fold", &[]);
        self.pick(50);
        self.rec("pushed along x");
        self.must("f_push", &[F(0.0), F(0.0)]);
        self.pick(50);
        self.call("f_at", &[3, 4, 2].map(I));
        self.rec("let go");
        self.pick(10);
        self.must("f_push", &[F(0.0), F(0.3)]);
        self.pick(40);
        self.rec("pushed along y");
    }

    /// A pool of 7 a side, every wall held, pushed along x until its surface has passed from its layer to the one over
    /// it at one wall and to the one under it at the other, and back.
    fn tilt(&mut self) {
        self.hand();
        for s in tilted(7) {
            self.step(s, &mut Medium::still(), &mut cube(7).5.clone());
        }
        for k in 1..=5 {
            for _ in 0..6 {
                self.pick(10);
            }
            self.rec(format!("beat {}", 60 * k));
        }
    }

    fn refuse(&mut self) {
        let (nan, inf) = (f64::NAN, FOREVER);
        let c = cube(5);
        let begin = |n: i32| [I(n), I(c.1), I(c.2), F(c.3), F(c.4), F(c.5), F(ATM), F(G0)];
        // no sheet and no box
        self.call("f_begin", &begin(5));
        self.call("f_beats", &[I(-1), I(9), F(nan)]);
        self.call("f_fold", &[]);
        self.call("f_open", &[]);
        self.call("f_next", &[]);
        self.call("f_at", &[0, 0, 0].map(I));
        for i in -1..=10 {
            self.call("f_cell", &[I(i)]);
        }
        for k in 0..3 {
            for bad in [0.0, -1.0, 1.0e6, inf, nan] {
                let mut a = [0.2, 2e-3, 0.02];
                a[k] = bad;
                self.call("f_acuity", &a.map(F));
            }
        }
        self.rec("no box");
        // an acuity handed before a box stands through it
        self.call("f_acuity", &[0.2, 2e-3, 0.02].map(F));
        self.hand();
        self.must("f_begin", &begin(5));
        self.must("f_guard", &[F(780.0), F(208.0)]);
        self.must("f_pool", &[F(300.0), F(2.5 * c.5)]);
        self.must("f_settle", &[I(50), F(1700.0)]);
        self.rec("laid");
        for (n, m, t) in [(-1, 9, nan), (-1, 1, inf), (1, -1, inf), (1, 9, inf), (1, 9, nan), (1, 0, nan), (0, 0, nan), (0, 0, inf), (5, 0, -inf)] {
            self.call("f_beats", &[I(n), I(m), F(t)]);
        }
        self.must("f_beats", &[I(12), I(0), F(inf)]);
        // what is refused leaves the box folded, the looks and the acuity
        self.call("f_acuity", &[0.2, 0.0, 0.02].map(F));
        self.call("f_face", &[I(0), I(1), F(nan)]);
        self.call("f_push", &[F(nan), F(1.0)]);
        self.call("f_settle", &[I(-1), F(1700.0)]);
        self.call("f_pool", &[F(nan), F(1.0)]);
        self.call("f_ticks", &[I(-1)]);
        self.call("f_ticks", &[I(0)]);
        self.call("f_tick", &[F(0.0)]);
        self.call("f_begin", &begin(28));
        self.must("f_beats", &[I(3), I(0), F(inf)]);
        self.rec("refused");
        // a pool that the sheet refuses has opened the box
        self.must("f_beats", &[I(3), I(0), F(inf)]);
        self.call("f_pool", &[F(900.0), F(100.0)]);
        self.must("f_beats", &[I(3), I(0), F(inf)]);
        // the ends of the acuity's range
        self.must("f_acuity", &[f64::from_bits(1), 999_999.999_999_999_9, 1.0].map(F));
        self.must("f_beats", &[I(4), I(0), F(inf)]);
        self.rec("the ends");
        self.must("f_begin", &begin(1));
        self.must("f_fold", &[]);
        self.rec("a box of side 1");
    }

    /// The script of the run's name.
    pub fn go(&mut self) {
        let name = self.name.clone();
        match name.as_str() {
            "span" => self.span(),
            "fold" => self.fold(),
            "slab" => self.slab(),
            "tilt" => self.tilt(),
            "refuse" => self.refuse(),
            _ => {
                let (scene, m) = name.split_once('.').unwrap_or_else(|| panic!("no script {name}"));
                self.scene(scene, m.parse().expect("the ticks of a beat"));
            }
        }
    }
}

/// The medium of a script: S5f's step toward an aim.
pub struct Medium {
    pub now: f64,
    pub aim: f64,
    pub factor: f64,
}

impl Medium {
    pub fn still() -> Medium {
        Medium { now: ATM, aim: ATM, factor: 1.02 }
    }
    pub fn step(&mut self) {
        if self.now != self.aim {
            let r = self.aim / self.now;
            self.now = if r > self.factor {
                self.now * self.factor
            } else if r * self.factor < 1.0 {
                self.now / self.factor
            } else {
                self.aim
            };
        }
    }
}

pub fn script<'a>(name: &str, sheet: &'a [u8]) -> Run<'a> {
    let mut r = Run::new(name, sheet);
    r.go();
    r
}

// ------------------------------------------------------------------------------------------- the pins' text

fn hex(x: u64) -> String {
    format!("\"0x{x:016x}\"")
}

fn real(x: f64) -> String {
    hex(x.to_bits())
}

fn dec<T: std::fmt::Display>(v: &[T]) -> String {
    v.iter().map(|x| format!("\"{x}\"")).collect::<Vec<_>>().join(",")
}

fn row_json(r: &Row) -> String {
    let arg = |a: &Arg| match *a {
        I(x) => x.to_string(),
        F(x) => real(x),
    };
    let args: Vec<String> = r.args.iter().map(arg).collect();
    let ret = match r.ret {
        Ret::I(x) => x.to_string(),
        Ret::F(x) => real(x),
    };
    format!("[\"{}\",[{}],{ret},{}]", r.name, args.join(","), r.why)
}

fn rec_json(r: &Rec) -> String {
    let ([seen, ask, fnx, fny], dp) = r.head;
    format!(
        "[\"{}\",[{}],[{seen},{ask},{fnx},{fny},{}],{},{},[{}],[{}],[{}],{},{},{}]",
        r.label,
        r.cells.map(real).join(","),
        real(dp),
        real(r.next),
        real(r.time),
        dec(&r.counts),
        dec(&r.acc),
        dec(&r.books),
        hex(r.digest),
        hex(r.state),
        hex(r.chain)
    )
}

fn run_json(r: &Run) -> String {
    let rows: Vec<String> = r.rows.iter().map(row_json).collect();
    let recs: Vec<String> = r.recs.iter().map(rec_json).collect();
    format!("{{\"name\":\"{}\",\n\"steps\":[\n{}],\n\"records\":[\n{}]}}", r.name, rows.join(",\n"), recs.join(",\n"))
}

/// `pins5h.json`'s text.
pub fn pins_json(sheet: &[u8], runs: &[Run]) -> String {
    pins_text("S5h", "CELLS.md", sheet, runs)
}

/// The pins' text for a tier and its brief (`kernel/PINS5H_SHAPE.md`).
pub(crate) fn pins_text(tier: &str, brief: &str, sheet: &[u8], runs: &[Run]) -> String {
    let named = |v: &[&str]| dec(v);
    format!(
        "{{\n\"tier\":\"{tier}\",\n\"brief\":\"engine/kernel/briefs/{brief}\",\n\
         \"sheet\":{{\"file\":\"sheet5.bin\",\"bytes\":{},\"sha256\":\"{}\"}},\n\
         \"law\":[{}],\n\"call_fields\":[\"call\",\"arguments\",\"return\",\"f_why\"],\n\
         \"record_fields\":[{}],\n\"accounts\":[{}],\n\"scripts\":[\n{}\n]\n}}\n",
        sheet.len(),
        crate::water5p::SHEET_SHA256,
        TYPED.map(real).join(","),
        named(&FIELDS),
        named(&ACCOUNTS),
        runs.iter().map(run_json).collect::<Vec<_>>().join(",\n")
    )
}
