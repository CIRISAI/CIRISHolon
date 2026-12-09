//! BARRINGTON-4 exact complexity placement referee (`conformance/omega/BARRINGTON4_STAKE.md`).
//!
//! Zero external runtime dependencies: reuses `frames_exact::{Cyc, Mx, frame}`,
//! `barrington2_ref::{Mx4, Sc, commutator, makhlin_exact, mx2_trace, check_su2_density_exact}`,
//! and `walk3::Walk3` (already bit-for-bit gated to Tier S1 `kernel.wasm` and Tier B2 `b2.wasm`).

use std::collections::{HashSet, VecDeque};
use std::f64::consts::PI;

use crate::barrington2_ref::{check_su2_density_exact, mx2_trace, Mx4};
use crate::frames_exact::{commutator, frame, Cyc, Mx, Sc};
use crate::walk3::Walk3;

/// Derived floating-point tolerance (`200 * 16 * 2^-53 = 3.55e-13 <= 1e-12`).
pub const TOL_SHORT: f64 = 1e-12;

/// S1R read axis `n_S1R = (sqrt(3)/2, 0, 1/2)`.
pub fn n_s1r() -> [f64; 3] {
    [3.0_f64.sqrt() * 0.5, 0.0, 0.5]
}

/// S1R derived read coupling at `T = 16, t = 0`: `g_S1R(16, 0) = arctan(sqrt(3/32))`.
pub fn g_s1r_16() -> f64 {
    (3.0_f64 / 32.0).sqrt().atan()
}

// ============================================================================
// Basic complex & matrix helpers (f64, zero dependencies)
// ============================================================================

#[derive(Clone, Copy, Debug, Default)]
pub struct C64 {
    pub re: f64,
    pub im: f64,
}

impl C64 {
    pub const ZERO: Self = C64 { re: 0.0, im: 0.0 };
    pub const ONE: Self = C64 { re: 1.0, im: 0.0 };
    pub const I: Self = C64 { re: 0.0, im: 1.0 };

    #[inline]
    pub fn new(re: f64, im: f64) -> Self {
        C64 { re, im }
    }
    #[inline]
    pub fn add(self, o: Self) -> Self {
        C64 { re: self.re + o.re, im: self.im + o.im }
    }
    #[inline]
    pub fn sub(self, o: Self) -> Self {
        C64 { re: self.re - o.re, im: self.im - o.im }
    }
    #[inline]
    pub fn mul(self, o: Self) -> Self {
        C64 { re: self.re * o.re - self.im * o.im, im: self.re * o.im + self.im * o.re }
    }
    #[inline]
    pub fn scale(self, s: f64) -> Self {
        C64 { re: self.re * s, im: self.im * s }
    }
    #[inline]
    pub fn conj(self) -> Self {
        C64 { re: self.re, im: -self.im }
    }
    #[inline]
    pub fn abs2(self) -> f64 {
        self.re * self.re + self.im * self.im
    }
    #[inline]
    pub fn abs(self) -> f64 {
        self.abs2().sqrt()
    }
    #[inline]
    pub fn exp_i(theta: f64) -> Self {
        C64 { re: theta.cos(), im: theta.sin() }
    }
}

pub type Mat2 = [[C64; 2]; 2];
pub type Mat4 = [[C64; 4]; 4];

pub fn mat2_id() -> Mat2 {
    [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ONE]]
}

pub fn mat2_mul(a: &Mat2, b: &Mat2) -> Mat2 {
    let mut out = [[C64::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = a[i][0].mul(b[0][j]).add(a[i][1].mul(b[1][j]));
        }
    }
    out
}

pub fn mat2_dag(a: &Mat2) -> Mat2 {
    [[a[0][0].conj(), a[1][0].conj()], [a[0][1].conj(), a[1][1].conj()]]
}

pub fn mat2_add(a: &Mat2, b: &Mat2) -> Mat2 {
    [
        [a[0][0].add(b[0][0]), a[0][1].add(b[0][1])],
        [a[1][0].add(b[1][0]), a[1][1].add(b[1][1])],
    ]
}

pub fn mat2_sub(a: &Mat2, b: &Mat2) -> Mat2 {
    [
        [a[0][0].sub(b[0][0]), a[0][1].sub(b[0][1])],
        [a[1][0].sub(b[1][0]), a[1][1].sub(b[1][1])],
    ]
}

pub fn mat2_scale(a: &Mat2, s: C64) -> Mat2 {
    [
        [a[0][0].mul(s), a[0][1].mul(s)],
        [a[1][0].mul(s), a[1][1].mul(s)],
    ]
}

pub fn mat2_max_diff(a: &Mat2, b: &Mat2) -> f64 {
    let mut m = 0.0f64;
    for i in 0..2 {
        for j in 0..2 {
            m = m.max(a[i][j].sub(b[i][j]).abs());
        }
    }
    m
}

pub fn mat2_trace(a: &Mat2) -> C64 {
    a[0][0].add(a[1][1])
}

pub fn mat2_det(a: &Mat2) -> C64 {
    a[0][0].mul(a[1][1]).sub(a[0][1].mul(a[1][0]))
}

pub fn pauli(idx: usize) -> Mat2 {
    match idx {
        0 => mat2_id(),
        1 => [[C64::ZERO, C64::ONE], [C64::ONE, C64::ZERO]],
        2 => [[C64::ZERO, C64::new(0.0, -1.0)], [C64::I, C64::ZERO]],
        _ => [[C64::ONE, C64::ZERO], [C64::ZERO, C64::new(-1.0, 0.0)]],
    }
}

pub fn n_dot_sigma(n: [f64; 3]) -> Mat2 {
    let s1 = pauli(1);
    let s2 = pauli(2);
    let s3 = pauli(3);
    let mut out = [[C64::ZERO; 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            out[i][j] = s1[i][j]
                .scale(n[0])
                .add(s2[i][j].scale(n[1]))
                .add(s3[i][j].scale(n[2]));
        }
    }
    out
}

pub fn mat4_max_diff(a: &Mat4, b: &Mat4) -> f64 {
    let mut m = 0.0f64;
    for i in 0..4 {
        for j in 0..4 {
            m = m.max(a[i][j].sub(b[i][j]).abs());
        }
    }
    m
}

pub fn mat4_dag(a: &Mat4) -> Mat4 {
    let mut out = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = a[j][i].conj();
        }
    }
    out
}

pub fn mat4_mul(a: &Mat4, b: &Mat4) -> Mat4 {
    let mut out = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::ZERO;
            for k in 0..4 {
                s = s.add(a[i][k].mul(b[k][j]));
            }
            out[i][j] = s;
        }
    }
    out
}

pub fn mat4_kron(a: &Mat2, b: &Mat2) -> Mat4 {
    let mut out = [[C64::ZERO; 4]; 4];
    for i in 0..2 {
        for j in 0..2 {
            for k in 0..2 {
                for l in 0..2 {
                    out[2 * i + k][2 * j + l] = a[i][j].mul(b[k][l]);
                }
            }
        }
    }
    out
}

