//! S5f, the flow (`engine/kernel/briefs/FLOW.md`, brief 4): the scripts of B13 on the referee's flow
//! (`water5::flow`), and the records `examples/pin5f.rs` writes as `kernel/pins5f.json` (B14;
//! `kernel/PINS5F_SHAPE.md`).
//!
//! A script is a list of steps on the flow's calls. The kernel's gate holds the same steps in JavaScript
//! (`kernel/scripts5f.mjs`) and reads its own calls against the chain recorded here, so the two are known to have
//! made the same calls and to have been answered with the same bits.

use crate::water5::flow::{Flow, Fnv, N_ACC};
use crate::water5::phase::Phases;

pub const ATM: f64 = 101325.0;
pub const G0: f64 = 9.80665;
pub const HEAT: f64 = 2.0e10;
const ALL: &str = "111111";
const TOP: &str = "000001";
const FLOOR: &str = "000010";

/// The edge of a composite of level 24, m.
pub fn a24() -> f64 {
    94143178827.0 * 6.210328e-10
}

/// The cube of `n` a side: `(n, n, n, dx, dy, dz)`.
pub fn cube(n: i32) -> (i32, i32, i32, f64, f64, f64) {
    let dx = 27.0 * a24() / n as f64;
    let dz = dx * 4.0 / 3.0;
    (n, n, n, dx, dx, dz)
}

/// A step of a script (B13).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Step {
    Box(i32, i32, i32, f64, f64, f64),
    /// The pool's temperature and its height in layers.
    Pool(f64, f64),
    Settle(i32, f64),
    Heat(f64),
    /// A mask of six digits, the `s`-th for face `s`, and the temperature of the faces held.
    Faces(&'static str, f64),
    Face(i32, i32, f64),
    Lid(i32),
    Guard(f64, f64),
    Push(f64, f64),
    Pull(f64),
    /// The medium's pressure the script steps toward, and the factor of a step.
    Aim(f64, f64),
    Tick(f64),
    /// `n` steps, with a record after every `every`-th but the last, and one after the last.
    Ticks(i32, i32),
    /// Steps while the time is under `t`, with a record after every `every`-th, and one at the end.
    Until(f64, i32),
}

/// The short scripts, `refuse`, then the scenes and the bench column, in the pins' order.
pub const SHORT: [&str; 26] = [
    "rest5", "freeze5", "boil5", "triple5", "ice6_5", "ice7_5", "sc5", "sc5b", "slosh5", "pull5", "vent5", "vacuum5", "seal5", "hot5", "cold5", "walls5",
    "odd", "bench", "resettle5", "repool5", "big5", "off5", "clip5", "shallow5", "aloft", "rise",
];
pub const SCENES: [&str; 10] = ["rest9", "wave9", "wave15", "freeze9", "boil9", "triple9", "ice6_9", "ice7_9", "sc9", "pump"];
/// The scripts whose stores pass 2^53: the reference, which holds its integers in doubles, does not stand for them.
pub const PAST_DOUBLES: [&str; 2] = ["off5", "clip5"];

/// Every script in the pins' order.
pub fn all() -> Vec<&'static str> {
    SHORT.iter().copied().chain(["refuse"]).chain(SCENES.iter().copied()).collect()
}

pub fn is_short(name: &str) -> bool {
    SHORT.contains(&name)
}

fn start(n: i32) -> Vec<Step> {
    let c = cube(n);
    vec![Step::Box(c.0, c.1, c.2, c.3, c.4, c.5), Step::Pool(300.0, 0.5 * n as f64), Step::Settle(300, 1700.0)]
}

fn untils(ts: &[f64]) -> Vec<Step> {
    ts.iter().map(|&t| Step::Until(t, 0)).collect()
}

