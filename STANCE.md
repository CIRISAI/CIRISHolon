# The CIRISHolon stance — claims at the strength the evidence carries

The earlier texts of this file are kept unchanged in `archive/2026-12-02/STANCE.md` and
`archive/2026-12-07/STANCE.md`. Citations of it by line number refer to those copies.

This file sorts what the project holds by how strongly it holds it: **proved** (machine-checked
here), **measured** (an instrument with plants firing, a record cited), **position** (held,
with its own separable end), **open** (named, unclaimed). A *plant* is a known answer
put in front of an instrument; a *stake* is a prediction with its bar, frozen before the run.
Record names without a directory are files under `conformance/`. The object is defined in
`OBJECT.md`, the tiers in `TIERS.md`, the argument in `STEELMAN.md`.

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

## Standing rules

- **Every constant is a price measured in a regime.** No constant travels without its regime.
- **Stakes and plants come before the run.** A bar is never set from the read it grades.
- **The search of the literature is the first step of every freeze**, so a convergent finding
  is credited when it is read.
- **A reading written after the data does not count as a prediction of that data.**
- **Closure is cheap; carriage is the tier.** Admission is ordered, with a joint price.
- **Price, rent and realised cost are three things.** A claim says which one it is.

## Proved

Machine-checked in `lean/CIRISHolon` (36 files, no `sorry`, standard axioms only; the audit
runs in CI from `lean/Audit/AxiomAudit.lean`).

| statement | Lean theorem or proof | file |
|---|---|---|
| the merge law; closure and collision, `δ = ½` derived | the merge law; the closure and collision theorems | `lean/CIRISHolon` |
| derives, not fits: inheritance and uniqueness | the derivation template | `lean/CIRISHolon` |
| probe-completeness, settled both ways | the probe-completeness pair | `lean/CIRISHolon` |
| fibres are gauge: the identity commitment | the Moore quotient | `lean/CIRISHolon` |
| the break law in both halves | `gauge_safety` and the exhibited break | `lean/CIRISHolon` |
| the Gini rent and the fibre surcharge `p(1−γ)` | the Gini rent with its refuter | `lean/CIRISHolon` |
| bare charge annihilates, the Wilson dressing survives | the dressing theorems | `lean/CIRISHolon` |
| the `√3` mixing dichotomy; ADM quotient descent; coset randomizer at minimal instances | the full `√3` theorem | `lean/CIRISHolon` |
| statistical closure composes: pooled defect at most the worst cell's; drift at most the geometric budget, `n·ε` for a non-expansive law | `StatClosure`, `Budget` | `StatClosure.lean`, `Budget.lean` |
| a budget belongs to an (observable, consumer) pair; matching marginals do not certify a joint reader | `mean_reading_le`, `marginals_match_joint_differs` | `SceneCert.lean` |
| the stacked scene bound with its four hypotheses | `stacked_le` | `SceneCert.lean` |
| closure and consumer selection are one predicate, `Factors`; three phases of coordination (a formal taxonomy) | `phase_I_not_carried_of_factors`, `phase_II_within_system_core`, `phase_III_symmetry_transfers_carried` | `Object.lean` |
| the causal kernel's checkpoint is a closed view; coarsenings compose under a separation condition | one lemma in two places | CIRISKernel |

The open hypothesis behind statistical closure is `LipDependsWithin` at radius one on the cell
graph.

## Measured on exact finite models

