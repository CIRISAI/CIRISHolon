//! HIGGS-1 (`conformance/unify/HIGGS1_STAKE.md`, frozen at 3d92eb7b): the light Higgs in Eq. (9) of hep-ph/9504316 on
//! HALF-1's boundary (the meeting at 1.353e16 GeV, 1/alpha_U at the reading), at the joint root where alpha_em fixes the
//! partner scale and the tau at y_U = 1/sqrt 3 fixes tan beta, in the degenerate spectrum; line Z at X_t = 0, line X the
//! |X_t| / M_SUSY the measured 125.25 GeV asks.
//!
//! Modes: `gates [--plant P-...]` (G-PIN-LL, G-PIN-M, G-PIN-H, G-TOP, G-MAX; the cell gates G-MONO, G-ROOT, G-ERR are
//! taken over the cells and printed by `read`), `read [--plant P-...]` (every cell, its two lines' branches, the EV lines
//! G-NODE's Node host reads, and what is printed beside).
//! Roots copied from `third_top.rs` (adbde255, `root`) and `half1.rs` (5cd181af, `bisect`); masses.rs is byte-identical
//! at both and here.
use holon_unify::masses::*;
use std::f64::consts::{PI, SQRT_2};

const M_Z: f64 = 91.1876;
const M_H: f64 = 1.353e16;
const V: f64 = 174.1;
const MH_MEAS: f64 = 125.25;
const BAR_Z: f64 = 3.0;
const ALPHA_EM_INV: f64 = 127.951;
const WIN_L: f64 = 832.7867929490566;
const WIN_U: f64 = 2764.3937694694214;
const READINGS: [(&str, f64); 4] = [("25", 25.0), ("8 pi", 8.0 * PI), ("101/4", 25.25), ("76/3", 76.0 / 3.0)];
const STAKED: usize = 1;

#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant { None, Ll, M, H, Sign, Tree, T2, Pole, Max, Mono, Top, Root, Err }

fn plant_of(s: &str) -> Plant {
    match s {
        "" => Plant::None, "P-LL" => Plant::Ll, "P-M" => Plant::M, "P-H" => Plant::H, "P-SIGN" => Plant::Sign,
        "P-TREE" => Plant::Tree, "P-T2" => Plant::T2, "P-POLE" => Plant::Pole, "P-MAX" => Plant::Max,
        "P-MONO" => Plant::Mono, "P-TOP" => Plant::Top, "P-ROOT" => Plant::Root, "P-ERR" => Plant::Err,
        _ => panic!("unknown plant {s}"),
    }
}

fn y_h(pl: Plant) -> f64 { if pl == Plant::M { 0.5774 } else { 0.5773502691896258 } }

// ---------------------------------------------------------------- Eq. (8) to (11) and (9)

/// Eq. (11): alpha_3(M_t) at one loop from alpha_3(M_Z), b_3 = 11 - 2 N_f / 3, N_f = 5.
fn alpha3_mt(mt_pole: f64, a3mz: f64, pl: Plant) -> f64 {
    let nf = if pl == Plant::Top { 6.0 } else { 5.0 };
    let b3 = 11.0 - 2.0 * nf / 3.0;
    a3mz / (1.0 + b3 / (4.0 * PI) * a3mz * (mt_pole * mt_pole / (M_Z * M_Z)).ln())
}
/// Eq. (8): m_t = M_t / (1 + (4 / 3 pi) alpha_3(M_t)).
fn mt_run(mt_pole: f64, a3: f64) -> f64 { mt_pole / (1.0 + 4.0 / (3.0 * PI) * a3) }

/// `X = 2 x^2 (1 - x^2 / 12)`, x = |X_t| / M_SUSY.
fn xfun(x: f64, pl: Plant) -> f64 {
    let d = if pl == Plant::Max { 6.0 } else { 12.0 };
    let x2 = x * x;
    2.0 * x2 * (1.0 - x2 / d)
}

#[derive(Clone, Copy)]
struct In { ms: f64, tb: f64, mt_pole: f64, a3mz: f64 }

#[derive(Clone, Copy)]
struct Eq9 { mh2: f64, t: f64, mt: f64, a3: f64, bracket: f64 }

