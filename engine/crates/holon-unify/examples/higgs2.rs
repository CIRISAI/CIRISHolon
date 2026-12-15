//! HIGGS-2 (`conformance/unify/HIGGS2_STAKE.md`, frozen `b0793e72`, amendments 1 `2cb32ce4` and 2 `763765a0`): the
//! light Higgs by S2's EFT procedure at SPLIT-SPECTRUM-1's root and at SPECTRUM-1's 3,851 survivors, with its own
//! per-point error; the heavy-Higgs (ATLAS) and `B_s -> mu mu` limits; lines H-R, H-S, A-R, A-S, B-R, B-S, J-S.
//!
//! Modes: `gates [--plant P-...]`, `raw` (every point's numbers at 17 figures), `read` (the gates, then the lines and
//! everything printed beside). Kernel tier: none (the masses engine; `HIGGS1_STAKE.md` section 5).
use holon_unify::higgs2::*;
use holon_unify::masses::{self as ms, flow_off, lepton_mz, solve_yu_off, top_mass_off, Gut, M_TAU_POLE, V_EW};
use holon_unify::spectrum::{self, i_fn, mu_squared, run_state, Boundary, Opts, Soft, Spectrum, State};
use holon_unify::triplet::{species_offsets, survivors};
use holon_unify::units::M_Z_GEV;
use std::f64::consts::{PI, SQRT_2};

const M_H: f64 = 1.353e16;
const H2_BITS: u64 = 0x403921FB54442D18;
const TB_START: f64 = 49.290225931;
const M_ROOT: f64 = 690.4957290111222;
const TB_SURV: f64 = 48.9;
const MH_MEAS: (f64, f64) = (125.25, 0.17);
const CAP: usize = 50;
const SCAN_RAW: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/../../../conformance/unify/scan_8pi1_runs/READ_raw.txt");

#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant { None, Eq9, RgeG, RgeL, Bench, Sbot, Rk, Fn, Fn2, K, Eps, E8, Cut, RootPin, ScanPin, Run, Iter, Err }

fn h2u() -> f64 { f64::from_bits(H2_BITS) }

// ------------------------------- SPLIT-SPECTRUM-1's root (copied from examples/split_spectrum1.rs, 4bde84ef) -----------

fn soft(s: f64, m: f64) -> Soft {
    Soft { m_half: m, m0: s.sqrt() * m, a0: -m, mhu2: (1.0 - 2.0 * s) * m * m, mhd2: (1.0 - 2.0 * s) * m * m }
}
fn tau_res(m_s: f64, tb: f64, m_h: f64, y: f64, off: [f64; 3]) -> Option<f64> {
    let p = ms::Point::new(m_s, tb);
    let g = Gut { m_u: m_h, inv_u: h2u() };
    flow_off(&p, &g, [y; 3], M_Z_GEV, off).ok().map(|s| s[5] * V_EW / SQRT_2 - lepton_mz(M_TAU_POLE))
}
fn solve_tb(m_s: f64, m_h: f64, y: f64, off: [f64; 3], lo: f64, hi: f64) -> Option<f64> {
    let (mut lo, mut hi) = (lo, hi);
    let flo = tau_res(m_s, lo, m_h, y, off)?;
    let fhi = tau_res(m_s, hi, m_h, y, off)?;
    if (flo > 0.0) == (fhi > 0.0) { return None; }
    let mut fl = flo;
    for _ in 0..60 {
        let mid = 0.5 * (lo + hi);
        let fm = tau_res(m_s, mid, m_h, y, off)?;
        if (fm > 0.0) == (fl > 0.0) { lo = mid; fl = fm; } else { hi = mid; }
    }
    Some(0.5 * (lo + hi))
}
struct Root { m: f64, tb: f64, sp: Spectrum, a_s: f64, mt_pole: f64 }
/// `evaluate(1/3, M, +1, M_H, choice A, 30, 49.290225931, (30, 70))`.
fn split_root(m: f64) -> Result<Root, String> {
    let o = Opts::standard();
    let y = 1.0 / 3f64.sqrt();
    let mut tb = TB_START;
    let mut closed = false;
    let mut last: Option<(Spectrum, f64, [f64; 3])> = None;
    for _ in 0..30 {
        let b = Boundary::unified(M_H, h2u(), y, tb);
        let sp = spectrum::spectrum_from(&b, &soft(1.0 / 3.0, m), &o, 1.0, 1000.0).map_err(|e| format!("{e:?}"))?;
        let t = spectrum::t_susy(&sp);
        let off = species_offsets(&sp, t);
        last = Some((sp, t, off));
        let tn = solve_tb(t, M_H, y, off, 30.0, 70.0).ok_or("no tau root")?;
        let d = (tn - tb).abs();
        tb = tn;
        if d < 1e-9 { closed = true; break; }
    }
    if !closed { return Err("tan beta loop did not close".into()); }
    let (sp, t, off) = last.ok_or("no pass")?;
    let p = ms::Point::new(t, tb);
    let g = Gut { m_u: M_H, inv_u: h2u() };
    let st = flow_off(&p, &g, [y; 3], M_Z_GEV, off).map_err(|e| format!("{e:?}"))?;
    let (mt_pole, _) = top_mass_off(&p, &g, y, off).map_err(|e| format!("{e:?}"))?;
    Ok(Root { m, tb, sp, a_s: 1.0 / st[2], mt_pole })
}

// ------------------------------- SCAN-8PI-1's read_one (copied from examples/scan_8pi1.rs, 135d1e14) -------------------

