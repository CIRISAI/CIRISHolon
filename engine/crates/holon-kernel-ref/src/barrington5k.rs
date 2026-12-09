//! BARRINGTON-5 twin T (`conformance/omega/BARRINGTON5_AMEND1.md`).
//!
//! Every function of the referee R (`holon_closure::barrington5_ref` and what it calls) that calls a transcendental
//! is written here a second time, operation for operation in R's order, with no `mul_add`, its transcendentals
//! routed through [`Trig`]. Functions of R without a transcendental (gates D2, D3, line N3, the Bennett circuit,
//! the Chebyshev trace, the phase oracle, the eigensolver) are called from R itself.
//!
//! With `Trig::Platform`, T is R written a second time (gate K1). With `Trig::Kernel`, T is tier B5's referee
//! (gate K3). RENT-CUT-1's rotation angles are formed once per world and reused every beat (the amendment's
//! reuse rule); the platform's functions are deterministic, so platform mode keeps R's bits.

use std::collections::BTreeMap;
use std::f64::consts::PI;

use holon_closure::barrington4_ref::{hermitian4_eigenvalues, mat2_id, mat2_max_diff, mat2_mul, mat2_trace, Mat2, Mat4, C64};
use holon_closure::barrington5_ref::{
    apply_bennett_2cnf, phase_oracle_zero_amp, trace_1d_factored_32, BennettVerifierResult, GateD0Result, GateD1Result,
    GateD2Result, GateD3Result, LineN1Result, LineN2Result, LineN3Result, OracleRow, PeriodsCensusResult,
    RentUpkeepResult, TraceRow, EXPECTED_CENSUS, TARGET_RHO_SS, TARGET_UPKEEP_FRAC, TOL_PCT, TOL_RHO, TOL_SHORT,
    TOL_TRACE,
};

use crate::bk_trig::{fnv_words, sincos_k, Trig};

// ============================================================================
// Line N1 & Gate D0: RENT-CUT-1 (R: barrington5_ref.rs, RentWorld)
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

/// RENT-CUT-1's world. `cs[i][s] = (cos(delta g_s), sin(delta g_s))`, formed once; `e = exp(-h)`, formed once.
#[derive(Clone)]
pub struct RentWorldT {
    pub f: Vec<[f64; 3]>,
    cs: Vec<[(f64, f64); 15]>,
    n: [f64; 3],
    e: f64,
}

impl RentWorldT {
    pub fn new(t: Trig, delta: f64, h: f64) -> Self {
        let chi = PI / 3.0;
        let (sc, cc) = t.sin_cos(chi);
        let n = [sc, 0.0, cc];
        let mut cs = Vec::with_capacity(RENT_NM);
        for i in 0..RENT_NM {
            let m = [i % RENT_L, (i / RENT_L) % RENT_L, i / (RENT_L * RENT_L)];
            let k = m.map(|x| 2.0 * PI * (x as f64 + 0.5) / RENT_L as f64);
            let mut row = [(0.0, 0.0); 15];
            for (s, (a, c)) in RENT_SUBS.iter().enumerate() {
                let gs = 1.0 - t.cos(c * k[*a]);
                let (sn, cn) = t.sin_cos(delta * gs);
                row[s] = (cn, sn);
            }
            cs.push(row);
        }
        let e = t.exp(-h);
        RentWorldT { f: vec![n; RENT_NM], cs, n, e }
    }

    pub fn rho(&self) -> f64 {
        let n = self.n;
        self.f.iter().map(|f| f[0] * n[0] + f[1] * n[1] + f[2] * n[2]).sum::<f64>() / RENT_NM as f64
    }

