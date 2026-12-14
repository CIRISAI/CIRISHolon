//! SPEC_TS section 7: the scripts. `pints.rs` writes them as call files (one call per line, every f64 as its bits in hex) with the
//! referee's records (pins); `gatets.mjs` replays the same call files on the kernel. Neither the Node host nor the kernel forms a
//! table, a point or a state: the tables are `tsframes`' files and every argument is a call file's bits.
use crate::two_sector::{Mode, Ts, MAXF};

/// L1's generator (SPEC_L1), seed `0x5453_2026`, restarted for each script.
pub struct Gen(u64);
impl Gen {
    pub fn new() -> Gen {
        Gen(0x5453_2026)
    }
    pub fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
}
impl Default for Gen {
    fn default() -> Self {
        Gen::new()
    }
}

/// FNV-1a 64 over the little-endian bytes of a sequence of u64.
pub fn fnv(vals: impl IntoIterator<Item = u64>) -> u64 {
    let mut h: u64 = 0xcbf29ce484222325;
    for v in vals {
        for b in v.to_le_bytes() {
            h ^= b as u64;
            h = h.wrapping_mul(0x100000001b3);
        }
    }
    h
}

/// How a table's edges are made.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Edges {
    /// `edges_geo(n, 0.0)`
    Geo(f64),
    /// `edges_tau(n, Z0, Z1)`
    Tau(f64),
}

/// What is done to the instrument's table (`frame_derive`'s A4 and A5 forms).
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Variant {
    Plain,
    /// every `h` set to the mean (`iter().sum() / len as f64`)
    Flat,
    /// `h` reversed
    Reversed,
}

/// One table of the scripts: `Ticks::new(&source(k), &edges)`, then the variant.
#[derive(Clone, Debug)]
pub struct TableSpec {
    pub name: String,
    pub k: f64,
    pub edges: Edges,
    pub variant: Variant,
}

/// The scripts' tables (section 7): four `K` drawn in `[3, 50]`, each with `edges_geo(4)`, `edges_geo(16)`, `edges_tau(2)`,
/// `edges_tau(8)`; the capacity table `edges_tau(384)` at a fifth drawn `K`; the flat and reversed forms of the first `K`'s
/// `edges_tau(8)`.
pub fn tables() -> Vec<TableSpec> {
    let mut g = Gen::new();
    let ks: Vec<f64> = (0..5).map(|_| 3.0 + 47.0 * g.g()).collect();
    let mut v = Vec::new();
    for (i, &k) in ks[..4].iter().enumerate() {
        for (tag, e) in [("geo4", Edges::Geo(4.0)), ("geo16", Edges::Geo(16.0)), ("tau2", Edges::Tau(2.0)), ("tau8", Edges::Tau(8.0))] {
            v.push(TableSpec { name: format!("k{}_{}", i, tag), k, edges: e, variant: Variant::Plain });
        }
    }
    v.push(TableSpec { name: "cap_tau384".into(), k: ks[4], edges: Edges::Tau(384.0), variant: Variant::Plain });
    v.push(TableSpec { name: "k0_tau8_flat".into(), k: ks[0], edges: Edges::Tau(8.0), variant: Variant::Flat });
    v.push(TableSpec { name: "k0_tau8_rev".into(), k: ks[0], edges: Edges::Tau(8.0), variant: Variant::Reversed });
    v
}

/// A table as the host holds it.
#[derive(Clone, Debug)]
pub struct Table {
    pub decays: f64,
    pub om: Vec<f64>,
    pub sv: Vec<f64>,
    pub h: Vec<f64>,
}

impl Table {
    /// The file: `m` as a little-endian u64, `decays`, then `OM`, `SV`, `H`, little-endian f64.
    pub fn to_bytes(&self) -> Vec<u8> {
        let mut b = Vec::with_capacity(16 + 24 * self.h.len());
        b.extend_from_slice(&(self.h.len() as u64).to_le_bytes());
        b.extend_from_slice(&self.decays.to_le_bytes());
        for v in [&self.om, &self.sv, &self.h] {
            for x in v.iter() {
                b.extend_from_slice(&x.to_le_bytes());
            }
        }
        b
    }
    pub fn from_bytes(b: &[u8]) -> Table {
        let rd = |i: usize| u64::from_le_bytes(b[8 * i..8 * i + 8].try_into().unwrap());
        let m = rd(0) as usize;
        let decays = f64::from_bits(rd(1));
        let arr = |o: usize| (0..m).map(|k| f64::from_bits(rd(2 + o * m + k))).collect::<Vec<f64>>();
        Table { decays, om: arr(0), sv: arr(1), h: arr(2) }
    }
    pub fn load(dir: &str, name: &str) -> Table {
        Table::from_bytes(&std::fs::read(format!("{}/{}.bin", dir, name)).unwrap_or_else(|e| panic!("table {}: {}", name, e)))
    }
}

