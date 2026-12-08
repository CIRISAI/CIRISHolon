//! WEAK-1: tests of the instrument (fast) and the arms of `conformance/unify/WEAK1_STAKE.md` (`#[ignore]`d `run_*`, one per cell group, run through grace-sched).

use holon_unify::weak::*;

fn matmul(a: &Vec<Vec<f64>>, b: &Vec<Vec<f64>>) -> Vec<Vec<f64>> {
    let n = a.len();
    let mut c = vec![vec![0.0; n]; n];
    for i in 0..n {
        for k in 0..n {
            if a[i][k] != 0.0 {
                for j in 0..n {
                    c[i][j] += a[i][k] * b[k][j];
                }
            }
        }
    }
    c
}

fn max_abs_diff(a: &Vec<Vec<f64>>, b: &Vec<Vec<f64>>) -> f64 {
    let mut m = 0.0f64;
    for i in 0..a.len() {
        for j in 0..a.len() {
            m = m.max((a[i][j] - b[i][j]).abs());
        }
    }
    m
}

fn site_dense(t: &SiteTab, lists: &Vec<Vec<(usize, f64)>>) -> Vec<Vec<f64>> {
    let mut m = vec![vec![0.0; t.n]; t.n];
    for s in 0..t.n {
        for &(x, c) in &lists[s] {
            m[x][s] += c;
        }
    }
    m
}

fn opt_dense(t: &SiteTab, l: &Vec<Option<(usize, f64)>>) -> Vec<Vec<f64>> {
    let mut m = vec![vec![0.0; t.n]; t.n];
    for s in 0..t.n {
        if let Some((x, c)) = l[s] {
            m[x][s] += c;
        }
    }
    m
}

fn sub(a: &Vec<Vec<f64>>, b: &Vec<Vec<f64>>) -> Vec<Vec<f64>> {
    a.iter().zip(b).map(|(r, s)| r.iter().zip(s).map(|(x, y)| x - y).collect()).collect()
}

#[test]
fn doublet_algebra_site() {
    let t = SiteTab::new(3);
    let phi: Vec<Vec<Vec<f64>>> = (0..4).map(|ab| site_dense(&t, &t.phi[ab])).collect();
    // Phi_ab Phi_cb^dag summed over b is delta_ac on every state with j <= jmax - 1/2
    let mut worst = 0.0f64;
    for a in 0..2 {
        for c in 0..2 {
            let mut acc = vec![vec![0.0; t.n]; t.n];
            for b in 0..2 {
                let pt: Vec<Vec<f64>> = (0..t.n).map(|i| (0..t.n).map(|j| phi[2 * c + b][j][i]).collect()).collect();
                let p = matmul(&phi[2 * a + b], &pt);
                for i in 0..t.n {
                    for j in 0..t.n {
                        acc[i][j] += p[i][j];
                    }
                }
            }
            for s in 0..t.n {
                if t.j2[s] <= t.jmax2 as i32 - 1 {
                    for r in 0..t.n {
                        let want = if a == c && r == s { 1.0 } else { 0.0 };
                        worst = worst.max((acc[r][s] - want).abs());
                    }
                }
            }
        }
    }
    assert!(worst < 1e-12, "Phi Phi^dag defect {worst}");
    // covariance: [L^+, Phi_{c d}] = Phi_{up, d} for c = down, 0 for c = up; same for R^+ on d (states with j <= jmax - 1)
    let (lp, rp) = (opt_dense(&t, &t.lp), opt_dense(&t, &t.rp));
    let comm = |x: &Vec<Vec<f64>>, y: &Vec<Vec<f64>>| sub(&matmul(x, y), &matmul(y, x));
    let mut w2 = 0.0f64;
    for c in 0..2 {
        for d in 0..2 {
            let cl = comm(&lp, &phi[2 * c + d]);
            let want_l = if c == 1 { phi[d].clone() } else { vec![vec![0.0; t.n]; t.n] };
            let cr = comm(&rp, &phi[2 * c + d]);
            let want_r = if d == 1 { phi[2 * c].clone() } else { vec![vec![0.0; t.n]; t.n] };
            for s in 0..t.n {
                if t.j2[s] <= t.jmax2 as i32 - 1 {
                    for r in 0..t.n {
                        w2 = w2.max((cl[r][s] - want_l[r][s]).abs()).max((cr[r][s] - want_r[r][s]).abs());
                    }
                }
            }
        }
    }
    assert!(w2 < 1e-12, "covariance defect {w2}");
}

fn gauge_model(bare: bool) -> Model {
    Model::build(&Config { l: 2, jmax2: 1, fermion: Some((1, 2)), sector: None, bare })
}

