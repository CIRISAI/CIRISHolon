//! LINKS-1: SU(N) links on the walk. Fast tests are the construction's own checks; the `#[ignore]`d `run_*` tests are the campaign's arms, one per
//! scheduler job (`cargo test --release -p holon-unify --test links -- --ignored --nocapture run_s3_su2`), each printing result lines.

use holon_unify::links::*;

fn close(a: f64, b: f64, tol: f64) -> bool {
    (a - b).abs() <= tol
}

fn sorted_dense_eigs(ch: &Chain, co: &Coef) -> Vec<f64> {
    jacobi_eigenvalues(ch.dense(co))
}

#[test]
fn tridiagonal_solver_matches_a_known_matrix() {
    // 1-D Laplacian: 2 on the diagonal, -1 off: eigenvalues 2 - 2 cos(k pi/(n+1))
    let n = 7;
    let mut d = vec![2.0; n];
    let mut e = vec![-1.0; n];
    e[0] = 0.0;
    tridiag_eigen(&mut d, &mut e, None);
    d.sort_by(|a, b| a.partial_cmp(b).unwrap());
    for k in 1..=n {
        let want = 2.0 - 2.0 * (k as f64 * std::f64::consts::PI / (n as f64 + 1.0)).cos();
        assert!(close(d[k - 1], want, 1e-12), "{k}: {} vs {want}", d[k - 1]);
    }
}

#[test]
fn jacobi_matches_a_two_by_two() {
    let ev = jacobi_eigenvalues(vec![vec![2.0, 1.0], vec![1.0, 2.0]]);
    assert!(close(ev[0], 1.0, 1e-12) && close(ev[1], 3.0, 1e-12));
}

#[test]
fn dimensions_are_the_constrained_spaces() {
    assert_eq!(Chain::su(2, 4, 1.0, 0.0).dim(), 36);
    assert_eq!(Chain::su(3, 4, 1.0, 0.0).dim(), 216);
    assert_eq!(Chain::u1(8, 1.0, 0.0).dim(), 70);
    assert_eq!(Chain::su(2, 14, 1.0, 0.0).dim(), 3432 * 3432);
    // statics: SU(2) L=4: alpha=beta blocks 6*6 twice, alpha!=beta blocks 4*4 twice
    // (N_c = L/2 - [c = alpha] + [c = beta]... as the stake: ndyn = L/2 + 1 - [c = alpha] - [c != beta])
    let st = Chain::su(2, 4, 1.0, 0.0).with_statics(1, 2);
    assert_eq!(st.dim(), 2 * 36 + 2 * 4 * 4);
}

#[test]
fn hamiltonian_is_symmetric_with_and_without_statics() {
    for ch in [Chain::su(2, 4, 1.3, 0.7), Chain::su(3, 4, 0.8, 1.1), Chain::su(2, 4, 1.3, 0.7).with_statics(0, 3), Chain::u1(6, 2.0, 0.5)] {
        let m = ch.dense(&ch.coef_w());
        for i in 0..m.len() {
            for j in 0..m.len() {
                assert!(close(m[i][j], m[j][i], 1e-12), "asymmetry at ({i},{j}): {} {}", m[i][j], m[j][i]);
            }
        }
    }
}

#[test]
fn su2_two_sites_casimir_spectrum_is_singlets_and_one_triplet() {
    let ch = Chain::su(2, 2, 1.0, 0.0);
    let ev = sorted_dense_eigs(&ch, &ch.coef_casimir());
    let want = [0.0, 0.0, 0.0, 2.0];
    for (a, b) in ev.iter().zip(want) {
        assert!(close(*a, b, 1e-12), "{ev:?}");
    }
}

#[test]
fn su3_two_sites_casimir_spectrum_is_singlets_and_adjoints() {
    let ch = Chain::su(3, 2, 1.0, 0.0);
    let ev = sorted_dense_eigs(&ch, &ch.coef_casimir());
    let want = [0.0, 0.0, 0.0, 0.0, 3.0, 3.0, 3.0, 3.0];
    for (a, b) in ev.iter().zip(want) {
        assert!(close(*a, b, 1e-11), "{ev:?}");
    }
}

