//! VACUUM-GAP-1: one (N, x, mu, alpha) point of the lattice Schwinger chain, one line of output.
//!
//! ```text
//! cargo run --release -p q8-mps --example vacuum_gap1 -- gap      N x mu alpha chi [coulomb=1] [sweeps=14]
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
//! except the three banked gate points (`x = 4, 9, 16` at `mu = 0, alpha = 0`), unless the
//! environment variable `VG1_STAKED_RUN=1` is set, which only the lead sets, after the plants.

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

    let banked = [4.0, 9.0, 16.0].contains(&x) && mu == 0.0 && alpha == 0.0 && coulomb == 1.0 && mode == "gap";
    if (1.5..=25.0).contains(&x) && !banked && std::env::var("VG1_STAKED_RUN").as_deref() != Ok("1") {
        eprintln!("REFUSED: x = {x} is inside the reserved region 1.5 <= x <= 25 and this is not a banked gate point");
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
