//! HAND-3, the reader (`conformance/unify/HAND3_STAKE.md`, frozen). It takes the fourth driver's lines
//! (`OK list=.. field=.. axis=.. q=.. tol=.. .. d_re_bits=.. i0_re_bits=.. .. read=1 delta=.. eps_bits=.. weight=..`) and forms
//! `Z_E`, `Z_B`, `Delta`, the two fits, `L_on`, `D_on`, the noises, the slope `R`, the gates G-R4 to G-R6, the check C-R7,
//! the reader's plants and lines A and B.
//!
//! `Z_B`'s numerator `E2[A_a, q e_j] - E2[A_a, 0]` is the driver's `d_re` (the integral of the difference from `q = 0`);
//! `Z_E`'s is the scalar field's `d_re` (its `E2[phi, 0]` is gate G-R4's). `M_a = E2[A_a, 0]` is read from `--i0` lines.
//!
//! Amendment 1 (`HAND3_AMEND1.md`): lines of the fifth driver carry `part=near` (the cones, at each of the 5 points, to
//! `3e-4 q^2` and half) or `part=ext` (the exterior, at the largest and the smallest `q` to `4e-3 q^2`, the largest again at
//! half, and the middle one for gate G-X1). The reader adds to each cone value the exterior's line in `q^2` through its two
//! points, which the logarithm's coefficient cannot see (`HandFit.exterior_two_points`).
//!
//! usage: hand3_read <file of lines, all strengths> [--i0 <file of --i0 lines>] [--weight n] [--plant-ext-mid <x>]
//!        [--plant-zb-keep-m] [--plant-half-wobble] [--plant-half-point <x>] [--plant-log <x>] [--plant-axis0 <x>]
use holon_unify::lorentz::fit;
use std::collections::HashMap;

const HS: [f64; 3] = [0.005, 0.01, 0.02];
const EPS_BITS: [u64; 3] = [0x3fefd7246927d28b, 0x3fefae7cfd2b9cfe, 0x3fef5dc99badec5b];
const RATIOS: [f64; 5] = [0.25, 0.125, 0.0625, 0.03125, 0.015625];
const NF: f64 = 3.0;
const L_OFF: f64 = -1.845477;
const X_F: f64 = 0.0205139;
const X_B: f64 = 0.0247356;

#[derive(Clone, Copy)]
struct Rec { d_re: f64, d_im: f64, capped: u64, evals: u64 }

type Key = (usize, usize, usize, usize, usize); // strength, field, axis, q index, tolerance class (0 full, 1 half)

fn bits(s: &str) -> u64 { u64::from_str_radix(s.trim_start_matches("0x"), 16).unwrap_or(u64::MAX) }