| result | headline number | record |
|---|---|---|
| the quantum ladder ahead of single-threaded stim, single-shot, one core | 7 of 7 sizes; worst ratio `0.76` | `qasm/BAKEOFF_PREREG.md` |
| the gravity sequence on finite groups | deficit ladder 2 → 3 → 5 → 9 | `gravity/MAINTENANCE_LENS_REAUDIT.md` |
| the cross-face law: rent = ceiling × (1 − retention) | 21 or more held-out exact rationals, zero refit | `gravity/` |
| the memory ladder on the `Z₃` model | triples close | `gravity/` |
| the ratchet bridge | `W = 2δ·W*` | `gravity/` |
| the observer-bootstrap criterion, extensionally the non-abelian test | zero deviations at `n = 4, 5`; 319 types | `omega/SELECTOR3_RESULTS.md`, `selector/SELECTOR6_RESULTS.md` |
| the selection funnel's base rate | `94.4 %` | `selector/SELECTOR5_REFUTATION.md` |
| mass from the vacuum: Schwinger vector-meson mass | `0.553116` against `1/√π`, 2.0 % | `crystal/SCHWINGER3_RESULTS.md` |
| the lattice vacuum's hidden mass `1/(8√x)` | arm difference `0.084130` against `0.0845734` | `crystal/VACUUM_GAP1_RESULTS.md` |
| the magic density of the gauge vacuum | `0.00141` to `0.437` bits per site; ten-site box under 4 bits | `crystal/GF1_RESULTS.md` |
| H₂ binds, the H₃ barrier, water bent and saturated | exact in model, no molecular input | `atomworld/SATURATION1_RESULTS.md`, `SATURATION2_RESULTS.md` |
| Hund's rules across H–Xe | five rows refused on the convergence bar | `atomworld/ELEMENTS3_RESULTS.md` |
| multi-element valence priced and exact | 5 of 5 determinant counts | `atomworld/SATURATION3_RESULTS.md` |
| the merge law carries table generation | bit-identical at 1, 4, 8 workers, 12 of 12 | `atomworld/SATURATION3_RESULTS.md` |
| heavy-atom solves exit by subspace stagnation | `8.6×` predicted, `1.21×` observed | `atomworld/` |
| the unification lane: SO(10)'s 16, `sin²θ_W = 3/8`, couplings meeting | `M_U = 1.044e16` GeV | `unify/GROUP1_RESULTS.md`, `RUNNING1_RESULTS.md` |
| the three gauge couplings meet at two loops | `D = −0.127` inside `0.69` | `unify/RUNNING1_RESULTS.md` |
| the spectrum the point admits: heavy, bino or stau lightest | 3,851 survivors; gaugino ratio `1 : 1.9 : 5.3` | `unify/SPECTRUM1_RESULTS.md` |
| the walk carries 8 Weyl nodes, four of each chirality | no family of three under the exact group | `unify/GENERATIONS1_RESULTS.md` |
| SU(2) and SU(3) strings confine with Casimir scaling | slope/`C_F` = `0.999996` | `unify/LINKS1_RESULTS.md` |
| one Yukawa coupling gives top, `α_s`, proton mass | `174.8` GeV, `0.1196`, `0.977` GeV | `unify/MASSES1_RESULTS.md` |
| colour-triplet mass and proton lifetime | `M_HC = 6.17e15` GeV; `6.6e26` yr | `unify/TRIPLET1_RESULTS.md` |
| heavy scalars carry the triplet decay past the bound | 83 of 257 clear `5.9e33` yr from `149.9` TeV | `unify/SPLIT1_RESULTS.md` |
| `Z_4^R` forbids the proton operator; no 4D texture keeps it | 0 of 1,726 | `unify/RCHARGES1_RESULTS.md` |
| one boundary in place of the triplet | 3,649 of 3,851 survivors | `unify/TRIPLET_C1_RESULTS.md` |
| the photon speed is unrenormalised on the split walk; the partners slow the electron | `κ_γ = 0`; `κ = −6.5584` | `unify/LORENTZ1_RESULTS.md`, `LORENTZ2_RESULTS.md` |
| on the beat, light in its first band: the electron's speed against light's is one number on three axes, free of the regulator (the band price) | `X_F = 0.02051`; `κ = −0.810`; axes equal to `6e-9` | `unify/LORENTZ3C_ROUTE_R.md` |
| the washout crossing staked blind | `K = 55.25` and `55.24` | `baryo/overshoot1/TWO_SECTOR_WALK.md` |
| the two orders of the walk differ by `c / n` | 12 of 12 cells, worst error `5.3e-5` | `baryo/overshoot1/CONST_TAU_WALK.md` |
| FRAME-JOIN-1: the walk joins matter excess to dark energy | horizon ratio `1.929`; neutrino `2.24` meV | `omega/FRAME_JOIN1_RESULTS.md` |
| the cell's length from the walk's entanglement | `3.25` to `3.71` Planck lengths | `unify/CELL1_RESULTS.md` |
| the order coefficient's limit | `c_∞ = 1`, forecast within `0.0004` | `unify/ORDER_LIMIT1_RESULTS.md` |

## Measured on the water observatory

Minimal-basis (STO-3G) water on classical nuclei at an imposed density, statistical closure;
MB-pol stands `7.06` mHa from the exact minimal-basis answer, the served law `2.10` mHa
(`COMPARE0_RESULTS.md`). Records are in `conformance/water_observatory/` unless a path is given.

