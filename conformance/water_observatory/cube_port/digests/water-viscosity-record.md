# water-viscosity-record: what the record holds about water and about viscosity/transport

Repository `/home/user/cirisai/cirisholon` at HEAD `0aa4577b`, read only. Paths are relative to that root. Every number carries its regime. Kinds: **X** exact in model, **M** measured from a run here, **T** textbook or literature only.

**Headline.**
1. Four unrelated "waters" are on the record: **W1** the derived STO-3G full-CI water of `holon-chem` and its liquid boxes (the observatory's carrier); **W2** rigid TIP3P (ladder rung, S5 kernel contract); **W3** monatomic mW (FREEZE-1, today's water-cube page); **W4** the FHP lattice gas. No checked relation ties any of them to the walk, or to each other.
2. No viscosity has ever come from the walk or from a kernel. The only viscosity read from a run of a water model is W1's rigid operator at one wavevector: `η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴ Pa s`.
3. `papers/one_walk/one_walk.tex` (238,305 bytes) has zero lines matching `water|h2o|molecul|atom|nucle|liquid|fluid|hydrodynam|viscos|chemi|acuity`.

## 1. WATER, THE MOLECULE, ON THE RECORD

Instrument: `engine/crates/holon-chem`, STO-3G full CI, f64, classical nuclei. Declared inputs: `Z`, the masses, the STO-3G contraction. "there is no number in this crate that came from a table of physical constants" (`src/lib.rs`).

| quantity | value, regime, source | kind |
|---|---|---|
| geometry | `FCI_R = 1.9435740105` bohr (1.0285 Å), `FCI_THETA_DEG = 96.75788837`, the in-model minimum (`tests/water.rs:523-524`). Nature's `104.5°` and `0.957 Å` are "LABELLED CONTEXT, never compared against" (line 521) | X |
| surface | worst `5.921e-12` Ha against a 50-digit referee on 84 geometries, digest `0x6d0ee974` (`tests/water_referee.rs`); 441 determinants a point | X |
| three-body table | `dE3 = E(OHH) + E(O) + 2E(H) − E(OH;x) − E(OH;y) − E(HH;z)` on a 65 × 49 grid to 15 bohr; error `2.467e-4` Ha (`src/water.rs`, `tests/data/s2/s2_water_table.txt`) | X |
| valence | second O–H bond `0.163077` Ha; a third hydrogen refuses in full CI; MBE3 alone over-binds H3O at 2.25 bohr | X |
| dimer, seam | full CI REFUSED by price (one geometry: 1,002,001 determinants, 12,456.5 processor-seconds); far field = charges fixed by the exact dipole (`src/embed.rs:282`); dispersion `−C/R⁹`, `C = 8.52 Ha·bohr⁹` | X |
| served law CT-3 | `2.10` mHa RMS against its own minimal-basis FCI, 65 geometries, in sample; MB-pol stands `7.06` mHa off (`TIERS.md:73`) | M |
| dipole moment, as a number | ABSENT (grep `dipole`: holon-chem `src`, `tests/water.rs`, EMBED results, `TIERS.md`) | |
| vibrational frequencies, computed | ABSENT. Textbook periods staked the window: stretch 9.12 fs, bend 20.9 fs, free rotation at 300 K 535 fs (`conformance/water_observatory/CENSUS_PREREG.md:111-113`). In the liquid: rigid-mode decorrelation ~30 fs, vibrational dephasing ~100 fs (`MOLSEARCH1_RESULTS.md`) | T, M |

The closure test ("893.8 fs against 834, 0 of 111"):
- Stake `W = 834 fs`, frozen 2026-09-01 "before any census instrument existed"; `β = 0.02`.
- Carrier: `waterquench_traj`, MBE3 with four (O,O,O) triples fenced, **12 atoms, declared `dims = 2`** (planar), 20,000 frames, 300 K quench target, seed `0x53415425`.
- Read: longest strict held run `893.8 fs`, held 72.3 % of the run, control `0.000` of 111 other (O, H, H) sets (`CENSUS_RESULTS.md`). A second seed holds `923.9 fs` without the four-body term.
- Liquid: "it now holds for 128 in contact at 293 K" (`LIQUID1_RESULTS.md`). The molecule tier is the rigid unit, six degrees of freedom; the three vibrations are dropped at `+0.325 ± 0.099 kT` a water (`TIERS.md:74`).

