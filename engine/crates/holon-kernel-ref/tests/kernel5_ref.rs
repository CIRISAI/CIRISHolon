//! Gate M0 of S5a (`engine/kernel/SPEC_S5.md` section 8 and Amendment 2 item 3, `SCAFFOLD.md` section 15.4), gate
//! M9's region row, and the SPEC's own assertions on every script `Mirror` runs.
//!
//! Run each profile alone, one after the other:
//!
//! ```text
//! cargo test --release -p holon-kernel-ref --test kernel5_ref -- --nocapture --test-threads=1
//! cargo test -p holon-kernel-ref --test kernel5_ref -- --nocapture --test-threads=1
//! ```
//!
//! M0 (a) is read in the release run only (Amendment 2 item 3), by bytes (Amendment 7 item 5); M0 (b) is
//! `cargo test -p holon-render --test tip3p` under both profiles. M0 (c) to (f) share one lockstep run of `Mirror`
//! and `WaterMd` (the quench from SCENE0, the 2,500-step NVE run from SCENE1, and the 2,000-step run with the default
//! bath), made once per test binary. CONST5, SCENE0 and SCENE1 are read from `kernel/src_s5/9a_table5.wat`, the bytes
//! the kernel reads.
//!
//! Branch (b) (Amendment 6): CONST5's `x6` and `x12` are the release profile's. Under release the lockstep runs
//! `Mirror` on CONST5. Under debug M0 (c) to (f) are read on `Mirror` on the table rebuilt with the debug build's own
//! `x6` and `x12`; the debug lockstep on CONST5 is printed and gates nothing, and `Mirror` on CONST5 regenerating the
//! record is asserted under both profiles.
//!
//! `f` is compared by bits through `WaterMd::site_forces` (Amendment 2 item 4, Amendment 7 item 6) after each init
//! and after every step; after the last step of each run one more step is also taken on copies of both and compared.

use holon_kernel_ref::water5::*;
use holon_render::tip3p::{WaterMd, ACCEL, DT, HOH_DEG, MASS, OH, RC, SIGMA, SLAB};
use std::sync::OnceLock;

fn big<T: Send + 'static>(f: impl FnOnce() -> T + Send + 'static) -> T {
    std::thread::Builder::new().stack_size(256 << 20).spawn(f).expect("spawn").join().expect("the case")
}

fn table() -> Table5 {
    let path = concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat");
    let text = std::fs::read_to_string(path).expect("kernel/src_s5/9a_table5.wat (written by examples/pin5.rs)");
    parse_table_wat(&text).expect("9a_table5.wat parses")
}

fn profile() -> &'static str {
    if cfg!(debug_assertions) {
        "debug"
    } else {
        "release"
    }
}

// ------------------------------------------------------------------ the record's own reads

/// The exporter's swap (`export_water_slab.rs:22-30`).
fn swap_top(w: &mut WaterMd) {
    let top = (0..w.n).flat_map(|m| [(m, 1usize), (m, 2)]).max_by(|a, b| w.r[3 * a.0 + a.1][2].total_cmp(&w.r[3 * b.0 + b.1][2])).unwrap();
    if top.1 == 2 {
        w.r.swap(3 * top.0 + 1, 3 * top.0 + 2);
        w.v.swap(3 * top.0 + 1, 3 * top.0 + 2);
    }
    for k in 0..3 {
        w.r.swap(k, 3 * top.0 + k);
        w.v.swap(k, 3 * top.0 + k);
    }
}

/// The exporter's header (`export_water_slab.rs:32`) with the file's token.
fn header(n: usize, side: f64, temp: f64) -> String {
    format!("TIP3P slab, {} molecules, box {:.4} A across, rigid (SHAKE), 2.5 fs, shifted force at 6 A, 300 K bath tau 0.5 ps; 6 ps of quench and 25 ps of equilibration from a seeded lattice (examples/export_water.rs); T {:.1} K", n, side, temp)
}

/// `tests/tip3p.rs:15`, the record's kinetic closure.
fn kinetic(a: &[[f64; 3]], b: &[[f64; 3]]) -> f64 {
    a.iter().zip(b).enumerate().map(|(s, (p, q))| 0.5 * MASS[s % 3] * (((p[0] + q[0]) / 2.0).powi(2) + ((p[1] + q[1]) / 2.0).powi(2) + ((p[2] + q[2]) / 2.0).powi(2)) / ACCEL).sum()
}

/// One force pass of a `WaterMd` run read for M0 (e).
struct PassCheck {
    /// Pairs inside `R_MOL` by `forces`' own test (`tip3p.rs:315-320`) missing from the list of the pass, and the
    /// pairs inside.
    missing: usize,
    inside: usize,
    /// Molecules whose centre of mass is below the floor or above the ceiling (`tip3p.rs:361-371`; the wall energy is
    /// 0.0 exactly when there are none), the deepest such distance (Å), the wall energy of the pass
    /// (`0.5·K_WALL·δ²` summed, `K_WALL = 40.0`, kJ/mol), and the first such molecule with its `z`.
    below: usize,
    above: usize,
    deepest: f64,
    energy: f64,
    first: Option<(usize, f64)>,
    /// The walls' z force on the centres of mass summed over the molecules (kJ/mol/Å, `tip3p.rs:362-368`): the next
    /// kick changes the slab's z momentum by `ACCEL·dt` times it.
    push: f64,
}

