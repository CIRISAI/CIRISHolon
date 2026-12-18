//! FIRST-HEAT-3 amendment 2 (SPEC_S1X amendment 10): the referee's side of arm B3.
//! - `pins <kernel_dir>`: TENSOR's pin script (section 4), kernel mode, written to `<kernel_dir>/pinst.json`;
//! - `gates`: G-H1, G-H2, G-T1 (TENSOR in kernel mode), G-T2, G-T3, printed line for line as `gate_s1x/fh3t.mjs gates` prints them;
//! - `read`: the gates again, then Q over the band, the history's conditions and the B branch per width, as `fh3t.mjs read`.
//! Every number is printed by `e(x, sig)`, the same text as the host's (G-AGREE compares the files byte for byte).
use holon_kernel_ref::walkx::tensor::tensor_record;
use holon_kernel_ref::walkx::trig::{sx_atan2, Mode};
use std::f64::consts::{FRAC_PI_2, PI};
use std::fmt::Write as _;

const M_PL: f64 = 1.220890e19;
const G_STAR: f64 = 228.75;
const H_COEF: f64 = 1.66;
const LN_1E10_AS: f64 = 3.044;
const T0_K: f64 = 2.7255;
const GS0: f64 = 3.909;
const G_RHO: f64 = 3.3826;
const K_PIVOT_MPC: f64 = 0.05;
const HBARC_GEV_M: f64 = 1.973_269_804e-16;
const MPC_M: f64 = 3.085_677_581_491_367e22;
const KB_GEV_K: f64 = 8.617_333_262e-14;
const ZETA_HALF: f64 = -1.4603545088095868;
const NPRIME_STAKED: [(f64, f64); 2] = [(1.0, 1.68561e4), (3.53, 1.43741e5)];
/// FIRST-HEAT-3 amendment 5: the staked widths, then `--cell a,n'` when given.
fn nprime() -> Vec<(f64, f64)> {
    let a: Vec<String> = std::env::args().collect();
    let mut v = NPRIME_STAKED.to_vec();
    if let Some(i) = a.iter().position(|x| x == "--cell") {
        let p: Vec<f64> = a[i + 1].split(',').map(|x| x.parse().unwrap()).collect();
        v.push((p[0], p[1]));
    }
    v
}
const OM_RATIO: f64 = 0.8 / 5.4;

fn e(x: f64, sig: usize) -> String {
    format!("{:.*e}", sig - 1, x)
}
fn hx(x: f64) -> String {
    format!("{:016x}", x.to_bits())
}
fn h() -> f64 {
    H_COEF * G_STAR.sqrt()
}
fn m_red() -> f64 {
    M_PL / (8.0 * PI).sqrt()
}
fn a_s() -> f64 {
    LN_1E10_AS.exp() * 1e-10
}
fn rec(p1: f64, ns: f64, ne: f64) -> [f64; 16] {
    let mut i = [0.0f64; 16];
    i[5] = p1;
    i[6] = ns;
    i[7] = ne;
    i
}

