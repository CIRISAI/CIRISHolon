//! HAND-1, the reader of stage 1 (`conformance/unify/HAND1_AMEND2.md`, `HAND1_AMEND3.md`). It takes the driver's lines
//! (`OK list=.. field=.. axis=.. q=.. tol=.. plants=.. .. re_bits=.. ..`) and forms `Z_E`, `Z_B`, `Delta`, the fits and the gates.
//! usage: hand1_read <forward trans file> [--rev <file>] [--frame <file>] [--long <file>] [--plant-log <synthetic L added to Z_E>]
use holon_unify::lorentz::fit;
use std::collections::HashMap;

const QS: [f64; 6] = [0.4, 0.2, 0.1, 0.05, 0.025, 0.0125];
const L_DERIVED: f64 = -1.845477;

#[derive(Clone, Copy)]
struct Rec { re: f64, capped: u64, evals: u64 }

/// (field, axis, q index, tolerance class 0 = full, 1 = half) -> record
fn load(path: &str, tol_coeff: f64) -> HashMap<(usize, usize, usize, usize), Rec> {
    let mut m = HashMap::new();
    for l in std::fs::read_to_string(path).unwrap_or_default().lines().filter(|l| l.starts_with("OK ")) {
        let kv: HashMap<&str, &str> = l.split_whitespace().filter_map(|t| t.split_once('=')).collect();
        let g = |k: &str| kv.get(k).copied().unwrap_or("");
        let (q, tol): (f64, f64) = (g("q").parse().unwrap(), g("tol").parse().unwrap());
        let Some(qi) = QS.iter().position(|&x| (x - q).abs() < 1e-12) else { continue };
        let ratio = tol / (tol_coeff * q * q);
        let class = if (ratio - 1.0).abs() < 1e-3 { 0 } else if (ratio - 0.5).abs() < 1e-3 { 1 } else { continue };
        let re = f64::from_bits(u64::from_str_radix(g("re_bits").trim_start_matches("0x"), 16).unwrap());
        m.insert((g("field").parse().unwrap(), g("axis").parse().unwrap(), qi, class), Rec { re, capped: g("capped").parse().unwrap_or(0), evals: g("evals").parse().unwrap_or(0) });
    }
    m
}

fn fit_l(qs: &[f64], ys: &[f64]) -> (f64, f64) {
    let basis: [fn(f64) -> f64; 4] = [|_| 1.0, |q| q * q, |q| q * q * q.ln(), |q| (1.0 / q).ln()];
    let c = fit(qs, ys, &basis);
    (c[3], c[0])
}