fn list_and_walls(w: &WaterMd) -> PassCheck {
    let n = w.n;
    let l = w.side;
    let mut inlist = vec![false; n * n];
    for &(i, j) in w.pair_list() {
        inlist[i as usize * n + j as usize] = true;
    }
    let r_mol = RC + 2.0 * OH;
    let (mut missing, mut inside) = (0, 0);
    for i in 0..n {
        for j in i + 1..n {
            let o = [w.r[3 * i][0] - w.r[3 * j][0], w.r[3 * i][1] - w.r[3 * j][1], w.r[3 * i][2] - w.r[3 * j][2]];
            let shift = [l * (o[0] / l).round(), l * (o[1] / l).round(), 0.0];
            let oo = [o[0] - shift[0], o[1] - shift[1], o[2]];
            if oo[0] * oo[0] + oo[1] * oo[1] + oo[2] * oo[2] < r_mol * r_mol {
                inside += 1;
                if !inlist[i * n + j] {
                    missing += 1;
                }
            }
        }
    }
    let mt: f64 = MASS.iter().sum();
    let mut c = PassCheck { missing, inside, below: 0, above: 0, deepest: 0.0, energy: 0.0, first: None, push: 0.0 };
    for m in 0..n {
        let z = (0..3).map(|k| MASS[k] * w.r[3 * m + k][2]).sum::<f64>() / mt;
        let d = if z < w.floor {
            c.below += 1;
            c.push += 40.0 * (w.floor - z);
            w.floor - z
        } else if z > w.ceiling {
            c.above += 1;
            c.push += -40.0 * (z - w.ceiling);
            z - w.ceiling
        } else {
            continue;
        };
        c.deepest = c.deepest.max(d);
        c.energy += 0.5 * 40.0 * d * d;
        if c.first.is_none() {
            c.first = Some((m, z));
        }
    }
    c
}

/// Whether `|x|·10^p` has fractional part exactly 1/2 (exact arithmetic on the bits).
fn is_decimal_tie(x: f64, p: u32) -> bool {
    if x == 0.0 || !x.is_finite() {
        return false;
    }
    let bits = x.abs().to_bits();
    let ex = ((bits >> 52) & 0x7ff) as i64;
    let frac = bits & ((1u64 << 52) - 1);
    let (mant, e) = if ex == 0 { (frac, -1074i64) } else { (frac | (1u64 << 52), ex - 1075) };
    if e >= 0 {
        return false;
    }
    let k = (-e) as u32;
    if k > 120 {
        return false;
    }
    let num = (mant as u128) * 10u128.pow(p);
    let modulus = 1u128 << k;
    num % modulus == modulus >> 1
}

fn first_diff3(a: &[[f64; 3]], b: &[[f64; 3]]) -> Option<(usize, usize, f64, f64)> {
    for (s, (p, q)) in a.iter().zip(b).enumerate() {
        for c in 0..3 {
            if p[c].to_bits() != q[c].to_bits() {
                return Some((s, c, p[c], q[c]));
            }
        }
    }
    None
}

/// `r`, `v`, `epot` (and optionally `ekin`) of `Mirror` against `WaterMd`: the first difference as text.
fn cmp_state(m: &Mirror, w: &WaterMd, with_ekin: bool) -> Option<String> {
    cmp_state_f(m, w, with_ekin, true)
}

/// As [`cmp_state`]; `with_f` false leaves the force array out (after the swap, which moves `r` and `v` only).
fn cmp_state_f(m: &Mirror, w: &WaterMd, with_ekin: bool, with_f: bool) -> Option<String> {
    if m.r5().len() != w.r.len() {
        return Some(format!("site count {} against {}", m.r5().len(), w.r.len()));
    }
    if let Some((s, c, a, b)) = first_diff3(m.r5(), &w.r) {
        return Some(format!("r[{s}][{c}] {a:e} (0x{:016x}) against {b:e} (0x{:016x})", a.to_bits(), b.to_bits()));
    }
    if let Some((s, c, a, b)) = first_diff3(m.v5(), &w.v) {
        return Some(format!("v[{s}][{c}] {a:e} (0x{:016x}) against {b:e} (0x{:016x})", a.to_bits(), b.to_bits()));
    }
    if m.m_e_pot().to_bits() != w.epot.to_bits() {
        return Some(format!("epot {:e} (0x{:016x}) against {:e} (0x{:016x})", m.m_e_pot(), m.m_e_pot().to_bits(), w.epot, w.epot.to_bits()));
    }
    if with_ekin && m.m_e_kin().to_bits() != w.ekin().to_bits() {
        return Some(format!("ekin {:e} against {:e}", m.m_e_kin(), w.ekin()));
    }
    if with_f {
        if let Some((s, c, a, b)) = first_diff3(m.f5(), w.site_forces()) {
            return Some(format!("f[{s}][{c}] {a:e} (0x{:016x}) against {b:e} (0x{:016x})", a.to_bits(), b.to_bits()));
        }
    }
    None
}

// ------------------------------------------------------------------ the lockstep run (M0 (c) to (f))

#[derive(Default)]
struct RunCmp {
    steps: usize,
    /// M0 (d): `r`, `v`, `epot` after the init.
    init_diff: Option<String>,
    /// M0 (c): the first step at which `r`, `v`, `epot` or `ekin` differ, and the number of such steps.
    first_diff: Option<String>,
    diff_steps: usize,
    /// The record's measure (`tests/tip3p.rs:20`) against `etest5`, reported.
    etest_diff: Option<String>,
    /// `f` of the last pass, read through one more step on copies.
    probe_diff: Option<String>,
    /// M0 (e) on `WaterMd`: passes checked, pairs missing from the list, pairs inside `R_MOL` summed, passes with a
    /// molecule past a wall.
    passes: usize,
    list_missing: usize,
    pairs_inside: usize,
    wall_passes: usize,
    /// Of those passes, the ones with a molecule below the floor and above the ceiling; the deepest distance past a
    /// wall (Å) and the largest wall energy of a pass (kJ/mol); the first pass past a wall, as text.
    floor_passes: usize,
    ceil_passes: usize,
    deepest: f64,
    wall_energy_peak: f64,
    first_wall: Option<String>,
    /// The walls' summed z force of every pass whose kick has been taken (all passes but the latest), and the latest.
    push_applied: f64,
    push_latest: f64,
    /// NVE only: the slab's momentum at the end less at the start, per axis (amu·Å/ps), against `ACCEL·dt·push_applied`.
    momentum: Option<String>,
    /// The shadow list against `WaterMd::pair_list()` while the states are equal: passes compared, passes differing.
    shadow_compared: usize,
    shadow_differ: usize,
    report: Report,
    secs_mirror: f64,
    secs_water: f64,
}

