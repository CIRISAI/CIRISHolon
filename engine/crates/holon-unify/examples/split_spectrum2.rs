//! SPLIT-SPECTRUM-2 (`conformance/unify/SPLIT2_SPECTRUM_STAKE.md`, frozen 51b49c9c), on SPLIT-SPECTRUM-1 (`conformance/unify/SPLIT1_SPECTRUM_STAKE.md`, frozen at 0276ac51): HALF-1's three lines with the
//! partners at the finite boundary's own masses. Boundary at `M_h = 1.353e16` GeV: `1/alpha_U = 8 pi`, `y_U = 1/sqrt 3`,
//! `M_1/2 = M`, `A_0 = -M`, `m_16^2 = s M^2`, `m_Hu^2 = m_Hd^2 = (1 - 2 s) M^2`; tan beta from the tau, jointly with `M`;
//! `M` from `alpha_em` on a 97-point grid.
//!
//! Modes: `gates`, `raw`, `read`. Plants (gates mode): `--plant P-SCAN | P-BOUND | P-TWIN | P-CONS | P-TACHYON |
//! P-QFIX | P-TAU | P-ITER | P-EQ9 | P-CUT | P-ROOT`.
use holon_unify::masses::*;
use holon_unify::spectrum::{self, gut_state, i_fn, mu_squared, run_state, spectrum_at, Boundary, Fault, Opts, Soft, Spectrum, State};
use holon_unify::higgs2 as h2m;
use holon_unify::units::SIN2_THETA_W_MZ;
use holon_unify::triplet::{offsets_with, species_offsets, survivors};
use holon_unify::units::M_Z_GEV;
use std::f64::consts::{E, PI, SQRT_2};

const M_H: f64 = 1.353e16;
const M_H_ALT: f64 = 1.3529e16;
const H2_BITS: u64 = 0x403921FB54442D18;
const TB_START: f64 = 49.290225931;
const EM_TARGET: f64 = 127.951;
const BAR: f64 = 0.01;
const SW: (f64, f64) = (0.23122, 0.00004);
const AS: (f64, f64) = (0.1179, 0.0009);
// SCAN-8PI-1's gate numbers (scan_8pi1_runs/GATES.txt)
const SCAN_HALF: [&str; 4] = ["1.2795100000000008e2", "2.3196154277428394e-1", "1.1739215696134919e-1", "5.9969999023586040e-1"];
const SCAN_SIGN: &str = "[0.9954860581756104, 0.9962368800920821, 1.0081025636123149]";
const M_E: f64 = 796.62127327235203;
const Y_E: f64 = 5.9969999023586040e-1;

#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant { None, Scan, Bound, Twin, Cons, Tachyon, Qfix, Tau, Iter, Eq9, Cut, Root }

static INV_U_BITS: std::sync::atomic::AtomicU64 = std::sync::atomic::AtomicU64::new(H2_BITS);
fn h2() -> f64 { f64::from_bits(INV_U_BITS.load(std::sync::atomic::Ordering::Relaxed)) }
fn y_u() -> f64 { 1.0 / 3f64.sqrt() }
fn in_bar(v: f64, c: (f64, f64)) -> bool { (1.0 + BAR) * v >= c.0 - c.1 && (1.0 - BAR) * v <= c.0 + c.1 }

fn soft(s: f64, m: f64) -> Soft {
    Soft { m_half: m, m0: s.sqrt() * m, a0: -m, mhu2: (1.0 - 2.0 * s) * m * m, mhd2: (1.0 - 2.0 * s) * m * m }
}

/// SPECTRUM-1's `lhc_ok` on a spectrum.
fn lhc_parts(sp: &Spectrum) -> (bool, bool, bool) {
    (sp.gluino >= 2300.0, sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min) >= 1850.0, sp.stop[0] >= 1250.0)
}
fn lhc_ok(sp: &Spectrum) -> bool { let p = lhc_parts(sp); p.0 && p.1 && p.2 }

/// Eq. (9) as HIGGS-1 implements it; `planted` writes `1/6` for `1/12`. Returns `(m_h^2, m_t(Eq. 8))`.
fn eq9(ms: f64, tb: f64, mt_pole: f64, a3mz: f64, x: f64, planted: bool) -> (f64, f64) {
    let b3 = 11.0 - 2.0 * 5.0 / 3.0;
    let a3 = a3mz / (1.0 + b3 / (4.0 * PI) * a3mz * (mt_pole * mt_pole / (M_Z_GEV * M_Z_GEV)).ln());
    let mt = mt_pole / (1.0 + 4.0 / (3.0 * PI) * a3);
    let v = 174.1;
    let t = ((ms * ms + mt * mt) / (mt_pole * mt_pole)).ln();
    let x2 = x * x;
    let xx = 2.0 * x2 * (1.0 - x2 / if planted { 6.0 } else { 12.0 });
    let c2b = (1.0 - tb * tb) / (1.0 + tb * tb);
    let r = mt * mt / (v * v);
    let k2 = 1.5 * r - 32.0 * PI * a3;
    (M_Z_GEV * M_Z_GEV * c2b * c2b * (1.0 - 3.0 / (8.0 * PI * PI) * r * t)
        + 3.0 / (4.0 * PI * PI) * mt.powi(4) / (v * v) * (xx / 2.0 + t + k2 / (16.0 * PI * PI) * (xx * t + t * t)), mt)
}

fn tau_res(m_s: f64, tb: f64, m_h: f64, y: f64, off: [f64; 3]) -> Option<f64> {
    let p = Point::new(m_s, tb);
    let g = Gut { m_u: m_h, inv_u: h2() };
    flow_off(&p, &g, [y; 3], M_Z_GEV, off).ok().map(|s| s[5] * V_EW / SQRT_2 - lepton_mz(M_TAU_POLE))
}

/// tan beta from the tau on `[lo, hi]`, 60 halvings; `None` if no sign change.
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

