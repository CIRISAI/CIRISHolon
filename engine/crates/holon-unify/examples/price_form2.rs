//! PRICE-FORM-2's read (`conformance/unify/PRICE_FORM2_STAKE.md`): the GPU-native lane's cell records in, the
//! instrument gates, G-CAL2, the estimator, the model gates and exactly one branch out; the synthetic plants; the
//! controls. std only: the records' fields are read by a small scanner (the lane writes them with JavaScript's
//! shortest round-trip form, so every value parses to its own bits).
//!
//! usage: price_form2 plants
//!        price_form2 read <price_form2 dir> [--partial]
//!        price_form2 controls <price_form2 dir>
use holon_unify::price_form2::*;
use std::fs;

/// (name, rule `m,ng,panel,ngi,mw,ngw,rk,fk`, the stake's point count)
fn p_cells() -> Vec<(String, String, u64)> {
    let mut v = Vec::new();
    let mut p = |n: &str, r: String, pts: u64| v.push((n.to_string(), r, pts));
    for (m, pts) in [(9, 34_214_400u64), (12, 60_450_624), (15, 95_551_488), (18, 140_356_800), (21, 195_706_368)] {
        p(&format!("A{m}"), format!("{m},6,0.25,6,{m},6,6,0"), pts);
    }
    for (m, pts) in [(9, 98_918_400u64), (12, 173_402_112), (15, 272_105_472), (18, 397_019_136), (21, 550_133_760)] {
        p(&format!("B{m}"), format!("{m},8,0.25,12,{m},8,5,1"), pts);
    }
    for (m, pts) in [(12, 429_936_000u64), (15, 669_696_000), (18, 970_368_000), (21, 1_335_840_000)] {
        p(&format!("C{m}"), format!("{m},10,0.125,10,{m},10,5,2"), pts);
    }
    for (m, pts) in [(12, 52_565_760u64), (15, 83_607_552), (18, 123_513_984)] {
        p(&format!("As{m}"), format!("{m},6,0.25,6,{m},6,5,0"), pts);
    }
    p("CORE1_3", "12,6,0.125,10,12,6,3,0".into(), 93_158_208);
    p("CORE1_4", "12,6,0.125,10,12,6,4,0".into(), 119_441_088);
    for (k, pts) in [(3, 93_158_208u64), (4, 119_441_088), (5, 147_184_128)] {
        p(&format!("CORE4_{k}"), format!("12,6,0.125,10,12,6,{k},2"), pts);
    }
    for (k, pts) in [(3, 76_804_416u64), (4, 97_830_720), (5, 121_193_280)] {
        p(&format!("CORE4b_{k}"), format!("12,6,0.25,16,12,6,{k},2"), pts);
    }
    for f in [1, 2, 3] {
        p(&format!("ST{}", 1 << f), format!("12,6,0.25,6,12,6,5,{f}"), 52_565_760);
    }
    for (n, pa, g, pts) in [
        ("IN025_8", "0.25", 8, 66_291_264u64), ("IN025_12", "0.25", 12, 93_742_272), ("IN025_16", "0.25", 16, 121_193_280),
        ("IN0125_6", "0.125", 6, 92_866_176), ("IN0125_10", "0.125", 10, 147_184_128),
    ] {
        p(n, format!("12,6,{pa},{g},12,6,5,0"), pts);
    }
    // DIR and W: the stake gives sums per arm; per cell from the count law (checked against the sums below)
    for (k, ms) in [(8, vec![12, 15, 18]), (10, vec![15, 18])] {
        for m in ms {
            p(&format!("DIR{k}_{m}"), format!("{m},{k},0.25,6,{m},6,5,0"), npts(m, k, 0.25, 6, m, 6, 5));
            p(&format!("W{k}_{m}"), format!("{m},6,0.25,6,{m},{k},5,0"), npts(m, 6, 0.25, 6, m, k, 5));
        }
    }
    p("SPLIT18_15", "18,6,0.25,6,15,6,5,0".into(), 117_899_712);
    p("SPLIT15_18", "15,6,0.25,6,18,6,5,0".into(), 87_588_864);
    v
}
/// the stake's count law: directions `6 L^2`, `L = 2 (m + 1) ng_dir`; radial `npan ng_in + (m_w + 1) ng_w`
fn npts(md: i64, ngd: i64, panel: f64, ngi: i64, mw: i64, ngw: i64, rk: i32) -> u64 {
    let l = 2 * (md + 1) * ngd;
    let npan = ((-(10f64.powi(-rk)).ln()) / panel).ceil() as i64;
    (6 * l * l * (npan * ngi + (mw + 1) * ngw)) as u64
}

