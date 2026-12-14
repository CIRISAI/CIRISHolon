//! HAND-5, light's reader at `lam = 1` (`conformance/unify/HAND5_STAKE.md` section 2 "Light's read", sections 3 and 4;
//! `HAND5_AMEND1.md` section 4). It takes the batched driver's lines (rows `<id> TAB OK lam=.. field=.. axis=.. q=..
//! tol=.. plants=.. re_bits=.. ..`, ids as `engine/kernel/light_lines.mjs` writes them) and forms `Z_E`, `Z_B`, `Delta`,
//! the fits, the light-side integral gates (G-W2, G-W4, G-W5, G-W6, G-W7, G-W9) and the plants that act on them
//! (P-W3, P-W6, P-W7, P-W8, P-W10). With `--gates-only` it prints the gates and plants and no value of the read; without
//! it, and only when every gate is green, it prints the read: `delta_gamma` for each polarisation and axis, `L`,
//! `N_gamma`, `N_L`. It states no outcome and forms no `d` (the electron's side is another line's).
//!
//! usage: hand5_light_read <results file>... [--gates-only]
use holon_unify::lorentz::fit;
use std::collections::HashMap;

const QS: [f64; 6] = [0.035, 0.025, 0.0175, 0.0125, 0.00875, 0.00625];
const QMIN: f64 = 0.00625;
const B: f64 = 2e-5;
const NF2: f64 = 6.0; // 2 N_f: the four-band read is per block (stake section 2)

#[derive(Clone, Copy, Debug)]
struct Rec { re: f64, im: f64, evals: u64, capped: u64, boxes: u64, ext: u64, cube: u64, shell: u64, aw: f64, am: f64, tasks: u64 }

fn parse(paths: &[String]) -> (HashMap<String, Rec>, Vec<String>) {
    let mut m = HashMap::new();
    let mut bad = Vec::new();
    for p in paths {
        for l in std::fs::read_to_string(p).unwrap_or_else(|e| panic!("{p}: {e}")).lines() {
            let Some((id, line)) = l.split_once('\t') else { continue };
            if !line.starts_with("OK ") { bad.push(format!("{id}: {}", line.split_whitespace().next().unwrap_or(""))); continue; }
            let kv: HashMap<&str, &str> = line.split_whitespace().filter_map(|t| t.split_once('=')).collect();
            let bits = |k: &str| f64::from_bits(u64::from_str_radix(kv[k].trim_start_matches("0x"), 16).unwrap());
            let u = |k: &str| kv.get(k).map(|v| v.parse::<u64>().unwrap()).unwrap_or(0);
            let f = |k: &str| kv.get(k).map(|v| v.parse::<f64>().unwrap()).unwrap_or(f64::NAN);
            m.insert(id.to_string(), Rec { re: bits("re_bits"), im: bits("im_bits"), evals: u("evals"), capped: u("capped"), boxes: u("boxes"),
                ext: u("ext_boxes"), cube: u("cube_boxes"), shell: u("shell_boxes"), aw: f("abs_w"), am: f("abs_m"), tasks: u("abs_tasks") });
        }
    }
    (m, bad)
}

// the read's basis D0 + D2 q^2 + D4 q^4 + L ln(1/q), with q^2 and q^4 taken in x = q / q_min (the same span, the same D0
// and L; the normal equations better conditioned)
fn fit_dl(qs: &[f64], ys: &[f64]) -> (f64, f64) {
    let xs: Vec<f64> = qs.to_vec();
    let basis: [fn(f64) -> f64; 4] = [|_| 1.0, |q| (q / QMIN).powi(2), |q| (q / QMIN).powi(4), |q| (1.0 / q).ln()];
    let c = fit(&xs, ys, &basis);
    (c[0], c[3])
}
// G-W2's basis m0 + c1 q^2 + c2 q^2 ln q + c3 q^4 (the same span in x = q / q_min); returns m0
fn fit_m0(qs: &[f64], ys: &[f64]) -> f64 {
    let basis: [fn(f64) -> f64; 4] = [|_| 1.0, |q| (q / QMIN).powi(2), |q| (q / QMIN).powi(2) * (q / QMIN).ln(), |q| (q / QMIN).powi(4)];
    fit(qs, ys, &basis)[0]
}

struct Pair { j: usize, a: usize, d0: f64, l6: f64, d05: f64, l5: f64 }

/// the weights c_q of D0 in the 6-point fit (D0 = sum c_q Delta_q), from the fit itself on unit vectors
fn c6() -> [f64; 6] {
    let mut c = [0.0; 6];
    for i in 0..6 { let mut y = [0.0; 6]; y[i] = 1.0; c[i] = fit_dl(&QS, &y).0; }
    c
}

