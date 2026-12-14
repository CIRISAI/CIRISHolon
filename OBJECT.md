# The object: the engine's contract

The document's earlier text, with every dated correction, is kept unchanged in
`archive/2026-12-02/OBJECT.md`. Citations by line number refer to that copy; the full text of every
result is there and in the records under `conformance/`.

This file states what a holon is, as a contract an engine can be held to. Theorems are in
`lean/CIRISHolon/` unless marked as the sibling seed's (CIRISAI/CIRISOntology, `Core/`). The
ladder of tiers is `TIERS.md`, the claims by strength `STANCE.md`, the plain-language account
`FRAME.md`, the case at full strength `STEELMAN.md`. Statuses: **PROVED** (machine-checked),
**MEASURED** (a record is named), **WAGER** (a position with a kill), **OPEN** (a campaign).

## One question

A **view** is a lossy reading `v : X → C` of a state space. A **motion** `T : X → X` is a dynamics
step, a re-root, or a chart change. The contract is the commuting square:

```
      X ──T──▶ X
      │        │        Closed v T  ≔  ∃ h, v∘T = h∘v
      v        v        Held   v T  ≔  v∘T = v
      ▼        ▼
      C ──h──▶ C
```

`h` is the coarse dynamics the engine runs in the view's place; `Held` is the special case of
invariants and paid-up maintenance.

**A tier is a Closed view of the tier below that its consumer carries.** The **consumer** is
whatever reads the view: the law of the tier above, the owed answers of a node in a causal kernel,
the frame in a renderer, a downstream reading in a generated scene. Closure alone is cheap
(`exists_closed_view`) and is not thinghood. A **sector** is a block of the dictionary closed on
its own. A **holon**, operationally, is a certified sufficient statistic at an acuity: the smallest
closed view its consumer cannot remove within its budget, with a price for what it drops.

**Failure has a normal form** (`nonfactoring_iff_not_closed`): a view fails closure exactly when two
states it cannot distinguish are sent by the motion to distinguishable readings, a *witness pair*.
Every conformance test hunts witness pairs. **The gap is the value**: the witness pair's difference
is the quantity the next view must carry (`viewClosed_comp`, the sibling seed's; the embedded
two-body residual is the three-body dispersion, `EMBED2_RESULTS.md`).

A PRICE is what a certificate charges (stabilizer terms `2^{M₂}`, a remainder, the held-out
prediction lost when a view is removed); RENT is what persistence pays. Whether a consumer reads a
channel is a second measurement, taken by removing it (`LESSONS.md` rule 18). Every constant is a
price measured in a regime. The search is TICA/VAMP (Wu and Noé 2020); this programme's own are the
selection by the consumer, the plants, and the stakes frozen before the run.

## The frame

**The universe runs at a frame rate, and the frame rate forces what is seen.** The numbered items
are the frame's statements; records are under `conformance/omega/` and `conformance/baryo/`.

1. **The walk.** The commuting square has two axes, scale and time, and the universe takes it one
   frame at a time. One cell is `4 sqrt(ln 2) / 3 = 1.110` Planck lengths, `1.79e-35` m, one frame
   `1.110` Planck times, `5.98e-44` s, and light is one cell per frame. In one space dimension the walk gives the Dirac
   equation exactly, with an exact light cone. The step, three cells, holds one word
   counted whole, four bits, and the area its record occupies has side `4 sqrt(ln 2) = 3.330`
   Planck lengths (`ClosedGroup.lean`); two is the side of the area one unit of record occupies.
2. **Mass.** A wall that steps the same way every frame is light; one that sometimes reverses is
   matter, and `m c² = ħ × rate`. A proton reverses once in `1.2e19` frames (`1.3e19` Planck times), an electron once in
   `2.2e22` (`2.4e22`), a `0.05` eV neutrino once in `2.2e29` (`2.4e29`). Between reads the walk is a wave, at a read a
   particle; the two orders of the halves belong to matter and antimatter.
3. **Gravity.** `G = c⁵ τ² / ħ` defines the Planck time; Jacobson's route (a quarter nat per Planck area, one word for every square of the step)
   gives `n / N = tanh(3t / 2N)`.
