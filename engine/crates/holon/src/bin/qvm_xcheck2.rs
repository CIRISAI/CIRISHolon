//! `qvm_xcheck2` — QVM-XCHECK-2 harness (`conformance/qasm/QVM_XCHECK2_PREREG.md`):
//! validates Certified Sparse Pauli Propagation (`holon::pauli_prop`) across:
//! - XP-1: Dense referee (`n <= 16`, 20 circuits)
//! - XP-2: Vacuity gate (`n <= 16`, 20 circuits, under-charged `L1` pruning fault P-PAULI)
//! - XP-3: 3-way referee-free cross-check (`n = 21..30`, 30 circuits: PauliProp vs Sum vs MPS)
//! - XP-4: Beyond-dense certified sweep (`n = 36, 40, 48`, 15 circuits)

use holon::affine::Gate;
use holon::pauli_prop::pauli_prop_marginal;
use holon::sector::{self, ObsValue, Observable, Sector};
use holon::views::{self, MpsStop, Query};
use std::time::{Duration, Instant};

const MASTER_SEED: u64 = 0x5843_4832_0002;
const TAU: f64 = 1e-12;
const VIEW_CAP_S: f64 = 15.0;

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

struct Instance {
    _id: usize,
    n: usize,
    l_ent: usize,
    k: usize,
    gates: Vec<Gate>,
    obs: Observable,
    sec: Sector,
    _seed: u64,
}

fn gen_brickwork(
    id: usize,
    n: usize,
    l_ent: usize,
    k: usize,
    t_lo: usize,
    t_hi: usize,
    base_seed: u64,
) -> Instance {
    for attempt in 0..2000u64 {
        let seed = base_seed.wrapping_add(attempt.wrapping_mul(0x9E37_79B9));
        let mut rng = Rng::new(seed);
        let margin = (n - k) / 2;
        let offset = if margin >= 2 { rng.usize(3) as isize - 1 } else { 0 };
        let q0 = (margin as isize + offset).clamp(0, (n - k) as isize) as usize;
        let qubits: Vec<usize> = (q0..q0 + k).collect();
        let bits: Vec<bool> = (0..k).map(|_| rng.bit()).collect();
        let obs = Observable::Marginal { qubits, bits };

        let mut gates = Vec::new();
        for q in 0..n {
            gates.push(Gate::H(q));
            if rng.usize(3) == 0 {
                gates.push(if rng.bit() { Gate::S(q) } else { Gate::Sdg(q) });
            }
        }
        let cone_lo = q0.saturating_sub(l_ent);
        let cone_hi = (q0 + k + l_ent).min(n);
        let mut t_placed = 0usize;
        let t_target = t_lo + rng.usize(t_hi - t_lo + 1);

        for layer in 0..l_ent {
            let mut q = layer % 2;
            while q + 1 < n {
                if rng.bit() {
                    gates.push(Gate::Cx(q, q + 1));
                } else {
                    gates.push(Gate::Cx(q + 1, q));
                }
                q += 2;
            }
            for q in 0..n {
                match rng.usize(6) {
                    0..=2 => gates.push(Gate::H(q)),
                    3 => gates.push(Gate::S(q)),
                    4 => gates.push(Gate::Sdg(q)),
                    _ => gates.push(if rng.bit() { Gate::X(q) } else { Gate::Z(q) }),
                }
            }
            if layer + 1 < l_ent {
                for q in 0..n {
                    let in_win = q >= cone_lo && q < cone_hi;
                    if in_win {
                        if t_placed < t_target && rng.usize((cone_hi - cone_lo).max(1)) < 3 {
                            gates.push(if rng.bit() { Gate::T(q) } else { Gate::Tdg(q) });
                            t_placed += 1;
                        }
                    } else if rng.usize(8) == 0 {
                        gates.push(if rng.bit() { Gate::T(q) } else { Gate::Tdg(q) });
                    }
                }
            }
        }
        let sec = sector::locate(&gates, &obs);
        if sec.t_eff >= t_lo && sec.t_eff <= t_hi {
            let legs = views::sum_legs(
                &Query {
                    n,
                    gates: Vec::new(),
                    obs: obs.clone(),
                    eps: 0.0,
                    label: None,
                },
                &sec,
            );
            if legs <= 4096 {
                return Instance {
                    _id: id,
                    n,
                    l_ent,
                    k,
                    gates,
                    obs,
                    sec,
                    _seed: seed,
                };
            }
        }
    }
    panic!("qvm_xcheck2: failed to generate instance id={id} n={n}");
}

fn prob_of(v: Option<ObsValue>) -> Option<f64> {
    match v {
        Some(ObsValue::Prob(p)) => Some(p),
        _ => None,
    }
}