/// Eq. (9). `susy_is_ms` takes M_SUSY = m_S (printed beside); `ll` drops the 1/16 pi^2 bracket and the tree correction.
fn eq9(i: &In, x: f64, susy_is_ms: bool, ll: bool, pl: Plant) -> Eq9 {
    let a3 = alpha3_mt(i.mt_pole, i.a3mz, pl);
    let mt = mt_run(i.mt_pole, a3);
    let msusy2 = if susy_is_ms { i.ms * i.ms } else { i.ms * i.ms + mt * mt };
    let m_in_t = if pl == Plant::Pole { mt } else { i.mt_pole };
    let t = if pl == Plant::Mono { 200.0 } else { (msusy2 / (m_in_t * m_in_t)).ln() };
    let xx = xfun(x, pl);
    let c2b = (1.0 - i.tb * i.tb) / (1.0 + i.tb * i.tb);
    let r = mt * mt / (V * V);
    let l16 = 16.0 * PI * PI;
    let s32 = if pl == Plant::Sign { 32.0 * PI * a3 } else { -32.0 * PI * a3 };
    let k2 = 1.5 * r + s32;
    let tt = if pl == Plant::T2 { t } else { t * t };
    let tree_c = if pl == Plant::Tree { 3.0 / (4.0 * PI * PI) } else { 3.0 / (8.0 * PI * PI) };
    let bracket = 0.5 + k2 / l16 * t;
    let mh2 = if ll {
        M_Z * M_Z * c2b * c2b + 3.0 / (4.0 * PI * PI) * mt.powi(4) / (V * V) * (xx / 2.0 + t)
    } else {
        M_Z * M_Z * c2b * c2b * (1.0 - tree_c * r * t)
            + 3.0 / (4.0 * PI * PI) * mt.powi(4) / (V * V) * (xx / 2.0 + t + k2 / l16 * (xx * t + tt))
    };
    Eq9 { mh2, t, mt, a3, bracket }
}

/// rows.mjs's leading log, for G-PIN-LL: m at `m` in both places, M_SUSY = M_S, v = 246.22 / sqrt 2.
fn rows_ll(ms: f64, m: f64, pl: Plant) -> f64 {
    let v = if pl == Plant::Ll { 246.22 } else { 246.22 / SQRT_2 };
    let c2b = (1.0 - 2500.0) / (1.0 + 2500.0);
    let t = (ms * ms / (m * m)).ln();
    (M_Z * M_Z * c2b * c2b + 3.0 / (4.0 * PI * PI) * m.powi(4) / (v * v) * t).sqrt()
}

// ---------------------------------------------------------------- the roots

/// third_top.rs's `root`: tan_beta_H(m_S) on the engine's boundary.
fn root_e(ms: f64, pl: Plant) -> Result<(f64, usize, Pred), String> {
    let yh = y_h(pl);
    let f = |tb: f64| -> Result<f64, String> { predict(&Point::new(ms, tb)).map(|p| p.y_u - yh).map_err(|e| format!("Err at tan beta {tb}: {e:?}")) };
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    let (flo, fhi) = (f(lo)?, f(hi)?);
    if !(flo < 0.0 && fhi > 0.0) { return Err(format!("no bracket: y_u - y_H = {flo:e} at 40, {fhi:e} at 57")); }
    let mut it = 0;
    while it < 45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi { break; }
        if f(mid)? < 0.0 { lo = mid } else { hi = mid }
        it += 1;
    }
    let tb = 0.5 * (lo + hi);
    let p = predict(&Point::new(ms, tb)).map_err(|e| format!("Err at the root {tb}: {e:?}"))?;
    Ok((tb, it, p))
}

/// HALF-1's evaluation at (m_S, tan beta) on a boundary: y = solve_yu, then flow to M_Z.
fn eval_h(ms: f64, tb: f64, g: &Gut) -> Result<(f64, f64, f64), String> {
    let p = Point::new(ms, tb);
    let y = solve_yu(&p, g).map_err(|e| format!("solve_yu Err at m_S {ms:e} tan beta {tb}: {e:?}"))?;
    let s = flow(&p, g, [y; 3], M_Z).map_err(|e| format!("flow Err at m_S {ms:e}: {e:?}"))?;
    Ok((5.0 / 3.0 * s[0] + s[1], 1.0 / s[2], y))
}