4. **The order of a read.** The difference between read-then-evolve and evolve-then-read is the
   change in the read's strength between frames times the yield's log-slope in the reader's rate,
   `c = d ln Tr / d ln κ` (12 of 12 cells, worst error `5.3e-5`; `D = 0.0` where the strength does
   not change; `conformance/baryo/overshoot1/CONST_TAU_WALK.md`). On fixed-duration frames it is
   first order in one over the frame count, coefficient `−∫ρ(z) z⁻² dz` (`−0.0983` against
   `−0.0984`); leptons and antileptons with opposite orders give an excess, equal orders give zero.
5. **The U(1) connection.** A walker's unread phase forces a U(1) connection on the grid's edges
   and whole-number charges: kinematics only.
6. **Dark energy: the lambda function.** `Λ × cell area = 3 / N²` with `N = 9.243e60` the final
   horizon in cells (`1.026e61` Planck lengths), `Λ = 3.512e-122` per cell area and `2.850e-122` in Planck units; `Ω_Λ = (n / N)² = 0.8276² = 0.685` with
   `n = 7.650e60` cells (`8.492e60` Planck lengths); the Record's capacity is `π (1.110 N)² = 3.307e122`. `N = 9.225e60` cells (`1.024e61` Planck lengths) follows from the
   matter content (`conformance/omega/DERIVE_N_NOTE.md`); the present frame and remaining life are
   in `conformance/omega/FRAME_SUMMARY.txt`.
7. **Photons.** The Hubble sphere holds `4.448e87` photons; against `n0^(3/2) = 2.116e91` with `n0` in cells, `4757` (`2.475e91` and `5563` in Planck lengths).
8. **In one sentence.** Three inputs (a frame, a step of one cell per frame, an action per step),
   and the cosmological numbers are counts of frames.

Headline results of the walk: the origin of matter at `1.25e16` to `1.85e16` GeV, `5.01e4` to
`2.30e4` frames per Hubble time (`5.56e4` to `2.55e4` Planck times), a final horizon of `7.9e60` to `1.7e61` cells (`8.8e60` to `1.9e61` Planck lengths); FRAME-JOIN-1 gives
`1.929` times the measured horizon (`FRAME_JOIN1_RESULTS.md`); the closed loop gives `1.8899`,
`1.4512` and `0.6367` at tan beta 48.9, 50 and 55 (`conformance/omega/`); an interacting electron
is slowed, `kappa = -6.5584`, `c_e - c_gamma = -1.99e-2` on one frame with its partners
(`conformance/unify/LORENTZ2_RESULTS.md`); on the beat with light in its first band the electron alone is
priced at one number alike on the three axes, the band price `X_F = 0.02051`, `kappa = -0.810`
(`conformance/unify/LORENTZ3C_ROUTE_R.md`).

### What the frame explains

1. Why nothing outruns light: a wall moves at most one cell per frame.
2. Time dilation: a wall at `v` steps `(1 + v/c)/2` one way, and its internal rate goes as
   `√(1 − v²/c²)`.
3. Inertia and rest energy: `E = m c²` is `ħ` times the reversal rate.
4. The uncertainty relation: a rate cannot be read in fewer frames than one of its periods.
5. Wave and particle: read more slowly than it evolves a thing interferes, read faster it freezes
   (the Zeno crossover of Blanchet, Di Bari and Raffelt).
6. The arrow of time: the Record is append-only; a surviving order difference leaves equilibrium.
7. Horizons and entropy: an area `A` holds `A` over four Planck areas, one word for every square of the step; the final horizon holds
   `π (1.110 N)² = 3.307e122`.
8. The smallness of dark energy: `3 / N² = 3.512e-122` per cell area (`2.850e-122` per Planck area), its share `(n / N)² = 0.685`.
9. Gravity's weakness: `(7.7e-20)² × 137 = 8.1e-37`, beside the known `1e-36`.
10. The photon count: item 7.
11. Why the conserved fields with a short record close: a slope and a few frames are the two axes
    taken once; `0.19` m falls to `0.026` m (`coarse_path_tracks_fine_path_on_a_standing_wave`).
