//! The horizon entropy per boundary cell of the walk. Campaign: evaluate the planar-cut entropy integral of the walk's filled band; one natural unit per cell is a cell of two Planck lengths.
//!
//! Stake: `conformance/unify/CELL1_STAKE.md`. Results: `conformance/unify/CELL1_RESULTS.md`.
//!
//! The filled negative-quasi-energy band of a two-component walk is `P(q) = (1 - n(q).sigma)/2`. A planar
//! cut normal to axis `a` leaves, for each transverse momentum, a chain along `a` with the 2x2 block
//! `P(q_a)`. The entropy of a block of `L` sites of that chain comes from the eigenvalues of its
//! correlation matrix (no mapping); the cell entropy `k` is the transverse average of the entropy of one cut.
//!
//! Sizes and cost: the correlation block is complex Hermitian `2L x 2L`; it is diagonalised through the
//! real symmetric `4L x 4L` embedding (Householder reduction, implicit QL, eigenvalues only), about
//! `(4/3)(4L)^3` flops and `(4L)^2` doubles: at `L = 192`, 4.7 MB. Std only.

use std::f64::consts::PI;

/// Which two-component band the cut is made on.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Row {
    /// The time-symmetric three-axis split walk `e^{-iX1/2} e^{-iX2/2} e^{-iX3} e^{-iX2/2} e^{-iX1/2}`.
    Walk,
    /// The naive two-component lattice fermion `H = sin(q).sigma`.
    Naive,
    /// The walk with the phase of ONE outer half-step reversed (plant P4: not time-symmetric).
    WalkWrongSign,
}

// ---------------------------------------------------------------------------------------------
// The walk's quaternion
// ---------------------------------------------------------------------------------------------

type Quat = (f64, [f64; 3]); // U = w - i v.sigma

fn qmul(a: Quat, b: Quat) -> Quat {
    let (w1, v1) = a;
    let (w2, v2) = b;
    let dot = v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2];
    let cr = [
        v1[1] * v2[2] - v1[2] * v2[1],
        v1[2] * v2[0] - v1[0] * v2[2],
        v1[0] * v2[1] - v1[1] * v2[0],
    ];
    (
        w1 * w2 - dot,
        [
            w1 * v2[0] + w2 * v1[0] + cr[0],
            w1 * v2[1] + w2 * v1[1] + cr[1],
            w1 * v2[2] + w2 * v1[2] + cr[2],
        ],
    )
}

/// `e^{-i theta sigma_axis}` as a quaternion.
fn rot(axis: usize, theta: f64) -> Quat {
    let mut v = [0.0; 3];
    v[axis] = theta.sin();
    (theta.cos(), v)
}

/// The walk's step as `U = w - i v.sigma`; `wrong` reverses the left outer half-step's phase.
pub fn walk_quat(q: [f64; 3], wrong: bool) -> (f64, [f64; 3]) {
    let l1 = rot(0, if wrong { -q[0] / 2.0 } else { q[0] / 2.0 });
    let r1 = rot(0, q[0] / 2.0);
    let a2 = rot(1, q[1] / 2.0);
    let b3 = rot(2, q[2]);
    qmul(qmul(qmul(qmul(l1, a2), b3), a2), r1)
}

/// The unit vector `n(q)` of the band and the size `|a|` (`sin omega` for the walk, `|d|` for the naive row).
pub fn nhat(row: Row, q: [f64; 3]) -> ([f64; 3], f64) {
    let v = match row {
        Row::Walk => walk_quat(q, false).1,
        Row::WalkWrongSign => walk_quat(q, true).1,
        Row::Naive => [q[0].sin(), q[1].sin(), q[2].sin()],
    };
    let s = (v[0] * v[0] + v[1] * v[1] + v[2] * v[2]).sqrt();
    if s < 1e-300 {
        ([0.0, 0.0, 1.0], 0.0)
    } else {
        ([v[0] / s, v[1] / s, v[2] / s], s)
    }
}

/// The number of points `q in {0, pi}^3` where the walk (or naive row) has a cone (`|a| = 0`).
pub fn count_cones(row: Row) -> usize {
    let mut n = 0;
    for b in 0..8 {
        let q = [
            if b & 1 == 1 { PI } else { 0.0 },
            if b & 2 == 2 { PI } else { 0.0 },
            if b & 4 == 4 { PI } else { 0.0 },
        ];
        if nhat(row, q).1 < 1e-12 {
            n += 1;
        }
    }
    n
}

// ---------------------------------------------------------------------------------------------
// Eigenvalues: real symmetric (Householder + implicit QL), complex Hermitian by embedding
// ---------------------------------------------------------------------------------------------

