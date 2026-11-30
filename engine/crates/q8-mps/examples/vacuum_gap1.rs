//! VACUUM-GAP-1: one (N, x, mu, alpha) point of the lattice Schwinger chain, one line of output.
//!
//! ```text
//! cargo run --release -p q8-mps --example vacuum_gap1 -- gap      N x mu alpha chi [coulomb=1] [sweeps=14]
//! cargo run --release -p q8-mps --example vacuum_gap1 -- plants x N1,N2,N3 Mm1,.. M01,.. Mp1,.. [verdict_file]   (P1, P2)
//! cargo run --release -p q8-mps --example vacuum_gap1 -- p3 x mu N1,N2,N3 M1,M2,M3 [verdict_file]   (P3)
//! cargo run --release -p q8-mps --example vacuum_gap1 -- fit x N1:M1 N2:M2 N3:M3 [...]   (box law M_inf + c/N^2, leave-one-out)
//! cargo run --release -p q8-mps --example vacuum_gap1 -- response N x mu alpha chi [coulomb=1] [sweeps=14] [delta=0.02]
//! ```
//!
//! `gap` prints the lowest charge-zero excitation in `W` units and as `M/g = gap / (2 sqrt x)`, with
//! the diagnostics the crate provides (overlap with the ground state, sweeps and convergence
//! flags, last energy change, Lanczos residual, largest discarded weight, bond) and the wall time.
//! `response` prints `w0 = dE_c/d alpha` at the centre links, the all-links mean and the sum-rule
//! check.
//!
//! RESERVE GUARD: the campaign reserves `1.5 <= x <= 25`. This example REFUSES any point inside it
//! except the three banked gate points (`x = 4, 9, 16` at `mu = 0, alpha = 0`) and the staked run list:
//! see `q8_mps::campaign::staked_run_allowed`, which opens only with `VG1_STAKED_RUN=1` and a `VG1_PLANTS_VERDICT` file holding `P12 FIRE` and `P3 FIRE`.

use q8_mps::gap::GapOptions;
use q8_mps::schwinger::{Mutation, Schwinger};
use std::time::Instant;

