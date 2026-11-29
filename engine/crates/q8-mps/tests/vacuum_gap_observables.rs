//! VACUUM-GAP-1 instrument tests, part 2: the lowest charge-zero excitation gap by DMRG with an
//! orthogonality penalty, the free chain's closed-form gap, the centre electric field and its
//! linear response to a small background, and the `M_inf + c/N^2` extrapolation with its
//! leave-one-out error. Each is checked against an INDEPENDENT dense diagonalisation
//! (`tests/vg_common`) at sizes the dense build can reach, or against a closed form.
//!
//! Written BEFORE the code (`q8_mps::gap`, `q8_mps::extrapolate`, `schwinger::free_gap_exact` do
//! not exist when this file is first committed).
mod vg_common;
use q8_mps::extrapolate::box_fit;
use q8_mps::gap::GapOptions;
use q8_mps::schwinger::{free_gap_exact, Mutation, Schwinger};
use vg_common::*;

fn opts(chi: usize) -> GapOptions {
    GapOptions { chi_max: chi, max_sweeps: 30, tol: 1e-12 }
}

/// The DMRG gap (a first excited state found by an orthogonality penalty against the DMRG
/// ground state) equals the exact `Q = 0` gap, for the massless, shifted and massive chain, with
/// and without a background, with and without the Coulomb term. `chi = 32` is exact at `N <= 10`.
#[test]
fn the_penalised_gap_equals_exact_diagonalisation() {
    let mut worst = 0.0f64;
    for &n in &[8usize, 10] {
        for &x in &[0.7, 4.0] {
            for &mu in &[0.0, -0.25, 0.6] {
                for &alpha in &[0.0, 0.2] {
                    for &mutation in &[Mutation::None, Mutation::CoulombOff] {
                        let s = Schwinger::new(n, x, vec![]).with_mu(mu).with_alpha(alpha).with_mutation(mutation);
                        let e = lowest_in_q0(&dense(&s), n, 2);
                        let r = s.gap(&opts(32)).expect("gap");
                        let (de0, dgap) = ((r.e0 - e[0]).abs(), (r.gap - (e[1] - e[0])).abs());
                        assert!(de0 <= 1e-8 && dgap <= 1e-7,
                            "N={n} x={x} mu={mu} alpha={alpha} {mutation:?}: E0 off by {de0:e}, gap off by {dgap:e} (dmrg {} vs ED {})", r.gap, e[1] - e[0]);
                        assert!(r.overlap.abs() <= 1e-6, "the excited state must be orthogonal to the ground state, overlap {}", r.overlap);
                        assert!((r.e1_expectation - r.e1).abs() <= 1e-7, "E1 from the penalised solve vs <H> of the state");
                        worst = worst.max(dgap);
                    }
                }
            }
        }
    }
    println!("worst DMRG-vs-ED gap difference: {worst:e}");
}

/// The free (Coulomb-off) chain: `H^2 = T^2 + mu^2` (hopping anticommutes with the staggered sign),
/// so the open chain's single-particle levels are `+-sqrt(mu^2 + 4x^2 cos^2(pi j/(N+1)))` and the
/// lowest charge-zero excitation is one particle-hole pair at `j = N/2`:
/// `gap(N) = 2 sqrt(mu^2 + 4 x^2 sin^2(pi/(2(N+1))))`, `-> 2 |mu|`.
#[test]
fn the_free_chains_closed_form_equals_exact_diagonalisation_and_the_dmrg() {
    for &n in &[6usize, 8, 10] {
        for &(x, mu) in &[(1.3, 0.9), (4.0, 2.5), (0.5, -1.7)] {
            let s = Schwinger::new(n, x, vec![]).with_mu(mu).with_mutation(Mutation::CoulombOff);
            let e = lowest_in_q0(&dense(&s), n, 2);
            let exact = free_gap_exact(n, x, mu);
            assert!((e[1] - e[0] - exact).abs() <= 1e-9, "N={n} x={x} mu={mu}: ED {} vs closed form {exact}", e[1] - e[0]);
        }
    }
    // the DMRG on a chain beyond dense reach, at the campaign's bond dimension (chi = 32 is off by
    // 3.8e-7 here, truncation: at chi = 64 the same point agrees to 1e-7, checked once, 140 s)
    let s = Schwinger::new(24, 2.0, vec![]).with_mu(1.1).with_mutation(Mutation::CoulombOff);
    let r = s.gap(&opts(32)).expect("gap");
    let exact = free_gap_exact(24, 2.0, 1.1);
    assert!((r.gap - exact).abs() <= 1e-6, "N=24 DMRG {} vs closed form {exact}", r.gap);
    // and the limit
    assert!((free_gap_exact(100_000, 49.0, 4.0) - 8.0).abs() <= 1e-5);
}

/// `link_field` is `<L_n> + alpha` on the `N - 1` links, `centre_field` its two-link mean at
/// `c = N/2 - 1, N/2`, both against the exact ground-state expectation.
#[test]
fn the_link_field_equals_the_exact_expectation() {
    for &(n, x, mu, alpha) in &[(8usize, 0.7, 0.0, 0.0), (8, 4.0, -0.25, 0.3), (10, 1.5, 0.6, -0.2)] {
        let s = Schwinger::new(n, x, vec![]).with_mu(mu).with_alpha(alpha);
        let h = dense(&s);
        let v = ground_vector_q0(&h, n);
        let mut exact = vec![0.0; n - 1];
        for (b, &amp) in v.iter().enumerate() {
            let mut acc = 0.0;
            for k in 0..n - 1 {
                acc += 0.5 * (sz(b, k) + stag(k));
                exact[k] += amp * amp * (acc + alpha);
            }
        }
        let (_, res) = s.ground_energy(32, 40, 1e-12).expect("sweep");
        let f = s.link_field(&res.tensors);
        assert_eq!(f.len(), n - 1);
        for k in 0..n - 1 {
            assert!((f[k] - exact[k]).abs() <= 1e-7, "N={n} link {k}: dmrg {} vs ED {}", f[k], exact[k]);
        }
        let c = n / 2 - 1;
        assert!((s.centre_field(&res.tensors) - 0.5 * (exact[c] + exact[c + 1])).abs() <= 1e-7);
    }
}