fn scan_read(m_s: f64, off: [f64; 3]) -> Result<(f64, f64), String> {
    let p = ms::Point::new(m_s, TB_SURV);
    let g = Gut { m_u: M_H, inv_u: h2u() };
    let y = solve_yu_off(&p, &g, off).map_err(|e| format!("{e:?}"))?;
    let s = flow_off(&p, &g, [y; 3], M_Z_GEV, off).map_err(|e| format!("{e:?}"))?;
    let (mt_pole, _) = top_mass_off(&p, &g, y, off).map_err(|e| format!("{e:?}"))?;
    Ok((1.0 / s[2], mt_pole))
}

// ------------------------------- the point from a spectrum -------------------------------------------------------------

fn point_from_state(st: &State, q: f64, tb: f64, mu: f64, ma: f64, stop1: f64) -> Result<Point, String> {
    let sq = |x: f64| if x > 0.0 { Ok(x.sqrt()) } else { Err("a soft mass squared is not positive".to_string()) };
    Ok(Point {
        q, tb, mu, m1: st.m[0], m2: st.m[1], m3: st.m[2], at: st.a[0], ab: st.a[1], atau: st.a[2],
        mq3: sq(st.mq3)?, mu3: sq(st.mu3)?, md3: sq(st.md3)?, ml3: sq(st.ml3)?, me3: sq(st.me3)?,
        mq1: sq(st.mq1)?, mu1: sq(st.mu1)?, md1: sq(st.md1)?, ml1: sq(st.ml1)?, me1: sq(st.me1)?,
        ma, yt_hat: st.y[0], yb_hat: st.y[1], ytau_hat: st.y[2], stop1,
    })
}
fn point_of(sp: &Spectrum) -> Result<Point, String> {
    point_from_state(&sp.state, sp.q, sp.tan_beta, sp.mu, sp.m_a, sp.stop[0])
}

// ------------------------------- one point's assessment ----------------------------------------------------------------

#[derive(Clone, Debug)]
struct Assess {
    mh: f64, tach: bool, all_closed: bool, lam3_q: f64, lam3_mt: f64,
    sm1: f64, sm3: f64, susy_q: f64, susy_g: f64, eft: f64, sigma: f64,
    out: [bool; 3], b_tau: f64, tree: f64, m3_over: f64,
    bs: Bs, b_runtop: f64, a: bool, edge: f64,
    eq9: f64, eq9_x: f64, mh_meas: f64, tach_meas: bool,
    mt: f64, a_s: f64, q: f64, ma: f64, stop1: f64, tb: f64,
}
impl Assess {
    fn in_range(&self) -> bool { !(self.out[0] || self.out[1] || self.out[2]) }
    fn d(&self) -> f64 { self.mh - MH_MEAS.0 }
    fn bar(&self) -> f64 { self.sigma + MH_MEAS.1 }
    /// H-R's branch, in the stake's order.
    fn branch(&self) -> &'static str {
        if !self.in_range() { "H-OUT" } else if self.tach { "H-TACH" } else if self.d().abs() <= self.bar() { "H-MET" }
        else if self.d() < -self.bar() { "H-BELOW" } else { "H-ABOVE" }
    }
}

fn assess(p: &Point, st: &State, sign: f64, m_hpm: f64, mt: f64, a_s: f64, plant: Plant) -> Result<Assess, String> {
    if !(p.m3 > 0.0) { return Err("M_3 <= 0".into()); }
    let mut p = *p;
    if plant == Plant::Err { p.q = 100.0; }
    if !(p.q > mt) { return Err("Q <= M_t: refused".into()); }
    let rge = Rge::standard();
    let full = Content::full();
    let cap = if plant == Plant::Iter { 1 } else { CAP };
    let none = Shift::default();
    let c = solve(&p, mt, a_s, YT0_EQ57, &full, &rge, &none, cap);
    let mut closed = c.closed;
    let mut runs: Vec<Solve> = vec![];
    // sigma_SM
    let k = (a_s / 0.1184).powi(3);
    let s1 = solve(&p, mt, a_s, YT0_EQ57, &full, &rge, &Shift { dyt: 0.00328 * k, ..none }, cap);
    let s3 = solve(&p, mt, a_s, YT0_EQ57, &full, &rge, &Shift { dg3: r3(a_s, mt), ..none }, cap);
    // sigma_SUSY: the scale variation with the soft parameters run by the engine
    let mut sus = 0.0f64;
    for f in [0.5, 2.0] {
        let q2 = p.q * f;
        let st2 = run_state(st, &Opts::standard(), p.q, q2).map_err(|e| format!("{e:?}"))?;
        let mu2 = mu_squared(st2.mhu2, st2.mhd2, p.tb);
        if !(mu2 > 0.0) { return Err("mu^2 <= 0 at the varied scale".into()); }
        let p2 = point_from_state(&st2, q2, p.tb, sign * mu2.sqrt(), p.ma, p.stop1)?;
        let sv = solve(&p2, mt, a_s, YT0_EQ57, &full, &rge, &none, cap);
        sus = sus.max((sv.mh - c.mh).abs());
        runs.push(sv);
    }
    let g = solve(&p, mt, a_s, YT0_EQ57, &Content { two_loop: TwoLoop::Eq35, ..full }, &rge, &none, cap);
    // sigma_EFT
    let d = c.m.eft_shift(&p);
    let e = solve(&p, mt, a_s, YT0_EQ57, &full, &rge, &Shift { dlam3_q: d, ..none }, cap);
    runs.push(s1.clone()); runs.push(s3.clone()); runs.push(g.clone()); runs.push(e.clone());
    for r in &runs { closed &= r.closed; }
    let (sm1, sm3, susy_g, eft) = ((s1.mh - c.mh).abs(), (s3.mh - c.mh).abs(), (g.mh - c.mh).abs(), (e.mh - c.mh).abs());
    let sigma = sm1 + 0.15 + sm3 + sus + susy_g + eft;
    // the range
    let out = [p.stop1 < 1000.0, p.ma < 200.0, c.m.b_tau().abs() > c.m.tree];
    // the limits
    let bsr = bs(&p, 1.0 / st.inv[2], m_hpm, BS_SM);
    let b_runtop = BS_SM * (mt / 173.1).powf(3.17) * bsr.r;
    let edge = atlas_edge(p.tb).ok_or("tan beta outside the ATLAS rows")?;
    let a = a_pass(p.ma, p.tb, false).unwrap();
    // beside: Eq. (9) and the measured inputs
    let (_, mt9) = eq9(p.q, p.tb, mt, a_s, 0.0, false);
    let x9 = (p.at - p.mu / p.tb).abs() / (p.q * p.q + mt9 * mt9).sqrt();
    let eq = eq9(p.q, p.tb, mt, a_s, x9, false).0.sqrt();
    let mm = solve(&p, 172.57, 0.1179, YT0_EQ57, &full, &rge, &none, cap);
    let fin = [c.mh, sigma, bsr.b, bsr.r, eq, x9, c.lam3_q, c.lam3_mt];
    if !c.tach && fin.iter().any(|v| !v.is_finite()) { return Err("a printed value is not finite".into()); }
    Ok(Assess {
        mh: c.mh, tach: c.tach, all_closed: closed || c.tach, lam3_q: c.lam3_q, lam3_mt: c.lam3_mt,
        sm1, sm3, susy_q: sus, susy_g, eft, sigma, out, b_tau: c.m.b_tau(), tree: c.m.tree,
        m3_over: p.m3 / (p.mq3 * p.mu3).sqrt(), bs: bsr, b_runtop, a, edge, eq9: eq, eq9_x: x9,
        mh_meas: mm.mh, tach_meas: mm.tach, mt, a_s, q: p.q, ma: p.ma, stop1: p.stop1, tb: p.tb,
    })
}