struct Lockstep {
    consts: Const5Values,
    quench: RunCmp,
    nve: RunCmp,
    bath: RunCmp,
    swap_diff: Option<String>,
    /// M3 read on `Mirror`: the lines of the regenerated record that differ from `data/water_slab.txt`.
    m3_mirror: Vec<String>,
    m3_water: Vec<String>,
    /// M0 (f): the printed values at a decimal tie, on `Mirror`'s record and on `WaterMd`'s.
    ties_mirror: Vec<String>,
    ties_water: Vec<String>,
    values_checked: usize,
}

/// The pass after step `c.passes` (0: the init's pass).
fn check_pass(c: &mut RunCmp, m: &Mirror, w: &WaterMd, same_so_far: bool) {
    let p = list_and_walls(w);
    let step = c.passes;
    c.passes += 1;
    c.push_applied += c.push_latest;
    c.push_latest = p.push;
    c.list_missing += p.missing;
    c.pairs_inside += p.inside;
    if p.below + p.above > 0 {
        c.wall_passes += 1;
        c.floor_passes += (p.below > 0) as usize;
        c.ceil_passes += (p.above > 0) as usize;
        c.deepest = c.deepest.max(p.deepest);
        c.wall_energy_peak = c.wall_energy_peak.max(p.energy);
        if c.first_wall.is_none() {
            let (mol, z) = p.first.unwrap();
            c.first_wall = Some(format!(
                "the pass after step {step}: molecule {mol}'s centre of mass at z = {z:.6} against floor {:.6} and ceiling {:.6}, wall energy {:.6e} kJ/mol",
                w.floor, w.ceiling, p.energy
            ));
        }
    }
    if same_so_far {
        c.shadow_compared += 1;
        if m.shadow_pairs().as_slice() != w.pair_list() {
            c.shadow_differ += 1;
        }
    }
}

fn record_step(c: &mut RunCmp, step: usize, m: &Mirror, w: &WaterMd) -> bool {
    match cmp_state(m, w, true) {
        None => true,
        Some(d) => {
            c.diff_steps += 1;
            if c.first_diff.is_none() {
                c.first_diff = Some(format!("step {step}: {d}"));
            }
            false
        }
    }
}

fn probe(c: &mut RunCmp, m: &Mirror, w: &WaterMd, dt: f64, bath: Option<(f64, f64)>) {
    let (mut m2, mut w2) = (m.clone(), w.clone());
    match bath {
        Some((t0, tau)) => {
            m2.m_set_bath(1, t0, tau);
            w2.bath = Some((t0, tau));
        }
        None => {
            m2.m_set_bath(0, 300.0, 0.5);
            w2.bath = None;
        }
    }
    if (dt - DT5).abs() == 0.0 {
        m2.m_advance(1);
    } else {
        m2.m_run(dt, bath.map(|b| b.1).unwrap_or(0.5), 1);
    }
    w2.step(dt);
    c.probe_diff = cmp_state(&m2, &w2, true);
}

fn rows_text(rows: &[[f64; 15]]) -> Vec<String> {
    rows.iter().map(|row| row.iter().map(|x| format!("{x:.6}")).collect::<Vec<_>>().join(" ")).collect()
}

fn m3_lines(n: usize, side: f64, floor: f64, ceil: f64, temp: f64, rows: &[[f64; 15]]) -> Vec<String> {
    let mut text = vec![format!("# {}", header(n, side, temp)), format!("{side:.6} {floor:.6} {ceil:.6} {n}")];
    text.extend(rows_text(rows));
    let want: Vec<&str> = SLAB.lines().collect();
    let mut bad = Vec::new();
    for (k, line) in text.iter().enumerate() {
        if want.get(k) != Some(&line.as_str()) {
            bad.push(format!("line {}: {:?} against {:?}", k + 1, line, want.get(k)));
        }
    }
    if want.len() != text.len() {
        bad.push(format!("{} lines against the record's {}", text.len(), want.len()));
    }
    bad
}

fn ties(n_side: f64, floor: f64, ceil: f64, temp: f64, rows: &[[f64; 15]]) -> (Vec<String>, usize) {
    let mut out = Vec::new();
    let mut count = 0;
    let mut check = |x: f64, p: u32, what: String| {
        count += 1;
        if is_decimal_tie(x, p) {
            out.push(format!("{what} = {x:e} at {p} decimals"));
        }
    };
    check(n_side, 6, "line 2 side".into());
    check(floor, 6, "line 2 floor".into());
    check(ceil, 6, "line 2 ceiling".into());
    for (m, row) in rows.iter().enumerate() {
        for (k, &x) in row.iter().enumerate() {
            check(x, 6, format!("row {m} value {k}"));
        }
    }
    check(n_side, 4, "header side".into());
    check(temp, 1, "header T".into());
    (out, count)
}

/// The table M0 (c) to (f) are read on (Amendment 6): CONST5's with `x6` and `x12` as this build evaluates
/// `tip3p.rs:308`'s expressions. Under release these are CONST5's bits and the table is CONST5's.
fn own_table() -> Table5 {
    let t = table();
    let mut v = t.values();
    v.x6 = (SIGMA / RC).powi(6);
    v.x12 = (SIGMA / RC).powi(12);
    Table5::build(&v)
}

fn own_is_const5() -> bool {
    own_table() == table()
}