/// G-TAU's check: tan beta in `(30, 70)` and the residual bracketed at +- one ulp.
fn tb_ok(m_s: f64, m_h: f64, y: f64, off: [f64; 3], tb: f64) -> bool {
    let inside = tb > 30.0 && tb < 70.0;
    let (dn, up) = (f64::from_bits(tb.to_bits() - 1), f64::from_bits(tb.to_bits() + 1));
    let br = match (tau_res(m_s, dn, m_h, y, off), tau_res(m_s, tb, m_h, y, off), tau_res(m_s, up, m_h, y, off)) {
        (Some(fd), Some(f0), Some(fu)) => f0 == 0.0 || (fd <= 0.0 && f0 >= 0.0) || (f0 <= 0.0 && fu >= 0.0) || (fd >= 0.0 && f0 <= 0.0) || (f0 >= 0.0 && fu <= 0.0),
        _ => false,
    };
    inside && br
}

/// One evaluation at `(s, M)`.
#[derive(Clone, Copy)]
struct Ev {
    m: f64, tb: f64, y: f64, sp: Spectrum, t_susy: f64, inv_em: f64, sw: f64, a_s: f64, mt_pole: f64,
    passes: usize, closed: bool, tau_ok: bool,
}

#[derive(Clone, Copy, PartialEq)]
enum Choice { A, B }

fn evaluate(s: f64, m: f64, sign: f64, m_h: f64, choice: Choice, cap: usize, tb_start: f64, tb_bracket: (f64, f64)) -> Result<Ev, String> {
    let o = Opts::standard();
    let (mut tb, mut y) = (tb_start, y_u());
    let mut passes = 0;
    let mut closed = false;
    let mut last: Option<(Spectrum, f64, [f64; 3])> = None;
    while passes < cap {
        passes += 1;
        let b = Boundary::unified(m_h, h2(), y, tb);
        let sp = spectrum::spectrum_from(&b, &soft(s, m), &o, sign, 1000.0).map_err(|e| format!("{e:?}"))?;
        let t = spectrum::t_susy(&sp);
        let off = species_offsets(&sp, t);
        last = Some((sp, t, off));
        match choice {
            Choice::A => {
                let tn = solve_tb(t, m_h, y, off, tb_bracket.0, tb_bracket.1).ok_or("no tau root in the tan beta bracket")?;
                let d = (tn - tb).abs();
                tb = tn;
                if d < 1e-9 { closed = true; break; }
            }
            Choice::B => {
                let p = Point::new(t, tb);
                let g = Gut { m_u: m_h, inv_u: h2() };
                let yn = solve_yu_off(&p, &g, off).map_err(|e| format!("{e:?}"))?;
                let d = (yn - y).abs();
                y = yn;
                if d < 1e-12 { closed = true; break; }
            }
        }
    }
    let (sp, t, off) = last.ok_or("no pass")?;
    if !closed && cap > 1 { return Err("the tan beta loop did not close".into()); }
    let tau_ok = tb_ok(t, m_h, y, off, tb);
    let p = Point::new(t, tb);
    let g = Gut { m_u: m_h, inv_u: h2() };
    let st = flow_off(&p, &g, [y; 3], M_Z_GEV, off).map_err(|e| format!("{e:?}"))?;
    let inv_em = 5.0 / 3.0 * st[0] + st[1];
    let (mt_pole, _) = top_mass_off(&p, &g, y, off).map_err(|e| format!("{e:?}"))?;
    Ok(Ev { m, tb, y, sp, t_susy: t, inv_em, sw: st[1] / inv_em, a_s: 1.0 / st[2], mt_pole, passes, closed, tau_ok })
}

fn eval_std(s: f64, m: f64, sign: f64, m_h: f64, choice: Choice) -> Result<Ev, String> {
    evaluate(s, m, sign, m_h, choice, 30, TB_START, (30.0, 70.0))
}

fn grid() -> Vec<f64> { (0..97).map(|i| 200.0 * (5000.0f64 / 200.0).powf(i as f64 / 96.0)).collect() }

/// Line M: the grid, then 60 halvings in every cell with a sign change between adjacent Ok points.
fn roots(s: f64, sign: f64, m_h: f64, choice: Choice, print: bool) -> (Vec<f64>, usize, usize) {
    let g = grid();
    let mut pts: Vec<(f64, Option<f64>)> = vec![];
    let (mut ok, mut err) = (0, 0);
    for &m in &g {
        match eval_std(s, m, sign, m_h, choice) {
            Ok(e) => { ok += 1; let r = e.inv_em - EM_TARGET; if print { println!("  grid M {m:.6} Ok residual {r:+.9}"); } pts.push((m, Some(r))); }
            Err(x) => { err += 1; if print { println!("  grid M {m:.6} Err ({x})"); } pts.push((m, None)); }
        }
    }
    let okp: Vec<(f64, f64)> = pts.iter().filter_map(|(m, r)| r.map(|r| (*m, r))).collect();
    let mut out = vec![];
    for w in okp.windows(2) {
        let ((m0, r0), (m1, r1)) = (w[0], w[1]);
        if (r0 > 0.0) != (r1 > 0.0) {
            let (mut lo, mut hi, mut flo) = (m0, m1, r0);
            for _ in 0..60 {
                let mid = (lo * hi).sqrt();
                match eval_std(s, mid, sign, m_h, choice) {
                    Ok(e) => { let fm = e.inv_em - EM_TARGET; if (fm > 0.0) == (flo > 0.0) { lo = mid; flo = fm; } else { hi = mid; } }
                    Err(_) => break,
                }
            }
            out.push((lo * hi).sqrt());
        }
    }
    (out, ok, err)
}

/// HALF-1's common-scale root: `1/alpha_em(M_Z) = 127.951` on `[300, 5000]` GeV, tan beta `50`, 45 halvings.
fn half_root() -> Option<f64> {
    let f = |m: f64| -> Option<f64> {
        let p = Point::new(m, 50.0);
        let g = Gut { m_u: M_H, inv_u: h2() };
        let y = solve_yu(&p, &g).ok()?;
        let s = flow(&p, &g, [y; 3], M_Z_GEV).ok()?;
        Some(5.0 / 3.0 * s[0] + s[1] - EM_TARGET)
    };
    let (mut lo, mut hi) = (300.0f64, 5000.0f64);
    let (flo, fhi) = (f(lo)?, f(hi)?);
    if (flo > 0.0) == (fhi > 0.0) { return None; }
    let mut fl = flo;
    for _ in 0..45 { let mid = 0.5 * (lo + hi); if mid == lo || mid == hi { break; } let fm = f(mid)?; if (fm > 0.0) == (fl > 0.0) { lo = mid; fl = fm; } else { hi = mid; } }
    Some(0.5 * (lo + hi))
}