/// Eigenvalues of a real symmetric `n x n` matrix (row major; only the lower triangle is read; the
/// matrix is destroyed). Ascending order.
pub fn eig_sym(a: &mut [f64], n: usize) -> Vec<f64> {
    let mut d = vec![0.0; n];
    let mut e = vec![0.0; n];
    for i in (1..n).rev() {
        let l = i - 1;
        let mut h = 0.0;
        if l > 0 {
            let mut scale = 0.0;
            for k in 0..=l {
                scale += a[i * n + k].abs();
            }
            if scale == 0.0 {
                e[i] = a[i * n + l];
            } else {
                for k in 0..=l {
                    a[i * n + k] /= scale;
                    h += a[i * n + k] * a[i * n + k];
                }
                let f = a[i * n + l];
                let g = if f >= 0.0 { -h.sqrt() } else { h.sqrt() };
                e[i] = scale * g;
                h -= f * g;
                a[i * n + l] = f - g;
                let mut f = 0.0;
                for j in 0..=l {
                    let mut g = 0.0;
                    for k in 0..=j {
                        g += a[j * n + k] * a[i * n + k];
                    }
                    for k in (j + 1)..=l {
                        g += a[k * n + j] * a[i * n + k];
                    }
                    e[j] = g / h;
                    f += e[j] * a[i * n + j];
                }
                let hh = f / (h + h);
                for j in 0..=l {
                    let f = a[i * n + j];
                    let g = e[j] - hh * f;
                    e[j] = g;
                    for k in 0..=j {
                        a[j * n + k] -= f * e[k] + g * a[i * n + k];
                    }
                }
            }
        } else {
            e[i] = a[i * n + l];
        }
    }
    e[0] = 0.0;
    for i in 0..n {
        d[i] = a[i * n + i];
    }
    // implicit QL
    for i in 1..n {
        e[i - 1] = e[i];
    }
    if n > 0 {
        e[n - 1] = 0.0;
    }
    for l in 0..n {
        let mut iter = 0;
        loop {
            let mut m = l;
            while m + 1 < n {
                let dd = d[m].abs() + d[m + 1].abs();
                if e[m].abs() <= f64::EPSILON * dd {
                    break;
                }
                m += 1;
            }
            if m == l {
                break;
            }
            iter += 1;
            if iter > 200 {
                break;
            }
            let mut g = (d[l + 1] - d[l]) / (2.0 * e[l]);
            let mut r = g.hypot(1.0);
            g = d[m] - d[l] + e[l] / (g + if g >= 0.0 { r.abs() } else { -r.abs() });
            let (mut s, mut c, mut p) = (1.0, 1.0, 0.0);
            let mut i = m;
            let mut underflow = false;
            while i > l {
                i -= 1;
                let f = s * e[i];
                let b = c * e[i];
                r = f.hypot(g);
                e[i + 1] = r;
                if r == 0.0 {
                    d[i + 1] -= p;
                    e[m] = 0.0;
                    underflow = true;
                    break;
                }
                s = f / r;
                c = g / r;
                g = d[i + 1] - p;
                r = (d[i] - g) * s + 2.0 * c * b;
                p = s * r;
                d[i + 1] = g + p;
                g = c * r - b;
            }
            if underflow {
                continue;
            }
            d[l] -= p;
            e[l] = g;
            e[m] = 0.0;
        }
    }
    d.sort_by(|x, y| x.partial_cmp(y).unwrap());
    d
}

/// Eigenvalues of a complex Hermitian `n x n` matrix `A + iB` (row-major `re`, `im`), ascending.
pub fn eig_herm(re: &[f64], im: &[f64], n: usize) -> Vec<f64> {
    let m = 2 * n;
    let mut a = vec![0.0; m * m];
    for i in 0..n {
        for j in 0..n {
            let (x, y) = (re[i * n + j], im[i * n + j]);
            a[i * m + j] = x;
            a[(i + n) * m + (j + n)] = x;
            a[(i + n) * m + j] = y; // B
            a[i * m + (j + n)] = -y; // -B
        }
    }
    let ev = eig_sym(&mut a, m);
    // each eigenvalue appears twice
    ev.iter().step_by(2).copied().collect()
}

/// `-Sum [nu ln nu + (1-nu) ln(1-nu)]`.
pub fn entropy_nu(nus: &[f64]) -> f64 {
    let mut s = 0.0;
    for &v in nus {
        let v = v.clamp(0.0, 1.0);
        if v > 0.0 && v < 1.0 {
            s -= v * v.ln() + (1.0 - v) * (1.0 - v).ln();
        }
    }
    s
}

// ---------------------------------------------------------------------------------------------
// A chain: the entropy of a block of L sites from its correlation matrix
// ---------------------------------------------------------------------------------------------

