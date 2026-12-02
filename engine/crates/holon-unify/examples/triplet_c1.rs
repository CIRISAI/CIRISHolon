//! TRIPLET-C1: the run of `conformance/unify/TRIPLET_C1_STAKE.md`, printing C1, C2, C2b, C3, C4, C5, C6.
//! `cargo run --release -p holon-unify --example triplet_c1`
//! `TRIPLET_C1_THREADS=n` runs the survivor loop on n threads (default 1). Exits 0 always.

use holon_unify::boundary::*;
use holon_unify::proton::SUPER_K_E_PI0_YEARS;
use holon_unify::spectrum::Record;
use holon_unify::split::Verdict;
use holon_unify::triplet::{setup_for, solve_m_hc, survivors};
use holon_unify::units::*;
use holon_unify::Refuse;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Mutex;

/// Everything the stakes need per survivor.
struct Out {
    m_hc: f64,
    m_g: f64,
    tower: Result<Tower, Refuse>,
    life: Option<Lifetimes>,
}

fn work(r: &Record) -> Out {
    let s = setup_for(r);
    let (m_hc, ua) = match solve_m_hc(&s) {
        Ok(x) => x,
        Err(e) => return Out { m_hc: f64::NAN, m_g: f64::NAN, tower: Err(e), life: None },
    };
    let tower = solve_tower(&s, Variant::Standard);
    let life = match &tower {
        Ok(t) => lifetimes(t, m_hc).ok(),
        Err(_) => None,
    };
    Out { m_hc, m_g: ua.m_g, tower, life }
}

fn stats_e(v: &[f64]) -> String {
    if v.is_empty() { return "(none)".into(); }
    let mut v = v.to_vec();
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    let n = v.len();
    format!("min {:.3e}  p10 {:.3e}  median {:.3e}  p90 {:.3e}  max {:.3e}", v[0], v[n / 10], v[n / 2], v[(9 * n) / 10], v[n - 1])
}

fn why(e: &Refuse) -> String {
    match e {
        Refuse::OutOfRange(m) | Refuse::NotFinite(m) => (*m).to_string(),
    }
}

fn frac(num: usize, den: usize) -> f64 { if den == 0 { f64::NAN } else { num as f64 / den as f64 } }

