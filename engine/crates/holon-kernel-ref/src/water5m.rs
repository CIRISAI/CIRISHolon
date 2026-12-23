//! S5m's scripts on the referee's [`Mirror`] (`engine/kernel/SPEC_S5.md` Amendment 21 item 6, as Amendment 22
//! completes it): `fence5m`, `lone5`, `refuse6`, `free6`, `floor6`, and the framed runs `rest5(p)`, `mesh6(p)`,
//! `walk6` and `far6(p)`, with the referee's readings of item 8.
//!
//! `examples/pin5m.rs` writes their values to `kernel/pins5m.json`; `tests/kernel5m_ref.rs` runs the same
//! scripts. Rule 3, the guard and scene 6 themselves are in `water5`.

use crate::nucleus3::fnv_bytes;
use crate::water5::*;
use crate::water5b::{mean_z, probe_row};
use crate::water5r::{Free5, RFrame, FRAMES5R, WINDOW5R};
use holon_render::tip3p::{ACCEL, K_B};

/// `lone5`'s guard, in Å.
pub const GUARD_LONE: f64 = 1.0;
/// `far6`: the far set is taken and moved after this frame, by this much in `x`.
pub const FAR_AFTER: usize = 16;
pub const FAR_LIFT: f64 = 0.25;
/// The far mass of L0's read (Amendment 21 item 8): the molecules of a cube of water 1 km across, times
/// water's mass in amu.
pub const MFAR_CUBE: f64 = 3.34e37 * 18.0154;

fn site0(m: &Mirror) -> Vec<[f64; 3]> {
    (0..m.m_n() as usize).map(|i| m.r5()[3 * i]).collect()
}

