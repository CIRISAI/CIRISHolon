//! SCAN-8PI-1 (`conformance/unify/SCAN_EIGHT_PI1_STAKE.md`, frozen at d11f1a44): `1/alpha_U = 8 pi` at the meeting
//! scale `M_h = 1.353e16` GeV over SPECTRUM-1's 3,851 survivors at their own masses (the record's species thresholds,
//! `m_S = T_SUSY`, tan beta 48.9); no coupling measured. Lines N (the count keeping all three couplings under
//! HALF-1's 1 % rule) and C (of those, the count passing the coloured cut); the Higgs by Eq. (9) printed, labelled
//! outside the formula's range.
//!
//! Modes: `gates` (every gate and its verdict), `raw` (each survivor's three couplings, 17 figures), `read` (lines and
//! everything printed beside). Plants: `--plant P-HALF | P-SIGN | P-INDEX | P-TAU | P-SURV | P-CUT | P-OFF |
//! P-OFF-REF | P-ERR`, each in `gates` mode.
use holon_unify::masses::*;
use holon_unify::spectrum::Record;
use holon_unify::triplet::{offsets_with, species, species_offsets, survivors};
use holon_unify::units::M_Z_GEV;
use std::f64::consts::{E, PI, SQRT_2};

const M_H: f64 = 1.353e16;
const M_H_ALT: f64 = 1.3529e16;
const H2_BITS: u64 = 0x403921FB54442D18;
const TB_GATE: f64 = 50.0;
const TB_READ: f64 = 48.9;
const M_E: f64 = 796.62127327235203;
const Y_E: f64 = 5.9969999023586040e-1;
const PIN: [&str; 4] = ["1.2795100000000008e2", "2.3196154277428394e-1", "1.1739215696134919e-1", "5.9969999023586040e-1"];
const BAR: f64 = 0.01;
const EM: (f64, f64) = (127.951, 0.009);
const SW: (f64, f64) = (0.23122, 0.00004);
const AS: (f64, f64) = (0.1179, 0.0009);

#[derive(Clone, Copy, PartialEq, Debug)]
enum Plant { None, Half, Sign, Index, Tau, Surv, Cut, Off, OffRef, Err }

fn in_bar(v: f64, c: (f64, f64)) -> bool { (1.0 + BAR) * v >= c.0 - c.1 && (1.0 - BAR) * v <= c.0 + c.1 }

/// SPECTRUM-1's `lhc_ok` (examples/spectrum1.rs line 20), unchanged.
fn lhc_ok(r: &Record) -> bool {
    r.sp.gluino >= 2300.0 && r.sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min) >= 1850.0 && r.sp.stop[0] >= 1250.0
}

fn h2() -> f64 { f64::from_bits(H2_BITS) }

/// Couplings at `M_Z` from a flow state: `(1/alpha_em, sin^2 theta_W, alpha_s)`.
fn couplings(s: &[f64; 10]) -> (f64, f64, f64) {
    let inv_em = 5.0 / 3.0 * s[0] + s[1];
    (inv_em, s[1] / inv_em, 1.0 / s[2])
}

/// The planted solver of P-TAU: `solve_yu_off` with its bracket `(0.05, 0.1)`.
fn solve_yu_planted(p: &Point, g: &Gut, off: [f64; 3]) -> Result<f64, String> {
    let target = lepton_mz(M_TAU_POLE);
    let f = |y: f64| -> f64 { match flow_off(p, g, [y; 3], M_Z_GEV, off) { Ok(s) => s[5] * V_EW / SQRT_2 - target, Err(_) => 1.0 } };
    let (mut lo, mut hi) = (0.05, 0.1);
    if f(lo) > 0.0 { return Err("m_tau too small at the lower bracket".into()); }
    for _ in 0..70 { let mid = 0.5 * (lo + hi); if f(mid) < 0.0 { lo = mid } else { hi = mid } }
    Ok(0.5 * (lo + hi))
}