| result | headline number | record |
|---|---|---|
| a liquid in experimental bands, three seeds | O–O peak `2.778` Å; `3.375` bonds against `3.5` | `LIQUID2_RESULTS.md` |
| it is a liquid, not a glass | `D = 6.5 × 10⁻¹⁰` m²/s; `19` kJ/mol to 526 K | `TSCAN1_RESULTS.md` |
| the certified water molecule is a closed view | `893.8` fs against a `834` fs window | `CENSUS_RESULTS.md` |
| a coarse rigid operator | 14.6× cheaper; `0.325 ± 0.099 kT` less bound | `replace0/README.md` |
| the molecule is two decoupled closed sectors | cross-coupling 2 % at 5 fs | `MOLSEARCH1_RESULTS.md` |
| the slow-mode search returns hydrodynamic modes | `R² ≥ 0.99`; `η = 1.4–1.9 × 10⁻⁴` Pa s | `VIEW_SEARCH_RESULTS.md` |
| the cell chart is not separated from a blind one at 128 waters | 0 of 6 files | `replace0/rung2_mom/` |
| driven, the staggered chart carries the leak | defect `0.735` to `0.164` | `RESPONSE1_RESULTS.md`, `RESPONSE1_AMENDMENT_5.md` |
| driven shear rent equals the equilibrium read | `η = 4.4 × 10⁻⁴` Pa s | `RESPONSE1_RESULTS.md` |
| sound speed at `k = 0.27 Å⁻¹` | `2,800–3,300` m/s | `RESPONSE1_RESULTS.md` |
| the removability gate in the engine | reproduces `0.1800`; 76 gates | `replace1/REPLACE1_RESULTS.md` |
| ordered admission: hydrodynamic block survives alone | conscience block `+0.016` on chains | `replace1/REPLACE1_RESULTS.md` |
| the slow structural coordinate is tetrahedral order | credited to Errington and Debenedetti | `SLOW1_RESULTS.md` |

## Measured on the quantum virtual machine

The views and their prices are in `TIERS.md` §2.

| result | headline number | record |
|---|---|---|
| Clifford+T priced before the run, certificate holds | exponent `0.3962`; 450 of 450 runs | `qasm/QVM_ACUITY1_RESULTS.md` |
| the mesh pays on the branch sum | `0.27 ×` at four shards, bit-identical | `bigqvm/MESH_CLIFFORD_RESULTS.md` |
| the dispatch picks the view without a label | 77 of 80 within `2 ×`; certificate 80 of 80 | `qasm/QVM_ACUITY2_RESULTS.md` |
| the search's own cost at `n ≤ 20` | `0.7–8` ms to pick runs of `40 µs–2 ms` | `qasm/QVM_ACUITY2_RESULTS.md` |
| cross-view certification above the dense referee | 60 of 60; faults caught 20 of 20 | `qasm/QVM_XCHECK1_RESULTS.md`, `QVM_XCHECK2_RESULTS.md` |
| certified Pauli propagation, three-way | agrees at `n = 21..30`; runs at 36, 40, 48 | `qasm/QVM_XCHECK2_RESULTS.md` |
| exact stabilizer fidelity at `n = 9` and `n = 10` | `729/4096` and `1/4` | `rank/STABFID45_RESULTS.md`, `STABFID45_RUST_RESULTS.md` |
| stabilizer alignment, real 4-qubit and cubic to 6 qubits | computer-assisted proof | `rank/` |
| the Clifford+T light cone removes the T-gates it cannot see | 76 on the grid | `qasm/QVM_ACUITY1_RESULTS.md` |

## Engineering artifacts

These are not evidence for any claim above.