12. Why closure fixes forms and resting values and leaves transient sizes to rates.
13. Why the flavour mix enters through one combined variable: the reader acts on coherence alone.
14. Why the walk's clock is the washout clock: the reads within one washout time are what count.
15. Why shot noise is the Record leaking back (`FLUID_ELEMENT_RESPONSE.md`, "The 0:1:0:1 walk").
16. Why the viewer's frame sets every budget: a holon is simulated as finely as its reader resolves
    (`conformance/water_observatory/ACUITY_B_RESULTS.md`).
17. Why a certificate that verifies one step after overwriting a state with its mean hardly fails.
18. Why dispatch costs more than the run at small sizes (`QVM_ACUITY2_RESULTS.md`).
19. Why a fermion is a closed view of a vacuum that holds none (`FERMION0_RESULTS.md`).
20. Why the "massless" lattice chain has a mass: the reversal rate the spacing sets.

## One predicate: selection is closure of the consumer's square

In `lean/CIRISHolon/Object.lean` there is one predicate, `Factors v q ≔ ∃ h, q = h ∘ v`, whose
failure is a witness pair (`NonFactoring`, `nonfactoring_iff_not_factors`).

- *Closure* is `Factors v (v ∘ T)` (`closed_iff_factors`).
- *Selection* of a summary `s` by a consumer `u` over a baseline `w` is
  `Carried w s (u ∘ T) ≔ ¬ Factors w (u ∘ T) ∧ Factors (w × s) (u ∘ T)`; `s` is carried when it
  separates a witness pair of the baseline (`carried_separates_witness`).
- *Predicted-by against read-by* is the target `u ∘ T` against `u ∘ T_do(s)`.

**The selection rule, in compression form (WAGER).** A closed summary is carried when removing it
raises the held-out description length of the consumer's next state by more than the time-shuffled
null's floor, `(N/2)·log₂(RSS_without / RSS_with)`; it separates planted coupled from decoupled
summaries `20/20` (`conformance/scene/SELECT1_RESULTS.md`).

**The predicate recurses, and nothing else is added.** Over the lattice of views the residual
`|q − h∘w| > ε` is the next target and products `s₁ × s₂` enter when no single summary separates
the pair (`marginals_match_joint_differs`). Across views of one carrier two certified views form a
sideways square, `|a_A − a_B| ≤ ε_A + ε_B + τ` (`QVM_XCHECK1_RESULTS.md`); a shared seam is a view.

**Phase map of coordination (PROVED).** Phase I: the baseline already factors the target and no
sector is carried (`phase_I_not_carried_of_factors`). Phase II: one sector is carried by every
internal consumer sharing a bottleneck (`phase_II_within_system_core`). Phase III: across a
symmetric interface the carried sector cannot be chosen without the downstream consumer
(`phase_III_symmetry_transfers_carried`, `phase_III_consumer_blind_impossibility`).

*Kill:* a residual above budget after recursing over products within one regime, or a sideways
violation with no defect in either view or their seam.

## Two portions

At every tier a thing has a STATIC portion, the conserved core its consumer carries, and an
ORGANISED portion, structure that is closed, priced and small; the organised portion is the record
the conserved core keeps of itself.

| tier | static (carried) | organised (closed, priced) | record |
|---|---|---|---|
| fluid element | conserved densities, face fluxes | structural block and order parameter, jointly `−0.0025, −0.0048, +0.0003` | `TIERS.md` §1; `conformance/replace1/REPLACE1_RESULTS.md` |
| molecule | the rigid unit, six degrees of freedom | the three vibrations, `+0.325 ± 0.099 kT` per water | `MOLSEARCH1_RESULTS.md` |
| hydrogen-bond network | none | closed on S2; increment to the momentum law exactly `0` | `TSCAN_HBOND_SEARCH_RESULTS.md` |
| the cosmos (WAGER) | a constant | the Record | `TIERS.md` §4; `conformance/omega/COSMOS_TWO_PORTION.md` |

## The scene certificate

A GENERATED scene has no fine motion to close over. Its certificate is two objects
(`SceneCert.lean`), and neither discharges the other (`section_does_not_fix_fibre`).

- **The section law: exact, PROVED.** A generator `gen : Coarse → Seed → Fine` satisfies
  `v (gen c s) = c` for every seed; it stacks across levels of detail.