/// The three lockstep runs with `Mirror` on the table `t`.
fn lockstep_on(t: Table5) -> Lockstep {
    let consts = t.values();

    // ---- the quench from SCENE0 against WaterMd::lattice
    let mut q = RunCmp::default();
    let mut m = Mirror::new(&t);
    m.m_boot();
    assert_eq!(m.m_init(0, t.fnv0()), 1, "m_init(0, fnv0)");
    let mut w = WaterMd::lattice(SEED);
    q.init_diff = cmp_state(&m, &w, false);
    let mut same = q.init_diff.is_none();
    check_pass(&mut q, &m, &w, same);
    let mut step = 0usize;
    for &(dt, tau, chunks) in &QUENCH_STAGES {
        for _ in 0..chunks * 1000 {
            step += 1;
            let c0 = std::time::Instant::now();
            m.m_run(dt, tau, 1);
            let c1 = std::time::Instant::now();
            w.bath = Some((300.0, tau));
            w.step(dt);
            let c2 = std::time::Instant::now();
            q.secs_mirror += (c1 - c0).as_secs_f64();
            q.secs_water += (c2 - c1).as_secs_f64();
            same &= record_step(&mut q, step, &m, &w);
            check_pass(&mut q, &m, &w, same);
        }
    }
    q.steps = step;
    probe(&mut q, &m, &w, 0.0025, Some((300.0, 0.5)));
    m.m_swap_top();
    swap_top(&mut w);
    let swap_diff = cmp_state_f(&m, &w, false, false);
    q.report = m.report().clone();
    let rows_m: Vec<[f64; 15]> = (0..144).map(|i| m.m_rigid(i)).collect();
    let rows_w: Vec<[f64; 15]> = (0..144)
        .map(|i| {
            let (cv, om) = w.rigid_velocity(i);
            let mut row = [0.0; 15];
            for k in 0..3 {
                row[3 * k..3 * k + 3].copy_from_slice(&w.r[3 * i + k]);
            }
            row[9..12].copy_from_slice(&cv);
            row[12..15].copy_from_slice(&om);
            row
        })
        .collect();
    let m3_mirror = m3_lines(144, m.m_side(), m.floor5(), m.ceil5(), m.m_temp(), &rows_m);
    let m3_water = m3_lines(w.n, w.side, w.floor, w.ceiling, w.temperature(), &rows_w);
    let (ties_mirror, values_checked) = ties(m.m_side(), m.floor5(), m.ceil5(), m.m_temp(), &rows_m);
    let (ties_water, _) = ties(w.side, w.floor, w.ceiling, w.temperature(), &rows_w);

    // ---- the NVE run from SCENE1 against WaterMd::from_text with bath None (tests/tip3p.rs:12-21)
    let mut nve = RunCmp::default();
    let mut m = Mirror::new(&t);
    m.m_boot();
    assert_eq!(m.m_init(1, t.fnv1()), 1, "m_init(1, fnv1)");
    let mut w = WaterMd::from_text(SLAB).expect("the slab parses");
    nve.init_diff = cmp_state(&m, &w, false);
    let mut same = nve.init_diff.is_none();
    check_pass(&mut nve, &m, &w, same);
    let momentum = |w: &WaterMd| -> [f64; 3] {
        let mut p = [0.0; 3];
        for (s, v) in w.v.iter().enumerate() {
            for a in 0..3 {
                p[a] += MASS[s % 3] * v[a];
            }
        }
        p
    };
    let p0 = momentum(&w);
    m.m_set_bath(0, 300.0, 0.5);
    w.bath = None;
    for k in 1..=2500 {
        let before = w.v.clone();
        let c0 = std::time::Instant::now();
        m.m_advance(1);
        let c1 = std::time::Instant::now();
        w.step(DT);
        let c2 = std::time::Instant::now();
        nve.secs_mirror += (c1 - c0).as_secs_f64();
        nve.secs_water += (c2 - c1).as_secs_f64();
        same &= record_step(&mut nve, k, &m, &w);
        let e = w.epot + kinetic(&before, &w.v);
        if e.to_bits() != m.m_e_test().to_bits() && nve.etest_diff.is_none() {
            nve.etest_diff = Some(format!("step {k}: etest {:e} against the record's {:e}", m.m_e_test(), e));
        }
        check_pass(&mut nve, &m, &w, same);
    }
    nve.steps = 2500;
    let p1 = momentum(&w);
    let dq = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
    let impulse = ACCEL * DT * nve.push_applied;
    nve.momentum = Some(format!(
        "WaterMd's momentum at the end less at the start (amu A/ps): x {:.6e}, y {:.6e}, z {:.6e}; the walls' impulse ACCEL·dt·(summed push of the 2,500 kicked passes) {:.6e}, z less it {:.3e}; Mirror's m_mom_peak {:.6e} against m_mom_bound {:.6e}",
        dq[0],
        dq[1],
        dq[2],
        impulse,
        dq[2] - impulse,
        m.m_mom_peak(),
        m.m_mom_bound()
    ));
    probe(&mut nve, &m, &w, DT, None);
    nve.report = m.report().clone();

    // ---- the run with the default bath (tests/tip3p.rs:35-37): M0 (e)'s third run; the lockstep is reported
    let mut bath = RunCmp::default();
    let mut m = Mirror::new(&t);
    assert_eq!(m.m_init(1, t.fnv1()), 1, "m_init(1, fnv1)");
    let mut w = WaterMd::from_text(SLAB).expect("the slab parses");
    bath.init_diff = cmp_state(&m, &w, false);
    let mut same = bath.init_diff.is_none();
    check_pass(&mut bath, &m, &w, same);
    for k in 1..=2000 {
        let c0 = std::time::Instant::now();
        m.m_advance(1);
        let c1 = std::time::Instant::now();
        w.step(DT);
        let c2 = std::time::Instant::now();
        bath.secs_mirror += (c1 - c0).as_secs_f64();
        bath.secs_water += (c2 - c1).as_secs_f64();
        same &= record_step(&mut bath, k, &m, &w);
        check_pass(&mut bath, &m, &w, same);
    }
    bath.steps = 2000;
    probe(&mut bath, &m, &w, DT, Some((300.0, 0.5)));
    bath.report = m.report().clone();

    Lockstep { consts, quench: q, nve, bath, swap_diff, m3_mirror, m3_water, ties_mirror, ties_water, values_checked }
}