/// SPECTRUM-1's `lhc_ok`, its gluino edge given (P-E8 moves it).
fn e8(sp: &Spectrum, gl: f64) -> bool {
    sp.gluino >= gl && sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min) >= 1850.0 && sp.stop[0] >= 1250.0
}

// ------------------------------- everything, once ----------------------------------------------------------------------

struct All { root: Root, ra: Assess, sv: Vec<(Assess, bool)>, scan_ok: bool, scan_bad: usize, errs: Vec<String> }

fn compute(plant: Plant, limit: Option<usize>) -> Result<All, String> {
    let m = if plant == Plant::RootPin { 690.0 } else { M_ROOT };
    let root = split_root(m)?;
    let rp = point_of(&root.sp)?;
    let ra = assess(&rp, &root.sp.state, 1.0, root.sp.m_hpm, root.mt_pole, root.a_s, Plant::None).map_err(|e| format!("root: {e}"))?;
    let raw = std::fs::read_to_string(SCAN_RAW).map_err(|e| format!("{SCAN_RAW}: {e}"))?;
    let pins: Vec<(String, String)> = raw.lines().filter(|l| l.starts_with("S ")).map(|l| {
        let get = |key: &str| { let i = l.find(key).unwrap() + key.len(); l[i..].split_whitespace().next().unwrap().to_string() };
        (get("alpha_s "), get("M_t "))
    }).collect();
    let sv = survivors();
    let n = limit.unwrap_or(sv.len()).min(sv.len());
    let mut out = Vec::with_capacity(n);
    let mut scan_bad = 0usize;
    let mut errs = vec![];
    for (i, r) in sv.iter().take(n).enumerate() {
        let t = if plant == Plant::ScanPin && i == 0 { r.t_susy * 1.001 } else { r.t_susy };
        let off = species_offsets(&r.sp, r.t_susy);
        let (a_s, mt) = match scan_read(t, off) { Ok(v) => v, Err(e) => { errs.push(format!("survivor {i}: {e}")); continue; } };
        if i >= pins.len() || format!("{:.17e}", a_s) != pins[i].0 || format!("{:.17e}", mt) != pins[i].1 { scan_bad += 1; }
        let p = match point_of(&r.sp) { Ok(p) => p, Err(e) => { errs.push(format!("survivor {i}: {e}")); continue; } };
        let pl = if i == 0 && (plant == Plant::Err) { Plant::Err } else if plant == Plant::Iter { Plant::Iter } else { Plant::None };
        match assess(&p, &r.sp.state, r.sign, r.sp.m_hpm, mt, a_s, pl) {
            Ok(a) => out.push((a, e8(&r.sp, 2300.0))),
            Err(e) => errs.push(format!("survivor {i}: {e}")),
        }
    }
    Ok(All { root, ra, sv: out, scan_ok: scan_bad == 0 && pins.len() == 3851, scan_bad, errs })
}

// ------------------------------- the gates -----------------------------------------------------------------------------

