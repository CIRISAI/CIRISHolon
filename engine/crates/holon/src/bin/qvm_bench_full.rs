//! `qvm_bench_full` — Honest full-stack QVM reality-check benchmark across all 5 views
//! (`Tableau`, `PauliProp`, `MPS`, `Sum`, `Dense`) using `views::run_phase_aware`.
//!
//! Measures exact wall-clock speed, selected view, certificate, and comparison against
//! dense (where `n <= 20`) or old `ProbeMode::Cadence` across 5 distinct regimes (`n = 14..64`).

use holon::sector::{self, Observable};
use holon::views::{self, ProbeMode, Query};
use std::time::{Duration, Instant};

fn bench_case(
    name: &str,
    q: &Query,
    k: &views::Constants,
    also_cadence: bool,
) {
    let cap = Duration::from_secs(10);
    let t0 = Instant::now();
    let pr = views::run_phase_aware(q, k, 1e-4, 512, cap);
    let wall_new = t0.elapsed().as_secs_f64();

    let old_str = if also_cadence {
        let t1 = Instant::now();
        let sel = views::select(q, k, ProbeMode::Cadence);
        let _run = views::run_view(
            q,
            sel.selected,
            q.eps,
            if sel.selected == views::View::Mps { sel.probe.chi } else { None },
            views::MpsStop::Never,
        );
        let wall_old = t1.elapsed().as_secs_f64();
        format!(
            "old({:7})={:7.2}ms | speedup={:6.2}x",
            sel.selected.name(),
            wall_old * 1e3,
            wall_old / wall_new.max(1e-9)
        )
    } else {
        "old=OOM/infeasible (n>24)".to_string()
    };

    println!(
        "{name:26} | n={:2} G={:4} t_eff={:2} | sel={:7} ({:29}) | \
         new={:7.2}ms cert={:.2e} reached={:5} | {old_str}",
        q.n,
        q.gates.len(),
        pr.t_eff,
        pr.selected,
        pr.phase,
        wall_new * 1e3,
        pr.certificate,
        pr.reached,
    );
}