/// light's pairs (j, a) from the lines of one set and class: Delta(q) = Z_E^(a) - Z_B^(c), Z_E from the scalar along a,
/// Z_B from the link A_a (field a + 1) along j, as HAND-1's reader (`hand1_read.rs`), per block (2 N_f)
fn pairs(m: &HashMap<String, Rec>, set: &str, class: &str, extra_log: f64, subst: Option<(&str, Rec)>) -> Option<Vec<Pair>> {
    let get = |id: String| -> Option<Rec> {
        if let Some((sid, r)) = subst { if sid == id { return Some(r); } }
        m.get(&id).copied()
    };
    let mut out = Vec::new();
    for j in 0..3 {
        for a in [(j + 1) % 3, (j + 2) % 3] {
            let mut d = Vec::new();
            for &q in &QS {
                let ze = -get(format!("{set}_s_a{a}_q{q}_{class}"))?.re / (NF2 * q * q) + extra_log * (1.0 / q).ln();
                let zb = get(format!("{set}_f{}_a{j}_q{q}_{class}", a + 1))?.re / (NF2 * q * q);
                d.push(ze - zb);
            }
            let (d0, l6) = fit_dl(&QS, &d);
            let (d05, l5) = fit_dl(&QS[1..], &d[1..]);
            out.push(Pair { j, a, d0, l6, d05, l5 });
        }
    }
    Some(out)
}

