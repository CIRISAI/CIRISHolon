//! JOIN-RATE-2 (`conformance/unify/JOIN_RATE2_STAKE.md`, frozen `e6d41eee`): gates, plants and the read.
//! usage: join_rate2_ref gates | plants | read
use holon_unify::join_product1::{self as jp1, Rules};
use holon_unify::join_rate2::*;
use holon_unify::join_rate1::ggs_couplings;
use holon_unify::masses::*;
use std::collections::HashMap;
use std::f64::consts::PI;

const Y_H: f64 = 0.5773502691896258;
const INV_U: f64 = 25.179;
const M_U: f64 = 1.4938e16;
const N_PRIME: f64 = 3.251362e4;
const M_C: f64 = 1.17630;
const F_HALF: f64 = 0.5;
const C_REC: f64 = 4.83e-3;
const NS: usize = 1 << 16;

fn fe_fit(g: f64, clog: f64) -> f64 {
    3.72e-3 * g + clog * g * (1.0 / g).ln()
}
fn fe58(g: f64) -> f64 {
    4.40e-3 * g - 9.33e-4 * g * g.ln()
}
/// JOIN-PRODUCT-1's frozen-rule rates in fit mode, with fit (60)'s log coefficient `clog` (plant P-JP1): `(Gamma_0(y), Gamma_3(y))`.
fn jp1_fit(y: f64, w: f64, w_hc: f64, clog: f64) -> (f64, f64) {
    let (g1, g2) = jp1::unified(INV_U);
    let gl = jp1::g_l(g1, g2);
    let gr = 2.0 * g1;
    let v = 4.74e-3 * g1 + 1.67e-3 * g1 * (1.0 / g1).ln() - fe_fit(2.0 * g1, clog);
    let y2 = y * y;
    let g0 = 1.32e-3 * y2 + fe_fit(gl, clog) + fe_fit(gr, clog) + v + 1.7e-3 * gl;
    let sd = y2 + y2 / 3.0;
    let a3 = 2.0 * (gl + y2) + 2.0 * w * (189.0 / 20.0) * g2;
    let b3 = 2.0 * (gr + 2.0 * y2) + 2.0 * w * (201.0 / 20.0) * g2;
    let hc = 3.0 * 1.32e-3 * w_hc * (3.0 * y2);
    let g3 = 3.0 * 1.32e-3 * sd + hc + 3.0 * fe_fit(a3, clog) + fe_fit(b3, clog) + 2.0 * v + 2.0 * 1.7e-3 * gl;
    (g0, g3)
}
fn tb_root(y: f64) -> Result<(f64, Pred), String> {
    let f = |tb: f64| -> Result<f64, String> { predict(&Point::new(1000.0, tb)).map(|p| p.y_u - y).map_err(|e| format!("Err at tan beta {tb}: {e:?}")) };
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    let (flo, fhi) = (f(lo)?, f(hi)?);
    if !(flo < 0.0 && fhi > 0.0) {
        return Err(format!("no bracket on [40, 57] for y = {y}"));
    }
    for _ in 0..45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi {
            break;
        }
        if f(mid)? < 0.0 { lo = mid } else { hi = mid }
    }
    let tb = 0.5 * (lo + hi);
    let p = predict(&Point::new(1000.0, tb)).map_err(|e| format!("{e:?}"))?;
    Ok((tb, p))
}

fn join_setup() -> Join {
    let (g1, g2) = jp1::unified(INV_U);
    let ts = jp1::t_star(N_PRIME);
    let x_u = M_U / ts;
    let phi_sm = gamma_n_phi(&coll_sm_table1(2.0)).1;
    Join { g1s: g1, g2s: g2, gl: jp1::g_l(g1, g2), gr: 2.0 * g1, w_m: jp1::w_m(x_u, NS), w_n: jp1::w_n(x_u, NS), w_hc: jp1::w_n(8.13e15 / ts, NS), phi_sm }
}

struct Out {
    green: bool,
    lines: Vec<String>,
}
fn put(o: &mut Out, name: &str, g: bool, s: String) {
    o.green &= g;
    let l = format!("{name}: {s}: {}", if g { "GREEN" } else { "RED" });
    println!("{l}");
    o.lines.push(l);
}

