# The CIRISHolon stance — claims at the strength the evidence carries

This file sorts what the project holds by how strongly it holds it. There are four
statuses: **proved** (machine-checked in this repository), **measured** (an instrument with
plants firing, a record cited), **wager** (a chosen position, not a result, with its own
separable kill), and **open** (named, unclaimed). A *kill* is the observation that would
refute a claim; a claim with no kill is not a claim. A *plant* is a known answer put in
front of an instrument, which it must find or reject before its reading counts. A *stake*
is a prediction with its bar, frozen before the run.

The object these claims are about is defined in `OBJECT.md`; the ladder of tiers, with its
tables, is in `TIERS.md`. Record names without a directory are files under `conformance/`.

## Three words: convergent finding, hit, new

- **CONVERGENT FINDING**: the project's primitives or instrument, without being told the
  answer, arrive at a result that belongs to another programme: established physics, a
  published model's value, another group's method. It is written with what was started
  from, what it arrived at and whose it is, how closely it matched, and the record. It is
  earned by the credit; an uncredited rediscovery is a fault. A programme that says what is
  real must reach what the field has already established, and convergent findings are the
  main thing this one has earned.
- **HIT**: one of the project's own stakes, typed before the read, that was read and landed
  inside its bar.
- **NEW**: something not in the literature as far as a stated screen went, staked blind
  before it was read.

One campaign can carry two words: a stake that was met (a hit) whose content is another
programme's result (a convergent finding). None of the three changes a claim's standing:
measured stays measured, a wager stays a wager, exploratory stays exploratory. The ledger
and the lists are in "What the project has earned" below.

## Standing rules

These govern how every claim below was made and how the next one will be.

- **Every constant is a price measured in a regime.** A frame count, a settling band, a
  drift bar, a density or momentum bin, a label for a circuit family: each was set in one
  regime and failed when carried to another. No constant travels without its regime.
- **Stakes and plants come before the run.** A bar is never set from the read it grades. A
  gate that cannot fire on a plant is refused. A fault in a preregistration is fixed in a
  change committed on its own before the read, and the frozen version is run beside it.
- **The search of the literature is the first step of every freeze**, before the stakes,
  so that a convergent finding is credited when it is read and not afterwards.
- **A reading written after the data does not count as a prediction of that data.**
- **Closure is cheap; carriage is the tier.** Redundancy is cheap under one-at-a-time
  removal, as closure is cheap, so admission is ordered, with a joint price.
- **Price, rent and realised cost are three things.** A price is what a certificate charges;
  rent is what persistence pays; a realised cost is what an actual removal does. A claim
  says which one it is.

## Proved

Machine-checked in `lean/CIRISHolon` (36 files, no `sorry`, standard axioms only; the audit
runs in CI from `lean/Audit/AxiomAudit.lean`):

- The merge law; the closure and collision theorems, with `δ = ½` derived; the derivation
  template (inheritance, uniqueness: "derives, not fits" IS uniqueness); probe-completeness
  settled both ways; the identity commitment (fibres are gauge, the Moore quotient); the
  break law in both halves (`gauge_safety` and the exhibited break); the Gini rent with its
  refuter and the fibre surcharge `p(1−γ)`; the bare-charge annihilation and the Wilson
  dressing's survival; the `√3` mixing dichotomy as a full theorem; the ADM quotient descent;
  the coset randomizer at minimal instances.
- **Statistical closure composes** (`StatClosure.lean`): a lattice's pooled defect is a
  weighted mean of its cells' and so at most the worst cell's, with no assumption on how the
  residuals correlate; and in the RMS seminorm, running the coarse law alone for `n` steps
  drifts from the truth by at most the geometric budget of `Budget.lean`, linear `n·ε` for a
  non-expansive law. What remains a HYPOTHESIS, tested and not proved: that a cell certified
  under its box's true neighbours behaves the same under coarse ones (`LipDependsWithin` at
  radius one on the cell graph).
- **The scene certificate** (`SceneCert.lean`): a generator's section law and its stacking;
  a budget belongs to an (observable, consumer) pair (`mean_reading_le`); matching marginals
  do not certify a consumer that reads a joint (`marginals_match_joint_differs`); the stacked
  bound and its four hypotheses (`stacked_le`).
- **One predicate and its three regimes** (`Object.lean`): closure and consumer selection
  are both `Factors`; the phase map of coordination is three theorems about it (`OBJECT.md`,
  "One predicate"). This is a formal taxonomy; it proves nothing about which regime a
  physical system is in.
- Proved elsewhere, one lemma in two places and not two confirmations: the causal kernel's
  checkpoint is a closed view under arrival, and two coarsenings side by side compose only
  under a separation condition (CIRISKernel).

## Measured on exact finite models

Each item names its kill.

- **The quantum ladder.** Ahead of single-threaded stim at 7 of 7 sizes on SINGLE-SHOT
  tableau simulation on one CPU core, staked on five circuits per size: ahead on the worst
  circuit at 7/7, worst ratio `0.76` on the quiet CI runner (`conformance/qasm/BAKEOFF_PREREG.md`).
  There is no many-shot sampler and GPU tableau baselines are not met. The exact ring tower
  is complete; every path is refusal-or-exact. *Kill:* any silently wrong exact value; any
  size at which one circuit's ratio reaches 1.0.
- **The gravity sequence on finite groups**: curvature, dressed charge, endogenous
  reciprocity, the response-function light cone, mass as the puncture CLASS (not the angle),
  the deficit ladder 2 → 3 → 5 → 9 with advance-staked occupancies, no forbidden sector at
  the perfect group. *Kill:* each campaign's own gates.
- **The cross-face law**: rent = ceiling × (1 − retention), carried by the VIEW mixing
  modulus, with a perimeter law for holonomy views and a derived conditioned-edge
  correction; 21 or more held-out exact rationals across three domains (group tori, `Z₃`
  lattice gauge, the stabilizer tier) with zero refit; the micro-mixing rival refuted three
  times. Scope: the instrument's `W` is a minimum
  over repair kernels and is design-blind by construction, so this law measures the cost
  structure and says nothing about any repair's efficacy; efficacy rests on the
  maintained-holonomy campaign (`conformance/gravity/MAINTENANCE_LENS_REAUDIT.md`). *Kill:*
  one exact-rational counterexample on any staked substrate.
- **The memory ladder on the `Z₃` model**: one-body fails, pairs fail at (1,7), triples
  close; the missing memory is exactly third-order at this size. *Kill:* a firing triple
  collision on the staked trajectory.
- **The ratchet bridge**: `W = 2δ·W*` in its regime; the prices anti-correlate; rent prices
  CLOSURE, not IDENTITY. *Kill:* the verifier's
  checks.
- **The observer-bootstrap criterion, and what it does not select.** A world contains its
  own sufficient observers exactly when its macro law is fixed-point-free with vanishing `Z₂`
  holonomy: staked before its instrument, zero deviations across all cycle types at
  `n = 4, 5` (`conformance/omega/SELECTOR3_RESULTS.md`; the same run killed the rent-record
  rider). Run uniformly over all 319 isomorphism types of order ≤ 63, the criterion is
  EXTENSIONALLY the non-abelian test: it selects nothing within the non-abelian world and
  does not enrich toward structure that embeds the Standard Model
  (`conformance/selector/SELECTOR6_RESULTS.md`; four of five forward predictions on held-out
  orders confirmed, the fifth fired). A selection funnel died on its own base rate, 94.4 %
  (`conformance/selector/SELECTOR5_REFUTATION.md`). It does not select our universe.
- **Mass from the vacuum.** The Schwinger model's vector-meson mass from gauge-coupled DMRG
  on the engine's own machinery: `M_V/g = 0.553116` against the continuum `1/√π = 0.564190`
  (2.0 %, inside the frozen ±0.05 band), 18/18 grid points, no voids
  (`conformance/crystal/SCHWINGER3_RESULTS.md`). Fence: QED in 1+1 dimensions licenses the
  machinery, not 3+1D.
- **The magic price of gauge vacua** (`conformance/crystal/GF1_RESULTS.md`; lattice
  Schwinger model, real matrix-product states at bond dimension ≤ 11, open chains `N ≤ 48`).
  The magic density `c(x) = M₂/N` (`M₂` the stabilizer 2-Rényi entropy, `x` the coupling)
  converges in volume: `0.00141, 0.0216, 0.210, 0.421, 0.437` bits per site at
  `x = 1/64, 1/16, 1/4, 1, 4`, leaving the stabilizer fixed point as `≈ 5.7 x²` and
  saturating near `0.44`. A ten-site box carries under four bits at every coupling read
  (`0.013` to `3.98`), independent of the volume around it. The non-local magic is `M₂`
  itself on any real state of definite parity, by theorem, so no area-law quantity exists to
  claim. At `x = 16` the variance gate refuses every `N ≥ 16`. CONVERGENT FINDING: from Fold III's price
  clause the instrument arrives at the extensive magic density reported in arXiv 2409.01789
  (PRB 111, L081102, 2025), credited after the read.