fn field<'a>(j: &'a str, key: &str) -> Option<&'a str> {
    let k = format!("\"{key}\":");
    let i = j.find(&k)? + k.len();
    Some(&j[i..])
}
fn num(j: &str, key: &str) -> Option<f64> {
    let s = field(j, key)?;
    let e = s.find(|c: char| c == ',' || c == '}' || c == ']').unwrap_or(s.len());
    s[..e].trim().parse().ok()
}
fn arr(j: &str, key: &str) -> Option<Vec<f64>> {
    let s = field(j, key)?;
    let s = s.strip_prefix('[')?;
    let e = s.find(']')?;
    s[..e].split(',').map(|x| x.trim().parse::<f64>().ok()).collect()
}
fn boolf(j: &str, key: &str) -> Option<bool> {
    let s = field(j, key)?;
    Some(s.starts_with("true"))
}
fn strf(j: &str, key: &str) -> Option<String> {
    let s = field(j, key)?.strip_prefix('"')?;
    Some(s[..s.find('"')?].to_string())
}

const KERNEL: &str = "f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac";
const GPU: &str = "e63d702075c1fbb27a249d1eb70e4872007dc84b9be9bbb07ec8e1e7572302bc";
/// PRICE-FORM-1's row-A build (the record read, not rerun): pre-amendment-3 kernel, bit-equal at the old settings (LJ2)
const KERNEL_PF1: &str = "1a79f3223fec90affcb58b007554afff2ab07952b20e08edd3b5f022be78b2a3";
const GPU_PF1: &str = "8061f9d3f4fc67a09d36d8b7f588f33d52a56a59a5f8c3b32b26078f1616d411";

struct Rec {
    pv: [f64; 3],
    cal: Vec<f64>,
}