// =============================== SPLIT-SPECTRUM-2 ===============================

const SCALE_STRS: [&str; 2] = ["23.8595016840", "19.1909566866"];
const SCALE_COUNTS: [(usize, usize); 2] = [(69, 28), (60, 37)];
const SPLIT1_ROOT: &str = "690.4957290111222";

#[derive(Clone, Copy, PartialEq, Debug)]
enum P2 { None, Split1, Ereplay, Root, Bew, Btwin, Bmu, Sign, Qb, Bstep, H2, Cut }

fn set_inv(d: f64) { INV_U_BITS.store((f64::from_bits(H2_BITS) + d).to_bits(), std::sync::atomic::Ordering::Relaxed); }

/// `16 pi^2 dB/d ln q` from a state (Martin 6.5.25 with 6.5.32); `c_t` the top coefficient (6; P-BMU writes 3),
/// `c_2` the wino coefficient (6; P-BTWIN writes 3).
fn db_dt(s: &State, c_t: f64, c_2: f64) -> f64 {
    let g1 = 4.0 * PI / s.inv[0];
    let g2 = 4.0 * PI / s.inv[1];
    let (yt, yb, yl) = (s.y[0], s.y[1], s.y[2]);
    (c_t * yt * yt * s.a[0] + 6.0 * yb * yb * s.a[1] + 2.0 * yl * yl * s.a[2] + c_2 * g2 * s.m[1] + 1.2 * g1 * s.m[0]) / (16.0 * PI * PI)
}
/// `gamma = 3 y_t^2 + 3 y_b^2 + y_tau^2 - 3 g_2^2 - (3/5) g_1^2` of (6.5.25).
fn gam(s: &State) -> f64 {
    let g1 = 4.0 * PI / s.inv[0];
    let g2 = 4.0 * PI / s.inv[1];
    3.0 * s.y[0] * s.y[0] + 3.0 * s.y[1] * s.y[1] + s.y[2] * s.y[2] - 3.0 * g2 - 0.6 * g1
}

struct BRun { b: f64, mu_lit: f64, b_lit: f64, st: State }

/// `B` from `B_0` at `M_h` to `q1` on the stake's nodes, the state carried node by node by `run_state` from the boundary.
/// Also Martin's `mu` and `b` coded literally (G-BMU) from `mu_0`, `b_0 = B_0 mu_0`.
fn b_run(st0: &State, o: &Opts, b0: f64, q1: f64, step: f64, one_node: bool, c_t: f64, c_2: f64) -> Result<BRun, String> {
    let (t0, t1) = (M_H.ln(), q1.ln());
    let n = if one_node { 1 } else { (((t1 - t0).abs() / step).ceil() as usize).max(1) };
    let h = (t1 - t0) / n as f64;
    let (mut b, mut mu, mut bb) = (b0, 1000.0f64, b0 * 1000.0);
    let mut st = *st0;
    let mut q = M_H;
    let l16 = 16.0 * PI * PI;
    for _ in 0..n {
        let qm = (q.ln() + 0.5 * h).exp();
        let qn = (q.ln() + h).exp();
        let sm = run_state(&st, o, q, qm).map_err(|e| format!("{e:?}"))?;
        let sn = run_state(&sm, o, qm, qn).map_err(|e| format!("{e:?}"))?;
        let (f0, f1, f2) = (db_dt(&st, c_t, c_2), db_dt(&sm, c_t, c_2), db_dt(&sn, c_t, c_2));
        b += h / 6.0 * (f0 + 4.0 * f1 + f2);
        // mu and b literally (6.5.25), (6.5.32): d mu = mu gam / l16; d b = b gam / l16 + mu (16 pi^2 dB/dt) / l16
        let fmu = |s: &State, m: f64| m * gam(s) / l16;
        let fb = |s: &State, m: f64, x: f64| x * gam(s) / l16 + m * db_dt(s, 6.0, 6.0);
        let (k1m, k1b) = (fmu(&st, mu), fb(&st, mu, bb));
        let (k2m, k2b) = (fmu(&sm, mu + 0.5 * h * k1m), fb(&sm, mu + 0.5 * h * k1m, bb + 0.5 * h * k1b));
        let (k3m, k3b) = (fmu(&sm, mu + 0.5 * h * k2m), fb(&sm, mu + 0.5 * h * k2m, bb + 0.5 * h * k2b));
        let (k4m, k4b) = (fmu(&sn, mu + h * k3m), fb(&sn, mu + h * k3m, bb + h * k3b));
        mu += h / 6.0 * (k1m + 2.0 * k2m + 2.0 * k3m + k4m);
        bb += h / 6.0 * (k1b + 2.0 * k2b + 2.0 * k3b + k4b);
        st = sn;
        q = qn;
    }
    Ok(BRun { b, mu_lit: mu, b_lit: bb, st })
}

/// The `Q_B` fixed point from the state at `q`; returns `(Q_B, state at Q_B, spectrum at Q_B, last pass residual)`.
fn q_b(st_q: &State, q: f64, tb: f64, sign: f64, o: &Opts, tol: f64) -> Result<(f64, State, Spectrum, f64), String> {
    let mut qq = q;
    let mut st = *st_q;
    let mut res = f64::INFINITY;
    for _ in 0..60 {
        let sp = spectrum_at(&st, qq, tb, sign).map_err(|e| format!("{e:?}"))?;
        let qn = (sp.stop[0] * sp.stop[1]).sqrt();
        res = (qn / qq - 1.0).abs();
        if res < tol { break; }
        st = run_state(&st, o, qq, qn).map_err(|e| format!("{e:?}"))?;
        qq = qn;
    }
    // the extra pass that reads closure
    let sp = spectrum_at(&st, qq, tb, sign).map_err(|e| format!("{e:?}"))?;
    let extra = ((sp.stop[0] * sp.stop[1]).sqrt() / qq - 1.0).abs();
    if !(extra < 1e-12) && tol <= 1e-12 { return Err(format!("Q_B did not close: {extra:e} (last {res:e})")); }
    Ok((qq, st, sp, extra))
}