/// The lockstep M0 (c) to (f) are read on: `Mirror` on this build's own `x6` and `x12` against this build's `WaterMd`.
fn lockstep() -> &'static Lockstep {
    static L: OnceLock<Lockstep> = OnceLock::new();
    L.get_or_init(|| {
        let clock = std::time::Instant::now();
        let l = big(|| lockstep_on(own_table()));
        println!(
            "[{}] the lockstep runs ({}) took {:.1} s",
            profile(),
            if own_is_const5() { "Mirror on CONST5: this build's x6 and x12 are CONST5's" } else { "Mirror on this build's own x6 and x12, Amendment 6" },
            clock.elapsed().as_secs_f64()
        );
        print_lockstep(&l);
        l
    })
}

/// The lockstep of `Mirror` on CONST5 against this build's `WaterMd`: [`lockstep`] itself under release; under debug a
/// second run, printed, whose `Mirror` regenerates the record (Amendment 6 items 3 and 4).
fn lockstep_const5() -> &'static Lockstep {
    if own_is_const5() {
        return lockstep();
    }
    static L: OnceLock<Lockstep> = OnceLock::new();
    L.get_or_init(|| {
        let clock = std::time::Instant::now();
        let l = big(|| lockstep_on(table()));
        println!("[{}] the lockstep runs (Mirror on CONST5 against this build's WaterMd, printed) took {:.1} s", profile(), clock.elapsed().as_secs_f64());
        print_lockstep(&l);
        l
    })
}

fn print_run(name: &str, c: &RunCmp) {
    let r = &c.report;
    println!(
        "[{}] {name}: {} steps; init {}; steps {}; probe {}; Mirror {:.3} ms/step, WaterMd {:.3} ms/step",
        profile(),
        c.steps,
        c.init_diff.as_deref().unwrap_or("equal"),
        match &c.first_diff {
            None => "equal at every step".to_string(),
            Some(d) => format!("{} of {} differ, first at {d}", c.diff_steps, c.steps),
        },
        c.probe_diff.as_deref().unwrap_or("equal"),
        1e3 * c.secs_mirror / c.steps as f64,
        1e3 * c.secs_water / c.steps as f64
    );
    println!(
        "[{}]   M0 (e) on WaterMd: {} passes, {} pairs inside R_MOL in all, {} missing from the list, {} passes past a wall ({} below the floor, {} above the ceiling; deepest {:.6} A, largest wall energy of a pass {:.6e} kJ/mol); shadow list equal to pair_list() at {} of {} passes compared",
        profile(),
        c.passes,
        c.pairs_inside,
        c.list_missing,
        c.wall_passes,
        c.floor_passes,
        c.ceil_passes,
        c.deepest,
        c.wall_energy_peak,
        c.shadow_compared - c.shadow_differ,
        c.shadow_compared
    );
    if let Some(f) = &c.first_wall {
        println!("[{}]   first wall push: {f}", profile());
    }
    if let Some(p) = &c.momentum {
        println!("[{}]   momentum: {p}", profile());
    }
    println!(
        "[{}]   Mirror: SHAKE {} calls, max {} sweeps, {} at 200; round ties {} of {}; list rebuilds {}, largest kept move {:.5} A; ledger peak {}; walls pushed at {} passes",
        profile(),
        r.shake_calls,
        r.shake_max_sweeps,
        r.shake_cap_hits,
        r.round_ties,
        r.round_calls,
        r.list_rebuilds,
        r.moved_peak2.sqrt(),
        r.ledger_peak,
        r.wall_passes
    );
    if let Some(d) = &c.etest_diff {
        println!("[{}]   etest: {d}", profile());
    } else if name == "NVE" {
        println!("[{}]   etest equals the record's measure (tests/tip3p.rs:20) at every step", profile());
    }
}

fn print_lockstep(l: &Lockstep) {
    let v = l.consts;
    // SPEC_S5 section 1's report: CONST5, this profile's evaluation, the correctly rounded value, the chain
    let half = (0.5 * HOH_DEG).to_radians();
    let here = [half.sin(), half.cos(), (SIGMA / RC).powi(6), (SIGMA / RC).powi(12)];
    let (s_dd, c_dd) = dd_sin_cos(half);
    let q = SIGMA / RC;
    let cr = [dd_round(s_dd).0, dd_round(c_dd).0, exact_pow(q, 6), exact_pow(q, 12)];
    let mid = [dd_round(s_dd).1, dd_round(c_dd).1, dd_round(dd_pow(q, 6)).1, dd_round(dd_pow(q, 12)).1];
    let chain = [f64::NAN, f64::NAN, chain6(q), chain12(q)];
    for (k, (name, c5)) in [("sinh", v.sinh), ("cosh", v.cosh), ("x6", v.x6), ("x12", v.x12)].iter().enumerate() {
        println!(
            "[{}] CONST5 {name:4} 0x{:016x}; this profile 0x{:016x}{}; correctly rounded 0x{:016x} ({:.3} ulp from a midpoint){}",
            profile(),
            c5.to_bits(),
            here[k].to_bits(),
            if here[k].to_bits() == c5.to_bits() { " (equal)" } else { " (DIFFERS)" },
            cr[k].to_bits(),
            mid[k],
            if chain[k].is_nan() {
                String::new()
            } else {
                format!("; chain 0x{:016x}{}", chain[k].to_bits(), if chain[k].to_bits() == c5.to_bits() { " (equal)" } else { " (differs)" })
            }
        );
    }
    let reach = (RC + 2.0 * OH) + 1.6;
    let h: f64 = 0.5 * 1.6;
    println!(
        "[{}] shadow-list limits: (R_MOL + SKIN)^2 powi 0x{:016x} mul 0x{:016x}; (SKIN/2)^2 powi 0x{:016x} mul 0x{:016x}",
        profile(),
        reach.powi(2).to_bits(),
        (reach * reach).to_bits(),
        h.powi(2).to_bits(),
        (h * h).to_bits()
    );
    print_run("quench", &l.quench);
    print_run("NVE", &l.nve);
    print_run("bath", &l.bath);
    println!("[{}] after the swap: {}", profile(), l.swap_diff.as_deref().unwrap_or("r and v equal"));
    println!(
        "[{}] M3 read on Mirror: {}; on WaterMd: {}",
        profile(),
        if l.m3_mirror.is_empty() { "146 lines equal to data/water_slab.txt".to_string() } else { format!("{} lines differ, first {}", l.m3_mirror.len(), l.m3_mirror[0]) },
        if l.m3_water.is_empty() { "146 lines equal".to_string() } else { format!("{} lines differ, first {}", l.m3_water.len(), l.m3_water[0]) }
    );
    println!(
        "[{}] M0 (f): {} printed values; ties on Mirror's record {}, on WaterMd's {}",
        profile(),
        l.values_checked,
        l.ties_mirror.len(),
        l.ties_water.len()
    );
}