/// One call of a script.
#[derive(Clone, Debug, PartialEq)]
pub enum Call {
    /// `ts_init()`
    Init,
    /// the host writes this table's arrays from frame 0
    Table(String),
    /// the host writes one entry: array 0 `OM`, 1 `SV`, 2 `H`
    Poke(u32, u32, f64),
    /// `ts_frames(m, decays)`
    Frames(i32, f64),
    /// `ts_frames` with the loaded table's own `m` and `decays`
    FramesOwn,
    /// `ts_params(p, kappa, t_odd, kind, washout, read)`
    Params(f64, f64, f64, i32, i32, i32),
    Sector(i32),
    Net(i32, i32),
    Sixteen(i32, i32),
    Word(i32),
}

impl Call {
    pub fn line(&self) -> String {
        let x = |v: f64| format!("{:016x}", v.to_bits());
        match self {
            Call::Init => "I".into(),
            Call::Table(n) => format!("T {}", n),
            Call::Poke(a, k, v) => format!("W {} {} {}", a, k, x(*v)),
            Call::Frames(m, d) => format!("F {} {}", m, x(*d)),
            Call::FramesOwn => "FO".into(),
            Call::Params(p, k, t, kind, w, r) => format!("P {} {} {} {} {} {}", x(*p), x(*k), x(*t), kind, w, r),
            Call::Sector(o) => format!("S {}", o),
            Call::Net(a, b) => format!("N {} {}", a, b),
            Call::Sixteen(j, b) => format!("X {} {}", j, b),
            Call::Word(m) => format!("D {}", m),
        }
    }
}

/// A script: its name and its calls.
pub struct Script {
    pub name: &'static str,
    pub calls: Vec<Call>,
}

fn params(p: f64, k: f64, t: f64, kind: i32, w: i32, r: i32) -> Call {
    Call::Params(p, k, t, kind, w, r)
}

/// Section 7's `(p, kappa)` points for one table: 8 drawn, then `p = 0`, `p = 1` (drawn `kappa`) and `kappa = 0` (drawn `p`).
fn points(g: &mut Gen) -> Vec<(f64, f64)> {
    let mut v: Vec<(f64, f64)> = (0..8).map(|_| (g.g(), 4.0 * g.g())).collect();
    v.push((0.0, 4.0 * g.g()));
    v.push((1.0, 4.0 * g.g()));
    v.push((g.g(), 0.0));
    v
}

/// The sector script (section 7): per table, every point; kind 0 in all orders and flag combinations; kinds 1 and 2 at RE and
/// ER; kinds 3 and 4 at RE and ER for `t_odd` in `{0, 0.3, drawn}`.
pub fn sector_script(tabs: &[TableSpec]) -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    for t in tabs {
        c.push(Call::Table(t.name.clone()));
        c.push(Call::FramesOwn);
        let todd = g.g();
        for (p, k) in points(&mut g) {
            for (w, r) in [(1, 1), (1, 0), (0, 1), (0, 0)] {
                c.push(params(p, k, 0.0, 0, w, r));
                for o in 0..3 {
                    c.push(Call::Sector(o));
                }
            }
            for kind in [1, 2] {
                c.push(params(p, k, 0.0, kind, 1, 1));
                c.push(Call::Sector(1));
                c.push(Call::Sector(2));
            }
            for kind in [3, 4] {
                for t_odd in [0.0, 0.3, todd] {
                    c.push(params(p, k, t_odd, kind, 1, 1));
                    c.push(Call::Sector(1));
                    c.push(Call::Sector(2));
                }
            }
        }
    }
    Script { name: "sector", calls: c }
}

/// The net script: the same points, every kind, the pairs that kind admits.
pub fn net_script(tabs: &[TableSpec]) -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    for t in tabs {
        c.push(Call::Table(t.name.clone()));
        c.push(Call::FramesOwn);
        let todd = g.g();
        for (p, k) in points(&mut g) {
            for kind in 0..5 {
                let ts: Vec<f64> = if kind >= 3 { vec![0.0, 0.3, todd] } else { vec![0.0] };
                for t_odd in ts {
                    c.push(params(p, k, t_odd, kind, 1, 1));
                    for (a, b) in [(2, 1), (1, 2), (2, 2), (1, 1)] {
                        c.push(Call::Net(a, b));
                    }
                    if kind == 0 {
                        c.push(Call::Net(0, 0));
                    }
                }
            }
        }
    }
    Script { name: "net", calls: c }
}

