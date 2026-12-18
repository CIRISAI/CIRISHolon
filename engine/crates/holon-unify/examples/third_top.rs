//! THIRD-JOIN-1 line T (conformance/unify/THIRD_JOIN1_STAKE.md, frozen at 13a8fe73): the masses engine at y_U = 1/sqrt 3.
//! Only `predict` is called. The band and its overlap are MASSES-1's own rule (masses.rs `band`, `overlaps`), transcribed here
//! because they are private to the crate.
//! usage: third_top gates [--plant P-M1|P-M2|P-T]    G-PIN-M and G-MONO-T (a plant turns its gate's fault on)
//!        third_top read                             tan_beta_H and m_t at each window point, the band, line T's branch
use holon_unify::masses::*;

const Y_H: f64 = 0.5773502691896258;
const WINDOW: [f64; 3] = [833.0, 1000.0, 2764.0];

fn yu_line(tb: f64) -> String {
    match predict(&Point::new(1000.0, tb)) {
        Ok(p) => format!("{:.1} {:.6} {:.3} {:.4e} {:.5}", tb, p.y_u, p.m_t_pole, p.m_u, p.alpha_s),
        Err(e) => format!("{:.1} error {:?}", tb, e),
    }
}

/// top_closure.rs's root at m_S = 1000, delta 0, against the measured top `mt`.
fn top_line(mt: f64) -> String {
    let ms = 1000.0;
    let f = |tb: f64| -> Option<f64> { predict(&Point::new(ms, tb)).ok().map(|p| p.m_t_pole - mt) };
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    let (flo, fhi) = (f(lo), f(hi));
    if flo.is_none() || fhi.is_none() || flo.unwrap().signum() == fhi.unwrap().signum() {
        return format!("{ms} 0 no bracket");
    }
    for _ in 0..50 {
        let mid = 0.5 * (lo + hi);
        match f(mid) {
            Some(v) if v.signum() == flo.unwrap().signum() => lo = mid,
            Some(_) => hi = mid,
            None => hi = mid,
        }
    }
    let tb = 0.5 * (lo + hi);
    let p = predict(&Point::new(ms, tb)).unwrap();
    format!("{ms} 0 {:.3} {:.5} {:.3} {:.5}", tb, p.y_u, p.m_b_mb, p.alpha_s)
}

fn band(v: &[f64]) -> (f64, f64) {
    let lo = v.iter().cloned().fold(f64::INFINITY, f64::min);
    let hi = v.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
    (lo * (1.0 - THEORY), hi * (1.0 + THEORY))
}
fn overlaps(lo: f64, hi: f64, c: f64, s: f64) -> bool {
    hi >= c - s && lo <= c + s
}

/// G-PIN-M: three strings against the banked files' own lines. Returns green.
fn g_pin_m(plant: &str) -> bool {
    let want = [
        "49.0 0.569553 172.726 1.4983e16 0.11965",
        "50.0 0.600649 174.787 1.4938e16 0.11959",
        "1000 0 48.926 0.56735 4.904 0.11965",
    ];
    let tb2 = if plant == "P-M1" { 50.5 } else { 50.0 };
    let mt = if plant == "P-M2" { 172.87 } else { MT_POLE_PDG.0 };
    let got = [yu_line(49.0), yu_line(tb2), top_line(mt)];
    let mut ok = true;
    for (i, (g, w)) in got.iter().zip(want.iter()).enumerate() {
        let e = g == w;
        ok &= e;
        println!("G-PIN-M row {}: engine \"{}\" banked \"{}\": {}", i + 1, g, w, if e { "equal" } else { "DIFFERS" });
    }
    println!("G-PIN-M{}: {}", if plant.is_empty() { String::new() } else { format!(" under {plant}") }, if ok { "GREEN" } else { "RED" });
    ok
}

/// G-MONO-T: y_u strictly increasing on 40, 40.5, ..., 57 at each window point, no Err.
fn g_mono_t(plant: &str) -> bool {
    let mut ok = true;
    for &ms in &WINDOW {
        let mut ys = Vec::new();
        let mut err = None;
        for i in 0..=34 {
            let tb = 40.0 + 0.5 * i as f64;
            match predict(&Point::new(ms, tb)) {
                Ok(p) => ys.push(p.y_u),
                Err(e) => {
                    err = Some(format!("Err at tan beta {tb}: {e:?}"));
                    break;
                }
            }
        }
        if plant == "P-T" {
            if let Some(l) = ys.last_mut() {
                *l = -*l;
            }
        }
        let falls: Vec<String> = (1..ys.len()).filter(|&i| !(ys[i] > ys[i - 1])).map(|i| format!("{:.1}", 40.0 + 0.5 * i as f64)).collect();
        let row_ok = err.is_none() && ys.len() == 35 && falls.is_empty();
        ok &= row_ok;
        println!(
            "G-MONO-T m_S = {ms}: y_u({}) = {:.6}, y_u(57) = {:.6}, {} points; {}{}: {}",
            40.0,
            ys.first().copied().unwrap_or(f64::NAN),
            ys.last().copied().unwrap_or(f64::NAN),
            ys.len(),
            err.clone().unwrap_or_else(|| "no Err".into()),
            if falls.is_empty() { String::from(", strictly increasing") } else { format!(", not increasing at tan beta {}", falls.join(", ")) },
            if row_ok { "ok" } else { "RED" }
        );
    }
    println!("G-MONO-T{}: {}", if plant.is_empty() { String::new() } else { format!(" under {plant}") }, if ok { "GREEN" } else { "RED" });
    ok
}