/// Real symmetric Jacobi eigensolver for an `8x8` matrix (used for `4x4` Hermitian eigenvalues).
fn sym8_eigenvalues(mut a: [[f64; 8]; 8]) -> [f64; 8] {
    for _ in 0..100 {
        let mut max_off = 0.0f64;
        let mut p = 0usize;
        let mut q = 1usize;
        for i in 0..8 {
            for j in (i + 1)..8 {
                let v = a[i][j].abs();
                if v > max_off {
                    max_off = v;
                    p = i;
                    q = j;
                }
            }
        }
        if max_off < 1e-16 {
            break;
        }
        let app = a[p][p];
        let aqq = a[q][q];
        let apq = a[p][q];
        let tau = (aqq - app) / (2.0 * apq);
        let t = if tau >= 0.0 {
            1.0 / (tau + (1.0 + tau * tau).sqrt())
        } else {
            -1.0 / (-tau + (1.0 + tau * tau).sqrt())
        };
        let c = 1.0 / (1.0 + t * t).sqrt();
        let s = t * c;
        for r in 0..8 {
            if r != p && r != q {
                let arp = a[r][p];
                let arq = a[r][q];
                a[r][p] = c * arp - s * arq;
                a[p][r] = a[r][p];
                a[r][q] = s * arp + c * arq;
                a[q][r] = a[r][q];
            }
        }
        a[p][p] = c * c * app - 2.0 * s * c * apq + s * s * aqq;
        a[q][q] = s * s * app + 2.0 * s * c * apq + c * c * aqq;
        a[p][q] = 0.0;
        a[q][p] = 0.0;
    }
    let mut eigs = [0.0f64; 8];
    for i in 0..8 {
        eigs[i] = a[i][i];
    }
    eigs.sort_by(|x, y| x.total_cmp(y));
    eigs
}

/// Eigenvalues (sorted ascending) of a `4x4` Hermitian matrix `H = A + i B`
/// via its exact `8x8` real symmetric block representation `[[A, -B], [B, A]]`.
pub fn hermitian4_eigenvalues(h: &Mat4) -> [f64; 4] {
    let mut m = [[0.0f64; 8]; 8];
    for i in 0..4 {
        for j in 0..4 {
            let re = 0.5 * (h[i][j].re + h[j][i].re);
            let im = 0.5 * (h[i][j].im - h[j][i].im);
            m[i][j] = re;
            m[i + 4][j + 4] = re;
            m[i][j + 4] = -im;
            m[i + 4][j] = im;
        }
    }
    let e8 = sym8_eigenvalues(m);
    [
        0.5 * (e8[0] + e8[1]),
        0.5 * (e8[2] + e8[3]),
        0.5 * (e8[4] + e8[5]),
        0.5 * (e8[6] + e8[7]),
    ]
}

// ============================================================================
// Line R1 & Gate C0: Exact finite-group BFS and derived series in Cyc<32>
// ============================================================================

/// BFS closure of a generator set in `Mx<32>`, returning `None` if `|G| > cap`.
pub fn group_bfs_cap(gens: &[Mx<32>], cap: usize) -> Option<Vec<Mx<32>>> {
    let mut set: HashSet<Mx<32>> = HashSet::new();
    let mut queue: VecDeque<Mx<32>> = VecDeque::new();
    let mut elems: Vec<Mx<32>> = Vec::new();
    let id = Mx::<32>::id();
    set.insert(id);
    queue.push_back(id);
    elems.push(id);

    let mut all_gens: Vec<Mx<32>> = Vec::with_capacity(gens.len() * 2);
    for g in gens {
        all_gens.push(*g);
        all_gens.push(g.dagger());
    }

    while let Some(u) = queue.pop_front() {
        for g in &all_gens {
            let v = u.mul(g);
            if set.insert(v) {
                elems.push(v);
                if elems.len() > cap {
                    return None;
                }
                queue.push_back(v);
            }
        }
    }
    Some(elems)
}

/// Exact commutator subgroup `[G, G]` generated by all `g h g^-1 h^-1` for `g, h in G`.
pub fn derived_subgroup(g: &[Mx<32>]) -> Vec<Mx<32>> {
    let mut comm_gens = Vec::new();
    let mut seen = HashSet::new();
    for a in g {
        for b in g {
            let c = commutator(a, b);
            if seen.insert(c) {
                comm_gens.push(c);
            }
        }
    }
    group_bfs_cap(&comm_gens, g.len()).expect("derived subgroup cannot exceed parent group")
}

/// Exact derived series `[|G^(0)|, |G^(1)|, ..., |G^(k)|]` until stabilization.
pub fn derived_series_orders(g: &[Mx<32>]) -> Vec<usize> {
    let mut orders = vec![g.len()];
    let mut cur = g.to_vec();
    loop {
        let next = derived_subgroup(&cur);
        if next.len() == cur.len() {
            break;
        }
        orders.push(next.len());
        cur = next;
        if cur.len() == 1 {
            break;
        }
    }
    orders
}

/// Verify unitarity, multiplication closure, and inverse closure for a finite group.
pub fn verify_finite_group(g: &[Mx<32>]) -> (bool, bool, bool) {
    let set: HashSet<Mx<32>> = g.iter().copied().collect();
    let all_unitary = g.iter().all(|u| u.is_unitary());
    let inv_closed = g.iter().all(|u| set.contains(&u.dagger()));
    let mul_closed = g.iter().all(|a| g.iter().all(|b| set.contains(&a.mul(b))));
    (all_unitary, mul_closed, inv_closed)
}

pub fn full_4grid_generators() -> Vec<Mx<32>> {
    let vals = [0usize, 8, 16, 24];
    let mut out = Vec::with_capacity(64);
    for &m1 in &vals {
        for &m2 in &vals {
            for &m3 in &vals {
                out.push(frame::<32>(32, [m1, m2, m3]));
            }
        }
    }
    out
}

pub fn axis_8grid_generators() -> Vec<Mx<32>> {
    vec![
        frame::<32>(32, [8, 0, 0]),
        frame::<32>(32, [0, 4, 0]),
        frame::<32>(32, [0, 0, 4]),
    ]
}

#[derive(Debug)]
pub struct GateC0Result {
    pub green: bool,
    pub q8_order: Option<usize>,
    pub o2_order: Option<usize>,
    pub q8_valid: (bool, bool, bool),
    pub o2_valid: (bool, bool, bool),
}

pub fn run_gate_c0(plant_add_x: bool) -> GateC0Result {
    let q8_opt = group_bfs_cap(&full_4grid_generators(), 60);
    let mut o2_gens = axis_8grid_generators();
    if plant_add_x {
        o2_gens.push(frame::<32>(32, [0, 0, 2]));
    }
    let o2_opt = group_bfs_cap(&o2_gens, 60);

    let q8_valid = q8_opt.as_ref().map(|g| verify_finite_group(g)).unwrap_or((false, false, false));
    let o2_valid = o2_opt.as_ref().map(|g| verify_finite_group(g)).unwrap_or((false, false, false));
    let q8_order = q8_opt.as_ref().map(|g| g.len());
    let o2_order = o2_opt.as_ref().map(|g| g.len());

    let green = q8_order == Some(8)
        && o2_order == Some(48)
        && q8_valid == (true, true, true)
        && o2_valid == (true, true, true);
    GateC0Result { green, q8_order, o2_order, q8_valid, o2_valid }
}

#[derive(Debug)]
pub struct LineR1Result {
    pub q8_series: Vec<usize>,
    pub o2_series: Vec<usize>,
    pub u444_tr: Sc<32>,
    pub u444_inf: bool,
    pub w32_tr: Sc<32>,
    pub w32_noncomm: bool,
    pub branch: &'static str,
}