- **The vacuum-to-chemistry tower**, from the engine's own exact-in-model full configuration
  interaction with no molecular input: H₂ binds and the H₃ barrier is emergent
  (`conformance/atomworld/SATURATION1_RESULTS.md`); water arrives bent and saturated
  (`SATURATION2_RESULTS.md`); Hund's rules emerge across H–Xe with five rows REFUSED on the
  convergence bar (`ELEMENTS3_RESULTS.md`); multi-element valence priced and exact, five of
  five determinant counts matching committed arithmetic (`SATURATION3_RESULTS.md`). *Kill:*
  each campaign's frozen gates; every record names its refusals and dead branches.
- **The merge law carries table generation**: sharded table assembly is bit-identical across
  1, 4 and 8 workers, with a corrupted shard convicted and a wrong warm start voided by the
  variational bound, 12 of 12 (`SATURATION3_RESULTS.md`). The GPU kernel wins 3.2×
  bit-deterministically on the real (O,O,O) problem; adoption is deferred as recorded
  judgement. *Kill:* any assembled table differing across shard schedules.
- **The solver's exit reason is recorded.** Every heavy-atom solve exits by SUBSPACE
  STAGNATION, never convergence (a scale-free `1e-10` acceptance floor, separated from its
  rival by an 8.6× predicted against 1.21× observed discriminator); indium is the one true
  budget case (iteration cap at 1200). *Kill:* a heavy atom exiting converged under the
  recorded classifier.

## Measured on the water observatory

*Scope, narrower than the section above: these are NOT exact finite models. The carrier is a
minimal-basis (STO-3G) water on classical nuclei at an IMPOSED density; closure is
statistical over staked windows with declared budgets; MB-pol stands `7.06` mHa from the exact answer of the
minimal-basis Hamiltonian, 3.4× the served law's own in-sample error against that answer,
`2.10` mHa (`COMPARE0_RESULTS.md`). Records are in `conformance/water_observatory/` unless a
path is given.*

- **A liquid whose structure lands in experimental bands on pre-committed predictions, three
  seeds** (`LIQUID2_RESULTS.md`): first O–O peak 2.778 Å inside [2.65, 2.95]; hydrogen bonds
  3.375 against experiment's 3.5; the network spanning the cell in every sampled frame. Not
  a validated water model. It is a liquid, not a glass: `D = 6.5 × 10⁻¹⁰` m²/s at 312–317 K,
  a quarter of water's, Arrhenius with water's `19` kJ/mol to 526 K (`TSCAN1_RESULTS.md`).
- **A coarse operator with its replacement error measured** (`replace0/README.md`; a build,
  not a frozen campaign, banked at that strength): rigid water on the same law, 14.6×
  cheaper per picosecond, structure and short-time motion within seed spread of the fine
  model, and the ENERGY not: less bound by `0.325 ± 0.099 kT` per water on every seed. Its
  dynamics past 40 fs are unresolved against seed spread.
- **The molecule is two decoupled closed sectors, and the object is the less closed one**
  (`MOLSEARCH1_RESULTS.md`): cross-coupling 2 % at 5 fs; the vibrations out-close the rigid
  unit threefold at 50 fs. The object is the sector its consumer carries, not the search's
  top rank.
- **The slow-mode search returns the charts this programme had staked by hand**
  (`VIEW_SEARCH_RESULTS.md`; the search is Wu and Noé's, adopted with credit). CONVERGENT FINDING: with no
  chart named, closure arrives at the hydrodynamic modes. The six slowest closed
  directions of the liquid are the first-harmonic density modes with a transverse-current
  admixture, `R² ≥ 0.99`, on every carrier; the cell chart is `70–78 %` of the bound with
  momenta and `27–45 %` without. Equilibrium shear rent: `η = 1.4–1.9 × 10⁻⁴` Pa s at
  `k = 0.40 Å⁻¹` and `4.4–5.8 × 10⁻⁴` at `0.27`. A position-blind placebo is not a null: it
  carries single-particle velocity memory, `0.3–0.4` of the bound, where the time-shuffled
  placebo reads `0.04`.
- **At equilibrium on 128 waters the cell chart is not separated from a position-blind
  one** (`replace0/rung2_mom/`): 0 of 6 files separated at two and four cells; where graded,
  the density chart's defect is about `0.5` and density plus momentum about `0.94`, against a
  budget of `0.02`. A measured NO at that size and a 10 fs cadence.
- **Driven, the cell chart leaks and the staggered chart carries the leak**
  (`RESPONSE1_RESULTS.md`, `RESPONSE1_AMENDMENT_5.md`; 432 rigid waters driven at the box's
  longest wavelength). The slab-mean momentum predicts the coherent crossings at amplitude
  `0.45` at one molecular diameter, `0.2` at half, `1` at two. Momentum read on the faces
  (within `0.25 Å`) restores the amplitude to `1.05` and takes the defect from `0.735` to
  `0.164` at 8 cells on the 200 m/s control (`R² = 0.97`); lagging the slab momentum never
  helps, so it is not a memory. CONVERGENT FINDING: selecting the flux by the conservation law arrives at the
  staggered grid of finite-volume practice (the MAC grid, 1965), with its reason measured. The 50 m/s arm relaxes overdamped; at 200 m/s density and current
  oscillate at about 720 fs, outside linear response. The model's sound speed at this
  wavevector (`0.27 Å⁻¹`) is `2,800–3,300` m/s, about what water does there; its
  long-wavelength speed is reached by no box on this record. The driven shear rent,
  `η = 4.4 × 10⁻⁴` Pa s, equals the equilibrium read: a CONVERGENT FINDING on the fluctuation–dissipation
  relation.
- **The removability gate is in the engine** (`conformance/replace1/REPLACE1_RESULTS.md`):
  one Rust function for the fluid, the reasoning chains and the circuits, reproducing the
  banked `0.1800`, eighteen order-parameter increments to the fourth decimal, and 76 removed
  gates exactly. "Carried" there is a statement about a price. With ordered admission the
  hydrodynamic block survives alone on every seed, the structural block is dropped at
  `≤ 0.003`, and the conscience block survives on the chains at `+0.016` with a clean null.
  Two of its bars were set from the read they graded and are recorded as such.
- **Two convergent findings credited after the read**: the magic density (above), and the slow
  structural coordinate, where the search arrives at tetrahedral order, Errington and
  Debenedetti's (`SLOW1_RESULTS.md`). A learned dictionary integrated into the search was
  killed by its own planted-variable plant (`SLOW2_RESULTS.md`); fixed and frozen, it awaits
  fresh seeds (`SLOW3_PREREG.md`).

## Measured on the quantum virtual machine

The table of views, with each one's price and status, is `TIERS.md` §2. What it rests on:

- **Clifford+T at `n ≤ 24`** (`conformance/qasm/QVM_ACUITY1_RESULTS.md`; exact `Z[ω]`
  arithmetic; the decomposition is Kissinger, van de Wetering and Vilmart's on Bravyi and
  Gosset, ported with credit). The closure test applied to each gate's unitary returns the
  Clifford sector; the observable's light cone removes the T-gates it cannot see (76 on the
  grid). The hard part is priced before it runs and the price equals the executed count at
  `ε = 0`; the count's exponent is `0.3962` against the published `0.396`. The certificate
  `|value − referee| ≤ R_k ≤ ε` held on 450 of 450 runs. The mesh pays on the branch sum
  (`0.27 ×` at four shards, bit-identical) and not on the tableau, where the parallel section
  is one per cent of the work (`conformance/bigqvm/MESH_CLIFFORD_RESULTS.md`).
- **The dictionary of views** (`conformance/qasm/QVM_ACUITY2_RESULTS.md`; eighty circuits in
  four unlabelled families, `n ≤ 20`, a dense referee on every instance). The selection
  lands within `2 ×` of the hand-picked method on 77 of 80; the certificate never lied on 80
  of 80. Two stakes are VOID, not killed: they tested the labels given to two circuit
  families, not the search. One finding stands against the claim: at `n ≤ 20` the search
  costs more than the run it selects (`0.7–8` ms to pick runs of `40 µs–2 ms`). CONVERGENT FINDING, credited
  after the read: the procedure applied to circuits arrives at adaptive dispatch over these backends,
  established by García (arXiv:2607.27075) and de Colnet et al. (arXiv:2605.29944); it is
  not claimed as new.
- **Cross-view certification above the dense referee** (`conformance/qasm/QVM_XCHECK1_RESULTS.md`,
  `QVM_XCHECK2_RESULTS.md`): at `n = 21..30` two independent certified views agree within
  their certificates on 60 of 60 (41 with real truncation), planted single-view faults are
  caught 20 of 20, and a planted fault in the shared front end is caught 0 of 20. The check
  certifies single-view kernels, not shared front ends. The first freeze failed on four
  carrier defects and is recorded beside the run that passed. A third view, certified Pauli
  propagation, agrees three-way at `n = 21..30` and runs at `n = 36, 40, 48`.
