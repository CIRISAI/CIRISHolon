//! CARRY-WALL-1: the read of `conformance/unify/CARRY_WALL1_STAKE.md` (frozen at `5af8892a`).
//! `1/alpha(M_s) = t` imposed in TRIPLET-C1's solve with `alpha_s(M_Z)` freed, for every TRIPLET-1 survivor.
//!
//! `cargo run --release -p holon-unify --example carry_wall1 -- <mode>`, mode one of:
//!   `gates`   the gates G-REPLAY, G-C2B, G-EIGHT, G-ROOT, G-ERR and the check C-MONO, green or red
//!   `plant <name>`  the same with one plant switched on: replay, c2b, eight, root, err, mono
//!   `floors`  the floor `F` of every survivor (`floors.tsv`)
//!   `read`    lines WALL and PROTON for every survivor, the campaign's statement and the lines printed beside
//! `CW1_THREADS=n` runs the survivor loops on n threads (default 1). The output is the same for every n.
//! Exits 0 when every gate is green (in `gates` and `plant`, 1 when one is red); `floors` and `read` exit 0.

use holon_unify::boundary::*;
use holon_unify::proton::SUPER_K_E_PI0_YEARS;
use holon_unify::spectrum::Record;
use holon_unify::triplet::{setup_for, solve_m_hc, survivors, Setup, Unif};
use holon_unify::Refuse;
use std::f64::consts::PI;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Mutex;

const X_LO: f64 = 1.0 + 1e-9;
const X_CAP: f64 = 3000.0;
const HALVINGS: usize = 60;
const ROOT_TOL: f64 = 1e-8;
const D_TOL_GATE: f64 = 1e-6;
const AS_C: f64 = 0.1180;
const AS_S: f64 = 0.0009;
const PDG_TARGETS: [(&str, f64); 2] = [("MS-bar SU(5)", 25.2654), ("MS-bar SO(10)", 25.3449)];
const RUN_TXT: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../conformance/unify/TRIPLET_C1_RUN.txt");

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum Plant { None, Replay, C2b, Eight, Root, Err, Mono }

fn why(e: &Refuse) -> String {
    match e { Refuse::OutOfRange(m) | Refuse::NotFinite(m) => (*m).to_string() }
}

/// The refusals of the stake's section 2 table that route to WALL-REFUSED. Anything else is a G-ERR fault.
fn routed(e: &Refuse) -> bool {
    match e {
        Refuse::NotFinite(_) => true,
        Refuse::OutOfRange(m) => {
            *m == "no crossing above the cutoff at the lowest compactification scale"
                || *m == ABOVE_PLANCK
                || *m == "D does not change sign over alpha_s in [0.085, 0.140]"
        }
    }
}

/// One evaluation at `x` with `alpha_s` freed: conditions 1 and 2 solved, the crossing returned.
#[derive(Clone, Copy, Debug)]
struct Eval { x: f64, alpha_s: f64, m_c: f64, u: Unif }

fn eval_at(s: &Setup, x: f64) -> Result<Eval, Refuse> {
    let a = alpha_s_at_fixed_x(s, Variant::Standard, x)?;
    let mut s2 = s.clone();
    s2.cfg.inputs.alpha_s = a;
    match solve_fixed_x(&s2, Variant::Standard, x)? {
        Some((m_c, u)) => Ok(Eval { x, alpha_s: a, m_c, u }),
        None => Err(Refuse::OutOfRange(ABOVE_PLANCK)),
    }
}

/// The bisection on `ln x` for `inv_g(x) = t` on `[lo, hi]`, `halvings` steps. Returns the points visited
/// (for C-MONO) and the end point. Errors propagate.
struct Bisect { pts: Vec<(f64, f64)>, root: Eval }

fn bisect(s: &Setup, t: f64, lo: Eval, hi: Eval, halvings: usize) -> Result<Bisect, Refuse> {
    let (mut a, mut b) = (lo.x.ln(), hi.x.ln());
    let mut pts = vec![(lo.x, lo.u.inv_g), (hi.x, hi.u.inv_g)];
    let mut last = lo;
    for _ in 0..halvings {
        let m = 0.5 * (a + b);
        let e = eval_at(s, m.exp())?;
        pts.push((e.x, e.u.inv_g));
        if e.u.inv_g - t < 0.0 { a = m; } else { b = m; }
        last = e;
    }
    let mid = 0.5 * (a + b);
    let root = if halvings == 0 { last } else { eval_at(s, mid.exp())? };
    pts.push((root.x, root.u.inv_g));
    Ok(Bisect { pts, root })
}

