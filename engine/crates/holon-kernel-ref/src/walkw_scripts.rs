//! SPEC_S1X amendment 8 section 7: lane W's scripts. `pinw.rs` writes them as call files (one call per line, every f64 as its
//! bits in hex) with the referee's records in kernel mode (the pins); `gatew.mjs` replays the same call files on the kernel. The
//! tables are `wframes`' files; the Node host forms no table, point or state.
use crate::two_sector::Mode;
use crate::two_sector_scripts::{fnv, Table};
use crate::walkw::{W, NGMAX, NRMAX, NSMAX};
use std::rc::Rc;

/// L1's generator, seed `0x5357_2026`, restarted for each script.
pub struct Gen(u64);
impl Gen {
    pub fn new() -> Gen {
        Gen(0x5357_2026)
    }
    pub fn g(&mut self) -> f64 {
        self.0 = self.0.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
        (self.0 >> 11) as f64 / 9007199254740992.0
    }
    /// Uniform in `[a, b)`.
    pub fn u(&mut self, a: f64, b: f64) -> f64 {
        a + (b - a) * self.g()
    }
    /// Log-uniform in `[a, b)`.
    pub fn lu(&mut self, a: f64, b: f64) -> f64 {
        (a.ln() + (b.ln() - a.ln()) * self.g()).exp()
    }
}
impl Default for Gen {
    fn default() -> Self {
        Gen::new()
    }
}

/// How a table is made.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum WTab {
    /// `Ticks::new(&source(k), &edges_tau(n, Z0, Z1))`
    Tau(f64),
    /// `ticks_abs(late_source(k, z0, Abundance(n_i)), edges_tau(n, z_s, Z1))` (decays 1.0)
    Abs { n: f64, z0: f64, n_i: f64 },
}

#[derive(Clone, Debug)]
pub struct WSpec {
    pub name: String,
    pub k: f64,
    pub kind: WTab,
    /// The Richardson label (the rung `n_M`).
    pub label: f64,
}

pub const RUNGS: [f64; 3] = [2.0, 4.0, 8.0];

/// Section 7's tables: four `K` drawn in `[5, 40]` with the ladder `{2, 4, 8}`; the capacity table `edges_tau(256)` at a fifth; the
/// absolute ladder at a sixth `K`, `z0` drawn in `[0.02, 3]`, `N_i` in `[0, 2]`.
pub fn tables() -> Vec<WSpec> {
    let mut g = Gen::new();
    let ks: Vec<f64> = (0..6).map(|_| g.u(5.0, 40.0)).collect();
    let (z0, n_i) = (g.u(0.02, 3.0), g.u(0.0, 2.0));
    let mut v = Vec::new();
    for (i, &k) in ks[..4].iter().enumerate() {
        for &n in &RUNGS {
            v.push(WSpec { name: format!("k{}_t{}", i, n), k, kind: WTab::Tau(n), label: n });
        }
    }
    v.push(WSpec { name: "cap_t256".into(), k: ks[4], kind: WTab::Tau(256.0), label: 256.0 });
    for &n in &RUNGS {
        v.push(WSpec { name: format!("abs_t{}", n), k: ks[5], kind: WTab::Abs { n, z0, n_i }, label: n });
    }
    v
}

#[derive(Clone, Debug, PartialEq)]
pub enum Call {
    Init,
    /// the host writes table file `name` into table `t`'s arrays from frame 0
    Table(i32, String),
    /// the host writes one entry of table `t`: array 0 `OM`, 1 `SV`, 2 `H`
    Poke(i32, u32, u32, f64),
    /// `sxw_frames(t, m, decays, label)`
    Frames(i32, i32, f64, f64),
    /// `sxw_frames(t, ..)` with the loaded file's own `m` and `decays`
    FramesOwn(i32, f64),
    Net(i32, f64, f64),
    Aphys(f64, f64),
    Grid(f64, i32, f64, f64),
    Solve(f64, f64, f64, f64, f64, f64, f64, f64, i32),
    Direct(f64),
    Rhs(f64),
    Base(i32),
    /// the host writes `NET1[i]` (`arr = 1`) or `NET2[i]` (`arr = 2`)
    SetNet(u32, u32, f64),
}