fn gates(plant: Plant, all: &All) -> bool {
    let mut ok_all = true;
    let mut say = |name: &str, ok: bool, detail: String| { println!("{name}: {} {detail}", if ok { "GREEN" } else { "RED" }); ok_all &= ok; };
    let rge = Rge { plant_g: plant == Plant::RgeG, plant_l: plant == Plant::RgeL, ..Rge::standard() };

    // G-EQ9
    let pl = plant == Plant::Eq9;
    let (a0, _) = eq9(808.31482597, 49.290225931, 171.70211681, 0.11746063585, 0.0, pl);
    let (a6, _) = eq9(808.31482597, 49.290225931, 171.70211681, 0.11746063585, 6f64.sqrt(), pl);
    let (s0, s6) = (format!("{:.4}", a0.sqrt()), format!("{:.4}", a6.sqrt()));
    say("G-EQ9", s0 == "109.8255" && s6 == "124.3610", format!("{s0}, {s6} (HIGGS-1: 109.8255, 124.3610)"));

    // G-PLANCK
    let s_ref = sm_at_mt(173.34, 0.1184, 125.15, 80.384, YT0_EQ57);
    let mut vals: Vec<[f64; 5]> = vec![];
    for mpl in [1.2e19, 1.22e19] {
        for btau in [true, false] {
            let mut s = s_ref;
            if !btau { s.yb = 0.0; s.ytau = 0.0; }
            let r = run(&s, 173.34, mpl, &rge);
            vals.push([r.g1, r.g2, r.g3, r.yt, r.lam]);
        }
    }
    let printed = [0.6154, 0.5055, 0.4873, 0.3825, -0.0143];
    let names = ["g1", "g2", "g3", "y_t", "lambda"];
    // amendment 3: u_j, half a unit of each printed input of S3 Eqs. (55), (57) to (60), carried to 1.2e19
    let base = run(&s_ref, 173.34, 1.2e19, &rge);
    let mut u = [0.0f64; 5];
    for f in 0..5 {
        let mut s = s_ref;
        match f { 0 => s.lam += 5e-6, 1 => s.yt += 5e-6, 2 => s.g2 += 5e-6, 3 => s.g1 += (5.0f64 / 3.0).sqrt() * 5e-6, _ => s.g3 += 5e-5 }
        let x = run(&s, 173.34, 1.2e19, &rge);
        let d = [x.g1 - base.g1, x.g2 - base.g2, x.g3 - base.g3, x.yt - base.yt, x.lam - base.lam];
        for j in 0..5 { u[j] += d[j].abs(); }
    }
    let mut pk = true;
    let mut det = String::new();
    for j in 0..5 {
        let lo = vals.iter().map(|v| v[j]).fold(f64::INFINITY, f64::min);
        let hi = vals.iter().map(|v| v[j]).fold(f64::NEG_INFINITY, f64::max);
        let inside = printed[j] >= lo - 5e-5 - u[j] && printed[j] <= hi + 5e-5 + u[j];
        pk &= inside;
        det += &format!("{} [{:.6}, {:.6}] u {:.2e} printed {} {}; ", names[j], lo, hi, u[j], printed[j], if inside { "in" } else { "OUT" });
    }
    say("G-PLANCK", pk, det);

    // G-BENCH and G-RK
    let bench = Point {
        q: 1e4, tb: 20.0, mu: 1e4, m1: 1e4, m2: 1e4, m3: 1e4, at: 1e4 / 20.0, ab: 0.0, atau: 0.0,
        mq3: 1e4, mu3: 1e4, md3: 1e4, ml3: 1e4, me3: 1e4, mq1: 1e4, mu1: 1e4, md1: 1e4, ml1: 1e4, me1: 1e4,
        ma: 1e4, yt_hat: 0.0, yb_hat: 0.0, ytau_hat: 0.0, stop1: 1e4,
    };
    let kb = Content { drop_reg: plant == Plant::Bench, ..Content::s1() };
    let r_std = Rge { plant_g: false, plant_l: false, ..rge };
    let b0 = solve(&bench, 173.34, 0.1184, YT0_EQ57, &kb, &r_std, &Shift::default(), CAP);
    let b1 = solve(&bench, 173.34, 0.1184, YT0_EQ57, &kb, &r_std, &Shift { no_btau: true, ..Shift::default() }, CAP);
    let b2 = solve(&bench, 173.34, 0.1184, YT0_EQ57, &kb, &Rge { no_four_loop: true, ..r_std }, &Shift::default(), CAP);
    let e = (b1.mh - b0.mh).abs() + (b2.mh - b0.mh).abs();
    let bar = 0.05 + e;
    say("G-BENCH", (b0.mh - 123.6).abs() <= bar && b0.closed,
        format!("M_h {:.6} against S1's 123.6; bar 0.05 + e = {:.6} (y_b, y_tau off {:+.6}; four-loop off {:+.6})", b0.mh, bar, b1.mh - b0.mh, b2.mh - b0.mh));
    let rk = if plant == Plant::Rk { Rge { force_n: Some(3), ..r_std } } else { r_std };
    let c1 = solve(&bench, 173.34, 0.1184, YT0_EQ57, &Content::s1(), &rk, &Shift::default(), CAP);
    let c2 = solve(&bench, 173.34, 0.1184, YT0_EQ57, &Content::s1(), &Rge { step: 0.005, ..r_std }, &Shift::default(), CAP);
    say("G-RK", (c1.mh - c2.mh).abs() <= 1e-6, format!("N against 2N: {:.3e} GeV (bar 1e-6)", (c1.mh - c2.mh).abs()));

    // G-SBOT
    let sb = Point {
        q: 3000.0, tb: 200.0, mu: 9000.0, m1: 3000.0, m2: 3000.0, m3: 3000.0, at: 0.0, ab: 0.0, atau: 0.0,
        mq3: 3000.0, mu3: 3000.0, md3: 3000.0, ml3: 3000.0, me3: 3000.0, mq1: 3000.0, mu1: 3000.0, md1: 3000.0, ml1: 3000.0, me1: 3000.0,
        ma: 3000.0, yt_hat: 0.9, yb_hat: 0.6, ytau_hat: 0.0, stop1: 3000.0,
    };
    let csb = Sm { g1: 0.46, g2: 0.63, g3: 1.0, yt: 0.8, yb: 0.0, ytau: 0.0, lam: 0.1 };
    let msb = matching(&sb, &csb, 3000.0, &Content { sbot_nc1: plant == Plant::Sbot, ..Content::full() });
    let ph = msb.phi[1];
    let refv = -(0.6f64).powi(4) * 9000f64.powi(4) / (32.0 * PI * PI * 3000f64.powi(4));
    let xtb = (0.0 - 9000.0 * 200.0f64).powi(2) / (3000.0 * 3000.0);
    let eb = 12.0 / xtb + 4.0 / (200.0f64 * 200.0) + ph.dterm.abs() / ph.quartic.abs();
    let ratio = ph.total() / refv;
    say("G-SBOT", (ratio - 1.0).abs() <= eb, format!("ratio {:.9} against 1, e_b {:.3e}", ratio, eb));

    // G-FN
    let fp = FnPlant { f2_five: plant == Plant::Fn, f2s_direct: plant == Plant::Fn2 };
    let h = H_REG;
    let mut fnok = true;
    let mut fdet = String::new();
    let one: Vec<(&str, Box<dyn Fn(f64) -> f64>)> = vec![
        ("F1", Box::new(ft1)), ("F2", Box::new(move |x| ft2_p(x, &fp))), ("F3", Box::new(ft3)), ("F4", Box::new(ft4)),
        ("F5", Box::new(ft5)), ("F7", Box::new(ft7)), ("f1", Box::new(f1r)), ("f2", Box::new(f2r)), ("f3", Box::new(f3r)), ("f4", Box::new(f4r)),
    ];
    for (nm, f) in &one {
        let v = reg1(&**f, 1.0);
        let c = (f(0.98) - 2.0 * v + f(1.02)) / (0.02 * 0.02);
        let ok = (v - 1.0).abs() <= h * h * c.abs() + 1e-9;
        fnok &= ok;
        fdet += &format!("{nm} {:.3e}; ", v - 1.0);
    }
    let two: Vec<(&str, fn(f64, f64) -> f64)> = vec![("f5", f5r), ("f6", f6r), ("f7", f7r), ("f8", f8r)];
    for (nm, f) in &two {
        let v = reg2(f, 1.0, 1.0);
        let c = (reg2(f, 0.98, 0.98) - 2.0 * v + reg2(f, 1.02, 1.02)) / (0.02 * 0.02);
        let ok = (v - 1.0).abs() <= h * h * c.abs() + 1e-9;
        fnok &= ok;
        fdet += &format!("{nm} {:.3e}; ", v - 1.0);
    }
    let s2: Vec<(&str, Box<dyn Fn(f64) -> f64>)> = vec![("S2 f1", Box::new(s2f1)), ("S2 f2", Box::new(move |m| s2f2_p(m, &fp))), ("S2 bracket", Box::new(s2_bracket))];
    for (nm, f) in &s2 {
        let v = if *nm == "S2 f2" && fp.f2s_direct { f(1.0) } else { reg1(&**f, 1.0) };
        let outer = 0.5 * (f(1.0 - 2.0 * h) + f(1.0 + 2.0 * h));
        let c = (f(0.98) - 2.0 * v + f(1.02)) / (0.02 * 0.02);
        let ok = v.is_finite() && (v - outer).abs() <= 4.0 * h * h * c.abs() + 1e-9;
        fnok &= ok;
        fdet += &format!("{nm} {:.6} vs outer {:.6}; ", v, outer);
    }
    say("G-FN", fnok, fdet);

    // G-K
    let kv = k_simpson(if plant == Plant::K { PI / 3.0 } else { PI / 6.0 }, 10_000);
    say("G-K", format!("{:.7}", kv) == "-0.1953256", format!("{:.10} (S2: -0.1953256)", kv));

    // G-EPS at the root and survivor 0: the B line's own soft-mass inputs
    let mut eps_ok = true;
    let mut edet = String::new();
    let sv0 = survivors()[0].sp;
    for (nm, sp) in [("root", all.root.sp), ("survivor 0", sv0)] {
        let p = point_of(&sp).unwrap();
        for (pair, (a, b, c)) in [("eps0", (p.mq3 * p.mq3, p.md3 * p.md3, p.m3 * p.m3)), ("epsY", (p.mq3 * p.mq3, p.mu3 * p.mu3, p.mu * p.mu))] {
            let near = |x: f64, y: f64| (x - y).abs() < 1e-4 * x.max(y);
            if near(a, b) || near(b, c) || near(a, c) { eps_ok = false; edet += &format!("{nm} {pair} near-degenerate; "); continue; }
            let (hv, kh) = h2(a / c, b / c);
            let hv = if plant == Plant::Eps { h2_planted(a / c, b / c) } else { hv };
            let iv = -i_fn(a, b, c) * c;
            let terms = [a * b * (a / b).ln(), b * c * (b / c).ln(), c * a * (c / a).ln()];
            let ki = terms.iter().map(|t| t.abs()).sum::<f64>() / terms.iter().sum::<f64>().abs();
            let bar = 64.0 * f64::EPSILON / 2.0 * (kh + ki);
            let rel = (hv - iv).abs() / iv.abs();
            let ok = rel <= bar;
            eps_ok &= ok;
            edet += &format!("{nm} {pair} rel {:.2e} bar {:.2e}; ", rel, bar);
        }
    }
    say("G-EPS", eps_ok, edet);

    // G-CUT
    let gl = if plant == Plant::E8 { 2000.0 } else { 2300.0 };
    let n_e8 = survivors().iter().filter(|r| e8(&r.sp, gl)).count();
    let rev = plant == Plant::Cut;
    let a_lo = a_pass(1926.6, 49.0, rev).unwrap();
    let a_hi = a_pass(1926.8, 49.0, rev).unwrap();
    say("G-CUT", survivors().len() == 3851 && n_e8 == 3440 && !a_lo && a_hi, format!("E8 {n_e8} of {} (record 3440); A at tan beta 49: 1926.6 {} 1926.8 {}", survivors().len(), a_lo, a_hi));

    // G-ROOTPIN
    let r = &all.root;
    let got = [format!("{:.6}", r.m), format!("{:.9}", r.tb), format!("{:.4}", r.sp.q), format!("{:.4}", r.mt_pole), format!("{:.6}", r.a_s), format!("{:.2}", r.sp.m_a)];
    let want = ["690.495729", "49.057201005", "1293.9768", "161.1334", "0.121783", "212.99"];
    say("G-ROOTPIN", got.iter().zip(want.iter()).all(|(g, w)| g == w), format!("{:?} (READ.txt {:?})", got, want));

    // G-SCANPIN
    say("G-SCANPIN", all.scan_ok, format!("survivors read {}, strings differing {}", all.sv.len(), all.scan_bad));

    // G-RUN at the root
    let st = r.sp.state;
    let o = Opts::standard();
    let same = run_state(&st, &o, r.sp.q, r.sp.q).map(|s| s == st).unwrap_or(false);
    let up = run_state(&st, &o, r.sp.q, 2.0 * r.sp.q).unwrap();
    let back = if plant == Plant::Run { up } else { run_state(&up, &o, 2.0 * r.sp.q, r.sp.q).unwrap() };
    let fa = |s: &State| { let mut v = vec![]; v.extend(s.inv); v.extend(s.y); v.extend(s.m); v.extend(s.a);
        v.extend([s.mhu2, s.mhd2, s.mq3, s.mu3, s.md3, s.ml3, s.me3, s.mq1, s.mu1, s.md1, s.ml1, s.me1]); v };
    let worst = fa(&st).iter().zip(fa(&back).iter()).map(|(a, b)| ((a - b) / a.abs().max(1e-300)).abs()).fold(0.0, f64::max);
    say("G-RUN", same && worst <= 1e-9, format!("Q to Q bit-equal {same}; Q to 2Q and back worst relative {:.2e}", worst));

    // G-ITER and G-ERR
    let n_open = std::iter::once(&all.ra).chain(all.sv.iter().map(|x| &x.0)).filter(|a| !a.all_closed).count();
    say("G-ITER", n_open == 0, format!("points with an unclosed run: {n_open}"));
    say("G-ERR", all.errs.is_empty(), format!("points refused: {} {:?}", all.errs.len(), all.errs.iter().take(3).collect::<Vec<_>>()));
    println!("gates: {}", if ok_all { "ALL GREEN" } else { "RED" });
    ok_all
}