/// Amendment 1: a fall in `1/alpha` above twice the derived solve tolerance between points sorted by `x`.
const MONO_TOL: f64 = 2.2e-9;

fn monotone(pts: &[(f64, f64)]) -> bool {
    let mut v = pts.to_vec();
    v.sort_by(|p, q| p.0.partial_cmp(&q.0).unwrap());
    v.windows(2).all(|w| w[0].1 - w[1].1 <= MONO_TOL)
}

/// Amendment 1: G-ERR's precondition, read before a survivor's solve.
fn precondition(r: &Record, s: &Setup) -> bool {
    r.t_susy.is_finite() && r.t_susy > 0.0 && s.cfg.m_susy.is_finite() && s.cfg.m_susy > 0.0
}

/// The outcome of line WALL for one survivor at one target.
#[derive(Clone, Debug)]
enum Wall {
    Refused(String),
    NoRoot,
    Root { e: Eval, mono: bool },
    Fault(String),
}

/// The survivor's bracket end: `x_C1` for a C1-rooted survivor, `X_CAP` for the rest.
fn wall_line(s: &Setup, t: f64, x_hi: f64, halvings: usize) -> Wall {
    let lo = match eval_at(s, X_LO) {
        Ok(e) => e,
        Err(e) if routed(&e) => return Wall::Refused(why(&e)),
        Err(e) => return Wall::Fault(why(&e)),
    };
    let hi = match eval_at(s, x_hi) {
        Ok(e) => e,
        Err(e) if routed(&e) => return Wall::Refused(why(&e)),
        Err(e) => return Wall::Fault(why(&e)),
    };
    let (gl, gh) = (lo.u.inv_g - t, hi.u.inv_g - t);
    if !(gl.is_finite() && gh.is_finite()) { return Wall::Fault("not finite".into()); }
    if (gl < 0.0) == (gh < 0.0) { return Wall::NoRoot; }
    match bisect(s, t, lo, hi, halvings) {
        Ok(b) => Wall::Root { e: b.root, mono: monotone(&b.pts) },
        Err(e) if routed(&e) => Wall::Refused(why(&e)),
        Err(e) => Wall::Fault(why(&e)),
    }
}

fn branch_wall(w: &Wall) -> &'static str {
    match w {
        Wall::Refused(_) => "WALL-REFUSED",
        Wall::NoRoot => "WALL-NO-ROOT",
        Wall::Fault(_) => "WALL-NOT-READ",
        Wall::Root { e, .. } => {
            let v = e.alpha_s;
            if 1.01 * v >= AS_C - AS_S && 0.99 * v <= AS_C + AS_S { "WALL-MET" }
            else if 0.99 * v > AS_C + AS_S { "WALL-HIGH" } else { "WALL-LOW" }
        }
    }
}

/// TRIPLET-C1's own path for one survivor (strong coupling measured), as `triplet_c1.rs` runs it.
struct C1 { m_hc: f64, m_g: f64, tower: Result<Tower, Refuse>, life: Option<Lifetimes> }

fn c1_work(r: &Record) -> C1 {
    let s = setup_for(r);
    let (m_hc, ua) = match solve_m_hc(&s) {
        Ok(x) => x,
        Err(e) => return C1 { m_hc: f64::NAN, m_g: f64::NAN, tower: Err(e), life: None },
    };
    let tower = solve_tower(&s, Variant::Standard);
    let life = match &tower { Ok(t) => lifetimes(t, m_hc).ok(), Err(_) => None };
    C1 { m_hc, m_g: ua.m_g, tower, life }
}

/// The row exactly as `triplet_c1.rs` prints it.
fn c1_row(name: &str, idx: usize, r: &Record, o: &C1) -> String {
    let s_req = 0.75 * (o.m_g / o.m_hc).ln();
    match &o.tower {
        Ok(t) => {
            let l = o.life.as_ref();
            format!("  {:<15} {:>6} {:>8.1} {:>11.3e} {:>11.3e} {:>8.4} | {:>7.4} {:>7.4} {:>11.3e} {:>11.3e} {:>6} {:>7.3} | {:>11.3e} {:>11.3e} {:>11.3e}",
                name, idx, r.t_susy, o.m_hc, o.m_g, s_req, t.x, t.x.ln(), t.m_c, t.m_s, t.levels, t.unif.inv_g,
                l.map_or(f64::NAN, |l| l.sharp), l.map_or(f64::NAN, |l| l.zeta), l.map_or(f64::NAN, |l| l.sharp_full_tower))
        }
        Err(e) => format!("  {:<15} {:>6} {:>8.1} {:>11.3e} {:>11.3e} {:>8.4} | refused: {}", name, idx, r.t_susy, o.m_hc, o.m_g, s_req, why(e)),
    }
}