fn main() {
    let sv = survivors();
    let n = sv.len();
    println!("TRIPLET-C1 run: tan beta 48.9, PDG24 inputs, two-loop gauge and Yukawa, DR-bar at m_S = T_SUSY, species thresholds at the survivors' masses");
    println!("one boundary: SO(10) on one wall, Pati-Salam on the horizon wall; tower levels k M_c below M_s as thresholds, sharp rule");
    println!("survivors: {n} (SPECTRUM-1)\n");

    // ---- the survivor loop
    let threads: usize = std::env::var("TRIPLET_C1_THREADS").ok().and_then(|s| s.parse().ok()).unwrap_or(1usize).max(1);
    let next = AtomicUsize::new(0);
    let results: Mutex<Vec<Option<Out>>> = Mutex::new((0..n).map(|_| None).collect());
    std::thread::scope(|sc| {
        for _ in 0..threads {
            sc.spawn(|| loop {
                let i = next.fetch_add(1, Ordering::SeqCst);
                if i >= n { break; }
                let o = work(&sv[i]);
                results.lock().unwrap()[i] = Some(o);
                if i % 500 == 0 { eprintln!("  survivor {i} of {n}"); }
            });
        }
    });
    let outs: Vec<Out> = results.into_inner().unwrap().into_iter().map(|o| o.expect("every survivor visited")).collect();

    let reps = representatives(sv);
    let rooted: Vec<usize> = (0..n).filter(|&i| outs[i].tower.is_ok()).collect();

    // ---- the representatives
    println!("representatives (index into the survivor list):");
    println!("  {:<15} {:>6} {:>8} {:>11} {:>11} {:>8} | {:>7} {:>7} {:>11} {:>11} {:>6} {:>7} | {:>11} {:>11} {:>11}",
        "", "idx", "T_SUSY", "M_HC(A)", "M_G(A)", "S_req", "x", "ln x", "M_c", "M_s", "levels", "1/alpha", "tau sharp", "tau zeta", "tau full");
    for (name, idx) in &reps {
        let (r, o) = (&sv[*idx], &outs[*idx]);
        let s_req = 0.75 * (o.m_g / o.m_hc).ln();
        match &o.tower {
            Ok(t) => {
                let l = o.life.as_ref();
                println!("  {:<15} {:>6} {:>8.1} {:>11.3e} {:>11.3e} {:>8.4} | {:>7.4} {:>7.4} {:>11.3e} {:>11.3e} {:>6} {:>7.3} | {:>11.3e} {:>11.3e} {:>11.3e}",
                    name, idx, r.t_susy, o.m_hc, o.m_g, s_req, t.x, t.x.ln(), t.m_c, t.m_s, t.levels, t.unif.inv_g,
                    l.map_or(f64::NAN, |l| l.sharp), l.map_or(f64::NAN, |l| l.zeta), l.map_or(f64::NAN, |l| l.sharp_full_tower));
            }
            Err(e) => println!("  {:<15} {:>6} {:>8.1} {:>11.3e} {:>11.3e} {:>8.4} | refused: {}", name, idx, r.t_susy, o.m_hc, o.m_g, s_req, why(e)),
        }
    }
    let med = reps[0].1;

    // ---- C1
    println!("\nC1 (sign and solvability): the solve at the five representatives, and over all {n} survivors");
    let mut reps_root = [false; 5];
    for (k, (name, idx)) in reps.iter().enumerate() {
        reps_root[k] = outs[*idx].tower.is_ok();
        let reason = match &outs[*idx].tower { Ok(_) => "root".to_string(), Err(e) => format!("refuses: {}", why(e)) };
        println!("  {:<15} {}", name, reason);
    }
    let mut no_tower = 0usize;
    let mut planck = 0usize;
    let mut other = 0usize;
    for o in &outs {
        match &o.tower {
            Err(Refuse::OutOfRange(m)) if *m == NO_TOWER => no_tower += 1,
            Err(Refuse::OutOfRange(m)) if *m == ABOVE_PLANCK => planck += 1,
            Err(_) => other += 1,
            Ok(_) => {}
        }
    }
    let f_root = frac(rooted.len(), n);
    println!("  survivors with a root: {} of {n} = {:.4}  (refused: no tower {no_tower}, cutoff above the Planck mass {planck}, other {other}); band [0.70, 0.97]", rooted.len(), f_root);
    println!("  {}", Verdict::line(&c1(reps_root, f_root), "C1"));

    // ---- C2
    println!("\nC2 (the length of the tower): the median survivor, sharp rule");
    let (c2v, ln_x, levels) = match &outs[med].tower {
        Ok(t) => {
            println!("  x = M_s/M_c = {:.4}, ln x = {:.4}, levels below M_s: {}, M_c {:.3e}, M_s {:.3e}  (stake estimate: ln x 0.239, one level)", t.x, t.x.ln(), t.levels, t.m_c, t.m_s);
            (c2(t.levels, t.x.ln()), t.x.ln(), t.levels)
        }
        Err(e) => {
            println!("  the solve refuses: {}", why(e));
            (c2(0, 0.0), 0.0, 0)
        }
    };
    let _ = (ln_x, levels);
    if let Some(l) = &outs[med].life { println!("  reported: the zeta rule's x = {:.4} (stake estimate 1.026)", l.x_zeta); }
    println!("  {}", Verdict::line(&c2v, "C2"));

    // ---- C2b
    println!("\nC2b (a five-dimensional tower over-supplies): the median survivor, x held fixed, alpha_s(M_Z) solved for D = 0");
    let s_med = setup_for(&sv[med]);
    let sigma = 0.0009;
    let a0 = holon_unify::running::Inputs::PDG24.alpha_s;
    let mut a100 = f64::NAN;
    for x in [10.0, 100.0] {
        match alpha_s_at_fixed_x(&s_med, Variant::Standard, x) {
            Ok(a) => {
                println!("  x = {x:>5}: alpha_s = {a:.4}  ({:+.1} sigma from {a0})", (a - a0) / sigma);
                if x == 100.0 { a100 = a; }
            }
            Err(e) => println!("  x = {x:>5}: no solution ({})", why(&e)),
        }
    }
    println!("  (stake estimates: x = 100 -> 0.1092, -9.7 sigma; x = 10 -> 0.1135)");
    let c2bv = if a100.is_nan() { Verdict::NoVerdict("no solution at x = 100".into()) } else { c2b(a100) };
    println!("  {}", Verdict::line(&c2bv, "C2b"));

    // ---- C3
    println!("\nC3 (M_c): the median survivor, sharp rule; the epoch is [{:.2e}, {:.2e}]", EPOCH_GEV.0, EPOCH_GEV.1);
    let c3v = match &outs[med].tower {
        Ok(t) => {
            println!("  M_c = {:.3e}, M_s = {:.3e}  (stake estimate 7.84e15, 9.95e15; M_c band [5.5e15, 1.1e16], M_s band [7e15, 1.25e16))", t.m_c, t.m_s);
            c3(t.m_c, t.m_s)
        }
        Err(e) => {
            println!("  the solve refuses: {}", why(e));
            Verdict::NoVerdict(format!("no root at the median: {}", why(e)))
        }
    };
    if let Some(l) = &outs[med].life { println!("  reported: the zeta rule's M_c = {:.3e} (stake estimate 9.70e15)", l.m_c_zeta); }
    let mcs: Vec<f64> = rooted.iter().map(|&i| outs[i].tower.as_ref().unwrap().m_c).collect();
    let mss: Vec<f64> = rooted.iter().map(|&i| outs[i].tower.as_ref().unwrap().m_s).collect();
    println!("  reported: M_c over the survivors with a root: {}", stats_e(&mcs));
    println!("  reported: M_s over the survivors with a root: {}", stats_e(&mss));
    let in_epoch = mss.iter().filter(|&&m| m >= EPOCH_GEV.0 && m <= EPOCH_GEV.1).count();
    println!("  reported: M_s inside the epoch at {in_epoch} of {} survivors with a root", rooted.len());
    println!("  {}", Verdict::line(&c3v, "C3"));

    // ---- C4
    println!("\nC4 (p -> e+ pi0, matter on the SO(10) wall): bare formula at the solve's own 1/alpha; Super-K {:.1e} yr", SUPER_K_E_PI0_YEARS);
    if let Some(l) = &outs[med].life {
        println!("  median survivor: sharp (odd levels below M_s) {:.3e}, sharp full tower {:.3e}, sharp level k = 1 only {:.3e}, zeta {:.3e}  (stake estimate: sharp 1.88e34, full 1.23e34, zeta 2.9e34)",
            l.sharp, l.sharp_full_tower, l.sharp_k1, l.zeta);
    }
    let lives: Vec<Lifetimes> = rooted.iter().filter_map(|&i| outs[i].life).collect();
    let below = |f: &dyn Fn(&Lifetimes) -> f64| lives.iter().filter(|l| f(l) < SUPER_K_E_PI0_YEARS).count();
    let (n_sharp, n_zeta) = (below(&|l| l.sharp), below(&|l| l.zeta));
    let (n_full, n_k1) = (below(&|l| l.sharp_full_tower), below(&|l| l.sharp_k1));
    let f_sharp = frac(n_sharp, lives.len());
    let f_zeta = frac(n_zeta, lives.len());
    println!("  survivors with a root: {}", lives.len());
    println!("  C4-sharp: fraction with tau < Super-K = {n_sharp} of {} = {:.4}   (band [0.5, 0.9])", lives.len(), f_sharp);
    println!("  C4-zeta : fraction with tau < Super-K = {n_zeta} of {} = {:.4}   (band [0.1, 0.5])", lives.len(), f_zeta);
    println!("  reported, not staked: sharp rule over the whole tower {:.4}; sharp rule with level k = 1 only {:.4}",
        frac(n_full, lives.len()), frac(n_k1, lives.len()));
    let ts: Vec<f64> = lives.iter().map(|l| l.sharp).collect();
    let tz: Vec<f64> = lives.iter().map(|l| l.zeta).collect();
    println!("  tau sharp over the survivors: {}", stats_e(&ts));
    println!("  tau zeta  over the survivors: {}", stats_e(&tz));
    let h_even = horizon_even_gauge_states(64);
    let so10 = so10_wall_gauge_states(64);
    println!("  horizon wall: (6,2,2) vector states nonzero there at levels n <= 64: {h_even} (SO(10) wall: {so10} of {})", coset_generators() * 65);
    println!("  {}", Verdict::line(&c4(f_sharp, f_zeta, h_even), "C4"));

    // ---- C5
    println!("\nC5 (the kaon channel is zero)");
    let z = count_monomials(true);
    println!("  (a) Z4R: {} flavour monomials of {} field types; baryon-violating {}; H_u H_d {}", z.total, z.types.len(), z.b_violating, z.hu_hd);
    for (name, k) in &z.per_type { println!("      {name:<14} {k}"); }
    let off = count_monomials(false);
    println!("      with the R condition removed: {} baryon-violating flavour monomials of {} types (stake: 103 of 5)", off.b_violating, off.b_types);
    let bhc = bilinear_hc_count();
    println!("  (b) 16 bilinear with a component of H^c: {bhc}");
    let hh_zero = c5c_all_levels_zero();
    println!("  (c) (T_H, Tbar_H) element of the inverse exactly zero for N = 1..64: {hh_zero}; massless T_H at N = 64: {} (P-zero-mode assignment: {})",
        massless_modes(&kk_triplet_matrix(64, 0.0, false)), massless_modes(&kk_triplet_matrix(64, 0.0, true)));
    println!("  {}", Verdict::line(&c5(&z, bhc, hh_zero), "C5"));

    // ---- C6
    println!("\nC6 (the Higgsino mass)");
    let (ca, cb) = c6_counts();
    println!("  (a) H_u H_d terms in the superpotential under unbroken Z4R: {ca}");
    println!("  (b) with a constant superpotential W_0 as the only breaking, the Kahler term H_u H_d: {cb}  (mu = c m_3/2)");
    println!("  {}", Verdict::line(&c6(ca, cb), "C6"));
}