/// The gates; returns (all green, the printed lines).
fn gates(out: &mut String) -> bool {
    let mut green = true;
    let hh = h();
    // G-H1
    let want = [("1.723e18", "1.09e-2"), ("9.17e17", "7.0e-3"), ("1.6353e18", "")];
    let wsig = [(4usize, 3usize), (3, 2), (5, 1)];
    for (j, &(a, np)) in nprime().iter().enumerate() {
        let t1 = M_PL / (2.0 * hh * a).sqrt();
        let z = (2.0 * a / np).sqrt();
        let ok = e(t1, wsig[j].0) == want[j].0 && (want[j].1.is_empty() || e(z, wsig[j].1) == want[j].1);
        green &= ok;
        writeln!(out, "G-H1 a={} T_1 {} GeV z_first {} (printed {} / {}): {}", a, e(t1, 5), e(z, 5), want[j].0, want[j].1, if ok { "ok" } else { "RED" }).unwrap();
    }
    // G-H2
    let mut widths = vec![1.0, 2.0, 3.53, 3.71];
    let mut wc = vec!["7.519e-1", "2.127e0", "4.987e0", "5.373e0"];
    let mut wp = vec!["7.519e-1", "5.316e-1", "4.002e-1", "3.903e-1"];
    if nprime().len() > 2 {
        widths.push(nprime()[2].0);
        wc.push("8.794e-1");
        wp.push("7.136e-1");
    }
    for (j, &a) in widths.iter().enumerate() {
        let r = 2.0 * a;
        let t3 = (2.0 * hh * a).powf(-1.5);
        let s = (4.0 * PI / 3.0) * r * r * r * (hh * hh / (2.0 * PI)) * t3;
        let area = 4.0 * PI * r * r;
        let cell = s / (area / (4.0 * a * a));
        let planck = s / (area / 4.0);
        let ok = e(cell, 4) == wc[j] && e(planck, 4) == wp[j];
        green &= ok;
        writeln!(out, "G-H2 a={} per cell area {} per Planck area {} (printed {} / {}): {}", a, e(cell, 5), e(planck, 5), wc[j], wp[j], if ok { "ok" } else { "RED" }).unwrap();
    }
    // G-T1 on TENSOR, kernel mode
    for &ne in &[1e4f64, 1e5, 1e6] {
        let p1 = 1.0 / (2.0 * ne.sqrt());
        let o = tensor_record(Mode::Kernel, &rec(p1, 1.0, ne));
        let (line, ok) = t1_line(ne, p1, &o);
        green &= ok;
        out.push_str(&line);
    }
    // G-T2
    let ms = m_red();
    let aa = a_s();
    let wt = [(0.036, "4.7818e15"), (0.032, "4.6431e15")];
    for &(r, w) in &wt {
        let t = tmax(r, aa, ms);
        let ok = e(t, 5) == w;
        green &= ok;
        writeln!(out, "G-T2 r={} T_max {} GeV (printed {}): {}", r, e(t, 5), w, if ok { "ok" } else { "RED" }).unwrap();
    }
    // G-T3
    let ratio = thermal_ratio(false);
    let ok3 = (ratio - 1.0).abs() <= 1e-6;
    let dn = dneff();
    let okn = e(dn, 4) == "1.938e-2";
    green &= ok3 && okn;
    writeln!(out, "G-T3 rho_g / ((pi^2/15) T^4) {} (bar 1e-6): {}; Delta N_eff {} (printed 1.938e-2): {}", e(ratio, 10), if ok3 { "ok" } else { "RED" }, e(dn, 5), if okn { "ok" } else { "RED" }).unwrap();
    writeln!(out, "GATES {}", if green { "GREEN" } else { "RED" }).unwrap();
    green
}

fn t1_line(ne: f64, p1: f64, o: &[f64; 48]) -> (String, bool) {
    let phi = FRAC_PI_2 - sx_atan2(o[1], o[0]);
    let phim = sx_atan2(o[3], o[2]) + FRAC_PI_2;
    let exact = 1.0 - (1.0 / ne).sqrt();
    let off = phi - exact;
    let target = (2.0 + ZETA_HALF) * p1 - p1 * p1;
    let dev = (off - target).abs();
    let bar = p1 * p1 / 10.0;
    let norm = ((o[4] / 0.5).sqrt() - 1.0).abs();
    let ok = o[47] == 0.0 && dev <= bar && norm <= 1e-12;
    (
        format!(
            "G-T1 n_e={} p1 {} steps {} phase {} (c_- {}) offset {} offset/p1 {} target {} |offset - target| {} bar {} |v| off {} (bar 1e-12): {}\n",
            e(ne, 1), e(p1, 6), e(o[5], 7), e(phi, 12), e(phim, 12), e(off, 8), e(off / p1, 5), e(target, 8), e(dev, 3), e(bar, 3), e(norm, 3), if ok { "ok" } else { "RED" }
        ),
        ok,
    )
}

fn tmax(r: f64, aa: f64, ms: f64) -> f64 {
    let hub = PI * ms * (r * aa / 2.0).sqrt();
    let rho = 3.0 * ms * ms * hub * hub;
    (30.0 * rho / (PI * PI * G_STAR)).powf(0.25)
}

