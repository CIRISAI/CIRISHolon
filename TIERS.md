# The tier ladder

This file is the ladder of tiers as the evidence draws it: what each tier carries, what it
drops and at what price, what it owes upward, and what is still owed. Every row cites the
record it rests on. Record names without a directory (for example `GF1_RESULTS.md`) are files
under `conformance/`; the common directories are `conformance/water_observatory/`,
`conformance/crystal/`, `conformance/replace1/`, `conformance/qasm/` and `conformance/rank/`.
Older material that this file no longer carries (the exact-ring tower, the arithmetic-regime
laws, what quizx is for per tier, the four-physics table, the tuning and grain modules) is
kept whole in `archive/2026-12-02/TIERS_ARCHIVE_2026-09-26.md`.

Statuses used below:

- **MEASURED**: a record is cited.
- **IN THE ENGINE**: a gate in continuous integration (CI) reproduces it.
- **DECLARED**: an input, not derived.
- **WAGER**: a chosen position with a kill (the observation that would refute it).
- **NOT A TIER**: closed, but the tier above does not carry it.

CONVERGENT FINDING, HIT and NEW are defined in `STANCE.md` ("Three words"), which also
holds the ledger. A convergent finding is the instrument arriving at another programme's
result, credited by name; it never changes a status above.

## 0. What a tier is