/// `b_EW / mu` at a state: `(m_Hu^2 + m_Hd^2 + 2 mu^2) sin 2 beta / (2 mu)`; `None` if `mu^2 <= 0`.
fn tau_bew(st: &State, tb: f64, plant_sin: bool) -> Option<(f64, f64)> {
    let mu2 = mu_squared(st.mhu2, st.mhd2, tb);
    if !(mu2 > 0.0) { return None; }
    let mu = mu2.sqrt();
    let s = if plant_sin { tb.atan().sin() } else { 2.0 * tb / (1.0 + tb * tb) };
    Some(((st.mhu2 + st.mhd2 + 2.0 * mu2) * s / 2.0 / mu, mu))
}

#[derive(Clone)]
struct HPt { m: f64, ev: Ev, qb: f64, r: f64, tau: f64, d: f64, band: Option<f64>, b: f64, bmu_lit: f64 }

/// Line H at one `M` (`b0f` scales `B_0 = -M b0f`; `sign` of `mu`).
fn line_h_point(s: f64, m: f64, sign: f64, b0f: f64, step: f64, tol: f64) -> Result<HPt, String> {
    let o = Opts::standard();
    let ev = eval_std(s, m, sign, M_H, Choice::A)?;
    let tb = ev.tb;
    let (qb, st_qb, _sp, _) = q_b(&run_state(&ev.sp.state, &o, ev.sp.q, ev.sp.q).map_err(|e| format!("{e:?}"))?, ev.sp.q, tb, sign, &o, tol)?;
    let b0 = Boundary::unified(M_H, h2(), ev.y, tb);
    let st0 = gut_state(&b0, &soft(s, m), &o);
    let br = b_run(&st0, &o, -m * b0f, qb, step, false, 6.0, 6.0)?;
    let (tbew, _mu) = tau_bew(&st_qb, tb, false).ok_or("mu^2 <= 0 at Q_B")?;
    let r = br.b / m;
    let tau = sign * tbew / m;
    let d = r - tau;
    // the band: Q_B/2, 2 Q_B
    let mut band: Option<f64> = Some(0.0);
    for f in [0.5, 2.0] {
        let q2 = qb * f;
        let st2 = match run_state(&st_qb, &o, qb, q2) { Ok(x) => x, Err(_) => { band = None; break; } };
        let br2 = match b_run(&st0, &o, -m * b0f, q2, step, false, 6.0, 6.0) { Ok(x) => x, Err(_) => { band = None; break; } };
        match tau_bew(&st2, tb, false) {
            Some((t2, _)) => { let d2 = br2.b / m - sign * t2 / m; band = band.map(|x| x.max((d2 - d).abs())); }
            None => { band = None; break; }
        }
    }
    Ok(HPt { m, ev, qb, r, tau, d, band, b: br.b, bmu_lit: br.b_lit / br.mu_lit })
}

enum HOut { Unresolved(String), In(f64), Many(Vec<f64>), NoneWithin(Vec<f64>), NoneFar }

/// Line H over the grid.
fn line_h(s: f64, sign: f64, b0f: f64, print: bool) -> (HOut, Vec<(f64, Option<HPt>)>) {
    let g = grid();
    let mut pts: Vec<(f64, Option<HPt>)> = vec![];
    for &m in &g {
        let p = line_h_point(s, m, sign, b0f, 0.02, 1e-12).ok();
        if print {
            match &p {
                Some(x) => println!("  H grid M {m:.6} Ok r {:+.6e} tau {:+.6e} d {:+.6e} band {} Q_B {:.3} tan beta {:.6}", x.r, x.tau, x.d,
                    x.band.map(|b| format!("{b:.6e}")).unwrap_or("Err".into()), x.qb, x.ev.tb),
                None => println!("  H grid M {m:.6} Err"),
            }
        }
        pts.push((m, p));
    }
    let mut roots = vec![];
    for w in pts.windows(2) {
        if let (Some(a), Some(b)) = (&w[0].1, &w[1].1) {
            if (a.d > 0.0) != (b.d > 0.0) {
                let (mut lo, mut hi, mut dlo) = (a.m, b.m, a.d);
                for _ in 0..60 {
                    let mid = (lo * hi).sqrt();
                    match line_h_point(s, mid, sign, b0f, 0.02, 1e-12) {
                        Ok(x) => { if (x.d > 0.0) == (dlo > 0.0) { lo = mid; dlo = x.d; } else { hi = mid; } }
                        Err(e) => return (HOut::Unresolved(format!("Err midpoint at {mid}: {e}")), pts),
                    }
                }
                if (hi - lo) > 1e-12 * hi { return (HOut::Unresolved(format!("bracket width {:e}", hi - lo)), pts); }
                roots.push((lo * hi).sqrt());
            }
        } else if print {
            if let (Some(a), None) = (&w[0].1, &w[1].1) { let _ = a; }
        }
    }
    // interior Err gaps across which d changes sign (printed)
    if print {
        let ok: Vec<&HPt> = pts.iter().filter_map(|x| x.1.as_ref()).collect();
        for w in ok.windows(2) { if (w[0].d > 0.0) != (w[1].d > 0.0) && (w[1].m / w[0].m) > 1.04 { println!("  sign change across an Err gap: {:.3} to {:.3}", w[0].m, w[1].m); } }
    }
    let out = match roots.len() {
        1 => HOut::In(roots[0]),
        0 => {
            let within: Vec<f64> = pts.iter().filter_map(|x| x.1.as_ref()).filter(|p| p.band.map(|b| p.d.abs() <= b).unwrap_or(false)).map(|p| p.m).collect();
            if within.is_empty() { HOut::NoneFar } else { HOut::NoneWithin(within) }
        }
        _ => HOut::Many(roots),
    };
    (out, pts)
}