| result | headline number | record |
|---|---|---|
| gauge cells beyond 1+1D | nine spins, nine plaquettes, two plaquettes | `gauge2d/gauge2d_plaquette.py`, `gauge3d/` |
| a known-answer plant, two-scale Lorenz-96 | `0.66 %` against a `5 %` bar | `acd/acd3_lorenz96_blind.py` |
| the water cube page: two waters side by side, real water on a table of published values and the kernel's own on the table that its walks gave, each moved by the kernel's flow on the cells' own beats (`engine/kernel/kernel_s6a.wasm`, a declared model in whole numbers) | `15³` cells of `105 × 105 × 140` m; five ledgers read `0`; the engine on single ticks beside the page equals the referee's pins at twelve readings, and over 30 s of real water under a cold top, at `9³` cells, the page's engine ends within `0.118` K and `0.462` kg/m³ of it, root mean square over the cells | `docs/water-cube/`, `engine/kernel/PAGE_RESULTS.md` |
| the water cube page's zoom: the kernel's clock module begun from the cube's cells by the page's own rule and placed one level finer 19 times, from cells of 2.17 m to cells of 1.86 nm | the kernel's ledger reads 0 at 39 readings down and back up, on the kernel's cells; on the prototype's cells at 15 a side, before the page ran the kernel, the ice's edge was at the focus at every level in 54 of 57 moments of a freeze and on a line of the mesh in 3 | `docs/water-cube/cube-zoom.js` |
| the water cube page's molecules: rigid molecules with every atom, started from the temperature and phase of the clock's finest cell and the cube cell's density. The kernel walks the own water's ice, its liquid and its steam of 13.1 kg/m³ and more (`engine/kernel/kernel_s5g.wasm`, under the law of the own table). Its thinner steam and real water are a published model, TIP4P/2005. Nitrogen, oxygen and argon push each other by a law solved from the electrons in an outside program, on trial | under the kernel 120 to 360 molecules at 5 fs a step: 22 states held their heat within 1% and their weight within 3% for ice, 4.5% for the liquid to 450 K and 6% over that. Under the model 360 to 512 molecules at 2 fs a step: in the runs behind the page's ranges ordinary ice, ice VI and ice VII keep every oxygen on its site, liquid water stays in one piece, and steam and air stay gases; ice VII at 1,513 kg/m³ loses its crystal and is not shown | `engine/kernel/water_runs/page/own_runs.txt`, `docs/water-cube/cube-atoms.js` |
| the 64³ GPU fluid the page ran on before, drawn by `holon-draw` | 262,144 voxels | `docs/holon-draw/fluid3d.js` |
| the water game page: water at the size of a pool as parcels on a grid, with things that float and that melt, burn and break as parcels of their own stuff, ice that breaks and melts, heat at one spot and waves that curl over, and the Earth, Mars and an ice moon at their own size, mass and pull, with the page's own rules for moons and craters, and an Earth of rock and iron that only its own pull holds together; moved by the kernel's splash (`engine/kernel/kernel_s8b.wasm`, a declared model; the ten stuffs' numbers are typed from memory and unread) | cells of `0.1` m, steps of `1/60` s, and on the large worlds cells of `670.6`, `400`, `226` and `16.8` km; balls and crates lie within `0.27` cell of Archimedes' depth; a globe of water swings in `3.06` s against `2.95`; a black hole of a quarter of its mass, `16,094` km from its middle, makes the Earth of rock `413` km longer against `421`; in the worlds of water heat and parcels are counted to the last one; `2.67` ms a step for 45,000 parcels at rest on one core under S8a's law, and `1.67` times that under the law the page sets for the stuffs | `docs/water-game/`, `engine/kernel/S8A_RESULTS.md`, `engine/kernel/S8B_RESULTS.md` |
| the mW water model | density `0.9985` against `0.997`; `10.05` kcal/mol | `engine/crates/holon-render/src/mw_water.rs` |
| the molecular core on silicon and three metals | refereed against published values | `species_md.rs` |
| the cube's coarse path | `0.026` m against a `0.25` m budget | `km_world.rs` |
| the cube's fine solver | period to `0.0014 %`; plateau `0.028` m | `km_referees.rs` |
| the workbench smoke check holds the cube's mass accounting | strict bounds | `docs/workbench/smoke.mjs` |
| the scaffold's kernel gates | S0 to S4 | `engine/kernel/S0_RESULTS.md` to `S4_RESULTS.md` |

## The current understanding

Ten statements. **ESTABLISHED BY CONVERGENCE** rests on ledger rows; **THE PROJECT'S READING** is
an interpretation, not measured; **STAKED, UNREAD** is a prediction with its test named.

1. **Closure selects what physics already found.** A description that predicts its own future
   arrives at a mass from the vacuum, a fermion as a wall and the fluid equations (ledger rows
   1, 3, 11). ESTABLISHED BY CONVERGENCE; closure is a working test of what is real at a level.
2. **What is real at a level is the conserved quantities with a short record of themselves.** A
   coarse block with the mean alone sits `0.19` m from the fine solution; mean and slope stay
   within `0.026` m against `0.25` m, a sevenfold tightening (`km_world.rs`). ESTABLISHED BY
   CONVERGENCE with Mori and Zwanzig (row 42); the two portions are the static core and the
   Record. THE PROJECT'S READING.
3. **The exception is hidden state the record cannot reconstruct, and there a rate matters.**
   Quantum coherence reads as a wave when read slower than it evolves and as a particle when
   read faster; the clock is the reader's rate against the washout. ESTABLISHED BY CONVERGENCE
   with the Zeno crossover of Blanchet, Di Bari and Raffelt (`baryo/`, `holon-baryo`).
4. **Closure fixes forms and resting values; rates set transient sizes.** Resting values come
   out within a fraction of a per cent to 2 % (the meson mass, 2.0 %); a forced size is a ratio
   of rates. THE PROJECT'S READING.
5. **In leptogenesis the flavour mix enters through one variable**, the reader's rate times
   `p(1 − p)`, so the peak height depends on washout strength alone. STAKED, UNREAD: a collapse
   of curves at fresh mixes, bars of 10 %, 3 % and 6 %.
6. **Matter and antimatter.** The primitives arrive at Sakharov's conditions, asymmetric dark
   matter near 5 GeV and the Davidson–Ibarra floor (row 40). ESTABLISHED BY CONVERGENCE, from a
   note. The framework adds no size to the asymmetry.
7. **Cosmology has a kill condition.** If dark energy's organised portion is tied to collapsed
   structure, the equation of state departs from a constant by about `0.03` today; a firmer
   survey hint ends this reading. ESTABLISHED BY CONVERGENCE for the relation (row 41); STAKED,
   UNREAD against survey data (`TIERS.md` §4).
8. **The bottom tier closes on conserved quantities alone.** With the hidden staggered mass the
   vacuum's gap matches the mass-perturbation formula with no free parameter, and the cancelled
   chain sits on `1/√π` to `0.19 %` and `0.10 %` (row 24; `crystal/VACUUM_GAP1_RESULTS.md`).
   ESTABLISHED BY CONVERGENCE with Dempsey, Klebanov, Pufu and Zan; 1+1D.
9. **In one sentence: conserved quantities, a short memory of them, and a reading rate.** The
   first is established by convergence on main, the second in a note (statement 2); what is
   unexplained sits in the third. THE PROJECT'S READING. Two probes are STAKED, UNREAD: the
   ice-front test and the collapse of statement 5.
10. **The frame.** The universe runs in frames on a grid of cells, and the frame rate forces what
    is seen. The matter excess comes from decays at `1.25e16` to `1.85e16` GeV (`5.01e4` to
    `2.30e4` frames per Hubble time, `5.56e4` to `2.55e4` Planck times); `N × n* = 4.883e65` in Planck units gives a final horizon of `7.9e60` to
    `1.7e61` cells (`8.8e60` to `1.9e61` Planck lengths) against the measured `9.243e60` (`1.026e61`); the lightest neutrino is `2.24` meV. The
    order of read and evolve differs by `c / n` (12 of 12 cells, worst error `5.3e-5`). Measured
    in `omega/FRAME_JOIN1_RESULTS.md`: horizon ratio `1.929`, normal ordering `61.36` meV under
    `64.2` meV. Records: `baryo/overshoot1/CONST_TAU_WALK.md`, `TWO_SECTOR_WALK.md`. Owed: the
    cell's size, Lorentz covariance with interactions (the band price's ladder, the partners on the beat,
    two loops), gravity's strength, the
    gauge groups (`OBJECT.md`, "The frame").