- **Exact stabilizer fidelity and alignment** (`conformance/rank/`): see `TIERS.md` §2 for the
  numbers. The alignment result is a computer-assisted proof for real 4-qubit Boolean phase
  states and real cubic phase states on at most 6 qubits; sweeps on states of at most three
  qubits are a CONVERGENT FINDING on the theorem of Bravyi et al. (2019): confirmation, with no open
  territory tested. The exact search at `n = 9` (`|CCZ>^{⊗3}`, `729/4096`) and `n = 10` (`|K_5^(3)>^{⊗2}`, `1/4`, multiplicative) is banked in `conformance/rank/STABFID45_RESULTS.md`, Rust-verified in `STABFID45_RUST_RESULTS.md`.

## Toy checks and engineering artifacts

These are in the repository and are not evidence for any claim above.

- **Gauge cells beyond 1+1D** (`conformance/gauge2d/gauge2d_plaquette.py`,
  `conformance/gauge3d/gauge3d_z2_cube.py`, `conformance/gauge3d/gauge_su2_plaquette.py`):
  finite cells of nine spins, nine plaquettes and two plaquettes, with no volume scaling.
  None shows an area law, a glueball mass or a phase transition.
- **A known-answer plant** (`conformance/acd/acd3_lorenz96_blind.py`): a two-scale Lorenz-96
  system in which the tool recovers a term written into the equations. It failed its stated
  bar (`0.66 %` against `5 %`) and is not a blind test.
- **The water cube** (`docs/water-cube/`, drawn by `holon-draw` on WebGL2): a 64³
  (262,144-voxel) GPU fluid with a mass-conserving volume-of-fluid interface, refraction, a
  surface-tension sphere at zero gravity and a vanishing meniscus above the critical point.
  The workbench smoke check (`docs/workbench/smoke.mjs`) holds its mass accounting to strict
  bounds. Its molecular level (`engine/crates/holon-render/src/mw_water.rs`) simulates
  water (the mW model), refereed against the model's published values: density `0.9985`
  g/cm³ against `0.997`; cohesive energy `10.05` kcal/mol. The new molecular core (`species_md.rs`,
  on main) carries silicon and three metals, refereed against published values. Melting is
  a one-point calibration to the published 274.6 K, not a coexistence measurement; no coexistence
  record is on main or on any pushed branch. The melting and boiling points the cube uses are one-point calibrations to the mW model, not measurements. The
  nuclear binding number it displays is a proxy (`TIERS.md` §1, the nucleus row).
- **The cube's coarse path** (on the main branch): with mean-plus-slope coarse blocks a 1 m
  standing wave stays within `0.026` m of the fine solver against a `0.25` m budget
  (`coarse_path_tracks_fine_path_on_a_standing_wave`, `engine/crates/holon-render/src/km_world.rs`).
- **The cube's fine solver, on the main branch.** The fine shallow-water solver passes three
  outside referees, all held, stakes committed before the first run (`engine/crates/holon-render/tests/km_referees.rs`):
  standing-wave period to `0.0014 %`, the Stoker dam-break plateau (depth error `0.028` m, velocity `0.24 %`)
  and shock, a lake at rest; its shock is smeared over about 14 cells and a standing wave loses `1.6 %` of its amplitude in half a period.

## The current understanding

What the results mean, in ten statements. Each carries one of three standings.
**ESTABLISHED BY CONVERGENCE** rests on convergent findings in the ledger below. **THE PROJECT'S READING**
is an interpretation the lead has adopted; it is not measured. **STAKED, UNREAD** is a
prediction with its test named. None of the ten is a measurement beyond the ledger rows it
cites, and a result that lives on a branch or in a note is marked where it is used.