fn dist2(a: [f64; 3], b: [f64; 3]) -> f64 {
    let (dx, dy, dz) = (a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    ((dx * dx) + (dy * dy)) + (dz * dz)
}

/// The f64 mean of every molecule's oxygen `z`, left to right, divided by the count (scene 6's `cz`).
pub fn mean_z_all(m: &Mirror) -> f64 {
    let r = m.r5();
    let n = m.m_n() as usize;
    let mut cz = 0.0f64;
    for i in 0..n {
        cz = cz + r[3 * i][2];
    }
    cz / (n as f64)
}

/// FNV-1a over `R5` and then `V5` of the molecules that `far` does not hold, ascending: `m_state_digest`'s form
/// on those molecules.
pub fn outside_digest(m: &Mirror, far: &[bool]) -> u64 {
    let n = m.m_n() as usize;
    let mut b = Vec::with_capacity(144 * n);
    for reg in [m.r5(), m.v5()] {
        for i in 0..n {
            if far[i] {
                continue;
            }
            for k in 0..m.nsites_of(i) {
                for c in 0..3 {
                    b.extend_from_slice(&reg[3 * i + k][c].to_le_bytes());
                }
            }
        }
    }
    fnv_bytes(&b)
}

// ------------------------------------------------------------------ fence5m and lone5

/// After each call of `fence5m` or `lone5` that returns: `fence5`'s record, with `m_rule`, `m_work`, the three
/// `m_ground` and `m_guard`.
#[derive(Clone, Debug)]
pub struct FenceMRec {
    pub rec: FenceRec,
    pub rule: i32,
    pub work: f64,
    pub ground: [f64; 3],
    pub guard: f64,
}

/// `fence5m` or `lone5`.
#[derive(Clone, Debug)]
pub struct Fence5m {
    /// `m_set_rule(3)`'s return; for `lone5`, `m_set_guard`'s before the rule (−1) and after it (0).
    pub set_ret: i32,
    pub guard_refused: i32,
    pub guard_ret: i32,
    pub recs: Vec<FenceMRec>,
    pub ledger: Vec<u8>,
    pub f5: u64,
    pub work: f64,
    pub bound: f64,
    pub rescue: Rescue,
    pub mesh: MeshRead,
    pub report: Report,
}

fn fm_rec(m: &Mirror, ret: i32) -> FenceMRec {
    FenceMRec { rec: fence_rec(m, ret), rule: m.m_rule(), work: m.m_work(), ground: [m.m_ground(0), m.m_ground(1), m.m_ground(2)], guard: m.m_guard() }
}

fn mirror(t: &Table5, mesh: bool) -> Mirror {
    if mesh {
        Mirror::new_mesh(t)
    } else {
        Mirror::new(t)
    }
}

/// `fence5m`: `fence5`'s calls with `m_set_rule(3)` after `m_init(2, 0)`.
pub fn run_fence5m(t: &Table5, mesh: bool) -> Fence5m {
    let mut m = mirror(t, mesh);
    let mut recs = Vec::with_capacity(9);
    m.m_boot();
    for (scene, fnv) in [(4, 0u64), (1, t.fnv1() ^ 1), (2, 0)] {
        let r = m.m_init(scene, fnv);
        recs.push(fm_rec(&m, r));
    }
    let set_ret = m.m_set_rule(3);
    for (y, half, frames) in [(9.0, 0.2, &[1][..]), (9.0, 1.9, &[2, 1][..]), (18.3, 1.0, &[1][..]), (9.0, 1.9, &[1][..])] {
        m.m_set_frame(7.2, y, 0.0, half);
        for &nf in frames {
            let r = m.m_frame(nf);
            recs.push(fm_rec(&m, r));
        }
    }
    m.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
    let r = m.m_frame(1);
    recs.push(fm_rec(&m, r));
    let bound = m.rescue_close();
    Fence5m { set_ret, guard_refused: 0, guard_ret: 0, recs, ledger: m.ledger_bytes(), f5: m.f5_digest(), work: m.m_work(), bound, rescue: m.rescue().clone(), mesh: m.mesh_read().clone(), report: m.report().clone() }
}

/// `lone5`: scene 2 under rule 3 with a guard of 1.0 Å, the box at four places and then opened.
pub fn run_lone5(t: &Table5, mesh: bool) -> Fence5m {
    let mut m = mirror(t, mesh);
    let mut recs = Vec::with_capacity(6);
    m.m_boot();
    let r = m.m_init(2, 0);
    recs.push(fm_rec(&m, r));
    let guard_refused = m.m_set_guard(GUARD_LONE);
    let set_ret = m.m_set_rule(3);
    let guard_ret = m.m_set_guard(GUARD_LONE);
    for (y, half) in [(9.0, 3.0), (9.0, 1.5), (18.3, 1.0), (9.0, 5.0)] {
        m.m_set_frame(7.2, y, 0.0, half);
        let r = m.m_frame(1);
        recs.push(fm_rec(&m, r));
    }
    m.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
    let r = m.m_frame(1);
    recs.push(fm_rec(&m, r));
    let bound = m.rescue_close();
    Fence5m { set_ret, guard_refused, guard_ret, recs, ledger: m.ledger_bytes(), f5: m.f5_digest(), work: m.m_work(), bound, rescue: m.rescue().clone(), mesh: m.mesh_read().clone(), report: m.report().clone() }
}

// ------------------------------------------------------------------ refuse6

/// `refuse6` (Amendment 22): `m_boot`; `m_init_m(1, fnv1)`; `m_init_m(6, fnv1 ^ 1)`; `m_init_m(6, fnv1)`. After
/// each: the return, `m_n` and `m_init_refusals`.
pub fn run_refuse6(t: &Table5, mesh: bool) -> Vec<(i32, i32, i32)> {
    let mut m = mirror(t, mesh);
    m.m_boot();
    let mut out = Vec::with_capacity(3);
    for (scene, fnv) in [(1, t.fnv1()), (6, t.fnv1() ^ 1), (6, t.fnv1())] {
        let r = m.m_init_m(scene, fnv);
        out.push((r, m.m_n(), m.m_init_refusals()));
    }
    out
}

// ------------------------------------------------------------------ free6 and floor6

/// `free6`, and `floor6` when `nudged`: `free5` and `floor5` with `m_init_m(6, fnv1)` in place of `m_init`, on the
/// mesh module.
pub fn run_free6(t: &Table5, nudged: bool) -> (i32, Free5) {
    let mut u = Mirror::new_mesh(t);
    u.m_boot();
    let ret = u.m_init_m(6, t.fnv1());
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
    (ret, Free5 { nudged, states, o, energy, kin, dof: u.m_dof(), wander: u.m_wander(), ekin: u.m_e_kin(), epot: u.m_e_pot(), report: u.report().clone() })
}

// ------------------------------------------------------------------ the framed runs

/// Which framed run.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct MeshCfg {
    /// Scene 1 (`rest5`) or 6.
    pub scene: i32,
    /// The mesh module's `Mirror` (scene 6 needs it).
    pub mesh: bool,
    pub rule: i32,
    /// One cell edge of scene 6, `side5 / 9.0`, as the guard.
    pub guard: bool,
    pub p: i32,
    /// `walk6`: the box moves one slab side in `+x` over the 512 frames.
    pub walk: bool,
    /// `mesh6` and `far6` take the far set after frame 16; `far6` moves it.
    pub far_set: bool,
    pub lift: bool,
    /// The referee's far mass (L0 only; 0.0 in every pinned script).
    pub mfar: f64,
}