/// A script's steps (B13).
pub fn steps(name: &str) -> Vec<Step> {
    use Step::*;
    let with = |n: i32, more: Vec<Step>| start(n).into_iter().chain(more).collect::<Vec<Step>>();
    let column = || vec![Box(1, 1, 9, 0.01, 0.01, 0.01), Pool(300.0, 3.0), Settle(300, 1700.0), Lid(2), Aim(300.0, 1.02)];
    let wave = |n: i32, every: i32| with(n, vec![Push(0.5, 0.0), Until(8.0, 0), Push(0.0, 0.0), Until(300.0, every)]);
    let scene = |first: Vec<Step>, ts: &[f64]| with(9, first.into_iter().chain(untils(ts)).collect());
    match name {
        "rest5" => with(5, vec![Ticks(200, 50)]),
        "freeze5" => with(5, vec![Heat(HEAT), Faces(TOP, 213.0), Ticks(1500, 250), Faces(FLOOR, 640.0), Ticks(1500, 250)]),
        "boil5" => with(5, vec![Heat(HEAT), Faces(FLOOR, 640.0), Ticks(2500, 250)]),
        "triple5" => with(5, vec![Heat(HEAT), Faces(ALL, 273.16), Aim(0.006 * ATM, 1.02), Ticks(1500, 250)]),
        "ice6_5" => with(5, vec![Heat(HEAT), Faces(ALL, 310.0), Aim(12000.0 * ATM, 1.02), Ticks(1500, 250)]),
        "ice7_5" => with(5, vec![Heat(HEAT), Faces(ALL, 450.0), Aim(50000.0 * ATM, 1.02), Ticks(2000, 250)]),
        "sc5" => with(5, vec![Heat(HEAT), Faces(ALL, 665.0), Aim(260.0 * ATM, 1.02), Ticks(1500, 250)]),
        "sc5b" => with(5, vec![Heat(HEAT), Faces(ALL, 700.0), Aim(260.0 * ATM, 1.02), Ticks(3000, 500)]),
        "slosh5" => with(5, vec![Push(0.5, 0.3), Ticks(300, 100), Push(0.0, 0.0), Ticks(900, 150)]),
        "pull5" => with(5, vec![Pull(0.0), Ticks(300, 100), Pull(G0), Ticks(300, 100), Pull(4.0), Ticks(200, 100)]),
        "vent5" => with(5, vec![Lid(2), Aim(0.006 * ATM, 1.02), Ticks(800, 200)]),
        "vacuum5" => with(5, vec![Lid(2), Heat(HEAT), Faces(TOP, 260.0), Aim(0.5, 1.05), Ticks(3000, 500)]),
        "seal5" => with(5, vec![Lid(0), Heat(HEAT), Faces(FLOOR, 640.0), Ticks(1500, 250)]),
        "hot5" => with(5, vec![Lid(0), Heat(HEAT), Faces(FLOOR, 799.0), Ticks(2500, 250)]),
        "cold5" => with(5, vec![Heat(HEAT), Faces(TOP, 201.0), Ticks(6000, 500)]),
        "walls5" => with(
            5,
            vec![Heat(HEAT), Face(0, 1, 213.0), Face(1, 1, 400.0), Face(2, 1, 250.0), Face(3, 1, 350.0), Ticks(1200, 200), Face(0, 0, 0.0), Ticks(300, 100)],
        ),
        "odd" => vec![
            Box(3, 4, 6, 100.0, 130.0, 90.0),
            Pool(300.0, 3.3),
            Settle(300, 1700.0),
            Heat(HEAT),
            Push(0.4, -0.3),
            Face(1, 1, 230.0),
            Face(4, 1, 500.0),
            Ticks(600, 100),
            Push(0.0, 0.0),
            Ticks(600, 100),
        ],
        "bench" => column().into_iter().chain([Ticks(3000, 500)]).collect(),
        "resettle5" => with(5, vec![Push(2.0, 1.0), Ticks(300, 100), Push(0.0, 0.0), Settle(60, 1700.0), Ticks(100, 50)]),
        "repool5" => with(
            5,
            vec![
                Push(1.0, 0.5),
                Ticks(100, 50),
                Pool(350.0, 5.0),
                Ticks(100, 50),
                Guard(0.0, 0.0),
                Pool(280.0, 0.0),
                Ticks(3, 0),
                Push(0.0, 0.0),
                Pool(300.0, 1.2),
                Heat(HEAT),
                Faces(FLOOR, 500.0),
                Ticks(300, 100),
            ],
        ),
        "big5" => with(5, vec![Heat(HEAT), Faces(FLOOR, 640.0), Ticks(1500, 500), Tick(8.0), Ticks(200, 50)]),
        "off5" => with(5, vec![Aim(7.0e9, 1.5), Ticks(150, 50), Aim(ATM, 1.5), Ticks(150, 50)]),
        "clip5" => with(5, vec![Push(5.0, 3.0), Ticks(100, 50), Push(0.0, 0.0), Tick(8.0), Ticks(200, 50)]),
        // a deep pool with every face held, laid again half a layer deep
        "shallow5" => {
            let c = cube(5);
            vec![
                Box(c.0, c.1, c.2, c.3, c.4, c.5),
                Pool(300.0, 4.5),
                Settle(300, 1700.0),
                Heat(HEAT),
                Faces(ALL, 350.0),
                Ticks(40, 0),
                Pool(300.0, 0.5),
                Settle(300, 1700.0),
                Ticks(60, 20),
            ]
        }
        // a tall bench column under a rising medium: water is left at the lid over empty layers
        "aloft" => vec![Box(1, 1, 18, 0.01, 0.01, 0.01), Pool(274.0, 1.5), Settle(300, 1700.0), Heat(HEAT), Faces(ALL, 450.0), Aim(10.0 * ATM, 1.05), Ticks(300, 100)],
        // the bench column under a falling medium and a cold top
        "rise" => vec![Box(1, 1, 9, 0.01, 0.01, 0.01), Pool(274.0, 1.0), Settle(300, 1700.0), Heat(HEAT), Faces(TOP, 201.0), Aim(0.5, 1.05), Ticks(300, 100)],
        "rest9" => with(9, vec![Ticks(2000, 500)]),
        "wave9" => wave(9, 2000),
        "wave15" => wave(15, 4000),
        "freeze9" => with(
            9,
            [Heat(HEAT), Faces(TOP, 213.0)]
                .into_iter()
                .chain(untils(&[30.0, 60.0, 90.0, 120.0]))
                .chain([Faces(FLOOR, 640.0)])
                .chain(untils(&[150.0, 180.0, 210.0]))
                .collect(),
        ),
        "boil9" => scene(vec![Heat(HEAT), Faces(FLOOR, 640.0)], &[90.0, 120.0, 150.0]),
        "triple9" => scene(vec![Heat(HEAT), Faces(ALL, 273.16), Aim(0.006 * ATM, 1.005)], &[30.0, 60.0, 90.0, 120.0, 150.0]),
        "ice6_9" => scene(vec![Heat(HEAT), Faces(ALL, 310.0), Aim(12000.0 * ATM, 1.005)], &[60.0, 90.0, 120.0, 150.0, 180.0, 210.0]),
        "ice7_9" => scene(vec![Heat(HEAT), Faces(ALL, 450.0), Aim(50000.0 * ATM, 1.005)], &[30.0, 60.0, 150.0]),
        "sc9" => scene(vec![Heat(HEAT), Faces(ALL, 665.0), Aim(260.0 * ATM, 1.005)], &[60.0, 90.0, 150.0]),
        "pump" => column().into_iter().chain(untils(&[12.0, 24.0, 36.0, 40.0])).collect(),
        _ => panic!("no script {name}"),
    }
}

