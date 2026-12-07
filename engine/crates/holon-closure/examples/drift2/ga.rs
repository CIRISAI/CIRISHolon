//! Amendment 1 (`DRIFT2_AMEND1.md`): the gates of section 3 (set `amend`) and of section 10.3 (set `sym`), plants 44 to 69, and the shared
//! runs (cached per plant) that the gates and the reads of `ra.rs` both use.
use super::*;
use holon_closure::drift2::echo::*;
use holon_closure::drift2::line::{hard_front, Line, LineCfg};
use holon_closure::drift2::modes::{lift1, non_edge_pairs, Ext};
use holon_closure::drift2::slab::{cfg_s2t, packet_line, slab_modes, WallArm};
use holon_closure::drift2::sym::*;
use std::collections::HashMap;
use std::f64::consts::PI;
use std::sync::{Arc, Mutex, OnceLock};

// ------------------------------------------------------------------------------------------------------------------------------
// geometry and bars (section 6, section 3)
// ------------------------------------------------------------------------------------------------------------------------------

pub const LCELLS: usize = 2048;
pub const NS: usize = 4096;
pub const X0: usize = 1600;
pub const X1: usize = 2880;
pub const SIGMA_K: f64 = 2.0 * PI / 256.0;

/// `bar(n)` of G-ECHO-EXACT (60 n sub-steps at `2.2e-16`, rounded up to 1, 2, 5 times a power of ten).
pub fn bar_n(n: usize) -> f64 {
    match n {
        1 => 2e-14,
        3 => 5e-14,
        8 => 2e-13,
        14 => 2e-13,
        21 => 5e-13,
        _ => round125(60.0 * n as f64 * 2.2e-16),
    }
}

/// `bar(t)` of G-M0 (30 t sub-steps).
pub fn bar_t(t: usize) -> f64 {
    match t {
        1 => 1e-14,
        4 => 5e-14,
        16 => 2e-13,
        64 => 5e-13,
        1024 => 1e-11,
        _ => round125(30.0 * t as f64 * 2.2e-16),
    }
}

pub fn round125(x: f64) -> f64 {
    let e = x.log10().floor();
    let p = 10f64.powf(e);
    for m in [1.0, 2.0, 5.0, 10.0] {
        if m * p >= x * (1.0 - 1e-12) {
            return m * p;
        }
    }
    10.0 * p
}

pub fn cur_plant() -> u16 {
    (1..=69u16).find(|&n| drift2::plant(n)).unwrap_or(0)
}

/// Plants that change no run, only a classification or a read made from stored numbers: their gates read the plant-0 runs.
fn run_key() -> u16 {
    let p = cur_plant();
    if [50, 53, 54, 58, 59, 60].contains(&p) {
        // 58 changes the touch counter: it is a run plant
        if p == 58 {
            return 58;
        }
        0
    } else {
        p
    }
}

pub fn maps() -> Arc<Maps> {
    // the maps carry plants 47 and 49: built per call under a plant, cached otherwise
    static M: OnceLock<Arc<Maps>> = OnceLock::new();
    if [47u16, 49].contains(&cur_plant()) {
        return Arc::new(Maps::new(NS, X0, X1));
    }
    M.get_or_init(|| Arc::new(Maps::new(NS, X0, X1))).clone()
}

pub fn line_kh(a: usize, li: usize, grid: usize) -> [f64; 3] {
    let (b, c) = ((a + 1) % 3, (a + 2) % 3);
    let mut kh = [0.0f64; 3];
    kh[b] = 2.0 * PI * (li % grid) as f64 / grid as f64;
    kh[c] = 2.0 * PI * (li / grid) as f64 / grid as f64;
    kh
}

fn blocks(nlines: usize) -> Vec<(usize, usize)> {
    let bs = 64usize;
    (0..(nlines + bs - 1) / bs).map(|i| (i * bs, ((i + 1) * bs).min(nlines))).collect()
}

/// Delta classes of section 6.
#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Cls {
    Exact,
    Deep,
    Touch,
    Fall,
    FallRead,
    RightRead,
}

/// The staked delta points: `(label, half-cell site, n, class)`.
pub fn delta_points() -> Vec<(String, usize, usize, Cls)> {
    let mut v: Vec<(String, usize, usize, Cls)> = Vec::new();
    let mut push = |l: String, s: usize, n: usize, c: Cls| {
        if !v.iter().any(|x| x.1 == s && x.2 == n) {
            v.push((l, s, n, c));
        }
    };
    for &n in &[3usize, 8, 14] {
        push(format!("exact-left cell {}", 800 + 3 * (n + 1)), 2 * (800 + 3 * (n + 1)), n, Cls::Exact);
        push(format!("exact-right cell {}", 1436 - 3 * n), 2 * (1436 - 3 * n), n, Cls::Exact);
        push(format!("exact-right half-cell {}", X1 - 1 - 6 * (n + 1)), X1 - 1 - 6 * (n + 1), n, Cls::Exact);
        push(format!("touch-left cell {}", 800 + 3 * (n + 1) - 1), 2 * (800 + 3 * (n + 1) - 1), n, Cls::Touch);
        push(format!("touch-left half-cell {}", X0 + 6 * (n + 1) - 1), X0 + 6 * (n + 1) - 1, n, Cls::Touch);
        push(format!("touch-right cell {}", 1437 - 3 * n), 2 * (1437 - 3 * n), n, Cls::Touch);
    }
    for &n in &[3usize, 8, 14, 21] {
        push("deep cell 1007".into(), 2014, n, Cls::Deep);
    }
    for &(n, cells) in &[(8usize, &[826usize, 824, 818, 809, 800][..]), (14, &[844, 843, 842, 839, 836, 833, 827, 818, 809, 800][..])] {
        for &c in cells {
            push(format!("fall cell {} o {}", c, 800 + 3 * (n + 1) - c), 2 * c, n, Cls::Fall);
        }
    }
    for &c in &[811usize, 809, 806, 800] {
        push(format!("fall-read cell {} o {}", c, 812 - c), 2 * c, 3, Cls::FallRead);
    }
    for &c in &[1413usize, 1415, 1421, 1430, 1439] {
        push(format!("right-read cell {}", c), 2 * c, 8, Cls::RightRead);
    }
    v
}

// ------------------------------------------------------------------------------------------------------------------------------
// the delta echo, aggregated over the transverse lines and both spins
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Debug, Default)]
pub struct DAgg {
    pub lines: usize,
    pub f_line: f64,
    pub f_delta: f64,
    pub q: f64,
    pub win: [f64; 3],
    pub win_off: [f64; 3],
    pub touch_real: f64,
    pub touch_free: f64,
    pub wr_t: Vec<f64>,
    pub wf_t: Vec<f64>,
    pub pre_diff: f64,
    pub mu: f64,
    pub nu: f64,
    pub spill: usize,
    pub norm_dev: f64,
    /// `1 - F` per line, its largest value
    pub max_1mf: f64,
}

impl DAgg {
    pub fn d_hat(&self) -> f64 {
        2.0 * self.wf_t.iter().map(|w| w.sqrt()).sum::<f64>()
    }
    pub fn first(v: &[f64]) -> Option<usize> {
        v.iter().position(|&w| w > 0.0)
    }
    pub fn first_tick_max(&self, n: usize) -> f64 {
        self.wr_t[(15 * n).min(self.wr_t.len())..(15 * n + 45).min(self.wr_t.len())].iter().cloned().fold(0.0, f64::max)
    }
    pub fn omega(&self, i: usize) -> f64 {
        if drift2::plant(59) {
            self.win_off[i]
        } else {
            self.win[i]
        }
    }
}

fn delta_cache() -> &'static Mutex<HashMap<(u16, usize, usize, usize, usize), Arc<DAgg>>> {
    static C: OnceLock<Mutex<HashMap<(u16, usize, usize, usize, usize), Arc<DAgg>>>> = OnceLock::new();
    C.get_or_init(|| Mutex::new(HashMap::new()))
}

/// The delta echo at half-cell `s`, `n` echo beats, line axis `a`, the transverse grid of the context.
pub fn delta_echo(c: &Ctx, a: usize, s: usize, n: usize) -> Arc<DAgg> {
    let key = (run_key(), a, s, n, c.sz.grid);
    if let Some(x) = delta_cache().lock().unwrap().get(&key) {
        return x.clone();
    }
    let grid = c.sz.grid;
    let nl = grid * grid;
    let mp = maps();
    let res = par_map(&blocks(nl), c.th, |&(lo, hi)| {
        let mut g = DAgg { wr_t: vec![0.0; 60 * n], wf_t: vec![0.0; 60 * n], ..Default::default() };
        let mut amps = [(0.0, 0.0); 2];
        for li in lo..hi {
            let kh = line_kh(a, li, grid);
            let mut e = EL::with_maps(NS, a, X0, X1, kh, mp.clone());
            for sp in 0..2 {
                e.set_delta(s, sp);
                let r = echo_one(&e, n, s, None, false);
                let f = cnorm2(r.amp);
                g.f_line += f;
                g.max_1mf = g.max_1mf.max(1.0 - f);
                amps[sp] = cadd(amps[sp], r.amp);
                g.q += r.q;
                for i in 0..3 {
                    g.win[i] += r.win[i];
                    g.win_off[i] += r.win_off[i];
                }
                g.touch_real += r.touch_real;
                g.touch_free += r.touch_free;
                // a planted tick has another length: the arrays follow the run
                if g.wr_t.len() != r.wr_t.len() {
                    g.wr_t.resize(r.wr_t.len(), 0.0);
                    g.wf_t.resize(r.wr_t.len(), 0.0);
                }
                for t in 0..r.wr_t.len() {
                    g.wr_t[t] += r.wr_t[t];
                    g.wf_t[t] += r.wf_t[t];
                }
                g.pre_diff = g.pre_diff.max(r.pre_diff);
                g.mu += r.mu;
                g.nu += r.nu;
                g.spill += r.spill;
                g.norm_dev = g.norm_dev.max((r.norm_end - 1.0).abs());
            }
        }
        (g, amps)
    });
    let mut t = DAgg { wr_t: vec![0.0; 60 * n], wf_t: vec![0.0; 60 * n], lines: nl, ..Default::default() };
    let mut amps = [(0.0, 0.0); 2];
    for (g, am) in res {
        t.f_line += g.f_line;
        t.max_1mf = t.max_1mf.max(g.max_1mf);
        t.q += g.q;
        for i in 0..3 {
            t.win[i] += g.win[i];
            t.win_off[i] += g.win_off[i];
        }
        t.touch_real += g.touch_real;
        t.touch_free += g.touch_free;
        if t.wr_t.len() != g.wr_t.len() {
            t.wr_t.resize(g.wr_t.len(), 0.0);
            t.wf_t.resize(g.wr_t.len(), 0.0);
        }
        for k in 0..g.wr_t.len() {
            t.wr_t[k] += g.wr_t[k];
            t.wf_t[k] += g.wf_t[k];
        }
        t.pre_diff = t.pre_diff.max(g.pre_diff);
        t.mu += g.mu;
        t.nu += g.nu;
        t.spill += g.spill;
        t.norm_dev = t.norm_dev.max(g.norm_dev);
        for sp in 0..2 {
            amps[sp] = cadd(amps[sp], am[sp]);
        }
    }
    let den = (2 * nl) as f64;
    t.f_line /= den;
    t.q /= den;
    for i in 0..3 {
        t.win[i] /= den;
        t.win_off[i] /= den;
    }
    t.touch_real /= den;
    t.touch_free /= den;
    for k in 0..t.wr_t.len() {
        t.wr_t[k] /= den;
        t.wf_t[k] /= den;
    }
    t.mu /= den;
    t.nu /= den;
    t.f_delta = (0..2).map(|sp| cnorm2((amps[sp].0 / nl as f64, amps[sp].1 / nl as f64))).sum::<f64>() / 2.0;
    let r = Arc::new(t);
    delta_cache().lock().unwrap().insert(key, r.clone());
    r
}

// ------------------------------------------------------------------------------------------------------------------------------
// packets (kinds P and H)
// ------------------------------------------------------------------------------------------------------------------------------

/// The 18 packet pairs: `(kind, class, pattern index, axis)`.
pub fn packet_pairs(c: &Ctx) -> Vec<(&'static str, &'static str, usize, usize)> {
    let mut v = Vec::new();
    for (cls, pi) in packet_patterns(c) {
        for a in 0..3 {
            v.push(("P", cls, pi, a));
        }
    }
    let classes: [(&str, Box<dyn Fn(&Pat) -> bool>); 3] = [("period3", Box::new(|p: &Pat| p.period == 3)), ("period6", Box::new(|p: &Pat| p.period == 6)), ("three-place", Box::new(|p: &Pat| p.places.len() == 3))];
    for (name, f) in classes.iter() {
        let members: Vec<usize> = c.pats.iter().enumerate().filter(|(_, p)| !p.edge.iter().any(|&e| e) && f(p)).map(|(i, _)| i).collect();
        if members.len() <= 1 {
            continue;
        }
        let pi = *members.last().unwrap();
        for a in 0..3 {
            v.push(("H", *name, pi, a));
        }
    }
    v
}

