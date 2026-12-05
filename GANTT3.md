# GANTT3 — where the programme stands, 2026-12-05

*`GANTT.md` is the build graph. `GANTT2.md` is the plan by tier.
This file is the third view: the LIVE FRONTS as of today, what each has read, what it still
owes, and what closes it. It is rewritten, not appended. The previous text (2026-12-03) is in git at `5088775b`. Every claim cites its record.*

## 0. In one paragraph

The frame's epoch is where the forces unify. The frame's own walk puts the origin of matter at
`1.25e16` to `1.85e16` GeV (`OBJECT.md`, "The frame's own walk: the measured result"), and at
that scale the engine finds the three gauge couplings meeting at two loops (inside the window
for superpartners at 833 to 2764 GeV on one particle content (`ONE_CONTENT1_RESULTS.md`); at 3 TeV, `M_U = 1.044e16` GeV, `1/α_U = 26.03`). It finds SO(10)'s 16 as the smallest single home of one
generation, with `sin²θ_W = 3/8`, and the generation's charges as the unique answer of their
size. From one Yukawa coupling fixed by the tau mass it gives the top mass at `174.8` GeV
(measured `172.57`), the strong coupling at `0.1196` (measured `0.1179`) and the proton mass at
`0.977` GeV (measured `0.938`). The same walk joins the matter excess to dark energy: its final
horizon is `1.979e61` cells, within a factor of `1.93` of the measured `1.026e61`, and it gives a
lightest neutrino of `2.24` meV. The record now holds 79 hits (stakes of the project's own, met)
and 37 convergent findings (`STANCE.md`; `TIERS.md` §7).

## 1. Live fronts

| front | state today | next | what closes it |
|---|---|---|---|
| **The unification lane** (`engine/crates/holon-unify`; `conformance/unify/`; `TIERS.md` §7) | banked, fifteen campaigns: GROUP1, CHARGES1, RUNNING1, MASSES1, SPECTRUM1, GENERATIONS1, LINKS-1, CELL1, ORDER_LIMIT1, TRIPLET1 (pull request #124: the couplings fix the colour-triplet Higgs at a median `6.17e15` GeV and pin the Dimopoulos–Wilczek effective mass to it; `p → K⁺ ν̄` median `6.6e26` yr) and LORENTZ1 (pull request #125: the photon's speed unrenormalised exactly on the split walk, `κ = −3.063`; Cayley walk `−4.690`), then RCHARGES1, SPLIT1, TRIPLET-C1 and LORENTZ2 (next row); 77 hits and 36 ledger rows over the whole record (`STANCE.md`) | LORENTZ-3C's regulator ladder on the GPU instrument against the band price `0.02051` (`LORENTZ3C_ROUTE_R.md`); then the partners' loop on the beat and two loops | each staked before its run |
| **The frame** (`FRAME.md`, `PREDICTIONS.md`, `OBJECT.md`) | the law of step order (12 of 12 cells); the fixed-duration walk; FRAME-JOIN-1 (`r = 1.929`); the lightest neutrino `2.2404` meV, normal ordering `61.36` meV under `64.2`; washout above 46 met blind at `K = 55.25` | campaigns 34 to 39 (`CAMPAIGNS.md` H): the light quarks' thresholds, the seesaw neutrino at `M*`, why three families, the order coefficient at `K = 261` | each staked before its run |
| **The beat and the word** (`conformance/omega/`: KERNEL-READ-2, BEAT-CYCLE-1, MASS-PERIOD-1, RENT-CUT-1, DIAL-1, DIAL-2, COLOUR-1, OFFSET-1, BARRINGTON-1; `STEELMAN.md`) | the frame is the one even-handed member of its family and the only one whose top speed is round (an offset adds exactly `- sin k1 sin k3 sin(2 d k2)` to the clock and lets a diagonal reach `1.2247`); two frames that do not commute make an exact AND gate, and frames of the 8-grid and finer run NAND trees (the walk-as-computer line beyond this is held by the lead); a beat of three frames with the axes turned; a read after one or two frames leaves `0.333334` and `0.666666`; an influence alike on the three axes leaves the shares, one on a single axis moves them by `-2z, +z, +z`; colour as the turn of the beat, one of each colour keeping its charge (`0.00003` against `0.011`); the read model's turn is zero at one momentum, the node with one speed in all three directions, and the other 35 nodes lose flavour coherence with a half-life of `142` beats (NODES-READ-1); upkeep `7.873 %` per beat; the kernel read tier and S1 on the cycled beat built and in review (pull requests #168, #170) | the turning law derived from the walk (campaign 100b); the one-loop speeds on the beat, forward and reversed (LORENTZ-3, campaigns 44, 79); the two beat bits and parity in the walk (campaign 90); the cycled walk's coarse law (campaign 106); the constant drive at a longer history (campaign 105) | one speed left by the read, and the loop on the beat staked before it is read |
| **The ladder story** (`docs/ladder/`, pull requests #112 to #121) | every scene a live engine simulation drawn only through `holon-draw`: the walk (`holon_closure::walk`), water (`holon_render::tip3p`), the drop and the grass (`ciris_sim_core::ambient`), the horizon clock (`holon_closure::frame::horizon_fraction_step`), which stops at the far end; one bottom dock with a live engine line; touch never pauses | the cosmos scenes on `sim/cosmos` (`ciris_sim_core::gravity`: N-body, Kepler, the solar system, a galaxy, the Zel'dovich web) | the scenes live on the deployed page, moving through every hold on a phone |
| **The stabilizer-rank board** (`conformance/rank/`; `unitaryfoundation/stabrank`) | witness equivalence answered: two classes of rank-6 decompositions of `|H⟩^⊗6`, the V-split class not on the board; upstream #207 merged 2026-12-01 18:38 UTC (`qubit_sqrtT` `m = 8, 9, 10`, `χ ≥ 7`) and #210 merged 2026-12-01 23:45 UTC (`qubit_H` `m = 8, 10`; cat `m = 9, 10`), both approved by the maintainer; #212 merged 2026-12-02 with all checks passing (the V-split class at `qubit_H` `m = 6`, with a checker) | #212's review; campaign 50 (the entangling Cliffords that fix `|H⟩^⊗6`) | upstream's review of #212 |
| **Stabilizer fidelity** (`conformance/rank/STABFID45_RESULTS.md`) | exact `F` banked to `n = 10`; STABFID-6 (campaign 8) drafted | arm B, the 4-qubit inequality | the lead's word on the blind arm |
| **The fold below the atom** (`conformance/crystal/`) | VACUUM-GAP-1: the chain's "massless" gap excess is its hidden mass (four hits); LINKS-1 brings SU(2) and SU(3) onto the same chain | the meson masses past `x = 16` (campaigns 29 and 37); GF2, the hadron box | their own stakes |
| **The drawing engine** (`engine/crates/holon-draw`) | thirteen record kinds on both browser backends; the twin, CEWPOS and this repository's pages on it | a native backend (issue #9) | one engine that draws only holons |
| **The scaffold** (`engine/SCAFFOLD.md`, `engine/kernel/`) | one hand-written WebAssembly kernel in which each tier's carried state is the draw list. S0, cells and photons: gates K1 to K8 and X1 to X3 green, 5,188 bytes, 7.2 µs a frame, 19 times smaller than the compiled referee. S1, cells in three axes: gates J1 to J7 and Y1 to Y3 green, `V = 0.157947` on all three axes, 2.1 ms a fine frame. S2, charge and the links: an SU(2) chain stepped by its exact propagator, an open colour charge refused, gates 8 of 8. S3, the nucleus on a DECLARED table of ten measured rows: carbon-12 binds at `92.1617` MeV, a frame asking for the inside is refused, gates 7 of 7. S4, the atom: ACUITY-B's scene inside the kernel with its own exponential and the timestep's refinement, the record reprinted (974,848 pairs fine, 3,153,920 skipped, 56 transitions, `work.acuity +8.048375e-3` Ha), a derived curve beside the DECLARED one, gates 8 of 8, plants 15 of 15; the kernel is 105,253 bytes (`S0_RESULTS.md` to `S4_RESULTS.md`) | S5, the molecule and the fluid, and a row born across the frame's face; the first table swaps (the couplings, the nucleus path); the buffer swap in S1; S2's table packing | each step's gates and plants, then one declared table swapped for a derived one at a time |
| **Closing the proton** (`conformance/unify/RCHARGES1_RESULTS.md`, `SPLIT1_RESULTS.md`) | `Z_4^R` is the one symmetry that forbids the decay, and no four-dimensional texture keeps it (0 of 1,726); heavy scalars clear the bound from 150 TeV only with the bottom threshold gone. TRIPLET-C1 (`TRIPLET_C1_RESULTS.md`): one boundary in place of the triplet, seven stakes met; 3,649 of 3,851 survivors solved by a short tower, `M_c = 7.830e15` and `M_s = 9.994e15` GeV at the median; the proton stable at tree level with matter on the horizon wall | LORENTZ2 read (`LORENTZ2_RESULTS.md`), four stakes met: the partners' loop adds to the electron's slowing on the walk (Yukawa part `0.0885434`, `1.141` times the gauge part; `kappa = -6.5584`). What restores the electron's speed, staked next. A run of the tower at Hall and Nomura's spectrum, to reproduce their `alpha_s = 0.118` | the triplet's read refused at the horizon with `Z_4^R` unbroken inside |
| **The declaration standard** (`standard/`) | `holonc --check --vectors` gates every root-document quote | the freeze | the lead's merge |

## 2. Owed, in order

0. The band price's ladder (LORENTZ-3C, arms N, K, V, F), the partners' loop on the beat and two loops (campaigns 44, 108, 87); the node read (campaign 100); then the two beat bits (campaign 90).
1. The first declared-to-derived swaps: the couplings table, then the nucleus path (the hadron, the two-nucleon law, the shells), each staked before its run.
2. S5 of the scaffold: the molecule and the fluid.
3. The digest set at this merge's green main, sent to the Constitution.
4. Campaigns 34 to 39 and the restoring term of 44, each staked before its run.

## 3. Standing rules, so they are not repeated

- A view of where the programme stands that is not rewritten goes stale silently; this file is
  rewritten when a front closes or a date passes.
- A push is banked when the `verify` run is green; the prereg audit runs before a freeze is
  committed.
- Root documents carry results and open campaigns. A document that has grown by dated appends is
  moved whole into `archive/` and written fresh; run records stay in `conformance/`.
- A live root document is cited by section name, never by line number.