/// A call's return.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Ret {
    I(i32),
    F(f64),
    L(i64),
}

/// A record (B14), in full.
#[derive(Clone, Debug, PartialEq)]
pub struct Rec {
    pub label: String,
    pub digest: u64,
    pub time: f64,
    pub counts: [i64; 5],
    pub acc: [i128; N_ACC],
    pub books: [i128; 5],
    pub state: u64,
    /// The chain so far, in a short script and in `refuse`.
    pub chain: Option<u64>,
}

/// One call of `refuse`: its text, its return, and `fwhy` and `frefusals` after it.
#[derive(Clone, Debug, PartialEq)]
pub struct Answer {
    pub call: String,
    pub ret: Ret,
    pub why: i32,
    pub refusals: i32,
}

/// One script's record.
#[derive(Clone, Debug, PartialEq)]
pub struct Record {
    pub name: &'static str,
    pub calls: u64,
    pub recs: Vec<Rec>,
    /// `refuse`: every call's answer.
    pub answers: Vec<Answer>,
}

/// A script's run: the flow, the chain, the records, and what the caller watches after every call.
pub struct Run<'a> {
    pub flow: Flow,
    chained: bool,
    chain: Fnv,
    pub calls: u64,
    pub recs: Vec<Rec>,
    pub answers: Vec<Answer>,
    watch: Option<&'a mut dyn FnMut(&Flow)>,
}

