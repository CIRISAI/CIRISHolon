//! S5b's scripts on the referee's [`Mirror`] (`engine/kernel/SPEC_S5.md` section 10 as Amendment 13 settles it):
//! `scene4` (gate M12), `types5`, `types5b` and the refused rows (M13), `alloc5` (M8), `horizon5` (M5 and M5b).
//!
//! `examples/pin5b.rs` writes their values to `kernel/pins5b.json` and, for `horizon5` alone and only once the
//! other gates are green (Amendment 13 item 8), to `kernel/pins5b_h.json`; `tests/kernel5b_ref.rs` runs the same
//! scripts. `Mirror` itself, with the type rows, the two inits, the allocator and the drain, is `water5`.

use crate::nucleus3::fnv_bytes;
use crate::water5::*;
use holon_draw::alloc::{Allocator, Bits, Candidate, Ring};

/// `cz` as `framed5` forms it: the 144 site-0 `z` summed from 0.0 ascending and divided by 144.0.
pub fn mean_z(m: &Mirror) -> f64 {
    let r = m.r5();
    let mut cz = 0.0f64;
    for i in 0..(m.m_n() as usize) {
        cz = cz + r[3 * i][2];
    }
    cz / 144.0
}

/// Site 0 of every molecule.
fn site0(m: &Mirror) -> Vec<[f64; 3]> {
    let r = m.r5();
    (0..m.m_n() as usize).map(|i| r[3 * i]).collect()
}

fn dist2(a: [f64; 3], b: [f64; 3]) -> f64 {
    let d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    ((d[0] * d[0]) + (d[1] * d[1])) + (d[2] * d[2])
}

/// The largest `| |r_a - r_b| - d |` over every constraint of every molecule (gate M13's reading (iv)).
pub fn constraint_dev(m: &Mirror) -> f64 {
    let r = m.r5();
    let mut worst = 0.0f64;
    for i in 0..(m.m_n() as usize) {
        for c in 0..m.ncons_of(i) {
            let (a, b, d) = m.con_of(i, c);
            worst = worst.max((dist2(r[3 * i + a], r[3 * i + b]).sqrt() - d).abs());
        }
    }
    worst
}

/// A molecule's centre of mass `z` as the wall forms it: the first product, then the rest in site order, over
/// the row's `mass_total`.
pub fn com_z(m: &Mirror, i: usize) -> f64 {
    let r = m.r5();
    let mut zs = m.mass_of(i, 0) * r[3 * i][2];
    for k in 1..m.nsites_of(i) {
        zs = zs + (m.mass_of(i, k) * r[3 * i + k][2]);
    }
    zs / m.mtot_of(i)
}

// ------------------------------------------------------------------ scene4 (Amendment 13 item 7, gate M12)

/// After each call of `scene4`: `fence5`'s record, and `epot`, `ekin`, `work`, `bath_on5`, the two `coarse` flags.
#[derive(Clone, Debug)]
pub struct Rec4 {
    pub call: &'static str,
    pub rec: FenceRec,
    pub epot: f64,
    pub ekin: f64,
    pub work: f64,
    pub bath_on: i32,
    pub coarse: [i32; 2],
}

fn rec4(m: &Mirror, call: &'static str, ret: i32) -> Rec4 {
    Rec4 {
        call,
        rec: fence_rec(m, ret),
        epot: m.m_e_pot(),
        ekin: m.m_e_kin(),
        work: m.m_work(),
        bath_on: m.bath_on5(),
        coarse: [m.m_coarse(0), m.m_coarse(1)],
    }
}

/// `scene4`.
#[derive(Clone, Debug)]
pub struct Scene4 {
    /// Fifteen records: `m_boot`, `m_init_b`, `m_set_frame`, `m_frame(3)`, `m_set_frame`, eight `m_advance(1)`,
    /// `m_set_frame`, `m_frame(1)`. `ret` is the call's return, 0 where it has none.
    pub recs: Vec<Rec4>,
    pub ledger: Vec<u8>,
    pub f5: u64,
    pub report: Report,
}