## The convergent-findings ledger

| # | finding | whose result | our record |
|---|---|---|---|
| 1 | gauge-coupled DMRG, no meson input: `0.553116` against `0.564190` (HIT) | Schwinger vector-meson mass, `1/√π` | `crystal/SCHWINGER3_RESULTS.md` |
| 2 | the mass gap makes the far field free: rate at the gap to 0.6 % (HIT) | Yukawa-form decay between screened pairs | `crystal/SCHWINGER4_RESULTS.md` |
| 3 | the charge as the step of its field (HIT; confirmation) | Coleman 1976 | `crystal/KINK0_RESULTS.md` |
| 4 | Fold III's price clause: extensive magic density (HIT) | arXiv 2409.01789 (PRB 111, L081102) | `crystal/GF1_RESULTS.md` |
| 5 | colour as conserved integer lanes: six `N = 8` sectors | Silvi et al. 2019; Hayata, Hidaka, Nishimura 2023 | `crystal/GF2A_QCD2_RESULTS.md` |
| 6 | exact diagonalisation from nuclear charges: H₂, H₃ barrier, water bent | textbook chemistry | `atomworld/SATURATION1_RESULTS.md`, `SATURATION2_RESULTS.md` |
| 7 | the same solver across H–Xe | Hund's rules | `atomworld/ELEMENTS3_RESULTS.md` |
| 8 | the embedded two-body residual: one constant fits three nodes | Axilrod–Teller three-body dispersion, `−C/R⁹` | `water_observatory/EMBED2_RESULTS.md` |
| 9 | a derived liquid: `2.778 Å`, `3.375` bonds (HIT) | Soper 2000; Skinner 2013 | `water_observatory/LIQUID2_RESULTS.md` |
| 10 | the temperature scan: Arrhenius to 526 K | water's `19` kJ/mol | `water_observatory/TSCAN1_RESULTS.md` |
| 11 | closure search on the liquid, no chart named: `R² ≥ 0.99` | hydrodynamics; the search is Wu and Noé 2020 | `water_observatory/VIEW_SEARCH_RESULTS.md` |
| 12 | the closed-direction search head to head: same to `10⁻⁴` | TICA, Pérez-Hernández and Noé 2013 | `water_observatory/SLOW2_RESULTS.md` |
| 13 | the liquid's slow structural coordinate | tetrahedral order, Errington and Debenedetti | `water_observatory/SLOW1_RESULTS.md` |
| 14 | the conservation law selects the flux's carrier: defect `0.735 → 0.164` | the staggered (MAC) grid, 1965 | `water_observatory/RESPONSE1_AMENDMENT_5.md`, `replace1/REPLACE1_RESULTS.md` |
| 15 | the rent of a driven closed mode: `η = 4.4 × 10⁻⁴` Pa s both ways | fluctuation–dissipation relation | `water_observatory/RESPONSE1_RESULTS.md` |
| 16 | sound speed `2,800–3,300` m/s at the box wavevector | Teixeira et al. 1985; Sette et al. 1996 | `water_observatory/RESPONSE1_RESULTS.md` |
| 17 | the weak carried direction that is not conserved | Landau's order parameter | `water_observatory/ORDER1_RESULTS.md` |
| 18 | T-gates priced in the light cone: exponent `0.3962` | published `0.396`; Bravyi, Gosset; Kissinger et al. | `qasm/QVM_ACUITY1_RESULTS.md` |
| 19 | search, select, price on circuits: 77 of 80 within `2 ×` (HIT) | García (arXiv:2607.27075); de Colnet et al. (arXiv:2605.29944) | `qasm/QVM_ACUITY2_RESULTS.md` |
| 20 | stabilizer-fidelity sweeps, at most three qubits: ratio `1.000000` | Bravyi et al. 2019 (arXiv:1808.00128) | `rank/stabfid_mult_weighted.py`, `stabfid_complex_mult.py` |
| 21 | screen of nine-variable Boolean functions: none of `1,471` above `196` | Brier and Langevin 2003 | `rank/rm2_n9_evo_cuda.cu` |
| 22 | closure, view, defect and rent as one object | "Six Birds", Tsiokos 2026 | `omega/PRIOR_ART_CONVERGENCE.md` |
| 23 | the phase-map tool on solar-wind data (EXPLORATORY) | Burton 1975 | `acd/ACD2_RESULTS.md` |
| 24 | the chain's hidden mass `1/(8√x)`: `0.084130` against `0.0845734` (HIT, four) | Dempsey, Klebanov, Pufu, Zan (arXiv 2206.05308); Coleman, Jackiw, Susskind | `crystal/VACUUM_GAP1_RESULTS.md` |
| 25 | one irreducible representation, whole charges, chiral: SO(10)'s 16, `sin²θ_W = 3/8` (HIT) | Georgi–Glashow; Fritzsch–Minkowski; Georgi; Gürsey–Ramond–Sikivie | `unify/GROUP1_RESULTS.md` |
| 26 | six anomaly conditions to 16 states: hypercharges unique | Geng–Marshak; Minahan–Ramond–Warner; Babu–Mohapatra; Lohitsiri–Tong | `unify/CHARGES1_RESULTS.md` |
| 27 | one Yukawa fixed by the tau mass: `m_t` `174.8`, `α_s` `0.1196`, `m_p` `0.977` (HIT) | Ananthanarayan–Lazarides–Shafi; Hall–Rattazzi–Sarid | `unify/MASSES1_RESULTS.md` |
| 28 | the engine's `M_U` window: 3,851 survivors (HIT) | Baer–Ferrandis; Blažek–Dermíšek–Raby | `unify/SPECTRUM1_RESULTS.md` |
| 29 | the node finder on the walk: `2³` doublers (HIT) | Karsten–Smit; Nielsen–Ninomiya | `unify/GENERATIONS1_RESULTS.md` |
| 30 | SU(2), SU(3) links: slope/`C_F` = `0.999996`; 1+1D (HIT) | Casimir scaling, `(g²/2) C_F` | `unify/LINKS1_RESULTS.md` |
| 31 | triplet mass `6.17e15` GeV, lifetime `6.6e26` yr (HIT) | Murayama and Pierce (hep-ph/0108104) | `unify/TRIPLET1_RESULTS.md` |
| 32 | the Dimopoulos–Wilczek texture: `r = 8.93e-4` (HIT) | Babu and Barr (hep-ph/9306242) | `unify/TRIPLET1_RESULTS.md` |
| 33 | exhaustive `Z_N^R`, `N = 3` to `48`: `(4, 1, 0)` and `(4, 3, 0)` only (HIT) | Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg, Vaudrevange (arXiv:1009.0905) | `unify/RCHARGES1_RESULTS.md` |
| 34 | two-ten texture: 0 of 1,726 keep the symmetry (HIT) | Fallbacher, Ratz, Vaudrevange (arXiv:1109.4797) | `unify/RCHARGES1_RESULTS.md` |
| 35 | heavy scalars clear `5.9e33` yr from 150 TeV: 83 points (HIT) | Hisano, Kobayashi, Kuwahara, Nagata (arXiv:1304.3651) | `unify/SPLIT1_RESULTS.md` |
| 36 | orbifold tower: 54 allowed terms, 0 baryon-violating (HIT) | Kawamura (hep-ph/0012125); Hall and Nomura (hep-ph/0103125) | `unify/TRIPLET_C1_RESULTS.md` |
| 37 | molecular probe: density `0.9985`, cohesive energy `10.05` kcal/mol (on main) | mW water, Molinero and Moore 2009 | `engine/crates/holon-render/src/mw_water.rs` |
| 38 | shallow-water solver: period to `0.0014 %`, plateau and shock (on main) | linear standing wave; Stoker 1957 | `engine/crates/holon-render/tests/km_referees.rs` |
| 39 | molecular core: cohesive energy, lattice constant, moduli within 10 % (on main) | Stillinger–Weber Si; Sutton–Chen Ag, Au, Cu | `species_md.rs` |
| 40 | phase map on matter–antimatter (a note) | Sakharov; asymmetric dark matter; Davidson–Ibarra floor | `OBJECT.md` |
| 41 | two-portion dark energy, one shared variable (a note) | expansion–growth consistency relation | `omega/COSMOS_TWO_PORTION.md` |
| 42 | conserved fields with a short record are a closed view (a note) | Mori–Zwanzig projection | `OBJECT.md` |
| 43 | the commutator of two frames is an AND gate; NAND trees of depth `d` in `6 · 4^d − 5` frames (HIT) | Barrington 1989; Ablayev, Moore, Pollett (arXiv:quant-ph/0201139) | `omega/BARRINGTON1_RESULTS.md` |
| 44 | the walk of the palindromic frame, its band `cos w = cos k1 cos k2 cos k3` and one cell per frame | Cedzich, Joye, Werner and Werner (arXiv:2408.02108, eqs. 5.15 to 5.17) | `omega/OFFSET1_RESULTS.md`; `lean/CIRISHolon/OffsetWalk.lean` |
| 45 | the palindromic order `A B C B A` | Fillion-Gourdeau, MacLean and Laflamme (arXiv:1611.05484); Strang 1968 | `engine/crates/holon-closure/src/walk3.rs` |
| 46 | the one-pass walk in three directions and its clock, the `d = 1/2` end of the offset family | Bialynicki-Birula (hep-th/9304070); Chandrashekar; Mlodinow and Brun (arXiv:1802.03910) | `omega/OFFSET1_RESULTS.md` |
| 47 | a one-pass walk is uneven by direction at first order; the palindrome removes it | Mlodinow and Brun (arXiv:2506.20136) | `omega/OFFSET1_RESULTS.md` |
| 48 | the order of the directions turned from frame to frame | Strang 1968; Ryu, Jones and Frank 1995; Asbóth and Obuse (arXiv:1303.1199) | `lean/CIRISHolon/Tower.lean`, `thirds` |
| 49 | return times `1, 2, 3, 4, 6` | the crystallographic restriction; Niven 1956 | `lean/CIRISHolon/Tower.lean`, `eight_return_times` |
| 50 | three orderings as three colours; charge as a count over three | Harari 1979; Shupe 1979; Furey (arXiv:1603.04078); Bilson-Thompson (hep-ph/0503213) | `omega/COLOUR1_RESULTS.md` |
| 51 | one generation as a five-bit word; the charge formula in bits | Wilczek and Zee 1982; Mohapatra and Sakita 1980; Baez and Huerta (arXiv:0904.1556); Hamilton and McMaken (arXiv:2307.01243, eq. 5) | `omega/FRAME_SIXTEEN1_RESULTS.md` |
| 52 | the frame read backward is the mirror walk | Stueckelberg 1941; Feynman 1949 | `lean/CIRISHolon/StraightLine.lean`, step 4 |
| 53 | reflection at a boundary in time, none for a matched change | Morgenthaler 1958; Moussa et al. 2023; Segal et al. (arXiv:2605.15632) | `omega/DRIFT1_STAKE.md`, `DRIFT1_AMEND1.md` |
| 54 | a fixed lattice with interactions slows the electron against light | Collins, Perez, Sudarsky, Urrutia and Vucetich (gr-qc/0403053) | `unify/LORENTZ1_RESULTS.md` |
| 55 | the two read orders differ at first order and agree at constant strength | Lie; Trotter 1959; Strang 1968; Suzuki 1976 | `baryo/overshoot1/CONST_TAU_WALK.md` |
| 56 | the excess keeps its start at strong washout | Engelhard, Grossman, Nardi and Nir (hep-ph/0612187); Bertuzzo, Di Bari and Marzola (arXiv:1007.1641) | `omega/FIRST_HEAT1_RESULTS.md`, `FIRST_HEAT2_RESULTS.md` |
| 57 | `n/N = tanh(3t/2N)` | the flat matter plus Lambda solution; Carroll, Press and Turner 1992 | `omega/DERIVE_N_NOTE.md` |
| 58 | the Friedmann relation from heat on the horizon | Cai and Kim (hep-th/0501055); Jacobson (gr-qc/9504004) | `OBJECT.md` |
| 59 | the lightest neutrino from the dark-energy scale | Fardon, Nelson and Weiner (astro-ph/0309800); Addazi and Meluccio (arXiv:2604.26982) | `omega/FRAME_JOIN1_STAKE.md` |