Declared molecules elsewhere: TIP3P `OH = 0.9572 Å`, `HOH_DEG = 104.52`, charges −0.834/+0.417, `SIGMA = 3.15061 Å`, `EPSILON = 0.6364 kJ/mol` (`engine/crates/holon-render/src/tip3p.rs`). mW has no hydrogens: `eps = 6.189 kcal/mol`, `sigma = 2.3925 Å`, `lambda = 23.15` (`holon-render/src/mw_water.rs`).

## 2. WATER, THE LIQUID / FLUID ELEMENT

W1 chain (`conformance/water_observatory/`), density 0.997 g/cm³ IMPOSED throughout:

| campaign | carrier | read |
|---|---|---|
| LIQUID-2 | 128 waters, CT-3 served law, 3 seeds, 292–297 K (`holon-render/examples/liquid2.rs`) | O–O peak `2.778 Å`, height `3.075`; `3.375` bonds a molecule; spanning fraction `1.0000`; self-diffusion VOID; "not a validated water model" |
| REPLACE-0 | rigid operator against the flexible law, 128 waters | `14.6×` cheaper; "It does NOT license viscosity, stress relaxation or self-diffusion" |
| RESPONSE-1 | rigid, 432 waters, `L = 23.5 Å`, `k = 0.27 Å⁻¹`, 3 seeds × 12 cycles of 3.14 ps, kicks 50 and 200 m/s, 293 K target | chart closure, `η`, `ν_l`, `c_s` |

Cost: `41` minutes of wall a picosecond on one P-core at 432 waters (`RESPONSE1_PREREG.md:123-124`); the three-body force is 89–99.6 % of a water run (`CAMPAIGNS.md:935`).

The fluid element (`TIERS.md:75`):
- Carried: "the conserved densities with fluxes on the FACES: density in cells, momentum on the faces within `0.25 Å` (the staggered chart)".
- Defect: face chart `D = 0.180 ± 0.058` (36-cycle pool, 200 m/s kick, 8 cells, `α = 1.03`, `R² = 0.97`); the cell chart reads `0.31` on that pool and stays open at 50 m/s (`0.65, 0.85, 0.84` by seed). Reproduced in Rust by `holon-lens::staggered` (`conformance/replace1/REPLACE1_RESULTS.md`).
- Dropped: structural block `(q, s2)` at `≤ 0.003`; count block `≤ 0.003`; collective order parameter `≤ 0`; hydrogen-bond count exactly `0` (the network is closed, memory ~350 fs, and not carried).
- Budgets where the carried set is `{H}` on every seed: `(0.0033, 0.039)` (`conformance/replace1/OBJECTIVE1_RESULTS.md:68-69`).
- Lag: the hydrodynamic block is carried against its own next state at 0.1 ps (`+0.20…+0.23`) and DROPPED at 1 ps (`+0.009` against `β = 0.02`).
- Shot-noise law (`FLUID_ELEMENT_RESPONSE.md` §3): `D_floor = 1/√(½·f·N_cell)`, `f ≈ 0.13`. `D ≤ 0.2` needs ~370 molecules a cell, `D ≤ β = 0.02` ~37,000, "a 150,000-water box". The 432 box holds 108 a cell.
- "At equilibrium the holonomy is the whole motion": density plus momentum does not close at equilibrium (campaign 27).

W2, TIP3P slab (144 molecules): tests assert ranges only (first O–O peak in [2.6, 2.95) Å; 1.2–2.2 bonds donated). No transport read.
W3, mW: FREEZE-1 (N = 1,000, CUDA) quenched 300 K → 205 K, `f_ice 0.455 → 0.830`; "Freezing has not been measured" (`TIERS.md:87-92`). No transport read.