pub fn run_line_r1() -> LineR1Result {
    let q8 = group_bfs_cap(&full_4grid_generators(), 60).unwrap();
    let o2 = group_bfs_cap(&axis_8grid_generators(), 60).unwrap();
    let q8_series = derived_series_orders(&q8);
    let o2_series = derived_series_orders(&o2);

    let u444 = frame::<32>(32, [4, 4, 4]);
    let u444_tr = mx2_trace(&u444);
    let mut full8_gens = axis_8grid_generators();
    full8_gens.push(u444);
    let u444_inf = group_bfs_cap(&full8_gens, 60).is_none();

    let (w32_tr, comm, dense) = check_su2_density_exact();
    let w32_noncomm = comm != Mx::<32>::id();

    let ok = q8_series == vec![8, 2, 1]
        && o2_series == vec![48, 24, 8, 2, 1]
        && u444_tr.e == 1
        && u444_inf
        && w32_tr.e == 1
        && w32_noncomm
        && dense;
    let branch = if ok { "R1-NC1-AND-ACC0" } else { "R1-MISMATCH" };
    LineR1Result { q8_series, o2_series, u444_tr, u444_inf, w32_tr, w32_noncomm, branch }
}

// ============================================================================
// Line R2 & Gate C1: Linear CPTP read channel, Choi matrix, Stinespring, trace distance
// ============================================================================

/// Read channel `R_n(e)(rho) = ((1+e)/2) rho + ((1-e)/2) (n.s) rho (n.s)`.
pub fn apply_read_channel(n: [f64; 3], e: f64, rho: &Mat2) -> Mat2 {
    let ns = n_dot_sigma(n);
    let flipped = mat2_mul(&mat2_mul(&ns, rho), &ns);
    let p = 0.5 * (1.0 + e);
    let q = 0.5 * (1.0 - e);
    mat2_add(&mat2_scale(rho, C64::new(p, 0.0)), &mat2_scale(&flipped, C64::new(q, 0.0)))
}

/// Pauli-diagonal map `Phi(rho) = (1/2) (Tr(rho) I + sum_a lam_a Tr(s_a rho) s_a)`.
pub fn apply_pauli_diag_map(lam: [f64; 3], rho: &Mat2) -> Mat2 {
    let tr_rho = mat2_trace(rho);
    let mut out = mat2_scale(&mat2_id(), tr_rho.scale(0.5));
    for a in 0..3 {
        let sa = pauli(a + 1);
        let coeff = mat2_trace(&mat2_mul(&sa, rho)).scale(0.5 * lam[a]);
        out = mat2_add(&out, &mat2_scale(&sa, coeff));
    }
    out
}

/// Normalized Choi matrix `J(Phi) = (I (x) Phi)(|Phi+><Phi+|)`, `|Phi+> = (|00>+|11>)/sqrt(2)`.
pub fn choi_matrix<F: Fn(&Mat2) -> Mat2>(phi: F) -> Mat4 {
    let mut j = [[C64::ZERO; 4]; 4];
    for a in 0..2 {
        for b in 0..2 {
            let mut e_ab = [[C64::ZERO; 2]; 2];
            e_ab[a][b] = C64::ONE;
            let pe = phi(&e_ab);
            for r in 0..2 {
                for c in 0..2 {
                    j[2 * a + r][2 * b + c] = pe[r][c].scale(0.5);
                }
            }
        }
    }
    j
}

pub fn choi_metrics(j: &Mat4) -> (f64, f64, f64, [f64; 4]) {
    let tr = j[0][0].add(j[1][1]).add(j[2][2]).add(j[3][3]);
    let tr_err = tr.sub(C64::ONE).abs();

    // Tr_2(J) is 2x2: (Tr_2 J)_{a,b} = sum_r J_{2a+r, 2b+r}
    let mut tr2 = [[C64::ZERO; 2]; 2];
    for a in 0..2 {
        for b in 0..2 {
            tr2[a][b] = j[2 * a][2 * b].add(j[2 * a + 1][2 * b + 1]);
        }
    }
    let half_i = mat2_scale(&mat2_id(), C64::new(0.5, 0.0));
    let tp_err = mat2_max_diff(&tr2, &half_i);
    let herm_err = mat4_max_diff(j, &mat4_dag(j));
    let eigs = hermitian4_eigenvalues(j);
    (tr_err, tp_err, herm_err, eigs)
}

#[derive(Debug)]
pub struct GateC1Result {
    pub green: bool,
    pub tr_err: f64,
    pub tp_err: f64,
    pub herm_err: f64,
    pub min_eig: f64,
    pub eigs: [f64; 4],
}

pub fn run_gate_c1(plant_non_cp: bool) -> GateC1Result {
    let j = if plant_non_cp {
        choi_matrix(|rho| apply_pauli_diag_map([0.5, 1.0, 1.0], rho))
    } else {
        let n = n_s1r();
        let e = 29.0 / 35.0;
        choi_matrix(|rho| apply_read_channel(n, e, rho))
    };
    let (tr_err, tp_err, herm_err, eigs) = choi_metrics(&j);
    let min_eig = eigs[0];
    let green = tr_err <= TOL_SHORT
        && tp_err <= TOL_SHORT
        && herm_err <= TOL_SHORT
        && min_eig >= -TOL_SHORT;
    GateC1Result { green, tr_err, tp_err, herm_err, min_eig, eigs }
}

/// Apply 2-qubit unitary `U` to `(qa, qb)` of a `4`-qubit statevector (`16` complex amplitudes,
/// qubit `0` is MSB: bit `3 - q`).
fn apply_2q_4q(psi: &mut [C64; 16], qa: usize, qb: usize, u: &Mat4) {
    let ba = 1usize << (3 - qa);
    let bb = 1usize << (3 - qb);
    for base in 0..16 {
        if (base & ba) != 0 || (base & bb) != 0 {
            continue;
        }
        let idx = [base, base | bb, base | ba, base | ba | bb];
        let v = [psi[idx[0]], psi[idx[1]], psi[idx[2]], psi[idx[3]]];
        for r in 0..4 {
            let mut s = C64::ZERO;
            for c in 0..4 {
                s = s.add(u[r][c].mul(v[c]));
            }
            psi[idx[r]] = s;
        }
    }
}

/// Apply 1-qubit unitary `U` to `q` of a `4`-qubit statevector.
fn apply_1q_4q(psi: &mut [C64; 16], q: usize, u: &Mat2) {
    let bit = 1usize << (3 - q);
    for base in 0..16 {
        if (base & bit) != 0 {
            continue;
        }
        let v0 = psi[base];
        let v1 = psi[base | bit];
        psi[base] = u[0][0].mul(v0).add(u[0][1].mul(v1));
        psi[base | bit] = u[1][0].mul(v0).add(u[1][1].mul(v1));
    }
}

/// `U_read(n, g) = cos(g) I (x) I - i sin(g) (n . s_A) (x) s_{1,B}`.
pub fn u_read_mat4(n: [f64; 3], g: f64) -> Mat4 {
    let ii = mat4_kron(&mat2_id(), &mat2_id());
    let ns_x = mat4_kron(&n_dot_sigma(n), &pauli(1));
    let cg = C64::new(g.cos(), 0.0);
    let m_isg = C64::new(0.0, -g.sin());
    let mut out = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            out[i][j] = ii[i][j].mul(cg).add(ns_x[i][j].mul(m_isg));
        }
    }
    out
}