impl Call {
    pub fn line(&self) -> String {
        let x = |v: f64| format!("{:016x}", v.to_bits());
        match self {
            Call::Init => "I".into(),
            Call::Table(t, n) => format!("T {} {}", t, n),
            Call::Poke(t, a, k, v) => format!("W {} {} {} {}", t, a, k, x(*v)),
            Call::Frames(t, m, d, l) => format!("F {} {} {} {}", t, m, x(*d), x(*l)),
            Call::FramesOwn(t, l) => format!("FO {} {}", t, x(*l)),
            Call::Net(t, p, k) => format!("N {} {} {}", t, x(*p), x(*k)),
            Call::Aphys(p, k) => format!("A {} {}", x(*p), x(*k)),
            Call::Grid(p, n, lo, hi) => format!("G {} {} {} {}", x(*p), n, x(*lo), x(*hi)),
            Call::Solve(c, y, h, d, e, s, a, b, n) => {
                format!("S {} {} {} {} {} {} {} {} {}", x(*c), x(*y), x(*h), x(*d), x(*e), x(*s), x(*a), x(*b), n)
            }
            Call::Direct(p) => format!("D {}", x(*p)),
            Call::Rhs(n) => format!("R {}", x(*n)),
            Call::Base(w) => format!("B {}", w),
            Call::SetNet(a, i, v) => format!("E {} {} {}", a, i, x(*v)),
        }
    }
}

pub struct Script {
    pub name: &'static str,
    pub calls: Vec<Call>,
}

/// One call's record: return (f64 bits, or an i32 widened), `is_i32`, the header's 32 words, `OUT0`, `OUT1`, and FNV-1a 64 of
/// `ROOTS` (256 f64), `NETD1` then `NETD2` (128), `LNK`, `KAP`, `NET1`, `NET2`, `A` (1024 each) and `FSCAN` (4096): 74 words.
pub type Rec = Vec<u64>;
pub const REC_WORDS: usize = 74;

pub fn record(w: &W, ret: u64, is_i32: bool) -> Rec {
    let mut r = Vec::with_capacity(REC_WORDS);
    r.push(ret);
    r.push(is_i32 as u64);
    r.extend(w.header_words());
    r.extend(w.out0.iter().map(|v| v.to_bits()));
    r.extend(w.out1.iter().map(|v| v.to_bits()));
    r.push(fnv(w.roots.iter().flat_map(|q| q.iter().map(|v| v.to_bits()))));
    r.push(fnv(w.netd1.iter().chain(w.netd2.iter()).map(|v| v.to_bits())));
    for arr in [&w.lnk, &w.kap, &w.net1, &w.net2, &w.a] {
        r.push(fnv(arr[..NGMAX].iter().map(|v| v.to_bits())));
    }
    r.push(fnv(w.fscan[..NSMAX].iter().map(|v| v.to_bits())));
    r
}

