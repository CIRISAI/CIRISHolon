# The object — the engine's contract

This file states what a holon is, as a contract an engine can be held to: the definitions,
the design rules, the strongest honest case for the idea with the observation that would
kill each part of it, and what the record does not license. Every claim names a
machine-checked theorem or a measurement record. Theorems are in `lean/CIRISHolon/` unless
marked as the sibling seed's (the research repository CIRISAI/CIRISOntology, whose `Core/`
files are not in this tree). Record names without a directory are files under
`conformance/`, most of them in `conformance/water_observatory/` and `conformance/crystal/`.
The ladder of tiers is in `TIERS.md`; the claims sorted by strength are in `STANCE.md`.

Statuses: **PROVED** (machine-checked), **MEASURED** (a record is named), **WAGER** (a
chosen position with a kill, the observation that would refute it), **OPEN**.

## One question

A **view** is a lossy reading `v : X → C` of a state space. A **motion** `T : X → X` is a
dynamics step, a re-root, or a chart change. The contract is the commuting square:

```
      X ──T──▶ X
      │        │        Closed v T  ≔  ∃ h, v∘T = h∘v
      v        v        Held   v T  ≔  v∘T = v
      ▼        ▼
      C ──h──▶ C
```

`h` is the coarse dynamics the engine runs in the view's place. `Held` is the special case
of invariants and paid-up maintenance.

**A tier is a Closed view of the tier below that its consumer carries.** The **consumer** is
whatever reads the view: the law of the tier above in the physical tower, the owed answers
of a node in a causal kernel, the frame in a renderer, a downstream reading in a generated
scene. A conservation law is one kind of consumer. Closure alone is cheap
(`exists_closed_view`) and is not thinghood: the hydrogen-bond network is a closed view the
fluid does not carry (`TSCAN_HBOND_SEARCH_RESULTS.md`, three walks, increment exactly zero),
and a learned coordinate slower than tetrahedral order carries less of the mobility than
tetrahedral order does (`SLOW2_RESULTS.md`). "Not carried" always means not carried by the
consumers tested.

**A holon, operationally,** is a certified sufficient statistic at an acuity: the smallest
closed view its consumer cannot remove within its budget, with a price for what it drops.

**Failure has a normal form** (`nonfactoring_iff_not_closed`): a view fails closure exactly
when two states it cannot distinguish are sent by the motion to distinguishable readings, a
*witness pair*. Every conformance test in this engine hunts witness pairs; every bug report
against a tier should ship one.

**The gap is the value.** The witness pair's difference is not an error term; it is the
quantity the next view must carry (closed views compose: `viewClosed_comp`, the sibling
seed's). Measured in chemistry: the residual of an embedded two-body view IS the three-body
dispersion energy, harvested to a `1e-12` floor (`EMBED2_RESULTS.md`). A table is a harvested
residual.

**Price and rent are different words.** A PRICE is what a certificate charges: the number of
stabilizer terms `2^{M₂}`, a remainder, a discarded weight, the held-out prediction lost when
a view is removed from a dictionary. RENT is what persistence pays: the maintenance flux of
Move 4. Where a QVM record says "rent" it means price.

**A price is not a realised cost.** The removability gate prices what the consumer needs TO
BE PREDICTED given the dictionary. Whether the consumer READS a channel is a second
measurement, taken by removing it. On a language model, a carrier that is not this engine's,
the two parted in both directions (MEASURED once; `LESSONS.md` rule 18). Where both can be
taken both are taken; a tier admitted on price alone says so.

**The search is standard; the discipline around it is this programme's.** The search that
finds closed sectors is TICA/VAMP (Pérez-Hernández and Noé 2013; Wu and Noé 2020); on the
same inputs it returns this engine's direction to `10⁻⁴` (`SLOW2_RESULTS.md`, C1). What is
this programme's own is the selection by the consumer, the plants (known answers the
instrument must find or reject), the stakes frozen before the run, and the closed-versus-
carried split measured as two numbers. After five carriers and one head-to-head every
reading is a CONVERGENT FINDING (the instrument arriving at an object the field already knew; `STANCE.md`
holds the definition and the ledger) and none is NEW.

## What the results mean

The current understanding, in five statements; `STANCE.md` ("The current understanding")
holds all ten with their citations. Three standings are used: ESTABLISHED BY CONVERGENCE
(rests on convergent findings in the ledger in `STANCE.md`), THE PROJECT'S READING (an adopted
interpretation, not measured), and STAKED, UNREAD (a prediction with its test named).

1. **Closure selects what physics already found.** One definition, a description that
   predicts its own future, applied across fields arrives at the established object each
   time: a mass from the vacuum, a fermion as a wall, the fluid equations, and, on branches
   or in a note, a melting point, crystal energies and the conditions for a matter excess.
   Closure is a working test of what is real at a level, not a convention. *ESTABLISHED BY
   CONVERGENCE.*
2. **What is real at a level is the conserved quantities together with a short record of
   themselves.** Every extra organised variable proposed as carried on a physical system
   resolves to the conserved fields' own recent history or spatial slope. *ESTABLISHED BY
   CONVERGENCE with the projection-and-memory picture of Mori and Zwanzig, from a review
   that is a note and not on the main branch, and MEASURED in the water cube for one case: a
   coarse block carrying the conserved mean alone sits about `0.19` m from the fine solution
   and one carrying mean and slope within `0.026` m, against a `0.25` m budget (on the main
   branch; the mean alone stays inside the budget there, so what is measured is that the
   record tightens closure, not that the core alone fails).* These are the static portion
   and the Record.
   The two portions are not two substances: the organised portion is the record the
   conserved core keeps of itself, and its price is how many frames of history must be kept.
   *THE PROJECT'S READING.*
3. **The exception is hidden state that the record cannot reconstruct, and there what
   matters is a rate.** In a flavoured-leptogenesis model the hidden state is quantum
   coherence: a wave when read more slowly than it evolves (travels), a particle when read faster, and
   in between neither description closes. *The crossover: ESTABLISHED BY CONVERGENCE with
   the quantum Zeno crossover of Blanchet, Di Bari and Raffelt, on a model reproduced by a
   second instrument (not on the main branch). That the reader's rate forces what is seen:
   THE PROJECT'S READING.* The effect's size belongs to a two-flavour toy; a fuller
   published calculation shows about 4 %.
4. **Closure fixes forms and resting values, and leaves the sizes of transient passages to
   rates.** Stationary quantities come out right to between a fraction of a per cent and two
   per cent; the sizes that are missed are each set by how fast a system passes through a
   matching point. A forced size, where one exists, should be a ratio of rates. *THE
   PROJECT'S READING.*
5. **In one sentence.** At every scale the project can test, the world reads as conserved
   quantities, a short memory of them, and a reading rate. The first is established by
   convergence on the main branch, the second by convergence in a note, and everything
   unexplained (the size of the matter asymmetry, the size of dark energy's organised share,
   whether any organised variable is ever independent of the record) sits in the third.
   *THE PROJECT'S READING.* Two probes of the third are drafted on branches, both STAKED,
   UNREAD: whether a cell's ice fraction is carried over the conserved fields with their
   history (predicted not, because latent heat writes the phase into the energy), and a
   collapse of the leptogenesis curves onto one combined variable.

## The frame

**The universe runs at a frame rate, and the frame rate forces what is seen.** On the frame's own walk
(frames of fixed duration) the matter excess comes from decays at the grand-unification scale, `1.25e16` to
`1.85e16` GeV, at `5.56e4` to `2.55e4` frames per Hubble time, and the same frame counts give dark energy:
a final horizon of `8.8e60` to `1.9e61` cells, against the measured `1.026e61`. The reader is predicted: a
lepton-flavour interaction a thousand times the Standard Model's at `1e16` GeV. The difference between the two orders of a step, read then
evolve and evolve then read, is the change in the read's strength per frame times the yield's sensitivity
to the read's rate (item 4). Beneath these stands the grid's arithmetic, and two exact results of the walk:
the Dirac equation in one space dimension and a U(1) connection with whole-number charges.

In the lead's words: "Fermions and baryons are both waves and particles as they walk the
commuting square at the universe's frame rate." "The frame rate of the universe forces what
we see."

1. **The walk.** The commuting square has two axes, scale and time, and the universe takes it one frame
   at a time. A frame is one view held for one step. One frame is the Planck time, `5.39e-44` s, and one cell the Planck length, `1.62e-35` m.
   The speed of light is one cell per frame: the step, not a speed something has. In one space dimension
   the walk gives the Dirac equation exactly as its long-wavelength limit, with an exact light cone: a
   convergent finding with Feynman's checkerboard and its successors. The counts here take the cell as
   exactly one Planck length, which is put in.
2. **Mass.** A wall that steps the same way every frame is light. A wall that sometimes reverses is matter, and mass is the reversal rate
   (an amplitude per frame and its coherent period, not a chance: `m c² = ħ × rate`). A proton reverses once in `1.3e19` frames,
   an electron once in `2.4e22`, a `0.05` eV neutrino once in `2.4e29`. These are known masses written as counts: the walk
   fixes no mass. Wave and particle are the two halves of every frame: between reads a wave, at a read a particle. The two orders of the halves belong to matter and antimatter.
   The one-dimensional walk is a convergent finding with Feynman's checkerboard.
