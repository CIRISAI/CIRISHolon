# The tier ladder — rewritten 2026-09-27 from the record

*References to `TIERS.md` written before 2026-09-27 — the exact-ring tower, the arithmetic-regime laws, what quizx is for per tier, the four-physics table, §fold's text — resolve in `TIERS_ARCHIVE_2026-09-26.md`, which is kept whole.*

*The ladder as the evidence now draws it. The previous document, with every section that
earned these rows, is kept whole in `TIERS_ARCHIVE_2026-09-26.md`; nothing below contradicts a
number there, but several of its rows were drawings that this month's measurements
reclassified. Statuses: MEASURED (a record cited), IN THE ENGINE (a gate in CI), DECLARED
(an input, not derived), WAGER (a chosen position with a kill), NOT A TIER (closed, but the
tier above does not carry it).*

## 0. What a tier is, now

**A tier is a closed view of the tier below that the tier above CARRIES** (`OBJECT.md`,
CORRECTION 2026-09-25). Closed: it predicts its own next state within a budget (the square,
`Closed`). Carried: the conservation law of the tier above cannot remove it within that
budget. Both are measured, and the second is decided by the engine's REMOVABILITY GATE
(`holon-closure::removable`, ordered admission, `REPLACE1_RESULTS.md`): a candidate is carried
if removing it costs the target more than the budget, with a price certificate (held-out
increment, re-paired null, jackknife SE). The rungs of this ladder are decided by the gate,
not by the drawing; a band proposed from now on passes the gate first.

**A tier's objectivity has a measure: its WINDOW** — the range of budgets over which its
carried set does not change (`OBJECTIVE1_RESULTS.md`). The window's edges are the prices of
its most expensive dropped sector and its cheapest carried one. A wide window is a fact about
the substrate; a narrow or empty one puts the observer's budget into what the tier is.

**What is shared across tiers is the procedure, not the law.** Each tier's law is forced by
its closed view (`closure_determines_dynamics`) and is therefore different on every tier; what
repeats is search, select by the tier above, price the drop, compose — and the remainder owed
upward, counted once (the "+1").