/// Run one call on `w`.
pub fn apply(w: &mut W, c: &Call, cur: &mut [Option<Rc<Table>>; 3], tables: &mut dyn FnMut(&str) -> Rc<Table>) -> (u64, bool) {
    let i = |v: i32| (v as u32 as u64, true);
    let f = |v: f64| (v.to_bits(), false);
    match c {
        Call::Init => {
            w.sxw_init();
            (0, true)
        }
        Call::Table(t, n) => {
            let tb = tables(n);
            w.write_table(*t as usize, &tb.om, &tb.sv, &tb.h);
            cur[*t as usize] = Some(tb);
            (0, true)
        }
        Call::Poke(t, a, k, v) => {
            let ts = &mut w.ts[*t as usize];
            let arr = match a {
                0 => &mut ts.om,
                1 => &mut ts.sv,
                _ => &mut ts.h,
            };
            arr[*k as usize] = *v;
            (0, true)
        }
        Call::Frames(t, m, d, l) => i(w.sxw_frames(*t, *m, *d, *l)),
        Call::FramesOwn(t, l) => {
            let tb = cur[*t as usize].clone().unwrap();
            i(w.sxw_frames(*t, tb.h.len() as i32, tb.decays, *l))
        }
        Call::Net(t, p, k) => f(w.sxw_net(*t, *p, *k)),
        Call::Aphys(p, k) => f(w.sxw_aphys(*p, *k)),
        Call::Grid(p, n, lo, hi) => i(w.sxw_grid(*p, *n, *lo, *hi)),
        Call::Solve(c, y, h, d, e, s, a, b, n) => i(w.sxw_solve(*c, *y, *h, *d, *e, *s, *a, *b, *n)),
        Call::Direct(p) => i(w.sxw_direct(*p)),
        Call::Rhs(n) => f(w.sxw_rhs(*n)),
        Call::Base(x) => i(w.sxw_base(*x)),
        Call::SetNet(a, k, v) => {
            if *a == 1 {
                w.net1[*k as usize] = *v;
            } else {
                w.net2[*k as usize] = *v;
            }
            (0, true)
        }
    }
}

/// Run a script on the referee: one record per call.
pub fn run(mode: Mode, s: &Script, tables: &mut dyn FnMut(&str) -> Rc<Table>) -> Vec<Rec> {
    let mut w = W::new(mode);
    let mut cur: [Option<Rc<Table>>; 3] = [None, None, None];
    s.calls
        .iter()
        .map(|c| {
            let (ret, i) = apply(&mut w, c, &mut cur, tables);
            record(&w, ret, i)
        })
        .collect()
}

fn ladder(calls: &mut Vec<Call>, prefix: &str) {
    for (t, &n) in RUNGS.iter().enumerate() {
        calls.push(Call::Table(t as i32, format!("{}_t{}", prefix, n)));
        calls.push(Call::FramesOwn(t as i32, n));
    }
}

fn pk(g: &mut Gen) -> Vec<(f64, f64)> {
    let mut v: Vec<(f64, f64)> = (0..8).map(|_| (g.g(), 4.0 * g.g())).collect();
    let k = 4.0 * g.g();
    let p = g.g();
    v.push((0.0, k));
    v.push((1.0, k));
    v.push((p, 0.0));
    v
}

/// w-net: per table, 8 drawn `(p, kappa)`, `p = 0`, `p = 1`, `kappa = 0`.
pub fn net_script(tabs: &[WSpec]) -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    for (i, t) in tabs.iter().enumerate() {
        let ti = (i % 3) as i32;
        c.push(Call::Table(ti, t.name.clone()));
        c.push(Call::FramesOwn(ti, t.label));
        for (p, k) in pk(&mut g) {
            c.push(Call::Net(ti, p, k));
        }
    }
    Script { name: "w-net", calls: c }
}

/// w-aphys: per drawn `K` and the absolute ladder, 8 drawn `(p, kappa)`.
pub fn aphys_script() -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    for pre in ["k0", "k1", "k2", "k3", "abs"] {
        ladder(&mut c, pre);
        for _ in 0..8 {
            c.push(Call::Aphys(g.g(), 4.0 * g.g()));
        }
    }
    Script { name: "w-aphys", calls: c }
}

/// w-grid: per drawn `K`, `ng` in `{4, 7, 1024}` at drawn `(lo, hi)` (the `ng = 150` grids are w-solve's).
pub fn grid_script() -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    for pre in ["k0", "k1", "k2", "k3"] {
        ladder(&mut c, pre);
        for ng in [4, 7, 1024] {
            let p = g.g();
            c.push(Call::Grid(p, ng, g.lu(1e-9, 1e-2), g.u(0.5, 20.0)));
        }
    }
    Script { name: "w-grid", calls: c }
}