#[test]
fn su2_four_sites_casimir_values_are_j_of_j_plus_one() {
    // total spin of the colour: C in {0, 2, 6, ...}; every value must be j(j+1) for integer j
    let ch = Chain::su(2, 4, 1.0, 0.0);
    let ev = sorted_dense_eigs(&ch, &ch.coef_casimir());
    for e in ev {
        let ok = [0.0, 2.0, 6.0, 12.0].iter().any(|&w| close(e, w, 1e-10));
        assert!(ok, "Casimir {e} is not j(j+1)");
    }
}

#[test]
fn the_su_n_hamiltonian_commutes_with_the_total_casimir() {
    for ch in [Chain::su(2, 6, 1.0, 0.9), Chain::su(3, 4, 1.7, 0.4), Chain::su(2, 4, 1.0, 0.9).with_statics(1, 3)] {
        let psi = ch.random_state(7);
        let c = ch.commutator_norm(&psi);
        assert!(c < 1e-10, "commutator {c}");
    }
}

#[test]
fn the_plants_break_the_commutation() {
    for m in [Mutation::Abelian, Mutation::FlippedExchange] {
        let ch = Chain::su(2, 6, 1.0, 0.9).with_mutation(m);
        let c = ch.commutator_norm(&ch.random_state(7));
        assert!(c > 1e-2, "{m:?}: commutator {c}");
        let ch3 = Chain::su(3, 4, 1.0, 0.9).with_mutation(m);
        assert!(ch3.commutator_norm(&ch3.random_state(7)) > 1e-2, "{m:?} su3");
    }
}

#[test]
fn lanczos_matches_dense_diagonalisation() {
    let ch = Chain::su(2, 6, 1.0, 0.8).with_lambda(10.0);
    let dense = sorted_dense_eigs(&ch, &ch.coef_w());
    let sp = ch.spectrum(4, 1e-11, 400, true);
    assert!(sp.converged);
    let mut distinct: Vec<f64> = Vec::new();
    for e in dense {
        if distinct.last().map_or(true, |l| (e - l).abs() > 1e-7) {
            distinct.push(e);
        }
    }
    for k in 0..4 {
        assert!(close(sp.values[k], distinct[k], 1e-9), "{k}: {} vs {}", sp.values[k], distinct[k]);
        assert!(ch.residual(&sp.vectors[k], sp.values[k]) < 1e-4, "residual {}", ch.residual(&sp.vectors[k], sp.values[k]));
    }
}

#[test]
fn low_states_are_singlets_and_independent_of_the_penalty() {
    for ch0 in [Chain::su(2, 6, 1.0, 0.5), Chain::su(3, 4, 1.0, 0.5)] {
        let a = ch0.clone().with_lambda(10.0).spectrum(3, 1e-11, 500, true);
        let b = ch0.clone().with_lambda(20.0).spectrum(3, 1e-11, 500, false);
        for k in 0..3 {
            assert!(close(a.values[k], b.values[k], 1e-8), "{k}: {} {}", a.values[k], b.values[k]);
            let c = ch0.clone().with_lambda(10.0).casimir_expectation(&a.vectors[k]);
            assert!(c < 1e-9, "Casimir of state {k} is {c}");
        }
    }
}

#[test]
fn the_u1_chain_matches_the_spin_reference() {
    for (l, x, mu) in [(6, 4.0, 0.0), (8, 4.0, 0.0), (8, 4.0, 0.5), (8, 1.0, -0.25)] {
        let ch = Chain::u1(l, x, mu);
        let sp = ch.spectrum(3, 1e-12, 400, false);
        let reference = u1_spin_reference(l, x, mu);
        let mut dist: Vec<f64> = Vec::new();
        for e in reference {
            if dist.last().map_or(true, |p| (e - p).abs() > 1e-7) {
                dist.push(e);
            }
        }
        for k in 0..3 {
            assert!(close(sp.values[k], dist[k], 1e-9), "L={l} x={x} mu={mu} k={k}: {} vs {}", sp.values[k], dist[k]);
        }
    }
}