pub fn h_scoped_out(c: &Ctx) -> Vec<&'static str> {
    let classes: [(&str, Box<dyn Fn(&Pat) -> bool>); 3] = [("period3", Box::new(|p: &Pat| p.period == 3)), ("period6", Box::new(|p: &Pat| p.period == 6)), ("three-place", Box::new(|p: &Pat| p.places.len() == 3))];
    classes.iter().filter(|(_, f)| c.pats.iter().filter(|p| !p.edge.iter().any(|&e| e) && f(p)).count() <= 1).map(|(n, _)| *n).collect()
}

pub fn pair_kh(k0: [f64; 3], a: usize) -> [f64; 3] {
    let (b, cc) = ((a + 1) % 3, (a + 2) % 3);
    let mut kh = [0.0f64; 3];
    kh[b] = k0[b] / 2.0;
    kh[cc] = k0[cc] / 2.0;
    kh
}

/// The packet of the stake's wall run at half-cell centre `hc` (the outside spinor `u_+`, `sigma_k = 2 pi/256`).
pub fn packet_el(k0: [f64; 3], a: usize, hc: f64) -> EL {
    let (u, d) = packet_line(NS, a, k0, k0[a], 1.0, SIGMA_K, LCELLS, hc);
    let mut e = EL::with_maps(NS, a, X0, X1, pair_kh(k0, a), maps());
    e.set_state(&u, &d);
    e
}

#[derive(Clone, Debug)]
pub struct PRes {
    pub rho: usize,
    pub eps_cut: f64,
    pub exact: bool,
    pub disjoint: bool,
    pub w_r: [f64; 3],
    pub f_full: f64,
    pub f_slab: f64,
    pub amp: C,
    pub q: f64,
    pub omega: [f64; 3],
    pub touch_real: f64,
    pub d_hat: f64,
    pub mu: f64,
    pub spill: usize,
}

fn packet_cache() -> &'static Mutex<HashMap<(u16, usize, usize, usize, usize), Arc<PRes>>> {
    static C: OnceLock<Mutex<HashMap<(u16, usize, usize, usize, usize), Arc<PRes>>>> = OnceLock::new();
    C.get_or_init(|| Mutex::new(HashMap::new()))
}

/// The packet echo of pair (`pi`, `a`) centred at `cell`, `n` echo beats.
pub fn packet_echo(c: &Ctx, pi: usize, a: usize, cell: usize, n: usize) -> Arc<PRes> {
    let key = (run_key(), pi, a, cell, n);
    if let Some(x) = packet_cache().lock().unwrap().get(&key) {
        return x.clone();
    }
    let k0 = c.pats[pi].k;
    let hc = 2 * cell;
    let e = packet_el(k0, a, hc as f64);
    let (rho, eps_cut) = cut_radius(&e, hc, 1e-9);
    let mg = margin(X0, X1, hc.saturating_sub(rho), hc + rho);
    let exact = exact_region(mg, n);
    let r = echo_one(&e, n, hc, None, false);
    let mut w_r = [0.0; 3];
    let mut om = [0.0; 3];
    let mut disjoint = true;
    for (i, rc) in [3usize, 12, 48].iter().enumerate() {
        w_r[i] = if drift2::plant(59) { r.win0_off[i] } else { r.win0[i] };
        om[i] = if drift2::plant(59) { r.win_off[i] } else { r.win[i] } / w_r[i];
        if !(rho > 2 * rc + 12 * (n + 1)) {
            disjoint = false;
        }
    }
    let p = PRes {
        rho,
        eps_cut,
        exact,
        disjoint,
        w_r,
        f_full: cnorm2(r.amp),
        f_slab: cnorm2(r.amp_slab),
        amp: r.amp,
        q: r.q,
        omega: om,
        touch_real: r.touch_real,
        d_hat: r.d_hat,
        mu: r.mu,
        spill: r.spill,
    };
    let p = Arc::new(p);
    packet_cache().lock().unwrap().insert(key, p.clone());
    p
}

pub const CENTRES: [usize; 5] = [1093, 950, 890, 860, 830];

// ------------------------------------------------------------------------------------------------------------------------------
// gates of section 3
// ------------------------------------------------------------------------------------------------------------------------------

fn g_u2_same(c: &Ctx) -> Out {
    let grid = c.sz.grid;
    let nl = grid * grid;
    let mut read = 0usize;
    let mut bad = 0usize;
    let mut det = String::new();
    // the near-wall start first (it convicts plant 56)
    let starts: [(&str, usize, usize); 3] = [("near-wall cell 802", 1604, 4), ("G-SLAB-IN cell 1120", 2240, 21), ("G-SLAB-OUT cell 300", 600, 21)];
    'outer: for a in 0..3 {
        for &(lab, s, ticks) in &starts {
            let mp = maps();
            let r = par_map(&blocks(nl), c.th, |&(lo, hi)| {
                let (mut rd, mut bd) = (0usize, 0usize);
                for li in lo..hi {
                    let kh = line_kh(a, li, grid);
                    let mut ln = Line::new(cfg_s2t(NS, a, X0, X1), kh);
                    let mut e = EL::with_maps(NS, a, X0, X1, kh, mp.clone());
                    for sp in 0..2 {
                        ln.set_delta(s, sp);
                        e.set_delta(s, sp);
                        let ops = tick_ops(2);
                        for _ in 0..ticks {
                            ln.beat();
                            e.ops(&ops);
                        }
                        rd += 1;
                        // bit for bit, with a signed zero equal to zero (IEEE equality: a sign of zero never changes a nonzero bit downstream)
                        let same = (0..NS).all(|y| ln.u[y] == e.u[y] && ln.d[y] == e.d[y]) && e.spill == 0;
                        if !same {
                            bd += 1;
                        }
                    }
                }
                (rd, bd)
            });
            let (rd, bd): (usize, usize) = r.iter().fold((0, 0), |s, x| (s.0 + x.0, s.1 + x.1));
            read += rd;
            bad += bd;
            if bd > 0 {
                det.push_str(&format!("axis {} {}: {} of {} lines differ; ", a + 1, lab, bd, rd));
                if cur_plant() != 0 {
                    break 'outer;
                }
            }
        }
    }
    // m = 1 against W_full, one start per axis, a few lines
    for a in 0..3 {
        for li in [0usize, 5 + 11 * grid.min(64) % (grid * grid).max(1), grid * grid - 1] {
            let li = li % (grid * grid);
            let kh = line_kh(a, li, grid);
            let mut ln = Line::new(LineCfg::new(NS, a, Ext::None, 0.0), kh);
            let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
            ln.set_delta(1604, 0);
            e.set_delta(1604, 0);
            for _ in 0..6 {
                ln.beat();
                e.ops(&tick_ops(1));
            }
            read += 1;
            if !(0..NS).all(|y| ln.u[y] == e.u[y] && ln.d[y] == e.d[y]) {
                bad += 1;
                det.push_str(&format!("m=1 axis {} line {} differs; ", a + 1, li));
            }
        }
    }
    // m = 3: the front of a delta at the slab centre is 3N exactly (N = 63 frames, 21 ticks)
    for a in 0..3 {
        let mp = maps();
        let prof = par_map(&blocks(nl), c.th, |&(lo, hi)| {
            let mut acc = vec![0.0f64; NS];
            for li in lo..hi {
                let kh = line_kh(a, li, grid);
                let mut e = EL::with_maps(NS, a, X0, X1, kh, mp.clone());
                for sp in 0..2 {
                    e.set_delta(2240, sp);
                    let ops = tick_ops(3);
                    for _ in 0..21 {
                        e.ops(&ops);
                    }
                    for y in 0..NS {
                        acc[y] += e.weight(y);
                    }
                }
            }
            acc
        });
        let mut p = vec![0.0f64; NS];
        for x in prof {
            for y in 0..NS {
                p[y] += x[y];
            }
        }
        let f = hard_front(&p, 2240);
        read += 1;
        if f != 189.0 {
            bad += 1;
        }
        det.push_str(&format!("m=3 axis {} front {} (want 189); ", a + 1, f));
    }
    mk("G-U2-SAME", read, bad, det, "bit for bit; m=3 front 3N = 189 cells")
}

/// The section-1 formulas, coded apart from the instrument's maps (no plants): `(target site, target sector)` of `(y, sector)`.
fn rf_formula(x0: i64, x1: i64, z: i64, y: i64, s: usize, inv: bool) -> (i64, usize) {
    if !inv {
        if s == 0 {
            if y <= x1 - 1 - z {
                (y + z, 0)
            } else {
                (2 * x1 - 1 - y - z, 1)
            }
        } else if y >= x0 + z {
            (y - z, 1)
        } else {
            (2 * x0 - 1 - y + z, 0)
        }
    } else if s == 0 {
        if y >= x0 + z {
            (y - z, 0)
        } else {
            (2 * x0 - 1 - y + z, 1)
        }
    } else if y <= x1 - 1 - z {
        (y + z, 1)
    } else {
        (2 * x1 - 1 - y - z, 0)
    }
}

/// The projector-built dense one-tick matrix on a short line (explicit loop over states), columns indexed `2 site + spin`.
mod dense {
    use super::*;
    pub type DM = Vec<Vec<C>>;
    pub fn id(n: usize) -> DM {
        let mut m = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
        for i in 0..2 * n {
            m[i][i] = (1.0, 0.0);
        }
        m
    }
    pub fn mul(x: &DM, y: &DM) -> DM {
        let n = x.len();
        let mut o = vec![vec![(0.0, 0.0); n]; n];
        for i in 0..n {
            for k in 0..n {
                let a = x[i][k];
                if a == (0.0, 0.0) {
                    continue;
                }
                for j in 0..n {
                    o[i][j] = cadd(o[i][j], cmul(a, y[k][j]));
                }
            }
        }
        o
    }
    pub fn adj(x: &DM) -> DM {
        let n = x.len();
        let mut o = vec![vec![(0.0, 0.0); n]; n];
        for i in 0..n {
            for j in 0..n {
                o[i][j] = cconj(x[j][i]);
            }
        }
        o
    }
    pub fn dist(x: &DM, y: &DM) -> f64 {
        let mut d = 0.0f64;
        for i in 0..x.len() {
            for j in 0..x.len() {
                d = d.max(cnorm2(csub(x[i][j], y[i][j])).sqrt());
            }
        }
        d
    }
    /// The sigma_a eigenvectors e_+ and e_- in the standard basis (the instrument's sector basis).
    pub fn e_sec(a: usize) -> [V2; 2] {
        let r = std::f64::consts::FRAC_1_SQRT_2;
        match a {
            0 => [[(r, 0.0), (r, 0.0)], [(r, 0.0), (-r, 0.0)]],
            1 => [[(r, 0.0), (0.0, r)], [(r, 0.0), (0.0, -r)]],
            _ => [[(1.0, 0.0), (0.0, 0.0)], [(0.0, 0.0), (1.0, 0.0)]],
        }
    }
    /// `|y', s'><y, s|` in sector terms: adds `|y'> e_{s'} e_s^+ <y|` to `m`.
    pub fn add_move(m: &mut DM, a: usize, y: usize, s: usize, yt: usize, st: usize) {
        let e = e_sec(a);
        for i in 0..2 {
            for j in 0..2 {
                let v = cmul(e[st][i], cconj(e[s][j]));
                m[2 * yt + i][2 * y + j] = cadd(m[2 * yt + i][2 * y + j], v);
            }
        }
    }
    /// One sub-step on a ring of `n` half-cells: `slab` restricts it to `[x0, x1)` (identity elsewhere), `inv` inverts it.
    pub fn sub(n: usize, a: usize, ax: usize, z: usize, kh: [f64; 3], slab: Option<(usize, usize)>, inv: bool) -> DM {
        let mut m = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
        let inside = |y: usize| slab.map(|(x0, x1)| y >= x0 && y < x1).unwrap_or(true);
        for y in 0..n {
            if !inside(y) {
                m[2 * y][2 * y] = (1.0, 0.0);
                m[2 * y + 1][2 * y + 1] = (1.0, 0.0);
                continue;
            }
            if ax != a {
                let phi = z as f64 * kh[ax] * if inv { -1.0 } else { 1.0 };
                let r = rot_mat(ax, phi);
                for i in 0..2 {
                    for j in 0..2 {
                        m[2 * y + i][2 * y + j] = r[i][j];
                    }
                }
                continue;
            }
            for s in 0..2usize {
                let (yt, st) = match slab {
                    None => {
                        let d = if (s == 0) != inv { z as i64 } else { -(z as i64) };
                        (((y as i64 + d).rem_euclid(n as i64)) as usize, s)
                    }
                    Some((x0, x1)) => {
                        let (t, ts) = rf_formula(x0 as i64, x1 as i64, z as i64, y as i64, s, inv);
                        (t as usize, ts)
                    }
                };
                add_move(&mut m, a, y, s, yt, st);
            }
        }
        m
    }
    pub fn beat(n: usize, a: usize, kh: [f64; 3], slab: Option<(usize, usize)>) -> DM {
        let mut u = id(n);
        for &(ax, z) in sub_list().iter() {
            u = mul(&sub(n, a, ax, z, kh, slab, false), &u);
        }
        u
    }
}

