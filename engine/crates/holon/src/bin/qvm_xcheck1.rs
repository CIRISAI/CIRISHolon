//! `qvm_xcheck1` — QVM-XCHECK-1 harness (GitHub issue #7):
//! cross-checking two independent certified views (`views::sum_run` and `views::mps_run`)
//! above the dense crossing (`n > 20`), preceded by a vacuity gate (`n <= 20`) and a
//! common-mode probe (`n <= 20`).
//!
//! Pre-registration: `conformance/qasm/QVM_XCHECK1_PREREG.md`.
//! Emits one JSON object per instance to stdout (JSONL), and a summary to stderr.

use holon::acuity::{budgeted_amplitude_with, certified_source_for, nudge_up, BudgetPlan};
use holon::affine::Gate;
use holon::ledger::Cyc;
use holon::magic::Circuit;
use holon::sector::{self, ObsValue, Observable, Sector};
use holon::views::{self, MpsStop, Query, SumRun};
use holon::BranchSource;
use std::time::{Duration, Instant};

const MASTER_SEED: u64 = 0x5843_484B_0002;
const TAU: f64 = 1e-12;
const VIEW_CAP_S: f64 = 15.0;

/// Minimal deterministic SplitMix64 PRNG (zero external dependencies).
struct Rng(u64);

impl Rng {
    fn new(seed: u64) -> Self {
        Self(seed)
    }
    fn next_u64(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E37_79B9_7F4A_7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        z ^ (z >> 31)
    }
    fn usize(&mut self, bound: usize) -> usize {
        (self.next_u64() as usize) % bound
    }
    fn bit(&mut self) -> bool {
        (self.next_u64() & 1) == 1
    }
}

/// Wrapper that plants the P-SUM vacuity fault (Amendment 1): multiplies all
/// even-indexed branches (`branch % 2 == 0`) by 2 while leaving `branch_bound` unchanged.
struct PerturbedEvenBranches<S> {
    inner: S,
}

impl<S: BranchSource> BranchSource for PerturbedEvenBranches<S> {
    fn n_branches(&self) -> u64 {
        self.inner.n_branches()
    }
    fn amplitude_of(&self, branch: u64, y: &[bool]) -> Cyc {
        let mut a = self.inner.amplitude_of(branch, y);
        if branch % 2 == 0 {
            for x in &mut a.c {
                *x = x.saturating_mul(2);
            }
        }
        a
    }
    fn n_qubits(&self) -> usize {
        self.inner.n_qubits()
    }
    fn branch_bound(&self, branch: u64) -> f64 {
        self.inner.branch_bound(branch)
    }
}

/// Marginal sum with P-SUM fault planted (mirrors `views::sum_run` verbatim except for
/// wrapping `certified_source_for` in `PerturbedEvenBranches`).
fn sum_run_perturbed(
    q: &Query,
    sec: &Sector,
    eps: f64,
    deadline: Option<Instant>,
) -> Option<SumRun> {
    let Observable::Marginal { qubits, bits } = &q.obs else {
        panic!("qvm_xcheck1: expected marginal observable");
    };
    let legs = views::sum_legs(q, sec);
    let free: Vec<usize> = sec
        .light_cone
        .iter()
        .copied()
        .filter(|x| !qubits.contains(x))
        .collect();
    let reduced = Circuit {
        n_qubits: sec.n_qubits,
        gates: sec.light_cone_circuit(&q.gates),
    };
    let mut y0 = vec![false; sec.n_qubits];
    for (&qq, &b) in qubits.iter().zip(bits) {
        y0[qq] = b;
    }
    let t0 = Instant::now();
    let raw_src = certified_source_for(&reduced, &y0);
    let src = PerturbedEvenBranches { inner: raw_src };
    let plan = BudgetPlan::of(&src);
    let wall_source = t0.elapsed().as_secs_f64();
    let t1 = Instant::now();
    let r_leg = eps / (4.0 * (legs as f64).sqrt());
    let (mut p, mut cert, mut ev, mut tot) = (0.0f64, 0.0f64, 0u64, 0u64);
    for m in 0..legs {
        if deadline.is_some_and(|d| Instant::now() >= d) {
            return None;
        }
        let mut y = y0.clone();
        for (j, &qq) in free.iter().enumerate() {
            y[qq] = (m >> j) & 1 == 1;
        }
        let b = budgeted_amplitude_with(&src, &plan, &y, r_leg, 1);
        let a2 = b.value_f64.0 * b.value_f64.0 + b.value_f64.1 * b.value_f64.1;
        p += a2;
        cert = nudge_up(cert + 2.0 * a2.sqrt() * b.remainder + b.remainder * b.remainder);
        ev += b.evaluated;
        tot += b.total;
    }
    Some(SumRun {
        value: ObsValue::Prob(p),
        certificate: cert,
        evaluated: ev,
        total: tot,
        legs,
        wall_source,
        wall_fold: t1.elapsed().as_secs_f64(),
    })
}

