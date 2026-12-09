//! BARRINGTON-5 exact P-vs-NP structure referee (`conformance/omega/BARRINGTON5_STAKE.md`,
//! FROZEN commit `9d2e5a8b`).
//!
//! Zero external runtime dependencies: reuses `frames_exact::{Cyc, Mx, Parts, frame, commutator,
//! nand_tree_value, run}`, `barrington4_ref::{C64, Mat2, Mat4, mat2_id, mat2_mul, mat2_max_diff,
//! mat2_trace, hermitian4_eigenvalues, group_bfs_cap, derived_subgroup, derived_series_orders,
//! full_4grid_generators, axis_8grid_generators}`, `walk3::frame_matrix`, and `held_reads::period`.

use std::collections::BTreeMap;
use std::f64::consts::PI;

use crate::barrington4_ref::{
    axis_8grid_generators, derived_series_orders, derived_subgroup, full_4grid_generators,
    group_bfs_cap, hermitian4_eigenvalues, mat2_id, mat2_max_diff, mat2_mul, mat2_trace, Mat2,
    Mat4, C64,
};
use crate::frames_exact::{commutator, frame, nand_tree_value, run, Cyc, Mx, Parts};
use crate::held_reads::period;
use crate::walk3::frame_matrix;

/// Derived floating-point tolerance (`200 * 16 * 2^-53 = 3.55e-13 <= 1e-12`).
pub const TOL_SHORT: f64 = 1e-12;
/// Derived absolute tolerance for Kahan-summed 32,768-mode `Tr(F_0^T)` (`65,536 * 16 * 2^-53 = 1.16e-10 <= 1e-8`).
pub const TOL_TRACE: f64 = 1e-8;
/// Printed-record tolerance for `RENT-CUT-1` steady state `rho_ss = 0.113704892949`.
pub const TOL_RHO: f64 = 1e-10;
/// Printed-record tolerance for `RENT-CUT-1` fractional upkeep `r = 0.07873431` (`7.873431%`).
pub const TOL_PCT: f64 = 1e-6;

/// Target `RENT-CUT-1` steady-state expectation value (`RENT_CUT1_RESULTS.md`).
pub const TARGET_RHO_SS: f64 = 0.113704892949;
/// Target `RENT-CUT-1` fractional upkeep per beat (`7.873431%`).
pub const TARGET_UPKEEP_FRAC: f64 = 0.07873431;

// ============================================================================
// Line N1 & Gate D0: RENT-CUT-1 steady-state upkeep + Bennett 6-qubit verifier
// ============================================================================

const RENT_L: usize = 16;
const RENT_NM: usize = RENT_L * RENT_L * RENT_L;
const RENT_SUBS: [(usize, f64); 15] = [
    (0, 1.0),
    (1, 1.0),
    (2, 2.0),
    (1, 1.0),
    (0, 1.0),
    (1, 1.0),
    (2, 1.0),
    (0, 2.0),
    (2, 1.0),
    (1, 1.0),
    (2, 1.0),
    (0, 1.0),
    (1, 2.0),
    (0, 1.0),
    (2, 1.0),
];

#[derive(Clone)]
struct RentWorld {
    f: Vec<[f64; 3]>,
    g: Vec<[f64; 15]>,
    n: [f64; 3],
    delta: f64,
    h: f64,
}

impl RentWorld {
    fn new(delta: f64, h: f64) -> Self {
        let chi = PI / 3.0;
        let n = [chi.sin(), 0.0, chi.cos()];
        let mut g = Vec::with_capacity(RENT_NM);
        for i in 0..RENT_NM {
            let m = [i % RENT_L, (i / RENT_L) % RENT_L, i / (RENT_L * RENT_L)];
            let k = m.map(|x| 2.0 * PI * (x as f64 + 0.5) / RENT_L as f64);
            let mut row = [0.0; 15];
            for (s, (a, c)) in RENT_SUBS.iter().enumerate() {
                row[s] = 1.0 - (c * k[*a]).cos();
            }
            g.push(row);
        }
        RentWorld { f: vec![n; RENT_NM], g, n, delta, h }
    }

    fn rho(&self) -> f64 {
        let n = self.n;
        self.f.iter().map(|f| f[0] * n[0] + f[1] * n[1] + f[2] * n[2]).sum::<f64>()
            / RENT_NM as f64
    }

    fn beat(&mut self, pump_a: f64) -> f64 {
        let n = self.n;
        let (delta, e) = (self.delta, (-self.h).exp());
        for (f, g) in self.f.iter_mut().zip(&self.g) {
            let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
            for q in 0..3 {
                f[q] = n[q] * d + e * (f[q] - n[q] * d);
            }
            for gs in g {
                let (c, s) = ((delta * gs).cos(), (delta * gs).sin());
                let (x, y) = (f[0], f[1]);
                f[0] = c * x - s * y;
                f[1] = s * x + c * y;
            }
        }
        let before = self.rho();
        if pump_a != 0.0 {
            for f in self.f.iter_mut() {
                for q in 0..3 {
                    f[q] += pump_a * (n[q] - f[q]);
                }
            }
        }
        self.rho() - before
    }
}

#[derive(Debug, Clone)]
pub struct RentUpkeepResult {
    pub rho_ss: f64,
    pub rent: f64,
    pub upkeep_frac: f64,
    pub rho_cut1: f64,
    pub first_beat_loss_err: f64,
    pub u10: f64,
    pub u100: f64,
    pub u1000: f64,
    pub ratio_100_10: f64,
    pub ratio_1000_100: f64,
}

