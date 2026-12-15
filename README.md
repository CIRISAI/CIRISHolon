# CIRISHolon

Holon is a simulation engine and a research record built on one question: when is a summary
of a system a real thing? Its answer, a summary whose next state follows from the summary
alone, is proved in Lean, measured on water built from first principles, and used to build a
physics and graphics engine in which every level of detail is a certified view of the level
below. Out of that work came a theory of the universe itself, the frame: space is cells, time
is frames, and the geometry of that walk forces the speed of light, charge in thirds, antimatter
and one generation of matter. Counted fairly against the Standard Model and a smooth grand
unified theory, it derives 15 of 18 rows against their 2 and 7, with no free parameter
(`STEELMAN.md`). What it still owes is named as runs, each a campaign.

| Start here | |
|---|---|
| **[The announcement](https://cirisai.github.io/CIRISHolon/frame/)** | What the frame is, what it found, why we published it, and its open questions, in plain words. Mirrored in 29 languages at [ciris.ai/holon](https://ciris.ai/holon/). |
| **[Explore it live](https://cirisai.github.io/CIRISHolon/ladder/)** | A simulation in the browser, from one cell to the edge of the universe. Nothing to install. |
| **[For scientists](https://cirisai.github.io/CIRISHolon/ladder/scientists.html)** | Three layers, firmest first: what is exact or reproduced, what is new and quick to check, the proposal and its open questions; every record and its code. |
| **[The predictions](https://cirisai.github.io/CIRISHolon/ladder/predictions.html)** | Sixteen predictions, who can check each, and its number. |
| **[For the spiritual](https://cirisai.github.io/CIRISHolon/ladder/spiritual.html)** | What the frame says and leaves alone, the old words it shares, and the lead's own belief. |
| **[All live pages](https://cirisai.github.io/CIRISHolon/)** | The workbench, the atom viewers, the water cube, the unified stage. |

Drafted and checked by Claude Fable 5.2, along with other models. Directed by Eric Moore.
One outside reader, Drake Stapleton, rebuilt the code on his own machines and confirmed the proofs,
the kernel and the tests ([issue 138](https://github.com/CIRISAI/CIRISHolon/issues/138)).
Nobody outside the project has reviewed the physics. We are asking for that review.

## What we offer

### 1. A definition of an object, machine-checked

A coarse description is a real thing when it is *closed*: its next state follows from the
description alone. Then its law is forced, not fitted, and conservation carries up from the
level below. The definitions and theorems are in `lean/` under a pinned Lean 4 toolchain, and
the argument, with what would end each step, is the steelman in `STEELMAN.md`. A proof
shows that a statement follows from its assumptions; it says nothing about nature on its own.

### 2. Measurements that the definition holds, with their prices

From nuclear charges and exact quantum solves, with no fitted potential, a water molecule
assembled and passed a closure test staked before the instrument existed. Above the bottom
level closure costs, and the cost has a derived shape, measured twice. Keeping a structure is
rent, measured on three substrates and a fluid. These results do not depend on the frame.
Records: `conformance/`, summarised in `OBJECT.md` and `STANCE.md`.

### 3. An engine where the physics is the graphics

A hand-written WebAssembly kernel carries each tier's state and emits the draw list itself;
Rust crates referee it bit for bit. Tiers S0 to S4 are certified on the main branch: cells
and photons, the walk in three axes, an SU(2) gauge chain, ten nuclei as declared rows, and
hydrogen atoms with far pairs carried coarse. The browser pages are
drawn by `holon-draw` on WebGL2 and WebGPU. See `engine/SCAFFOLD.md` and `engine/ENGINE.md`.

### 4. A method: the stake before the run

Every campaign commits its prediction, its tolerance and its planted faults before any code
runs, and its results after, including what missed. Amendments are dated and say whether they
came before or after the run. The campaign list is `CAMPAIGNS.md`; dependencies and parallel
work are in [GANTT.md](GANTT.md); the standings are in `STANCE.md`. Arriving at a published result is recorded as a
convergent finding and credited by name (`PRIOR_ART.md`).

### 5. A declaration standard for holons

`standard/` defines how a holon is declared: what it stands on, which views it offers, to
which consumer, at what budget, on what certificate. The compiler `standard/tools/holonc.py`
answers `holds`, `pending` or `fails` for each declaration, and the register is
`standard/HOLONS.md`. The format is version 0 and not frozen. The CIRIS Constitution carries
its claims provisionally as one family, `holon:claim`, and says nothing about what a
declaration is about.

### 6. Exact instruments, contributed upstream

Exact stabilizer-fidelity arithmetic and a simulator that dispatches between tableau,
rank-sum, matrix-product and dense strata. Three contributions were reviewed and merged by
the maintainer of the public stabrank board, the only outside review any part of this work
has had (`CAMPAIGNS.md`).

### 7. The frame: a proposal, with its open questions first

The universe taken as a grid that advances in frames, each a travel and a read. The order of
those two steps gives a matter excess at the scale where the three forces meet, and ties it
to the final size of the horizon. On the way it lands on a known unified model: SO(10) with
partner particles and a boundary in a fifth dimension. Twelve questions are open. The thirteenth, the
speed of light on a fixed grid, is priced: on the beat the electron and light differ by one number, the band
price, and one setting removes it (`STEELMAN.md`). `FRAME.md` says it in plain words,
`PREDICTIONS.md` lists what it predicts, and the open questions are campaigns 55 to
69 in `CAMPAIGNS.md`.

## Where the record stands

**What the project has earned so far.** Its purpose is to say what is real, and the test of
that is whether its primitives (closure, the commuting square, carriage, the two portions)
reach what the field has already established without being told the answer. Each such
arrival is a CONVERGENT FINDING, credited by name to the programme it belongs to. On the
main branch the record holds 36 convergent findings, 77 hits (stakes of the project's own,
typed before the read, that landed inside their bars), and no result counted as NEW (one
candidate). Further convergent findings read on branches and in notes
are listed beside the ledger (`STANCE.md`, "The
convergent-findings ledger").

**What the results mean.** At every scale the project can test, the world reads as conserved
quantities, a short memory of them, and a reading rate. The first is established by
convergence on the main branch; the second by convergence with the Mori–Zwanzig picture, in
a note not on the main branch. The third carries what the frame derives about the universe: dark energy as a count of
frames, dark matter as the complete sixteen (`16/3` of the baryons), and the matter excess
from the order of travel and read.

**The frame.** The universe runs at a frame rate, and the frame rate forces what is seen. On
the frame's own walk (frames of fixed duration) the matter excess comes from decays at the
grand-unification scale: `5.01e4` to `2.30e4` frames per Hubble time (`5.56e4` to `2.55e4` Planck times), `1.25e16` to `1.85e16`
GeV, and no lower than `1.25e16` GeV. The same frame counts give dark energy: with `N × n* =
4.883e65` in Planck units the final horizon is `7.9e60` to `1.7e61` cells (`8.8e60` to `1.9e61` Planck lengths), and the measured `9.243e60` (`1.026e61`) sits at
`n* = 4.29e4` frames (`4.76e4` Planck times) and `1.35e16` GeV, with a lightest neutrino of `2.24` meV. The reader is
predicted: a reader rate of `0.03` to `0.5` of the expansion rate, where the Standard Model's
tau Yukawa gives `2.5e-5`; the frame predicts a lepton-flavour interaction a thousand times
stronger at `1e16` GeV, a tau Yukawa of `0.4` to `0.7`, Yukawa unification at tan β of 45 to
55. Measured in a leptogenesis model, on three stakes committed before the runs and met, and on two more, FRAME-JOIN-1 (a final horizon `1.929` times the measured one, inside the staked factor of 2; normal neutrino ordering, summing to `61.36` meV)
(`conformance/baryo/overshoot1/CONST_TAU_WALK.md`). The difference between the two orders of a
step is the change in the read's strength per frame times the yield's sensitivity, `c = d ln Tr
/ d ln κ`: 12 of 12 cells, worst error `5.3e-5`; on the walk it is first order in one over the
frame count, with coefficient `−∫ρ(z) z⁻² dz`, predicted and measured within 1%. Beneath these
stands the grid's arithmetic: in frame units the cosmological constant is `3 / N²` with `N =
9.243e60` the horizon's final size in cells (`1.026e61` Planck lengths), `n / N = tanh(3t / 2N)`, the dark-energy fraction
`0.8276² = 0.685`, the age `7.274900e60` frames (`8.075669e60` Planck times) and the Record's capacity `π (1.110 N)² = 3.307e122`
nats, the horizon's entropy; `N` follows from the flat Friedmann equation and the matter the
frame counts, `9.225e60` beside `9.243e60` cells (`1.024e61` beside `1.026e61` Planck lengths) (`OBJECT.md`, "The frame").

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

## What is established

The three documents below carry this in full. In brief:

- **Proved** (Lean 4 with Mathlib, 36 files, no `sorry`): the closure and factoring
  theorems, budget composition, the stabilizer stratum's closure, the scene certificate's
  section law, a three-regime map of coordination, antimatter's step order from CPT
  (`antiparticle_frame`) and the limits of a single clock on a chip (`ChipLimits.lean`).
- **Measured**: exact results on finite models (a gravity sequence on finite groups, a rent
  law across three domains, the Schwinger model's meson mass to 2.0 % of the continuum, a
  chemistry tower from exact diagonalisation); a tier ladder from the gauge vacuum in 1+1
  dimensions to a model liquid's hydrodynamics, with each tier's carried and dropped sectors
  priced; and a quantum virtual machine whose views carry certificates.
- **Forced by the geometry and derived** (`STEELMAN.md`): one top speed, the three alike
  directions, charge in thirds, antiparticles, the gauge group, one generation (the reading
  forced by the walk, 1 of 65,536), three families with one heavy, the top and bottom from
  the tau, dark energy, dark matter as the complete sixteen, and the proton's stability.
- **Convergent findings are hits**: where the record arrives at known physics it is credited
  by name, and each arrival is support. The gate, with plants and stakes frozen before a run,
  is the programme's own instrument.
- **Owed, each a campaign**: the early universe's ripples, the light families and the quark
  mixing, and one tan beta for the join and the top (`CAMPAIGNS.md`).

Read next:

- `OBJECT.md`: the contract. Definitions, design rules, the strongest case for the idea
  with the kill for each part, and the current judgement of where the weight sits.
- `TIERS.md`: the ladder. Each tier's carried object, dropped sectors, prices and status,
  the quantum machine's views, and what is owed.
- `STANCE.md`: every claim sorted by strength, with its kill.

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
- [GANTT.md](GANTT.md): the dependency graph and parallel work; [archive](archive/README.md) holds the earlier plans and logs
- [The six papers](papers/README.md): exact microscopic structure, relational closure and interacting dynamics, unification and cosmology. [The original Tower](archive/2026-12-15f/papers/tower/tower.pdf) is preserved with its sources and checks.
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
  Details are in `STANCE.md`, "Engineering artifacts".

## License and ethical use

CIRISHolon is licensed under the **GNU AGPL-3.0** (see `LICENSE`). This project is intended
for **ethical use cases only**, as understood by the
[CIRIS Constitution](https://github.com/CIRISAI/CIRISConstitution). We state precisely how
that intention binds, because pretending a copyright license can carry it would be false:

- **The code license is pure AGPL-3.0, with no added restrictions.** The AGPL grants its
  freedoms without discrimination by field of use, and its terms (§7, §10) do not permit
  bolting an ethics clause onto it; a license modified to do so would no longer be the AGPL
  and would be incompatible with the ecosystem this project belongs to. The AGPL's network
  copyleft is itself the structural safeguard we rely on most: anyone operating a modified
  CIRISHolon as a service must offer its source to that service's users.
- **The name is where the ethics gate is enforceable.** "CIRISHolon" and the CIRIS marks
  (CIRIS is a trademark of CIRIS L3C) may be used only by deployments consistent with the
  CIRIS Constitution. Forks are welcome under the AGPL; calling an unethical deployment by
  this project's name is not.
- **The community is governed by the Constitution.** Contribution, maintainer support,
  partnership, and any commercial licensing beyond the AGPL are extended only to
  Constitution-aligned uses, at the maintainers' discretion.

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


**The frame's own walk, measured result:** the frame gives the matter excess at the grand-unification scale, `1.25e16` to `1.85e16` GeV, on three stakes met, and ties it to dark energy: the walk's frame counts give a final horizon of `7.9e60` to `1.7e61` cells (`8.8e60` to `1.9e61` Planck lengths) against the measured `9.243e60` (`1.026e61`). It predicts the reader: a lepton-flavour interaction a thousand times the Standard Model's at `1e16` GeV. See the block at the end of `OBJECT.md`.

**The discovery on one page:** `DISCOVERY.md` (plain) and `DISCOVERY_FOR_SCIENTISTS.md` (the law of step order, its null tests with the commands that reproduce them, and the joining relation stated whole).