**A tier is a closed view of the tier below that its consumer carries** (`OBJECT.md`, "One
question"). A *view* is a lossy reading of a state. *Closed* means the view predicts its own
next state within a stated budget (the commuting square, `Closed` in
`lean/CIRISHolon/Object.lean`). *Carried* means the consumer of the view, the thing that reads
it, loses more than the budget when the view is taken away. In the physical tower the consumer
is the law of the tier above, usually a conservation law; a conservation law is one kind of
consumer, not the only kind. In Lean both halves are one predicate, `Factors`, and `Carried`
is defined from it.

**Carried is decided by a gate, and the gate reads a price.** The removability gate
(`holon-closure::removable`, with ordered admission; `conformance/replace1/REPLACE1_RESULTS.md`)
reads the held-out prediction the target loses when a candidate leaves the dictionary of
views, and issues a price certificate: the increment, a re-paired null, and a jackknife
standard error. It does not remove anything from the running system. Every row below marked
carried or not carried is therefore a *price* unless it says otherwise. No realised cost (the
effect of an actual intervention) has been taken on the physical tower. On the one carrier
where both were taken, a language model, price and realised cost parted in both directions
(`LESSONS.md` rule 18). A band proposed as a tier passes the gate first.

**A tier's objectivity has a measure, its window**: the range of budgets over which its
carried set does not change (`conformance/replace1/OBJECTIVE1_RESULTS.md`). The window's edges
are the price of the most expensive dropped sector and the price of the cheapest carried one.
A wide window is a fact about the substrate; a narrow or empty one puts the observer's budget
into what the tier is.

**A tier has two portions.** The *static* portion is the conserved core the consumer carries.
The *organised* portion is what is closed, priced and small: the closed sectors of §1 that
the tier above does not carry, and, on the current understanding (`STANCE.md`), the record
the conserved core keeps of itself. The split is the measured thing. What this reading still owes
is a size of the organised portion that it forces before the size is read.

**What is shared across tiers is the procedure, not the law.** Each tier's law is forced by
its closed view (`closure_determines_dynamics`) and is different on every tier. What repeats
is: search for closed views, select by the consumer, price what is dropped, compose. The
remainder owed upward, counted once, is called the "+1".

## 1. The physical tower

In this table `M₂` is the stabilizer 2-Rényi entropy (a measure of magic, the resource a
stabilizer simulation cannot carry), `c(x)` is its density per site at lattice coupling `x`,
`N` is the number of sites, `D` is the closure defect of a chart, and FCI is full
configuration interaction.

| tier | carried (the object) | dropped sectors, at a measured price | the remainder owed upward | window | status |
|---|---|---|---|---|---|
| **the fold below the atom** (gauge vacuum, hadron) | colour-singlet closure on Gauss's law; the vacuum's conserved charges | none priced | the magic density `c(x)·N`, extensive at every coupling; a ten-site box's price `2^{M₂} ≤ 16` (`GF1_RESULTS.md`; a CONVERGENT FINDING on PRB 111 L081102, credited after the read) | not measured | MEASURED on 1+1D only; SCHWINGER-3 `M_V/g = 0.553116`, `2.0 %` from the continuum; GF0 SCHWINGER-4: the residual between screened static pairs decays at the banked meson mass to 0.6% (`SCHWINGER4_RESULTS.md`), Fold II's first measurement below the atom, 1+1D only; GF2 (the hadron box) GATED. MEASURED, blind (VACUUM-GAP-1, frozen then read once): with the lattice chain's hidden mass `1/(8√x)` included (Dempsey, Klebanov, Pufu and Zan) the "massless" chain's gap excess over `1/√π` is the mass-perturbation response to it, no fitted parameter: at `x = 7` the `μ = 0` chain sits above the `μ = −¼` chain by `0.084130` against `0.0845734` (bar `±0.0025`), and the `μ = −¼` chain's gap sits on `1/√π` to `0.19 %` (`x = 7`) and `0.10 %` (`x = 12.25`); four stakes met, a HIT and a convergent finding on their shift and formula (`conformance/crystal/VACUUM_GAP1_RESULTS.md`), 1+1D open chain only |
| **nucleus** | `Z`, `N` (proton and neutron number) and the mass number, counted from the hadron's closed sets (S3c, `engine/kernel/S3C_RESULTS.md`); one word of a nucleon turned by the weak force (S3w, `engine/kernel/S3W_RESULTS.md`); spin and charge radius, declared inputs | none | the binding: the declared masses stand within `0.78%` of the count, and no record gives the force between nucleons; the ratio of a nucleon's two weak strengths, `31%` over the measured one by the count | none | The count and the weak turn are IN THE KERNEL, each equal to its referee by bits; the binding, the spin and the radius are DECLARED. The engine's nuclear binding readout (`conformance/nuclear/nuc0.py`, `engine/crates/holon-render/src/nucleus.rs`) is a semi-empirical mass formula with an ad hoc shell term: a proxy, not a measurement, and no shell structure is derived |
| **atom → chemistry** | exact FCI cores; the derived force law (charges, walls, contacts, charge transfer as a table) | the higher many-body terms, priced at the seam | the seam: three-body dispersion harvested to `10⁻¹²` (`EMBED2_RESULTS.md`); charge transfer, the sixth channel (`CT1_RESULTS.md` to `CT3_RESULTS.md`); the bare many-body ladder does NOT terminate (24/24 over bound) | not measured | MEASURED; derived, not fitted; `2.10` mHa RMS against the exact answer of its own minimal-basis Hamiltonian, in sample on the sixty-five geometries it was built from, which is not an accuracy claim; MB-pol stands `7.06` mHa from that same answer (`COMPARE0_RESULTS.md`); behind the fitted state of the art, by design. IN THE KERNEL, in the declared basis STO-3G: the exact solve of a molecule of S3's nuclei with ten orbitals or fewer (`engine/kernel/S4E_RESULTS.md`) and of two waters at once (`engine/kernel/S4P_RESULTS.md`), and a law between two waters within `0.27` kJ/mol of that solve at pairs its own walk visits (`engine/kernel/S5Y_RESULTS.md`). In aug-cc-pVDZ to aug-cc-pVQZ, declared: one, two and three waters by CCSD(T) and to a declared limit of their space (`engine/kernel/S4B_RESULTS.md`, `engine/kernel/S4L_RESULTS.md`, `engine/kernel/S4W_RESULTS.md`, `engine/kernel/S4N_RESULTS.md`, `engine/kernel/S4H_RESULTS.md`), what a neighbour pulls on a molecule's arms (`engine/kernel/S4R_RESULTS.md`), and two laws of the whole liquid on those solves (`engine/kernel/S5U_RESULTS.md`, `engine/kernel/S5S_RESULTS.md`). Under the second, law 7, the liquid at `300` K and one atmosphere stands at `1.012 ± 0.001` g/cm³ with classical nuclei and at `0.992 ± 0.001` with their motion counted, beside `0.997` in real water; each difference and the wire that closes it stand in `engine/kernel/DELTAS.md` |
| **molecule** | the rigid unit: six degrees of freedom (mass, momentum, orientation) | the three vibrations: MORE closed than the object (purity `1.00`, cross-block `0.009`) and dropped, `+0.325 ± 0.099 kT` per water at the handoff (`replace0/README.md`) | none the fluid needs at these cadences | not measured | MEASURED on three all-atom walks (`MOLSEARCH1_RESULTS.md`); certified strict on the 12-atom scene (893.8 fs against 834, 0/111 controls; `CENSUS_RESULTS.md`) |
| **fluid element** | the conserved densities with fluxes on the FACES: density in cells, momentum on the faces within `0.25 Å` (the staggered chart) | the structural block `(q, s2)` at `≤ 0.003`; the count block, a second chart of the density mode and so redundant with the carried density, also at `≤ 0.003`; the collective order parameter at `≤ 0` (`ORDER1_RESULTS.md`); the hydrogen-bond count at exactly `0` | the leak the cell chart cannot carry at one molecular diameter, carried by the faces: `D = 0.180 ± 0.058` on the graded 36-cycle average against the cell chart's `0.31` | **`(0.0033, 0.039)`**, one decade | IN THE ENGINE (`REPLACE1_RESULTS.md`: `holon-lens::staggered`, the gate reproducing every banked number); driven shear rent `η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read |
| **continuum / the cube** | the hydrodynamic fields | none | textbook; the viscosity as the driven mode's rent | none | MEASURED once (`RESPONSE1_RESULTS.md`, R3); the cube's dynamics FENCED |

**Not tiers: closed sectors the tier above does not carry.** These are the organised portion
of the tiers they sit in.

| sector | closed? | carried? | where it lives | record |
|---|---|---|---|---|
| the hydrogen-bond network | yes, on stake S2: the bond and velocity cross-block is at most `0.007` against a bar of `< 0.2`; on stake S1 the count's own `σ` of `0.30–0.46` at 100 fs is UNDER the bar of `0.5` ("between" on all three walks); memory `~350` fs; 3.375 bonds per molecule, spanning cluster `1.0` | **no**: increment to the momentum law exactly `0` on three walks | an uncarried sector of the molecular tier, for the dynamics the fluid needs at 293 K | `TSCAN_HBOND_SEARCH_RESULTS.md`, `LIQUID2_RESULTS.md` |
| the collective order parameter (tetrahedral order at the box's longest wavelength) | yes: `σ₁ = 0.29–0.36` at 1 ps, outside the hydrodynamic span | **no**: increments `≤ 0` into density and current | an uncarried sector; its per-molecule form carries `+0.03` of single-molecule mobility, never reaching the fields | `ORDER1_RESULTS.md` §6, `SLOW1_RESULTS.md` |
| the learned slow shell-geometry coordinate (a VAMPnet's) | yes, slower than tetrahedral order (`0.50` against `0.33`) | a sliver, `+0.013` beyond tetrahedral order, under the bar | an uncarried sector | `SLOW2_RESULTS.md` |

**"Not carried" is relative to the consumers tested**: the momentum law at 50 fs, the
collective density and current at the box's longest wavelength, and mobility at 5 ps, on the
rigid operator at 293 K. The network may be the carried sector for targets nobody has pointed
the gate at: the dielectric response, and above all freezing. Until a target is named and the
gate is run on it, it is not a rung. Freezing has not been measured: no equilibrated
crystallisation run on a validated carrier exists (§6).

**The ladder is six tiers**: continuum, fluid element, molecule, atom, nucleus, the fold. The
hydrogen-bond network is a closed sector, not a level, and every number measured on it stands
as a reading of a sector.

**Toy cells beyond 1+1D, which do not move the fold row.** Three small exact-diagonalisation
cells exist and are checks of machinery only. `conformance/gauge2d/gauge2d_plaquette.py` is a
nine-spin open transverse-field Ising lattice with boundary longitudinal fields; it shows no
area law and no volume scaling. `conformance/gauge3d/gauge3d_z2_cube.py` is a two-cube `Z₂`
cell (nine independent plaquettes, dimension 512) with a finite-size gap dip
`17.863 → 2.314 → 6.773`; it has no volume scaling and is not evidence of a 3+1D transition.
`conformance/gauge3d/gauge_su2_plaquette.py` is a two-plaquette SU(2) ladder (dimension 42
pure gauge, 95 with fundamental pairs) with a truncation-converged gap `2.10472`; its `8/3`
ratio at zero magnetic coupling is an input algebra check, not a dynamical measurement. Full
3+1D SU(3) remains gated behind GF2. Baryon-number rungs on the 1+1D model
(`conformance/crystal/baryo0/`) are not part of the ladder: the domain-wall rungs at four
sites are not established, and nothing here rests on the smaller ones.

## 1.5 The coordination phase map

Three regimes of `Factors` and `Carried` are proved in `lean/CIRISHolon/Object.lean`. Write
`w` for the baseline view the consumer already has, `s` for a candidate sector, and `q` for
the consumer's target.

- **Phase I, conservation-closed** (`phase_I_not_carried_of_factors`): when `w` already
  factors `q`, no additional sector `s` is carried, even if `s` is closed on its own.
- **Phase II, a within-system core** (`phase_II_within_system_core`): when a family of
  internal consumers all factor through one shared bottleneck and `(w, s*)` factors that
  bottleneck, `s*` is carried by every internal consumer that `w` fails to close.
- **Phase III, the cross-system symmetry wall** (`phase_III_symmetry_transfers_carried`,
  `phase_III_consumer_blind_impossibility`): across an interface whose symmetry preserves
  `w` and swaps two candidate sectors, which one is carried cannot be chosen without the
  downstream consumer.

These theorems are a formal taxonomy. Placing a physical rung in a phase is a re-description
of that rung's own record, not a proof that physics obeys the taxonomy.

| rung | phase, as a reading | what the reading rests on |
|---|---|---|
| vacuum / hadron | I | the Gauss's-law conserved core; the magic density priced upward (`GF1_RESULTS.md`, 1+1D) |
| nucleus | I | declared conserved charges; nothing measured |
| atom → chemistry | II | exact FCI core plus the priced many-body seam (`EMBED2_RESULTS.md`, `COMPARE0_RESULTS.md`) |
| equilibrium fluid | I | density and momentum close the target; the hydrogen-bond network's increment is exactly `0` (`REPLACE1_RESULTS.md`) |
| reasoning carrier | II | the conscience sector, a non-conserved carried sector, level-relative (§3) |
| the QVM dispatch | I / II / III by view | tableau (`0.15–0.48 ms`), Pauli propagation (`n = 48..64` in `0.26–0.33 ms`), price-gated MPS, sum and dense (§2) |
| cosmic web / dark sector | none | a WAGER (§4) |

On the current understanding (`STANCE.md`, "The current understanding", statements 2 and 3)
every physical tier read so far is Phase I with a short record: the conserved quantities
together with their own recent history or spatial slope. That is the project's reading,
supported by a review that is a note and not on the main branch. The atom row's seam is read
above as Phase II, and whether it is such a record has not been examined. The one candidate
beyond Phase I with a record is a model where a reader's rate matters, flavoured
leptogenesis (not on the main branch).

No driven or cross-system instance of Phase II or Phase III is established by measurement.
The two campaigns that were aimed at them, ACD-1 (a driven Gray–Scott system) and ACD-2
(solar wind to Earth on NASA OMNI-2 data), are EXPLORATORY only
(`conformance/acd/ACD1_RESULTS.md`, `conformance/acd/ACD2_RESULTS.md`). A synthetic run, `conformance/acd/acd3_lorenz96_blind.py`
(two-scale Lorenz-96), recovers a coupling term written into its own equations; it is a
known-answer plant, not a blind test and not an empirical domain.

## 2. The computational ladder (the QVM): views, not levels

These are not tiers of matter. They are the dictionary of views the dispatch searches, each a
closed view of the circuits it can carry exactly, with a price for the rest. The QVM is the
engine's quantum virtual machine; MPS is a matrix-product state; `n` is the qubit count.

| view | closed on | the +1 (what it cannot carry) and its price | status |
|---|---|---|---|
| classical bit-planes | permutation and diagonal circuits | everything else, refused by name | BANKED |
| stabilizer tableau | Clifford motions (`tableau_closed_under_hadamard`) | the T-gates in the light cone, `expected_branches(t_eff)`, exact and printed before the run | BANKED. Parity with single-threaded stim on one core for SINGLE-SHOT tableau simulation at `d = 221` (`31.08` s on one shard against `35.78` s, `conformance/bigqvm/MESH_CLIFFORD_RESULTS.md`); there is no many-shot sampler and GPU tableau baselines are not met. The column-sharded cut is correct and does not pay; the transpose re-aim reads `0.41 ×` on a load-refused table |
| stabilizer-rank sum | Clifford+T via Magic5FromCat (Kissinger, van de Wetering, Vilmart; credited) | a certified remainder `R_k ≤ ε`; 450 of 450 runs | IN THE ENGINE (`QVM_ACUITY1_RESULTS.md`); on the GPU bit-identical at `0.022–0.025 ×` the CPU mesh (`QVM_GPUFOLD1_RESULTS.md`) |
| certified MPS | low-entanglement circuits | the discarded weight `Σ√w`, a true 2-norm bound | BUILT for ACUITY-2 |
| dense | `n ≤ 24` | none | referee |
| **certified Pauli propagation** (`engine/crates/holon/src/pauli_prop.rs`) | Heisenberg bitmask evolution, `n ≤ 64`, no dependencies | a rigorous `L₁` pruning remainder `ε_P` | BUILT and MEASURED (`QVM_XCHECK2_RESULTS.md`: `0/20` dense violations, `30/30` three-way with `0` violations at `n = 21..30`, `15/15` at `n = 36, 40, 48` in milliseconds with `ε_P ≤ 0.1`) |
| **the dispatch** | picks the view without a label | 77 of 80 within `2 ×` of the hand-picked method, certificate 80/80 (`QVM_ACUITY2_RESULTS.md`); at `n ≤ 20` the search costs more than the run it selects (`0.7–8` ms to pick runs of `40 µs–2 ms`); price-gated probing with reuse of the closing run cuts the Clifford search `29.4 ×` (`26.0 ×` total) and MPS total `1.55 ×` | MEASURED. CONVERGENT FINDING, credited after the read: the procedure applied to circuits arrives at adaptive multi-backend dispatch, established by García (arXiv:2607.27075) and de Colnet et al. (arXiv:2605.29944); not claimed as new |
| **cross-view check, `n > 20`** | independent sum, MPS and Pauli-propagation runs where no dense referee exists | `\|a_A − a_B\| ≤ ε_A + ε_B + 10⁻¹²`. It certifies single-view kernels and certificates, not a shared front end: a planted shared-parser fault was caught `0/20` by the cross-check and `3/20` by the dense referee | MEASURED (`QVM_XCHECK1_RESULTS.md`: `60/60` closed, `41/60` with real truncation, `0/60` violations, planted single-view faults caught `20/20`; three-way in `QVM_XCHECK2_RESULTS.md`) |
| **exact stabilizer fidelity** | exact integer transforms over all stabilizer states, no floating point | an exact rational `F_stab(ψ)` | MEASURED (`STABFID1_RESULTS.md`, `STABFID2_RESULTS.md`: CPU `n = 1..5` in `0.19 s`; one RTX 4090 `n = 6` in `3.0 ms`, `n = 7` in `0.957 s`, exact `81/256`, a planted GPU fault convicted). For REAL flat-amplitude states the exact reduction reaches `n = 8` (`81/256`), `n = 9` (`729/4096`) and `n = 10` (`1/4`) (`STABFID3_RESULTS.md` for `n = 8`; `n = 9`, `|CCZ>^{⊗3}`, `F = 729/4096 = (9/16)^3`, certified witness, branch B9-2, and `n = 10`, `|K_5^(3)>^{⊗2}`, `F = 1/4 = (1/2)^2`, multiplicative, certified `k = 8` witness, branch B10-3, are banked in `STABFID45_PREREG.md` + `STABFID45_AMENDMENT_1.md` + `STABFID45_AMENDMENT_2.md`, `STABFID45_RESULTS.md` and the Rust verifier of record `STABFID45_RUST_RESULTS.md` (`engine/crates/holon/src/stabfid.rs`, agreeing with the first Python run on every gate); the single copy is `F(K_5^(3)) = 1/2` by two exhaustive methods, `25/64` being only its full-support `k = 5` sector value; the planted GPU fault is convicted at `n = 6, 9, 10`; at `n = 10` the quotient check and the `k = 7` Cauchy-Schwarz check are sampled, not exhaustive, the upper bound resting also on the alignment route (`K_5^(3)` ALIGNED)) |
| **stabilizer alignment** | exact 128-bit integer arithmetic over all stabilizer projectors (`conformance/rank/stab_align_exact.cpp`, `STAB_ALIGN_PREREG.md`) | none: a computer-assisted proof | PROVED BY EXACT COMPUTATION: every real 4-qubit Boolean phase state, and every real cubic (CCZ-type) phase state on at most 6 qubits, is stabilizer-aligned; by the theorem of Bravyi et al. (arXiv:1808.00128) stabilizer fidelity is then multiplicative over tensor products of these states. Checked independently by dense matrices at `n ≤ 4` and by a second verifier at `n = 4, 5`. The 7-qubit cubic orbits are not done |
| the stabilizer rank of `\|H⟩^⊗7` | none | an open cell, `8 ≤ χ ≤ 9` (`χ` the rank; `QVM_RANK1_RESULTS.md` read `6 ≤ χ ≤ 9` in September) since the lower bound `χ ≥ 8` in `unitaryfoundation/stabrank` (merged 2026-11-26), a CONVERGENT FINDING that implies the exclusions here; whether the six-copy classes differ from the known witness is not yet tested: no six-term witness in 30.4 h; no 3+3 or 2+4 split; a second class of six-copy decompositions found | OPEN (`QVM_RANK1_RESULTS.md`) |

Three smaller readings sit beside this table at their own strength. Multiplicativity sweeps
on pairs of states of at most three qubits each (`conformance/rank/stabfid_mult_weighted.py`,
`stabfid_complex_mult.py`, `stabfid_complex_6q_cuda.cu`) are a CONVERGENT FINDING on the theorem of Bravyi et al. (2019) that all
states on at most three qubits are stabilizer-aligned: confirmation, with no open territory
tested, which for complex states begins at 4+4 qubits. The `4+4` real sweep (`stabfid_mult_cuda.cu`) reduces to two pairs
outside that theorem, both settled by the alignment proof above. Screening of `1,471`
nine-variable Boolean functions for second-order nonlinearity (`rm2_n9_*_cuda.cu`) is a CONVERGENT FINDING on
Brier and Langevin's 2003 cubic ceiling: none is above `196`. A sample of that size out of
`2^512` says nothing about the global maximum.

## 3. The reasoning carrier: the one tier whose carried sector is not a conservation law

`κ` is Cohen's kappa, the agreement between two coders beyond chance.

| tier | carried | window | status |
|---|---|---|---|
| **reasoning chains** (444 parent-to-child transitions) | depth, tokens, the action; **the conscience sector**, closed `8.9 ×` above a marginal-preserving null, surviving ordered admission at `+0.016` with a clean null | **narrow**: its price is one standard error from its null, and the carried set changes inside `β ∈ [0.005, 0.02]`; level-RELATIVE | MEASURED (`conformance/reasoning/REASON_SEARCH0_RESULTS.md`; `REPLACE1_RESULTS.md`; `OBJECTIVE1_RESULTS.md` Q3) |
| **the 11 + 1 on its native carrier** (269 of this programme's own recorded changes, two blind coders) | every change takes one of the eleven kinds for both coders; the partition shared at `κ = 0.52` (`0.88` with runner-ups); **the Record axis sharp**: `κ = 0.72`, one-way, zero reversals | not measured | MEASURED (`conformance/record/RECORD1_RESULTS.md`); the transition map's succession rules ABSENT |

The eleven kinds (defined in `OBJECT.md`, "The shape, stated four times") are coordinates of
change in a RECORD, not of matter; no water trajectory can distinguish a Fact from a Process,
and none was ever used to. The one part of the 11 + 1 that runs through the physical tower is
the +1, the remainder the local pieces do not generate, counted once: the leak through the
faces, the T-gates in the light cone, the seam, the magic density.

## 4. The cosmological rung: a wager, and the final remainder unmeasured

**The wager** (`archive/2026-12-02/OBJECT.md`, Move 5). Precedent carried as classical bits plays the dark-matter
ROLE; receipts and append-only ledgers are the Record, and the Record plays dark energy's.
Dark energy has two portions, as every measured tier has: a STATIC portion that does not
change as the universe expands, and an ORGANISED portion, the Record, which accumulates as
structure is written. The staked claims live in the sibling repository's stance (CIRISOntology,
`Stance.lean`: `dark-balance-intensive`, `dark-balance-extensive`, `void-excess`); this section
imports them at wager strength and inherits their death. The change to that stance is its
owner's to make and is owed.

**The tower's measured remainders stop at hydrodynamics.** The final remainder at this rung
would be the Record itself, what no closed view carries, and no instrument on this record
measures it.

What the arithmetic says (`conformance/omega/COSMOS_TWO_PORTION.md`, reviewed in
`conformance/omega/COSMOS_TWO_PORTION_REVIEW.md`):

1. **Two portions.** A static portion carried by conservation, and the Record. The Record
   priced at the Landauer cost of the bits held is `10⁻⁴·⁰` to `10⁻¹¹·⁸` of dark energy in
   densities: it is the organised portion, and a small one.
2. **The split sets the shape.** For any growth law,
   `1 + w = share × (1 + w_organised)`, where `w` is the equation-of-state parameter and
   `share` is the organised fraction. A static portion therefore scales a departure from a
   constant and never changes its sign or the redshift where it crosses. It takes the rent
   ledger from `3.8 / 2.7 / 1.5` standard errors to `0.4 / 0.4 / 0.3` against the DESI DR2
   combinations with supernovae. The size is the organised share's: a share of `0.4` would
   need 57 % of all matter written each Hubble time, and the star-written, Landauer-priced
   Record supplies four to twelve orders less. Two conditional caps give the size the
   mechanism can pay: what star formation can pay for (`≤ 2.7 × 10⁻⁵` at fusion efficiency)
   and, if the decayed record's heat reaches the microwave background, FIRAS
   (`≤ 2.9 × 10⁻⁹`).
3. **The horizon's own entropy at the horizon's own temperature** gives the dark-energy
   density to order one in any universe, because both are computed from the density. Priced
   there, the organised portion is a constant with a relabelled matter density.
4. **At the size the mechanism can pay for,** the two-portion form is consistent with the
   expansion history. The DESI DR2 shape (`Δχ² = −2.13` against ΛCDM) is a fact about a
   curve: the two-portion form was written after DR2 was read.
5. **The kills.** DESI DR3 can neither kill nor support the wager at the Landauer size, and
   the sharpest kill the one-portion ledger had (it has no constant limit) does not apply to
   two portions. A stake for DR3 has been drafted and is not freezable as written.

**A staked bound, UNREAD.** If the organised portion is tied to collapsed
structure through one shared variable, the departure of the equation of state from a
constant at the present epoch is bounded at about `0.03` for the stated bound on the
perturbation amplitude, against a survey hint several times larger. The relation used is the known expansion–growth consistency relation (a
note, not on the main branch), and no fit to data has been made.

**The lambda function.** In frame units the cosmological constant is `3 / N² = 3.512e-122`,
with `N = 9.243e60` the horizon's final size in cells (`2.850e-122` and `1.026e61` in Planck units), and the dark-energy fraction is the
square of how far the horizon has grown toward it, `(n / N)² = 0.8276² = 0.685`. In frames
the two portions are these: the static portion is the fixed number `N`, and the organised
portion is how much of the Record's capacity, `π (1.110 N)² = 3.307e122` (a convergent finding with
Gibbons and Hawking), is written. `N` follows from the flat Friedmann equation and the matter
the frame counts: `9.225e60` cells (`1.024e61` Planck lengths) and a dark-energy fraction of `0.6876`, beside `9.243e60` (`1.026e61`) and
`0.685`. The age is `7.274900e60` frames (`8.075669e60` Planck times) and `n / N = tanh(3t / 2N)`, with `3 t0 / 2N = 1.180`;
from now the horizon reaches `0.90` of its final size in `1.7968e60` frames (`1.9946e60` Planck times, `3.41` Gyr) and
`0.99` in `9.0336e60` frames (`1.0028e61` Planck times, `17.13` Gyr) (`conformance/omega/FRAME_SUMMARY.txt`). The matter
excess gives `N` too. On the frame's own walk, `N × n* = 4.883e65` in Planck units with `n* = 5.01e4` to `2.30e4`
frames per Hubble time (`5.56e4` to `2.55e4` Planck times; `1.25e16` to `1.85e16` GeV) gives a final horizon of `7.9e60` to `1.7e61`
cells (`8.8e60` to `1.9e61` Planck lengths); the measured `9.243e60` (`1.026e61`) is at `n* = 4.29e4` frames (`4.76e4` Planck times) and `1.35e16` GeV, inside the range, and the
same relation gives the lightest neutrino `2.24` meV (`OBJECT.md`, "The frame's own walk: the measured result"). Where the present frame sits against the end is an input (`OBJECT.md`, "The frame";
`conformance/omega/DERIVE_N_NOTE.md`).

**Status.** WAGER, with no instrument. There is no live test on the background expansion.
The perturbation channel (a portion that clumps with galaxies or avoids them changes the
void and lensing signals in the microwave background) is open; a first pricing in
order-of-magnitude linear theory is `conformance/omega/COSMOS_CMB_CHANNEL.md`, and nothing is
claimed from it here. What would reopen the rung: a writer that can pay for a share of order
a tenth, with its own kill; or an instrument that reads a share of `10⁻⁴`. Also owed, in the
sibling repository: a transcription error in the microwave background's entropy in
`flow_pricing.py` (`2.03e89` for `5.40e89`), 0.43 dex against the wager.

## 5. What the ladder licenses, and what it does not

- **Licensed:** six physical tiers, each with its carried shape measured or declared as its
  row says, the fluid element's in the engine with its window; three closed sectors that are
  not carried, named with their prices; a computational dictionary with certificates; one
  carried sector that is not a conservation law (reasoning), level-relative.
- **Not licensed:** that any tier's LAW is shared with another (each is forced by its own
  view); that the agency-bearing ladder bears physical load (it runs the same procedure and
  shares the +1, and nothing in the physical tower rests on it); anything about real water
  (the carrier is a derived model, sluggish, with a self-diffusion a quarter of water's); any
  cosmological remainder; any result beyond 1+1D below the atom.
- **The instrument, stated once:** a TICA/VAMP slow-mode search (credited to Pérez-Hernández
  and Noé 2013, Wu and Noé 2020) inside a stricter discipline: plants (known answers the
  instrument must find or reject), stakes frozen before the run, the closed-versus-carried
  split measured, ordered removability with a price. After five carriers and one head-to-head
  every reading is a CONVERGENT FINDING, the instrument arriving at an object the field already knew, and
  none is NEW. What it has produced of its own is the gate, the window, and the reading of
  the hydrogen-bond network as a sector.

## 6. Owed, by tier

| tier | owed | gate that closes it |
|---|---|---|
| fold below the atom | GF2, the hadron box | its own freeze |
| molecule | orientation on a walk, for the dipole sector | the gate on the dielectric target |
| fluid element | whose numbers these are: the fine-model seeds, not yet read | a fine number inside the rigid three-seed range |
| the network | a freezing target. The one run (`FREEZE1_RESULTS.md`) is an instantaneous thermal quench of 300 ps | an equilibrated freezing or crystallisation gate on a validated carrier |
| continuum / the cube | where the hydrodynamic view opens: the wavelength at which sound crosses from its long-wavelength speed to its short-wavelength one. As posed (`SEAM_NS0_PREREG_DRAFT.md`, `SEAM_NS0_REVIEW.md`) it would be a convergent finding on water's known crossover, not forced and not blind, and the box sits within the crossover, so it is owed only as a measurement. The model's speed at the box's wavevector is `2,800–3,300` m/s, about what water does there; its long-wavelength speed is not reached by any box on this record | a frozen stake; the crossover outside its bar, or no better than the viscoelastic estimate from viscosity alone, kills it |
| reasoning | text with parent links, for the eleven as a dictionary | the gate with kinds as columns |
| the eleven | the coding convention stated in the definition | a re-coded agreement above `κ = 0.7` |
| the window | measured on a second tier | the sweep of OBJECTIVE-1 on the molecule |
| the selection rule | a blind pass on an unread carrier. What exists: the rule in compression form separates planted coupled summaries from planted decoupled ones `20/20` (`conformance/scene/SELECT1_RESULTS.md`); as an allocator against a geometric box it beats the box at `6/6` budgets (`2.0 ×` lower mean error) on a heterogeneous scene (`conformance/scene/SELECT1_HETERO_RESULTS.md`) | a frozen stake on an unread carrier; a sweep over several consumers on the reasoning traces |
| every "carried" above | a realised cost beside the price, where an intervention exists | the renderer's frame first: remove the summary, read the frame |
| the generated scene | a certificate end to end: section law, a frozen reference, the joint a named consumer reads | `OBJECT.md` "The scene certificate"; none exists |


## 7. The unification rung: the frame's epoch, measured from above the fold (2026-12-01)

*Appended; the sections above keep their lines. This rung sits between the fold below the atom
and the cosmological rung. Its scale is the frame's epoch, `1.25e16` to `1.85e16` GeV, where the
frame's own walk puts the origin of matter (`OBJECT.md`, "The frame's own walk: the measured
result"). Every row is MEASURED in `engine/crates/holon-unify`, staked before its code; records
in `conformance/unify/` unless named.*

**What the rung carries.** One generation of matter in one representation of one group, the
three couplings meeting inside the frame's epoch, and the third family's masses from one
coupling. The engine reaches each from the frame's counting rules and the measured couplings,
with nothing fitted at the rung.

| reading | carried | the numbers | status | record |
|---|---|---|---|---|
| the group | SO(10), the smallest compact simple group holding one generation in one representation (the 16); E6's 27 the only other | 4 hits among 132 representations of 30 groups; `sin²θ_W = 3/8` at unification | MEASURED; 3 HITs, CONVERGENT FINDING (Georgi–Glashow, Fritzsch–Minkowski, Georgi, Gürsey–Ramond–Sikivie) | `GROUP1_RESULTS.md` |
| the charges | the generation's hypercharges, unique at 15 states; the 16 lies in the plane of `Y` and `B − L` | exhaustive to 16 states, `6Y` up to 6 | MEASURED; CONVERGENT FINDING (Geng–Marshak, Minahan–Ramond–Warner, Babu–Mohapatra, Lohitsiri–Tong) | `CHARGES1_RESULTS.md` |
| the couplings | the three gauge couplings meet at two loops | `M_U = 1.044e16` GeV, `1/α_U = 26.03`, `D = −0.127` (bar `0.69`) at 3 TeV; inside the epoch for superpartners at 833 to 2764 GeV on one particle content | MEASURED; HIT | `RUNNING1_RESULTS.md`, `ONE_CONTENT1_RESULTS.md` |
| the third family and the strong scale | top, `tan β`, `α_s`, the proton mass from one Yukawa coupling and `α_U` | `m_t = 174.8` GeV (`172.57`); `tan β = 48.9` (reader `45` to `55`); `α_s(M_Z) = 0.1196` (`0.1179`); `Λ⁽³⁾ = 352` MeV (`338`); `m_p = 0.977` GeV (`0.938`) | MEASURED; 4 HITs, CONVERGENT FINDING (Ananthanarayan–Lazarides–Shafi, Hall–Rattazzi–Sarid) | `MASSES1_RESULTS.md` |
| the superpartners | the spectrum the point admits: heavy, `μ > 0`, a bino or stau lightest at 1 to 1.9 TeV | 3,851 survivors of 23,520; 3,440 pass the LHC limits; gauginos `1 : 1.9 : 5.3`; `p → K⁺ ν̄` median `4.7e27` yr | MEASURED; 5 HITs, CONVERGENT FINDING (Baer–Ferrandis, Blažek–Dermíšek–Raby) | `SPECTRUM1_RESULTS.md` |
| the families on the walk | 8 Weyl nodes, 4 of each chirality, at one cell per frame; orbits of 1, 2, 4, 8 under an exact 2-group of order 64 | the three axes enter as `2³`; a symmetric step gives `1 + 3 + 3 + 1` | MEASURED; 3 HITs, CONVERGENT FINDING on the node count (Karsten–Smit, Nielsen–Ninomiya) | `GENERATIONS1_RESULTS.md` |
| the strong link on the walk's chain | SU(2) and SU(3) confinement with Casimir scaling; exact colour singlets | slopes `0.749997` (`3/4`) and `1.333328` (`4/3`), ratio `1.77778` (`16/9`) | MEASURED, 1+1D; 3 HITs, CONVERGENT FINDING (the textbook string tension) | `LINKS1_RESULTS.md` |
| the cell | the entanglement per boundary cell of the walk's filled band, and the cell's length from it | `k₁ = 0.4343` nat; `l = 3.25` to `3.71` Planck lengths, central `3.53` | MEASURED | `CELL1_RESULTS.md` |
| the order coefficient's limit | `c_∞ = 1` in strong washout, for every flavour mix; `3/8` is passed at `K = 261` | forecast `0.3508, 0.3523, 0.3536` at `K = 50, 55, 60`, measured `0.3504, 0.3520, 0.3534` | MEASURED | `ORDER_LIMIT1_RESULTS.md`; `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md` |
| the colour-triplet Higgs | its mass, fixed by the couplings meeting; the Dimopoulos–Wilczek effective mass pinned to it within 10 % over six decades | median `M_HC = 6.17e15` GeV; `p → K⁺ ν̄` median `6.6e26` yr; `p → e⁺ π⁰` median `1.43e35` yr; `ΔK = 3.06` is not owed under TRIPLET-C1 (a boundary leaves nothing to lift) | MEASURED; 8 HITs, CONVERGENT FINDING (Murayama–Pierce; Babu–Barr) | `TRIPLET1_RESULTS.md` |
| the limiting speeds at one loop | the photon's speed unrenormalised exactly on the split walk (theorem T1); the fermion's slowing | `κ_γ = 0`; `κ = −3.063` (split walk), `−4.690` (Cayley walk, zero anisotropy); `−2.80` to `−9.61` over `ρ ∈ [1, 2]`; with the supersymmetric partners the Yukawa part is `0.0885434`, `1.141` times the gauge part, and `κ = −6.5584` (`c_e − c_γ = −1.99e-2` at `α = 1/105`) | MEASURED; 3 HITs (LORENTZ1), 4 HITs (LORENTZ2) | `LORENTZ1_RESULTS.md`; `LORENTZ2_RESULTS.md` |
| washout above 46 | the crossing of the target asymmetry, staked blind at `K* = 55.2` | `55.25` and `55.24` | MEASURED; HIT | `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md` |

**What it licenses.** The frame's epoch is where the couplings meet, where SO(10)'s one
representation holds the generation, and where one Yukawa coupling gives the top mass and the
strong scale; the frame did not have to land there, and it does. With FRAME-JOIN-1 (`§4`, two
HITs) and VACUUM-GAP-1 (`§1`, four HITs) this rung carries stakes of the project's own that
were typed before the read and met; the counts stand in `STANCE.md`. §5's instrument statement
is about the slow-mode search on the thermal carriers and is unchanged.

**Owed, by reading** (each a campaign in `CAMPAIGNS.md`): the light quarks' thresholds (34); the
seesaw neutrino at `M*` (35); why three families (36); the meson masses on the links (37); the
cell's cut dependence (38); the order coefficient at `K = 261` (39); the triplet's read as a
colour-singlet record, TRIPLET-C1 (42, read, seven stakes met); the heavy SO(10) states against `ΔK = 3.06` (43, not owed); the
term that restores the electron's speed, staked after LORENTZ2 (44, LORENTZ2 read).


**Added 2026-12-01, to §7's rung.** The proton's decay through the colour triplet has two
closings and the engine has priced both. The symmetry: `Z_4^R` (16 at charge 1, 10 at charge 0)
is the one discrete R symmetry that forbids the operator and the Higgsino mass, and no
four-dimensional two-ten texture keeps it (0 of 1,726), so the triplet has to be removed by a
boundary (`conformance/unify/RCHARGES1_RESULTS.md`). The scalars: lifted to 150 TeV and above
they carry the lifetime past `5.9e33` yr, and the bottom threshold falls to `0.0001`
(`conformance/unify/SPLIT1_RESULTS.md`). Below this rung the scaffold now carries the bottom
of the ladder as a kernel: cells and photons (S0) and cells in three axes (S1), each bit for bit
with its referee (`engine/SCAFFOLD.md` §7 and §11).

**Added 2026-12-02, to §7's rung and the scaffold.** The rows the table above does not carry, each read
against its stake. RCHARGES1: the solution set over `N = 3` to `48` is `{(4, 1, 0), (4, 3, 0)}`, and 0 of 1,726
two-ten textures keep a symmetry that forbids the proton operator or the Higgsino mass (4 HITs on R1 to R4,
`conformance/unify/RCHARGES1_RESULTS.md`). SPLIT1: 83 of 257 survivors clear `5.9e33` yr from a scalar
scale of `149.9` TeV, with the largest bottom threshold at a clearing point `0.0001` (`SPLIT1_RESULTS.md`).
TRIPLET-C1: one boundary in place of the triplet; 3,649 of 3,851 survivors solved (`0.9475`), `M_c = 7.830e15`
and `M_s = 9.994e15` GeV at the median, one level; with matter on the horizon wall the proton is stable at
tree level and the kaon channel is zero; with matter on the unified wall `p → e⁺ π⁰` has median `2.26e34`
yr counting levels sharply and `2.92e34` with the zeta rule, either side of Super-Kamiokande's `2.4e34`;
seven stakes, seven HITs (`TRIPLET_C1_RESULTS.md`). LORENTZ2: four stakes, four HITs; the
partners add to the electron's slowing, `κ = −6.5584` (`LORENTZ2_RESULTS.md`). The counts stand in
`STANCE.md`: 77 hits, 29 also convergent findings, 36 ledger rows. The scaffold's kernel is built through S4,
each step bit for bit with its referee: S2, charge and the links, 8 gates, 9 plants, 72,539 bytes
(`engine/kernel/S2_RESULTS.md`); S3, the nucleus on a DECLARED table of ten rows, 7 gates, 8 plants, 74,243
bytes (`S3_RESULTS.md`); S4, the atom, ACUITY-B's record held to the bit, 8 gates, 15 plants, 105,253 bytes,
with slot 0 the DECLARED Morse curve and slot 1 the derived STO-3G curve (`S4_RESULTS.md`).