- **The match: a transport cost on an ensemble, MEASURED per case,** against a reference SAMPLE on
  the JOINT the consumer reads, the reference frozen before any generator is fitted. Verdict
  order: envelope, floor, match (`verdict_certified_iff`, `unresolved_ignores_match`).
- **It composes downstream under four hypotheses** (`stacked_le`: `K · cost + n · ε`): the reading
  factors through the certified observables, is Lipschitz there, the cost is on their joint, and
  the tier's own certificate holds. An observable that costs less than the floor to drop is
  decoration, drawn labelled.

## The procedure, as arithmetic

*`Closed` and composition are PROVED (`Object.lean`, `StatClosure.lean`); the bound is ADOPTED (Wu
and Noé 2020); relevance and the +1 are DEFINED here and MEASURED on three rungs.*

```
SETTING
  X            the fine state space; T : X → X the step; τ the cadence (a lag)
  Φ : X → R^d  the dictionary — DECLARED, one of the two human choices (τ is the other)
  a view       v = Wᵀ Φ,  W ∈ R^{d×k};   its law h = least squares  v(x) ↦ v(T x)

CLOSURE  (adopted)
  C₀₀ = E[Φ Φᵀ],  C₀τ = E[Φ (Φ∘T)ᵀ],  Cττ = E[(Φ∘T)(Φ∘T)ᵀ]         ridge on the diagonals
  K   = C₀₀^{-½} C₀τ Cττ^{-½},   singular values σ₁ ≥ σ₂ ≥ …
  score(v) = Σᵢ σᵢ(K_v)²           K_v the same construction on v's own coordinates
  bound(k) = Σ_{i≤k} σᵢ(K)²        attained by the top-k left singular subspace of K
  D_v²     = 1 − score(v)/k        closed within budget: D_v ≤ β
  fraction(v) = score(v)/bound(k), HELD OUT (train covariances; the test data's own)
  sectors  blocks A, B of Φ with ‖K_AB‖/‖K‖ < ε are decoupled — each closed on its own
  null     the time-shuffled (or cross-chain re-paired) Φ: score → 0

RELEVANCE  (defined; the level above declares it)
  the level above carries Q under a law L(Q, J) = 0,  e.g. ΔN_c = − Σ_f dir_f ∫_window J_f dt
  for each representation R of J in the dictionary:
     ρ_R = held-out R² of L's prediction of ΔQ from R;   α_R = ⟨ΔQ·pred_R⟩ / ⟨pred_R²⟩
  carrier of J = argmax_R ρ_R          (NOT argmax closure — the two rank oppositely on the fluid)

THE OBJECT at scale (a, τ)
  (Q, M, J):  Q the densities carried;  M the closed sector that carries the momentum law;
              J the flux the conservation law selects
  the +1      J ∉ I(M), I the reconstruction of faces from slabs: counted once, 1 − α_{I(M)}
  the price   of dropping a sector = ‖K_AB‖/‖K‖;   of a coarser chart = 1 − α

COMPOSITION  (proved; locality on the cell graph is the hypothesis left to test)
  pooled D² over cells = Σ O_c D_c² / Σ O_c ≤ max_c D_c²
  ‖Tⁿx − hⁿx‖ ≤ ε Σ_{i<n} Kⁱ ≤ n ε   for a non-expansive law
```

| rung | the search found | the law selected | fraction of the bound / price |
|---|---|---|---|
| molecule (`MOLSEARCH1_RESULTS.md`) | two sectors, cross `0.02` | the rigid unit | rigid view `0.09` at 50 fs; price `0.02` |
| fluid, chart (`VIEW_SEARCH_RESULTS.md`) | density and current modes | the cell chart | `0.70–0.78` |
| fluid, flux (`RESPONSE1_AMENDMENT_5.md`) | occupancy pattern, lagged slab drift | the `0.25 Å` face flux, `ρ = 0.69` against `0.07` | `0.78–0.85`; price from slabs `0.55`, `0.8`, `0` |

When the closure and relevance rankings oppose, the law decides; a chart's residual names its
successor (`D 0.735 → 0.164`).

## The shape, stated four times