/// half1.rs's `bisect`: the root in m_S of 1/alpha_em(M_Z) - 127.951 on [300, 5000], 45 halvings or fewer when the
/// midpoint equals an end; returns the root and (1/alpha_em, alpha_s, y) there.
fn bisect_ms(tb: f64, g: &Gut) -> Result<(f64, (f64, f64, f64)), String> {
    let (mut lo, mut hi) = (300.0f64, 5000.0f64);
    let (elo, ehi) = (eval_h(lo, tb, g)?, eval_h(hi, tb, g)?);
    let (mut flo, fhi) = (elo.0 - ALPHA_EM_INV, ehi.0 - ALPHA_EM_INV);
    if (flo > 0.0) == (fhi > 0.0) && flo != 0.0 && fhi != 0.0 { return Err(format!("no m_S bracket at tan beta {tb}")); }
    for _ in 0..45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi { break; }
        let e = eval_h(mid, tb, g)?;
        let fm = e.0 - ALPHA_EM_INV;
        if (fm > 0.0) == (flo > 0.0) { lo = mid; flo = fm; } else { hi = mid; }
    }
    let root = 0.5 * (lo + hi);
    Ok((root, eval_h(root, tb, g)?))
}

/// The joint root on HALF-1's boundary at reading r: tan beta on [40, 57], 45 halvings, of y(m_S(tan beta)) - 1/sqrt 3.
fn joint_root(r: f64, pl: Plant) -> Result<(f64, f64, usize, (f64, f64, f64)), String> {
    let g = Gut { m_u: M_H, inv_u: r };
    let yh = y_h(pl);
    let f = |tb: f64| -> Result<(f64, f64, (f64, f64, f64)), String> {
        let (ms, e) = bisect_ms(tb, &g)?;
        Ok((e.2 - yh, ms, e))
    };
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    let (flo, fhi) = (f(lo)?.0, f(hi)?.0);
    if !(flo < 0.0 && fhi > 0.0) { return Err(format!("no tan beta bracket at 1/alpha_U {r}: {flo:e} at 40, {fhi:e} at 57")); }
    let mut it = 0;
    while it < 45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi { break; }
        if f(mid)?.0 < 0.0 { lo = mid } else { hi = mid }
        it += 1;
    }
    let tb = 0.5 * (lo + hi);
    let (_, ms, e) = f(tb)?;
    Ok((tb, ms, it, e))
}

/// tan beta on HALF-1's boundary at fixed m_S (the grid's column H): root of solve_yu - 1/sqrt 3 on [40, 57].
fn root_h_fixed(ms: f64, g: &Gut, pl: Plant) -> Result<(f64, usize, (f64, f64, f64)), String> {
    let yh = y_h(pl);
    let f = |tb: f64| -> Result<f64, String> { solve_yu(&Point::new(ms, tb), g).map(|y| y - yh).map_err(|e| format!("Err at tan beta {tb}: {e:?}")) };
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    let (flo, fhi) = (f(lo)?, f(hi)?);
    if !(flo < 0.0 && fhi > 0.0) { return Err(format!("no bracket at m_S {ms}: {flo:e} at 40, {fhi:e} at 57")); }
    let mut it = 0;
    while it < 45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi { break; }
        if f(mid)? < 0.0 { lo = mid } else { hi = mid }
        it += 1;
    }
    let tb = 0.5 * (lo + hi);
    Ok((tb, it, eval_h(ms, tb, g)?))
}

// ---------------------------------------------------------------- a cell

struct Cell {
    name: String,
    input: In,
    m_u: f64,
    mt_own: f64,
    note: String,
}

fn ulp(y: f64) -> f64 { let a = y.abs(); f64::from_bits(a.to_bits() + 1) - a }

struct CellOut { mh0: f64, z: &'static str, x: &'static str, xstar: Option<f64>, mono: bool, root_ok: Option<bool>, err: Option<String> }

