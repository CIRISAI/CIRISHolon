# PRIOR ART — the adversarial sweep, and where the claim survives

*2026-08-27, six parallel lanes briefed to attack our own novelty claim.
Convergent art is a HIT, not a strike: every occupied axis below is cited
generously and strengthens the position by pinning exactly what remains.
Verification grades: lanes verified load-bearing claims against primary
sources (arXiv PDFs, shipped source code); the rank lane's numerical
verifications are banked at `conformance/srank/`. All six lanes are in.*

## The verdict, in one table

| claimed element | status | occupier / credit |
|---|---|---|
| Exact Z[ω] arithmetic for Clifford+T | **OCCUPIED — cite, never claim** | The ring theorem: Giles–Selinger 2013 (arXiv:1212.0506). The shipped library: Selinger's `newsynth` (`ZOmega`, bignum). **Our five-integer representation verbatim: SliQSim** (Tsai–Jiang–Jhang, DAC 2021, arXiv:2007.09304 — at tens of thousands of qubits on structured circuits). Exact algebraic DD entries: Niemann–Zulehner–Wille–Drechsler (DATE'19, TCAD'20). Exact ℤ[ζ₈] amplitudes via path sums: de Colnet et al. 2026 (arXiv:2605.29944). The scaling proof we lack: Quist–Coopmans–Laarman 2026 (arXiv:2602.17775, 2^t·poly bound) |
| Exact ring + stabilizer decomposition, together | **OCCUPIED** | **quizx** (Kissinger–van de Wetering, QST 7, 044001 (2022), arXiv:2109.01076): `Scalar4([Dyadic;4])` over D[e^{iπ/4}], with parallel branch evaluation as an implementation fact (no published parallelism/determinism claim) |
| Exact symbolic Clifford+T verification at scale | **OCCUPIED** | Amy's path sums / Feynman (arXiv:1805.06908): ~100 qubits, thousands of T — answers equivalence, not amplitudes; no machine-checked correctness of the tool itself |
| The exponent ladder (magic pricing) | **OCCUPIED, and imported** | BSS 2016 (6→7, α≤0.4679); Bravyi–Gosset 2016 (the simulator); **QPG 2021 α≤0.3963** (Quantum 5, 606 — the standing record, verified in `conformance/srank/verify_qpg.py`); Magic5FromCat (KvdW–Vilmart, TQC 2022) attains it at finite t, Apache-2.0 Rust over our ring; approximate/sampling (0.228) is a different category |
| Bit-identical shard invariance | **OCCUPIED as a property** | ReproBLAS (Demmel–Nguyen–Ahrens, TOMS 2020) states it verbatim for floats — the HARD version. For exact arithmetic it is a free corollary; we say "exactness buys it", never "we achieved it" |
| AC-merge-fold correctness argument | **OCCUPIED, textbook** | CRDTs (Shapiro–Preguiça–Baquero–Zawirski 2011), BSP (Valiant 1990), LVars (Kuper–Newton 2013/14), internal determinism (Blelloch et al. 2012) |
| poly(n) memory per branch | **OCCUPIED** | Inherent to the CH-form (BBCCGH, Quantum 3, 181 (2019)) |
| Parallel branch evaluation (single node) | **OCCUPIED** | quizx (multicore), Aer extended_stabilizer (OpenMP — see its issue #1932, a real non-reproducibility bug in exactly this path), Tsim (QuEra, GPU), SOFT (16×H800, shot-parallel), quEStab (ICS'26, multi-GPU — **UNREAD, must be read before any adjacent claim**), García 2026 (arXiv:2607.27075 — our coordinator/merge design in prose, distribution left as future work; watch it) |
| **Multi-node distributed exact branch sums, real cross-shard merge** | **THIN — contingent on reading quEStab** | Nearest art: tensor-network slice sums (Alibaba/Pan–Zhang/Sunway) — float folds, only approximately associative; pre-empt, don't ignore |
| **Corruption certificates on simulation shards** | **OPEN in quantum** | Machinery ancestry to credit: certifying algorithms (McConnell–Mehlhorn–Näher–Schweitzer, CSR 2011), ABFT (Huang–Abraham 1984), Freivalds 1979, BOINC (whose redundancy exists BECAUSE floats aren't reproducible — the thing exactness makes unnecessary). QCIVET audits a single-device pipeline, not shards |
| **Machine-checked simulator kernel** | **VACANT** | No verified Gottesman–Knill anywhere. Nearest: Pauli-algebra formalizations (Feng et al. CoqPL 2025; Lean-QEC arXiv:2605.16523 — our closest structural precedent and natural counterparty; cite prominently). VOQC/SQIR own verified TRANSFORMATIONS + extraction discipline (the gap a hostile referee probes first: we have no verified path Lean→kernel; never say "verified simulator") |
| Certificate-carrying reproducibility standard | **VACANT, standards-shaped** | Reproducibility crisis documented: 24.4% of QC papers ship code, 64.5% of that fails to run (arXiv:2607.08348). No bit-reproducible or certificate-carrying simulation standard exists. IBM+Algorithmiq (July 2026) frame "trusted quantum computation" statistically and admit conflicting classical predictions with no adjudication — the incumbent stating our problem |
| One engine WASM→cluster | **OPEN, product not research** | QuEST spans laptop→HPC (no browser); Qrack browser→GPU (no cluster); Maestro orchestrates engines rather than being one |

## What survives, exactly

The claim is the **conjunction plus the certificates plus the theorems**:
exact amplitudes with no coefficient envelope (the CRT carrier), distributed
with a machine-checked merge law (`MergeLaw.lean` — the move no cited system
has made), two-directional corruption certificates (convictions never wrong;
misses impossible on the design window), a refusal boundary instead of
silent approximation, and kernel theorems in Lean about the tier structure.
Each ingredient has an owner; the assembly has none. Three attacks and their
pre-empts are recorded in the sweep; the three pre-publication obligations
stand: **read quEStab (DOI 10.1145/3797905.3816723), watch García
arXiv:2607.27075, cite Aer issue #1932 by number.**

## Corrections the sweep forced on us (kept, marked)

- ω = e^{iπ/4} = ζ₈ (degree 4 over ℚ); an early brief said "e^{iπ/8}" — a
  reviewer-visible error, fixed.
- Our measured 0.500 exponent was BEHIND published SOTA (0.4679 since 2016,
  0.3963 since 2021) and is stated as such in TIERS.md.
- The unchecked-i128 exactness bug (two independent reviews converged on it)
  — fixed by refusal, then dissolved by the residue carrier.
- The 6→7 decomposition is Bravyi–SMITH–SMOLIN, not Bravyi–Gosset.
- Labib–Russo 2026 matches (not beats) the qubit exponent, on the face-state
  orbit (twice-verified: `conformance/srank/verify.py`).
- "Zero false positives" was one-directional as first stated; the no-miss
  direction is now proved on the design window (`digest_window_faithful`) —
  outside the window or on subset digests, only probabilistic, and writeups
  must say so.

## The campaigns this sweep opened

Ranked with referees and kills in `CAMPAIGNS.md`: the QPG linear-code
exponent hunt (χ(cat₈) ≤ 5?), the IBM tracker fstate instance, the
stabilizer-fidelity multiplicativity counterexample, the 13-year 3-qubit
T-count frontier, and the verified streaming LRAT checker.


## The gauge/TN lane (appended)

| claimed element | status | occupier / credit |
|---|---|---|
| Schwinger-model DMRG/MPS precision | **OCCUPIED, and it is the referee** | Byrnes et al. (PRD 66, 013002: M_V/g=0.56419(4), N≤256 — and their verdict that the Coulomb tail is "no impediment to DMRG"); Bañuls–Cichy–Jansen–Cirac (JHEP 11 (2013) 158); Buyens et al. (arXiv:1411.0020 — condensate to 7 figures); Dempsey et al. (PRR 4, 043133 — the exact mass shift); Arguello Cruz et al. (arXiv:2412.01902 — (m/g)_c to 6 digits at 3000 qubits, and the one published production-cost figure, App. C) |
| **Bit-reproducible DMRG in tensor networks** | **UNCLAIMED** | Zero determinism goals anywhere in TN (ITensor declares it out of scope, ITensors.jl #1699, with non-last-digit divergence quoted). Prior stake exists IN LATTICE QCD: QUDA `QUDA_DETERMINISTIC_REDUCE`, Kate Clark Lattice 2023; Feltor (arXiv:1807.01971) for bitwise-reproducible fluid codes — credit all three, claim TN only |
| Determinism-is-cheap (the synthesis) | **NEW — four legs independently sourced, assembly ours** | gauge invariance forces block-sparse; block-sparse gains only 1.44× from 8 BLAS threads; White's noise term and Hubig's expansion are RNG-free; the fastest published Schwinger DMRG already discards the random initial MPS for convergence. Bit-determinism costs ≲1.4× and surrenders nothing the SOTA wants |
| LGT-specific TN engine | **VACANT** | The canon ran on unnamed in-house codes, then generic ITensor. No incumbent |
| Exact-arithmetic gauge-sector bookkeeping | **VACANT (arithmetic), occupied (quantum numbers)** | Integer quantum numbers standard (Singh–Pfeifer–Vidal); nearest precedents: Rico et al. (arXiv:1312.3127, literal integer MPS matrices carrying the Gauss constraint), LSH integer charges (Raychowdhury–Stryker) |
| Free open question we'd answer in passing | — | whether a Gauss-law penalty term ill-conditions DMRG: grepped across the corpus, no coefficient ever published |

Traps staked by the lane: the 2-flavor factor-2.19 convention gap (do not
stake that rung); the M_S terminology collision (Dempsey's M_S = vector,
Bañuls's M_S = scalar); scalar errors 10–30× vector; "reproducibility" in
this community means cross-method physical agreement, not bitwise — define
our sense explicitly or be misread.


## November 2026 update (2026-11-28)

*Follow-up literature sweep (2025 – Nov 2026) across light-cone quantum gravity, certified QVM views, non-Abelian LGT magic, water MBE, and Lean 4 formal verification. Statuses distinguish peer-reviewed, Lean-kernel-verified, and unverified preprints.*

| domain / claimed element | status | occupier / credit & CIRISHolon touchpoint |
|---|---|---|
| Multi-view QVM circuit dispatch (`QVM-ACUITY-2`) | **OCCUPIED for circuit dispatch (cite); core holon ontology predates** | **Timeline:** `CIRISOntology` (closure/view/rent programme) was seeded `2026-07-22` (373 commits before `2026-07-29`); **García** (`2026-07-29`, arXiv:2607.27075, *"quipu-cut"*) published 4-backend adaptive circuit dispatch (`{frame, dense, MPS, stabilizer rank}` by calibrated cost + error budget + recursive spatial cuts) 8 weeks before `QVM-ACUITY-2` froze (`2026-09-23`), and **de Colnet et al.** (May 2026, arXiv:2605.29944) published per-subtree cut-rank vs. magic pricing. García's one-pass structural scan also outperforms our `112×` cadence probe. **What survives:** `CIRISOntology` core theory (predates García), exact `Z[ω]`+CRT+`MergeLaw.lean` shard certificates, referee-free `n > 20` cross-view checks (`QVM-XCHECK-1`, PR #13), and the vacant machine-checked simulator kernel. |
| Light-cone / null-boundary quantization of gravity | **PREPRINT UNDER AUDIT (watch, do not depend on)** | Chandrasekaran (Nov 2026, arXiv:2611.34924 — vacuum 4D Lorentzian GR quantized on intersecting null cones bounding a causal diamond, yielding a type I factor / finite-dimensional local Hilbert space and one-loop log entropy; not peer-reviewed, diffeomorphism/gluing axioms under human audit). Conceptual parallel to holon boundary closure on the cosmological rung, zero engineering dependency. |
| Quantum matter backreaction on light cones | **ESTABLISHED (peer-reviewed)** | Fujita–Sasaki (*Phys. Rev. D* 2026, arXiv:2606.03671): operator-valued Shapiro delay from quantum matter smears sharp light-cone boundaries — physical boundary condition on any classical causal-cone chart. |
| Approximate stabilizer rank & error tradeoffs (`RANK-1` / `ACUITY-1`) | **OCCUPIED (peer-reviewed)** | Kalra–Sinha (*Quantum* 2026, arXiv:2503.04101): Barnes-Wall lattice lower bounds on approximate stabilizer rank of `|H⟩^⊗n` and fidelity-amplification error/rank tradeoffs; directly informs `ACUITY-1` remainder vs. rank and `RANK-1`. (Labib–Russo 2026, arXiv:2605.28586, Lean 4 verified, already recorded above.) |
| Certified Pauli propagation (next QVM view above `n > 20`) | **ACTIVE / IMPORTABLE (preprints)** | Shao–Cheng–Liu (arXiv:2510.22311 — *a priori* Top-`K` truncation bounds from Operator Stabilizer Rényi Entropy) and Xia et al. (Nov 2026, arXiv:2611.15080 — sparse Pauli propagation `ε`-equivalence up to 512 qubits). Strongest candidate for the Heisenberg-picture certified view named in `QVM_ACUITY2_PREREG.md` §5(a). |
| Magic (`M₂`) in Schwinger dynamics & non-Abelian LGT (`GF1` → `GF2`) | **EXTERNAL REFEREES (preprints)** | Grieninger–Savage–Zemlevskiy (Jan 2026, arXiv:2601.08825 — string breaking in Schwinger); Froland–Grabowska (Jun 2026, arXiv:2606.14842 — `SU(2)` LGT magic); Jha et al. (Sep 2026, arXiv:2609.28634 — `(2+1)`D `SU(2)` tensor-network magic under Gauss's law). External cross-checks before lifting `GF2`. |
| Ab initio water MBE (`atom → chemistry`, `COMPARE-0`) | **OCCUPIED / BENCHMARKS (peer-reviewed)** | 2026 *Annual Reviews* (`MB-pol`/`MB-nrg`), *PNAS* (`DP_MBpol`), *ACS* Jul 2026 electronic-structure convergence audit, and Cambridge geometry-dependent 3-/4-body induction model (physics-derived, non-fitted induction reference alongside `EMBED2`). |
| Lean 4 formal verification of quantum circuits | **EXPANDING ECOSYSTEM (Lean 4 kernel-verified)** | DeepMind & Google Quantum AI (Nov 2026, arXiv:2611.09822, `formal-quantum-computation` — open-source Lean 4 Quantum Hoare Logic library for verified quantum circuits), alongside `Lean-QEC` (arXiv:2605.16523, already cited above). Both validate Lean 4 trust gates; neither replaces a verified simulator kernel. *(Nov 2026 GRH announcements: Alpöge/Claude Lean 4 kernel-verified proof under human narrative extraction vs. Masullo's unfinished draft — no technical dependency on CIRISHolon; underscores the value of small, human-auditable Lean kernels.)* |

**Actionable queue from the Nov 2026 sweep:**
1. **QVM next view:** Evaluate OSE-bounded **Certified Pauli Propagation** (arXiv:2510.22311 / 2611.15080) as a Heisenberg-picture view in the `n > 20` dictionary (now that `QVM-XCHECK-1`, PR #13, validates cross-view certification between Sum and MPS above `n > 20`).
2. **Fold tier (`GF2`):** Use `arXiv:2601.08825` and `arXiv:2606.14842` / `2609.28634` as external referees for non-Abelian `M₂` under Gauss's law.
3. **Lean 4 (`lean/CIRISHolon/`):** Inspect `formal-quantum-computation` (arXiv:2611.09822) and `Lean-QEC` (arXiv:2605.16523) for reusable binary-symplectic / QHL lemmas; track human peer audits of Chandrasekaran (arXiv:2611.34924) before citing it beyond this watch entry.

### 2026-11-29 Update (GANTT4–GANTT7 Peer-Audited Against External SOTA)
- **Quantum Darwinism & Partial Information Decomposition (Zurek 2003, *Rev. Mod. Phys.* 75, 715; Blume-Kohout & Zurek 2006, *PRA* 73, 062310; Zurek 2009, *Nat. Phys.* 5, 181; Williams & Beer 2010, `arXiv:1004.2515`; Riedel–Zurek–Zwolak 2016) — OCCUPIED / PRIOR ART CREDITED:** The repo's standing open question ("what supplies the consumer when no human declares one?") and its `Object.lean` diagonal-closure theorem directly parallel einselection and Quantum Darwinism, where disjoint environment fragments supply multiple independent consumers and objectivity is measured by **redundancy $R_\delta$**. Splitting information into **Redundant** (shared across fragments, now implemented as `holon-closure::redundancy`), **Unique** (`holon-closure::removable::increment`), and **Synergistic / Global Remainder** (the "+1" held by no partial view) is **Partial Information Decomposition (PID)** (Williams & Beer 2010) and is credited here. Any classical extension (e.g., whether conserved densities, face fluxes, or order parameters read $R_\delta \ge 2$ on physical trajectories while the liquid H-bond network reads $R_\delta < 2$) remains an untested conjecture pending a frozen Part B pre-registration.
- **`RM(2, n) ↔ F_stab` Unification, Cubic `196` Ceiling, `91/91` Orbit Collapse & `STAB-ALIGN` Pricing (verified 2026-11-29):**
  - *Same mathematical object (full-support sector):* For any real Boolean phase state $|f\rangle = 2^{-n/2}\sum_x (-1)^{f(x)}|x\rangle$, the full-support ($k=n$) squared real stabilizer overlap is $(1 - 2\,\mathrm{nl}_2(f)/2^n)^2$ (previously noted only in a code comment in `stabfid_mult_cuda.cu`; full $F_{\text{stab}}$ also maximizes over lower-dimensional affine supports $k < n$; external literature links hypergraph-state magic to $\mathrm{nl}_2(f)$).
  - *Cubic `196` ceiling:* Brier & Langevin (2003) classified all **349** $\mathrm{GL}(9,2)$ orbits of $RM(3,9)/RM(2,9)$ and established that the covering radius of $RM(2,9)$ inside $RM(3,9)$ is **196** — so `196` is the proven ceiling for cubic 9-variable functions, and beating `196` requires degree $\ge 4$.
  - *`91/91` four-qubit orbit collapse (recomputed exactly):* Exact ANF / $\mathrm{AGL}(4,2)/RM(2,4)$ classification of the 13 four-qubit states in `stabfid_mult_cuda.cu` shows they collapse to **exactly 3 orbits** (`1` quadratic stabilizer `tt=0x178E`, `1` cubic orbit `|CCZ⟩⊗|+⟩` [5 states, stabilizer-aligned by BBCCGH $\le 3$q], and `1` quartic orbit `|CCCCZ⟩` [7 states]). Because BBCCGH Theorem 5 proves multiplicativity when **both** states are stabilizer-aligned (and trivially when one is a stabilizer state), `91/91` reduces to **2 non-trivial pairs outside BBCCGH** (`|CCCCZ⟩⊗|CCCCZ⟩` and `|CCZ⟩⊗|CCCCZ⟩`), both of which would be settled immediately by checking whether `|CCCCZ⟩` itself is stabilizer-aligned.
  - *BBCCGH (2019, `arXiv:1808.00128`) alignment & `STAB-ALIGN` kernel pricing:* BBCCGH proved all $\le 3$-qubit states are stabilizer-aligned ($\langle\psi|\Pi_{\mathcal{S}}|\psi\rangle \le 2^{k/2} F(\psi)$ for every stabilizer projector $\Pi_{\mathcal{S}}$ of rank $2^k$, where $r = n - k$ is the number of independent stabilizer generators), so our `2+2`, `3+2`, and `3+3` sweeps confirm a known theorem; open complex territory starts at `4+4 = 8q`. Exact counts of all stabilizer projectors summed over generator counts $r = 1..n$ are: `n=4: 1.50e5`, `n=5: 2.16e7`, `n=6: 7.45e9`, `n=7: 6.33e12`, `n=8: 1.33e16` (peak at $r=6$), `n=9: 6.99e19` (peak at $r=6$). Naive all-code alignment fits on 1× RTX 4090 only through **`n = 7`** (with FWHT over $2^r$ sign bits); `n = 8, 9` require proving a real/CSS-projector reduction first.
- **Sub-atomic fold (`GAUGE-3D-Z2`, `GAUGE-SU2`, `BARYO-3`, `NUC-0`):** Minimal finite-volume toy exact-diagonalization cells in 3+1D $\mathbb{Z}_2$ (`9` plaquettes, no volume scaling) and non-Abelian $SU(2)$ (`2`-plaquette Wigner-$6j$ ladder; `8/3` is an input Casimir check). `GAUGE-3D-Z2` and `GAUGE-SU2` are toy cells; `BARYO-3` and `NUC-0` are RETRACTED (`GANTT5.md`, `GANTT4.md`) and re-find nothing; 3+1D $SU(3)$ (`GF2`) remains gated.
- **Multi-Scale Closure (`FREEZE-1`, `PLANT-L96`):** `FREEZE-1` is a thermal-quench run whose S1 precondition failed; it re-finds nothing (`TIERS.md` §6); `PLANT-L96` (demoted from `ACD-3`) is a circular known-answer synthetic Lorenz-96 ODE plant that failed its original `dR² > 5%` stake and is NOT a blind real-data test.