// ------------------------------------------------------------------ M0 (a)

/// Read under release only: the exporter names its profile (`export_water_slab.rs:6`, `cargo run --release`). Under
/// debug the lockstep's M3 read on `WaterMd` regenerates the record from the debug build's run and prints the count.
#[test]
#[cfg_attr(debug_assertions, ignore)]
fn m0_a_the_exporters_statements_reprint_the_record() {
    let text = big(|| {
        let mut w = WaterMd::lattice(0x7761_7465_7231);
        let stages: [(f64, f64, u32); 3] = [(0.0005, 0.01, 6000), (0.001, 0.1, 5000), (0.0025, 0.5, 8000)];
        for (dt, tau, n) in stages {
            w.bath = Some((300.0, tau));
            for _ in 0..n {
                w.step(dt);
            }
        }
        swap_top(&mut w);
        let exporter = format!("TIP3P slab, {} molecules, box {:.4} A across, rigid (SHAKE), 2.5 fs, shifted force at 6 A, 300 K bath tau 0.5 ps; 6 ps of quench and 25 ps of equilibration from a seeded lattice (examples/export_water_slab.rs); T {:.1} K", w.n, w.side, w.temperature());
        w.to_text(&exporter)
    });
    assert_eq!(text.matches("examples/export_water_slab.rs").count(), 1, "the exporter's token occurs once");
    let text = text.replace("examples/export_water_slab.rs", "examples/export_water.rs");
    let got: Vec<&str> = text.lines().collect();
    let want: Vec<&str> = SLAB.lines().collect();
    assert_eq!(want.len(), 146, "data/water_slab.txt has 146 lines");
    let bad: Vec<usize> = (0..want.len().max(got.len())).filter(|&k| got.get(k) != want.get(k)).map(|k| k + 1).collect();
    let first_byte = text.bytes().zip(SLAB.bytes()).position(|(a, b)| a != b);
    println!(
        "[{}] M0 (a): {} bytes regenerated against the record's {}, {}; {} lines, {} differ from data/water_slab.txt{}",
        profile(),
        text.len(),
        SLAB.len(),
        if text.as_bytes() == SLAB.as_bytes() {
            "equal byte for byte".to_string()
        } else {
            format!("first differing byte {:?}", first_byte.or(Some(text.len().min(SLAB.len()))))
        },
        got.len(),
        bad.len(),
        bad.first().map(|k| format!(", first line {k}: {:?} against {:?}", got.get(k - 1), want.get(k - 1))).unwrap_or_default()
    );
    assert!(bad.is_empty(), "M0 (a) red: lines {bad:?} differ");
    assert!(text.as_bytes() == SLAB.as_bytes(), "M0 (a) red: the regenerated text is not the record byte for byte (Amendment 7 item 5)");
}

// ------------------------------------------------------------------ M0 (c) to (f)

#[test]
fn m0_c_mirror_equals_watermd_after_every_step() {
    let l = lockstep();
    let c = |r: &RunCmp| r.first_diff.clone().or(r.probe_diff.clone().map(|d| format!("after the probe step: {d}")));
    let q = c(&l.quench);
    let n = c(&l.nve);
    println!(
        "[{}] M0 (c): quench {}; NVE {}",
        profile(),
        q.as_deref().unwrap_or("GREEN (r, v, epot, ekin, f by bits at every step, and through one more step)"),
        n.as_deref().unwrap_or("GREEN")
    );
    assert!(q.is_none() && n.is_none(), "M0 (c) red: quench {q:?}; NVE {n:?}");
    assert!(l.swap_diff.is_none(), "after m_swap_top: {:?}", l.swap_diff);
}

/// Amendment 6 item 3, printed and not a gate: `Mirror` on CONST5 against this build's `WaterMd`. Under release that
/// is the lockstep M0 (c) reads; under debug it differs from the debug `WaterMd` where the two profiles' `x6` and `x12`
/// differ, and the first differing step and the count are printed.
#[test]
fn m0_c_mirror_on_const5_against_this_builds_watermd_reported() {
    if own_is_const5() {
        println!("[{}] Mirror on CONST5: this build's x6 and x12 are CONST5's, and the lockstep is this reading", profile());
        return;
    }
    let l = lockstep_const5();
    for (n, c) in [("quench", &l.quench), ("NVE", &l.nve), ("bath", &l.bath)] {
        println!(
            "[{}] Mirror on CONST5 against this build's WaterMd (printed, Amendment 6), {n}: {} steps; init {}; steps {}",
            profile(),
            c.steps,
            c.init_diff.as_deref().unwrap_or("equal"),
            match &c.first_diff {
                None => "equal at every step".to_string(),
                Some(d) => format!("{} of {} differ, first at {d}", c.diff_steps, c.steps),
            }
        );
    }
}

#[test]
fn m0_d_the_init_rows_give_the_records_state() {
    let l = lockstep();
    println!(
        "[{}] M0 (d): SCENE0 against WaterMd::lattice: {}; SCENE1 against from_text: {}",
        profile(),
        l.quench.init_diff.as_deref().unwrap_or("r, v, epot, f equal"),
        l.nve.init_diff.as_deref().unwrap_or("r, v, epot, f equal")
    );
    assert!(l.quench.init_diff.is_none() && l.nve.init_diff.is_none(), "M0 (d) red");
}

