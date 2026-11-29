# QVM-XCHECK-2 — Certified Sparse Pauli Propagation (`holon::pauli_prop`) Results

*Recorded 2026-11-28 on branch `qvm/pauli-prop`.*
- **Original preregistration:** `conformance/qasm/QVM_XCHECK2_PREREG.md` (commit `7478f07`, seed `0x5843_4832_0001`, raw log `conformance/qasm/qvm_xcheck2_v1_raw.jsonl`).
- **Amendment 1 (tighter pruning cap):** `conformance/qasm/QVM_XCHECK2_AMENDMENT_1.md` (commit `46a9ec9`, fresh seed `0x5843_4832_0002`, raw log `conformance/qasm/qvm_xcheck2_raw.jsonl`).
- **Library module:** `engine/crates/holon/src/pauli_prop.rs` (zero external dependencies, `n <= 64` bitmask Heisenberg propagation with rigorous `L1` pruning certificate).
- **Harness:** `engine/crates/holon/src/bin/qvm_xcheck2.rs` (`0.20 s` release wall time).

---

## 1. Scorecard (ACUITY-2 Rules)

| Stake | Original Freeze (`0x5843_4832_0001`) | Amendment 1 (`0x5843_4832_0002`) | Measurement (Amendment 1) |
|---|---|---|---|
| **XP-1 — Dense referee (`n <= 16`)** (`0/20` viol, `>= 10/20` pruned) | **VOID** (`0/20` viol, `2/20` pruned — stayed exact at `max_terms = 4`) | **MET** | **`0/20` violations**, **`14/20`** nontrivial pruning (`eps_P > 1e-5`) |
| **XP-2 — Vacuity gate (`n <= 16`)** (`>= 19/20` P-PAULI detected) | **MET** (`20/20`) | **MET** | **`20/20` (100%)** detection of under-charged `L1` pruning fault |
| **XP-3 — 3-way cross-check (`n = 21..30`)** (`>= 25/30` closed, `>= 15/30` pruned, `0` viol vs Sum & MPS) | **VOID** (`30/30` closed, `6/30` pruned, `0` viol) | **MET** | **`30/30` closed**, **`18/30`** pruned, **`0/30` violations** against BOTH `sum_run` and `mps_run` |
| **XP-4 — Beyond-dense certified sweep (`n = 36, 40, 48`)** (`>= 12/15` within `5 s` and `eps_P <= 0.1`) | **MET** (`15/15`) | **MET** | **`15/15` (100%)** closed in milliseconds with `eps_P <= 0.1` |

---

## 2. Takeaways

1. **5th certified QVM view validated end-to-end:** `holon::pauli_prop` handles up to `n = 64` qubits in two `u64` bitmasks per Pauli string, with exact `O(1)` Clifford conjugation and a rigorous `L1` pruning certificate (`|value − exact| <= dropped_l1`).
2. **Three-way referee-free certification above `n > 20`:** `PauliProp`, `Sum`, and `MPS` — three completely independent simulation pictures (Heisenberg sparse Pauli, stabilizer-rank affine sum, Schrödinger mixed-canonical MPS) — mutually certified each other on `30/30` circuits at `n = 21..30` with `0` violations.
3. **Beyond dense (`n = 36, 40, 48`):** `15/15` circuits closed with tight `L1` certificates in milliseconds where dense statevectors (`2^48`) are physically impossible.