fn par_map<T: Send, F: Fn(usize) -> T + Sync>(n: usize, f: F) -> Vec<T> {
    let threads: usize = std::env::var("CW1_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(1usize).max(1);
    let next = AtomicUsize::new(0);
    let out: Mutex<Vec<Option<T>>> = Mutex::new((0..n).map(|_| None).collect());
    std::thread::scope(|sc| {
        for _ in 0..threads {
            sc.spawn(|| loop {
                let i = next.fetch_add(1, Ordering::SeqCst);
                if i >= n { break; }
                let v = f(i);
                out.lock().unwrap()[i] = Some(v);
                if i % 250 == 0 { eprintln!("  survivor {i} of {n}"); }
            });
        }
    });
    out.into_inner().unwrap().into_iter().map(|o| o.expect("every index visited")).collect()
}

fn root_tower(e: &Eval) -> Tower {
    Tower { m_c: e.m_c, m_s: e.m_c * e.x, x: e.x, levels: levels_below(e.x), unif: e.u }
}

// ---------------------------------------------------------------- the gates

fn gates(plant: Plant) -> bool {
    let sv = survivors();
    let reps = representatives(sv);
    let med = reps[0].1;
    let mut green = true;
    println!("CARRY-WALL-1 gates (plant: {:?})", plant);

    // G-REPLAY
    let file = std::fs::read_to_string(RUN_TXT).expect("TRIPLET_C1_RUN.txt");
    let lines: Vec<&str> = file.lines().collect();
    let mut ok = true;
    println!("G-REPLAY: the five representatives through TRIPLET-C1's path, against TRIPLET_C1_RUN.txt lines 7 to 11");
    for (k, (name, idx)) in reps.iter().enumerate() {
        let mut r = sv[*idx];
        if plant == Plant::Replay && *idx == med { r.t_susy *= 1.01; }
        let o = c1_work(&r);
        let row = c1_row(name, *idx, &r, &o);
        let want = lines[6 + k];
        let eq = row == want;
        ok &= eq;
        let inv6 = o.tower.as_ref().map_or(f64::NAN, |t| t.unif.inv_g);
        println!("  {} {}  [gate-only 1/alpha {:.6}]", if eq { "equal  " } else { "DIFFERS" }, row, inv6);
        if !eq { println!("  record  {}", want); }
    }
    println!("  G-REPLAY: {}", if ok { "green" } else { "RED" });
    green &= ok;

    // G-C2B
    let s_med = setup_for(&sv[med]);
    let x10 = if plant == Plant::C2b { 9.0 } else { 10.0 };
    let a10 = alpha_s_at_fixed_x(&s_med, Variant::Standard, x10);
    let a100 = alpha_s_at_fixed_x(&s_med, Variant::Standard, 100.0);
    let (s10, s100) = (a10.as_ref().map_or("refused".to_string(), |a| format!("{:.4}", a)),
        a100.as_ref().map_or("refused".to_string(), |a| format!("{:.4}", a)));
    let ok = s10 == "0.1133" && s100 == "0.1087";
    println!("G-C2B: alpha_s at the median, x = {x10} and 100: {s10}, {s100} against 0.1133, 0.1087: {}", if ok { "green" } else { "RED" });
    green &= ok;

    // G-EIGHT
    let target = if plant == Plant::Eight { 25.13 } else { 8.0 * PI };
    let ok = target.to_bits() == 0x403921FB54442D18;
    println!("G-EIGHT: the target's bits {:#018X} against 0x403921FB54442D18: {}", target.to_bits(), if ok { "green" } else { "RED" });
    green &= ok;

    // G-ROOT and C-MONO on the control target 27.0 at the median
    let halv = if plant == Plant::Root { 4 } else { HALVINGS };
    let mut ok = false;
    let mut mono_ok = false;
    match (eval_at(&s_med, X_LO), eval_at(&s_med, X_CAP)) {
        (Ok(lo), Ok(hi)) => match bisect(&s_med, 27.0, lo, hi, halv) {
            Ok(mut b) => {
                let res = (b.root.u.inv_g - 27.0).abs();
                ok = res <= ROOT_TOL && b.root.u.d.abs() <= D_TOL_GATE;
                if plant == Plant::Mono { let n = b.pts.len(); b.pts[n - 1].1 = -b.pts[n - 1].1; }
                mono_ok = monotone(&b.pts);
                println!("G-ROOT: control target 27.0 at the median, bracket [X_LO, X_CAP]: root x = {:.6}, 1/alpha = {:.12}, residual {:.3e}, D = {:.3e}, alpha_s = {:.6}: {}",
                    b.root.x, b.root.u.inv_g, res, b.root.u.d, b.root.alpha_s, if ok { "green" } else { "RED" });
            }
            Err(e) => println!("G-ROOT: the control's bisection refuses: {}: RED", why(&e)),
        },
        (a, b) => println!("G-ROOT: the control's bracket refuses: lo {:?}, hi {:?}: RED",
            a.err().map(|e| why(&e)), b.err().map(|e| why(&e))),
    }
    println!("C-MONO (a check): the control's bisection points monotone in x: {}", if mono_ok { "yes" } else { "NOT MONOTONE" });
    green &= ok;

    // G-ERR on the median's wall line at 8 pi (and the plant's m_S = -1)
    let mut s_err = setup_for(&sv[med]);
    if plant == Plant::Err { s_err.cfg.m_susy = -1.0; }
    let pre = precondition(&sv[med], &s_err);
    let w = wall_line(&s_err, 8.0 * PI, 1.2765, HALVINGS);
    let ok = pre && !matches!(w, Wall::Fault(_));
    println!("G-ERR: precondition (T_SUSY and m_S finite and positive): {}; the median's wall line, every Err inside the table: {:?}: {}",
        if pre { "met" } else { "FAILED" }, branch_wall(&w), if ok { "green" } else { "RED" });
    if let Wall::Fault(m) = &w { println!("  the Err outside the table: {m}"); }
    green &= ok;

    println!("gates: {}", if green { "ALL GREEN" } else { "RED" });
    green
}

// ---------------------------------------------------------------- the floors and the read

struct Line {
    c1_x: Option<f64>,
    c1_inv: Option<f64>,
    c1_refusal: Option<String>,
    floor: Result<Eval, String>,
    wall: Wall,
    beside: Vec<Wall>,
    m_hc: f64,
}

fn line_for(r: &Record, with_wall: bool) -> Line {
    let s = setup_for(r);
    assert!(precondition(r, &s), "G-ERR precondition failed: T_SUSY or m_S not finite and positive");
    let c1 = c1_work(r);
    let (c1_x, c1_inv, c1_refusal) = match &c1.tower {
        Ok(t) => (Some(t.x), Some(t.unif.inv_g), None),
        Err(e) => (None, None, Some(why(e))),
    };
    let floor = eval_at(&s, X_LO).map_err(|e| why(&e));
    let x_hi = c1_x.unwrap_or(X_CAP);
    let (wall, beside) = if with_wall {
        let w = wall_line(&s, 8.0 * PI, x_hi, HALVINGS);
        let b = PDG_TARGETS.iter().map(|(_, t)| wall_line(&s, *t, x_hi, HALVINGS)).collect();
        (w, b)
    } else {
        (Wall::NoRoot, vec![])
    };
    Line { c1_x, c1_inv, c1_refusal, floor, wall, beside, m_hc: c1.m_hc }
}

fn floors() {
    let sv = survivors();
    let n = sv.len();
    let lines = par_map(n, |i| line_for(&sv[i], false));
    println!("# CARRY-WALL-1 floors: F = 1/alpha(M_s) at x = 1 + 1e-9 with alpha_s(M_Z) freed (conditions 1 and 2), every TRIPLET-1 survivor");
    println!("# idx\tT_SUSY\tC1\tx_C1\t1/alpha_C1\tF\talpha_s_at_F\tM_c_at_F\tF_minus_8pi");
    for (i, l) in lines.iter().enumerate() {
        let c1 = if l.c1_x.is_some() { "rooted".to_string() } else { format!("refused: {}", l.c1_refusal.clone().unwrap_or_default()) };
        match &l.floor {
            Ok(e) => println!("{}\t{:.1}\t{}\t{}\t{}\t{:.6}\t{:.6}\t{:.4e}\t{:.6}", i, sv[i].t_susy, c1,
                l.c1_x.map_or("-".into(), |x| format!("{:.6}", x)), l.c1_inv.map_or("-".into(), |v| format!("{:.6}", v)),
                e.u.inv_g, e.alpha_s, e.m_c, e.u.inv_g - 8.0 * PI),
            Err(m) => println!("{}\t{:.1}\t{}\t{}\t{}\trefused: {}\t-\t-\t-", i, sv[i].t_susy, c1,
                l.c1_x.map_or("-".into(), |x| format!("{:.6}", x)), l.c1_inv.map_or("-".into(), |v| format!("{:.6}", v)), m),
        }
    }
    let fs: Vec<f64> = lines.iter().filter_map(|l| l.floor.as_ref().ok().map(|e| e.u.inv_g)).collect();
    let below = fs.iter().filter(|&&f| f < 8.0 * PI).count();
    let mut v = fs.clone();
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    if !v.is_empty() {
        println!("# floors: {} of {} evaluated; min {:.4} p10 {:.4} median {:.4} p90 {:.4} max {:.4}; below 8 pi: {}",
            v.len(), n, v[0], v[v.len() / 10], v[v.len() / 2], v[(9 * v.len()) / 10], v[v.len() - 1], below);
    }
}

fn wall_cols(w: &Wall) -> String {
    match w {
        Wall::Root { e, mono } => format!("{}\t{:.6}\t{:.6}\t{:.4e}\t{:.4e}\t{}\t{:+.2}\t{}", branch_wall(w), e.x, e.alpha_s, e.m_c, e.m_c * e.x,
            levels_below(e.x), (e.alpha_s - AS_C) / AS_S, if *mono { "mono" } else { "NOT-MONO" }),
        Wall::Refused(m) => format!("{}\t{}", branch_wall(w), m),
        Wall::Fault(m) => format!("{}\t{}", branch_wall(w), m),
        Wall::NoRoot => branch_wall(w).to_string(),
    }
}

fn read() {
    let sv = survivors();
    let n = sv.len();
    let reps = representatives(sv);
    let lines = par_map(n, |i| line_for(&sv[i], true));
    let mut order: Vec<usize> = reps.iter().map(|r| r.1).collect();
    for i in 0..n { if !order.contains(&i) { order.push(i); } }
    println!("CARRY-WALL-1 read: 1/alpha(M_s) = 8 pi imposed, alpha_s(M_Z) freed; TRIPLET-C1's solve (tan beta 48.9, PDG24, two loops, DR-bar at T_SUSY, sharp rule)");
    println!("bar: alpha_s in [0.11594, 0.12010] (HALF-1's 1 % rule on 0.1180 +- 0.0009)");
    println!("# idx\tline WALL\tx\talpha_s\tM_c\tM_s\tlevels\tsigma\tC-MONO\t| PROTON\ttau_sharp\ttau_zeta");
    let mut counts = std::collections::BTreeMap::<&str, usize>::new();
    let mut proton = std::collections::BTreeMap::<&str, usize>::new();
    let mut roots_as: Vec<f64> = vec![];
    for &i in &order {
        let l = &lines[i];
        let b = branch_wall(&l.wall);
        *counts.entry(b).or_insert(0) += 1;
        let (pb, ts, tz) = match &l.wall {
            Wall::Root { e, .. } => {
                roots_as.push(e.alpha_s);
                match lifetimes(&root_tower(e), l.m_hc) {
                    Ok(lt) => (if lt.sharp >= SUPER_K_E_PI0_YEARS { "PROTON-ABOVE" } else { "PROTON-BELOW" }, format!("{:.4e}", lt.sharp), format!("{:.4e}", lt.zeta)),
                    Err(e) => ("PROTON-NOT-READ", why(&e), "-".into()),
                }
            }
            _ => ("PROTON-NOT-READ", "-".into(), "-".into()),
        };
        *proton.entry(pb).or_insert(0) += 1;
        let rep = reps.iter().find(|r| r.1 == i).map(|r| r.0).unwrap_or("");
        println!("{}\t{}\t| {}\t{}\t{}\t{}", i, wall_cols(&l.wall), pb, ts, tz, rep);
    }
    println!("\ncounts, line WALL at 8 pi: {:?}", counts);
    println!("counts, line PROTON: {:?}", proton);
    let statement = if roots_as.is_empty() { "STATEMENT-NONE".to_string() } else {
        let mut v = roots_as.clone();
        v.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let medv = v[v.len() / 2];
        let met = v.iter().filter(|&&a| 1.01 * a >= AS_C - AS_S && 0.99 * a <= AS_C + AS_S).count();
        println!("wall roots: {}; alpha_s min {:.6} median {:.6} max {:.6}; met {} of {} ({:.4})", v.len(), v[0], medv, v[v.len() - 1], met, v.len(), met as f64 / v.len() as f64);
        if 1.01 * medv >= AS_C - AS_S && 0.99 * medv <= AS_C + AS_S { "STATEMENT-MET".into() } else { "STATEMENT-OFF".into() }
    };
    println!("campaign statement: {statement}");

    // beside: the MS-bar targets
    for (k, (name, t)) in PDG_TARGETS.iter().enumerate() {
        let mut c = std::collections::BTreeMap::<&str, usize>::new();
        let mut v: Vec<f64> = vec![];
        for l in &lines {
            *c.entry(branch_wall(&l.beside[k])).or_insert(0) += 1;
            if let Wall::Root { e, .. } = &l.beside[k] { v.push(e.alpha_s); }
        }
        v.sort_by(|a, b| a.partial_cmp(b).unwrap());
        let m = if v.is_empty() { "none".to_string() } else { format!("alpha_s min {:.6} median {:.6} max {:.6}", v[0], v[v.len() / 2], v[v.len() - 1]) };
        println!("beside, target {} ({}): {:?}; {}", t, name, c, m);
    }

    // beside: sin^2 theta_W freed in place of alpha_s, at the three C1-rooted representatives
    for (name, idx) in reps.iter() {
        if lines[*idx].c1_x.is_none() { continue; }
        let base = setup_for(&sv[*idx]);
        let f = |s2w: f64| -> Result<f64, Refuse> {
            let mut s = base.clone();
            s.cfg.inputs.sin2_theta_w = s2w;
            Ok(solve_tower(&s, Variant::Standard)?.unif.inv_g - 8.0 * PI)
        };
        let (mut a, mut b) = (0.2250, 0.2400);
        let out = match (f(a), f(b)) {
            (Ok(fa), Ok(fb)) if (fa < 0.0) != (fb < 0.0) => {
                for _ in 0..50 {
                    let m = 0.5 * (a + b);
                    match f(m) { Ok(fm) => { if (fm < 0.0) == (fa < 0.0) { a = m } else { b = m } } Err(_) => break }
                }
                format!("sin^2 theta_W = {:.6} (measured 0.23122)", 0.5 * (a + b))
            }
            (Ok(fa), Ok(fb)) => format!("no root on [0.2250, 0.2400]: 1/alpha - 8 pi = {:.4} and {:.4} at the ends", fa, fb),
            (ra, rb) => format!("refused at an end: {:?} {:?}", ra.err().map(|e| why(&e)), rb.err().map(|e| why(&e))),
        };
        println!("beside, sin^2 theta_W freed with alpha_s at 0.1179, {}: {}", name, out);
    }
    // beside: the other identification, arithmetic
    println!("beside, the other identification g5^2 M_s = 1/2: 1/alpha_4 = 4 pi^2 x >= {:.4} for x > 1; no root (the stake's arithmetic)", 4.0 * PI * PI);
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mode = args.get(1).map(|s| s.as_str()).unwrap_or("");
    match mode {
        "gates" => std::process::exit(if gates(Plant::None) { 0 } else { 1 }),
        "plant" => {
            let p = match args.get(2).map(|s| s.as_str()) {
                Some("replay") => Plant::Replay, Some("c2b") => Plant::C2b, Some("eight") => Plant::Eight,
                Some("root") => Plant::Root, Some("err") => Plant::Err, Some("mono") => Plant::Mono,
                _ => { eprintln!("plant: replay | c2b | eight | root | err | mono"); std::process::exit(2) }
            };
            std::process::exit(if gates(p) { 0 } else { 1 })
        }
        "floors" => floors(),
        "read" => read(),
        _ => { eprintln!("mode: gates | plant <name> | floors | read"); std::process::exit(2) }
    }
}