fn prob_of(v: Option<ObsValue>) -> Option<f64> {
    match v {
        Some(ObsValue::Prob(p)) => Some(p),
        _ => None,
    }
}

fn jnum(x: Option<f64>) -> String {
    match x {
        Some(v) if v.is_finite() => format!("{v:.12e}"),
        _ => "null".into(),
    }
}

fn jstr(s: &str) -> String {
    format!("\"{}\"", s.replace('\\', "/").replace('"', "'"))
}

struct Instance {
    id: usize,
    n: usize,
    l_ent: usize,
    k: usize,
    chi: usize,
    eps_s_req: f64,
    gates: Vec<Gate>,
    obs: Observable,
    sec: Sector,
    seed: u64,
}

/// Generate a 1D nearest-neighbour shallow brickwork Clifford+T circuit whose backward
/// light cone on a contiguous interior `k`-qubit marginal has `t_lo <= t_eff <= t_hi`.
#[allow(clippy::too_many_arguments)]
fn gen_brickwork(
    id: usize,
    n: usize,
    l_ent: usize,
    k: usize,
    chi: usize,
    eps_s_req: f64,
    t_lo: usize,
    t_hi: usize,
    base_seed: u64,
) -> Instance {
    for attempt in 0..2000u64 {
        let seed = base_seed.wrapping_add(attempt.wrapping_mul(0x9E37_79B9));
        let mut rng = Rng::new(seed);

        // Contiguous interior k qubits.
        let margin = (n - k) / 2;
        let offset = if margin >= 2 { rng.usize(3) as isize - 1 } else { 0 };
        let q0 = (margin as isize + offset).clamp(0, (n - k) as isize) as usize;
        let qubits: Vec<usize> = (q0..q0 + k).collect();
        let bits: Vec<bool> = (0..k).map(|_| rng.bit()).collect();
        let obs = Observable::Marginal { qubits, bits };

        let mut gates = Vec::new();
        // Initial H + optional S on every qubit so superposition and phases start everywhere.
        for q in 0..n {
            gates.push(Gate::H(q));
            if rng.usize(3) == 0 {
                gates.push(if rng.bit() { Gate::S(q) } else { Gate::Sdg(q) });
            }
        }

        // Compute interior window around the observable so sparse T-gates land where
        // they enter the light cone without blowing up t_eff.
        let cone_lo = q0.saturating_sub(l_ent);
        let cone_hi = (q0 + k + l_ent).min(n);
        let mut t_placed_in_window = 0usize;
        let t_target = t_lo + rng.usize(t_hi - t_lo + 1);

        for layer in 0..l_ent {
            let start = layer % 2;
            let mut q = start;
            while q + 1 < n {
                if rng.bit() {
                    gates.push(Gate::Cx(q, q + 1));
                } else {
                    gates.push(Gate::Cx(q + 1, q));
                }
                q += 2;
            }
            // Single-qubit Cliffords biased toward H to grow entanglement across cuts.
            for q in 0..n {
                match rng.usize(6) {
                    0..=2 => gates.push(Gate::H(q)),
                    3 => gates.push(Gate::S(q)),
                    4 => gates.push(Gate::Sdg(q)),
                    _ => gates.push(if rng.bit() { Gate::X(q) } else { Gate::Z(q) }),
                }
            }
            // Sparse T / Tdg layer, paced across layers.
            if layer + 1 < l_ent {
                for q in 0..n {
                    let in_win = q >= cone_lo && q < cone_hi;
                    if in_win {
                        if t_placed_in_window < t_target && rng.usize(cone_hi - cone_lo) < 3 {
                            gates.push(if rng.bit() { Gate::T(q) } else { Gate::Tdg(q) });
                            t_placed_in_window += 1;
                        }
                    } else if rng.usize(8) == 0 {
                        // Also place some T-gates outside the cone (tests light-cone removal).
                        gates.push(if rng.bit() { Gate::T(q) } else { Gate::Tdg(q) });
                    }
                }
            }
        }

        let sec = sector::locate(&gates, &obs);
        if sec.t_eff >= t_lo && sec.t_eff <= t_hi {
            // Ensure light cone is small enough that legs <= 4096.
            let legs = views::sum_legs(
                &Query {
                    n,
                    gates: Vec::new(),
                    obs: obs.clone(),
                    eps: eps_s_req,
                    label: None,
                },
                &sec,
            );
            if legs <= 4096 {
                return Instance {
                    id,
                    n,
                    l_ent,
                    k,
                    chi,
                    eps_s_req,
                    gates,
                    obs,
                    sec,
                    seed,
                };
            }
        }
    }
    panic!("qvm_xcheck1: failed to generate brickwork instance id={id} n={n} l_ent={l_ent}");
}