## 3. VISCOSITY AND TRANSPORT, EVERYWHERE IT APPEARS

**Plainly: real water's viscosity has never been derived or measured from any run in this repository, and no viscosity of any kind has come from the walk or from a kernel.** The record's own rule: "A viscosity or a diffusion constant must be measured once; negation removes what surrounds it, not it" (`FAST_AND_SLOW.md:85-89`). What exists:

(a) **Model viscosity, measured, W1 only.** STO-3G-derived law, classical nuclei, MD in Rust, at the box's lowest wavevector: a `k`-dependent rate, not the `k → 0` coefficient.

| read | carrier | `η` (10⁻⁴ Pa s) | source |
|---|---|---|---|
| equilibrium transverse-current autocorrelation, `η = ρΓ_s/k²` | 128 flexible, `k = 0.40 Å⁻¹` | 1.8, 1.4, 1.5 | `VIEW_SEARCH_RESULTS.md:33` |
| same | 128 rigid, `k = 0.40` | 1.7, 1.8, 1.9 | same |
| same | 432 rigid, `k = 0.27` | 5.0, 4.4, 5.8 | same |
| same, later campaign | 128 rigid, `k = 0.40`, 312–317 K | 3.9, 3.5 (2.4, 2.5 at 514–526 K) | `TSCAN_HBOND_SEARCH_RESULTS.md:10` |
| driven shear kick, decay rate (R3) | 432 rigid, `k = 0.27`, 50 m/s, 3 seeds | **4.4, spread [3.9, 5.0]**; 200 m/s control 5.8 | `RESPONSE1_RESULTS.md:17, 68` |

`Γ_s = 3.18 × 10¹² /s` pooled; "equal to the equilibrium read"; "a viscosity at this wavevector, not a shear-wave damping". `η(k)` rises `2.7×` from `k = 0.40` to `0.27`: not yet hydrodynamic. The value is 0.44 of water's 1.0 mPa s. Owed: "the fine-model seed at the same kick" (Amendment 6; `TIERS.md` §6: "not yet read"). `SEAM_NS0_REVIEW.md` finding 2, not adopted: "overdamped at 50 m/s" looks like an artefact of `fit_relaxation` (`holon-lens/src/field.rs` 1086–1104).

(b) **Longitudinal.** `ν_l = Γ/k² = 1.44 × 10⁻⁶ m²/s` (no frozen band); implied `ζ/η ≈ 1.9`. Sound at `k = 0.27 Å⁻¹`: `2,800` m/s (50 m/s kick), `3,200–3,300` m/s (200 m/s). Real water reads ~2,500–3,200 m/s at that `k` (correction 2026-11-23). The long-wave speed (water: 1,497 m/s) "no box on this record reaches"; it needs `L ≳ 8` nm, ~35,000 waters.