fn tau_tables(tabs: &[TableSpec]) -> Vec<&TableSpec> {
    tabs.iter().filter(|t| matches!(t.edges, Edges::Tau(_)) && t.variant == Variant::Plain).collect()
}

/// The sixteen script: all eight `(j, b)` at 4 drawn `(p, kappa)` on the `edges_tau` tables, kinds 0 to 2.
pub fn sixteen_script(tabs: &[TableSpec]) -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    for t in tau_tables(tabs) {
        c.push(Call::Table(t.name.clone()));
        c.push(Call::FramesOwn);
        for _ in 0..4 {
            let (p, k) = (g.g(), 4.0 * g.g());
            for kind in 0..3 {
                c.push(params(p, k, 0.0, kind, 1, 1));
                for b in 0..2 {
                    for j in 0..4 {
                        c.push(Call::Sixteen(j, b));
                    }
                }
            }
        }
    }
    Script { name: "sixteen", calls: c }
}

/// The words script: the named masks and 8 drawn, at 4 drawn `(p, kappa)` on the `edges_tau` tables, kinds 0 to 2.
pub fn words_script(tabs: &[TableSpec]) -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    let mut masks = vec![0, 0b1, 0b10, 0b11, 0b1111, 0b1001, 0b0110, 0x8001, 0xFFFF];
    for _ in 0..8 {
        masks.push((g.g() * 65536.0) as i32);
    }
    for t in tau_tables(tabs) {
        c.push(Call::Table(t.name.clone()));
        c.push(Call::FramesOwn);
        for _ in 0..4 {
            let (p, k) = (g.g(), 4.0 * g.g());
            for kind in 0..3 {
                c.push(params(p, k, 0.0, kind, 1, 1));
                for &m in &masks {
                    c.push(Call::Word(m));
                }
            }
        }
    }
    Script { name: "words", calls: c }
}

/// The refuse script (section 7), on the first small table.
pub fn refuse_script(tabs: &[TableSpec]) -> Script {
    let t = &tabs[2].name; // k0_tau2
    let nan = f64::NAN;
    let mut c = vec![Call::Init, Call::Table(t.clone())];
    // each walk export before ts_frames and before ts_params
    c.extend([Call::Sector(2), Call::Net(2, 1), Call::Sixteen(0, 0), Call::Word(1)]);
    c.push(params(0.25, 0.75, 0.0, 0, 1, 1));
    c.extend([Call::Sector(2), Call::Net(2, 1), Call::Sixteen(0, 0), Call::Word(1)]);
    c.push(Call::Init);
    c.push(Call::FramesOwn);
    c.extend([Call::Sector(2), Call::Net(2, 1), Call::Sixteen(0, 0), Call::Word(1)]);
    // ts_frames
    c.push(Call::Frames(0, 1.0));
    c.push(Call::Frames(MAXF as i32 + 1, 1.0));
    c.push(Call::Frames(100, 0.0));
    c.push(Call::FramesOwn);
    c.push(Call::Poke(0, 3, -1.0));
    c.push(Call::FramesOwn);
    c.push(Call::Table(t.clone()));
    c.push(Call::Poke(2, 5, nan));
    c.push(Call::FramesOwn);
    c.push(Call::Table(t.clone()));
    c.push(Call::Poke(1, 7, f64::INFINITY));
    c.push(Call::FramesOwn);
    c.push(Call::Table(t.clone()));
    c.push(Call::Poke(1, 7, 2e300));
    c.push(Call::FramesOwn);
    c.push(Call::Table(t.clone()));
    c.push(Call::FramesOwn);
    // ts_params
    for (p, k, td, kind, w, r) in [
        (-0.1, 0.75, 0.0, 0, 1, 1),
        (1.1, 0.75, 0.0, 0, 1, 1),
        (nan, 0.75, 0.0, 0, 1, 1),
        (0.25, -1.0, 0.0, 0, 1, 1),
        (0.25, f64::INFINITY, 0.0, 0, 1, 1),
        (0.25, 0.75, nan, 3, 1, 1),
        (0.25, 0.75, 0.3, 0, 1, 1),
        (0.25, 0.75, 0.0, 5, 1, 1),
        (0.25, 0.75, 0.0, 0, 2, 1),
        (0.25, 0.75, 0.0, 3, 1, 0),
    ] {
        c.push(params(0.25, 0.75, 0.0, 0, 1, 1));
        c.push(params(p, k, td, kind, w, r));
        c.push(Call::Sector(2));
    }
    // order and argument refusals
    c.push(params(0.25, 0.75, 0.0, 0, 1, 1));
    c.push(Call::Sector(2));
    c.push(Call::Sector(3));
    c.push(Call::Sector(-1));
    c.push(Call::Net(2, 3));
    c.push(Call::Sixteen(4, 0));
    c.push(Call::Sixteen(0, 2));
    c.push(Call::Sixteen(-1, 0));
    c.push(Call::Word(0x10000));
    c.push(Call::Word(-1));
    for kind in 1..5 {
        c.push(params(0.25, 0.75, 0.0, kind, 1, 1));
        c.push(Call::Sector(0));
        c.push(Call::Net(0, 0));
        if kind >= 3 {
            c.push(Call::Sixteen(0, 0));
            c.push(Call::Word(1));
        }
    }
    c.push(params(0.25, 0.75, 0.0, 0, 0, 1));
    c.push(Call::Sixteen(0, 0));
    c.push(Call::Word(1));
    // a valid ts_frames, an H entry set NaN, a refused ts_frames, then ts_sector(2): refused
    c.push(Call::Table(t.clone()));
    c.push(Call::FramesOwn);
    c.push(params(0.25, 0.75, 0.0, 0, 1, 1));
    c.push(Call::Sector(2));
    c.push(Call::Poke(2, 1, nan));
    c.push(Call::FramesOwn);
    c.push(Call::Sector(2));
    Script { name: "refuse", calls: c }
}