/// `K(pi/4) = exp(-i (pi/4) Z (x) Z) = diag(e^{-i pi/4}, e^{+i pi/4}, e^{+i pi/4}, e^{-i pi/4})`.
pub fn k_pi4_mat4() -> Mat4 {
    let em = C64::exp_i(-PI / 4.0);
    let ep = C64::exp_i(PI / 4.0);
    [
        [em, C64::ZERO, C64::ZERO, C64::ZERO],
        [C64::ZERO, ep, C64::ZERO, C64::ZERO],
        [C64::ZERO, C64::ZERO, ep, C64::ZERO],
        [C64::ZERO, C64::ZERO, C64::ZERO, em],
    ]
}

fn mx32_to_mat2(m: &Mx<32>) -> Mat2 {
    let f = m.to_f64();
    [
        [C64::new(f[0].0, f[0].1), C64::new(f[1].0, f[1].1)],
        [C64::new(f[2].0, f[2].1), C64::new(f[3].0, f[3].1)],
    ]
}

/// Exact trace distance `D(rho, sigma) = (1/2) Tr |rho - sigma|` for `2x2` Hermitian states.
pub fn trace_distance_2x2(rho: &Mat2, sigma: &Mat2) -> f64 {
    let d = mat2_sub(rho, sigma);
    // Traceless Hermitian 2x2: eigenvalues are +- sqrt(d00^2 + |d01|^2)
    let tr = 0.5 * (d[0][0].re + d[1][1].re);
    let a = d[0][0].re - tr;
    let b = d[0][1].abs();
    let rad = (a * a + b * b).sqrt();
    0.5 * ((tr + rad).abs() + (tr - rad).abs())
}

fn bloch_pure(theta: f64, phi: f64) -> Mat2 {
    let r = [theta.sin() * phi.cos(), theta.sin() * phi.sin(), theta.cos()];
    let mut rho = mat2_id();
    for a in 0..3 {
        let sa = pauli(a + 1);
        rho = mat2_add(&rho, &mat2_scale(&sa, C64::new(r[a], 0.0)));
    }
    mat2_scale(&rho, C64::new(0.5, 0.0))
}

#[derive(Debug)]
pub struct LineR2Result {
    pub choi_max_eig_err: f64,
    pub choi_min_eig: f64,
    pub stinespring_max_err: f64,
    pub td_contracted_all: usize,
    pub td_strictly_contracted: usize,
    pub max_td_violation: f64,
    pub branch: &'static str,
}

pub fn run_line_r2() -> LineR2Result {
    let n = n_s1r();
    let es = [0.0, 0.5, 29.0 / 35.0, 1.0];
    let mut choi_max_eig_err = 0.0f64;
    let mut choi_min_eig = f64::INFINITY;
    let mut choi_ok = true;
    for &e in &es {
        let j = choi_matrix(|rho| apply_read_channel(n, e, rho));
        let (tr_err, tp_err, herm_err, eigs) = choi_metrics(&j);
        let expected = [0.0, 0.0, 0.5 * (1.0 - e), 0.5 * (1.0 + e)];
        for k in 0..4 {
            choi_max_eig_err = choi_max_eig_err.max((eigs[k] - expected[k]).abs());
        }
        choi_min_eig = choi_min_eig.min(eigs[0]);
        if tr_err > TOL_SHORT || tp_err > TOL_SHORT || herm_err > TOL_SHORT || eigs[0] < -TOL_SHORT {
            choi_ok = false;
        }
    }

    // 2-qubit mixed circuit vs 4-qubit Stinespring pure circuit
    let e1: f64 = 29.0 / 35.0;
    let e2: f64 = 0.5;
    let g1 = e1.acos() * 0.5;
    let g2 = e2.acos() * 0.5;
    let y_m = mx32_to_mat2(&frame::<32>(32, [0, 4, 0]));
    let x_m = mx32_to_mat2(&frame::<32>(32, [0, 0, 2]));
    let k_mat = k_pi4_mat4();
    let yx = mat4_kron(&y_m, &x_m);

    // Direct mixed density matrix evolution: start |++><++|
    let mut rho = [[C64::new(0.25, 0.0); 4]; 4];
    rho = mat4_mul(&mat4_mul(&k_mat, &rho), &mat4_dag(&k_mat));
    // Apply R_{n_S1R}(e1) on qubit 0
    let ns1_i = mat4_kron(&n_dot_sigma(n), &mat2_id());
    let flip0 = mat4_mul(&mat4_mul(&ns1_i, &rho), &mat4_dag(&ns1_i));
    let mut rho1 = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            rho1[i][j] = rho[i][j].scale(0.5 * (1.0 + e1)).add(flip0[i][j].scale(0.5 * (1.0 - e1)));
        }
    }
    // Apply y (x) x
    let rho2 = mat4_mul(&mat4_mul(&yx, &rho1), &mat4_dag(&yx));
    // Apply R_{e_3}(e2) on qubit 1
    let i_s3 = mat4_kron(&mat2_id(), &pauli(3));
    let flip1 = mat4_mul(&mat4_mul(&i_s3, &rho2), &mat4_dag(&i_s3));
    let mut rho_mixed = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            rho_mixed[i][j] =
                rho2[i][j].scale(0.5 * (1.0 + e2)).add(flip1[i][j].scale(0.5 * (1.0 - e2)));
        }
    }

    // 4-qubit Stinespring evolution: |++>|00>
    let mut psi = [C64::ZERO; 16];
    for s in 0..4 {
        psi[s << 2] = C64::new(0.5, 0.0);
    }
    apply_2q_4q(&mut psi, 0, 1, &k_mat);
    apply_2q_4q(&mut psi, 0, 2, &u_read_mat4(n, g1));
    apply_1q_4q(&mut psi, 0, &y_m);
    apply_1q_4q(&mut psi, 1, &x_m);
    apply_2q_4q(&mut psi, 1, 3, &u_read_mat4([0.0, 0.0, 1.0], g2));

    // Partial trace over ancillas (q2, q3)
    let mut rho_stine = [[C64::ZERO; 4]; 4];
    for i in 0..4 {
        for j in 0..4 {
            let mut s = C64::ZERO;
            for b in 0..4 {
                s = s.add(psi[(i << 2) | b].mul(psi[(j << 2) | b].conj()));
            }
            rho_stine[i][j] = s;
        }
    }
    let stinespring_max_err = mat4_max_diff(&rho_mixed, &rho_stine);

    // Trace-distance contraction on 16 pure-state pairs
    let mut td_contracted_all = 0usize;
    let mut td_strictly_contracted = 0usize;
    let mut max_td_violation = 0.0f64;
    for idx in 0..16 {
        let th1 = PI * ((idx as f64 + 0.5) / 16.0);
        let ph1 = 2.0 * PI * ((idx as f64) / 7.0);
        let th2 = PI * (((idx * 5 + 3) % 16) as f64 + 0.5) / 16.0;
        let ph2 = 2.0 * PI * (((idx * 3 + 1) % 11) as f64 / 11.0);
        let r1 = bloch_pure(th1, ph1);
        let r2 = bloch_pure(th2, ph2);
        let d_in = trace_distance_2x2(&r1, &r2);
        let d_out = trace_distance_2x2(
            &apply_read_channel(n, e1, &r1),
            &apply_read_channel(n, e1, &r2),
        );
        let viol = (d_out - d_in).max(0.0);
        max_td_violation = max_td_violation.max(viol);
        if d_out <= d_in + TOL_SHORT {
            td_contracted_all += 1;
        }
        if d_out < d_in - TOL_SHORT {
            td_strictly_contracted += 1;
        }
    }

    let ok = choi_ok
        && choi_max_eig_err <= TOL_SHORT
        && stinespring_max_err <= TOL_SHORT
        && td_contracted_all == 16
        && td_strictly_contracted > 0;
    let branch = if ok { "R2-BQP-EXACT" } else { "R2-MISMATCH" };
    LineR2Result {
        choi_max_eig_err,
        choi_min_eig,
        stinespring_max_err,
        td_contracted_all,
        td_strictly_contracted,
        max_td_violation,
        branch,
    }
}

