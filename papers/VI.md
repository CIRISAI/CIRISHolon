# VI. The whole: unified coupling, the first frame and the observable universe

[Part III · Unification and cosmology](README.md) · [Previous: the physical spectrum](V.md)

**Question.** Can the same spectrum and the same rule for counting a complete record account for the cell, the first heat, the matter that survives and the sky we observe?

*How to read.* Results are numbered by section. A mark follows each number: ✓ proved and checked in Lean 4, ◇ computed, ○ open with its test, △ proved on paper and not yet formal, ⚑ ruled by the research lead; a definition with no mark is not formalised. The body names no file and no formal declaration: Appendix F gives each checked result's declarations, module, status and axioms; Appendix C each computation and the records cited; Appendix P the frozen stakes; Appendix D what each result uses. The appendices are generated at the commit their first line names.

## 1. The cell

**Theorem 1.1 (The word's information).** ✓ Start with the sixteen. One word, told apart from the other fifteen, carries $\ln 16=4\ln 2$ nats.
<!-- {#thm:1.1} lean: ClosedGroup.log_card_sixteen -->

Proof: formally verified (F.1).

**Ruling 1.2 (One word counted whole).** ⚑ The step holds one word counted whole: the research lead's ruling of 2026-12-13.
<!-- {#rul:1.2} uses: thm:1.1 -->

**Theorem 1.3 (The step and the cell).** ✓ Under Ruling 1.2 the step width is $2\sqrt{\ln 16}=4\sqrt{\ln 2}$ Planck lengths: the width law, link 17 of the short chain, and the value hold. Three cells span that step, so the cell is $4\sqrt{\ln 2}/3=1.110$ Planck lengths.
<!-- {#thm:1.3} lean: StraightLine.step11_cell_and_two_portions, ClosedGroup.cell_of_sixteen, ForcedThree.frame_spans_three_cells, ClosedGroup.cell_sixteen_third; uses: thm:1.1, rul:1.2; source: archive/2026-12-15f/papers/drafts/9_whole/the_whole.tex -->

*Proof.* A width $l$ holds $l^2/4$ nats, so $l^2/4=4\ln 2$ gives $l=4\sqrt{\ln 2}$; a frame spans three cells. ∎ Formally verified (F.2). The area quantum $4\ln k$, here at $k=16$, is Bekenstein and Mukhanov's (prior-art entry C95). Carry this length and one clock through every conversion below.

## 2. Manuscript order

### 2.1 From the word to the coupling

**Theorem 2.1 (The coupling at the cell).** ✓ Given the ruling that the act writes the step whole, $4\pi/g^2=8\pi$ at the cell follows formally, and it is carried unchanged to $M_*$. RANK-JOIN-1's 1.7307 holds $\sqrt3$ inside the rounding of its three-figure coupling; at the six-figure coupling the factor is 1.7317.
<!-- {#thm:2.1} lean: EndToEnd.force_coupling, GaugeCarryPaid.carry_paid, Paid1.root3_inside_rounding, Paid1.root3_error_asked; source: archive/2026-12-15f/papers/7/three_copies_one_read.tex -->

Proof: formally verified (F.3). The join's own error is campaign 130's.

**Ruling 2.2 (The whole-to-copy factor).** ⚑ The whole-to-copy factor $\sqrt3$ is ruled (2026-12-14).
<!-- {#rul:2.2} uses: thm:2.1 -->

**Identification 2.3 (The share is the unified coupling).** ○ Reading $4\pi/g^2=8\pi$ as $1/\alpha_U$ is an identification, whose test is the conversion to the meeting scale (B21, B22). $1/\alpha_{GUT}=8\pi$ at the unification scale is Pronin and Stepanyantz's value (C68). A unified coupling that does not run above the meeting is the finite-unification condition of Kapetanakis, Mondragon and Zoupanos (C69). Match that act to the physical gauge normalization from V, including the light-theory loop, scheme conversion, thresholds and running.
<!-- {#id:2.3} uses: thm:2.1; test: B21, B22, the conversion to the meeting scale -->

### 2.2 One heavy spectrum

Join the wall, proton protection, symmetry breaking and partner spectrum. Require a common $\tan\beta$ for the join and third family. Use that same spectrum for the Higgs, neutrino scale and reaction rates.

### 2.3 The first frame and the excess

**Theorem 2.4 (The CPT order).** ✓ The walk's CPT map turns travel-then-read into read-then-travel, link 9 of the short chain.
<!-- {#thm:2.4} lean: WalkCPT.antiparticle_frame_walk; source: archive/2026-12-15f/papers/6/read_order.tex -->

Proof: formally verified (F.4).

**Identification 2.5 (Read first is antimatter).** ○ That the reversed frame is antimatter is proved and identified: the order reversal is Theorem 2.4, and the reading is antimatter as matter run backward in time, the order of the read being the direction of time (Stueckelberg 1941, Feynman 1949, a convergent finding). Its test is the CPT witness on the interacting walk (A12).
<!-- {#id:2.5} uses: thm:2.4; test: A12 -->

**Ruling 2.6 (The first fill).** ⚑ Carry the order into the first-fill calculation, whose fill $1,2/3,1/3$ rests on the ruled occupation (holonomics on occupation, ruled 2026-12-14).
<!-- {#rul:2.6} lean: EndToEnd.fill_ruled -->

Construct physical baryon number, show which channels change it, and compute the CP-paired charge-weighted source, inverse reactions, three-flavour washout, freeze-out and entropy conversion. Compare the surviving baryon-to-photon ratio with $6.1\times10^{-10}$.

### 2.4 The dark sector and the horizon

**Theorem 2.7 (A closed set's mass at first order).** ✓ A closed set's mass is derived from its contacts at first order: when every share is zero, sixteen words cost $16/3$ of three.
<!-- {#thm:2.7} lean: WordCost.sixteen_over_three -->

Proof: formally verified (F.6). Distinguish the first-order mass ratio from II's exact squared-charge identity. Check one sixteen per baryon. Relate the horizon count to dark energy and test the absolute neutrino scale against V's neutral spectrum.

### 2.5 From ripples to observations

Derive the effective metric, stress response, expansion and temperature history. Use the same thermal history as the washout calculation. Propagate scalar and tensor perturbations to temperature and polarization spectra, then test the joint prediction against independent observations with covariance and cosmic variance.

## 3. Which results depend on the spectrum?

Given the ruling that the step holds one word counted whole, the word count fixes a length (Theorem 1.3), with no pole calculation. To use it as a physical scale, carry the same units and normalized currents from V through three comparisons.

| Comparison | Shared quantity | What would break the connection |
|---|---|---|
| Unified coupling and masses | One partner spectrum and one $\tan\beta$ | The thresholds needed for the three couplings disagree with the third-family or Higgs calculation. |
| First fill and surviving excess | One charge-changing evolution and temperature history | The physical update conserves baryon number, or the surviving excess has the wrong sign or size. |
| Horizon and sky | One expansion history and neutral mass scale | The horizon solution fails the independent CMB and supernova comparison in the same units (campaign 141). On record, the frame's background as one point fits the survey's 13 distances at $p=0.153$ (Computation C.4). |

Keep a horizon-loop value separate from an independent measurement of a pole. M5 joins the calculations when B18 to B27, C1 to C28, D1 to D14, E1 to E17, F1, F2, F4 to F7, F11 and F12 of the plan use the same physical quantities.

## 4. Quantitative ledger

| Result | Regime and test |
|---|---|
| **Computation C.1 (WORD-COST-4).** ◇ $16/3$ | First-order closed-set mass ratio, derived when every share is zero (Theorem 2.7). WORD-COST-4, sealed before its run, reads the law $R_4=(16/3)(1-\rho_{\rm all})/(1-\rho_{ud})$ and gives 5.2613 at contact rate half the read's turn, $z=-1.58$ against the measured $5.364\pm0.065$. The next order, 0.072 under the count, is campaigns 139 and 44's. <!-- {#comp:C.1} run: conformance/unify/WORD_COST4_RESULTS.md; uses: thm:2.7 --> |
| **Theorem 4.1 (The neutrino rule).** ✓ 2.24, 8.96, 50.17 meV | The rule's values $1$, $4$, $12+6\sqrt3$ (proved; link 16 of the short chain), at a lightest mass of 2.2404 meV, which the link $m_1=\rho_\Lambda^{1/4}$ sets to the measured dark-energy scale (C21, campaign 118); sum 61.37 meV. The form $m_1^4=3/(8\pi N^2)$, with N the horizon in cells, is proved on the record's definition; test the link. <!-- {#thm:4.1} lean: Locks.rule_lightest, Locks.rule_second, Locks.rule_third, Paid1.m1_fourth --> |
| **Identification 4.2 (The rule is the neutrino masses).** ○ | That these are the neutrinos' masses is proved and identified: the values are Theorem 4.1, and the reading is tested by the rule's rows on the beat and the link (campaign 118). The coincidence and the scaling are Fardon, Nelson and Weiner's (C19). <!-- {#id:4.2} uses: thm:4.1; test: campaign 118, the rows on the beat and the link --> |
| **Computation C.2 (FILL-WRITE-1).** ◇ 0.99832 | FILL-WRITE-1 fraction of the filled-start excess retained. The final abundance requires the physical reaction and washout calculation. <!-- {#comp:C.2} run: conformance/omega/FILL_WRITE1_RESULTS.md; uses: rul:2.6 --> |
| **Computation C.3 (FIRST-HEAT-3).** ◇ $r=4.8\times10^{-73}$, 0.70 K | FIRST-HEAT-3 tensor ratio and thermal gravitons in the first-frame regime. <!-- {#comp:C.3} run: conformance/omega/FIRST_HEAT3_CELL_RESULTS.md; stake: conformance/omega/FIRST_HEAT3_STAKE.md --> |
| **Theorem 4.3 (The tilt).** ✓ $n_s=0.9688$ | Whole-write tilt at W-SHARP's centroid $\mu=1.6255$ on the count $N=62.41$, inside the measured $0.9649\pm0.0042$. Within that band the bare form allows $N+\mu$ from 50.9 to 64.7, and the record's 64.02 to 64.05 lies inside it. The $1-2/N$ class is Mukhanov and Chibisov's, Starobinsky's and Roest's (C63). Test what holds the read's strength at the one-price strength from the last move on, at one bit a beat on one reader kept across the beat (E1; campaigns 117, 44, 133), and the full transfer to the sky. <!-- {#thm:4.3} lean: RipplesTilt.window_ns, Paid1.tilt_band_iff, Paid1.pivot_in_band --> |
| **Prediction 4.4 (Dark energy).** ○ $w=-1$ | Horizon-count law for the fixed component. Test the organized component's scaling independently (campaign 142). Dark energy set by the horizon with no new field is Van Waerbeke and Zhitnitsky's as well as ours (C61). <!-- {#pred:4.4} test: campaign 142, and an evolving w at 5 sigma in two independent combinations of data --> |
| **Computation C.4 (COSMO-POINT-1).** ◇ $p=0.153$ | The frame's background as one point fits the survey's 13 distances. <!-- {#comp:C.4} run: conformance/unify/COSMO_POINT1_RESULTS.md --> |

**Decision.** Close the paper with one table linking every conversion, state and observable back to the same microscopic rule. Give the joint prediction and its independent tests. The scorecard counts explanatory reach row by row: a row derived, or proved and identified, counts 1, and partly counts 1/2.

**Sources.** The archived papers 6 (first heat and matter excess) and 7 (matching) and the whole draft; listed with their digests in Appendix C. Prior art: the area quantum $4\ln k$, Bekenstein and Mukhanov (C95); $1/\alpha_{GUT}=8\pi$ at the unification scale, Pronin and Stepanyantz (C68), and no running above the meeting, Kapetanakis, Mondragon and Zoupanos (C69); $m_\nu\sim\rho_\Lambda^{1/4}$, Fardon, Nelson and Weiner (C19); dark energy set by the horizon, Van Waerbeke and Zhitnitsky (C61); $n_s=1-2/N$, Mukhanov and Chibisov, Starobinsky and Roest (C63); an excess with no CP phase in the decays, Cohen and Kaplan, and Bertolami, Colladay, Kostelecky and Potting (C16b); leptogenesis, Fukugita and Yanagida.

## Appendix F. Formal verification

*Appendices F, C, P and D are generated at repository commit `001d459fcadb`, the archived snapshot this paper cites. They are pasted unedited.*

Each row is a result of the body checked in Lean 4. Status is read from the tree: proved means the declaration stands with no `sorry` in its code and its module is in the root import list that CI builds. Axioms are those the audit `lean/Audit/AxiomAudit.lean` pins by name, those a printed table records, or the audit's namespace sweep (CIRISHolon), which fails the build on any axiom outside `propext`, `Classical.choice` and `Quot.sound`.

| | result | statement | Lean declaration | module | status | axioms |
|---|---|---|---|---|---|---|
| F.1 | Theorem 1.1 | The word's information | `ClosedGroup.log_card_sixteen` | `CIRISHolon.ClosedGroup` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.2 | Theorem 1.3 | The step and the cell | `StraightLine.step11_cell_and_two_portions` | `CIRISHolon.StraightLine` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ClosedGroup.cell_of_sixteen` | `CIRISHolon.ClosedGroup` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ForcedThree.frame_spans_three_cells` | `CIRISHolon.ForcedThree` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `ClosedGroup.cell_sixteen_third` | `CIRISHolon.ClosedGroup` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.3 | Theorem 2.1 | The coupling at the cell | `EndToEnd.force_coupling` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `GaugeCarryPaid.carry_paid` | `CIRISHolon.GaugeCarryPaid` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid1.root3_inside_rounding` | `CIRISHolon.Paid1` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid1.root3_error_asked` | `CIRISHolon.Paid1` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.4 | Theorem 2.4 | The CPT order | `WalkCPT.antiparticle_frame_walk` | `CIRISHolon.WalkCPT` | proved, no sorry | propext, Classical.choice, Quot.sound (printed, LEAN_NAMES.tsv) |
| F.5 | Ruling 2.6 | The first fill | `EndToEnd.fill_ruled` | `CIRISHolon.EndToEnd` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.6 | Theorem 2.7 | A closed set's mass at first order | `WordCost.sixteen_over_three` | `CIRISHolon.WordCost` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.7 | Theorem 4.1 | The neutrino rule | `Locks.rule_lightest` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_second` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Locks.rule_third` | `CIRISHolon.Locks` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid1.m1_fourth` | `CIRISHolon.Paid1` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
| F.8 | Theorem 4.3 | The tilt | `RipplesTilt.window_ns` | `CIRISHolon.RipplesTilt` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid1.tilt_band_iff` | `CIRISHolon.Paid1` | proved, no sorry | at most the standard three (the audit's namespace sweep) |
|  |  |  | `Paid1.pivot_in_band` | `CIRISHolon.Paid1` | proved, no sorry | at most the standard three (the audit's namespace sweep) |

8 results, 19 declarations; 8 proved, 0 owed.

## Appendix C. Computations

Each row is a computation of the body: the registration it was run under (Appendix P), the commit at which the registration was frozen, and the results file with its SHA-256 (first 12 hex digits). Every row is reproduced from the repository at the archived snapshot (commit `001d459fcadb`): the results file names its instrument, its inputs and its logs, and the commands below are the ones the results files name, with their paths as the results file writes them (from its own directory, or from the place it names).

| result | registration | frozen at | results (sha-256) |
|---|---|---|---|
| Computation C.1 (WORD-COST-4) | `conformance/unify/WORD_COST4_STAKE.md` | `7ebef86a` | `conformance/unify/WORD_COST4_RESULTS.md` (`fea3f71c312d`) |
| Computation C.2 (FILL-WRITE-1) | `conformance/omega/FILL_WRITE1_STAKE.md` | `ef0d5dbf` | `conformance/omega/FILL_WRITE1_RESULTS.md` (`a51512defabd`) |
| Computation C.3 (FIRST-HEAT-3) | none named | none recorded | `conformance/omega/FIRST_HEAT3_CELL_RESULTS.md` (`052a9b774465`) |
| Computation C.4 (COSMO-POINT-1) | `conformance/unify/COSMO_POINT1_STAKE.md` | `85f375c5` | `conformance/unify/COSMO_POINT1_RESULTS.md` (`1bbcc24ed0a6`) |

Commands the results files name:

- Computation C.1, `conformance/unify/WORD_COST4_RESULTS.md`: `node engine/kernel/wordcost4.mjs`
- Computation C.2, `conformance/omega/FILL_WRITE1_RESULTS.md`: `node gate_w/fw1.mjs`
- Computation C.4, `conformance/unify/COSMO_POINT1_RESULTS.md`: `node cosmo_point1_runs/host.mjs`

Records the results are read from that are neither a run nor a registration, with their SHA-256 at the snapshot:

| result | record (sha-256) |
|---|---|
| Theorem 1.3 (The step and the cell) | `archive/2026-12-15f/papers/drafts/9_whole/the_whole.tex` (`4da27e7e5e62`) |
| Theorem 2.1 (The coupling at the cell) | `archive/2026-12-15f/papers/7/three_copies_one_read.tex` (`e5e7813a9c7e`) |
| Theorem 2.4 (The CPT order) | `archive/2026-12-15f/papers/6/read_order.tex` (`e38157d1dd3a`) |

## Appendix P. Preregistration

Each registration the paper cites, with the date and commit at which it was frozen, and whether a results file reads it. A registration is a file written and committed alone, then frozen, before its run or its measurement. A sealed registration is listed by its question only; it is not opened.

| registration | question | frozen | commit | read |
|---|---|---|---|---|
| `conformance/omega/FILL_WRITE1_STAKE.md` | FILL-WRITE-1: the first frame's write of the heaviest state, walked on lane W, against FIRST-FILL-1's bar and the arithmetic's 0.998384 | 2026-12-14 | `ef0d5dbf` | read (`FILL_WRITE1_RESULTS.md`) |
| `conformance/omega/FIRST_HEAT3_STAKE.md` | FIRST-HEAT-3 stake: the walk's earliest epoch, its gravitational waves, and the first frame as the start | 2026-12-07 | `9889dcef` | read (`FIRST_HEAT3_A2_RESULTS.md`, `FIRST_HEAT3_B3_RESULTS.md`, `FIRST_HEAT3_CELL_RESULTS.md`) |
| `conformance/unify/COSMO_POINT1_STAKE.md` | Does the frame's background universe, as one point, fit a survey's distances? | 2026-12-09 | `85f375c5` | read (`COSMO_POINT1_RESULTS.md`) |
| `conformance/unify/WORD_COST4_STAKE.md` | WORD-COST-4 stake: the upkeep of a closed set whose words are each held over their corner's part of the zone | 2026-12-11 | `7ebef86a` | read (`WORD_COST4_RESULTS.md`) |

4 registrations: 4 frozen, 4 read, 0 frozen and unread, 0 sealed.

## Appendix D. Dependencies

For each result, the results of this paper it uses: stated in its marker, named in the code of its Lean declarations (Lean), named on its registration's witness line (witness), or reached through the evidence graph, a record grounding on it resting on a record grounding on the other (graph).

| result | uses |
|---|---|
| Theorem 1.1 (The word's information) | none |
| Ruling 1.2 (One word counted whole) | Theorem 1.1 (stated) |
| Theorem 1.3 (The step and the cell) | Theorem 1.1 (stated); Ruling 1.2 (stated) |
| Theorem 2.1 (The coupling at the cell) | none |
| Ruling 2.2 (The whole-to-copy factor) | Theorem 2.1 (stated) |
| Identification 2.3 (The share is the unified coupling) | Theorem 2.1 (stated) |
| Theorem 2.4 (The CPT order) | none |
| Identification 2.5 (Read first is antimatter) | Theorem 2.4 (stated) |
| Ruling 2.6 (The first fill) | none |
| Theorem 2.7 (A closed set's mass at first order) | none |
| Computation C.1 (WORD-COST-4) | Theorem 2.7 (stated) |
| Theorem 4.1 (The neutrino rule) | none |
| Identification 4.2 (The rule is the neutrino masses) | Theorem 4.1 (stated) |
| Computation C.2 (FILL-WRITE-1) | Ruling 2.6 (stated) |
| Computation C.3 (FIRST-HEAT-3) | none |
| Theorem 4.3 (The tilt) | none |
| Prediction 4.4 (Dark energy) | none |
| Computation C.4 (COSMO-POINT-1) | Theorem 1.3 (witness) |