/// `scene4`: `m_boot`; `m_init_b(4, 0)`; `m_set_frame(9.4, 9.0, 0.5, 4.0)`; `m_frame(3)`;
/// `m_set_frame(7.2, 18.3, 0.0, 1.0)`; 8 × `m_advance(1)`; `m_set_frame(9.4, 9.0, 0.5, 4.0)`; `m_frame(1)`.
pub fn run_scene4(t: &Table5) -> Scene4 {
    let mut m = Mirror::new(t);
    let mut recs = Vec::with_capacity(15);
    m.m_boot();
    recs.push(rec4(&m, "m_boot", 0));
    let r = m.m_init_b(4, 0);
    recs.push(rec4(&m, "m_init_b", r));
    m.m_set_frame(9.4, 9.0, 0.5, 4.0);
    recs.push(rec4(&m, "m_set_frame", 0));
    let r = m.m_frame(3);
    recs.push(rec4(&m, "m_frame", r));
    m.m_set_frame(7.2, 18.3, 0.0, 1.0);
    recs.push(rec4(&m, "m_set_frame", 0));
    for _ in 0..8 {
        m.m_advance(1);
        recs.push(rec4(&m, "m_advance", 0));
    }
    m.m_set_frame(9.4, 9.0, 0.5, 4.0);
    recs.push(rec4(&m, "m_set_frame", 0));
    let r = m.m_frame(1);
    recs.push(rec4(&m, "m_frame", r));
    Scene4 { recs, ledger: m.ledger_bytes(), f5: m.f5_digest(), report: m.report().clone() }
}

// ------------------------------------------------------------------ types5, types5b, the refused rows (item 9, gate M13)

/// After one step of `types5`.
#[derive(Clone, Copy, Debug)]
pub struct TypeStep {
    pub ekin: f64,
    pub epot: f64,
    pub etest: f64,
    pub elf: f64,
    pub temp: f64,
    pub state: u64,
}

/// `types5`.
#[derive(Clone, Debug)]
pub struct Types5 {
    pub init_ret: i32,
    pub init_refusals: i32,
    pub f5_init: u64,
    pub ext: f64,
    /// MTYPE5's 144 entries.
    pub types: Vec<i32>,
    /// The molecules past the floor at the start: `(molecule, type, floor - z)`.
    pub past_floor: Vec<(usize, i32, f64)>,
    pub steps: Vec<TypeStep>,
    /// `m_rigid` of molecules 0, 2 and 4 after the 64 steps.
    pub rigid: Vec<f64>,
    pub wander: f64,
    pub mom_peak: f64,
    pub mom_bound: f64,
    pub f5_mid: u64,
    /// The largest constraint deviation after the 64 steps, and after the frames.
    pub dev_mid: f64,
    pub dev_end: f64,
    pub cz: f64,
    pub frames: Vec<FrameRec>,
    pub ledger_count: i32,
    pub ledger: Vec<u8>,
    pub f5: u64,
    /// The third slot of every type-1 molecule is `+0.0` in R5, V5 and F5 at the end.
    pub slots_zero: bool,
    pub report: Report,
}

/// `types5`: `rows5`'s table written at CONST5 `+64`; `m_boot`; `m_init_b(5, fnv1)`; 64 × `m_advance(1)` with the
/// bath the row gives; `m_rigid` of molecules 0, 2, 4; `m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`;
/// 6 × `m_frame(1)`.
pub fn run_types5(t: &Table5, rows: &[u8]) -> Types5 {
    assert_eq!(rows.len(), ROWS_BYTES);
    let mut m = Mirror::new(t);
    m.write_const5(SPECIES5_OFF, rows);
    m.m_boot();
    let init_ret = m.m_init_b(5, t.fnv1());
    let init_refusals = m.m_init_refusals();
    let f5_init = m.f5_digest();
    let n = m.m_n() as usize;
    let types: Vec<i32> = (0..N_MAX).map(|i| m.m_type(i)).collect();
    let floor = m.floor5();
    let past_floor: Vec<(usize, i32, f64)> =
        (0..n).filter_map(|i| if com_z(&m, i) < floor { Some((i, m.m_type(i), floor - com_z(&m, i))) } else { None }).collect();
    let mut steps = Vec::with_capacity(64);
    for _ in 0..64 {
        m.m_advance(1);
        steps.push(TypeStep { ekin: m.m_e_kin(), epot: m.m_e_pot(), etest: m.m_e_test(), elf: m.m_energy(), temp: m.m_temp(), state: m.m_state_digest() });
    }
    let mut rigid = Vec::with_capacity(45);
    for i in [0usize, 2, 4] {
        rigid.extend_from_slice(&m.m_rigid(i));
    }
    let (wander, mom_peak, mom_bound, f5_mid) = (m.m_wander(), m.m_mom_peak(), m.m_mom_bound(), m.f5_digest());
    let dev_mid = constraint_dev(&m);
    let side = m.m_side();
    let cz = mean_z(&m);
    m.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
    let mut frames = Vec::with_capacity(6);
    for _ in 0..6 {
        let r = m.m_frame(1);
        frames.push(frame_rec(&m, r));
    }
    let dev_end = constraint_dev(&m);
    let zero = |x: [f64; 3]| x.iter().all(|c| c.to_bits() == 0);
    let slots_zero = (0..n).filter(|&i| m.nsites_of(i) == 2).all(|i| zero(m.r5()[3 * i + 2]) && zero(m.v5()[3 * i + 2]) && zero(m.f5()[3 * i + 2]));
    Types5 {
        init_ret,
        init_refusals,
        f5_init,
        ext: m.ext5(),
        types,
        past_floor,
        steps,
        rigid,
        wander,
        mom_peak,
        mom_bound,
        f5_mid,
        dev_mid,
        dev_end,
        cz,
        frames,
        ledger_count: m.ledger_count(),
        ledger: m.ledger_bytes(),
        f5: m.f5_digest(),
        slots_zero,
        report: m.report().clone(),
    }
}