/// The instrument's one-tick matrix on the short line: apply `ops` to every basis state.
fn inst_matrix(n: usize, a: usize, x0: usize, x1: usize, kh: [f64; 3], ops: &[Op]) -> dense::DM {
    let mut m = vec![vec![(0.0, 0.0); 2 * n]; 2 * n];
    for y in 0..n {
        for s in 0..2 {
            let mut e = EL::new(n, a, x0, x1, kh);
            e.set_delta(y, s);
            e.full();
            e.ops(ops);
            for t in 0..n {
                m[2 * t][2 * y + s] = e.u[t];
                m[2 * t + 1][2 * y + s] = e.d[t];
            }
        }
    }
    m
}

fn rand_field(n: usize, lo: usize, hi: usize, seed: u64) -> (Vec<C>, Vec<C>) {
    let mut r = Rng(seed);
    let mut u = vec![(0.0, 0.0); n];
    let mut d = vec![(0.0, 0.0); n];
    let mut s = 0.0;
    for y in lo..hi {
        u[y] = (r.next() - 0.5, r.next() - 0.5);
        d[y] = (r.next() - 0.5, r.next() - 0.5);
        s += cnorm2(u[y]) + cnorm2(d[y]);
    }
    let f = 1.0 / s.sqrt();
    for y in lo..hi {
        u[y] = (u[y].0 * f, u[y].1 * f);
        d[y] = (d[y].0 * f, d[y].1 * f);
    }
    (u, d)
}

fn some_lines(grid: usize) -> Vec<usize> {
    let g = grid;
    vec![0, 5 + 11 * g, 17 + 40 * g, (g - 1) + g, (g / 2) + (g / 3) * g, 3 * g - 7].into_iter().map(|x| x % (g * g)).collect()
}

fn g_rev_uni(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    // (a) norms after 1, 7, 21 ticks of U_{-1}
    let mut worst = [0.0f64; 3];
    for a in 0..3 {
        for (li, &l) in some_lines(c.sz.grid).iter().enumerate().take(3) {
            let kh = line_kh(a, l, c.sz.grid);
            let (u, d) = rand_field(NS, 0, NS, 1000 + (a * 10 + li) as u64);
            let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
            e.set_state(&u, &d);
            let ops = tick_ops(-1);
            let mut t = 0;
            for (i, &tt) in [1usize, 7, 21].iter().enumerate() {
                while t < tt {
                    e.ops(&ops);
                    t += 1;
                }
                let dev = (e.norm() - 1.0).abs();
                worst[i] = worst[i].max(dev);
                read += 1;
                if dev > [1e-14, 1e-13, 5e-13][i] {
                    bad += 1;
                }
            }
        }
    }
    det.push_str(&format!("(a) norm dev after 1/7/21 ticks {:.2e} {:.2e} {:.2e}; ", worst[0], worst[1], worst[2]));
    // (b) slab of 64 half-cells on a ring of 128
    let (n, x0, x1) = (128usize, 32usize, 96usize);
    let mut bb = 0;
    for z in 1..=2usize {
        let f = rf_map(n, x0, x1, z);
        let fi = rfi_map(n, x0, x1, z);
        let stake = holon_closure::drift2::slab::s2t_perm(n, x0, x1, z);
        for (nm, m) in [("Rf", &f), ("Rf^-1", &fi)] {
            let mut seen = vec![0u8; 2 * n];
            for s in 0..2 {
                for y in x0..x1 {
                    let t = m[s * n + y];
                    if t == NONE || (t as usize % n) < x0 || (t as usize % n) >= x1 {
                        bb += 1;
                    } else {
                        seen[t as usize] += 1;
                    }
                }
            }
            let ok = (0..2).all(|s| (x0..x1).all(|y| seen[s * n + y] == 1));
            read += 1;
            if !ok {
                bad += 1;
                det.push_str(&format!("(b) z={} {} not a bijection of the slab states; ", z, nm));
            }
        }
        for s in 0..2 {
            for y in x0..x1 {
                let i = s * n + y;
                read += 1;
                let t = f[i];
                if t == NONE || fi[t as usize] != i as u32 {
                    bad += 1;
                    bb += 1;
                }
                let t2 = fi[i];
                if t2 == NONE || f[t2 as usize] != i as u32 {
                    bad += 1;
                    bb += 1;
                }
                for (inv, m) in [(false, &f), (true, &fi)] {
                    let (ty, ts) = rf_formula(x0 as i64, x1 as i64, z as i64, y as i64, s, inv);
                    let want = (ts * n) as u32 + ty as u32;
                    if m[i] != want {
                        bad += 1;
                        bb += 1;
                    }
                }
                if stake.img[i] != f[i] {
                    bad += 1;
                    bb += 1;
                }
            }
        }
    }
    det.push_str(&format!("(b) faults {}; ", bb));
    // (c) the dense one-tick matrices on a 16-cell line
    let (n, x0, x1) = (32usize, 8usize, 24usize);
    for a in 0..3 {
        let kh = {
            let mut k = [0.37, -1.13, 0.71];
            k[a] = 0.0;
            k
        };
        let w = dense::beat(n, a, kh, None);
        let bsl = dense::beat(n, a, kh, Some((x0, x1)));
        // B^{-1}: the adjoints of the dense sub-steps in reverse order
        let mut binv = dense::id(n);
        for &(ax, z) in sub_list().iter() {
            binv = dense::mul(&binv, &dense::adj(&dense::sub(n, a, ax, z, kh, Some((x0, x1)), false)));
        }
        let dadj = dense::dist(&binv, &dense::adj(&bsl));
        read += 1;
        if dadj > 1e-13 {
            bad += 1;
        }
        // the inverse sub-step formula against the adjoint
        let mut binv2 = dense::id(n);
        for &(ax, z) in sub_list().iter().rev() {
            binv2 = dense::mul(&dense::sub(n, a, ax, z, kh, Some((x0, x1)), true), &binv2);
        }
        let dform = dense::dist(&binv, &binv2);
        read += 1;
        if dform > 1e-13 {
            bad += 1;
        }
        for m in [-1i32, 0, 2] {
            let mut want = w.clone();
            for _ in 0..(m - 1).abs() {
                want = dense::mul(if m >= 2 { &bsl } else { &binv }, &want);
            }
            let got = inst_matrix(n, a, x0, x1, kh, &tick_ops(m));
            let dd = dense::dist(&got, &want);
            let un = dense::dist(&dense::mul(&dense::adj(&got), &got), &dense::id(n));
            read += 2;
            if dd > 1e-12 {
                bad += 1;
            }
            if un > 1e-13 {
                bad += 1;
            }
            det.push_str(&format!("(c) axis {} m={} |inst-dense| {:.1e} unitary {:.1e}; ", a + 1, m, dd, un));
        }
        let sw = dense::dist(&dense::mul(&w, &bsl), &dense::mul(&bsl, &w));
        det.push_str(&format!("axis {} |B^-1 - B^+| {:.1e} |inverse formula - adjoint| {:.1e} |W_full W_slab - W_slab W_full| {:.2e}; ", a + 1, dadj, dform, sw));
    }
    mk("G-REV-UNI", read, bad, det, "(a) 1e-14/1e-13/5e-13 (b) exact (c) 1e-12, unitary 1e-13, adjoint 1e-13")
}

fn diff_norm(e: &EL, u: &[C], d: &[C]) -> f64 {
    (0..e.n).map(|y| cnorm2(csub(e.u[y], u[y])) + cnorm2(csub(e.d[y], d[y]))).sum::<f64>().sqrt()
}

fn g_rev_bulk(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let (mut w1, mut w0) = (0.0f64, 0.0f64);
    let (blo, bhi) = (2 * 977, 2 * 1018);
    for a in 0..3 {
        for (li, &l) in some_lines(c.sz.grid).iter().enumerate().take(4) {
            let kh = line_kh(a, l, c.sz.grid);
            let mut starts: Vec<(Vec<C>, Vec<C>)> = Vec::new();
            for r in 0..16u64 {
                starts.push(rand_field(NS, blo, bhi, 5000 + 97 * r + (a * 7 + li) as u64));
            }
            for &cell in &[997usize, 1003] {
                for sp in 0..2 {
                    let mut u = vec![(0.0, 0.0); NS];
                    let mut d = vec![(0.0, 0.0); NS];
                    if sp == 0 {
                        u[2 * cell] = (1.0, 0.0);
                    } else {
                        d[2 * cell] = (1.0, 0.0);
                    }
                    starts.push((u, d));
                }
            }
            for (u, d) in &starts {
                let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
                e.set_state(u, d);
                e.ops(&beat_ops());
                e.ops(&tick_ops(-1));
                let x = diff_norm(&e, u, d);
                w1 = w1.max(x);
                read += 1;
                if x > 2e-14 {
                    bad += 1;
                }
                let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
                e.set_state(u, d);
                e.ops(&tick_ops(0));
                let x = diff_norm(&e, u, d);
                w0 = w0.max(x);
                read += 1;
                if x > 1e-14 {
                    bad += 1;
                }
            }
        }
    }
    mk("G-REV-BULK", read, bad, format!("max ||U_-1 W psi - psi|| {:.2e}, max ||U_0 psi - psi|| {:.2e}", w1, w0), "2e-14 and 1e-14")
}

/// Every delta read of the echo, gate by gate (stop at the first red point when a plant is set).
fn g_echo_exact(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    let stop = cur_plant() != 0;
    'outer: for a in 0..3 {
        // the deep start at n = 3 first, then the staked exact starts, then every other point (the instrument's class decides)
        let mut pts = delta_points();
        pts.sort_by_key(|p| (p.3 != Cls::Deep, p.3 != Cls::Exact, p.2));
        for (lab, s, n, cls) in pts {
            let mg = margin(X0, X1, s, s);
            let ex = exact_region(mg, n);
            if (cls == Cls::Exact || cls == Cls::Deep) && !ex {
                // a staked exact start that the instrument does not class exact
                read += 1;
                bad += 1;
                det.push_str(&format!("axis {} {} n={} staked exact, classed margin {} not exact; ", a + 1, lab, n, mg));
                if stop {
                    break 'outer;
                }
                continue;
            }
            if !ex {
                continue;
            }
            let g = delta_echo(c, a, s, n);
            let b = bar_n(n);
            let mut fails = Vec::new();
            if 1.0 - g.f_line > b {
                fails.push(format!("1-F {:.2e}", 1.0 - g.f_line));
            }
            if g.q < 1.0 - b {
                fails.push(format!("Q {:.2e}", 1.0 - g.q));
            }
            for i in 0..3 {
                let o = g.omega(i) - 1.0;
                if o < -b || o > b {
                    fails.push(format!("omega_{} - 1 {:.2e}", [3, 12, 48][i], o));
                }
            }
            if g.spill > 0 {
                fails.push(format!("spill {}", g.spill));
            }
            read += 1;
            if !fails.is_empty() {
                bad += 1;
                det.push_str(&format!("axis {} {} n={}: {}; ", a + 1, lab, n, fails.join(", ")));
                if stop {
                    break 'outer;
                }
            }
        }
    }
    // packets: the exact class (cut inside the slab), and at least one point per pair at n = 3
    let mut per_pair_n3 = Vec::new();
    if !(stop && bad > 0) {
        for (kind, cls, pi, a) in packet_pairs(c) {
            let mut q3 = 0;
            for &cell in &CENTRES {
                for &n in &[3usize, 8, 14] {
                    let p = packet_echo(c, pi, a, cell, n);
                    if !p.exact {
                        continue;
                    }
                    if n == 3 {
                        q3 += 1;
                    }
                    let b = bar_n(n);
                    let mut fails = Vec::new();
                    if 1.0 - p.f_full > b + 4.0 * p.eps_cut {
                        fails.push(format!("1-F {:.2e}", 1.0 - p.f_full));
                    }
                    if p.q < 1.0 - b - p.eps_cut {
                        fails.push(format!("Q {:.2e}", 1.0 - p.q));
                    }
                    for i in 0..3 {
                        let o = p.omega[i] - 1.0;
                        let ok = if p.disjoint { o >= -b && o <= b + p.eps_cut / p.w_r[i] } else { o.abs() <= 4.0 * (p.eps_cut / p.w_r[i]).sqrt() + 4.0 * p.eps_cut / p.w_r[i] + b };
                        if !ok {
                            fails.push(format!("omega_{} - 1 {:.2e}", [3, 12, 48][i], o));
                        }
                    }
                    read += 1;
                    if !fails.is_empty() {
                        bad += 1;
                        det.push_str(&format!("{} {} axis {} cell {} n={}: {}; ", kind, cls, a + 1, cell, n, fails.join(", ")));
                    }
                }
            }
            if q3 == 0 {
                bad += 1;
                det.push_str(&format!("{} {} axis {}: no qualifying point at n = 3; ", kind, cls, a + 1));
            }
            per_pair_n3.push(q3);
        }
    }
    det.push_str(&format!("qualifying packet points at n=3 per pair {:?}", per_pair_n3));
    mk("G-ECHO-EXACT", read, bad, det, "bar(n) 2e-14..5e-13, + 4 eps_cut, eps_cut/w_r for packets")
}