/// One reader `(c, y, h, d, eta, scale)`.
type Reader = (f64, f64, f64, f64, f64, f64);
fn draw_reader(g: &mut Gen) -> Reader {
    (g.lu(1e-3, 1e-2), g.u(0.3, 0.8), g.u(15.0, 30.0), g.u(5e-3, 1.2e-2), g.u(3e-10, 9e-10), if g.g() < 0.5 { 1.0 } else { 2.0 })
}

/// Coverage of one solve's scan, read on the referee in kernel mode right after the solve: `[below, first, last, above]`.
fn coverage(w: &W) -> [bool; 4] {
    let mut cov = [false; 4];
    let (ng, np) = (w.ng as usize, w.npts as usize);
    if np < 3 {
        return cov;
    }
    let gs = w.geom(w.nlo, w.nhi, np);
    for &n in &gs[1..np - 1] {
        let t = w.ln(w.kappa_of_n(n));
        if t < w.lnk[0] {
            cov[0] = true;
        } else if t < w.lnk[1] {
            cov[1] = true;
        }
        if t >= w.lnk[ng - 2] && t <= w.lnk[ng - 1] {
            cov[2] = true;
        }
        if t > w.lnk[ng - 1] {
            cov[3] = true;
        }
    }
    cov
}

/// w-solve and w-rhs: per drawn `K`, two `ng = 150` grids; per grid five drawn readers at each scan of `{(1, 1e9, 1200), (1, 1e9,
/// 50), (10, 1e6, 2), drawn}` and one reader in the instrument's form; each solve followed by `sxw_direct(p)` and 64 `sxw_rhs`.
/// Section 7's requirements are checked on a kernel-mode referee as the script is made; a requirement not met draws another
/// reader with a drawn scan (`nlo` log-uniform in `[1e-12, 10]`, `nhi` in `[1e5, 1e10]`, 1200 points) until it holds (at most 40
/// extra readers per grid). The fourth scan of each reader is drawn the same way with `npts` in `[2, 402)`.
pub fn solve_script(tables: &mut dyn FnMut(&str) -> Rc<Table>) -> Script {
    let mut g = Gen::new();
    let mut c = vec![Call::Init];
    let mut w = W::new(Mode::Kernel);
    let mut cur: [Option<Rc<Table>>; 3] = [None, None, None];
    let mut run = |w: &mut W, c: &mut Vec<Call>, call: Call, cur: &mut [Option<Rc<Table>>; 3], tables: &mut dyn FnMut(&str) -> Rc<Table>| {
        let r = apply(w, &call, cur, tables);
        c.push(call);
        r
    };
    run(&mut w, &mut Vec::new(), Call::Init, &mut cur, tables);
    let (mut exp_ln_seen, mut assoc_seen) = (false, false);
    for pre in ["k0", "k1", "k2", "k3"] {
        let mut l = Vec::new();
        ladder(&mut l, pre);
        for call in l {
            run(&mut w, &mut c, call, &mut cur, tables);
        }
        let mut bisected = false;
        for _grid in 0..2 {
            let p = g.g();
            let (lo, hi) = (g.lu(1e-9, 1e-2), g.u(0.5, 20.0));
            let r = run(&mut w, &mut c, Call::Grid(p, 150, lo, hi), &mut cur, tables);
            assert_eq!(r.0, 150, "w-solve grid refused");
            let mut cov = [false; 4];
            let mut readers: Vec<(Reader, (f64, f64, i32))> = Vec::new();
            for _ in 0..5 {
                let rd = draw_reader(&mut g);
                let drawn = (g.lu(1e-12, 10.0), g.lu(1e5, 1e10), 2 + (g.g() * 400.0) as i32);
                for sc in [(1.0, 1e9, 1200), (1.0, 1e9, 50), (10.0, 1e6, 2), drawn] {
                    readers.push((rd, sc));
                }
            }
            // the instrument's form
            let gs = g.u(100.0, 330.0);
            let inst: Reader = (g.lu(1e-3, 1e-2), g.u(0.3, 0.8), 1.66 * gs.sqrt(), g.u(5e-3, 1.2e-2), 6.1e-10, 1.0);
            readers.push((inst, (1.0, 1e9, 1200)));
            let mut extra = 0;
            let mut k = 0;
            loop {
                if k == readers.len() {
                    let need = !cov.iter().all(|&x| x) || (_grid == 1 && !bisected) || (_grid == 1 && pre == "k3" && (!exp_ln_seen || !assoc_seen));
                    if !need || extra == 40 {
                        break;
                    }
                    extra += 1;
                    let rd = draw_reader(&mut g);
                    let sc = (g.lu(1e-12, 10.0), g.lu(1e5, 1e10), 1200);
                    readers.push((rd, sc));
                }
                let ((cc, y, h, d, e, s), (a, b, n)) = readers[k];
                k += 1;
                let r = run(&mut w, &mut c, Call::Solve(cc, y, h, d, e, s, a, b, n), &mut cur, tables);
                if r.0 as u32 == 0 && w.solve_ok != 1 {
                    continue;
                }
                let cv = coverage(&w);
                for q in 0..4 {
                    cov[q] |= cv[q];
                }
                let gsc = w.geom(a, b, n as usize);
                for r in 0..w.nroots as usize {
                    if !gsc.contains(&w.roots[r][0]) {
                        bisected = true;
                    }
                }
                for x in [a, b] {
                    if crate::atom4::exp_k(holon_unify::ripples_c::ln_fdlibm(x)) != x {
                        exp_ln_seen = true;
                    }
                }
                if cc * y * y != cc * (y * y) {
                    assoc_seen = true;
                }
                run(&mut w, &mut c, Call::Direct(p), &mut cur, tables);
                // 64 rhs: nlo, nhi, the n at each grid end (if inside), the rest log-uniform
                let mut ns = vec![a, b];
                for kk in [w.kap[0], w.kap[149]] {
                    let q = kk / (cc * y * y);
                    let nn = h * (q * q);
                    if nn >= a && nn <= b {
                        ns.push(nn);
                    }
                }
                while ns.len() < 64 {
                    ns.push(g.lu(a, b));
                }
                for nn in ns {
                    run(&mut w, &mut c, Call::Rhs(nn), &mut cur, tables);
                }
            }
            assert!(cov.iter().all(|&x| x), "w-solve: a grid's scan coverage not met after 40 extra readers: {:?}", cov);
        }
        assert!(bisected, "w-solve: no bisected root at {}", pre);
    }
    assert!(exp_ln_seen && assoc_seen, "w-solve: the WP5 or WP6 requirement not met");
    Script { name: "w-solve", calls: c }
}