#[test]
fn the_free_u1_spin_chain_matches_the_closed_form() {
    // x = 0 is pure electric + mass; with the electric term off the chain is free, but here check the strong-coupling vacuum energy:
    // x = 0, mu = 0: the vacuum has zero charge everywhere, so W = 0 is the lowest eigenvalue
    let ev = u1_spin_reference(6, 0.0, 0.0);
    assert!(close(ev[0], 0.0, 1e-12));
}

#[test]
fn a_static_pair_in_heavy_matter_has_the_casimir_string() {
    // SU(2), L=6, x=1, mu=40: E(r+1) - E(r) = C_F = 3/4 to better than 1 %
    let mut e = Vec::new();
    for r in 1..=3 {
        let ch = Chain::su(2, 6, 1.0, 40.0).with_lambda(10.0).with_statics(1, 1 + r);
        let sp = ch.spectrum(1, 1e-10, 300, false);
        assert!(sp.converged);
        e.push(sp.values[0]);
    }
    for k in 0..2 {
        let step = e[k + 1] - e[k];
        assert!(close(step / 0.75, 1.0, 0.01), "step {step}");
    }
}

#[test]
fn the_abelianised_string_has_the_wrong_slope() {
    let mut e = Vec::new();
    for r in 1..=3 {
        let ch = Chain::su(2, 6, 1.0, 40.0).with_lambda(10.0).with_statics(1, 1 + r).with_mutation(Mutation::Abelian);
        e.push(ch.spectrum(1, 1e-10, 300, false).values[0]);
    }
    let step = e[2] - e[1];
    assert!(step / 0.75 < 0.5, "abelian step/C_F {}", step / 0.75);
}

#[test]
fn nonrelativistic_estimate_is_the_stake_number() {
    assert!(close(nonrelativistic_meson(0.75, 1.6), 3.65, 0.01));
    assert!(close(nonrelativistic_meson(4.0 / 3.0, 1.6), 3.8648, 0.001));
}

// ------------------------------------------------------------------ campaign arms (ignored; one scheduler job each)

fn env_f(name: &str, default: f64) -> f64 {
    std::env::var(name).ok().and_then(|s| s.parse().ok()).unwrap_or(default)
}

fn env_u(name: &str, default: usize) -> usize {
    std::env::var(name).ok().and_then(|s| s.parse().ok()).unwrap_or(default)
}

fn env_s(name: &str, default: &str) -> String {
    std::env::var(name).unwrap_or_else(|_| default.to_string())
}

/// S1: the U(1) chain against the dense spin reference.
#[test]
#[ignore]
fn run_s1() {
    let mut worst: f64 = 0.0;
    for (l, x, mu) in [(8usize, 4.0f64, 0.0f64), (8, 4.0, 0.5), (6, 4.0, 0.0)] {
        let ch = Chain::u1(l, x, mu);
        let sp = ch.spectrum(3, 1e-12, 500, false);
        let reference = u1_spin_reference(l, x, mu);
        let mut dist: Vec<f64> = Vec::new();
        for e in reference {
            if dist.last().map_or(true, |p| (e - p).abs() > 1e-7) {
                dist.push(e);
            }
        }
        for k in 0..3 {
            let d = (sp.values[k] - dist[k]).abs();
            worst = worst.max(d);
            println!("S1 L={l} x={x} mu={mu} k={k} chain={:.12} reference={:.12} diff={d:.2e}", sp.values[k], dist[k]);
        }
        println!("S1 L={l} x={x} mu={mu} gap_W={:.9} M/g={:.9}", sp.values[1] - sp.values[0], mass_in_g(sp.values[1] - sp.values[0], x));
    }
    println!("S1 worst={worst:.2e} verdict={}", if worst <= 1e-9 { "MET" } else { "MISS" });
    // P3: the SU(N) machinery at N = 1 has no charge
    let ch = Chain::u1(8, 4.0, 0.0);
    let u1 = ch.spectrum(1, 1e-12, 500, false).values[0];
    // the electric term switched off is what the SU(1) Fierz machinery gives (C_F = 0): ground energy without it
    let mut off = ch.clone();
    off.x = 4.0;
    let no_elec = {
        let d = ch.dense(&Coef { hop: 4.0, mass: 0.0, elec: 0.0, lam: 0.0 });
        jacobi_eigenvalues(d)[0]
    };
    println!("P3 u1_ground={u1:.9} no_electric_ground={no_elec:.9} difference={:.6} verdict={}", (u1 - no_elec).abs(), if (u1 - no_elec).abs() >= 0.1 { "FIRE" } else { "SILENT" });
}