fn g_echo_touch(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    let stop = cur_plant() != 0;
    // (e) first: a state outside the slab has touch weight equal to its norm at every slab sub-step (plant 58)
    for a in 0..3 {
        let kh = line_kh(a, some_lines(c.sz.grid)[1], c.sz.grid);
        let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
        e.set_delta(662, 0);
        let mut worst = 0.0f64;
        for o in tick_ops(-1).iter().chain(tick_ops(-1).iter()) {
            if o.is_slab() {
                let w = e.touch_weight(*o);
                let nn = e.norm();
                worst = worst.max((w - nn).abs() / nn);
                read += 1;
                if (w - nn).abs() > 1e-13 * nn {
                    bad += 1;
                }
            }
            e.op(*o);
        }
        det.push_str(&format!("(e) axis {} rel |w - norm| {:.1e}; ", a + 1, worst));
    }
    if stop && bad > 0 {
        return mk("G-ECHO-TOUCH", read, bad, det, "(a) bar(n) (b) 1e-12 rel (c) (60 n 2.2e-16)^2, >= 1e-9 one half-cell inside (d) d_hat^2 + bar (e) 1e-13 rel");
    }
    'outer: for a in 0..3 {
        let mut pts = delta_points();
        pts.sort_by_key(|p| (p.3 != Cls::Touch, p.2));
        for (lab, s, n, cls) in pts {
            let g = delta_echo(c, a, s, n);
            let b = bar_n(n);
            let mg = margin(X0, X1, s, s);
            let ex = exact_region(mg, n);
            let mut fails = Vec::new();
            // (a)
            if g.pre_diff > b {
                fails.push(format!("(a) pre-touch diff {:.2e}", g.pre_diff));
            }
            // (b)
            let (fr, ff) = (DAgg::first(&g.wr_t), DAgg::first(&g.wf_t));
            if fr != ff {
                fails.push(format!("(b) first touch real {:?} free {:?}", fr, ff));
            } else if let Some(t) = fr {
                let (x, y) = (g.wr_t[t], g.wf_t[t]);
                if x > 1e-30 && (x - y).abs() > 1e-12 * x {
                    fails.push(format!("(b) weights {:.3e} {:.3e}", x, y));
                }
            }
            // (c)
            let cap = (60.0 * n as f64 * 2.2e-16).powi(2);
            if ex && g.touch_real > cap {
                fails.push(format!("(c) exact-class touch {:.2e} > {:.2e}", g.touch_real, cap));
            }
            let deep = mg >= 2 * 6 * (n as i64 + 1);
            if ex && deep && g.touch_real != 0.0 {
                fails.push(format!("(c) deep touch {:.2e} not 0", g.touch_real));
            }
            if cls == Cls::Touch && g.first_tick_max(n) < 1e-9 {
                fails.push(format!("(c) touch start: largest first-tick touch {:.2e} < 1e-9", g.first_tick_max(n)));
            }
            // (d)
            let dh = g.d_hat();
            if 1.0 - g.f_line > dh * dh + b {
                fails.push(format!("(d) 1-F {:.2e} > d_hat^2 {:.2e}", 1.0 - g.f_line, dh * dh));
            }
            read += 1;
            if !fails.is_empty() {
                bad += 1;
                det.push_str(&format!("axis {} {} n={}: {}; ", a + 1, lab, n, fails.join(", ")));
                if stop {
                    break 'outer;
                }
            }
        }
    }
    mk("G-ECHO-TOUCH", read, bad, det, "(a) bar(n) (b) 1e-12 rel (c) (60 n 2.2e-16)^2, >= 1e-9 one half-cell inside (d) d_hat^2 + bar (e) 1e-13 rel")
}

/// The outside control: the delta at cell 331 (plant 51: inside the slab) and the packets there.
pub struct Ctl {
    pub f_ctl: f64,
    pub w_ext: f64,
    pub bit_bad: usize,
    pub touch: f64,
    pub lines: usize,
    /// amendment 3, A3-2 (b): the real state's weight on the slab sites `[x0, x1)` at every sub-step (index 0 = psi_0, then after each
    /// sub-step), the largest over the lines and spin starts
    pub slab_t: Vec<f64>,
}

pub fn control_delta(c: &Ctx, a: usize, n: usize) -> Ctl {
    let grid = c.sz.grid;
    let nl = grid * grid;
    let s = if drift2::plant(51) { 2014 } else { 662 };
    let mp = maps();
    let r = par_map(&blocks(nl), c.th, |&(lo, hi)| {
        let (mut f, mut we, mut bb, mut tw) = (0.0, 0.0, 0usize, 0.0);
        let mut st: Vec<f64> = Vec::new();
        for li in lo..hi {
            let kh = line_kh(a, li, grid);
            let mut e = EL::with_maps(NS, a, X0, X1, kh, mp.clone());
            let mut ln = Line::new(LineCfg::new(NS, a, Ext::None, 0.0), kh);
            for sp in 0..2 {
                e.set_delta(s, sp);
                let r = echo_one(&e, n, s, None, true);
                f += cnorm2(r.amp);
                tw += r.touch_real;
                if st.len() < r.slab_t.len() {
                    st.resize(r.slab_t.len(), 0.0);
                }
                for (i, w) in r.slab_t.iter().enumerate() {
                    st[i] = st[i].max(*w);
                }
                ln.set_delta(s, sp);
                let nb = if drift2::plant(55) { 2 * n - 1 } else { 2 * n };
                for _ in 0..nb {
                    ln.beat();
                }
                let (eu, ed) = r.end.unwrap();
                if !(0..NS).all(|y| ln.u[y] == eu[y] && ln.d[y] == ed[y]) {
                    bb += 1;
                }
                // free weight at the cone edge after 2n beats
                let edge = 12 * n;
                we += ln.weight(s + edge) + ln.weight(s - edge);
            }
        }
        (f, we, bb, tw, st)
    });
    let den = (2 * nl) as f64;
    let mut out = Ctl { f_ctl: 0.0, w_ext: 0.0, bit_bad: 0, touch: 0.0, lines: 2 * nl, slab_t: Vec::new() };
    for x in r {
        out.f_ctl += x.0 / den;
        out.w_ext += x.1 / den;
        out.bit_bad += x.2;
        out.touch += x.3 / den;
        if out.slab_t.len() < x.4.len() {
            out.slab_t.resize(x.4.len(), 0.0);
        }
        for (i, w) in x.4.iter().enumerate() {
            out.slab_t[i] = out.slab_t[i].max(*w);
        }
    }
    out
}

pub struct CtlP {
    pub bit_diff: f64,
    pub touch: f64,
    pub f: f64,
    /// the largest slab-site weight of the real state over the sub-steps (A3-2 (b))
    pub slab_max: f64,
}

pub fn control_packet(c: &Ctx, pi: usize, a: usize, n: usize) -> CtlP {
    let k0 = c.pats[pi].k;
    let hc = if drift2::plant(51) { 2014.0 } else { 662.0 };
    let e = packet_el(k0, a, hc);
    let r = echo_one(&e, n, hc as usize, None, true);
    let mut ln = Line::new(LineCfg::new(NS, a, Ext::None, 0.0), pair_kh(k0, a));
    ln.u.copy_from_slice(&e.u);
    ln.d.copy_from_slice(&e.d);
    let nb = if drift2::plant(55) { 2 * n - 1 } else { 2 * n };
    for _ in 0..nb {
        ln.beat();
    }
    let (eu, ed) = r.end.unwrap();
    let mut bd = 0.0f64;
    for y in 0..NS {
        bd = bd.max(cnorm2(csub(ln.u[y], eu[y])).sqrt()).max(cnorm2(csub(ln.d[y], ed[y])).sqrt());
    }
    let slab_max = r.slab_t.iter().cloned().fold(0.0f64, f64::max);
    CtlP { bit_diff: bd, touch: r.touch_real, f: cnorm2(r.amp), slab_max }
}

/// Run-length form of a per-sub-step series: `value xcount` runs, in order.
pub fn rle(v: &[f64]) -> String {
    let mut out = Vec::new();
    let mut i = 0;
    while i < v.len() {
        let mut j = i;
        while j < v.len() && v[j].to_bits() == v[i].to_bits() {
            j += 1;
        }
        out.push(format!("{:e} x{}", v[i], j - i));
        i = j;
    }
    out.join(", ")
}

/// G-ECHO-CONTROL as amendment 3 (A3-2) words it: (a) `psi_end` equals `W^{2n} psi_0` bit for bit; (b) the real state's weight on the slab
/// sites `[x0, x1)` is exactly `0.0` at every sub-step; (c) for the delta start only, `F_ctl(n) <= 1 - w_ext(2n)`. The touch weight is not part
/// of this gate. Packets: (a) and (b) on the packet's `psi_0` as written (Q18, packet part, is the lead's).
fn g_echo_control(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    let stop = cur_plant() != 0;
    'outer: for a in 0..3 {
        for &n in &[3usize, 8, 14] {
            let x = control_delta(c, a, n);
            read += 1;
            let slab_max = x.slab_t.iter().cloned().fold(0.0f64, f64::max);
            // the per-sub-step slab-site weight, printed (A3-2 (b))
            println!("PRINT G-ECHO-CONTROL (b) delta axis {} n={}: slab-site weight at sub-steps 0..={} (largest over lines): {}", a + 1, n, x.slab_t.len().saturating_sub(1), rle(&x.slab_t));
            let ok = x.bit_bad == 0 && !x.slab_t.is_empty() && slab_max == 0.0 && x.w_ext > 0.0 && x.f_ctl <= 1.0 - x.w_ext;
            det.push_str(&format!("delta axis {} n={}: (a) bit-diff lines {} (b) slab-site max {:e} over {} sub-steps (c) F_ctl {:.3e} 1-w_ext {:.3e}{}; ", a + 1, n, x.bit_bad, slab_max, x.slab_t.len(), x.f_ctl, 1.0 - x.w_ext, if ok { "" } else { " FAIL" }));
            if !ok {
                bad += 1;
                if stop {
                    break 'outer;
                }
            }
        }
    }
    if !(stop && bad > 0) {
        let mut wd = 0.0f64;
        let mut ws = 0.0f64;
        let mut nbad = 0;
        for (_, _, pi, a) in packet_pairs(c) {
            for &n in &[3usize, 8, 14] {
                let x = control_packet(c, pi, a, n);
                read += 1;
                wd = wd.max(x.bit_diff);
                ws = ws.max(x.slab_max);
                if x.bit_diff != 0.0 || x.slab_max != 0.0 {
                    bad += 1;
                    nbad += 1;
                }
            }
        }
        det.push_str(&format!("packets on psi_0 as written: {} of {} fail (a) or (b) (largest diff {:.2e}, largest slab-site weight {:.2e})", nbad, 3 * packet_pairs(c).len(), wd, ws));
    }
    mk("G-ECHO-CONTROL", read, bad, det, "amendment 3 A3-2: (a) bit for bit 0.0, (b) slab-site weight 0.0 at every sub-step, (c) delta F_ctl <= 1 - w_ext; touch weight not gated")
}