impl<'a> Run<'a> {
    pub fn new(ph: Phases, plant: u32, chained: bool, watch: Option<&'a mut dyn FnMut(&Flow)>) -> Run<'a> {
        let mut flow = Flow::new(ph);
        flow.plant = plant;
        Run { flow, chained, chain: Fnv::default(), calls: 0, recs: Vec::new(), answers: Vec::new(), watch }
    }

    /// After a call: the chain takes its return, `fwhy`, `frefusals` and the digest.
    fn after(&mut self, ret: Ret) {
        self.calls += 1;
        if self.chained {
            match ret {
                Ret::I(v) => self.chain.i32(v),
                Ret::F(v) => self.chain.f64(v),
                Ret::L(v) => self.chain.i64(v),
            }
            self.chain.i32(self.flow.f_why());
            self.chain.i32(self.flow.f_refusals());
            self.chain.i64(self.flow.f_digest() as i64);
        }
        if let Some(w) = self.watch.as_mut() {
            w(&self.flow);
        }
    }

    /// A call that a script expects to be answered.
    fn must(&mut self, what: &str, r: i32) {
        self.after(Ret::I(r));
        assert!(r >= 0, "{what} is refused with code {}", self.flow.f_why());
    }

    pub fn rec(&mut self, label: String) {
        let f = &self.flow;
        let mut acc = [0i128; N_ACC];
        for (i, a) in acc.iter_mut().enumerate() {
            *a = f.f_acc(i as i32);
        }
        self.recs.push(Rec {
            label,
            digest: f.f_digest(),
            time: f.f_time(),
            counts: f.counts(),
            acc,
            books: f.books(),
            state: if f.laid { f.state_hash() } else { 0 },
            chain: if self.chained { Some(self.chain.0) } else { None },
        });
    }

    /// The steps of a script (B13).
    pub fn steps(&mut self, steps: &[Step]) {
        let (mut pamb, mut aim, mut factor, mut dz) = (ATM, ATM, 1.02f64, 0.0f64);
        for st in steps {
            match *st {
                Step::Box(nx, ny, nz, dx, dy, dzz) => {
                    let r = self.flow.f_begin(nx, ny, nz, dx, dy, dzz, ATM, G0);
                    self.must("f_begin", r);
                    let r = self.flow.f_guard(780.0, 208.0);
                    self.must("f_guard", r);
                    dz = dzz;
                    pamb = ATM;
                    aim = ATM;
                    self.rec("box".to_string());
                }
                Step::Pool(t, layers) => {
                    let r = self.flow.f_pool(t, layers * dz);
                    self.must("f_pool", r);
                    self.rec("pool".to_string());
                }
                Step::Settle(n, speed) => {
                    let r = self.flow.f_settle(n, speed);
                    self.must("f_settle", r);
                    self.rec("settle".to_string());
                }
                Step::Heat(rate) => {
                    let r = self.flow.f_heat(rate);
                    self.must("f_heat", r);
                }
                Step::Faces(mask, t) => {
                    for (s, d) in mask.bytes().enumerate() {
                        let r = self.flow.f_face(s as i32, (d == b'1') as i32, t);
                        self.must("f_face", r);
                    }
                }
                Step::Face(s, kind, t) => {
                    let r = self.flow.f_face(s, kind, t);
                    self.must("f_face", r);
                }
                Step::Lid(mode) => {
                    let r = self.flow.f_lid(mode);
                    self.must("f_lid", r);
                }
                Step::Guard(hot, cold) => {
                    let r = self.flow.f_guard(hot, cold);
                    self.must("f_guard", r);
                }
                Step::Push(gx, gy) => {
                    let r = self.flow.f_push(gx, gy);
                    self.must("f_push", r);
                }
                Step::Pull(g) => {
                    let r = self.flow.f_pull(g);
                    self.must("f_pull", r);
                }
                Step::Aim(p, f) => {
                    aim = p;
                    factor = f;
                }
                Step::Tick(dt) => {
                    let r = self.flow.f_tick(dt);
                    self.must("f_tick", r);
                    self.rec(format!("tick of {dt}"));
                }
                Step::Ticks(n, every) => {
                    for t in 1..=n {
                        self.one(&mut pamb, aim, factor);
                        if every > 0 && t % every == 0 && t < n {
                            self.rec(format!("tick {t}"));
                        }
                    }
                    self.rec(format!("ticks {n}"));
                }
                Step::Until(until, every) => {
                    let mut t = 0;
                    while self.flow.f_time() < until {
                        self.one(&mut pamb, aim, factor);
                        t += 1;
                        if every > 0 && t % every == 0 {
                            self.rec(format!("tick {t}"));
                        }
                    }
                    self.rec(format!("until {until}"));
                }
            }
        }
    }

    /// A step of the script: the medium a step toward its aim, then one tick.
    fn one(&mut self, pamb: &mut f64, aim: f64, factor: f64) {
        if *pamb != aim {
            let r = aim / *pamb;
            *pamb = if r > factor {
                *pamb * factor
            } else if r * factor < 1.0 {
                *pamb / factor
            } else {
                aim
            };
            let q = self.flow.f_medium(*pamb);
            self.must("f_medium", q);
        }
        let q = self.flow.f_ticks(1);
        self.must("f_ticks", q);
    }

    /// One call of `refuse`, with its text.
    fn answer(&mut self, call: String, ret: Ret) {
        self.after(ret);
        self.answers.push(Answer { call, ret, why: self.flow.f_why(), refusals: self.flow.f_refusals() });
    }
}

/// A call of `refuse`.
#[derive(Clone, Copy, Debug)]
pub enum Call {
    Begin(i32, i32, i32, f64, f64, f64, f64, f64),
    Pool(f64, f64),
    Settle(i32, f64),
    Tick(f64),
    Ticks(i32),
    Medium(f64),
    Pull(f64),
    Push(f64, f64),
    Face(i32, i32, f64),
    Heat(f64),
    Lid(i32),
    Guard(f64, f64),
    Dt,
    Time,
    Digest,
    Count(i32),
}

/// A double as a script's text names it: its bits.
fn fx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}