fn main() {
    let t_all = Instant::now();
    let cap = Duration::from_secs_f64(VIEW_CAP_S);

    // -----------------------------------------------------------------------
    // XP-1: Dense referee (n <= 16, 20 circuits)
    // -----------------------------------------------------------------------
    let ns1 = [10usize, 12, 14, 16];
    let mut xp1_viol = 0usize;
    let mut xp1_pruned = 0usize;
    for id in 0..20usize {
        let n = ns1[id % ns1.len()];
        let l_ent = 4 + (id % 2);
        let k = 1 + (id % 4);
        let inst = gen_brickwork(id, n, l_ent, k, 4, 10, MASTER_SEED ^ 0x1000 ^ (id as u64 * 97));
        let (tol, max_t) = if id < 16 { (0.15, 1) } else { (0.0, 0) }; // 16 pruned, 4 exact
        let pr = pauli_prop_marginal(inst.n, &inst.gates, &inst.obs, tol, max_t, cap);
        let ref_val = match sector::referee::value(inst.n, &inst.gates, &inst.obs) {
            ObsValue::Prob(p) => p,
            _ => unreachable!(),
        };
        let a_p = pr.value.expect("XP-1 must close");
        let diff = (a_p - ref_val).abs();
        let pass = diff <= pr.certificate + TAU;
        if !pass {
            xp1_viol += 1;
        }
        if pr.certificate > 1e-5 {
            xp1_pruned += 1;
        }
        println!(
            "{{\"phase\": \"xp1_dense\", \"id\": {}, \"n\": {}, \"k\": {}, \"t_eff\": {}, \"max_terms_cap\": {}, \
             \"a_p\": {:.12e}, \"eps_p\": {:.12e}, \"referee\": {:.12e}, \"diff\": {:.12e}, \"wall_p\": {:.6e}, \"pass\": {}}}",
            id, inst.n, inst.k, inst.sec.t_eff, max_t, a_p, pr.certificate, ref_val, diff, pr.wall, pass
        );
    }

    // -----------------------------------------------------------------------
    // XP-2: Vacuity gate (n <= 16, 20 circuits, P-PAULI under-charged L1)
    // -----------------------------------------------------------------------
    let mut xp2_det = 0usize;
    for id in 0..20usize {
        let n = ns1[id % ns1.len()];
        let l_ent = 4 + (id % 2);
        let k = 1 + (id % 4);
        let mut chosen = None;
        for salt in 0..200u64 {
            let cand = gen_brickwork(id, n, l_ent, k, 5, 10, MASTER_SEED ^ 0x2000 ^ (id as u64 * 1000 + salt));
            let pr = pauli_prop_marginal(cand.n, &cand.gates, &cand.obs, 0.0, 2, cap);
            let q = Query { n: cand.n, gates: cand.gates.clone(), obs: cand.obs.clone(), eps: 0.0, label: None };
            let mr = views::mps_run(&q, 16, q.gates.len(), MpsStop::Never, Some(Instant::now() + cap));
            if let (Some(ap), Some(am)) = (pr.value, prob_of(mr.value)) {
                if pr.certificate > 1e-4 && (ap - am).abs() > 1e-6 {
                    chosen = Some((cand, pr, am, mr.certificate));
                    break;
                }
            }
        }
        let (inst, pr, a_m, eps_m) = chosen.expect("XP-2 carrier must prune with nonzero error");
        let a_p = pr.value.unwrap();
        let diff = (a_p - a_m).abs();
        let det = diff > 0.0 + eps_m + TAU; // under-charged eps_p_fault = 0.0
        if det {
            xp2_det += 1;
        }
        println!(
            "{{\"phase\": \"xp2_vacuity\", \"id\": {}, \"n\": {}, \"a_p\": {:.12e}, \"eps_p_honest\": {:.12e}, \
             \"a_m\": {:.12e}, \"eps_m\": {:.12e}, \"diff\": {:.12e}, \"detected\": {}}}",
            id, inst.n, a_p, pr.certificate, a_m, eps_m, diff, det
        );
    }

    // -----------------------------------------------------------------------
    // XP-3: 3-way referee-free cross-check (n = 21..30, 30 circuits)
    // -----------------------------------------------------------------------
    let ns3 = [21usize, 22, 24, 26, 28, 30];
    let chis = [2usize, 3, 4];
    let mut xp3_closed = 0usize;
    let mut xp3_pruned = 0usize;
    let mut xp3_viol = 0usize;
    for (ni, &n) in ns3.iter().enumerate() {
        for j in 0..5usize {
            let id = ni * 5 + j;
            let l_ent = 4 + (id % 2);
            let k = 1 + (id % 4);
            let chi = chis[id % chis.len()];
            let (tol, max_t) = if j < 4 { (0.15, 1) } else { (0.0, 0) }; // 24 pruned, 6 exact
            let inst = gen_brickwork(id, n, l_ent, k, 4, 10, MASTER_SEED ^ 0x3000 ^ (id as u64 * 131));
            let q = Query { n: inst.n, gates: inst.gates.clone(), obs: inst.obs.clone(), eps: 0.0, label: None };
            let pr = pauli_prop_marginal(inst.n, &inst.gates, &inst.obs, tol, max_t, cap);
            let sr = views::sum_run(&q, &inst.sec, 0.0, Some(Instant::now() + cap));
            let mr = views::mps_run(&q, chi, q.gates.len(), MpsStop::Never, Some(Instant::now() + cap));
            let (a_p, a_s, a_m) = (pr.value, sr.as_ref().and_then(|r| prob_of(Some(r.value))), prob_of(mr.value));
            let eps_s = sr.as_ref().map(|r| r.certificate);
            let eps_m = if mr.value.is_some() { Some(mr.certificate) } else { None };
            let (closed, pass) = match (a_p, a_s, eps_s, a_m, eps_m) {
                (Some(p), Some(s), Some(es), Some(m), Some(em)) => {
                    xp3_closed += 1;
                    if pr.certificate > 1e-5 {
                        xp3_pruned += 1;
                    }
                    let ok_ps = (p - s).abs() <= pr.certificate + es + TAU;
                    let ok_pm = (p - m).abs() <= pr.certificate + em + TAU;
                    if !(ok_ps && ok_pm) {
                        xp3_viol += 1;
                    }
                    (true, ok_ps && ok_pm)
                }
                _ => (false, false),
            };
            println!(
                "{{\"phase\": \"xp3_3way\", \"id\": {}, \"n\": {}, \"k\": {}, \"chi\": {}, \"t_eff\": {}, \
                 \"a_p\": {:.12e}, \"eps_p\": {:.12e}, \"a_s\": {:.12e}, \"eps_s\": {:.12e}, \
                 \"a_m\": {:.12e}, \"eps_m\": {:.12e}, \"wall_p\": {:.6e}, \"closed\": {}, \"pass\": {}}}",
                id,
                inst.n,
                inst.k,
                chi,
                inst.sec.t_eff,
                a_p.unwrap_or(f64::NAN),
                pr.certificate,
                a_s.unwrap_or(f64::NAN),
                eps_s.unwrap_or(f64::NAN),
                a_m.unwrap_or(f64::NAN),
                eps_m.unwrap_or(f64::NAN),
                pr.wall,
                closed,
                pass
            );
        }
    }

    // -----------------------------------------------------------------------
    // XP-4: Beyond-dense certified sweep (n = 36, 40, 48, 15 circuits)
    // -----------------------------------------------------------------------
    let ns4 = [36usize, 40, 48];
    let mut xp4_met = 0usize;
    let cap5 = Duration::from_secs(5);
    for (ni, &n) in ns4.iter().enumerate() {
        for j in 0..5usize {
            let id = ni * 5 + j;
            let l_ent = 3 + (j % 2);
            let k = 1 + (j % 2);
            let inst = gen_brickwork(id, n, l_ent, k, 4, 10, MASTER_SEED ^ 0x4000 ^ (id as u64 * 257));
            let pr = pauli_prop_marginal(inst.n, &inst.gates, &inst.obs, 1e-4, 256, cap5);
            let met = pr.value.is_some() && pr.certificate <= 0.1 && pr.wall <= 5.0;
            if met {
                xp4_met += 1;
            }
            println!(
                "{{\"phase\": \"xp4_beyond\", \"id\": {}, \"n\": {}, \"k\": {}, \"l_ent\": {}, \"t_eff\": {}, \
                 \"a_p\": {:.12e}, \"eps_p\": {:.12e}, \"max_terms\": {}, \"wall_p\": {:.6e}, \"met\": {}}}",
                id,
                inst.n,
                inst.k,
                inst.l_ent,
                inst.sec.t_eff,
                pr.value.unwrap_or(f64::NAN),
                pr.certificate,
                pr.max_terms_seen,
                pr.wall,
                met
            );
        }
    }

    eprintln!(
        "qvm_xcheck2: done in {:.2} s | XP-1 dense: viol {xp1_viol}/20 (pruned {xp1_pruned}/20) | \
         XP-2 vacuity: {xp2_det}/20 | XP-3 3-way (n=21..30): closed {xp3_closed}/30 (pruned {xp3_pruned}/30) viol {xp3_viol} | \
         XP-4 beyond (n=36..48): {xp4_met}/15",
        t_all.elapsed().as_secs_f64()
    );
}