(c) **Self-diffusion.** Rigid operator, 128 waters: `D = 5.36, 7.74 × 10⁻¹⁰ m²/s` at 312, 317 K (a quarter of water's); `E_a = 19.0 kJ/mol` over 312–526 K (`TSCAN1_RESULTS.md:16-22`). `Dη/T = 0.13` of water's: Stokes–Einstein off ~5× at this `k`. Yeh–Hummer correction NAMED, NOT APPLIED (`holon-lens/src/lens.rs:444-470`).

(d) **Lattice gas W4**, lattice units only (link²/step), FHP-6, `L = 256`, `d = 0.2`: FHP-I `ν = 0.528`, `D = 4.88`, `Sc = 0.108`; `ν/ν_B(0.2) = 0.767` against Boltzmann `ν_B = 1/(12 d (1−d)³) − 1/8 = 0.689` (`holon-lattice/src/transport.rs:753-758`, "TYPED FROM THE LITERATURE ... never a gate"). Census of 4,608 laws: `ν` 0.331–2.811, `D` 2.04–7.73, `Sc` 0.107–0.449. With bonds (FLUID-1): `Sc = 0.197/0.209`. Water's `Sc ≈ 435` is the kill. No chart to SI units exists.

(e) **Textbook constants** (values in section 6): `VISCOSITY`, `KELVIN` at `holon-draw-ladder/src/scenes/micro/drop.rs:10-11`; `stokes_einstein` at `ciris-sim-core/src/ambient.rs:161-165`; FLUID-0's kill at `conformance/mesh/FLUID0_PREREG.md:103-105`.

(f) **Priced, never run:** Green–Kubo viscosity on the flexible law, ~59,000 core-hours (`FLUID_ELEMENT_RESPONSE.md:123`).

(g) **Not physics:** `docs/play/app.js:71-73` (`VISC = 0.10`, "No physical content whatever"); `ciris-sim-core/src/material.rs` (solid damping); `docs/workbench/app.js:2254-2262` (the live lattice "reads no viscosity").

(h) **Stale lines a porter will meet:** `lens.rs:447-450` and `LIQUID2_PREREG_DRAFT.md:792-793` ("this programme has not measured one"); the `holon-lattice/src/lib.rs` header ("unmeasured"). They predate (a) and (d).

(i) **ABSENT** (grep `viscos`): `docs/water-cube/index.html`, `engine/kernel/` sources, `papers/`, `mw_water.rs`, `km_world.rs`, `tip3p.rs`. Also absent: any `k → 0` viscosity; any TIP3P or mW transport read; any water model's surface tension (lattice EDGE-0 read "TWO DENSITIES and NO EDGE").

## 4. THE LATTICE MODELS

- Crate `engine/crates/holon-lattice`: a Boolean lattice-gas automaton, `TIER = TierId::FLUID_ELEMENT`; `Model::fhp6/hpp4/fhp7`, `COLLISION_GROUP_ORDER = 4608`, `Lattice::advance`.
- `transport.rs`: `shear_viscosity(model, law, l, d, a, k_index, steps, seed, along_columns)` and `tracer_diffusion`. A shear or colour wave decays and `value = γ/k²`, `wavenumber(l, k) = 2π·k/(l·√3/2)`; `enum Exit { Fitted, NoDecay, PreHydrodynamic, TooFewPoints, LowR2 }`; `MIN_R2 = 0.99`, `K_AGREEMENT_TOLERANCE = 0.10`.
- A lattice-Boltzmann or BGK model, a relaxation time `τ`, `ν = c_s²(τ − ½)`: ABSENT (searched `holon-lattice/src`). `c_s² = 1/2` is measured for the free hex gas (`kT_mech = 0.4990908`, EDGE-0).
- LG (`conformance/mesh/`, frozen 2026-09-02): state `s ∈ {0..63}` on an axial hex torus, `T = S ∘ C`, block charts `v_b` with gross state `(N, P_x, P_y)`. 53 sectors (44/7/2); isotropy residual `4.441e-16` (HPP-4 control `0.6667`); three linear invariants, none spurious.
- Defect law, exact: `W(b) = 1 − max(0, b−2)²/b²` for `b < L`, `W(L) = 0`. At `L = 64`: `b = 4`: 0.75; 8: 0.4375; 16: 0.234375; 32: 0.12109375. Identical for all 4,608 laws, the identity included: it prices the block chart.
- `LG_RESULTS.md:265-269`: "NOT claimed — the Navier–Stokes limit"; owed "a measured kinematic viscosity against the model's own prediction, semi-detailed balance of the collision table, and the `g(ρ) ≠ 1` Galilean defect". FLUID-0 supplied the first; no results file names the other two. First law: "This tier is NOT a view of the molecular dynamics."
- FLUID-0 (frozen 2026-09-06): at `L = 64` the instrument failed its own gate (mean free path ten links, wavelength 28); Amendment 1 moved to `L = 256`. Branch (c): no single-species FHP-6 law carries water's two coefficients.
- FLUID-1: bond rule from CT-2's tilt family, `E₀/kT_lat = 0.211181` from the dimer's retention `f = 0.5526` at 293 K. Bonds 0.289 a particle; never spans; `W` rates 4.5–10.9 % above `W(b)`, VOID by the letter. "A pair is not enough of a closure."

## 5. THE BRIDGE FROM THE WALK TO WATER

Verdict: ABSENT as a measured or derived chain.

| link | what the record holds | status |
|---|---|---|
| walk → nucleus | "`Z`, `N` ..., mass, spin, charge radius, all declared inputs"; scaffold S3 on "a DECLARED table of ten rows" | DECLARED (`TIERS.md:72`) |
| nucleus → atom | STO-3G FCI from declared inputs; kernel S4: slot 0 Morse DECLARED, slot 1 the derived STO-3G curve, 8 gates, 15 plants | in-model, no walk input |
| atom → molecule | MBE3 and CT-3; the 893.8 fs closure; the rigid unit | MEASURED, Rust |
| molecule → fluid element | staggered chart `D = 0.180 ± 0.058` | IN THE ENGINE, Rust |
| fluid element → continuum | `η` once; "the cube's dynamics FENCED"; `standard/registry/tiers.continuum.json`: "Nothing here is derived from the fluid element by a checked relation: `below` is context." | MEASURED once |
| MD → lattice gas | "the molecular-to-lattice seam is a separate claim" | unclaimed |

- "The tower's measured remainders stop at hydrodynamics" (`TIERS.md:211`). Not licensed: "anything about real water (the carrier is a derived model, sluggish, with a self-diffusion a quarter of water's)" (`TIERS.md` §5).
- **Kernel S5.** `engine/kernel/SPEC_S5.md` (318 lines) is the contract for "the molecule and the fluid element": `WaterMd` (W2, 144 molecules) in hand-written WebAssembly. The acuity law in liquid form (`engine/SCAFFOLD.md` §15.4): "the observer's frame hands a FLUID ELEMENT up whole or the request is refused"; an element is the molecules of one cell of a 3 × 3 × 4 partition (edge 6.2103 Å) held together for three closes; outside the frame "it moves as one object on its centre-of-mass velocity", relative motion banked, internal and element–element pairs not evaluated, every hand-over a ledger row. A lone coarse molecule fails in a liquid (overlap within 24 steps). "What cannot be derived by a portable artifact is declared, and it is four constants and one start"; "TIP3P is a fitted model ... amended to 'DECLARED law, derived coarse law'".
- **S5 state:** none of the files it names (`src/99_water5.wat`, `src/9a_table5.wat`, `examples/pin5.rs`, `gate5.mjs`) and no `S5_RESULTS.md` is in this checkout; `engine/kernel/src` holds 38 files. `CAMPAIGNS.md:1833`: `scaffold/s5` "work in progress, in the bank refs"; this clone has 5 refs, none of them that.
- **New kernels:** a recursive grep of `engine/kernel` for `water|h2o|tip3p|viscos` matches only `SPEC_S5.md`, a bench note and frozen copies of `holon-closure`: no kernel source carries water.
- Acuity precedent: ACUITY-B (`holon-render/src/acuity.rs`; 64-atom hydrogen lattice, observer frame a 20-bohr cube): observed atoms deviate `0.0176` bohr rms, 76.4 % of pairs skipped, `work.acuity = +8.048e-3 Ha` ledgered; S4 holds it to the bit.
- "The 0:1:0:1 walk" of `FLUID_ELEMENT_RESPONSE.md` §2 is the coarsen-then-step against step-then-coarsen plaquette on SCALE × TIME, not the cell walk. There the viscosity is rent: "the driven mode DECAYS ... that holonomy IS the rent, and its rate `Γ = (4η/3 + ζ + …) k²/2ρ` is the viscosity" (line 119). Both transport instruments on the record (`holon-lens/examples/rung2.rs --response`, `shear_viscosity`) are that construction: kick one transverse mode, read its decay, divide by `k²`.
- Paper-side hooks (my inference, not a record's claim): Theorem 2.19, Relational closure (`one_walk.tex:582`; lumpability and Zwanzig–Mori credited at 595); Theorem 4.5, a local conservation law with a current on the links (1081–1108).

## 6. TARGET NUMBERS A PORT MUST REPRODUCE OR STATE AS OWED

| quantity | value | regime | kind |
|---|---|---|---|
| water `η` | `1.002e-3` Pa s | 20 °C, drop rung | T |
| water `η`, `ν`, `ζ` | `1.00` mPa·s, `1.00e-2 cm²/s` (293 K); `0.89` and `ζ ≈ 2.4` mPa s (25 °C) | FLUID-0 kill; RESPONSE-1 | T |
| water `D`; `Sc` | `2.3e-5 cm²/s`; `≈ 430` (434.8) | 293 K | T |
| water sound | `1,497` m/s long-wave; ~2,500–3,200 m/s at 2.7 nm⁻¹ | | T |
| density | `0.997` g/cm³ | imposed in every W1 box | T |
| mW melting | 274.6 K | published model value | T |
| molecule | `1.9435740105` bohr, `96.75788837°`; nature `0.957 Å`, `104.5°` | STO-3G FCI; context only | X; T |
| closure | `893.8` fs against `834`; 0 of 111 | 12 atoms, planar | M |
| liquid structure | O–O `2.778 Å` (experiment 2.8), height `3.075`; `3.375` bonds (experiment 3.5); spanning `1.0000` | LIQUID-2 | M; T |
| fluid chart | `D = 0.180 ± 0.058`; budgets `(0.0033, 0.039)` | 432 rigid, 200 m/s | M |
| model `η` | `4.4 × 10⁻⁴` Pa s `[3.9, 5.0]` | 432 rigid, `k = 0.27 Å⁻¹` | M |
| model `η` | `1.4–1.9 × 10⁻⁴`; `3.5–3.9 × 10⁻⁴` | 128, `k = 0.40 Å⁻¹` | M |
| model `ν_l`, `c_s` | `1.44 × 10⁻⁶ m²/s`; `2,800–3,300` m/s | `k = 0.27 Å⁻¹` | M |
| model `D`, `E_a` | `6.5 × 10⁻¹⁰ m²/s`; `19.0` kJ/mol (water 18–20) | rigid, 128, 312–317 K | M; T |
| lattice `ν`, `Sc` | `0.528` link²/step (Boltzmann 0.689); `0.108` | FHP-I, `d = 0.2`, `L = 256` | M |
| lattice defect | `W(b) = 1 − max(0, b−2)²/b²` | every FHP-6 law | derived |

Owed, not on the record: `η(k → 0)`; `η` and `D` on the fine law; the long-wave sound speed; dipole and dielectric; melting and freezing; surface tension; a lattice `Sc` near 435.

## 7. THE LADDER'S WATER AND DROP RUNGS

**`standard/registry/ladder.water.json`**: id `ladder.water`, "liquid water, molecule by molecule", status `simulated`, `unit_log10_m: -10`, span `[-12.0, -10.5]`, engine `holon-render/src/tip3p.rs`, below `ladder.atoms` by `context`, certificates none. Claim (also `Scene::source()`, `engine/crates/holon-draw-ladder/src/scenes/micro/water.rs:325`):

> "Computed as you watch by the engine's own molecular dynamics (holon-render's tip3p module): 144 rigid TIP3P molecules (Jorgensen and others, 1983: O-H 0.9572 Å, H-O-H 104.52°, charges -0.834 and +0.417, a Lennard-Jones centre on the oxygen), stepped at 2.5 fs by leapfrog with SHAKE holding the bonds, every pair force shifted to zero at 6 Å, a Berendsen bath at 300 K, in a box 1.86 nm across, periodic across and walled below and above. It starts from the slab this same code equilibrated for 25 ps [...] and runs 0.1 ps for every second watched. [...] Exact in that model, not a prediction of experiment."

- Elided: 33.4 molecules per nm³; bonds drawn at 2.4 Å and 140°.
- Inconsistency: `carrier.state` (line 9) says "196 rigid TIP3P water molecules"; the claim, `RINGS = [0, 30, 75, 144]` and `tip3p.rs` (`SIDE = 6`, `LAYERS = 4`) say 144.
- `fade_owed`: "The water here is TIP3P molecular dynamics and the atom below is H2 on the engine's full-CI curve; nothing ties a water molecule drawn here to the hydrogen molecule simulated there."
- Scene TODO: "Follow one oxygen and its two hydrogens into a single molecular mark. Compare its motion and orientation with the atom-level step."

**`standard/registry/ladder.drop.json`**: id `ladder.drop`, "a drop of water", `simulated`, `unit_log10_m: -6`, span `[-10.5, -5.0]`, engine `ciris-sim-core/src/ambient.rs`, below `ladder.water` by `shared_edge`, certificates none; `phase() = CoordinationPhase::PhaseII`. Claim (`scenes/micro/drop.rs`):

> "The specks afloat on the drop (1 nm to 24 µm across, a large molecule to a pollen grain) are computed as you watch: each takes the random steps of Brownian motion, by the engine's ambient module (ciris-sim-core), with the diffusion coefficient Stokes and Einstein give for its size in water at 20 °C (kT over 6 pi, viscosity 1.002 mPa s, radius) [...] The rest is a picture at true size: a dew drop 2 mm across on the paving, whose surface is smooth at every scale down to the molecules, and the grit."

- Scene TODO: "Group molecules into moving parcels with mass, momentum and heat. Compare parcel fluxes with the molecular run before drawing a continuous drop."
- So the water rung carries no viscosity, the drop rung's is the textbook constant, and nothing passes between the two.

**`standard/registry/tiers.continuum.json`**: "The liquid as hydrodynamic fields. Its viscosity was read once from a driven shear; the cube's own dynamics are fenced, not measured."

## 8. OPEN CAMPAIGNS ON WATER/FLUIDS

Numbered (`CAMPAIGNS.md:1670-1685`, "Water, chemistry and the nucleus"):

| # | question | state |
|---|---|---|
| 16 | "Melting by direct coexistence, for the mW model": what melting temperature against the published 274.6 K? | open. Records: density `0.9985` against `0.997` g/cm3, cohesive energy `10.05` kcal/mol; melting in `km_world.rs` is "a one-point calibration to 274.6 K" |
| 27 | "The water observatory's open readouts": "Whether density plus momentum closes at any cell size at equilibrium; the readout cadence of a fluid element; the Stokes-Einstein violation (about `5x` at `k = 0.27 A^-1`) and whether `eta(k -> 0)` closes it; locality on the cell graph; nonlinear views; the long-wave sound speed." | open; "each as its own stake on the observatory's carrier" |
| 28 | "Freezing, driven systems, the nucleus": crystallisation and the network under it; the nucleus as a derived quantity | open; the S3 nucleus is "declared on ten measured rows" |

Named without a number:
- RESPONSE-1 Amendment 6 (2026-09-23): the fine-model longitudinal seed 0 at 50 m/s, launcher `replace0_response1_fine.sh`. "not yet read".
- SEAM-NS0 (`SEAM_NS0_PREREG_DRAFT.md`): review verdict REDESIGN (2026-11-23); the hydrodynamic side needs 8,000–67,000 waters.
- `TIERS.md` §6: orientation for the dipole sector, gated on a dielectric target; a freezing target; "where the hydrodynamic view opens".
- LIQUID-2 R3: self-diffusion on the fine law, "its own campaign" (the arm costs `4.66x` the ceiling).
- Lattice: semi-detailed balance and the `g(ρ)` defect (LG); rest particles (FHP-II/III) and two arms a particle (FLUID-1); EDGE-1 and EDGE-2 are named, and only EDGE-0 has files.
- Kernel: S5a (stake 15.4) and S5b (stake 15.5) in `engine/SCAFFOLD.md`; the flexible-to-rigid swap "this tier owes".
- `conformance/replace1/TIER_TREND0_PREREG_DRAFT.md`: present, unread here.
