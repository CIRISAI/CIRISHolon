//! TRIPLET1: the run of `conformance/unify/TRIPLET1_STAKE.md`, printing the readings T1 to T8 and TC1 to TC3.
//! `cargo run --release -p holon-unify --example triplet1`

use holon_unify::running::{self, Config, Inputs};
use holon_unify::triplet::*;
use holon_unify::units::*;
use std::f64::consts::PI;

fn stats_e(v: &[f64]) -> String {
    if v.is_empty() { return "(none)".into(); }
    let mut v = v.to_vec();
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    format!("min {:.3e}  p10 {:.3e}  median {:.3e}  p90 {:.3e}  max {:.3e}", v[0], v[n / 10], v[n / 2], v[(9 * n) / 10], v[n - 1])
}
fn stats_f(v: &[f64]) -> String {
    if v.is_empty() { return "(none)".into(); }
    let mut v = v.to_vec();
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    format!("min {:.3}  p10 {:.3}  median {:.3}  p90 {:.3}  max {:.3}", v[0], v[n / 10], v[n / 2], v[(9 * n) / 10], v[n - 1])
}

/// Everything the arms need per survivor.
struct Row {
    idx: usize,
    t: f64,
    m_u0: f64,
    d0: f64,
    l_w: f64,
    m_hc: f64,
    m_g: f64,
    inv_g: f64,
    f1: f64,
}