fn g_echo_order(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    'outer: for a in 0..3 {
        for (lab, s, n, _) in delta_points() {
            let g = delta_echo(c, a, s, n);
            let om: Vec<f64> = (0..3).map(|i| g.omega(i)).collect();
            let tol = 1e-15;
            let ok = om.iter().all(|&o| o >= g.f_line - tol) && om[0] <= om[1] + tol && om[1] <= om[2] + tol && g.f_delta <= g.f_line + tol;
            read += 1;
            if !ok {
                bad += 1;
                det.push_str(&format!("axis {} {} n={}: F {:.6e} omega {:?} F_delta {:.6e}; ", a + 1, lab, n, g.f_line, om, g.f_delta));
                if cur_plant() != 0 {
                    break 'outer;
                }
            }
        }
    }
    mk("G-ECHO-ORDER", read, bad, det, "omega_r >= F, nondecreasing in r, F_delta <= F_line (rounding 1e-15)")
}

/// `||U_0^t psi - psi||` (largest over lines and spins) and the summed touch weight (transverse mean), for `t` in `ts`.
pub fn m0_delta(c: &Ctx, a: usize, s: usize, ts: &[usize]) -> Vec<(f64, f64)> {
    let grid = c.sz.grid;
    let nl = grid * grid;
    let mp = maps();
    let tmax = *ts.iter().max().unwrap();
    let r = par_map(&blocks(nl), c.th, |&(lo, hi)| {
        let mut dep = vec![0.0f64; ts.len()];
        let mut tw = vec![0.0f64; ts.len()];
        for li in lo..hi {
            let kh = line_kh(a, li, grid);
            let mut e = EL::with_maps(NS, a, X0, X1, kh, mp.clone());
            for sp in 0..2 {
                e.set_delta(s, sp);
                let e0 = e.clone();
                let ops = tick_ops(0);
                let mut acc = 0.0;
                let mut ti = 0;
                for t in 1..=tmax {
                    for &o in &ops {
                        acc += e.touch_weight(o);
                        e.op(o);
                    }
                    e.shrink();
                    if t == ts[ti] {
                        let mut dd = 0.0;
                        for y in e.lo.min(e0.lo)..e.hi.max(e0.hi) {
                            dd += cnorm2(csub(e.u[y], e0.u[y])) + cnorm2(csub(e.d[y], e0.d[y]));
                        }
                        dep[ti] = dep[ti].max(dd.sqrt());
                        tw[ti] += acc;
                        ti += 1;
                    }
                }
            }
        }
        (dep, tw)
    });
    let mut out = vec![(0.0f64, 0.0f64); ts.len()];
    for (dep, tw) in r {
        for i in 0..ts.len() {
            out[i].0 = out[i].0.max(dep[i]);
            out[i].1 += tw[i] / (2 * nl) as f64;
        }
    }
    out
}

/// The packet under `U_0` for `t` ticks: `(||U_0^t psi - psi||, w_nc)`.
pub fn m0_packet(c: &Ctx, pi: usize, a: usize, t: usize) -> (f64, f64) {
    let k0 = c.pats[pi].k;
    let mut e = packet_el(k0, a, 2.0 * 1093.0);
    let e0 = e.clone();
    let (clo, chi) = core_range(X0, X1);
    let w_nc = e.region(0, clo) + e.region(chi, NS);
    let ops = tick_ops(0);
    for _ in 0..t {
        e.ops(&ops);
    }
    (diff_norm(&e, &e0.u, &e0.d), w_nc)
}

fn g_m0(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    let ts = [1usize, 4, 16, 64, 1024];
    let stop = cur_plant() != 0;
    let (clo, chi) = core_range(X0, X1);
    // (label, site, staked class: 0 deep, 1 boundary, 2 touch)
    let starts: [(&str, usize, u8); 6] = [("boundary half-cell 2873", 2873, 1), ("boundary cell 803", 1606, 1), ("near-boundary cell 1436", 2872, 1), ("deep cell 1017", 2034, 0), ("touch half-cell 1605", 1605, 2), ("touch cell 1437", 2874, 2)];
    'outer: for a in 0..3 {
        for &(lab, s, cls) in &starts {
            let in_core = s >= clo && s < chi;
            read += 1;
            if (cls < 2) != in_core {
                bad += 1;
                det.push_str(&format!("axis {} {}: staked {} but classed {}; ", a + 1, lab, if cls < 2 { "core" } else { "layer" }, if in_core { "core" } else { "layer" }));
                if stop {
                    break 'outer;
                }
                continue;
            }
            let tsel: Vec<usize> = if cls == 2 { vec![1, 4, 16, 64] } else { ts.to_vec() };
            // under a plant, t = 1 is read first and a red read stops the gate (a planted tick can spread over the ring)
            if stop && cls < 2 {
                let r1 = m0_delta(c, a, s, &[1]);
                if r1[0].0 > bar_t(1) || r1[0].1 > (30.0 * 2.2e-16f64).powi(2) {
                    read += 1;
                    bad += 1;
                    det.push_str(&format!("axis {} {}: t=1 dep {:.2e} touch {:.2e}; ", a + 1, lab, r1[0].0, r1[0].1));
                    break 'outer;
                }
            }
            let r = m0_delta(c, a, s, &tsel);
            let mut fails = Vec::new();
            for (i, &t) in tsel.iter().enumerate() {
                let (dep, tw) = r[i];
                match cls {
                    0 => {
                        if dep > bar_t(t) {
                            fails.push(format!("t={} dep {:.2e}", t, dep));
                        }
                        if tw != 0.0 {
                            fails.push(format!("t={} touch {:.2e} not 0", t, tw));
                        }
                    }
                    1 => {
                        if dep > bar_t(t) {
                            fails.push(format!("t={} dep {:.2e}", t, dep));
                        }
                        if tw > (30.0 * t as f64 * 2.2e-16).powi(2) {
                            fails.push(format!("t={} touch {:.2e}", t, tw));
                        }
                    }
                    _ => {
                        if i == 0 && !(tw > 0.0) {
                            fails.push(format!("touch start t=1 touch {:.2e} not above 0", tw));
                        }
                    }
                }
            }
            det.push_str(&format!("axis {} {}: dep {:?}; ", a + 1, lab, r.iter().map(|x| format!("{:.1e}/{:.1e}", x.0, x.1)).collect::<Vec<_>>()));
            if !fails.is_empty() {
                bad += 1;
                det.push_str(&format!("FAIL {}; ", fails.join(", ")));
                if stop {
                    break 'outer;
                }
            }
        }
    }
    if !(stop && bad > 0) {
        let mut worst = 0.0f64;
        for (_, _, pi, a) in packet_pairs(c) {
            let (dep, w_nc) = m0_packet(c, pi, a, 64);
            read += 1;
            let lim = bar_t(64) + 2.0 * w_nc.sqrt();
            worst = worst.max(dep / lim);
            if dep > lim {
                bad += 1;
                det.push_str(&format!("packet pi {} axis {} dep {:.2e} > {:.2e}; ", pi, a + 1, dep, lim));
            }
        }
        det.push_str(&format!("packets t=64: largest dep/(bar+2 sqrt(w_nc)) {:.3}", worst));
    }
    mk("G-M0", read, bad, det, "bar(t) 1e-14..1e-11; touch 0 (deep), (30 t 2.2e-16)^2 (boundary); packets bar + 2 sqrt(w_nc)")
}

/// The fixed-space dimension of `U_0` in the 24-state layer block (the skin sites `[x0, x0 + 6)` and `[x1 - 6, x1)`, both spins).
pub fn layer_fixed_dim(a: usize, kh: [f64; 3]) -> (usize, Vec<f64>) {
    let mut sites: Vec<usize> = (X0..X0 + 6).collect();
    sites.extend(X1 - 6..X1);
    let mut res: Vec<(Vec<C>, Vec<C>)> = Vec::new();
    for &y in &sites {
        for sp in 0..2 {
            let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
            e.set_delta(y, sp);
            let e0 = e.clone();
            e.ops(&tick_ops(0));
            let u: Vec<C> = (0..NS).map(|i| csub(e.u[i], e0.u[i])).collect();
            let d: Vec<C> = (0..NS).map(|i| csub(e.d[i], e0.d[i])).collect();
            res.push((u, d));
        }
    }
    let m = res.len();
    let mut ga = vec![0.0f64; m * m];
    let mut gb = vec![0.0f64; m * m];
    for i in 0..m {
        for j in 0..m {
            let mut s = (0.0, 0.0);
            for y in 0..NS {
                s = cadd(s, cmul(cconj(res[i].0[y]), res[j].0[y]));
                s = cadd(s, cmul(cconj(res[i].1[y]), res[j].1[y]));
            }
            ga[i * m + j] = s.0;
            gb[i * m + j] = s.1;
        }
    }
    // real embedding [[A, -B], [B, A]]
    let n2 = 2 * m;
    let mut e = vec![0.0f64; n2 * n2];
    for i in 0..m {
        for j in 0..m {
            e[i * n2 + j] = ga[i * m + j];
            e[i * n2 + m + j] = -gb[i * m + j];
            e[(m + i) * n2 + j] = gb[i * m + j];
            e[(m + i) * n2 + m + j] = ga[i * m + j];
        }
    }
    let (ev, _) = holon_closure::drift2::line::jacobi_eig(e, n2);
    let mut evs = ev.clone();
    evs.sort_by(|x, y| x.partial_cmp(y).unwrap());
    let zero = evs.iter().filter(|&&x| x.abs() < 1e-20).count();
    (zero / 2, evs)
}

fn g_core_closed(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    let mut sites: Vec<usize> = (0..63).map(|j| X0 + 6 + 20 * j).collect();
    sites.push(X1 - 7);
    let mut worst = 0.0f64;
    for a in 0..3 {
        for &l in some_lines(c.sz.grid).iter() {
            let kh = line_kh(a, l, c.sz.grid);
            for &y in &sites {
                for sp in 0..2 {
                    let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
                    e.set_delta(y, sp);
                    let e0 = e.clone();
                    e.ops(&tick_ops(0));
                    let x = diff_norm(&e, &e0.u, &e0.d);
                    worst = worst.max(x);
                    read += 1;
                    if x > 1e-14 {
                        bad += 1;
                    }
                }
            }
        }
    }
    det.push_str(&format!("(a) max ||U_0 e - e|| {:.2e}; ", worst));
    // (b) random layer field
    let (clo, chi) = (X0 + 6, X1 - 6);
    let mut wb = [0.0f64; 3];
    for a in 0..3 {
        for (li, &l) in some_lines(c.sz.grid).iter().enumerate().take(3) {
            let kh = line_kh(a, l, c.sz.grid);
            let (mut u, mut d) = rand_field(NS, X0 - 80, X1 + 80, 9000 + (a * 10 + li) as u64);
            for y in clo..chi {
                u[y] = (0.0, 0.0);
                d[y] = (0.0, 0.0);
            }
            let nrm: f64 = (0..NS).map(|y| cnorm2(u[y]) + cnorm2(d[y])).sum::<f64>().sqrt();
            for y in 0..NS {
                u[y] = (u[y].0 / nrm, u[y].1 / nrm);
                d[y] = (d[y].0 / nrm, d[y].1 / nrm);
            }
            let mut e = EL::with_maps(NS, a, X0, X1, kh, maps());
            e.set_state(&u, &d);
            let ops = tick_ops(0);
            let mut t = 0;
            for (i, &tt) in [1usize, 7, 64].iter().enumerate() {
                while t < tt {
                    e.ops(&ops);
                    t += 1;
                }
                let w = e.region(clo, chi);
                wb[i] = wb[i].max(w);
                read += 1;
                if w > (30.0 * tt as f64 * 2.2e-16).powi(2) {
                    bad += 1;
                }
            }
        }
    }
    det.push_str(&format!("(b) core weight after 1/7/64 ticks {:.1e} {:.1e} {:.1e}; ", wb[0], wb[1], wb[2]));
    // (c) the fixed-space dimension, a read
    let mut dims = Vec::new();
    for (_, _, pi, a) in packet_pairs(c) {
        let (dm, _) = layer_fixed_dim(a, pair_kh(c.pats[pi].k, a));
        dims.push(dm);
    }
    det.push_str(&format!("(c) fixed-space dimension in the 24-state layer block per packet pair: {:?}", dims));
    mk("G-CORE-CLOSED", read, bad, det, "(a) 1e-14 (b) (30 t 2.2e-16)^2")
}

// ------------------------------------------------------------------------------------------------------------------------------
// the entry runs (PE2 m = -1, PE4 m = 0) and the S2T inside spectrum (R-OPP)
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Debug, Default)]
pub struct Entry {
    pub dir: i32,
    pub v_out: f64,
    pub t_e: usize,
    /// reads at the read times: (tick, R_x, inside, layer, core, far side, norm dev, seam weight)
    pub reads: Vec<(usize, f64, f64, f64, f64, f64, f64, f64)>,
    /// m = -1: band content of the inside at T_e: (windowed weight, weight in band -sigma0 at the roots, the same in band +)
    pub band: (f64, f64, f64),
    /// m = -1: inside mean k (band -, at the root k' = k) and centre speed (cells per frame)
    pub k_in: f64,
    pub speed_in: f64,
    /// m = -1: reflected weight split by outside left-moving root: (root, weight in band +)
    pub refl_split: Vec<(f64, f64)>,
    pub n_roots: (usize, usize, usize),
    pub core0: f64,
}