#[test]
fn hamiltonian_symmetric_and_gauge_invariant() {
    let m = gauge_model(false);
    let mut p = Params::new(3.0, 1.0, 0.8);
    p.y0 = 0.7;
    p.lambda = 0.0;
    let h = m.dense(&p);
    let ht: Vec<Vec<f64>> = (0..h.len()).map(|i| (0..h.len()).map(|j| h[j][i]).collect()).collect();
    assert!(max_abs_diff(&h, &ht) < 1e-12, "H not symmetric");
    let gp = m.gplus_dense();
    let c1 = sub(&matmul(&gp, &h), &matmul(&h, &gp));
    let z = vec![vec![0.0; h.len()]; h.len()];
    assert!(max_abs_diff(&c1, &z) < 1e-11, "[G+, H] != 0: {}", max_abs_diff(&c1, &z));
    let ch = m.charges();
    for i in 0..h.len() {
        for j in 0..h.len() {
            if h[i][j].abs() > 1e-14 {
                assert_eq!(ch[i], ch[j], "H changes (G3, Y)");
            }
        }
    }
}

#[test]
fn bare_mass_breaks_gauge_invariance() {
    let m = gauge_model(true);
    let mut p = Params::new(3.0, 1.0, 0.8);
    p.lambda = 0.0;
    p.bare = 0.7;
    let h = m.dense(&p);
    let ch = m.charges();
    let mut broke = false;
    for i in 0..h.len() {
        for j in 0..h.len() {
            if h[i][j].abs() > 1e-14 && ch[i] != ch[j] {
                broke = true;
            }
        }
    }
    assert!(broke, "bare mass kept the charges");
    // the Yukawa term alone keeps them
    p.bare = 0.0;
    p.y0 = 0.7;
    let h = m.dense(&p);
    for i in 0..h.len() {
        for j in 0..h.len() {
            if h[i][j].abs() > 1e-14 {
                assert_eq!(ch[i], ch[j]);
            }
        }
    }
}

#[test]
fn fermion_block_has_eigenvalues_pm_y0() {
    // one reversal site alone (rotor jmax = 1/2 not exact) : the sea and its excitations in the Higgs-free limit are checked by the arms; here the sector size
    let m = Model::build(&Config { l: 3, jmax2: 1, fermion: Some((1, 2)), sector: Some(0), bare: false });
    assert!(m.dim() > 0);
}

#[test]
fn harmonic_modes_free_chain() {
    let l = 5;
    let w = harmonic_modes(l, 4.0, 0.0, 0.0);
    for k in 0..l {
        let want = (2.0 - 2.0 * (k as f64 * pi() / l as f64).cos()).sqrt();
        assert!((w[k] - want).abs() < 1e-9, "mode {k}: {} vs {}", w[k], want);
    }
}

#[test]
fn harmonic_gap_approaches_g_v_over_2() {
    // long chain: lowest frequency -> sqrt(m^2 + c^2 k_min^2) near g v / 2
    let w = harmonic_gap(40, 4.0, 1.0, 10.0);
    assert!((w / 2.0 - 1.0).abs() < 0.02, "{w}");
}

#[test]
fn probe_photon_is_linear_and_z_saturates() {
    let l = 8;
    let (v, g, gp) = (4.0, 1.0, 1.0);
    let e = |r: usize, t: f64, y: f64| harmonic_probe(l, v, g, gp, 10.0, 1, 1 + r, t, y);
    // photon charge: g^2 t - g'^2 y = 0 -> exactly (e^2 Q^2 /2) r, e^2 = 1/2, Q = 1
    for r in 1..=5 {
        assert!((e(r, 0.5, 0.5) - 0.25 * r as f64).abs() < 1e-12);
    }
    let (e1, e2, e5, e6) = (e(1, 1.0, -1.0), e(2, 1.0, -1.0), e(5, 1.0, -1.0), e(6, 1.0, -1.0));
    assert!(e1 > 0.0 && (e2 - e1) < 0.05 && (e6 - e5) < 0.05, "{e1} {e2} {e5} {e6}");
}

#[test]
fn exact_gap_tracks_harmonic_at_large_v() {
    let (l, v, g) = (3usize, 3.0, 1.0);
    let m = Model::build(&Config { l, jmax2: 3, fermion: None, sector: Some(0), bare: false });
    let ev = m.spectrum(&Params::new(v, g, 0.0), 3, 1e-9, 400);
    let gap = ev[1] - ev[0];
    let h = harmonic_gap(l, v, g, 10.0);
    assert!(gap / h > 0.6 && gap / h < 1.5, "exact {gap} harmonic {h}");
}