fn load(path: &str, rule: &str, pts: u64, cal: bool, gates: &mut Vec<(String, bool, String)>, name: &str) -> Option<Rec> {
    let j = fs::read_to_string(path).ok()?;
    let r: Vec<f64> = rule.split(',').map(|x| x.parse().unwrap()).collect();
    let rk = r[6] as i32;
    let want_nrad = {
        let npan = ((-(10f64.powi(-rk)).ln()) / r[2]).ceil();
        npan * r[3] + (r[4] + 1.0) * r[5]
    };
    let l = 2.0 * (r[0] + 1.0) * r[1];
    let points = num(&j, "points").unwrap_or(-1.0);
    let ndir = num(&j, "ndir").unwrap_or(-1.0);
    let nrad = num(&j, "nrad").unwrap_or(-1.0);
    let cnt_ok = points == pts as f64 && ndir == 6.0 * l * l && nrad == want_nrad && num(&j, "dirs_with_wrong_count") == Some(0.0);
    let kd = strf(&j, "kernel_digest").unwrap_or_default();
    let gd = strf(&j, "gpu_digest").unwrap_or_default();
    // amendment 3: a band cell computed on the certified WASM kernel itself, its audit made against the named referee
    let cpu = !cal && kd == KERNEL && gd.is_empty() && strf(&j, "tier").as_deref() == Some("wasm-cpu") && strf(&j, "referee_digest").map_or(false, |d| d.len() == 64);
    let tier = (kd == KERNEL && gd == GPU) || (kd == KERNEL_PF1 && gd == GPU_PF1) || cpu;
    if cal {
        let ok = cnt_ok && boolf(&j, "void") == Some(false);
        gates.push((format!("cal {name}"), ok && tier, format!("points {points} void {:?} tier {tier}", boolf(&j, "void"))));
        return Some(Rec { pv: [0.0; 3], cal: arr(&j, "cal")? });
    }
    // header read back: [m_dir, ng_dir, ng_in, panel, m_w, ng_w, npan, rmin_k, fac_k, fac, tag_r] (absent on the
    // PRICE-FORM-1 level records, which ran l2_level: their settings are the level's, rk 6, fk 0, checked by count)
    let hdr_ok = match arr(&j, "header_rule") {
        Some(h) => {
            h[0] == r[0] && h[1] == r[1] && h[2] == r[3] && h[3] == r[2] && h[4] == r[4] && h[5] == r[5] && h[7] == r[6] && h[8] == r[7]
                && h[9] == 2f64.powi(-(r[7] as i32))
        }
        None => r[6] == 6.0 && r[7] == 0.0,
    };
    let audit_ok = j.contains("\"audit\"") && boolf(&j, "void") == Some(false) && num(&j, "error_flags").map_or(true, |f| f == 0.0);
    let vol = num(&j, "vol").unwrap_or(0.0);
    let vol_ok = (vol - 4.95968318).abs() <= 1e-8;
    gates.push((format!("G-COUNT {name}"), cnt_ok && hdr_ok, format!("points {points} ndir {ndir} nrad {nrad} header {hdr_ok}")));
    gates.push((format!("G-AUDIT {name}"), audit_ok, String::new()));
    gates.push((format!("G-VOL {name}"), vol_ok, format!("{vol:.10}")));
    gates.push((format!("G-TIER {name}"), tier, format!("{} {}", &kd[..8.min(kd.len())], if cpu { "wasm-cpu" } else { &gd[..8.min(gd.len())] })));
    let pv = arr(&j, "pv")?;
    Some(Rec { pv: [pv[0], pv[1], pv[2]], cal: vec![] })
}

fn file_of(dir: &str, sub: &str, name: &str) -> String {
    // row A at 12, 15, 18, 21 is PRICE-FORM-1's levels 3 to 6 (read, not rerun)
    let pf1 = match name {
        "A12" => Some("P_L3"),
        "A15" => Some("P_L4"),
        "A18" => Some("P_L5"),
        "A21" => Some("P_L6"),
        _ => None,
    };
    match (sub, pf1) {
        ("runs/P", Some(l)) => format!("{dir}/../price_form1/runs/l2gpu/{l}.json"),
        _ => format!("{dir}/{sub}/{name}.json"),
    }
}

fn print_est(e: &Est) {
    println!("L_A {:.10}  L_B {:.10}  L_C {:.10}", e.l_a[3], e.l_b[3], e.l_c[3]);
    println!("K {:.4e} (K' {:.4e}, K_1 {:.4e})", e.k[3], e.k_b, e.k_1);
    println!("I_hat {:.10} (axes {:.10} {:.10} {:.10})", e.i_hat[3], e.i_hat[0], e.i_hat[1], e.i_hat[2]);
    println!("A_hat {:.8}  delta {:.4e}  E_I {:.4e}  E_A {:.4e}  delta/E_A {:.3}", e.a_hat, e.delta, e.e_i, e.e_a, e.delta / e.e_a);
    println!("A_hat - 32/9 {:+.4e}  A_hat - A_proj {:+.4e}", e.a_hat - A_STAR, e.a_hat - A_PROJ);
    for (n, t) in TERM_NAMES.iter().zip(e.terms.iter()) {
        print!("{n} {t:.3e}  ");
    }
    println!();
    for (n, v) in &e.steps {
        print!("{n} {v:+.4e}  ");
    }
    println!();
    for (n, v) in &e.ratios {
        println!("ratio {n} {v:.6}");
    }
    for g in &e.model_gates {
        println!("MODEL {} {}  {}", g.name, if g.ok { "PASS" } else { "RED" }, g.detail);
    }
}

