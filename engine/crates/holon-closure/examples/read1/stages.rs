//! The reads: Part A, CAL-1, C1 to C5, the third (the cheap run), the C1P windows, the dose line and the lines DEC-RULE, DEC-DOSE, DIL (the full run).
//! One `BRANCH <line>: <branch>` per staked line, with its numbers beside it; a block VALUES at the end of `full`.
use crate::gates::{self, bars, lattice_thirds, orbit_groups};
use crate::Ctx;
use holon_closure::drift::{self, cmul, cnorm2, Rng, C};
use holon_closure::held_charge;
use holon_closure::held_reads::*;
use holon_closure::read::*;
use std::f64::consts::PI;

fn fnum(x: Option<f64>) -> String {
    match x {
        Some(v) => format!("{:.6e}", v),
        None => "undefined".to_string(),
    }
}
fn nums_line(label: &str, n: &Numbers) {
    let sc = score(n, &BARS, Plant::NONE);
    println!("NUMBERS {}: rho {} S {} gamma {} Q {} R6 {}; passes {:?}; reads {}", label, fnum(n.rho), fnum(n.s), fnum(n.gamma), fnum(n.q), fnum(n.r6), sc, n.reads);
}
fn norm_c(z: C) -> f64 {
    cnorm2(z).sqrt()
}
fn ln2() -> f64 {
    std::f64::consts::LN_2
}

