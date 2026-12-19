# Publication milestones and parallel work toward 18/18

**Draft Papers I–III in parallel. Target one charged excitation for the first physics result
(M3) and the common effective cone for the flagship result (M4).** Start the kernel,
microscopic rule and one-price work together. Each lane advances when its prerequisites hold.

## Publication milestones

Counts are cumulative research requirements. Read across for the evidence needed to accept
each claim. A milestone gates the claim, not the start of work on later milestones.

| Milestone | Total | Tasks added at this milestone | Evidence required |
|---|---:|---|---|
| M1 · Mathematical foundations | 3 | F8–F10 | [I](papers/I.md) walk and returns, [II](papers/II.md) beat and copies, [III](papers/III.md) predictive closure: audit the proofs and replay the computations each paper cites. |
| M2 · Interacting theory | 8 | A9–A12, A14 | [IV](papers/IV.md): derive the sectors, stationary state and observables from one encounter rule and reproduce the interacting return. |
| M3 · Charged excitation | 20 | A1–A8, A13, B5, B6, B17 | [V](papers/V.md): identify an isolated massive charged pole with nonzero residue, normalized charge, spin, statistics and controlled low-momentum dispersion across volumes. |
| M4 · Common cone (Debt 1) | 35 | B1–B4, B7–B16, F3 | [V](papers/V.md): identify the independent transverse pole, prove `Zx(s) ZE = ZB Zt(s)` for every relevant species in the physical limit and relate the common speed to the causal bound. |
| M5 · Full programme (18/18) | 112 | B18–B27, C1–C28, D1–D14, E1–E17, F1–F2, F4–F7, F11–F12 | Complete flavour in V and [unification and sky in VI](papers/VI.md). Assemble the cell-to-sky proof and reconcile every scorecard row with its evidence. |

## Six parallel lanes through M4

Each of the 35 tasks has one owner. **Common read = A8 + A13 + A14.** Both pole
calculations use that same state, operator and limit order. B17 supplies both with one charge convention.

| Lane | Count | Start independently | Handoffs and joins |
|---|---:|---|---|
| Kernel | 8 | A1, A2, A3, A5 | A1–A3 → A4. A4 and A5 release A6; add A12 for A7. A6 and A7 → A8. |
| Microscopic foundations | 6 | A9, A10 | Together release A11 and A12, then A13 and A14 in parallel. A14 completes the microscopic derivation for M2. |
| One-price mechanism | 5 | B1, B2, B3, F3 | All four → B4. Its first cone join is B13. |
| Charged spectrum | 4 | Prepare charged sources and pole controls. | A9 and A10 release B6 and B17 in parallel. Both plus the common read → B5 (M3) → B9. |
| Gauge dynamics and cone | 9 | Prepare transverse sources and Ward controls. | A9 and A10 → B7. B7, B17 and the common read release B8, B10 and B11 in parallel. Both poles (B5, B8) release B12 and B15. |
| Verification | 3 | F8, F9, F10 on existing claims | Check implementation, replay and proof hypotheses alongside each new result. Count the three IDs once and extend coverage at every milestone. |

**Final cone join:** B4, B9, B10, B11, B12 and B15 → B13 (residual) → B14 (limit)
→ B16 (Lean theorem). The transverse lane can reach B8 without waiting for B5.

## Manuscripts and review in parallel

These publication checks sit outside the 112 research IDs. Run them alongside the research.
The DISC-01–DISC-15 keys below refer to the [theorem register](papers/CLAIMS.tsv), not the matter
tasks D1–D14. F8–F10 apply to the evidence used by each submission.

| Manuscript lane | Start from | Completion check |
|---|---|---|
| I · M1 | DISC-01–DISC-02 | Give both offset proofs, the regular equality set and the all-grid census. Attribute the axis argument. Replay the 32-grid census separately. |
| II · M1 | DISC-03–DISC-06 | Derive the trace, 24 symmetries and deformation. Check the zero-turn exception, assignment space, colour count and translation multiplicities. |
| III · M1 | DISC-07–DISC-09 | Check the abstract proof independently. Use II for the class obstruction. Exhibit the discarded-state witness and give the CPT map and hull hypotheses. |
| IV · M2 | DISC-10–DISC-13 | Reconcile schedule indices and operators. Reproduce a principal return independently. Give the free-pole exclusion and error budget for each reduction. |
| V · M3 and M4 | DISC-14–DISC-15 and IV | Check positivity and determinant scope. Track the charged pole at M3. Join it to the independent gauge response and prove the physical equality at M4. |
| VI · M5 | Whole-record arithmetic alongside V | Trace one scale, partner spectrum and thermal history through all quantitative comparisons. Keep independent observations separate from loop evaluations. |