| the shape | as | the split | where |
|---|---|---|---|
| **the square** | closure | what the view keeps · what the motion does to it | `Closed`, `nonfactoring_iff_not_closed` |
| **11 + 1** | taxonomy of change | eleven artifact-local kinds (Priorities, Rules, Manner, Identity, Confidence, Facts, Circumstances, Process, Model, Structure, Premises) · one frame-relation, Record | `record_not_site_generated`, `repairable_does_not_factor` (sibling seed) |
| **5 + 1** | the steelman | five moves checkable on the artifact · one join to what surrounds | `STEELMAN.md` |
| **holonomy** | transport | a loop whose return is not the identity · the difference is curvature, paid-up rent | `curvature_iff_held` |

The three "+1"s are one object: the part not generated by the local pieces and not factoring over
them, counted once (`EMBED_RESULTS.md`, plant ii: `ρ ≈ 1` per fragment, `1e-2` once;
`declaration_is_double`, sibling seed).

## The design rules

1. **Closure is certified, not assumed.** A tier ships a battery: construction premise, budget
   (coarse divergence growth ratio ≤ 1.05 over its rise epoch), witness-pair hunt; the view is
   searched and selected (rule 11).
2. **Exact closure is not expected; budgets are.** The claim is non-expanding leak within a budget
   (`Budget.lean`) that belongs to an (observable, consumer) pair: a `K`-Lipschitz reading moves
   by at most `K · cost` (`mean_reading_le`); marginal budgets certify marginal consumers only
   (`marginals_match_joint_differs`).
3. **Charts declare their conditioning** (`sum_perturb_le`, `sum_perturb_attained`,
   `coherence_of_nonneg`): a near-cancelling aggregate amplifies perturbation by 1/coherence;
   ill-conditioned charts are diagnostics, never state.
4. **Privilege is two-dimensional**: a coarse quantity's reality = chart conditioning × whether the
   dynamics organises divergence into it.
5. **Maintenance is rent-priced** (`rentStep`, `Ginf`, `Wstar`, `rent_closed_form`,
   `Ginf_at_Wstar`): retention is `q/((1−lam)+q·lam)` at the fixed point; multi-mode decay makes
   the law a bracket, and the repair must know the design.
6. **Identity is arena-level and append-only.**
7. **One gate per conserved quantity, chart-relative**; a balance gate refuses where its chart has no
   time-translation symmetry.
8. **The quantum relation is the retract** (`bornView_diagEmbed`, `liftChannel_factors`,
   `lift_commutes`, `diag_view_closed_of_classical`, `diag_not_closed_under_coherence`): the
   classical tier is the diagonal; strata follow: classical, stabilizer, bounded-contextuality,
   tensor-network, then delegation or refusal by name.
9. **Refusal is a feature.** A tier outside its certified scope refuses, naming the gate that
   would lift the refusal.
10. **The interaction is a ledger of channels, each with a derived rate, and precision is an
    allocator over them** (`EMBED_RESULTS.md`, `EMBED2_RESULTS.md`, `EMBED3_RESULTS.md`,
    `SEAM_RESULTS.md`): electrostatics `R⁻¹`/`R⁻³`, induction `R⁻⁴`/`R⁻⁶`, pair dispersion `R⁻⁶`,
    three-body dispersion `−C/R⁹`, exchange (exponential, gone by 3 Å); a residual is assigned by
    its exponent, and at precision `ε` a scenario evaluates the channels with `C_k R^−n_k > ε`.
11. **The view is searched before it is staked, and its consumer selects it**: search on a declared
    dictionary at the tier's cadence, a named chart banked with its fraction of the bound, the
    carrier of each law chosen by `ρ`, the certificate separate.

## What stands on the square

- A water molecule passed a closure test staked before the instrument: `893.8` fs against `834` fs,
  0 of 111 look-alikes (`CENSUS_RESULTS.md`).
- The derived price of closure: `W(b) = 1 − max(0,b−2)²/b²` across 4,608 laws (`conformance/mesh/LG_RESULTS.md`).
- The far-field defect `−C/R⁹`, `C = 8.5 Ha·bohr⁹` (`EMBED2_RESULTS.md`).
- Persistence as rent: `0.435` of design transport held to `R = 4001` (`rent_closed_form`).
- A coarse block with the conserved mean and slope sits within `0.026` m of the fine solution,
  against `0.19` m for the mean alone (`km_world.rs`). The kernel: tiers S0 to S4, refereed bit for bit.

