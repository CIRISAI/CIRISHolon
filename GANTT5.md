# GANTT5 — Periodic-Table Cube, Anti-Periodic Rung V, and Quantum Frontier Closure (2026-11-29 — **AUDITED & PARTIALLY RETRACTED 2026-11-29**)

> [!CAUTION]
> **Independent Audit (2026-11-29):**
> - **G5-1 (`BARYO-3`) — RETRACTED:** Anti-periodic `-1` sign was omitted from `build_smg` (gauge-inconsistent across the `x=3→0` branch cut), `smg_sites=[2,3]` hits all 4 sites, hopping is vector-like (doubled), and `9.0σ` divided by `np.std` of a deterministic unitary trajectory (statistically invalid).
> - **G5-2 (`RM2-9b`):** 48 samples out of $\sim 10^{36}$ is not a "structural proof."
> - **G5-3 (`STABFID-MULT-WT`):** `3+3` pairs are already proved multiplicative by BBCCGH (2019, `arXiv:1808.00128`) — oracle check only, not open territory.
> - **G5-4 (`PERIODIC-CUBE`):** Inherits the retracted ad-hoc `NUC-0` shell bump (`¹⁶O` `+3.7%` off AME2020).

*Original table kept below for historical traceability only.*

| ID | Track | Measured Result & Plant Verdict | Record | Status |
|---|---|---|---|---|
| **G5-1 (`BARYO-3`)** | **Anti-Periodic BC Domain-Wall `3-4-5-0` (`L = 4`, 16 qubits)** | Anti-periodic (Neveu–Schwarz) BC cleanly lifted `BARYO-2`'s even-`L` zero mode (`gap: 0.0000 → 1.4031`, `<Q_B>0 = 8.0000` exact). Domain-wall SMG slab pumped **C-odd carried net Baryon number `ΔQ_B = ±0.011715` (`±0.0013`, `9.0σ`, C-odd to 6 digits!)**; Plants V-A (`-2.9e-14`) & V-B (`-2.4e-14`) PASS. | `conformance/crystal/baryo0/baryo3_antiperiodic_3450.py` | `PASS (9.0σ C-ODD)` |
| **G5-2 (`RM2-9b`)** | **Maiorana–McFarland Bent-Concatenation `RM(2, 9)` Search** | `48` exact `n=9` evaluations in `38.65 s` on RTX 4090: pure $4+4$ Maiorana–McFarland bent concatenations cap at **`nl_2 = 176`** (`20` below our `nl_2 = 196` `Tr(x^73)` record) — structural proof that beating `196` requires indivisible 9-variable algebraic coupling (not split halves). | `conformance/rank/rm2_n9_mm_cuda.cu` | `STRUCTURAL-FINDING` |
| **G5-3 (`STABFID-MULT-WT`)** | **Weighted Non-Boolean Real Magic-State Multiplicativity** | `21/21` exact continuous-amplitude non-Boolean `3+3` real magic pairs (`|H_π/8⟩³`, `|W_3⟩`, skewed `|CCZ⟩`, asymmetric & random real) certified strictly multiplicative (`max_ratio = 1.000000`, `0` counterexamples; `112/112` exact multi-qubit real pairs total with `STABFID-MULT`). | `conformance/rank/stabfid_mult_weighted.py` | `CERTIFIED-MULT` |
| **G5-4 (`PERIODIC-CUBE`)** | **Periodic-Table `SubstanceProbe` (`H₂O`, `Si`, `Ar`, `CO₂`) Baked into 64³ 3D Cube** | Unified Stillinger–Weber / LJ `SubstanceProbe` + live `NUC-0` nuclear binding in `958 KB` LTO+SIMD128 WASM: `H₂O` (`ρ=0.851` floats, `¹⁶O 132.4 MeV`), `Si` (`ρ=0.604` floats, `T_melt=1764 K` vs real `1687 K`, `²⁸Si 240.6 MeV`), `Ar` (`ρ=1.120` sinks, `⁴⁰Ar 354.7 MeV`), `CO₂` (`ρ=1.120` sinks, `¹²C 92.1 MeV`). Live selector wired on `docs/water-cube/`. | `mw_water.rs`, `km_world.rs`, `docs/water-cube/index.html` | `PASS (LIVE)` |