/// Run `RENT-CUT-1` (`L=16, h=0.02, delta=0.02`, `4,000` held beats) plus first-beat cut
/// and cumulative upkeep `U(T)` over `T = 10, 100, 1000` additional held beats from steady state.
pub fn run_rent_upkeep(pump_a: f64) -> RentUpkeepResult {
    let mut w = RentWorld::new(0.02, 0.02);
    let mut rent = 0.0;
    for _ in 0..4000 {
        rent = w.beat(pump_a);
    }
    let rho_ss = w.rho();
    let upkeep_frac = if rho_ss.abs() > 1e-30 { rent / rho_ss } else { 0.0 };

    let mut cut_w = w.clone();
    cut_w.beat(0.0);
    let rho_cut1 = cut_w.rho();
    let first_beat_loss = if rho_ss.abs() > 1e-30 { 1.0 - rho_cut1 / rho_ss } else { 0.0 };
    let first_beat_loss_err = (first_beat_loss - upkeep_frac).abs();

    // Cumulative rent U(T) summed over T additional held beats starting from the 4,000-beat steady state.
    let mut cont_w = w;
    let mut sum = 0.0;
    let mut comp = 0.0;
    let mut u10 = 0.0;
    let mut u100 = 0.0;
    let mut u1000 = 0.0;
    for t in 1..=1000usize {
        let r = cont_w.beat(pump_a);
        let y = r - comp;
        let tmp = sum + y;
        comp = (tmp - sum) - y;
        sum = tmp;
        if t == 10 {
            u10 = sum;
        } else if t == 100 {
            u100 = sum;
        } else if t == 1000 {
            u1000 = sum;
        }
    }
    let ratio_100_10 = if u10.abs() > 1e-30 { u100 / u10 } else { 0.0 };
    let ratio_1000_100 = if u100.abs() > 1e-30 { u1000 / u100 } else { 0.0 };

    RentUpkeepResult {
        rho_ss,
        rent,
        upkeep_frac,
        rho_cut1,
        first_beat_loss_err,
        u10,
        u100,
        u1000,
        ratio_100_10,
        ratio_1000_100,
    }
}

/// Apply `X` gate on qubit `q` (`0..6`) to a 64-entry statevector.
fn apply_x6(state: &mut [C64; 64], q: usize) {
    let bit = 1usize << q;
    for i in 0..64 {
        if i & bit == 0 {
            state.swap(i, i | bit);
        }
    }
}

/// Apply `Toffoli(c1, c2 -> tgt)` to a 64-entry statevector.
fn apply_toffoli6(state: &mut [C64; 64], c1: usize, c2: usize, tgt: usize) {
    let m1 = 1usize << c1;
    let m2 = 1usize << c2;
    let mt = 1usize << tgt;
    for i in 0..64 {
        if (i & m1 != 0) && (i & m2 != 0) && (i & mt == 0) {
            state.swap(i, i | mt);
        }
    }
}

/// 6-qubit reversible Bennett verifier for the 3-variable 2-CNF SAT formula:
/// `phi(x_0, x_1, x_2) = (x_0 OR x_1) AND (NOT x_0 OR x_2)`.
/// Qubit layout: `q_0..q_2` inputs, `q_3 = x_0 OR x_1`, `q_4 = NOT x_0 OR x_2`, `q_5 = q_3 AND q_4`.
pub fn apply_bennett_2cnf(state: &mut [C64; 64], uncompute: bool) {
    // Compute q_3 ^= (q_0 OR q_1) = NOT(NOT q_0 AND NOT q_1)
    apply_x6(state, 0);
    apply_x6(state, 1);
    apply_toffoli6(state, 0, 1, 3);
    apply_x6(state, 3);
    apply_x6(state, 1);
    apply_x6(state, 0);

    // Compute q_4 ^= (NOT q_0 OR q_2) = NOT(q_0 AND NOT q_2)
    apply_x6(state, 2);
    apply_toffoli6(state, 0, 2, 4);
    apply_x6(state, 4);
    apply_x6(state, 2);

    // Copy answer into q_5: q_5 ^= (q_3 AND q_4)
    apply_toffoli6(state, 3, 4, 5);

    if uncompute {
        // Uncompute q_4
        apply_x6(state, 2);
        apply_x6(state, 4);
        apply_toffoli6(state, 0, 2, 4);
        apply_x6(state, 2);

        // Uncompute q_3
        apply_x6(state, 0);
        apply_x6(state, 1);
        apply_x6(state, 3);
        apply_toffoli6(state, 0, 1, 3);
        apply_x6(state, 1);
        apply_x6(state, 0);
    }
}

fn phi_2cnf(x0: usize, x1: usize, x2: usize) -> bool {
    ((x0 == 1) || (x1 == 1)) && ((x0 == 0) || (x2 == 1))
}

#[derive(Debug, Clone)]
pub struct BennettVerifierResult {
    pub unitary_err: f64,
    pub truth_ok: usize,
    pub sat_count: usize,
    pub max_norm_err: f64,
    pub rho34_zero_err: f64,
    pub rho34_eigs: [f64; 4],
    pub s_vn_bits: f64,
}