fn read_cell(c: &Cell, pl: Plant, ev: &mut Vec<String>, out: &mut Vec<String>) -> CellOut {
    let i = c.input;
    // the domain check
    let ms_check = if pl == Plant::Err && c.name.starts_with("grid 0 H") { 100.0 } else { i.ms };
    if !(ms_check > i.mt_pole) || ![i.ms, i.tb, i.mt_pole, i.a3mz].iter().all(|v| v.is_finite()) {
        let e = format!("{}: refused, m_S {ms_check} not above M_t {} or a value not finite", c.name, i.mt_pole);
        out.push(e.clone());
        return CellOut { mh0: f64::NAN, z: "NOT-READ", x: "NOT-READ", xstar: None, mono: false, root_ok: None, err: Some(e) };
    }
    let m = |x: f64| eq9(&i, x, false, false, pl);
    let e0 = m(0.0);
    let s6 = 6.0f64.sqrt();
    let (mh2_0, mh2_6, mh2_2) = (e0.mh2, m(s6).mh2, m(2.0).mh2);
    let mh0 = mh2_0.sqrt();
    let d = mh0 - MH_MEAS;
    let z = if d.abs() <= BAR_Z { "Z-MET" } else if d < -BAR_Z { "Z-BELOW" } else { "Z-ABOVE" };
    let target = MH_MEAS * MH_MEAS;
    let (x, xstar) = if mh2_0 >= target { ("X-NONE-HIGH", None) } else if mh2_6 < target { ("X-NONE-LOW", None) } else {
        let (mut lo, mut hi) = (0.0f64, s6);
        for _ in 0..60 { let mid = 0.5 * (lo + hi); if m(mid).mh2 < target { lo = mid } else { hi = mid } }
        ("X-ROOT", Some(0.5 * (lo + hi)))
    };
    let mono = e0.bracket > 0.0;
    let root_ok = xstar.map(|xs| {
        let ends = (m(0.0).mh2 - target) * (m(s6).mh2 - target) < 0.0;
        let xr = if pl == Plant::Root { xs + 1e-3 } else { xs };
        let res = (m(xr).mh2 - target).abs();
        let slope = ((m(xs + 1e-6).mh2 - m(xs).mh2) / 1e-6).abs();
        let bound = slope * ulp(xs) + 8.0 * ulp(target);
        out.push(format!("  G-ROOT {}: ends opposite {} residual {:.3e} GeV^2 bound {:.3e} (slope {:.6e})", c.name, ends, res, bound, slope));
        ends && res <= bound
    });
    // EV lines for G-NODE: x = 0, 2, sqrt 6 and x*
    let mut xs = vec![0.0, 2.0, s6];
    if let Some(v) = xstar { xs.push(v); }
    for &xv in &xs {
        let e = m(xv);
        ev.push(format!("EV {} | {:.16e} {:.16e} {:.16e} {:.16e} {:.16e} {:.16e}", c.name, i.ms, i.tb, i.mt_pole, i.a3mz, xv, e.mh2));
    }
    let beside_ms = eq9(&i, 0.0, true, false, pl).mh2.sqrt();
    // the leading log with the pole top in both places against Eq. (8)'s top in both places, M_SUSY as defined
    let ll_pole = {
        let ms2 = i.ms * i.ms + e0.mt * e0.mt;
        let c2b = (1.0 - i.tb * i.tb) / (1.0 + i.tb * i.tb);
        let ll = |q: f64| (M_Z * M_Z * c2b * c2b + 3.0 / (4.0 * PI * PI) * q.powi(4) / (V * V) * (ms2 / (q * q)).ln()).sqrt();
        ll(i.mt_pole) - ll(e0.mt)
    };
    out.push(format!(
        "{} | m_S {:.10e} tan beta {:.10e} M_t {:.10e} alpha_3(M_Z) {:.10e} M_U {:.6e} | m_t(Eq 8) {:.6} engine m_t(m_t) {:.6} alpha_3(M_t) {:.6} t {:.6} | m_h(0) {:.4} d {:+.4} {} | m_h(2) {:.4} m_h(sqrt 6) {:.4} {} x* {} | beside: M_SUSY = m_S m_h(0) {:.4}; LL pole minus running {:.4}; bracket {:.5}{}",
        c.name, i.ms, i.tb, i.mt_pole, i.a3mz, c.m_u, e0.mt, c.mt_own, e0.a3, e0.t, mh0, d, z, mh2_2.sqrt(), mh2_6.sqrt(), x,
        xstar.map(|v| format!("{v:.6}")).unwrap_or("-".into()), beside_ms, ll_pole, e0.bracket,
        if c.ms_above() { "; above 1.5 TeV, outside the sources' stated range" } else { "" }
    ));
    if !c.note.is_empty() { out.push(format!("  {}", c.note)); }
    let finite = [mh2_0, mh2_2, mh2_6].iter().all(|v| v.is_finite());
    CellOut { mh0, z, x, xstar, mono, root_ok, err: if finite { None } else { Some(format!("{}: value not finite", c.name)) } }
}