fn entry_cache() -> &'static Mutex<HashMap<(u16, usize, usize, i32), Arc<Entry>>> {
    static C: OnceLock<Mutex<HashMap<(u16, usize, usize, i32), Arc<Entry>>>> = OnceLock::new();
    C.get_or_init(|| Mutex::new(HashMap::new()))
}

/// The entry run of pair (`pi`, `a`) into the region `m` (`-1` or `0`), the packet at cell 563 moving toward the slab.
pub fn entry_run(c: &Ctx, pi: usize, a: usize, m: i32) -> Arc<Entry> {
    let key = (run_key(), pi, a, m);
    if let Some(x) = entry_cache().lock().unwrap().get(&key) {
        return x.clone();
    }
    let k0 = c.pats[pi].k;
    let va = omega_grad(k0).1[a] / 3.0;
    let dir: i32 = if va >= 0.0 { 1 } else { -1 };
    let v_out = va.abs();
    let start_c = if dir > 0 { 563.0 } else { (800 + 1440) as f64 - 563.0 };
    let t_e = ((237.0 + 200.0) / v_out / 3.0).ceil() as usize;
    let mut e = packet_el(k0, a, 2.0 * start_c);
    let sx = 1.0 / (2.0 * SIGMA_K);
    let (out_lo, out_hi) = if dir > 0 { (0usize, X0) } else { (X1, NS) };
    let (far_lo, far_hi) = if dir > 0 { (X1, NS) } else { (0usize, X0) };
    let (lay_lo, lay_hi) = if dir > 0 { (X0, X0 + 6) } else { (X1 - 6, X1) };
    let (clo, chi) = (X0 + 6, X1 - 6);
    let mut res = Entry { dir, v_out, t_e, n_roots: (0, 0, 0), ..Default::default() };
    res.core0 = e.region(clo, chi);
    let times: Vec<usize> = if m == 0 { vec![t_e, t_e + 100, t_e + 300] } else { vec![t_e] };
    let t1b = t_e + (200.0 / v_out / 3.0).ceil() as usize;
    let tmax = if m == -1 { t1b } else { *times.last().unwrap() };
    let ops = tick_ops(m);
    let (nn, nr, nl, roots) = channel_count(k0, a);
    res.n_roots = (nn, nr, nl);
    let seam = |e: &EL| e.region(0, 2) + e.region(NS - 2, NS);
    let mut c_in1 = 0.0;
    for t in 1..=tmax {
        e.ops(&ops);
        if times.contains(&t) {
            let rx = e.region(out_lo, out_hi);
            let ins = e.region(X0, X1);
            let lay = e.region(lay_lo, lay_hi);
            let core = e.region(clo, chi);
            let far = e.region(far_lo, far_hi);
            res.reads.push((t, rx, ins, lay, core, far, (e.norm() - 1.0).abs(), seam(&e)));
            if m == -1 {
                // inside band content beyond 30 cells from the entry wall
                let (ilo, ihi) = if dir > 0 { (X0 + 60, X1) } else { (X0, X1 - 60) };
                let cen = centre_of(&e, ilo, ihi);
                c_in1 = centre_of(&e, X0, X1);
                let kh = pair_kh(k0, a);
                let sp = band_spectrum(&e.u, &e.d, a, kh, ilo, ihi, cen, sx);
                let tot: f64 = sp.iter().map(|x| x.1 + x.2).sum();
                let plus_read = drift2::plant(60);
                let mut at_roots = 0.0;
                let mut at_roots_other = 0.0;
                for &(r, _) in &roots {
                    at_roots += band_at(&sp, r, 8.0 * SIGMA_K, plus_read);
                    at_roots_other += band_at(&sp, r, 8.0 * SIGMA_K, !plus_read);
                }
                res.band = (tot, at_roots, at_roots_other);
                if std::env::var("DRIFT2_DEBUG").is_ok() {
                    let mut idx: Vec<usize> = (0..sp.len()).collect();
                    idx.sort_by(|&i, &j| (sp[j].1 + sp[j].2).partial_cmp(&(sp[i].1 + sp[i].2)).unwrap());
                    eprintln!("DEBUG pair {:?} axis {} tot {:.4e} centre {:.1} window [{}, {}) top bins {:?}", k0, a + 1, tot, cen, ilo, ihi, idx.iter().take(8).map(|&i| format!("{:.4}:+{:.2e}:-{:.2e}", sp[i].0, sp[i].1, sp[i].2)).collect::<Vec<_>>());
                }
                // mean k in band - near the root k' = k
                let (mut w, mut s) = (0.0, 0.0);
                for x in &sp {
                    let dk = lift1(x.0 - k0[a]);
                    if dk.abs() <= 8.0 * SIGMA_K {
                        w += x.2;
                        s += x.2 * (k0[a] + dk);
                    }
                }
                res.k_in = s / w.max(1e-300);
                // reflected split by outside left-moving roots (band +)
                if rx >= 1e-4 {
                    let cr = centre_of(&e, out_lo, out_hi);
                    let spr = band_spectrum(&e.u, &e.d, a, kh, out_lo, out_hi, cr, sx);
                    for &(r, v) in &roots {
                        if v * (dir as f64) < 0.0 {
                            res.refl_split.push((r, band_at(&spr, r, 8.0 * SIGMA_K, true)));
                        }
                    }
                }
            }
        }
        if m == -1 && t == t1b {
            let c2 = centre_of(&e, X0, X1);
            res.speed_in = (c2 - c_in1).abs() / 2.0 / (3.0 * (t1b - t_e) as f64);
        }
    }
    let r = Arc::new(res);
    entry_cache().lock().unwrap().insert(key, r.clone());
    r
}

pub fn centre_of(e: &EL, lo: usize, hi: usize) -> f64 {
    let (mut s, mut w) = (0.0, 0.0);
    for y in lo..hi {
        let x = e.weight(y);
        s += x * y as f64;
        w += x;
    }
    if w > 0.0 {
        s / w
    } else {
        f64::NAN
    }
}

fn g_rev_band(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    let mut best_in = 0.0f64;
    for (kind, cls, pi, a) in packet_pairs(c) {
        let e = entry_run(c, pi, a, -1);
        let (tot, at, _) = e.band;
        read += 1;
        best_in = best_in.max(tot);
        if (tot - at).abs() > 1e-6 {
            bad += 1;
            det.push_str(&format!("{} {} axis {}: inside {:.4e} at roots in band -sigma0 {:.4e}; ", kind, cls, a + 1, tot, at));
            let (_, _, _, rts) = channel_count(c.pats[pi].k, a);
            det.push_str(&format!("[m32 {:?} k {:?} dir {} v_out {:.4} T_e {} R_x {:.3e} other band at roots {:.3e} roots {:?}] ", c.pats[pi].m32, c.pats[pi].k, e.dir, e.v_out, e.t_e, e.reads[0].1, e.band.2, rts));
            if cur_plant() != 0 {
                break;
            }
        }
    }
    if best_in < 0.01 {
        bad += 1;
        det.push_str(&format!("no pair with inside weight >= 0.01 (largest {:.3e}); ", best_in));
    }
    det.push_str(&format!("largest windowed inside weight {:.4}", best_in));
    mk("G-REV-BAND", read, bad, det, "1e-6, some inside weight >= 0.01")
}

/// The pairs of G-A6-REV: the 300 non-edge pairs of the held set and the 18 packet pairs, as `(k, axis)`.
pub fn a6_pairs(c: &Ctx) -> Vec<([f64; 3], usize)> {
    let mut v: Vec<([f64; 3], usize)> = non_edge_pairs(&c.pats).into_iter().map(|(pi, a)| (c.pats[pi].k, a)).collect();
    for (_, _, pi, a) in packet_pairs(c) {
        v.push((c.pats[pi].k, a));
    }
    v
}

pub struct A6Row {
    pub k: [f64; 3],
    pub a: usize,
    pub m: i32,
    pub roots: Vec<Root>,
}

pub fn a6_rows(c: &Ctx) -> Vec<A6Row> {
    let pairs = a6_pairs(c);
    let mut items = Vec::new();
    for &(k, a) in &pairs {
        for m in [-1i32, 0, 2] {
            items.push((k, a, m));
        }
    }
    par_map(&items, c.th, |&(k, a, m)| A6Row { k, a, m, roots: e4_roots(k, a, m) })
}

fn g_a6_rev(c: &Ctx) -> Out {
    let rows = a6_rows(c);
    let mut read = 0;
    let mut bad = 0;
    let (mut wr, mut wv) = (0.0f64, 0.0f64);
    let mut counts: HashMap<(i32, usize), usize> = HashMap::new();
    for r in &rows {
        *counts.entry((r.m, r.roots.len())).or_insert(0) += 1;
        for x in &r.roots {
            read += 1;
            wr = wr.max(x.resid);
            wv = wv.max((x.v - x.v_fd).abs());
            if x.resid > 1e-12 || (x.v - x.v_fd).abs() > 1e-9 {
                bad += 1;
            }
        }
    }
    let mut cs: Vec<_> = counts.into_iter().collect();
    cs.sort();
    mk("G-A6-REV", read, bad, format!("largest residual {:.2e}, largest |v - v_fd| {:.2e}; (m, roots): rows {:?}", wr, wv, cs), "1e-12 and 1e-9")
}

// ------------------------------------------------------------------------------------------------------------------------------
// G-ECHO-KICK (E5, E5b)
// ------------------------------------------------------------------------------------------------------------------------------

#[derive(Clone, Debug, Default)]
pub struct KickRes {
    pub y: usize,
    pub theta: f64,
    pub n: usize,
    pub start: usize,
    pub touched: bool,
    pub p_mean: f64,
    pub f_line: f64,
    pub f_pred: f64,
    pub worst_line: f64,
    pub worst_omega: f64,
    pub worst_b: f64,
    pub one_minus_f: f64,
    pub lines: usize,
}

/// `y*`: the site of the largest transverse-mean weight of the wall-free `psi_n`.
pub fn y_star(c: &Ctx, a: usize, s: usize, n: usize) -> usize {
    let grid = c.sz.grid;
    let nl = grid * grid;
    let mp = maps();
    let prof = par_map(&blocks(nl), c.th, |&(lo, hi)| {
        let mut acc = vec![0.0f64; NS];
        for li in lo..hi {
            let mut e = EL::with_maps(NS, a, X0, X1, line_kh(a, li, grid), mp.clone());
            for sp in 0..2 {
                e.set_delta(s, sp);
                for _ in 0..n {
                    e.ops(&beat_ops());
                }
                for y in e.lo..e.hi {
                    acc[y] += e.weight(y);
                }
            }
        }
        acc
    });
    let mut p = vec![0.0f64; NS];
    for x in prof {
        for y in 0..NS {
            p[y] += x[y];
        }
    }
    (0..NS).fold(0usize, |b, y| if p[y] > p[b] { y } else { b })
}

