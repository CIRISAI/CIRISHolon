# CIRISHolon

A physics and graphics engine in which every level of detail is meant to be a certified
view of the level below, from WASM in a browser up to large clusters, with the same
deterministic, auditable results at every scale.

**What the project has earned so far.** Its purpose is to say what is real, and the test of
that is whether its primitives (closure, the commuting square, carriage, the two portions)
reach what the field has already established without being told the answer. Each such
arrival is a CONVERGENT FINDING, credited by name to the programme it belongs to. On the
main branch the record holds 32 convergent findings, 58 hits (stakes of the project's own,
typed before the read, that landed inside their bars), and no result counted as NEW (one
candidate). Further convergent findings read on branches and in notes
are listed beside the ledger (`STANCE.md`, "What the project has earned: the
convergent-findings ledger").

**What the results mean.** At every scale the project can test, the world reads as conserved
quantities, a short memory of them, and a reading rate. The first is established by
convergence on the main branch; the second by convergence with the Mori–Zwanzig picture, in
a note not on the main branch. Everything unexplained (the size of the matter asymmetry, the
size of dark energy's organised share, whether any organised variable is ever independent of
that memory) sits in the third, which is the project's reading and is probed by two staked,
unread tests.

**The frame.** The universe runs at a frame rate, and the frame rate forces what is seen. On
the frame's own walk (frames of fixed duration) the matter excess comes from decays at the
grand-unification scale: `5.56e4` to `2.55e4` frames per Hubble time, `1.25e16` to `1.85e16`
GeV, and no lower than `1.25e16` GeV. The same frame counts give dark energy: with `N × n* =
4.883e65` the final horizon is `8.8e60` to `1.9e61` cells, and the measured `1.026e61` sits at
`n* = 4.76e4` and `1.35e16` GeV, with a lightest neutrino of `2.24` meV. The reader is
predicted: a reader rate of `0.03` to `0.5` of the expansion rate, where the Standard Model's
tau Yukawa gives `2.5e-5`; the frame predicts a lepton-flavour interaction a thousand times
stronger at `1e16` GeV, a tau Yukawa of `0.4` to `0.7`, Yukawa unification at tan β of 45 to
55. Measured in a leptogenesis model, on three stakes committed before the runs and met, and on two more, FRAME-JOIN-1 (a final horizon `1.929` times the measured one, inside the staked factor of 2; normal neutrino ordering, summing to `61.36` meV)
(`conformance/baryo/overshoot1/CONST_TAU_WALK.md`). The difference between the two orders of a
step is the change in the read's strength per frame times the yield's sensitivity, `c = d ln Tr
/ d ln κ`: 12 of 12 cells, worst error `5.3e-5`; on the walk it is first order in one over the
frame count, with coefficient `−∫ρ(z) z⁻² dz`, predicted and measured within 1%. Beneath these
stands the grid's arithmetic: in frame units the cosmological constant is `3 / N²` with `N =
1.026e61` the horizon's final size in cells, `n / N = tanh(3t / 2N)`, the dark-energy fraction
`0.8276² = 0.685`, the age `8.075669e60` frames and the Record's capacity `π N² = 3.307e122`
nats, the horizon's entropy; `N` follows from the flat Friedmann equation and the matter the
frame counts, `1.024e61` beside `1.026e61` (`OBJECT.md`, "The frame").

The lead's judgement of where the weight sits among the rival readings is a
table in `OBJECT.md`. All ten statements, with their standings, are in `STANCE.md`, "The current
understanding".

## What a holon is

The engine's unit is the **holon**: a component that is at once a whole (it runs its own
dynamics) and a part (it is a coarse reading of finer holons). A **tier** is not a
separately authored physics module. It is a *view* `v` of the tier below, a lossy reading
of its state, and it is admitted only when two things hold.

- It is **closed**: some update `h` on the coarse readings reproduces what the fine dynamics
  `T` does, `v ∘ T = h ∘ v`, within a stated budget. This is `Closed` in
  `lean/CIRISHolon/Object.lean`.
- It is **carried**: its consumer, the thing that reads it (in the physical tower, the law
  of the tier above), loses more than the budget when the view is taken away. A view that
  is closed and not carried is a sector, not a tier.

Both are one predicate in Lean, `Factors v q ≔ ∃ h, q = h ∘ v`: closure is
`Factors v (v ∘ T)`, and a summary `s` is carried over a baseline `w` when `w` alone does
not factor the consumer's target and `w` with `s` does. A generated scene, which has no
motion to close over, is certified differently (`OBJECT.md`, "The scene certificate").

What this buys as engineering:

- **A coarse tier may run in place of a fine one, with a tested budget.** The budget for the
  approximation (non-expansiveness, `K ≤ 1`) is tested, not assumed.
- **Failures are certificates.** When a coarse view is wrong it is wrong in exactly one way:
  two fine states the view cannot tell apart that evolve to readings it can. The conformance
  harness hunts those witness pairs directly (`nonfactoring_iff_not_closed`).
- **Charts carry their condition numbers.** A near-cancelling aggregate (for example the net
  momentum of a settled region) amplifies noise by the inverse of its coherence, exactly.
  Such quantities are never exposed as engine state without their conditioning declared.
- **Maintenance is priced, never tuned.** Refresh and decay budgets follow a closed-form law
  (`Ginf`, `Wstar`): choose a retention target and the dose is computed.
- **The quantum boundary is stated.** The classical engine is the diagonal retract of a
  quantum carrier. Classical circuits run at mesh cost and stabilizer circuits in a closed
  tableau view; past the point where coherence makes closure impossible (a theorem) the
  engine spends known-exponential resources, delegates to hardware, or refuses by name.

## What is established and what is a wager

The three documents below carry this in full. In brief:

- **Proved** (Lean 4 with Mathlib, 36 files, no `sorry`): the closure and factoring
  theorems, budget composition, the stabilizer stratum's closure, the scene certificate's
  section law, and a three-regime map of coordination. The map is a formal taxonomy; it does
  not show which regime a physical system is in.
- **Measured**: exact results on finite models (a gravity sequence on finite groups, a rent
  law across three domains, the Schwinger model's meson mass to 2.0 % of the continuum, a
  chemistry tower from exact diagonalisation); a tier ladder from the gauge vacuum in 1+1
  dimensions to a model liquid's hydrodynamics, with each tier's carried and dropped sectors
  priced; and a quantum virtual machine whose views carry certificates. The liquid is a
  derived minimal-basis model and is not real water. The nucleus is a declared input.
- **Convergent findings, and nothing yet new**: every physical measurement on the record
  arrives at known physics, credited to whose it is, and none is new. What the programme has produced of
  its own is the gate, with plants, stakes frozen before a run, and the closed-against-carried
  split measured.
- **Wagers**: that the procedure holds on every tier, that the receipt format survives
  larger evaluations by lawful extension, and a cosmological reading that has no instrument.

Read next:

- `OBJECT.md`: the contract. Definitions, design rules, the strongest case for the idea
  with the kill for each part, and the current judgement of where the weight sits.
- `TIERS.md`: the ladder. Each tier's carried object, dropped sectors, prices and status,
  the quantum machine's views, and what is owed.
- `STANCE.md`: every claim sorted by strength (proved, measured, wager, open), with its kill.

## Repository layout

- `lean/`: the contract as machine-checked theorems, under a pinned Lean 4 toolchain and
  Mathlib revision. `Object.lean` (the question, factoring, conditioning, rent, the diagonal
  and its wall), `Tiers.lean` (stacking algebra), `Tier.lean` (the certified boundary as a
  bundle), `Transport.lean` (re-rooting and the certificate fence), `Mixing.lean` (why
  stochastic tiers self-heal and deterministic ones never do), `Budget.lean` (error
  composition; the `K ≤ 1` linear budget), `Stabilizer.lean` (the Clifford stratum's closure
  kernel and the magic wall), `SceneCert.lean` (the certificate of a generated scene).
- `conformance/`: the acceptance battery and the measurement records, one directory per
  campaign family. Benchmarks against the field's own tools are in
  `conformance/BENCHMARKS.md`.
- `engine/`: the Rust crates (see `engine/ENGINE.md`). The predecessor crates are working
  and gated by their own script, and are not yet certified tier by tier; any crate touched
  enters the battery at that touch.
- `docs/`: the browser pages, built on the committed WASM and the `holon-draw` drawing
  layer: the workbench, the atom viewers, the ladder, and the water cube.
- `LESSONS.md`: binding design rules distilled from measured failures. Read before writing
  any tier.
- `GANTT.md`, `GANTT2.md` and the later `GANTT` files: the build graph and the running log
  of campaigns. They are logs and keep their history.

## Running the checks

Continuous integration runs these (`.github/workflows/verify.yml`):

```
cd lean && lake build && lake env lean Audit/AxiomAudit.lean
cd engine && ./ci-gates.sh
```

The first builds the Lean tree and audits every theorem's axioms. The second needs the
`wasm32-unknown-unknown` and `wasm32-wasip1` Rust targets and Python with numpy; it builds
and tests the crates and runs the page checks. The workbench page check also runs alone,
with no build, against the committed WASM:

```
node docs/workbench/smoke.mjs
```

## Live pages

- **The workbench** (`docs/workbench/`): the certified molecular scene and the bands below
  it, each labelled with what is measured and what is declared.
- **The water cube** (`docs/water-cube/`): a 64³ GPU fluid with a mass-conserving
  volume-of-fluid interface, drawn by `holon-draw` on WebGL2. It is an engineering artifact,
  not a certified tier. Its molecular level simulates water (the mW model), refereed
  against the model's published values; other materials (silicon, silver, gold, copper) are
  in progress. The melting and boiling points it uses are calibrations to the mW model, not measurements.
  Details are in `STANCE.md`, "Toy checks and engineering artifacts".

## License and ethical use

CIRISHolon is licensed under the **GNU AGPL-3.0** (see `LICENSE`). This project is intended
for **ethical use cases only**, as understood by the [CIRIS Covenant](https://ciris.ai). We
state precisely how that intention binds, because pretending a copyright license can carry
it would be false:

- **The code license is pure AGPL-3.0, with no added restrictions.** The AGPL grants its
  freedoms without discrimination by field of use, and its terms (§7, §10) do not permit
  bolting an ethics clause onto it; a license modified to do so would no longer be the AGPL
  and would be incompatible with the ecosystem this project belongs to. The AGPL's network
  copyleft is itself the structural safeguard we rely on most: anyone operating a modified
  CIRISHolon as a service must offer its source to that service's users.
- **The name is where the ethics gate is enforceable.** "CIRISHolon" and the CIRIS marks may
  be used only by deployments consistent with the CIRIS Covenant. Forks are welcome under
  the AGPL; calling an unethical deployment by this project's name is not.
- **The community is governed by the Covenant.** Contribution, maintainer support,
  partnership, and any commercial licensing beyond the AGPL are extended only to
  Covenant-aligned uses, at the maintainers' discretion.

If your use case needs a grant the AGPL does not give, the ethical-use review IS the
licensing conversation: contact the maintainers.

## Relationship to CIRISOntology

The founding theorems in `lean/` were transplanted from
[CIRISAI/CIRISOntology](https://github.com/CIRISAI/CIRISOntology), where they were
developed, machine-checked, and pressed against measurement campaigns (a quantum device, a
thermodynamic memory dataset, and the predecessor engine). That repository is the research
programme; this one is the engine. They are deliberately decoupled: the only dependency is
the pinned conformance contract, and misfits found here are reported back there.

## Convergent work

An independent 2026 programme, **"Six Birds"** (Ioannis Tsiokos; arXiv
[2602.00134](https://arxiv.org/abs/2602.00134),
[2604.03239](https://arxiv.org/abs/2604.03239); code at
[ioannist/six-birds-agent](https://github.com/ioannist/six-birds-agent)), arrived at much of
the same object from its own direction: objects as induced closures under a coarse-graining
lens, a computable idempotence defect where we compute a closure defect, ledger-gated
maintenance where we charge rent, and a measured "enabling repair collapses the defect"
where we prove that maintenance creates what it maintains. No citation links the two
programmes in either direction; we count it as a convergent finding, corroboration that the
underlying object is real, not a priority contest. The two-way concept map and the
cross-validation protocol are in `conformance/omega/PRIOR_ART_CONVERGENCE.md`.


**The frame's own walk, measured result:** the frame gives the matter excess at the grand-unification scale, `1.25e16` to `1.85e16` GeV, on three stakes met, and ties it to dark energy: the walk's frame counts give a final horizon of `8.8e60` to `1.9e61` cells against the measured `1.026e61`. It predicts the reader: a lepton-flavour interaction a thousand times the Standard Model's at `1e16` GeV. See the block at the end of `OBJECT.md`.

**The discovery on one page:** `DISCOVERY.md` (plain) and `DISCOVERY_FOR_SCIENTISTS.md` (the law of step order, its null tests with the commands that reproduce them, and the joining relation stated whole).
