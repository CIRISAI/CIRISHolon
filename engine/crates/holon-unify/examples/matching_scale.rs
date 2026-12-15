//! SPLIT-SPECTRUM-1 (`conformance/unify/SPLIT1_SPECTRUM_STAKE.md`, frozen at 0276ac51): HALF-1's three lines with the
//! partners at the finite boundary's own masses. Boundary at `M_h = 1.353e16` GeV: `1/alpha_U = 8 pi`, `y_U = 1/sqrt 3`,
//! `M_1/2 = M`, `A_0 = -M`, `m_16^2 = s M^2`, `m_Hu^2 = m_Hd^2 = (1 - 2 s) M^2`; tan beta from the tau, jointly with `M`;
//! `M` from `alpha_em` on a 97-point grid.
//!
//! Modes: `gates`, `raw`, `read`. Plants (gates mode): `--plant P-SCAN | P-BOUND | P-TWIN | P-CONS | P-TACHYON |
//! P-QFIX | P-TAU | P-ITER | P-EQ9 | P-CUT | P-ROOT`.
use holon_unify::masses::*;
use holon_unify::spectrum::{self, Boundary, Fault, Opts, Soft, Spectrum};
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

fn gates(plant: Plant) -> bool {
    let mut all = true;
    let mut say = |name: &str, ok: bool, d: String| { println!("{name}: {} {d}", if ok { "GREEN" } else { "RED" }); all &= ok; };
    let (sg, mg) = (0.5, 1000.0);

    // G-SCAN
    let off_h = if plant == Plant::Scan { [0.0, 0.0, 1e-3] } else { [0.0; 3] };
    let p = Point::new(M_E, 50.0);
    let g = Gut { m_u: M_H, inv_u: h2() };
    let half = solve_yu_off(&p, &g, off_h).ok().and_then(|y| flow_off(&p, &g, [y; 3], M_Z_GEV, off_h).ok().map(|s| (y, s)));
    let delta = offsets_with(M_E, &|_, _| E * M_E);
    let (a, b) = (flow_off(&p, &g, [Y_E; 3], M_Z_GEV, [0.0; 3]), flow_off(&p, &g, [Y_E; 3], M_Z_GEV, delta));
    match (half, a, b) {
        (Some((y, s)), Ok(a), Ok(b)) => {
            let ie = 5.0 / 3.0 * s[0] + s[1];
            let strs = [format!("{:.16e}", ie), format!("{:.16e}", s[1] / ie), format!("{:.16e}", 1.0 / s[2]), format!("{:.16e}", y)];
            let r: Vec<f64> = (0..3).map(|i| (b[i] - a[i]) / (-delta[i])).collect();
            let rs = format!("{:?}", r);
            let ok = (0..4).all(|i| strs[i] == SCAN_HALF[i]) && rs == SCAN_SIGN;
            say("G-SCAN", ok, format!("G-HALF strings {:?}; G-SIGN r {rs}", strs));
        }
        _ => say("G-SCAN", false, "Err".into()),
    }

    // G-BOUND
    let mut sf = soft(sg, mg);
    if plant == Plant::Bound { sf.a0 = mg; }
    let bnd = Boundary::unified(M_H, h2(), y_u(), TB_START);
    match spectrum::flow(&bnd, &sf, &Opts::standard(), M_H) {
        Ok(st) => {
            let rel = |x: f64, w: f64| ((x - w) / w).abs();
            let m2 = mg * mg;
            let checks = [rel(st.a[0], -mg), rel(st.a[1], -mg), rel(st.a[2], -mg), rel(st.m[0], mg), rel(st.m[1], mg), rel(st.m[2], mg),
                rel(st.mq3 + st.mu3 + st.mhu2, m2), rel(st.mq3 + st.md3 + st.mhd2, m2), rel(st.ml3 + st.me3 + st.mhd2, m2)];
            let worst = checks.iter().cloned().fold(0.0, f64::max);
            say("G-BOUND", worst <= 1e-12, format!("worst relative {worst:.3e} (reads the inputs back)"));
        }
        Err(e) => say("G-BOUND", false, format!("{e:?}")),
    }

    // G-TWIN: Yukawas off, one-loop gauge, analytic one-loop solution at Q = 1000
    let o1 = Opts { two_loop_gauge: false, yukawa: false, fault: Fault::None };
    let mut st_soft = soft(sg, mg);
    if plant == Plant::Twin { st_soft.m_half = 0.5 * mg; }
    match spectrum::flow(&bnd, &st_soft, &o1, 1000.0) {
        Ok(st) => {
            let b = [33.0 / 5.0, 1.0, -3.0];
            let ratio = |a: usize| { let r = h2() / st.inv[a]; 1.0 - r * r };
            let an = |m0sq: f64, c: [f64; 3]| m0sq + (0..3).map(|a| 2.0 * c[a] / b[a] * ratio(a)).sum::<f64>() * mg * mg;
            let m16 = sg * mg * mg;
            let m10 = (1.0 - 2.0 * sg) * mg * mg;
            let pairs = [(st.mq1, an(m16, [1.0 / 60.0, 0.75, 4.0 / 3.0])), (st.mu1, an(m16, [4.0 / 15.0, 0.0, 4.0 / 3.0])),
                (st.md1, an(m16, [1.0 / 15.0, 0.0, 4.0 / 3.0])), (st.ml1, an(m16, [3.0 / 20.0, 0.75, 0.0])),
                (st.me1, an(m16, [3.0 / 5.0, 0.0, 0.0])), (st.mhu2, an(m10, [3.0 / 20.0, 0.75, 0.0]))];
            let worst = pairs.iter().map(|(x, w)| ((x - w) / w).abs()).fold(0.0, f64::max);
            say("G-TWIN", worst <= 1e-6, format!("worst relative {worst:.3e} against the analytic one-loop solution"));
        }
        Err(e) => say("G-TWIN", false, format!("{e:?}")),
    }

    // G-CONS, G-TACHYON, G-QFIX at the gate point (tan beta held at the start, y_U = 1/sqrt 3)
    let mut sf2 = soft(sg, mg);
    if plant == Plant::Tachyon { sf2.mhd2 = -10.0 * mg * mg; }
    let o_cons = if plant == Plant::Cons { Opts { two_loop_gauge: false, ..Opts::standard() } } else { Opts::standard() };
    match spectrum::spectrum_from(&bnd, &sf2, &Opts::standard(), 1.0, 1000.0) {
        Ok(sp) => {
            say("G-TACHYON", true, format!("Ok spectrum, mu {:.3}, m_A {:.3}", sp.mu, sp.m_a));
            let q = sp.q;
            let t = spectrum::t_susy(&sp);
            let off = species_offsets(&sp, t);
            let cons_state = if plant == Plant::Cons { spectrum::flow(&bnd, &sf2, &o_cons, q).ok() } else { Some(sp.state) };
            match (cons_state, flow_off(&Point::new(t, TB_START), &Gut { m_u: M_H, inv_u: h2() }, [y_u(); 3], q, off)) {
                (Some(cs), Ok(fs)) => {
                    let worst = (0..3).map(|i| ((cs.inv[i] - fs[i]) / fs[i]).abs()).fold(0.0, f64::max);
                    say("G-CONS", q > t && worst <= 1e-9, format!("Q {q:.4} > T_SUSY {t:.4}: {}; worst relative {worst:.3e}", q > t));
                }
                _ => say("G-CONS", false, "Err".into()),
            }
            let qchk = if plant == Plant::Qfix { 1.01 * q } else { q };
            let d = ((sp.stop[0] * sp.stop[1]).sqrt() / qchk - 1.0).abs();
            say("G-QFIX", d < 1e-3, format!("|sqrt(m_t1 m_t2)/Q - 1| = {d:.3e}"));
        }
        Err(e) => { say("G-TACHYON", false, format!("{e:?}")); say("G-CONS", false, "no spectrum".into()); say("G-QFIX", false, "no spectrum".into()); }
    }

    // G-TAU and G-ITER at the gate point (choice A)
    let br = if plant == Plant::Tau { (30.0, 35.0) } else { (30.0, 70.0) };
    let (cap, start) = if plant == Plant::Iter { (1, 30.5) } else { (30, TB_START) };
    match evaluate(sg, mg, 1.0, M_H, Choice::A, cap, start, br) {
        Ok(e) => {
            say("G-TAU", e.tau_ok, format!("tan beta {:.9} bracketed {}", e.tb, e.tau_ok));
            say("G-ITER", e.closed, format!("closed {} in {} passes", e.closed, e.passes));
        }
        Err(x) => { say("G-TAU", false, format!("Err ({x})")); say("G-ITER", false, format!("Err ({x})")); }
    }

    // G-EQ9
    let pl = plant == Plant::Eq9;
    let h0 = eq9(808.31482597, 49.290225931, 171.70211681, 0.11746063585, 0.0, pl).0.sqrt();
    let h6 = eq9(808.31482597, 49.290225931, 171.70211681, 0.11746063585, 6f64.sqrt(), pl).0.sqrt();
    say("G-EQ9", format!("{h0:.4}") == "109.8255" && format!("{h6:.4}") == "124.3610", format!("{h0:.4}, {h6:.4} (HIGGS-1: 109.8255, 124.3610)"));

    // G-CUT
    let sv = survivors();
    let mut pass = sv.iter().filter(|r| lhc_ok(&r.sp)).count();
    if plant == Plant::Cut {
        let i = sv.iter().position(|r| lhc_ok(&r.sp)).unwrap();
        let mut sp = sv[i].sp;
        sp.gluino = 2000.0;
        if !lhc_ok(&sp) { pass -= 1; }
    }
    say("G-CUT", sv.len() == 3851 && pass == 3440, format!("{} survivors, {pass} pass (record 3851, 3440)", sv.len()));

    // G-ROOT is read with the line M roots (it needs them); in gates mode its plant is shown on the gate point's residual
    println!("gates: {}", if all { "ALL GREEN" } else { "RED" });
    all
}