/// `(2 / (2 pi^2)) sum x^3 n(x)` by Simpson's rule on [0, 64], 65,536 intervals, over `pi^2 / 15`.
fn thermal_ratio(fermi: bool) -> f64 {
    let n = 65536usize;
    let hstep = 64.0 / n as f64;
    let f = |x: f64| if x == 0.0 { 0.0 } else if fermi { x * x * x / (x.exp() + 1.0) } else { x * x * x / x.exp_m1() };
    let mut s = f(0.0) + f(64.0);
    for i in 1..n {
        let x = hstep * i as f64;
        s += if i % 2 == 1 { 4.0 * f(x) } else { 2.0 * f(x) };
    }
    let integral = s * hstep / 3.0;
    (integral / (PI * PI)) / (PI * PI / 15.0)
}

fn dneff() -> f64 {
    (8.0 / 7.0) * (11.0f64 / 4.0).powf(4.0 / 3.0) * (GS0 / G_STAR).powf(4.0 / 3.0)
}

fn read(out: &mut String) {
    let green = gates(out);
    let ms = m_red();
    let aa = a_s();
    let qbar = 1.0f64.sin().powi(2) * 0.036 * aa;
    let t0 = T0_K * KB_GEV_K;
    let tg0 = T0_K * (GS0 / G_STAR).powf(1.0 / 3.0) * KB_GEV_K;
    let geff = (PI * PI * G_RHO / 90.0).sqrt();
    let mpc = HBARC_GEV_M / MPC_M;
    let q_of = |k_gev: f64, nmode: Option<f64>| -> (f64, f64, f64, f64) {
        let tre = k_gev * ms / (t0 * geff);
        let hre = geff * tre * tre / ms;
        let q0 = (2.0 / (PI * PI)) * (hre / ms) * (hre / ms);
        let nk = match nmode { Some(v) => v, None => 1.0 / (k_gev / tg0).exp_m1() };
        (q0 * (1.0 + 2.0 * nk), q0, tre, hre)
    };
    let ks = K_PIVOT_MPC * mpc;
    let (qs, q0, tre, hre) = q_of(ks, None);
    let nks = 1.0 / (ks / tg0).exp_m1();
    let (lo, hi) = (0.001f64.ln(), 0.1f64.ln());
    let (mut qmax, mut kmax) = (0.0f64, 0.0f64);
    for j in 0..=200 {
        let kmp = (lo + (hi - lo) * (j as f64) / 200.0).exp();
        let (q, _, _, _) = q_of(kmp * mpc, None);
        if q > qmax {
            qmax = q;
            kmax = kmp;
        }
    }
    let s1 = 1.0f64.sin().powi(2);
    writeln!(out, "READ Q_bar = sin^2(1) 0.036 A_s {} (A_s {})", e(qbar, 5), e(aa, 5)).unwrap();
    writeln!(out, "READ T_g,0 {} K; k* {} GeV; T_re {} eV; H_re {} GeV; Q_0 {}; n_k* {}", e(tg0 / KB_GEV_K, 5), e(ks, 5), e(tre * 1e9, 4), e(hre, 5), e(q0, 5), e(nks, 5)).unwrap();
    writeln!(out, "READ Q(k*) {}; Q(k*)/Q_bar {}; largest Q in the band {} at k = {} Mpc^-1, {} of Q_bar; r_equiv {}; n_crit {}", e(qs, 5), e(qs / qbar, 4), e(qmax, 4), e(kmax, 4), e(qmax / qbar, 3), e(qs / (s1 * aa), 3), e((qbar / q0 - 1.0) / 2.0, 5)).unwrap();
    let (q_s0, _, _, _) = q_of(ks, Some(0.0));
    let (q_eq, _, _, _) = q_of(ks, Some(1.0));
    writeln!(out, "READ beside: Q(k*) under S-0 {}, under S-EQ (n_bar = 1) {}; Delta N_eff {}", e(q_s0, 5), e(q_eq, 5), e(dneff(), 4)).unwrap();
    let hh = h();
    let qdec = (2.0 + OM_RATIO) / (2.0 * (1.0 + OM_RATIO));
    for &(a, np) in &nprime() {
        let _ = np;
        let t1 = M_PL / (2.0 * hh * a).sqrt();
        let nre = M_PL / (2.0 * a * hre);
        let jmax = nre.log10().floor() as i32;
        let mut acc = 0;
        let mut sampled = 0;
        for j in 0..=jmax {
            let n = 10f64.powi(j);
            let t = n * a;
            let add = -1.0 / (4.0 * t * t);
            sampled += 1;
            if add > 0.0 {
                acc += 1;
            }
        }
        let p1s = (ks / tg0) * t1 * a / M_PL;
        let r = 2.0 * a;
        let s = (4.0 * PI / 3.0) * r * r * r * (hh * hh / (2.0 * PI)) * (2.0 * hh * a).powf(-1.5);
        let cell = s / (4.0 * PI * r * r / (4.0 * a * a));
        let branch = if !green {
            "B-NOT-READ"
        } else if cell > 1.0 {
            "B-OVERFULL"
        } else if acc > 0 {
            "B-ACCEL"
        } else if !(p1s < PI) {
            "B-NO-ROW"
        } else if qmax > qbar {
            "B-HOT-LOUD"
        } else {
            "B-HOT-QUIET"
        };
        writeln!(
            out,
            "READ a={} re-entry frame {}; frames sampled {} with a''/a > 0: {}; q at re-entry {}; p_1* {} rad per frame (zone < pi: {}); per cell area {}; BRANCH {}",
            a, e(nre, 4), sampled, acc, e(qdec, 5), e(p1s, 4), p1s < PI, e(cell, 4), branch
        )
        .unwrap();
    }
}