- Draft the common notation and the three foundation manuscripts together. Paper III’s abstract closure proof can proceed independently of the cubic examples.
- State each theorem with its hypotheses and proof. Check attribution against [prior art](PRIOR_ART.md) and primary sources. Map claims, regimes and excluded mechanisms to the [ledger](papers/CLAIMS.tsv).
- For each computational paper, supply the operator, kernel digest, replay commands, controls and error bounds. Obtain independent reproduction of a principal interacting result for IV.
- Complete adversarial scientific review and resolve findings against the evidence before submission.

## Full programme lanes

The nine lanes below cover all 112 tasks, including the six-lane publication effort above.
Start independent work on the spectrum, matter and sky alongside M1–M4. The A–F tables
give the prerequisites for accepting each result.

| Lane | Work to split across separate worktrees | Shared result |
|---|---|---|
| Kernel | Spin rotations · tiled memory · contact reuse · omitted-layer bound | One state layout and deterministic reduction order |
| Microscopic rule | Occupation and collisions · word and charge operators · state selection · limit estimates | One evolution, physical state and scale convention |
| Speed | HAND-8 · HAND-9 · PARTNER-SPEED-1 · local turn mechanism | Price difference on each named carrier |
| Gauge | Gauge constraints · generator normalization · cell-to-run matching | A normalized dynamical gauge action |
| Spectrum | Symmetry breaking · reader rate · TURN-ONE-2 · copy-symmetry breaking | One partner spectrum and family operators |
| Neutrinos | Beat rows · rest edge · absolute mass relation | Three neutral sources and one mass scale |
| Matter | Baryon observable · CP map · reaction ledger · washout solver | A charge-weighted source and survival calculation |
| Gravity and sky | Metric · stress tensor · perturbation equations · observational covariance | One expansion and thermal history for matter and sky |
| Independent checks | Price formula · cut census · implementation equivalence · Lean hypothesis audit | Independent evidence for each join |

## Where results meet

```mermaid
flowchart TD
    K[Kernel and error bounds] --> P[Certified physical correlators]
    S[Microscopic rule and state] --> P
    S --> H[Heavy spectrum and common tan beta]
    S --> T[Gravity and thermal history]
    P --> G[Charged and transverse poles]
    P --> M[Mass operators and weak current]
    G --> R1[1 · One speed]
    G --> R8[8 · Gauge couplings]
    H --> R8
    H --> R10[10 · Masses, mixing and Higgs]
    H --> R13[13 · Neutrino values]
    M --> R10
    M --> R13
    M --> B[Charge-changing rates]
    H --> B
    B --> R14[14 · Matter excess]
    T --> R14
    T --> R18[18 · Early universe and sky]
    L[Mechanism holding one price] --> R1
    L --> R18
```