1. **Closure selects what physics already found.** One definition, a description that
   predicts its own future, applied across fields arrives at the established object each
   time: a mass from the vacuum, a fermion as a wall, the fluid equations (ledger rows
   "gauge-coupled DMRG", "the charge as the step of its field", "the closure search on the
   liquid"); and, in the list of readings not on the main branch, a melting point, crystal
   energies and the conditions for a matter excess. Closure is therefore a working test of
   what is real at a level, not a convention. *ESTABLISHED BY CONVERGENCE, the ledger; three
   of the six arrivals named here are on branches or in a note.*
2. **What is real at a level is the conserved quantities together with a short record of
   themselves.** Every extra organised variable proposed as carried on a physical system
   resolves to the conserved fields' own recent history or spatial slope. *ESTABLISHED BY
   CONVERGENCE with the projection-and-memory picture of Mori and Zwanzig, from a review of
   sixty failed results that is a note and not on the main branch, and MEASURED in the water
   cube for one case: in the water cube a coarse block carrying the conserved mean alone sits about `0.19` m from the fine solution while every shard is certified, and one carrying mean and slope stays within `0.026` m, against a `0.25` m budget (`coarse_path_tracks_fine_path_on_a_standing_wave` in `engine/crates/holon-render/src/km_world.rs`, on the main branch; the mean-alone figures are in that test's doc comment, whose `0.279` m peak is read while shards are decertifying for an unrelated reason and says little about the coarse path). The mean alone stays inside the budget
   at the certified samples, so what is measured is that the record tightens closure
   sevenfold, not that the core alone fails.* In the project's
   vocabulary these are the static portion and the Record. The two portions are not two
   substances: the organised portion is the record the conserved core keeps of itself, and
   its price is how many frames of history must be kept. *THE PROJECT'S READING.*
3. **The exception is hidden state that the record cannot reconstruct, and there what
   matters is a rate.** In the flavoured-leptogenesis model the hidden state is quantum
   coherence. It behaves as a wave when it is read more slowly than it evolves (travels) and as a
   particle when it is read faster; in between neither description closes, and the asymmetry
   is largest there. The clock that matters is the reader's rate against the washout, not
   the cosmic expansion. *The crossover: ESTABLISHED BY CONVERGENCE with the quantum Zeno
   crossover of Blanchet, Di Bari and Raffelt, on a model reproduced by a second instrument
   (on the main branch: `conformance/baryo/`, `engine/crates/holon-baryo`). "The frame rate forces what is seen", the
   frame being the reader's rate: THE PROJECT'S READING.* The frame's own walk, on frames of fixed
   duration, is measured in the leptogenesis model (`OBJECT.md`, "The frame's own walk: the measured result").
4. **Closure fixes forms and resting values, and leaves the sizes of transient passages to
   rates.** Stationary quantities come out right to between a fraction of a per cent and two
   per cent: the vacuum's meson mass (ledger, 2.0 %), and on branches the melting point and
   a wave period. The sizes of transient passages are set by how fast a system passes through a matching
   point. A forced size, where one exists, is a ratio of rates. *THE PROJECT'S READING,
   supported by the ledger's convergent findings.*
5. **In the leptogenesis model the flavour mix enters only through one combined variable**,
   the reader's rate times `p(1 − p)` (`p` the flavour fraction), up to the first peak, so
   the peak's height against the unread value depends on washout strength alone. *STAKED,
   UNREAD: the test is a collapse of curves at fresh flavour mixes and washout strengths,
   with bars of 10 %, 3 % and 6 % as in the theory note. On the banked curves it holds, and
   that is a retrodiction, not a test.*
6. **Matter and antimatter.** Which of the two is called matter is the consumer's label;
   how much survives is a bias times an efficiency. The project's primitives arrive at
   Sakharov's conditions; "dark is the base, light the dynamics on top, one shared variable"
   arrives at asymmetric dark matter, with a dark particle near 5 GeV under four stated
   discrete choices; working backwards from the observed ratio arrives at the
   Davidson–Ibarra floor on the heavy neutrino's mass. *ESTABLISHED BY CONVERGENCE for the
   three arrivals, from a theory note that is unreviewed and not on the main branch.* The
   project adds no size. The sibling study's verdict stands as quoted: the framework does
   not solve the matter–antimatter asymmetry and adds nothing to its size.
7. **Cosmology has a kill condition.** If dark energy's organised portion is tied to
   collapsed structure through one shared variable, the departure of its equation of state
   from a constant at the present epoch is bounded, at about `0.03` for the stated bound on
   the perturbation amplitude, against a survey hint several times larger. If the hint
   firms, this reading is dead. *The relation used is the known expansion–growth consistency
   relation of clustering and interacting dark energy: ESTABLISHED BY CONVERGENCE, from a
   note. The reading and its kill: STAKED, UNREAD against future survey data; no fit to data
   has been made.* Nothing forces the size (`TIERS.md` §4).
8. **The bottom tier closes on conserved quantities alone.** With the lattice chain's hidden
   mass included (the staggered mass shift of Dempsey, Klebanov, Pufu and Zan), the vacuum's
   gap at the three banked couplings matches the continuum mass-perturbation formula with no
   free parameter, to 0.1 to 0.5 %. *STAKED, UNREAD: this is a retrodiction in a note that is
   in no tree; blind stakes at fresh couplings and with the mass cancelled are in draft. It
   is not a convergent finding on the main branch.*
9. **In one sentence.** At every scale the project can test, the world reads as conserved
   quantities, a short memory of them, and a reading rate. The first is established by
   convergence on the main branch and the second by convergence in a note (statement 2);
   everything unexplained (the size of the asymmetry, the size of dark energy's organised
   share, whether any organised variable is ever independent of the record) sits in the
   third. *THE PROJECT'S READING.* Two probes of the third piece are drafted on branches:
   the ice-front test (is a cell's ice fraction carried over the conserved fields with their
   history; predicted not, because latent heat writes the phase into the energy) and the
   collapse stake of statement 5. *Both STAKED, UNREAD.*

    10. **The frame.** The universe runs at a frame rate, and the frame rate forces what is seen. On the frame's own
    walk (frames of fixed duration) the matter excess comes from decays at the grand-unification scale: `5.56e4` to
    `2.55e4` frames per Hubble time, `1.25e16` to `1.85e16` GeV, and no lower than `1.25e16` GeV; one decay feeds one
    sector. The same frame counts give dark energy: with `N × n* = 4.883e65` the final horizon is `8.8e60` to `1.9e61`
    cells, and the measured `1.026e61` sits at `n* = 4.76e4` and `1.35e16` GeV, inside that range; the same relation
    gives a lightest neutrino of `2.24` meV. The reader is predicted: the walk runs at a reader rate of `0.03` to
    `0.5` of the expansion rate, where the Standard Model's tau Yukawa gives `2.5e-5`; the frame predicts a
    lepton-flavour interaction a thousand times stronger at `1e16` GeV, a tau Yukawa of `0.4` to `0.7`, the value of
    Yukawa unification at tan β of 45 to 55. Measured by FRAME-JOIN-1 (`conformance/omega/FRAME_JOIN1_RESULTS.md`): at inputs fixed in advance the walk gives `n* = 1.686e4`, a reader rate of `0.0358` and `T* = 1.88e16` GeV, and the relation gives a final horizon of `1.979e61` cells, `1.929` times the measured one; the lightest neutrino is `2.24` meV, normal ordering sums to `61.36` meV against the bound `64.2` meV (inverted: `101.26` meV), and the frame predicts normal ordering.

    *MEASURED in a leptogenesis model* (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`; three stakes, three met). At
    a finite frame rate the two orders of the walk, read then evolve and evolve then read, differ by `c / n`, with `n`
    the frames per Hubble time. The difference is the change in the read's strength per frame times the yield's
    sensitivity to the read's rate, `c = d ln Tr / d ln κ`: 12 of 12 cells, worst error `5.3e-5`; exactly zero where
    the read's strength does not change. On the frame's own walk it is first order in one over the frame count, with
    coefficient `−∫ρ(z) z⁻² dz`, predicted in advance, measured within 1% (`−0.0983` against `−0.0984`).

    *Two sectors* (`conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`): leptons and antileptons decay at the same rate,
    with no CP phase in the decay, the same washout and the same reader; opposite orders give a net excess of one over
    the other; the same order gives zero; swapping the orders flips the sign exactly. Opposite orders is the
    CPT-consistent pairing, and the assignment of orders is the CP-odd input.

    The grid's arithmetic. In frame units the cosmological constant is `3 / N²` with `N = 1.026e61` the horizon's
    final size in cells; `n / N = tanh(3t / 2N)`, and the dark-energy fraction is `(n / N)² = 0.8276² = 0.685` with `n
    = 8.492e60` the horizon in cells; the age is `8.075669e60` frames, and the Record's capacity is `π N² = 3.307e122`
    nats, the horizon's entropy (Gibbons and Hawking). The counts take the cell as exactly one Planck length, which is
    put in, and the ratios, the tanh form and the entropy do not depend on it. `N` follows from the flat Friedmann
    equation and the matter the frame counts, `1.024e61` (`conformance/omega/DERIVE_N_NOTE.md`).

    Exact results of the walk, each a convergent finding: in one space dimension the Dirac equation as its
    long-wavelength limit with an exact light cone (Feynman's checkerboard and successors), mass as a wall's
    reversal rate (a proton once in `1.3e19` frames, put in); a U(1) connection and whole-number charges
    forced on the grid's edges by a walker's unread phase (kinematics only); `N` from the flat Friedmann
    equation; `N` in atomic units, `N (m_p / M_Planck)² (m_e / M_Planck) = 2.54` (Dicke; Carr and Rees); the
    photons in the Hubble sphere, `4.448e87`; the ratio of gravity to electromagnetism between two protons,
    `(7.7e-20)² × 137 = 8.1e-37` (Dirac's large numbers); horizon entropy (Bekenstein and Hawking); time
    dilation (special relativity). On this record it gives the water cube's slope (about `0.19` m to `0.026`
    m), resting values against transient sizes, shot noise as the Record leaking back, the viewer's frame as
    the budget, and the fermion as a wall between cells (`OBJECT.md`, "What the frame explains").

    *Open, and what decides it* (`OBJECT.md`, "The frame"): the cell's size from the horizon entropy per cell; Lorentz
    covariance in three dimensions with interactions (evaluated: the partners add to the electron's slowing, `κ = −6.5584`, `LORENTZ2_RESULTS.md`; the term that restores the speed is owed); gravity's strength (Newton's constant is the choice of cell);
    the gauge groups, couplings and masses; the unification check (the three couplings cross only with
    superpartners, at
    `9.8e15`, `1.45e16` and `2.5e16` GeV, the textbook result).


## What the project has earned: the convergent-findings ledger

Each row is a convergent finding: the project's primitives or instrument arriving at a
result that belongs to another programme. The last column keeps every caveat. "Confirmation"
means the established value is known when the stake is frozen; "credited after the read"
means the prior art is not named in the stake. Standing is unchanged by appearing here.

| started from | arrived at, and whose it is | closeness and caveats | record |
|---|---|---|---|
| gauge-coupled DMRG on the exact-first stack, no meson input | the Schwinger model's vector-meson mass, the continuum value `1/√π` of QED in 1+1 dimensions | HIT (the stake was met), and a convergent finding: `0.553116` against `0.564190`, 2.0 %; confirmation; 1+1D only | `conformance/crystal/SCHWINGER3_RESULTS.md` |
| Fold II: the mass gap makes the far field free | a Yukawa-form decay of the residual between screened pairs, at the meson mass | HIT (the stake was met), and a convergent finding: rate at the gap to 0.6 % on both columns; confirmation against the banked mass | `conformance/crystal/SCHWINGER4_RESULTS.md` |
| the charge as the step of its field, on the massive Schwinger model | Coleman's 1976 result: at half a unit of background a unit charge moves freely in the bulk at finite positive cost | HIT (the stake was met), and a convergent finding: every stake met with plants firing; confirmation, not blind (the readings could have been interpolated beforehand) | `conformance/crystal/KINK0_RESULTS.md` |
| Fold III's price clause | the extensive magic density of the Schwinger vacuum, arXiv 2409.01789 (PRB 111, L081102, 2025) | HIT (the stake was met), and a convergent finding: converged density read at five couplings; credited after the read | `conformance/crystal/GF1_RESULTS.md` |
| colour as conserved integer lanes | the 1+1D hadron sectors of Silvi et al. (2019) and Hayata, Hidaka and Nishimura (2023) | exact colour-lane referee met on all six `N = 8` sectors; no runtime compared | `conformance/crystal/GF2A_QCD2_RESULTS.md` |
| exact diagonalisation from nuclear charges, no molecular input | textbook chemistry: H₂ binds, the H₃ barrier, water bent and saturated | on the staked branches; a minimal-basis model | `conformance/atomworld/SATURATION1_RESULTS.md`, `SATURATION2_RESULTS.md` |
| the same solver across H–Xe | Hund's rules | five rows refused on the convergence bar | `conformance/atomworld/ELEMENTS3_RESULTS.md` |
| the residual of an embedded two-body view | three-body dispersion in the Axilrod–Teller form, `−C/R⁹` | one constant fits three nodes to a few per cent, floor `1e-12`; one carrier, one basis | `conformance/water_observatory/EMBED2_RESULTS.md` |
| a derived liquid, predictions committed in advance | water's measured structure (Soper 2000; Skinner 2013): first O–O peak and hydrogen-bond count | HIT (the stake was met), and a convergent finding: `2.778 Å` inside `[2.65, 2.95]`; `3.375` bonds against `3.5`; three seeds; not a validated water model | `conformance/water_observatory/LIQUID2_RESULTS.md` |
| the same liquid's temperature scan | water's activation energy for diffusion, `19` kJ/mol | Arrhenius to 526 K; mobility a quarter of water's | `conformance/water_observatory/TSCAN1_RESULTS.md` |
| the closure search on the liquid, no chart named | hydrodynamics: the first-harmonic density modes with a transverse-current admixture | `R² ≥ 0.99` on every carrier; the search itself is Wu and Noé's (2020), adopted | `conformance/water_observatory/VIEW_SEARCH_RESULTS.md` |
| the engine's closed-direction search, head to head | the direction TICA returns (Pérez-Hernández and Noé 2013) | the same to `10⁻⁴` on the same inputs; the search added nothing over TICA | `conformance/water_observatory/SLOW2_RESULTS.md` |
| a search for the liquid's slow structural coordinate | tetrahedral order, Errington and Debenedetti's | credited after the read | `conformance/water_observatory/SLOW1_RESULTS.md` |
| the conservation law selecting the flux's carrier | the staggered (MAC) grid of finite-volume practice, 1965 | defect `0.735 → 0.164`; `ρ = 0.69` against the slab's `0.07`; one model liquid | `conformance/water_observatory/RESPONSE1_AMENDMENT_5.md`, `conformance/replace1/REPLACE1_RESULTS.md` |
| the rent of a driven closed mode | the fluctuation–dissipation relation: the driven rate equals the equilibrium one | `η = 4.4 × 10⁻⁴` Pa s both ways; one box | `conformance/water_observatory/RESPONSE1_RESULTS.md` |
| the model liquid's sound speed at the box wavevector | water's measured dispersion at that wavevector (Teixeira et al. 1985; Sette et al. 1996) | `2,800–3,300` m/s against roughly `2,500–3,200`; recognised after the read; the long-wavelength speed is not reached | `conformance/water_observatory/RESPONSE1_RESULTS.md` |
| the weak carried direction that is not conserved | the order parameter, Landau's | a reading of two sectors (tetrahedral order; the conscience sector) | `conformance/water_observatory/ORDER1_RESULTS.md` |
| pricing the T-gates in the light cone before the run | the published count exponent `0.396` of the stabilizer-rank decomposition (Bravyi and Gosset; Kissinger, van de Wetering and Vilmart) | `0.3962`; the decomposition is ported, so this confirms the port | `conformance/qasm/QVM_ACUITY1_RESULTS.md` |
| search, select, price applied to circuits | adaptive dispatch over simulation backends, García (arXiv:2607.27075) and de Colnet et al. (arXiv:2605.29944) | HIT (the stake was met), and a convergent finding: 77 of 80 within `2 ×` of the hand-picked method; credited after the read | `conformance/qasm/QVM_ACUITY2_RESULTS.md` |
| exact stabilizer-fidelity sweeps on states of at most three qubits | the alignment theorem of Bravyi et al. (2019, arXiv:1808.00128) | ratio `1.000000` on every pair; the theorem is credited after the read; no open territory tested | `conformance/rank/stabfid_mult_weighted.py`, `stabfid_complex_mult.py`, `stabfid_complex_6q_cuda.cu` |
| an exact screen of nine-variable Boolean functions | the cubic ceiling `196` of Brier and Langevin (2003) | none of `1,471` above it; says nothing about the global maximum | `conformance/rank/rm2_n9_evo_cuda.cu` |
| closure, view, defect and rent as one object | the same objects reached independently by "Six Birds" (Tsiokos 2026), with the ancestors named under "Credits and priority" | a two-way concept map; cross-validation not yet run | `conformance/omega/PRIOR_ART_CONVERGENCE.md` |
| the phase-map tool on solar-wind data, no driver named | Burton's 1975 driver of the ring current: the southward field and the electric field built from it | the campaign stands as EXPLORATORY (`TIERS.md` §1.5), and it did not credit Burton, which is a fault recorded here | `conformance/acd/ACD2_RESULTS.md` |
| the lattice Schwinger chain at zero staggered mass, the hidden mass `1/(8√x)` inserted and nothing fitted | Dempsey, Klebanov, Pufu and Zan's mass shift (arXiv 2206.05308) and the mass-perturbation formula of Coleman, Jackiw and Susskind with Adam's second order | HIT (four blind stakes met), and a convergent finding: the "massless" chain's gap excess is its hidden mass; the `μ = 0` over `μ = −¼` difference at `x = 7` is `0.084130` against `0.0845734`, and the cancelled chain sits on `1/√π` to `0.19 %` and `0.10 %` at `x = 7, 12.25`; their result, our confirmation at two new couplings on an open chain; 1+1D and vector-like only | `conformance/crystal/VACUUM_GAP1_RESULTS.md` |

**Read on branches, in notes, or landed on main since the table above was written.** Each
is marked with where it lives. None is in the count until it is a row above.

- The molecular probe arrives at the published mW water model (Molinero and Moore 2009):
  density `0.9985` against `0.997` g/cm³ and the cohesive energy (on main, pull request
  #51). Melting is a one-point calibration on main; a direct-coexistence bracket (265 to
  280 K) has no record on main or on any pushed branch.
- The shallow-water solver arrives at the linear standing-wave period, to `0.0014 %`, and at
  Stoker's 1957 dam-break plateau and shock position (on main, `km_referees.rs`).
- The new molecular core arrives at Stillinger–Weber silicon's cohesive energy and lattice
  constant, and at Sutton–Chen silver, gold and copper's cohesive energies, lattice
  constants and bulk moduli, the moduli within 10 % (on main, `species_md.rs`).
- A second instrument reproduces every banked number of the sibling study of flavoured
  leptogenesis, both of its kills included (on main: `conformance/baryo/`, `engine/crates/holon-baryo`).
- The lattice vacuum's gap and its hidden staggered mass: now a ledger row above (VACUUM-GAP-1,
  four hits). The three-coupling retrodiction is spent as support and is not a stake.
- The phase map applied to the matter–antimatter problem arrives at Sakharov's conditions;
  "dark is the base, light the dynamics on top, one shared variable" arrives at asymmetric
  dark matter with a dark mass near 5 GeV; the reader against washout arrives at the quantum
  Zeno crossover of Blanchet, Di Bari and Raffelt; working backwards from the observed ratio
  arrives at the Davidson–Ibarra floor on the heavy neutrino mass (a theory note,
  unreviewed).
- The two-portion reading of dark energy with one shared variable arrives at the known
  expansion–growth consistency relation of clustering and interacting dark energy (a note).
- A review of sixty failed results arrives at "the conserved fields with a short record of
  themselves are a closed view", which is the Mori–Zwanzig projection picture (a note; the
  reviewer credits it from memory).

**Hits.** Seventy-three stakes of the project's own are recorded in the root documents as met
(28 to 73 at the end of this file). Twenty-nine of them are also convergent findings and are marked so in the ledger. The count is of
what these documents state, not of every met gate in `conformance/`.

1. the Schwinger meson mass inside its frozen band, 18 of 18 points (`conformance/crystal/SCHWINGER3_RESULTS.md`);
2. the residual between screened pairs decaying at the banked mass (`conformance/crystal/SCHWINGER4_RESULTS.md`);
3. the magic of a fixed box independent of the volume around it (`conformance/crystal/GF1_RESULTS.md`);
4. the kink campaign's stakes, as a confirmation and not a blind read (`conformance/crystal/KINK0_RESULTS.md`);
5. the certified water molecule: a closed run of 893.8 fs against a window of 834 fs staked before the instrument existed (`CENSUS_RESULTS.md`);
6. the liquid's structure inside bands committed in advance (`LIQUID2_RESULTS.md`);
7. the observer-bootstrap biconditional, zero deviations at `n = 4, 5` (`conformance/omega/SELECTOR3_RESULTS.md`);
8. four of five forward predictions on held-out group orders (`conformance/selector/SELECTOR6_RESULTS.md`);
9. the cross-face law's held-out exact rationals, 21 or more with zero refit;
10. the deficit ladder's advance-staked occupancies;
11. the chemistry tower's staked branches and determinant counts, five of five (`conformance/atomworld/SATURATION3_RESULTS.md`);
12. sharded table assembly bit-identical, 12 of 12 (`conformance/atomworld/SATURATION3_RESULTS.md`);
13. the single-shot tableau bake-off, ahead on the worst circuit at 7 of 7 sizes (`conformance/qasm/BAKEOFF_PREREG.md`);
14. the truncation certificate on 450 of 450 runs (`conformance/qasm/QVM_ACUITY1_RESULTS.md`);
15. the dispatch within `2 ×` on 77 of 80 with the certificate on 80 of 80 (`conformance/qasm/QVM_ACUITY2_RESULTS.md`);
16. the cross-view check, 60 of 60 with zero violations on the run that passed (`conformance/qasm/QVM_XCHECK1_RESULTS.md`);
17. the selection rule on its plants, 20 of 20 (`conformance/scene/SELECT1_RESULTS.md`);
18. the two-sector walk's tests (a) to (f), committed before the module that passes them;
    test (e) carries one tolerance changed after its first run (`conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`).
19. the law of step order, `c = d ln Tr / d ln κ`, 12 of 12 cells with worst error `5.3e-5`, stake S1 (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`);
20. the constant-strength ladder giving zero, `D = 0.0` exactly at every rung in all 12 cells, stake S2 (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`);
21. the fixed-duration walk's order, sign and coefficient, order `1.00` to `1.02`, sign opposite to the earlier ladder, `−∫ρ(z) z⁻² dz` within 1%, stake S3 (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`).
22. the joining relation on the frame's own walk, FRAME-JOIN-1 J1: at inputs fixed in advance the walk gives `n* = 1.686e4` frames per Hubble time and a final horizon `1.979e61` cells, `1.929` times the measured `1.026e61`, inside the staked factor of 2 (`conformance/omega/FRAME_JOIN1_RESULTS.md`);
23. the lightest neutrino and its ordering, FRAME-JOIN-1 J2: `2.2404` meV from the measured horizon, normal ordering summing to `61.36` meV below the bound `64.2` meV and inverted ordering to `101.26` meV above it (`conformance/omega/FRAME_JOIN1_RESULTS.md`).
24. VACUUM-GAP-1, S1: the lattice chain at `μ = 0`, `x = 7`, `M_∞/g = 0.647223` against the formula's `0.648763` within the staked `1.0 %` (`conformance/crystal/VACUUM_GAP1_RESULTS.md`);
25. VACUUM-GAP-1, S2a: the cancelled chain at `μ = −¼`, `x = 7`, `M_∞/g = 0.563094` against `1/√π = 0.564190` within the staked `1.5 %` (`conformance/crystal/VACUUM_GAP1_RESULTS.md`);
26. VACUUM-GAP-1, S2b: the cancelled chain at `x = 12.25`, `M_∞/g = 0.563638` within the staked `1.5 %` of `1/√π` (`conformance/crystal/VACUUM_GAP1_RESULTS.md`);
27. VACUUM-GAP-1, SD: the arm difference at `x = 7`, `0.084130` against the formula's `0.0845734` within the staked `±0.0025` (`conformance/crystal/VACUUM_GAP1_RESULTS.md`).

The count after VACUUM-GAP-1: hits `23 + 4 = 27`; hits that are also convergent findings `6 + 4 = 10` (the four share one ledger row, a CONVERGENT FINDING on Dempsey, Klebanov, Pufu and Zan); ledger rows `23 + 1 = 24`; NEW unchanged.

**NEW.** Screened 2026-11-29 against Bravyi et al. (2019, sections 6.2 to 6.3): the alignment
criterion, and the `n = 9` and `n = 10` values it forces, are theirs (a CONVERGENT FINDING).
New, as far as the screen read: the enumeration of alignment over real 4-qubit Boolean and cubic
states on at most 6 qubits, `F(K_5^(3)) = 1/2`, and exact integer fidelity with a certified best
state at `n = 10` (published reach: `n = 9`, floating point). The exact laws on the project's own finite models (the cross-face rent law,
the lattice boundary fraction, the deficit ladder) were staked in advance, but nothing was
screened against them, so they are not counted either.

## Wagers

Each is a position chosen to be held, with its kill.

- **W1 — the law is substrate-general.** The cross-face rent law holds on EVERY exact finite
  substrate this engine can host, with its modulus computable from structure alone wherever
  the substrate's symmetry class is one the freeze names. *Kill:* one held-out substrate
  where a staked exact rational misses.
- **W2 — mixing quantization is a ring phenomenon.** At every exact ring scale the mixing
  moduli of in-ring unitaries are QUANTIZED (the `√2` and `√3` dichotomies are two rungs of
  one law). *Kill:* an in-ring unitary with intermediate modulus at a scale where the
  quantization is staked.
- **W3 — maximality under a frozen extension grammar.** One frozen Ω, the object's receipt
  format, continues to work on every larger evaluation WITHOUT
  structural replacement; extensions happen by derivable law, never by format replacement.
  An extension is LAWFUL only when it is: (1) definable from the existing Ω signature,
  admissible act vocabulary and boundary data; (2) functorial under Ω-isomorphism; (3)
  conservative, so that existing receipts and equivalences remain valid; (4) parameter-free
  apart from independently measured boundary data; (5) domain-independent; (6) preregistered
  before the domain's verdict data is inspected. A FORMAT REPLACEMENT is any required
  primitive or discriminator not derivable under these six rules. *Kill:* a domain requiring
  one. Separable: it kills W3 without touching W1, W2 or any measured claim. *Fence*
  (`conformance/omega/TOE_NULL1_RESULTS.md`): W3 is logically independent of "Ω uniquely
  generates the contents of physics". Ω separates the presented worlds (measured) and does
  not select among them (open); and any monotone rent-minimizing selector picks the
  identity, the dead world, so cost-alone generation is dead by demonstration and any
  selection principle must balance maintenance against productive organisation.
- **W4 — search, select, price holds everywhere the square does** (the formula is
  `OBJECT.md`, "The procedure, as arithmetic"). On every tier this engine hosts, exact or
  thermal, the search at the tier's cadence returns the closed sectors and their coupling;
  the tier's object is the sector its CONSUMER carries, of which the law the level above
  owes is one kind, and not the sector with the highest closure rank; it is licensed when
  its coupling to the dropped sectors is within budget; and one cell's certificate composes
  by locality. *Kill:* a tier whose object is a mixed direction of the search; a carrier the
  law selects that the level above cannot use; a non-local optimum on the cell graph; a
  coupling to a dropped sector outside budget. Measured on three rungs (the molecule; the
  fluid's chart; the fluid's flux, where closure and law ranked the candidates in opposite
  orders and the law was right). Open: the constraint case (reasoning) and nonlinear views.
- **W5 — the recursive factoring normal form.** Selection, and every operational move of
  the cross-view work (reuse of the closing witness, selection ordered by price, sideways
  agreement between independent views, gating a shared seam), is one recursive application
  of `Factors` (`OBJECT.md`, "One predicate"). The same four-part pattern (price before
  probing; the witness is the artifact; an independent-view cross-check; a gate on the
  shared seam) is read across the QVM (`engine/crates/holon/src/views.rs`), the drawing
  engine (`INTERFACE.md`), the scene certificate and the causal kernel. *Kill:* a carrier
  where price-ordered reuse breaks bit-identity beyond tolerance; an independent pair of
  views that violates `|a_A − a_B| ≤ ε_A + ε_B + τ` with no defect in either view or in their
  shared factor; or a consumer's residual that stays above budget after recursing over
  products within one regime.
- **The selection rule in compression form** (`OBJECT.md`, "One predicate"): a wager, passed
  on its plants and not passed blind on an unread carrier.
- **The cosmological rung** (`TIERS.md` §4): a wager.
## Credits and priority

The closure, autonomy, defect and organisational-closure concepts have established
ancestors (Barnett–Seth, Rosas, Shalizi–Crutchfield, Krakauer, Montévil–Mossio,
Kolchinsky–Wolpert, Kabernik, Dittrich, Livine), credited in
`conformance/omega/PRIOR_ART_CONVERGENCE.md` and in the Lean headers. A 2026 parallel
programme, "Six Birds" (Tsiokos; arXiv 2602.00134 and 2604.03239), has independently
converged on the core objects: lens and view, idempotence defect and closure defect,
ledgered maintenance, and a measured repair-collapses-the-defect result that is
maintenance-creates-what-it-maintains from the other side. The same file holds the two-way
map and the cross-validation protocol. The variational search for closed views is Wu and
Noé's (VAMP, 2020), with TICA and Markov-state models before it; the programme's
contribution there is the certificate around it, not the score. The selection rule's
ancestors are the information bottleneck and the causal state of computational mechanics.
Adaptive multi-backend circuit dispatch is García's and de Colnet et al.'s; the sibling
research repository's closure, view and rent ontology predates García's paper, the circuit
dispatch does not. Certified Pauli propagation follows arXiv 2510.22311 and 2611.15080.
External referees named for GF2: SU(2) lattice-gauge magic (arXiv 2606.14842, 2609.28634)
and Schwinger string breaking (arXiv 2601.08825). Further notes are in `PRIOR_ART.md`.

What this stance claims as its own is the SYNTHESIS as one continuously extending,
kill-disciplined instrument. Each convergence above is entered in the ledger with its
credit: evidence that the underlying object is real, and never a claim of priority.

## The position in one paragraph

On exact finite models, where every claim above but the water observatory's and the
quantum machine's timings lives, the Ω structure is not a proposal: its closure defect is
an order parameter (proved and measured), its maintenance cost is a law that predicts across
three domains (measured), its identity is act-relative with the extension mechanism itself
derived (proved), and its geometry sequence carries discrete general relativity through the
densest finite rungs (measured, advance-staked). On thermal carriers the object is found by
the standard slow-mode search and selected by its consumer: closure is cheap and carriage is
the tier. A thing has two portions, a static core carried by conservation and an organised
portion that is closed, priced and small, and every measured tier shows the split. When a
found view leaks, the leak names the next one: the liquid's cell chart leaked at one
molecular diameter, and the chart that carries the leak closes. The wager is that this
holds everywhere the square does and that the receipt format survives every larger
evaluation by lawful extension. That is a position, not a proof.

**What has been earned, and the standing bar.** Every physical measurement on this record
is a convergent finding: the instrument, starting from closure, the square and carriage, arrives at what
the field established. That is a validated instrument. Nothing on the record is yet NEW.
What would add a NEW entry is one of: the selection rule passing blind on an unread carrier;
a nontrivial quantitative bound or prediction forced before the data is read
(`CAMPAIGNS.md`); or a size of the organised portion predicted before it is read. No
credence is staked on it here; the kills decide.


**The frame's own walk, measured result:** the frame gives the matter excess at the grand-unification scale, `1.25e16` to `1.85e16` GeV, on three stakes met, and ties it to dark energy: the walk's frame counts give a final horizon of `8.8e60` to `1.9e61` cells against the measured `1.026e61`. It predicts the reader: a lepton-flavour interaction a thousand times the Standard Model's at `1e16` GeV. See the block at the end of `OBJECT.md`.


## Banked 2026-12-01: the unification lane and the washout stake

*Appended so no line above moves. The ledger and the hits list above continue here.*

**Ledger rows 25 to 30** (convergent findings, credited by name):

| started from | arrived at, and whose it is | closeness and caveats | record |
|---|---|---|---|
| a conserved count with whole charges, a chiral spectrum, one irreducible representation of a compact simple group | SO(10)'s 16 as the smallest home of one generation, SU(5)'s `5bar + 10`, E6's 27, and `sin²θ_W = 3/8`: Georgi and Glashow; Fritzsch and Minkowski; Georgi; Gürsey, Ramond and Sikivie | HIT on G1, G2, G3; exhaustive over rank ≤ 8, dimension ≤ 32, regular embeddings | `conformance/unify/GROUP1_RESULTS.md` |
| the six anomaly conditions over every chiral set to 16 states | the generation's hypercharges unique given its multiplets: Geng and Marshak; Minahan, Ramond and Warner; Babu and Mohapatra; Lohitsiri and Tong | exhaustive on the bounded alphabet (`|6Y| ≤ 6`); the counts by size and the 14-state family are this search's | `conformance/unify/CHARGES1_RESULTS.md` |
| one Yukawa coupling at the engine's `M_U`, fixed by the tau mass | top–bottom–tau unification at large `tan β`: Ananthanarayan, Lazarides and Shafi; Hall, Rattazzi and Sarid; `α_s(M_Z)` and the proton scale from `α_U` | HIT on `m_t` (`174.8` against `172.57` GeV), `α_s` (`0.1196` against `0.1179`) and `m_p` (`0.977` against `0.938` GeV) | `conformance/unify/MASSES1_RESULTS.md` |
| the engine's `M_U`, `α_U`, `y_U` and coupling window | Yukawa-unified SO(10) wants a heavy spectrum with a bino or stau lightest: Baer and Ferrandis; Blažek, Dermíšek and Raby | HIT on S3 (3,851 survivors); one-loop soft terms, tree-level masses | `conformance/unify/SPECTRUM1_RESULTS.md` |
| the node finder on the three-axis walk | `2³` doublers with zero net chirality: Karsten and Smit; Nielsen and Ninomiya | HIT on N1; exact at the zone corners | `conformance/unify/GENERATIONS1_RESULTS.md` |
| SU(2) and SU(3) links on the walk's chain, no `C_F` put in | the 1+1D string tension `(g²/2) C_F`: Casimir scaling, the textbook result | HIT on S3: slope/`C_F` = `0.999996` for both groups; 1+1D | `conformance/unify/LINKS1_RESULTS.md` |

**Hits 28 to 47:**

28. GROUP1 G1: the chiral anomaly-free single representations of dimension ≤ 32 are exactly SO(10)'s 16, 16bar and E6's 27, 27bar (`conformance/unify/GROUP1_RESULTS.md`);
29. GROUP1 G2: SU(5) holds a generation only as `5bar + 10` (`GROUP1_RESULTS.md`);
30. GROUP1 G3: `sin²θ_W = 3/8` for SU(5), SO(10) and E6 (`GROUP1_RESULTS.md`);
31. RUNNING1: the strong coupling at the two-loop meeting point, `D = −0.127` inside `|D| ≤ 0.69` (`conformance/unify/RUNNING1_RESULTS.md`);
32. MASSES1: `m_t = 174.79` GeV inside `[158.0, 189.9]` (`conformance/unify/MASSES1_RESULTS.md`);
33. MASSES1: `α_s(M_Z) = 0.1196` inside `[0.1136, 0.1256]` with no measured `α_s` used (`MASSES1_RESULTS.md`);
34. MASSES1: `Λ⁽³⁾ = 351.8` MeV inside `[268.8, 445.5]` (`MASSES1_RESULTS.md`);
35. MASSES1: the proton mass `0.977` GeV inside `[0.746, 1.237]` (`MASSES1_RESULTS.md`);
36. SPECTRUM1 S1: gaugino ratio `1 : 1.900 : 5.265` inside the staked bands (`conformance/unify/SPECTRUM1_RESULTS.md`);
37. SPECTRUM1 S3: survivors exist, 3,851 (`SPECTRUM1_RESULTS.md`);
38. SPECTRUM1 S4: the coupling window holds `0.365` of the symmetry-breaking points, inside `(0, 0.5)` (`SPECTRUM1_RESULTS.md`);
39. SPECTRUM1 S6: 3,440 of 3,851 survivors pass the LHC limits, and some fall below them (`SPECTRUM1_RESULTS.md`);
40. SPECTRUM1 S7: `p → K⁺ ν̄` median `4.71e27` yr, inside `[1e24, 1e31]` (`SPECTRUM1_RESULTS.md`);
41. GENERATIONS1 N1: 8 Weyl nodes, 4 of each chirality, speed one cell per frame (`conformance/unify/GENERATIONS1_RESULTS.md`);
42. GENERATIONS1 N2: 2 orbits of 4 under the chirality-keeping symmetries (`GENERATIONS1_RESULTS.md`);
43. GENERATIONS1 N3: no family of three under the walk's exact group; the symmetric step gives `1 + 3 + 3 + 1` (`GENERATIONS1_RESULTS.md`);
44. LINKS-1 S1: the U(1) chain against the dense reference to `2.74e-13` (`conformance/unify/LINKS1_RESULTS.md`);
45. LINKS-1 S2: exact colour singlets in 20 of 20 cells (`LINKS1_RESULTS.md`);
46. LINKS-1 S3: Casimir scaling of the string, slope/`C_F` = `0.999996` for SU(2) and SU(3) (`LINKS1_RESULTS.md`);
47. the washout stake above 46: the crossing at `K = 55.25` and `55.24` inside the blind window `54.8` to `55.5` (`conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`, "K = 50 to 60").

The count after this section: hits `27 + 20 = 47`; hits that are also convergent findings `10 + 9 = 19` (GROUP1 three, MASSES1 three, SPECTRUM1 one, GENERATIONS1 one, LINKS-1 one); ledger rows `24 + 6 = 30`; NEW unchanged. Two more measured results stand beside the count without a stake of their own: the cell's length, `3.25` to `3.71` Planck lengths (`conformance/unify/CELL1_RESULTS.md`), and the order coefficient's limit `c_∞ = 1`, whose forecast at `K = 50` to `60` landed within `0.0004` at `p = 0.5` (`conformance/unify/ORDER_LIMIT1_RESULTS.md`).

**Ledger rows 31 and 32** (TRIPLET1, 2026-12-01):

| started from | arrived at, and whose it is | closeness and caveats | record |
|---|---|---|---|
| the engine's two-loop running on SPECTRUM1's 3,851 survivors, each with its own thresholds | the colour-triplet mass that unification allows and the `K⁺ ν̄` lifetime it gives: Murayama and Pierce (hep-ph/0108104) | HIT on T2 and T4: median `M_HC = 6.17e15` GeV, median lifetime `6.6e26` yr | `conformance/unify/TRIPLET1_RESULTS.md` |
| the Dimopoulos–Wilczek texture with `M' = r λ⟨45⟩`, no gauge condition | the suppression `τ ∝ 1/r²`: Babu and Barr (hep-ph/9306242) | HIT on T7: `r = 8.93e-4` at the median survivor | `conformance/unify/TRIPLET1_RESULTS.md` |

**Hits 48 to 58:**

48. TRIPLET1 T2: `M_HC = 7.84e15` GeV at one scale and a survivor median of `6.17e15`, inside their bands (`conformance/unify/TRIPLET1_RESULTS.md`);
49. TRIPLET1 T3: `M_HC` moves by `×1.364` and `×0.729` at `±1σ` of `α_s`, inside the staked bands (`TRIPLET1_RESULTS.md`);
50. TRIPLET1 T4: `p → K⁺ ν̄` median `6.60e26` yr inside `[5e25, 1e27]` (`TRIPLET1_RESULTS.md`);
51. TRIPLET1 T6: with the couplings meeting, the Dimopoulos–Wilczek effective mass is `1.000` to `1.105` of `M_HC` over `r = 1e-3` to `1` (`TRIPLET1_RESULTS.md`);
52. TRIPLET1 T7: the ratio `r = 8.93e-4` inside `[5e-4, 2e-3]` (`TRIPLET1_RESULTS.md`);
53. TRIPLET1 T8: `ΔK = 3.06` inside `[2.8, 3.8]`, `23.6σ` of `α_s` (`TRIPLET1_RESULTS.md`);
54. TRIPLET1 TC1: the charge-allowed bilinears of each component of the 10 as written before the run, `T` 3, `T̄` 2, `D` 2, `D̄` 2 (`TRIPLET1_RESULTS.md`);
55. TRIPLET1 TC2: `16 × 16 = 126 + 120 + 10`, each once (`TRIPLET1_RESULTS.md`);
56. LORENTZ1 theorem T1: the split walk's photon response vanishes identically, `Z_E`, `Z_B`, `Π_L` at `1e-17` (`conformance/unify/LORENTZ1_RESULTS.md`);
57. LORENTZ1 gauge invariance: the vertex's Ward identity below `1e-14` at eight transfers, both plants failing it (`LORENTZ1_RESULTS.md`);
58. LORENTZ1 axis symmetrisation, as a construction: the ordering average removes the 24 % single-ordering spread (`LORENTZ1_RESULTS.md`).

The count after TRIPLET1 and LORENTZ1: hits `47 + 11 = 58`; hits that are also convergent findings `19 + 3 = 22` (T2, T4, T7); ledger rows `30 + 2 = 32`; NEW unchanged. Two results the TRIPLET1 record names as new stand beside the count until they are screened: gauge unification pins the Dimopoulos–Wilczek effective mass, and `p → e⁺ π⁰` at the survivors (median `1.43e35` yr). LORENTZ1's measured `κ = −3.063` (split walk) and `−4.690` (Cayley walk) stand there too.

**Ledger rows 33 to 35** (RCHARGES1 and SPLIT1, 2026-12-01):

| started from | arrived at, and whose it is | closeness and caveats | record |
|---|---|---|---|
| an exhaustive integer search over discrete R symmetries `Z_N^R`, `N = 3` to `48`, on SO(10)'s 16 and 10, with the SU(3) and SU(2) anomalies universal | the one `Z_4^R` that commutes with SO(10) and forbids the proton operator and the Higgsino mass: Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange (arXiv:1009.0905) | HIT on R1 and R2: the solutions are `(N, q, h) = (4, 1, 0)` and `(4, 3, 0)` only; two anomaly conditions imposed, not all | `conformance/unify/RCHARGES1_RESULTS.md` |
| the same search on the two-ten texture, the 45 carrying a charge and breaking the symmetry to `Z_gcd(N, a)` | no R symmetry survives in a four-dimensional unified theory: Fallbacher, Ratz and Vaudrevange (arXiv:1109.4797) | HIT on R3 and R4: 0 of 1,726 textures forbid the proton operator or the Higgsino mass; one texture family, not the general theorem | `conformance/unify/RCHARGES1_RESULTS.md` |
| the engine's spectrum with the Higgsino mass as input and scalars to 2,000 TeV | heavy scalars carry the triplet-mediated decay past the bound: Hisano, Kobayashi, Kuwahara and Nagata (arXiv:1304.3651) | HIT on H3 and H4: 83 points clear `5.9e33` yr, from a scalar scale of 150 TeV; tree-level Higgs mass | `conformance/unify/SPLIT1_RESULTS.md` |

Hits 59 to 66:

59. RCHARGES1 R1: the solution set over `N = 3` to `48` is `{(4, 1, 0), (4, 3, 0)}` (`conformance/unify/RCHARGES1_RESULTS.md`);
60. RCHARGES1 R2: at both, `16 16 16 16`, `10 10` and the three matter-parity-breaking terms are forbidden (`RCHARGES1_RESULTS.md`);
61. RCHARGES1 R3: 0 of 1,726 two-ten textures keep a symmetry that forbids the proton operator (`RCHARGES1_RESULTS.md`);
62. RCHARGES1 R4: 0 of 1,726 keep one that forbids the Higgsino mass (`RCHARGES1_RESULTS.md`);
63. SPLIT1 H1: with the bottom threshold kept, 17 survivors and none clears `5.9e33` yr (`conformance/unify/SPLIT1_RESULTS.md`);
64. SPLIT1 H3: with it dropped, 83 of 257 survivors clear (`SPLIT1_RESULTS.md`);
65. SPLIT1 H4: the smallest clearing scalar scale is `149.9` TeV, inside `[60, 600]` (`SPLIT1_RESULTS.md`);
66. SPLIT1 H5: the largest bottom threshold at a clearing point is `0.0001`, below `0.10` (`SPLIT1_RESULTS.md`).

The count after RCHARGES1 and SPLIT1: hits `58 + 8 = 66`; hits that are also convergent findings `22 + 6 = 28` (R1 to R4, H3, H4); ledger rows `32 + 3 = 35`; NEW unchanged. The scaffold's kernel gates (`engine/kernel/S0_RESULTS.md`, `S1_RESULTS.md`) are engineering gates and are not counted here.

**Ledger row 36** (TRIPLET-C1, 2026-12-01):

| what was run | the published result reached | verdict | record |
|---|---|---|---|
| the engine's two-loop running over 3,851 survivors with a tower of orbifold levels in place of the triplet's threshold, and an exhaustive count of `Z_4^R`-allowed terms | the triplet has no zero mode on the interval and dimension-five proton decay vanishes by an R symmetry: Kawamura (hep-ph/0012125); Hall and Nomura (hep-ph/0103125) | HIT on C5: 54 allowed terms, 0 baryon-violating, the triplet's propagator element exactly zero; the discrete `Z_4^R` in place of their `U(1)_R` | `conformance/unify/TRIPLET_C1_RESULTS.md` |

Hits 67 to 73:

67. TRIPLET-C1 C1: 3,649 of 3,851 survivors have a solution, `0.9475`, inside `[0.70, 0.97]` (`conformance/unify/TRIPLET_C1_RESULTS.md`);
68. TRIPLET-C1 C2: at the median the tower is one level, `ln(M_s/M_c) = 0.2441`, inside `[0.10, 0.45]` (`TRIPLET_C1_RESULTS.md`);
69. TRIPLET-C1 C2b: a tower of 100 levels needs `alpha_s = 0.1087`, inside `[0.105, 0.113]` (`TRIPLET_C1_RESULTS.md`);
70. TRIPLET-C1 C3: `M_c = 7.830e15` and `M_s = 9.994e15` GeV at the median, inside their bands (`TRIPLET_C1_RESULTS.md`);
71. TRIPLET-C1 C4: with matter on the unified wall `0.5533` of survivors fall below Super-Kamiokande's bound counting levels sharply and `0.3891` with the zeta rule; no heavy vector on the horizon wall (`TRIPLET_C1_RESULTS.md`);
72. TRIPLET-C1 C5: the kaon channel is zero (`TRIPLET_C1_RESULTS.md`);
73. TRIPLET-C1 C6: the Higgsino mass is forbidden under `Z_4^R` and allowed once it breaks, counts 0 and 1 (`TRIPLET_C1_RESULTS.md`).

The count after TRIPLET-C1: hits `66 + 7 = 73`; hits that are also convergent findings `28 + 1 = 29` (C5); ledger rows `35 + 1 = 36`; NEW unchanged.

74. LORENTZ2 K1: the total `kappa = -6.5584`, inside `[-6.75, -6.38]` (`conformance/unify/LORENTZ2_RESULTS.md`);
75. LORENTZ2 K2: the Yukawa part with the vertex after the frame is `0.0885434`, inside `[0.084, 0.093]` (`LORENTZ2_RESULTS.md`);
76. LORENTZ2 K2b: with the vertex before the frame it is `0.0949466`, inside `[0.090, 0.100]` and `0.0064` above K2 (`LORENTZ2_RESULTS.md`);
77. LORENTZ2 K3: the Cayley arm's Yukawa part is `0.0853215`, inside `[0.081, 0.090]` (`LORENTZ2_RESULTS.md`).

The count after LORENTZ2: hits `73 + 4 = 77`; hits that are also convergent findings `29`; ledger rows `36`; NEW unchanged.
