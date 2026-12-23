//! S5r's scripts on the referee's [`Mirror`] (`engine/kernel/SPEC_S5.md` Amendment 18 item 4): `fence5r`,
//! `free5`, `floor5` and `rescue5`, with the referee's readings of item 6.
//!
//! `examples/pin5r.rs` writes their values to `kernel/pins5r.json`; `tests/kernel5r_ref.rs` runs the same
//! scripts. The rule itself (the selector, the framed step under rules 1 and 2, the pair's kind, the bound `B`)
//! is in `water5`.

use crate::nucleus3::fnv_bytes;
use crate::water5::*;
use crate::water5b::{mean_z, probe_row};
use holon_render::tip3p::K_B;

/// The frames of `free5`, `floor5` and `rescue5`, and the single steps that end `rescue5`.
pub const FRAMES5R: usize = 512;
pub const WINDOW5R: usize = 64;

/// Site 0 of every molecule.
fn site0(m: &Mirror) -> Vec<[f64; 3]> {
    (0..m.m_n() as usize).map(|i| m.r5()[3 * i]).collect()
}

fn dist2(a: [f64; 3], b: [f64; 3]) -> f64 {
    let (dx, dy, dz) = (a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    ((dx * dx) + (dy * dy)) + (dz * dz)
}

// ------------------------------------------------------------------ fence5r

/// After each call of `fence5r` that returns: `fence5`'s record, with `m_rule` and `m_work`.
#[derive(Clone, Debug)]
pub struct FenceRRec {
    pub rec: FenceRec,
    pub rule: i32,
    pub work: f64,
}

/// `fence5r(k)`.
#[derive(Clone, Debug)]
pub struct Fence5r {
    pub k: i32,
    /// `m_set_rule(k)` after `m_init(2, 0)`, and `m_set_rule(0)` after the first `m_set_frame`.
    pub set_ret: i32,
    pub refused_ret: i32,
    pub recs: Vec<FenceRRec>,
    pub ledger: Vec<u8>,
    pub f5: u64,
    /// `m_work` after the last call, and `B` (Amendment 18 item 6).
    pub work: f64,
    pub bound: f64,
    pub rescue: Rescue,
    pub report: Report,
}

/// `fence5r(k)`: `fence5`'s calls with `m_set_rule(k)` after `m_init(2, 0)` and a refused `m_set_rule(0)` after
/// the first `m_set_frame`.
pub fn run_fence5r(t: &Table5, k: i32) -> Fence5r {
    let mut m = Mirror::new(t);
    let mut recs = Vec::with_capacity(9);
    let rr = |m: &Mirror, ret: i32| FenceRRec { rec: fence_rec(m, ret), rule: m.m_rule(), work: m.m_work() };
    m.m_boot();
    for (scene, fnv) in [(4, 0u64), (1, t.fnv1() ^ 1), (2, 0)] {
        let r = m.m_init(scene, fnv);
        recs.push(rr(&m, r));
    }
    let set_ret = m.m_set_rule(k);
    m.m_set_frame(7.2, 9.0, 0.0, 0.2);
    let refused_ret = m.m_set_rule(0);
    let r = m.m_frame(1);
    recs.push(rr(&m, r));
    m.m_set_frame(7.2, 9.0, 0.0, 1.9);
    let r = m.m_frame(2);
    recs.push(rr(&m, r));
    let r = m.m_frame(1);
    recs.push(rr(&m, r));
    m.m_set_frame(7.2, 18.3, 0.0, 1.0);
    let r = m.m_frame(1);
    recs.push(rr(&m, r));
    m.m_set_frame(7.2, 9.0, 0.0, 1.9);
    let r = m.m_frame(1);
    recs.push(rr(&m, r));
    m.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
    let r = m.m_frame(1);
    recs.push(rr(&m, r));
    let bound = m.rescue_close();
    Fence5r { k, set_ret, refused_ret, recs, ledger: m.ledger_bytes(), f5: m.f5_digest(), work: m.m_work(), bound, rescue: m.rescue().clone(), report: m.report().clone() }
}

// ------------------------------------------------------------------ free5 and floor5

/// `free5`, and `floor5` when `nudged`.
#[derive(Clone, Debug)]
pub struct Free5 {
    pub nudged: bool,
    /// The state digest after every frame.
    pub states: Vec<u64>,
    /// Site 0 of every molecule at the start (index 0) and after every frame.
    pub o: Vec<Vec<[f64; 3]>>,
    /// `epot + ekin` at the start and after every frame: the true energy, nothing being held out.
    pub energy: Vec<f64>,
    /// `ekin` after every frame, and the degrees of freedom (reported; not pinned).
    pub kin: Vec<f64>,
    pub dof: i32,
    pub wander: f64,
    pub ekin: f64,
    pub epot: f64,
    pub report: Report,
}

/// `free5`: `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 512 × `m_frame(1)`. `floor5`: the same with
/// `1.0e-10` added to site 0's `x` after `m_set_bath`.
pub fn run_free5(t: &Table5, nudged: bool) -> Free5 {
    let mut u = Mirror::new(t);
    u.m_boot();
    u.m_init(1, t.fnv1());
    u.m_set_bath(0, 300.0, 0.5);
    if nudged {
        u.nudge(0, 0, 1.0e-10);
    }
    let mut states = Vec::with_capacity(FRAMES5R);
    let mut o = Vec::with_capacity(FRAMES5R + 1);
    let mut energy = Vec::with_capacity(FRAMES5R + 1);
    let mut kin = Vec::with_capacity(FRAMES5R);
    o.push(site0(&u));
    energy.push(u.m_e_pot() + u.m_e_kin());
    for _ in 0..FRAMES5R {
        u.m_frame(1);
        states.push(u.m_state_digest());
        o.push(site0(&u));
        energy.push(u.m_e_pot() + u.m_e_kin());
        kin.push(u.m_e_kin());
    }
    Free5 { nudged, states, o, energy, kin, dof: u.m_dof(), wander: u.m_wander(), ekin: u.m_e_kin(), epot: u.m_e_pot(), report: u.report().clone() }
}

/// `ratio0(H)` of Amendment 18 item 4 for `H = 1..=512`: `floor5` against `free5` over the molecules `s`, in
/// `horizon5`'s order.
pub fn ratio0(free: &Free5, floor: &Free5, s: &[usize]) -> Vec<f64> {
    let count = s.len() as f64;
    let mut out = Vec::with_capacity(FRAMES5R);
    for h in 1..=FRAMES5R {
        let (mut a, mut b) = (0.0f64, 0.0f64);
        for &i in s {
            a = a + dist2(floor.o[h][i], free.o[h][i]);
            b = b + dist2(free.o[h][i], free.o[0][i]);
        }
        out.push((a / count).sqrt() / (b / count).sqrt());
    }
    out
}

// ------------------------------------------------------------------ rescue5

/// After a frame of `rescue5`.
#[derive(Clone, Copy, Debug)]
pub struct RFrame {
    pub state: u64,
    /// The rows drained after the frame: their count and the FNV-1a of their bytes.
    pub rows: i32,
    pub rows_fnv: u64,
    pub work: f64,
    pub wander: f64,
    pub fine: i64,
    pub skip: i64,
    pub transitions: i64,
    pub refusals: i32,
    pub across: i32,
    pub live: i32,
    pub maxdeg: i32,
    pub marks: u64,
    pub count: i32,
    pub fu: f64,
    pub uu: f64,
    pub ratio: f64,
    // the referee's readings (Amendment 18 item 6)
    pub true_e: f64,
    pub coarse: usize,
    pub cc: f64,
    pub cf: f64,
    pub ff: f64,
    pub kf: f64,
    pub df: i32,
    pub k_true: f64,
    pub inside: usize,
}

/// `rescue5(k, p)`.
#[derive(Clone, Debug)]
pub struct Rescue5 {
    pub k: i32,
    pub p: i32,
    pub set_ret: i32,
    pub cz: f64,
    pub centre: [f64; 2],
    pub half: f64,
    /// The molecules with every site inside the box at the start.
    pub s: Vec<usize>,
    /// The true energy at the start.
    pub true0: f64,
    pub frames: Vec<RFrame>,
    /// The frame in which the run halts (a cell conversion outside its domain), if it does; nothing after
    /// `frames` is then read.
    pub halt: Option<usize>,
    /// The coarse molecules before the first of the 64 single steps; after each of them the state digest and
    /// `m_transitions`; the rows drained after them.
    pub window_coarse: usize,
    pub window: Vec<(u64, i64)>,
    pub window_rows: i32,
    pub window_fnv: u64,
    /// After the frame is opened and one step taken: the state digest, the coarse molecules, the rows drained.
    pub last_state: u64,
    pub last_coarse: usize,
    pub last_rows: i32,
    pub last_fnv: u64,
    /// `m_work` after the last step, the left-to-right sum of every drained row's quantity, and `B`.
    pub work: f64,
    pub work_sum: f64,
    pub bound: f64,
    pub true_end: f64,
    pub energy_end: f64,
    pub dof: i32,
    pub rescue: Rescue,
    pub report: Report,
}

fn drain(m: &mut Mirror, work_sum: &mut f64) -> (i32, u64) {
    let rows = m.ledger_bytes();
    let k = m.m_drain();
    for row in rows.chunks(32) {
        *work_sum = *work_sum + f64::from_le_bytes(row[16..24].try_into().unwrap());
    }
    (k, fnv_bytes(&rows))
}

/// `rescue5(k, p)` (Amendment 18 item 4), read against `free`.
pub fn run_rescue5(t: &Table5, k: i32, p: i32, free: &Free5) -> Rescue5 {
    let mut f = Mirror::new(t);
    f.m_boot();
    f.m_init(1, t.fnv1());
    let set_ret = f.m_set_rule(k);
    let side = f.m_side();
    let cz = mean_z(&f);
    let centre = if p == 1 { [0.5 * side, 0.5 * side] } else { [0.25 * side, 0.75 * side] };
    let half = 0.25 * side;
    f.m_set_frame(centre[0], centre[1], cz, half);
    f.allow_halt();
    let n = f.m_n() as usize;
    let mut s = Vec::new();
    for i in 0..n {
        let mut inside = 0;
        for q in 0..3 {
            let pt = f.r5()[3 * i + q];
            if f.m_in(pt) {
                inside += 1;
            }
        }
        if inside == 3 {
            s.push(i);
        }
    }
    let count = s.len() as f64;
    let true0 = f.true5();
    let mut frames = Vec::with_capacity(FRAMES5R);
    let mut work_sum = 0.0f64;
    let mut halt = None;
    for h in 1..=FRAMES5R {
        f.m_frame(1);
        if f.halted() {
            halt = Some(h);
            break;
        }
        let (rows, rows_fnv) = drain(&mut f, &mut work_sum);
        let of = site0(&f);
        let (mut a, mut b) = (0.0f64, 0.0f64);
        for &i in &s {
            a = a + dist2(of[i], free.o[h][i]);
            b = b + dist2(free.o[h][i], free.o[0][i]);
        }
        let (fu, uu) = ((a / count).sqrt(), (b / count).sqrt());
        let pr = probe_row(&mut f, h);
        let (kf, df) = f.fine_kin();
        frames.push(RFrame {
            state: f.m_state_digest(),
            rows,
            rows_fnv,
            work: f.m_work(),
            wander: f.m_wander(),
            fine: f.m_fine(),
            skip: f.m_skip(),
            transitions: f.m_transitions(),
            refusals: f.m_refusals(),
            across: f.m_across(),
            live: f.m_live(),
            maxdeg: f.m_maxdeg(),
            marks: f.m_marks_digest(),
            count: f.mark_count(),
            fu,
            uu,
            ratio: fu / uu,
            true_e: f.true5(),
            coarse: pr.coarse,
            cc: pr.cc,
            cf: pr.cf,
            ff: pr.ff,
            kf,
            df,
            k_true: f.k_true(),
            inside: f.inside_count(),
        });
    }
    let dof = f.m_dof();
    if halt.is_some() {
        return Rescue5 {
            k, p, set_ret, cz, centre, half, s, true0, frames, halt,
            window_coarse: 0, window: Vec::new(), window_rows: 0, window_fnv: 0,
            last_state: 0, last_coarse: 0, last_rows: 0, last_fnv: 0,
            work: f.m_work(), work_sum, bound: f64::NAN, true_end: f64::NAN, energy_end: f64::NAN, dof,
            rescue: f.rescue().clone(), report: f.report().clone(),
        };
    }
    let coarse_now = |m: &Mirror| (0..n).filter(|&i| m.m_coarse(i) != 0).count();
    let window_coarse = coarse_now(&f);
    let mut window = Vec::with_capacity(WINDOW5R);
    for _ in 0..WINDOW5R {
        f.m_advance(1);
        window.push((f.m_state_digest(), f.m_transitions()));
    }
    let (window_rows, window_fnv) = drain(&mut f, &mut work_sum);
    f.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
    f.m_advance(1);
    let (last_rows, last_fnv) = drain(&mut f, &mut work_sum);
    let last_coarse = coarse_now(&f);
    let bound = f.rescue_close();
    Rescue5 {
        k, p, set_ret, cz, centre, half, s, true0, frames, halt,
        window_coarse, window, window_rows, window_fnv,
        last_state: f.m_state_digest(), last_coarse, last_rows, last_fnv,
        work: f.m_work(), work_sum, bound, true_end: f.true5(), energy_end: f.m_e_pot() + f.m_e_kin(), dof,
        rescue: f.rescue().clone(), report: f.report().clone(),
    }
}

/// The readings of R5 that are means over frames 17 to 512 (Amendment 18 item 6): the fine molecules'
/// temperature, the temperature of the true kinetic energy, the molecules wholly inside the box; and the
/// smallest oxygen-oxygen distances of the three classes over all frames.
#[derive(Clone, Copy, Debug)]
pub struct Means5r {
    pub t_fine: f64,
    pub t_true: f64,
    pub inside: f64,
    pub cc: f64,
    pub cf: f64,
    pub ff: f64,
}

/// The unframed run's temperature over frames 17 to 512, in `means5r`'s form for the true kinetic energy.
pub fn temp5r(u: &Free5) -> f64 {
    let (mut tt, mut count) = (0.0f64, 0.0f64);
    for (h, &k) in u.kin.iter().enumerate() {
        if h + 1 < 17 {
            continue;
        }
        tt = tt + ((2.0 * k) / (K_B * (u.dof as f64)));
        count = count + 1.0;
    }
    tt / count
}

pub fn means5r(r: &Rescue5) -> Means5r {
    let (mut kf, mut df, mut tt, mut ins, mut count) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let (mut cc, mut cf, mut ff) = (f64::INFINITY, f64::INFINITY, f64::INFINITY);
    for (h, fr) in r.frames.iter().enumerate() {
        cc = cc.min(fr.cc);
        cf = cf.min(fr.cf);
        ff = ff.min(fr.ff);
        if h + 1 < 17 {
            continue;
        }
        kf = kf + fr.kf;
        df = df + (fr.df as f64);
        tt = tt + ((2.0 * fr.k_true) / (K_B * (r.dof as f64)));
        ins = ins + (fr.inside as f64);
        count = count + 1.0;
    }
    Means5r { t_fine: (2.0 * kf) / (K_B * df), t_true: tt / count, inside: ins / count, cc, cf, ff }
}