/// M0 (e) as Amendment 4 item 1 reads it: the neighbour list complete at every force pass of the slab scripts; the
/// passes past a wall counted and printed for each run, `Mirror`'s count equal to `WaterMd`'s.
#[test]
fn m0_e_the_list_is_complete_and_the_wall_passes_are_counted() {
    let l = lockstep();
    let runs = [("quench", &l.quench), ("NVE", &l.nve), ("bath", &l.bath)];
    let missing: usize = runs.iter().map(|(_, c)| c.list_missing).sum();
    let shadow_differ: usize = runs.iter().map(|(_, c)| c.shadow_differ).sum();
    let shadow_compared: usize = runs.iter().map(|(_, c)| c.shadow_compared).sum();
    let passes: usize = runs.iter().map(|(_, c)| c.passes).sum();
    let walls: usize = runs.iter().map(|(_, c)| c.wall_passes).sum();
    let mirror_walls: u64 = runs.iter().map(|(_, c)| c.report.wall_passes).sum();
    let mirror_misses: u64 = runs.iter().map(|(_, c)| c.report.list_misses).sum();
    println!(
        "[{}] M0 (e): WaterMd's three runs: {} force passes, {} pairs missing from pair_list(), {} passes past a wall; Mirror's: walls pushed at {} passes, {} pairs missing from the shadow list, the shadow list equal to pair_list() at {} of {} passes",
        profile(),
        passes,
        missing,
        walls,
        mirror_walls,
        mirror_misses,
        shadow_compared - shadow_differ,
        shadow_compared
    );
    for (n, c) in &runs {
        println!(
            "[{}]   {n}: {} of {} passes past a wall ({} below the floor, {} above the ceiling; deepest {:.6} A), first {}",
            profile(),
            c.wall_passes,
            c.passes,
            c.floor_passes,
            c.ceil_passes,
            c.deepest,
            c.first_wall.as_deref().unwrap_or("none")
        );
    }
    assert_eq!(missing, 0, "M0 (e) red: the neighbour list misses pairs");
    assert_eq!(mirror_misses, 0, "M0 (e) red: Mirror's shadow list misses pairs");
    assert_eq!(shadow_compared, passes, "M0 (e) red: the shadow list was not compared at every pass");
    assert_eq!(shadow_differ, 0, "M0 (e) red: Mirror's shadow list differs from pair_list()");
    assert_eq!(mirror_walls as usize, walls, "M0 (e) red: Mirror's count of passes past a wall is not WaterMd's");
}

#[test]
fn m0_f_no_printed_value_is_a_decimal_tie() {
    let l = lockstep();
    println!(
        "[{}] M0 (f): {} values of the regenerated record; ties {:?} (Mirror), {:?} (WaterMd, reported)",
        profile(),
        l.values_checked,
        l.ties_mirror,
        l.ties_water
    );
    assert_eq!(l.values_checked, 3 + 2160 + 2);
    assert!(l.ties_mirror.is_empty(), "M0 (f) red: {:?}", l.ties_mirror);
}

#[test]
fn m3_read_on_mirror_regenerates_the_record() {
    let l = lockstep_const5();
    // reported with M0: M3 is the gate's, on the kernel; on Mirror it holds whenever M0 (a) and (c) hold
    if !l.m3_mirror.is_empty() {
        println!("[{}] M3 on Mirror: {:?}", profile(), &l.m3_mirror[..l.m3_mirror.len().min(4)]);
    }
    assert!(l.m3_mirror.is_empty(), "Mirror's quench end does not print the record");
}

#[test]
fn decimal_tie_check_convicts_ties() {
    assert!(is_decimal_tie(0.5, 0));
    assert!(is_decimal_tie(2.5, 0));
    assert!(is_decimal_tie(-0.125, 2));
    assert!(!is_decimal_tie(0.1, 1));
    assert!(!is_decimal_tie(1.0000005, 6), "1.0000005 is not exactly representable");
    assert!(is_decimal_tie(0.0000005f64 * 0.0 + 0.5, 0));
    assert!(!is_decimal_tie(0.25, 2));
    assert!(is_decimal_tie(0.25, 1));
}

// ------------------------------------------------------------------ the table, M9, and the scripts

#[test]
fn the_table_reads_back_and_regenerates() {
    let t = table();
    let text = std::fs::read_to_string(concat!(env!("CARGO_MANIFEST_DIR"), "/../../kernel/src_s5/9a_table5.wat")).unwrap();
    assert_eq!(table_wat(&t), text, "9a_table5.wat is table_wat of its own bytes");
    let again = Table5::build(&t.values());
    println!(
        "[{}] the table: SCENE0 regenerated here {}, SCENE1 {}, CONST5 {}; fnv0 0x{:016x}, fnv1 0x{:016x}",
        profile(),
        if again.scene0 == t.scene0 { "equal" } else { "DIFFERS" },
        if again.scene1 == t.scene1 { "equal" } else { "DIFFERS" },
        if again.const5 == t.const5 { "equal" } else { "DIFFERS" },
        t.fnv0(),
        t.fnv1()
    );
    assert!(again == t, "the table's scenes or CONST5 differ from this build's regeneration");
    let (side, floor, ceil, rows) = t.scene_rows(1);
    assert_eq!(rows.len(), 144);
    assert_eq!((side, floor, ceil), (18.630983, -10.815491, 12.0));
}

#[test]
fn m9_every_region_is_disjoint_and_inside_page_488() {
    let r = regions();
    for pair in r.windows(2) {
        assert!(pair[0].end <= pair[1].base, "{:?} overlaps {:?}", pair[0], pair[1]);
    }
    for x in &r {
        assert!(x.base < x.end && x.end <= MEMORY_END, "{x:?} outside 0x1E90000");
    }
    assert_eq!(MEMORY_END, 0x1E9_0000);
    println!("[{}] M9 region row: {} regions of S0 to S5 and SCR5, pairwise disjoint, the last ending at 0x{:X}", profile(), r.len(), r.last().unwrap().end);
}