The count: 79 hits, 30 also convergent findings, 53 ledger rows, NEW zero; rows 37 to 42 stand
outside the count, and rows 43 to 59 are in it. Rows 44 to 59 are convergent findings of the frame, each
with its citation and what was read of it in `PRIOR_ART.md`; the hit count is unchanged by them. The 79th hit is OFFSET-1 (`omega/OFFSET1_RESULTS.md`),
whose one-pass end is credited in `PRIOR_ART.md`. The hits are listed with their stakes in the records under `conformance/`.

## Positions

| position | what it rests on | ends it |
|---|---|---|
| W1: the cross-face law is substrate-general | 21 or more held-out exact rationals | one held-out substrate where a staked exact rational is off |
| W2: mixing quantization is a ring phenomenon | the `√2` and `√3` dichotomies | an in-ring unitary with intermediate modulus where quantization is staked |
| W3: one frozen Ω continues by lawful extension, never format replacement | six rules: definable, functorial, conservative, parameter-free, domain-independent, preregistered; `omega/TOE_NULL1_RESULTS.md` | a domain requiring a format replacement |
| W4: search, select, price holds everywhere the square does | three rungs: the molecule, the fluid's chart, the fluid's flux | a tier whose object is a mixed direction; a coupling outside budget |
| W5: selection and cross-view moves are one recursion of `Factors` | the QVM `views.rs`, `INTERFACE.md`, the scene certificate | reuse breaking bit-identity; a view pair violating `|a_A − a_B| ≤ ε_A + ε_B + τ` |
| the selection rule in compression form | 20 of 20 on plants | a blind pass on an unread carrier is owed |
| the frame: the geometry of the walk forces the speed of light, the thirds, antimatter and one generation, and derives dark energy and dark matter | `STEELMAN.md`, the fair table: 15 of 18 against 7 and 2 | any test in `STEELMAN.md`, "What would end the frame" |

