//! JOIN-PRODUCT-1 (`conformance/unify/JOIN_PRODUCT1_STAKE.md`, frozen `fd1ac524`, audit form `fef8e96c`): gates, plants
//! and the read. usage: join_product1_ref gates | plants | read
use holon_unify::join_product1::*;
use holon_unify::join_rate1::{gamma97, ggs_couplings};
use holon_unify::masses::*;
use std::f64::consts::PI;

const Y_H: f64 = 0.5773502691896258;
const INV_U: f64 = 25.179;
const M_U: f64 = 1.4938e16;
const N_PRIME: f64 = 3.251362e4;
const M_C: f64 = 1.17630;
const F_HALF: f64 = 0.5;
const C_REC: f64 = 4.83e-3;
const NS: usize = 1 << 16;

fn pin(t: f64, mirror: bool) -> f64 {
    let q = ggs_couplings(2.0 * PI * t, 17.0 / 54.0, 4096, false);
    let g = gamma0(q[0], q[1], q[3]);
    if mirror { 2.0 * g } else { g }
}
fn coup(yb: bool) -> (f64, f64) {
    let (g1, g2) = unified(INV_U);
    let mut g = gamma0(g1, g2, Y_H * Y_H);
    if yb {
        g += 1.32e-3 * Y_H * Y_H;
    }
    (g / C_REC, gamma97(g1, g2, Y_H * Y_H, false))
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
fn yu_at(tb: f64) -> Result<f64, String> {
    predict(&Point::new(1000.0, tb)).map(|p| p.y_u).map_err(|e| format!("Err at tan beta {tb}: {e:?}"))
}

struct Gates {
    green: bool,
    lines: Vec<String>,
}
fn gates(plant: &str) -> Gates {
    let mut l = Vec::new();
    let mut ok = true;
    let mut put = |name: &str, g: bool, s: String, l: &mut Vec<String>| {
        ok &= g;
        l.push(format!("{name}: {s}: {}", if g { "GREEN" } else { "RED" }));
    };
    // G-SM-PIN
    let (a, b) = (pin(1e7, plant == "P-MIRROR"), pin(1e13, plant == "P-MIRROR"));
    put("G-SM-PIN", (a - 5.19e-3).abs() <= 0.005e-3 && (b - 4.83e-3).abs() <= 0.005e-3, format!("decomposed Gamma_0 at the paper's running: {a:.5e} at 1e7 against 5.19e-3, {b:.5e} at 1e13 against 4.83e-3, each +- 0.005e-3"), &mut l);
    // G-COUP
    let (fc, g97) = coup(plant == "P-YB");
    let (g1, g2) = unified(INV_U);
    let dec = gamma0(g1, g2, Y_H * Y_H);
    let rel = ((dec - g97) / g97).abs();
    put("G-COUP", format!("{fc:.5}") == "1.53446" && rel <= 64.0 * f64::EPSILON, format!("Gamma_0 / 4.83e-3 = {fc:.6} against 1.53446 (six figures); decomposed against gamma97 relative {rel:.2e} against {:.2e}", 64.0 * f64::EPSILON), &mut l);
    // G-REDUCE
    let r = Rules::frozen();
    let x_u = M_U / t_star(N_PRIME);
    let w_force = if plant == "P-W1" { 1.0 } else { 0.0 };
    let red0 = rates(g1, g2, 0.0, &r, 0.0, 0.0);
    let red3 = rates(g1, g2, Y_H, &Rules { hc_off: false, ..r }, w_force, 0.0);
    let ok_red = red0.gy == red0.g0 && red3.g3 == red3.g2;
    put("G-REDUCE", ok_red, format!("Gamma_y(y = 0) - Gamma_0 = {:e}; Gamma_3(w = 0) - Gamma_2 = {:e}, EXACT", red0.gy - red0.g0, red3.g3 - red3.g2), &mut l);
    // G-CAS
    let t16 = if plant == "P-CAS" { 1 } else { 2 };
    let c16 = casimir(t16, 1, 45, 16);
    let c5 = casimir(1, 2, 24, 5);
    let c10 = casimir(3, 2, 24, 10);
    let sml = reduce(3 * 25 + 3 * 5, 100);
    let (dl, de) = dg(false, t16);
    let (dl5, de5) = dg(true, t16);
    put("G-CAS", c16 == (45, 8) && c5 == (12, 5) && c10 == (18, 5) && sml == (9, 10) && dl == (189, 20) && de == (201, 20) && dl5 == (3, 1) && de5 == (6, 1),
        format!("C2(16) = {}/{}, C2(5bar) = {}/{}, C2(10) = {}/{}, C2_SM(L) = {}/{}, dG = {}/{}, {}/{} (SO(10)), {}/{}, {}/{} (SU(5)), EXACT", c16.0, c16.1, c5.0, c5.1, c10.0, c10.1, sml.0, sml.1, dl.0, dl.1, de.0, de.1, dl5.0, dl5.1, de5.0, de5.1), &mut l);
    // G-W
    let wm0 = w_m(0.0, NS);
    let wn0 = w_n(0.0, NS);
    let mm0 = mom_m(0.0, NS);
    let mn0 = mom_n(0.0, NS, plant == "P-FERMI");
    let (a15, a16) = (w_m(x_u, NS / 2), w_m(x_u, NS));
    let gw = (wm0 - 1.0).abs() <= 1e-12 && (wn0 - 1.0).abs() <= 1e-12 && (mm0 - PI * PI / 4.0).abs() <= 1e-10 && (mn0 - 2.0 * ZETA3).abs() <= 1e-10 && (a15 - a16).abs() <= 1e-10;
    put("G-W", gw, format!("w_m(0) = {wm0:.15}, w_n(0) = {wn0:.15}; massless {mm0:.12} against pi^2/4 = {:.12}, {mn0:.12} against 2 zeta(3) = {:.12}; w_m at M_U/T* with 2^15 and 2^16: {a15:.15}, {a16:.15}", PI * PI / 4.0, 2.0 * ZETA3), &mut l);
    // G-MONO
    let mut ys = Vec::new();
    let mut err = None;
    for i in 0..=34 {
        match yu_at(40.0 + 0.5 * i as f64) {
            Ok(v) => ys.push(v),
            Err(e) => {
                err = Some(e);
                break;
            }
        }
    }
    if plant == "P-MONO" {
        if let Some(v) = ys.last_mut() {
            *v = -*v;
        }
    }
    let mono = err.is_none() && ys.len() == 35 && (1..ys.len()).all(|i| ys[i] > ys[i - 1]);
    put("G-MONO", mono, format!("y_u(40) = {:.6}, y_u(57) = {:.6}, {} points{}", ys.first().copied().unwrap_or(f64::NAN), ys.last().copied().unwrap_or(f64::NAN), ys.len(), err.map(|e| format!(", {e}")).unwrap_or_default()), &mut l);
    // G-END
    let fcoup_exact = gamma0(g1, g2, Y_H * Y_H) / C_REC;
    let x_c = M_C / (F_HALF * fcoup_exact);
    let pow = if plant == "P-CLOSE" { 1 } else { 2 };
    let m = |y: f64| F_HALF * x_c * gamma0(g1, g2, y * y) / C_REC;
    match closure(m, M_C, Y_H, 0.05, 1.5, 1e-12, pow) {
        Ok(y) => {
            let (s_tb, s_mt) = match tb_root(y) {
                Ok((tb, p)) => (format!("{tb:.4}"), format!("{:.3}", p.m_t_pole)),
                Err(e) => (e, String::new()),
            };
            put("G-END", (y - Y_H).abs() <= 1e-9 && s_tb == "49.2588" && s_mt == "173.266", format!("X_c = {x_c:.6}: y_J = {y:.12} against y_H, tan beta {s_tb} against 49.2588, top {s_mt} against 173.266"), &mut l);
        }
        Err(s) => put("G-END", false, format!("no root in [0.05, 1.5] ({s})"), &mut l),
    }
    Gates { green: ok, lines: l }
}

/// Line P's branch for a product: (branch, y_J, tan beta, top, detail)
fn line_p(r: &Rules, x_u: f64, x_hc: f64, yu40: f64, yu57: f64) -> (String, String) {
    let (g1, g2) = unified(INV_U);
    let wh = if r.wn_heavy { w_n(x_u, NS) } else { w_m(x_u, NS) };
    let whc = w_n(x_hc, NS);
    let m = |y: f64| F_HALF * rates(g1, g2, y, r, wh, whc).g3 / C_REC;
    let (c, s) = MT_POLE_PDG;
    match closure(&m, M_C, Y_H, 0.05, 1.5, 1e-12, 2) {
        Err(-1) => ("P-LOW".into(), "y_J below 0.05".into()),
        Err(_) => ("P-HIGH".into(), "y_J above 1.5".into()),
        Ok(y) => {
            let rt = rates(g1, g2, y, r, wh, whc);
            let r0h = rates(g1, g2, Y_H, r, wh, whc);
            let xb = rt.g3 / r0h.g0;
            let base = format!("y_J = {y:.9}  X_B = {xb:.6}  F_y = {:.6}  F_susy = {:.6}  F_U = {:.6} (at y_J)", rt.gy / rt.g0, rt.g2 / rt.gy, rt.g3 / rt.g2);
            if y < yu40 {
                return ("P-LOW".into(), format!("{base}; below y_u(40) = {yu40:.6}"));
            }
            if y > yu57 {
                return ("P-HIGH".into(), format!("{base}; above y_u(57) = {yu57:.6}"));
            }
            match tb_root(y) {
                Err(e) => ("P-NOT-READ".into(), format!("{base}; {e}")),
                Ok((tb, p)) => {
                    let mt = p.m_t_pole;
                    let br = if (1.0 + THEORY) * mt < c - s { "P-LOW" } else if (1.0 - THEORY) * mt > c + s { "P-HIGH" } else { "P-MET" };
                    (br.into(), format!("{base}; tan beta {tb:.4}  top {mt:.3} GeV  ({:+.3} GeV)", mt - c))
                }
            }
        }
    }
}

fn read() {
    let g = gates("");
    for s in &g.lines {
        println!("{s}");
    }
    if !g.green {
        println!("LINE P: P-NOT-READ\nLINE B: B-NOT-READ");
        return;
    }
    let (g1, g2) = unified(INV_U);
    let ts = t_star(N_PRIME);
    let x_u = M_U / ts;
    let r = Rules::frozen();
    let (wm, wn) = (w_m(x_u, NS), w_n(x_u, NS));
    let whc = w_n(r.m_hc / ts, NS);
    println!("JOIN-PRODUCT-1 read; T* = {ts:.6e} GeV (n' = {N_PRIME}), M_U / T* = {x_u:.6}, w_m = {wm:.6}, w_n = {wn:.6}, w_n(M_HC = 8.13e15) = {whc:.6}; 1/alpha_U = {INV_U}, g_U^2 = {g2:.6}, g1^2 = {g1:.6}");
    println!("beside: g* with the 33 SO(10) vector multiplets added massless: 228.75 + 33 x (2 + 7/8 x 2) = {}", 228.75 + 33.0 * 3.75);
    let yu40 = yu_at(40.0).unwrap();
    let yu57 = yu_at(57.0).unwrap();
    let rh = rates(g1, g2, Y_H, &r, wm, whc);
    println!("at y_H: Gamma_0 = {:.6e}  F_coup = {:.6}  F_y = {:.6}  F_susy = {:.6}  F_U = {:.6}  X = {:.6} (asked 1.588 at the top's tan beta)", rh.g0, rh.g0 / C_REC, rh.gy / rh.g0, rh.g2 / rh.gy, rh.g3 / rh.g2, rh.g3 / rh.g0);
    println!("Gamma_3's G_l' = {:.6}, G_R' = {:.6}", rh.gl3, rh.gr3);
    let (br, det) = line_p(&r, x_u, r.m_hc / ts, yu40, yu57);
    println!("frozen rulings: {det}");
    // the band beside
    let (c, s) = MT_POLE_PDG;
    let _ = (c, s);
    if let Ok(y) = closure(|y: f64| F_HALF * rates(g1, g2, y, &r, wm, whc).g3 / C_REC, M_C, Y_H, 0.05, 1.5, 1e-12, 2) {
        let rt = rates(g1, g2, y, &r, wm, whc);
        let xb = rt.g3 / rh.g0;
        let dnlo = 0.20 * rt.gl3 / 0.3;
        let d12 = 0.15 * rt.coll3 / rt.g3;
        let e = xb * (rt.d58 * rt.d58 + dnlo * dnlo + d12 * d12).sqrt();
        println!("beside: the band at Gamma_3's G_l' = {:.4}: d58 = {:.4}, dNLO = {:.4}, d12 = {:.4}; X_B = {xb:.4} +- {e:.4}", rt.gl3, rt.d58, dnlo, d12);
        println!("beside: the slepton's coherence rate under R-CHI equals the fermion's; under the alternative (c) the supermultiplet's rate is {:.6e} against {:.6e}", rt.g3 / 3.0, rt.g3);
    }
    println!("LINE P: {br}");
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
    let mut same = true;
    let mut differ = Vec::new();
    for (name, a) in alts.iter() {
        let (b, d) = line_p(a, x_u, a.m_hc / ts, yu40, yu57);
        println!("  {name}: {b}: {d}");
        if b != br {
            same = false;
            differ.push(name.to_string());
        }
    }
    println!("LINE B: {}", if same { "B-ROBUST".to_string() } else { format!("B-SPLIT ({})", differ.join("; ")) });
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("gates") => {
            let g = gates("");
            for s in &g.lines {
                println!("{s}");
            }
            println!("GATES {}", if g.green { "GREEN" } else { "RED" });
        }
        Some("plants") => {
            let mut all = true;
            for (p, gate) in [("P-MIRROR", "G-SM-PIN"), ("P-YB", "G-COUP"), ("P-W1", "G-REDUCE"), ("P-CAS", "G-CAS"), ("P-FERMI", "G-W"), ("P-MONO", "G-MONO"), ("P-CLOSE", "G-END")] {
                let g = gates(p);
                let line = g.lines.iter().find(|s| s.starts_with(gate)).cloned().unwrap_or_default();
                let conv = line.ends_with("RED");
                all &= conv;
                println!("{p} on {gate}: {} -- {line}", if conv { "convicts" } else { "MISSED" });
            }
            println!("PLANTS {}", if all { "7 of 7 convict" } else { "NOT ALL CONVICT" });
        }
        Some("read") => read(),
        _ => {
            eprintln!("usage: join_product1_ref gates | plants | read");
            std::process::exit(2);
        }
    }
}