impl Cell { fn ms_above(&self) -> bool { self.input.ms > 1500.0 } }

// ---------------------------------------------------------------- gates

fn repo(path: &str) -> String { format!("{}/../../../{}", env!("CARGO_MANIFEST_DIR"), path) }
fn file_line(path: &str, n: usize) -> String {
    std::fs::read_to_string(repo(path)).unwrap_or_default().lines().nth(n - 1).unwrap_or("").to_string()
}

fn g_pin_ll(pl: Plant) -> bool {
    let mut ok = true;
    let mut k = 9;
    for &m in &[163.5, 172.6] {
        for &ms in &[833.0, 1500.0, 2764.0] {
            let got = format!("m_t {} M_S {} m_h {:.1}", m, ms, rows_ll(ms, m, pl));
            let want = file_line("conformance/unify/table_rows1/rows.txt", k);
            let e = got == want;
            ok &= e;
            println!("G-PIN-LL rows.txt line {k}: \"{got}\" against \"{want}\": {}", if e { "equal" } else { "DIFFERS" });
            k += 1;
        }
    }
    println!("G-PIN-LL: {}", if ok { "GREEN" } else { "RED" });
    ok
}

fn g_pin_m(pl: Plant) -> bool {
    let mut ok = true;
    for (k, &ms) in [833.0f64, 1000.0, 2764.0].iter().enumerate() {
        let got = match root_e(ms, pl) {
            Ok((tb, it, p)) => format!(
                "m_S = {ms}: tan_beta_H = {:.16e}  ({} halvings)  y_u = {:.16e}  m_t = {:.16e} GeV  M_U = {:.6e}  alpha_s = {:.5}",
                tb, it, p.y_u, p.m_t_pole, p.m_u, p.alpha_s),
            Err(e) => format!("m_S = {ms}: {e}"),
        };
        let want = file_line("conformance/unify/third_join1_runs/READ_T.txt", k + 2);
        let e = got == want;
        ok &= e;
        println!("G-PIN-M READ_T.txt line {}: {}\n    engine: {got}\n    banked: {want}", k + 2, if e { "equal" } else { "DIFFERS" });
    }
    println!("G-PIN-M: {}", if ok { "GREEN" } else { "RED" });
    ok
}

fn g_pin_h(pl: Plant) -> bool {
    let m_u = if pl == Plant::H { 1.35e16 } else { M_H };
    let g = Gut { m_u, inv_u: 8.0 * PI };
    let (got_m, got_y) = match bisect_ms(50.0, &g) {
        Ok((ms, e)) => (format!("{:.16e}", ms), format!("{:.16e}", e.2)),
        Err(e) => (e.clone(), e),
    };
    let (want_m, want_y) = ("7.9662127327235203e2", "5.9969999023586040e-1");
    let l5 = file_line("conformance/unify/half1_runs/READ.txt", 5);
    let l11 = file_line("conformance/unify/half1_runs/READ.txt", 11);
    let on_file = l5.contains(want_m) && l11.contains(want_y);
    let ok = got_m == want_m && got_y == want_y && on_file;
    println!("G-PIN-H: m_E {got_m} against {want_m}; y_U {got_y} against {want_y}; both strings on READ.txt lines 5 and 11: {on_file}");
    println!("G-PIN-H: {}", if ok { "GREEN" } else { "RED" });
    ok
}