#[allow(clippy::too_many_arguments)]
fn emit_row(
    phase: &str,
    inst: &Instance,
    a_s: Option<f64>,
    eps_s: Option<f64>,
    wall_s: f64,
    a_m: Option<f64>,
    eps_m: Option<f64>,
    wall_m: f64,
    referee: Option<f64>,
    verdict: &str,
    extra: &str,
) {
    let closed = a_s.is_some() && a_m.is_some() && eps_s.is_some() && eps_m.is_some();
    let diff = match (a_s, a_m) {
        (Some(s), Some(m)) => Some((s - m).abs()),
        _ => None,
    };
    let margin_raw = match (diff, eps_s, eps_m) {
        (Some(d), Some(es), Some(em)) => Some(es + em - d),
        _ => None,
    };
    let margin = margin_raw.map(|mr| mr + TAU);
    let extra_sep = if extra.is_empty() { "" } else { ", " };
    println!(
        "{{\"phase\": {}, \"id\": {}, \"seed\": {}, \"n\": {}, \"l_ent\": {}, \"k\": {}, \
         \"gates\": {}, \"t_eff\": {}, \"light_cone\": {}, \"chi\": {}, \"eps_s_req\": {}, \
         \"a_s\": {}, \"eps_s\": {}, \"wall_s\": {}, \"a_m\": {}, \"eps_m\": {}, \"wall_m\": {}, \
         \"diff\": {}, \"margin\": {}, \"margin_raw\": {}, \"closed\": {}, \"verdict\": {}, \
         \"referee\": {}{}{}}}",
        jstr(phase),
        inst.id,
        inst.seed,
        inst.n,
        inst.l_ent,
        inst.k,
        inst.gates.len(),
        inst.sec.t_eff,
        inst.sec.light_cone.len(),
        inst.chi,
        jnum(Some(inst.eps_s_req)),
        jnum(a_s),
        jnum(eps_s),
        jnum(Some(wall_s)),
        jnum(a_m),
        jnum(eps_m),
        jnum(Some(wall_m)),
        jnum(diff),
        jnum(margin),
        jnum(margin_raw),
        closed,
        jstr(verdict),
        jnum(referee),
        extra_sep,
        extra
    );
}