fn plants() {
    let all_ok_gates = |e: &Est| e.model_gates.iter().all(|g| g.ok);
    let mut bad = 0;
    let mut say = |n: &str, ok: bool, d: String| {
        println!("PLANT {n} {}  {d}", if ok { "reads as stated" } else { "MISSED" });
        if !ok {
            bad += 1;
        }
    };
    let p7 = Synth::p7();
    let e7 = estimate(&p7.grid(), Opts::default()).unwrap();
    let b7 = branch(true, &e7);
    say("P7", b7 == Branch::Is329 && (e7.i_hat[3] - i_star()).abs() <= 1e-12,
        format!("{} I_hat - I* {:.2e} E_A {:.3e}", b7.name(), e7.i_hat[3] - i_star(), e7.e_a));
    let mut p6 = Synth::p7();
    p6.limit = -3.555463 * PI_LN3 / 2.0;
    let e6 = estimate(&p6.grid(), Opts::default()).unwrap();
    say("P6", branch(true, &e6) == Branch::Not329, format!("{} A_hat {:.7} delta/E_A {:.1}", branch(true, &e6).name(), e6.a_hat, e6.delta / e6.e_a));
    // P8: the stencil arm's steps scaled so E_A = 2e-6 (E_st = |st_BC| / 15 carries it)
    let mut p8 = Synth::p7();
    let need = 2e-6 / EA_PER_EI - (e7.e_i - e7.terms[1]);
    p8.s = need * 15.0 / (1.0 / 16.0 - 1.0 / 256.0);
    let e8 = estimate(&p8.grid(), Opts::default()).unwrap();
    say("P8", branch(true, &e8) == Branch::NotPinned, format!("{} E_A {:.3e} delta {:.3e} gates {}", branch(true, &e8).name(), e8.e_a, e8.delta, all_ok_gates(&e8)));
    let mut p9 = Synth::p7();
    p9.mode2 = Some((0.8, 4e-6));
    let e9 = estimate(&p9.grid(), Opts::default()).unwrap();
    let red9: Vec<_> = e9.model_gates.iter().filter(|g| !g.ok).map(|g| g.name.clone()).collect();
    say("P9", branch(true, &e9) == Branch::NotPinned && red9.iter().any(|n| n == "M-MODE" || n == "M-TRIPLE"), format!("{} red {red9:?}", branch(true, &e9).name()));
    let mut p10 = Synth::p7();
    p10.in_flat = true;
    let e10 = estimate(&p10.grid(), Opts::default()).unwrap();
    let red10: Vec<_> = e10.model_gates.iter().filter(|g| !g.ok).map(|g| g.name.clone()).collect();
    say("P10", branch(true, &e10) == Branch::NotPinned && red10.contains(&"M-ROW".to_string()),
        format!("{} red {red10:?} in_AB {:.3e} in_BC {:.3e}", branch(true, &e10).name(), e10.steps["in_AB"], e10.steps["in_BC"]));
    let mut p13 = Synth::p7();
    p13.axis_c = 2e-6;
    let e13 = estimate(&p13.grid(), Opts::default()).unwrap();
    say("P13", branch(true, &e13) == Branch::NotPinned && (e13.terms[8] - 2e-6).abs() < 1e-9,
        format!("{} s_ax {:.4e} E_A {:.3e}", branch(true, &e13).name(), e13.terms[8], e13.e_a));
    for (f, want) in [(1.5, Branch::NotPinned), (2.5, Branch::Not329)] {
        let mut p = Synth::p7();
        // shift the limit by f E_A (in A), E being independent of the limit in the model
        p.limit = i_star() - f * e7.e_a / EA_PER_EI;
        let e = estimate(&p.grid(), Opts::default()).unwrap();
        say(&format!("P15 ({f} E_A)"), branch(true, &e) == want && all_ok_gates(&e),
            format!("{} delta/E_A {:.3} gates green {}", branch(true, &e).name(), e.delta / e.e_a, all_ok_gates(&e)));
    }
    let mut p16 = Synth::p7();
    p16.core_order6 = true;
    let e16 = estimate(&p16.grid(), Opts::default()).unwrap();
    let mc = e16.model_gates.iter().find(|g| g.name == "M-CORE").unwrap();
    say("P16", !mc.ok && (e16.k[3] - e16.k_b).abs() > e16.terms[5].max(NU), format!("M-CORE {} {}", mc.ok, mc.detail));
    let mut p18 = Synth::p7();
    p18.q_c = Some(0.2);
    let e18 = estimate(&p18.grid(), Opts::default()).unwrap();
    let mo = e18.model_gates.iter().find(|g| g.name == "M-ORDER").unwrap();
    say("P18", !mo.ok && mo.detail.contains("C: ") && !mo.detail.split("C: ").nth(1).unwrap().contains(" in;") && branch(true, &e18) == Branch::NotPinned,
        format!("{} {}", branch(true, &e18).name(), mo.detail));
    // P17: a row-A depth-18 record dated before PRICE-FORM-1's L2 amendment commit
    let (amend, freeze, banked) = (1_796_678_698i64, 1_796_678_709, 1_796_682_865);
    say("P17", !g_order(amend, freeze, amend - 3600, banked, banked + 1), format!("G-ORDER {}", g_order(amend, freeze, amend - 3600, banked, banked + 1)));
    println!("synthetic plants missed: {bad}");
}
const PI_LN3: f64 = std::f64::consts::PI * 1.0986122886681098;