impl Call {
    /// The call's text: its name and its arguments, a double by its bits.
    pub fn text(&self) -> String {
        match *self {
            Call::Begin(a, b, c, d, e, f, p, g) => format!("f_begin({a},{b},{c},{},{},{},{},{})", fx(d), fx(e), fx(f), fx(p), fx(g)),
            Call::Pool(t, h) => format!("f_pool({},{})", fx(t), fx(h)),
            Call::Settle(n, s) => format!("f_settle({n},{})", fx(s)),
            Call::Tick(dt) => format!("f_tick({})", fx(dt)),
            Call::Ticks(n) => format!("f_ticks({n})"),
            Call::Medium(p) => format!("f_medium({})", fx(p)),
            Call::Pull(g) => format!("f_pull({})", fx(g)),
            Call::Push(a, b) => format!("f_push({},{})", fx(a), fx(b)),
            Call::Face(s, k, t) => format!("f_face({s},{k},{})", fx(t)),
            Call::Heat(r) => format!("f_heat({})", fx(r)),
            Call::Lid(m) => format!("f_lid({m})"),
            Call::Guard(a, b) => format!("f_guard({},{})", fx(a), fx(b)),
            Call::Dt => "f_dt()".to_string(),
            Call::Time => "f_time()".to_string(),
            Call::Digest => "f_digest()".to_string(),
            Call::Count(i) => format!("f_count({i})"),
        }
    }