/// G-TAU's check of one solve: `y` inside `(0.05, 1.5)` and the residual bracketed at `y` +- one ulp.
fn tau_ok(p: &Point, g: &Gut, off: [f64; 3], y: f64) -> bool {
    let target = lepton_mz(M_TAU_POLE);
    let f = |y: f64| flow_off(p, g, [y; 3], M_Z_GEV, off).ok().map(|s| s[5] * V_EW / SQRT_2 - target);
    let inside = y > 0.05 && y < 1.5;
    let (dn, up) = (f64::from_bits(y.to_bits() - 1), f64::from_bits(y.to_bits() + 1));
    let br = match (f(dn), f(y), f(up)) {
        (Some(fd), Some(f0), Some(fu)) => f0 == 0.0 || (fd <= 0.0 && f0 >= 0.0) || (f0 <= 0.0 && fu >= 0.0) || (fd >= 0.0 && f0 <= 0.0) || (f0 >= 0.0 && fu <= 0.0),
        _ => false,
    };
    inside && br
}

/// One survivor's read.
#[derive(Clone, Copy)]
struct Row { inv_em: f64, sw: f64, a_s: f64, y: f64, mt_pole: f64, tau_ok: bool }

fn read_one(m_s: f64, tb: f64, m_h: f64, off: [f64; 3], plant: Plant) -> Result<Row, String> {
    let p = Point::new(m_s, tb);
    let g = Gut { m_u: m_h, inv_u: h2() };
    let y = if plant == Plant::Tau { solve_yu_planted(&p, &g, off)? } else { solve_yu_off(&p, &g, off).map_err(|e| format!("{e:?}"))? };
    let tok = tau_ok(&p, &g, off, y);
    let s = flow_off(&p, &g, [y; 3], M_Z_GEV, off).map_err(|e| format!("{e:?}"))?;
    let (inv_em, sw, a_s) = couplings(&s);
    let (mt_pole, _) = top_mass_off(&p, &g, y, off).map_err(|e| format!("{e:?}"))?;
    for v in [inv_em, sw, a_s, y, mt_pole] { if !v.is_finite() { return Err("not finite".into()); } }
    Ok(Row { inv_em, sw, a_s, y, mt_pole, tau_ok: tok })
}

/// Eq. (9) of hep-ph/9504316 as HIGGS-1 implements it (`engine/kernel/higgs1_eq9.mjs` on `unify/mixing-higgs`):
/// returns `(m_h^2, m_t(Eq. 8))`.
fn eq9(ms: f64, tb: f64, mt_pole: f64, a3mz: f64, x: f64) -> (f64, f64) {
    let nf = 5.0;
    let b3 = 11.0 - 2.0 * nf / 3.0;
    let a3 = a3mz / (1.0 + b3 / (4.0 * PI) * a3mz * (mt_pole * mt_pole / (M_Z_GEV * M_Z_GEV)).ln());
    let mt = mt_pole / (1.0 + 4.0 / (3.0 * PI) * a3);
    let v = 174.1;
    let t = ((ms * ms + mt * mt) / (mt_pole * mt_pole)).ln();
    let x2 = x * x;
    let xx = 2.0 * x2 * (1.0 - x2 / 12.0);
    let c2b = (1.0 - tb * tb) / (1.0 + tb * tb);
    let r = mt * mt / (v * v);
    let k2 = 1.5 * r - 32.0 * PI * a3;
    let mh2 = M_Z_GEV * M_Z_GEV * c2b * c2b * (1.0 - 3.0 / (8.0 * PI * PI) * r * t)
        + 3.0 / (4.0 * PI * PI) * mt.powi(4) / (v * v) * (xx / 2.0 + t + k2 / (16.0 * PI * PI) * (xx * t + t * t));
    (mh2, mt)
}