The full ledger is in `STANCE.md`.

## The fold below the atom

- **Fold I: colour is the seam.** A gauge constraint is a Held, lossy view (`vacuum_gauss_zero`);
  a hadron is a closed string, confinement the singlet view Closed below string-breaking by Gauss's
  law, so the hadron tier's law is forced (`Identity.lean`, `BareCharge.lean`).
- **Fold II: the mass gap makes the far field free.** Between singlets the interaction decays as a
  Yukawa in the pion mass, rate at the gap to 0.6 % (`SCHWINGER4_RESULTS.md`).
- **Fold III: the only priced object is one hadron in its own grain.** The vacuum's magic is
  extensive with density `c(x)`; a box of `L` sites costs `2^{c(x) L}` stabilizer terms, a ten-site
  box under four bits at every coupling read (`GF1_RESULTS.md`; `GF2A_QCD2_RESULTS.md`).

## The DRY register

| entry | witness |
|---|---|
| closure ≡ never-split; selection ≡ closure of the consumer's square | `viewClosed_iff_never_splits` (s); `Factors`, `Carried` |
| search, select, price ≡ one formula | "The procedure, as arithmetic" |
| curvature ≡ paid-up rent on the transport map; gauge ≡ the Moore quotient's fibre | `curvature_iff_held`; `Identity.lean` |
| the classical tier ≡ the diagonal retract of the quantum carrier | `diag_view_closed_of_classical` |
| the observer's frame ≡ allocation, not thinghood | `ACUITY_B_RESULTS.md` |
| embedding field ≡ the Record; an embedded residual ≡ the next view's value | `EMBED_RESULTS.md`, `EMBED2_RESULTS.md` |
| a residual's exponent ≡ its channel; precision ≡ an allocator | design rule 10 |
| the kernel's checkpoint ≡ a closed view under arrival | `pruned_view_closed`; `shared_drop_misreads` |
| matter excess ≡ the square's defect at a finite frame; charge ≡ the read's position; light ≡ the unread path | "Charge is where in the frame a thing is read" |

## The surface, audited

| step | band | what is drawn or read | holon-coupled? | verdict |
|---|---|---|---|---|
| 1 | molecular | the certified scene, census, closure certificate, ACUITY-B's cut | it IS the holon | maximal |
| 2 | atom | the census molecule's atoms drawn at that solve's density (`holon_atom_band_coupled_rms_bohr`) | yes for the pinned molecule | substrate exposed |
| 3 | nucleus | Z, isotope, mass, spin, radius declared | half | declared inputs (`TIERS.md` §1) |
| 4 | the fold | one baryon on a 1+1D chain, exact | the solver, not the object | a model; a tier only through GF2 |
| 5 | the view | two-box law, fluid zoom, descent glide | draws the holon's cut | machinery |

## The lock

The steelman changes in two ways only: a move's own kill fires (marked dead and kept), or a FOLD is
added, naming the fibre or budget it closes on, its derived defect, its one priced object and a
separable kill. A fold needing a new primitive is refused (`STANCE.md`, W3).

## The frame's own walk: the measured result

Two-sector leptogenesis model on fixed-duration frames, stakes committed first
(`conformance/baryo/overshoot1/CONST_TAU_WALK.md`). Three stakes, three met.

1. Step order: order `1.00` to `1.02`; coefficient `−0.0983` against `−0.0984`.
2. Origin of matter: excess `6.1e-10`, one decay per sector (`0.500000`), at `1.25e16` to `1.85e16`
   GeV; with `N × n* = 4.883e65` in Planck units the horizon is `7.9e60` to `1.7e61` cells (`8.8e60` to `1.9e61` Planck lengths), the measured `9.243e60` (`1.026e61`) at
   `n* = 4.29e4` frames (`4.76e4` Planck times) inside it; the lightest neutrino is `2.24` meV.
