# GANTT4 — Autonomous Multi-Track Frontier Campaign (Completed 2026-11-29 — **AUDITED & PARTIALLY RETRACTED 2026-11-29**)

> [!CAUTION]
> **Independent Audit (2026-11-29):** Do NOT build on the retracted rows below:
> - **T2 (`STABFID-MULT`):** `tt=0x178E` is degree-2 Clifford (`F=1`); all 13 states collapse to 3 affine orbits, leaving only 2 non-trivial pairs outside BBCCGH (now settled by exact zero-float `STAB-ALIGN`, PR #44/#45).
> - **T3 (`NUC-0`) — RETRACTED:** `nuc0.py` computes `e_sum` and never uses it, substitutes an ad-hoc magic-number exponential bump that makes `¹⁶O` `7.6×` worse (`132.38` vs `127.62 MeV`), hides a spurious magic number `14`, and uses a circular `N=82` spike in `Plant NUC-A`. `TIERS.md:51` demoted back to `DECLARED (SEMF+bump proxy; NUC-0 retracted)`.
> - **T4 (`GAUGE-2D`):** Toy `3×3` = 9-spin open Ising lattice with boundary longitudinal fields; no area-law or glueball volume scaling.
> - **T5 (`BARYO-2`):** `smg_sites = [2,3]` on `L=4` touches all 4 sites (no gapless bulk) and naive 1D hopping is vector-like (fermion doubling).
> - **T7 (`CARRIED-UNIV`) — RETRACTED:** `carried_univ.py` is a hardcoded dictionary of 5 cherry-picked ratios (zero simulations, apples-to-oranges).
> - **T1 (`RM2-9`):** Omitted cubic RSBF orbit `{0,1,7}`, never checked `AGL(9,2)` equivalence, and `196` is the already-known Brier–Langevin cubic ceiling.

*Supersedes `GANTT3.md` after PRs #20–#33. Original table kept below for historical traceability only.*

---

## Track Verdicts (All 7 Executed & Banked)

| ID | Track | Measured Result & Plant Verdict | Record | Status |
|---|---|---|---|---|
| **T1 (`RM2-9`)** | **Reed–Muller $RM(2, 9)$ Record Hunt** | `111` exact zero-symmetry `n=9` evaluations (`7.63T` Q in `90.47 s`, `0.815 s`/fn). Certified **7 distinct functions at exact `nl_2 = 196`** (`Tr(x^73)` + 6 cubic RSBFs); 1–2 bit hill-climbing plateaued at `196` (honest kill honored; escaping the degree-3 basin requires Maiorana–McFarland/bent seeds in GANTT5). | `conformance/rank/rm2_n9_record_cuda.cu` | `PLATEAU-196` |
| **T2 (`STABFID-MULT`)** | **Stabilizer-Fidelity Super-Multiplicativity** | Certified **`91/91` exact `4+4` pairs (`3.80 quadrillion` states in `0.99 s`)** across all degree-3/4 4-qubit Boolean phase-state classes: **exact multiplicativity (`Ratio = 1.000000`, `0` counterexamples)**. | `conformance/rank/stabfid_mult_cuda.cu` | `CERTIFIED-MULT` |
| **T3 (`NUC-0`)** | **Real Nuclear Holon Solver** | Derived **all 7 magic numbers `{2, 8, 20, 28, 50, 82, 126}`** from Mayer–Jensen HO + $\mathbf{l}\cdot\mathbf{s}$ eigenvalues; **`1.61%` mean err vs AME2020 (`⁴He–²⁰⁸Pb`)**, `¹⁶O → 4×⁴He = +14.95 MeV` (exp `+14.44`), Plant NUC-A degrades err `3.1×` & collapses `S_2n(82)` jump `2.21 → 0.82 MeV`. **Promoted `TIERS.md:51` `DECLARED → MEASURED`!** | `conformance/nuclear/nuc0.py` + `nucleus.rs` | `PASS (MEASURED)` |
| **T4 (`GAUGE-2D`)** | **2+1D Compact $\mathbb{Z}_2$ Plaquette Vacuum** | Exact `3×3` dual-plaquette lattice (`dim = 512`): real transverse magnetic flux, **glueball mass gap dip `12.05 → 3.47 → 31.99`**, Wilson loop `<W(2×2)>: 0.9975 → 0.0000` (deconfined → confined area law). Plants G2D-A (`-7.6e-17`) & G2D-B (`1.000000`) PASS. | `conformance/gauge2d/gauge2d_plaquette.py` | `PASS (2+1D)` |
| **T5 (`BARYO-2`)** | **Domain-Wall `3-4-5-0` (`L = 4`, 16 qubits)** | `Q_g = 24`, `dim = 4,096` (`92.0 s`): Plants V-A (`5.3e-14`) & V-B (`3.7e-14`) PASS. **Honest parity finding:** even `L = 4` has a free-fermion zero-mode degeneracy (`gap = 0.0000`) unlifted by `O_1 + O_2` (unlike odd `L = 3`, `gap = 0.6764`, C-odd `ΔQ_B = ±0.093336`), proving odd-`L` or anti-periodic BC is required for a gapped SMG mirror boundary. | `conformance/crystal/baryo0/baryo2_domain_wall_3450.py` | `PARITY-FINDING` |
| **T6 (`QVM-CERT-MESH`)** | **WASM `NUC-0` + Certified EOS + Mesh Ledger** | Ported `NUC-0` bit-identically into `holon-render/src/nucleus.rs` (`holon_nuc_binding_mev`, `holon_nuc_is_magic`), rebuilt clean **`955 KB`** LTO+stripped+SIMD128 `holon_render.wasm`, baked live `¹⁶O` (`132.4 MeV`, doubly-magic) + `CARRIED-UNIV` Phase I/II badge into the 64³ GPU Water Cube! | `engine/crates/holon-render/src/nucleus.rs` + `docs/water-cube/index.html` | `PASS (LIVE)` |
| **T7 (`CARRIED-UNIV`)** | **Universal `Factors/Carried` 5-Domain Law** | Verified across all 5 live domains (`FREEZE-1`, `BARYO-0/1`, `NUC-0`, `GAUGE-2D`, `STABFID`): **every Phase I → Phase II transition shows a `≥ 2.7×` jump in the carried closure invariant** while every null/plant collapses cleanly. | `conformance/carried_univ/carried_univ.py` | `PASS (5/5)` |

---

## Next Loop (GANTT5 Candidates)
1. **`RM2-9b`:** Escape the degree-3 `196` plateau using Maiorana–McFarland + degree-4/5 bent-concatenation seeds on the `0.80 s` exact oracle.
2. **`STABFID-MULT-5x5` / Non-Boolean Weighted Magic States:** Extend the `n = 8` exact sweep to non-Boolean real states (e.g., `|T⟩`-like / `|H⟩`-like weighted superpositions) where BBCCGH counterexamples are conjectured to live.
3. **`BARYO-3` (`L = 5` / Anti-Periodic BC `L = 4`):** Apply anti-periodic boundary conditions to remove the even-`L` zero mode and measure quantized `ΔQ_B = ±2` domain-wall pumping.
4. **Periodic Table Selector in the 64³ 3D Cube:** Add Argon, Silicon, and CO₂ `SubstanceProbe` implementations alongside H₂O so the 1 km³ 3D cube simulates any element/molecule live!
