//! PAULI-PROP — Certified Sparse Pauli Propagation in the Heisenberg picture (`n <= 256`).
//!
//! Back-propagates a Pauli observable `O` through a Clifford+T or arbitrary-angle
//! (`Rx`/`Ry`/`Rz` + Clifford) circuit `U` (`O -> U† O U`) represented as a sparse sum of
//! Hermitian Pauli strings `(x_mask, z_mask)` over `256`-bit bitmasks (`[u64; 4]`) with real
//! coefficients. Clifford gates are exact `O(1)` bit operations (zero branching); non-Clifford
//! rotations branch only on anticommuting strings.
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

/// Maximum qubits supported by [`PauliBits`] (`4 * 64 = 256`).
pub const MAX_QUBITS: usize = 256;

const INV_SQRT2: f64 = std::f64::consts::FRAC_1_SQRT_2;

/// 256-bit Pauli bitmask (`[u64; 4]`, zero heap allocation, `Copy + Eq + Hash`).
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Hash)]
pub struct PauliBits(pub [u64; 4]);

impl PauliBits {
    pub const ZERO: PauliBits = PauliBits([0; 4]);

    #[inline]
    pub fn from_u64(v: u64) -> Self {
        PauliBits([v, 0, 0, 0])
    }

    #[inline]
    pub fn single(q: usize) -> Self {
        let mut w = [0u64; 4];
        w[q >> 6] = 1u64 << (q & 63);
        PauliBits(w)
    }

    #[inline]
    pub fn is_zero(self) -> bool {
        (self.0[0] | self.0[1] | self.0[2] | self.0[3]) == 0
    }

    #[inline]
    pub fn get(self, q: usize) -> bool {
        ((self.0[q >> 6] >> (q & 63)) & 1) != 0
    }

    #[inline]
    pub fn set(&mut self, q: usize) {
        self.0[q >> 6] |= 1u64 << (q & 63);
    }

    #[inline]
    pub fn toggle(&mut self, q: usize) {
        self.0[q >> 6] ^= 1u64 << (q & 63);
    }
}

/// Gate set for general arbitrary-angle Heisenberg Pauli propagation (`n <= 256`).
#[derive(Clone, Copy, Debug)]
pub enum PauliGate {
    X(usize),
    Z(usize),
    H(usize),
    S(usize),
    Sdg(usize),
    Cx(usize, usize),
    Cz(usize, usize),
    T(usize),
    Tdg(usize),
    /// `exp(-i * theta/2 * X_q)`
    Rx(usize, f64),
    /// `exp(-i * theta/2 * Y_q)`
    Ry(usize, f64),
    /// `exp(-i * theta/2 * Z_q)`
    Rz(usize, f64),
}

impl From<Gate> for PauliGate {
    #[inline]
    fn from(g: Gate) -> Self {
        match g {
            Gate::X(q) => PauliGate::X(q),
            Gate::Z(q) => PauliGate::Z(q),
            Gate::H(q) => PauliGate::H(q),
            Gate::S(q) => PauliGate::S(q),
            Gate::Sdg(q) => PauliGate::Sdg(q),
            Gate::Cx(c, t) => PauliGate::Cx(c, t),
            Gate::T(q) => PauliGate::T(q),
            Gate::Tdg(q) => PauliGate::Tdg(q),
        }
    }
}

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

