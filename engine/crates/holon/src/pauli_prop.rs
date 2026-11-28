//! PAULI-PROP — Certified Sparse Pauli Propagation in the Heisenberg picture (`n <= 64`).
//!
//! Back-propagates a computational-basis observable `O` through a Clifford+T circuit `U`
//! (`O -> U† O U`) represented as a sparse sum of Hermitian Pauli strings `(x_mask, z_mask)`
//! with real coefficients. Clifford gates are exact `O(1)` bit operations (zero branching);
//! `T`/`Tdg` gates branch only on anticommuting strings (`X`/`Y` on target).
//!
//! **Certificate (Shao–Cheng–Liu `arXiv:2510.22311`, Xia et al. `arXiv:2611.15080`):**
//! Every Hermitian Pauli string satisfies `‖P‖_op = 1` and `|⟨0…0|P|0…0⟩| ∈ {0, 1}`. By
//! unitarity of the remaining gates, dropping a Pauli term with coefficient `c` at any step
//! shifts `⟨0…0|U† O U|0…0⟩` by at most `|c|`. Accumulating `dropped_l1 += |c|` across all
//! pruned terms yields a rigorous upper bound `|value - exact| <= certificate`.

use crate::affine::Gate;
use crate::sector::Observable;
use std::collections::HashMap;
use std::time::{Duration, Instant};

const INV_SQRT2: f64 = std::f64::consts::FRAC_1_SQRT_2;

/// Output of one certified Sparse Pauli Propagation run.
#[derive(Clone, Debug)]
pub struct PauliPropRun {
    pub value: Option<f64>,
    /// Rigorous `L1` error certificate (`dropped_l1` scaled by `2^{-k}` for a `k`-qubit marginal).
    pub certificate: f64,
    pub max_terms_seen: usize,
    pub final_terms: usize,
    pub pruned_terms: u64,
    pub wall: f64,
}

/// Apply `g† P g` for a Clifford gate `g`, returning `(new_x, new_z, sign_flip)`.
#[inline]
fn conj_clifford(g: Gate, mut x: u64, mut z: u64) -> (u64, u64, bool) {
    match g {
        Gate::X(q) => {
            let bit = 1u64 << q;
            (x, z, (z & bit) != 0)
        }
        Gate::Z(q) => {
            let bit = 1u64 << q;
            (x, z, (x & bit) != 0)
        }
        Gate::H(q) => {
            let bit = 1u64 << q;
            let xb = (x & bit) != 0;
            let zb = (z & bit) != 0;
            if xb != zb {
                x ^= bit;
                z ^= bit;
            }
            (x, z, xb && zb)
        }
        Gate::S(q) => {
            // S† X S = -Y, S† Y S = +X, S† Z S = Z
            let bit = 1u64 << q;
            let xb = (x & bit) != 0;
            let zb = (z & bit) != 0;
            if xb {
                z ^= bit;
                (x, z, !zb)
            } else {
                (x, z, false)
            }
        }
        Gate::Sdg(q) => {
            // S X S† = +Y, S Y S† = -X, S Z S† = Z
            let bit = 1u64 << q;
            let xb = (x & bit) != 0;
            let zb = (z & bit) != 0;
            if xb {
                z ^= bit;
                (x, z, zb)
            } else {
                (x, z, false)
            }
        }
        Gate::Cx(c, t) => {
            let cb = 1u64 << c;
            let tb = 1u64 << t;
            let xc = (x & cb) != 0;
            let zc = (z & cb) != 0;
            let xt = (x & tb) != 0;
            let zt = (z & tb) != 0;
            let flip = xc && zt && (zc == xt);
            if xc {
                x ^= tb;
            }
            if zt {
                z ^= cb;
            }
            (x, z, flip)
        }
        Gate::T(_) | Gate::Tdg(_) => unreachable!("non-Clifford handled in branch loop"),
    }
}