/// SPLIT-1's `roots` bisection, returning the final bracket of the first root (G-ROOT).
fn e_root_bracket(s: f64, sign: f64) -> Option<(f64, f64, f64, f64)> {
    let g = grid();
    let okp: Vec<(f64, f64)> = g.iter().filter_map(|&m| eval_std(s, m, sign, M_H, Choice::A).ok().map(|e| (m, e.inv_em - EM_TARGET))).collect();
    for w in okp.windows(2) {
        let ((m0, r0), (m1, r1)) = (w[0], w[1]);
        if (r0 > 0.0) != (r1 > 0.0) {
            let (mut lo, mut hi, mut flo, mut fhi) = (m0, m1, r0, r1);
            for _ in 0..60 {
                let mid = (lo * hi).sqrt();
                match eval_std(s, mid, sign, M_H, Choice::A) {
                    Ok(e) => { let fm = e.inv_em - EM_TARGET; if (fm > 0.0) == (flo > 0.0) { lo = mid; flo = fm; } else { hi = mid; fhi = fm; } }
                    Err(_) => break,
                }
            }
            return Some((lo, hi, flo, fhi));
        }
    }
    None
}

// ------------------------------- HIGGS-2's assess, copied from examples/higgs2.rs (1dd5e97f) -------------------------
fn point_from_state(st: &State, q: f64, tb: f64, mu: f64, ma: f64, stop1: f64) -> Result<h2m::Point, String> {
    let sq = |x: f64| if x > 0.0 { Ok(x.sqrt()) } else { Err("a soft mass squared is not positive".to_string()) };
    Ok(h2m::Point {
        q, tb, mu, m1: st.m[0], m2: st.m[1], m3: st.m[2], at: st.a[0], ab: st.a[1], atau: st.a[2],
        mq3: sq(st.mq3)?, mu3: sq(st.mu3)?, md3: sq(st.md3)?, ml3: sq(st.ml3)?, me3: sq(st.me3)?,
        mq1: sq(st.mq1)?, mu1: sq(st.mu1)?, md1: sq(st.md1)?, ml1: sq(st.ml1)?, me1: sq(st.me1)?,
        ma, yt_hat: st.y[0], yb_hat: st.y[1], ytau_hat: st.y[2], stop1,
    })
}
struct HA { mh: f64, sigma: f64, tach: bool, out: bool }
fn higgs(sp: &Spectrum, sign: f64, mt: f64, a_s: f64) -> Result<HA, String> {
    let p = point_from_state(&sp.state, sp.q, sp.tan_beta, sp.mu, sp.m_a, sp.stop[0])?;
    if !(p.m3 > 0.0) || !(p.q > mt) { return Err("M_3 <= 0 or Q <= M_t".into()); }
    let rge = h2m::Rge::standard();
    let full = h2m::Content::full();
    let none = h2m::Shift::default();
    let cap = 50;
    let c = h2m::solve(&p, mt, a_s, h2m::YT0_EQ57, &full, &rge, &none, cap);
    let k = (a_s / 0.1184).powi(3);
    let s1 = h2m::solve(&p, mt, a_s, h2m::YT0_EQ57, &full, &rge, &h2m::Shift { dyt: 0.00328 * k, ..none }, cap);
    let s3 = h2m::solve(&p, mt, a_s, h2m::YT0_EQ57, &full, &rge, &h2m::Shift { dg3: h2m::r3(a_s, mt), ..none }, cap);
    let mut sus = 0.0f64;
    for f in [0.5, 2.0] {
        let q2 = p.q * f;
        let st2 = run_state(&sp.state, &Opts::standard(), p.q, q2).map_err(|e| format!("{e:?}"))?;
        let mu2 = mu_squared(st2.mhu2, st2.mhd2, p.tb);
        if !(mu2 > 0.0) { return Err("mu^2 <= 0 at the varied scale".into()); }
        let p2 = point_from_state(&st2, q2, p.tb, sign * mu2.sqrt(), p.ma, p.stop1)?;
        let sv = h2m::solve(&p2, mt, a_s, h2m::YT0_EQ57, &full, &rge, &none, cap);
        sus = sus.max((sv.mh - c.mh).abs());
    }
    let g = h2m::solve(&p, mt, a_s, h2m::YT0_EQ57, &h2m::Content { two_loop: h2m::TwoLoop::Eq35, ..full }, &rge, &none, cap);
    let d = c.m.eft_shift(&p);
    let e = h2m::solve(&p, mt, a_s, h2m::YT0_EQ57, &full, &rge, &h2m::Shift { dlam3_q: d, ..none }, cap);
    let sigma = (s1.mh - c.mh).abs() + 0.15 + (s3.mh - c.mh).abs() + sus + (g.mh - c.mh).abs() + (e.mh - c.mh).abs();
    let out = p.stop1 < 1000.0 || p.ma < 200.0 || c.m.b_tau().abs() > c.m.tree;
    Ok(HA { mh: c.mh, sigma, tach: c.tach, out })
}

fn branches(tag: &str, ev: &Ev, sign: f64, read_e: bool) {
    let ie = if read_e { if in_bar(ev.inv_em, (EM_TARGET, 0.009)) { "E-MET" } else { "E-MISS" } } else { "NOT-READ (line E solves it)" };
    let w = if in_bar(ev.sw, SW) { "W-MET" } else { "W-MISS" };
    let s = if in_bar(ev.a_s, AS) { "S-MET" } else { "S-MISS" };
    let t = if in_bar(ev.mt_pole, (172.57, 0.29)) { "T-MET" } else { "T-MISS" };
    let h = match higgs(&ev.sp, sign, ev.mt_pole, ev.a_s) {
        Ok(a) => {
            let dh = a.mh - 125.25; let bar = a.sigma + 0.17;
            let br = if a.out { "H-OUT" } else if a.tach { "H-TACH" } else if dh.abs() <= bar { "H-MET" } else if dh < -bar { "H-BELOW" } else { "H-ABOVE" };
            format!("m_h {:.3} sigma {:.3}: {br}", a.mh, a.sigma)
        }
        Err(e) => format!("Higgs refused ({e})"),
    };
    let (pg, pq, ps) = lhc_parts(&ev.sp);
    let mut f = vec![];
    if !pg { f.push("gluino"); } if !pq { f.push("first/second-family squarks"); } if !ps { f.push("lightest stop"); }
    let c = if f.is_empty() { "C-PASS".to_string() } else { format!("C-FAIL ({})", f.join(", ")) };
    println!("{tag}: M {:.6} tan beta {:.6} Q {:.2} | 1/alpha_em {:.6} ({:+.3} %) {ie} | sin2 {:.6} ({:+.3} %) {w} | alpha_s {:.6} ({:+.3} %) {s} | M_t {:.4} {t} | {h} | gluino {:.1} squark1 min {:.1} stop1 {:.1} {c} | mu {:.2} m_A {:.2}",
        ev.m, ev.tb, ev.sp.q, ev.inv_em, 100.0 * (ev.inv_em / EM_TARGET - 1.0), ev.sw, 100.0 * (ev.sw / SW.0 - 1.0), ev.a_s, 100.0 * (ev.a_s / AS.0 - 1.0),
        ev.mt_pole, ev.sp.gluino, ev.sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min), ev.sp.stop[0], ev.sp.mu, ev.sp.m_a);
}