fn main() {
    let a: Vec<String> = std::env::args().collect();
    match a.get(1).map(|s| s.as_str()) {
        Some("plants") => plants(),
        Some("read") => read(&a[2], a.iter().any(|x| x == "--partial")),
        Some("controls") => controls(&a[2]),
        Some("counts") => {
            // the stake's arm sums against the count law
            let c = p_cells();
            let sum = |p: &str| c.iter().filter(|x| x.0.starts_with(p)).map(|x| x.2).sum::<u64>();
            println!("DIR8 {} (461,666,304) DIR10 {} (575,337,600) W8 {} (282,413,952) W10 {} (244,982,016)", sum("DIR8"), sum("DIR10"), sum("W8"), sum("W10"));
            let mut bad = 0;
            for (n, r, p) in &c {
                let v: Vec<f64> = r.split(',').map(|x| x.parse().unwrap()).collect();
                let q = npts(v[0] as i64, v[1] as i64, v[2], v[3] as i64, v[4] as i64, v[5] as i64, v[6] as i32);
                if q != *p {
                    println!("{n}: law {q} table {p}");
                    bad += 1;
                }
            }
            println!("cells {} total points {} (grid 9,000,459,840) law-table mismatches {bad}", c.len(), c.iter().map(|x| x.2).sum::<u64>());
        }
        _ => eprintln!("usage: price_form2 plants | read <dir> [--partial] | controls <dir> | counts"),
    }
}