/// `types5b`'s row 0: water's with `mass[2] = 1.5` and `mass_total` to match.
pub fn types5b_row0(sinh: f64) -> TypeRow {
    let mut r = default_types(sinh)[0];
    r.mass[2] = 1.5;
    r.mass_total = sum_masses(&r.mass[..3]);
    r
}

/// `types5b`.
#[derive(Clone, Debug)]
pub struct Types5b {
    pub init_ret: i32,
    pub ext: f64,
    pub states: Vec<u64>,
    pub report: Report,
}

/// `types5b`, on a fresh instance: [`types5b_row0`] written at MOLTYPE5; `m_boot`; `m_init(1, fnv1)`;
/// `m_set_bath(0, 300.0, 0.5)`; 8 × `m_advance(1)`; the state digest after every step.
pub fn run_types5b(t: &Table5) -> Types5b {
    let mut m = Mirror::new(t);
    m.write_moltype(0, &types5b_row0(t.values().sinh).bytes());
    m.m_boot();
    let init_ret = m.m_init(1, t.fnv1());
    let ext = m.ext5();
    m.m_set_bath(0, 300.0, 0.5);
    let mut states = Vec::with_capacity(8);
    for _ in 0..8 {
        m.m_advance(1);
        states.push(m.m_state_digest());
    }
    Types5b { init_ret, ext, states, report: m.report().clone() }
}