fn gates(plant: Plant) -> bool {
    let mut all = true;
    let mut say = |name: &str, ok: bool, detail: String| { println!("{name}: {} {detail}", if ok { "GREEN" } else { "RED" }); all &= ok; };

    // G-HALF
    let off_h = if plant == Plant::Half { [0.0, 0.0, 1e-3] } else { [0.0; 3] };
    let p = Point::new(M_E, TB_GATE);
    let g = Gut { m_u: M_H, inv_u: h2() };
    let half = (|| -> Result<(String, String, String, String, bool), String> {
        let y = solve_yu_off(&p, &g, off_h).map_err(|e| format!("{e:?}"))?;
        let s = flow_off(&p, &g, [y; 3], M_Z_GEV, off_h).map_err(|e| format!("{e:?}"))?;
        let (ie, sw, a) = couplings(&s);
        let t_off = top_mass_off(&p, &g, y, off_h).map_err(|e| format!("{e:?}"))?;
        let t_eng = top_mass(&p, &g, y).map_err(|e| format!("{e:?}"))?;
        Ok((format!("{:.16e}", ie), format!("{:.16e}", sw), format!("{:.16e}", a), format!("{:.16e}", y),
            t_off.0.to_bits() == t_eng.0.to_bits() && t_off.1.to_bits() == t_eng.1.to_bits()))
    })();
    match half {
        Ok((ie, sw, a, y, top)) => {
            let ok = ie == PIN[0] && sw == PIN[1] && a == PIN[2] && y == PIN[3] && top;
            say("G-HALF", ok, format!("1/alpha_em {ie} sin2 {sw} alpha_s {a} y_U {y} top bit-equal {top}"));
        }
        Err(e) => say("G-HALF", false, e),
    }

    // G-SIGN
    let delta = offsets_with(M_E, &|_, _| E * M_E);
    let off_s = match plant {
        Plant::Sign => [-delta[0], -delta[1], -delta[2]],
        Plant::Index => [delta[2], delta[0], delta[1]],
        _ => delta,
    };
    let s0 = flow_off(&p, &g, [Y_E; 3], M_Z_GEV, [0.0; 3]);
    let s1 = flow_off(&p, &g, [Y_E; 3], M_Z_GEV, off_s);
    match (s0, s1) {
        (Ok(a), Ok(b)) => {
            let r: Vec<f64> = (0..3).map(|i| (b[i] - a[i]) / (-delta[i])).collect();
            let ok = r.iter().all(|x| *x >= 0.98 && *x <= 1.02);
            say("G-SIGN", ok, format!("delta {:?} r {:?} (bar [0.98, 1.02])", delta, r));
        }
        _ => say("G-SIGN", false, "Err".into()),
    }

    // G-SURV
    let sv = survivors();
    let n = if plant == Plant::Surv { sv.len() - 1 } else { sv.len() };
    let mut pass = sv[..n].iter().filter(|r| lhc_ok(r)).count();
    if plant == Plant::Cut {
        let i = sv.iter().position(|r| lhc_ok(r)).unwrap();
        let mut r = sv[i].clone();
        r.sp.gluino = 2000.0;
        if !lhc_ok(&r) { pass -= 1; }
    }
    say("G-SURV", n == 3851 && pass == 3440, format!("survivors {n} pass the cut {pass} (record 3851, 3440)"));

    // G-OFF
    let mut sum = [0.0; 3];
    for s in species() {
        let db = if plant == Plant::Off && s.name == "gluino" { [0.0, 0.0, 1.0] } else { s.db };
        for i in 0..3 { sum[i] += db[i] * s.count as f64; }
    }
    let want = [2.5, 25.0 / 6.0, 4.0];
    let sums_ok = (0..3).all(|i| (sum[i] - want[i]).abs() <= 1e-15);
    let refm = if plant == Plant::OffRef { M_Z_GEV } else { M_E };
    let z = offsets_with(refm, &|_, _| M_E);
    let zero_ok = z.iter().all(|x| *x == 0.0);
    say("G-OFF", sums_ok && zero_ok, format!("sums {:?} offsets at m_S {:?}", sum, z));

    // G-TAU and G-ERR over the survivors
    let (mut bad_tau, mut errs) = (0usize, 0usize);
    for (i, r) in sv.iter().enumerate() {
        let m_s = if plant == Plant::Err && i == 0 { -1.0 } else { r.t_susy };
        let off = species_offsets(&r.sp, r.t_susy);
        match read_one(m_s, TB_READ, M_H, off, plant) {
            Ok(row) => { if !row.tau_ok { bad_tau += 1; } }
            Err(_) => { errs += 1; }
        }
        if plant == Plant::Tau && i >= 4 { break; }
        if plant == Plant::Err { break; }
    }
    say("G-TAU", bad_tau == 0, format!("calls failing the bracket check: {bad_tau}"));
    say("G-ERR", errs == 0, format!("survivors with Err or a non-finite value: {errs}"));
    println!("gates: {}", if all { "ALL GREEN" } else { "RED" });
    all
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mode = args.get(1).map(|s| s.as_str()).unwrap_or("gates");
    let plant = match args.iter().position(|a| a == "--plant").and_then(|i| args.get(i + 1)).map(|s| s.as_str()) {
        None => Plant::None,
        Some("P-HALF") => Plant::Half, Some("P-SIGN") => Plant::Sign, Some("P-INDEX") => Plant::Index,
        Some("P-TAU") => Plant::Tau, Some("P-SURV") => Plant::Surv, Some("P-CUT") => Plant::Cut,
        Some("P-OFF") => Plant::Off, Some("P-OFF-REF") => Plant::OffRef, Some("P-ERR") => Plant::Err,
        Some(x) => panic!("unknown plant {x}"),
    };
    println!("SCAN-8PI-1 (stake d11f1a44): 1/alpha_U = 8 pi (bits {:#x}) at M_h = {:e} GeV; mode {mode}; plant {:?}", H2_BITS, M_H, plant);
    if mode == "gates" { gates(plant); return; }
    if !gates(Plant::None) { println!("a gate is red: no line is read"); return; }

    let sv = survivors();
    let mut rows = Vec::with_capacity(sv.len());
    for r in sv.iter() {
        let off = species_offsets(&r.sp, r.t_susy);
        rows.push(read_one(r.t_susy, TB_READ, M_H, off, Plant::None).expect("G-ERR is green"));
    }
    if mode == "raw" {
        for (i, (r, w)) in sv.iter().zip(rows.iter()).enumerate() {
            println!("S {i} | T_SUSY {:.17e} | 1/alpha_em {:.17e} sin2 {:.17e} alpha_s {:.17e} y_U {:.17e} M_t {:.17e}", r.t_susy, w.inv_em, w.sw, w.a_s, w.y, w.mt_pole);
        }
        println!("DONE");
        return;
    }

    // read
    let hold = |w: &Row| (in_bar(w.inv_em, EM), in_bar(w.sw, SW), in_bar(w.a_s, AS));
    let n_idx: Vec<usize> = (0..rows.len()).filter(|&i| { let h = hold(&rows[i]); h.0 && h.1 && h.2 }).collect();
    let c_idx: Vec<usize> = n_idx.iter().cloned().filter(|&i| lhc_ok(&sv[i])).collect();
    let n_branch = if n_idx.is_empty() { "N-NONE".to_string() } else { format!("N-SOME ({})", n_idx.len()) };
    let c_branch = if n_idx.is_empty() { "C-NOT-READ".to_string() } else if c_idx.is_empty() { "C-NONE".to_string() } else { format!("C-SOME ({})", c_idx.len()) };
    println!("\n== the staked lines ==");
    println!("Line N: survivors keeping all three couplings under the 1 % rule: {} of {}; {}", n_idx.len(), rows.len(), n_branch);
    println!("Line C: of those, passing the coloured cut: {}; {}", c_idx.len(), c_branch);

    println!("\n== printed beside, deciding nothing ==");
    let (mut ne, mut nw, mut ns) = (0, 0, 0);
    for w in &rows { let h = hold(w); if h.0 { ne += 1; } if h.1 { nw += 1; } if h.2 { ns += 1; } }
    println!("each coupling alone: 1/alpha_em {ne}, sin2 theta_W {nw}, alpha_s {ns} of {}", rows.len());
    let rng = |f: &dyn Fn(&Row) -> f64| { let v: Vec<f64> = rows.iter().map(|w| f(w)).collect(); (v.iter().cloned().fold(f64::INFINITY, f64::min), v.iter().cloned().fold(f64::NEG_INFINITY, f64::max)) };
    let med = |f: &dyn Fn(&Row) -> f64| { let mut v: Vec<f64> = rows.iter().map(|w| f(w)).collect(); v.sort_by(|a, b| a.partial_cmp(b).unwrap()); v[v.len() / 2] };
    for (name, f, c) in [("1/alpha_em", (&|w: &Row| w.inv_em) as &dyn Fn(&Row) -> f64, EM), ("sin2 theta_W", &|w: &Row| w.sw, SW), ("alpha_s", &|w: &Row| w.a_s, AS)] {
        let (lo, hi) = rng(f);
        println!("  {name}: min {lo:.6} median {:.6} max {hi:.6} (measured {} +- {})", med(f), c.0, c.1);
    }
    // the coloured-cut passers alone
    let cut_rows: Vec<&Row> = (0..rows.len()).filter(|&i| lhc_ok(&sv[i])).map(|i| &rows[i]).collect();
    let mut a: Vec<f64> = cut_rows.iter().map(|w| w.a_s).collect(); a.sort_by(|x, y| x.partial_cmp(y).unwrap());
    println!("  alpha_s over the {} survivors passing the cut: min {:.6} median {:.6} max {:.6}", a.len(), a[0], a[a.len() / 2], a[a.len() - 1]);
    // N at the alternative meeting scale
    let mut n_alt = 0;
    for r in sv.iter() {
        let off = species_offsets(&r.sp, r.t_susy);
        if let Ok(w) = read_one(r.t_susy, TB_READ, M_H_ALT, off, Plant::None) { let h = hold(&w); if h.0 && h.1 && h.2 { n_alt += 1; } }
    }
    println!("N at M_h = {:e}: {}", M_H_ALT, n_alt);
    if let Ok(w) = read_one(M_E, TB_READ, M_H, [0.0; 3], Plant::None) {
        println!("HALF-1's common point at tan beta 48.9, zero offsets: 1/alpha_em {:.6} sin2 {:.6} alpha_s {:.6}", w.inv_em, w.sw, w.a_s);
    }
    // the Higgs, printed, outside the formula's range
    let h_set: Vec<usize> = if !c_idx.is_empty() { c_idx.clone() } else if !n_idx.is_empty() { n_idx.clone() } else { (0..rows.len()).collect() };
    let set_name = if !c_idx.is_empty() { "line C" } else if !n_idx.is_empty() { "line N" } else { "all survivors" };
    let mut mh = vec![];
    let (mut in_band, mut x_over, mut q_in) = (0, 0, 0);
    for &i in &h_set {
        let r = &sv[i];
        let w = &rows[i];
        let q = r.sp.q;
        let (_, mt) = eq9(q, TB_READ, w.mt_pole, w.a_s, 0.0);
        let x = (r.sp.state.a[0] - r.sp.mu / TB_READ).abs() / (q * q + mt * mt).sqrt();
        if x > 6f64.sqrt() { x_over += 1; continue; }
        if q <= 1500.0 { q_in += 1; }
        let (mh2, _) = eq9(q, TB_READ, w.mt_pole, w.a_s, x);
        if mh2 > 0.0 { let m = mh2.sqrt(); if (122.25..=128.25).contains(&m) { in_band += 1; } mh.push(m); }
    }
    mh.sort_by(|a, b| a.partial_cmp(b).unwrap());
    println!("Higgs, Eq. (9), OUTSIDE the formula's stated range (stops above 1.5 TeV), over {set_name} ({}): x > sqrt 6 at {x_over}; Q <= 1500 GeV at {q_in}; m_h min {:.3} median {:.3} max {:.3} GeV; inside [122.25, 128.25] at {in_band}",
        h_set.len(), mh.first().cloned().unwrap_or(f64::NAN), mh.get(mh.len() / 2).cloned().unwrap_or(f64::NAN), mh.last().cloned().unwrap_or(f64::NAN));
    println!("beside: finite SU(5), 121 to 126 GeV with coloured partners above 1.5 TeV (Heinemeyer, Mondragon, Zoupanos, arXiv:1201.5171)");
    println!("DONE");
}
