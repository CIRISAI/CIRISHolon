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

## Standing rules

These govern how every claim below was made and how the next one will be.

- **Every constant is a price measured in a regime.** A frame count, a settling band, a
  drift bar, a density or momentum bin, a label for a circuit family: each was set in one
  regime and failed when carried to another. No constant travels without its regime.
- **Stakes and plants come before the run.** A bar is never set from the read it grades. A
  gate that cannot fire on a plant is refused. A fault in a preregistration is fixed in a
  change committed on its own before the read, and the frozen version is run beside it.
- **The search of the literature is the first step of every freeze**, before the stakes.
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
  orders confirmed, the fifth fired). An earlier funnel died on its own base rate, 94.4 %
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
  claim. At `x = 16` the variance gate refuses every `N ≥ 16`. A re-finding of prior art
  (PRB 111 L081102).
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
statistical over staked windows with declared budgets; the law's gap to MB-pol is 3.4× its
own error (`COMPARE0_RESULTS.md`). Records are in `conformance/water_observatory/` unless a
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
  (`VIEW_SEARCH_RESULTS.md`; the search is Wu and Noé's, credited). The six slowest closed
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
  helps, so it is not a memory. This is the staggered grid of finite-volume practice, with
  its reason measured. The 50 m/s arm relaxes overdamped; at 200 m/s density and current
  oscillate at about 720 fs, outside linear response. The model's sound speed at this
  wavevector (`0.27 Å⁻¹`) is `2,800–3,300` m/s, about what water does there; its
  long-wavelength speed is reached by no box on this record. The driven shear rent,
  `η = 4.4 × 10⁻⁴` Pa s, equals the equilibrium read.
- **The removability gate is in the engine** (`conformance/replace1/REPLACE1_RESULTS.md`):
  one Rust function for the fluid, the reasoning chains and the circuits, reproducing the
  banked `0.1800`, eighteen order-parameter increments to the fourth decimal, and 76 removed
  gates exactly. "Carried" there is a statement about a price. With ordered admission the
  hydrodynamic block survives alone on every seed, the structural block is dropped at
  `≤ 0.003`, and the conscience block survives on the chains at `+0.016` with a clean null.
  Two of its bars were set from the read they graded and are recorded as such.
- **Two re-findings with prior art found late**: the magic density (above) and tetrahedral
  order as the slow coordinate (`SLOW1_RESULTS.md`). A learned dictionary integrated into the
  search was killed by its own planted-variable plant (`SLOW2_RESULTS.md`); fixed and frozen,
  it awaits fresh seeds (`SLOW3_PREREG.md`).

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
  costs more than the run it selects (`0.7–8` ms to pick runs of `40 µs–2 ms`). Adaptive
  dispatch over these backends is prior art (García, arXiv:2607.27075; de Colnet et al.,
  arXiv:2605.29944) and is credited, not claimed.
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
  qubits confirm a known theorem and are oracle checks only.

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
  bounds. Its molecular probe (`engine/crates/holon-render/src/mw_water.rs`) simulates ONLY
  mW water, refereed against the published mW model: density `0.9985` g/cm³ against `0.997`;
  cohesive energy `10.05` kcal/mol; melting bracketed between 265 and 280 K by direct
  coexistence against the published 274.6 K. The probe's other substance entries (Si, Ar,
  CO₂, Fe, Au) rescale the box and relabel the energy while the force and integration code
  reads water's constants: those substances are not simulated, and no melting or boiling
  point is measured for them. A per-substance core with real silicon, silver, gold and
  copper potentials is in progress and is not on the main branch. The melting and boiling
  points the cube uses are one-point calibrations to the mW model, not measurements. The
  nuclear binding number it displays is a proxy (`TIERS.md` §1, the nucleus row).
- **The cube's fluid solver, on a branch not yet merged.** With mean-plus-slope coarse
  blocks, a 1 m standing wave stays within `0.026` m of the fine solver against a `0.25` m
  budget. The fine shallow-water solver passes three outside referees (standing-wave period
  to `0.0014 %`, the Stoker dam-break plateau and shock position, a lake at rest); its shock
  is smeared over about 14 cells and a standing wave loses `1.6 %` of its amplitude in half
  a period.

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
- **The cosmological rung** (`TIERS.md` §4): a wager with no instrument.

## Open

Named and unclaimed.

- From the exact programme: Theorem 2's general mechanization; T1's general converse; the
  continuum limit of the deficit ladder; 3+1 constraints; deriving the dynamics FROM closure;
  the informed-rent object with its restriction stated as information, not symmetry.
- From the water observatory: whether density plus momentum closes at ANY cell size on this
  model at equilibrium; the readout cadence of a fluid element (a cell's own relaxation time
  is the candidate, to be derived before a larger box); the Stokes–Einstein violation (about
  `5×` at `k = 0.27 Å⁻¹`) and whether `η(k → 0)` closes it; locality on the cell graph, the
  one hypothesis the composition theorems leave; nonlinear views, which a bound linear in
  its dictionary under-scores; the model's long-wavelength sound speed.
- **Freezing.** No measurement on this record establishes anything about crystallisation or
  about the hydrogen-bond network under it (`TIERS.md` §6).
- **Driven and cross-system coordination.** The two campaigns aimed at Phase II and Phase III
  are exploratory only (`TIERS.md` §1.5).
- **The nucleus.** A declared input; nothing is derived.
- **The weak-coupling vacuum's magic** (`x = 16` past `N = 12`), which needs a compressed
  Pauli matrix-product state or perfect Pauli sampling, named and not built.
- **What supplies the consumer when no one declares one.** Quantum Darwinism (Zurek 2003,
  2009; Blume-Kohout and Zurek 2006) addresses this through redundant recording across
  fragments of an environment, and that is in tension with the removability gate, which
  prices unique information. Whether conserved charges or order parameters have high
  classical redundancy is an untested stake, not a finding.
- **The reasoning-trace dictionary**: the transfer target is named and nothing is claimed.
- **Whether the organised share rises with tier**: unmeasured (`OBJECT.md`, "Two portions").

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
kill-disciplined instrument. Convergence, where confirmed, is corroboration that the
underlying object is real.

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

**The standing bar between re-finding and discovering.** Every physical measurement on this
record re-finds known physics. The instrument is validated and is not yet a discovering one.
What would change that sentence is one of: the selection rule passing blind on an unread
carrier; a nontrivial quantitative bound or prediction forced before the data is read
(`CAMPAIGNS.md`); or a size of the organised portion predicted before it is read. No
credence is staked on it here; the kills decide.