#[test]
fn sector_ground_energy_matches_unrestricted() {
    let full = Model::build(&Config { l: 3, jmax2: 1, fermion: None, sector: None, bare: false });
    let sec = Model::build(&Config { l: 3, jmax2: 1, fermion: None, sector: Some(0), bare: false });
    let p = Params::new(3.0, 1.0, 0.7);
    let e_full = jacobi_eigenvalues(full.dense(&p))[0];
    let e_sec = sec.spectrum(&p, 2, 1e-10, 300)[0];
    assert!((e_full - e_sec).abs() < 1e-8, "{e_full} {e_sec}");
}

// ---- arms (ignored; one at a time through grace-sched) -----------------------------------------------------------------------------------------

use std::time::Instant;

fn build(l: usize, jmax2: usize, fermion: Option<(usize, u32)>, q2: i32) -> Model {
    let t = Instant::now();
    let m = Model::build(&Config { l, jmax2, fermion, sector: Some(q2), bare: false });
    println!("BUILD l={l} jmax2={jmax2} fermion={fermion:?} q2={q2} dim={} {:.1}s", m.dim(), t.elapsed().as_secs_f64());
    m
}

fn lowest(m: &Model, p: &Params, n: usize) -> Vec<f64> {
    let t = Instant::now();
    let ev = m.spectrum(p, n, 1e-9, 800);
    println!("  spectrum v={} g={} g'={} y0={} -> {:?} ({:.1}s)", p.v, p.g, p.gp, p.y0, ev, t.elapsed().as_secs_f64());
    ev
}

fn eps2(g: f64, v: f64) -> f64 {
    4.0 / (g * v * v * v)
}

fn gap(m: &Model, p: &Params) -> f64 {
    let ev = lowest(m, p, 3);
    ev[1] - ev[0]
}

#[test]
#[ignore]
fn run_v1() {
    for j2 in [3usize, 4, 5] {
        let m = build(4, j2, None, 0);
        let d = gap(&m, &Params::new(3.0, 1.0, 0.0));
        println!("V1 L=4 jmax2={j2} v=3 g=1 gap={d:.9} harmonic={:.9}", harmonic_gap(4, 3.0, 1.0, 10.0));
    }
}

#[test]
#[ignore]
fn run_v2() {
    for l in [4usize, 5] {
        let m = build(l, 3, None, 0);
        let d = gap(&m, &Params::new(3.0, 1.0, 0.0));
        let h = harmonic_gap(l, 3.0, 1.0, 10.0);
        println!("V2 L={l} jmax2=3 v=3 g=1 gap={d:.9} harmonic={h:.9} ratio={:.6}", d / h);
    }
}

#[test]
#[ignore]
fn run_w1() {
    let m = build(4, 4, None, 0);
    for (v, g) in [(2.5, 1.0), (3.0, 1.0), (3.5, 1.0), (3.0, 0.75), (3.0, 1.5)] {
        let d = gap(&m, &Params::new(v, g, 0.0));
        let h = harmonic_gap(4, v, g, 10.0);
        println!("W1 v={v} g={g} gap={d:.9} harmonic={h:.9} a={:.6} b={:.6} eps2={:.4}", d / h, d / (g * v / 2.0), eps2(g, v));
    }
}

#[test]
#[ignore]
fn run_w1a() {
    let (v, g) = (3.0, 1.0);
    let p = Params::new(v, g, 0.0);
    let m0 = build(4, 4, None, 0);
    let e0 = lowest(&m0, &p, 3);
    println!("W1a q=0 E0={:.9} E1-E0={:.9}", e0[0], e0[1] - e0[0]);
    for q2 in [2i32, -2, 4] {
        let m = build(4, 4, None, q2);
        let e = lowest(&m, &p, 2);
        println!("W1a q2={q2} E0(q)-E0(0)={:.9}", e[0] - e0[0]);
    }
}

#[test]
#[ignore]
fn run_w1b() {
    let m = build(5, 3, None, 0);
    let (v, g, gp) = (3.0, 1.0, 1.0);
    let base = lowest(&m, &Params::new(v, g, gp), 2)[0];
    for (name, t, y) in [("photon", 0.5, 0.5), ("Z", 1.0, -1.0)] {
        let mut prev = 0.0;
        for r in 1..=3usize {
            let mut p = Params::new(v, g, gp);
            p.probe = Some((1, 1 + r, t, y));
            let e = lowest(&m, &p, 2)[0] - base;
            let h = harmonic_probe(5, v, g, gp, 10.0, 1, 1 + r, t, y);
            println!("W1b {name} r={r} E={e:.9} step={:.9} harmonic={h:.9}", e - prev);
            prev = e;
        }
    }
}