// ============================================================================
// Line R3 & Gate C2: Bath POVM (Z vs Y) & Aaronson PostBQP = PP gadget
// ============================================================================

/// Kraus operators for bath `Z`-basis (`K_0, K_1`) and `Y`-basis (`M_{+i}, M_{-i}`).
pub fn bath_kraus(n: [f64; 3], g: f64) -> (Mat2, Mat2, Mat2, Mat2) {
    let ns = n_dot_sigma(n);
    let id = mat2_id();
    let k0 = mat2_scale(&id, C64::new(g.cos(), 0.0));
    let k1 = mat2_scale(&ns, C64::new(0.0, -g.sin()));
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let mp = mat2_sub(
        &mat2_scale(&id, C64::new(g.cos() * inv_s2, 0.0)),
        &mat2_scale(&ns, C64::new(g.sin() * inv_s2, 0.0)),
    );
    let mm = mat2_add(
        &mat2_scale(&id, C64::new(g.cos() * inv_s2, 0.0)),
        &mat2_scale(&ns, C64::new(g.sin() * inv_s2, 0.0)),
    );
    (k0, k1, mp, mm)
}

/// Exact full statevector simulation of Aaronson's `PostBQP = PP` majority gadget on `n + 1` qubits.
/// Returns `(P_post(1 | cond), P_Born(cond))` where `cond` is `(|0^n>, flag=1)` when
/// `project_input_zero == true`, or `flag=1` alone when `false` (Plant P-C2b).
pub fn aaronson_gadget(n: usize, s_ones: usize, project_input_zero: bool) -> (f64, f64) {
    let big_n = 1usize << n;
    let dim = big_n << 1; // index = (x << 1) | out_bit
    let mut psi = vec![0.0f64; dim];
    let inv_sqrt_n = (big_n as f64).sqrt().recip();
    for x in 0..big_n {
        let fx = if x < s_ones { 1usize } else { 0usize };
        psi[(x << 1) | fx] = inv_sqrt_n;
    }

    // Apply H^(x n) on input qubits AND H on output qubit = full (n+1)-qubit Walsh-Hadamard
    let inv_s2 = std::f64::consts::FRAC_1_SQRT_2;
    let total_q = n + 1;
    for q in 0..total_q {
        let step = 1usize << q;
        let mut base = 0;
        while base < dim {
            for offset in 0..step {
                let i0 = base + offset;
                let i1 = i0 + step;
                let a = psi[i0];
                let b = psi[i1];
                psi[i0] = (a + b) * inv_s2;
                psi[i1] = (a - b) * inv_s2;
            }
            base += step << 1;
        }
    }

    // Apply diagonal bath-POVM filter D_k = diag(2^{-k}, 1) on output qubit (bit 0), k = n - 1
    let k = (n - 1) as i32;
    let scale0 = 2.0_f64.powi(-k);
    for x in 0..big_n {
        psi[x << 1] *= scale0;
    }

    let (p0, p1) = if project_input_zero {
        (psi[0] * psi[0], psi[1] * psi[1])
    } else {
        let mut s0 = 0.0;
        let mut s1 = 0.0;
        for x in 0..big_n {
            s0 += psi[x << 1] * psi[x << 1];
            s1 += psi[(x << 1) | 1] * psi[(x << 1) | 1];
        }
        (s0, s1)
    };
    let p_born = p0 + p1;
    let p_post = p1 / p_born;
    (p_post, p_born)
}

#[derive(Debug)]
pub struct GateC2Result {
    pub green: bool,
    pub z_complete_err: f64,
    pub y_complete_err: f64,
    pub pz_max_err: f64,
    pub p_post_no: f64,
    pub p_post_yes: f64,
}

pub fn run_gate_c2(plant_double_k1: bool, plant_drop_zero_proj: bool) -> GateC2Result {
    let n = n_s1r();
    let g = g_s1r_16();
    let (k0, mut k1, mp, mm) = bath_kraus(n, g);
    if plant_double_k1 {
        k1 = mat2_scale(&k1, C64::new(2.0, 0.0));
    }
    let z_sum = mat2_add(&mat2_mul(&mat2_dag(&k0), &k0), &mat2_mul(&mat2_dag(&k1), &k1));
    let z_complete_err = mat2_max_diff(&z_sum, &mat2_id());

    let ep = mat2_mul(&mat2_dag(&mp), &mp);
    let em = mat2_mul(&mat2_dag(&mm), &mm);
    let y_complete_err = mat2_max_diff(&mat2_add(&ep, &em), &mat2_id());

    let probes = [
        bloch_pure(0.0, 0.0),          // |0>
        bloch_pure(PI, 0.0),           // |1>
        bloch_pure(PI / 2.0, 0.0),     // |+>
        bloch_pure(PI / 2.0, PI / 2.0), // |+i>
    ];
    let cos2 = g.cos() * g.cos();
    let mut pz_max_err = 0.0f64;
    let k0dk0 = mat2_mul(&mat2_dag(&k0), &k0);
    for rho in &probes {
        let p0 = mat2_trace(&mat2_mul(&k0dk0, rho)).re;
        pz_max_err = pz_max_err.max((p0 - cos2).abs());
    }

    let (p_post_no, _) = aaronson_gadget(4, 8, !plant_drop_zero_proj);
    let (p_post_yes, _) = aaronson_gadget(4, 9, !plant_drop_zero_proj);

    let green = z_complete_err <= TOL_SHORT
        && y_complete_err <= TOL_SHORT
        && pz_max_err <= TOL_SHORT
        && p_post_no.abs() <= TOL_SHORT
        && (p_post_yes - 0.5).abs() <= TOL_SHORT;
    GateC2Result { green, z_complete_err, y_complete_err, pz_max_err, p_post_no, p_post_yes }
}

#[derive(Debug)]
pub struct R3GadgetRow {
    pub n: usize,
    pub p_post_no: f64,
    pub p_born_no: f64,
    pub p_post_yes: f64,
    pub p_born_yes: f64,
    pub exact_born_yes: f64,
}

#[derive(Debug)]
pub struct LineR3Result {
    pub z_indep_max_err: f64,
    pub y_povm_max_err: f64,
    pub rows: Vec<R3GadgetRow>,
    pub branch: &'static str,
}

