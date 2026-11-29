# SELECT-1 — Results (GitHub Issue #4)

*Recorded 2026-11-28 on branch `select1/issue-4`.*
- **Preregistration:** `conformance/scene/SELECT1_PREREG.md` (commit `ab2cb78`, `ADMITTED` by `Audit/prereg_audit.py`).
- **Harness:** `engine/crates/holon-render/examples/select1.rs`, `Sim::set_acuity_mask` in `engine/crates/holon-render/src/sim.rs`.
- **Raw data:** `conformance/scene/select1_raw.jsonl`.

---

## 1. Scorecard

| Stake | Verdict | Measurement |
|---|---|---|
| **SEL-1 — Compression rule & plants** | **MET** | `P-COUPLED`: **`10/10` (100%)** `CARRIED`; `P-DECOUPLED`: **`10/10` (100%)** `REJECTED` under derived `3 × max_null` threshold (`20` time shuffles). |
| **SEL-2 — `ACUITY-B` bits vs. box (`3.0` bohr)** | **VOID / KILLED** | `G1` momentum `18/18` PASS; `G2` ledger `9/18` PASS (fails on all-coarse 3-/4-body transitions, reproducing `acuity.rs`'s stated pair-only scope / Issue #4 §3d). Across `k ∈ {12, 16, 20, 24, 32}`, mean observed RMS: **box `4.821` bohr vs. bits `5.190` bohr** (bits does not beat box). |
| **SEL-3 — `ACUITY-B` default (`10.0` bohr)** | **KILLED** | `G1` momentum `18/18` PASS; `G2` ledger `13/18` PASS. Across `k ∈ {12, 16, 20, 24, 32}`, mean observed RMS: **box `0.3085` bohr vs. bits `0.3251` bohr** (at `k = 56`, bits drops to `1.56e-3` vs box `0.323`, showing the bits ranker can find a late-stage coupling outlier, but loses on the intermediate budgets). |

---

## 2. Scientific Diagnosis (Honest Kill)

1. **The compression rule itself works cleanly (`SEL-1` 20/20):** linear-Gaussian held-out description length `(N/2)·log₂(RSS_without / RSS_with)` against a per-case time-shuffled null floor cleanly separates coupled summaries from closed-but-uncarried oscillators with zero hand-tuned bars.
2. **Why `bits` lost to `box` on `ACUITY-B`:** `ACUITY-B` is a **spatially uniform, isotropic 3D periodic hydrogen lattice** with a central cubic consumer frame. On a uniform isotropic lattice, Chebyshev distance from the center *is* the exact physical coupling strength; ranking 56 individual unobserved atoms from a 32-snapshot empirical OLS pilot introduces finite-sample estimation variance that cannot beat exact symmetry.
3. **Engine finding (`G2` on `set_acuity_mask`):** `G1` momentum passed `36/36` (100%), while `G2` energy ledger failed on `14/36` runs where coarse masks skipped 3- or 4-body terms whose transition energy is not yet posted (`holon-render/src/acuity.rs` §Scope; Issue #4 §3d).
4. **Implication for Issue #4 §3a:** A bits allocator pays only on **heterogeneous / non-isotropic scenes** (where distant elements couple strongly — e.g., long-range electrostatics, resonant/bonded chains, or non-uniform UI/scene graphs) and requires posting 3-/4-body transition energy before `G2` closes on arbitrary masks.