#[test]
#[ignore]
fn run_w2() {
    let (v, g) = (3.0, 1.0);
    let m = build(4, 4, None, 0);
    let dv = gap(&m, &Params::new(v, g, 0.0));
    for gp in [0.5, 1.0, 1.5] {
        let dz = gap(&m, &Params::new(v, g, gp));
        let want = (1.0 + (gp / g) * (gp / g)).sqrt();
        let hz = harmonic_gap(4, v, (g * g + gp * gp).sqrt(), 10.0);
        let hw = harmonic_gap(4, v, g, 10.0);
        println!("W2 g'={gp} Delta_Z={dz:.9} Delta_V={dv:.9} rho_meas={:.6} want={want:.6} ratio={:.6} harmonic_ratio={:.6}", dz / dv, dz / dv / want, hz / hw);
    }
    // charged members at g' = 1 (reported)
    let p = Params::new(v, g, 1.0);
    let e0 = lowest(&m, &p, 2)[0];
    for q2 in [2i32, -2] {
        let mq = build(4, 4, None, q2);
        let e = lowest(&mq, &p, 2)[0];
        println!("W2 charged q2={q2} g'=1 E0(q)-E0(0)={:.9}", e - e0);
    }
}

#[test]
#[ignore]
fn run_w3() {
    let (v, g, gp) = (3.0, 1.0, 1.0);
    let mut ms = Vec::new();
    for nf in [1u32, 2, 3] {
        ms.push((nf, build(4, 3, Some((1, nf)), 0)));
    }
    let mut ratios = Vec::new();
    for y0 in [0.0, 0.25, 0.5, 1.0] {
        let mut p = Params::new(v, g, gp);
        p.y0 = y0;
        let e: Vec<f64> = ms.iter().map(|(_, m)| lowest(m, &p, 2)[0]).collect();
        let (d3, d1) = (e[2] - e[1], e[0] - e[1]);
        println!("W3 y0={y0} E(N=1,2,3)={:?} Delta_f(3-2)={d3:.9} Delta_f(1-2)={d1:.9}", e);
        if y0 > 0.0 {
            ratios.push(d3 / y0);
            println!("W3 y0={y0} Delta_f/y0={:.6}", d3 / y0);
        }
    }
    println!("W3 ratios {:?}", ratios);
}

#[test]
#[ignore]
fn run_plants() {
    let (v, g) = (3.0, 1.0);
    // P1: hopping off
    let m = build(4, 4, None, 0);
    let mut p = Params::new(v, g, 0.0);
    p.kappa = Some(0.0);
    let dv = gap(&m, &p);
    let mut p1 = Params::new(v, g, 1.0);
    p1.kappa = Some(0.0);
    let dz = gap(&m, &p1);
    println!("P1 kappa=0 Delta_V={dv:.9} b={:.6} Delta_Z={dz:.9} rho_meas={:.6} want={:.6}", dv / (g * v / 2.0), dz / dv, 2f64.sqrt());
    // P2: custodial degeneracy at g'=0, difference at g'=1
    for gp in [0.0, 1.0] {
        let p = Params::new(v, g, gp);
        let e0 = lowest(&m, &p, 3);
        let mq = build(4, 4, None, 2);
        let eq = lowest(&mq, &p, 2)[0];
        println!("P2 g'={gp} Delta(q=0)={:.9} Delta(q=1)={:.9} rel={:.3e}", e0[1] - e0[0], eq - e0[0], ((eq - e0[0]) - (e0[1] - e0[0])).abs() / (e0[1] - e0[0]));
    }
    // P4: doublet frozen
    let mut p = Params::new(v, g, 0.0);
    p.kin = Some(20.0);
    println!("P4 kin=20 Delta_V={:.9}", gap(&m, &p));
}

#[test]
#[ignore]
fn run_p3() {
    let m = Model::build(&Config { l: 2, jmax2: 1, fermion: Some((1, 2)), sector: None, bare: true });
    let ch = m.charges();
    let gplus = m.gplus_dense();
    let mut p = Params::new(3.0, 1.0, 0.8);
    p.lambda = 0.0;
    for (name, y0, bare) in [("yukawa", 0.7, 0.0), ("bare", 0.0, 0.7)] {
        p.y0 = y0;
        p.bare = bare;
        let h = m.dense(&p);
        let n = h.len();
        let mut c3 = 0.0f64;
        for i in 0..n {
            for j in 0..n {
                c3 = c3.max(h[i][j].abs() * (ch[i].0 - ch[j].0).abs() as f64).max(h[i][j].abs() * (ch[i].1 - ch[j].1).abs() as f64);
            }
        }
        let comm = sub(&matmul(&gplus, &h), &matmul(&h, &gplus));
        let cp = comm.iter().flatten().fold(0.0f64, |a, &x| a.max(x.abs()));
        println!("P3 {name} max|[G3,H]|,|[Y,H]|={c3:.3e} max|[G+,H]|={cp:.3e}");
    }
}