fn gates(plant: &str) -> Out {
    let mut o = Out { green: true, lines: vec![] };
    // a plant runs its own gate only
    let only = match plant {
        "" => "",
        "P-FE2" | "P-I0" | "P-SH" => "G-FE",
        "P-PHI41" => "G-PHI",
        "P-LPM" => "G-LPM",
        "P-JP1" => "G-JP1",
        "P-MONO" | "P-MT" => "G-MONO",
        "P-CLOSE" => "G-END",
        _ => "",
    };
    let run = |g: &str| only.is_empty() || only == g;
    if run("G-FE") {
    let _ = counters_take();
    // G-FE
    let flt = FeFault { half: plant == "P-FE2", no_i0: plant == "P-I0", no_sh: plant == "P-SH", ..FeFault::default() };
    let mut ok = true;
    let mut s = String::new();
    for g in [0.05, 0.1, 0.3, 0.6] {
        let v = fe_full(g, &flt, false);
        let f = fe_fit(g, 8.31e-4);
        let r = (v - f) / f;
        ok &= r.abs() <= 5e-3;
        s += &format!("G = {g}: fe_full {v:.6e} fit {f:.6e} rel {r:+.4e} (58: {:.6e}); ", fe58(g));
    }
    let (pn, bh, z, _) = counters_take();
    put(&mut o, "G-FE", ok, format!("{s}tolerance 5e-3 [panels {pn}, budget hits {bh}, zeroed {z}]"));
    }
    if run("G-PHI") {
    // G-PHI
    let cb = gamma_phi(1.0, 0.0, false);
    let cf = gamma_phi(0.0, if plant == "P-PHI41" { 1.0 } else { 3.0 }, false);
    let okp = (cb - 7.71e-4).abs() <= 0.005e-4 && (cf - 1.32e-3).abs() <= 0.005e-3;
    let (pn, bh, z, _) = counters_take();
    put(&mut o, "G-PHI", okp, format!("per unit a_B {cb:.6e} against 7.71e-4; per unit h_t^2 {cf:.6e} against 1.32e-3; each +- half a unit of the third figure [panels {pn}, budget hits {bh}, zeroed {z}]"));
    }
    if run("G-LPM") {
    // G-LPM, with the start's self-check at b |sqrt Q| <= 40 printed beside (amendment 1)
    let (gn, _) = gamma_n_phi(&coll_sm_table1(if plant == "P-LPM" { 1.0 } else { 2.0 }));
    let (_, _, _, ceil) = counters_take();
    *START_BOUND.lock().unwrap() = 40.0;
    let (gn40, _) = gamma_n_phi(&coll_sm_table1(2.0));
    *START_BOUND.lock().unwrap() = 20.0;
    let _ = counters_take();
    put(&mut o, "G-LPM", (5.02e-4..=5.22e-4).contains(&gn), format!("Gamma_N/(h^2 T^4) = {gn:.6e} against [5.02e-4, 5.22e-4] [starts at the ceiling {ceil}; beside, the start at b|sqrt Q| <= 40: {gn40:.6e}, difference {:.2e} relative]", (gn40 - gn) / gn));
    }
    if run("G-JP1") {
    // G-JP1
    let ts = jp1::t_star(N_PRIME);
    let (w, whc) = (jp1::w_m(M_U / ts, NS), jp1::w_n(8.13e15 / ts, NS));
    let clog = if plant == "P-JP1" { 8.13e-4 } else { 8.31e-4 };
    let m = |y: f64| F_HALF * jp1_fit(y, w, whc, clog).1 / C_REC;
    match jp1::closure(&m, M_C, Y_H, 0.05, 1.5, 1e-12, 2) {
        Ok(y) => {
            let xb = jp1_fit(y, w, whc, clog).1 / jp1_fit(Y_H, w, whc, clog).0;
            let (sy, sx) = (format!("{y:.9}"), format!("{xb:.6}"));
            put(&mut o, "G-JP1", sy == "0.255593988" && sx == "7.822926", format!("fit mode: y_J = {sy} against 0.255593988, X_B = {sx} against 7.822926"));
        }
        Err(e) => put(&mut o, "G-JP1", false, format!("no root ({e})")),
    }
    }
    if run("G-MONO") {
    // G-MONO, G-MT
    let mut ys = vec![];
    let mut mts = vec![];
    let mut err = None;
    for i in 0..=34 {
        match predict(&Point::new(1000.0, 40.0 + 0.5 * i as f64)) {
            Ok(p) => {
                ys.push(p.y_u);
                mts.push(p.m_t_pole);
            }
            Err(e) => {
                err = Some(format!("{e:?}"));
                break;
            }
        }
    }
    if plant == "P-MONO" {
        if let Some(v) = ys.last_mut() {
            *v = -*v;
        }
    }
    if plant == "P-MT" {
        if let Some(v) = mts.last_mut() {
            *v = -*v;
        }
    }
    let rises = |v: &Vec<f64>| v.len() == 35 && (1..v.len()).all(|i| (v[i] - v[i - 1]) / v[i - 1].abs() > 1e-9);
    put(&mut o, "G-MONO", err.is_none() && rises(&ys), format!("y_u {:.6} to {:.6}, {} points, floor 1e-9", ys[0], ys[ys.len() - 1], ys.len()));
    put(&mut o, "G-MT", err.is_none() && rises(&mts), format!("m_t {:.3} to {:.3}, {} points, floor 1e-9", mts[0], mts[mts.len() - 1], mts.len()));
    }
    if run("G-END") {
    // G-END
    let (g1, g2) = jp1::unified(INV_U);
    let x_c = M_C / (F_HALF * jp1::gamma0(g1, g2, Y_H * Y_H) / C_REC);
    let pow = if plant == "P-CLOSE" { 1 } else { 2 };
    let me = |y: f64| F_HALF * x_c * jp1::gamma0(g1, g2, y * y) / C_REC;
    match jp1::closure(me, M_C, Y_H, 0.05, 1.5, 1e-12, pow) {
        Ok(y) => {
            let (st, sm) = match tb_root(y) {
                Ok((tb, p)) => (format!("{tb:.4}"), format!("{:.3}", p.m_t_pole)),
                Err(e) => (e, String::new()),
            };
            put(&mut o, "G-END", (y - Y_H).abs() <= 1e-9 && st == "49.2588" && sm == "173.266", format!("y_J = {y:.12}, tan beta {st}, top {sm}"));
        }
        Err(e) => put(&mut o, "G-END", false, format!("no root ({e})")),
    }
    }
    o
}