pub fn scripts(tabs: &[TableSpec]) -> Vec<Script> {
    vec![sector_script(tabs), net_script(tabs), sixteen_script(tabs), words_script(tabs), refuse_script(tabs)]
}

/// One call's record: the return's bits (an i32 return widened), `OUT0`, `OUT1`, `refusals`.
pub type Rec = Vec<u64>;

/// The record of a call: 35 u64 (return, 16 + 16 `OUT` slots, refusals, and 0 for an f64 return or 1 for an i32 return).
pub fn record(ts: &Ts, ret: u64, is_i32: bool) -> Rec {
    let mut r = Vec::with_capacity(35);
    r.push(ret);
    r.extend(ts.out0.iter().map(|v| v.to_bits()));
    r.extend(ts.out1.iter().map(|v| v.to_bits()));
    r.push(ts.refusals as u32 as u64);
    r.push(is_i32 as u64);
    r
}

/// Run a script on the referee. `tables(name)` gives a table's arrays. Returns one record per call.
pub fn run(mode: Mode, s: &Script, tables: &mut dyn FnMut(&str) -> std::rc::Rc<Table>) -> Vec<Rec> {
    let mut ts = Ts::new(mode);
    let mut cur: Option<std::rc::Rc<Table>> = None;
    let mut out = Vec::with_capacity(s.calls.len());
    for c in &s.calls {
        let (ret, i) = match c {
            Call::Init => {
                ts.ts_init();
                (0, true)
            }
            Call::Table(n) => {
                let t = tables(n);
                ts.write_tables(&t.om, &t.sv, &t.h);
                cur = Some(t);
                (0, true)
            }
            Call::Poke(a, k, v) => {
                let arr = match a {
                    0 => &mut ts.om,
                    1 => &mut ts.sv,
                    _ => &mut ts.h,
                };
                arr[*k as usize] = *v;
                (0, true)
            }
            Call::Frames(m, d) => (ts.ts_frames(*m, *d) as u32 as u64, true),
            Call::FramesOwn => {
                let t = cur.as_ref().unwrap();
                (ts.ts_frames(t.h.len() as i32, t.decays) as u32 as u64, true)
            }
            Call::Params(p, k, t, kind, w, r) => (ts.ts_params(*p, *k, *t, *kind, *w, *r) as u32 as u64, true),
            Call::Sector(o) => (ts.ts_sector(*o).to_bits(), false),
            Call::Net(a, b) => (ts.ts_net(*a, *b).to_bits(), false),
            Call::Sixteen(j, b) => (ts.ts_sixteen(*j, *b).to_bits(), false),
            Call::Word(m) => (ts.ts_word(*m).to_bits(), false),
        };
        out.push(record(&ts, ret, i));
    }
    out
}