/// Apply `g† P g` for a Clifford `PauliGate`, returning `(new_x, new_z, sign_flip)`.
#[inline]
fn conj_clifford_256(g: PauliGate, mut x: PauliBits, mut z: PauliBits) -> (PauliBits, PauliBits, bool) {
    match g {
        PauliGate::X(q) => (x, z, z.get(q)),
        PauliGate::Z(q) => (x, z, x.get(q)),
        PauliGate::H(q) => {
            let xb = x.get(q);
            let zb = z.get(q);
            if xb != zb {
                x.toggle(q);
                z.toggle(q);
            }
            (x, z, xb && zb)
        }
        PauliGate::S(q) => {
            // S† X S = -Y, S† Y S = +X, S† Z S = Z
            let xb = x.get(q);
            let zb = z.get(q);
            if xb {
                z.toggle(q);
                (x, z, !zb)
            } else {
                (x, z, false)
            }
        }
        PauliGate::Sdg(q) => {
            // S X S† = +Y, S Y S† = -X, S Z S† = Z
            let xb = x.get(q);
            let zb = z.get(q);
            if xb {
                z.toggle(q);
                (x, z, zb)
            } else {
                (x, z, false)
            }
        }
        PauliGate::Cx(c, t) => {
            let xc = x.get(c);
            let zc = z.get(c);
            let xt = x.get(t);
            let zt = z.get(t);
            let flip = xc && zt && (zc == xt);
            if xc {
                x.toggle(t);
            }
            if zt {
                z.toggle(c);
            }
            (x, z, flip)
        }
        PauliGate::Cz(a, b) => {
            // CZ = H_b CX(a,b) H_b: X_a -> X_a Z_b, X_b -> Z_a X_b, Y_a -> Y_a Z_b, Y_b -> Z_a Y_b
            // Sign flip iff both a and b have X (i.e. X/Y on both): X_a X_b -> Y_a Y_b (-1),
            // X_a Y_b -> -Y_a X_b (+1? wait: (X_a Z_b)(Z_a Y_b) = (X_a Z_a)(Z_b Y_b) = (-i Y_a)(-i X_b) = -Y_a X_b)
            // Let's derive via H_b CX(a,b) H_b directly so sign is guaranteed exact!
            let (x1, z1, f1) = conj_clifford_256(PauliGate::H(b), x, z);
            let (x2, z2, f2) = conj_clifford_256(PauliGate::Cx(a, b), x1, z1);
            let (x3, z3, f3) = conj_clifford_256(PauliGate::H(b), x2, z2);
            (x3, z3, f1 ^ f2 ^ f3)
        }
        PauliGate::T(_)
        | PauliGate::Tdg(_)
        | PauliGate::Rx(..)
        | PauliGate::Ry(..)
        | PauliGate::Rz(..) => unreachable!("non-Clifford handled in branch loop"),
    }
}

fn prune_terms(
    next: &mut HashMap<(PauliBits, PauliBits), f64>,
    trunc_tol: f64,
    max_terms: usize,
    dropped_l1: &mut f64,
    pruned_count: &mut u64,
) -> HashMap<(PauliBits, PauliBits), f64> {
    if trunc_tol > 0.0 {
        next.retain(|_, c| {
            let ac = c.abs();
            if ac < trunc_tol {
                *dropped_l1 += ac;
                *pruned_count += 1;
                false
            } else {
                true
            }
        });
    } else {
        next.retain(|_, c| c.abs() > 1e-16);
    }
    if max_terms > 0 && next.len() > max_terms {
        let mut vec: Vec<((PauliBits, PauliBits), f64)> = next.drain().collect();
        vec.sort_by(|a, b| b.1.abs().total_cmp(&a.1.abs()));
        for &(_, c) in &vec[max_terms..] {
            *dropped_l1 += c.abs();
            *pruned_count += 1;
        }
        vec.truncate(max_terms);
        vec.into_iter().collect()
    } else {
        std::mem::take(next)
    }
}