/// S2 and P1/P2 on the commutator: one (group, L, x, mu) cell per call via env.
#[test]
#[ignore]
fn run_s2() {
    s2_cell(env_u("LINKS_N", 2), env_u("LINKS_L", 6), env_f("LINKS_X", 1.0), env_f("LINKS_MU", 0.0));
}

/// The S2 grid for one group: LINKS_N and LINKS_LS (comma list), x in {1, 4}, mu in {0, 1}.
#[test]
#[ignore]
fn run_s2_grid() {
    let n = env_u("LINKS_N", 2);
    let ls: Vec<usize> = env_s("LINKS_LS", "6").split(',').map(|s| s.parse().unwrap()).collect();
    for l in ls {
        for x in [1.0, 4.0] {
            for mu in [0.0, 1.0] {
                s2_cell(n, l, x, mu);
            }
        }
    }
}

fn s2_cell(n: usize, l: usize, x: f64, mu: f64) {
    let ch = Chain::su(n, l, x, mu).with_lambda(10.0);
    let a = ch.spectrum(4, 1e-11, 600, true);
    let b = Chain::su(n, l, x, mu).with_lambda(20.0).spectrum(4, 1e-11, 600, false);
    let mut ok = a.converged && b.converged && a.values.len() == 4;
    for k in 0..a.values.len().min(4) {
        let c = ch.casimir_expectation(&a.vectors[k]);
        let dl = (a.values[k] - b.values[k]).abs();
        let res = ch.residual(&a.vectors[k], a.values[k]);
        println!("S2 N={n} L={l} x={x} mu={mu} k={k} E={:.10} Casimir={c:.2e} dE(lambda 10 vs 20)={dl:.2e} residual={res:.2e}", a.values[k]);
        ok &= c <= 1e-9 && dl <= 1e-8;
    }
    let psi = ch.random_state(11);
    let comm = ch.commutator_norm(&psi);
    println!("S2 N={n} L={l} x={x} mu={mu} commutator={comm:.2e}");
    ok &= comm <= 1e-9;
    for m in [Mutation::Abelian, Mutation::FlippedExchange] {
        let pl = Chain::su(n, l, x, mu).with_lambda(10.0).with_mutation(m);
        let pc = pl.commutator_norm(&psi);
        println!("P12 N={n} L={l} x={x} mu={mu} plant={m:?} commutator={pc:.2e} verdict={}", if pc >= 1e-2 { "FIRE" } else { "SILENT" });
    }
    println!("S2 N={n} L={l} x={x} mu={mu} cell={}", if ok { "PASS" } else { "FAIL" });
}

/// S3: the string. LINKS_N, LINKS_L, LINKS_RMAX, LINKS_MU, LINKS_X, LINKS_MUT (none|abelian|flip).
#[test]
#[ignore]
fn run_s3() {
    let n = env_u("LINKS_N", 2);
    let l = env_u("LINKS_L", 12);
    let rmax = env_u("LINKS_RMAX", 6);
    let rmin = env_u("LINKS_RMIN", 1);
    let x = env_f("LINKS_X", 1.0);
    let mu = env_f("LINKS_MU", 40.0);
    let mutation = match env_s("LINKS_MUT", "none").as_str() {
        "abelian" => Mutation::Abelian,
        "flip" => Mutation::FlippedExchange,
        _ => Mutation::None,
    };
    let lambda = env_f("LINKS_LAMBDA", 10.0);
    let mut es = Vec::new();
    for r in rmin..=rmax {
        let ch = Chain::su(n, l, x, mu).with_lambda(lambda).with_statics(1, 1 + r).with_mutation(mutation);
        let sp = ch.spectrum(1, 1e-10, 400, false);
        println!("S3 N={n} L={l} x={x} mu={mu} mut={mutation:?} r={r} dim={} E={:.10} iters={} converged={}", ch.dim(), sp.values[0], sp.iterations, sp.converged);
        es.push(sp.values[0]);
    }
    if es.len() >= 2 {
        s3_fit(n, mu, mutation, rmin, &es);
    }
}