fn print_ev(tag: &str, e: &Ev) {
    let sp = &e.sp;
    let (_, mt) = eq9(sp.q, e.tb, e.mt_pole, e.a_s, 0.0, false);
    let x = (sp.state.a[0] - sp.mu / e.tb).abs() / (sp.q * sp.q + mt * mt).sqrt();
    let split = (sp.state.mq3 - sp.state.mu3) / (sp.state.mq3 + sp.state.mu3);
    let beta = e.tb.atan();
    let bq = sp.m_a * sp.m_a * (2.0 * beta).sin() / (2.0 * sp.mu);
    println!("{tag}: M {:.6} tan beta {:.9} y_U {:.12} Q {:.4} T_SUSY {:.4} M_t {:.4} | 1/alpha_em {:.6} sin2 {:.6} alpha_s {:.6}",
        e.m, e.tb, e.y, sp.q, e.t_susy, e.mt_pole, e.inv_em, e.sw, e.a_s);
    println!("{tag}: gluino {:.2} stops {:.2} {:.2} sbottoms {:.2} {:.2} staus {:.2} {:.2} squark1 {:?} slepton1 {:?}",
        sp.gluino, sp.stop[0], sp.stop[1], sp.sbottom[0], sp.sbottom[1], sp.stau[0], sp.stau[1],
        sp.squark1.map(|v| (v * 100.0).round() / 100.0), sp.slepton1.map(|v| (v * 100.0).round() / 100.0));
    println!("{tag}: neutralinos {:?} charginos {:?} m_A {:.2} mu {:.2} lightest {:?} {:.2} | X_t/M_SUSY {:.6} stop soft split {:.6} Delta_b {:.4} B(Q) {:.3}",
        sp.chi0.map(|v| (v * 100.0).round() / 100.0), sp.chi_pm.map(|v| (v * 100.0).round() / 100.0), sp.m_a, sp.mu, sp.lsp, sp.lsp_mass, x, split, sp.delta_b, bq);
}