impl MeshCfg {
    /// `rest5(p)` on S5's module or the mesh module.
    pub fn rest5(p: i32, mesh: bool) -> MeshCfg {
        MeshCfg { scene: 1, mesh, rule: 3, guard: false, p, walk: false, far_set: false, lift: false, mfar: 0.0 }
    }
    pub fn mesh6(p: i32) -> MeshCfg {
        MeshCfg { scene: 6, mesh: true, rule: 3, guard: true, p, walk: false, far_set: true, lift: false, mfar: 0.0 }
    }
    pub fn walk6() -> MeshCfg {
        MeshCfg { scene: 6, mesh: true, rule: 3, guard: true, p: 1, walk: true, far_set: false, lift: false, mfar: 0.0 }
    }
    pub fn far6(p: i32) -> MeshCfg {
        MeshCfg { scene: 6, mesh: true, rule: 3, guard: true, p, walk: false, far_set: true, lift: true, mfar: 0.0 }
    }
    pub fn name(&self) -> String {
        match (self.scene, self.walk, self.lift) {
            (1, _, _) => format!("rest5({})", self.p),
            (_, true, _) => "walk6".to_string(),
            (_, _, true) => format!("far6({})", self.p),
            _ => format!("mesh6({})", self.p),
        }
    }
}

/// After a frame: `rescue5`'s record, the three `m_ground`, the digest of the molecules outside the far set
/// (0 before the set is taken), and the referee's counts.
#[derive(Clone, Copy, Debug)]
pub struct MFrame {
    pub base: RFrame,
    pub ground: [f64; 3],
    pub outside: u64,
    /// The fine molecules, and the coarse molecules with a pair evaluated at the last pass.
    pub fine_n: usize,
    pub touched: usize,
}

/// After a single step of the window, or after the last step.
#[derive(Clone, Copy, Debug)]
pub struct MStep {
    pub state: u64,
    pub transitions: i64,
    pub outside: u64,
    pub work: f64,
    pub fine: i64,
    pub ground: [f64; 3],
}

/// A framed run of S5m.
#[derive(Clone, Debug)]
pub struct Mesh5 {
    pub cfg: MeshCfg,
    pub init_ret: i32,
    pub set_ret: i32,
    pub guard_ret: i32,
    pub guard: f64,
    pub cz: f64,
    pub centre: [f64; 2],
    pub half: f64,
    /// The molecules with every site inside the box at the start.
    pub s: Vec<usize>,
    pub true0: f64,
    pub frames: Vec<MFrame>,
    pub halt: Option<usize>,
    /// The far set: its threshold, its count and FNV-1a over its indices as little-endian i32 (0, 0, 0 where no
    /// set is taken).
    pub far_reach: f64,
    pub far_count: usize,
    pub far_fnv: u64,
    pub window_coarse: usize,
    pub window: Vec<MStep>,
    pub window_rows: i32,
    pub window_fnv: u64,
    pub last: MStep,
    pub last_coarse: usize,
    pub last_rows: i32,
    pub last_fnv: u64,
    pub work: f64,
    pub work_sum: f64,
    pub bound: f64,
    pub true_end: f64,
    pub energy_end: f64,
    pub dof: i32,
    pub rescue: Rescue,
    pub mesh: MeshRead,
    pub report: Report,
    /// The referee's readings beside R5's (Amendment 21 item 8): the molecules fine after some frame from the
    /// fourth on; the largest change of `Σ mass·V5 + ACCEL·jg5` on each axis over the frames; the far mass's
    /// speed at the end (L0's read).
    pub ever_fine: usize,
    pub dp_max: [f64; 3],
    pub vfar: [f64; 3],
}

fn step_rec(f: &Mirror, far: &Option<Vec<bool>>) -> MStep {
    MStep {
        state: f.m_state_digest(),
        transitions: f.m_transitions(),
        outside: far.as_ref().map(|m| outside_digest(f, m)).unwrap_or(0),
        work: f.m_work(),
        fine: f.m_fine(),
        ground: [f.m_ground(0), f.m_ground(1), f.m_ground(2)],
    }
}

fn drain(m: &mut Mirror, work_sum: &mut f64) -> (i32, u64) {
    let rows = m.ledger_bytes();
    let k = m.m_drain();
    for row in rows.chunks(32) {
        *work_sum = *work_sum + f64::from_le_bytes(row[16..24].try_into().unwrap());
    }
    (k, fnv_bytes(&rows))
}