fn main() {
    let t_all = Instant::now();
    let cap = Duration::from_secs_f64(VIEW_CAP_S);

    // -----------------------------------------------------------------------
    // Phase 1: X2 vacuity gate — P-SUM (n <= 20, perturbed even branches in Sum)
    // -----------------------------------------------------------------------
    let mut vac_sum_detected = 0usize;
    let vac_ns = [12usize, 14, 16];
    for id in 0..20usize {
        let n = vac_ns[id % vac_ns.len()];
        let l_ent = 4 + (id % 2);
        let k = 1 + (id % 4);
        // Carrier requires nonzero marginal probability (a_M > 1e-3).
        let mut chosen = None;
        for salt in 0..100u64 {
            let cand = gen_brickwork(
                id,
                n,
                l_ent,
                k,
                8,
                0.0,
                4,
                8,
                MASTER_SEED ^ 0x1000_0000 ^ ((id as u64) * 1000 + salt),
            );
            let q = Query {
                n: cand.n,
                gates: cand.gates.clone(),
                obs: cand.obs.clone(),
                eps: 0.0,
                label: None,
            };
            let mr = views::mps_run(&q, 8, q.gates.len(), MpsStop::Never, Some(Instant::now() + cap));
            if prob_of(mr.value).is_some_and(|p| p > 1e-3) {
                chosen = Some((cand, mr));
                break;
            }
        }
        let (inst, mr) = chosen.expect("P-SUM carrier must have nonzero marginal");
        let q = Query {
            n: inst.n,
            gates: inst.gates.clone(),
            obs: inst.obs.clone(),
            eps: 0.0,
            label: None,
        };
        let t0 = Instant::now();
        let sr_fault = sum_run_perturbed(&q, &inst.sec, 0.0, Some(Instant::now() + cap));
        let wall_s = t0.elapsed().as_secs_f64();
        let ref_val = match sector::referee::value(q.n, &q.gates, &q.obs) {
            ObsValue::Prob(p) => Some(p),
            _ => None,
        };
        let a_s = sr_fault.as_ref().and_then(|r| prob_of(Some(r.value)));
        let eps_s = sr_fault.as_ref().map(|r| r.certificate);
        let a_m = prob_of(mr.value);
        let eps_m = if mr.value.is_some() { Some(mr.certificate) } else { None };
        let detected = match (a_s, eps_s, a_m, eps_m) {
            (Some(s), Some(es), Some(m), Some(em)) => (s - m).abs() > es + em + TAU,
            _ => false,
        };
        if detected {
            vac_sum_detected += 1;
        }
        emit_row(
            "vacuity_sum",
            &inst,
            a_s,
            eps_s,
            wall_s,
            a_m,
            eps_m,
            mr.wall,
            ref_val,
            if detected { "DETECTED" } else { "MISSED" },
            "\"fault\": \"P-SUM\"",
        );
    }

    // -----------------------------------------------------------------------
    // Phase 2: X2 vacuity gate — P-MPS (n <= 20, under-charged SVD weight)
    // -----------------------------------------------------------------------
    let mut vac_mps_detected = 0usize;
    for id in 0..20usize {
        let n = vac_ns[id % vac_ns.len()];
        let l_ent = 4 + (id % 2);
        let k = 1 + (id % 4);
        // Carrier requires a_M > 1e-3 AND nonzero discarded weight on a bond INSIDE
        // the observable's light cone at chi = 2 (Amendment 1, M-PLANT-SECTOR).
        let mut chosen = None;
        for salt in 0..200u64 {
            let cand = gen_brickwork(
                id,
                n,
                l_ent,
                k,
                2,
                0.0,
                4,
                8,
                MASTER_SEED ^ 0x2000_0000 ^ ((id as u64) * 1000 + salt),
            );
            let q = Query {
                n: cand.n,
                gates: cand.gates.clone(),
                obs: cand.obs.clone(),
                eps: 0.0,
                label: None,
            };
            let mr = views::mps_run(&q, 2, q.gates.len(), MpsStop::Never, Some(Instant::now() + cap));
            let cone_lo = cand.sec.light_cone.iter().copied().min().unwrap_or(0);
            let cone_hi = cand.sec.light_cone.iter().copied().max().unwrap_or(0);
            let in_cone_trunc = (cone_lo + 1..=cone_hi)
                .any(|b| mr.per_cut.get(b).copied().unwrap_or(0.0) > 1e-4);
            if prob_of(mr.value).is_some_and(|p| p > 1e-3) && in_cone_trunc {
                chosen = Some((cand, mr));
                break;
            }
        }
        let (inst, mr) = chosen.expect("P-MPS carrier must truncate in-cone at chi=2");
        let q = Query {
            n: inst.n,
            gates: inst.gates.clone(),
            obs: inst.obs.clone(),
            eps: 0.0,
            label: None,
        };
        let t0 = Instant::now();
        let sr = views::sum_run(&q, &inst.sec, 0.0, Some(Instant::now() + cap));
        let wall_s = t0.elapsed().as_secs_f64();
        let ref_val = match sector::referee::value(q.n, &q.gates, &q.obs) {
            ObsValue::Prob(p) => Some(p),
            _ => None,
        };
        let a_s = sr.as_ref().and_then(|r| prob_of(Some(r.value)));
        let eps_s = sr.as_ref().map(|r| r.certificate);
        let a_m = prob_of(mr.value);
        let eps_m_fault = if mr.value.is_some() { Some(0.0) } else { None };
        let detected = match (a_s, eps_s, a_m, eps_m_fault) {
            (Some(s), Some(es), Some(m), Some(em)) => (s - m).abs() > es + em + TAU,
            _ => false,
        };
        if detected {
            vac_mps_detected += 1;
        }
        let extra = format!(
            "\"fault\": \"P-MPS\", \"eps_m_honest\": {:.12e}",
            mr.certificate
        );
        emit_row(
            "vacuity_mps",
            &inst,
            a_s,
            eps_s,
            wall_s,
            a_m,
            eps_m_fault,
            mr.wall,
            ref_val,
            if detected { "DETECTED" } else { "MISSED" },
            &extra,
        );
    }

    // -----------------------------------------------------------------------
    // Phase 3: X4 common-mode probe — P-SHARED (T -> S in shared gate stream)
    // -----------------------------------------------------------------------
    let mut probe_xcheck_detected = 0usize;
    let mut probe_referee_detected = 0usize;
    for id in 0..20usize {
        let n = vac_ns[id % vac_ns.len()];
        let l_ent = 4 + (id % 2);
        let k = 1 + (id % 4);
        // Carrier requires >= 2 Gate::T inside the observable's light cone (Amendment 1).
        let mut chosen = None;
        for salt in 0..100u64 {
            let cand = gen_brickwork(
                id,
                n,
                l_ent,
                k,
                8,
                0.0,
                4,
                8,
                MASTER_SEED ^ 0x3000_0000 ^ ((id as u64) * 1000 + salt),
            );
            let in_cone_t = cand
                .sec
                .hard
                .iter()
                .filter(|(_, g)| matches!(g, Gate::T(_)))
                .count();
            if in_cone_t >= 2 {
                chosen = Some(cand);
                break;
            }
        }
        let inst = chosen.expect("P-SHARED carrier must have >= 2 in-cone T gates");
        // Shared front-end fault: replace Gate::T -> Gate::S before both views see it.
        let corrupted_gates: Vec<Gate> = inst
            .gates
            .iter()
            .map(|&g| match g {
                Gate::T(q) => Gate::S(q),
                other => other,
            })
            .collect();
        let sec_c = sector::locate(&corrupted_gates, &inst.obs);
        let q_c = Query {
            n: inst.n,
            gates: corrupted_gates,
            obs: inst.obs.clone(),
            eps: 0.0,
            label: None,
        };
        let t0 = Instant::now();
        let sr = views::sum_run(&q_c, &sec_c, 0.0, Some(Instant::now() + cap));
        let wall_s = t0.elapsed().as_secs_f64();
        let mr = views::mps_run(&q_c, inst.chi, q_c.gates.len(), MpsStop::Never, Some(Instant::now() + cap));
        let ref_val = match sector::referee::value(inst.n, &inst.gates, &inst.obs) {
            ObsValue::Prob(p) => Some(p),
            _ => None,
        };
        let a_s = sr.as_ref().and_then(|r| prob_of(Some(r.value)));
        let eps_s = sr.as_ref().map(|r| r.certificate);
        let a_m = prob_of(mr.value);
        let eps_m = if mr.value.is_some() { Some(mr.certificate) } else { None };
        let xcheck_det = match (a_s, eps_s, a_m, eps_m) {
            (Some(s), Some(es), Some(m), Some(em)) => (s - m).abs() > es + em + TAU,
            _ => false,
        };
        let ref_det = match (a_s, eps_s, ref_val) {
            (Some(s), Some(es), Some(r)) => (s - r).abs() > es + TAU,
            _ => false,
        };
        if xcheck_det {
            probe_xcheck_detected += 1;
        }
        if ref_det {
            probe_referee_detected += 1;
        }
        let extra = format!(
            "\"fault\": \"P-SHARED\", \"xcheck_detected\": {}, \"referee_detected\": {}",
            xcheck_det, ref_det
        );
        emit_row(
            "probe_shared",
            &inst,
            a_s,
            eps_s,
            wall_s,
            a_m,
            eps_m,
            mr.wall,
            ref_val,
            if xcheck_det { "DETECTED" } else { "BLIND_TO_SHARED" },
            &extra,
        );
    }

    // -----------------------------------------------------------------------
    // Phase 4: X1 & X3 main sweep (n = 21..30, no referee, Amendment 1)
    // -----------------------------------------------------------------------
    let main_ns = [21usize, 22, 24, 26, 28, 30];
    let mut main_closed = 0usize;
    let mut main_trunc = 0usize;
    let mut main_violations = 0usize;
    let mut main_raw_violations = 0usize;
    for (ni, &n) in main_ns.iter().enumerate() {
        for j in 0..10usize {
            let id = ni * 10 + j;
            let l_ent = 4 + (id % 2); // 4, 5
            let k = 1 + (id % 4); // 1, 2, 3, 4
            let chi = match id % 4 {
                0 | 1 => 2,
                2 => 3,
                _ => 4,
            };
            let eps_s_req = if id % 2 == 0 { 0.0 } else { 1e-2 };
            let inst = gen_brickwork(
                id,
                n,
                l_ent,
                k,
                chi,
                eps_s_req,
                4,
                10,
                MASTER_SEED ^ 0x4000_0000 ^ (id as u64).wrapping_mul(0x307),
            );
            let q = Query {
                n: inst.n,
                gates: inst.gates.clone(),
                obs: inst.obs.clone(),
                eps: inst.eps_s_req,
                label: None,
            };
            let t0 = Instant::now();
            let sr = views::sum_run(&q, &inst.sec, inst.eps_s_req, Some(Instant::now() + cap));
            let wall_s = t0.elapsed().as_secs_f64();
            let mr = views::mps_run(
                &q,
                inst.chi,
                q.gates.len(),
                MpsStop::Never,
                Some(Instant::now() + cap),
            );
            let a_s = sr.as_ref().and_then(|r| prob_of(Some(r.value)));
            let eps_s = sr.as_ref().map(|r| r.certificate);
            let a_m = prob_of(mr.value);
            let eps_m = if mr.value.is_some() { Some(mr.certificate) } else { None };
            let verdict = match (a_s, eps_s, a_m, eps_m) {
                (Some(s), Some(es), Some(m), Some(em)) => {
                    main_closed += 1;
                    if em > 1e-6 {
                        main_trunc += 1;
                    }
                    let d = (s - m).abs();
                    if d > es + em {
                        main_raw_violations += 1;
                    }
                    if d > es + em + TAU {
                        main_violations += 1;
                        "VIOLATION"
                    } else {
                        "PASS"
                    }
                }
                _ => "UNCLOSED",
            };
            emit_row(
                "main_sweep",
                &inst,
                a_s,
                eps_s,
                wall_s,
                a_m,
                eps_m,
                mr.wall,
                None,
                verdict,
                "",
            );
        }
    }

    eprintln!(
        "qvm_xcheck1: done in {:.2} s | X2 vacuity: P-SUM {}/20, P-MPS {}/20 | \
         X4 probe: xcheck {}/20, referee {}/20 | X1/X3 main: closed {}/60 (trunc {}), \
         violations {} (raw {})",
        t_all.elapsed().as_secs_f64(),
        vac_sum_detected,
        vac_mps_detected,
        probe_xcheck_detected,
        probe_referee_detected,
        main_closed,
        main_trunc,
        main_violations,
        main_raw_violations
    );
}
