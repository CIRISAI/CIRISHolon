//! Shared INDEPENDENT dense reference for the VACUUM-GAP-1 tests: the Schwinger chain written
//! out over basis states, from the definition `W = x K + (mu/2) sum (-1)^n sz_n + sum (L_n + eps_n)^2
//! + lam Q^2`, sharing no code with `q8_mps::schwinger`'s MPO (it reads only the public FIELDS
//! `n, x, lam, mu, alpha, charges, mutation`). Basis index `b` has bit `k` set iff site `k` carries
//! `sz = +1`.
#![allow(dead_code)]

use q8_mps::eigen::jacobi_eigen;
use q8_mps::schwinger::{Mutation, Schwinger};

pub fn sz(b: usize, k: usize) -> f64 {
    if (b >> k) & 1 == 1 { 1.0 } else { -1.0 }
}

pub fn stag(k: usize) -> f64 {
    if k % 2 == 0 { 1.0 } else { -1.0 }
}

/// The static-charge flux on link `k`, summed from the charge list directly.
fn static_flux(s: &Schwinger, k: usize) -> f64 {
    s.charges.iter().filter(|&&(site, _)| site <= k).map(|&(_, q)| q as f64).sum()
}

/// The full Hamiltonian, constants included (`sum eps^2`, `alpha^2` terms), row-major `2^n x 2^n`.
pub fn dense(s: &Schwinger) -> Vec<f64> {
    let n = s.n;
    let dim = 1usize << n;
    let mut h = vec![0.0; dim * dim];
    for b in 0..dim {
        let mut acc = 0.0;
        let mut diag = 0.0;
        for k in 0..n {
            acc += 0.5 * (sz(b, k) + stag(k));
            if k < n - 1 {
                let eps = static_flux(s, k) + s.alpha;
                if s.mutation == Mutation::CoulombOff {
                    diag += 2.0 * eps * acc + eps * eps;
                } else {
                    diag += (acc + eps) * (acc + eps);
                }
            }
        }
        let q: f64 = (0..n).map(|k| 0.5 * (sz(b, k) + stag(k))).sum();
        diag += s.lam * q * q;
        diag += 0.5 * s.mu * (0..n).map(|k| stag(k) * sz(b, k)).sum::<f64>();
        h[b * dim + b] += diag;
        for k in 0..n - 1 {
            if ((b >> k) & 1) != ((b >> (k + 1)) & 1) {
                let b2 = b ^ (1 << k) ^ (1 << (k + 1));
                h[b2 * dim + b] += s.x;
            }
        }
    }
    h
}

/// The same operator through the explicit "S_n form" of the identity: the naive no-offset
/// Coulomb term in `S_n = (1/2) sum_{k<=n} sz_k` with the shift written out (see the test).
pub fn dense_identity_rhs(s: &Schwinger, staggered_coeff: f64) -> Vec<f64> {
    let n = s.n;
    let dim = 1usize << n;
    let mut h = vec![0.0; dim * dim];
    for b in 0..dim {
        let mut sn = 0.0;
        let mut diag = 0.0;
        for k in 0..n {
            sn += 0.5 * sz(b, k);
            if k < n - 1 {
                diag += (sn + s.alpha + 0.25) * (sn + s.alpha + 0.25);
            }
        }
        let q: f64 = (0..n).map(|k| 0.5 * (sz(b, k) + stag(k))).sum();
        let sum_sz: f64 = (0..n).map(|k| sz(b, k)).sum();
        let stag_sz: f64 = (0..n).map(|k| stag(k) * sz(b, k)).sum();
        // the two sector constants that the shift leaves behind: (1/8) sum sz = Q/4, and
        // (1/2)(alpha + 1/4) + (N-1)/16; they are part of the identity, not fitted
        diag += s.lam * q * q + staggered_coeff * stag_sz + sum_sz / 8.0 + 0.5 * (s.alpha + 0.25) + (n as f64 - 1.0) / 16.0;
        h[b * dim + b] += diag;
        for k in 0..n - 1 {
            if ((b >> k) & 1) != ((b >> (k + 1)) & 1) {
                let b2 = b ^ (1 << k) ^ (1 << (k + 1));
                h[b2 * dim + b] += s.x;
            }
        }
    }
    h
}

/// `Mpo::dense` builds by `kron(new_site_block, inner)`, so site `k` is bit `k` of its index (site 0
/// least significant), with physical index `s = 0` meaning `sz = +1`; this is the helper's own
/// basis index (bit `k` set iff `sz_k = +1`) for an MPO index.
pub fn mpo_index_to_bits(idx: usize, n: usize) -> usize {
    let mut b = 0usize;
    for k in 0..n {
        let digit = (idx >> k) & 1;
        if digit == 0 {
            b |= 1 << k;
        }
    }
    b
}

/// Indices of the `Q = 0` sector (`N/2` up spins).
pub fn q0_basis(n: usize) -> Vec<usize> {
    (0..1usize << n).filter(|b| b.count_ones() as usize == n / 2).collect()
}

/// The lowest `count` eigenvalues of `h` restricted to the `Q = 0` sector.
pub fn lowest_in_q0(h: &[f64], n: usize, count: usize) -> Vec<f64> {
    let idx = q0_basis(n);
    let m = idx.len();
    let dim = 1usize << n;
    let mut sub = vec![0.0; m * m];
    for (i, &bi) in idx.iter().enumerate() {
        for (j, &bj) in idx.iter().enumerate() {
            sub[i * m + j] = h[bi * dim + bj];
        }
    }
    let e = jacobi_eigen(sub, m);
    let mut v = e.values.clone();
    v.sort_by(|a, b| a.partial_cmp(b).unwrap());
    v.truncate(count);
    v
}

/// The Q = 0 ground-state vector (in the helper's basis, length `2^n`, zero off the sector).
pub fn ground_vector_q0(h: &[f64], n: usize) -> Vec<f64> {
    let idx = q0_basis(n);
    let m = idx.len();
    let dim = 1usize << n;
    let mut sub = vec![0.0; m * m];
    for (i, &bi) in idx.iter().enumerate() {
        for (j, &bj) in idx.iter().enumerate() {
            sub[i * m + j] = h[bi * dim + bj];
        }
    }
    let e = jacobi_eigen(sub, m);
    let mut order: Vec<usize> = (0..m).collect();
    order.sort_by(|&a, &b| e.values[a].partial_cmp(&e.values[b]).unwrap());
    let mut v = vec![0.0; dim];
    for (i, &bi) in idx.iter().enumerate() {
        v[bi] = e.vectors[order[0]][i];
    }
    v
}