pub fn kick_point(c: &Ctx, a: usize, s: usize, n: usize, y: usize, theta: f64, touched: bool) -> KickRes {
    let grid = c.sz.grid;
    let nl = grid * grid;
    let mp = maps();
    let b = (a + 2) % 3;
    let bar = bar_n(n);
    let r = par_map(&blocks(nl), c.th, |&(lo, hi)| {
        let mut k = KickRes::default();
        for li in lo..hi {
            let kh = line_kh(a, li, grid);
            let mut e = EL::with_maps(NS, a, X0, X1, kh, mp.clone());
            for sp in 0..2 {
                e.set_delta(s, sp);
                // the wall-free psi_n
                let mut pn = e.clone();
                for _ in 0..n {
                    pn.ops(&beat_ops());
                }
                let p = pn.weight(y);
                let (mb, cth) = if p > 0.0 {
                    let chi: V2 = [pn.u[y], pn.d[y]];
                    let w = m2apply(&sig(b), chi);
                    (vdot(chi, w).0 / p, (theta.cos(), 0.0))
                } else {
                    (0.0, (theta.cos(), 0.0))
                };
                let cc = (cth.0, -mb * theta.sin());
                let amp_pred = cadd((1.0, 0.0), (p * (cc.0 - 1.0), p * cc.1));
                let f_pred = cnorm2(amp_pred);
                let rk = echo_one(&e, n, s, Some(Kick { y, b, theta }), false);
                let fk = cnorm2(rk.amp);
                k.f_line += fk;
                k.f_pred += f_pred;
                k.p_mean += p;
                k.lines += 1;
                if !touched {
                    k.worst_line = k.worst_line.max((fk - f_pred).abs());
                    // omega_r against 1 - 2 p (1 - cos) + ||Pi_r d||^2, d = W^{-n} (K - 1) psi_n
                    let mut dd = pn.clone();
                    let (u0, d0) = (pn.u[y], pn.d[y]);
                    let m = rot_mat(b, theta);
                    let (nu, ndn) = (cadd(cmul(m[0][0], u0), cmul(m[0][1], d0)), cadd(cmul(m[1][0], u0), cmul(m[1][1], d0)));
                    for x in dd.lo..dd.hi {
                        dd.u[x] = (0.0, 0.0);
                        dd.d[x] = (0.0, 0.0);
                    }
                    dd.u[y] = csub(nu, u0);
                    dd.d[y] = csub(ndn, d0);
                    for _ in 0..n {
                        dd.ops(&beat_inv_ops());
                    }
                    for (i, rc) in [3usize, 12, 48].iter().enumerate() {
                        let (lo, hi) = ring_window(NS, s, 2 * rc);
                        let pred = 1.0 - 2.0 * p * (1.0 - theta.cos()) + dd.region(lo, hi);
                        k.worst_omega = k.worst_omega.max((rk.win[i] - pred).abs());
                    }
                } else {
                    // E5b: a_0 unkicked, b = p (c - 1), B = d_hat sqrt(p) 2 |sin(theta/2)|
                    let r0 = echo_one(&e, n, s, None, false);
                    let bb = (p * (cc.0 - 1.0), p * cc.1);
                    let big_b = r0.d_hat * p.sqrt() * 2.0 * (theta / 2.0).sin().abs();
                    let x = (fk - cnorm2(cadd(r0.amp, bb))).abs() - (2.0 * big_b + 3.0 * big_b * big_b + bar); // amendment 3, A3-3: + bar(n)
                    k.worst_b = k.worst_b.max(x);
                }
                k.one_minus_f = k.one_minus_f.max(1.0 - fk);
            }
        }
        k
    });
    let mut t = KickRes { y, theta, n, start: s, touched, worst_b: f64::NEG_INFINITY, ..Default::default() };
    for k in r {
        t.f_line += k.f_line;
        t.f_pred += k.f_pred;
        t.p_mean += k.p_mean;
        t.lines += k.lines;
        t.worst_line = t.worst_line.max(k.worst_line);
        t.worst_omega = t.worst_omega.max(k.worst_omega);
        if touched {
            t.worst_b = t.worst_b.max(k.worst_b);
        }
        t.one_minus_f = t.one_minus_f.max(k.one_minus_f);
    }
    let den = t.lines as f64;
    t.f_line /= den;
    t.f_pred /= den;
    t.p_mean /= den;
    t
}

pub fn kick_points(c: &Ctx, a: usize) -> Vec<(usize, usize, usize, f64, bool, &'static str)> {
    let mut v = Vec::new();
    for &n in &[8usize, 14] {
        let s = 2014;
        let ys = y_star(c, a, s, n);
        for &th in &[0.05f64, 0.1, 0.2] {
            v.push((s, n, ys, th, false, "y*"));
            v.push((s, n, s, th, false, "start"));
            v.push((s, n, s + 6 * n + 8, th, false, "beyond cone"));
        }
    }
    let ys = y_star(c, a, 1636, 8);
    for &th in &[0.05f64, 0.1, 0.2] {
        v.push((1636, 8, ys, th, true, "touched y*"));
    }
    v
}

fn g_echo_kick(c: &Ctx) -> Out {
    let mut read = 0;
    let mut bad = 0;
    let mut det = String::new();
    'outer: for a in 0..3 {
        for (s, n, y, th, touched, lab) in kick_points(c, a) {
            let k = kick_point(c, a, s, n, y, th, touched);
            let b = bar_n(n);
            let mut fails = Vec::new();
            if !touched {
                if k.worst_line > b {
                    fails.push(format!("per-line |F_K - closed| {:.2e}", k.worst_line));
                }
                if (k.f_line - k.f_pred).abs() > b {
                    fails.push(format!("F_line^K {:.6e} vs mean closed {:.6e}", k.f_line, k.f_pred));
                }
                if k.worst_omega > b {
                    fails.push(format!("omega_r {:.2e}", k.worst_omega));
                }
                if lab == "beyond cone" && k.one_minus_f > b {
                    fails.push(format!("p = 0 site: 1 - F_K {:.2e}", k.one_minus_f));
                }
            } else if k.worst_b > 0.0 {
                fails.push(format!("E5b exceeded by {:.2e}", k.worst_b));
            }
            read += 1;
            if !fails.is_empty() {
                bad += 1;
                det.push_str(&format!("axis {} start {} n={} {} (site {}) theta {}: {}; ", a + 1, s, n, lab, y, th, fails.join(", ")));
                if cur_plant() != 0 {
                    break 'outer;
                }
            }
        }
    }
    mk("G-ECHO-KICK", read, bad, det, "bar(n); E5b 2B + 3B^2 + bar(n) (amendment 3, A3-3)")
}

// ------------------------------------------------------------------------------------------------------------------------------
// section 10.3: the symmetry gates
// ------------------------------------------------------------------------------------------------------------------------------

pub fn sym_modes() -> Arc<Vec<[f64; 3]>> {
    static M: OnceLock<Arc<Vec<[f64; 3]>>> = OnceLock::new();
    M.get_or_init(|| Arc::new(modes(100_000, SEED))).clone()
}

/// `max_k f(k)` over the mode set, in parallel.
pub fn max_over<F: Fn([f64; 3]) -> f64 + Sync>(c: &Ctx, f: F) -> f64 {
    let ms = sym_modes();
    let ch = chunks(ms.len(), c.th * 8);
    par_map(&ch, c.th, |&(lo, hi)| ms[lo..hi].iter().map(|&k| f(k)).fold(0.0f64, f64::max)).into_iter().fold(0.0, f64::max)
}

fn g_sym_rel(c: &Ctx) -> Out {
    let u = u_list();
    let upm = upm_list();
    let umm = umm_list();
    let t = t_list(&u);
    let ca = cadj_list(&u);
    let vcm = v_c();
    let cy = cyc();
    let vp = v_half_turn([0, 2, 1]);
    let f0 = frame_list_p(ORD[0]);
    let mut vals = Vec::new();
    vals.push(("S1", max_over(c, |k| ORD.iter().map(|o| mdist(&madj(&eval(&frame_list_p(*o), k)), &eval(&frame_list_p(*o), neg3(k)))).fold(0.0, f64::max))));
    vals.push(("S2", max_over(c, |k| mdist(&eval(&t, k), &eval(&upm, neg3(k))))));
    vals.push(("S3a", max_over(c, |k| mdist(&eval(&ca, k), &eval(&u, neg3(k))))));
    vals.push(("S3b", max_over(c, |k| mdist(&eval(&u, neg3(k)), &theta_of(&eval(&u, neg3(k)))))));
    for a in 0..3 {
        let nm = ["S4 s_1", "S4 s_2", "S4 s_3"][a];
        vals.push((nm, max_over(c, |k| {
            let mut sk = neg3(k);
            sk[a] = k[a];
            let s = sig(a);
            mdist(&eval(&u, sk), &m2mul(&m2mul(&s, &eval(&u, k)), &s))
        })));
    }
    vals.push(("S4 V_c", max_over(c, |k| {
        let ck = cy.apply(k);
        let f = eval(&f0, ck);
        mdist(&conj_by(&vcm, &eval(&u, k)), &m2mul(&m2mul(&f, &eval(&u, ck)), &madj(&f)))
    })));
    vals.push(("S7", max_over(c, |k| mdist(&eval(&umm, neg3(k)), &conj_by(&vp, &eval(&u, perm_k([0, 2, 1], k)))))));
    let bad = vals.iter().filter(|x| x.1 > 1e-13).count();
    mk("G-SYM-REL", vals.len() * sym_modes().len(), bad, vals.iter().map(|(n, v)| format!("{} {:.2e}", n, v)).collect::<Vec<_>>().join(", "), "1e-13 each")
}

fn g_sym_band(c: &Ctx) -> Out {
    let u = u_list();
    let t = t_list(&u);
    let r1 = max_over(c, |k| (cos_om(&eval(&u, k)) - cos_om(&eval(&u, neg3(k))) - 2.0 * delta3(k)).abs());
    let zero = max_over(c, |k| if k.iter().any(|&x| x.abs() < 1e-15 || (x.abs() - PI).abs() < 1e-15) { delta3(k).abs() } else { 0.0 });
    let mx = max_over(c, |k| delta3(k).abs());
    let ms = sym_modes();
    let nz = ms.iter().filter(|&&k| delta3(k).abs() > 1e-9).count();
    let tband = max_over(c, |k| (cos_om(&eval(&t, k)) - cos_om(&eval(&u, k))).abs());
    let mut bad = 0;
    if r1 > 1e-13 {
        bad += 1;
    }
    if zero > 1e-13 {
        bad += 1;
    }
    if mx <= 1e-3 || nz == 0 {
        bad += 1;
    }
    if tband > 1e-13 {
        bad += 1;
    }
    mk("G-SYM-BAND", ms.len(), bad, format!("|cos w(k) - cos w(-k) - 2 Delta_3| {:.2e}; Delta_3 on the zero set {:.2e}; max |Delta_3| {:.6}; modes with |Delta_3| > 1e-9: {} of {} ({:.4}); |cos w_T - cos w| {:.2e}", r1, zero, mx, nz, ms.len(), nz as f64 / ms.len() as f64, tband), "1e-13; max |Delta_3| > 1e-3; |cos w_T - cos w| 1e-13 (S2)")
}

pub fn group_count(c: &Ctx) -> Vec<(SPerm, f64)> {
    let u = u_list();
    all_sperms().into_iter().map(|g| (g, max_over(c, |k| (cos_om(&eval(&u, g.apply(k))) - cos_om(&eval(&u, k))).abs()))).collect()
}

fn g_sym_group(c: &Ctx) -> Out {
    let gs = group_count(c);
    let n12 = gs.iter().filter(|(g, d)| g.in_g12() && *d <= 1e-13).count();
    let cnt = gs.iter().filter(|(_, d)| *d <= 1e-13).count();
    let names: Vec<String> = gs.iter().filter(|(g, d)| *d <= 1e-13 && !g.in_g12()).map(|(g, _)| g.name()).collect();
    let bad = if n12 < 12 || cnt < 12 { 1 } else { 0 };
    mk("G-SYM-GROUP", 48 * sym_modes().len(), bad, format!("G12 at the bar {} of 12; count at the bar {} of 48; beyond G12: {:?}", n12, cnt, names), "1e-13; count >= 12 and all of G12")
}

fn g_sym_cs(c: &Ctx) -> Out {
    let u = u_list();
    let cs = cs_list();
    let vt = v_half_turn([2, 1, 0]);
    let f0 = frame_list_p(ORD[0]);
    let r1 = max_over(c, |k| {
        let tk = perm_k([2, 1, 0], k);
        let f = eval(&f0, tk);
        let inner = m2mul(&m2mul(&f, &madj(&eval(&u, tk))), &madj(&f));
        mdist(&eval(&cs, k), &conj_by(&vt, &inner))
    });
    let r2 = max_over(c, |k| (cos_om(&eval(&cs, k)) - cos_om(&eval(&u, perm_k([2, 1, 0], k)))).abs());
    let r3 = max_over(c, |k| mdist(&eval(&cs, k), &eval(&u, neg3(k))));
    let bad = (r1 > 1e-13) as usize + (r2 > 1e-13) as usize;
    mk("G-SYM-CS", 2 * sym_modes().len(), bad, format!("S8 {:.2e}; |cos w_Cs(k) - cos w(tau k)| {:.2e}; max |C_s(U)(k) - U(-k)| {:.6} (printed)", r1, r2, r3), "1e-13")
}