pub fn run(ctx: &Ctx, cmd: &str) -> i32 {
    match cmd {
        "parta" => parta(ctx),
        "cal" => cal(ctx),
        "c1" => c1(ctx),
        "c2" => c2(ctx),
        "c3" => c3(ctx),
        "c4" => c4(ctx),
        "c5" => c5(ctx),
        "third" => third(ctx),
        "cheap" => {
            parta(ctx);
            cal(ctx);
            c1(ctx);
            c2(ctx);
            c3(ctx);
            c5(ctx);
            third(ctx);
            c4(ctx);
        }
        "full" => full(ctx),
        _ => return 2,
    }
    0
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// Part A
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn parta(ctx: &Ctx) {
    let a = gates::part_a(ctx);
    let w = equal_w(ctx.parts.len());
    println!("=== PARTA (stake section 7), {} partners, equal weights", ctx.parts.len());
    println!("PARTA Mean(k.v) {:.6} (banked -0.151150), sd {:.6} (0.666237), Var {:.6} (0.443872), 18 Var {:.5} (7.98968), 6 Mean {:.6} (-0.906900)", a.mean, a.sd, a.var, 18.0 * a.var, 6.0 * a.mean);
    println!("PARTA g* exact (phase-only, N_eff = 1, to -ln e = 0.02) {} (banked 0.049917); second order {:.6}", fnum(a.gstar), (TARGET_NLNE / (18.0 * a.var)).sqrt());
    for gg in [0.003, 0.007, 0.0345, 0.0371, 0.0405, 0.0499] {
        let z = phase_only_z(&ctx.parts, &w, gg, 1.0);
        let wz = weights_zero_mean(&ctx.parts);
        let zs = phase_only_z(&ctx.parts, &wz, gg, 1.0);
        println!("PARTA C1F phase-only g {}: -ln e {:.5e} rho {:.5e}; C1Fs: -ln e {:.5e} rho {:.4e}", gg, -e_rho(z).0.ln(), e_rho(z).1, -e_rho(zs).0.ln(), e_rho(zs).1);
    }
    for gg in [0.003, 0.007] {
        let z3 = phase_only_z(&ctx.parts, &w, gg, n_eff(3, RAMP_TAU, Plant::NONE));
        let z5 = phase_only_z(&ctx.parts, &w, gg, n_eff(5, RAMP_TAU, Plant::NONE));
        println!("PARTA C1P phase-only g {} N = 3, 5: -ln e {:.5e}, {:.5e}; rho {:.5}, {:.5}; ratio {:.4}; gamma in N_eff {:.4}", gg, -e_rho(z3).0.ln(), -e_rho(z5).0.ln(), e_rho(z3).1, e_rho(z5).1, e_rho(z5).0.ln() / e_rho(z3).0.ln(), gamma_between(-e_rho(z3).0.ln(), 11.5, -e_rho(z5).0.ln(), 13.5));
    }
    println!("PARTA C2 gamma medians (eps 0.0125, 0.025, 0.05) {:.4}, {:.4}, {:.4} (banked -1.99, -1.98, -1.98); Q {:.5}, {:.5}, {:.5} (1.2046, 1.2014, 1.1937)", a.gamma_med[0], a.gamma_med[1], a.gamma_med[2], a.q_c2[0], a.q_c2[1], a.q_c2[2]);
    println!("PARTA C3 returning fraction {:.6} (0.047363); omega(0), omega''(0) at a = 0.9: {:.6}, {:.6} (0.451027, 2.064742); at a = 0.8: {:?}; at a = 0.6: {:?}", a.frac_c3, a.om0, a.om2, omega_stake(0.8), omega_stake(0.6));
    for e in [(-0.02f64).exp(), (-0.005859f64).exp(), (-(2.0f64 + 1.0 / 512.0)).exp(), 0.98233] {
        let mu = mu_of_e(e);
        println!("PARTA lock family e {:.6}: mu {:.6} share {:.6} ({:.4} ln 2); 2 mu^6 {:.4e}", e, mu, lock_share_closed(mu), lock_share_closed(mu) / ln2(), 2.0 * mu.powi(6));
    }
    for x in [0.0409, 0.25, 0.5] {
        println!("PARTA T-b share h_b({}) = {:.6} (banked 0.170794, 0.562335, ln 2)", x, h_b(x, Plant::NONE));
    }
    let wb = bisect(&|x| h_b(x, Plant::NONE), 0.019735, 1e-9, 0.5);
    println!("PARTA w with h_b(w) = 0.019735: {:.6} (0.00288); C5b one-beat 1 - e at that w {:.4e} (1.44e-3); matched w phase-only {:.6} (0.0409)", wb, 1.0 - c5b_matched_e(wb, 1), c5b_matched_w());
    print!("PARTA C5b phase-only e(N), N = 1..6:");
    for n in 1..=6 {
        print!(" {:.4}", c5b_matched_e(0.5, n));
    }
    println!(" (0.8660, 0.5, 0, 0.5, 0.8660, 1); -ln e(1) {:.6} (0.143841)", -c5b_matched_e(0.5, 1).ln());
}

/// `x` in `[lo, hi]` with `f(x) = target` for increasing `f` (bisection).
fn bisect(f: &dyn Fn(f64) -> f64, target: f64, lo: f64, hi: f64) -> f64 {
    let (mut a, mut b) = (lo, hi);
    for _ in 0..200 {
        let m = 0.5 * (a + b);
        if f(m) < target {
            a = m;
        } else {
            b = m;
        }
    }
    0.5 * (a + b)
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// CAL-1
// ---------------------------------------------------------------------------------------------------------------------------------------------------

pub struct CalOut {
    pub reads: usize,
    pub sigma_rho: f64,
    pub sigma_s: f64,
    pub rho_recovered_err: f64,
    pub s_recovered_err: f64,
    pub b3: f64,
    pub rows: Vec<String>,
}

/// CAL-1: the thirds `F(5)`, `F(10)` on the banked `E` with a planted `rho` and a planted place law `S`, through `p_modes_read`. Plant 54: `rho` not applied.
pub fn cal_numbers(ctx: &Ctx, pl: Plant) -> CalOut {
    let ks = held_charge::half_modes();
    let base = lattice_thirds(ctx, &ks, &|_, _, _| 1.0, None, 0);
    let mut reads = ks.len();
    let mut rows = Vec::new();
    let (mut sigma_rho, mut sigma_s) = (0.0f64, 0.0f64);
    let mut rho_err = 0.0f64;
    let mut s_err = 0.0f64;
    let n = chi_axis();
    for rho in [1e-6, 1e-5, 1e-4, 1e-3] {
        let rf = move |_: usize, _: usize, _: f64| rho;
        let t = if pl.is(54) { lattice_thirds(ctx, &ks, &|_, _, _| 1.0, None, 0) } else { lattice_thirds(ctx, &ks, &|_, _, _| 1.0, Some(&rf), 0) };
        reads += ks.len();
        let d5 = t.f5 - base.f5;
        let d10 = t.f10 - base.f10;
        rows.push(format!("CAL rho {:.0e}: dF(5) {:+.4e} dF(10) {:+.4e}; dF/drho {:.4e}, {:.4e}", rho, d5, d10, d5.abs() / rho, d10.abs() / rho));
        sigma_rho = sigma_rho.max(d5.abs().max(d10.abs()) / rho);
        // the instrument's rho routine on the channel
        let m = channel(&Read { e: (-HREAD).exp(), rho, n }, Plant::NONE);
        rho_err = rho_err.max((rho_e_of_matrix(&m, n).1 - rho).abs());
    }
    for sp in [1e-4, 1e-3, 1e-2] {
        let sf = move |_: usize, _: usize, p: f64| 1.0 + sp * p.min(14.0) / 14.0;
        let t = lattice_thirds(ctx, &ks, &sf, None, 0);
        reads += ks.len();
        let d5 = t.f5 - base.f5;
        let d10 = t.f10 - base.f10;
        rows.push(format!("CAL S {:.0e}: dF(5) {:+.4e} dF(10) {:+.4e}; dF/dS {:.4e}, {:.4e}", sp, d5, d10, d5.abs() / sp, d10.abs() / sp));
        sigma_s = sigma_s.max(d5.abs().max(d10.abs()) / sp);
        let e: Vec<f64> = (0..=14).map(|p| (-HREAD * sf(0, 0, p as f64)).exp()).collect();
        s_err = s_err.max((s_of_places(&e) - sp).abs());
    }
    let b3 = (10.0 * base.rem).max(2e-6);
    CalOut { reads, sigma_rho, sigma_s, rho_recovered_err: rho_err, s_recovered_err: s_err, b3, rows }
}

fn cal(ctx: &Ctx) {
    println!("=== CAL-1 (effect thresholds are printed before any rule is scored; they enter no bar of DEC-RULE)");
    let c = cal_numbers(ctx, Plant::NONE);
    for r in &c.rows {
        println!("{}", r);
    }
    println!("CAL sigma_rho {:.5e}, sigma_S {:.5e}; B3 = max(2e-6, 10 rem) = {:.3e}; effect thresholds B3/sigma_rho {:.3e} (rho), B3/sigma_S {:.3e} (S)", c.sigma_rho, c.sigma_s, c.b3, c.b3 / c.sigma_rho, c.b3 / c.sigma_s);
    println!("CAL planted rho and S recovered by the instrument routines to {:.1e}, {:.1e}", c.rho_recovered_err, c.s_recovered_err);
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// C1
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn a_mean(ctx: &Ctx, g: f64, places: &[f64]) -> f64 {
    let mut s = 0.0;
    let mut n = 0.0;
    for p in &ctx.parts {
        for &pl in places {
            s += branch_overlap(p.k, g, pl, Plant::NONE);
            n += 1.0;
        }
    }
    s / n
}

fn c1(ctx: &Ctx) {
    println!("=== C1 VERTEX, {} partners", ctx.parts.len());
    let gm = c1_matched(&ctx.parts, C1Var::F, 1, Plant::NONE, ctx.th);
    println!("C1 g_m (C1F, root of -ln e = 0.02 including a(g)) {}", fnum(gm));
    for var in [C1Var::F, C1Var::Fs, C1Var::Fz] {
        let m = c1_matched(&ctx.parts, var, 1, Plant::NONE, ctx.th);
        let mut pts: Vec<(String, f64)> = vec![("0.003".into(), 0.003), ("0.007".into(), 0.007)];
        if let Some(x) = m {
            pts.push(("g_m".into(), x));
        }
        for (lab, g) in pts {
            let n = c1_numbers(&ctx.parts, var, g, Plant::NONE, ctx.th);
            nums_line(&format!("{} g {} ({:.6})", var.name(), lab, g), &n);
        }
    }
    // TILT, PC-1: a(g, k, p)/g^2 at the places 1, 8, 15, g in {0.003, 0.007}
    let mut cas = Vec::new();
    for g in [0.003, 0.007] {
        let a = a_mean(ctx, g, &[1.0, 8.0, 15.0]);
        cas.push(a / (g * g));
        println!("TILT a(g, k, p) mean over the partners and places 1, 8, 15 at g {}: {:.6e}; c_a = a/g^2 = {:.4}", g, a, a / (g * g));
    }
    // a per pattern at g = 0.003 (place 0): printed for the 84
    for (i, p) in ctx.parts.iter().enumerate() {
        println!("TILT pattern {} m32 {:?} period {} a(0.003, k, 0) {:.6e} a(0.007, k, 0) {:.6e}", i, p.m32, p.period, branch_overlap(p.k, 0.003, 0.0, Plant::NONE), branch_overlap(p.k, 0.007, 0.0, Plant::NONE));
    }
    let ca = cas.iter().cloned().fold(0.0, f64::max);
    let ca_lo = cas.iter().cloned().fold(f64::MAX, f64::min);
    let in_ca = ca_lo >= 4.5 && ca <= 8.5;
    let gm_ok = gm.map_or(false, |x| (0.0345..=0.0405).contains(&x));
    let br = if in_ca && gm_ok {
        "TILT-MET"
    } else if ca_lo < 4.5 && !(ca > 8.5) {
        "TILT-LOW"
    } else if ca > 8.5 && !(ca_lo < 4.5) {
        "TILT-HIGH"
    } else if in_ca {
        "TILT-GM"
    } else {
        "TILT-LOW"
    };
    println!("BRANCH TILT: {} (c_a {:.4} to {:.4}, window [4.5, 8.5]; g_m {}, window [0.0345, 0.0405])", br, ca_lo, ca, fnum(gm));
    // S, PC-2: at g_m for C1F over places 1..14 (all 14), per partner
    if let Some(g) = gm {
        let w = equal_w(ctx.parts.len());
        let es: Vec<f64> = (0..=14).map(|p| e_rho(c1f_total(&ctx.parts, &w, g, 1, p as f64, Plant::NONE, ctx.th)).0).collect();
        let s_ens = s_of_places(&es);
        let mut s_max = 0.0f64;
        let mut s_min = f64::MAX;
        for p in &ctx.parts {
            let e: Vec<f64> = (0..=14).map(|pl| norm_c(imprint_z(p.k, g, ALL_AXES, 1, 0, pl as f64, Plant::NONE))).collect();
            let s = s_of_places(&e);
            s_max = s_max.max(s);
            s_min = s_min.min(s);
        }
        println!("S C1F at g_m: ensemble S {:.4e}; per partner largest {:.4e}, smallest {:.4e}", s_ens, s_max, s_min);
        let br = if s_ens < 1e-6 {
            "S-ZERO"
        } else if s_ens < 1e-3 {
            "S-SMALL"
        } else if s_ens <= 0.52 {
            "S-MET"
        } else {
            "S-LARGE"
        };
        println!("BRANCH S: {} (PC-2's S(C1F, g_m) = {:.4e}; per-partner largest {:.4e} for the 'at least one of the 84' form)", br, s_ens, s_max);
    } else {
        println!("BRANCH S: S-ZERO (no matched scale was found: S undefined, recorded as the first branch for want of a number)");
    }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// C2, C3
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn c2(ctx: &Ctx) {
    let pairs = c2_pairs(&ctx.all);
    println!("=== C2 BAND, {} (pattern, axis) pairs", pairs.len());
    let n = c2_numbers(&pairs, ctx.th);
    nums_line("C2 eps 0.05", &n);
    let a = gates::part_a(ctx);
    println!("C2 reprint: gamma medians {:.4}, {:.4}, {:.4}; Q {:.5}, {:.5}, {:.5}", a.gamma_med[0], a.gamma_med[1], a.gamma_med[2], a.q_c2[0], a.q_c2[1], a.q_c2[2]);
    for eps in [0.0125, 0.025, 0.05] {
        let (qm, qmed) = c2_q(&pairs, eps, ctx.th);
        println!("C2 eps {}: Q (mean ratio) {:.5}, median ratio {:.5}", eps, qm, qmed);
    }
    // the matched eps: the largest sudden R equals 0.0198013
    let mx = |eps: f64| pairs.iter().map(|p| band_read(p.k, p.axis, eps, 0, 0.0, Plant::NONE)).fold(0.0, f64::max);
    println!("C2 matched eps (largest sudden R = 0.0198013) {} (stake 0.05293)", fnum(first_root(&mx, 1.0 - (-HREAD).exp(), 1e-3, 0.5)));
    let s = n.s.unwrap_or(0.0);
    println!("PC-4 S(C2) over the pairs at eps = 0.05: {:.4e}: {}", s, if s > 1e-3 { "holds" } else { "does not hold" });
    let br = if s > 1e-3 { "B-S" } else { "B-NOS" };
    println!("BRANCH B: {} (PC-4: S = {:.4e} against 1e-3 over {} pairs)", br, s, pairs.len());
}

fn c3(ctx: &Ctx) {
    println!("=== C3 RETURN");
    let (c, m, by) = returning_census(32, Plant::NONE);
    println!("C3 returning modes on the 32-lattice {} of {} = {:.6}; by period 1,2,3,4,6,8,16,32: {:?}", c, m, c as f64 / m as f64, by);
    println!("C3 sigma-closed {}", returning_sigma_closed(32));
    let (c16, m16) = returning_fraction_half16();
    println!("C3 returning fraction of the half-offset 16-lattice under beat P: {} of {} = {:.6}", c16, m16, c16 as f64 / m16 as f64);
    nums_line("C3", &c3_numbers(&ctx.parts, Plant::NONE));
    println!("BRANCH R: R-ID (the gate G-C3 holds: Q = 2, {} of {} = {:.6}, sigma-closed)", c, m, c as f64 / m as f64);
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// C4
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn c4(_ctx: &Ctx) {
    println!("=== C4 COIN, state (1, i)/sqrt2, t < 300");
    let st = [(1.0 / 2f64.sqrt(), 0.0), (0.0, 1.0 / 2f64.sqrt())];
    for a in [0.8, 0.6] {
        let (w0, w2) = omega_stake(a);
        let (m0, _) = band_weight_m(a, st, stake_k_to_engine(0.0));
        let (mp, _) = band_weight_m(a, st, stake_k_to_engine(PI));
        println!("C4 a {}: omega(0) {:.6} omega''(0) {:.6}; |m(0)| {:.3e} |m(pi)| {:.3e} (closed form from the 2x2 band projectors at the stake's k = 0, pi, the engine's pi/2, 3 pi/2)", a, w0, w2, norm_c(m0), norm_c(mp));
        let series = coin_chirality(a, st, 300, Plant::NONE);
        let (a32, a64, a128) = (coin_a(&series, 32), coin_a(&series, 64), coin_a(&series, 128));
        let s = -(a128 / a32).ln() / 4f64.ln();
        println!("C4 a {}: A(32) {:.6e} A(64) {:.6e} A(128) {:.6e}; A(128)/A(32) {:.5}; A(128)/A(64) {:.5}; exponent s {:.4}", a, a32, a64, a128, a128 / a32, a128 / a64, s);
        let back = (33..=150).find(|&t| coin_a(&series, t) > 0.5 * a32);
        println!("C4 a {}: first frame after t = 32 at which A(t) exceeds half of A(32): {}", a, back.map_or("none up to 150".to_string(), |t| t.to_string()));
        let pc6 = (0.10..=0.15).contains(&(a128 / a32)) && (0.30..=0.43).contains(&(a128 / a64));
        println!("PC-6 a {}: {}", a, if pc6 { "holds" } else { "does not hold" });
        let br = if s < 0.35 {
            "K-FLAT"
        } else if s <= 0.65 {
            "K-ROOT"
        } else if s < 1.35 {
            "K-MID"
        } else if s <= 1.65 {
            "K-THREEHALF"
        } else {
            "K-STEEP"
        };
        println!("BRANCH K[a={}]: {} (s = {:.4}; A(128)/A(32) = {:.5})", a, br, s, a128 / a32);
    }
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// C5b
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn c5(ctx: &Ctx) {
    let n = ctx.parts.len();
    println!("=== C5b INTERFERENCE, {} partners, aligned preparation, N = 0..8", n);
    let nums = c5b_numbers(&ctx.parts, Plant::NONE, ctx.th);
    nums_line("C5b (|c_AB| profile)", &nums);
    let mut zs_v = Vec::new();
    let mut zo_v = Vec::new();
    let mut e0 = Vec::new();
    let mut e3 = Vec::new();
    let mut ratio3 = 0usize;
    let mut r6w = 0.0f64;
    for a in 0..n {
        let (zs, zo) = class_sums(&ctx.parts, a, 0.0, Plant::NONE);
        zs_v.push(zs);
        zo_v.push(zo);
        let z: Vec<C> = (0..=14).map(|k| pair_z(&ctx.parts, a, k, 0.0, &Prep::Aligned, Plant::NONE)).collect();
        e0.push(norm_c(z[0]));
        e3.push(norm_c(z[3]));
        if 1.0 - norm_c(z[3]) / norm_c(z[0]) >= 0.667 {
            ratio3 += 1;
        }
        r6w = r6w.max(r6_of(&|k| norm_c(z[k]), Plant::NONE).1);
    }
    let rng = |v: &[f64]| (v.iter().cloned().fold(f64::MAX, f64::min), v.iter().cloned().fold(f64::MIN, f64::max), drift::median(v));
    for (name, v) in [("z_s", &zs_v), ("z_o", &zo_v), ("e(0)", &e0), ("e(3)", &e3)] {
        let (lo, hi, med) = rng(v);
        println!("C5 {}: median {:.5} range [{:.5}, {:.5}]", name, med, lo, hi);
    }
    println!("C5 w that gives 1 - e(1) = 0.0198013 in the phase-only model: {:.6} (0.0409)", c5b_matched_w());
    println!("C5 Rec6 worst over the {} A (aligned): {:.3e}", n, r6w);
    // random phases: 100 draws
    let mut rng_ = Rng(1005);
    let draws: Vec<Vec<f64>> = (0..100).map(|_| (0..n).map(|_| 2.0 * PI * rng_.next()).collect()).collect();
    let mut ratios = Vec::new();
    for a in 0..n {
        let mut s = 0.0;
        for d in &draws {
            s += norm_c(pair_z(&ctx.parts, a, 0, 0.0, &Prep::Random(d), Plant::NONE));
        }
        ratios.push(s / 100.0 / e0[a]);
    }
    let med_ratio = drift::median(&ratios);
    let need = (70.0 * n as f64 / 84.0).ceil() as usize;
    let pc8a = ratio3 >= need;
    let pc8b = (0.08..=0.20).contains(&med_ratio);
    println!("PC-8 first half: 1 - e(3)/e(0) >= 0.667 for {} of {} (need {}): {}; second half: median over patterns of the mean random/aligned e(0) {:.5} in [0.08, 0.20]: {}", ratio3, n, need, if pc8a { "holds" } else { "fails" }, med_ratio, if pc8b { "holds" } else { "fails" });
    let s = nums.s.unwrap_or(0.0);
    println!("PC-5 S(C5b) at N = 6: {:.4e}: {}", s, if s > 1e-3 { "holds" } else { "does not hold" });
    // REC against C1
    let g = 0.007;
    let c1p = c1_numbers(&ctx.parts, C1Var::P, c1_matched(&ctx.parts, C1Var::P, 3, Plant::NONE, ctx.th).unwrap_or(g), Plant::NONE, ctx.th);
    let c1f = c1_numbers(&ctx.parts, C1Var::F, c1_matched(&ctx.parts, C1Var::F, 1, Plant::NONE, ctx.th).unwrap_or(g), Plant::NONE, ctx.th);
    let r6_c5 = nums.r6.unwrap_or(f64::NAN);
    let r6_p = c1p.r6.unwrap_or(f64::NAN);
    let r6_f = c1f.r6.unwrap_or(f64::NAN);
    let c5_zero = r6_c5.abs() <= 1e-10;
    let br = if c5_zero && r6_p.abs() > 1e-6 && (r6_f - 1.0).abs() <= 1e-6 {
        "REC-SEP"
    } else if r6_p.abs() < 1e-6 {
        "REC-SAME"
    } else {
        "REC-OTHER"
    };
    println!("BRANCH REC: {} (R6: C5b {:.3e}, C1P {:.4e}, C1F {:.6})", br, r6_c5, r6_p, r6_f);
    println!("BRANCH SIZE: {} (PC-8: first half {}, second half {})", if pc8a && pc8b { "SIZE-PREP" } else { "SIZE-OFF" }, pc8a, pc8b);
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// the third
// ---------------------------------------------------------------------------------------------------------------------------------------------------

fn third(ctx: &Ctx) {
    println!("=== THE THIRD, h = 0.02 per read, places 5, 10, 15, {} partners", ctx.parts.len());
    let mu = mu_of_e((-HREAD).exp());
    let bound = 2.0 * mu.powi(6);
    let ng = n_generic(Plant::NONE);
    let offs = [0usize, 5, 10];
    let mut shares = Vec::new();
    let mut a1 = 0.0f64;
    for p in &ctx.parts {
        shares.push(share_ipf(&record_triple(p.k, 5, offs, mu, ng, Plant::NONE), Plant::NONE));
        a1 = a1.max(share_ipf(&projective_triple(p.k, 5, offs, ng), Plant::NONE).abs());
    }
    let mx = shares.iter().cloned().fold(f64::MIN, f64::max);
    let all_below = shares.iter().all(|s| *s <= bound);
    println!("THIRD mu {:.6}; 2 mu^6 {:.4e}; T-a1 (Lueders reads) largest |share| {:.3e}; T-a2 share: max {:.4e} = {:.4} of 2 mu^6, median {:.4e}, smallest {:.4e}", mu, bound, a1, mx, mx / bound, drift::median(&shares), shares.iter().cloned().fold(f64::MAX, f64::min));
    println!("PC-7 every share <= 2 mu^6: {}; max/(2 mu^6) {:.4} in [0.05, 0.5]: {}", all_below, mx / bound, if (0.05..=0.5).contains(&(mx / bound)) { "holds" } else { "does not hold" });
    // pair correlation of one record, for the printed third moment
    let t0 = record_triple(ctx.parts[0].k, 5, offs, mu, ng, Plant::NONE);
    let (m2, m3) = moments3(&t0);
    println!("THIRD pattern 0: E[b1 b2] {:.4e} E[b1 b3] {:.4e} E[b2 b3] {:.4e}; E[b1 b2 b3] {:.4e}; S_total {:.4e}", m2[0][1], m2[0][2], m2[1][2], m3, s_total(&t0));
    let br = if mx < 1e-12 {
        "TH-ZERO"
    } else if mx > bound || mx > 0.5 * bound {
        "TH-BIG"
    } else if mx < 0.05 * bound {
        "TH-TINY"
    } else {
        "TH-REC"
    };
    println!("BRANCH TH: {} (max share {:.4e}; 2 mu^6 {:.4e}; ratio {:.4})", br, mx, bound, mx / bound);
    // TH-W
    let wb = bisect(&|x| h_b(x, Plant::NONE), 0.019735, 1e-9, 0.5);
    let one_minus_e = 1.0 - c5b_matched_e(wb, 1);
    let width_ratio = (1.0 - (-HREAD).exp()) / one_minus_e;
    let w_ok = (wb - 0.00288).abs() <= 1e-5;
    let w_match = ((-c5b_matched_e(wb, 1).ln()) / HREAD - 1.0).abs() <= 0.10;
    println!("THIRD w {:.6} (0.00288 +- 1e-5: {}); C5b one-beat 1 - e at that w {:.4e}; banked/that = {:.2} (13.8)", wb, w_ok, one_minus_e, width_ratio);
    println!("BRANCH TH-W: {} (w {:.6}; C5b one-beat width at w within 10 % of banked: {})", if w_match { "TH-W-MATCH" } else { "TH-W-DIFF" }, wb, w_match);
    // DEC-THIRD
    let fix = shares.iter().any(|s| (s - 0.019735).abs() <= 1e-4);
    println!("THIRD triples with no free parameter: T-a1 {:.3e}, T-a2 max {:.4e}, T-c (3 bits of the word) 0, T-c5 (grouped) {:.6} = ln 2", a1, mx, ln2());
    println!("THIRD lock map: share(mu) = 0.5[(1+mu)ln(1+mu) + (1-mu)ln(1-mu)], ceiling ln 2 {:.6}; share at the banked mu {:.6}", ln2(), lock_share_closed(mu));
    println!("BRANCH DEC-THIRD: {} (a computable triple with no free parameter at 0.019735 +- 1e-4: {})", if fix { "DEC-THIRD-FIX" } else { "DEC-THIRD-DIAG" }, fix);
    // T-q
    let f5 = orbit_charges(&ctx.pats, &ctx.orbs, 5.0, Plant::NONE);
    println!("THIRD T-q: {} orbits, F(5) sums {:?}.., largest pair |rho| {:.4} (A16: >= 1/2)", f5.len(), f5.iter().take(2).map(|x| x[0] + x[1] + x[2]).collect::<Vec<f64>>(), gates::orbit_pair_rho(&f5));
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// the full run: C1P windows, the rules, the dose line
// ---------------------------------------------------------------------------------------------------------------------------------------------------

struct Rule {
    name: &'static str,
    matched: Option<f64>,
    nums: Numbers,
}

fn rules(ctx: &Ctx) -> Vec<Rule> {
    let mut v = Vec::new();
    for (var, n) in [(C1Var::P, 3usize), (C1Var::F, 1), (C1Var::Fs, 1), (C1Var::Fz, 1)] {
        let m = c1_matched(&ctx.parts, var, n, Plant::NONE, ctx.th);
        let nums = match m {
            Some(g) => c1_numbers(&ctx.parts, var, g, Plant::NONE, ctx.th),
            None => Numbers::default(),
        };
        v.push(Rule { name: var.name(), matched: m, nums });
    }
    let pairs = c2_pairs(&ctx.all);
    v.push(Rule { name: "C2", matched: None, nums: c2_numbers(&pairs, ctx.th) });
    v.push(Rule { name: "C3", matched: None, nums: c3_numbers(&ctx.parts, Plant::NONE) });
    v.push(Rule { name: "C5b", matched: Some(c5b_matched_w()), nums: c5b_numbers(&ctx.parts, Plant::NONE, ctx.th) });
    v
}

/// The width of a rule as a strength relative to the banked read: `s(t, mode, place)` and the rotation per read.
struct Carrier {
    s: Box<dyn Fn(usize, usize, f64) -> f64 + Sync>,
    rho: Option<Box<dyn Fn(usize, usize, f64) -> f64 + Sync>>,
    /// the mean strength over a typical history, for the scalar rows (rent, node)
    mean_s: f64,
}

fn carrier(ctx: &Ctx, rule: &Rule, ks: &[[f64; 3]]) -> Option<Carrier> {
    match rule.name {
        "C0" => Some(Carrier { s: Box::new(|_, _, _| 1.0), rho: None, mean_s: 1.0 }),
        "C1F" | "C1Fs" | "C1Fz" => {
            let g = rule.matched?;
            let var = match rule.name {
                "C1F" => C1Var::F,
                "C1Fs" => C1Var::Fs,
                _ => C1Var::Fz,
            };
            let w = c1_weights(&ctx.parts, var, g, Plant::NONE, ctx.th)?;
            // per place 0..=14 (place 15 is the next beat's edge): the factor and the rotation of one read
            let zs: Vec<C> = (0..=14).map(|p| ensemble_z(&ctx.parts, &w, g, 1, 0, p as f64, Plant::NONE, ctx.th)).collect();
            let sv: Vec<f64> = zs.iter().map(|z| -e_rho(*z).0.ln() / HREAD).collect();
            let rv: Vec<f64> = zs.iter().map(|z| e_rho(*z).1).collect();
            let (s2, r2) = (sv.clone(), rv.clone());
            let mean = sv.iter().sum::<f64>() / 15.0;
            Some(Carrier {
                s: Box::new(move |_, _, p| s2[(p.round() as usize).min(14) % 15]),
                rho: Some(Box::new(move |_, _, p| r2[(p.round() as usize).min(14) % 15])),
                mean_s: mean,
            })
        }
        "C1P" => {
            // the persistent partner: width per beat is the increment of -ln e over the beat, from the exposure law fitted between the two windows
            let g = rule.matched?;
            let w = equal_w(ctx.parts.len());
            let (n1, n2) = (3usize, 5usize);
            let e1 = e_rho(ensemble_z(&ctx.parts, &w, g, n1, RAMP_TAU, 0.0, Plant::NONE, ctx.th));
            let e2 = e_rho(ensemble_z(&ctx.parts, &w, g, n2, RAMP_TAU, 0.0, Plant::NONE, ctx.th));
            let (ne1, ne2) = (n_eff(n1, RAMP_TAU, Plant::NONE), n_eff(n2, RAMP_TAU, Plant::NONE));
            let gam = gamma_between(-e1.0.ln(), ne1, -e2.0.ln(), ne2);
            let w1 = -e1.0.ln();
            let rate = e1.1 / ne1; // rotation per beat of exposure
            let width = move |ne: f64| w1 * (ne / ne1).powf(gam);
            let s = move |t: usize, _m: usize, _p: f64| {
                let ne = t as f64 + 0.5 * (RAMP_TAU as f64 + 1.0);
                (width(ne + 1.0) - width(ne)) / HREAD
            };
            let r = move |_t: usize, _m: usize, _p: f64| rate;
            let mean = (0..512).map(|t| s(t, 0, 0.0)).sum::<f64>() / 512.0;
            Some(Carrier { s: Box::new(s), rho: Some(Box::new(r)), mean_s: mean })
        }
        "C2" => {
            // the band split per mode and place: width -ln(1 - mean over the three axes of R_k) per read, eps at the matched scale
            let pairs = c2_pairs(&ctx.all);
            let eps = first_root(&|e| pairs.iter().map(|p| band_read(p.k, p.axis, e, 0, 0.0, Plant::NONE)).fold(0.0, f64::max), 1.0 - (-HREAD).exp(), 1e-3, 0.5)?;
            let places = [0.0f64, 5.0, 10.0, 15.0];
            let tab: Vec<Vec<f64>> = ks
                .iter()
                .map(|k| {
                    places
                        .iter()
                        .map(|&pl| {
                            let r: f64 = (0..3).map(|a| band_read(*k, a, eps, 0, pl.min(14.0), Plant::NONE)).sum::<f64>() / 3.0;
                            -(1.0 - r).ln() / HREAD
                        })
                        .collect()
                })
                .collect();
            let mean = tab.iter().map(|r| r.iter().sum::<f64>() / 4.0).sum::<f64>() / tab.len() as f64;
            Some(Carrier {
                s: Box::new(move |_, m, p| tab[m][match p as usize {
                    0 => 0,
                    5 => 1,
                    10 => 2,
                    _ => 3,
                }]),
                rho: None,
                mean_s: mean,
            })
        }
        "C3" => {
            let st: Vec<f64> = ks
                .iter()
                .map(|k| {
                    let p = period(omega_of(beat_from(*k, 0.0)), PERIOD_TOL);
                    if p == 0 || p > 32 {
                        0.0
                    } else {
                        1.0 / p as f64
                    }
                })
                .collect();
            let mean = st.iter().sum::<f64>() / st.len() as f64;
            Some(Carrier { s: Box::new(move |_, m, _| st[m]), rho: None, mean_s: mean })
        }
        "C5b" => {
            let w = rule.matched?;
            let widths: Vec<f64> = (0..6).map(|t| (-c5b_matched_e(w, t + 1).ln() + c5b_matched_e(w, t).ln()) / HREAD).collect();
            let arg = |nn: usize| {
                let ph = nn as f64 * PI / 3.0;
                (w * ph.sin()).atan2(1.0 - w + w * ph.cos())
            };
            let rots: Vec<f64> = (0..6).map(|t| arg(t + 1) - arg(t)).collect();
            let mean = widths.iter().sum::<f64>() / 6.0;
            Some(Carrier { s: Box::new(move |t, _, _| widths[t % 6]), rho: Some(Box::new(move |t, _, _| rots[t % 6])), mean_s: mean })
        }
        _ => None,
    }
}

struct DoseRow {
    name: &'static str,
    banked: f64,
    got: f64,
    bar: f64,
}

fn dose_rows(ctx: &Ctx, rule: &Rule, ks: &[[f64; 3]], b3: f64) -> Option<Vec<DoseRow>> {
    let c = carrier(ctx, rule, ks)?;
    let t = lattice_thirds(ctx, ks, &*c.s, c.rho.as_deref(), 0);
    let bar_f = b3.max(2e-6).max(10.0 * t.rem);
    let mut rows = vec![
        DoseRow { name: "F(5)", banked: 0.333334, got: t.f5, bar: bar_f },
        DoseRow { name: "F(10)", banked: 0.666666, got: t.f10, bar: bar_f },
        DoseRow { name: "D(15)", banked: -8.818109e-2, got: t.d15, bar: 5e-9 },
        DoseRow { name: "share(5)", banked: 0.333129, got: t.f5_2, bar: 5e-7 },
        DoseRow { name: "share(10)", banked: 0.666519, got: t.f10_2, bar: 5e-7 },
    ];
    // the rent and decay rows: the rent run at the rule's mean width; the node row: Gamma = 1.25 h scales with the width
    let h = HREAD * c.mean_s;
    if h.is_finite() && h > 0.0 && h < 5.0 {
        let lat = if ctx.staked() { Lattice::HalfOffset16 } else { Lattice::Small { l: 8, half: true } };
        let r = rent_run_h(lat, Reads::One(Place(0.0)), 0.01, h);
        let half = r.cut.iter().position(|x| *x <= 0.5 * r.rho_ss).map(|x| x as f64).unwrap_or(f64::NAN);
        rows.push(DoseRow { name: "rent %", banked: 7.873, got: r.rent_frac() * 100.0, bar: 5e-4 });
        rows.push(DoseRow { name: "half-life (beats)", banked: 41.0, got: half, bar: 0.5 });
    } else {
        rows.push(DoseRow { name: "rent %", banked: 7.873, got: f64::NAN, bar: 5e-4 });
        rows.push(DoseRow { name: "half-life (beats)", banked: 41.0, got: f64::NAN, bar: 0.5 });
    }
    rows.push(DoseRow { name: "node Gamma (h)", banked: 1.25, got: 1.25 * c.mean_s, bar: 0.005 });
    Some(rows)
}

fn full(ctx: &Ctx) {
    println!("=== FULL: the C1P windows, the five numbers of every rule at its matched scale, the dose line");
    let cal = cal_numbers(ctx, Plant::NONE);
    println!("CAL effect thresholds: B3/sigma_rho {:.3e}, B3/sigma_S {:.3e} (printed before any rule is scored)", cal.b3 / cal.sigma_rho, cal.b3 / cal.sigma_s);
    let rs = rules(ctx);
    let bars_ = bars(Plant::NONE);
    // PC-3 and W
    let g3 = 0.003;
    let w = equal_w(ctx.parts.len());
    let z3 = e_rho(ensemble_z(&ctx.parts, &w, g3, 3, RAMP_TAU, 0.0, Plant::NONE, ctx.th));
    let z5 = e_rho(ensemble_z(&ctx.parts, &w, g3, 5, RAMP_TAU, 0.0, Plant::NONE, ctx.th));
    let (w3, w5) = (-z3.0.ln(), -z5.0.ln());
    let gam = gamma_between(w3, 11.5, w5, 13.5);
    println!("PC-3 C1P g 0.003: -ln e(3) {:.5e} -ln e(5) {:.5e}; difference {:.5e} in [3.49e-3, 3.73e-3]: {}; gamma in N_eff {:.4} in [1.95, 2.10]: {}", w3, w5, w5 - w3, if (3.49e-3..=3.73e-3).contains(&(w5 - w3)) { "holds" } else { "fails" }, gam, if (1.95..=2.10).contains(&gam) { "holds" } else { "fails" });
    for (lab, g) in [("0.003", 0.003), ("0.007", 0.007)] {
        let n = c1_numbers(&ctx.parts, C1Var::P, g, Plant::NONE, ctx.th);
        nums_line(&format!("C1P g {}", lab), &n);
        println!("  C1P g {}: gamma in N_eff {} ; in N alone {:.4}", lab, fnum(n.gamma), {
            let z3 = e_rho(ensemble_z(&ctx.parts, &w, g, 3, RAMP_TAU, 0.0, Plant::NONE, ctx.th));
            let z5 = e_rho(ensemble_z(&ctx.parts, &w, g, 5, RAMP_TAU, 0.0, Plant::NONE, ctx.th));
            gamma_between(-z3.0.ln(), 3.0, -z5.0.ln(), 5.0)
        });
    }
    let wb = if (1.95..=2.10).contains(&gam) {
        "W-QUAD"
    } else if (0.9..=1.1).contains(&gam) {
        "W-SEMI"
    } else {
        "W-OTHER"
    };
    println!("BRANCH W: {} (gamma {:.4} in N_eff at g = 0.003, N = 3, 5; the ratios {:.4}, {:.4} are printed)", wb, gam, w5 / w3, 13.5 / 11.5);
    // the five numbers per rule and DEC-RULE
    println!("--- DEC-RULE: each rule at its matched scale against the bars {:?}", bars_);
    let mut pass: Vec<&str> = Vec::new();
    for r in &rs {
        let sc = score(&r.nums, &bars_, Plant::NONE);
        println!("RULE {}: matched scale {}; rho {} S {} gamma {} Q {} R6 {}; passes {:?}; reads {}", r.name, fnum(r.matched), fnum(r.nums.rho), fnum(r.nums.s), fnum(r.nums.gamma), fnum(r.nums.q), fnum(r.nums.r6), sc, r.nums.reads);
        if sc.iter().all(|x| *x) {
            pass.push(r.name);
        }
    }
    let br = match pass.len() {
        1 => format!("DEC-ONE({})", pass[0]),
        0 => "DEC-NONE".to_string(),
        _ => format!("DEC-TWO({})", pass.join(", ")),
    };
    println!("BRANCH DEC-RULE: {} (P = {:?})", br, pass);
    if pass.len() >= 2 {
        for i in 0..pass.len() {
            for j in (i + 1)..pass.len() {
                let (a, b) = (rs.iter().find(|r| r.name == pass[i]).unwrap(), rs.iter().find(|r| r.name == pass[j]).unwrap());
                let rho_d = (a.nums.rho.unwrap_or(f64::NAN) - b.nums.rho.unwrap_or(f64::NAN)).abs();
                println!("DEC-TWO pair {} {}: rho at the matched scale differs by {:.4e}; matched scales {} {}", pass[i], pass[j], rho_d, fnum(a.matched), fnum(b.matched));
            }
        }
    }
    // the dose line
    println!("--- DEC-DOSE: each rule's per-mode, per-place, per-beat width fed through p_modes_read on the 4096 half-offset modes");
    let ks = held_charge::half_modes();
    let mut all = vec![Rule { name: "C0", matched: None, nums: Numbers::default() }];
    for r in rs {
        all.push(r);
    }
    let mut verdicts: Vec<(&str, f64, bool)> = Vec::new();
    for r in &all {
        match dose_rows(ctx, r, &ks, cal.b3) {
            None => {
                println!("DOSE {}: no per-mode width could be built (no matched scale)", r.name);
                if r.name != "C0" {
                    verdicts.push((r.name, f64::INFINITY, false));
                }
            }
            Some(rows) => {
                let mut fails = Vec::new();
                let mut rss = 0.0f64;
                for row in &rows {
                    let dev = (row.got - row.banked).abs();
                    let ok = dev.is_finite() && dev <= row.bar;
                    rss += if dev.is_finite() { (dev / row.bar).powi(2) } else { f64::INFINITY };
                    println!("DOSE {} {}: {:.6e} (banked {:.6e}, bar {:.1e}, factor {:.5}) {}", r.name, row.name, row.got, row.banked, row.bar, row.got / row.banked, if ok { "holds" } else { "FAILS" });
                    if !ok {
                        fails.push(format!("{} x{:.4}", row.name, row.got / row.banked));
                    }
                }
                if r.name == "C0" {
                    println!("DOSE C0 is the banked reference: its rows must hold");
                    continue;
                }
                let resid = rss.sqrt();
                let b = if fails.is_empty() { format!("DOSE-KEEPS({})", r.name) } else { format!("DOSE-SHIFT({}: {})", r.name, fails.join(", ")) };
                println!("BRANCH DEC-DOSE[{}]: {} (normalised residual {:.4e})", r.name, b, resid);
                verdicts.push((r.name, resid, fails.is_empty()));
            }
        }
    }
    let shifted: Vec<&(&str, f64, bool)> = verdicts.iter().filter(|v| !v.2).collect();
    let pool: Vec<&(&str, f64, bool)> = if shifted.is_empty() { verdicts.iter().collect() } else { shifted };
    if let Some(best) = pool.iter().min_by(|a, b| a.1.partial_cmp(&b.1).unwrap()) {
        println!("BRANCH DEC-DOSE: DOSE-NEAREST({}) (normalised residual {:.4e})", best.0, best.1);
    }
    // DIL
    let mut wu = 0.0f64;
    let mut wr = 0.0f64;
    for e in [(-0.02f64).exp(), (-0.005859f64).exp(), 0.5, (-(2.0f64 + 1.0 / 512.0)).exp()] {
        let n = chi_axis();
        let u = dilate(e, n, Plant::NONE);
        wu = wu.max(unitary_err(&u));
        wr = wr.max(max_diff3(&reduce(&u), &read_matrix(n, e)));
    }
    // the joint walk of system and one partner (C1): U = P+ (x) B(+g...) + P- (x) B(-g...) on 4x4
    let mut wj = 0.0f64;
    for p in ctx.parts.iter().take(12) {
        let mut qp: Q = [1.0, 0.0, 0.0, 0.0];
        let mut qm: Q = qp;
        for lam in drive_seq(0.007, 3, RAMP_TAU, Plant::NONE) {
            qp = holon_closure::held_reads::mul(beat_from(drive_k(p.k, ALL_AXES, lam, Plant::NONE), 0.0), qp);
            qm = holon_closure::held_reads::mul(beat_from(drive_k(p.k, ALL_AXES, -lam, Plant::NONE), 0.0), qm);
        }
        let u = proj_n(chi_axis(), 1.0).kron(&mat_of_q_cm(qp)).add(&proj_n(chi_axis(), -1.0).kron(&mat_of_q_cm(qm)));
        wj = wj.max(unitary_err(&u));
    }
    let ng = n_generic(Plant::NONE);
    let (u3, _) = record_whole(ctx.parts[0].k, 5, [0, 5, 10], mu_of_e((-HREAD).exp()), ng, Plant::NONE);
    let w3r = unitary_err(&u3);
    let met = wu <= 5e-15 && wr <= 5e-15 && wj <= 1e-12 && w3r <= 5e-15;
    println!("BRANCH DIL: {} (A1 dilation unitary {:.2e}, reduces to E {:.2e} (bar 5e-15); joint walk of system and a partner unitary {:.2e} (bar 1e-12); three-reader whole {:.2e} (bar 5e-15))", if met { "DIL-MET" } else { "DIL-OFF" }, wu, wr, wj, w3r);
    // VALUES
    println!("VALUES lattice {} partners {} patterns {} h {:.6} 1-e {:.7} g_m(C1F) {}", ctx.l, ctx.parts.len(), ctx.all.len(), HREAD, target_one_minus_e(), fnum(all.iter().find(|r| r.name == "C1F").and_then(|r| r.matched)));
    for r in &all {
        if r.name != "C0" {
            println!("VALUES {} rho {} S {} gamma {} Q {} R6 {}", r.name, fnum(r.nums.rho), fnum(r.nums.s), fnum(r.nums.gamma), fnum(r.nums.q), fnum(r.nums.r6));
        }
    }
    let _ = (orbit_groups(&ctx.parts), cmul((1.0, 0.0), (1.0, 0.0)));
}