3. The reader: tau Yukawa `0.4` to `0.7` at `1e16` GeV, a reader rate of `0.03` to `0.5` of the
   expansion rate; the Standard Model's coupling gives a rate of `2.5e-5`.
4. FRAME-JOIN-1 (`FRAME_JOIN1_RESULTS.md`): `n* = 1.519e4` frames (`1.686e4` Planck times), horizon `1.783e61` cells (`1.979e61` Planck lengths), `1.929` times the
   measured; normal ordering sums to `61.36` meV, below `64.2`; inverted `101.26`, above it.
   `N n* = sqrt(3/8 pi) (M_Pl/v)^4 / h`.

## The steelman

The steelman, as the tower of one walk and one read, ten forced floors in nine papers, with what would end each floor, is in `STEELMAN.md`.

## Charge is where in the frame a thing is read

A frame is three axis steps and a read. The matter excess between two sectors is one constant times
the difference of where in the frame each is read (FRAME-WORDS-1: `0001` against `1000` gives
`2.99806`). A read after none, one, two or all three steps leaves `0`, `0.33336`, `0.66670` and
`1.00000` of the full excess (FRAME-THIRDS-1, within `0.009 %` of thirds). Charge is the placement
of the read, a third is the unit because space has three axes, and matter and antimatter are the
two ends of the frame; a sector never read is off the line, and that is light.

**Antimatter is matter's frame read backward**: the adjoint of travel-then-read is read-then-travel
exactly (FRAME-DERIVE-1, `1e-19`). **The record's energy is its heat**: for the final horizon
`E = T S` exactly, and the dark-energy share today is `(R/l)^2 = 0.6849`.

## The sixteen

One beat bit and a count of three steps: the walk leaves excesses at eight read moments in steps of
a third from 0 to 2 (FRAME-SIXTEEN-1, within `0.02 %`); the charge is `Q = b - k/3`, `b` the
this-beat-or-next bit and `k` the number of axis steps before the read. There is one way to choose
none or all of three steps and three ways to choose one or two: leptons are single and quarks come in
three. With one parity bit the sixteen words carry one generation's weak isospin and hypercharge and
every anomaly sum vanishes; the two neutral words are one moment, the neutrino its own mirror. The
kernel's eight nodes group as `1 + 3 + 3 + 1` (`GENERATIONS1_RESULTS.md`).

## The beat

A beat is three frames. Each frame is the kernel's five sub-steps with the three axes turned one place, so every axis is stepped once as a double step and twice as two unit steps, and the beat is carried to itself by turning the axes. A read after one or two of the three frames leaves `0.333334` and `0.666666` of a whole-beat read. An influence alike on the three axes leaves those shares where they are; an influence on one axis moves the share of the frame that holds it as a double step by `-2z` and each of the other two by `+z`. With colour read as which turn of the beat a thing rides, a charge does not depend on colour while the axes are alike, and a set with one of each colour keeps its whole charge under an influence that moves each colour's. Records: `conformance/omega/BEAT_CYCLE1_RESULTS.md`, `DIAL1_RESULTS.md`, `DIAL2_RESULTS.md`, `COLOUR1_RESULTS.md`.

## Open, each a campaign

Campaign numbers are in `archive/2026-12-02/CAMPAIGNS.md`.

- The cell's size: campaign 17. The electron's speed: the band price on the beat (`kappa = -0.810`, one setting), its
  ladder, the partners on the beat and two loops, and a step alike in the frame and cell axes: campaigns
  44, 108, 79 and 18.
- Gravity's strength: campaign 19. Gauge groups, couplings, masses: campaign 20. Which sector takes
  which order: campaigns 21 and 71. The reader's derivation: campaign 23.
- The heavy states from a late start: campaigns 74 and 80. One spectrum against the bounds: 66, 73.
- Which particle sits at which placement: campaigns 82 and 90. A local beat with 8 nodes in orbits
  `1 + 3 + 3 + 1`: campaign 100.
- A cell's ice fraction, freezing, driven systems: campaign 28; the vacuum at `x = 16`: campaign 29.
- The consumer when none is declared: campaign 30; the organised share by tier: campaign 31; the
  selection rule on an unread carrier: campaign 32; a generated scene end to end: campaign 33.