fn main() {
    let a: Vec<String> = std::env::args().skip(1).collect();
    if a.first().map(String::as_str) == Some("fit") {
        // vacuum_gap1 fit x N1:M1 N2:M2 N3:M3 ...  (M = M/g); prints the box-law fit and c against the free-box value
        let x: f64 = a[1].parse().expect("x");
        let (mut sizes, mut gaps) = (Vec::new(), Vec::new());
        for p in &a[2..] {
            let (n, m) = p.split_once(':').expect("N:M");
            sizes.push(n.parse::<usize>().expect("N"));
            gaps.push(m.parse::<f64>().expect("M"));
        }
        let f = q8_mps::extrapolate::box_fit(&sizes, &gaps);
        let c_box = std::f64::consts::PI.powi(2) * x / (2.0 * f.m_inf);
        println!("vacuum_gap1 mode=fit x={x} sizes={sizes:?} M_inf={:.6} c={:.4} c_over_cbox={:.3} loo={:.6}", f.m_inf, f.c, f.c / c_box, f.loo);
        return;
    }
    if a.first().map(String::as_str) == Some("formula") {
        // vacuum_gap1 formula x mu: the CONTINUUM massive-Schwinger formula (theory, not a lattice reading)
        // M/g = 1/sqrt(pi) + e^gamma m + 0.1907 m^2 at m = m_h + mu/(2 sqrt x), m_h = 1/(8 sqrt x).
        let x: f64 = a[1].parse().expect("x");
        let mu: f64 = a[2].parse().expect("mu");
        let eg = 0.577_215_664_901_532_9_f64.exp();
        let m = 1.0 / (8.0 * x.sqrt()) + mu / (2.0 * x.sqrt());
        let (zero, first, second) = (1.0 / std::f64::consts::PI.sqrt(), eg * m, 0.1907 * m * m);
        println!("vacuum_gap1 mode=formula x={x} mu={mu} m_over_g={m:.6} inv_sqrt_pi={zero:.6} first_order={first:.6} second_order={second:.6} M_over_g={:.6} first_order_only={:.6}", zero + first + second, zero + first);
        return;
    }
    if a.first().map(String::as_str) == Some("freefit") {
        // vacuum_gap1 freefit x mu N1 N2 N3 ...: the closed-form free-chain gaps and their box-law fit
        let x: f64 = a[1].parse().expect("x");
        let mu: f64 = a[2].parse().expect("mu");
        let sizes: Vec<usize> = a[3..].iter().map(|v| v.parse().expect("N")).collect();
        let gaps: Vec<f64> = sizes.iter().map(|&n| q8_mps::schwinger::free_gap_exact(n, x, mu) / (2.0 * x.sqrt())).collect();
        let f = q8_mps::extrapolate::box_fit(&sizes, &gaps);
        println!("vacuum_gap1 mode=freefit x={x} mu={mu} sizes={sizes:?} exact_M_over_g={gaps:.8?} fit_M_inf={:.6} continuum={:.6} fit_over_continuum={:.5} loo={:.6}", f.m_inf, mu.abs() / x.sqrt(), f.m_inf / (mu.abs() / x.sqrt()), f.loo);
        return;
    }
    if a.first().map(String::as_str) == Some("verdict") {
        // vacuum_gap1 verdict <verdict_file> <rerun_done 0|1> <S1 arm> <S2a arm> <S2b arm>
        // arm = N:M:conv:overlap:disc1:last_dE1,N:M:conv:overlap:disc1:last_dE1,N:M:conv:overlap:disc1:last_dE1@chi_diff   (conv 1 or 0; M = M/g)
        // The gate is MET (committed); the plants come from the verdict file. Prints S1, S2a, S2b, SD, the re-run demanded and the branch.
        use q8_mps::campaign::{arm_check, verdict, Arm, Point};
        let text = std::fs::read_to_string(&a[1]).expect("verdict file");
        let fired = |s: &str| text.lines().any(|l| l.trim() == s);
        let rerun_done = a[2] == "1";
        let arm = |s: &str, x: f64| -> Arm {
            let (pts, chi) = s.split_once('@').expect("arm@chi_diff");
            let points = pts.split(',').map(|p| {
                let f: Vec<&str> = p.split(':').collect();
                Point { n: f[0].parse().expect("N"), m: f[1].parse().expect("M"), conv: f[2] == "1", overlap: f[3].parse().expect("overlap"), disc1: f[4].parse().expect("disc1"), last_de1: f[5].parse().expect("last_dE1") }
            }).collect();
            Arm { x, points, chi_diff: chi.parse().expect("chi_diff") }
        };
        let (s1, s2a, s2b) = (arm(&a[3], 7.0), arm(&a[4], 7.0), arm(&a[5], 12.25));
        for (name, ar) in [("S1", &s1), ("S2a", &s2a), ("S2b", &s2b)] {
            let c = arm_check(ar);
            println!("vacuum_gap1 mode=verdict arm={name} M_inf={:.6} loo={:.6} c_over_cbox={:.3} chi_diff={:.1e} void=[{}]", c.fit.m_inf, c.fit.loo, c.c_over_cbox, ar.chi_diff, c.void_reason);
        }
        let v = verdict(true, fired("P12 FIRE"), fired("P3 FIRE"), &s1, &s2a, &s2b, rerun_done);
        println!("vacuum_gap1 mode=verdict S1={:?} S2a={:?} S2b={:?} SD={:?} D={:.6} rerun={:?} branch={}", v.s1, v.s2a, v.s2b, v.sd, v.d, v.rerun, v.branch);
        return;
    }
    if a.first().map(String::as_str) == Some("plants") {
        // vacuum_gap1 plants x N1,N2,N3 Mm1,Mm2,Mm3 M01,M02,M03 Mp1,Mp2,Mp3 [verdict_file]
        // P1 and P2 at x = 49 from the lattice M/g at mu = -1/4, 0, +1/4; appends "P12 FIRE" or "P12 SILENT" to the file.
        let x: f64 = a[1].parse().expect("x");
        let list = |s: &str| -> Vec<f64> { s.split(',').map(|v| v.parse().expect("number")).collect() };
        let sizes: Vec<usize> = list(&a[2]).iter().map(|&v| v as usize).collect();
        let r = q8_mps::campaign::plants_p12(x, &sizes, &list(&a[3]), &list(&a[4]), &list(&a[5]));
        println!("vacuum_gap1 mode=plants x={x} sizes={sizes:?} M_inf(-1/4)={:.6} loo={:.6} M_inf(0)={:.6} loo={:.6} M_inf(+1/4)={:.6} loo={:.6}", r.fit_massless.m_inf, r.fit_massless.loo, r.fit_zero.m_inf, r.fit_zero.loo, r.fit_plus.m_inf, r.fit_plus.loo);
        println!("vacuum_gap1 mode=plants P2: M(0)-M(-1/4)={:.6} paper={:.6} window=+-{} massless_over_inv_sqrt_pi={:.5} bar=+-{} -> {}", r.d_zero_minus_massless, r.paper_zero_minus_massless, q8_mps::campaign::P2_TOL, r.massless_over_inv_sqrt_pi, q8_mps::campaign::P2_MASSLESS_BAR, if r.p2_fires { "FIRES" } else { "SILENT" });
        println!("vacuum_gap1 mode=plants P1: M(+1/4)-M(-1/4)={:.6} paper={:.6} window=+-{} ordering={} -> {}", r.d_plus_minus_massless, r.paper_plus_minus_massless, q8_mps::campaign::P1_TOL, r.ordering_holds, if r.p1_fires { "FIRES" } else { "SILENT" });
        let line = if r.p1_fires && r.p2_fires { "P12 FIRE" } else { "P12 SILENT" };
        println!("{line}");
        if let Some(f) = a.get(6) {
            use std::io::Write;
            writeln!(std::fs::OpenOptions::new().create(true).append(true).open(f).expect("verdict file"), "{line}").expect("write");
        }
        return;
    }
    if a.first().map(String::as_str) == Some("p3") {
        // vacuum_gap1 p3 x mu N1,N2,N3 M1,M2,M3 [verdict_file]: the Coulomb-off chain against the closed form
        let x: f64 = a[1].parse().expect("x");
        let mu: f64 = a[2].parse().expect("mu");
        let list = |s: &str| -> Vec<f64> { s.split(',').map(|v| v.parse().expect("number")).collect() };
        let sizes: Vec<usize> = list(&a[3]).iter().map(|&v| v as usize).collect();
        let r = q8_mps::campaign::plant_p3(x, mu, &sizes, &list(&a[4]));
        println!("vacuum_gap1 mode=p3 x={x} mu={mu} sizes={sizes:?} exact={:.8?} worst_size_deviation={:.5} fit_lattice={:.6} fit_exact={:.6} fit_deviation={:.5} bar={} -> {}", r.exact, r.worst_size_deviation, r.fit_lattice, r.fit_exact, r.fit_deviation, q8_mps::campaign::P3_BAR, if r.fires { "FIRES" } else { "SILENT" });
        let line = if r.fires { "P3 FIRE" } else { "P3 SILENT" };
        println!("{line}");
        if let Some(f) = a.get(5) {
            use std::io::Write;
            writeln!(std::fs::OpenOptions::new().create(true).append(true).open(f).expect("verdict file"), "{line}").expect("write");
        }
        return;
    }
    if a.len() < 6 {
        eprintln!("usage: vacuum_gap1 gap|response N x mu alpha chi [coulomb=1] [sweeps=14] [delta=0.02]");
        std::process::exit(2);
    }
    let mode = a[0].as_str();
    let n: usize = a[1].parse().expect("N");
    let x: f64 = a[2].parse().expect("x");
    let mu: f64 = a[3].parse().expect("mu");
    let alpha: f64 = a[4].parse().expect("alpha");
    let chi: usize = a[5].parse().expect("chi");
    let coulomb: f64 = a.get(6).map(|v| v.parse().expect("coulomb")).unwrap_or(1.0);
    let sweeps: usize = a.get(7).map(|v| v.parse().expect("sweeps")).unwrap_or(14);
    let delta: f64 = a.get(8).map(|v| v.parse().expect("delta")).unwrap_or(0.02);

    // The reserve guard (q8_mps::campaign::guard_admits, unit-tested for every combination): before anything is built.
    let run = q8_mps::campaign::Run { mode, n, x, mu, alpha, chi, coulomb, sweeps };
    let verdict_text = std::env::var("VG1_PLANTS_VERDICT").ok().and_then(|f| std::fs::read_to_string(f).ok()).unwrap_or_default();
    if !q8_mps::campaign::guard_admits(std::env::var("VG1_STAKED_RUN").ok().as_deref(), &verdict_text, &run) {
        eprintln!("REFUSED: x = {x} is inside the reserved region 1.5 <= x <= 25; it is not a banked gate point, and it is not on the staked run list with both plants fired (VG1_STAKED_RUN=1, VG1_PLANTS_VERDICT file with P12 FIRE and P3 FIRE)");
        std::process::exit(3);
    }

    let mut s = Schwinger::new(n, x, vec![]).with_mu(mu).with_alpha(alpha);
    if coulomb == 0.0 {
        s = s.with_mutation(Mutation::CoulombOff);
    }
    let opts = GapOptions { chi_max: chi, max_sweeps: sweeps, tol: 1e-9 };
    let t = Instant::now();
    match mode {
        "gap" => {
            let r = s.gap(&opts).expect("gap");
            println!(
                "vacuum_gap1 mode=gap N={n} x={x} mu={mu} alpha={alpha} coulomb={coulomb} chi={chi} gap_W={:.10} M_over_g={:.8} e0={:.8} e1={:.8} overlap={:.2e} sweeps0={} sweeps1={} conv0={} conv1={} last_dE1={:.2e} resid_all={:.1e} resid1_last={:.1e} lanczos_its={:.1} disc0={:.2e} disc1={:.2e} maxbond={} seconds={:.1}",
                r.gap, r.gap_over_g, r.e0, r.e1_expectation, r.overlap, r.sweeps0, r.sweeps1, r.converged0, r.converged1,
                r.last_delta1, r.worst_lanczos_residual, r.last_sweep_residual1, r.lanczos_mean_iters1, r.max_discarded0, r.max_discarded1, r.max_bond, t.elapsed().as_secs_f64()
            );
        }
        "response" => {
            let r = s.field_response(&opts, delta).expect("response");
            println!(
                "vacuum_gap1 mode=response N={n} x={x} mu={mu} alpha={alpha} coulomb={coulomb} chi={chi} delta={delta} w0_centre={:.8} w0_mean={:.8} e0pp_over_2n1={:.8} e_centre={:.8} disc={:.2e} seconds={:.1}",
                r.w0_centre, r.w0_mean, r.e0_second_over_2n1, r.e_centre_zero, r.max_discarded, t.elapsed().as_secs_f64()
            );
        }
        _ => {
            eprintln!("mode must be gap or response");
            std::process::exit(2);
        }
    }
}