fn gates2(p: P2) -> bool {
    let mut all = true;
    let mut say = |n: &str, ok: bool, d: String| { println!("{n}: {} {d}", if ok { "GREEN" } else { "RED" }); all &= ok; };
    let o = Opts::standard();
    set_inv(0.0);
    // G-SPLIT1
    let mroot = if p == P2::Split1 { 690.0 } else { 690.4957290111222 };
    let ev = eval_std(1.0 / 3.0, mroot, 1.0, M_H, Choice::A);
    let ev = match ev { Ok(e) => e, Err(e) => { say("G-SPLIT1", false, e); println!("gates: RED"); return false; } };
    let got = [format!("{:.6}", ev.m), format!("{:.9}", ev.tb), format!("{:.4}", ev.sp.q), format!("{:.4}", ev.mt_pole), format!("{:.6}", ev.a_s), format!("{:.2}", ev.sp.m_a)];
    let want = ["690.495729", "49.057201005", "1293.9768", "161.1334", "0.121783", "212.99"];
    say("G-SPLIT1", got.iter().zip(want.iter()).all(|(a, b)| a == b), format!("{:?} (READ.txt {:?})", got, want));
    // G-EREPLAY
    let mut rep = true;
    let mut det = String::new();
    set_inv(if p == P2::Ereplay { 1e-3 } else { 0.0 });
    let (r0, _, _) = roots(1.0 / 3.0, 1.0, M_H, Choice::A, false);
    let r0s = r0.first().map(|x| format!("{x}")).unwrap_or("none".into());
    rep &= r0s == SPLIT1_ROOT;
    det += &format!("Delta 0 root {r0s}; ");
    for (i, d) in [-4.0 / PI, -56.0 / (3.0 * PI)].iter().enumerate() {
        let dd = if p == P2::Ereplay { -*d } else { *d };
        set_inv(dd);
        let inv = format!("{:.10}", h2());
        let (rs, ok, err) = roots(1.0 / 3.0, 1.0, M_H, Choice::A, false);
        let rs_s = format!("{:?}", rs);
        rep &= inv == SCALE_STRS[i] && (ok, err) == SCALE_COUNTS[i] && rs_s == "[]";
        det += &format!("1/alpha_U {inv} Ok {ok} Err {err} roots {rs_s}; ");
    }
    say("G-EREPLAY", rep, det + "(SCALE.txt: 23.8595016840 69/28 []; 19.1909566866 60/37 [])");
    set_inv(0.0);
    // G-ROOT on line E's Delta = 0 root
    match e_root_bracket(1.0 / 3.0, 1.0) {
        Some((lo, hi, flo, fhi)) => {
            let (lo, hi) = if p == P2::Root { (lo * 1.01, hi) } else { (lo, hi) };
            let ok = (flo > 0.0) != (fhi > 0.0) && (hi - lo).abs() <= 1e-12 * hi;
            say("G-ROOT", ok, format!("bracket [{lo}, {hi}] width {:e}, residuals {flo:e}, {fhi:e}", hi - lo));
        }
        None => say("G-ROOT", false, "no root".into()),
    }
    // G-BEW at the split root and its q
    let tb = ev.tb;
    match tau_bew(&ev.sp.state, tb, p == P2::Bew) {
        Some((v, _)) => say("G-BEW", format!("{:.3}", v) == "0.967", format!("b_EW / mu {:.6} (READ.txt 0.967)", v)),
        None => say("G-BEW", false, "mu^2 <= 0".into()),
    }
    // G-BTWIN
    let o1 = Opts { two_loop_gauge: false, yukawa: false, fault: Fault::None };
    let bnd = Boundary::unified(M_H, h2(), y_u(), 49.0);
    let st0 = gut_state(&bnd, &soft(1.0 / 3.0, 1000.0), &o1);
    match b_run(&st0, &o1, -1000.0, 1000.0, 0.02, false, 6.0, if p == P2::Btwin { 3.0 } else { 6.0 }) {
        Ok(br) => {
            let gu2 = 4.0 * PI / h2();
            let g1 = 4.0 * PI / br.st.inv[0];
            let g2 = 4.0 * PI / br.st.inv[1];
            let an = 1.2 * 1000.0 * (g1 / gu2 - 1.0) / (2.0 * 33.0 / 5.0) + 6.0 * 1000.0 * (g2 / gu2 - 1.0) / 2.0;
            let num = br.b + 1000.0;
            say("G-BTWIN", ((num - an) / an).abs() <= 1e-6, format!("B(Q) - B_0 {num:.10} analytic {an:.10} rel {:.2e}", ((num - an) / an).abs()));
        }
        Err(e) => say("G-BTWIN", false, e),
    }
    // G-BMU, G-SIGN, G-QB, G-BSTEP at the split root
    let bnd = Boundary::unified(M_H, h2(), ev.y, tb);
    let st0 = gut_state(&bnd, &soft(1.0 / 3.0, ev.m), &o);
    let qtol = if p == P2::Qb { 1e-3 } else { 1e-12 };
    let qb = q_b(&ev.sp.state, ev.sp.q, tb, 1.0, &o, qtol);
    match qb {
        Ok((q, st_q, sp_q, extra)) => {
            let ct = if p == P2::Bmu { 3.0 } else { 6.0 };
            match b_run(&st0, &o, -ev.m, q, 0.02, false, ct, 6.0) {
                Ok(br) => {
                    let lit = br.b_lit / br.mu_lit;
                    say("G-BMU", (lit - br.b).abs() <= 1e-6 * ev.m, format!("b/mu {lit:.9} B {:.9} diff {:.2e} M", br.b, (lit - br.b).abs() / ev.m));
                }
                Err(e) => say("G-BMU", false, e),
            }
            // G-SIGN: the stop masses from spectrum_at against the matrix with m_t (A_t - mu / tan beta)
            let mu = sp_q.mu;
            let x = if p == P2::Sign { st_q.a[0] + mu / tb } else { st_q.a[0] - mu / tb };
            let beta = tb.atan();
            let mt = st_q.y[0] * V_EW / SQRT_2 * beta.sin();
            let c2b = (1.0 - tb * tb) / (1.0 + tb * tb);
            let mz2 = M_Z_GEV * M_Z_GEV;
            let a = st_q.mq3 + mt * mt + (0.5 - 2.0 / 3.0 * SIN2_THETA_W_MZ) * mz2 * c2b;
            let dd = st_q.mu3 + mt * mt + 2.0 / 3.0 * SIN2_THETA_W_MZ * mz2 * c2b;
            let r = (0.25 * (a - dd) * (a - dd) + mt * mt * x * x).sqrt();
            let (l1, l2) = ((0.5 * (a + dd) - r).sqrt(), (0.5 * (a + dd) + r).sqrt());
            let rel = ((l1 - sp_q.stop[0]) / l1).abs().max(((l2 - sp_q.stop[1]) / l2).abs());
            say("G-SIGN", rel <= 1e-12, format!("stops {:.9} {:.9} against {:.9} {:.9}, rel {rel:.2e}", sp_q.stop[0], sp_q.stop[1], l1, l2));
            // G-BSTEP
            let one = p == P2::Bstep;
            match (b_run(&st0, &o, -ev.m, q, 0.02, one, 6.0, 6.0), b_run(&st0, &o, -ev.m, q, 0.01, false, 6.0, 6.0)) {
                (Ok(a), Ok(b)) => say("G-BSTEP", (a.b - b.b).abs() <= 1e-6 * ev.m, format!("B(0.02) {:.9} B(0.01) {:.9} diff {:.2e} M", a.b, b.b, (a.b - b.b).abs() / ev.m)),
                _ => say("G-BSTEP", false, "Err".into()),
            }
            let mut qok = extra < 1e-12;
            let mut qd = format!("split root Q_B {q:.6} extra pass {extra:.2e}; ");
            for mm in [400.0, 1000.0, 2500.0] {
                match eval_std(1.0 / 3.0, mm, 1.0, M_H, Choice::A).and_then(|e| q_b(&e.sp.state, e.sp.q, e.tb, 1.0, &o, qtol)) {
                    Ok((qq, _, _, ex)) => { qok &= ex < 1e-12; qd += &format!("M {mm}: Q_B {qq:.4} extra {ex:.2e}; "); }
                    Err(e) => { qd += &format!("M {mm}: Err ({e}); "); }
                }
            }
            say("G-QB", qok, qd);
        }
        Err(e) => { for g in ["G-BMU", "G-SIGN", "G-BSTEP", "G-QB"] { say(g, false, e.clone()); } }
    }
    // G-H2
    let (a0, _) = h2m::eq9(808.31482597, 49.290225931, 171.70211681, 0.11746063585, 0.0, false);
    let (a6, _) = h2m::eq9(808.31482597, 49.290225931, 171.70211681, 0.11746063585, 6f64.sqrt(), false);
    let bench = h2m::Point { q: 1e4, tb: 20.0, mu: 1e4, m1: 1e4, m2: 1e4, m3: 1e4, at: 1e4 / 20.0, ab: 0.0, atau: 0.0,
        mq3: 1e4, mu3: 1e4, md3: 1e4, ml3: 1e4, me3: 1e4, mq1: 1e4, mu1: 1e4, md1: 1e4, ml1: 1e4, me1: 1e4, ma: 1e4, yt_hat: 0.0, yb_hat: 0.0, ytau_hat: 0.0, stop1: 1e4 };
    let kb = h2m::Content { drop_reg: p == P2::H2, ..h2m::Content::s1() };
    let b0s = h2m::solve(&bench, 173.34, 0.1184, h2m::YT0_EQ57, &kb, &h2m::Rge::standard(), &h2m::Shift::default(), 50);
    let strs = [format!("{:.4}", a0.sqrt()), format!("{:.4}", a6.sqrt()), format!("{:.6}", b0s.mh)];
    say("G-H2", strs[0] == "109.8255" && strs[1] == "124.3610" && strs[2] == "123.588378", format!("{:?}", strs));
    // G-CUT
    let gl = if p == P2::Cut { 2000.0 } else { 2300.0 };
    let n = survivors().iter().filter(|r| r.sp.gluino >= gl && r.sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min) >= 1850.0 && r.sp.stop[0] >= 1250.0).count();
    say("G-CUT", n == 3440, format!("E8 {n} of {}", survivors().len()));
    println!("gates: {}", if all { "ALL GREEN" } else { "RED" });
    all
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mode = args.get(1).map(|s| s.as_str()).unwrap_or("gates");
    let p = match args.iter().position(|a| a == "--plant").and_then(|i| args.get(i + 1)).map(|s| s.as_str()) {
        None => P2::None, Some("P-SPLIT1") => P2::Split1, Some("P-EREPLAY") => P2::Ereplay, Some("P-ROOT") => P2::Root,
        Some("P-BEW") => P2::Bew, Some("P-BTWIN") => P2::Btwin, Some("P-BMU") => P2::Bmu, Some("P-SIGN") => P2::Sign,
        Some("P-QB") => P2::Qb, Some("P-BSTEP") => P2::Bstep, Some("P-H2") => P2::H2, Some("P-CUT") => P2::Cut,
        Some(x) => panic!("unknown plant {x}"),
    };
    println!("SPLIT-SPECTRUM-2 (stake 51b49c9c): mode {mode}; plant {:?}", p);
    let green = gates2(p);
    if mode == "gates" { return; }
    if !green { println!("a gate is red: no line is read"); return; }
    if mode == "ed" {
        // amendment 1 (1f407392): line E-D at the derived matching constant
        let d = -8.0 / PI;
        set_inv(d);
        println!("\n== line E-D (amendment 1): Delta = -8/pi = {d:.16}, 1/alpha_U {:.14} ==", h2());
        let (rs, ok, err) = roots(1.0 / 3.0, 1.0, M_H, Choice::A, true);
        let br = match rs.len() { 0 => "NO-ROOT", 1 => "ROOT-IN", _ => "ROOT-MANY" };
        println!("E-D: Ok {ok} Err {err} roots {:?}: {br}; outputs {}", rs, if rs.is_empty() { "NOT-READ" } else { "read" });
        for m in &rs { if let Ok(e) = eval_std(1.0 / 3.0, *m, 1.0, M_H, Choice::A) { branches(&format!("E-D outputs at {m:.4}"), &e, 1.0, false); } }
        println!("beside: HALF-1's common-scale root at the same Delta: {}", half_root().map(|m| format!("{m:.16e} GeV")).unwrap_or("no root on [300, 5000]".into()));
        set_inv(0.0);
        println!("DONE");
        return;
    }
    let full = mode == "read";
    set_inv(0.0);
    println!("\n== line H (B = -M, mu > 0, s = 1/3, 8 pi) ==");
    let (out, pts) = line_h(1.0 / 3.0, 1.0, 1.0, true);
    let interval: Vec<f64> = pts.iter().filter_map(|x| x.1.as_ref()).filter(|q| q.band.map(|b| q.d.abs() <= b).unwrap_or(false)).map(|q| q.m).collect();
    println!("H interval I (|d| <= delta_r): {} points {}", interval.len(),
        if interval.is_empty() { "empty".to_string() } else { format!("from {:.4} to {:.4}", interval[0], interval[interval.len() - 1]) });
    match &out {
        HOut::Unresolved(e) => println!("H-ROOT: ROOT-UNRESOLVED ({e}); outputs NOT-READ"),
        HOut::In(m) => {
            println!("H-ROOT: ROOT-IN, root M {m}");
            if let Ok(x) = line_h_point(1.0 / 3.0, *m, 1.0, 1.0, 0.02, 1e-12) { println!("  at the root: d {:+.3e} band {:?} Q_B {:.4} B {:.6} b/mu (literal) {:.6}", x.d, x.band, x.qb, x.b, x.bmu_lit); branches("H outputs at the root", &x.ev, 1.0, true); }
            if !interval.is_empty() {
                for (nm, m2) in [("lower end of I", interval[0]), ("upper end of I", interval[interval.len() - 1])] {
                    if let Ok(e) = eval_std(1.0 / 3.0, m2, 1.0, M_H, Choice::A) { branches(&format!("beside, {nm}"), &e, 1.0, true); }
                }
            }
        }
        HOut::Many(rs) => { println!("H-ROOT: ROOT-MANY {:?}", rs); for m in rs { if let Ok(e) = eval_std(1.0 / 3.0, *m, 1.0, M_H, Choice::A) { branches(&format!("H outputs at {m:.4}"), &e, 1.0, true); } } }
        HOut::NoneWithin(ms) => {
            println!("H-ROOT: NO-ROOT-WITHIN at {} grid points {:?}; outputs NOT-READ", ms.len(), ms.iter().map(|x| format!("{x:.2}")).collect::<Vec<_>>());
            let best = pts.iter().filter_map(|x| x.1.as_ref()).filter(|q| q.band.is_some()).min_by(|a, b| (a.d.abs() / a.band.unwrap()).partial_cmp(&(b.d.abs() / b.band.unwrap())).unwrap());
            if let Some(b) = best { branches("beside, labelled no root: the grid point of least |d|/delta_r", &b.ev, 1.0, true); }
        }
        HOut::NoneFar => println!("H-ROOT: NO-ROOT-FAR; outputs NOT-READ"),
    }
    println!("\n== line E (B and mu from breaking; M from alpha_em at the matching constant), the replay ==");
    for (nm, d, i) in [("E-ROOT (a), Delta -4/pi", -4.0 / PI, 0usize), ("E-ROOT (b), Delta -56/(3 pi)", -56.0 / (3.0 * PI), 1)] {
        set_inv(d);
        let (rs, ok, err) = roots(1.0 / 3.0, 1.0, M_H, Choice::A, full);
        let same = format!("{:.10}", h2()) == SCALE_STRS[i] && (ok, err) == SCALE_COUNTS[i] && rs.is_empty();
        let br = if !same { "DIFFERS".to_string() } else { match rs.len() { 0 => "NO-ROOT".into(), 1 => "ROOT-IN".into(), _ => "ROOT-MANY".into() } };
        println!("{nm}: Ok {ok} Err {err} roots {:?}: {br}; outputs {}", rs, if rs.is_empty() { "NOT-READ" } else { "read" });
        for m in &rs { if let Ok(e) = eval_std(1.0 / 3.0, *m, 1.0, M_H, Choice::A) { branches(&format!("E outputs at {m:.4}"), &e, 1.0, false); } }
    }
    set_inv(0.0);
    if full {
        println!("\n== printed beside, deciding nothing ==");
        for (nm, s, sign, b0f, d) in [("H at mu < 0", 1.0 / 3.0, -1.0, 1.0, 0.0), ("H at s = 1/2", 0.5, 1.0, 1.0, 0.0),
            ("H with B_0 = -M (1 + 0.0253)", 1.0 / 3.0, 1.0, 1.0253, 0.0), ("H with B_0 = -M (1 - 0.0253)", 1.0 / 3.0, 1.0, 0.9747, 0.0),
            ("H at Delta -4/pi", 1.0 / 3.0, 1.0, 1.0, -4.0 / PI), ("H at Delta -56/(3 pi)", 1.0 / 3.0, 1.0, 1.0, -56.0 / (3.0 * PI))] {
            set_inv(d);
            let (o, _) = line_h(s, sign, b0f, false);
            let t = match o { HOut::Unresolved(e) => format!("ROOT-UNRESOLVED ({e})"), HOut::In(m) => format!("ROOT-IN at {m:.4}"), HOut::Many(r) => format!("ROOT-MANY {:?}", r),
                HOut::NoneWithin(v) => format!("NO-ROOT-WITHIN ({} points)", v.len()), HOut::NoneFar => "NO-ROOT-FAR".into() };
            println!("{nm}: {t}");
        }
        set_inv(0.0);
        let (r0, _, _) = roots(1.0 / 3.0, 1.0, M_H, Choice::A, false);
        println!("line E at Delta = 0: roots {:?} (SPLIT-1's)", r0);
    }
    println!("DONE");
}
