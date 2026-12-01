//! VACUUM-GAP-1 instrument tests, part 1: the staggered mass `mu` and the uniform background
//! `alpha` in the Schwinger MPO, and the operator identity that fixes the hidden mass.
//!
//! Written BEFORE the code (the `with_mu`, `with_alpha` builders and the `mu`, `alpha` fields do
//! not exist when this file is first committed; it does not compile until they do).
//!
//! The identity (derivation in `conformance/crystal/VACUUM_GAP1_PREREG_DRAFT.md` section 2):
//! with `S_n = (1/2) sum_{k<=n} sz_k` and `L_n = S_n + [n even]/2` (N even),
//! `(L_n + a)^2 = (S_n + a + 1/4)^2 + (-1)^n (1/2)(S_n + a + 1/4) + 1/16`, and summing over the
//! `N - 1` links,
//! `W(mu = 0, alpha) = x K + sum (S_n + alpha + 1/4)^2 + (1/8) sum (-1)^n sz_n + (1/8) sum sz_n
//!                     + (1/2)(alpha + 1/4) + (N-1)/16 + lam Q^2`.
//! The (1/8) staggered coefficient is `mu_hidden / 2` with `mu_hidden = +1/4`, so `W(mu = -1/4)`
//! has none. This test checks the sign and size of that shift AS MATRICES, entry by entry, and
//! refuses the wrong sign.
mod vg_common;
use q8_mps::schwinger::{Mutation, Schwinger};
use vg_common::*;

fn max_abs_diff(a: &[f64], b: &[f64]) -> f64 {
    a.iter().zip(b).map(|(p, q)| (p - q).abs()).fold(0.0, f64::max)
}

/// The MPO's dense contraction (plus the constant the MPO carries outside its tensors) is the
/// independent dense Hamiltonian, ENTRY BY ENTRY, with the mass and the background switched on.
#[test]
fn the_mpo_carries_mu_and_alpha_entry_by_entry() {
    let mut worst = 0.0f64;
    for &n in &[6usize, 8] {
        for &x in &[0.7, 49.0] {
            for &mu in &[0.0, -0.25, 0.25, 0.6] {
                for &alpha in &[0.0, 0.3, -0.4] {
                    for &mutation in &[Mutation::None, Mutation::CoulombOff] {
                        let s = Schwinger::new(n, x, vec![]).with_mu(mu).with_alpha(alpha).with_mutation(mutation);
                        let m = s.mpo().dense();
                        let reference = dense(&s);
                        let dim = 1usize << n;
                        let c = s.constant();
                        let mut d = 0.0f64;
                        for i in 0..dim {
                            for j in 0..dim {
                                let (bi, bj) = (mpo_index_to_bits(i, n), mpo_index_to_bits(j, n));
                                let add = if i == j { c } else { 0.0 };
                                d = d.max((m[i * dim + j] + add - reference[bi * dim + bj]).abs());
                            }
                        }
                        let scale = reference.iter().fold(0.0f64, |a, v| a.max(v.abs()));
                        let tol = 1e-12f64.max(8.0 * f64::EPSILON * scale);
                        assert!(d <= tol, "N={n} x={x} mu={mu} alpha={alpha} {mutation:?}: MPO vs dense differ by {d:e} (bar {tol:e})");
                        worst = worst.max(d);
                    }
                }
            }
        }
    }
    println!("worst MPO-vs-dense entry residual: {worst:e}");
}

/// THE IDENTITY, as matrices, at N = 6 and 8 and x = 0.7 and 49, to 1e-12 (absolute; where an entry
/// is large, as with the sector penalty lam Q^2 at x = 49, the bar is 8 machine epsilons of the
/// largest entry, i.e. rounding of the entry itself, and the test prints both): the "massless"
/// chain (mu = 0) equals the explicit form with the (1/8) staggered term; therefore the chain
/// at mu = -1/4 has none.
#[test]
fn the_massless_chain_carries_one_eighth_staggered_term() {
    let mut worst = 0.0f64;
    for &n in &[6usize, 8] {
        for &x in &[0.7, 49.0] {
            for &alpha in &[0.0, 0.3, -0.4] {
                // mu = 0 is the explicit form WITH the (1/8) term
                let s0 = Schwinger::new(n, x, vec![]).with_alpha(alpha);
                let d0 = max_abs_diff(&dense(&s0), &dense_identity_rhs(&s0, 0.125));
                // mu = -1/4 is the explicit form with NO staggered term
                let sm = Schwinger::new(n, x, vec![]).with_alpha(alpha).with_mu(-0.25);
                let dm = max_abs_diff(&dense(&sm), &dense_identity_rhs(&sm, 0.0));
                // and the same through the engine's MPO, not just the dense reference
                let dim = 1usize << n;
                let mpo0 = s0.mpo().dense();
                let rhs0 = dense_identity_rhs(&s0, 0.125);
                let mut dmpo = 0.0f64;
                for i in 0..dim {
                    for j in 0..dim {
                        let (bi, bj) = (mpo_index_to_bits(i, n), mpo_index_to_bits(j, n));
                        let add = if i == j { s0.constant() } else { 0.0 };
                        dmpo = dmpo.max((mpo0[i * dim + j] + add - rhs0[bi * dim + bj]).abs());
                    }
                }
                let scale = rhs0.iter().fold(0.0f64, |a, v| a.max(v.abs()));
                let tol = 1e-12f64.max(8.0 * f64::EPSILON * scale);
                assert!(d0 <= tol && dm <= tol && dmpo <= tol,
                    "N={n} x={x} alpha={alpha}: mu=0 residual {d0:e}, mu=-1/4 residual {dm:e}, MPO residual {dmpo:e} (bar {tol:e})");
                worst = worst.max(d0).max(dm).max(dmpo);
            }
        }
    }
    println!("worst identity residual: {worst:e}");
}

/// The wrong sign and the wrong size are refused: mu = +1/4 does NOT reduce to the no-offset
/// form, and neither does mu = 0 with the no-offset form.
#[test]
fn the_wrong_sign_and_the_wrong_size_are_refused() {
    let n = 6;
    let wrong_sign = Schwinger::new(n, 0.7, vec![]).with_mu(0.25);
    assert!(max_abs_diff(&dense(&wrong_sign), &dense_identity_rhs(&wrong_sign, 0.0)) > 0.5);
    let unshifted = Schwinger::new(n, 0.7, vec![]);
    assert!(max_abs_diff(&dense(&unshifted), &dense_identity_rhs(&unshifted, 0.0)) > 0.5);
    // the hidden coefficient is exactly (mu + 1/4)/2: a mass mu = -1/8 leaves 1/16
    let half = Schwinger::new(n, 0.7, vec![]).with_mu(-0.125);
    assert!(max_abs_diff(&dense(&half), &dense_identity_rhs(&half, 0.0625)) <= 1e-12);
}

/// The background alpha acts as a uniform flux on every link: it equals the static-charge
/// flux of a charge list that puts one unit of eps on every link, up to the constant.
#[test]
fn alpha_is_a_uniform_link_flux() {
    let a = Schwinger::new(6, 2.0, vec![]).with_alpha(0.3);
    assert!((a.constant() - 5.0 * 0.09).abs() <= 1e-14, "constant() must carry (N-1) alpha^2");
    let fl = a.background_flux();
    assert!(fl[..5].iter().all(|&e| (e - 0.3).abs() <= 1e-15));
}