fn g_top(pl: Plant) -> bool {
    let a3 = alpha3_mt(175.0, 0.118, pl);
    let mt = mt_run(175.0, a3);
    let f15 = |v: f64| format!("{:.14e}", v);
    let (wa, wm) = (f15(0.10787513795956376), f15(167.33862999355154));
    let ok = f15(a3) == wa && f15(mt) == wm;
    println!("G-TOP: alpha_3(M_t) {} against {}; m_t {} against {} (15 figures; N_f = 6 would give 1.0868606753918927e-1)", f15(a3), wa, f15(mt), wm);
    println!("G-TOP: {}", if ok { "GREEN" } else { "RED" });
    ok
}

fn g_max(pl: Plant) -> bool {
    let s6 = 6.0f64.sqrt();
    let (a, lo, hi) = (xfun(s6, pl), xfun(s6 - 1e-3, pl), xfun(s6 + 1e-3, pl));
    let sp = ulp(6.0);
    let ok = a > lo && a > hi && (a - 6.0).abs() <= 4.0 * sp;
    println!("G-MAX: X(sqrt 6) = {:.17e}, X - 6 = {:.3e} (bound 4 spacings = {:.3e}); X(sqrt 6 - 1e-3) = {:.17e}, X(sqrt 6 + 1e-3) = {:.17e}", a, a - 6.0, 4.0 * sp, lo, hi);
    println!("G-MAX: {}", if ok { "GREEN" } else { "RED" });
    ok
}

// ---------------------------------------------------------------- the read

fn grid() -> Vec<f64> { (0..25).map(|i| WIN_L * (WIN_U / WIN_L).powf(i as f64 / 24.0)).collect() }

fn cell_e(name: String, ms: f64, pl: Plant) -> Result<Cell, String> {
    let (tb, _it, p) = root_e(ms, pl)?;
    let g = gut(&Point::new(ms, tb)).map_err(|e| format!("{e:?}"))?;
    let (_, own) = top_mass(&Point::new(ms, tb), &g, p.y_u).map_err(|e| format!("{e:?}"))?;
    Ok(Cell { name, input: In { ms, tb, mt_pole: p.m_t_pole, a3mz: p.alpha_s }, m_u: p.m_u, mt_own: own, note: String::new() })
}

fn cell_h_joint(name: String, r: f64, pl: Plant) -> Result<Cell, String> {
    let (tb, ms, it, e) = joint_root(r, pl)?;
    let g = Gut { m_u: M_H, inv_u: r };
    let (pole, own) = top_mass(&Point::new(ms, tb), &g, e.2).map_err(|x| format!("{x:?}"))?;
    Ok(Cell { name, input: In { ms, tb, mt_pole: pole, a3mz: e.1 }, m_u: M_H, mt_own: own,
        note: format!("joint root: {it} tan beta halvings; 1/alpha_em(M_Z) {:.10} y_U {:.16e}", e.0, e.2) })
}

fn cell_h_grid(name: String, ms: f64, pl: Plant) -> Result<Cell, String> {
    let g = Gut { m_u: M_H, inv_u: 8.0 * PI };
    let (tb, it, e) = root_h_fixed(ms, &g, pl)?;
    let (pole, own) = top_mass(&Point::new(ms, tb), &g, e.2).map_err(|x| format!("{x:?}"))?;
    Ok(Cell { name, input: In { ms, tb, mt_pole: pole, a3mz: e.1 }, m_u: M_H, mt_own: own,
        note: format!("{it} halvings; 1/alpha_em(M_Z) {:.6} (unmatched) y_U {:.16e}", e.0, e.2) })
}