fn g_sym_cpt(c: &Ctx) -> Out {
    let u = u_list();
    let r1 = max_over(c, |k| mdist(&conj_by(&theta_v(), &mconj(&eval(&u, k))), &eval(&u, k)));
    // the control: a random SU(2) field
    let mut rng = Rng(77);
    let mut ctl = 0.0f64;
    for _ in 0..10000 {
        let q = [rng.next() - 0.5, rng.next() - 0.5, rng.next() - 0.5, rng.next() - 0.5];
        let nq = (q.iter().map(|x| x * x).sum::<f64>()).sqrt();
        let m = mat_of_q([q[0] / nq, q[1] / nq, q[2] / nq, q[3] / nq]);
        ctl = ctl.max(mdist(&conj_by(&theta_v(), &mconj(&m)), &m));
    }
    // the driven beat at the ladder, and the hand reads
    let mut dr = 0.0f64;
    let (mut ss, mut vv, mut hh) = (0.0f64, 0.0f64, 0.0f64);
    let ms = sym_modes();
    let step = (ms.len() / 2000).max(1);
    for &lam in &[0.0125f64, 0.025, 0.05] {
        for a in 0..3 {
            for k in ms.iter().step_by(step) {
                let m = mat_of_q(beat_driven(*k, a, lam, Fault::NONE));
                dr = dr.max(mdist(&conj_by(&theta_v(), &mconj(&m)), &m));
                let o = omega_of(beat_driven(*k, a, lam, Fault::NONE));
                if o < 1e-6 || PI - o < 1e-6 {
                    continue;
                }
                let (sd, vs, hp, hm) = holon_closure::drift2::ramp::hand_read(*k, a, lam);
                ss = ss.max((sd + 1.0).abs());
                vv = vv.max(vs);
                hh = hh.max((hp - hm).abs());
            }
        }
    }
    let bad = (r1 > 1e-13) as usize + (ctl > 2.2e-16) as usize + (dr > 1e-13) as usize + (ss > 1e-12) as usize + (vv > 1e-9) as usize + (hh > 1e-9) as usize;
    mk("G-SYM-CPT", ms.len(), bad, format!("|Theta Pi[U] - U| {:.2e}; control {:.1e}; driven {:.2e}; |s+.s- + 1| {:.1e}, |v+ + v-| {:.1e}, helicity diff {:.1e}", r1, ctl, dr, ss, vv, hh), "1e-13; control 2.2e-16; 1e-12, 1e-9, 1e-9")
}

/// The rows of G-SYM-TABLE: name, the symbol as a function of `k`, antiunitary operator part.
pub struct Row {
    pub name: String,
    pub anti: bool,
    pub list: List,
    /// 0: `S(k) = L(k)`; 1: `Theta[L]`; 2: `Pi[L]`; 3: `Theta Pi [L]`
    pub how: u8,
}

pub fn eval_row(r: &Row, k: [f64; 3]) -> M2 {
    match r.how {
        0 => eval(&r.list, k),
        1 => theta_of(&eval(&r.list, neg3(k))),
        2 => eval(&r.list, neg3(k)),
        _ => theta_of(&eval(&r.list, k)),
    }
}

pub fn table_rows() -> Vec<Row> {
    let u = u_list();
    let mut v = vec![
        Row { name: "T".into(), anti: true, list: u.clone(), how: 1 },
        Row { name: "P".into(), anti: false, list: u.clone(), how: 2 },
        Row { name: "TP".into(), anti: true, list: u.clone(), how: 3 },
    ];
    for (cn, cl) in [("C_adj", cadj_list(&u)), ("C_s", cs_list())] {
        v.push(Row { name: cn.to_string(), anti: false, list: cl.clone(), how: 0 });
        v.push(Row { name: format!("T{}", cn), anti: true, list: cl.clone(), how: 1 });
        v.push(Row { name: format!("P{}", cn), anti: false, list: cl.clone(), how: 2 });
        v.push(Row { name: format!("TP{}", cn), anti: true, list: cl.clone(), how: 3 });
    }
    v.push(Row { name: "P_o".into(), anti: false, list: umm_list(), how: 0 });
    v.push(Row { name: "identity".into(), anti: false, list: u, how: 0 });
    v
}

pub struct RowRes {
    pub d_comm: f64,
    pub d_anti: f64,
    pub d_unit: f64,
    pub unit_name: String,
    pub d_spec12: f64,
    pub d_spec24: f64,
}

/// `min over Vset of max_k |S - V[U]|`, with early exit; returns the value and the minimiser.
pub fn d_unit<F: Fn([f64; 3]) -> M2 + Sync>(c: &Ctx, s: F, target: &List) -> (f64, String) {
    let ms = sym_modes();
    let mut best = f64::INFINITY;
    let mut name = String::new();
    for g in all_sperms() {
        let vg = spin_of(&g);
        for j in 0..15 {
            // a quick screen on the first 64 modes
            let mut m = 0.0f64;
            for k in ms.iter().take(64) {
                m = m.max(mdist(&s(*k), &vset_apply(&g, &vg, j, target, *k)));
                if m >= best {
                    break;
                }
            }
            if m >= best {
                continue;
            }
            let full = max_over(c, |k| mdist(&s(k), &vset_apply(&g, &vg, j, target, k)));
            if full < best {
                best = full;
                name = format!("V_{} recut {}", g.name(), j);
            }
        }
    }
    (best, name)
}

pub fn row_res(c: &Ctx, r: &Row) -> RowRes {
    let u = u_list();
    let ui = inv_list(&u);
    let (tc, ta) = if r.anti { (&ui, &u) } else { (&u, &ui) };
    let d_comm = max_over(c, |k| mdist(&eval_row(r, k), &eval(tc, k)));
    let d_anti = max_over(c, |k| mdist(&eval_row(r, k), &eval(ta, k)));
    let (d_unit, unit_name) = d_unit(c, |k| eval_row(r, k), &u);
    let gs = all_sperms();
    let g12: Vec<SPerm> = gs.iter().cloned().filter(|g| g.in_g12()).collect();
    let g24: Vec<SPerm> = gs.iter().cloned().filter(|g| g.in_g12() || g.is_named_mirror()).collect();
    let spec = |set: &Vec<SPerm>| max_over(c, |k| {
        let cs = cos_om(&eval_row(r, k));
        set.iter().map(|g| (cs - cos_om(&eval(&u, g.apply(k)))).abs()).fold(f64::INFINITY, f64::min)
    });
    RowRes { d_comm, d_anti, d_unit, unit_name, d_spec12: spec(&g12), d_spec24: spec(&g24) }
}

fn g_sym_table(c: &Ctx) -> Out {
    let rows = table_rows();
    let u = u_list();
    let pc = rows.iter().find(|r| r.name == "PC_adj").unwrap();
    let tp = rows.iter().find(|r| r.name == "TP").unwrap();
    let tc = rows.iter().find(|r| r.name == "TC_adj").unwrap();
    let a1 = max_over(c, |k| mdist(&eval_row(pc, k), &eval(&u, k)));
    let a2 = max_over(c, |k| mdist(&eval_row(tp, k), &eval_row(tc, k)));
    let bad = (a1 > 1e-13) as usize + (a2 > 1e-13) as usize;
    mk("G-SYM-TABLE", 2 * sym_modes().len(), bad, format!("|S(PC_adj) - U| {:.2e}; |S(TP) - S(TC_adj)| {:.2e} (the full table is printed by `sym`)", a1, a2), "1e-13")
}

// ------------------------------------------------------------------------------------------------------------------------------
// registry
// ------------------------------------------------------------------------------------------------------------------------------

/// Amendment 1 gates (sets `amend` and `sym`).
pub fn gates() -> Vec<G> {
    vec![
        G { name: "G-U2-SAME", set: "amend", run: g_u2_same },
        G { name: "G-REV-UNI", set: "amend", run: g_rev_uni },
        G { name: "G-REV-BULK", set: "amend", run: g_rev_bulk },
        G { name: "G-ECHO-EXACT", set: "amend", run: g_echo_exact },
        G { name: "G-ECHO-TOUCH", set: "amend", run: g_echo_touch },
        G { name: "G-ECHO-CONTROL", set: "amend", run: g_echo_control },
        G { name: "G-ECHO-ORDER", set: "amend", run: g_echo_order },
        G { name: "G-M0", set: "amend", run: g_m0 },
        G { name: "G-CORE-CLOSED", set: "amend", run: g_core_closed },
        G { name: "G-REV-BAND", set: "amend", run: g_rev_band },
        G { name: "G-A6-REV", set: "amend", run: g_a6_rev },
        G { name: "G-ECHO-KICK", set: "amend", run: g_echo_kick },
        G { name: "G-SYM-REL", set: "sym", run: g_sym_rel },
        G { name: "G-SYM-BAND", set: "sym", run: g_sym_band },
        G { name: "G-SYM-GROUP", set: "sym", run: g_sym_group },
        G { name: "G-SYM-CS", set: "sym", run: g_sym_cs },
        G { name: "G-SYM-CPT", set: "sym", run: g_sym_cpt },
        G { name: "G-SYM-TABLE", set: "sym", run: g_sym_table },
    ]
}

/// Amendment 1 plants 44 to 69.
pub fn plants() -> Vec<P> {
    let t: &[(u16, &str, &[&str])] = &[
        (44, "inverse-beat-forward-order", &["G-REV-BULK", "G-REV-UNI", "G-ECHO-EXACT"]),
        (45, "m-1-with-one-inverse", &["G-REV-BULK", "G-ECHO-EXACT"]),
        (46, "m0-with-two-inverses", &["G-M0", "G-REV-BULK"]),
        (47, "wall-as-periodic-wrap", &["G-REV-UNI"]),
        (48, "rotations-inverted-shifts-not", &["G-REV-BULK", "G-REV-UNI"]),
        (49, "inverse-with-forward-wall-rule", &["G-REV-UNI"]),
        (50, "e2-bound-3n", &["G-ECHO-TOUCH", "G-ECHO-EXACT"]),
        (51, "control-inside-slab", &["G-ECHO-CONTROL"]),
        (52, "kick-before-forward", &["G-ECHO-KICK"]),
        (53, "core-mask-short-right", &["G-M0", "G-ECHO-EXACT"]),
        (54, "right-margin-x1-minus-s", &["G-ECHO-TOUCH", "G-ECHO-EXACT"]),
        (55, "control-one-beat-slip", &["G-ECHO-CONTROL"]),
        (56, "u-m-order-swapped", &["G-REV-UNI", "G-U2-SAME"]),
        (57, "m3-two-slab-beats", &["G-U2-SAME"]),
        (58, "touch-at-wall-sites-only", &["G-ECHO-TOUCH"]),
        (59, "omega-window-offset", &["G-ECHO-ORDER"]),
        (60, "inside-band-plus", &["G-REV-BAND"]),
        (61, "kick-half-angle", &["G-ECHO-KICK"]),
        (62, "kick-one-component", &["G-ECHO-KICK"]),
        (63, "frozen-inverse-without-wall", &["G-CORE-CLOSED", "G-M0"]),
        (64, "theta-sigma-x", &["G-SYM-REL", "G-SYM-CPT"]),
        (65, "turn-order-sizes-kept", &["G-SYM-REL"]),
        (66, "c-adj-rotations-only", &["G-SYM-REL", "G-SYM-TABLE"]),
        (67, "t-as-c-adj", &["G-SYM-REL", "G-SYM-BAND"]),
        (68, "triple-product-reversed", &["G-SYM-BAND"]),
        (69, "frame-not-palindrome", &["G-SYM-REL"]),
    ];
    t.iter().map(|&(n, name, gates)| P { n, name, gates }).collect()
}

/// For the reads: the S2T inside spectrum of the stake's packet run (pair `pi`, `a`), R-OPP.
pub fn r_opp(c: &Ctx, pi: usize, a: usize) -> (f64, Vec<(f64, f64)>, Vec<(f64, f64)>) {
    let k0 = c.pats[pi].k;
    let va = omega_grad(k0).1[a] / 3.0;
    let dir: i32 = if va >= 0.0 { 1 } else { -1 };
    let v_out = va.abs();
    let modes = slab_modes(WallArm::S2T, 0.0, k0, a);
    let v_in = modes.first().map(|m| m.1.abs()).unwrap_or(v_out);
    let start_c = if dir > 0 { 600.0 } else { (800 + 1440) as f64 - 600.0 };
    let t1 = ((200.0 / v_out + 200.0 / v_in) / 3.0).ceil().max(1.0) as usize;
    let mut e = packet_el(k0, a, 2.0 * start_c);
    let ops = tick_ops(2);
    for _ in 0..t1 {
        e.ops(&ops);
    }
    let sx = 1.0 / (2.0 * SIGMA_K);
    let cen = centre_of(&e, X0, X1);
    let sp = band_spectrum(&e.u, &e.d, a, pair_kh(k0, a), X0, X1, cen, sx);
    let tot: f64 = sp.iter().map(|x| x.1 + x.2).sum();
    let roots = e4_roots(k0, a, 2);
    let opp: Vec<(f64, f64)> = roots.iter().filter(|r| r.band < 0).map(|r| (r.k, band_at(&sp, r.k, 8.0 * SIGMA_K, false) / tot)).collect();
    let same: Vec<(f64, f64)> = roots.iter().filter(|r| r.band > 0).map(|r| (r.k, band_at(&sp, r.k, 8.0 * SIGMA_K, true) / tot)).collect();
    (tot, opp, same)
}