/// For each pair (j, a): L and D0 of the 6-point fit and L of the 5-point fit, for a tolerance class; `extra` is a synthetic logarithm added to Z_E.
fn pairs(m: &HashMap<(usize, usize, usize, usize), Rec>, class: usize, extra: f64, wobble: f64) -> Option<Vec<((usize, usize), f64, f64, f64)>> {
    let mut out = Vec::new();
    for j in 0..3 {
        for a in 0..3 {
            if a == j { continue; }
            let mut d = Vec::new();
            for (qi, &q) in QS.iter().enumerate() {
                let ze = -m.get(&(0, a, qi, class))?.re / (3.0 * q * q) + extra * (1.0 / q).ln() + if qi % 2 == 0 { wobble } else { -wobble };
                let zb = m.get(&(a + 1, j, qi, class))?.re / (3.0 * q * q);
                d.push(ze - zb);
            }
            let (l6, d6) = fit_l(&QS, &d);
            let (l5, _) = fit_l(&QS[1..], &d[1..]);
            out.push(((j, a), l6, l5, d6));
        }
    }
    Some(out)
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let opt = |k: &str| args.iter().position(|a| a == k).map(|i| args[i + 1].clone());
    let extra: f64 = opt("--plant-log").map(|s| s.parse().unwrap()).unwrap_or(0.0);
    // plants of amendment 4, in the reader: P-H5 (`--plant-move-l`: L on axis 0 of the plus polarisation moved by 0.01 + 2 N_L) and
    // P-H7's second form (`--plant-half-wobble`: the half-tolerance Z_E moved by 0.05 (-1)^i over the 6 points)
    let move_l = args.iter().any(|a| a == "--plant-move-l");
    let wobble: f64 = if args.iter().any(|a| a == "--plant-half-wobble") { 0.05 } else { 0.0 };
    if let Some(spec) = opt("--zb") {
        // P-H4: print one Z_B, `--zb field,axis,q-index`, from the first file, tolerance class 0
        let v: Vec<usize> = spec.split(',').map(|x| x.parse().unwrap()).collect();
        let f = load(&args[1], 3e-3);
        match f.get(&(v[0], v[1], v[2], 0)) { Some(r) => println!("Z_B = {:+.6}", r.re / (3.0 * QS[v[2]] * QS[v[2]])), None => println!("Z_B absent") }
        return;
    }
    let fwd = load(&args[1], 3e-3);
    let mut red = 0;
    let mut gate = |name: &str, text: String, ok: bool| { println!("{name}  {text}  {}", if ok { "ok" } else { "RED" }); if !ok { red += 1; } };

    if let Some(p) = opt("--frame") {
        let f = load(&p, 3e-3);
        let (mut worst, mut n) = (0.0f64, 0);
        for (&(_, _, qi, _), r) in &f { worst = worst.max(r.re.abs() / (3e-3 * QS[qi] * QS[qi])); n += 1; }
        gate("G-H1c at stage 1", format!("the single frame, {n} integrals: largest |E2| over its bar 3e-3 q^2 is {:.2e}", worst), n == 108 && worst <= 1.0);
    }
    let (Some(mut full), Some(half)) = (pairs(&fwd, 0, extra, 0.0), pairs(&fwd, 1, extra, wobble)) else {
        println!("the forward beat's {} integrals are not all present ({} of 108): no read", "stage-1", fwd.len());
        std::process::exit(2);
    };
    let n_l = full.iter().zip(&half).map(|(f, h)| (f.1 - f.2).abs().max((f.1 - h.1).abs())).fold(0.0, f64::max);
    if move_l { full[0].1 += 0.01 + 2.0 * n_l; }
    let capped: u64 = fwd.values().map(|r| r.capped).sum();
    let evals: u64 = fwd.values().map(|r| r.evals).sum();
    println!("the forward beat: 108 integrals, {evals} evaluations, {capped} boxes at the depth cap");
    for (f, h) in full.iter().zip(&half) {
        println!("  q along {}, link A_{} ({}): L = {:+.6} (5 points {:+.6}, half tolerance {:+.6}), D0 of the fit {:+.6}",
            f.0 .0, f.0 .1, if f.0 .1 == (f.0 .0 + 1) % 3 { "plus" } else { "minus" }, f.1, f.2, h.1, f.3);
    }
    gate("G-H5 at stage 1", format!("N_L = {:.6} against 0.0369", n_l), n_l <= 0.0369);
    for (pol, off) in [("plus", 1), ("minus", 2)] {
        let v: Vec<f64> = full.iter().filter(|f| f.0 .1 == (f.0 .0 + off) % 3).map(|f| f.1).collect();
        let spread = v.iter().cloned().fold(f64::MIN, f64::max) - v.iter().cloned().fold(f64::MAX, f64::min);
        gate("G-H7 at stage 1", format!("{pol}: the 3 values of L over the axes spread {:.6} against N_L", spread), spread <= n_l);
    }
    if let Some(p) = opt("--rev") {
        let r = load(&p, 3e-3);
        match pairs(&r, 0, 0.0, 0.0) {
            Some(rv) => { let w = full.iter().zip(&rv).map(|(f, r)| (f.1 - r.1).abs()).fold(0.0, f64::max);
                gate("G-H6 at stage 1", format!("the reversed beat's L against the forward's: largest difference {:.6} against N_L", w), w <= n_l); }
            None => gate("G-H6 at stage 1", format!("the reversed beat's integrals are not all present ({} of 54 or more)", r.len()), false),
        }
    }
    if let Some(p) = opt("--long") {
        // amendment 5: the longitudinal lines' tolerance class (`--long-tol`, default amendment 3's 3e-5) and the resolution
        // condition: for each of the two ratios the three axes agree within 0.1, else G-H3 is not read
        let ltol: f64 = opt("--long-tol").map(|s| s.parse().unwrap()).unwrap_or(3e-5);
        let lg = load(&p, ltol);
        let mut ok = lg.len() == 9;
        let mut r21 = Vec::new();
        let mut r10 = Vec::new();
        for a in 0..3 {
            let pl = |qi: usize| lg.get(&(a + 1, a, qi, 0)).map(|r| r.re.abs() / (3.0 * QS[qi] * QS[qi]));
            if let (Some(p2), Some(p1), Some(p05)) = (pl(1), pl(2), pl(3)) { r21.push(p2 / p1); r10.push(p1 / p05); }
        }
        let spread = |v: &Vec<f64>| v.iter().cloned().fold(f64::MIN, f64::max) - v.iter().cloned().fold(f64::MAX, f64::min);
        if r21.len() == 3 {
            println!("  amendment 5: ratios q = 0.2 over 0.1 {:.3} {:.3} {:.3} (spread {:.3}); q = 0.1 over 0.05 {:.3} {:.3} {:.3} (spread {:.3})",
                r21[0], r21[1], r21[2], spread(&r21), r10[0], r10[1], r10[2], spread(&r10));
            // amendment 6: the condition is read on the ratio G-H3's clause names (q = 0.2 over 0.1); the other is reported
            if opt("--long-tol").is_some() && spread(&r21) > 0.1 {
                println!("G-H3 at stage 1  UNRESOLVED (amendment 5): tighten the longitudinal lines ten times and rerun");
                std::process::exit(3);
            }
        }
        for a in 0..3 {
            let pl = |qi: usize| lg.get(&(a + 1, a, qi, 0)).map(|r| r.re.abs() / (3.0 * QS[qi] * QS[qi]));
            let zb = (0..3).filter(|&j| j != a).filter_map(|j| fwd.get(&(a + 1, j, 3, 0)).map(|r| (r.re / (3.0 * 0.05 * 0.05)).abs())).fold(f64::MAX, f64::min);
            if let (Some(p2), Some(p1), Some(p05)) = (pl(1), pl(2), pl(3)) {
                let (c1, c2) = (p05 <= 1e-3 * zb, p2 / p1 >= 3.0 && p2 / p1 <= 6.0);
                println!("  link A_{a} along its own axis: |E2| / (3 q^2) = {:.3e} at q = 0.05 against 1e-3 |Z_B| = {:.3e}; ratio between q = 0.2 and 0.1: {:.3}", p05, 1e-3 * zb, p2 / p1);
                ok &= c1 && c2;
            } else { ok = false; }
        }
        gate("G-H3 at stage 1", "a longitudinal static link".to_string(), ok);
    }
    if red > 0 { println!("OUTCOME 1: NOT READ (a gate of stage 1 is red)"); std::process::exit(1); }
    let runs = full.iter().all(|f| f.1.abs() / 2.0 > 10.0 * n_l);
    if runs {
        let derived = full.iter().all(|f| (f.1 - L_DERIVED).abs() <= 0.05 * L_DERIVED.abs());
        let mean = full.iter().map(|f| f.1).sum::<f64>() / 6.0;
        println!("OUTCOME 2: RUNS at stage 1. |L| / 2 stands more than 10 N_L clear of zero on each of the 6 pairs; mean L = {:+.6}; amendment 1's -1.845477: {}",
            mean, if derived { "AS DERIVED (each pair within 5 %)" } else { "not within 5 % on every pair; reported against the nodes' table" });
    } else {
        println!("stage 1 does not fire outcome 2; stage 2 is the stake as frozen");
    }
}