/// The two changed rows of the refused-row calls: row 1 with its constraint 0 as `(1, 1, 1.2)`, and row 2 with
/// `nsites = 4`; each `(name, row index, the row's 168 bytes)`.
pub fn refused_rows(sinh: f64) -> [(&'static str, usize, Vec<u8>); 2] {
    let d = default_types(sinh);
    let mut untied = d[1];
    untied.cons[0] = (1, 1, 1.2);
    let mut four = d[2];
    four.nsites = 4;
    [("refused_row1", 1, untied.bytes()), ("refused_row2", 2, four.bytes())]
}

/// The refused rows, each on a fresh instance under `rows5`'s table: the untied row 1 and `m_init_b(5, fnv1)`; row 2
/// of four sites and `m_init_b(5, fnv1)`; the untied row 1 and `m_init(1, fnv1)`. `(ret, init_refusals)` of each.
pub fn run_refused5(t: &Table5, rows: &[u8]) -> Vec<(i32, i32)> {
    let changed = refused_rows(t.values().sinh);
    let mut out = Vec::with_capacity(3);
    for (which, scene5) in [(0usize, true), (1, true), (0, false)] {
        let mut m = Mirror::new(t);
        m.write_const5(SPECIES5_OFF, rows);
        m.write_moltype(MOLTYPE_ROW * changed[which].1, &changed[which].2);
        m.m_boot();
        let r = if scene5 { m.m_init_b(5, t.fnv1()) } else { m.m_init(1, t.fnv1()) };
        out.push((r, m.m_init_refusals()));
    }
    out
}

// ------------------------------------------------------------------ alloc5 (SPEC section 10 item 4, Amendment 13 item 10, gate M8)

/// One `m_alloc` call: `Mirror`'s return and digests, and the draw crate's selection on `Mirror`'s candidates.
#[derive(Clone, Debug)]
pub struct AllocCall {
    pub kind: i32,
    pub budget: i64,
    pub ret: i32,
    /// FNV-1a over the 144 `afine` bytes, over CAND5 `[0, 48·ncand)` and over ORDER5 `[0, 4·ncand)`.
    pub afine: u64,
    pub cand: u64,
    pub order: u64,
    /// `holon_draw::alloc::Ring` (kind 0) or `Bits` (kind 1): the composites it draws fine, and the digest of the
    /// 144 `afine` bytes its selection gives the members.
    pub draw_ret: i32,
    pub draw_afine: u64,
}

/// The draw crate's selection on the candidates of `Mirror`'s last `m_alloc`: `distance = dist`, `work`, `read`,
/// in candidate order; the count taken and the 144 `afine` bytes the selection gives the members.
pub fn draw_select(m: &Mirror, kind: i32, budget: i64) -> (i32, Vec<u8>) {
    let nc = m.ncand();
    let cands: Vec<Candidate> = (0..nc)
        .map(|i| {
            let (_, _, dist, work, read, _) = m.cand(i);
            Candidate { distance: dist, work: work as u64, read: read as u64, error_px: 0.0 }
        })
        .collect();
    let fine = if kind == 0 { Ring.allocate(&cands, budget as u64) } else { Bits.allocate(&cands, budget as u64) };
    let mut afine = vec![0u8; N_MAX];
    for (i, &take) in fine.iter().enumerate() {
        let (first, ..) = m.cand(i);
        for q in m.members_of(first as usize) {
            afine[q] = take as u8;
        }
    }
    (fine.iter().filter(|&&x| x).count() as i32, afine)
}

fn alloc_call(m: &mut Mirror, kind: i32, budget: i64) -> AllocCall {
    let ret = m.m_alloc(kind, budget);
    let nc = m.ncand();
    let (draw_ret, draw_bytes) = draw_select(m, kind, budget);
    AllocCall {
        kind,
        budget,
        ret,
        afine: fnv_bytes(&m.afine_bytes()),
        cand: fnv_bytes(&m.cand_bytes()[..CAND_ROW * nc]),
        order: fnv_bytes(&m.order_bytes()[..4 * nc]),
        draw_ret,
        draw_afine: fnv_bytes(&draw_bytes),
    }
}

/// The mode 2 run that ends `alloc5`.
#[derive(Clone, Debug)]
pub struct Mode2 {
    pub call: AllocCall,
    pub framed: i32,
    pub mode: i32,
    pub bath_on: i32,
    pub frame_ret: i32,
    pub state: u64,
    pub live: i32,
    pub transitions: i64,
    pub refusals: i32,
    pub ledger_count: i32,
    /// FNV-1a over the 144 `coarse` bytes.
    pub coarse: u64,
    pub marks: u64,
    pub count: i32,
    /// The molecules coarse after the frame, and those that were members of an element with `afine = 0` at the
    /// `m_alloc(1, 216)` call (gate M8's last reading: the two are equal).
    pub coarse_set: Vec<usize>,
    pub handed_set: Vec<usize>,
}

/// `alloc5`.
#[derive(Clone, Debug)]
pub struct Alloc5 {
    pub init_ret: i32,
    pub cz: f64,
    /// After `m_frame(1)` and after `m_frame(2)`: the return, `m_live`, the composites.
    pub frames: [(i32, i32, usize); 2],
    /// Twenty-four calls: before the third close kind 0 with `budget = 72·j`, `j = 1..6`, then kind 1; the same
    /// twelve after it.
    pub calls: Vec<AllocCall>,
    pub mode2: Mode2,
    pub report: Report,
}

/// `alloc5`: `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; `m_set_focus(0.5·side, 0.5·side, cz)`; `m_frame(1)`;
/// the twelve calls; `m_frame(2)`; the twelve calls; then `m_alloc(1, 216)`; `m_use_alloc`; `m_frame(1)`.
pub fn run_alloc5(t: &Table5) -> Alloc5 {
    let mut m = Mirror::new(t);
    let init_ret = m.m_init(1, t.fnv1());
    m.m_set_bath(0, 300.0, 0.5);
    let side = m.m_side();
    let cz = mean_z(&m);
    m.m_set_focus(0.5 * side, 0.5 * side, cz);
    let mut calls = Vec::with_capacity(24);
    let mut frames = [(0i32, 0i32, 0usize); 2];
    for (phase, nf) in [1, 2].into_iter().enumerate() {
        let r = m.m_frame(nf);
        frames[phase] = (r, m.m_live(), m.ncand());
        for kind in [0, 1] {
            for j in 1..=6i64 {
                calls.push(alloc_call(&mut m, kind, 72 * j));
            }
        }
    }
    // mode 2
    let call = alloc_call(&mut m, 1, 216);
    let n = m.m_n() as usize;
    let handed_set: Vec<usize> = (0..n).filter(|&i| m.m_grp(i) >= 0 && m.m_afine(i) == 0).collect();
    m.m_use_alloc();
    let (framed, mode, bath_on) = (m.framed5(), m.mode5(), m.bath_on5());
    let frame_ret = m.m_frame(1);
    let coarse_set: Vec<usize> = (0..n).filter(|&i| m.m_coarse(i) != 0).collect();
    let mode2 = Mode2 {
        call,
        framed,
        mode,
        bath_on,
        frame_ret,
        state: m.m_state_digest(),
        live: m.m_live(),
        transitions: m.m_transitions(),
        refusals: m.m_refusals(),
        ledger_count: m.ledger_count(),
        coarse: fnv_bytes(&m.coarse_bytes()),
        marks: m.m_marks_digest(),
        count: m.mark_count(),
        coarse_set,
        handed_set,
    };
    Alloc5 { init_ret, cz, frames, calls, mode2, report: m.report().clone() }
}

// ------------------------------------------------------------------ horizon5 (Amendment 13 item 8, Amendments 14 and 15; gates M5 and M5b)

/// `horizon5`.
#[derive(Clone, Debug)]
pub struct Horizon5 {
    pub cz: f64,
    /// The frames read, `F`: `max(16, horizon)` at a crossing, `halt - 1` at a halt, the most allowed with neither.
    pub frames: usize,
    /// The molecules with every site inside the frame's box at the start.
    pub s: Vec<usize>,
    /// `fu(H)`, `uu(H)` and `ratio(H)` for `H = 1..=frames` (index `H - 1`).
    pub fu: Vec<f64>,
    pub uu: Vec<f64>,
    pub ratio: Vec<f64>,
    /// The first `H` in `1..=frames` with `ratio(H) >= 1.0`.
    pub horizon: Option<usize>,
    /// The frame in which the framed half halts: a cell conversion outside its domain, where the kernel traps.
    pub halt: Option<usize>,
    /// The state digest after every frame of the unframed half and of the framed half.
    pub states_u: Vec<u64>,
    pub states_f: Vec<u64>,
    /// The rows drained after each framed frame: their count and the FNV-1a of their bytes.
    pub drained: Vec<(i32, u64)>,
    /// The framed half's `m_work` after the drain of frame `frames`, and the left-to-right sum of every drained
    /// row's quantity.
    pub work: f64,
    pub work_sum: f64,
    pub report_u: Report,
    pub report_f: Report,
}

/// The framed half of `horizon5` at its start: `m_boot`; `m_init(1, fnv1)`;
/// `m_set_frame(0.5·side, 0.5·side, cz, 0.25·side)`; a cell conversion outside its domain is a halt
/// (Amendment 15 item 2). Returns the instance and `cz`.
pub fn framed_start(t: &Table5) -> (Mirror, f64) {
    let mut f = Mirror::new(t);
    f.m_boot();
    f.m_init(1, t.fnv1());
    let side = f.m_side();
    let cz = mean_z(&f);
    f.m_set_frame(0.5 * side, 0.5 * side, cz, 0.25 * side);
    f.allow_halt();
    (f, cz)
}

/// `horizon5` (Amendment 14 item 2, Amendment 15 item 3): the unframed half (`m_boot`; `m_init(1, fnv1)`;
/// `m_set_bath(0, 300.0, 0.5)`) and, on a fresh instance, the framed half advance together, one `m_frame(1)` each
/// and the framed half's `m_drain` after it. The script ends after frame `max(16, horizon)`, `horizon` the first
/// frame with `ratio >= 1.0`; or before the frame in which the framed half halts, which neither half's pins read;
/// or after `most` frames. Every `fu`, `uu` and `ratio` is asserted finite, and a halt in frames 1 to 16 is refused.
pub fn run_horizon5(t: &Table5, most: usize) -> Horizon5 {
    let mut u = Mirror::new(t);
    u.m_boot();
    u.m_init(1, t.fnv1());
    u.m_set_bath(0, 300.0, 0.5);
    let o0 = site0(&u);
    let (mut f, cz) = framed_start(t);
    let n = f.m_n() as usize;
    let mut s = Vec::new();
    for i in 0..n {
        let sites = [f.r5()[3 * i], f.r5()[3 * i + 1], f.r5()[3 * i + 2]];
        let mut inside = 0;
        for p in sites {
            if f.m_in(p) {
                inside += 1;
            }
        }
        if inside == 3 {
            s.push(i);
        }
    }
    let count = s.len() as f64;
    let (mut fu, mut uu, mut ratio) = (Vec::new(), Vec::new(), Vec::new());
    let (mut states_u, mut states_f, mut drained) = (Vec::new(), Vec::new(), Vec::new());
    let mut work_sum = 0.0f64;
    let mut work = f.m_work();
    let (mut horizon, mut halt) = (None, None);
    let mut frames = 0usize;
    while frames < most {
        u.m_frame(1);
        f.m_frame(1);
        if f.halted() {
            halt = Some(frames + 1);
            break;
        }
        let rows = f.ledger_bytes();
        let k = f.m_drain();
        for row in rows.chunks(32) {
            work_sum = work_sum + f64::from_le_bytes(row[16..24].try_into().unwrap());
        }
        work = f.m_work();
        drained.push((k, fnv_bytes(&rows)));
        states_u.push(u.m_state_digest());
        states_f.push(f.m_state_digest());
        let (ou, of) = (site0(&u), site0(&f));
        let (mut a, mut b) = (0.0f64, 0.0f64);
        for &i in &s {
            a = a + dist2(of[i], ou[i]);
            b = b + dist2(ou[i], o0[i]);
        }
        let (x, y) = ((a / count).sqrt(), (b / count).sqrt());
        let r = x / y;
        frames += 1;
        assert!(x.is_finite() && y.is_finite() && r.is_finite(), "horizon5: frame {frames}: fu {x:e}, uu {y:e}, ratio {r:e}");
        fu.push(x);
        uu.push(y);
        ratio.push(r);
        if horizon.is_none() && r >= 1.0 {
            horizon = Some(frames);
        }
        if horizon.is_some() && frames >= 16 {
            break;
        }
    }
    assert!(frames >= 16, "horizon5: the framed half halts in frame {halt:?}, before M5's read at frame 16");
    Horizon5 { cz, frames, s, fu, uu, ratio, horizon, halt, states_u, states_f, drained, work, work_sum, report_u: u.report().clone(), report_f: f.report().clone() }
}

/// One frame of the framed half as the probe reads it (Amendment 14 item 4, Amendment 16 item 2; reported,
/// gating nothing).
#[derive(Clone, Copy, Debug)]
pub struct ProbeRow {
    pub frame: usize,
    pub temp: f64,
    pub coarse: usize,
    pub transitions: i64,
    /// The smallest oxygen-oxygen distance, minimum image in `x` and `y`: two coarse molecules of different
    /// elements, a coarse and a fine molecule, two fine molecules; infinite where there is no such pair.
    pub cc: f64,
    pub cf: f64,
    pub ff: f64,
    /// The `In` pairs of the frame's force passes: the pairs a hand-over opened, at the step that opened them.
    pub opened: InStats,
}

/// The probe's reading of a framed `Mirror` after a frame, with the `In` pairs' reading taken from it.
pub fn probe_row(m: &mut Mirror, frame: usize) -> ProbeRow {
    let opened = m.take_in_stats();
    let n = m.m_n() as usize;
    let l = m.m_side();
    let (mut cc, mut cf, mut ff) = (f64::INFINITY, f64::INFINITY, f64::INFINITY);
    for i in 0..n {
        for j in (i + 1)..n {
            let (a, b) = (m.r5()[3 * i], m.r5()[3 * j]);
            let sx = l * ((a[0] - b[0]) / l).round();
            let sy = l * ((a[1] - b[1]) / l).round();
            let sep = |p: [f64; 3], q: [f64; 3]| {
                let (dx, dy, dz) = (p[0] - q[0] - sx, p[1] - q[1] - sy, p[2] - q[2]);
                (dx * dx + dy * dy + dz * dz).sqrt()
            };
            let d = sep(a, b);
            let (ci, cj) = (m.m_coarse(i) != 0, m.m_coarse(j) != 0);
            match (ci, cj) {
                (true, true) => {
                    if m.m_grp(i) != m.m_grp(j) {
                        cc = cc.min(d);
                    }
                }
                (false, false) => ff = ff.min(d),
                _ => cf = cf.min(d),
            }
        }
    }
    ProbeRow { frame, temp: m.m_temp(), coarse: (0..n).filter(|&i| m.m_coarse(i) != 0).count(), transitions: m.m_transitions(), cc, cf, ff, opened }
}