fn read(dir: &str, partial: bool) {
    let mut gates: Vec<(String, bool, String)> = Vec::new();
    let mut cells = Cells::new();
    let mut missing = Vec::new();
    for (n, r, p) in p_cells() {
        match load(&file_of(dir, "runs/P", &n), &r, p, false, &mut gates, &n) {
            Some(rec) => {
                cells.insert(n.clone(), rec.pv);
                let i = mean3(rec.pv);
                println!("cell {n:<11} {r:<24} I {i:.10}  A {:.8}  axes {:.10} {:.10} {:.10}", a_of_i(i), rec.pv[0], rec.pv[1], rec.pv[2]);
            }
            None => missing.push(n),
        }
    }
    // row A's three-level step ratios, readable as soon as the record is present
    let g = |n: &str| cells.get(n).map(|v| mean3(*v));
    for r in ["A", "B", "C"] {
        let ms = [9, 12, 15, 18, 21];
        for w in ms.windows(3) {
            if let (Some(x), Some(y), Some(z)) = (g(&format!("{r}{}", w[0])), g(&format!("{r}{}", w[1])), g(&format!("{r}{}", w[2]))) {
                let (q, ait) = aitken(x, y, z);
                println!("row {r} ({},{},{}): q {q:.6}  R({},{}) {:.10}  Aitken {:.10} (A {:.8})", w[0], w[1], w[2], w[1], w[2], rich(y, z), ait, a_of_i(ait));
            }
        }
    }
    // calibration
    let mut cal_cells: [Cells; 7] = Default::default();
    let mut cal_missing = 0;
    for (n, r, p) in p_cells() {
        if n.starts_with("ST") || n.starts_with("CORE") || n.starts_with("SPLIT") {
            continue;
        }
        match load(&file_of(dir, "cal/P", &n), &r, p, true, &mut gates, &n) {
            Some(rec) => {
                for ch in 0..7 {
                    cal_cells[ch].insert(n.clone(), [rec.cal[ch]; 3]);
                }
            }
            None => cal_missing += 1,
        }
    }
    let j = {
        // J = Int_0^(pi/4) ln(1 + sec^2 phi), composite Simpson at 2^20 panels
        let n = 1 << 20;
        let h = std::f64::consts::FRAC_PI_4 / n as f64;
        let f = |x: f64| (1.0 + 1.0 / (x.cos() * x.cos())).ln();
        let mut s = f(0.0) + f(std::f64::consts::FRAC_PI_4);
        for i in 1..n {
            s += f(i as f64 * h) * if i % 2 == 1 { 4.0 } else { 2.0 };
        }
        s * h / 3.0
    };
    let exact = [
        48.0 * (4.0f64 / 3.0).ln(),
        0.0,
        48.0 * j,
        48.0 * (4.0f64 / 3.0).ln()
            + 24e-3 * ((8.0 / 3.0) * (3f64.sqrt() - 3.0 * 2f64.sqrt() + 3.0) - (4.0 / 3.0) * (1.0 / 3f64.sqrt() - 2f64.sqrt() + 1.0)),
    ];
    println!("J {j:.16}  exact C1 {:.12} C3 {:.12} channel 3 {:.12}", exact[0], exact[2], exact[3]);
    let mut gcal_ok = cal_missing == 0;
    if cal_missing == 0 {
        for (ch, nm) in [(0, "C1"), (1, "C2"), (2, "C3")] {
            match gcal2(&cal_cells[ch], exact[ch], Opts::default()) {
                Ok((ok, lc, ecal, c1, dev, e)) => {
                    println!("G-CAL2 {nm}: L_C {lc:.12} exact {:.12} |dev| {dev:.3e} E^cal {ecal:.3e} c1^cal {c1:.4} {}", exact[ch], if ok { "PASS" } else { "RED" });
                    for gg in &e.model_gates {
                        println!("   {nm} {} {} {}", gg.name, if gg.ok { "PASS" } else { "RED" }, gg.detail);
                    }
                    gcal_ok &= ok;
                }
                Err(s) => {
                    println!("G-CAL2 {nm}: {s}");
                    gcal_ok = false;
                }
            }
        }
        // P5: the hidden slow mode (channel 3)
        let p5 = gcal2(&cal_cells[3], exact[3], Opts::default());
        let p5off = gcal2(&cal_cells[3], exact[3], Opts { m_order_off: true, cal: true });
        if let (Ok(a), Ok(b)) = (p5, p5off) {
            let mo = a.5.model_gates.iter().find(|g| g.name == "M-ORDER").unwrap();
            println!("PLANT P5 M-ORDER {} ({}); with M-ORDER off |L_C - exact| {:.3e} > E^cal {:.3e}: {}  => {}", if mo.ok { "green" } else { "RED" }, mo.detail, b.4, b.2, b.4 > b.2,
                if !mo.ok && b.4 > b.2 { "reads as stated" } else { "MISSED" });
        }
        // R1 to R3: channels 4, 5, 6, on rows A, B, C
        for (ch, nm) in [(4, "R1 volume"), (5, "R2 1/(r^2+0.01)"), (6, "R3 1/|l-(pi/3)e0|^2")] {
            for r in ["A", "B", "C"] {
                let v = |m: i32| cal_cells[ch][&format!("{r}{m}")][0];
                // amendment 1: R(15,18) against R(18,21) within E_T from depths up to 18; the raw I(21) printed, feeds nothing
                let (r1518, i21, r1821, et, d_raw, d_r) = heldout(v(12), v(15), v(18), v(21));
                let ok = d_r <= et;
                gcal_ok &= ok;
                println!("HELDOUT {nm} row {r}: R(15,18) {r1518:.12} R(18,21) {r1821:.12} E_T18 {et:.3e} |R(15,18)-R(18,21)| {d_r:.3e} {}  (printed only: I(21) {i21:.12}, |R(15,18)-I(21)| {d_raw:.3e})",
                    if ok { "PASS" } else { "RED" });
                if ch == 6 {
                    // P19: the depth-21 channel-6 total shifted by 1e-7 must turn the clause red
                    let (_, _, _, et19, _, d19) = heldout(v(12), v(15), v(18), v(21) + 1e-7);
                    println!("PLANT P19 row {r}: |R(15,18)-R(18,21)| {d19:.3e} against E_T18 {et19:.3e}: {}", if d19 > et19 { "G-CAL2 red, reads as stated" } else { "MISSED" });
                }
            }
        }
    }
    let inst_bad: Vec<_> = gates.iter().filter(|g| !g.1).collect();
    for g in &inst_bad {
        println!("INSTRUMENT RED {} {}", g.0, g.2);
    }
    println!("instrument gate checks: {} of {} green; cells missing {missing:?}; cal cells missing {cal_missing}", gates.len() - inst_bad.len(), gates.len());
    match estimate(&cells, Opts::default()) {
        Ok(e) => {
            print_est(&e);
            if missing.is_empty() && !partial {
                let inst = inst_bad.is_empty() && gcal_ok;
                println!("(G-ORDER, G-OLD and G-PLANTS are read from their own records; this branch takes them as green only if inst = {inst} and they are)");
                println!("BRANCH (cells and G-CAL2 only): {}", branch(inst, &e).name());
            } else {
                println!("no branch printed: the grid is not complete");
            }
        }
        Err(s) => println!("estimate not formed: {s}; no branch printed"),
    }
}