/// G-CM, separate because it evaluates `Gamma_3` thirty times.
fn cm_values(j: &Join) -> Vec<f64> {
    let r = Rules::frozen();
    let mut v = vec![];
    for i in 0..30 {
        let y = 0.05 + (1.5 - 0.05) * i as f64 / 29.0;
        let m = F_HALF * rate(j, y, 3, &r).total / C_REC;
        v.push(m * y * y);
    }
    v
}
fn gate_cm(j: &Join, plant: &str) -> (bool, String) {
    gate_cm_from(cm_values(j), plant)
}
fn gate_cm_from(mut v: Vec<f64>, plant: &str) -> (bool, String) {
    if plant == "P-CM" {
        let l = v.len() - 1;
        v[l] = -v[l];
    }
    let ok = (1..v.len()).all(|i| (v[i] - v[i - 1]) / v[i - 1].abs() > 1e-4);
    (ok, format!("m(y) y^2 at 30 points of [0.05, 1.5]: {:.6e} .. {:.6e}, floor 1e-4", v[0], v[v.len() - 1]))
}

#[derive(Debug, Clone, Copy, PartialEq)]
enum Side {
    Low,
    High,
    Met,
}
struct MultRead {
    side: Side,
    detail: String,
}
fn read_mult(lam: f64, mcache: &mut dyn FnMut(f64) -> f64, yu40: f64, yu57: f64) -> MultRead {
    if lam <= 0.0 {
        return MultRead { side: Side::High, detail: format!("multiplier {lam:.6} <= 0") };
    }
    let mut f = |y: f64| lam * mcache(y) * y * y - M_C * Y_H * Y_H;
    let (fa, fb) = (f(0.05), f(1.5));
    if fa > 0.0 {
        return MultRead { side: Side::Low, detail: "root below 0.05".into() };
    }
    if fb < 0.0 {
        return MultRead { side: Side::High, detail: "root above 1.5".into() };
    }
    let y = brent(&mut f, 0.05, 1.5, 1e-9);
    if y < yu40 {
        return MultRead { side: Side::Low, detail: format!("y_J = {y:.9} below y_u(40) = {yu40:.6}") };
    }
    if y > yu57 {
        return MultRead { side: Side::High, detail: format!("y_J = {y:.9} above y_u(57) = {yu57:.6}") };
    }
    match tb_root(y) {
        Err(e) => MultRead { side: Side::Met, detail: format!("NOT-READ {e}") },
        Ok((tb, p)) => {
            let (c, s) = MT_POLE_PDG;
            let mt = p.m_t_pole;
            let side = if (1.0 + THEORY) * mt < c - s { Side::Low } else if (1.0 - THEORY) * mt > c + s { Side::High } else { Side::Met };
            MultRead { side, detail: format!("y_J = {y:.9}, tan beta {tb:.4}, top {mt:.3} GeV ({:+.3})", mt - c) }
        }
    }
}
fn branch(lo: Side, mid: Side, hi: Side) -> &'static str {
    // multipliers (1 - e) m, m, (1 + e) m
    if lo == Side::Low {
        "P-LOW-DECIDED"
    } else if hi == Side::High {
        "P-HIGH-DECIDED"
    } else if lo == Side::Met && mid == Side::Met && hi == Side::Met {
        "P-MET-DECIDED"
    } else {
        "P-NOT-DECIDED"
    }
}