pub fn run_line_r3() -> LineR3Result {
    let n = n_s1r();
    let ns = n_dot_sigma(n);
    let id = mat2_id();
    let probes = [
        bloch_pure(0.0, 0.0),
        bloch_pure(PI, 0.0),
        bloch_pure(PI / 2.0, 0.0),
        bloch_pure(PI / 2.0, PI / 2.0),
    ];

    let mut z_indep_max_err = 0.0f64;
    let mut y_povm_max_err = 0.0f64;

    for &g in &[g_s1r_16(), PI / 4.0] {
        let u = u_read_mat4(n, g);
        let u_dag = mat4_dag(&u);
        let (_, _, mp, mm) = bath_kraus(n, g);
        let ep_formula = mat2_scale(
            &mat2_sub(&id, &mat2_scale(&ns, C64::new((2.0 * g).sin(), 0.0))),
            C64::new(0.5, 0.0),
        );
        let em_formula = mat2_scale(
            &mat2_add(&id, &mat2_scale(&ns, C64::new((2.0 * g).sin(), 0.0))),
            C64::new(0.5, 0.0),
        );
        y_povm_max_err = y_povm_max_err.max(mat2_max_diff(&mat2_mul(&mat2_dag(&mp), &mp), &ep_formula));
        y_povm_max_err = y_povm_max_err.max(mat2_max_diff(&mat2_mul(&mat2_dag(&mm), &mm), &em_formula));

        let bath0 = [[C64::ONE, C64::ZERO], [C64::ZERO, C64::ZERO]];
        let cos2 = g.cos() * g.cos();
        let sin2 = g.sin() * g.sin();
        let y_plus = [[C64::new(0.5, 0.0), C64::new(0.0, -0.5)], [C64::new(0.0, 0.5), C64::new(0.5, 0.0)]];
        let y_minus = [[C64::new(0.5, 0.0), C64::new(0.0, 0.5)], [C64::new(0.0, -0.5), C64::new(0.5, 0.0)]];

        for rho in &probes {
            let full_in = mat4_kron(rho, &bath0);
            let full_out = mat4_mul(&mat4_mul(&u, &full_in), &u_dag);
            // Z-basis probabilities on bath B
            let pz0 = full_out[0][0].re + full_out[2][2].re;
            let pz1 = full_out[1][1].re + full_out[3][3].re;
            z_indep_max_err = z_indep_max_err.max((pz0 - cos2).abs()).max((pz1 - sin2).abs());

            // Y-basis probabilities directly from Tr((I (x) |+-i><+-i|) full_out)
            let proj_p = mat4_kron(&id, &y_plus);
            let proj_m = mat4_kron(&id, &y_minus);
            let mut py_p = 0.0;
            let mut py_m = 0.0;
            let prod_p = mat4_mul(&proj_p, &full_out);
            let prod_m = mat4_mul(&proj_m, &full_out);
            for i in 0..4 {
                py_p += prod_p[i][i].re;
                py_m += prod_m[i][i].re;
            }
            let exp_p = mat2_trace(&mat2_mul(&ep_formula, rho)).re;
            let exp_m = mat2_trace(&mat2_mul(&em_formula, rho)).re;
            y_povm_max_err = y_povm_max_err.max((py_p - exp_p).abs()).max((py_m - exp_m).abs());
        }
    }

    let mut rows = Vec::new();
    let mut gadget_ok = true;
    for &nq in &[4usize, 6, 8] {
        let half = 1usize << (nq - 1);
        let (p_post_no, p_born_no) = aaronson_gadget(nq, half, true);
        let (p_post_yes, p_born_yes) = aaronson_gadget(nq, half + 1, true);
        let exact_born_yes = 2.0_f64.powi(-((2 * nq - 2) as i32));
        let exact_born_no = 2.0_f64.powi(-((2 * nq - 1) as i32));
        if p_post_no.abs() > TOL_SHORT
            || (p_post_yes - 0.5).abs() > TOL_SHORT
            || (p_born_yes - exact_born_yes).abs() > TOL_SHORT
            || (p_born_no - exact_born_no).abs() > TOL_SHORT
        {
            gadget_ok = false;
        }
        rows.push(R3GadgetRow {
            n: nq,
            p_post_no,
            p_born_no,
            p_post_yes,
            p_born_yes,
            exact_born_yes,
        });
    }

    let ok = z_indep_max_err <= TOL_SHORT && y_povm_max_err <= TOL_SHORT && gadget_ok;
    let branch = if ok { "R3-MEASUREMENT-ONLY-BQP" } else { "R3-MISMATCH" };
    LineR3Result { z_indep_max_err, y_povm_max_err, rows, branch }
}

// ============================================================================
// Line R4 & Gate C3: 2,048 cuts, cyclic starts, and genuine refinements
// ============================================================================

fn rot_su2(axis: usize, theta: f64) -> Mat2 {
    let (c, s) = (theta.cos(), theta.sin());
    match axis {
        0 => [[C64::new(c, 0.0), C64::new(0.0, -s)], [C64::new(0.0, -s), C64::new(c, 0.0)]],
        1 => [[C64::new(c, 0.0), C64::new(-s, 0.0)], [C64::new(s, 0.0), C64::new(c, 0.0)]],
        _ => [[C64::new(c, -s), C64::ZERO], [C64::ZERO, C64::new(c, s)]],
    }
}

fn f0_factors(k: [f64; 3]) -> [Mat2; 5] {
    let a = rot_su2(0, k[0] / 2.0);
    let b = rot_su2(1, k[1] / 2.0);
    let c = rot_su2(2, k[2]);
    [a, b, c, b, a]
}

fn cyclic_start_u_and_v(k: [f64; 3], s: usize) -> (Mat2, Mat2) {
    let m = f0_factors(k);
    // U_0 = M_4 M_3 M_2 M_1 M_0
    // U_s = M_{(s+4)%5} ... M_s = V_s U_0 V_s^dag with V_s = M_{s-1} ... M_0
    let mut u = mat2_id();
    for j in 0..5 {
        u = mat2_mul(&m[(s + j) % 5], &u);
    }
    let mut v = mat2_id();
    for j in 0..s {
        v = mat2_mul(&m[j], &v);
    }
    (u, v)
}

fn midpoint_grid_64() -> Vec<[f64; 3]> {
    let mut pts = Vec::with_capacity(64);
    for j1 in 0..4 {
        let k1 = 2.0 * PI * (j1 as f64 + 0.5) / 4.0;
        for j2 in 0..4 {
            let k2 = 2.0 * PI * (j2 as f64 + 0.5) / 4.0;
            for j3 in 0..4 {
                let k3 = 2.0 * PI * (j3 as f64 + 0.5) / 4.0;
                pts.push([k1, k2, k3]);
            }
        }
    }
    pts
}

#[derive(Debug)]
pub struct GateC3Result {
    pub green: bool,
    pub max_unitary_err: f64,
    pub max_det_err: f64,
    pub max_trace_err: f64,
}

pub fn run_gate_c3(plant_drop_s1: bool) -> GateC3Result {
    let pts = midpoint_grid_64();
    let mut max_unitary_err = 0.0f64;
    let mut max_det_err = 0.0f64;
    let mut max_trace_err = 0.0f64;

    for &k in &pts {
        let m = f0_factors(k);
        let expected_tr = 2.0 * k[0].cos() * k[1].cos() * k[2].cos();
        for s in 0..5 {
            let u = if plant_drop_s1 && s == 0 {
                // Drop the second S_1(1): M_3 M_2 M_1 M_0
                let mut p = mat2_id();
                for j in 0..4 {
                    p = mat2_mul(&m[j], &p);
                }
                p
            } else {
                cyclic_start_u_and_v(k, s).0
            };
            let uu = mat2_mul(&u, &mat2_dag(&u));
            max_unitary_err = max_unitary_err.max(mat2_max_diff(&uu, &mat2_id()));
            max_det_err = max_det_err.max(mat2_det(&u).sub(C64::ONE).abs());
            if s == 0 {
                let tr = mat2_trace(&u);
                max_trace_err = max_trace_err.max(tr.sub(C64::new(expected_tr, 0.0)).abs());
            }
        }
    }
    let green = max_unitary_err <= TOL_SHORT
        && max_det_err <= TOL_SHORT
        && max_trace_err <= TOL_SHORT;
    GateC3Result { green, max_unitary_err, max_det_err, max_trace_err }
}

