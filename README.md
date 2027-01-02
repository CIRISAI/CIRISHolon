# CIRISHolon

Picture a grid of cells. In one tick, a pattern can move at most one cell along each axis.
We call a tick a *frame*. It takes five steps. Turn the order of the axes each frame and
after three frames you have a *beat*. You can run the whole walk backwards.

Here is a small surprise. On a grid 32 cells across, some waves come back to exactly
where they started, phase and all, after **three** frames. Three doesn't divide 32.
Try the wave with momentum $(\pi/4,\pi/4,\pi)$. Multiply the three cosines: you get
$-1/2$. That's the cosine of the phase change in one frame. The two phases turn by
$2\pi/3$ in opposite directions. Three steps of that size make a full turn.

We wanted to know which waves do this on *any* grid. Then we asked a harder question:
when two walkers meet and separate, how much of their shared history do we need to
predict what happens next? That question connects the mathematics, the simulation
engine and our proposal about matter.

## Five results you can check

The free walk and its group-speed bound are in [Cedzich, Joye, Werner and Werner, §5.4](https://doi.org/10.1007/s00023-025-01598-4).
Here is what we worked out starting from that walk. The links lead to the arguments and checks.

| Question | Answer in the model |
|---|---|
| [Does the order matter?](papers/I.md) | Move any nonzero share between the two inner steps in our split and some waves travel faster than the unit group-speed bound. Moving it between the outer steps leaves the spectrum alone. |
| [Which waves return?](papers/I.md#which-waves-return) | We give the periods for every grid size. On the 32-grid, [Lean checks](lean/CIRISHolon/Periods.lean) the count: 6,208 of 32,768 modes. |
| [What changes over a beat?](papers/II.md) | Of 48 ways to permute and reverse the axes, exactly 24 preserve the beat's dispersion. Three cyclic copies together divide a nonzero turn into exact thirds. |
| [How much choice is there in the labels?](lean/CIRISHolon/Forced.lean) | With the word table and charge rule fixed, one of 65,536 ways to assign the last bit gives the charges of one generation. |
| [When is a description enough?](papers/III.md) | Two states that look alike now must still look alike after a step. We give an exact test and construct the smallest invariant space containing the chosen channels. |

The [six paper outlines](papers/README.md) separate the proofs from the [numerical tests](conformance/)
and the [physical questions](GANTT.md). In particular, does the same interaction produce
a massive charged excitation and a transverse wave with a common limiting speed?
[Paper V](papers/V.md) spells out what measurements would answer that. We welcome a
counterexample, an earlier proof we missed, or a replay on another machine.

| Start here | |
|---|---|
| **[The announcement](https://cirisai.github.io/CIRISHolon/frame/)** | What the frame is, what it found, why we published it, and its open questions, in plain words. Mirrored in 29 languages at [ciris.ai/holon](https://ciris.ai/holon/). |
| **[Explore it live](https://cirisai.github.io/CIRISHolon/ladder/)** | A simulation in the browser, from one cell to the edge of the universe. Nothing to install. |
| **[For scientists](https://cirisai.github.io/CIRISHolon/ladder/scientists.html)** | Three layers, firmest first: what is exact or reproduced, what is new and quick to check, the proposal and its open questions; every record and its code. |
| **[The predictions](https://cirisai.github.io/CIRISHolon/ladder/predictions.html)** | Sixteen predictions, who can check each, and its number. |
| **[For the spiritual](https://cirisai.github.io/CIRISHolon/ladder/spiritual.html)** | What the frame says and leaves alone, the old words it shares, and the lead's own belief. |
| **[All live pages](https://cirisai.github.io/CIRISHolon/)** | The workbench, the atom viewers, the water cube, the water game, the unified stage. |

AI-assisted research directed by Eric Moore, a non-physicist. Claude Fable 5.2 and other models
helped draft and check the work. M. Drake Stapleton [rebuilt an earlier version](https://github.com/CIRISAI/CIRISHolon/issues/138)
(`4e0f4b42`), checked its Lean library and kernel gates, and reported two platform differences.
His [audit](https://zenodo.org/records/24754050) also examines the sensitivity of the horizon calculation.

## Try the return count

From the repository root, with Python 3 and SymPy:

```sh
python3 archive/2026-12-15f/papers/2/checks/census_exact.py 15 32
```

Read `never` as the number of modes that never return. Subtract it from `total`.
On side 15 you get 3,375 − 3,332 = **43**. On side 32 you get 32,768 − 26,560 = **6,208**.
Look for `3: 48` in the second line: 48 modes first return after three frames.
The script uses integer arithmetic so a near return cannot pass as an exact one.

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
the maintainer of the public stabrank board (`CAMPAIGNS.md`).

### 7. The frame: a physical proposal

We ask how far one walk with local encounters can take us. [The steelman](STEELMAN.md)
sets out the full case, including the SO(10) model, the wall in a fifth dimension, the
matter excess and the horizon. Its comparison gives the frame 15 of 18 points, a smooth
grand unified theory 7 and the Standard Model 2 under the project's rubric. The frame's
score counts 12 derived rows and six at half credit. The [research plan](GANTT.md)
lists the calculations for those six rows. [Predictions](PREDICTIONS.md) lists the tests.

## Where the record stands

We start by asking whether we can recover results other people have found. The
[earlier tally](archive/2026-12-15h/README.md#where-the-record-stands) counted 36 such
findings and 77 predictions that met their written tests. See [STANCE.md](STANCE.md)
for the individual results and [PRIOR_ART.md](PRIOR_ART.md) for the people we learned from.

Our working picture has three parts: conserved quantities, a short memory and a rate at
which the system is read. The memory question connects to Mori–Zwanzig projection.
The wider proposal connects the rate and order of the read to the matter excess, the
complete sixteen to dark matter, and the count of frames to dark energy. [Paper VI](papers/VI.md)
sets out what has to agree across these calculations.

<details>
<summary>What the early frame and horizon calculations returned</summary>

In the frame model, the duration of a frame sets the size of the effect. On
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

</details>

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

- **Proved** (Lean 4 with Mathlib, no `sorry`): the closure and factoring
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
- `docs/`: the browser pages. The workbench, the atom viewers and the ladder are built on
  the committed WASM and the `holon-draw` drawing layer; the water cube runs the kernel's
  flow on two waters, real water and the kernel's own. Its zoom runs the kernel's clock
  module and then molecules with every atom in them. The kernel walks those of its own
  water, thin steam left out, and a JavaScript engine of published models moves the rest.
- `LESSONS.md`: binding design rules distilled from measured failures. Read before writing
  any tier.
- [GANTT.md](GANTT.md): the dependency graph and parallel work; [archive](archive/README.md) holds the earlier plans and logs
- [The six papers](papers/README.md): exact microscopic structure, relational closure and interacting dynamics, unification and cosmology. [The original Tower](archive/2026-12-15f/papers/tower/tower.pdf) is preserved with its sources and checks.

## Running the checks

To check the [claims ledger](papers/CLAIMS.tsv) against theorem names and run records,
start at the repository root. This checks references. Lean checks the proofs.

```sh
python3 Audit/claims_audit.py --self-test
python3 Audit/claims_audit.py
```

The full checks in [CI](.github/workflows/verify.yml) include:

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
- **The water cube** (`docs/water-cube/`): a box of water 1.58 km across and 2.10 km tall, half
  full, cut into 9³, 15³, 18³ or 27³ cells and drawn on WebGL2. It runs two waters side by side,
  and a switch chooses which is drawn. One is real water: each cell reads its phase, temperature
  and pressure from a table of published values (`engine/kernel/sheet5.bin`: steam, water and
  six ices). The other is the kernel's own: its table holds what the kernel's walks of molecules
  gave, under a law that the kernel solved from the electrons (`docs/water-cube/sheet5v.bin`;
  `engine/kernel/S5E_RESULTS.md`). The page prints the two side by side. Under 1 atm the own
  water's ice melts at 269 K against 273 and its liquid boils at 374 K against 373. Near 300 K
  it swells by 62% too much as it warms. One kernel module moves both waters
  (`engine/kernel/kernel_s6a.wasm`, byte for byte; `BUILD_MODE.md` §10): mass, momentum and heat
  move between cells as whole numbers, with five ledgers that read 0. The page's engine is read
  against the engine on single ticks beside it, which gives the referee's pinned states by bits
  through the page's own controls (`engine/kernel/PAGE_RESULTS.md`). Heat enters and leaves only
  through the cube's six faces, each held at a set temperature or closed. The picture draws what
  the engine holds. It is white where drops, bubbles and froth throw light back. The page works
  out the froth alone, from the engine's speeds. The zoom runs from the whole cube to the
  molecules with no cut: the cube's engine drawn closer down to 58 m; then the kernel's clock
  module (`engine/kernel/kernel_s5t.wasm`), begun from the cube's cells by the page's own rule
  and placed one level finer up to 19 times, each level showing 9 times less time a second; then
  120 to 512 molecules with every atom in them, started from the clock's finest cell, each phase
  where a run kept it. The kernel walks the own water's ice, its liquid and its steam of 13.1
  kg/m³ and more (`engine/kernel/kernel_s5g.wasm`). Its thinner steam and all of real water's
  molecules are a published model, TIP4P/2005 (`docs/water-cube/cube-atoms.js`). Nitrogen,
  oxygen and argon push each other by a law solved from the electrons in an outside program, and
  that law is on trial. Water among the air goes by a published model. The cube's clock stands
  still while the zoom is closer than 175 m, and the molecules run a trillion times slower than
  real time, or slower still. The flow is a model the project declares on published methods, not
  a result of a walk, and the zoom's hand-downs are the page's own rule: the page is an
  engineering artifact, not a certified tier. The 64³ GPU fluid the page ran on before is in
  `docs/holon-draw/`. Details are in `STANCE.md`, "Engineering artifacts".
- **The water game** (`docs/water-game/`): "Throw it in", a phone game on water at the size of a
  pool and at the size of a planet. There are eight worlds: a planet of water, the Earth as a ball
  of hot rock and iron, the Earth with its sea, Mars, an ice moon, an ice garden, a pool and a
  breaking wave. You throw things from cork to gold, as cold as liquid nitrogen or as hot as their
  stuff can bear, and you draw with a freezing wand, a torch, a tap and a sponge. Things float as
  deep as their weight says, ice breaks and melts, red-hot metal boils the water, and waves curl
  over. At the Earth and at Mars you throw moons and black holes. The Earth, Mars and the ice moon
  have the real ones' size, mass and pull; what a moon does to them are simple rules of the page.
  The Earth of rock and iron is held together by its own pull alone: a moon that comes near grows
  longer and is torn apart, and two planets that meet melt into one. The kernel moves the parcels
  (`engine/kernel/kernel_s8a.wasm`, byte for byte; `engine/kernel/S8A_RESULTS.md`). A switch
  changes real water for the kernel's own, with its own freezing and boiling points. Heat runs
  faster than in a real pool. The flow is a model the project declares, not a result of a walk.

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
where we prove that maintenance creates what it maintains. We count this as a convergent
finding. The two-way concept map and the
cross-validation protocol are in `conformance/omega/PRIOR_ART_CONVERGENCE.md`.


For the earlier step-order result, see [the plain account](DISCOVERY.md) or
[the derivation, null tests and replay commands](DISCOVERY_FOR_SCIENTISTS.md).