/// The segment entropy (two cuts) of a chain with `norb` orbitals per site and filled-band projector
/// `p(q)` (row-major `norb^2` entries `(re, im)`), the block `L` sites, the Fourier sum on `m` points.
pub fn chain_segment_entropy(p: &dyn Fn(f64) -> Vec<(f64, f64)>, norb: usize, l: usize, m: usize) -> f64 {
    let tab: Vec<(f64, f64)> = (0..m)
        .map(|j| {
            let t = 2.0 * PI * (j as f64) / (m as f64);
            (t.cos(), t.sin())
        })
        .collect();
    let pk: Vec<Vec<(f64, f64)>> = (0..m).map(|j| p(2.0 * PI * (j as f64) / (m as f64) - PI)).collect();
    // T[dx][ab] = (1/M) Sum_j e^{-i q_j dx} P_ba(q_j), q_j = 2 pi j/M - pi
    let nb = norb * norb;
    let mut t = vec![(0.0, 0.0); l * nb];
    for dx in 0..l {
        for ab in 0..nb {
            let (mut sr, mut si) = (0.0, 0.0);
            for j in 0..m {
                let idx = (j * dx) % m;
                let (c, s) = tab[idx];
                // e^{-i(2 pi j/M - pi) dx} = e^{-i 2 pi j dx/M} (-1)^dx; c, s hold the e^{+i} factor, conjugated above
                // the physical correlation <c+_{x a} c_{y b}> = Int e^{-iq(x-y)} P_{ba}(q)
                let (pr, pi_) = pk[j][(ab % norb) * norb + ab / norb];
                sr += c * pr + s * pi_;
                si += c * pi_ - s * pr;
            }
            let sign = if dx % 2 == 0 { 1.0 } else { -1.0 };
            t[dx * nb + ab] = (sign * sr / m as f64, sign * si / m as f64);
        }
    }
    let n = l * norb;
    let mut re = vec![0.0; n * n];
    let mut im = vec![0.0; n * n];
    for x in 0..l {
        for y in 0..l {
            for a in 0..norb {
                for b in 0..norb {
                    // C_{(x a),(y b)} = T[x-y]_{ab}; T[-d]_{ab} = conj(T[d]_{ba})
                    let (cr, ci) = if x >= y {
                        t[(x - y) * nb + a * norb + b]
                    } else {
                        let (r, i) = t[(y - x) * nb + b * norb + a];
                        (r, -i)
                    };
                    re[(x * norb + a) * n + (y * norb + b)] = cr;
                    im[(x * norb + a) * n + (y * norb + b)] = ci;
                }
            }
        }
    }
    entropy_nu(&eig_herm(&re, &im, n))
}

/// The projector `P = (1 - n.sigma)/2` as the row-major 2x2 list.
fn proj(n: [f64; 3]) -> Vec<(f64, f64)> {
    vec![
        ((1.0 - n[2]) / 2.0, 0.0),
        (-n[0] / 2.0, n[1] / 2.0),
        (-n[0] / 2.0, -n[1] / 2.0),
        ((1.0 + n[2]) / 2.0, 0.0),
    ]
}

/// The axis ordering: chain variable at slot `axis`, transverse in ascending order of the others.
fn qvec(axis: usize, qa: f64, qb: f64, qc: f64) -> [f64; 3] {
    match axis {
        0 => [qa, qb, qc],
        1 => [qb, qa, qc],
        _ => [qb, qc, qa],
    }
}

/// The inverse correlation length of the chain at a transverse point: the least `|a|` along `q_a`.
pub fn chain_gap(row: Row, axis: usize, qb: f64, qc: f64) -> f64 {
    let f = |qa: f64| nhat(row, qvec(axis, qa, qb, qc)).1;
    let n = 512;
    let (mut best, mut bq) = (f64::MAX, 0.0);
    for j in 0..n {
        let q = 2.0 * PI * (j as f64) / (n as f64) - PI;
        let v = f(q);
        if v < best {
            best = v;
            bq = q;
        }
    }
    let h = 2.0 * PI / n as f64;
    let (mut lo, mut hi) = (bq - h, bq + h);
    for _ in 0..40 {
        let m1 = lo + (hi - lo) / 3.0;
        let m2 = hi - (hi - lo) / 3.0;
        if f(m1) < f(m2) {
            hi = m2;
        } else {
            lo = m1;
        }
    }
    f(0.5 * (lo + hi)).min(best)
}

/// Chain length for a transverse point.
pub fn chain_len(delta: f64, lfac: f64, lcap: usize) -> usize {
    let want = if delta > 0.0 { (lfac / delta).ceil() } else { 1e9 };
    (want as usize).max(24).min(lcap)
}

/// Fourier points for a chain of `l` sites.
pub fn fourier_points(l: usize) -> usize {
    (16 * l).next_power_of_two().max(128)
}