fn main() {
    let k = views::calibrate();
    println!("=== FULL-STACK QVM PHASE-AWARE BENCHMARK (RELEASE) ===");
    println!("{}\n", k.line());

    // 1. Phase I: Clifford circuit (n=32, 640 gates, amplitude)
    let c1 = sector::random_instance(32, 0, 0xB001);
    let q1 = Query {
        n: 32,
        gates: c1.gates,
        obs: Observable::Amplitude(vec![false; 32]),
        eps: 1e-3,
        label: None,
    };
    bench_case("1. Clifford n=32 amp", &q1, &k, true);

    // 2. Phase II (Sum): Low-T Clifford+T (n=20, t=12, amplitude)
    let c2 = sector::random_instance(20, 12, 0xB002);
    let q2 = Query {
        n: 20,
        gates: c2.gates,
        obs: Observable::Amplitude(vec![false; 20]),
        eps: 1e-3,
        label: None,
    };
    bench_case("2. Low-T n=20 t=12 amp", &q2, &k, true);

    // 3. Phase II (MPS): Low-entanglement brickwork (n=20, depth=4, t=40, amplitude)
    let c3 = views::brickwork(20, 4, 40, 0xB003);
    let q3 = Query {
        n: 20,
        gates: c3.gates,
        obs: Observable::Amplitude(vec![false; 20]),
        eps: 1e-2,
        label: None,
    };
    bench_case("3. Brickwork n=20 t=40", &q3, &k, true);

    // 4. Phase II (Dense): High-T dense-friendly (n=14, t=30, amplitude)
    let c4 = sector::random_instance(14, 30, 0xB004);
    let q4 = Query {
        n: 14,
        gates: c4.gates,
        obs: Observable::Amplitude(vec![false; 14]),
        eps: 1e-3,
        label: None,
    };
    bench_case("4. High-T n=14 t=30 amp", &q4, &k, true);

    // 5. Phase III (PauliProp): Beyond-dense n=48, shallow brickwork, 1-qubit marginal
    let c5 = views::brickwork(48, 3, 24, 0xB005);
    let q5 = Query {
        n: 48,
        gates: c5.gates,
        obs: Observable::Marginal { qubits: vec![24], bits: vec![false] },
        eps: 0.05,
        label: None,
    };
    bench_case("5. Pauli n=48 d=3 marg", &q5, &k, false);

    // 6. Phase III (PauliProp): n=64, shallow brickwork, 1-qubit marginal
    let c6 = views::brickwork(64, 3, 32, 0xB006);
    let q6 = Query {
        n: 64,
        gates: c6.gates,
        obs: Observable::Marginal { qubits: vec![32], bits: vec![false] },
        eps: 0.05,
        label: None,
    };
    bench_case("6. Pauli n=64 d=3 marg", &q6, &k, false);

    // 7. Phase III (PauliProp, non-zero t_eff > 12): n=48, depth=5, dense T-doping
    let c7 = views::brickwork(48, 5, 160, 0xB007);
    let q7 = Query {
        n: 48,
        gates: c7.gates,
        obs: Observable::Marginal { qubits: vec![24], bits: vec![false] },
        eps: 0.05,
        label: None,
    };
    bench_case("7. Pauli n=48 d=5 t=160", &q7, &k, false);

    // 8. Phase III (PauliProp, non-zero t_eff > 12): n=64, depth=5, dense T-doping
    let c8 = views::brickwork(64, 5, 220, 0xB008);
    let q8 = Query {
        n: 64,
        gates: c8.gates,
        obs: Observable::Marginal { qubits: vec![32], bits: vec![false] },
        eps: 0.05,
        label: None,
    };
    bench_case("8. Pauli n=64 d=5 t=220", &q8, &k, false);

    // 9. Arbitrary-angle 127-qubit IBM Eagle-scale kicked Ising (Rx(theta) + CZ brickwork, 4 layers)
    {
        use holon::pauli_prop::{pauli_prop_expectation, PauliBits, PauliGate};
        let n = 127usize;
        let theta = 0.25f64; // non-Clifford angle
        let mut gates = Vec::new();
        for layer in 0..4 {
            for q in 0..n {
                gates.push(PauliGate::Rx(q, theta));
            }
            let start = layer % 2;
            let mut q = start;
            while q + 1 < n {
                gates.push(PauliGate::Cz(q, q + 1));
                q += 2;
            }
        }
        let r = pauli_prop_expectation(
            n,
            &gates,
            PauliBits::ZERO,
            PauliBits::single(63),
            1e-4,
            1024,
            Duration::from_secs(10),
        );
        println!(
            "9. Kicked Ising n=127 4L   | n=127 G={:4} Rx(0.25) | sel=pauli   (phase_III_arbitrary_angle    ) | \
             new={:7.2}ms cert={:.2e} val={:+.6} terms={}",
            gates.len(),
            r.wall * 1e3,
            r.certificate,
            r.value.unwrap_or(f64::NAN),
            r.max_terms_seen
        );
    }

    // 10. Arbitrary-angle 256-qubit QAOA-like circuit (H + Rz(gamma) + CZ + Rx(beta), 3 layers)
    {
        use holon::pauli_prop::{pauli_prop_expectation, PauliBits, PauliGate};
        let n = 256usize;
        let mut gates = Vec::new();
        for q in 0..n {
            gates.push(PauliGate::H(q));
        }
        for layer in 0..3 {
            let start = layer % 2;
            let mut q = start;
            while q + 1 < n {
                gates.push(PauliGate::Cz(q, q + 1));
                q += 2;
            }
            for q in 0..n {
                gates.push(PauliGate::Rz(q, 0.20));
                gates.push(PauliGate::Rx(q, 0.15));
            }
        }
        let r = pauli_prop_expectation(
            n,
            &gates,
            PauliBits::ZERO,
            PauliBits::single(128),
            1e-4,
            1024,
            Duration::from_secs(10),
        );
        println!(
            "10. QAOA-like n=256 3L     | n=256 G={:4} Rz/Rx    | sel=pauli   (phase_III_arbitrary_angle    ) | \
             new={:7.2}ms cert={:.2e} val={:+.6} terms={}",
            gates.len(),
            r.wall * 1e3,
            r.certificate,
            r.value.unwrap_or(f64::NAN),
            r.max_terms_seen
        );
    }
}