## Credits and priority

- Closure, autonomy, defect and organisational closure: Barnett–Seth, Rosas, Shalizi–Crutchfield,
  Krakauer, Montévil–Mossio, Kolchinsky–Wolpert, Kabernik, Dittrich, Livine (`omega/PRIOR_ART_CONVERGENCE.md`).
- "Six Birds" (Tsiokos; arXiv 2602.00134, 2604.03239): the same objects reached independently.
- The variational search for closed views: Wu and Noé (VAMP, 2020), after TICA and Markov-state models.
- The selection rule: the information bottleneck and the causal state of computational mechanics.
- Adaptive circuit dispatch: García; de Colnet et al. Certified Pauli propagation: arXiv 2510.22311 and 2611.15080.
- GF2 referees: arXiv 2606.14842, 2609.28634 (SU(2) lattice-gauge magic), 2601.08825 (string breaking).
- This stance claims the synthesis as one extending, kill-disciplined instrument; every
  convergence is evidence the object is real, never a claim of priority. Notes: `PRIOR_ART.md`.

## The position in one paragraph

On exact finite models the closure defect is an order parameter, the maintenance cost is a law
that predicts across three domains, and the identity is act-relative; on thermal carriers the
object is found by the slow-mode search and selected by its consumer. A thing has a static core
carried by conservation and a small organised portion that is closed and priced, and when a
found view leaks the leak names the next one. Every physical measurement here is a hit, convergent
with known physics and credited by name, and the frame derives what the other theories assume.
The position is that this holds everywhere the square does; `STEELMAN.md` holds the argument.