Arrows show shared results. The tables give the direct prerequisites for accepting each
result. **A dash means work can start from the existing record.** A comma means all listed
results are required. Tasks grouped in one row can proceed independently unless joined
by **→**. Task IDs A–F follow the roadmap; the [physical bridges](conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md#c1-microscopic-realization-theorem)
use a separate C1–C12 numbering.

## A · Common instrument and physical state

| Tasks | Requires | Deliverable |
|---|---|---|
| A1, A2, A3, A5 | — | Factor spin rotations; stream occupation tiles; reuse contact factors; bound the omitted graph without storing it. |
| A4 | A1, A2, A3 | Contract deeper opposite-pair returns including re-scattering. |
| A6 | A4, A5 | Certify the tagged response and both derivatives within `1e-6` across the four boxes. |
| A9, A10 | — | Derive multiple occupancy and collisions; construct word, copy, charge and interaction sectors. |
| A11, A12 | A9, A10 | Select a stationary reference state; prove the retained observables represent physical measurements. |
| A7 | A4, A5, A12 | Derive separate controlled reductions for charged insertion and transverse links. |
| A8 | A6, A7 | Replay exact references, planted faults and independent kernel checks. |
| A13 | A11, A12 | Control volume, momentum, long-time and continuum limits and their order. |
| A14 | A9, A10, A11, A12 | Prove the common microscopic rule induces the sector operators. |

**Common read = A8 + A13 + A14.** Reuse it for physical correlators in B, C and D.
The [pair-return record](conformance/unify/RCA_PAIR_RETURN1_RESULTS.md) defines the kernel
boundary. The [channel controls](conformance/unify/RCA_CAUSAL_RESULTS.md) define the two probes.

## B · Speed and gauge couplings — rows 1 and 8

| Tasks | Requires | Deliverable |
|---|---|---|
| B1, B2, B3 | — | HAND-8 compounded carrier; HAND-9 kept reader; PARTNER-SPEED-1 line D. |
| B4 | B1, B2, B3, F3 | Derive how the walk selects and holds the one-price strength. |
| B6, B7, B17 | A9, A10 | Resolve the shifted node and winding obstruction; derive gauge constraints and dynamics; normalize generators and charges. |
| B5 → B9 | Common read, B6, B17 | Identify the massive charged pole, spin, statistics and residue → extract temporal and spatial coefficients. |
| B8, B10, B11 | Common read, B7, B17 | Track an independent gapless transverse pole and damping; extract electric and magnetic stiffnesses; verify Ward identities including contact terms. |
| B12, B15 | B5, B8 | Test axes, diagonals and reflections; relate the physical cone to the microscopic signal bound in common units. |
| B13 → B14 → B16 | B4, B9, B10, B11, B12, B15 | Evaluate `Zx ZE − ZB Zt` across volumes → establish equality for all relevant species in the limit → discharge [the cone theorem](lean/CIRISHolon/ContactEndToEnd.lean). |
| B18 → B19 | B8, B10, B11, B17 | Establish positive transverse stiffness → derive the normalized kinetic coupling. |
| B20 | B7, B17 | Establish anomaly consistency and the interaction correspondence. |
| B21 → B22 | B19, B20 | Derive the conversion from `8π` at the cell → resolve the SPLIT-SPECTRUM-2 matching discrepancy. |
| B23 → B24 | A10 | Derive `Z₄ᴿ` breaking → determine its scale and split partner spectrum. |
| B25 → B26 → B27 | B22, B24, C15 | Calculate thresholds and running → recover all three couplings jointly → prove normalization, matching and running. |

## C · Spectrum and weak current — rows 10 and 13

| Tasks | Requires | Deliverable |
|---|---|---|
| C1, C14, C19, C20, C21 | — | Resolve TURN-ONE-2 G-BITS; derive the reader rate at the join; establish the beat rows, rest edge and `m₁⁴ = 3/(8πN²)` independently. |
| C2, C4 | A9, A10 | Derive the rank-breaking contact and the change that breaks common copy-turn symmetry. |
| C3 | C1, C2 | Determine the family turn and both light scales. |
| C15 | C14, B24 | Establish one `tan β` for the join and third family. |
| C5 → C6 → C7 → C8 | Common read, B17, C2, C4 | Put both word sectors in one weak-current basis → propagate three source columns each → form Schur complements → check Hermiticity, kinetic normalization and source Gram matrices. |
| C9, C10, C13 | C3, C8 | Extract quark and charged-lepton ratios; compute CKM angles; run conjugate, equal-charge, zero-contact and copy-blind controls. |
| C11 → C12 | C9, C10, C13 | Compare normalized Jarlskog invariants from the commutator and mixing quartet → establish physical CP magnitude. |
| C16 → C17 | B24, C15 | Calculate one Higgs mass → test the spectrum against collider, heavy-Higgs, rare-decay and relic constraints. |
| C18 | C12, C17 | Assemble the physical mass and flavour proof. |
| C22 → C23 → C24 | Common read, C19, C20 | Construct neutral sources → identify three distinct poles → extract their masses, dispersions and gaps. |
| C25, C27 | C15, C21, C24 | Test the absolute scale and gap ratio; verify branch identity, degeneracy controls and convergence. |
| C26 | C8, C9, C24 | Derive PMNS mixing in the shared charged-lepton and neutral bases. |
| C28 | C25, C26, C27 | Assemble the neutral spectral and absolute-scale proof. |

## D and E · Matter and sky — rows 14 and 18

| Tasks | Requires | Deliverable |
|---|---|---|
| D1, D2, D4 | A9, A10 | Define baryon number, charge-changing channels and physical CP. |
| D3 | D1, D2 | Exhibit a physical transition with `U†BU ≠ B`. |
| D5 → D6 | Common read, D3, D4, C12, C15 | Calculate CP-paired amplitudes → normalize the charge-weighted source with inverse processes. |
| E2, E3 | A12 | Construct the effective metric and stress-energy map. |
| E4 → E5 | E2, E3, A13 | Derive gravitational equations and normalization → control discrete corrections. |
| E6 → E7 | E5, A14 | Derive `a(t)` → determine `H(t)` and `T(t)` for both matter and sky. |
| D7, E8 | E7, B24 | Establish departure from equilibrium; connect the same thermal history to freeze-out. |
| D8 → D9 | D6, D7, C25, C26 | Evolve three-flavour densities → include heavy-state and `ΔL = 2` washout. |
| D10 → D11 → D12 | D9, E8 | Propagate dilution, entropy and freeze-out → establish surviving sign and magnitude → calculate `η_B`. |
| D13 → D14 | D12, C17 | Check the common spectrum and thermal history → prove production and survival. |
| E1 | B4 | Establish the strength bound after the last move. |
| E9, E10 | E5, E7 | Derive gauge-invariant scalar and tensor spectra; calibrate scales, correlations and statistics. |
| E11 | E1, E9, E10 | Derive primordial amplitude, tilt, running and tensor content jointly. |
| E12, E16 | E5, E7 | Justify the transfer equations; determine organized dark-energy scaling and `w(z)`. |
| E13 → E14 | E11, E12, E16, D12, C25 | Compute temperature and polarization spectra → compare with covariance, nuisance uncertainties and cosmic variance. |
| E15 → E17 | E14 | Test against independent CMB and supernova data → assemble the cosmological proof. |

## F · Independent checks and final joins

| Tasks | Requires | Deliverable |
|---|---|---|
| F1, F2, F3 | — | Decide PRICE-FORM-2 at `1e-6`; complete the 2,048-cut census; derive the local speed-turning contact. |
| F4 | F3, B19 | Calculate the next-order closed-set mass. |
| F5, F6 | B24, C15 | Establish one sixteen per baryon; derive the proton-decay rate. |
| F7 | B27, C18, C28, D14, F4, F5, F6 | Check one spectrum across the horizon, particle masses, gauge couplings, dark matter and baryogenesis. |
| F8, F9, F10 | Per result | Prove implementation equivalence; certify numerical and limit errors with replay; audit each [master-chain hypothesis](conformance/unify/END_TO_END.md) against its derivation. |
| F11 → F12 | B16, E17, F1, F2, F7, F8, F9, F10 | Assemble the cell-to-sky theorem → reconcile the [scorecard](STEELMAN.md), [campaigns](CAMPAIGNS.md) and evidence. |

## G · Drive, skip, rent and echo

These nine tasks sit outside the 112 research IDs and add no prerequisite to them. G1–G4 are owed in
[CAMPAIGNS.md](CAMPAIGNS.md) under the number given. G5–G9 are campaign 148. Each run is staked before it is made.

| Task | Campaign | Requires | Deliverable |
|---|---|---|---|
| G1 | 133 | — | Restake three chip reads, each alone on fresh captures: the chip-time ratio at four steps a tick, the echo against the fired share, and the transmitted weight with the rotated control. |
| G2 | 133 | — | Complete the chip-clock reads of amendments 9–12 and run line BUILD in its own protocol. Repeat amendment 14's read ahead of the front with the median as its statistic. |
| G3 | 112 | — | Run a region backward and read what returns against distance from the walls and the number of ticks, with the cost of one disturbance at the turning point. |
| G4 | 104 | — | Put the pump in the kernel's read tier with the rent as a ledger column, and add noise. |
| G5 | 148 | — | Prove in Lean which walkers can meet inside a skip block, with its walls, and that the block is the plain walk on every second cell. |
| G6 | 148, for 44 and 133 | — | Prove in Lean what a contact must do to be F3's turn at every mode, and whether a contact acting only where two things meet can do it. |
| G7 | 148, for 44 and 133 | F3, G6 | Send a tagged thing at mode `k` through partners carrying F3's contact. Compare its frame with the driven frame at mode `k` and read the momentum of both. The present contact is the control. |
| G8 | 148, for 104 | A11, G4 | Read the leak out of the one-body view when partners supply the upkeep, at RENT-CUT-1's pump, turn and read, and compare it with `7.873 %`. |
| G9 | 148, for 112 | — | Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control. |

G6 feeds F3. G7 needs a box longer than one beat's travel, with partners in one region of it.

## Parallel execution rules

- Split independent population jobs across workers. Reuse the same causal cube for compatible targets. Reduce in a fixed order.
- Develop charged and transverse probes separately against one state definition. Share the weak-current basis between quark and lepton calculations, and the expansion history between washout and sky transfer.
- Write Lean statements, reference calculations and planted faults alongside each instrument. Run gates before the corresponding read. Keep the [repository resource limits](CLAUDE.md#building-and-running): one GPU job under the device lock, one long job at a time and one Lean file per check.
- Keep run logs in [conformance](conformance/) and campaign status in [CAMPAIGNS.md](CAMPAIGNS.md). The [archived plans](archive/2026-12-15e/) preserve the earlier graph, tier log, standings and frontier records.