// ------------------------------- main ----------------------------------------------------------------------------------

fn med(v: &mut Vec<f64>) -> (f64, f64, f64) {
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    if v.is_empty() { return (f64::NAN, f64::NAN, f64::NAN); }
    (v[0], v[v.len() / 2], v[v.len() - 1])
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mode = args.get(1).map(|s| s.as_str()).unwrap_or("gates");
    let plant = match args.iter().position(|a| a == "--plant").and_then(|i| args.get(i + 1)).map(|s| s.as_str()) {
        None => Plant::None,
        Some("P-EQ9") => Plant::Eq9, Some("P-RGE-G") => Plant::RgeG, Some("P-RGE-L") => Plant::RgeL, Some("P-BENCH") => Plant::Bench,
        Some("P-SBOT") => Plant::Sbot, Some("P-RK") => Plant::Rk, Some("P-FN") => Plant::Fn, Some("P-FN2") => Plant::Fn2,
        Some("P-K") => Plant::K, Some("P-EPS") => Plant::Eps, Some("P-E8") => Plant::E8, Some("P-CUT") => Plant::Cut,
        Some("P-ROOTPIN") => Plant::RootPin, Some("P-SCANPIN") => Plant::ScanPin, Some("P-RUN") => Plant::Run,
        Some("P-ITER") => Plant::Iter, Some("P-ERR") => Plant::Err,
        Some(x) => panic!("unknown plant {x}"),
    };
    if mode == "diag" {
        // Diagnostics after the first gate run (GATES.txt at 051fb815); they decide nothing and change no gate.
        let bench = Point {
            q: 1e4, tb: 20.0, mu: 1e4, m1: 1e4, m2: 1e4, m3: 1e4, at: 1e4 / 20.0, ab: 0.0, atau: 0.0,
            mq3: 1e4, mu3: 1e4, md3: 1e4, ml3: 1e4, me3: 1e4, mq1: 1e4, mu1: 1e4, md1: 1e4, ml1: 1e4, me1: 1e4,
            ma: 1e4, yt_hat: 0.0, yb_hat: 0.0, ytau_hat: 0.0, stop1: 1e4,
        };
        let r = Rge::standard();
        for (nm, y0) in [("NNLO 0.94018", YT0_NNLO), ("Eq. (57) 0.93690", YT0_EQ57)] {
            let b = solve(&bench, 173.34, 0.1184, y0, &Content::s1(), &r, &Shift::default(), CAP);
            let m = &b.m;
            println!("diag G-BENCH point, y_t(M_t) {nm}: M_h {:.6}; lambda_S1 pieces: tree {:.6e} reg {:.6e} heavy {:.6e} chi1 {:.6e} chi2 {:.6e} phi_t {:.6e} l2 {:.6e}; lambda_S3(Q) {:.6e}",
                b.mh, m.tree, m.reg, m.heavy, m.chi1, m.chi2[0] + m.chi2[1], m.phi[0].total(), m.l2, b.lam3_q);
        }
        // G-PLANCK: lambda(M_Pl) against half a unit of each printed input of S3 Eqs. (55), (57) to (60)
        let s0 = sm_at_mt(173.34, 0.1184, 125.15, 80.384, YT0_EQ57);
        let base = run(&s0, 173.34, 1.2e19, &r);
        let mut tot = [0.0f64; 5];
        for (nm, f) in [("lambda 5e-6", 0usize), ("y_t 5e-6", 1), ("g2 5e-6", 2), ("gY 5e-6", 3), ("g3 5e-5", 4)] {
            let mut s = s0;
            match f { 0 => s.lam += 5e-6, 1 => s.yt += 5e-6, 2 => s.g2 += 5e-6, 3 => s.g1 += (5.0f64 / 3.0).sqrt() * 5e-6, _ => s.g3 += 5e-5 }
            let x = run(&s, 173.34, 1.2e19, &r);
            let d = [x.g1 - base.g1, x.g2 - base.g2, x.g3 - base.g3, x.yt - base.yt, x.lam - base.lam];
            for j in 0..5 { tot[j] += d[j].abs(); }
            println!("diag G-PLANCK input {nm}: shifts g1 {:+.2e} g2 {:+.2e} g3 {:+.2e} y_t {:+.2e} lambda {:+.2e}", d[0], d[1], d[2], d[3], d[4]);
        }
        println!("diag G-PLANCK summed input rounding: g1 {:.2e} g2 {:.2e} g3 {:.2e} y_t {:.2e} lambda {:.2e}", tot[0], tot[1], tot[2], tot[3], tot[4]);
        return;
    }
    println!("HIGGS-2 (stake b0793e72, amendments 2cb32ce4, 763765a0, 14afb2d6): mode {mode}; plant {:?}", plant);
    // a planted run reads the root and the first five survivors (each plant acts there or on a cheap gate)
    let limit = if plant == Plant::None { None } else { Some(5) };
    let all = match compute(plant, limit) { Ok(a) => a, Err(e) => { println!("compute failed: {e}"); println!("gates: RED"); return; } };
    let green = gates(plant, &all);
    if mode == "gates" { return; }
    if !green { println!("a gate is red: no line is read"); return; }

    let show = |tag: &str, a: &Assess| format!(
        "{tag} | M_h {:.17e} sigma {:.17e} [SM {:.6e} + 0.15 + {:.6e} | SUSY {:.6e} + {:.6e} | EFT {:.6e}] tach {} out {:?} | lam_Q {:.10e} lam_Mt {:.10e} b_tau/tree {:.6e} | M3/m~ {:.6} | Q {:.6} M_t {:.10} alpha_s {:.10} m_A {:.4} stop1 {:.4} tb {:.9} | A {} edge {:.2} | B {:.6e} R {:.10e} dS {:.6e} eps0 {:.6e} epsY {:.6e} z_CMS {:.4} z_LHCb {:.4} pass {} B_runtop {:.6e} R_taunu {:.6} | Eq9 {:.6} x {:.6} | M_h(meas) {:.6} tach {}",
        a.mh, a.sigma, a.sm1, a.sm3, a.susy_q, a.susy_g, a.eft, a.tach, a.out, a.lam3_q, a.lam3_mt, a.b_tau / a.tree, a.m3_over,
        a.q, a.mt, a.a_s, a.ma, a.stop1, a.tb, a.a, a.edge, a.bs.b, a.bs.r, a.bs.ds, a.bs.eps0, a.bs.eps_y, a.bs.z_cms, a.bs.z_lhcb, a.bs.pass,
        a.b_runtop, a.bs.r_taunu, a.eq9, a.eq9_x, a.mh_meas, a.tach_meas);
    if mode == "raw" {
        println!("{}", show("ROOT", &all.ra));
        for (i, (a, e)) in all.sv.iter().enumerate() { println!("{} E8 {}", show(&format!("S {i}"), a), e); }
        println!("DONE");
        return;
    }

    // read
    let ra = &all.ra;
    println!("\n== the staked lines ==");
    println!("H-R: M_h {:.3} GeV, sigma {:.3} (SM {:.3} + 0.15 + {:.3}; SUSY {:.3} + {:.3}; EFT {:.3}), d {:+.3} against {:.3}; range {:?}; {}",
        ra.mh, ra.sigma, ra.sm1, ra.sm3, ra.susy_q, ra.susy_g, ra.eft, ra.d(), ra.bar(), ra.out, ra.branch());
    let sv = &all.sv;
    let cnt = |b: &str| sv.iter().filter(|(a, _)| a.branch() == b).count();
    let (nm, nout, ntach, nbel, nab) = (cnt("H-MET"), cnt("H-OUT"), cnt("H-TACH"), cnt("H-BELOW"), cnt("H-ABOVE"));
    let read: Vec<&Assess> = sv.iter().map(|x| &x.0).filter(|a| a.in_range() && !a.tach).collect();
    let mut mhs: Vec<f64> = read.iter().map(|a| a.mh).collect();
    let mut sgs: Vec<f64> = read.iter().map(|a| a.sigma).collect();
    let (m0, m1, m2) = med(&mut mhs);
    let (s0, s1, s2) = med(&mut sgs);
    println!("H-S: MET {nm}, BELOW {nbel}, ABOVE {nab}, OUT {nout} (stop {} m_A {} b-tau {}), TACH {ntach} of {}; M_h min {m0:.3} median {m1:.3} max {m2:.3}; sigma min {s0:.3} median {s1:.3} max {s2:.3}; {}",
        sv.iter().filter(|(a, _)| a.out[0]).count(), sv.iter().filter(|(a, _)| a.out[1]).count(), sv.iter().filter(|(a, _)| a.out[2]).count(),
        sv.len(), if nm == 0 { "N-NONE".to_string() } else { format!("N-SOME ({nm})") });
    println!("A-R: m_A {:.2} against the edge {:.2} at tan beta {:.4}; {}", ra.ma, ra.edge, ra.tb, if ra.a { "A-PASS" } else { "A-FAIL" });
    let na = sv.iter().filter(|(a, _)| a.a).count();
    println!("A-S: {na} of {}; {}", sv.len(), if na == 0 { "A-NONE" } else if na == sv.len() { "A-ALL" } else { "A-SOME" });
    println!("B-R: B {:.4e} (R {:.4e}, dS {:.4e}), z CMS {:.3}, z LHCb {:.3}; {}", ra.bs.b, ra.bs.r, ra.bs.ds, ra.bs.z_cms, ra.bs.z_lhcb, if ra.bs.pass { "B-PASS" } else { "B-FAIL" });
    let nb = sv.iter().filter(|(a, _)| a.bs.pass).count();
    println!("B-S: {nb} of {}; {}", sv.len(), if nb == 0 { "B-NONE" } else if nb == sv.len() { "B-ALL" } else { "B-SOME" });
    let j: Vec<usize> = (0..sv.len()).filter(|&i| { let (a, e) = &sv[i]; a.branch() == "H-MET" && *e && a.a && a.bs.pass }).collect();
    println!("J-S: {}; {}", j.len(), if j.is_empty() { "J-NONE".to_string() } else { format!("J-SOME {:?}", j) });

    println!("\n== printed beside, deciding nothing ==");
    let met = |a: &Assess| a.branch() == "H-MET";
    let pair = |f: &dyn Fn(&(Assess, bool)) -> bool| sv.iter().filter(|x| f(x)).count();
    println!("pairwise: H-MET and E8 {}; A and E8 {}; B and E8 {}; A and B {}; E8 alone {}",
        pair(&|x| met(&x.0) && x.1), pair(&|x| x.0.a && x.1), pair(&|x| x.0.bs.pass && x.1), pair(&|x| x.0.a && x.0.bs.pass), pair(&|x| x.1));
    let near_edge = sv.iter().filter(|(a, _)| (a.ma - a.edge).abs() <= 7.0).count();
    println!("A within the reading error (7 GeV) of the edge: {near_edge}");
    println!("root beside: Eq. (9) {:.4} GeV at x {:.4}; M_h with measured M_t 172.57 and alpha_s 0.1179: {:.3} (tach {}); M3/m~ {:.3}; b-tau over tree {:.4}; lambda_S3(Q) {:.5}; B with the run's-top SM rate {:.4e}; R(B_u -> tau nu) {:.4}",
        ra.eq9, ra.eq9_x, ra.mh_meas, ra.tach_meas, ra.m3_over, ra.b_tau / ra.tree, ra.lam3_q, ra.b_runtop, ra.bs.r_taunu);
    let mut meas: Vec<f64> = sv.iter().filter(|(a, _)| !a.tach_meas).map(|(a, _)| a.mh_meas).collect();
    let (q0, q1, q2) = med(&mut meas);
    let n_meas_met = sv.iter().filter(|(a, _)| a.in_range() && !a.tach_meas && (a.mh_meas - MH_MEAS.0).abs() <= a.sigma + MH_MEAS.1).count();
    println!("survivors with measured M_t and alpha_s: M_h min {q0:.3} median {q1:.3} max {q2:.3}; inside the bar (with each point's sigma) {n_meas_met}");
    let mut e9: Vec<f64> = sv.iter().map(|(a, _)| a.eq9).filter(|v| v.is_finite()).collect();
    let (e0, e1, e2) = med(&mut e9);
    println!("survivors Eq. (9), outside its range: min {e0:.3} median {e1:.3} max {e2:.3}");
    let mut mt: Vec<f64> = sv.iter().map(|(a, _)| a.mt).collect();
    let (t0, t1, t2) = med(&mut mt);
    println!("survivors' run top M_t: min {t0:.3} median {t1:.3} max {t2:.3}");
    let mut br: Vec<f64> = sv.iter().map(|(a, _)| a.bs.r).collect();
    let (b0, b1, b2) = med(&mut br);
    let nb_run = sv.iter().filter(|(a, _)| {
        let rt = a.b_runtop; let err = BS_SM_ERR * (a.mt / 173.1).powf(3.17) * a.bs.r;
        let z = |m: f64, up: f64, dn: f64| { let s = if rt > m { up } else { dn }; (rt - m) / (s * s + err * err).sqrt() };
        z(3.83e-9, 0.447e-9, 0.415e-9).abs() <= 2.0 && z(3.09e-9, 0.484e-9, 0.444e-9).abs() <= 2.0
    }).count();
    println!("survivors' B_s ratio R: min {b0:.4e} median {b1:.4e} max {b2:.4e}; passing B with the run's-top SM rate: {nb_run}");
    let mut sp: Vec<(f64, f64, f64)> = read.iter().map(|a| (a.sm1 + 0.15 + a.sm3, a.susy_q + a.susy_g, a.eft)).collect();
    let mut ss: Vec<f64> = sp.iter().map(|x| x.0).collect();
    let mut su: Vec<f64> = sp.iter().map(|x| x.1).collect();
    let mut se: Vec<f64> = sp.drain(..).map(|x| x.2).collect();
    println!("sigma parts over those read (median): SM {:.3}, SUSY {:.3}, EFT {:.3}", med(&mut ss).1, med(&mut su).1, med(&mut se).1);
    println!("beside: CMS (arXiv:2208.02717) excludes m_A < 350 GeV in its M_h^125 scenarios");
    println!("DONE");
}