/// A framed run, read against the unframed run `free` of the same scene.
pub fn run_mesh(t: &Table5, c: &MeshCfg, free: &Free5) -> Mesh5 {
    let mut f = mirror(t, c.mesh);
    f.m_boot();
    let init_ret = if c.scene == 6 { f.m_init_m(6, t.fnv1()) } else { f.m_init(1, t.fnv1()) };
    assert_eq!(init_ret, 1, "{}: the scene is refused", c.name());
    let set_ret = f.m_set_rule(c.rule);
    if c.mfar != 0.0 {
        f.set_far_mass(c.mfar);
    }
    let side = f.m_side();
    let guard_ret = if c.guard { f.m_set_guard(side / 9.0) } else { 0 };
    // the slab's side and the box: scene 6 is nine slabs and the box stands in the middle one
    let (s1, cz) = if c.scene == 6 { (side / 3.0, mean_z_all(&f)) } else { (side, mean_z(&f)) };
    let centre = match (c.scene, c.p) {
        (6, 1) => [1.5 * s1, 1.5 * s1],
        (6, _) => [1.25 * s1, 1.75 * s1],
        (_, 1) => [0.5 * s1, 0.5 * s1],
        _ => [0.25 * s1, 0.75 * s1],
    };
    let half = 0.25 * s1;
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
    let q0 = f.momentum_now();
    let mut frames = Vec::with_capacity(FRAMES5R);
    let mut work_sum = 0.0f64;
    let mut halt = None;
    let mut far: Option<Vec<bool>> = None;
    let mut far_list: Vec<usize> = Vec::new();
    let mut far_x: Vec<f64> = Vec::new();
    let far_reach = if c.far_set { (0.25 * s1) + (2.0 * (side / 9.0)) + f.m_r_mol() } else { 0.0 };
    let mut ever = vec![false; n];
    let mut dp_max = [0.0f64; 3];
    for h in 1..=FRAMES5R {
        if c.walk {
            let x = centre[0] + (((h - 1) as f64) * (s1 / 512.0));
            f.m_set_frame(x, centre[1], cz, half);
        }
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
        let ground = [f.m_ground(0), f.m_ground(1), f.m_ground(2)];
        let (mut fine_n, mut touched) = (0usize, 0usize);
        for i in 0..n {
            if f.m_coarse(i) == 0 {
                fine_n += 1;
                if h >= 4 {
                    ever[i] = true;
                }
            } else if f.m_deg(i) > 0 {
                touched += 1;
            }
        }
        let q = f.momentum_now();
        for ax in 0..3 {
            let d = ((q[ax] + (ACCEL * ground[ax])) + (c.mfar * f.vfar()[ax])) - q0[ax];
            dp_max[ax] = dp_max[ax].max(d.abs());
        }
        frames.push(MFrame {
            base: RFrame {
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
            },
            ground,
            outside: far.as_ref().map(|m| outside_digest(&f, m)).unwrap_or(0),
            fine_n,
            touched,
        });
        if h == FAR_AFTER {
            // the reach is read from here on (Amendment 22): the hand-over of step 1 evaluates every pair it
            // sends out
            f.reach_reset();
            if c.far_set {
                far_list = f.far_set(centre[0], centre[1], far_reach);
                let mut mask = vec![false; n];
                for &i in &far_list {
                    mask[i] = true;
                }
                far = Some(mask);
                if c.lift {
                    far_x = f.far_x(&far_list);
                    f.lift_far(&far_list, FAR_LIFT);
                }
            }
        }
    }
    let dof = f.m_dof();
    let far_count = far_list.len();
    let far_fnv = {
        let mut b = Vec::with_capacity(4 * far_count);
        for &i in &far_list {
            b.extend_from_slice(&(i as i32).to_le_bytes());
        }
        if c.far_set {
            fnv_bytes(&b)
        } else {
            0
        }
    };
    let ever_fine = ever.iter().filter(|&&x| x).count();
    let blank = MStep { state: 0, transitions: 0, outside: 0, work: 0.0, fine: 0, ground: [0.0; 3] };
    if halt.is_some() {
        return Mesh5 {
            cfg: *c, init_ret, set_ret, guard_ret, guard: f.m_guard(), cz, centre, half, s, true0, frames, halt,
            far_reach, far_count, far_fnv,
            window_coarse: 0, window: Vec::new(), window_rows: 0, window_fnv: 0,
            last: blank, last_coarse: 0, last_rows: 0, last_fnv: 0,
            work: f.m_work(), work_sum, bound: f64::NAN, true_end: f64::NAN, energy_end: f64::NAN, dof,
            rescue: f.rescue().clone(), mesh: f.mesh_read().clone(), report: f.report().clone(),
            ever_fine, dp_max, vfar: f.vfar(),
        };
    }
    let coarse_now = |m: &Mirror| (0..n).filter(|&i| m.m_coarse(i) != 0).count();
    let window_coarse = coarse_now(&f);
    let mut window = Vec::with_capacity(WINDOW5R);
    for _ in 0..WINDOW5R {
        f.m_advance(1);
        window.push(step_rec(&f, &far));
    }
    let (window_rows, window_fnv) = drain(&mut f, &mut work_sum);
    let mesh = f.mesh_read().clone();
    let guard = f.m_guard();
    if c.lift {
        // Amendment 22: the far set's sites take back the bytes they held before the move
        f.set_far_x(&far_list, &far_x);
    }
    f.m_set_frame(0.0, 0.0, 0.0, f64::INFINITY);
    f.m_advance(1);
    let (last_rows, last_fnv) = drain(&mut f, &mut work_sum);
    let last_coarse = coarse_now(&f);
    let bound = f.rescue_close();
    let mut mesh_end = f.mesh_read().clone();
    // the reach is the framed passes' before the box is opened
    mesh_end.reach_fine = mesh.reach_fine;
    mesh_end.reach_pair = mesh.reach_pair;
    mesh_end.reach_passes = mesh.reach_passes;
    Mesh5 {
        cfg: *c, init_ret, set_ret, guard_ret, guard, cz, centre, half, s, true0, frames, halt,
        far_reach, far_count, far_fnv,
        window_coarse, window, window_rows, window_fnv,
        last: step_rec(&f, &far), last_coarse, last_rows, last_fnv,
        work: f.m_work(), work_sum, bound, true_end: f.true5(), energy_end: f.m_e_pot() + f.m_e_kin(), dof,
        rescue: f.rescue().clone(), mesh: mesh_end, report: f.report().clone(),
        ever_fine, dp_max, vfar: f.vfar(),
    }
}