fn lines(tag: &str, e: &Ev) {
    let w = if in_bar(e.sw, SW) { "W-MET" } else { "W-MISS" };
    let s = if in_bar(e.a_s, AS) { "S-MET" } else { "S-MISS" };
    let sp = &e.sp;
    let (_, mt) = eq9(sp.q, e.tb, e.mt_pole, e.a_s, 0.0, false);
    let x = (sp.state.a[0] - sp.mu / e.tb).abs() / (sp.q * sp.q + mt * mt).sqrt();
    let mh = eq9(sp.q, e.tb, e.mt_pole, e.a_s, x.min(6f64.sqrt()), false).0.sqrt();
    let h = if sp.q > 1500.0 || x > 6f64.sqrt() { "H-OUT" } else if mh < 122.25 { "H-BELOW" } else if mh > 128.25 { "H-ABOVE" } else { "H-MET" };
    let (g, q, t) = lhc_parts(sp);
    let c = if g && q && t { "C-PASS".to_string() } else {
        let mut f = vec![]; if !g { f.push("gluino"); } if !q { f.push("first/second-family squarks"); } if !t { f.push("lightest stop"); }
        format!("C-FAIL ({})", f.join(", "))
    };
    println!("{tag}: Line W: sin2 theta_W {:.9} ({:+.3} %); {w}", e.sw, (e.sw / SW.0 - 1.0) * 100.0);
    println!("{tag}: Line S: alpha_s {:.9} ({:+.3} %); {s}", e.a_s, (e.a_s / AS.0 - 1.0) * 100.0);
    println!("{tag}: Line H: Eq. (9) m_h {:.4} GeV at Q {:.2}, x {:.6}; {h}", mh, sp.q, x);
    println!("{tag}: Line C: gluino {:.2}, squark1 min {:.2}, stop1 {:.2}; {c}", sp.gluino, sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min), sp.stop[0]);
}