fn noise(t: &[Pair], t2: &[Pair]) -> (f64, f64) {
    let ng = t.iter().zip(t2).map(|(x, y)| (x.d0 - y.d0).abs().max((x.d0 - x.d05).abs())).fold(0.0, f64::max) * 1.5;
    let nl = t.iter().zip(t2).map(|(x, y)| (x.l6 - x.l5).abs().max((x.l6 - y.l6).abs())).fold(0.0, f64::max);
    (ng, nl)
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let gates_only = args.iter().any(|a| a == "--gates-only");
    let files: Vec<String> = args.iter().filter(|a| !a.starts_with("--")).cloned().collect();
    let (m, bad) = parse(&files);
    let red = std::cell::Cell::new(0usize);
    let say = |name: &str, text: String, ok: bool| { println!("{name}  {text}  {}", if ok { "green" } else { "RED" }); if !ok { red.set(red.get() + 1); } };
    for b in &bad { println!("line not OK: {b}"); }
    let ng_bar = B / 3.0;
    let nl_bar = B / (3.0 * (1.0 / QMIN).ln());

    // G-W9 and P-W8: the scalar's charge, the zone integral of the second-order shift at q = 0
    if let Some(r) = m.get("GW9") { say("G-W9", format!("|zone integral| at q = 0 = {:.3e} against 1e-12 ({} rule points)", r.re.abs().max(r.im.abs()), r.evals), r.re.abs().max(r.im.abs()) <= 1e-12); }
    else { say("G-W9", "line GW9 absent".into(), false); }
    if let Some(r) = m.get("PW8") { let v = r.re.abs().max(r.im.abs()); say("P-W8", format!("the adjoint's charge: {:.3e}, must pass 1e-3: {}", v, if v > 1e-3 { "CAUGHT" } else { "NOT CAUGHT" }), v > 1e-3); }
    else { say("P-W8", "line PW8 absent".into(), false); }

    // G-W2 at lam = 1 and P-W3: q^2 Z_B = E2 / 2 N_f, its constant m0 on the six q of the window, each transverse link
    let bar2 = B * 0.0125 * 0.0125;
    let mut worst2 = 0.0f64;
    let mut n2 = 0;
    for j in 0..3 {
        for a in [(j + 1) % 3, (j + 2) % 3] {
            for class in ["T", "T2"] {
                let ys: Option<Vec<f64>> = QS.iter().map(|&q| m.get(&format!("read_f{}_a{j}_q{q}_{class}", a + 1)).map(|r| r.re / NF2)).collect();
                if let Some(ys) = ys { worst2 = worst2.max(fit_m0(&QS, &ys).abs()); n2 += 1; }
            }
        }
    }
    say("G-W2", format!("largest |m0| over {n2} fits (6 transverse pairs x T, T2) = {:.3e} against b q_min^2 = {:.3e}", worst2, bar2), n2 == 12 && worst2 <= bar2);
    {
        let ys: Option<Vec<f64>> = QS.iter().map(|&q| m.get(&format!("PW3_q{q}")).map(|r| r.re / NF2)).collect();
        match ys {
            Some(ys) => { let m0 = fit_m0(&QS, &ys).abs(); say("P-W3", format!("E's contact pair sum left out: |m0| = {:.3e}, must pass 10 b q_min^2 = {:.3e}: {}", m0, 10.0 * bar2, if m0 > 10.0 * bar2 { "CAUGHT" } else { "NOT CAUGHT" }), m0 > 10.0 * bar2); }
            None => say("P-W3", "lines PW3_q* absent".into(), false),
        }
    }

    // G-W4: the longitudinal link along its own axis at q = 0.05 against 1e-3 |Z_B| there; the ratio 0.2 / 0.1 reported
    for a in 0..3 {
        let lg = |q: &str| m.get(&format!("GW4_long_a{a}_q{q}")).map(|r| r.re.abs() / (3.0 * q.parse::<f64>().unwrap().powi(2)));
        let zb = m.get(&format!("GW4_trans_a{a}_q0.05")).map(|r| (r.re / (NF2 * 0.0025)).abs());
        match (lg("0.05"), lg("0.1"), lg("0.2"), zb) {
            (Some(p05), Some(p1), Some(p2), Some(zb)) => say("G-W4", format!("A_{a} (field {}) along axis {a}: |E2| / (N_f q^2) = {:.3e} at q = 0.05 against 1e-3 |Z_B| = {:.3e}; ratio between q = 0.2 and 0.1 {:.3} (reported)", a + 1, p05, 1e-3 * zb, p2 / p1), p05 <= 1e-3 * zb),
            _ => say("G-W4", format!("axis {a}: lines absent"), false),
        }
    }

    // the read's pairs at T and T2 (needed by G-W5, G-W6, G-W7 and the plants that act on them)
    let full = pairs(&m, "read", "T", 0.0, None);
    let half = pairs(&m, "read", "T2", 0.0, None);
    let (Some(full), Some(half)) = (full, half) else {
        let n = m.keys().filter(|k| k.starts_with("read_")).count();
        say("read", format!("the read's lines are not all present ({n} of 108)"), false);
        println!("{} gate(s) RED or not run: no read", red.get());
        std::process::exit(1);
    };
    let capped: u64 = m.iter().filter(|(k, _)| k.starts_with("read_")).map(|(_, r)| r.capped).sum();
    let evals: u64 = m.iter().filter(|(k, _)| k.starts_with("read_")).map(|(_, r)| r.evals).sum();
    println!("the read: 108 lines, {evals} rule points, {capped} boxes at the depth cap");
    let (ng, nl) = noise(&full, &half);
    say("G-W5", format!("N_gamma = {:.3e} against b / 3 = {:.3e}; N_L = {:.3e} against {:.3e}", ng, ng_bar, nl, nl_bar), ng <= ng_bar && nl <= nl_bar);
    // P-W7: the T2 class replaced by the lines at 1e-4
    match pairs(&m, "pw7", "T2", 0.0, None) {
        Some(p7) => { let (g7, l7) = noise(&full, &p7); let caught = g7 > ng_bar || l7 > nl_bar;
            say("P-W7", format!("T2 = 1e-4: N_gamma = {:.3e}, N_L = {:.3e}: {}", g7, l7, if caught { "CAUGHT" } else { "NOT CAUGHT" }), caught); }
        None => say("P-W7", "lines pw7_* absent".into(), false),
    }
    // G-W7: within each polarisation the three values over j agree within b / 3
    for (pol, off) in [("plus", 1), ("minus", 2)] {
        let v: Vec<f64> = full.iter().filter(|p| p.a == (p.j + off) % 3).map(|p| p.d0 / 2.0).collect();
        let spread = v.iter().cloned().fold(f64::MIN, f64::max) - v.iter().cloned().fold(f64::MAX, f64::min);
        say("G-W7", format!("{pol}: the 3 values of delta over the axes spread {:.3e} against b / 3 = {:.3e}", spread, ng_bar), spread <= ng_bar);
    }
    // G-W6 part (b) and P-W10's part (b) (HAND5_AMEND2 sections 3 and 4); part (a) is gw6_part_a.sh's record
    {
        const U: f64 = 1.1102230246251565e-16;
        const RHO: f64 = 2.907e-14;
        let tq = |q: f64| 1e-10 * (q / QMIN).powi(2);
        let pairs_b = [("read_s_a0_q0.035_T", "gw6b_s_a0_q0.035_T", 0.035, 0usize, 36.0),
                       ("read_f2_a0_q0.035_T", "gw6b_f2_a0_q0.035_T", 0.035, 0usize, 72.0),
                       ("read_f3_a0_q0.00625_T", "gw6b_f3_a0_q0.00625_T", 0.00625, 5usize, 72.0)];
        for (fid, rid, q, qi, wden) in pairs_b {
            match (m.get(fid), m.get(rid)) {
                (Some(f), Some(r)) => {
                    let same = f.evals == r.evals && f.boxes == r.boxes && f.capped == r.capped && f.ext == r.ext && f.cube == r.cube && f.shell == r.shell;
                    let d = (f.re - r.re).abs().max((f.im - r.im).abs());
                    println!("  G-W6(b) {rid}: forward evals {} boxes {} capped {} ext {} cube {} shell {}; reversed evals {} boxes {} capped {} ext {} cube {} shell {}",
                        f.evals, f.boxes, f.capped, f.ext, f.cube, f.shell, r.evals, r.boxes, r.capped, r.ext, r.cube, r.shell);
                    let wline = c6()[qi].abs() / (wden * q * q);
                    if same {
                        // case 1: n = 64 + 8 + N_acc + N_tasks, N_acc from the counts
                        let t = f.tasks as f64;
                        let e = (f.boxes as f64 - t) / 8.0;
                        let nacc = e - (e - t) / 8.0;
                        let a = f.am.max(r.am);
                        let w = f.aw.max(r.aw);
                        let b1 = RHO * (w + a) + 2.0 * U * (72.0 + nacc + t) * a;
                        say("G-W6(b)", format!("{rid}: case 1 (the trees are the same): |dE2| = {:.3e} against B1 = {:.3e}; |dE2| x its weight in delta_gamma = {:.3e} beside 1e-10 (reported)", d, b1, d * wline), d <= b1 && a.is_finite());
                    } else {
                        let nb = (f.boxes as i64 - r.boxes as i64).abs();
                        say("G-W6(b)", format!("{rid}: case 2 (a split flipped: boxes differ by {nb}, ext {}, cube {}, shell {}): |dE2| = {:.3e} against 2 T(q) = {:.3e}; x its weight {:.3e} (reported)",
                            (f.ext as i64 - r.ext as i64).abs(), (f.cube as i64 - r.cube as i64).abs(), (f.shell as i64 - r.shell as i64).abs(), d, 2.0 * tq(q), d * wline), d <= 2.0 * tq(q));
                    }
                }
                _ => say("G-W6(b)", format!("{fid} or {rid} absent"), false),
            }
        }
        match (m.get("read_s_a0_q0.035_T"), m.get("gw6b_PW10_s_a0_q0.035_T")) {
            (Some(f), Some(p)) => { let d = (f.re - p.re).abs().max((f.im - p.im).abs());
                say("P-W10(b)", format!("beat_rev_list's matrix in both blocks: |dE2| = {:.3e}, must pass 2 T(0.035) = {:.3e}: {}", d, 2.0 * tq(0.035), if d > 2.0 * tq(0.035) { "CAUGHT" } else { "NOT CAUGHT" }), d > 2.0 * tq(0.035)); }
            _ => say("P-W10(b)", "lines absent".into(), false),
        }
    }
    // P-W6: a synthetic ln(1/q) / (12 pi^2) added to Z_E; outcome 2's test (|L| / 2 > b / ln(1/q_min) on a pair) must fire
    {
        let p6 = pairs(&m, "read", "T", 1.0 / (12.0 * std::f64::consts::PI.powi(2)), None).unwrap();
        let fires = p6.iter().any(|p| p.l6.abs() / 2.0 > B / (1.0 / QMIN).ln());
        say("P-W6", format!("synthetic ln(1/q) / (12 pi^2) in Z_E: outcome 2's test {}", if fires { "fires: CAUGHT" } else { "does not fire: NOT CAUGHT" }), fires);
    }
    if red.get() > 0 { println!("{} gate(s) or plant(s) RED: NOT READ (no value of the read is printed)", red.get()); std::process::exit(1); }
    println!("every light-side integral gate green and every plant caught");
    if gates_only { return; }
    println!("THE READ at lam = 1 (window q = 0.035 .. 0.00625; 6-point fit D0 + D2 q^2 + D4 q^4 + L ln(1/q); delta = D0 / 2)");
    for p in &full {
        let pol = if p.a == (p.j + 1) % 3 { "plus" } else { "minus" };
        println!("  q along {}, link A_{} ({pol}): delta = {:+.9e}  L = {:+.9e}  (5 points: delta {:+.9e}, L {:+.9e})", p.j, p.a, p.d0 / 2.0, p.l6, p.d05 / 2.0, p.l5);
    }
    let mean = |off: usize| full.iter().filter(|p| p.a == (p.j + off) % 3).map(|p| p.d0 / 2.0).sum::<f64>() / 3.0;
    let (dp, dm) = (mean(1), mean(2));
    println!("delta_plus = {:+.9e}  delta_minus = {:+.9e}  delta_gamma = {:+.9e}", dp, dm, (dp + dm) / 2.0);
    println!("L: mean {:+.9e}, largest |L| {:.9e}", full.iter().map(|p| p.l6).sum::<f64>() / 6.0, full.iter().map(|p| p.l6.abs()).fold(0.0, f64::max));
    println!("N_gamma = {:.6e}  N_L = {:.6e}", ng, nl);
}