/// tan_beta_H(m_S): root of y_u - y_H on [40, 57], 45 halvings or fewer when the midpoint equals an end.
fn root(ms: f64) -> Result<(f64, usize, Pred), String> {
    let f = |tb: f64| -> Result<f64, String> { predict(&Point::new(ms, tb)).map(|p| p.y_u - Y_H).map_err(|e| format!("Err at tan beta {tb}: {e:?}")) };
    let (mut lo, mut hi) = (40.0f64, 57.0f64);
    let (flo, fhi) = (f(lo)?, f(hi)?);
    if !(flo < 0.0 && fhi > 0.0) {
        return Err(format!("no bracket: y_u - y_H = {flo:e} at 40, {fhi:e} at 57"));
    }
    let mut it = 0;
    while it < 45 {
        let mid = 0.5 * (lo + hi);
        if mid == lo || mid == hi {
            break;
        }
        if f(mid)? < 0.0 {
            lo = mid
        } else {
            hi = mid
        }
        it += 1;
    }
    let tb = 0.5 * (lo + hi);
    let p = predict(&Point::new(ms, tb)).map_err(|e| format!("Err at the root {tb}: {e:?}"))?;
    Ok((tb, it, p))
}

fn main() {
    let a: Vec<String> = std::env::args().collect();
    let plant = a.iter().position(|x| x == "--plant").map(|i| a[i + 1].clone()).unwrap_or_default();
    match a.get(1).map(|s| s.as_str()) {
        Some("gates") => {
            println!("THIRD-JOIN-1 line T gates; y_H = {Y_H:.16}; masses engine holon-unify predict, Point::new (Delta_b = 0)");
            let p = g_pin_m(if plant.starts_with("P-M") { &plant } else { "" });
            let m = g_mono_t(if plant == "P-T" { &plant } else { "" });
            if plant.is_empty() {
                println!("LINE T GATES {}", if p && m { "GREEN" } else { "RED" });
            }
        }
        Some("read") => {
            println!("THIRD-JOIN-1 line T read; y_H = 1/sqrt 3 = {Y_H:.16}; window m_S = 833, 1000, 2764 GeV; regime: tree-level matching at one m_S, Delta_b = 0, no threshold at M_U, two-loop QCD pole mass, budget THEORY = {THEORY}");
            let mut mts = Vec::new();
            let mut not_read = None;
            for &ms in &WINDOW {
                match root(ms) {
                    Ok((tb, it, p)) => {
                        println!(
                            "m_S = {ms}: tan_beta_H = {:.16e}  ({} halvings)  y_u = {:.16e}  m_t = {:.16e} GeV  M_U = {:.6e}  alpha_s = {:.5}",
                            tb, it, p.y_u, p.m_t_pole, p.m_u, p.alpha_s
                        );
                        mts.push(p.m_t_pole);
                    }
                    Err(e) => {
                        println!("m_S = {ms}: {e}");
                        not_read = Some(e);
                    }
                }
            }
            let (c, s) = MT_POLE_PDG;
            if let Some(e) = not_read {
                println!("BRANCH T-NOT-READ ({e})");
                return;
            }
            let (lo, hi) = band(&mts);
            let bare_lo = mts.iter().cloned().fold(f64::INFINITY, f64::min);
            let bare_hi = mts.iter().cloned().fold(f64::NEG_INFINITY, f64::max);
            println!("band: lo = 0.97 min = {:.6} GeV, hi = 1.03 max = {:.6} GeV; measured {c} +- {s}: meets when hi >= {:.2} and lo <= {:.2}", lo, hi, c - s, c + s);
            let br = if overlaps(lo, hi, c, s) {
                "T-MET"
            } else if lo > c + s {
                "T-HIGH"
            } else {
                "T-LOW"
            };
            println!("BRANCH {br}");
            println!("beside: the bare band [{:.6}, {:.6}] GeV", bare_lo, bare_hi);
            let d = mts[1] - c;
            println!("beside: m_t(1000) - 172.57 = {:+.6} GeV = {:+.4} %; over 0.29: {:+.4}", d, 100.0 * d / c, d / s);
            let r50 = predict(&Point::new(1000.0, 50.0)).unwrap().m_t_pole;
            let r519 = predict(&Point::new(1000.0, 51.9)).unwrap().m_t_pole;
            let (l50, h50) = band(&[r50]);
            let (l519, h519) = band(&[r519]);
            println!(
                "beside: the record's points under the same rule (m_S = 1000 alone): tan beta 50 m_t = {:.3} band [{:.3}, {:.3}] {}; tan beta 51.9 m_t = {:.3} band [{:.3}, {:.3}] {}",
                r50,
                l50,
                h50,
                if overlaps(l50, h50, c, s) { "meets" } else if l50 > c + s { "high" } else { "low" },
                r519,
                l519,
                h519,
                if overlaps(l519, h519, c, s) { "meets" } else if l519 > c + s { "high" } else { "low" }
            );
        }
        _ => {
            eprintln!("usage: third_top gates [--plant P-M1|P-M2|P-T] | read");
            std::process::exit(2);
        }
    }
}
