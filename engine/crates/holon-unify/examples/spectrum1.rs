//! SPECTRUM1: the scan of `conformance/unify/SPECTRUM1_STAKE.md` and the printed readings S1 to S7.
//! `cargo run --release -p holon-unify --example spectrum1`

use holon_unify::spectrum::*;

fn stats(mut v: Vec<f64>) -> String {
    if v.is_empty() { return "(none)".into(); }
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    format!("min {:10.1}  p10 {:10.1}  median {:10.1}  p90 {:10.1}  max {:10.1}", v[0], v[n / 10], v[n / 2], v[(9 * n) / 10], v[n - 1])
}
fn stats_e(mut v: Vec<f64>) -> String {
    if v.is_empty() { return "(none)".into(); }
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    format!("min {:.2e}  p10 {:.2e}  median {:.2e}  p90 {:.2e}  max {:.2e}", v[0], v[n / 10], v[n / 2], v[(9 * n) / 10], v[n - 1])
}

fn allowed_cut(r: &Record) -> bool {
    r.sp.gluino >= 2300.0 && r.sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min) >= 1850.0 && r.sp.stop[0] >= 1250.0
}

fn main() {
    let tb = 48.9;
    let o = Opts::standard();
    println!("SPECTRUM1 run: tan beta {tb}, two-loop gauge and Yukawa, one-loop soft terms, tree-level EWSB");
    let tab = UnifTable::build(tb).expect("unification table");
    let b1 = tab.boundary(1000.0);
    println!("boundary at m_S = 1 TeV (table): M_U = {:.4e} GeV, 1/alpha_U = {:.3}, y_U = {:.4}", b1.m_u, b1.inv[0], b1.y[0]);
    {
        let p = holon_unify::masses::Point::new(1000.0, tb);
        let g = holon_unify::masses::gut(&p).unwrap();
        let yu = holon_unify::masses::solve_yu(&p, &g).unwrap();
        println!("boundary at m_S = 1 TeV (exact):  M_U = {:.4e} GeV, 1/alpha_U = {:.3}, y_U = {:.4}", g.m_u, g.inv_u, yu);
    }

    // S1: the gaugino ratio at 1 TeV
    let sf = flow(&b1, &Soft { m_half: 1000.0, m0: 1000.0, a0: 0.0, mhu2: 1e6, mhd2: 1e6 }, &o, 1000.0).unwrap();
    println!("\nS1 gaugino ratio at Q = 1 TeV: M1 : M2 : M3 = 1 : {:.3} : {:.3}   (band M2/M1 in [1.80, 2.00], M3/M1 in [5.0, 5.8]); M3/M_1/2 = {:.3}",
        sf.m[1] / sf.m[0], sf.m[2] / sf.m[0], sf.m[2] / 1000.0);
    let s3 = flow(&b1, &Soft { m_half: 1000.0, m0: 1000.0, a0: 0.0, mhu2: 1e6, mhd2: 1e6 }, &o, 3000.0).unwrap();
    println!("   at Q = 3 TeV: 1 : {:.3} : {:.3}", s3.m[1] / s3.m[0], s3.m[2] / s3.m[0]);

    let grid = Grid::stake();
    println!("\ngrid: {} boundary points ({} M_1/2 x {} m_0 x {} A_0/m_0 x {} rho x {} Delta)", grid.len(), grid.m_half.len(), grid.m0.len(), grid.a.len(), grid.rho.len(), grid.delta.len());
    let out = scan(&grid, &tab, &o);
    println!("points {}; no EWSB (mu^2 <= 0) {}; tachyon {}; RG pole {}; EWSB ok {}", out.total, out.no_ewsb, out.tachyon, out.pole, out.ewsb_ok);
    println!("EWSB and T_SUSY in [522, 1724]: {}   (S4 fraction of EWSB points: {:.4})", out.ewsb_and_t, out.ewsb_and_t as f64 / out.ewsb_ok.max(1) as f64);
    println!("EWSB and Delta_b in [0.14, 0.26]: mu>0 {}, mu<0 {}", out.ewsb_and_db[0], out.ewsb_and_db[1]);
    println!("all three: mu>0 {}, mu<0 {}", out.all_three[0], out.all_three[1]);

    let sv = &out.survivors;
    let pos: Vec<&Record> = sv.iter().filter(|r| r.sign > 0.0).collect();
    println!("\nS2 survivors with mu<0: {}; with mu>0: {}", sv.len() - pos.len(), pos.len());
    println!("S3 survivors exist: {}", !sv.is_empty());
    if sv.is_empty() { return; }
    let col = |f: &dyn Fn(&Record) -> f64| -> Vec<f64> { sv.iter().map(|r| f(r)).collect() };

    println!("\nspectrum ranges over the {} survivors (GeV unless stated)", sv.len());
    println!("  M_1/2 (input)         {}", stats(col(&|r| r.soft.m_half)));
    println!("  m_0 (input)           {}", stats(col(&|r| r.soft.m0)));
    println!("  partner scale Q       {}", stats(col(&|r| r.sp.q)));
    println!("  M_U                   {}", stats_e(col(&|r| r.m_u)));
    println!("  T_SUSY                {}", stats(col(&|r| r.t_susy)));
    println!("  Delta_b               {}", stats(col(&|r| r.sp.delta_b * 1000.0)).replace("GeV", ""));
    println!("  gluino                {}", stats(col(&|r| r.sp.gluino)));
    println!("  M1                    {}", stats(col(&|r| r.sp.state.m[0])));
    println!("  M2                    {}", stats(col(&|r| r.sp.state.m[1])));
    println!("  u_L (1st/2nd family)  {}", stats(col(&|r| r.sp.squark1[0])));
    println!("  d_R (1st/2nd family)  {}", stats(col(&|r| r.sp.squark1[3])));
    println!("  stop_1                {}", stats(col(&|r| r.sp.stop[0])));
    println!("  stop_2                {}", stats(col(&|r| r.sp.stop[1])));
    println!("  sbottom_1             {}", stats(col(&|r| r.sp.sbottom[0])));
    println!("  stau_1                {}", stats(col(&|r| r.sp.stau[0])));
    println!("  stau_2                {}", stats(col(&|r| r.sp.stau[1])));
    println!("  e_L (1st/2nd family)  {}", stats(col(&|r| r.sp.slepton1[0])));
    println!("  nu_tau                {}", stats(col(&|r| r.sp.snu_tau)));
    println!("  chi0_1                {}", stats(col(&|r| r.sp.chi0[0])));
    println!("  chi0_2                {}", stats(col(&|r| r.sp.chi0[1])));
    println!("  chi0_3                {}", stats(col(&|r| r.sp.chi0[2])));
    println!("  chi0_4                {}", stats(col(&|r| r.sp.chi0[3])));
    println!("  chi+_1                {}", stats(col(&|r| r.sp.chi_pm[0])));
    println!("  chi+_2                {}", stats(col(&|r| r.sp.chi_pm[1])));
    println!("  |mu|                  {}", stats(col(&|r| r.sp.mu.abs())));
    println!("  m_A                   {}", stats(col(&|r| r.sp.m_a)));
    println!("  m_H (heavy CP-even)   {}", stats(col(&|r| r.sp.m_hh)));
    println!("  m_H+                  {}", stats(col(&|r| r.sp.m_hpm)));
    println!("  m_h (tree level)      {}", stats(col(&|r| r.sp.m_h)));
    println!("  A_t(Q)                {}", stats(col(&|r| r.sp.state.a[0])));
    println!("  (Delta_b row is x1000)");

    // grid-edge shares and the mu < 0 survivors
    let edge_h = sv.iter().filter(|r| r.soft.m_half >= 3999.0).count();
    let edge_0 = sv.iter().filter(|r| r.soft.m0 >= 19999.0).count();
    let edge_lo = sv.iter().filter(|r| r.soft.m_half <= 251.0).count();
    println!("\ngrid edges: survivors at the upper M_1/2 = 4000: {edge_h}; at the upper m_0 = 20000: {edge_0}; at the lower M_1/2 = 250: {edge_lo}");
    let core = sv.iter().filter(|r| r.t_susy >= 574.2 && r.t_susy <= 1566.4 && r.sp.delta_b >= 0.154 && r.sp.delta_b <= 0.234).count();
    println!("core (T_SUSY and Delta_b each 10 percent inside their edges): {core} of {}", sv.len());
    for r in sv.iter().filter(|r| r.sign < 0.0) {
        println!("mu<0 survivor: M_1/2 {:.0} m_0 {:.0} a {:+.0} Delta_b {:+.3} mu {:.0} A_t {:.0} gluino {:.0} stop1 {:.0} T {:.0}",
            r.soft.m_half, r.soft.m0, r.soft.a0 / r.soft.m0, r.sp.delta_b, r.sp.mu, r.sp.state.a[0], r.sp.gluino, r.sp.stop[0], r.t_susy);
    }

    // S5
    let mut lsp = [0usize; 9];
    for r in sv { lsp[match r.sp.lsp { Lsp::Neutralino => 0, Lsp::Chargino => 1, Lsp::Stau => 2, Lsp::Sneutrino => 3, Lsp::Slepton => 4, Lsp::Squark => 5, Lsp::Stop => 6, Lsp::Sbottom => 7, Lsp::Gluino => 8 }] += 1; }
    println!("\nS5 lightest partner: neutralino {}, chargino {}, stau {}, sneutrino {}, slepton {}, squark {}, stop {}, sbottom {}, gluino {}", lsp[0], lsp[1], lsp[2], lsp[3], lsp[4], lsp[5], lsp[6], lsp[7], lsp[8]);
    let bino: Vec<f64> = sv.iter().map(|r| r.sp.chi0_1[0]).collect();
    let wino: Vec<f64> = sv.iter().map(|r| r.sp.chi0_1[1]).collect();
    let hino: Vec<f64> = sv.iter().map(|r| r.sp.chi0_1[2] + r.sp.chi0_1[3]).collect();
    let mn = |v: &Vec<f64>| v.iter().cloned().fold(f64::INFINITY, f64::min);
    let mx = |v: &Vec<f64>| v.iter().cloned().fold(0.0, f64::max);
    println!("   lightest neutralino composition: bino fraction min {:.4} (max {:.4}); wino max {:.4}; higgsino max {:.4}", mn(&bino), mx(&bino), mx(&wino), mx(&hino));
    println!("   survivors with bino fraction < 0.95: {}", bino.iter().filter(|x| **x < 0.95).count());
    let nlsp = |f: &dyn Fn(&Record) -> bool| sv.iter().filter(|r| f(r)).count();
    let stau_lsp = |r: &Record| r.sp.lsp == Lsp::Stau;
    println!("   stau lightest: {} of {} ({:.1} %); among them M_1/2 min {:.0}, m_0 max {:.0}; stau mass range {:.0} to {:.0}, chi01 range {:.0} to {:.0}",
        nlsp(&stau_lsp), sv.len(), 100.0 * nlsp(&stau_lsp) as f64 / sv.len() as f64,
        sv.iter().filter(|r| stau_lsp(r)).map(|r| r.soft.m_half).fold(f64::INFINITY, f64::min),
        sv.iter().filter(|r| stau_lsp(r)).map(|r| r.soft.m0).fold(0.0, f64::max),
        sv.iter().filter(|r| stau_lsp(r)).map(|r| r.sp.stau[0]).fold(f64::INFINITY, f64::min),
        sv.iter().filter(|r| stau_lsp(r)).map(|r| r.sp.stau[0]).fold(0.0, f64::max),
        sv.iter().filter(|r| stau_lsp(r)).map(|r| r.sp.chi0[0]).fold(f64::INFINITY, f64::min),
        sv.iter().filter(|r| stau_lsp(r)).map(|r| r.sp.chi0[0]).fold(0.0, f64::max));
    {
        let nl: Vec<&Record> = sv.iter().filter(|r| r.sp.lsp == Lsp::Neutralino).collect();
        let g = |f: &dyn Fn(&&Record) -> f64| -> Vec<f64> { nl.iter().map(|r| f(r)).collect() };
        println!("   neutralino-lightest survivors ({}): chi0_1 {}", nl.len(), stats(g(&|r| r.sp.chi0[0])));
        println!("     gluino {}", stats(g(&|r| r.sp.gluino)));
        println!("     stau_1 {}", stats(g(&|r| r.sp.stau[0])));
        println!("     LHC-allowed among them: {}", nl.iter().filter(|r| allowed_cut(r)).count());
        let st: Vec<&Record> = sv.iter().filter(|r| stau_lsp(r)).collect();
        println!("   stau-lightest survivors LHC-allowed: {}", st.iter().filter(|r| allowed_cut(r)).count());
    }
    // the lightest partner among all partners compared with the neutralino
    let ratio: Vec<f64> = sv.iter().map(|r| r.sp.stau[0] / r.sp.chi0[0]).collect();
    println!("   m_stau1 / m_chi01: min {:.3}", mn(&ratio));

    // S6
    let allowed = |r: &Record| allowed_cut(r);
    let ok: Vec<&Record> = sv.iter().filter(|r| allowed(r)).collect();
    println!("\nS6 LHC cut (gluino >= 2300, 1st/2nd squarks >= 1850, stop1 >= 1250): {} of {} survivors pass", ok.len(), sv.len());
    let gmin = sv.iter().map(|r| r.sp.gluino).fold(f64::INFINITY, f64::min);
    let gmax = sv.iter().map(|r| r.sp.gluino).fold(0.0, f64::max);
    println!("   gluino over survivors: min {gmin:.0}, max {gmax:.0}; survivors with gluino < 2300: {}; gluino >= 2300: {}",
        sv.iter().filter(|r| r.sp.gluino < 2300.0).count(), sv.iter().filter(|r| r.sp.gluino >= 2300.0).count());
    let q = |f: &dyn Fn(&Record) -> bool| sv.iter().filter(|r| f(r)).count();
    println!("   first/second squarks < 1850: {}; stop1 < 1250: {}", q(&|r| r.sp.squark1.iter().cloned().fold(f64::INFINITY, f64::min) < 1850.0), q(&|r| r.sp.stop[0] < 1250.0));
    if !ok.is_empty() {
        let o2 = |f: &dyn Fn(&&Record) -> f64| -> Vec<f64> { ok.iter().map(|r| f(r)).collect() };
        println!("   LHC-allowed survivors ({}):", ok.len());
        println!("     gluino     {}", stats(o2(&|r| r.sp.gluino)));
        println!("     u_L        {}", stats(o2(&|r| r.sp.squark1[0])));
        println!("     stop_1     {}", stats(o2(&|r| r.sp.stop[0])));
        println!("     stau_1     {}", stats(o2(&|r| r.sp.stau[0])));
        println!("     chi0_1     {}", stats(o2(&|r| r.sp.chi0[0])));
        println!("     chi+_1     {}", stats(o2(&|r| r.sp.chi_pm[0])));
        println!("     |mu|       {}", stats(o2(&|r| r.sp.mu.abs())));
        println!("     m_A        {}", stats(o2(&|r| r.sp.m_a)));
        println!("     T_SUSY     {}", stats(o2(&|r| r.t_susy)));
        println!("     tau(K nu)  {}", stats_e(ok.iter().map(|r| r.tau_k_nu).collect()));
    } else {
        let best = sv.iter().max_by(|a, b| a.sp.gluino.partial_cmp(&b.sp.gluino).unwrap()).unwrap();
        println!("   no survivor passes; largest gluino {:.0}: u_L {:.0}, stop1 {:.0}", best.sp.gluino, best.sp.squark1[0], best.sp.stop[0]);
    }

    // S7
    let tau: Vec<f64> = sv.iter().map(|r| r.tau_k_nu).collect();
    let tauhi: Vec<f64> = sv.iter().map(|r| r.tau_k_nu_w_hi).collect();
    println!("\nS7 tau(p -> K+ nu-bar), M_HC = M_U, W = 0.049 GeV^2: {}", stats_e(tau.clone()));
    println!("   with W = 0.139 GeV^2:                           {}", stats_e(tauhi.clone()));
    let lim = 5.9e33;
    println!("   survivors below 5.9e33 yr: W=0.049: {} of {}; W=0.139: {}; with y_t^2 y_tau y_s halved (x4): {}",
        tau.iter().filter(|t| **t < lim).count(), tau.len(), tauhi.iter().filter(|t| **t < lim).count(), tau.iter().filter(|t| **t * 4.0 < lim).count());
    let mut ts = tau.clone();
    ts.sort_by(|a, b| a.partial_cmp(b).unwrap());
    println!("   median {:.3e} yr (band [1e24, 1e31])", ts[ts.len() / 2]);

    // a few explicit survivors
    println!("\nsample survivors (mu>0): M_1/2, m_0, a, rho, Delta | gluino, u_L, stop1, stau1, chi01, |mu|, m_A, Delta_b, T_SUSY, tau_p");
    for r in pos.iter().step_by((pos.len() / 12).max(1)).take(12) {
        let d = r.soft.mhd2 - r.soft.mhu2;
        let rho2 = 0.5 * (r.soft.mhd2 + r.soft.mhu2) / (r.soft.m0 * r.soft.m0);
        println!("  {:6.0} {:7.0} {:+.0} {:.2} {:.2} | {:6.0} {:6.0} {:6.0} {:6.0} {:6.0} {:6.0} {:6.0} {:+.3} {:6.0} {:.2e}",
            r.soft.m_half, r.soft.m0, r.soft.a0 / r.soft.m0, rho2.sqrt(), d / (r.soft.m0 * r.soft.m0), r.sp.gluino, r.sp.squark1[0], r.sp.stop[0], r.sp.stau[0], r.sp.chi0[0], r.sp.mu.abs(), r.sp.m_a, r.sp.delta_b, r.t_susy, r.tau_k_nu);
    }
}