pub fn run_bennett_verifier(uncompute: bool) -> BennettVerifierResult {
    // Build full 64x64 unitary matrix by columns to check U^dag U = I_64.
    let mut cols = [[C64::ZERO; 64]; 64];
    for c in 0..64 {
        let mut v = [C64::ZERO; 64];
        v[c] = C64::ONE;
        apply_bennett_2cnf(&mut v, uncompute);
        cols[c] = v;
    }
    let mut unitary_err = 0.0f64;
    for i in 0..64 {
        for j in 0..64 {
            let mut dot = C64::ZERO;
            for k in 0..64 {
                dot = dot.add(cols[i][k].conj().mul(cols[j][k]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            unitary_err = unitary_err.max(dot.sub(target).abs());
        }
    }

    // Check all 8 basis inputs |x_0, x_1, x_2, 0, 0, 0>.
    let mut truth_ok = 0usize;
    let mut sat_count = 0usize;
    let mut max_norm_err = 0.0f64;
    for x0 in 0..2 {
        for x1 in 0..2 {
            for x2 in 0..2 {
                let idx_in = x0 | (x1 << 1) | (x2 << 2);
                let mut v = [C64::ZERO; 64];
                v[idx_in] = C64::ONE;
                apply_bennett_2cnf(&mut v, uncompute);
                let norm: f64 = v.iter().map(|z| z.abs2()).sum();
                max_norm_err = max_norm_err.max((norm - 1.0).abs());

                let expect_out = usize::from(phi_2cnf(x0, x1, x2));
                if expect_out == 1 {
                    sat_count += 1;
                }
                let (expect_q3, expect_q4) = if uncompute {
                    (0, 0)
                } else {
                    (usize::from(x0 == 1 || x1 == 1), usize::from(x0 == 0 || x2 == 1))
                };
                let idx_exp = x0 | (x1 << 1) | (x2 << 2) | (expect_q3 << 3) | (expect_q4 << 4) | (expect_out << 5);
                if v[idx_exp].sub(C64::ONE).abs() <= TOL_SHORT {
                    truth_ok += 1;
                }
            }
        }
    }

    // Uniform superposition |+>^{x 3} |0, 0, 0>.
    let inv_sqrt8 = 1.0 / 8.0_f64.sqrt();
    let mut psi = [C64::ZERO; 64];
    for x in 0..8 {
        psi[x] = C64::new(inv_sqrt8, 0.0);
    }
    apply_bennett_2cnf(&mut psi, uncompute);

    // Trace out (q_0, q_1, q_2, q_5) to form 4x4 reduced density matrix rho_{3,4}.
    // Index a in 0..4 encodes (q_3 = a >> 1, q_4 = a & 1).
    let mut rho34: Mat4 = [[C64::ZERO; 4]; 4];
    for a in 0..4 {
        let q3a = (a >> 1) & 1;
        let q4a = a & 1;
        for b in 0..4 {
            let q3b = (b >> 1) & 1;
            let q4b = b & 1;
            let mut sum = C64::ZERO;
            for x in 0..8 {
                for q5 in 0..2 {
                    let ia = x | (q3a << 3) | (q4a << 4) | (q5 << 5);
                    let ib = x | (q3b << 3) | (q4b << 4) | (q5 << 5);
                    sum = sum.add(psi[ia].mul(psi[ib].conj()));
                }
            }
            rho34[a][b] = sum;
        }
    }

    let mut rho34_zero_err = 0.0f64;
    for a in 0..4 {
        for b in 0..4 {
            let target = if a == 0 && b == 0 { C64::ONE } else { C64::ZERO };
            rho34_zero_err = rho34_zero_err.max(rho34[a][b].sub(target).abs());
        }
    }

    let rho34_eigs = hermitian4_eigenvalues(&rho34);
    let mut s_vn_bits = 0.0f64;
    for &lam in &rho34_eigs {
        if lam > 1e-15 {
            s_vn_bits -= lam * lam.log2();
        }
    }

    BennettVerifierResult {
        unitary_err,
        truth_ok,
        sat_count,
        max_norm_err,
        rho34_zero_err,
        rho34_eigs,
        s_vn_bits,
    }
}

#[derive(Debug)]
pub struct GateD0Result {
    pub green: bool,
    pub rent: RentUpkeepResult,
    pub bennett: BennettVerifierResult,
}

pub fn run_gate_d0(plant_omit_uncompute: bool, plant_zero_pump: bool) -> GateD0Result {
    let pump_a = if plant_zero_pump { 0.0 } else { 0.01 };
    let rent = run_rent_upkeep(pump_a);
    let bennett = run_bennett_verifier(!plant_omit_uncompute);

    let rent_ok = (rent.rho_ss - TARGET_RHO_SS).abs() <= TOL_RHO
        && (rent.upkeep_frac - TARGET_UPKEEP_FRAC).abs() <= TOL_PCT
        && rent.first_beat_loss_err <= TOL_SHORT;
    let bennett_ok = bennett.unitary_err <= TOL_SHORT
        && bennett.truth_ok == 8
        && bennett.s_vn_bits <= TOL_SHORT
        && bennett.rho34_zero_err <= TOL_SHORT;

    GateD0Result { green: rent_ok && bennett_ok, rent, bennett }
}

#[derive(Debug)]
pub struct LineN1Result {
    pub branch: &'static str,
    pub rent: RentUpkeepResult,
    pub bennett_rev: BennettVerifierResult,
    pub bennett_no_uncomp: BennettVerifierResult,
}

pub fn run_line_n1() -> LineN1Result {
    let rent = run_rent_upkeep(0.01);
    let bennett_rev = run_bennett_verifier(true);
    let bennett_no_uncomp = run_bennett_verifier(false);

    let ok = (rent.rho_ss - TARGET_RHO_SS).abs() <= TOL_RHO
        && (rent.upkeep_frac - TARGET_UPKEEP_FRAC).abs() <= TOL_PCT
        && rent.first_beat_loss_err <= TOL_SHORT
        && (rent.ratio_100_10 - 10.0).abs() <= TOL_SHORT
        && (rent.ratio_1000_100 - 10.0).abs() <= TOL_SHORT
        && bennett_rev.unitary_err <= TOL_SHORT
        && bennett_rev.truth_ok == 8
        && bennett_rev.sat_count == 4
        && bennett_rev.max_norm_err <= TOL_SHORT
        && bennett_rev.rho34_zero_err <= TOL_SHORT
        && bennett_rev.s_vn_bits <= TOL_SHORT
        && (bennett_no_uncomp.s_vn_bits - 1.5).abs() <= TOL_SHORT;

    let branch = if ok { "N1-PHYSICAL-UPKEEP-NOT-NP" } else { "N1-MISMATCH" };
    LineN1Result { branch, rent, bennett_rev, bennett_no_uncomp }
}

// ============================================================================
// Line N2 & Gates D1, D3: PERIODS-32 exact census, 1D Chebyshev traces, #SAT
// ============================================================================

type Cyc16 = [i64; 16];

fn zpow16(j: i64) -> Cyc16 {
    let mut v = [0i64; 16];
    let r = j.rem_euclid(32) as usize;
    if r < 16 {
        v[r] = 1;
    } else {
        v[r - 16] = -1;
    }
    v
}

fn add16(a: &Cyc16, b: &Cyc16) -> Cyc16 {
    let mut v = [0i64; 16];
    for i in 0..16 {
        v[i] = a[i] + b[i];
    }
    v
}

fn scale16(a: &Cyc16, s: i64) -> Cyc16 {
    a.map(|x| s * x)
}

fn mul16(a: &Cyc16, b: &Cyc16) -> Cyc16 {
    let mut v = [0i64; 16];
    for i in 0..16 {
        if a[i] == 0 {
            continue;
        }
        for j in 0..16 {
            let k = i + j;
            if k < 16 {
                v[k] += a[i] * b[j];
            } else {
                v[k - 16] -= a[i] * b[j];
            }
        }
    }
    v
}

fn two_cos16(n: i64) -> Cyc16 {
    add16(&zpow16(n), &zpow16(-n))
}

fn gcd_i64(a: i64, b: i64) -> i64 {
    if b == 0 { a.abs() } else { gcd_i64(b, a % b) }
}

fn period_candidates(plant_flip_p3: bool) -> Vec<(usize, Cyc16)> {
    let mut c = Vec::new();
    for p in [1i64, 2, 3, 4, 6, 8, 16, 32] {
        if p == 3 || p == 6 {
            let mut sign = if p == 3 { -1 } else { 1 };
            if plant_flip_p3 && p == 3 {
                sign = -sign;
            }
            c.push((p as usize, scale16(&zpow16(0), 4 * sign)));
            continue;
        }
        for a in 0..=p / 2 {
            if gcd_i64(a, p) == 1 {
                c.push((p as usize, scale16(&two_cos16(32 / p * a), 4)));
            }
        }
    }
    c
}

#[derive(Debug, Clone)]
pub struct PeriodsCensusResult {
    pub counts: BTreeMap<usize, usize>,
    pub returning_modes: Vec<([usize; 3], usize)>,
    pub disagree: usize,
}

pub fn run_periods32_census(plant_flip_p3: bool) -> PeriodsCensusResult {
    let cands = period_candidates(plant_flip_p3);
    let mut counts = BTreeMap::new();
    let mut returning_modes = Vec::with_capacity(6208);
    let mut disagree = 0usize;
    let tc: Vec<Cyc16> = (0..32).map(|n| two_cos16(n)).collect();
    let cf: Vec<f64> = (0..32).map(|n| (2.0 * PI * n as f64 / 32.0).cos()).collect();

    for n0 in 0..32usize {
        for n1 in 0..32usize {
            let tc01 = mul16(&tc[n0], &tc[n1]);
            let cf01 = cf[n0] * cf[n1];
            for n2 in 0..32usize {
                let s8 = mul16(&tc01, &tc[n2]);
                let e = cands.iter().find(|(_, c)| *c == s8).map(|(p, _)| *p).unwrap_or(0);
                let sf = (cf01 * cf[n2]).clamp(-1.0, 1.0);
                let fp = period(sf.acos(), 1e-10);
                if e != fp {
                    disagree += 1;
                }
                *counts.entry(e).or_insert(0usize) += 1;
                if e > 0 {
                    returning_modes.push(([n0, n1, n2], e));
                }
            }
        }
    }
    PeriodsCensusResult { counts, returning_modes, disagree }
}

fn mat2_from_frame(m: [usize; 3]) -> Mat2 {
    let k = m.map(|x| 2.0 * PI * x as f64 / 32.0);
    let f = frame_matrix(k);
    [
        [C64::new(f[0][0].0, f[0][0].1), C64::new(f[0][1].0, f[0][1].1)],
        [C64::new(f[1][0].0, f[1][0].1), C64::new(f[1][1].0, f[1][1].1)],
    ]
}

fn mat2_pow(a: &Mat2, mut p: usize) -> Mat2 {
    let mut base = *a;
    let mut acc = mat2_id();
    while p > 0 {
        if p & 1 == 1 {
            acc = mat2_mul(&acc, &base);
        }
        base = mat2_mul(&base, &base);
        p >>= 1;
    }
    acc
}

/// Compensated (Kahan) `32,768`-mode trace sum `sum_{m in Z_32^3} Re Tr(U(m)^T)`.
pub fn trace_sum_32(t: usize) -> f64 {
    let mut sum = 0.0f64;
    let mut comp = 0.0f64;
    for n0 in 0..32usize {
        for n1 in 0..32usize {
            for n2 in 0..32usize {
                let u = mat2_from_frame([n0, n1, n2]);
                let ut = mat2_pow(&u, t);
                let val = mat2_trace(&ut).re;
                let y = val - comp;
                let tmp = sum + y;
                comp = (tmp - sum) - y;
                sum = tmp;
            }
        }
    }
    sum
}

/// Chebyshev polynomial `T_t(x) = sum_{r=0}^t a[r] x^r` in exact `i128`.
fn chebyshev_coeffs(t: usize) -> Vec<i128> {
    if t == 0 {
        return vec![1];
    }
    if t == 1 {
        return vec![0, 1];
    }
    let mut prev2 = vec![0i128; t + 1];
    let mut prev1 = vec![0i128; t + 1];
    prev2[0] = 1;
    prev1[1] = 1;
    for _ in 2..=t {
        let mut cur = vec![0i128; t + 1];
        for r in 1..=t {
            cur[r] += 2 * prev1[r - 1];
        }
        for r in 0..=t {
            cur[r] -= prev2[r];
        }
        prev2 = prev1;
        prev1 = cur;
    }
    prev1
}

fn binom_i128(n: usize, k: usize) -> i128 {
    let k = k.min(n - k);
    let mut res = 1i128;
    for i in 0..k {
        res = res * (n - i) as i128 / (i + 1) as i128;
    }
    res
}

/// Exact 1D-factored trace `Tr(F_0^t) = 2 sum_{r=0}^t a_{t,r} [S_32(r)]^3` for `t < 32`.
/// Computed in exact `i128` scaled by `2^33` (since `S_32(r) = 32 * binom(r, r/2) / 2^r`
/// has denominator dividing `2^11` for all `r <= 16`).
pub fn trace_1d_factored_32(t: usize) -> f64 {
    assert!(t <= 16, "trace_1d_factored_32 requires t <= 16");
    let coeffs = chebyshev_coeffs(t);
    let mut total_scaled: i128 = 0;
    for (r, &a) in coeffs.iter().enumerate() {
        if a == 0 || (r & 1) == 1 {
            continue;
        }
        // S_32(r) * 2^11 = binom(r, r/2) * 2^(16 - r)
        let s_scaled: i128 = binom_i128(r, r / 2) << (16 - r);
        let s3 = s_scaled * s_scaled * s_scaled;
        total_scaled += 2 * a * s3;
    }
    (total_scaled as f64) / ((1u64 << 33) as f64)
}

pub const EXPECTED_CENSUS: [(usize, usize); 9] = [
    (0, 26560),
    (1, 4),
    (2, 4),
    (3, 48),
    (4, 5768),
    (6, 48),
    (8, 48),
    (16, 96),
    (32, 192),
];

#[derive(Debug)]
pub struct GateD1Result {
    pub green: bool,
    pub counts_ok: bool,
    pub disagree: usize,
    pub tr2_sum: f64,
    pub tr2_err: f64,
}

pub fn run_gate_d1(plant_flip_p3: bool, plant_t1_trace: bool) -> GateD1Result {
    let census = run_periods32_census(plant_flip_p3);
    let got: Vec<(usize, usize)> = census.counts.iter().map(|(&p, &c)| (p, c)).collect();
    let counts_ok = got == EXPECTED_CENSUS;
    let t_eval = if plant_t1_trace { 1 } else { 2 };
    let tr2_sum = trace_sum_32(t_eval);
    let tr2_err = (tr2_sum - (-49152.0)).abs();
    let green = counts_ok && census.disagree == 0 && tr2_err <= TOL_TRACE;
    GateD1Result { green, counts_ok, disagree: census.disagree, tr2_sum, tr2_err }
}

/// Fast Walsh-Hadamard transform `H^(x n)` on a `2^n` statevector.
fn apply_hadamard_all(state: &mut [C64], n: usize) {
    let inv_sqrt2 = std::f64::consts::FRAC_1_SQRT_2;
    let len = 1usize << n;
    for q in 0..n {
        let step = 1usize << q;
        let mut i = 0;
        while i < len {
            for j in 0..step {
                let u = state[i + j];
                let v = state[i + j + step];
                state[i + j] = u.add(v).scale(inv_sqrt2);
                state[i + j + step] = u.sub(v).scale(inv_sqrt2);
            }
            i += step << 1;
        }
    }
}

/// Apply `U_f = H^(x n) O_f H^(x n)` (or `O_f H^(x n)` if `drop_second_h`) where `O_f` flips
/// phase on `s` marked basis states `0..s`.
pub fn apply_phase_oracle_return(state: &mut [C64], n: usize, s: usize, drop_second_h: bool) {
    apply_hadamard_all(state, n);
    for x in 0..s {
        state[x] = state[x].scale(-1.0);
    }
    if !drop_second_h {
        apply_hadamard_all(state, n);
    }
}

pub fn phase_oracle_zero_amp(n: usize, s: usize, drop_second_h: bool) -> C64 {
    let len = 1usize << n;
    let mut state = vec![C64::ZERO; len];
    state[0] = C64::ONE;
    apply_phase_oracle_return(&mut state, n, s, drop_second_h);
    state[0]
}

#[derive(Debug)]
pub struct GateD3Result {
    pub green: bool,
    pub unitary_err: f64,
    pub amp_s0: f64,
    pub amp_s1: f64,
    pub err_s0: f64,
    pub err_s1: f64,
}

pub fn run_gate_d3(plant_drop_second_h: bool) -> GateD3Result {
    let n = 4usize;
    let len = 1usize << n;
    // Check unitarity at s = 1 on all 16 basis states.
    let mut cols = vec![vec![C64::ZERO; len]; len];
    for c in 0..len {
        let mut v = vec![C64::ZERO; len];
        v[c] = C64::ONE;
        apply_phase_oracle_return(&mut v, n, 1, plant_drop_second_h);
        cols[c] = v;
    }
    let mut unitary_err = 0.0f64;
    for i in 0..len {
        for j in 0..len {
            let mut dot = C64::ZERO;
            for k in 0..len {
                dot = dot.add(cols[i][k].conj().mul(cols[j][k]));
            }
            let target = if i == j { C64::ONE } else { C64::ZERO };
            unitary_err = unitary_err.max(dot.sub(target).abs());
        }
    }

    let a0 = phase_oracle_zero_amp(n, 0, plant_drop_second_h);
    let a1 = phase_oracle_zero_amp(n, 1, plant_drop_second_h);
    let err_s0 = a0.sub(C64::new(1.0, 0.0)).abs();
    let err_s1 = a1.sub(C64::new(0.875, 0.0)).abs();
    let green = unitary_err <= TOL_SHORT && err_s0 <= TOL_SHORT && err_s1 <= TOL_SHORT;
    GateD3Result { green, unitary_err, amp_s0: a0.re, amp_s1: a1.re, err_s0, err_s1 }
}

#[derive(Debug)]
pub struct TraceRow {
    pub t: usize,
    pub tr_1d: f64,
    pub tr_sum: f64,
    pub err: f64,
}

#[derive(Debug)]
pub struct OracleRow {
    pub n: usize,
    pub s_max_amp_err: f64,
    pub born_gap: f64,
    pub born_gap_exact: f64,
    pub born_gap_err: f64,
}

#[derive(Debug)]
pub struct LineN2Result {
    pub branch: &'static str,
    pub census_counts: BTreeMap<usize, usize>,
    pub census_disagree: usize,
    pub returning_count: usize,
    pub max_up_err: f64,
    pub min_uq_lt_p: f64,
    pub max_u96_err: f64,
    pub traces: Vec<TraceRow>,
    pub oracles: Vec<OracleRow>,
}

pub fn run_line_n2() -> LineN2Result {
    let census = run_periods32_census(false);
    let got: Vec<(usize, usize)> = census.counts.iter().map(|(&p, &c)| (p, c)).collect();
    let counts_ok = got == EXPECTED_CENSUS && census.disagree == 0;

    let id2 = mat2_id();
    let mut max_up_err = 0.0f64;
    let mut min_uq_lt_p = f64::INFINITY;
    let mut max_u96_err = 0.0f64;
    for &(m, p) in &census.returning_modes {
        let u = mat2_from_frame(m);
        let mut cur = id2;
        for q in 1..=p {
            cur = mat2_mul(&cur, &u);
            let d = mat2_max_diff(&cur, &id2);
            if q < p {
                if d < min_uq_lt_p {
                    min_uq_lt_p = d;
                }
            } else {
                max_up_err = max_up_err.max(d);
            }
        }
        let u96 = mat2_pow(&u, 96);
        max_u96_err = max_u96_err.max(mat2_max_diff(&u96, &id2));
    }

    let mut traces = Vec::new();
    let mut traces_ok = true;
    for &t in &[1usize, 2, 3, 4, 6, 8, 12, 16] {
        let tr_1d = trace_1d_factored_32(t);
        let tr_sum = trace_sum_32(t);
        let err = (tr_1d - tr_sum).abs();
        if err > TOL_TRACE {
            traces_ok = false;
        }
        if (t == 1 || t == 3) && (tr_1d != 0.0 || tr_sum.abs() > TOL_TRACE) {
            traces_ok = false;
        }
        traces.push(TraceRow { t, tr_1d, tr_sum, err });
    }

    let mut oracles = Vec::new();
    let mut oracles_ok = true;
    for &n in &[4usize, 6, 8] {
        let big_n = (1usize << n) as f64;
        let mut s_max_amp_err = 0.0f64;
        let mut p0 = 0.0f64;
        let mut p1 = 0.0f64;
        for &s in &[0usize, 1, 3, 7, 8] {
            let amp = phase_oracle_zero_amp(n, s, false);
            let exact_amp = 1.0 - 2.0 * (s as f64) / big_n;
            let err = amp.sub(C64::new(exact_amp, 0.0)).abs();
            s_max_amp_err = s_max_amp_err.max(err);
            if s == 0 {
                p0 = amp.abs2();
            } else if s == 1 {
                p1 = amp.abs2();
            }
        }
        let born_gap = p0 - p1;
        let born_gap_exact = 4.0 / big_n - 4.0 / (big_n * big_n);
        let born_gap_err = (born_gap - born_gap_exact).abs();
        if s_max_amp_err > TOL_SHORT || born_gap_err > TOL_SHORT {
            oracles_ok = false;
        }
        oracles.push(OracleRow { n, s_max_amp_err, born_gap, born_gap_exact, born_gap_err });
    }

    let ok = counts_ok
        && census.returning_modes.len() == 6208
        && max_up_err <= TOL_SHORT
        && min_uq_lt_p > 0.1
        && max_u96_err <= TOL_SHORT
        && traces_ok
        && oracles_ok;
    let branch = if ok { "N2-SINGLE-P-MULTI-BQP-NOT-SHARPP" } else { "N2-MISMATCH" };
    LineN2Result {
        branch,
        census_counts: census.counts,
        census_disagree: census.disagree,
        returning_count: census.returning_modes.len(),
        max_up_err,
        min_uq_lt_p,
        max_u96_err,
        traces,
        oracles,
    }
}

// ============================================================================
// Line N3 & Gate D2: Q_8 / 2O commutators, BARRINGTON-1 NAND_d, Amitsur-Levitzki S_4
// ============================================================================

/// All 24 permutations of `[0, 1, 2, 3]` with sign (`+1` even, `-1` odd).
const PERMS_S4: [([usize; 4], i8); 24] = [
    ([0, 1, 2, 3], 1),
    ([0, 1, 3, 2], -1),
    ([0, 2, 1, 3], -1),
    ([0, 2, 3, 1], 1),
    ([0, 3, 1, 2], 1),
    ([0, 3, 2, 1], -1),
    ([1, 0, 2, 3], -1),
    ([1, 0, 3, 2], 1),
    ([1, 2, 0, 3], 1),
    ([1, 2, 3, 0], -1),
    ([1, 3, 0, 2], -1),
    ([1, 3, 2, 0], 1),
    ([2, 0, 1, 3], 1),
    ([2, 0, 3, 1], -1),
    ([2, 1, 0, 3], -1),
    ([2, 1, 3, 0], 1),
    ([2, 3, 0, 1], 1),
    ([2, 3, 1, 0], -1),
    ([3, 0, 1, 2], -1),
    ([3, 0, 2, 1], 1),
    ([3, 1, 0, 2], 1),
    ([3, 1, 2, 0], -1),
    ([3, 2, 0, 1], -1),
    ([3, 2, 1, 0], 1),
];

/// Generic Amitsur-Levitzki standard polynomial `S_4(A_0, A_1, A_2, A_3) = sum_{pi in S_4} sgn(pi) A_{pi(0)} A_{pi(1)} A_{pi(2)} A_{pi(3)}`.
/// Shared code path for Gate D2 (`2x2` `Mx<32>`) and Plant P-D2a (`3x3` integer matrices).
pub fn eval_s4<T, FZ, FM, FA, FS>(mats: &[T; 4], zero: FZ, mul: FM, add: FA, sub: FS) -> T
where
    FZ: Fn() -> T,
    FM: Fn(&T, &T) -> T,
    FA: Fn(&T, &T) -> T,
    FS: Fn(&T, &T) -> T,
{
    let mut acc = zero();
    for &(p, sgn) in &PERMS_S4 {
        let p01 = mul(&mats[p[0]], &mats[p[1]]);
        let p012 = mul(&p01, &mats[p[2]]);
        let prod = mul(&p012, &mats[p[3]]);
        if sgn > 0 {
            acc = add(&acc, &prod);
        } else {
            acc = sub(&acc, &prod);
        }
    }
    acc
}

fn cyc_scale_pow2<const N: usize>(x: &Cyc<N>, shift: u32) -> Cyc<N> {
    if shift == 0 {
        return *x;
    }
    let factor = 1i64.checked_shl(shift).expect("G3: shift overflow");
    let mut c = [0i64; N];
    for j in 0..N {
        c[j] = x.c[j].checked_mul(factor).expect("G3: scale_pow2 overflow");
    }
    Cyc { c }
}

pub fn mx_zero<const N: usize>() -> Mx<N> {
    Mx::new(0, [Cyc::ZERO; 4])
}

pub fn mx_add<const N: usize>(a: &Mx<N>, b: &Mx<N>) -> Mx<N> {
    let e = a.e.max(b.e);
    let sa = e - a.e;
    let sb = e - b.e;
    let mut m = [Cyc::ZERO; 4];
    for i in 0..4 {
        m[i] = cyc_scale_pow2(&a.m[i], sa).add(&cyc_scale_pow2(&b.m[i], sb));
    }
    Mx::new(e, m)
}

pub fn mx_sub<const N: usize>(a: &Mx<N>, b: &Mx<N>) -> Mx<N> {
    let e = a.e.max(b.e);
    let sa = e - a.e;
    let sb = e - b.e;
    let mut m = [Cyc::ZERO; 4];
    for i in 0..4 {
        m[i] = cyc_scale_pow2(&a.m[i], sa).sub(&cyc_scale_pow2(&b.m[i], sb));
    }
    Mx::new(e, m)
}

pub type Mat3I = [[i64; 3]; 3];

fn mat3i_zero() -> Mat3I {
    [[0; 3]; 3]
}

fn mat3i_mul(a: &Mat3I, b: &Mat3I) -> Mat3I {
    let mut out = [[0i64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
        }
    }
    out
}

fn mat3i_add(a: &Mat3I, b: &Mat3I) -> Mat3I {
    let mut out = [[0i64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j] + b[i][j];
        }
    }
    out
}

fn mat3i_sub(a: &Mat3I, b: &Mat3I) -> Mat3I {
    let mut out = [[0i64; 3]; 3];
    for i in 0..3 {
        for j in 0..3 {
            out[i][j] = a[i][j] - b[i][j];
        }
    }
    out
}

fn e_unit3(r: usize, c: usize) -> Mat3I {
    let mut m = [[0i64; 3]; 3];
    m[r][c] = 1;
    m
}

/// Evaluate `S_4(a, y, x, c)` in exact `Mx<32>`.
pub fn eval_s4_walk_frames() -> Mx<32> {
    let a = frame::<32>(32, [8, 0, 0]);
    let y = frame::<32>(32, [0, 4, 0]);
    let x = frame::<32>(32, [0, 0, 2]);
    let b = x.mul(&a).mul(&x.dagger());
    let c = commutator(&a, &b);
    eval_s4(&[a, y, x, c], mx_zero::<32>, Mx::mul, mx_add, mx_sub)
}

/// Evaluate `S_4(E_{12}, E_{22}, E_{23}, E_{33})` in exact `3x3` integer matrices via the same `eval_s4`.
pub fn eval_s4_plant_3x3() -> Mat3I {
    let mats = [e_unit3(0, 1), e_unit3(1, 1), e_unit3(1, 2), e_unit3(2, 2)];
    eval_s4(&mats, mat3i_zero, mat3i_mul, mat3i_add, mat3i_sub)
}

fn barrington1_parts_and_table(plant_a_to_id: bool) -> (Parts, Vec<Mx<32>>, Mx<32>) {
    let id = Mx::<32>::id();
    let a = frame::<32>(32, [8, 0, 0]);
    let x = frame::<32>(32, [0, 0, 2]);
    let y = frame::<32>(32, [0, 4, 0]);
    let b = x.mul(&a).mul(&x.dagger());
    let c = commutator(&a, &b);
    let a_used = if plant_a_to_id { id } else { a };
    let parts = Parts { id: 0, a: 1, ai: 2, x: 3, xi: 4, y: 5, yi: 6, c: 7, ci: 8 };
    let table = vec![id, a_used, a_used.dagger(), x, x.dagger(), y, y.dagger(), c, c.dagger()];
    (parts, table, c)
}

pub fn check_nand_tree(d: u32, plant_a_to_id: bool) -> (usize, usize, usize) {
    let (parts, table, c) = barrington1_parts_and_table(plant_a_to_id);
    let prog = parts.nand_tree(d, 0);
    let total = 1usize << (1usize << d);
    let mut ok = 0usize;
    let id = Mx::<32>::id();
    for w in 0..(total as u64) {
        let got = run(&prog, &table, w);
        let want = if nand_tree_value(d, 0, w) { c } else { id };
        if got == want {
            ok += 1;
        }
    }
    (prog.len(), ok, total)
}

#[derive(Debug)]
pub struct GateD2Result {
    pub green: bool,
    pub q8_order: Option<usize>,
    pub o2_order: Option<usize>,
    pub nand2_len: usize,
    pub nand2_ok: usize,
    pub s4_is_zero: bool,
    pub s4_3x3_e13: i64,
}

pub fn run_gate_d2(plant_s4_3x3: bool, plant_a_to_id: bool) -> GateD2Result {
    let q8_order = group_bfs_cap(&full_4grid_generators(), 60).map(|g| g.len());
    let o2_order = group_bfs_cap(&axis_8grid_generators(), 60).map(|g| g.len());
    let (nand2_len, nand2_ok, _) = check_nand_tree(2, plant_a_to_id);

    let (s4_is_zero, s4_3x3_e13) = if plant_s4_3x3 {
        let m3 = eval_s4_plant_3x3();
        (m3 == mat3i_zero(), m3[0][2])
    } else {
        let m2 = eval_s4_walk_frames();
        (m2 == mx_zero::<32>(), 0)
    };

    let green = q8_order == Some(8)
        && o2_order == Some(48)
        && nand2_len == 91
        && nand2_ok == 16
        && s4_is_zero;

    GateD2Result { green, q8_order, o2_order, nand2_len, nand2_ok, s4_is_zero, s4_3x3_e13 }
}

#[derive(Debug)]
pub struct LineN3Result {
    pub branch: &'static str,
    pub q8_order: usize,
    pub q8_depth1_neg_id: usize,
    pub q8_depth1_pos_id: usize,
    pub q8_depth2_id: usize,
    pub q8_order3_count: usize,
    pub o2_series: Vec<usize>,
    pub o2_g3_comm_id: usize,
    pub o2_g3_comm_total: usize,
    pub nand_rows: Vec<(u32, usize, usize, usize)>,
    pub s4_walk_is_zero: bool,
}

pub fn run_line_n3() -> LineN3Result {
    let id = Mx::<32>::id();
    let neg_id = Mx::<32>::neg_id();

    // Q_8 exact checks
    let q8 = group_bfs_cap(&full_4grid_generators(), 60).expect("Q_8 finite");
    let mut q8_depth1_neg_id = 0usize;
    let mut q8_depth1_pos_id = 0usize;
    let mut d1_comms = Vec::with_capacity(64);
    for a in &q8 {
        for b in &q8 {
            let c = commutator(a, b);
            if c == neg_id {
                q8_depth1_neg_id += 1;
            } else if c == id {
                q8_depth1_pos_id += 1;
            }
            d1_comms.push(c);
        }
    }
    let mut q8_depth2_id = 0usize;
    for c1 in &d1_comms {
        for c2 in &d1_comms {
            if commutator(c1, c2) == id {
                q8_depth2_id += 1;
            }
        }
    }
    let q8_order3_count = q8.iter().filter(|g| **g != id && g.powu(3) == id).count();

    // 2O exact checks
    let o2 = group_bfs_cap(&axis_8grid_generators(), 60).expect("2O finite");
    let o2_series = derived_series_orders(&o2);
    let g1 = derived_subgroup(&o2);
    let g2 = derived_subgroup(&g1);
    let g3 = derived_subgroup(&g2);
    let mut o2_g3_comm_id = 0usize;
    let o2_g3_comm_total = g3.len() * g3.len();
    for a in &g3 {
        for b in &g3 {
            if commutator(a, b) == id {
                o2_g3_comm_id += 1;
            }
        }
    }

    // BARRINGTON-1 nand_tree(d, 0) for d in {1, 2, 3}
    let mut nand_rows = Vec::new();
    let mut nand_ok_all = true;
    for d in [1u32, 2, 3] {
        let (len, ok, total) = check_nand_tree(d, false);
        let expect_len = 6 * 4usize.pow(d) - 5;
        if len != expect_len || ok != total {
            nand_ok_all = false;
        }
        nand_rows.push((d, len, ok, total));
    }

    // Amitsur-Levitzki S_4(a, y, x, c) == 0 in Cyc<32>
    let s4_walk_is_zero = eval_s4_walk_frames() == mx_zero::<32>();

    let ok = q8.len() == 8
        && q8_depth1_neg_id == 24
        && q8_depth1_pos_id == 40
        && q8_depth2_id == 4096
        && q8_order3_count == 0
        && o2_series == vec![48, 24, 8, 2, 1]
        && o2_g3_comm_id == 4
        && o2_g3_comm_total == 4
        && nand_ok_all
        && s4_walk_is_zero;

    let branch = if ok { "N3-SUB-NC1-AND-PI2-BARRIER" } else { "N3-MISMATCH" };
    LineN3Result {
        branch,
        q8_order: q8.len(),
        q8_depth1_neg_id,
        q8_depth1_pos_id,
        q8_depth2_id,
        q8_order3_count,
        o2_series,
        o2_g3_comm_id,
        o2_g3_comm_total,
        nand_rows,
        s4_walk_is_zero,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn off_point_s4_vanishes_on_2x2_and_nonzero_on_3x3() {
        let m0 = frame::<16>(16, [1, 2, 3]);
        let m1 = frame::<16>(16, [3, 1, 5]);
        let m2 = frame::<16>(16, [2, 7, 1]);
        let m3 = frame::<16>(16, [5, 3, 2]);
        assert_eq!(eval_s4(&[m0, m1, m2, m3], mx_zero::<16>, Mx::mul, mx_add, mx_sub), mx_zero::<16>());
        let m3_res = eval_s4_plant_3x3();
        assert_eq!(m3_res, e_unit3(0, 2));
    }

    #[test]
    fn off_point_chebyshev_and_phase_oracle_n3() {
        // Off-point n = 3 (N = 8): s = 2 -> amp = 1 - 4/8 = 0.5
        let amp = phase_oracle_zero_amp(3, 2, false);
        assert!((amp.re - 0.5).abs() < TOL_SHORT && amp.im.abs() < TOL_SHORT);
        // Off-point T = 5 odd trace vanishes identically
        assert_eq!(trace_1d_factored_32(5), 0.0);
    }
}