    pub fn beat(&mut self, pump_a: f64) -> f64 {
        let n = self.n;
        let e = self.e;
        for (f, row) in self.f.iter_mut().zip(&self.cs) {
            let d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
            for q in 0..3 {
                f[q] = n[q] * d + e * (f[q] - n[q] * d);
            }
            for &(c, s) in row {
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

/// R's `run_rent_upkeep`, written a second time.
pub fn run_rent_upkeep(t: Trig, pump_a: f64) -> RentUpkeepResult {
    let mut w = RentWorldT::new(t, 0.02, 0.02);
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

    let mut cont_w = w;
    let mut sum = 0.0;
    let mut comp = 0.0;
    let mut u10 = 0.0;
    let mut u100 = 0.0;
    let mut u1000 = 0.0;
    for tt in 1..=1000usize {
        let r = cont_w.beat(pump_a);
        let y = r - comp;
        let tmp = sum + y;
        comp = (tmp - sum) - y;
        sum = tmp;
        if tt == 10 {
            u10 = sum;
        } else if tt == 100 {
            u100 = sum;
        } else if tt == 1000 {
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

fn phi_2cnf(x0: usize, x1: usize, x2: usize) -> bool {
    ((x0 == 1) || (x1 == 1)) && ((x0 == 0) || (x2 == 1))
}

/// R's `run_bennett_verifier`, written a second time (`log2` through [`Trig`]).
pub fn run_bennett_verifier(t: Trig, uncompute: bool) -> BennettVerifierResult {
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
                let idx_exp =
                    x0 | (x1 << 1) | (x2 << 2) | (expect_q3 << 3) | (expect_q4 << 4) | (expect_out << 5);
                if v[idx_exp].sub(C64::ONE).abs() <= TOL_SHORT {
                    truth_ok += 1;
                }
            }
        }
    }
    let inv_sqrt8 = 1.0 / 8.0_f64.sqrt();
    let mut psi = [C64::ZERO; 64];
    for x in 0..8 {
        psi[x] = C64::new(inv_sqrt8, 0.0);
    }
    apply_bennett_2cnf(&mut psi, uncompute);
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
            s_vn_bits -= lam * t.log2(lam);
        }
    }
    BennettVerifierResult { unitary_err, truth_ok, sat_count, max_norm_err, rho34_zero_err, rho34_eigs, s_vn_bits }
}

pub fn run_gate_d0(t: Trig, plant_omit_uncompute: bool, plant_zero_pump: bool) -> GateD0Result {
    let pump_a = if plant_zero_pump { 0.0 } else { 0.01 };
    let rent = run_rent_upkeep(t, pump_a);
    let bennett = run_bennett_verifier(t, !plant_omit_uncompute);
    let rent_ok = (rent.rho_ss - TARGET_RHO_SS).abs() <= TOL_RHO
        && (rent.upkeep_frac - TARGET_UPKEEP_FRAC).abs() <= TOL_PCT
        && rent.first_beat_loss_err <= TOL_SHORT;
    let bennett_ok = bennett.unitary_err <= TOL_SHORT
        && bennett.truth_ok == 8
        && bennett.s_vn_bits <= TOL_SHORT
        && bennett.rho34_zero_err <= TOL_SHORT;
    GateD0Result { green: rent_ok && bennett_ok, rent, bennett }
}

pub fn run_line_n1(t: Trig) -> LineN1Result {
    let rent = run_rent_upkeep(t, 0.01);
    let bennett_rev = run_bennett_verifier(t, true);
    let bennett_no_uncomp = run_bennett_verifier(t, false);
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
// Line N2 & Gate D1: the census, frame_matrix, the trace sums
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
    if b == 0 {
        a.abs()
    } else {
        gcd_i64(b, a % b)
    }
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

/// `held_reads::period`, written a second time. Arguments with `|x| > 20` go to the kernel's `sincos` without the
/// K2 listing (K2(b) holds them through the census's integer periods); the values are those of `Trig::Kernel`.
pub fn period(t: Trig, om: f64, tol: f64) -> usize {
    for n in 1..=128usize {
        let x = n as f64 * om;
        let (s, c) = match t {
            Trig::Kernel if x.abs() > 20.0 => sincos_k(x),
            _ => t.sin_cos(x),
        };
        if ((c - 1.0).powi(2) + s.powi(2)).sqrt() < tol {
            return n;
        }
    }
    0
}

/// R's `run_periods32_census`, written a second time; also returns the float periods `fp` in mode order (K2(b))
/// and the exact periods in mode order (N2's last word).
pub fn run_periods32_census(t: Trig, plant_flip_p3: bool) -> (PeriodsCensusResult, Vec<usize>, Vec<usize>) {
    let cands = period_candidates(plant_flip_p3);
    let mut counts = BTreeMap::new();
    let mut returning_modes = Vec::with_capacity(6208);
    let mut disagree = 0usize;
    let mut fps = Vec::with_capacity(32768);
    let mut es = Vec::with_capacity(32768);
    let tc: Vec<Cyc16> = (0..32).map(two_cos16).collect();
    let cf: Vec<f64> = (0..32).map(|n| t.cos(2.0 * PI * n as f64 / 32.0)).collect();
    for n0 in 0..32usize {
        for n1 in 0..32usize {
            let tc01 = mul16(&tc[n0], &tc[n1]);
            let cf01 = cf[n0] * cf[n1];
            for n2 in 0..32usize {
                let s8 = mul16(&tc01, &tc[n2]);
                let e = cands.iter().find(|(_, c)| *c == s8).map(|(p, _)| *p).unwrap_or(0);
                let sf = (cf01 * cf[n2]).clamp(-1.0, 1.0);
                let fp = period(t, t.acos(sf), 1e-10);
                if e != fp {
                    disagree += 1;
                }
                *counts.entry(e).or_insert(0usize) += 1;
                if e > 0 {
                    returning_modes.push(([n0, n1, n2], e));
                }
                fps.push(fp);
                es.push(e);
            }
        }
    }
    (PeriodsCensusResult { counts, returning_modes, disagree }, fps, es)
}

type Cx = (f64, f64);
type M2 = [[Cx; 2]; 2];

fn cmul(a: Cx, b: Cx) -> Cx {
    (a.0 * b.0 - a.1 * b.1, a.0 * b.1 + a.1 * b.0)
}
fn mmul(x: &M2, y: &M2) -> M2 {
    let mut o = [[(0.0, 0.0); 2]; 2];
    for i in 0..2 {
        for j in 0..2 {
            let mut re = 0.0;
            let mut im = 0.0;
            for k in 0..2 {
                let p = cmul(x[i][k], y[k][j]);
                re += p.0;
                im += p.1;
            }
            o[i][j] = (re, im);
        }
    }
    o
}

/// `walk3::frame_matrix`, written a second time.
pub fn frame_matrix(t: Trig, k: [f64; 3]) -> M2 {
    let (sa, ca) = t.sin_cos(k[0] / 2.0);
    let (sb, cb) = t.sin_cos(k[1] / 2.0);
    let (s2, c2) = t.sin_cos(k[2]);
    let a: M2 = [[(ca, 0.0), (0.0, -sa)], [(0.0, -sa), (ca, 0.0)]];
    let b: M2 = [[(cb, 0.0), (-sb, 0.0)], [(sb, 0.0), (cb, 0.0)]];
    let c: M2 = [[(c2, -s2), (0.0, 0.0)], [(0.0, 0.0), (c2, s2)]];
    let ab = mmul(&a, &b);
    let abc = mmul(&ab, &c);
    let abcb = mmul(&abc, &b);
    mmul(&abcb, &a)
}

pub fn mat2_from_frame(t: Trig, m: [usize; 3]) -> Mat2 {
    let k = m.map(|x| 2.0 * PI * x as f64 / 32.0);
    let f = frame_matrix(t, k);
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

pub fn trace_sum_32(t: Trig, tt: usize) -> f64 {
    let mut sum = 0.0f64;
    let mut comp = 0.0f64;
    for n0 in 0..32usize {
        for n1 in 0..32usize {
            for n2 in 0..32usize {
                let u = mat2_from_frame(t, [n0, n1, n2]);
                let ut = mat2_pow(&u, tt);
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

pub fn run_gate_d1(t: Trig, plant_flip_p3: bool, plant_t1_trace: bool) -> GateD1Result {
    let (census, _, _) = run_periods32_census(t, plant_flip_p3);
    let got: Vec<(usize, usize)> = census.counts.iter().map(|(&p, &c)| (p, c)).collect();
    let counts_ok = got == EXPECTED_CENSUS;
    let t_eval = if plant_t1_trace { 1 } else { 2 };
    let tr2_sum = trace_sum_32(t, t_eval);
    let tr2_err = (tr2_sum - (-49152.0)).abs();
    let green = counts_ok && census.disagree == 0 && tr2_err <= TOL_TRACE;
    GateD1Result { green, counts_ok, disagree: census.disagree, tr2_sum, tr2_err }
}

/// R's `run_line_n2`, written a second time; also returns the exact periods (N2's last word) and `fp` (K2(b)).
pub fn run_line_n2(t: Trig) -> (LineN2Result, Vec<usize>, Vec<usize>) {
    let (census, fps, es) = run_periods32_census(t, false);
    let got: Vec<(usize, usize)> = census.counts.iter().map(|(&p, &c)| (p, c)).collect();
    let counts_ok = got == EXPECTED_CENSUS && census.disagree == 0;

    let id2 = mat2_id();
    let mut max_up_err = 0.0f64;
    let mut min_uq_lt_p = f64::INFINITY;
    let mut max_u96_err = 0.0f64;
    for &(m, p) in &census.returning_modes {
        let u = mat2_from_frame(t, m);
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
    for &tt in &[1usize, 2, 3, 4, 6, 8, 12, 16] {
        let tr_1d = trace_1d_factored_32(tt);
        let tr_sum = trace_sum_32(t, tt);
        let err = (tr_1d - tr_sum).abs();
        if err > TOL_TRACE {
            traces_ok = false;
        }
        if (tt == 1 || tt == 3) && (tr_1d != 0.0 || tr_sum.abs() > TOL_TRACE) {
            traces_ok = false;
        }
        traces.push(TraceRow { t: tt, tr_1d, tr_sum, err });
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
    (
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
        },
        es,
        fps,
    )
}

// ============================================================================
// Records (the amendment's "Records and digests")
// ============================================================================

/// A record: 8-byte words with a name and an `f64` flag per word.
#[derive(Clone, Debug, Default)]
pub struct Rec5 {
    pub w: Vec<u64>,
    pub is_f: Vec<bool>,
    pub names: Vec<String>,
}

impl Rec5 {
    fn f(&mut self, n: &str, v: f64) {
        self.w.push(v.to_bits());
        self.is_f.push(true);
        self.names.push(n.to_string());
    }
    fn i(&mut self, n: &str, v: i64) {
        self.w.push(v as u64);
        self.is_f.push(false);
        self.names.push(n.to_string());
    }
    fn b(&mut self, n: &str, v: bool) {
        self.i(n, v as i64);
    }
    fn opt(&mut self, n: &str, v: Option<usize>) {
        self.i(n, v.map(|x| x as i64).unwrap_or(-1));
    }
    pub fn digest(&self) -> u64 {
        fnv_words(&self.w)
    }
    fn rent(&mut self, p: &str, r: &RentUpkeepResult) {
        self.f(&format!("{p}rho_ss"), r.rho_ss);
        self.f(&format!("{p}rent"), r.rent);
        self.f(&format!("{p}upkeep_frac"), r.upkeep_frac);
        self.f(&format!("{p}rho_cut1"), r.rho_cut1);
        self.f(&format!("{p}first_beat_loss_err"), r.first_beat_loss_err);
        self.f(&format!("{p}u10"), r.u10);
        self.f(&format!("{p}u100"), r.u100);
        self.f(&format!("{p}u1000"), r.u1000);
        self.f(&format!("{p}ratio_100_10"), r.ratio_100_10);
        self.f(&format!("{p}ratio_1000_100"), r.ratio_1000_100);
    }
    fn bennett(&mut self, p: &str, b: &BennettVerifierResult) {
        self.f(&format!("{p}unitary_err"), b.unitary_err);
        self.i(&format!("{p}truth_ok"), b.truth_ok as i64);
        self.i(&format!("{p}sat_count"), b.sat_count as i64);
        self.f(&format!("{p}max_norm_err"), b.max_norm_err);
        self.f(&format!("{p}rho34_zero_err"), b.rho34_zero_err);
        self.i(&format!("{p}rho34_eigs.len"), 4);
        for (k, v) in b.rho34_eigs.iter().enumerate() {
            self.f(&format!("{p}rho34_eigs[{k}]"), *v);
        }
        self.f(&format!("{p}s_vn_bits"), b.s_vn_bits);
    }
}

pub fn rec_d0(g: &GateD0Result) -> Rec5 {
    let mut r = Rec5::default();
    r.b("green", g.green);
    r.rent("rent.", &g.rent);
    r.bennett("bennett.", &g.bennett);
    r
}
pub fn rec_d1(g: &GateD1Result) -> Rec5 {
    let mut r = Rec5::default();
    r.b("green", g.green);
    r.b("counts_ok", g.counts_ok);
    r.i("disagree", g.disagree as i64);
    r.f("tr2_sum", g.tr2_sum);
    r.f("tr2_err", g.tr2_err);
    r
}
pub fn rec_d2(g: &GateD2Result) -> Rec5 {
    let mut r = Rec5::default();
    r.b("green", g.green);
    r.opt("q8_order", g.q8_order);
    r.opt("o2_order", g.o2_order);
    r.i("nand2_len", g.nand2_len as i64);
    r.i("nand2_ok", g.nand2_ok as i64);
    r.b("s4_is_zero", g.s4_is_zero);
    r.i("s4_3x3_e13", g.s4_3x3_e13);
    r
}
pub fn rec_d3(g: &GateD3Result) -> Rec5 {
    let mut r = Rec5::default();
    r.b("green", g.green);
    r.f("unitary_err", g.unitary_err);
    r.f("amp_s0", g.amp_s0);
    r.f("amp_s1", g.amp_s1);
    r.f("err_s0", g.err_s0);
    r.f("err_s1", g.err_s1);
    r
}
pub fn rec_n1(l: &LineN1Result) -> Rec5 {
    let mut r = Rec5::default();
    r.b("branch", l.branch == "N1-PHYSICAL-UPKEEP-NOT-NP");
    r.rent("rent.", &l.rent);
    r.bennett("bennett_rev.", &l.bennett_rev);
    r.bennett("bennett_no_uncomp.", &l.bennett_no_uncomp);
    r
}
pub fn rec_n2(l: &LineN2Result, exact_periods: &[usize]) -> Rec5 {
    let mut r = Rec5::default();
    r.b("branch", l.branch == "N2-SINGLE-P-MULTI-BQP-NOT-SHARPP");
    r.i("census_counts.len", l.census_counts.len() as i64);
    for (k, v) in &l.census_counts {
        r.i(&format!("census_counts[{k}].key"), *k as i64);
        r.i(&format!("census_counts[{k}].value"), *v as i64);
    }
    r.i("census_disagree", l.census_disagree as i64);
    r.i("returning_count", l.returning_count as i64);
    r.f("max_up_err", l.max_up_err);
    r.f("min_uq_lt_p", l.min_uq_lt_p);
    r.f("max_u96_err", l.max_u96_err);
    r.i("traces.len", l.traces.len() as i64);
    for row in &l.traces {
        r.i(&format!("traces[T={}].t", row.t), row.t as i64);
        r.f(&format!("traces[T={}].tr_1d", row.t), row.tr_1d);
        r.f(&format!("traces[T={}].tr_sum", row.t), row.tr_sum);
        r.f(&format!("traces[T={}].err", row.t), row.err);
    }
    r.i("oracles.len", l.oracles.len() as i64);
    for row in &l.oracles {
        r.i(&format!("oracles[n={}].n", row.n), row.n as i64);
        r.f(&format!("oracles[n={}].s_max_amp_err", row.n), row.s_max_amp_err);
        r.f(&format!("oracles[n={}].born_gap", row.n), row.born_gap);
        r.f(&format!("oracles[n={}].born_gap_exact", row.n), row.born_gap_exact);
        r.f(&format!("oracles[n={}].born_gap_err", row.n), row.born_gap_err);
    }
    let words: Vec<u64> = exact_periods.iter().map(|&p| p as u64).collect();
    r.i("census_periods_fnv", fnv_words(&words) as i64);
    r
}
pub fn rec_n3(l: &LineN3Result) -> Rec5 {
    let mut r = Rec5::default();
    r.b("branch", l.branch == "N3-SUB-NC1-AND-PI2-BARRIER");
    r.i("q8_order", l.q8_order as i64);
    r.i("q8_depth1_neg_id", l.q8_depth1_neg_id as i64);
    r.i("q8_depth1_pos_id", l.q8_depth1_pos_id as i64);
    r.i("q8_depth2_id", l.q8_depth2_id as i64);
    r.i("q8_order3_count", l.q8_order3_count as i64);
    r.i("o2_series.len", l.o2_series.len() as i64);
    for (k, v) in l.o2_series.iter().enumerate() {
        r.i(&format!("o2_series[{k}]"), *v as i64);
    }
    r.i("o2_g3_comm_id", l.o2_g3_comm_id as i64);
    r.i("o2_g3_comm_total", l.o2_g3_comm_total as i64);
    r.i("nand_rows.len", l.nand_rows.len() as i64);
    for &(d, len, ok, total) in &l.nand_rows {
        r.i(&format!("nand_rows[d={d}].d"), d as i64);
        r.i(&format!("nand_rows[d={d}].len"), len as i64);
        r.i(&format!("nand_rows[d={d}].ok"), ok as i64);
        r.i(&format!("nand_rows[d={d}].total"), total as i64);
    }
    r.b("s4_walk_is_zero", l.s4_walk_is_zero);
    r
}

/// The exact periods of a census, in mode order, from its returning modes.
pub fn exact_periods_from(census: &PeriodsCensusResult) -> Vec<usize> {
    let mut v = vec![0usize; 32768];
    for &(m, p) in &census.returning_modes {
        v[(m[0] * 32 + m[1]) * 32 + m[2]] = p;
    }
    v
}

/// The 14 record names, in the amendment's order.
pub const NAMES: [&str; 14] =
    ["D0", "D1", "D2", "D3", "P-D0a", "P-D0b", "P-D1a", "P-D1b", "P-D2a", "P-D2b", "P-D3", "N1", "N2", "N3"];

/// All 14 records from T in mode `t` (gates D2, D3 and line N3 are R's own). Also returns the census's float
/// periods of line N2 (K2(b)).
pub fn twin_records(t: Trig) -> (Vec<Rec5>, Vec<usize>) {
    use holon_closure::barrington5_ref as r5;
    let (n2, es, fps) = run_line_n2(t);
    let recs = vec![
        rec_d0(&run_gate_d0(t, false, false)),
        rec_d1(&run_gate_d1(t, false, false)),
        rec_d2(&r5::run_gate_d2(false, false)),
        rec_d3(&r5::run_gate_d3(false)),
        rec_d0(&run_gate_d0(t, true, false)),
        rec_d0(&run_gate_d0(t, false, true)),
        rec_d1(&run_gate_d1(t, true, false)),
        rec_d1(&run_gate_d1(t, false, true)),
        rec_d2(&r5::run_gate_d2(true, false)),
        rec_d2(&r5::run_gate_d2(false, true)),
        rec_d3(&r5::run_gate_d3(true)),
        rec_n1(&run_line_n1(t)),
        rec_n2(&n2, &es),
        rec_n3(&r5::run_line_n3()),
    ];
    (recs, fps)
}

/// All 14 records from R itself.
pub fn referee_records() -> Vec<Rec5> {
    use holon_closure::barrington5_ref as r5;
    let census = r5::run_periods32_census(false);
    let es = exact_periods_from(&census);
    vec![
        rec_d0(&r5::run_gate_d0(false, false)),
        rec_d1(&r5::run_gate_d1(false, false)),
        rec_d2(&r5::run_gate_d2(false, false)),
        rec_d3(&r5::run_gate_d3(false)),
        rec_d0(&r5::run_gate_d0(true, false)),
        rec_d0(&r5::run_gate_d0(false, true)),
        rec_d1(&r5::run_gate_d1(true, false)),
        rec_d1(&r5::run_gate_d1(false, true)),
        rec_d2(&r5::run_gate_d2(true, false)),
        rec_d2(&r5::run_gate_d2(false, true)),
        rec_d3(&r5::run_gate_d3(true)),
        rec_n1(&r5::run_line_n1()),
        rec_n2(&r5::run_line_n2(), &es),
        rec_n3(&r5::run_line_n3()),
    ]
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn off_point_twin_frame_and_period_match_the_referee_in_platform_mode() {
        // off the staked points: one mode of a 7-grid and one angle
        let k = [0.3, 1.1, 2.9];
        let a = holon_closure::walk3::frame_matrix(k);
        let b = frame_matrix(Trig::Platform, k);
        for i in 0..2 {
            for j in 0..2 {
                assert_eq!(a[i][j].0.to_bits(), b[i][j].0.to_bits());
                assert_eq!(a[i][j].1.to_bits(), b[i][j].1.to_bits());
            }
        }
        assert_eq!(holon_closure::held_reads::period(0.7, 1e-10), period(Trig::Platform, 0.7, 1e-10));
        assert_eq!(period(Trig::Platform, PI / 4.0, 1e-10), 8);
    }
}