fn read_case(tag: &str, s: f64, sign: f64, m_h: f64, choice: Choice, print_grid: bool, staked: bool) {
    let (rs, ok, err) = roots(s, sign, m_h, choice, print_grid);
    let branch = match rs.len() { 0 => "ROOT-NONE", 1 => "ROOT-IN", _ => "ROOT-MANY" };
    println!("{tag}: Line M: grid Ok {ok} Err {err}; roots {:?}; {branch}", rs);
    if rs.is_empty() { println!("{tag}: W-NOT-READ S-NOT-READ H-NOT-READ C-NOT-READ"); return; }
    for (k, &m) in rs.iter().enumerate() {
        match eval_std(s, m, sign, m_h, choice) {
            Ok(e) => {
                let t = format!("{tag} root {k}");
                print_ev(&t, &e);
                lines(&t, &e);
                if staked {
                    let res = (e.inv_em - EM_TARGET).abs();
                    let res_p = (e.inv_em - (EM_TARGET + 1.0)).abs();
                    println!("{t}: G-ROOT residual {res:.3e} <= 1e-6: {}; P-ROOT (target 128.951) residual {res_p:.3e}: convicts {}", if res <= 1e-6 { "GREEN" } else { "RED" }, res_p > 1e-6);
                    println!("{t}: G-TAU at the root: {}", if e.tau_ok { "GREEN" } else { "RED" });
                }
            }
            Err(x) => println!("{tag} root {k}: Err at the root ({x})"),
        }
    }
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

fn main() {
    // --schemes (SCHEME-READ, CARRIER_RESPONSE.md section 5): the readings of the cell's 8 pi, each as the engine's DR-bar start
    // (1/alpha_MS = 1/alpha_DR + C_A/(12 pi), Martin and Vaughn hep-ph/9308222 Eq. (2.4))
    let schemes = std::env::args().any(|a| a == "--schemes");
    let deltas: Vec<(&str, f64)> = if schemes {
        vec![("DR-bar, 0", 0.0f64), ("the bare vertex, -8/pi", -8.0 / PI),
             ("8 pi in MS-bar, SU(5), -5/(12 pi)", -5.0 / (12.0 * PI)), ("8 pi in MS-bar, SO(10), -8/(12 pi)", -8.0 / (12.0 * PI)),
             ("the record's MS-bar lines as DR-bar starts, SU(5), +5/(12 pi)", 5.0 / (12.0 * PI)),
             ("the record's MS-bar lines as DR-bar starts, SO(10), +8/(12 pi)", 8.0 / (12.0 * PI))]
    } else {
        vec![("record, 0", 0.0f64), ("candidate (a), -4/pi", -4.0 / PI), ("candidate (b), -56/(3 pi)", -56.0 / (3.0 * PI))]
    };
    println!("MATCHING-SCALE (MATCHING_CARRIER_OBJECT.md, 4ec26f94): the partner scale alpha_em asks with 1/alpha_U = 8 pi + Delta at M_h {M_H:e}");
    for (nm, d) in deltas {
        let inv = f64::from_bits(H2_BITS) + d;
        INV_U_BITS.store(inv.to_bits(), std::sync::atomic::Ordering::Relaxed);
        let hr = half_root();
        println!("Delta {nm} = {d:.8}; 1/alpha_U {inv:.10}: common scale (HALF-1's root) {}", hr.map(|m| format!("{:.16e} GeV", m)).unwrap_or("no root on [300, 5000]".into()));
        let (rs, ok, err) = roots(1.0 / 3.0, 1.0, M_H, Choice::A, false);
        println!("Delta {nm}: split spectrum (SPLIT-1's grid, s = 1/3, mu > 0) Ok {ok} Err {err}; roots {:?}", rs);
        for m in &rs {
            if let Ok(e) = eval_std(1.0 / 3.0, *m, 1.0, M_H, Choice::A) {
                println!("  root M {:.6}: tan beta {:.6} Q {:.2} M_t {:.4} | 1/alpha_em {:.6} sin2 {:.6} alpha_s {:.6} | gluino {:.1} stop1 {:.1}", m, e.tb, e.sp.q, e.mt_pole, e.inv_em, e.sw, e.a_s, e.sp.gluino, e.sp.stop[0]);
            }
        }
    }
    println!("DONE");
}