/// Propagate any initial Pauli string `(x_init, z_init)` backwards through arbitrary
/// [`PauliGate`]s (`n <= 256`) with rigorous `L1` pruning certificate.
pub fn propagate_pauli_general(
    n: usize,
    gates: &[PauliGate],
    x_init: PauliBits,
    z_init: PauliBits,
    trunc_tol: f64,
    max_terms: usize,
    deadline: Option<Instant>,
) -> Option<(f64, f64, usize, usize, u64)> {
    assert!(n <= MAX_QUBITS, "pauli_prop supports n <= {MAX_QUBITS} qubits, got {n}");
    let mut terms: HashMap<(PauliBits, PauliBits), f64> = HashMap::new();
    terms.insert((x_init, z_init), 1.0);
    let mut dropped_l1 = 0.0f64;
    let mut max_seen = 1usize;
    let mut pruned_count = 0u64;

    for (step, &g) in gates.iter().rev().enumerate() {
        if step % 16 == 0 && deadline.is_some_and(|d| Instant::now() >= d) {
            return None;
        }
        match g {
            PauliGate::T(q) | PauliGate::Tdg(q) => {
                let is_t = matches!(g, PauliGate::T(_));
                let mut next: HashMap<(PauliBits, PauliBits), f64> =
                    HashMap::with_capacity(terms.len() * 2);
                for ((x, z), c) in terms.drain() {
                    if c == 0.0 {
                        continue;
                    }
                    if !x.get(q) {
                        *next.entry((x, z)).or_insert(0.0) += c;
                    } else {
                        let is_y = z.get(q);
                        let s_same = INV_SQRT2 * c;
                        let s_other = if is_t == is_y { INV_SQRT2 * c } else { -INV_SQRT2 * c };
                        *next.entry((x, z)).or_insert(0.0) += s_same;
                        let mut z2 = z;
                        z2.toggle(q);
                        *next.entry((x, z2)).or_insert(0.0) += s_other;
                    }
                }
                terms = prune_terms(&mut next, trunc_tol, max_terms, &mut dropped_l1, &mut pruned_count);
                max_seen = max_seen.max(terms.len());
            }
            PauliGate::Rz(q, theta) => {
                let (st, ct) = theta.sin_cos();
                let mut next: HashMap<(PauliBits, PauliBits), f64> =
                    HashMap::with_capacity(terms.len() * 2);
                for ((x, z), c) in terms.drain() {
                    if c == 0.0 {
                        continue;
                    }
                    if !x.get(q) {
                        *next.entry((x, z)).or_insert(0.0) += c;
                    } else {
                        // Rz† X Rz = cos(θ) X - sin(θ) Y,  Rz† Y Rz = cos(θ) Y + sin(θ) X
                        let is_y = z.get(q);
                        *next.entry((x, z)).or_insert(0.0) += ct * c;
                        let mut z2 = z;
                        z2.toggle(q);
                        *next.entry((x, z2)).or_insert(0.0) += if is_y { st * c } else { -st * c };
                    }
                }
                terms = prune_terms(&mut next, trunc_tol, max_terms, &mut dropped_l1, &mut pruned_count);
                max_seen = max_seen.max(terms.len());
            }
            PauliGate::Rx(q, theta) => {
                let (st, ct) = theta.sin_cos();
                let mut next: HashMap<(PauliBits, PauliBits), f64> =
                    HashMap::with_capacity(terms.len() * 2);
                for ((x, z), c) in terms.drain() {
                    if c == 0.0 {
                        continue;
                    }
                    if !z.get(q) {
                        // I or X commutes with Rx
                        *next.entry((x, z)).or_insert(0.0) += c;
                    } else {
                        // Rx† Z Rx = cos(θ) Z + sin(θ) Y,  Rx† Y Rx = cos(θ) Y - sin(θ) Z
                        let is_y = x.get(q);
                        *next.entry((x, z)).or_insert(0.0) += ct * c;
                        let mut x2 = x;
                        x2.toggle(q);
                        *next.entry((x2, z)).or_insert(0.0) += if is_y { -st * c } else { st * c };
                    }
                }
                terms = prune_terms(&mut next, trunc_tol, max_terms, &mut dropped_l1, &mut pruned_count);
                max_seen = max_seen.max(terms.len());
            }
            PauliGate::Ry(q, theta) => {
                let (st, ct) = theta.sin_cos();
                let mut next: HashMap<(PauliBits, PauliBits), f64> =
                    HashMap::with_capacity(terms.len() * 2);
                for ((x, z), c) in terms.drain() {
                    if c == 0.0 {
                        continue;
                    }
                    let xb = x.get(q);
                    let zb = z.get(q);
                    if xb == zb {
                        // I (0,0) or Y (1,1) commutes with Ry
                        *next.entry((x, z)).or_insert(0.0) += c;
                    } else {
                        // Ry† Z Ry = cos(θ) Z - sin(θ) X,  Ry† X Ry = cos(θ) X + sin(θ) Z
                        *next.entry((x, z)).or_insert(0.0) += ct * c;
                        let mut x2 = x;
                        let mut z2 = z;
                        x2.toggle(q);
                        z2.toggle(q);
                        *next.entry((x2, z2)).or_insert(0.0) += if xb { st * c } else { -st * c };
                    }
                }
                terms = prune_terms(&mut next, trunc_tol, max_terms, &mut dropped_l1, &mut pruned_count);
                max_seen = max_seen.max(terms.len());
            }
            cliff => {
                let mut next: HashMap<(PauliBits, PauliBits), f64> = HashMap::with_capacity(terms.len());
                for ((x, z), c) in terms.drain() {
                    let (nx, nz, flip) = conj_clifford_256(cliff, x, z);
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
        .filter(|(&(x, _), _)| x.is_zero())
        .map(|(_, &c)| c)
        .sum();
    Some((val, dropped_l1, max_seen, terms.len(), pruned_count))
}

/// Evaluate `⟨0…0|U† P U|0…0⟩` for a single Pauli string `(x_init, z_init)` on an arbitrary-angle
/// [`PauliGate`] circuit (`n <= 256`).
pub fn pauli_prop_expectation(
    n: usize,
    gates: &[PauliGate],
    x_init: PauliBits,
    z_init: PauliBits,
    trunc_tol: f64,
    max_terms: usize,
    cap: Duration,
) -> PauliPropRun {
    let t0 = Instant::now();
    match propagate_pauli_general(n, gates, x_init, z_init, trunc_tol, max_terms, Some(t0 + cap)) {
        Some((v, cert, ms, ft, pt)) => PauliPropRun {
            value: Some(v),
            certificate: crate::acuity::nudge_up(cert),
            max_terms_seen: ms,
            final_terms: ft,
            pruned_terms: pt,
            wall: t0.elapsed().as_secs_f64(),
        },
        None => PauliPropRun {
            value: None,
            certificate: f64::INFINITY,
            max_terms_seen: 0,
            final_terms: 0,
            pruned_terms: 0,
            wall: t0.elapsed().as_secs_f64(),
        },
    }
}

/// Backwards-compatible `n <= 64` helper for Clifford+T [`Gate`] slices with `u64` Z-mask.
pub fn propagate_pauli_z(
    n: usize,
    gates: &[Gate],
    z_init: u64,
    trunc_tol: f64,
    max_terms: usize,
    deadline: Option<Instant>,
) -> Option<(f64, f64, usize, usize, u64)> {
    assert!(n <= 64, "propagate_pauli_z takes u64 mask (n <= 64); use propagate_pauli_general for n <= 256");
    let pg: Vec<PauliGate> = gates.iter().copied().map(PauliGate::from).collect();
    propagate_pauli_general(n, &pg, PauliBits::ZERO, PauliBits::from_u64(z_init), trunc_tol, max_terms, deadline)
}

/// Evaluate a computational-basis marginal `Observable::Marginal { qubits, bits }` via
/// Certified Sparse Pauli Propagation (`n <= 256`).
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
    assert!(n <= MAX_QUBITS, "pauli_prop_marginal supports n <= {MAX_QUBITS} qubits, got {n}");
    let pg: Vec<PauliGate> = gates.iter().copied().map(PauliGate::from).collect();
    let scale = 1.0 / ((1u64 << k) as f64);
    let mut sum_val = 0.0f64;
    let mut sum_cert = 0.0f64;
    let mut max_seen = 0usize;
    let mut final_terms = 0usize;
    let mut pruned_terms = 0u64;

    for mask in 0u64..(1u64 << k) {
        let mut z_init = PauliBits::ZERO;
        let mut parity = false;
        for j in 0..k {
            if (mask >> j) & 1 == 1 {
                z_init.set(qubits[j]);
                parity ^= bits[j];
            }
        }
        let sign = if parity { -1.0 } else { 1.0 };
        if z_init.is_zero() {
            sum_val += sign * 1.0;
            continue;
        }
        match propagate_pauli_general(n, &pg, PauliBits::ZERO, z_init, trunc_tol, max_terms, deadline) {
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rx_ry_rz_exact_single_qubit_expectations() {
        let th = 0.73f64;
        let cap = Duration::from_secs(2);
        // ⟨0| Rx(θ)† Z Rx(θ) |0⟩ = cos(θ)
        let r_rx = pauli_prop_expectation(
            1,
            &[PauliGate::Rx(0, th)],
            PauliBits::ZERO,
            PauliBits::single(0),
            0.0,
            0,
            cap,
        );
        assert!((r_rx.value.unwrap() - th.cos()).abs() < 1e-12);
        // ⟨0| Ry(θ)† Z Ry(θ) |0⟩ = cos(θ)
        let r_ry = pauli_prop_expectation(
            1,
            &[PauliGate::Ry(0, th)],
            PauliBits::ZERO,
            PauliBits::single(0),
            0.0,
            0,
            cap,
        );
        assert!((r_ry.value.unwrap() - th.cos()).abs() < 1e-12);
        // ⟨+| Rz(θ)† X Rz(θ) |+⟩ = cos(θ)
        let r_rz = pauli_prop_expectation(
            1,
            &[PauliGate::H(0), PauliGate::Rz(0, th)],
            PauliBits::single(0),
            PauliBits::ZERO,
            0.0,
            0,
            cap,
        );
        assert!((r_rz.value.unwrap() - th.cos()).abs() < 1e-12);
    }

    #[test]
    fn rz_pi_over_4_matches_t_gate_and_256_qubit_support() {
        let cap = Duration::from_secs(2);
        let q = 250usize;
        let g_t = vec![PauliGate::H(q), PauliGate::T(q), PauliGate::H(q)];
        let g_rz = vec![PauliGate::H(q), PauliGate::Rz(q, std::f64::consts::FRAC_PI_4), PauliGate::H(q)];
        let rt = pauli_prop_expectation(256, &g_t, PauliBits::ZERO, PauliBits::single(q), 0.0, 0, cap);
        let rr = pauli_prop_expectation(256, &g_rz, PauliBits::ZERO, PauliBits::single(q), 0.0, 0, cap);
        assert!((rt.value.unwrap() - rr.value.unwrap()).abs() < 1e-12);
        assert!((rt.value.unwrap() - INV_SQRT2).abs() < 1e-12);
    }
}