fn controls(dir: &str) {
    for w in ["d6", "d7", "d9"] {
        let mut gates = Vec::new();
        let mut cells = Cells::new();
        for (n, r, p) in p_cells() {
            let want = n.starts_with('A') && !n.starts_with("As") || n.starts_with('B') || n == "C15" || n == "C18" || n == "As12"
                || n.starts_with("CORE4_") || n.starts_with("ST");
            if !want {
                continue;
            }
            if let Some(rec) = load(&format!("{dir}/runs/{w}/{n}.json"), &r, p, false, &mut gates, &n) {
                cells.insert(n, rec.pv);
            }
        }
        let red: Vec<_> = gates.iter().filter(|g| !g.1).map(|g| g.0.clone()).collect();
        match control(&cells) {
            Ok((a, ea, i, ei)) => {
                let (p, q, d) = nearest_rational(a, 100);
                let within = d <= ea;
                println!("CONTROL {w}: A_hat {a:.8} E^ctrl {ea:.3e} (I {i:.10}, E_I {ei:.3e}); nearest p/q (q<=100) {p}/{q} at {d:.3e}: {}; red gates {red:?}",
                    if within { "WITHIN" } else { "not within" });
            }
            Err(s) => println!("CONTROL {w}: {s}"),
        }
    }
}