/// `w0 = d E_c / d alpha` by the odd part at `+-delta`, against the same difference of exact
/// fields; the all-links mean obeys `E0''(alpha) = 2 (N - 1) w0_mean`; and a HEAVY staggered
/// mass pins the charges so the field is unscreened and `w0 = 1` exactly.
#[test]
fn the_field_response_is_the_difference_quotient_and_obeys_its_sum_rule() {
    let (n, x, mu, delta) = (8usize, 1.0, 0.0, 0.02);
    let fields = |alpha: f64| {
        let s = Schwinger::new(n, x, vec![]).with_mu(mu).with_alpha(alpha);
        let v = ground_vector_q0(&dense(&s), n);
        let mut f = vec![0.0; n - 1];
        for (b, &amp) in v.iter().enumerate() {
            let mut acc = 0.0;
            for k in 0..n - 1 {
                acc += 0.5 * (sz(b, k) + stag(k));
                f[k] += amp * amp * (acc + alpha);
            }
        }
        f
    };
    let (fp, fm) = (fields(delta), fields(-delta));
    let c = n / 2 - 1;
    let exact_centre = (0.5 * (fp[c] + fp[c + 1]) - 0.5 * (fm[c] + fm[c + 1])) / (2.0 * delta);
    let s = Schwinger::new(n, x, vec![]).with_mu(mu);
    let r = s.field_response(&opts(32), delta).expect("response");
    assert!((r.w0_centre - exact_centre).abs() <= 1e-6, "centre: dmrg {} vs ED {exact_centre}", r.w0_centre);
    // the sum rule, in the regime where the second difference is clean (x = 49)
    let s49 = Schwinger::new(10, 49.0, vec![]).with_mu(-0.25);
    let r49 = s49.field_response(&opts(32), delta).expect("response");
    assert!((r49.w0_mean - r49.e0_second_over_2n1).abs() <= 1e-6,
        "E0''/(2(N-1)) = {} vs mean-field slope {}", r49.e0_second_over_2n1, r49.w0_mean);
    // the heavy-mass plant: staggered mass mu = 40 pins every charge, nothing screens
    let heavy = Schwinger::new(12, 1.0, vec![]).with_mu(40.0);
    let rh = heavy.field_response(&opts(32), delta).expect("response");
    assert!((rh.w0_centre - 1.0).abs() <= 1e-3, "a heavy chain is unscreened: w0 = {}", rh.w0_centre);
}

/// The open-box law `gap(N) = M_inf + c/N^2` by least squares, with the leave-one-out error: the
/// largest `|M_inf(subset) - M_inf(all)|` over the refits that leave one size out.
#[test]
fn the_box_fit_recovers_synthetic_data_and_reports_its_leave_one_out_error() {
    // exact law: recovered, no leave-one-out error
    let sizes = [40usize, 56, 72];
    let exact: Vec<f64> = sizes.iter().map(|&n| 0.6 + 30.0 / (n * n) as f64).collect();
    let f = box_fit(&sizes, &exact);
    assert!((f.m_inf - 0.6).abs() <= 1e-12 && (f.c - 30.0).abs() <= 1e-9 && f.loo <= 1e-12, "{f:?}");
    // with a 1/N^4 term the fit is biased; compare with an independent hand solve
    let data: Vec<f64> = sizes.iter().map(|&n| 0.6 + 30.0 / (n * n) as f64 + 4000.0 / (n as f64).powi(4)).collect();
    let f = box_fit(&sizes, &data);
    let two = |i: usize, j: usize| -> f64 {
        // exact two-point solve of g = M + c u, u = 1/N^2
        let (ui, uj) = (1.0 / (sizes[i] * sizes[i]) as f64, 1.0 / (sizes[j] * sizes[j]) as f64);
        let c = (data[i] - data[j]) / (ui - uj);
        data[i] - c * ui
    };
    // the 3-point least squares by the normal equations, written out
    let u: Vec<f64> = sizes.iter().map(|&n| 1.0 / (n * n) as f64).collect();
    let (su, suu) = (u.iter().sum::<f64>(), u.iter().map(|v| v * v).sum::<f64>());
    let (sg, sug) = (data.iter().sum::<f64>(), u.iter().zip(&data).map(|(a, b)| a * b).sum::<f64>());
    let det = 3.0 * suu - su * su;
    let m_all = (suu * sg - su * sug) / det;
    assert!((f.m_inf - m_all).abs() <= 1e-12, "{} vs {m_all}", f.m_inf);
    let loo = [two(1, 2), two(0, 2), two(0, 1)].iter().map(|m| (m - m_all).abs()).fold(0.0, f64::max);
    assert!((f.loo - loo).abs() <= 1e-12, "loo {} vs {loo}", f.loo);
    assert!(f.loo > 1e-6, "a biased fit must report a nonzero error");
    println!("synthetic: fit {} (truth 0.6), loo {}", f.m_inf, f.loo);
}

#[test]
#[should_panic]
fn the_box_fit_refuses_fewer_than_three_sizes() {
    box_fit(&[40, 56], &[0.7, 0.68]);
}