/// `ratio0(H)` for `H = 1..=512`: the nudged unframed run against the unframed run over the molecules `s`.
pub fn ratio0(free: &Free5, floor: &Free5, s: &[usize]) -> Vec<f64> {
    crate::water5r::ratio0(free, floor, s)
}

/// The means over frames 17 to 512 of a framed run (R5's readings), and the counts over frames 4 to 512.
#[derive(Clone, Copy, Debug)]
pub struct Means5m {
    pub t_fine: f64,
    pub t_true: f64,
    pub inside: f64,
    pub cc: f64,
    pub cf: f64,
    pub ff: f64,
    pub fine_mean: f64,
    pub fine_most: usize,
    pub touched_mean: f64,
    pub touched_most: usize,
}

pub fn means5m(r: &Mesh5) -> Means5m {
    let (mut kf, mut df, mut tt, mut ins, mut count) = (0.0f64, 0.0f64, 0.0f64, 0.0f64, 0.0f64);
    let (mut cc, mut cf, mut ff) = (f64::INFINITY, f64::INFINITY, f64::INFINITY);
    let (mut fsum, mut fmost, mut tsum, mut tmost, mut c4) = (0.0f64, 0usize, 0.0f64, 0usize, 0.0f64);
    for (h, fr) in r.frames.iter().enumerate() {
        let b = &fr.base;
        cc = cc.min(b.cc);
        cf = cf.min(b.cf);
        ff = ff.min(b.ff);
        if h + 1 >= 4 {
            fsum += fr.fine_n as f64;
            fmost = fmost.max(fr.fine_n);
            tsum += fr.touched as f64;
            tmost = tmost.max(fr.touched);
            c4 += 1.0;
        }
        if h + 1 < 17 {
            continue;
        }
        kf = kf + b.kf;
        df = df + (b.df as f64);
        tt = tt + ((2.0 * b.k_true) / (K_B * (r.dof as f64)));
        ins = ins + (b.inside as f64);
        count = count + 1.0;
    }
    Means5m { t_fine: (2.0 * kf) / (K_B * df), t_true: tt / count, inside: ins / count, cc, cf, ff, fine_mean: fsum / c4, fine_most: fmost, touched_mean: tsum / c4, touched_most: tmost }
}