fn read(pl: Plant) {
    println!("HIGGS-1 read (stake 3d92eb7b); plant {:?}; Eq. (9) of hep-ph/9504316, v = {V}, M_Z = {M_Z}, N_f = 5, M_SUSY^2 = m_S^2 + m_t^2", pl);
    println!("regime: the degenerate spectrum, every partner at m_S; stop sector at Eq. (9)'s order; m_A ~ M_SUSY; HALF-1's boundary 1.353e16 GeV for column H, gut(p) for column E");
    let mut ev = vec![];
    let mut errs: Vec<String> = vec![];
    let mut cells: Vec<(Cell, bool)> = vec![];
    for (k, &(lab, r)) in READINGS.iter().enumerate() {
        match cell_h_joint(format!("reading {lab} H"), r, pl) {
            Ok(c) => {
                let ms = c.input.ms;
                cells.push((c, k == STAKED));
                match cell_e(format!("reading {lab} E"), ms, pl) { Ok(c) => cells.push((c, false)), Err(e) => errs.push(format!("reading {lab} E: {e}")) }
            }
            Err(e) => errs.push(format!("reading {lab} H: {e}")),
        }
    }
    for (k, ms) in grid().into_iter().enumerate() {
        match cell_h_grid(format!("grid {k} H"), ms, pl) { Ok(c) => cells.push((c, false)), Err(e) => errs.push(format!("grid {k} H: {e}")) }
        match cell_e(format!("grid {k} E"), ms, pl) { Ok(c) => cells.push((c, false)), Err(e) => errs.push(format!("grid {k} E: {e}")) }
    }
    let mut out = vec![];
    let mut mono_bad = vec![];
    let mut root_bad = vec![];
    let mut staked = None;
    let mut results: Vec<(String, f64, &'static str, &'static str)> = vec![];
    for (c, st) in &cells {
        let o = read_cell(c, pl, &mut ev, &mut out);
        if let Some(e) = &o.err { errs.push(e.clone()); }
        if !o.mono { mono_bad.push(c.name.clone()); }
        if o.root_ok == Some(false) { root_bad.push(c.name.clone()); }
        results.push((c.name.clone(), o.mh0, o.z, o.x));
        if *st { staked = Some((c.name.clone(), o.mh0, o.z, o.x, o.xstar)); }
    }
    // gaps H minus E at each pair
    let mut gaps = vec![];
    for k in 0..cells.len().saturating_sub(1) {
        let (a, b) = (&cells[k].0, &cells[k + 1].0);
        if a.name.ends_with(" H") && b.name.ends_with(" E") && a.name[..a.name.len() - 2] == b.name[..b.name.len() - 2] {
            let ma = eq9(&a.input, 0.0, false, false, pl).mh2.sqrt();
            let mb = eq9(&b.input, 0.0, false, false, pl).mh2.sqrt();
            gaps.push(format!("gap {}: tan beta {:+.6} M_t {:+.6} alpha_s(M_Z) {:+.6} M_U {:+.4e} m_h(0) {:+.4}",
                &a.name[..a.name.len() - 2], a.input.tb - b.input.tb, a.input.mt_pole - b.input.mt_pole, a.input.a3mz - b.input.a3mz, a.m_u - b.m_u, ma - mb));
        }
    }
    println!("== cells ({}) ==", cells.len());
    for l in &out { println!("{l}"); }
    println!("== gaps, column H minus column E ==");
    for l in &gaps { println!("{l}"); }
    println!("== cell gates ==");
    println!("G-MONO: bracket > 0 at {} of {} cells{}: {}", cells.len() - mono_bad.len(), cells.len(),
        if mono_bad.is_empty() { String::new() } else { format!(" (not at {})", mono_bad.join(", ")) }, if mono_bad.is_empty() { "GREEN" } else { "RED" });
    let nroot = results.iter().filter(|r| r.3 == "X-ROOT").count();
    println!("G-ROOT: {} of {} X-ROOT cells within the bound{}: {}", nroot - root_bad.len(), nroot,
        if root_bad.is_empty() { String::new() } else { format!(" (not at {})", root_bad.join(", ")) }, if root_bad.is_empty() { "GREEN" } else { "RED" });
    println!("G-ERR: {} cells read, {} refusals, Errs or missing brackets{}: {}", cells.len(), errs.len(),
        if errs.is_empty() { String::new() } else { format!(" ({})", errs.join("; ")) }, if errs.is_empty() && cells.len() == 58 { "GREEN" } else { "RED" });
    println!("== branches, every cell ==");
    let (mut zc, mut xc) = (std::collections::BTreeMap::new(), std::collections::BTreeMap::new());
    for r in &results { println!("{}: m_h(0) {:.4} {} {}", r.0, r.1, r.2, r.3); *zc.entry(r.2).or_insert(0) += 1; *xc.entry(r.3).or_insert(0) += 1; }
    println!("count: {} cells, {} branch reads; line Z {:?}; line X {:?}", results.len(), 2 * results.len(), zc, xc);
    match staked {
        Some((n, mh, z, x, xs)) => println!("STAKED CELL {n}: m_h(0) {:.6} GeV, d {:+.6}; LINE Z {z}; LINE X {x}{}", mh, mh - MH_MEAS,
            xs.map(|v| format!(", x* = {v:.10}")).unwrap_or_default()),
        None => println!("STAKED CELL: NOT READ"),
    }
    // printed beside: SPECTRUM-1 percentiles and hep-ph/9504316 Fig. 1's point
    println!("== printed beside, deciding nothing ==");
    if let Some((c, _)) = cells.iter().find(|(_, s)| *s) {
        let st1: [f64; 5] = [2258.6, 4405.4, 5873.7, 7268.0, 13516.0];
        let st2: [f64; 5] = [2485.1, 4600.6, 6108.5, 7639.2, 13798.1];
        let at = [-19145.7, -7314.9, -5464.2, -2311.6, 2943.3];
        let labs = ["min", "p10", "median", "p90", "max"];
        let mu_cot = 4402.0 / c.input.tb;
        for k in 0..5 {
            let q: f64 = (st1[k] * st2[k]).sqrt();
            let xt = at[k] - mu_cot;
            let xv = xt.abs() / q;
            // M_SUSY = Q: m_S chosen so that m_S^2 + m_t^2 = Q^2
            let mt = mt_run(c.input.mt_pole, alpha3_mt(c.input.mt_pole, c.input.a3mz, pl));
            let inp = In { ms: (q * q - mt * mt).sqrt(), ..c.input };
            let mh = eq9(&inp, xv, false, false, pl).mh2.sqrt();
            println!("SPECTRUM-1 {}: Q {:.1} A_t {:.1} X_t {:.1} (mu cot beta {:.1} at |mu| 4402) x {:.4} m_h {:.4}{}", labs[k], q, at[k], xt, mu_cot, xv, mh,
                if xv > 6.0f64.sqrt() { " (x outside [0, sqrt 6])" } else { "" });
        }
    }
    let mt175 = mt_run(175.0, alpha3_mt(175.0, 0.118, pl));
    let fig = In { ms: (1.0e6 - mt175 * mt175).sqrt(), tb: 15.0, mt_pole: 175.0, a3mz: 0.118 };
    println!("hep-ph/9504316 Fig. 1 point (M_SUSY 1000, tan beta 15, M_t 175, alpha_3(M_Z) 0.118): m_h at X = 0 {:.4}, at X = 6 {:.4} GeV",
        eq9(&fig, 0.0, false, false, pl).mh2.sqrt(), eq9(&fig, 6.0f64.sqrt(), false, false, pl).mh2.sqrt());
    println!("== EV lines for G-NODE ({}) ==", ev.len());
    for l in &ev { println!("{l}"); }
    println!("DONE");
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let pl = plant_of(&a.iter().position(|x| x == "--plant").map(|i| a[i + 1].clone()).unwrap_or_default());
    match a.get(1).map(|s| s.as_str()) {
        Some("gates") => {
            println!("HIGGS-1 gates (stake 3d92eb7b); plant {:?}", pl);
            let r = [g_pin_ll(pl), g_pin_m(pl), g_pin_h(pl), g_top(pl), g_max(pl)];
            println!("GATES (G-PIN-LL, G-PIN-M, G-PIN-H, G-TOP, G-MAX) {}", if r.iter().all(|&b| b) { "GREEN" } else { "RED" });
            println!("DONE");
        }
        Some("read") => read(pl),
        _ => eprintln!("usage: higgs1 gates|read [--plant P-...]"),
    }
}