/// The entropy of ONE cut of the chain at transverse `(qb, qc)`: half the segment entropy.
pub fn s_cut(row: Row, axis: usize, qb: f64, qc: f64, lfac: f64, lcap: usize) -> f64 {
    let delta = chain_gap(row, axis, qb, qc);
    let l = chain_len(delta, lfac, lcap);
    let m = fourier_points(l);
    let p = |qa: f64| proj(nhat(row, qvec(axis, qa, qb, qc)).0);
    0.5 * chain_segment_entropy(&p, 2, l, m)
}

/// The sum of `s_cut` over grid rows `i0..i1` (midpoint grid `g x g` over `[0, 2 pi)^2`). The pieces
/// add: `k = (sum of all pieces)/g^2`. This is the resumable unit.
pub fn k_cell_rows(row: Row, axis: usize, g: usize, lfac: f64, lcap: usize, i0: usize, i1: usize) -> f64 {
    let mut s = 0.0;
    for i in i0..i1 {
        let qb = 2.0 * PI * (i as f64 + 0.5) / g as f64;
        for j in 0..g {
            let qc = 2.0 * PI * (j as f64 + 0.5) / g as f64;
            s += s_cut(row, axis, qb, qc, lfac, lcap);
        }
    }
    s
}

/// Nats per boundary cell: the transverse average of the one-cut entropy.
pub fn k_cell(row: Row, axis: usize, g: usize, lfac: f64, lcap: usize) -> f64 {
    k_cell_rows(row, axis, g, lfac, lcap, 0, g) / (g * g) as f64
}

// ---------------------------------------------------------------------------------------------
// The independent route: the corner-transfer-matrix series (naive chain, ENTROPY.md 3.2)
// ---------------------------------------------------------------------------------------------

fn agm(mut a: f64, mut b: f64) -> f64 {
    for _ in 0..60 {
        let (an, bn) = (0.5 * (a + b), (a * b).sqrt());
        a = an;
        b = bn;
        if (a - b).abs() <= 1e-16 * a {
            break;
        }
    }
    0.5 * (a + b)
}

/// `S_TI(lam)` of the transverse-field Ising chain's half-chain entanglement Hamiltonian.
pub fn s_ti(lam: f64) -> f64 {
    if lam <= 0.0 {
        return 0.0;
    }
    let kp = ((1.0 - lam) * (1.0 + lam)).sqrt();
    // eps = pi K(k')/K(k) = pi AGM(1,k') / AGM(1,lam)
    let eps = PI * agm(1.0, kp) / agm(1.0, lam);
    let mut s = 0.0;
    let mut j = 0;
    loop {
        let x = (2 * j + 1) as f64 * eps;
        if x > 60.0 {
            break;
        }
        s += (-x).exp().ln_1p() + x / (x.exp() + 1.0);
        j += 1;
        if j > 200_000 {
            break;
        }
    }
    s
}

/// `S_1D(m) = 4 S_TI(e^{-2 asinh m})`: the naive chain of mass `m`, one cut.
pub fn ctm_s1d(m: f64) -> f64 {
    4.0 * s_ti((-2.0 * m.asinh()).exp())
}

/// The naive chain on axis 1 by the CTM series: `k = average over (qy, qz) of S_1D(sqrt(sin^2 qy + sin^2 qz))`.
pub fn k_naive_ctm(g: usize) -> f64 {
    let mut s = 0.0;
    for i in 0..g {
        let qy = 2.0 * PI * (i as f64 + 0.5) / g as f64;
        for j in 0..g {
            let qz = 2.0 * PI * (j as f64 + 0.5) / g as f64;
            s += ctm_s1d((qy.sin().powi(2) + qz.sin().powi(2)).sqrt());
        }
    }
    s / (g * g) as f64
}

// ---------------------------------------------------------------------------------------------
// Species rule and cell length (CELL1_STAKE.md section 5)
// ---------------------------------------------------------------------------------------------

/// Srednicki's sphere value per real scalar, `0.30/(4 pi)` (from memory, not read).
pub fn w_scalar() -> f64 {
    0.30 / (4.0 * PI)
}

/// `(k_lo, k_central, k_hi)` for the walk coefficient `k1` (nats per cell, all eight cones).
pub fn species_total(k1: f64) -> (f64, f64, f64) {
    let wf = k1 / 8.0;
    let ws = w_scalar();
    let lo = 45.0 * wf + 4.0 * (0.75 * ws) + 24.0 * 0.005;
    let mid = 45.0 * wf + 4.0 * ws + 24.0 * ws;
    let hi = 48.0 * wf + 4.0 * (1.25 * ws) + 24.0 * 0.03;
    (lo, mid, hi)
}

/// The cell length in Planck lengths from `k` nats per cell: `2 sqrt(k)`.
pub fn cell_length(k: f64) -> f64 {
    2.0 * k.sqrt()
}