#[test]
fn every_script_holds_the_specs_assertions() {
    let out = big(|| {
        let t = table();
        let v = t.values();
        let clock = std::time::Instant::now();
        let quench = run_quench5(&t);
        let rows5 = rows5_rows(t_rows5_x().0, t_rows5_x().1);
        let m2 = run_m2(&t, &m2_tables(v.x6, v.x12).iter().map(|(_, b)| b.clone()).collect::<Vec<_>>());
        let slab0 = run_slab5(&t, 0);
        let slab1 = run_slab5(&t, 1);
        let rows = run_rows5(&t, &rows5);
        let framed = run_framed5(&t);
        let wall = run_wall5(&t, None);
        let wallb = run_wall5(&t, Some(&rows5));
        let fence = run_fence5(&t);
        (clock.elapsed().as_secs_f64(), quench, m2, slab0, slab1, rows, framed, wall, wallb, fence)
    });
    let (secs, quench, m2, slab0, slab1, rows, framed, wall, wallb, fence) = out;
    let p = profile();
    println!("[{p}] the eight scripts and M2 on Mirror: {secs:.1} s");
    let named: [(&str, &Report); 8] = [
        ("quench5", &quench.report),
        ("slab5(0)", &slab0.report),
        ("slab5(1)", &slab1.report),
        ("rows5", &rows.report),
        ("framed5", &framed.report),
        ("wall5", &wall.report),
        ("wall5b", &wallb.report),
        ("fence5", &fence.report),
    ];
    for (n, r) in &named {
        println!(
            "[{p}]   {n:9} SHAKE max {} sweeps, {} at 200; round ties {}; ledger peak {}; list rebuilds {}, largest kept move {:.5} A, misses {}; walls pushed at {} of {} passes; ekmean sums {}",
            r.shake_max_sweeps,
            r.shake_cap_hits,
            r.round_ties,
            r.ledger_peak,
            r.list_rebuilds,
            r.moved_peak2.sqrt(),
            r.list_misses,
            r.wall_passes,
            r.force_passes,
            r.ekmean_sums
        );
        assert_eq!(r.list_misses, 0);
        assert!(r.ledger_peak < 256);
    }
    // M0 (e)'s wall reading on Mirror's slab scripts, printed (M0 (e) asserts it on the three WaterMd runs)
    println!(
        "[{p}]   M0 (e) on Mirror's slab scripts, passes at which a wall pushed: {}",
        named[..5].iter().map(|(n, r)| format!("{n} {} of {}", r.wall_passes, r.force_passes)).collect::<Vec<_>>().join(", ")
    );
    println!("[{p}]   quench5 end: T {:.4} K, state 0x{:016x}; M2 scenes {:?}, tables {:?}", quench.temp, quench.state, m2.scenes, m2.tables);
    assert_eq!(m2.scenes, vec![(0, 1), (0, 2), (1, 2), (1, 2), (1, 2), (1, 2)]);
    assert_eq!(m2.tables, vec![(0, 1), (0, 1), (0, 1)]);
    for s in [&slab0, &slab1, &rows] {
        assert_eq!(s.init_ret, 1);
    }
    println!(
        "[{p}]   slab5(0): wander {:.6e}, mom peak {:.3e} against bound {:.3e}, O-H peak deviation {:.3e}; slab5(1) ledger {}; rows5 end etest {:.6}",
        slab0.wander,
        slab0.mom_peak,
        slab0.mom_bound,
        slab0.oh_peak,
        slab1.ledger_count,
        rows.steps.last().map(|r| r.etest).unwrap_or(f64::NAN)
    );
    // framed5: the counts the gates read (M4, M6, M7 are the gate's; printed here)
    let last = framed.frames.last().unwrap();
    println!(
        "[{p}]   framed5: ledger {} rows, transitions {}, refusals {}, across {}, live {}, maxdeg {}, fine {}, skip {}, wander {:.4}",
        framed.ledger_count,
        last.transitions,
        last.refusals,
        last.across,
        last.live,
        last.maxdeg,
        last.fine,
        last.skip,
        last.wander
    );
    // the fence's hand counts (SCAFFOLD.md section 15.4, M6), read on Mirror and printed
    let refusals: Vec<i32> = fence.recs[3..].iter().map(|r| r.refusals).collect();
    let end = fence.recs.last().unwrap();
    let ledger: Vec<(i64, i32, i32, f64, f64)> = fence
        .ledger
        .chunks(32)
        .map(|r| {
            (
                i64::from_le_bytes(r[0..8].try_into().unwrap()),
                i32::from_le_bytes(r[8..12].try_into().unwrap()),
                i32::from_le_bytes(r[12..16].try_into().unwrap()),
                f64::from_le_bytes(r[16..24].try_into().unwrap()),
                f64::from_le_bytes(r[24..32].try_into().unwrap()),
            )
        })
        .collect();
    println!(
        "[{p}]   fence5: init refusals {:?}; refusals {:?} (hand 8, 8, 16, 16, 24, 24); across {} (1); live {} (1); transitions {} (4); fine {} (48); skip {} (8)",
        fence.recs.iter().map(|r| r.init_refusals).collect::<Vec<_>>(),
        refusals,
        end.across,
        end.live,
        end.transitions,
        end.fine,
        end.skip
    );
    for row in &ledger {
        println!("[{p}]     ledger row t {} tier {} dir {} quantity {:.13} price {}", row.0, row.1, row.2, row.3, row.4);
    }
    // wall5: the molecules are pushed back (M11's reading)
    for (n, w) in [("wall5", &wall), ("wall5b", &wallb)] {
        let last = w.steps.last().unwrap();
        println!(
            "[{p}]   {n}: epot0 {:.12} (centres of mass z {:.6}, {:.6}; floor {:.6}, ceiling {:.1}); after 8 steps oxygen vz {:.6}, {:.6}",
            w.epot0, w.zc[0], w.zc[1], w.floor, w.ceil, last.vz[0], last.vz[1]
        );
        assert_eq!(w.init_ret, 1);
    }
}

/// `rows5`'s `x6`, `x12` as `examples/pin5.rs` forms them (`powi` on constant operands).
fn t_rows5_x() -> (f64, f64) {
    const S: f64 = 3.0;
    const RC5: f64 = 5.5;
    ((S / RC5).powi(6), (S / RC5).powi(12))
}