3. **Gravity.** `G = c⁵ τ² / ħ` is the definition of the Planck time, so gravity's strength is the
   choice of the cell, not an output. Jacobson's route (the Clausius relation on every local horizon,
   the Unruh temperature, an area-law entropy of one quarter nat per cell) reproduces the frame's
   Friedmann relation and `n / N = tanh(3t / 2N)` in frame units; the quarter nat per cell is the
   statement that the cell is the Planck length (open: the cell's size, below).
   4. **The order of a read.** Measured in a leptogenesis model, with the stake and the coefficient
   committed before the runs (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`; the model's earlier records
   are `FRAME_COEFF.md` and `TWO_SECTOR_WALK.md` in the same directory).
   *The law of step order.* The difference between read-then-evolve and evolve-then-read is the change in
   the read's strength from one frame to the next times the yield's sensitivity to the read's rate: `c = d
   ln Tr / d ln κ`, the logarithmic slope of the yield in the reader's rate. 12 of 12 cells, worst error
   `5.3e-5`. Where the read's strength does not change, the two orders agree exactly: `D = 0.0`. The
   difference is zero with the read off and with the washout off, and unchanged under a flip of the CP
   source.
   *The frame's own walk.* On frames of fixed duration the difference is first order in one over the frame
   count (order `1.00` to `1.02`), with coefficient `−∫ρ(z) z⁻² dz`: predicted in advance, measured within
   1% (`−0.0983` against `−0.0984`).
   *Two sectors.* Leptons and antileptons decay at the same rate, with no CP phase in the decay, the same
   washout and the same reader. Leptons evolve then read and antileptons read then evolve: the model gives
   a net excess of one over the other; with the same order in both it gives zero, and swapping the orders
   flips the sign exactly. It is zero with no reader and with no washout. One decay feeds one sector (net
   per decay `0.500000` of the earlier figure). Opposite orders is the CPT-consistent pairing, and the
   assignment of orders is the CP-odd input.
   *The origin of matter.* The observed excess `6.1e-10` gives `5.56e4` to `2.55e4` frames per Hubble time:
   the origin of matter at `1.25e16` to `1.85e16` GeV, the grand-unification scale, and no lower than
   `1.25e16` GeV.
   *Dark energy from the matter excess.* With `N × n* = 4.883e65`, those frame counts give a final horizon
   of `8.8e60` to `1.9e61` cells. The measured horizon is `1.026e61`, at `n* = 4.76e4` and `1.35e16` GeV,
   inside the walk's range. The same relation gives the lightest neutrino `2.24` meV.
   *The reader, predicted.* The walk runs at a reader rate of `0.03` to `0.5` of the expansion rate. The
   Standard Model's tau Yukawa gives `2.5e-5` at that epoch. The frame predicts a lepton-flavour
   interaction a thousand times stronger at `1e16` GeV: a tau Yukawa of `0.4` to `0.7`, the value of Yukawa
   unification at tan β of 45 to 55.

   | washout strength | 8 | 12 | 20 | 30 | 46 |
   |---|---|---|---|---|---|
   | `A_max` | `2.529e-2` | `1.614e-2` | `9.14e-3` | `5.85e-3` | `3.68e-3` |

5. **The U(1) connection.** A walker's unread phase forces a U(1) connection on the grid's edges and
   whole-number charges: kinematics only. The walk does not force a gauge group beyond U(1), any
   dynamics for the connection beyond the lowest local term, any coupling, a left-only weak sector or
   the Standard Model's hypercharges.
6. **Dark energy: the lambda function.** In frame units the cosmological constant is exact: `Λ × cell
   area = 3 / N²`, where `N` is the final size of the horizon in cells, the de Sitter radius `√(3/Λ)`.
   With `Λ = 1.091e-52` per square metre and a cell of `1.616e-35` m, `N = 1.026e61`, and `3 / N² =
   2.850e-122` is `Λ` in Planck units.

   As a function of time, `n / N = tanh(3t / 2N)` with `t` in frames, and the dark-energy fraction is
   the square of how far the horizon has grown toward its final size: `Ω_Λ = (n / N)²`, with `n` the
   horizon in cells (the Friedmann equation in frame units). The horizon is `n = 8.492e60` cells (Hubble
   constant 67.4 km/s/Mpc), `n / N = 0.8276`, and `0.8276² = 0.685`, the measured dark-energy fraction.

   | `n / N` | 0.10 | 0.30 | 0.50 | 0.70 | 0.8276 | 0.95 | 1.00 |
   |---|---|---|---|---|---|---|---|
   | `Ω_Λ` | 0.01 | 0.09 | 0.25 | 0.49 | 0.685 | 0.9025 | 1.00 |

   Dark energy's density in Planck units is `(3 / 8π) × Ω_Λ / n² = 1.134e-123`. One over the frame count
   squared is `1.387e-122`, and the ratio of the two, `8π / (3 × 0.685) = 12.23`, is the Friedmann
   factor. Why it is small: three over the square of a count of `1e61`. Why it matters at the present
   frame: its share grows as the square of the horizon's size, and the horizon is 83 % of the way to its
   final size.

   The Record's capacity is `π N² = 3.307e122 = 3π / Λ` in Planck units, the horizon's entropy in nats: a quarter
   of its area in Planck cells (equivalently its area in cells of two Planck lengths, exact arithmetic), a
   convergent finding with Gibbons and Hawking. In frames, the two portions of `TIERS.md` §4 are these:
   the static portion is the fixed number `N`, and the organised portion is how much of that capacity is
   written, the horizon at the present frame. The ratios, the tanh form and the capacity as an entropy
   do not depend on the cell's size; the counts do.

   The present frame and the remaining life (`conformance/omega/FRAME_SUMMARY.txt`): the age is `t0 =
   8.075669e60` frames (`13.80` Gyr), `3 t0 / 2N = 1.180`, with `t0` the age in frames: the horizon is `0.8276` of its final size. From now
   the horizon reaches `0.90` of its final size in `1.9946e60` frames (`3.41` Gyr), `0.99` in
   `1.0028e61` frames (`17.13` Gyr) and `0.999` in `1.7918e61` frames (`30.61` Gyr); `N` frames are
   `17.53` Gyr. This is standard flat-Lambda cosmology written in cells and frames, from `H0 = 67.4`
   km/s/Mpc and `Ω_Λ = 0.685`; where the present frame sits against the end is an input.

   **Where N comes from** (`conformance/omega/DERIVE_N_NOTE.md`). *From the matter in the universe,
   exactly.* In frames and cells the flat Friedmann equation reads `1 / N² = 1 / n0² − (8π/3)(ρ_m +
   ρ_r)`, with `n0` the horizon in cells and the densities in Planck units. The matter density is fixed
   by the baryon-to-photon ratio `6.1e-10`, the photon temperature `2.7255` K, the proton's reversal
   rate `7.685e-20` per frame and the dark-to-baryon ratio `5.36`: `ρ_m = 5.170e-124`. With `1 / n0² =
   1.38675e-122` this gives `N = 1.024e61` and a dark-energy fraction of `0.6876`, beside `1.026e61` and
   `0.685`. The same numbers give a baryon density of `Ω_b h² = 0.02231`. Flatness and the Friedmann
   equation are a convergent finding.

   *In atomic units.* `N × (m_p / M_Planck)² × (m_e / M_Planck) = 2.54`. As times: `N` frames are
   `17.53` billion years, and `(M_Planck / m_p)² ħ / (m_e c²)` is `6.91` billion years, the lifetime of
   a star. This is a convergent finding with Dicke, and with Carr and Rees.
7. **Photons.** The Hubble sphere, which is what `n0` measures, holds `4.448e87` photons, and `n0^(3/2)
   = 2.475e91`. Their ratio, `5563`, is fixed by the Friedmann equation: `(1.66 √g0)^(3/2) / (1.0203
   Ω_r^(3/4))`, with `g0 = 3.3626` and `Ω_r` the radiation fraction.
8. **In one sentence.** Three inputs (a frame, a step of one cell per frame, an action per step), and
   the cosmological numbers above are counts of frames.

**Open, and what decides it.**

1. The cell's size, from the horizon entropy per cell: one naive two-component Weyl field gives `0.094`
   nat per cell and the Standard Model's content `0.75` to `1.4`, or about `5` with doublers, against
   the Planck cell's `1/4`. Decided by: the ground-state entanglement entropy of the walk across a
   plane, per cell of boundary.
2. Lorentz covariance in three dimensions with interactions: no exact symmetry of a fixed cubic walk fixes the ratio of the electron's and the photon's
   limiting speeds. The exact one-loop integrals are evaluated (`conformance/unify/LORENTZ1_RESULTS.md`, `LORENTZ2_RESULTS.md`): the photon's speed is unrenormalised on the split walk and the electron is slowed, `kappa = -3.063` (split walk), `-4.690` (Cayley walk). The supersymmetric partners (a selectron from the walk's own resolvent, a photino that is the walker at half momentum) add to the slowing: their Yukawa part is `0.0885434`, `1.141` times the gauge part `0.0775832` and of the same sign, and the total is `kappa = -6.5584`.
   The difference is `c_e - c_gamma = -1.99e-2` at `alpha = 1/105`, against bounds near `1e-11` to `1e-20`: a fixed cubic Planck grid with interactions fails by nine orders or more. The leading-log estimate that preceded the integrals (`3.5e-4` to `9e-4`) is 20 to 60 times below the evaluated difference. The ways out in the literature are a custodial symmetry, which Collins and co-authors find not known to exist, a grid that is not fixed (Lorentz-
   invariant discreteness, Dowker, Henson and Sorkin), renormalisation-group running of the speeds toward each other (Anber and Donoghue) and supersymmetry (Jain and Ralston; Groot Nibbelink and Pospelov), whose partner loop has the opposite sign and cancels in the continuum with the regulator on the propagators, where this walk's regulator is its own dispersion, so the two are not like for like; on this walk, supersymmetry adds to the slowing and does not remove it.
   Owed: the term that restores the electron's speed (the walk's limit, a counterterm, or a different carrier), staked next as campaign 44, with `kappa = -6.56` as the size to restore. Decided by: that stake's integral on the time-symmetric grid.
3. Gravity's strength: Jacobson's route reproduces the frame's equations, and Newton's constant is the
   choice of cell. Decided by: the cell's size.
4. The gauge groups, the couplings and the masses: the walk does not fix them. Decided by: dynamic gauge
   links (handovers) on the walk, and a single Weyl walk in three space dimensions with finite range.
5. The coupling check: in the Standard Model alone the three one-loop couplings do not meet at any scale
   (crossings spread over a factor of `9000`); with superpartners above 1 TeV they cross at `9.8e15`,
   `1.45e16` and `2.5e16` GeV, the textbook unification result, a convergent finding (Georgi, Quinn and
   Weinberg; Amaldi, de Boer and Fürstenau; Langacker and Luo), not tied to a frame epoch.
6. The joining relation and the lightest neutrino mass, measured by FRAME-JOIN-1 (`conformance/omega/FRAME_JOIN1_RESULTS.md`): at inputs fixed in advance the walk gives `n* = 1.686e4` frames per Hubble time, and the relation a final horizon of `1.979e61` cells, `1.929` times the measured `1.026e61`; the lightest neutrino is `2.24` meV, normal ordering sums to `61.36` meV, below the bound `64.2` meV, and inverted ordering to `101.26` meV, above it.

### What the frame explains

**Physics.**

1. *Why nothing outruns light.* A wall moves at most one cell per frame. `c` is the grid's
   own step, the same rule as the stability limit of this engine's solvers: one cell per
   step.
2. *Time dilation and the mass shell.* A wall has one move per frame, so frames spent on net
   motion are not available for its internal reversals. Of `N` frames a wall moving at `v`
   steps `(1 + v/c)/2` one way and `(1 − v/c)/2` the other, and its internal rate goes as
   the geometric mean of the two, `√(1 − v²/c²)`. This is a convergent finding with special
   relativity's time dilation, the light-clock argument and Feynman's checkerboard.
3. *Inertia and rest energy.* `E = m c²` is `ħ` times the reversal rate. A heavier thing is
   one that turns around more often.
4. *The uncertainty relation.* One step carries one unit of action, so energy times duration
   cannot be resolved below about `ħ`: a rate cannot be read in fewer frames than one of its
   periods. This is a convergent finding with the energy–time uncertainty relation.
5. *Wave and particle.* Between reads the walk is a wave; at a read it is a particle. A
   thing read more slowly than it evolves shows interference; read faster, it is frozen in
   place. This is a convergent finding with the quantum Zeno effect and decoherence, and in
   the leptogenesis model with the crossover of Blanchet, Di Bari and Raffelt, reproduced
   by a second instrument.
6. *The arrow of time.* The Record is append-only: a read writes a frame that is not
   unwritten. Equilibrium is the state in which the walk's order difference averages to
   nothing; a departure from equilibrium is an order difference that survives.
7. *Horizons and entropy.* A horizon of area `A` holds an entropy of `A` divided by four
   cell areas, a convergent finding with Bekenstein and Hawking. The universe's final
   horizon holds `π N² = 3.307e122`, the capacity of the Record (Gibbons and Hawking).
8. *The smallness of dark energy.* `Λ` in Planck units is `3 / N² = 2.850e-122`, three over
   the square of a count of `1e61`, and its share is `(n / N)² = 0.685` (item 6 above). In
   the two-portion language the static portion is the fixed number `N` and the organised
   portion is the horizon written up to the present frame.
9. *Gravity's weakness, as a count.* `G = c⁵ τ² / ħ` defines the Planck time. A proton's
   reversal rate is `7.7e-20` per frame (put in), and gravity between two protons is weaker
   than electromagnetism by that number squared divided by the fine-structure constant:
   `(7.7e-20)² × 137 = 8.1e-37`, beside the known `1e-36`. The large-number ratios are Dirac's.
10. *The photon count.* Item 7 above.

**Results on this record.**

11. *Why the conserved fields with a SHORT record close* ("What the results mean",
    statement 2). A few frames of history and one slope are the two axes of the commuting
    square taken one step each; closure at the frame rate needs no more. In the water cube
    the slope tightens closure sevenfold, about `0.19` m to `0.026` m
    (`coarse_path_tracks_fine_path_on_a_standing_wave`,
    `engine/crates/holon-render/src/km_world.rs`).
12. *Why closure fixes forms and resting values and leaves transient sizes to rates*
    (statement 4). A resting value does not depend on the frame; a passage is a count of the
    frames spent crossing a matching point.
13. *Why the flavour mix enters through one combined variable* (`STANCE.md`, statement 5).
    The reader acts once per frame on the coherence alone; the mix only sets how much
    coherence there is to read.
14. *Why the walk's clock is the washout clock.* The frame is far finer than the expansion;
    what matters to the asymmetry is how many reads fall within one washout time.
15. *Why shot noise is the Record leaking back*
    (`conformance/water_observatory/FLUID_ELEMENT_RESPONSE.md`, "The 0:1:0:1 walk").
    Coarsening moves identity into the Record, and each fine frame returns a forgotten
    molecule as a count.
16. *Why the viewer's frame sets every budget* (the renderer's frame as a declared consumer,
    "The DRY register"; `conformance/water_observatory/ACUITY_B_RESULTS.md`). A holon is
    simulated as finely as its reader's frame can resolve and no finer; retina acuity is the
    same statement at the screen.
17. *Why a certificate that verifies one step after overwriting a state with its mean could
    hardly fail.* It checks the walk over a single frame from a state with no record.
18. *Why the dispatch's search costs more than the run at small sizes*
    (`conformance/qasm/QVM_ACUITY2_RESULTS.md`: `0.7–8` ms to pick runs of `40 µs–2 ms` at
    `n ≤ 20`). Reading is not free; at small sizes the reads outnumber the steps.
19. *Why a fermion is a closed view of a vacuum that holds none, and a charge is the step of
    its field* (`conformance/crystal/FERMION0_RESULTS.md`: what the tier above must carry is
    one bit per bound pair, on the relationship; `conformance/crystal/KINK0_RESULTS.md`). A
    wall is a difference between neighbouring cells, and nothing in either cell.
20. *Why the "massless" lattice chain has a mass.* On a grid a wall that hops between two
    sublattices reverses at a rate the spacing sets; the hidden mass is that reversal rate,
    and it vanishes as the cell shrinks. The shift is Dempsey, Klebanov, Pufu and Zan's, a
    convergent finding.

## One predicate: selection is closure of the consumer's square

In `lean/CIRISHolon/Object.lean` there is one predicate, `Factors v q ≔ ∃ h, q = h ∘ v`,
whose failure is a witness pair (`NonFactoring`, `nonfactoring_iff_not_factors`).

- *Closure* is `Factors v (v ∘ T)` (`closed_iff_factors`).
- *Selection* of a summary `s` by a consumer `u` over a baseline `w` is
  `Carried w s (u ∘ T) ≔ ¬ Factors w (u ∘ T) ∧ Factors (w × s) (u ∘ T)`: `s` is carried when
  it separates a witness pair of the baseline (`carried_separates_witness`).
- *Predicted-by against read-by* is the passive target `u ∘ T` against the interventional
  target `u ∘ T_do(s)`.

**The candidate selection rule, in compression form (WAGER).** A closed summary is carried
when removing it from the consumer's predictor raises the held-out description length of the
consumer's next state by more than the null's floor. Estimator:
`(N/2)·log₂(RSS_without / RSS_with)` on held-out data, a monotone rescaling of the increment
`holon-closure::removable` already reads. Threshold: a multiple of the time-shuffled null's
own floor, derived per case, in place of typed bars. Calibration: a planted coupling per
case, so a zero is the scene's and not the instrument's. The established ground it stands on, credited first: the
information bottleneck (Tishby, Pereira, Bialek 1999) with the relevance variable fixed by
the consumer, and the causal state of computational mechanics (Crutchfield and Young 1989;
Shalizi and Crutchfield 2001). What it has shown: it separates planted coupled summaries
from planted decoupled ones `20/20` (`conformance/scene/SELECT1_RESULTS.md`);; as an
allocator it beats a geometric box on a heterogeneous scene
(`conformance/scene/SELECT1_HETERO_RESULTS.md`).

**The predicate recurses, and nothing else is added.** *Over the lattice of views:* when
`|q − h∘w| > ε` the residual is the next target, and the lattice includes products
`s₁ × s₂`, so when no single summary separates the witness pair
(`marginals_match_joint_differs`) the test moves to products (DISCOVER-1, its second
amendment: 0 of 5 single modes carried, 4 triads carried). A carried view witnesses
`Factors` for one motion and budget, not globally; when the motion changes the test is run
again. *Across views of one carrier:* two certified views form a sideways square,
`|a_A − a_B| ≤ ε_A + ε_B + τ`, and a violation is a witness pair against one of them
(`conformance/qasm/QVM_XCHECK1_RESULTS.md`, `QVM_XCHECK2_RESULTS.md`: zero violations above
`n = 20`). The closing witness `h` is the artifact, so a search ordered by price never
probes a view whose lower-bound cost exceeds the cheapest witness already closed. If both
views factor through a shared seam (a parser, a camera, a schema) the sideways square checks
only what lies after it; the seam is itself a view and owes its own witness-pair hunt (a
planted shared-parser fault was caught `0/20` by the cross-check).

**Phase map of coordination (PROVED).** Three regimes of the predicate are machine-checked:
Phase I, where the baseline already factors the target and no further sector is carried
(`phase_I_not_carried_of_factors`); Phase II, where one sector is carried by every internal
consumer that shares a bottleneck (`phase_II_within_system_core`); and Phase III, where
across a symmetric interface the carried sector cannot be chosen without the downstream
consumer (`phase_III_symmetry_transfers_carried`, `phase_III_consumer_blind_impossibility`).
This is a formal taxonomy. Re-describing a physical system in it does not prove the system
obeys it, and no driven or cross-system instance is established by measurement (`TIERS.md`
§1.5).

*Kill of the one-predicate reading:* a carrier where the consumer's residual stays above
budget after recursing over products within one regime; or an independent pair of views that
violates the sideways bound with no defect in either view or in their shared seam.

**The open question** is what supplies the consumer `u` when no one declares it: always a
conservation law, or sometimes a non-conserved organised sector acting as its own consumer.
Where the consumer is declared (a renderer's frame) the rule can be used and tested without
settling that. For the metaphysics an input consumer is a weakness; for an engine it is none.

## Two portions

At every tier a thing has two portions: a STATIC one, the conserved core its consumer
carries, and an ORGANISED one, structure that is closed, priced and small. Conservation and
paid maintenance are not rival accounts of thinghood; the record shows both, in portions.
They are not two substances either. On the current understanding ("What the results
mean", statement 2) the organised portion is the record the conserved core keeps of itself,
which is THE PROJECT'S READING. The table below lists the closed sectors that have been
priced as candidates; a sector priced at zero is a candidate that is not carried, and is not
evidence for conservation alone. Needing the record is the two-portion reading: in the
water cube the slope of the conserved mean cuts the coarse path's distance from the fine
solution from about `0.19` m to `0.026` m (`STANCE.md`, "The current understanding",
statement 2).

| tier | the static portion (carried) | the organised portion (closed, priced) | record |
|---|---|---|---|
| fluid element | the conserved densities, fluxes on the faces; the count block, a second chart of the density mode | the structural block and the order parameter, jointly priced at `−0.0025, −0.0048, +0.0003` on three seeds, which is zero | `TIERS.md` §1; `conformance/replace1/REPLACE1_RESULTS.md`; `conformance/replace1/TIER_TREND0_REVIEW.md` |
| molecule | the rigid unit, six degrees of freedom | the three vibrations, more closed than the object, `+0.325 ± 0.099 kT` per water | `MOLSEARCH1_RESULTS.md`; `replace0/README.md` |
| the hydrogen-bond network | none | closed on S2, and its increment to the momentum law is exactly `0` | `TSCAN_HBOND_SEARCH_RESULTS.md` |
| the cosmos (WAGER) | a constant | the Record: what is written as structure forms, small | `TIERS.md` §4; `conformance/omega/COSMOS_TWO_PORTION.md` and its review |

This table is a reading of sectors, not a measurement of shares. There is no unit in which an
organised share can be compared across tiers. The only organised sector priced above zero to
anything above it is the reasoning chains' conscience block, at 2.2 standard errors. Whether
the organised share rises with tier is UNMEASURED.

What the reading has not earned: (i) it forbids less than either rival, and part of its
weight is that. It owes a FORCED size, the organised portion at some tier predicted before
it is read; the record's depth is measured in one case (the cube's slope), and the payable
share at the cosmos is one part in ten thousand or less, with no law joining them. (ii) At the cosmos, the static portion priced on
the horizon's own entropy and temperature gives the right size in any universe and cannot
be told from general relativity with a constant. (iii) The share a fit to the expansion
history wants (`0.4`) is not the share the writer can pay for (`≤ 10⁻⁴`). (iv) The reading
was written after DESI DR2 was read, so DR2 does not count for it.

## The scene certificate — two objects, not one

A GENERATED scene (streets under a population cell, a backmapped atomistic box, a mock
catalogue) has no fine motion to close over, so `Closed` does not describe it. Its
certificate is two objects (`SceneCert.lean`), and neither discharges the other
(`section_does_not_fix_fibre`).

- **The section law: exact, PROVED.** A generator `gen : Coarse → Seed → Fine` satisfies
  `v (gen c s) = c` for every seed. It stacks across levels of detail and under an ordinary
  tier with no further precondition.
- **The match: a transport cost on an ensemble, MEASURED per case.** A cost between the
  generated ensemble and a reference SAMPLE of reality, on the JOINT the consumer reads. The
  certificate is against the sample, not reality: the sample's own error is a budget term,
  the choice of reference places IS the envelope, and the reference is frozen before any
  generator is fitted to it. Verdict order: envelope, then floor, then match
  (`verdict_certified_iff`, `unresolved_ignores_match`).
- **It composes downstream only under four hypotheses** (`stacked_le`: `K · cost + n · ε`):
  the downstream reading factors through the certified observables; it is Lipschitz there;
  the cost is on their joint; and the tier's own certificate holds on real scenes. An
  observable needs a certificate when dropping it costs the consumer more than the floor, and
  is decoration otherwise. Decoration is drawn labelled as such.

What the record holds: one section law in the engine (`holon-scene`); reference tables with
frozen bars (grid, devices, connection, climate class, state code); and one reading of which key carries a
dwelling's tables (`conformance/scene/REGIONNORM1_RESULTS.md`).

## The procedure, as arithmetic

*Provenance: `Closed` and composition are PROVED (`Object.lean`, `StatClosure.lean`); the
bound is ADOPTED (the variational principle for Markov processes, Wu and Noé 2020, with TICA
and Markov-state models before it) and credited; relevance and the +1 are DEFINED here and
MEASURED on three rungs. In the block, "the level above" is the consumer of the physical
tower; a declared consumer takes its place elsewhere.*

```
SETTING
  X            the fine state space; T : X → X the step; τ the cadence (a lag)
  Φ : X → R^d  the dictionary — DECLARED, one of the two human choices (τ is the other)
  a view       v = Wᵀ Φ,  W ∈ R^{d×k};   its law h = least squares  v(x) ↦ v(T x)
               [Closed v T ≔ ∃ h, v∘T = h∘v]

CLOSURE  (adopted)
  C₀₀ = E[Φ Φᵀ],  C₀τ = E[Φ (Φ∘T)ᵀ],  Cττ = E[(Φ∘T)(Φ∘T)ᵀ]         ridge on the diagonals
  K   = C₀₀^{-½} C₀τ Cττ^{-½},   singular values σ₁ ≥ σ₂ ≥ …
  score(v) = Σᵢ σᵢ(K_v)²           K_v the same construction on v's own coordinates
  bound(k) = Σ_{i≤k} σᵢ(K)²        attained by the top-k left singular subspace of K
  D_v²     = 1 − score(v)/k        the relative residual of v's law, whitened;  closed within budget: D_v ≤ β
  fraction(v) = score(v)/bound(k), HELD OUT (train covariances; the test data's own)
  sectors  blocks A, B of Φ with ‖K_AB‖/‖K‖ < ε are decoupled — each closed on its own
  null     the time-shuffled (or cross-chain re-paired) Φ: score → 0

RELEVANCE  (defined; the level above declares it)
  the level above carries Q (conserved densities) under a law L(Q, J) = 0
     e.g. continuity   ΔN_c = − Σ_{faces f of c} dir_f ∫_window J_f dt
  for each representation R of J in the dictionary:
     ρ_R = held-out R² of L's prediction of ΔQ from R;   α_R = ⟨ΔQ·pred_R⟩ / ⟨pred_R²⟩
  carrier of J = argmax_R ρ_R          (NOT argmax closure — the two rank oppositely on the fluid)

THE OBJECT at scale (a, τ)
  (Q, M, J):  Q the densities the level above carries;  M the search's closed sector that
              carries the momentum law;  J the flux the conservation law selects
  the +1      J ∉ I(M), I the reconstruction of faces from slabs: ‖J − I(M)‖/‖J‖ is the part the
              local pieces do not generate, counted once — measured as 1 − α_{I(M)}
  the price   of dropping a sector = ‖K_AB‖/‖K‖;   of a coarser chart = 1 − α

COMPOSITION  (proved; locality on the cell graph is the hypothesis left to test)
  pooled D² over cells = Σ O_c D_c² / Σ O_c ≤ max_c D_c²
  ‖Tⁿx − hⁿx‖ ≤ ε Σ_{i<n} Kⁱ ≤ n ε   for a non-expansive law
```

| rung | Φ, τ | the search found | the law selected | fraction of the bound / price |
|---|---|---|---|---|
| molecule (`MOLSEARCH1_RESULTS.md`) | internal coordinates and rates, centre-of-mass and angular velocity; 5–100 fs | two sectors, cross `0.02`; the vibrations the MORE closed | the rigid unit: mass and momentum are what the fluid carries | rigid view `0.09` of the bound at 50 fs; price `0.02` |
| fluid, the chart (`VIEW_SEARCH_RESULTS.md`) | cell fields and first-harmonic modes; 100 fs | the density and current modes, at the bound, no chart named | the cell chart, because it sums to the fields | cell chart `0.70–0.78` |
| fluid, the flux (`RESPONSE1_AMENDMENT_5.md`) | occupancies, slab, face and lagged momenta; 200 fs | the occupancy pattern and the LAGGED slab drift; slab at `1.00` of the bound | the `0.25 Å` face flux: `ρ = 0.69` against the slab's `0.07`, monotone in the face width | face view `0.78–0.85` of the bound; price of reconstructing it from slabs `0.55` at one diameter, `0.8` at half, `0` at two |

Closure is found by the search; the object is the closed sector the consumer carries; the two
rankings can oppose each other within one tier, and when they do the law decides (on the
fluid's flux the bound ranked the slab first and the conservation law ranked it last). The
residual of a chart names its successor: the cell chart's leak was the layering of the
momentum density, and the chart that carries the leak closes (`D 0.735 → 0.164` on the
200 m/s control). **Two gaps the formula exposes, OPEN:** relevance is defined per
conservation law, so a level whose law is a CONSTRAINT (the reasoning tier) needs `ρ`
redefined as the held-out prediction of constraint satisfaction; and whether the selected
carrier must also sit within closure budget is open (the fluid says no, at `0.78`).

## The shape, stated four times

The object is one shape in four sets of clothes. Each is machine-checked where it says so
and a reading where it says so.

| the shape | as | the split | where |
|---|---|---|---|
| **the square** | closure | what the view keeps · what the motion does to it | `Closed`, `nonfactoring_iff_not_closed` |
| **11 + 1** | the taxonomy of change | eleven ARTIFACT-LOCAL kinds (Priorities, Rules, Manner, Identity, Confidence, Facts, Circumstances, Process, Model, Structure, Premises) · ONE frame-relation, Record: whether the past can still be proven depends on what survives AROUND the artifact | `record_not_site_generated`, `repairable_does_not_factor` (sibling seed, `Core/Generator.lean`, `Core/WrongKind.lean`) |
| **5 + 1** | the steelman | five moves a reader can check on the artifact alone · one join that relates them to what surrounds, the rent that pays for the closure | this document, below |
| **non-trivial holonomy** | transport | carry a pattern around a loop; the return is not the identity · the difference is not noise, it is the curvature, paid-up rent on the transport map, and the value the next tier carries | `curvature_iff_held`; the maintained-holonomy measurement (Move 4); the harvest (above) |

The three "+1"s are the same object: the frame relation of the taxonomy, the join of the
argument, and the holonomy of the transport are each *the part that is not generated by the
local pieces and does not factor over them, counted once*. EMBED-1 measured that arithmetic
directly: count the embedding field inside each fragment and the expansion reads `ρ ≈ 1`;
count it once and it reads `1e-2` (`EMBED_RESULTS.md`, plant ii). The self-consistent fixed
point is the declaration corner of the fit square, both directions of fit at zero depth
(`declaration_is_double`, sibling seed), measured start-independent to `2e-12`. This paragraph is a reading: it adds no
primitive and names no new kill.

## The design rules, each backed by a theorem or a measured law

1. **Closure is certified, not assumed.** A tier ships with its battery: construction
   premise, budget (coarse divergence growth ratio ≤ 1.05 over its rise epoch), witness-pair
   hunt. The certified view is searched and selected, never guessed (rule 11).
2. **Exact closure is not expected; budgets are.** The claim is never "zero leak"; it is
   "non-expanding leak within the stated budget" (`Budget.lean`). A budget belongs to an
   (observable, consumer) pair: a `K`-Lipschitz reading moves by at most `K · cost`
   (`mean_reading_le`), so a consumer with tolerance `τ` owes the view `τ / K`; with several
   consumers the tightest binds and is named in the certificate. A per-observable budget
   certifies per-observable consumers only: two ensembles can match on every marginal and
   differ for a consumer that reads two observables together
   (`marginals_match_joint_differs`).
3. **Charts declare their conditioning** (`sum_perturb_le`, `sum_perturb_attained`,
   `coherence_of_nonneg`): a near-cancelling aggregate amplifies per-term perturbation by
   1/coherence, exactly; ill-conditioned charts are diagnostics, never state.
4. **Privilege is two-dimensional**: a coarse quantity's reality = chart conditioning ×
   whether the dynamics organises divergence into it. Both measurable, neither assumed.
5. **Maintenance is rent-priced** (`rentStep`, `Ginf`, `Wstar`, `rent_closed_form`,
   `Ginf_at_Wstar`): retention under decay `lam` and dose `q` is `q/((1−lam)+q·lam)` at the
   fixed point. Two measured riders: multi-mode decay makes the law a *bracket*; and the
   repair must know the design.
6. **Identity is arena-level and append-only.**
7. **One gate per conserved quantity, chart-relative**; a balance gate refuses where its
   chart has no time-translation symmetry.
8. **The quantum relation is the retract, never a bolted-on mode** (`bornView_diagEmbed`,
   `liftChannel_factors`, `lift_commutes`, `diag_view_closed_of_classical`,
   `diag_not_closed_under_coherence`): the classical tier is the diagonal, Born readout is
   Closed with the classical step, and coherence is exactly where the classical tier ends.
   Simulation strata follow: classical, stabilizer, bounded-contextuality (priced by the
   contextual fraction), tensor-network (defect-priced bond dimension), and past the wall,
   known-exponential cost, delegation, or refusal by name.
9. **Refusal is a feature.** A tier outside its certified scope refuses, naming the gate
   whose passing would lift the refusal.
10. **The interaction is a LEDGER OF CHANNELS, each with a derived rate, and precision is an
    allocator over them** (`EMBED_RESULTS.md`, `EMBED2_RESULTS.md`, `EMBED3_RESULTS.md`,
    `SEAM_RESULTS.md`). Five channels, five rates: fixed-multipole electrostatics (the field,
    `R⁻¹`/`R⁻³`), induction (the field's fixed point, `R⁻⁴`/`R⁻⁶`), pair dispersion (inside the
    exact pair, `R⁻⁶`), three-body dispersion (the harvested residual, `−C/R⁹`), and exchange
    with penetration (the exact core, exponential, gone by 3 Å). COMPLETENESS is the field
    counted once: with it the channels sum to the exact energy, so a residual is ASSIGNED by
    its exponent, not hunted. SEPARABILITY is MEASURED for channel 4 inside channel 1: three
    parts in a thousand at 6–12 Å against the frozen reference (`EMBED3_RESULTS.md`, System
    A). Under both, forces are gradients of known transfers (Hellmann–Feynman, no second
    solve), and at precision `ε` a scenario evaluates exactly the channels with
    `C_k R^−n_k > ε` and solves a core only inside channel 5's reach. *Kills:* a residual
    whose exponent matches no channel; a channel coefficient that depends on another's field
    at more than one part in ten where the freeze staked less. At contact the channels do
    not separate and the core stays irreducible, which is a bound, not a defect.
11. **The view is searched before it is staked, and its consumer selects it** ("The
    procedure, as arithmetic" above): search on a declared dictionary at the tier's cadence,
    a named chart banked with its fraction of the bound, the carrier of each law chosen by
    `ρ`, and the certificate (held out, the time-shuffled null, composition) separate from
    both.

**Tables** are produced only through `holon-tables`' leased generator: probed leases,
receipts, a merge-digest certificate, a launch header with the binary's sha256 and the
build's exit status; bit-identical across worker counts and profiles; the caller supplies
the physics and the layer refuses to invent it (`engine/RESOURCE_DESIGN.md` §11).

**Conformance obligations (CI, per tier):** the closure battery; chart-conditioning
declarations for every exposed aggregate; per-conserved-quantity gates with planted-mutation
sensitivity (a gate that cannot fire on a plant is refused); for quantum strata, the retract
test and the QASM suite to the stratum's declared boundary.

## The maximal steelman — five moves and the join, each with its kill

*The strongest honest case, at full strength. A steelman that cannot die is advocacy, so
every move carries the observation that would kill it.*

**The thesis.** An object is a shared pattern whose closure pays its own rent. A thing is a
lossy summary the dynamics never splits; its law is forced, not fitted; things stack in
tiers; conservation descends the tower for free; it persists exactly as long as its
maintenance is paid, by a payer that knows the design.

**Move 1 — Existence is closure; thinghood is closure the consumer carries. The first half
PROVED, the second MEASURED.** `Closed v T ≔ ∃h, v∘T = h∘v`; failure is a witness pair
(`nonfactoring_iff_not_closed`); the coarse law is unique on reachable readings
(`closure_determines_dynamics`); closed views compose (`viewClosed_comp`, sibling seed); an
invariant of the coarse law is conserved by the fine dynamics
(`closed_view_inherits_conservation`; the sibling seed's `conserved_descends`); maximality is root-relative (`Omega.lean`).
The founding shape, two wholes agreeing under every partial view and differing in the
quantity, is one object witnessed four times in the sibling seed (`Core/NonFactoring.lean`:
parity, the CP phase, the Record; `Core/ExchangeSign.lean`: fermion against hard-core boson).
The second half is measured separately: on the fluid, where the face chart was chosen by the
momentum law over the closure score (`RESPONSE1_AMENDMENT_5.md`), and on the hydrogen-bond
network, rejected by the same law.
*Kill:* a machine-checked definition of thing under which something stays a thing while
failing closure at every window. None exists.

**Move 2 — Closure is REALISED from first principles, and the instrument can say no.
MEASURED.** From nuclear charges, masses and per-encounter exact diagonalisation, with no
fitted potential, a water molecule assembled itself and passed the closure test staked
before the instrument existed: longest closed run 893.8 fs against a pre-staked 834 fs
window, 72.3 % of the trajectory, 0 of 111 look-alike groupings reaching the window
(`CENSUS_PREREG.md`, `CENSUS_RESULTS.md`); the exact four-body arm certifies the same
molecule strict and the four-body-absent control certifies on its own.
*Kills, separable:* regeneration from the committed protocol failing to reproduce a
certified block; the certification failing its pre-registered successor floor.

**Move 3 — Closure above the bottom is NOT free, and the price has a DERIVED shape.
MEASURED, twice.** The record carries two defect laws that were derived, not fitted: on the
founding lattice tier the block's boundary fraction `W(b) = 1 − max(0,b−2)²/b²`, exact at
every measured point across all 4,608 lawful collision laws (`conformance/mesh/LG_RESULTS.md`);
and in chemistry the far-field defect of an embedded two-body expansion, `r = −C/R⁹` with
`C = 8.5 Ha·bohr⁹` on the HF chain: three-body dispersion, one constant fitting three nodes
to a few per cent, floor `1e-12` (`EMBED2_RESULTS.md`). The bare many-body ladder does not
terminate (24/24 over bound, worst 1,572×), but solved inside the field of its partners the
pairwise expansion carries 99.93 % of the three-body term on the far sector
(`SEAM_RESULTS.md`), and what remains is fast-decaying and tabulable. Exact closures on the
record are of two kinds: conservation fibres (the lattice's global chart, HPP's per-line
momenta, FHP-I's three invariants) and, outside physics, the causal kernel's checkpoint,
which is a closed view under "more rows arrive, in any order" and is not a fibre of a
conserved quantity (PROVED in CIRISKernel: `pruned_view_closed`). The first upward rungs
found in-budget and dynamic charts exactly disjoint, the boundary being alignment
(`RUNG1_RESULTS.md`, `RUNG2_RESULTS.md`).
*Kills:* a summary on the same trajectories both dynamic and in budget kills the
disjointness reading; `W(b)` failing off-grid, or the `R⁻⁹` law failing on a second carrier,
kills the derived-defect reading for that tier.

**Move 4 — Persistence IS rent, and the payer must know the design. PROVED on the model,
MEASURED on three substrates and on the fluid.** Paying the decay holds an entry, underpaying
strictly loses, paying nothing tends to zero (`rent_closed_form`, `Ginf_at_Wstar`; the
sibling seed's `rent_holds`, `underpaid_shrinks`, `unpaid_decays`). Maintenance CREATES what
it maintains (sibling seed, `Core/Creation.lean`; the sawtooth campaign planted it:
dose-response 1.9847 against 2.000). **Non-trivial holonomy, maintained:** upkeep holds a
structure's SIZE exactly, 0.435 of design transport constant to six decimals to `R = 4001`
while unpaid decays 65 orders, and loses its IDENTITY unless the repair knows the design
(fidelity 0.9909 flat against a power-law collapse to chance). Curvature is paid-up rent on
the transport map (`curvature_iff_held`). Under per-cell noise order flows only up, and the
pump is asymmetry (sibling seed, `Core/Valve.lean`). On the fluid the driven shear rent, the
decay of a driven closed mode, reads `η = 4.4 × 10⁻⁴` Pa s, equal to the equilibrium read on
the same box (`RESPONSE1_RESULTS.md`, R3): the maintenance rate of a driven closure is the
equilibrium price. That is a CONVERGENT FINDING: the rent reading arrives at the fluctuation–dissipation
relation. A second: the weak carried direction, the non-conserved variable a consumer
carries anyway (tetrahedral order; the conscience sector), is the ORDER PARAMETER, Landau's.
*Kills, one fired and kept:* closure held at zero maintenance flux; identity retained under
design-blind repair; and on hardware the rent clause's RATE survived parameter-free within
7 % while its exponential SHAPE died (a stretched-exponential substrate), so the law is a
bracket.

**Move 5 — The books are the world. WAGER, the ceiling.** Banked tables and warm-start
carriers are precedent carried as classical bits (the dark-matter ROLE); receipts and
append-only ledgers are the RECORD (dark energy's); the atoms are the WRITER. Dark energy is
two portions, a static one and the Record. As a portion, the split fits the shape
of the expansion history; the size the Record can pay for is in `TIERS.md` §4. The standing verdict,
its kills and what would reopen it are in `TIERS.md` §4.

**The join — WAGER.** An object is a shared pattern whose closure pays its own rent:
existence from the square, persistence from the paid step, the receipts where the books are
kept. Its kills are separable and do not touch the halves: closure held at zero maintenance
flux, or identity retained under design-blind repair.

## The fold below the atom — three folds

*How the same square reaches under the atom, written as a fold of existing machinery, never
a new primitive. WAGER with three separable kills; no hadron has been computed.*

- **Fold I — colour is the seam, and it closes exactly.** A gauge constraint is a Held, lossy
  view (`vacuum_gauss_zero`; the sibling seed's `gauss_held`, `gauss_is_lossy`); fibre-internal dynamics is gauge by the identity
  commitment (`Identity.lean`); a charged pair is a state only when dressed
  (`BareCharge.lean`). A hadron is a closed string; the electric term (`electricSq`) is rent
  per unit of string; confinement is the singlet view Closed below string-breaking, by
  Gauss's law exactly, so the hadron tier's law is FORCED (`closure_determines_dynamics`).
- **Fold II — the mass gap makes the far field free.** A locally generated dynamics has a
  horizon (`Budget.lean`; the sibling seed's `Core/Locality.lean`); between singlets the interaction decays like a Yukawa in the pion
  mass, so the hadron expansion converges exponentially and its defect is derivable from the
  gap, the shape `W(b)` and `C/R⁹` take elsewhere.
- **Fold III — the only priced object is one hadron in its own grain.** Both confined fixed
  points are stabilizer states (`vacuumConfig`, the toric code), and the interacting vacuum's
  magic is EXTENSIVE with a converged density `c(x)` (`x` the lattice coupling): zero at the
  fixed points, leaving them as `x²` (`≈ 5.7 x²` in the Schwinger rehearsal), saturating near
  `0.44` bits per site at physical coupling. The magic INSIDE a box of fixed size is
  independent of the volume around it, so a hadron-sized box of `L` sites is priced at
  `2^{c(x) L}` stabilizer terms, exactly, by the strata this engine owns, and affordably only
  for boxes of a few dozen sites. No area-law clause is claimed: the non-local magic, over
  local Cliffords or over any product of single-site unitaries, is `M₂` itself on a real
  vacuum of definite parity, by theorem (`GF1_RESULTS.md`). Finite subgroups of SU(3) as link
  groups are an established method, adopted with credit (Petcher–Weingarten 1980,
  Bhanot–Rebbi 1981, Alexandru et al. 2019);
  Floquet gauge steps at the grain are Clifford (`Grain.lean`); staggered quarks suffice
  (the Nielsen–Ninomiya obstruction is chiral-only, `LEPTON_LADDER.md`).

*Kills and their status:*

- **GF0 (SCHWINGER-4):** two screened pairs' residual interaction must decay at the banked
  vector-meson mass. **READ, passed:** the rate at the gap to 0.6 % on both columns
  (`SCHWINGER4_RESULTS.md`).
- **GF1 (the magic price of gauge vacua):** if the log-price of a fixed box grows with the
  volume around it, Fold III dies. **READ, passed** (`GF1_RESULTS.md`): a ten-site box of the
  Schwinger vacuum carries under four bits of magic at every coupling read,
  volume-independent, and `c(x)` is a converged function of the coupling. The weak-coupling
  vacuum (`x = 16`) is outside the exact instrument's reach. CONVERGENT FINDING, credited after the read: the result
  arrives at that of PRB 111 L081102.
- **GF2 (the Σ(1080) hadron box)** against the proton, neutron, pion and the deuteron: if the
  derived nucleon–nucleon table misses its referees, Fold I's "forced, not fitted" dies.
  **GATED.** Its 1+1D rehearsal met the exact colour-lane referee on all six `N = 8` sectors
  at a bond dimension set by the cut's rank. CONVERGENT FINDING: at volume it arrives at the results of
  Silvi et al. (2019) and Hayata, Hidaka and Nishimura (2023); no runtime compared. Banked for Fold III's price: the bond
  dimension is the sector's rank at the middle cut, labels grow as `(N/2+1)³`, and the price
  is the number of labels that carry weight (`GF2A_QCD2_RESULTS.md`).

**What the fold does NOT claim.** No hadron computed; nothing beyond 1+1D; the lepton is an
input to QED, not an emergent object; "exact-first" is about arithmetic and formulation,
never affordability.

## The DRY register — where the object has folded into itself

*Kept so the next fold is found by looking here first. Every entry is one square in
different clothes; a candidate fold that cannot be written as entries composed is the signal
to look harder, not to add a primitive. Witnesses marked (s) are the sibling seed's.*

| entry | witness |
|---|---|
| closure ≡ never-split | `viewClosed_iff_never_splits` (s) |
| selection ≡ closure of the consumer's square | `Factors`, `Carried`, `carried_separates_witness` |
| search, select, price ≡ one formula | "The procedure, as arithmetic"; the +1 is the flux the slabs cannot reconstruct |
| conservation ≡ the exact closure of the physical tower | Move 3 |
| curvature ≡ paid-up rent on the transport map | `curvature_iff_held` |
| back-reaction ≡ mutual non-closure | `MatterCoupling` (s) |
| gauge ≡ the Moore quotient's fibre | `Identity.lean` |
| the classical tier ≡ the diagonal retract of the quantum carrier | `diag_view_closed_of_classical` |
| magic ≡ the sixth wall, non-closure of the tableau view | `Stabilizer.lean` |
| the grain ≡ the Clifford angle of a Floquet gauge step | `Grain.lean` |
| the string tension ≡ rent per link; the mass gap ≡ the far field's closure; the hadron ≡ the closed string | Fold I, II |
| the observer's frame ≡ allocation, not thinghood | `ACUITY_B_RESULTS.md`: the frame selects allocation; carried-coarse cost 0.018 bohr at 76 % of pair work saved |
| a conserved integer lane ≡ a shard | `engine/crates/holon-chem/src/lanes.rs`: the whole determinant engine runs on one kernel, host and device bit-identical |
| the embedding field ≡ the Record | the +1 that no fragment generates and that does not factor, counted once (`EMBED_RESULTS.md` plant ii) |
| the residual of an embedded view ≡ the value the next view carries | `EMBED2_RESULTS.md`: the two-body residual is the three-body dispersion, `−C/R⁹`; separation by decay rate is what makes a residual tabulable |
| a residual's exponent ≡ its channel; precision ≡ an allocator over channels | design rule 10 |
| the kernel's checkpoint ≡ a closed view under arrival | CIRISKernel `pruned_view_closed`; one lemma in two places, not two confirmations. Two summaries side by side compose only if each reads nothing the other's coarsening dropped (`shared_drop_misreads`); `holon-render`'s unposted three- and four-body terms across two coarse composites are that case |
| marginals not certifying a joint consumer ≡ redundancy being cheap under one-at-a-time removal | `marginals_match_joint_differs`; ordered admission with a joint price (`conformance/replace1/REPLACE1_RESULTS.md`) |
| the renderer's frame ≡ a declared consumer | where the consumer is declared the selection rule can be used and tested |

## The surface, audited — what of the workbench is the holon

*A band's LIVE means its doors resolve, never a certificate; none of the fine bands passes
the band-flip law (a tier only on a closure certificate against the dynamics beneath).*

| band | what is drawn or read | holon-coupled? | verdict |
|---|---|---|---|
| molecular | the certified scene: pair curves from FCI, the (O,H,H) surface, the census, the closure certificate, ACUITY-B's cut | it IS the holon | maximal |
| atom | the census molecule solved at the scene's geometry; the pinned molecule's atoms DRAWN at that solve's own density, Mulliken-partitioned (`holon_atom_band_coupled_rms_bohr`) | yes for the pinned molecule; every other atom at its free size, labelled | substrate exposed, honestly |
| nucleus | Z, isotope, mass, spin, charge radius DECLARED; the thermal wavelength on the holon's temperature | half | declared inputs; the nuclear binding readout is a proxy (`TIERS.md` §1) |
| the fold | one baryon's quark density on a 1+1D chain, exact, on the lane kernel | the solver, not the object | a model, shown as a convergent finding on published work, credited on its face; a tier only through GF2 |
| the view | two-box law, fluid zoom, descent glide, filmstrip | draws the holon's own cut and moves nothing in the physics | machinery, correctly placed |

## The lock

The steelman changes in two ways only: a move's own kill fires (marked dead and kept), or a
FOLD is added, naming the exact fibre or budget it closes on, the DERIVED form of its
defect, the one priced object and its stratum, and a separable kill buildable here. A fold
needing a primitive outside the signature is a format replacement under the frozen extension
grammar (`STANCE.md`, W3) and is refused as a fold.

## What the record does NOT license

No formation-rate claim. A model system: minimal basis, classical nuclei, a two-dimensional
certified scene. Closure is statistical over a staked window with a declared budget, never
trajectory-exact. The seam's far-field law is measured on one carrier and one basis; its
dependence on the field a core sits in is unmeasured. **Every constant is a PRICE measured
in a regime**; the arithmetic-regime law is what keeps a price from becoming a wall.

**The liquid carrier is not water above the molecule tier** (`TSCAN1_RESULTS.md`). It is a
LIQUID that diffuses, `D = 6.5 × 10⁻¹⁰` m²/s at 312–317 K, a quarter of water's, with water's
activation energy (`19.0` kJ/mol, Arrhenius over 312–526 K). Every fluid reading is of a
driven element of a liquid three to four times more sluggish than water at the same
temperature, with a Stokes–Einstein ratio about `0.13` of water's at `k = 0.27 Å⁻¹`.

## Where the weight sits — the lead's calibrated read

*A judgement, not a measurement: mutually exclusive readings of what a holon most likely IS,
with probabilities that sum to one, locked on the lead's word.*

| reading | p | what supports it |
|---|---|---|
| **A″.** Two portions at every tier: a conserved static core the consumer carries, and a priced organised portion; the selection principle still its named open item | **0.74** | The core: the convergent-findings ledger (36 rows, `STANCE.md`). The organised portion, on the current understanding, is the record the core keeps of itself, and where it has been tested the core with a short record closes more tightly than the core alone: in the water cube a coarse block carrying the conserved mean alone sits about `0.19` m from the fine solution while every shard is certified, and one carrying mean and slope stays within `0.026` m, against a `0.25` m budget (`coarse_path_tracks_fine_path_on_a_standing_wave` in `engine/crates/holon-render/src/km_world.rs`, on the main branch; the mean-alone figures are in that test's doc comment, whose `0.279` m peak is read while shards are decertifying for an unrelated reason and says little about the coarse path); in the driven reaction–diffusion bulk the conserved baseline at one instant fits to `0.918` and with its own two previous frames to `1.000` (an audit's reading of an EXPLORATORY campaign, in a note and not on the main branch). The record's depth is the price, and it is non-zero where measured |
| **C.** Conservation ALONE: organisation carries no price of its own; rent is thermodynamics repackaged | 0.11 | Where the conserved baseline already answers the consumer nothing else is carried: the hydrogen-bond network's increment is exactly `0`. Against it: the instantaneous conserved fields do worse than the fields with their record in the two cases above, though in the cube the mean alone stays inside the budget at the certified samples. What keeps it alive: the record's price may be nothing beyond bookkeeping the conservation laws already imply |
| **R.** Rent ALONE is thinghood | 0.03 | Nothing on the ledger is carried without a conserved core |
| **D.** Closure is observer-indexed with no observer-free fact | 0.08 | Which of matter and antimatter is called matter is the consumer's label, and what is seen depends on the reader's rate (the project's reading; the leptogenesis model, on the main branch: `conformance/baryo/` and `engine/crates/holon-baryo`); the convergent findings themselves are observer-free facts |
| **E.** The world-level organised portion is zero: the books are metaphor | 0.04 | A record with measured non-zero depth is not zero |

What separates A″ from C is whether the record's price is its own or only a restatement of
the conservation laws. The ice-front test reads that: is a cell's ice fraction carried over
the conserved fields with their history. It is STAKED, UNREAD. A reading of "carried" would
raise A″; "not carried" would raise C.

## The frame's own walk: the measured result

**The frame gives the matter excess, at the grand-unification scale, and ties it to dark energy.** Run on frames of fixed duration, the frame's own walk, in a two-sector leptogenesis model, with the stake and the coefficient committed before the runs (`conformance/baryo/overshoot1/CONST_TAU_WALK.md`). Three stakes, three met.

1. **The law of step order.** The difference between read-then-evolve and evolve-then-read is the change in the read's strength from one frame to the next, times the yield's sensitivity to the read's rate: `c = d ln Tr / d ln κ`. 12 of 12 cells, worst error `5.3e-5`. Where the read's strength does not change, the two orders agree exactly: `D = 0.0`.
2. **On the frame's own walk** the difference is first order in one over the frame count (order `1.00` to `1.02`), with coefficient `−∫ρ(z) z⁻² dz`: predicted in advance, measured within `1%` (`−0.0983` against `−0.0984`).
3. **The origin of matter.** One decay feeds one sector (net per decay `0.500000` of the earlier figure). The observed excess `6.1e-10` then gives `5.56e4` to `2.55e4` frames per Hubble time: the origin of matter at `1.25e16` to `1.85e16` GeV, the grand-unification scale, and no lower than `1.25e16` GeV.
4. **Dark energy from the matter excess.** With `N × n* = 4.883e65`, those frame counts give a final horizon of `8.8e60` to `1.9e61` cells. The measured horizon is `1.026e61`, at `n* = 4.76e4` and `1.35e16` GeV, inside the walk's range. The same relation gives the lightest neutrino `2.24` meV.
5. **The reader, predicted.** The walk runs at a reader rate of `0.03` to `0.5` of the expansion rate. The Standard Model's tau Yukawa gives `2.5e-5` at that epoch. The frame predicts a lepton-flavour interaction a thousand times stronger at `1e16` GeV: a tau Yukawa of `0.4` to `0.7`, the value of Yukawa unification at tan β of 45 to 55.
6. **The joining relation and the lightest neutrino, measured.** In the same walk, at inputs fixed in advance (the washout strength `K = 2.864` from the frame's own lightest neutrino; the supersymmetric reader at tan β 50 solved self-consistently; one decay per sector), the walk gives `n* = 1.686e4` frames per Hubble time, a reader rate of `0.0358` and `T* = 1.88e16` GeV, and the joining relation gives a final horizon of `1.979e61` cells: `1.929` times the measured `1.026e61`, inside the staked factor of 2. Across the reader's range, tan β 45 to 55, the ratio runs from `4.45` to `0.80`, bracketing 1. The lightest neutrino from the measured horizon is `2.2404` meV; with the measured splittings, normal ordering sums to `61.36` meV, below the bound `64.2` meV, and inverted ordering to `101.26` meV, above it: the frame predicts normal ordering (`conformance/omega/FRAME_JOIN1_RESULTS.md`).

## The steelman in three layers (2026-12-02)

*The same case as "The maximal steelman", ordered by how firmly each part stands, after the
public announcement, four rounds of outside critique and the runs they opened. Each layer
carries what would end it. The five moves above are unchanged; this section places them and
restates the frame.*

**Layer 1: what stands whether or not the frame does.**
- Moves 1 to 4: closure as the definition of a thing (proved), a water molecule that passed a
  closure test staked before the instrument existed (`893.8` fs against `834` fs, 0 of 111),
  the derived price of closure above the bottom (`W(b)` across 4,608 laws; `-C/R^9`), and
  persistence as rent (`0.435` of design transport held to `R = 4001`).
- Reproductions of published work by our own code: the two-loop running of the couplings
  (`23.297` against `23.28`), the anomaly-free `Z_4^R` charges, the standard expansion law.
- The kernel: tiers S0 to S4, a hand-written WebAssembly module refereed bit for bit.
- The only outside review any part has had: three contributions merged on the stabrank board.
*Ends it:* an error in a proof, a failed regeneration of a certified record, or a referee
that disagrees with the kernel.

**Layer 2: what is new and a specialist can check in an afternoon.**
- Of the `132` small representations of the `30` simple Lie algebras searched, `4` are chiral
  and anomaly-free: SO(10)'s 16 and E6's 27 and their conjugates (GROUP-1).
- The unification scale against the partner threshold, as a table, and the short tower's
  `1.2765` on the Pati-Salam wall.
- The step-order identity, exact in the walk: the two orders differ by the change of the
  read's strength between frames times a measured log-slope; with both sectors read
  symmetrically the difference is exactly `0`, and with one it is half (FRAME-CHECKS-1).
- The joining relation as arithmetic: `N n* = sqrt(3/8 pi) (M_Pl/v)^4 / h`.
*Ends it:* a counterexample inside the stated scope, or a published prior statement, which
would make it a convergent finding and not a new one.

**Layer 3: the frame. A wager, stated at full strength.**
The universe advances in frames, each a travel and a read. Matter and antimatter are read one
frame apart. Because a frame is finite, that offset leaves an excess of one over the other,
first order in one over the number of frames in an expansion time; read alike, they leave
none. Nothing else is put in to make matter: no phase in the neutrino mixing.

The same count sets the scale of dark energy. Closed on itself, with the measured horizon
taken out of the inputs and the lightest neutrino fed back until it stops moving, the walk
gives a final horizon `1.8899` times the measured one at the spectrum's own tan beta of 48.9,
`1.4512` at 50 and `0.6367` at 55, using the tau Yukawa the engine's own running gives
(`0.5673`, `0.601`, `0.811`). The measured horizon lies inside that range. Each point is a
fixed point of three things at once: the walk, the joining relation, and the neutrino mass.
It puts the origin of matter at `1.08e16` to `1.86e16` GeV, where the three forces meet, the
lightest neutrino at `1.63` to `2.81` meV, and the three masses at `60.6` to `62.1` meV.
On the way the search for a group that holds one generation lands on SO(10) with partner
particles and a boundary in a fifth dimension, a model others built first.

The cell is one Planck length along the path light takes; two and three and a half are sides
of the area that one unit of record, and one cell's record, occupy.

*What would end it, each a run or a measurement:*
- **The speed of light.** On the walk as built, an interacting electron is slower than light
  by `1.99e-2` at one loop, and the partners add to it. One route is untested: a step that
  treats the frame axis and the cell axes alike, staked to give zero. If it does not, the
  grid is not the world's.
- **The first heat.** The origin of matter is above the temperature a bath can reach after
  instant reheating. The excess is fixed late, near one-eighth of the heavy mass, which is
  below that limit; what is owed is the making of the heavy states from a late start. If they
  cannot be made, the mechanism does not run.
- **The reader.** With a tau Yukawa of `0.535` the closed loop gives `2.67516`, outside a
  factor of two, and at `0.467` it has no fixed point; at `0.5673` it holds. The frame
  therefore needs a tau Yukawa at unification near the top of the unified range, the value
  the engine's running gives at tan beta of about 49 and above. Where between `0.535` and
  `0.5673` the band is lost is a run.
- **The offset.** Why one sector is read a frame after the other is not derived. A reason
  that follows from the frame makes this a mechanism; without one it is an input.
- **One spectrum.** The partners that give the right bottom mass must also meet the gravitino
  bound at the first heat, the Higgs mass, and the heavy-Higgs searches. None has been shown to.
- **Dark energy that changes.** The frame has `w = -1`. An evolving `w` established in two
  independent combinations ends it.
- **Inverted neutrino ordering, or a sum above the range,** ends the join.

## Charge is where in the frame a thing is read (2026-12-02)

A frame is three axis steps and a read. The walk's matter excess between two sectors is one
constant times the difference of where in the frame each is read (FRAME-WORDS-1: the mean
offset of a read schedule, `0001` against `1000` giving `2.99806`). Placed after none, one, two
or all three of a frame's axis steps, a read leaves excesses of `0`, `0.33336`, `0.66670` and
`1.00000` of the full matter-antimatter excess (FRAME-THIRDS-1, staked first, within `0.009 %`
of thirds). With two steps to a frame the interior placement is a half: the unit is one over
the number of axis steps.

One generation carries electric charge of four sizes, `0`, `1/3`, `2/3` and `1`. The frame's
reading: charge is the placement of the read, a third is the unit because space has three axes,
and matter and antimatter are the two ends of the frame. A sector that is never read is not at
zero: it is off the line, and its excess does not shrink with the frame count (`888` times the
ordinary one per decay at 128 frames). That is light.

In the register's terms this is one more fold, not a new primitive:
matter excess ≡ the travel-and-read square's defect at a finite frame; charge ≡ the position of
the read on that square's edge; light ≡ the path with no read, where the square closes exactly.
The founding shape is here too: neither bit of `10` or `01` alone tells matter-or-antimatter from
light-or-neutral; only the two together do.

*What would end it:* a rule for which particle sits at which placement that fails to give the
hypercharges of one generation; the thirds failing in the three-axis walk of the kernel, where
the axis steps are the real ones; or a fourth axis step with no fourth of a charge.

## The steelman's layers, after the words and the thirds (2026-12-02)

*Places FRAME-WORDS-1 and FRAME-THIRDS-1 in "The steelman in three layers" above.*

**Layer 2 gains two identities of the walk, each staked first and checkable in an afternoon.**
- The excess between two sectors is one constant times the difference of their mean read
  offsets: `1.99960`, `2.99806` and `1.49902` for offsets two, three and one and a half.
- A read placed after 0, 1, 2 or 3 of a frame's three steps leaves `0`, `0.33336`, `0.66670`
  and `1.00000` of the full excess; with two steps the interior placement gives `0.50003`.
- A sector that is never read is off that line: its excess per decay does not fall with the
  frame count.
*Ends it:* a rerun of either example that disagrees, or a published prior statement, which
would make it a convergent finding.

**Layer 3 gains one reading and its enders.** Charge is where in the frame a thing is read;
matter and antimatter are the two ends; light is the unread path. *Ends it:* a placement rule
that fails to give one generation's hypercharges, or the thirds failing in the kernel's
three-axis walk.

**What no layer says.** That the world is a device, or a likeness of another world. The read is
a meeting between things, the record is kept at the world's own edge, and the engine is the
project's instrument (`PHILOLOGY_BACKPASS.md`). What a person believes about the meaning of the
whole is outside all three layers, and the record does not rest on it.

## Two identifications that are now equations (2026-12-02)

**Antimatter is matter's frame read backward.** Take the adjoint of each step of a frame and reverse
their order. In the walk, travel and read are each their own adjoint, so the adjoint of
travel-then-read is read-then-travel exactly (FRAME-DERIVE-1, `1e-19`). The offset between the
sectors is that one rule, not a second choice. Both sectors share one history; the excess is what a
changing read leaves at first order, exactly zero when nothing changes, and of the other sign when
the read's change runs the other way.

**The record's energy is its heat.** For the final horizon, `E = T S` exactly: energy density times
volume equals the Gibbons-Hawking temperature times the area entropy. The dark-energy share today
is `(R/l)^2 = 0.6849`, the share of the final area the Hubble sphere has reached. Horizon
thermodynamics has this identity; the frame arrives at it from the record.

*What would end either:* a kernel read that is not self-adjoint in the walk's own inner product; a
measured dark energy whose density changes.

## The sixteen (2026-12-02)

One beat bit and a count of three steps: the walk leaves excesses at eight read moments in steps of
a third from 0 to 2 (FRAME-SIXTEEN-1, within `0.02 %`), and one less than those are the charges of a
generation, `-1` to `+1`. There is one way to choose none or all of three steps and three ways to
choose one or two: the leptons are single and the quarks come in three. With one parity bit the
sixteen words carry exactly one generation's weak isospin and hypercharge, and every anomaly sum
vanishes. The two neutral words are one moment of the walk: the neutrino is its own mirror.

Physics has had this table since the spinor of SO(10). The frame's part is its origin, when in the
beat a thing is read, and the kernel already holds its other half: the three-axis walk's eight
nodes group as `1 + 3 + 3 + 1` under a step symmetric in the axes (`GENERATIONS1_RESULTS.md`).

*What would end it:* a symmetric kernel step whose nodes do not carry these charges, or a neutrino
shown not to be its own antiparticle.

## The object after the beat, the dial and the colours (2026-12-02)

*Places KERNEL-READ-2, BEAT-CYCLE-1, MASS-PERIOD-1, RENT-CUT-1, DIAL-1, DIAL-2 and COLOUR-1 (all in
`conformance/omega/`, each staked and reviewed before its run) in the frame and in "The steelman
in three layers" above.*

**The base object, as it now stands.** A beat is three frames. Each frame is the kernel's own
five sub-steps with the axes turned one place, so every axis is stepped once as a double step and
twice as two unit steps, and the beat is carried to itself by turning the axes. A thing's word
says after how many of the three frames it is read, and which turn of the beat it rides. Nothing
else is added to the kernel's walk.

**What that object gives, in the three-axis walk.**
- *Thirds.* A read after one or two frames leaves `0.333334` and `0.666666` of a whole-beat read
  (three history lengths; `0.333129` and `0.666519` at the two shorter). With no change in the
  history the excess is exactly zero.
- *Why they are exact.* A slow influence that treats the three axes alike leaves the shares where
  they are, at any strength or phase tried (`0.00004`; with a longer history `0.000009`). Exact
  thirds are the three axes being alike.
- *What moves them.* An influence on one axis moves the share of the frame that holds that axis
  as a double step by `-2z` and each of the other two by `+z`, the same `z` whichever axis is driven
  (to `0.4 %`), in proportion to its strength (`2.0000`), with its sign set by its phase.
- *Colour.* Read as the turn of the beat, colour does not change a charge while the axes are
  alike (`1e-12`). A one-axis influence parts the three colours (`0.0037`), and a set with one of
  each colour keeps its whole charge: `0.00003` against `0.011` for three of one colour.
- *Upkeep.* A state that is not the walk's own is kept at a price of `7.873 %` of itself per beat,
  and when the upkeep stops it falls to half in 41 beats and to a hundredth in 340.
- *Return.* A pattern can come back to itself only after 1, 2, 3, 4, 6, 8, 16 or 32 frames.

**Layer 2 gains these as identities of the walk**, each rerun by one example in
`engine/crates/holon-closure/examples/` (`kernel_read2`, `beat_cycle1`, `mass_period1`, `rent_cut1`,
`dial1`, `dial2`, `colour1`). *Ends it:* a rerun that disagrees, or a published prior statement,
which would make it a convergent finding.

**Layer 3 gains three readings and their enders.**
- A charge of a third is as exact as space is the same in its three directions. *Ends it:* a
  free particle whose charge is off a third while space is measured to be the same in its
  directions to better than that.
- Colour is which frame comes before the read, and only a set with one of each colour has a
  charge no uneven influence can move. *Ends it:* a walk on this beat in which a one-colour state
  is as steady as a one-of-each state.
- What a thing is depends on when it is read, and holding a reading that is not the walk's own
  has a price per beat. *Ends it:* a kernel run in which a held state costs nothing.

**Open, each a campaign.** The beat has 36 nodes at five speeds, and which of them a read keeps
is campaign 100. The electron's limiting speed against light's (`kappa = -6.56`, LORENTZ-2) is
campaigns 44 and 79, to be recomputed on this beat. The two beat bits and the parity of the word
in the walk are campaign 90. A reachable arrangement in which an uneven influence acts on matter
is campaign 105.