/// the whole-zone values by key, and the exterior's own lines (amendment 1)
fn load(path: &str, weight: usize) -> (HashMap<Key, Rec>, HashMap<Key, Rec>) {
    let mut m = HashMap::new();
    let mut near: HashMap<Key, Rec> = HashMap::new();
    let mut ext: HashMap<Key, Rec> = HashMap::new();
    for l in std::fs::read_to_string(path).unwrap_or_default().lines().filter(|l| l.starts_with("OK ")) {
        let kv: HashMap<&str, &str> = l.split_whitespace().filter_map(|t| t.split_once('=')).collect();
        let g = |k: &str| kv.get(k).copied().unwrap_or("");
        if g("read") != "1" || g("rplants") != "0" || g("plants") != "0" || g("i0_mode") != "0" || g("list") != "0" { continue; }
        if g("weight").parse::<usize>().ok() != Some(weight) { continue; }
        let Some(hi) = EPS_BITS.iter().position(|&e| e == bits(g("eps_bits"))) else { continue };
        let (Ok(delta), Ok(q), Ok(tol)) = (g("delta").parse::<f64>(), g("q").parse::<f64>(), g("tol").parse::<f64>()) else { continue };
        if (delta - 1.5 * HS[hi]).abs() > 1e-12 { continue; }
        let Some(qi) = RATIOS.iter().position(|&r| (q / (HS[hi] * r) - 1.0).abs() < 1e-9) else { continue };
        let part = g("part");
        let ratio = tol / (if part == "ext" { 4e-3 } else { 3e-4 } * q * q);
        let class = if (ratio - 1.0).abs() < 1e-3 { 0 } else if (ratio - 0.5).abs() < 1e-3 { 1 } else { continue };
        let f = |k: &str| f64::from_bits(bits(g(k)));
        let key = (hi, g("field").parse().unwrap(), g("axis").parse().unwrap(), qi, class);
        let rec = Rec { d_re: f("d_re_bits"), d_im: f("d_im_bits"), capped: g("capped").parse().unwrap_or(0), evals: g("evals").parse().unwrap_or(0) };
        match part {
            "near" => { near.insert(key, rec); }
            "ext" => { ext.insert(key, rec); }
            _ => { m.insert(key, rec); }
        }
    }
    // amendment 1, section 2: the cones' value plus the exterior's line in q^2 through q_1 (index 0) and q_5 (index 4);
    // the class "half" takes the exterior's q_1 at half and its q_5 as it is
    for (&(hi, fld, ax, qi, class), n) in &near {
        if m.contains_key(&(hi, fld, ax, qi, class)) { continue; }
        let (Some(e1), Some(e5)) = (ext.get(&(hi, fld, ax, 0, class)), ext.get(&(hi, fld, ax, 4, 0))) else { continue };
        let (q, q1, q5) = (HS[hi] * RATIOS[qi], HS[hi] * RATIOS[0], HS[hi] * RATIOS[4]);
        let line = |v1: f64, v5: f64| {
            let (x1, x5) = (v1 / (q1 * q1), v5 / (q5 * q5));
            q * q * (x5 + (x1 - x5) * (q * q - q5 * q5) / (q1 * q1 - q5 * q5))
        };
        let ends = if qi == 0 || qi == 4 { e1.evals + e5.evals } else { 0 };
        m.insert((hi, fld, ax, qi, class), Rec {
            d_re: n.d_re + line(e1.d_re, e5.d_re), d_im: n.d_im + line(e1.d_im, e5.d_im),
            capped: n.capped + e1.capped + e5.capped, evals: n.evals + ends / 2,
        });
    }
    (m, ext)
}

/// `--i0` lines: (strength, field) -> (re, im) of `E2[field, 0]`
fn load_i0(path: &str, weight: usize) -> HashMap<(usize, usize), (f64, f64)> {
    let mut m = HashMap::new();
    for l in std::fs::read_to_string(path).unwrap_or_default().lines().filter(|l| l.starts_with("OK ")) {
        let kv: HashMap<&str, &str> = l.split_whitespace().filter_map(|t| t.split_once('=')).collect();
        let g = |k: &str| kv.get(k).copied().unwrap_or("");
        if g("read") != "1" || g("rplants") != "0" || g("plants") != "0" || g("i0_mode") != "1" || g("list") != "0" { continue; }
        if g("weight").parse::<usize>().ok() != Some(weight) { continue; }
        let Some(hi) = EPS_BITS.iter().position(|&e| e == bits(g("eps_bits"))) else { continue };
        m.insert((hi, g("field").parse().unwrap()), (f64::from_bits(bits(g("re_bits"))), f64::from_bits(bits(g("im_bits")))));
    }
    m
}

/// `(L, D0)` of `D0 + D2 q^2 + D2l q^2 ln q + L ln(1 / q)` on all 5 points
fn fit5(qs: &[f64], ys: &[f64]) -> (f64, f64) {
    let basis: [fn(f64) -> f64; 4] = [|_| 1.0, |q| q * q, |q| q * q * q.ln(), |q| (1.0 / q).ln()];
    let c = fit(qs, ys, &basis);
    (c[3], c[0])
}