fn pins(kdir: &str) {
    let mut recs: Vec<[f64; 16]> = Vec::new();
    for &p1 in &[1e-2f64, 3e-3, 0.3, 2.0, 63.5] {
        for &(ns, ne) in &[(1.0f64, 1.0f64), (1.0, 2.0), (1.0, 1000.0), (7.0, 4096.0), (1.0, 20000.0)] {
            recs.push(rec(p1, ns, ne));
        }
    }
    for &ne in &[1e4f64, 1e5, 1e6] {
        recs.push(rec(1.0 / (2.0 * ne.sqrt()), 1.0, ne));
    }
    let refused: Vec<[f64; 16]> = vec![
        rec(f64::NAN, 1.0, 10.0),
        rec(f64::INFINITY, 1.0, 10.0),
        rec(64.0, 1.0, 10.0),
        rec(-64.0, 1.0, 10.0),
        rec(0.1, 0.0, 10.0),
        rec(0.1, 1.5, 10.0),
        rec(0.1, 1.0, 0.5),
        rec(0.1, 5.0, 4.0),
        rec(0.1, 1.0, 16_777_217.0),
        rec(0.1, f64::NAN, 10.0),
    ];
    let mut j = String::from("{\n  \"batches\": [\n");
    let mut refusals = 0;
    for (bi, batch) in [&recs, &refused].iter().enumerate() {
        let mut okc = 0;
        j.push_str("    { \"records\": [\n");
        for (ri, r) in batch.iter().enumerate() {
            let o = tensor_record(Mode::Kernel, r);
            if o[47] == 0.0 {
                okc += 1;
            } else {
                refusals += 1;
            }
            let ins: Vec<String> = r.iter().map(|x| format!("\"{}\"", hx(*x))).collect();
            let outs: Vec<String> = o.iter().map(|x| format!("\"{}\"", hx(*x))).collect();
            write!(j, "      {{ \"in\": [{}], \"out\": [{}] }}{}\n", ins.join(","), outs.join(","), if ri + 1 < batch.len() { "," } else { "" }).unwrap();
        }
        write!(j, "    ], \"ret\": {}, \"refusals\": {} }}{}\n", okc, refusals, if bi == 0 { "," } else { "" }).unwrap();
    }
    j.push_str("  ],\n");
    write!(j, "  \"bad_counts\": [[0, -1, {}], [1025, -1, {}]]\n}}\n", refusals + 1, refusals + 2).unwrap();
    std::fs::write(format!("{}/pinst.json", kdir), j).unwrap();
    println!("pinst.json: {} accepted-batch records, {} refused records", recs.len(), refused.len());
}

fn main() {
    let args: Vec<String> = std::env::args().collect();
    let mut out = String::new();
    match args.get(1).map(|s| s.as_str()) {
        Some("pins") => pins(args.get(2).expect("usage: fh3t_ref pins <kernel_dir>")),
        Some("gates") => {
            gates(&mut out);
            print!("{}", out);
        }
        Some("read") => {
            read(&mut out);
            print!("{}", out);
        }
        _ => panic!("usage: fh3t_ref pins <kernel_dir> | gates | read"),
    }
}