fn read() {
    let g = gates("");
    let j = join_setup();
    let (cm, cms) = gate_cm(&j, "");
    println!("G-CM: {cms}: {}", if cm { "GREEN" } else { "RED" });
    if !g.green || !cm {
        println!("LINE P: P-NOT-READ");
        return;
    }
    let ts = jp1::t_star(N_PRIME);
    let (g1, g2) = (j.g1s, j.g2s);
    println!("JOIN-RATE-2 read; T* = {ts:.6e}, w_m = {:.6}, w_n = {:.6}, w_hc = {:.6}, Phi_SM = {:.6e}; g_U^2 = {g2:.6}, g1^2 = {g1:.6}, G_l = {:.6}, G_R = {:.6}", j.w_m, j.w_n, j.w_hc, j.phi_sm, j.gl, j.gr);
    let md2 = (4.5 + 4.0 * j.w_m) * g2;
    let e = md2.sqrt() / PI;
    let e1 = md2.sqrt();
    let r = Rules::frozen();
    let yu40 = predict(&Point::new(1000.0, 40.0)).unwrap().y_u;
    let yu57 = predict(&Point::new(1000.0, 57.0)).unwrap().y_u;
    let mut cache: HashMap<u64, f64> = HashMap::new();
    let mut m = |y: f64| -> f64 {
        *cache.entry(y.to_bits()).or_insert_with(|| F_HALF * rate(&j, y, 3, &r).total / C_REC)
    };
    let mid = read_mult(1.0, &mut m, yu40, yu57);
    // the central y_J for the pieces and e_G
    let yj = {
        let mut f = |y: f64| m(y) * y * y - M_C * Y_H * Y_H;
        if f(0.05) <= 0.0 && f(1.5) >= 0.0 { Some(brent(&mut f, 0.05, 1.5, 1e-9)) } else { None }
    };
    let lo = read_mult(1.0 - e, &mut m, yu40, yu57);
    let hi = read_mult(1.0 + e, &mut m, yu40, yu57);
    println!("e = m_D/(pi T) = {e:.6} (m_D^2 = (4.5 + 4 w_m) g_U^2 = {md2:.6})");
    println!("  (1 - e) m: {:?}: {}", lo.side, lo.detail);
    println!("  m:         {:?}: {}", mid.side, mid.detail);
    println!("  (1 + e) m: {:?}: {}", hi.side, hi.detail);
    let br = branch(lo.side, mid.side, hi.side);
    let (pn, bh, z, ce) = counters_take();
    println!("  self-report over the three multipliers: panels {pn}, budget hits {bh}, zeroed {z}, LPM starts at the ceiling {ce}");
    // beside: the pieces at y_J
    let f0 = jp1::gamma0(g1, g2, Y_H * Y_H);
    if let Some(y) = yj {
        let p3 = rate(&j, y, 3, &r);
        let p2 = rate(&j, y, 2, &r);
        let py = rate(&j, y, 1, &r);
        let p0 = rate(&j, y, 0, &r);
        println!("beside at y_J = {y:.9}: Gamma_0 = {:.6e}, Gamma_y = {:.6e}, Gamma_2 = {:.6e}, Gamma_3 = {:.6e}; F_y = {:.6}, F_susy = {:.6}, F_U = {:.6}; X_B = Gamma_3 / Gamma_0^fit(y_H) = {:.6} (asked 1.588)", p0.total, py.total, p2.total, p3.total, py.total / p0.total, p2.total / py.total, p3.total / p2.total, p3.total / f0);
        let flt = FeFault::default();
        for (name, pc) in [("Gamma_0", &p0), ("Gamma_y", &py), ("Gamma_2", &p2), ("Gamma_3", &p3)] {
            println!("  {name}: G_l^e = {:.6} fe_full {:.6e} (fit {:.6e}); G_R^e = {:.6} fe_full {:.6e} (fit {:.6e}); kappa_phi = {:.6}; gamma_1<->2 = {:.6e}", pc.gl_eff, pc.fe_l, fe_fit(pc.gl_eff, 8.31e-4), pc.gr_eff, pc.fe_r, fe_fit(pc.gr_eff, 8.31e-4), pc.kappa, pc.coll);
        }
        println!("  timelike part of fe_full at Gamma_3's G_l^e: {:.6e}, at G_R^e: {:.6e}", fe_full(p3.gl_eff, &flt, true), fe_full(p3.gr_eff, &flt, true));
        let eg = 0.20 * p3.gl_eff / 0.3;
        for (lab, ee) in [("e' = m_D / T", e1), ("e_G = 0.2 G_l / 0.3", eg)] {
            let l2 = read_mult(1.0 - ee, &mut m, yu40, yu57);
            let h2 = read_mult(1.0 + ee, &mut m, yu40, yu57);
            println!("beside, {lab} = {ee:.6}: {} ({:?} / {:?})", branch(l2.side, mid.side, h2.side), l2.side, h2.side);
        }
    }
    println!("LINE P: {br}");
    // JOIN-PRODUCT-1's eight alternatives at the central multiplier
    let alts: [(&str, Rules); 8] = [
        ("(a) the draft's mirror", Rules { draft_mirror: true, ..r }),
        ("(b) R-MSSM-G off", Rules { no_mssm_g: true, ..r }),
        ("(c) R-CHI's alternative, over 3", Rules { chi3: true, ..r }),
        ("(d) SU(5)'s 12 vectors", Rules { su5: true, ..r }),
        ("(e) w_n for the heavy vectors", Rules { wn_heavy: true, ..r }),
        ("(f) R-HC off", Rules { hc_off: true, ..r }),
        ("(g) M_HC = 6.33e15", Rules { m_hc: 6.33e15, ..r }),
        ("(h) M_HC = 1.61e16", Rules { m_hc: 1.61e16, ..r }),
    ];
    for (name, a) in alts.iter() {
        let ja = Join { w_hc: jp1::w_n(a.m_hc / ts, NS), ..join_setup_clone(&j) };
        let mut ca: HashMap<u64, f64> = HashMap::new();
        let mut ma = |y: f64| -> f64 { *ca.entry(y.to_bits()).or_insert_with(|| F_HALF * rate(&ja, y, 3, a).total / C_REC) };
        let ra = read_mult(1.0, &mut ma, yu40, yu57);
        println!("  beside {name}: {:?}: {}", ra.side, ra.detail);
    }
}
fn join_setup_clone(j: &Join) -> Join {
    Join { g1s: j.g1s, g2s: j.g2s, gl: j.gl, gr: j.gr, w_m: j.w_m, w_n: j.w_n, w_hc: j.w_hc, phi_sm: j.phi_sm }
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("gates") => {
            let o = gates("");
            let j = join_setup();
            let v = cm_values(&j);
            let (cm, s) = gate_cm_from(v.clone(), "");
            println!("G-CM: {s}: {}", if cm { "GREEN" } else { "RED" });
            let (pc, sp) = gate_cm_from(v, "P-CM");
            println!("P-CM on G-CM: {} -- {sp}", if !pc { "convicts" } else { "MISSED" });
            println!("GATES {}", if o.green && cm { "GREEN" } else { "RED" });
        }
        Some("plants") => {
            let mut all = true;
            for (p, gate) in [("P-FE2", "G-FE"), ("P-I0", "G-FE"), ("P-SH", "G-FE"), ("P-PHI41", "G-PHI"), ("P-LPM", "G-LPM"), ("P-JP1", "G-JP1"), ("P-MONO", "G-MONO"), ("P-MT", "G-MT"), ("P-CLOSE", "G-END")] {
                let o = gates(p);
                let l = o.lines.iter().find(|s| s.starts_with(gate)).cloned().unwrap_or_default();
                let conv = l.ends_with("RED");
                all &= conv;
                println!("{p} on {gate}: {}", if conv { "convicts" } else { "MISSED" });
            }
            println!("PLANTS {} (P-CM is read on the gate run's own G-CM values)", if all { "9 of 9 convict" } else { "NOT ALL CONVICT" });
        }
        Some("read") => read(),
        // timing host: `probe fe <G> <depth>`, `probe phi <depth>`, `probe lpm <depth>`; prints value, GK15 panels, seconds
        Some("probe") => {
            use std::sync::atomic::Ordering;
            let what = a.get(2).map(|s| s.as_str()).unwrap_or("fe");
            let depth: u32 = a.last().unwrap().parse().unwrap_or(4);
            // the last argument is the tanh-sinh level of the outer two integrals (4 as the gates run)
            OUTER.lock().unwrap().0 = depth;
            let t = std::time::Instant::now();
            let v = match what {
                "fe" => fe_full(a[3].parse().unwrap(), &FeFault::default(), false),
                "phi" => gamma_phi(1.0, 0.0, false),
                "reftime" => {
                    // the referee's cost and convergence off the gate points: the direct fermion exchange at G = 0.01
                    use holon_unify::join_rate2_gl::*;
                    let g = 0.01;
                    let f = move |s: f64, p: f64, kk: f64, k0: f64| fe_point_flt(g, s, p, kk, k0, &FeFault::default());
                    let mut last = 0.0;
                    for (o, l) in [(8usize, 6usize), (12, 8), (16, 10)] {
                        let t0 = std::time::Instant::now();
                        let v = nested_gl(1.0, &f, Rule { order: o, levels: l }, Some(g), 8);
                        println!("reftime G = 0.01 order {o} levels {l}: {v:.10e}  change {:.2e}  seconds {:.1}", if last != 0.0 { (v - last) / last } else { 0.0 }, t0.elapsed().as_secs_f64());
                        last = v;
                    }
                    last
                }
                "split" => {
                    // the diagnosis: at G (a[3]) the direct integral, its HTL-only part, GGS's C-bar (Eq. 48), and
                    // GGS's semi-analytic C~ (Eqs. 50, 54) at k* = 10 sqrt G and 20 sqrt G
                    let g: f64 = a[3].parse().unwrap();
                    let full = fe_full(g, &FeFault::default(), false);
                    let htl = fe_full(g, &FeFault { htl_only: true, ..FeFault::default() }, false);
                    let bar = fe_full(g, &FeFault { bar: true, ..FeFault::default() }, false);
                    let nosh = fe_full(g, &FeFault { no_sh: true, ..FeFault::default() }, false);
                    let noi0 = fe_full(g, &FeFault { no_i0: true, ..FeFault::default() }, false);
                    println!("split G = {g}: direct {full:.9e}  HTL-only {htl:.9e}  C-bar {bar:.9e}  HTL+C-bar {:.9e}  Sigma^H=0 {nosh:.9e}  I0=0 {noi0:.9e}", htl + bar);
                    for ks in [10.0 * g.sqrt(), 20.0 * g.sqrt()] {
                        for pmin in [1e-3, 1e-2] {
                            let (sg, sl) = semi_gamma(g, ks, pmin);
                            println!("split G = {g}: semi-analytic C~ k* {ks:.4e} pmin {pmin}: gamma_> {sg:.9e}  gamma_< {sl:.9e}  sum {:.9e}  sum + C-bar {:.9e}", sg + sl, sg + sl + bar);
                        }
                    }
                    let l = (1.0 / g).ln();
                    let b59 = 3.0 / (1024.0 * PI);
                    println!("split G = {g}: per G, with b = 3/(2^10 pi) = {b59:.6e}: a(direct) {:.6e}  a(HTL-only) {:.6e}  a(C-bar) {:.6e}; Eq. (58) a = 4.40e-3, b = 9.33e-4", full / g - b59 * l, htl / g - b59 * l, bar / g);
                    full
                }
                "fecheck" => {
                    // amendment 1's off-point check at G = 0.2: the present inner rule against erel 1e-8 and budget 16000
                    let _ = counters_take();
                    let v1 = fe_full(0.2, &FeFault::default(), false);
                    let c1 = counters_take();
                    *INNER_EREL.lock().unwrap() = 1e-8;
                    BUDGET.store(16000, Ordering::Relaxed);
                    let v2 = fe_full(0.2, &FeFault::default(), false);
                    let c2 = counters_take();
                    println!("fecheck G = 0.2: rule {v1:.9e} [panels {}, budget hits {}, zeroed {}]; tightened {v2:.9e} [panels {}, budget hits {}, zeroed {}]; difference {:.2e} relative; fit (60) {:.9e}", c1.0, c1.1, c1.2, c2.0, c2.1, c2.2, (v2 - v1) / v1, fe_fit(0.2, 8.31e-4));
                    v2
                }
                "inner" => {
                    // panels and seconds of single k0 integrals at G = 0.2, relative tolerance 10^-depth
                    for &(s, p, kk) in &[(1.0, 1.0, 0.3), (1.0, 1.0, 3.0), (-1.0, 2.0, 1.9), (1.0, 5.0, 0.05), (1.0, 0.1, 10.0)] {
                        let n0 = PANELS.load(Ordering::Relaxed);
                        let t0 = std::time::Instant::now();
                        let v = fe_inner(0.2, s, p, kk, (0.1f64).powi(depth as i32));
                        println!("inner s {s} p {p} K {kk}: {v:.9e}  panels {}  seconds {:.3}", PANELS.load(Ordering::Relaxed) - n0, t0.elapsed().as_secs_f64());
                    }
                    0.0
                }
                "lpm" => gamma_n_phi(&coll_sm_table1(2.0)).0,
                "scan" => {
                    // the first non-finite point of each integrand on a grid
                    let c = coll_sm_table1(2.0);
                    let kt = KTable::new(&c);
                    let mut n = 0;
                    'a: for &k in &[0.1, 1.0, 5.0] {
                        for i in 0..400 {
                            let p = -30.0 + (k + 60.0) * (i as f64 + 0.5) / 400.0;
                            let v = lpm_pf(&c, &kt, k, p);
                            if !v.is_finite() {
                                println!("lpm non-finite at k {k} p {p}: {v}");
                                n += 1;
                                if n > 3 { break 'a; }
                            }
                        }
                    }
                    let mut m = 0;
                    'b: for &s in &[1.0, -1.0] {
                        for ip in 0..30 {
                            let p = 0.05 + ip as f64;
                            for ik in 0..40 {
                                let kk = 0.037 + ik as f64;
                                let lo = (kk - p).abs();
                                for ik0 in 0..200 {
                                    let u = (ik0 as f64 + 0.5) / 200.0;
                                    for (a0, b0) in [(s * p - kk - p, s * p - lo), (s * p + lo, s * p + kk + p)] {
                                        let k0 = a0 + (b0 - a0) * u;
                                        let v = fe_point(0.2, s, p, kk, k0);
                                        if !v.is_finite() {
                                            println!("fe non-finite at s {s} p {p} K {kk} k0 {k0}: {v}");
                                            m += 1;
                                            if m > 5 { break 'b; }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    (n + m) as f64
                }
                _ => f64::NAN,
            };
            println!("probe {what} depth {depth}: value {v:.9e}  panels {}  seconds {:.2}", PANELS.load(Ordering::Relaxed), t.elapsed().as_secs_f64());
        }
        _ => {
            eprintln!("usage: join_rate2_ref gates | plants | read");
            std::process::exit(2);
        }
    }
    let _ = ggs_couplings;
}