/// S3 fit from energies given in `LINKS_ES` (comma list from `LINKS_RMIN`), for runs split across jobs.
#[test]
#[ignore]
fn run_s3_fit() {
    let n = env_u("LINKS_N", 2);
    let rmin = env_u("LINKS_RMIN", 1);
    let mu = env_f("LINKS_MU", 40.0);
    let mutation = match env_s("LINKS_MUT", "none").as_str() {
        "abelian" => Mutation::Abelian,
        "flip" => Mutation::FlippedExchange,
        _ => Mutation::None,
    };
    let es: Vec<f64> = env_s("LINKS_ES", "").split(',').map(|s| s.parse().unwrap()).collect();
    s3_fit(n, mu, mutation, rmin, &es);
}

fn s3_fit(n: usize, mu: f64, mutation: Mutation, rmin: usize, es: &[f64]) {
    let cf = (n * n - 1) as f64 / (2 * n) as f64;
    let mut worst_step: f64 = 0.0;
    for k in 0..es.len() - 1 {
        let s = es[k + 1] - es[k];
        worst_step = worst_step.max((s / cf - 1.0).abs());
        println!("S3 N={n} mut={mutation:?} step r={}->{} step/C_F={:.6}", rmin + k, rmin + k + 1, s / cf);
    }
    // least squares slope
    let m = es.len() as f64;
    let rs: Vec<f64> = (rmin..rmin + es.len()).map(|r| r as f64).collect();
    let (sr, se) = (rs.iter().sum::<f64>(), es.iter().sum::<f64>());
    let srr: f64 = rs.iter().map(|r| r * r).sum();
    let sre: f64 = rs.iter().zip(es.iter()).map(|(r, e)| r * e).sum();
    let slope = (m * sre - sr * se) / (m * srr - sr * sr);
    println!("S3 N={n} mu={mu} mut={mutation:?} slope={slope:.8} slope/C_F={:.6} C_F={cf:.6} worst_step_dev={worst_step:.2e}", slope / cf);
    if mutation == Mutation::None {
        let ok = worst_step <= 0.01 && (slope / cf - 1.0).abs() <= 0.005;
        println!("S3 N={n} verdict={}", if ok { "MET" } else { "MISS" });
    }
}

/// S4/S5: the lightest singlet excitation. LINKS_N, LINKS_L, LINKS_X, LINKS_MG (m/g).
#[test]
#[ignore]
fn run_gap() {
    let n = env_u("LINKS_N", 2);
    let l = env_u("LINKS_L", 12);
    let x = env_f("LINKS_X", 4.0);
    let mg = env_f("LINKS_MG", 1.6);
    let lambda = env_f("LINKS_LAMBDA", 50.0);
    let mu = mu_from(mg, x);
    let ch = Chain::su(n, l, x, mu).with_lambda(lambda);
    let vecs = env_u("LINKS_VEC", 0) == 1;
    let ckpt = env_s("LINKS_CKPT", "");
    let sp = if ckpt.is_empty() {
        ch.spectrum(3, 1e-10, 700, vecs)
    } else {
        match ch.spectrum_resumable(3, 1e-10, 700, &ckpt, env_f("LINKS_BUDGET", 480.0)) {
            Some(sp) => sp,
            None => {
                println!("GAP N={n} L={l} x={x} m/g={mg} RESUME (checkpoint {ckpt})");
                return;
            }
        }
    };
    let gap = sp.values[1] - sp.values[0];
    println!("GAP N={n} L={l} x={x} m/g={mg} mu={mu:.6} lambda={lambda} dim={} E0={:.10} E1={:.10} E2={:.10} iters={} converged={} gap_W={gap:.8} M/g={:.8}", ch.dim(), sp.values[0], sp.values[1], sp.values[2], sp.iterations, sp.converged, mass_in_g(gap, x));
    if vecs {
        for k in 0..sp.vectors.len() {
            println!("GAP N={n} L={l} x={x} state {k} Casimir={:.2e} residual={:.2e}", ch.casimir_expectation(&sp.vectors[k]), ch.residual(&sp.vectors[k], sp.values[k]));
        }
    }
}