    pub fn on(&self, f: &mut Flow) -> Ret {
        match *self {
            Call::Begin(a, b, c, d, e, g, p, gg) => Ret::I(f.f_begin(a, b, c, d, e, g, p, gg)),
            Call::Pool(t, h) => Ret::I(f.f_pool(t, h)),
            Call::Settle(n, s) => Ret::I(f.f_settle(n, s)),
            Call::Tick(dt) => Ret::I(f.f_tick(dt)),
            Call::Ticks(n) => Ret::I(f.f_ticks(n)),
            Call::Medium(p) => Ret::I(f.f_medium(p)),
            Call::Pull(g) => Ret::I(f.f_pull(g)),
            Call::Push(a, b) => Ret::I(f.f_push(a, b)),
            Call::Face(s, k, t) => Ret::I(f.f_face(s, k, t)),
            Call::Heat(r) => Ret::I(f.f_heat(r)),
            Call::Lid(m) => Ret::I(f.f_lid(m)),
            Call::Guard(a, b) => Ret::I(f.f_guard(a, b)),
            Call::Dt => Ret::F(f.f_dt()),
            Call::Time => Ret::F(f.f_time()),
            Call::Digest => Ret::L(f.f_digest() as i64),
            Call::Count(i) => Ret::L(f.f_count(i)),
        }
    }
}