/// Propagate a single Pauli-Z string `(0, z_init)` backwards through `gates` with pruning
/// parameters `trunc_tol` (drop terms with `|c| < trunc_tol`) and `max_terms` (keep top
/// `max_terms` by `|c|` after each `T`/`Tdg` layer). Returns `None` on deadline timeout.
pub fn propagate_pauli_z(
    n: usize,
    gates: &[Gate],
    z_init: u64,
    trunc_tol: f64,
    max_terms: usize,
    deadline: Option<Instant>,
) -> Option<(f64, f64, usize, usize, u64)> {
    assert!(n <= 64, "pauli_prop supports n <= 64 qubits, got {n}");
    let mut terms: HashMap<(u64, u64), f64> = HashMap::new();
    terms.insert((0u64, z_init), 1.0);
    let mut dropped_l1 = 0.0f64;
    let mut max_seen = 1usize;
    let mut pruned_count = 0u64;

    for (step, &g) in gates.iter().rev().enumerate() {
        if step % 16 == 0 && deadline.is_some_and(|d| Instant::now() >= d) {
            return None;
        }
        match g {
            Gate::T(q) | Gate::Tdg(q) => {
                let bit = 1u64 << q;
                let is_t = matches!(g, Gate::T(_));
                let mut next: HashMap<(u64, u64), f64> = HashMap::with_capacity(terms.len() * 2);
                for ((x, z), c) in terms.drain() {
                    if c == 0.0 {
                        continue;
                    }
                    if (x & bit) == 0 {
                        // I or Z commutes with T / Tdg
                        *next.entry((x, z)).or_insert(0.0) += c;
                    } else {
                        // X=(1,0), Y=(1,1)
                        // T† X T = (X - Y)/√2,  T† Y T = (Y + X)/√2
                        // T X T† = (X + Y)/√2,  T Y T† = (Y - X)/√2
                        let is_y = (z & bit) != 0;
                        let s_same = INV_SQRT2 * c;
                        let s_other = if is_t == is_y {
                            INV_SQRT2 * c
                        } else {
                            -INV_SQRT2 * c
                        };
                        *next.entry((x, z)).or_insert(0.0) += s_same;
                        *next.entry((x, z ^ bit)).or_insert(0.0) += s_other;
                    }
                }
                // Drop near-zero / below-tolerance terms and charge |c| to dropped_l1.
                if trunc_tol > 0.0 {
                    next.retain(|_, c| {
                        let ac = c.abs();
                        if ac < trunc_tol {
                            dropped_l1 += ac;
                            pruned_count += 1;
                            false
                        } else {
                            true
                        }
                    });
                } else {
                    next.retain(|_, c| c.abs() > 1e-16);
                }
                // Cap map size at max_terms by dropping smallest |c| terms and charging |c|.
                if max_terms > 0 && next.len() > max_terms {
                    let mut vec: Vec<((u64, u64), f64)> = next.into_iter().collect();
                    vec.sort_by(|a, b| b.1.abs().total_cmp(&a.1.abs()));
                    for &(_, c) in &vec[max_terms..] {
                        dropped_l1 += c.abs();
                        pruned_count += 1;
                    }
                    vec.truncate(max_terms);
                    terms = vec.into_iter().collect();
                } else {
                    terms = next;
                }
                max_seen = max_seen.max(terms.len());
            }
            cliff => {
                let mut next: HashMap<(u64, u64), f64> = HashMap::with_capacity(terms.len());
                for ((x, z), c) in terms.drain() {
                    let (nx, nz, flip) = conj_clifford(cliff, x, z);
                    let nc = if flip { -c } else { c };
                    *next.entry((nx, nz)).or_insert(0.0) += nc;
                }
                terms = next;
            }
        }
    }

    // Expectation value on |0…0⟩: ⟨0…0|P|0…0⟩ = 1 iff x_mask == 0, else 0.
    let val: f64 = terms
        .iter()
        .filter(|(&(x, _), _)| x == 0)
        .map(|(_, &c)| c)
        .sum();
    Some((val, dropped_l1, max_seen, terms.len(), pruned_count))
}

/// Evaluate a computational-basis marginal `Observable::Marginal { qubits, bits }` via
/// Certified Sparse Pauli Propagation (`Π = 2^{-k} Σ_{S ⊆ qubits} (-1)^{bits·S} Z_S`).
pub fn pauli_prop_marginal(
    n: usize,
    gates: &[Gate],
    obs: &Observable,
    trunc_tol: f64,
    max_terms: usize,
    cap: Duration,
) -> PauliPropRun {
    let t0 = Instant::now();
    let deadline = Some(t0 + cap);
    let Observable::Marginal { qubits, bits } = obs else {
        panic!("pauli_prop_marginal expects Observable::Marginal");
    };
    let k = qubits.len();
    assert!(k <= 10, "marginal size k={k} too large for 2^k Pauli expansion");
    let scale = 1.0 / ((1u64 << k) as f64);
    let mut sum_val = 0.0f64;
    let mut sum_cert = 0.0f64;
    let mut max_seen = 0usize;
    let mut final_terms = 0usize;
    let mut pruned_terms = 0u64;

    for mask in 0u64..(1u64 << k) {
        let mut z_init = 0u64;
        let mut parity = false;
        for j in 0..k {
            if (mask >> j) & 1 == 1 {
                z_init |= 1u64 << qubits[j];
                parity ^= bits[j];
            }
        }
        let sign = if parity { -1.0 } else { 1.0 };
        if z_init == 0 {
            // Identity term: ⟨0|U† I U|0⟩ = 1 exactly, zero cost.
            sum_val += sign * 1.0;
            continue;
        }
        match propagate_pauli_z(n, gates, z_init, trunc_tol, max_terms, deadline) {
            Some((v, cert, ms, ft, pt)) => {
                sum_val += sign * v;
                sum_cert += cert;
                max_seen = max_seen.max(ms);
                final_terms += ft;
                pruned_terms += pt;
            }
            None => {
                return PauliPropRun {
                    value: None,
                    certificate: f64::INFINITY,
                    max_terms_seen: max_seen,
                    final_terms,
                    pruned_terms,
                    wall: t0.elapsed().as_secs_f64(),
                };
            }
        }
    }

    PauliPropRun {
        value: Some(scale * sum_val),
        certificate: crate::acuity::nudge_up(scale * sum_cert),
        max_terms_seen: max_seen,
        final_terms,
        pruned_terms,
        wall: t0.elapsed().as_secs_f64(),
    }
}