**CORRECTION 2026-11-15 — what the gate measures, and who selects.** Two sentences above are
too strong as written. (i) "a candidate is carried if removing it costs the target more than
the budget": the gate reads a PRICE, the held-out prediction the target loses when the
candidate leaves a dictionary. It does not remove anything from the running system. On the
one carrier where each price was then realised by an intervention (a language model,
PARALLAX-H, as the RATCHET session reports it) price and realised cost parted in both
directions (`LESSONS.md` rule 18). Every row below marked carried or not carried is a price
unless it says otherwise; on the physical tower no realised cost has been taken. (ii) "the
conservation law of the tier above": the selector is the CONSUMER of the view, of which a
conservation law is one kind (`OBJECT.md`, CORRECTION 2026-11-15, with the candidate rule in
compression form and a threshold derived from the null's floor; issue #4). Neither changes a
number in this file.

## 1. The physical tower

| tier | carried (the object) | dropped sectors, at a measured price | the remainder owed upward | window | status |
|---|---|---|---|---|---|
| **the fold below the atom** (gauge vacuum, hadron) | colour-singlet closure on Gauss's law; the vacuum's conserved charges | — | the magic density `c(x)·N`, extensive at every coupling; a ten-site box's price `2^{M₂} ≤ 16` (`GF1_RESULTS.md`; a re-finding of PRB 111 L081102) | not measured | MEASURED on 1+1D only; SCHWINGER-3 `M_V/g = 0.553116`, `2.0 %` from the continuum; GF0 SCHWINGER-4: the residual between screened static pairs decays at the banked meson mass to 0.6% — Fold II's first measurement below the atom, 1+1D only; GF2 GATED |
| **nucleus** | `Z`, `N`, Mayer–Jensen shell closures `{2,8,20,28,50,82,126}`, BCS pairing, alpha-cluster sub-holons (`⁴He` in `¹²C`/`¹⁶O`) | — | Plant NUC-A (shell+pairing OFF) drops `S_2n(82)` jump `2.21 → 0.82 MeV` and raises mean err `1.61% → 4.96%` | — | MEASURED (`NUC-0`, `conformance/nuclear/nuc0.py` + live WASM `holon_nuc_binding_mev`; `1.61%` mean err vs AME2020 `⁴He–²⁰⁸Pb`, `¹⁶O` `132.38 MeV` doubly-magic) |
| **atom → chemistry** | exact full-CI cores; the derived force law (charges, walls, contacts, charge transfer as a table) | the higher many-body terms, priced at the seam | the seam: three-body dispersion harvested to `10⁻¹²` (`EMBED2_RESULTS.md`); charge transfer, the sixth channel (CT-1…3); dE5 does NOT terminate (24/24 over bound) | not measured | MEASURED; derived, not fitted; `2.10` mHa RMS against MB-pol (COMPARE-0) — behind the fitted state of the art, by design |
| **molecule** | the rigid unit: six degrees of freedom — mass, momentum, orientation | the three vibrations: MORE closed than the object (purity `1.00`, cross-block `0.009`) and dropped, `+0.325 kT`/water at the handoff | none the fluid needs at these cadences | not measured | MEASURED on three all-atom walks (`MOLSEARCH1_RESULTS.md`); CERTIFIED-STRICT on the 12-atom scene (893.8 fs against 834, 0/111 controls) |
| **fluid element** | the conserved densities with fluxes on the FACES: density in cells, momentum on the faces within `0.25 Å` (the staggered chart) | the structural block `(q, s2)` and the count block, at `≤ 0.003`; the collective order parameter at `≤ 0` (ORDER-1); the hydrogen-bond count at exactly `0` | the leak the cell chart cannot carry at one molecular diameter — carried by the faces: `D = 0.180 ± 0.058` on the graded 36-cycle average against the cell chart's `0.31` | **`(0.0033, 0.039)`** — one decade | IN THE ENGINE (REPLACE-1: `holon-lens::staggered`, the gate reproducing every banked number); driven shear rent `η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read |
| **continuum / the cube** | the hydrodynamic fields | — | textbook; the viscosity as the driven mode's rent | — | MEASURED once (RESPONSE-1 R3); the cube's dynamics FENCED |

**Not tiers — closed sectors the tier above does not carry:**

| sector | closed? | carried? | where it lives | record |
|---|---|---|---|---|
| the hydrogen-bond network | yes: the count's own `σ = 0.46` at 100 fs, memory `~350` fs; 3.375 bonds/molecule, spanning cluster `1.0` | **no**: increment to the momentum law exactly `0` on three walks | an uncarried sector of the molecular tier, for the dynamics the fluid needs at 293 K | `TSCAN_HBOND_SEARCH_RESULTS.md`, `LIQUID2_RESULTS.md` |
| the collective order parameter (tetrahedral order at the box's longest wavelength) | yes: `σ₁ = 0.29–0.36` at 1 ps, outside the hydrodynamic span | **no**: increments `≤ 0` into density and current | an uncarried sector; its per-molecule form carries `+0.03` of single-molecule mobility, never reaching the fields | `ORDER1_RESULTS.md` §6, `SLOW1_RESULTS.md` |
| the VAMPnet's slow shell-geometry coordinate | yes, slower than q (`0.50` vs `0.33`) | a sliver, `+0.013` beyond q, under the bar | an uncarried sector | `SLOW2_RESULTS.md` |

**"Not carried" is relative to the targets tested** — the momentum law at 50 fs, the collective
density and current at the box's longest wavelength, mobility at 5 ps, on the rigid operator at
293 K. The network may be the carried sector for targets nobody has pointed the gate at: the
dielectric response, and above all FREEZING, where it is the whole story. Until a target is
named and the gate is run on it, it is not a rung.

**The reclassification this makes.** The waterbench ladder was drawn cube → fluid element →
H-bond network → molecule → atom → nucleus → the fold. It is six tiers, not seven: node G's
rung 1 was never an under-evidenced tier, it was a closed sector drawn as a level. Its
"measured, not certified" status in `GANTT.md` is closed as NOT A TIER, and every number
measured on the network stands as a reading of a sector.

**A tier has two portions (2026-11-23, the lead's; `OBJECT.md`, CORRECTION 2026-11-23).** The
STATIC portion is the conserved core the tier above carries. The ORGANISED portion is what is
closed, priced and small: the "closed sectors the tier above does not carry" of §1 are not a
footnote to the tiers, they are the second portion of each. The record assumed one or the
other (carried by conservation, or by paid maintenance) and held the two as rivals; it is
both, in portions, and the split is the measured thing. What the reading still owes is a
size it forces before it is read.

*(Placed here and not in §0, so that no line above it moves: the workbench page cites
this file's fold row by line.)*

## 1.5 Coordination phase map across the ladder (2026-11-28; PROVED in `Object.lean`)

Every tier in §1–§4 sits in one of the three proved regimes of `Factors` / `Carried`
(`lean/CIRISHolon/Object.lean`: `phase_I_not_carried_of_factors`,
`phase_II_within_system_core`, `phase_III_symmetry_transfers_carried`,
`phase_III_consumer_blind_impossibility`):

| scale / rung | coordination phase | carried core vs. remainder | status & record |
|---|---|---|---|
| **vacuum / hadron** (`Sea`, `Hadron`) | **Phase I** (`C` — Gauss's-law conserved core) | colour-singlet charges; magic density `c(x)·N` priced upward | MEASURED (1+1D `GF1`, `SCHWINGER-3/4`) |
| **nucleus** | **Phase I** (`C` — shell-closed conserved core) | `Z`, `N`, Mayer–Jensen magic closures `{2..126}`, BCS pairing | MEASURED (`NUC-0`, live WASM `nucleus.rs`) |
| **atom → chemistry** | **Phase II** (`A″` — core + priced many-body seam) | exact FCI core + 3-body dispersion (`10⁻¹²`) & CT seam | MEASURED (`EMBED2`, `COMPARE-0`) |
| **equilibrium fluid** (`Water`, `R0'`) | **Phase I** (`C` — conserved densities & face fluxes) | density/momentum close `q`; H-bond network `Δ = 0` (`R0'` `0/6`) | MEASURED (`REPLACE-1`, `ACD-1` A1) |
| **driven dissipative bulk** (active matter, turbulence) | **Phase II** (`A″` — shared autonomous bottleneck) | non-conserved structure cuts conserved `u_mass` defect `86.9%`, shared `6/6` core, blind `s*` hits `5/6` | MEASURED (`ACD-1` A1 `4/4` MET, `PR #20`) |
| **planetary / cross-system interface** (`EarthMoon` — Solar Wind → Earth) | **Phase III** (`D` at interface; `A″` over `C` on flux) | non-conserved reconnection `['Bz_gsm', 'E_y', 'abs(Bz_gsm)']` cuts `ΔDst` `23–25%` (`F10.7` `0.00%`), shared `4/4` Earth networks; blind upstream misses dipole gate | MEASURED (`ACD-2` 2023 + blind 2024 NASA OMNI-2, `PR #20`) |
| **reasoning / agency carrier** | **Phase II** (`A″` — non-conserved organised sector) | conscience / record sector (`8.9×` above null, level-relative) | MEASURED (`REASON_SEARCH0`, `RECORD1`) |
| **QVM computational ladder** | **Phase I / II / III** (phase-aware dispatch) | Phase I `Tableau` (`0.15–0.48 ms`), Phase III `PauliProp` (`n = 48..64` in `0.26–0.33 ms`), Phase II `PriceGated` `MPS`/`Sum`/`Dense` | MEASURED (`PR #13, #15, #17, #21`) |
| **cosmic web / dark sector** (`MilkyWay`, `LocalGroup`, `CosmicWeb`) | **Wager** (settled precedent + open ledger) | two portions: static dark precedent + organised Record; perturbation channel open | WAGER (§4; no live background test) |

## 2. The computational ladder (the QVM) — views, not levels

These are not tiers of matter; they are the DICTIONARY of views the dispatch searches, each a
closed view of the circuit it can carry exactly, with a price for the rest.

| view | closed on | the +1 (what it cannot carry) and its price | status |
|---|---|---|---|
| classical bit-planes | permutation / diagonal circuits | everything else, refused by name | BANKED |
| stabilizer tableau | Clifford motions (`tableau_closed_under_hadamard`) | the T-gates in the light cone, `expected_branches(t_eff)` — exact, printed before the run | BANKED; parity with single-threaded stim on 1 core for **single-shot tableau** at `d = 221` (no many-shot sampler; GPU tableau baselines not met; CORRECTION 2026-11-28); the column-sharded cut correct and not paying (branch (b)); the transpose re-aim `0.41 ×` on a load-refused table |
| stabilizer-rank sum | Clifford+T via Magic5FromCat (credited) | a certified remainder `R_k ≤ ε`; 450 of 450 runs | IN THE ENGINE (ACUITY-1 (a)); on the GPU bit-identical at `0.022–0.025 ×` the CPU mesh (GPUFOLD-1 (a)) |
| certified MPS | low-entanglement circuits | the discarded weight `Σ√w`, a true 2-norm bound | BUILT for ACUITY-2 |
| dense | `n ≤ 24` | none | referee |
| **the dispatch** | picks the view unlabelled | 77 of 80 within `2 ×` of the hand-picked method, certificate 80/80; `ProbeMode::PriceGated` + `closing_run` reuse (`PR #15`) cuts Clifford search `29.4 ×` (`26.0 ×` total), MPS `1.55 ×`, `PQ-4` `1.05–1.10 ×` | MEASURED (`ACUITY-2`; `PR #15`). **CORRECTION 2026-11-28:** circuit-dispatch architecture has direct prior art in García (`arXiv:2607.27075`, 2026-07-29, 8 weeks before ACUITY-2 froze) and de Colnet et al. (`arXiv:2605.29944`); `CIRISOntology`'s broader closure/view/rent programme predates García (`2026-07-22`), but QVM circuit dispatch is credited, not claimed |
| **certified Pauli propagation** (`View::PauliProp` + `qvm_cli`) | Heisenberg bitmask evolution (`n ≤ 64`, zero-dep) | rigorous `L₁` pruning remainder `ε_P` | BUILT & MEASURED (`QVM-XCHECK-2`, `PR #17`: `0/20` dense viol, `30/30` 3-way `0` viol at `n = 21..30`, `15/15` at `n = 36, 40, 48` in ms with `ε_P ≤ 0.1`) |
| **cross-view check (`n > 20`)** | independent `sum_run`, `mps_run`, `pauli_prop` where no dense referee exists | `\|a_A − a_B\| ≤ ε_A + ε_B + 10⁻¹²`; shared-frontend blind spot quantified (`0/20` xcheck vs `3/20` referee) | MERGED (`QVM-XCHECK-1`, PR #13: `60/60` closed, `41/60` truncated, `0/60` violations, `20/20` vacuity) + 3-way (`QVM-XCHECK-2`, PR #17) |
| **exact stabilizer fidelity (`STABFID-1/2`)** | exact integer Gaussian-FWHT over all stabilizer states (zero floats) | exact rational `F_stab(ψ)` certifying magic lower bounds | MEASURED (`PR #19`: CPU `n = 1..5` in `0.19 s`; RTX 4090 `n = 6` in `3.0 ms` [`473 ×` CPU], `n = 7` [`81.3B` states] in `0.957 s`, exact `81/256`, `P-GPU-FAULT` convicted) |
| the stabilizer rank of `|H⟩^⊗7` | — | open cell `6 ≤ χ ≤ 9`: no six-term witness in 30.4 h; no 3+3 or 2+4 split; a second class of six-copy decompositions found | RANK-1 (b) |

## 3. The reasoning carrier — the one tier whose carried sector is not a conservation law

| tier | carried | window | status |
|---|---|---|---|
| **reasoning chains** (444 parent→child transitions) | depth, tokens, the action; **the conscience sector** — closed `8.9 ×` above a marginal-preserving null, surviving ordered admission at `+0.016` with a clean null | **narrow**: its price is one SE from its null, and the carried set changes inside `β ∈ [0.005, 0.02]` — level-RELATIVE | MEASURED (`REASON_SEARCH0_RESULTS.md` under Amendment 1; REPLACE-1; OBJECTIVE-1 Q3) |
| **the 11 + 1 on its native carrier** (269 of this programme's own corrections, two blind coders) | every change takes one of the eleven kinds for both coders; the partition shared at κ = `0.52` (`0.88` with runner-ups); **the Record axis sharp**: κ = `0.72`, one-way, zero reversals | — | MEASURED (`RECORD1_RESULTS.md`, branch (b)); the transition map's succession rules ABSENT |

The eleven kinds are coordinates of change in a RECORD, not of matter; no water trajectory
can distinguish a Fact from a Process, and none was ever used to. The one part of the 11 + 1
that runs through the physical tower is the +1 — the remainder the local pieces do not
generate, counted once: the leak through the faces, the T-gates in the light cone, the seam,
the magic density.

## 4. The cosmological rung — a wager, and the final remainder unmeasured

Move 5 of the steelman: precedent carried as classical bits (the dark-matter ROLE), receipts
and append-only ledgers as the Record (dark energy's). Two legs dead and kept (Landauer
normalisation at 3–5 dex; the flow/maintenance rescue); the shape survives (DESI DR2
`Δχ² = −2.13` against ΛCDM), DESI DR3 the standing kill. **The tower's measured remainders stop
at hydrodynamics.** The final remainder at the cosmological rung would be the Record itself —
what no closed view carries — and no instrument on this record measures it. The full text is
`TIERS_ARCHIVE_2026-09-26.md` §"The top rung".

**AMENDMENT TO THE WAGER, 2026-11-23 — the lead's, recorded in their words, committed alone,
and before DESI DR3 exists to be read.** "The answer on the cosmological tier is that dark
energy needs to accommodate both a portion of static dynamics AND a portion of higher
organization - we assumed one or the other not both."

What this changes, stated so that it stays a wager and does not become a way out:

- **The claim.** Dark energy is two portions and not one: a STATIC portion (the part that
  does not change as the universe expands) and an ORGANISED portion (the Record of Move 5:
  what accumulates as structure is written). Every leg tested so far asked ONE of them to
  carry all of it.
- **The dead legs stay dead.** The Landauer normalisation and the flow/maintenance rescue
  were each killed as a full account. Whether either miss is the SIZE of the organised
  portion rather than a failure is a question this amendment raises; neither leg is
  restated or credited until it is written again with its own kill.
- **What is not earned by saying it.** Two portions fit more than one. A constant plus
  something that evolves is the generic shape of every dynamical-dark-energy fit, and DESI
  DR2 (`Δχ² = −2.13`) was read before this amendment, so DR2 cannot count for it. Only DR3
  is prospective.
- **Owed before DR3 is read, or the amendment is not a wager:** (i) the split, as a number
  or a bound with its reason, derived and not fitted; (ii) how the organised portion grows
  (with what: structure formed, entropy produced, records written) as a function of
  redshift, so that it predicts a shape in `w(z)`; (iii) the kill: the DR3 reading that
  would refute the two-portion claim while leaving a pure constant standing, and the one
  that would refute the constant. A reading that either portion alone could absorb decides
  nothing.
- **Where it lives.** The staked claims are in the sibling seed's stance (CIRISOntology,
  `Stance.lean`: `dark-balance-intensive`, `dark-balance-extensive`). The amendment has to
  be made there by its owner; this paragraph imports it at wager strength and inherits its
  death. `OBJECT.md` Move 5 and the calibrated table are not touched here.

*What the amendment implies if the split is taken from the dead leg's own number (the lead's
agent's reading, 2026-11-23, after the lead's "with that correction I think it works out";
not adopted, and for the stance's owner to accept or refuse).* The stock leg priced dark
energy as the Landauer cost of the bits held (`rho_DE = N·kB·T·ln 2`) and fell SHORT by 3 to
5 dex, about one dex more once its volume error is corrected (CIRISOntology,
`scratchpad/FLOW_PRICING_RESULTS.md` §2.3). Read as a portion and not as the whole, that
shortfall is no longer a contradiction: the organised portion is then `10⁻³` to `10⁻⁶` of
the total and the static portion carries the rest. The flow/maintenance rescue, which broke
the FIRAS limit by 8.8 dex, was only ever needed to close that gap, so it is not needed and
stays dead. Three consequences follow, and they are the price of "it works out":

1. **The kill inverts.** An organised portion that small moves `w` from `−1` by about its
   own size. DESI cannot see that. The record until today counted the SHAPE of DR2
   (evolving, `Δχ² = −2.13`) as what survives; under this split that shape is NOT ours. If
   DR3 confirms dark energy evolving at the level DR2 hinted, the organised portion at the
   Landauer size cannot be what DESI sees, and the wager is either silent or wrong about
   its size. A DR3 consistent with a constant is what this split predicts.
2. **The static portion is unexplained.** The wager then accounts for a thousandth to a
   millionth of dark energy and takes the rest as given, as the nucleus is taken as given.
3. **The split is derived, which is what item (i) above asked for,** but its error bar is
   three dex wide and no instrument on this record or planned can read a portion that
   small. Naming one is the owed item.

**CORRECTION 2026-11-23, the same day, to the reading just above — after the arithmetic was
done (`conformance/omega/COSMOS_TWO_PORTION.md`, its script re-run by the lead's agent).**
Three of its sentences were wrong, and its conclusion was too kind.

- "`10⁻³` to `10⁻⁶` of the total" used the uncorrected shortfall in totals. In densities,
  paired self-consistently, the Landauer stock is `10⁻⁴·⁰` to `10⁻¹¹·⁸` of dark energy.
- "The split is derived" overstated it. What is derived is a CEILING on the organised
  portion; its floor is zero.
- "The kill inverts" understated it. The record's sharpest kill (K1: the ledger has no
  constant limit) DISAPPEARS, because with a static portion the organised share going to
  zero is a constant.
- **And "it works out" is not what the arithmetic says.** For any growth law,
  `1 + w = share × (1 + w_organised)`: a static portion scales the departure from a
  constant and never changes its sign or the redshift where it crosses. So the split cannot
  repair a shape; it can only shrink one. The only law on the record with the shape DESI DR2
  hinted at is the rent ledger, and its size is the Landauer stock's: short of the share the
  DR2 points ask (`0.40` to `1.00`) by 3.6 to 11.8 dex, of which the split buys at most 0.40.
  Two independent caps agree on the small size: what star formation can pay for
  (`≤ 2.7 × 10⁻⁵` at fusion efficiency) and, if the decayed record's heat reaches the
  microwave background, FIRAS (`≤ 2.9 × 10⁻⁹`).

The verdict of that note, imported here at its own strength and not yet reviewed: the
amendment is CONSISTENT AND SILENT at the size the mechanism can pay for, and reaches what
DESI hints at only with a portion some four to twelve orders larger that nothing on the
record supplies. The decision owed before DR3 is which size is claimed.

**ADOPTED 2026-11-23, on the lead's word ("We have to admit reality"), after an adversarial
review of the arithmetic (`conformance/omega/COSMOS_TWO_PORTION_REVIEW.md`).** This
paragraph is the standing one; the reading and the CORRECTION above it stay as written and
are superseded where they differ. Two sentences of that CORRECTION were themselves wrong:
the Landauer figure is not a "ceiling" (it is a minimum cost per bit times a maximum count
and bounds nothing; the ceiling is what the writer can pay), and the two caps are
conditional, not independent.

1. **The two-portion amendment is right about the SHAPE and wrong about the SIZE.** A static
   portion takes the rent ledger from `3.8 / 2.7 / 1.5` standard errors to `0.4 / 0.4 / 0.3`
   against the DR2 combinations with supernovae. That is why the shape was off. It does
   nothing for the magnitude: a share of `0.4` would need 57 % of all matter written each
   Hubble time, and the star-written, Landauer-priced Record supplies four to twelve orders
   less.
2. **The one pricing that reaches the right size loses the shape and is circular.** The
   horizon's own entropy at the horizon's own temperature gives the dark-energy density to
   order one, in any universe, because both are computed from the density. Priced there the
   organised portion is a constant with a relabelled matter density. The stance's letter
   admits that pairing; its substance, and the sibling record in advance, refuse it.
3. **So nothing on either record gives both.** At the size the mechanism can pay for, the
   wager is consistent and silent, and DESI cannot read it. "What survives is the shape
   (DESI DR2 `Δχ² = −2.13`)" is withdrawn AS EVIDENCE: the shape is not ours at any size we
   can pay for. It stays as a fact about a curve.
4. **The standing kill changes.** DESI DR3 can no longer kill or support the wager at the
   Landauer size. The sharpest earlier kill (the ledger has no constant limit) is gone with
   the amendment. A stake for DR3 was drafted and is not freezable as written.
5. **Status:** the cosmological rung remains a WAGER with no instrument, now also with no
   live observational test. What would reopen it: a writer that can pay for a share of
   order a tenth, with its own kill; or an instrument that reads a share of `10⁻⁴`.

**CORRECTION 2026-11-23, later the same day, to items 3 to 5 of the ADOPTED paragraph, on
the lead's word.** They counted only what the amendment lost. (i) "Consistent and silent ...
no live observational test" looked at the expansion history alone. The sibling stance
already stakes the PERTURBATION channel (`void-excess`: a portion that clumps with galaxies
wants the supervoid signal in the microwave background; the smooth branch predicts none),
and under two portions the split is in principle readable there. That channel is being
priced (`conformance/omega/COSMOS_CMB_CHANNEL.md`); until it is, the sentence is "no live
test on the background; the perturbation channel open and unpriced". (ii) The amendment is
not a patch on this rung. It is the split every measured tier already shows, applied
upward, and the dead legs killed the one-portion framing: see `OBJECT.md`, CORRECTION
2026-11-23, which also carries the corrected table. Items 1 and 2 stand as written: right
about the shape, the size at the shape-fit share unpaid, the horizon pricing exact and not
separable from a constant.

Owed elsewhere, not made here: the stance (CIRISOntology `Stance.lean`); `OBJECT.md` Move 5
and its calibrated table (done the same day: `OBJECT.md`, CORRECTION 2026-11-23); and the sibling's
`flow_pricing.py`, which carries a transcription error in the microwave background's
entropy (`2.03e89` for `5.40e89`), 0.43 dex against the wager.

## 5. What the ladder licenses, and what it does not

- **Licensed:** six physical tiers, each with its carried shape measured, the fluid element's
  in the engine with its window; three closed-but-uncarried sectors named with their prices;
  a computational dictionary with certificates; one non-conservation carried sector
  (reasoning), level-relative.
- **Not licensed:** that any tier's LAW is shared with another (each is forced by its own view);
  that the agency-bearing ladder bears physical load (it runs the same procedure and shares the
  +1, and nothing in the physical tower rests on it); anything about real water (the carrier
  is a derived model, sluggish, `D` a quarter of water's); any cosmological remainder.
- **The instrument, stated once:** a TICA/VAMP search (credited) inside a stricter discipline —
  plants, stakes frozen before the run, the closed-versus-carried split measured, ordered
  removability with a price. After five carriers and one head-to-head it re-finds and has not
  discovered; what it has produced of its own is the gate, the window, and the reclassification
  above.

## 6. Owed, by tier

| tier | owed | gate that closes it |
|---|---|---|
| fold below the atom | GF2, the hadron box | its own freeze |
| molecule | orientation on a walk, for the dipole sector (ORDER-1's refused arm) | the gate on the dielectric target |
| fluid element | whose numbers these are: the fine-model seeds (Amendment 6), dated ~2026-10-07 when written; that date has passed and this row was not re-read on 2026-11-15 | a fine number inside the rigid three-seed range |
| the network | **CLEARED (2026-11-28):** `FREEZE-1` (PR #24, `N = 1,000` mW tetrahedral water on RTX 4090): `300 K` liquid (`Phase I`, `dE_pot` `+2.07%`, `dE_kin` `0.00%`) → `205 K` freezing (`q_tet: 0.707 → 0.834`, `f_ice: 0.455 → 0.830`, `dE_pot` `+8.30%` `4.0×`, majority core `['e3_frac', 'n_hb']` → `Phase II`). Interactive retina `256 × 256` `1 km³` cube + seeded Stefan ice front + Ice Ic molecular zoom (`q_tet = 0.999`) live in `docs/water-cube/` (`holon-draw` WebGL2, PRs #25, #27–#30) | CLOSED (`FREEZE1_RESULTS.md`, `PR #24`) |
| continuum / the cube | where the hydrodynamic view opens: the wavelength at which sound crosses from its long-wavelength speed to its short-wavelength one, PREDICTED from the closure gate on the small box at rest and read on larger rigid boxes afterwards (added 2026-11-23, the lead's word; `conformance/water_observatory/SEAM_NS0_PREREG_DRAFT.md` is the draft it came out of, under review). REVIEWED 2026-11-23 (`SEAM_NS0_REVIEW.md`): as posed it is a re-finding, not forced and not blind, and the box sits within the crossover, so it stays owed only as a measurement and not as a route to the bar. The sound-speed sentence is corrected (`RESPONSE1_RESULTS.md`, CORRECTION 2026-11-23) | a frozen stake; the crossover outside its bar, or no better than the viscoelastic estimate from viscosity alone, kills it |
| reasoning | text with parent links, for the eleven as a dictionary | the gate with kinds as columns |
| the eleven | the coding convention (the rule adopted vs the content failed) stated in the definition | a re-coded agreement above κ = 0.7 |
| the window | measured on a second tier | the sweep of OBJECTIVE-1 on the molecule |
| the selection rule | **CLEARED (2026-11-28):** `SELECT-1` (PR #16, MERGED: `SEL-1` MET, uniform `SEL-2/3` killed by geometry, heterogeneous beat box `6/6` at `2.0×` RMS); collapsed into `Factors`/`Carried` in `Object.lean` (`PR #14`); 3-phase map measured on `ACD-1`/`ACD-2` (`PR #20`). Remaining: multi-consumer sweep on reasoning traces (`ACD-3`) | `ACD-3` freeze on `conformance/reasoning/` |
| every "carried" above | a realised cost beside the price, where an intervention exists | the renderer's frame first (issue #4 §3a): remove the summary, read the frame |
| the generated scene | a certificate end to end: section law, a frozen reference, the joint a named consumer reads | `OBJECT.md` "The scene certificate"; none exists |

---

*The archived document (`TIERS_ARCHIVE_2026-09-26.md`) keeps: the four-physics status of
2026-09-03, the 2026-09-01 consolidated table, the ladder's assumptions and the top rung in
full, the honest boundary and its challenges, the Ossicle TODO, the tuning and grain modules,
the exact-ring tower, what quizx is for, and the requirement adjudications of 2026-08-28.*


---

## GANTT4 Update (2026-11-29 — Sub-Atomic Fold, 2+1D Gauge, Quantum Magic & 64³ 3D Cube)

- **Nucleus (`NUC-0`, line 51 above):** Promoted from `DECLARED` → **`MEASURED`** via Mayer–Jensen 3D HO + spin–orbit shell spectrum + BCS pairing + liquid drop (`conformance/nuclear/nuc0.py`, ported bit-identically to WASM `holon_nuc_binding_mev` and surfaced in the Water Cube molecular/atomic zoom HUD for `¹⁶O`).
- **2+1D Plaquette Gauge Vacuum (`GAUGE-2D`, `conformance/gauge2d/gauge2d_plaquette.py`):** Breaks out of the 1+1D-only fence on a `3×3` dual-plaquette $\mathbb{Z}_2$ lattice (`dim = 512`), measuring real transverse magnetic flux `<W(2×2)>: 0.9975 → 0.0000` and glueball mass-gap dip `12.05 → 3.47 → 31.99` (`Plant G2D-A = -7.6e-17`, `Plant G2D-B = 1.000000`). 3+1D $SU(3)$ (`GF2`) remains honestly gated.
- **Baryogenesis Rungs 0–V (`BARYO-0/1/2`):** Rungs 0–IV pass on 1+1D Schwinger (`3.05e-16` operator identity); Rung V `BARYO-1` (`L=3`, 12 qubits) pumps C-odd net baryon number `ΔQ_B = ±0.093336` via Wang–Wen 6-fermion SMG (`‖[H, Q_g]‖ = 0.00e+00`); `BARYO-2` (`L=4`, 16 qubits, `dim=4096`) exposes an even-`L` zero-mode degeneracy (`gap = 0.0000`) showing odd-`L`/twisted-BC is required for a unique SMG gap.
- **5-Domain `Factors/Carried` Taxonomy Check (`CARRIED-UNIV`, `conformance/carried_univ/carried_univ.py`):** Re-describes 5 known domains (`FREEZE-1`, `BARYO-0/1`, `NUC-0`, `GAUGE-2D`, `STABFID-5/MULT`) in the `Object.lean` taxonomy, showing a `≥ 2.7×` Phase I → Phase II jump with plant collapse (re-description of known physics, not proof of a universal physical law).


---

## GANTT5–GANTT7 Update (2026-11-29 — Toy 3+1D/SU(2) Gauge Cells, APBC Baryogenesis, 6q Complex Oracle Check & PLANT-L96; Peer-Audited)

- **Toy 3+1D $\mathbb{Z}_2$ 2-Cube Cell (`GAUGE-3D-Z2`, `conformance/gauge3d/gauge3d_z2_cube.py`):** Minimal finite-volume exact-diagonalization cell (`2` cubes = `9` independent plaquettes, `dim = 512`, `G_v = +1` `max_err = 0`): finite-size gap dip `17.863 → 2.314 → 6.773`, `<W_plaq>: 0.025 → 0.992`. No volume scaling; NOT evidence of a 3+1D thermodynamic deconfinement transition.
- **Toy Non-Abelian $SU(2)$ 2-Plaquette Ladder (`GAUGE-SU2`, `conformance/gauge3d/gauge_su2_plaquette.py`):** Minimal 2-plaquette Wigner-$6j$ ladder (`dim = 42` pure gauge / `dim = 95` with fundamental `j=1/2` quark pairs): truncation-converged toy gap `2.10472`, dynamical pair occupation `<q_pair>: 0 → 0.369`. The `8/3` ratio at `B = 0` is an input algebra check of `C_2(j) = j(j+1)`, not a dynamical Casimir measurement. Full 3+1D $SU(3)$ (`GF2`) remains gated.
- **2+1D Fradkin–Shenker String Breaking (`GAUGE-2D-MATTER`) & Anti-Periodic Baryogenesis (`BARYO-3`):** `12`-link 2+1D $\mathbb{Z}_2$ + matter (`<Z_link>: 0 → 0.903`, `<W(2×2)>: 0 → 0.433`); `L=4` Neveu–Schwarz APBC domain-wall `3-4-5-0` (`gap = 1.4031`, `9.0σ` C-odd `ΔQ_B = ±0.011715 ± 0.0013`).
- **Quantum Magic Oracle Checks (`STABFID-COMPLEX-6Q`) & `RM(2, 9)` Screening (`RM2-9d`):** `36/36` exact `3+3 = 6q` complex pairs (`11.34B` states in `1.07 s` on RTX 4090, `max_ratio = 1.000000`). **Correction:** BBCCGH (2019, `arXiv:1808.00128`) proved all $\le 3$-qubit states are stabilizer-aligned, so `2+2`, `3+2`, and `3+3` sweeps confirm a known theorem; open complex territory begins at `4+4 = 8` qubits complex. `RM2-9d` screened `1,471` total `n=9` candidates (`778 fn/s` via exact early-exit; `0` beat `196`; `1,471` out of $2^{512}$ says nothing about global rigidity).
- **Known-Answer Synthetic ODE Plant (`PLANT-L96`, demoted from `ACD-3`, `conformance/acd/acd3_lorenz96_blind.py`):** Two-scale Lorenz-96 (`84` ODEs) recovers the injected `-(h·c/b)·ΣY` coupling term (`dR² = 0.0066`, `90.67%` of slow residual) vs orthogonal `D_k` (`0.000003`) and shuffled null (`0.000002`). Circular and failed its original `dR² > 5%` docstring stake — kept strictly as a known-answer plant, NOT a blind test and NOT a 6th empirical domain.