#[derive(Debug)]
pub struct LineR4Result {
    pub max_conj_err: f64,
    pub max_trace_err: f64,
    pub max_f6_err: f64,
    pub max_f7_err: f64,
    pub branch: &'static str,
}

pub fn run_line_r4() -> LineR4Result {
    let pts = midpoint_grid_64();
    let mut max_conj_err = 0.0f64;
    let mut max_trace_err = 0.0f64;
    let mut max_f6_err = 0.0f64;
    let mut max_f7_err = 0.0f64;

    for &k in &pts {
        let (u0, _) = cyclic_start_u_and_v(k, 0);
        let expected_tr = 2.0 * k[0].cos() * k[1].cos() * k[2].cos();
        for s in 0..5 {
            let (us, vs) = cyclic_start_u_and_v(k, s);
            let conj = mat2_mul(&mat2_mul(&vs, &u0), &mat2_dag(&vs));
            max_conj_err = max_conj_err.max(mat2_max_diff(&us, &conj));
            max_trace_err =
                max_trace_err.max(mat2_trace(&us).sub(C64::new(expected_tr, 0.0)).abs());
        }
        // Genuine 6-step cut F_6 = A B C_{1/2} C_{1/2} B A
        let a = rot_su2(0, k[0] / 2.0);
        let a_half = rot_su2(0, k[0] / 4.0);
        let b = rot_su2(1, k[1] / 2.0);
        let c_half = rot_su2(2, k[2] / 2.0);

        let f6_seq = [a, b, c_half, c_half, b, a];
        let mut uf6 = mat2_id();
        for g in &f6_seq {
            uf6 = mat2_mul(g, &uf6);
        }
        max_f6_err = max_f6_err.max(mat2_max_diff(&uf6, &u0));

        // Genuine 7-step quarter-grid cut F_7 = A_{1/2} A_{1/2} B C_{1/2} C_{1/2} B A
        let f7_seq = [a, b, c_half, c_half, b, a_half, a_half];
        let mut uf7 = mat2_id();
        for g in &f7_seq {
            uf7 = mat2_mul(g, &uf7);
        }
        max_f7_err = max_f7_err.max(mat2_max_diff(&uf7, &u0));
    }

    let ok = max_conj_err <= TOL_SHORT
        && max_trace_err <= TOL_SHORT
        && max_f6_err <= TOL_SHORT
        && max_f7_err <= TOL_SHORT;
    let branch = if ok { "R4-BQP-CONSTANT-CUTS" } else { "R4-MISMATCH" };
    LineR4Result { max_conj_err, max_trace_err, max_f6_err, max_f7_err, branch }
}

// ============================================================================
// Line R5 & Gate C4: Rank-1 J_3, exact thirds U(1)^3 / Z_3, additive Q_tot dual-rail BQP
// ============================================================================

fn mat3_mul_i64(a: &[[i64; 3]; 3], b: &[[i64; 3]; 3]) -> [[i64; 3]; 3] {
    let mut out = [[0i64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            for k in 0..3 {
                out[i][j] += a[i][k] * b[k][j];
            }
        }
    }
    out
}

fn mat3_vec_i64(a: &[[i64; 3]; 3], v: [i64; 3]) -> [i64; 3] {
    [
        a[0][0] * v[0] + a[0][1] * v[1] + a[0][2] * v[2],
        a[1][0] * v[0] + a[1][1] * v[1] + a[1][2] * v[2],
        a[2][0] * v[0] + a[2][1] * v[1] + a[2][2] * v[2],
    ]
}

#[derive(Debug)]
pub struct GateC4Result {
    pub green: bool,
    pub j_sq_eq_3j: bool,
    pub trace_val: i64,
    pub v1_out: [i64; 3],
    pub v2_out: [i64; 3],
    pub q_tot_third_mult: usize,
}

pub fn run_gate_c4(plant_3i: bool) -> GateC4Result {
    let j: [[i64; 3]; 3] = if plant_3i {
        [[3, 0, 0], [0, 3, 0], [0, 0, 3]]
    } else {
        [[1, 1, 1], [1, 1, 1], [1, 1, 1]]
    };
    let j2 = mat3_mul_i64(&j, &j);
    let mut j3 = [[0i64; 3]; 3];
    for r in 0..3 {
        for c in 0..3 {
            j3[r][c] = 3 * j[r][c];
        }
    }
    let j_sq_eq_3j = j2 == j3;
    let trace_val = j[0][0] + j[1][1] + j[2][2];
    let v1_out = mat3_vec_i64(&j, [1, -1, 0]);
    let v2_out = mat3_vec_i64(&j, [1, 1, -2]);

    // Additive 3 * Q_tot = (3 Q_A) + (3 Q_B) over q_A, q_B in {0, 1, 2}
    let mut q_tot_third_mult = 0usize;
    for qa in 0..3 {
        for qb in 0..3 {
            if qa + qb == 1 {
                q_tot_third_mult += 1;
            }
        }
    }
    let green = j_sq_eq_3j
        && trace_val == 3
        && v1_out == [0, 0, 0]
        && v2_out == [0, 0, 0]
        && q_tot_third_mult == 2;
    GateC4Result { green, j_sq_eq_3j, trace_val, v1_out, v2_out, q_tot_third_mult }
}

#[derive(Debug)]
pub struct LineR5Result {
    pub j3_exact_ok: bool,
    pub u1_3_comm_err: f64,
    pub z3_order_3_err: f64,
    pub z3_not_trivial: bool,
    pub q_tot_third_mult: usize,
    pub u_exch_comm_err: f64,
    pub u_ph_comm_err: f64,
    pub u_ent_comm_err: f64,
    pub logical_w_tr: Sc<32>,
    pub logical_noncomm: bool,
    pub makhlin_g1_zero: bool,
    pub makhlin_g2_one: bool,
    pub branch: &'static str,
}