fn main() {
    let sv = survivors();
    println!("TRIPLET1 run: tan beta 48.9, PDG24 inputs, two-loop gauge and Yukawa, DR-bar at m_S = T_SUSY, species thresholds at the survivors' masses");
    println!("survivors: {} (SPECTRUM-1)\n", sv.len());

    // ---- arm A over all survivors
    let mut rows: Vec<Row> = Vec::with_capacity(sv.len());
    for (idx, r) in sv.iter().enumerate() {
        let s = setup_for(r);
        let base = running::unification_scale(&s.cfg).expect("MSSM-only crossing");
        let lw = l_w(&r.sp, r.t_susy);
        let (m_hc, u) = match solve_m_hc(&s) { Ok(x) => x, Err(e) => { println!("survivor {idx}: no M_HC ({e:?})"); continue; } };
        let f1 = base.m_u * (-(5.0 * PI / 3.0) * base.d + 5.0 / 12.0 * lw).exp();
        rows.push(Row { idx, t: r.t_susy, m_u0: base.m_u, d0: base.d, l_w: lw, m_hc, m_g: u.m_g, inv_g: u.inv_g, f1 });
    }
    println!("arm A solved at {} of {} survivors", rows.len(), sv.len());

    // representatives: median, shortest and longest SPECTRUM-1 lifetime, lowest and highest T_SUSY
    let mut by_tau: Vec<usize> = (0..sv.len()).collect();
    by_tau.sort_by(|&a, &b| sv[a].tau_k_nu.partial_cmp(&sv[b].tau_k_nu).unwrap());
    let mut by_t: Vec<usize> = (0..sv.len()).collect();
    by_t.sort_by(|&a, &b| sv[a].t_susy.partial_cmp(&sv[b].t_susy).unwrap());
    let reps: Vec<(&str, usize)> = vec![
        ("median tau", by_tau[by_tau.len() / 2]),
        ("shortest tau", by_tau[0]),
        ("longest tau", by_tau[by_tau.len() - 1]),
        ("lowest T_SUSY", by_t[0]),
        ("highest T_SUSY", by_t[by_t.len() - 1]),
    ];
    let row_of = |idx: usize| rows.iter().find(|x| x.idx == idx).expect("row");
    println!("\nrepresentatives (index into the survivor list):");
    println!("  {:<15} {:>6} {:>8} {:>10} {:>11} {:>11} {:>11} {:>8} {:>10}", "", "idx", "T_SUSY", "M_U0", "M_HC(A)", "M_G", "tau(M_U)", "L_w", "mu");
    for (name, idx) in &reps {
        let r = &sv[*idx];
        let x = row_of(*idx);
        println!("  {:<15} {:>6} {:>8.1} {:>10.3e} {:>11.3e} {:>11.3e} {:>11.3e} {:>8.3} {:>10.0}", name, idx, r.t_susy, x.m_u0, x.m_hc, x.m_g, r.tau_k_nu, x.l_w, r.sp.mu);
    }

    // ---- T1
    println!("\nT1 (A, the identity): the engine's two-loop M_HC against (F1) ln(M_HC/M_U) = -(5 pi/3) D + (5/12) L_w, per survivor");
    let ratio: Vec<f64> = rows.iter().map(|x| x.m_hc / x.f1).collect();
    println!("  engine / F1 over the survivors: {}", stats_f(&ratio));
    let mut t1_ok = true;
    for target in [522.0, 721.0, 1000.0, 1500.0, 1724.0] {
        let x = rows.iter().min_by(|a, b| (a.t - target).abs().partial_cmp(&(b.t - target).abs()).unwrap()).unwrap();
        let q = x.m_hc / x.f1;
        if !(q >= 0.8 && q <= 1.25) { t1_ok = false; }
        println!("  T_SUSY {:7.1} (target {target}): M_U0 {:.4e} D {:+.4} L_w {:+.3} F1 {:.4e} engine {:.4e} ratio {:.4}", x.t, x.m_u0, x.d0, x.l_w, x.f1, x.m_hc, q);
    }
    println!("  T1 verdict: {}", if t1_ok { "HIT" } else { "MISS" });

    // ---- T2
    println!("\nT2 (A, the values)");
    let tonly = |m_s: f64, inputs: Inputs| -> (f64, Unif) {
        let cfg = Config { tan_beta: 48.9, inputs, ..Config::stake(m_s) };
        solve_m_hc(&Setup::new(cfg)).expect("T-only solve")
    };
    let (m1, u1) = tonly(1000.0, Inputs::PDG24);
    let base1 = running::unification_scale(&Config { tan_beta: 48.9, ..Config::stake(1000.0) }).unwrap();
    println!("  m_S = 1 TeV, all partners at m_S: M_HC = {:.4e} GeV (M_U {:.4e}, D {:+.4}, M_G with the triplet {:.4e}); band [6.0e15, 1.0e16]: {}",
        m1, base1.m_u, base1.d, u1.m_g, if m1 >= 6.0e15 && m1 <= 1.0e16 { "inside" } else { "OUTSIDE" });
    let mh: Vec<f64> = rows.iter().map(|x| x.m_hc).collect();
    println!("  survivors' M_HC (own masses): {}", stats_e(&mh));
    let mut sorted = mh.clone();
    sorted.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let med = sorted[sorted.len() / 2];
    println!("  median {:.3e} in [1.5e15, 8e15]: {}; min {:.3e} > 1e14: {}; max {:.3e} < 5e16: {}",
        med, med >= 1.5e15 && med <= 8e15, sorted[0], sorted[0] > 1e14, sorted[sorted.len() - 1], sorted[sorted.len() - 1] < 5e16);
    let ratio_u: Vec<f64> = rows.iter().map(|x| x.m_hc / x.m_u0).collect();
    println!("  M_HC / M_U (MSSM-only crossing): {}", stats_f(&ratio_u));
    let lws: Vec<f64> = rows.iter().map(|x| x.l_w).collect();
    println!("  L_w over survivors: {}", stats_f(&lws));
    // T-only (single scale T_SUSY) M_HC at the representatives
    println!("  single-scale (all partners at T_SUSY) M_HC at the representatives:");
    for (name, idx) in &reps {
        let r = &sv[*idx];
        let (m, _) = tonly(r.t_susy, Inputs::PDG24);
        println!("    {:<15} T_SUSY {:7.1}  M_HC(single scale) {:.3e}   M_HC(species) {:.3e}", name, r.t_susy, m, row_of(*idx).m_hc);
    }

    // ---- T3
    println!("\nT3 (A, the measured couplings)");
    let a0 = Inputs::PDG24.alpha_s;
    let sig = 0.0009;
    for (lab, da) in [("+1 sigma", sig), ("-1 sigma", -sig), ("+3 sigma", 3.0 * sig), ("-3 sigma", -3.0 * sig)] {
        let (m, _) = tonly(1000.0, Inputs { alpha_s: a0 + da, ..Inputs::PDG24 });
        println!("  m_S = 1 TeV, alpha_s {lab}: M_HC = {:.4e}  ratio to central {:.4}", m, m / m1);
    }
    for (lab, inp) in [
        ("sin2 +0.00004", Inputs { sin2_theta_w: Inputs::PDG24.sin2_theta_w + 0.00004, ..Inputs::PDG24 }),
        ("sin2 -0.00004", Inputs { sin2_theta_w: Inputs::PDG24.sin2_theta_w - 0.00004, ..Inputs::PDG24 }),
        ("1/alpha_em +0.009", Inputs { inv_alpha_em: Inputs::PDG24.inv_alpha_em + 0.009, ..Inputs::PDG24 }),
        ("1/alpha_em -0.009", Inputs { inv_alpha_em: Inputs::PDG24.inv_alpha_em - 0.009, ..Inputs::PDG24 }),
    ] {
        let (m, _) = tonly(1000.0, inp);
        println!("  m_S = 1 TeV, {lab}: ratio to central {:.4}", m / m1);
    }
    println!("  survivors (every 8th, with their own masses), M_HC under alpha_s moved:");
    let mut moved: Vec<(&str, Vec<f64>)> = vec![("+1 sigma", vec![]), ("-1 sigma", vec![]), ("+3 sigma", vec![]), ("-3 sigma", vec![])];
    let mut in_epoch = [0usize; 3];
    let mut sample = 0usize;
    for x in rows.iter().step_by(8) {
        let r = &sv[x.idx];
        sample += 1;
        for (k, da) in [sig, -sig, 3.0 * sig, -3.0 * sig].iter().enumerate() {
            let mut s = setup_for(r);
            s.cfg.inputs.alpha_s = a0 + da;
            if let Ok((m, u)) = solve_m_hc(&s) {
                moved[k].1.push(m);
                if k < 2 && u.m_g >= EPOCH_GEV.0 && u.m_g <= EPOCH_GEV.1 { in_epoch[k] += 1; }
            }
        }
        if x.m_g >= EPOCH_GEV.0 && x.m_g <= EPOCH_GEV.1 { in_epoch[2] += 1; }
    }
    for (lab, v) in &moved { println!("    {lab}: {}", stats_e(v)); }
    println!("  M_G (with the triplet threshold) inside the epoch [1.25e16, 1.85e16], sample of {sample}: central {}, +1 sigma {}, -1 sigma {}", in_epoch[2], in_epoch[0], in_epoch[1]);
    let all_in = rows.iter().filter(|x| x.m_g >= EPOCH_GEV.0 && x.m_g <= EPOCH_GEV.1).count();
    println!("  all survivors, central alpha_s: M_G inside the epoch {} of {}", all_in, rows.len());
    let in_epoch_m: Vec<f64> = rows.iter().filter(|x| x.m_g >= EPOCH_GEV.0 && x.m_g <= EPOCH_GEV.1).map(|x| x.m_hc).collect();
    println!("  M_HC among those: {}", stats_e(&in_epoch_m));
    let mu_in: Vec<f64> = rows.iter().filter(|x| x.m_u0 >= EPOCH_GEV.0 && x.m_u0 <= EPOCH_GEV.1).map(|x| x.m_hc).collect();
    println!("  (MSSM-only M_U inside the epoch: {} survivors; their M_HC: {})", mu_in.len(), stats_e(&mu_in));

    // ---- T4
    println!("\nT4 (A, the lifetime K+ nu-bar with M_HC from arm A)");
    let tau_a: Vec<f64> = rows.iter().map(|x| tau_k_nu(&sv[x.idx], x.m_hc).unwrap()).collect();
    let tau_m: Vec<f64> = rows.iter().map(|x| tau_k_nu(&sv[x.idx], x.m_u0).unwrap()).collect();
    println!("  tau(M_HC = M_HC(A)) : {}", stats_e(&tau_a));
    println!("  tau(M_HC = M_U)     : {}", stats_e(&tau_m));
    let mut ta = tau_a.clone();
    ta.sort_by(|a, b| a.partial_cmp(b).unwrap());
    println!("  median {:.3e} in [5e25, 1e27]: {}; max {:.3e} < 4e29: {}; below Super-K at every survivor: {}",
        ta[ta.len() / 2], ta[ta.len() / 2] >= 5e25 && ta[ta.len() / 2] <= 1e27, ta[ta.len() - 1], ta[ta.len() - 1] < 4e29, ta.iter().all(|t| *t < SK_K_NU));
    println!("  survivors with tau >= Hyper-K 3.2e34: {}; >= Super-K: {}", ta.iter().filter(|t| **t >= HK_K_NU_90).count(), ta.iter().filter(|t| **t >= SK_K_NU).count());
    println!("  the factor to the limit: min over survivors of 5.9e33/tau = {:.3e}", SK_K_NU / ta[ta.len() - 1]);
    let (_, med_idx) = reps[0];
    let rmed = &sv[med_idx];
    let clear = m_hc_to_clear(rmed, SK_K_NU).unwrap();
    println!("  M_HC that clears Super-K at the median survivor: {:.3e} GeV (Planck mass {:.3e}), in [1e19, 3e19]: {}", clear, M_PLANCK_GEV, clear >= 1e19 && clear <= 3e19);
    let clear_all: Vec<f64> = sv.iter().map(|r| m_hc_to_clear(r, SK_K_NU).unwrap()).collect();
    println!("  the same over the survivors: {}", stats_e(&clear_all));
    let clear_hk: Vec<f64> = sv.iter().map(|r| m_hc_to_clear(r, HK_K_NU_90).unwrap()).collect();
    println!("  Hyper-K (3.2e34 yr, 90 % CL) over the survivors: {}", stats_e(&clear_hk));

    // ---- T5
    println!("\nT5 (A, the e+ pi0 channel): the triplet threshold moves M_G and the channel");
    let mg_ratio: Vec<f64> = rows.iter().map(|x| x.m_g / x.m_u0).collect();
    println!("  M_G(with threshold) / M_U(MSSM only), survivors: {}", stats_f(&mg_ratio));
    let mut t5_ok = true;
    for target in [522.0, 721.0, 1000.0, 1500.0, 1724.0] {
        let x = rows.iter().min_by(|a, b| (a.t - target).abs().partial_cmp(&(b.t - target).abs()).unwrap()).unwrap();
        let s = setup_for(&sv[x.idx]);
        let without = unify(&Setup { offsets: [0.0; 3], ..s.clone() }, &[]).unwrap();
        let with_off = unify(&s, &[]).unwrap();
        let tw = tau_e_pi0(&Unif { m_g: x.m_g, inv_g: x.inv_g, d: 0.0 }).unwrap();
        let t0 = tau_e_pi0(&without).unwrap();
        let t1 = tau_e_pi0(&with_off).unwrap();
        let q = tw / t0;
        if !(x.m_g / x.m_u0 >= 0.89 && x.m_g / x.m_u0 <= 1.05 && q >= 0.60 && q <= 1.10) { t5_ok = false; }
        println!("  T_SUSY {:7.1}: M_G/M_U0 {:.4}; tau(e+ pi0): MSSM-only {:.3e}, species offsets only {:.3e}, with threshold {:.3e}, ratio {:.3}", x.t, x.m_g / x.m_u0, t0, t1, tw, q);
    }
    println!("  T5 verdict: {}", if t5_ok { "HIT" } else { "MISS" });
    for (m_s, tb) in [(3000.0, 50.0), (1000.0, 50.0)] {
        let u = unify(&Setup::new(Config { tan_beta: tb, ..Config::stake(m_s) }), &[]).unwrap();
        println!("  threshold off, m_S = {m_s}, tan beta {tb}: tau(e+ pi0) = {:.3e} yr  (RUNNING1: 2.31e35 at 3 TeV, 9.05e35 at 1 TeV)", tau_e_pi0(&u).unwrap());
    }
    let epi: Vec<f64> = rows.iter().map(|x| tau_e_pi0(&Unif { m_g: x.m_g, inv_g: x.inv_g, d: 0.0 }).unwrap()).collect();
    println!("  tau(e+ pi0) at the survivors, with the threshold: {}  (Super-K 2.4e34, Hyper-K 7.8e34 at 90 % CL)", stats_e(&epi));

    // ---- T6, T7, T8 at the representatives
    println!("\nT6 (B, gauge unification applied to the DW texture): M_eff = m^2/M' from the three thresholds, against arm A's M_HC");
    println!("  {:<15} {:>10} | r = M'/m:  {}", "", "M_HC(A)", [1e-3, 1e-2, 1e-1, 1.0, 10.0, 100.0].map(|r: f64| format!("{r:>9.0e}")).join(" "));
    let mut t6_ok = true;
    for (name, idx) in &reps {
        let r = &sv[*idx];
        let x = row_of(*idx);
        let s = setup_for(r);
        let mut cells = vec![];
        for rr in [1e-3, 1e-2, 1e-1, 1.0, 10.0, 100.0] {
            match dw_solve(&s, rr) {
                Ok(d) => {
                    let q = d.m_eff / x.m_hc;
                    if rr <= 1.0 && !(q >= 0.85 && q <= 1.15) { t6_ok = false; }
                    cells.push(format!("{q:>9.4}"));
                }
                Err(e) => { if rr <= 1.0 { t6_ok = false; } cells.push(format!("{:>9}", format!("{e:?}").chars().take(8).collect::<String>())); }
            }
        }
        println!("  {:<15} {:>10.3e} | M_eff/M_HC(A): {}", name, x.m_hc, cells.join(" "));
    }
    println!("  T6 verdict: {}", if t6_ok { "HIT" } else { "MISS" });
    {
        let r = &sv[reps[0].1];
        let s = setup_for(r);
        println!("  the solution at the median survivor (m = lambda <45>, M' = r m, x+, x-, doublet-pair mass):");
        for rr in [1e-3, 1e-2, 1e-1, 1.0, 10.0] {
            if let Ok(d) = dw_solve(&s, rr) {
                let x = d.tex.triplet_masses();
                println!("    r {rr:>7.0e}: m {:.3e}  M' {:.3e}  x+ {:.3e}  x- {:.3e}  M_eff {:.3e}  M_G {:.3e}  tau(K nu) {:.3e}", d.tex.m_mix, d.tex.m_prime, x[0], x[1], d.m_eff, d.unif.m_g, tau_k_nu(r, d.m_eff).unwrap());
            }
        }
    }

    println!("\nT7 (B, the ratio that clears, lambda<45> = M_U, no gauge condition: M_eff = M_U/r, tau = tau(M_U)/r^2)");
    println!("  {:<15} {:>11} {:>10} {:>10} {:>10} {:>10}", "", "tau(M_U)", "r_SK", "r_HK 90%", "r_HK 3sig", "M' at r_SK");
    for (name, idx) in &reps {
        let r = &sv[*idx];
        let t0 = tau_k_nu(r, r.m_u).unwrap();
        let (a, b, c) = ((t0 / SK_K_NU).sqrt(), (t0 / HK_K_NU_90).sqrt(), (t0 / HK_K_NU_3SIGMA).sqrt());
        println!("  {:<15} {:>11.3e} {:>10.3e} {:>10.3e} {:>10.3e} {:>10.3e}", name, t0, a, b, c, a * r.m_u);
    }
    {
        let r = &sv[reps[0].1];
        let t0 = tau_k_nu(r, r.m_u).unwrap();
        let rsk = (t0 / SK_K_NU).sqrt();
        println!("  median survivor: r_SK {:.3e} in [5e-4, 2e-3]: {}; r_HK(90%) {:.3e} in [2e-4, 8e-4]: {}", rsk, rsk >= 5e-4 && rsk <= 2e-3, (t0 / HK_K_NU_90).sqrt(), { let q = (t0 / HK_K_NU_90).sqrt(); q >= 2e-4 && q <= 8e-4 });
    }

    println!("\nT8 (B joined to A): the threshold the rest of the SO(10) spectrum must supply to clear the limit");
    println!("  Delta K = (12/5)(1/2 pi) ln(M_eff,needed / M_HC(A)); Delta(1/alpha_3) = Delta K / 2; Delta alpha_s = alpha_s^2 Delta K / 2, in units of sigma = 0.0009");
    println!("  {:<15} {:>11} {:>11} {:>9} {:>10} {:>10} | Hyper-K 90%: {:>9} {:>10}", "", "M_needed SK", "M_HC(A)", "Delta K", "Delta a_s", "sigma", "Delta K", "sigma");
    let mut dk_med = 0.0;
    for (k, (name, idx)) in reps.iter().enumerate() {
        let r = &sv[*idx];
        let x = row_of(*idx);
        let need = m_hc_to_clear(r, SK_K_NU).unwrap();
        let dk = 12.0 / 5.0 / (2.0 * PI) * (need / x.m_hc).ln();
        let das = a0 * a0 * dk / 2.0;
        let need_hk = m_hc_to_clear(r, HK_K_NU_90).unwrap();
        let dk_hk = 12.0 / 5.0 / (2.0 * PI) * (need_hk / x.m_hc).ln();
        if k == 0 { dk_med = dk; }
        println!("  {:<15} {:>11.3e} {:>11.3e} {:>9.3} {:>10.4} {:>10.1} | {:>22.3} {:>10.1}", name, need, x.m_hc, dk, das, das / sig, dk_hk, a0 * a0 * dk_hk / 2.0 / sig);
    }
    println!("  median survivor Delta K = {:.3} in [2.8, 3.8]: {}; in sigma {:.1} in [18, 32]: {}", dk_med, dk_med >= 2.8 && dk_med <= 3.8, a0 * a0 * dk_med / 2.0 / sig, { let s = a0 * a0 * dk_med / 2.0 / sig; s >= 18.0 && s <= 32.0 });
    let dks: Vec<f64> = rows.iter().map(|x| 12.0 / 5.0 / (2.0 * PI) * (m_hc_to_clear(&sv[x.idx], SK_K_NU).unwrap() / x.m_hc).ln()).collect();
    println!("  Delta K over the survivors: {}", stats_f(&dks));

    // ---- the lifetime tables
    println!("\nTable A: tau(p -> K+ nu-bar) [yr] against M_HC (the controlling parameter), at the representatives; the arm-A solution marked");
    let grid = [1e15, 3e15, 1e16, 3e16, 1e17, 1e18, 1e19, 1e20];
    print!("  {:<15} {:>10}", "", "M_HC(A)");
    for g in grid { print!(" {:>9.0e}", g); }
    println!();
    for (name, idx) in &reps {
        let r = &sv[*idx];
        let x = row_of(*idx);
        print!("  {:<15} {:>10.2e}", name, tau_k_nu(r, x.m_hc).unwrap());
        for g in grid { print!(" {:>9.2e}", tau_k_nu(r, g).unwrap()); }
        println!();
    }
    println!("\nTable B: tau(p -> K+ nu-bar) [yr] against r = M'/(lambda<45>): (i) lambda<45> = M_U fixed, no gauge condition; (ii) lambda<45> solved so the couplings meet");
    let rg = [1e-4, 3e-4, 1e-3, 3e-3, 1e-2, 1e-1, 1.0, 10.0];
    print!("  {:<15} {:<6}", "", "");
    for g in rg { print!(" {:>9.0e}", g); }
    println!();
    for (name, idx) in &reps {
        let r = &sv[*idx];
        let s = setup_for(r);
        print!("  {:<15} {:<6}", name, "(i)");
        for g in rg { print!(" {:>9.2e}", tau_k_nu(r, r.m_u / g).unwrap()); }
        println!();
        print!("  {:<15} {:<6}", "", "(ii)");
        for g in rg {
            match dw_solve(&s, g) { Ok(d) => print!(" {:>9.2e}", tau_k_nu(r, d.m_eff).unwrap()), Err(_) => print!(" {:>9}", "-") }
        }
        println!();
    }

    // ---- arm C
    println!("\nTC1 (C, the frame's charge rules): which 16 bilinears each component of the 10 reads");
    let s16 = read::sixteen();
    let mut triplet_reads = 0;
    for c in read::ten() {
        let v = read::couplings(&c, &s16);
        let names: Vec<String> = v.iter().map(|p| format!("{} {}", s16[p.0].name, s16[p.1].name)).collect();
        if c.name == "T" || c.name == "Tbar" { triplet_reads += v.len(); }
        println!("  {:<5} (colour {:?}, weak {}, 6Y {:+}, 3(B-L) {:+}) reads {}: {}", c.name, c.colour, c.weak, c.y6, c.b3l, v.len(), names.join(", "));
    }
    println!("  H-C1 (the charge rules exclude the colour-triplet reads): {}", if triplet_reads == 0 { "HIT" } else { "MISS" });
    println!("\nTC2 (C, one coupling): 16 x 16 of SO(10) = {:?}  (dimension, multiplicity)", read::sixteen_squared());
}