/// the same without `D2l`, on the smallest 4
fn fit4(qs: &[f64], ys: &[f64]) -> (f64, f64) {
    let basis: [fn(f64) -> f64; 3] = [|_| 1.0, |q| q * q, |q| (1.0 / q).ln()];
    let c = fit(&qs[1..], &ys[1..], &basis);
    (c[2], c[0])
}

struct Pair { j: usize, a: usize, l5: f64, d5: f64, l4: f64, d4: f64 }

struct Plants { keep_m: Option<f64>, wobble: f64, point: f64, log: f64, axis0: f64 }

fn pairs(m: &HashMap<Key, Rec>, hi: usize, class: usize, p: &Plants, wobble_here: bool) -> Option<Vec<Pair>> {
    let qs: Vec<f64> = RATIOS.iter().map(|r| HS[hi] * r).collect();
    let mut out = Vec::new();
    for j in 0..3 {
        for a in 0..3 {
            if a == j { continue; }
            let mut d = Vec::new();
            for (qi, &q) in qs.iter().enumerate() {
                let mut ze = -m.get(&(hi, 0, a, qi, class))?.d_re / (NF * q * q) + p.log * (1.0 / q).ln();
                if wobble_here { ze += if qi % 2 == 0 { p.wobble } else { -p.wobble }; }
                if wobble_here && qi == 4 { ze += p.point; }
                let zb = (m.get(&(hi, a + 1, j, qi, class))?.d_re + p.keep_m.unwrap_or(0.0)) / (NF * q * q);
                d.push(ze - zb);
            }
            let (mut l5, mut d5) = fit5(&qs, &d);
            let (mut l4, mut d4) = fit4(&qs, &d);
            // P-R7: L and D0 on axis 0 moved, in both fits, so that the noise does not move with them
            if j == 0 { l5 += p.axis0; d5 += p.axis0; l4 += p.axis0; d4 += p.axis0; }
            out.push(Pair { j, a, l5, d5, l4, d4 });
        }
    }
    Some(out)
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let opt = |k: &str| args.iter().position(|a| a == k).map(|i| args[i + 1].clone());
    let has = |k: &str| args.iter().any(|a| a == k);
    let weight: usize = opt("--weight").map(|s| s.parse().unwrap()).unwrap_or(0);
    let (m, ext) = load(&args[1], weight);
    let i0 = opt("--i0").map(|p| load_i0(&p, weight)).unwrap_or_default();
    let mut plants = Plants {
        keep_m: None,
        wobble: if has("--plant-half-wobble") { 0.05 } else { 0.0 },
        point: opt("--plant-half-point").map(|s| s.parse().unwrap()).unwrap_or(0.0),
        log: opt("--plant-log").map(|s| s.parse().unwrap()).unwrap_or(0.0),
        axis0: opt("--plant-axis0").map(|s| s.parse().unwrap()).unwrap_or(0.0),
    };
    let mut red = 0;
    let mut gate = |name: &str, text: String, ok: bool| { println!("{name}  {text}  {}", if ok { "ok" } else { "RED" }); if !ok { red += 1; } };
    println!("HAND-3, the pair's weight {weight}: {} integrals loaded, {} evaluations, {} boxes at the depth cap",
        m.len(), m.values().map(|r| r.evals).sum::<u64>(), m.values().map(|r| r.capped).sum::<u64>());

    // G-X1 (amendment 1, section 3): at h = 0.01, the scalar field along axis 0 and the link A_1 across it, the exterior at
    // the middle q against the line in q^2 through its two ends, within 2.66e-3; P-X1 moves the middle value by 0.01
    if !ext.is_empty() {
        let plant_mid: f64 = opt("--plant-ext-mid").map(|s| s.parse().unwrap()).unwrap_or(0.0);
        let hi = 1;
        let (q1, q3, q5) = (HS[hi] * RATIOS[0], HS[hi] * RATIOS[2], HS[hi] * RATIOS[4]);
        for fld in [0usize, 2] {
            let got = (ext.get(&(hi, fld, 0, 0, 0)), ext.get(&(hi, fld, 0, 2, 0)), ext.get(&(hi, fld, 0, 4, 0)));
            let (Some(e1), Some(e3), Some(e5)) = got else {
                gate("G-X1", format!("field {fld}: the exterior's three points at h = 0.01 are not all loaded"), false);
                continue;
            };
            let e = |r: &Rec, q: f64| r.d_re / (NF * q * q);
            let line = e(e5, q5) + (e(e1, q1) - e(e5, q5)) * (q3 * q3 - q5 * q5) / (q1 * q1 - q5 * q5);
            let miss = (e(e3, q3) + plant_mid - line).abs();
            gate("G-X1", format!("field {fld}, axis 0, h = 0.01: the exterior at q_3 is {miss:.3e} from the line through q_1 and q_5 (bar 2.66e-3)"), miss <= 2.66e-3);
        }
    }

    // P-R4b: E2[A_a, 0] not taken off; Z_B at the smallest q of h = 0.02 must move by more than 1e-3
    if has("--plant-zb-keep-m") {
        let q = HS[2] * RATIOS[4];
        match (i0.get(&(2, 1)), m.get(&(2, 1, 1, 4, 0))) {
            (Some(&(ma, _)), Some(r)) => {
                let moved = (ma / (NF * q * q)).abs();
                println!("P-R4b  M_0 kept in Z_B at h = 0.02, q = {q}: Z_B {:+.6} moves by {:.6e} (must exceed 1e-3): {}",
                    r.d_re / (NF * q * q), moved, if moved > 1e-3 { "caught" } else { "NOT CAUGHT" });
                plants.keep_m = Some(ma);
            }
            _ => println!("P-R4b  the integrals it needs are absent"),
        }
    }

    // G-R4: a uniform scalar field moves nothing
    for hi in 0..3 {
        match i0.get(&(hi, 0)) {
            Some(&(re, im)) => gate("G-R4", format!("h = {}: E2[phi, 0] = ({:+.3e}, {:+.3e}), bar 1e-9 on the real part", HS[hi], re, im), re.abs() <= 1e-9),
            None => gate("G-R4", format!("h = {}: the --i0 line of the scalar field is absent", HS[hi]), false),
        }
    }

    let mut l_on = [0.0; 3];
    let mut d_on = [0.0; 3];
    let mut n_l = [0.0f64; 3];
    let mut n_d = [0.0f64; 3];
    let mut d_pol = [[0.0; 2]; 3];
    for hi in 0..3 {
        let (Some(full), Some(half)) = (pairs(&m, hi, 0, &plants, false), pairs(&m, hi, 1, &plants, true)) else {
            println!("h = {}: the integrals are not all present: no read", HS[hi]);
            println!("LINE A: NOT READ");
            println!("LINE B: NOT READ");
            std::process::exit(2);
        };
        for (f, h) in full.iter().zip(&half) {
            n_l[hi] = n_l[hi].max((f.l5 - f.l4).abs()).max((f.l5 - h.l5).abs());
            n_d[hi] = n_d[hi].max((f.d5 - f.d4).abs()).max((f.d5 - h.d5).abs());
            println!("  h = {}, q along {}, link A_{} ({}): L = {:+.6} (4 points {:+.6}, half tolerance {:+.6}); D0 = {:+.6} (4 points {:+.6}, half {:+.6})",
                HS[hi], f.j, f.a, if f.a == (f.j + 1) % 3 { "plus" } else { "minus" }, f.l5, f.l4, h.l5, f.d5, f.d4, h.d5);
        }
        l_on[hi] = full.iter().map(|f| f.l5).sum::<f64>() / 6.0;
        d_on[hi] = full.iter().map(|f| f.d5).sum::<f64>() / 6.0;
        for (pi, off) in [1usize, 2].iter().enumerate() {
            let sel: Vec<&Pair> = full.iter().filter(|f| f.a == (f.j + off) % 3).collect();
            d_pol[hi][pi] = sel.iter().map(|f| f.d5).sum::<f64>() / 3.0;
            let spread = |v: Vec<f64>| v.iter().cloned().fold(f64::MIN, f64::max) - v.iter().cloned().fold(f64::MAX, f64::min);
            let (sl, sd) = (spread(sel.iter().map(|f| f.l5).collect()), spread(sel.iter().map(|f| f.d5).collect()));
            gate("G-R6", format!("h = {}, {}: L over the axes spreads {:.6} against {:.6}; D0 spreads {:.6} against {:.6}",
                HS[hi], if pi == 0 { "plus" } else { "minus" }, sl, n_l[hi].max(1e-3), sd, n_d[hi].max(1e-3)),
                sl <= n_l[hi].max(1e-3) && sd <= n_d[hi].max(1e-3));
        }
        gate("G-R5", format!("h = {}: N_L = {:.6} against 0.0369 (N_D = {:.6})", HS[hi], n_l[hi], n_d[hi]), n_l[hi] <= 0.0369);
        println!("  h = {}: L_on = {:+.6}, D_on = {:+.6}; D_plus = {:+.6}, D_minus = {:+.6}, difference {:+.6}",
            HS[hi], l_on[hi], d_on[hi], d_pol[hi][0], d_pol[hi][1], d_pol[hi][0] - d_pol[hi][1]);
        // C-R7 and M_a, reported
        let q = HS[hi] * RATIOS[4];
        for a in 0..3 {
            let pl = m.get(&(hi, a + 1, a, 4, 0)).map(|r| r.d_re / (NF * q * q));
            let ma = i0.get(&(hi, a + 1));
            println!("  C-R7 h = {}, link A_{a} along its own axis at q = {q}: Pi_L = {} against the cones' +1.2695; M_{a} = {}",
                HS[hi], pl.map(|x| format!("{x:+.6}")).unwrap_or("absent".into()), ma.map(|x| format!("({:+.6e}, {:+.6e})", x.0, x.1)).unwrap_or("absent".into()));
        }
        let im_max = m.iter().filter(|(k, _)| k.0 == hi && k.4 == 0).map(|(k, r)| (r.d_im / (NF * (HS[hi] * RATIOS[k.3]).powi(2))).abs()).fold(0.0, f64::max);
        println!("  h = {}: the largest imaginary part over N_f q^2 is {:.6e}", HS[hi], im_max);
    }
    let r = 2.0 * (d_on[1] - d_on[0]) - (d_on[2] - d_on[1]);
    let n_r = 2.0 * n_d[0] + 3.0 * n_d[1] + n_d[2];
    gate("G-R5b", format!("N_R = {:.6} against 0.032", n_r), n_r <= 0.032);
    println!("  the slope R = {:+.6} against 1.2792 (noise {:.6})", r, n_r);

    // reported, not graded: the strength for one speed
    let a1 = (d_on[1] - d_on[0] + L_OFF * 2f64.ln()) / 0.005;
    let c = d_on[0] - L_OFF * (1.0 / 0.005f64).ln() - a1 * 0.005;
    for (name, x) in [("X_F", X_F), ("X_B", X_B)] {
        println!("  reported, not graded: h* = {:.6e} for {name} = {x} (C = {:+.6}, a_1 = {:+.6})", ((2.0 * x - c) / (-L_OFF)).exp(), c, a1);
    }

    if red > 0 {
        println!("LINE A: NOT READ (a gate is red)");
        println!("LINE B: NOT READ");
        std::process::exit(1);
    }
    let gone = l_on.iter().all(|l| l.abs() <= 0.0738);
    println!("LINE A: {} (L_on = {:+.6}, {:+.6}, {:+.6} at h = 0.005, 0.01, 0.02; edge 0.0738)", if gone { "GONE" } else { "RUNS" }, l_on[0], l_on[1], l_on[2]);
    if !gone {
        println!("LINE B: NOT READ (line A reads RUNS)");
    } else {
        println!("LINE B: {} (R = {:+.6}, |R - 1.2792| = {:.6}, edge 0.064)", if (r - 1.2792).abs() <= 0.064 { "AS DERIVED" } else { "OFF" }, r, (r - 1.2792).abs());
    }
}