/// What `refuse` does between its calls.
#[derive(Clone, Copy, Debug)]
pub enum Refuse {
    /// A call, the return it must give and the code `fwhy` must hold after it.
    Call(Call, Ret, i32),
    Boot,
    Rec(&'static str),
}

/// `refuse` (B13): 74 calls, 57 of them refused, and six records.
pub fn refuse_list() -> Vec<Refuse> {
    use Call::*;
    let nan = f64::NAN;
    let inf = f64::INFINITY;
    let no = |c: Call, why: i32| Refuse::Call(c, Ret::I(-2), why);
    let yes = |c: Call, r: i32, why: i32| Refuse::Call(c, Ret::I(r), why);
    let c5 = cube(5);
    let mut l = vec![no(Begin(5, 5, 5, 1.0, 1.0, 1.0, ATM, G0), 1)];
    for c in [
        Pool(300.0, 1.0),
        Settle(1, 1700.0),
        Tick(1.0),
        Ticks(1),
        Medium(ATM),
        Pull(1.0),
        Push(0.0, 0.0),
        Face(0, 0, 0.0),
        Heat(1.0),
        Lid(1),
        Guard(0.0, 0.0),
    ] {
        l.push(no(c, 4));
    }
    l.push(Refuse::Call(Dt, Ret::F(0.0), 4));
    l.push(Refuse::Call(Time, Ret::F(0.0), 4));
    l.push(Refuse::Call(Digest, Ret::L(0), 4));
    l.push(Refuse::Call(Count(0), Ret::L(0), 4));
    l.push(Refuse::Boot);
    l.push(Refuse::Rec("boot"));
    for (c, why) in [
        (Begin(0, 5, 5, 1.0, 1.0, 1.0, ATM, G0), 3),
        (Begin(28, 5, 5, 1.0, 1.0, 1.0, ATM, G0), 3),
        (Begin(5, 28, 5, 1.0, 1.0, 1.0, ATM, G0), 3),
        (Begin(5, 0, 5, 1.0, 1.0, 1.0, ATM, G0), 3),
        (Begin(5, 5, -1, 1.0, 1.0, 1.0, ATM, G0), 3),
        (Begin(5, 5, 28, 1.0, 1.0, 1.0, ATM, G0), 3),
        (Begin(5, 5, 5, 0.0, 1.0, 1.0, ATM, G0), 2),
        (Begin(5, 5, 5, 1.0, nan, 1.0, ATM, G0), 2),
        (Begin(5, 5, 5, 1.0, 1.0, -1.0, ATM, G0), 2),
        (Begin(5, 5, 5, 1.0, 1.0, 1.0, 0.0, G0), 2),
        (Begin(5, 5, 5, 1.0, 1.0, 1.0, inf, G0), 2),
        (Begin(5, 5, 5, 1.0, 1.0, 1.0, ATM, -1.0), 2),
        (Begin(5, 5, 5, 1.0, 1.0, 1.0, ATM, nan), 2),
        (Pool(300.0, 1.0), 4),
    ] {
        l.push(no(c, why));
    }
    l.push(yes(Begin(c5.0, c5.1, c5.2, c5.3, c5.4, c5.5, ATM, G0), 0, 4));
    l.push(yes(Guard(780.0, 208.0), 0, 4));
    l.push(yes(Pool(300.0, 2.5 * c5.5), 0, 4));
    l.push(yes(Settle(50, 1700.0), 0, 4));
    l.push(yes(Ticks(20), 20, 4));
    l.push(Refuse::Rec("held"));
    for (c, why) in [
        (Pool(nan, 1.0), 2),
        (Pool(0.0, 1.0), 2),
        (Pool(300.0, nan), 2),
        (Pool(900.0, 100.0), 5),
        (Pool(150.0, 100.0), 5),
        (Settle(-1, 1700.0), 3),
        (Settle(1, 0.0), 2),
        (Settle(1, nan), 2),
        (Tick(0.0), 2),
        (Tick(nan), 2),
        (Tick(-1.0), 2),
        (Ticks(-1), 3),
        (Medium(0.0), 2),
        (Medium(nan), 2),
        (Medium(-5.0), 2),
        (Pull(-1.0), 2),
        (Pull(nan), 2),
        (Push(nan, 0.0), 2),
        (Push(0.0, inf), 2),
        (Face(6, 0, 0.0), 3),
        (Face(-1, 1, 300.0), 3),
        (Face(0, 2, 300.0), 3),
        (Face(0, 1, 0.0), 2),
        (Face(0, 1, nan), 2),
        (Heat(-1.0), 2),
        (Heat(nan), 2),
        (Lid(3), 3),
        (Lid(-1), 3),
        (Guard(-1.0, 0.0), 2),
        (Guard(0.0, nan), 2),
    ] {
        l.push(no(c, why));
    }
    l.push(Refuse::Rec("refused"));
    l.push(yes(Begin(1, 1, 3, 1.0, 1.0, 1.0e7, ATM, G0), 0, 2));
    l.push(Refuse::Rec("tall"));
    l.push(no(Pool(300.0, 2.5e7), 5));
    l.push(Refuse::Rec("tall refused"));
    for (c, r) in [(Pull(G0), 0), (Medium(ATM), 0), (Face(0, 0, nan), 0), (Ticks(0), 0), (Settle(0, 1700.0), 0), (Pool(300.0, -5.0), 0), (Ticks(2), 2)] {
        l.push(yes(c, r, 5));
    }
    l.push(Refuse::Rec("end"));
    l
}

/// The sheet's bytes, checked against brief 3's length and sha256.
pub fn sheet_bytes(path: &str) -> Vec<u8> {
    crate::water5p::read_sheet(path).bytes
}

/// A reader with the sheet booted.
pub fn booted(sheet: &[u8]) -> Phases {
    let mut ph = Phases::new();
    assert_eq!(ph.p_boot(sheet), crate::water5p::SHEET_NE, "the sheet boots");
    ph
}

/// A script run on the referee, with `plant` (0 for none) and what the caller watches after every call.
pub fn script_with(name: &'static str, sheet: &[u8], plant: u32, watch: Option<&mut dyn FnMut(&Flow)>) -> Record {
    if name == "refuse" {
        let mut run = Run::new(Phases::new(), plant, true, watch);
        for step in refuse_list() {
            match step {
                Refuse::Call(c, _, _) => {
                    let ret = c.on(&mut run.flow);
                    run.answer(c.text(), ret);
                }
                Refuse::Boot => assert_eq!(run.flow.ph.p_boot(sheet), crate::water5p::SHEET_NE, "the sheet boots"),
                Refuse::Rec(label) => run.rec(label.to_string()),
            }
        }
        return Record { name, calls: run.calls, recs: run.recs, answers: run.answers };
    }
    let mut run = Run::new(booted(sheet), plant, is_short(name), watch);
    run.steps(&steps(name));
    Record { name, calls: run.calls, recs: run.recs, answers: run.answers }
}

pub fn script(name: &'static str, sheet: &[u8]) -> Record {
    script_with(name, sheet, 0, None)
}