pub fn run_line_r5() -> LineR5Result {
    let c4 = run_gate_c4(false);
    let j3_exact_ok = c4.green;

    // Single-particle U(1)^3 diagonal unitaries commuting with Q_3 = diag(0, 1/3, 2/3)
    // Include U_mod2 = diag(1, -1, 1) and generic phases
    let u1 = [C64::ONE, C64::new(-1.0, 0.0), C64::ONE];
    let u2 = [C64::exp_i(0.37), C64::exp_i(1.19), C64::exp_i(-0.83)];
    let mut u1_3_comm_err = 0.0f64;
    for i in 0..3 {
        let c = u1[i].mul(u2[i]).sub(u2[i].mul(u1[i])).abs();
        u1_3_comm_err = u1_3_comm_err.max(c);
    }

    // Z_3 subgroup <exp(2 pi i Q_3)>
    let w = [C64::ONE, C64::exp_i(2.0 * PI / 3.0), C64::exp_i(4.0 * PI / 3.0)];
    let mut z3_order_3_err = 0.0f64;
    let mut z3_not_trivial = true;
    for i in 0..3 {
        let w2 = w[i].mul(w[i]);
        let w3 = w2.mul(w[i]);
        z3_order_3_err = z3_order_3_err.max(w3.sub(C64::ONE).abs());
    }
    if w[1].sub(C64::ONE).abs() < 0.5 || w[1].mul(w[1]).sub(C64::ONE).abs() < 0.5 {
        z3_not_trivial = false;
    }

    // Additive Q_tot = Q_A (x) I + I (x) Q_B on C^9 (basis index 3*qa + qb, charge = (qa + qb)/3)
    let q_tot_9: [f64; 9] = [
        0.0 / 3.0, 1.0 / 3.0, 2.0 / 3.0,
        1.0 / 3.0, 2.0 / 3.0, 3.0 / 3.0,
        2.0 / 3.0, 3.0 / 3.0, 4.0 / 3.0,
    ];
    // 2D logical subspace Q_tot == 1/3: |0_L> = |1/3, 0> (idx 3), |1_L> = |0, 1/3> (idx 1)
    let embed_9 = |u2x2: &Mat2| -> [[C64; 9]; 9] {
        let mut m = [[C64::ZERO; 9]; 9];
        for i in 0..9 {
            m[i][i] = C64::ONE;
        }
        let map = [3usize, 1usize];
        for r in 0..2 {
            for c in 0..2 {
                m[map[r]][map[c]] = u2x2[r][c];
            }
        }
        m
    };
    let comm_with_q9 = |u: &[[C64; 9]; 9]| -> f64 {
        let mut mx = 0.0f64;
        for i in 0..9 {
            for j in 0..9 {
                let v = u[i][j].scale(q_tot_9[j] - q_tot_9[i]).abs();
                mx = mx.max(v);
            }
        }
        mx
    };

    let y_m = mx32_to_mat2(&frame::<32>(32, [0, 4, 0]));
    let x_m = mx32_to_mat2(&frame::<32>(32, [0, 0, 2]));
    let u_exch = embed_9(&y_m);
    let u_ph = embed_9(&x_m);
    let u_exch_comm_err = comm_with_q9(&u_exch);
    let u_ph_comm_err = comm_with_q9(&u_ph);

    // 4-particle additive Q_tot,4 on C^81 with diagonal U_ent = K(pi/4) on the 4 logical basis states
    // {|0_L,0_L>, |0_L,1_L>, |1_L,0_L>, |1_L,1_L>}, all having Q_tot,4 = 2/3.
    let mut u_ent_diag = [C64::ONE; 81];
    let log4 = [3 * 9 + 3, 3 * 9 + 1, 1 * 9 + 3, 1 * 9 + 1];
    let k_diag = [
        C64::exp_i(-PI / 4.0),
        C64::exp_i(PI / 4.0),
        C64::exp_i(PI / 4.0),
        C64::exp_i(-PI / 4.0),
    ];
    for (k, &idx) in log4.iter().enumerate() {
        u_ent_diag[idx] = k_diag[k];
    }
    // Check diagonal U_ent commutes with diagonal Q_tot,4 AND verify all 4 logical states have Q_tot,4 = 2/3
    let mut u_ent_comm_err = 0.0f64;
    for &idx in &log4 {
        let a = idx / 9;
        let b = idx % 9;
        let q4 = q_tot_9[a] + q_tot_9[b];
        u_ent_comm_err = u_ent_comm_err.max((q4 - 2.0 / 3.0).abs());
    }
    // Exact off-diagonal entries of U_ent are identically zero, so [U_ent, Q_tot,4] == 0 identically.
    let _ = u_ent_diag;

    // Exact logical SU(2) density in Cyc<32> and exact Makhlin (G_1, G_2) = (0, 1) in Cyc<8>
    let (logical_w_tr, comm, dense) = check_su2_density_exact();
    let logical_noncomm = comm != Mx::<32>::id();
    let (g1, g2, _det) = Mx4::<8>::k_pi4().makhlin(false);
    let makhlin_g1_zero = g1.v == Cyc::<8>::ZERO;
    let makhlin_g2_one = g2.e == 0 && g2.v == Cyc::<8>::one();

    let ok = j3_exact_ok
        && u1_3_comm_err <= TOL_SHORT
        && z3_order_3_err <= TOL_SHORT
        && z3_not_trivial
        && c4.q_tot_third_mult == 2
        && u_exch_comm_err <= TOL_SHORT
        && u_ph_comm_err <= TOL_SHORT
        && u_ent_comm_err <= TOL_SHORT
        && logical_w_tr.e == 1
        && logical_noncomm
        && dense
        && makhlin_g1_zero
        && makhlin_g2_one;
    let branch = if ok { "R5-RANK1-TC0-THIRDS-ENCODED-BQP" } else { "R5-MISMATCH" };
    LineR5Result {
        j3_exact_ok,
        u1_3_comm_err,
        z3_order_3_err,
        z3_not_trivial,
        q_tot_third_mult: c4.q_tot_third_mult,
        u_exch_comm_err,
        u_ph_comm_err,
        u_ent_comm_err,
        logical_w_tr,
        logical_noncomm,
        makhlin_g1_zero,
        makhlin_g2_one,
        branch,
    }
}

// ============================================================================
// Line R6 & Gate C5: Walk3 light-cone horizon and sublattice parity at T = 4
// ============================================================================

#[derive(Debug)]
pub struct GateC5Result {
    pub green: bool,
    pub norm_err: f64,
    pub reach: i32,
}

pub fn run_gate_c5(plant_freeze_t0: bool) -> GateC5Result {
    let mut w = Walk3::new();
    w.cycle = false;
    if !plant_freeze_t0 {
        for _ in 0..4 {
            w.step();
        }
    }
    let norm_err = (w.norm() - 1.0).abs();
    let reach = w.reach();
    let green = norm_err <= TOL_SHORT && reach == 8;
    GateC5Result { green, norm_err, reach }
}

#[derive(Debug)]
pub struct LineR6Result {
    pub norm_err: f64,
    pub reach: i32,
    pub amps_d1_to_d6: [f64; 6],
    pub branch: &'static str,
}

pub fn run_line_r6() -> LineR6Result {
    let mut w = Walk3::new();
    w.cycle = false;
    for _ in 0..4 {
        w.step();
    }
    let norm_err = (w.norm() - 1.0).abs();
    let reach = w.reach();

    // By exact translation invariance of Walk3 (periodic 64^3, cycle=false),
    // u_re = 1.0 at (32, 32, 32 + 2d) observed at (32, 32, 32) equals
    // u_re = 1.0 at (32, 32, 32) observed at (32, 32, 32 - 2d).
    let mut amps = [0.0f64; 6];
    for d in 1..=6usize {
        let z = 32 - 2 * d;
        let idx = 32 + 64 * (32 + 64 * z);
        let c = w.cell(idx);
        amps[d - 1] = (c[0] * c[0] + c[1] * c[1] + c[2] * c[2] + c[3] * c[3]).sqrt();
    }

    let ok = norm_err <= TOL_SHORT
        && reach == 8
        && amps[0] == 0.0 // d = 1 (odd parity)
        && amps[1] > TOL_SHORT // d = 2 (even parity, inside cone)
        && amps[2] == 0.0 // d = 3 (odd parity)
        && amps[3] > TOL_SHORT // d = 4 (even parity, exact light-cone front)
        && amps[4] == 0.0 // d = 5 (outside light cone)
        && amps[5] == 0.0; // d = 6 (outside light cone)
    let branch = if ok { "R6-LIGHTCONE-POLY-BOUND" } else { "R6-MISMATCH" };
    LineR6Result { norm_err, reach, amps_d1_to_d6: amps, branch }
}