/// w-refuse (section 7), with the 64-root cap row confirmed in kernel mode as it is made.
pub fn refuse_script(tables: &mut dyn FnMut(&str) -> Rc<Table>) -> Script {
    let mut g = Gen::new();
    let nan = f64::NAN;
    let inf = f64::INFINITY;
    let mut c = vec![Call::Init];
    // sxw_net before any frames; sxw_aphys with nothing; sxw_solve before sxw_grid; sxw_direct before sxw_solve; sxw_rhs
    c.push(Call::Net(0, 0.5, 1.0));
    c.push(Call::Aphys(0.5, 1.0));
    c.push(Call::Solve(5e-3, 0.5, 20.0, 9e-3, 6e-10, 1.0, 1.0, 1e9, 1200));
    c.push(Call::Direct(0.5));
    c.push(Call::Rhs(10.0));
    c.push(Call::Base(13));
    c.push(Call::Base(-1));
    for b in 0..13 {
        c.push(Call::Base(b));
    }
    // sxw_frames refusals on table 0 (k0_t2 loaded)
    c.push(Call::Table(0, "k0_t2".into()));
    c.push(Call::Frames(3, 10, 1.0, 2.0));
    c.push(Call::Frames(-1, 10, 1.0, 2.0));
    c.push(Call::Frames(0, 0, 1.0, 2.0));
    c.push(Call::Frames(0, (1 << 19) + 1, 1.0, 2.0));
    c.push(Call::Frames(0, 10, 0.0, 2.0));
    c.push(Call::Frames(0, 10, nan, 2.0));
    c.push(Call::Frames(0, 10, 1.0, 0.0));
    c.push(Call::Frames(0, 10, 1.0, (1u64 << 20) as f64 + 1.0));
    c.push(Call::Frames(0, 10, 1.0, inf));
    for (arr, v) in [(0u32, -1.0), (2, nan), (1, inf), (1, 2e300), (0, 2e300)] {
        c.push(Call::Table(0, "k0_t2".into()));
        c.push(Call::Poke(0, arr, 5, v));
        c.push(Call::FramesOwn(0, 2.0));
    }
    c.push(Call::Table(0, "k0_t2".into()));
    c.push(Call::Poke(0, 0, 3, -0.0));
    c.push(Call::FramesOwn(0, 2.0)); // admitted
    c.push(Call::Net(0, 0.5, 0.25));
    for (p, k) in [(-0.1, 1.0), (1.1, 1.0), (nan, 1.0), (0.5, -1.0), (0.5, inf), (0.5, nan)] {
        c.push(Call::Net(0, p, k));
    }
    c.push(Call::Net(1, 0.5, 1.0)); // table 1 not declared
    c.push(Call::Net(3, 0.5, 1.0));
    c.push(Call::Aphys(0.5, 1.0)); // tables 1, 2 missing
    // a ladder; grid refusals
    c.push(Call::Init);
    let mut l = Vec::new();
    ladder(&mut l, "k1");
    c.extend(l);
    for (ng, lo, hi) in [(3, 1e-3, 1.0), (1025, 1e-3, 1.0), (10, 0.0, 1.0), (10, 0.5, 0.5), (10, 1e-3, 2e100), (10, 1e-101, 1.0), (10, nan, 1.0)] {
        c.push(Call::Grid(0.5, ng, lo, hi));
    }
    c.push(Call::Grid(1.5, 10, 1e-3, 1.0));
    c.push(Call::Grid(0.5, 1024, 1e-5, 1e-5 * (1.0 + 4e-15))); // equal adjacent LNK: refused after its writes
    c.push(Call::Solve(5e-3, 0.5, 20.0, 9e-3, 6e-10, 1.0, 1.0, 1e9, 1200)); // grid_ok = 0
    let p = g.g();
    c.push(Call::Grid(p, 150, 2e-3, 3.0));
    let ok = (5e-3, 0.5, 20.0, 9e-3, 6e-10, 1.0, 1.0, 1e9, 1200);
    let bad = [
        (0.0, ok.1, ok.2, ok.3, ok.4, ok.5, ok.6, ok.7, ok.8),
        (ok.0, ok.1, ok.2, ok.3, inf, ok.5, ok.6, ok.7, ok.8),
        (ok.0, ok.1, ok.2, 2e50 * 6e-10, 6e-10, ok.5, ok.6, ok.7, ok.8),
        (ok.0, ok.1, ok.2, ok.3, ok.4, ok.5, ok.6, ok.7, 1),
        (ok.0, ok.1, ok.2, ok.3, ok.4, ok.5, ok.6, ok.7, 4097),
        (ok.0, ok.1, ok.2, ok.3, ok.4, ok.5, 0.0, ok.7, ok.8),
        (ok.0, ok.1, ok.2, ok.3, ok.4, ok.5, ok.6, 2e150, ok.8),
        (ok.0, ok.1, ok.2, ok.3, ok.4, ok.5, 1e-150, 1e9, ok.8),
        (ok.0, ok.1, ok.2, ok.3, ok.4, ok.5, 2.0, 2.0, ok.8),
        (ok.0, ok.1, ok.2, ok.3, ok.4, nan, ok.6, ok.7, ok.8),
    ];
    for b in bad {
        c.push(Call::Solve(b.0, b.1, b.2, b.3, b.4, b.5, b.6, b.7, b.8));
    }
    c.push(Call::Solve(ok.0, ok.1, ok.2, ok.3, ok.4, ok.5, ok.6, ok.7, ok.8));
    c.push(Call::Direct(p + 0.125)); // a p other than the grid's
    c.push(Call::Direct(p));
    c.push(Call::Rhs(0.5));
    c.push(Call::Rhs(2e9));
    c.push(Call::Rhs(nan));
    c.push(Call::Rhs(1e3));
    // the 64-root cap
    let lo = g.u(1e-3, 2e-3);
    let hi = 40.0 * lo;
    c.push(Call::Grid(p, 150, lo, hi));
    for i in 0..150u32 {
        c.push(Call::SetNet(1, i, 0.0));
        c.push(Call::SetNet(2, i, if i % 2 == 0 { 0.0 } else { 1e-3 / 8.0 }));
    }
    let (y, h) = (0.5, 20.0);
    let cc = lo / (0.25 * (1.0f64 / 20.0).sqrt());
    c.push(Call::Solve(cc, y, h, 6e-3, 6e-10, 1.0, 1.0, 5e3, 4096));
    c.push(Call::Direct(p));
    // a valid frames, an H entry set NaN, a refused frames, then aphys: refused
    c.push(Call::Table(1, "k1_t4".into()));
    c.push(Call::FramesOwn(1, 4.0));
    c.push(Call::Poke(1, 2, 7, nan));
    c.push(Call::FramesOwn(1, 4.0));
    c.push(Call::Aphys(0.5, 1.0));
    let s = Script { name: "w-refuse", calls: c };
    // confirm the cap row in kernel mode
    let recs = run(Mode::Kernel, &s, tables);
    let ci = s.calls.iter().position(|x| matches!(x, Call::Solve(_, _, _, _, _, _, _, b, 4096) if *b == 5e3)).unwrap();
    let mut w = W::new(Mode::Kernel);
    let mut cur: [Option<Rc<Table>>; 3] = [None, None, None];
    for call in &s.calls[..ci] {
        apply(&mut w, call, &mut cur, tables);
    }
    let cnt = cap_count(&mut w, cc, y, h);
    assert!(recs[ci][0] == 0 && cnt > NRMAX, "the cap row must be refused with more than 64 sign changes (counted {})", cnt);
    eprintln!("w-refuse: the cap row's scan has {} sign changes in kernel mode; refused", cnt);
    s
}

/// The number of sign changes of `f` on the cap row's scan, counted on a copy of the state before its `sxw_solve`.
fn cap_count(w: &mut W, c: f64, y: f64, h: f64) -> usize {
    w.c = c;
    w.y = y;
    w.h = h;
    w.d = 6e-3;
    w.eta = 6e-10;
    w.scale = 1.0;
    let n = w.ng as usize;
    for i in 0..n {
        w.a[i] = w.rich(w.net1[i], w.net2[i]);
    }
    let gs = w.geom(1.0, 5e3, 4096);
    let f: Vec<f64> = gs.iter().map(|&x| x - w.rhs(x)).collect();
    f.windows(2).filter(|q| q[0] * q[1] < 0.0).count()
}

pub fn scripts(tables: &mut dyn FnMut(&str) -> Rc<Table>) -> Vec<Script> {
    let tabs = self::tables();
    vec![net_script(&tabs), aphys_script(), grid_script(), solve_script(tables), refuse_script(tables)]
}
