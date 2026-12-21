# Tiers and water: what the record says

Written 2026-12-21 for the research lead's question: "The walk defines what is inherited by the tier above. Water is 3
tiers up? Look at meshing/acuity and how the object scales to the phase of the reader". It reads the record in the
worktree `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel` at `b523fe77`. Nothing in the
worktree was changed.

Paths are relative to that worktree, with three short prefixes: `WO/` is `conformance/water_observatory/`, `RX/` is
`conformance/unify/reader_explore/`, `REG/` is `standard/registry/`. `cube-port.md` is
`/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md` and `world-model.md` is
`/tmp/claude-0/s/139123152730/scratchpad/design/world-model.md`.

The arithmetic of this reading is three Node programs in `/tmp/claude-0/s/139123152730/scratchpad/work/tiers/water3/`
(`units.mjs`, `units2.mjs`, `ladder_rungs.mjs`, run under `nice -n 19`). A length or a time goes into the walk's units
with the cell `1.794161e-35 m` and the frame `5.984677e-44 s` (`conformance/omega/FRAME_SUMMARY.txt:27-28`, as
`world-model.md:193` quotes them). Their ratio is `2.997925e8 m/s`: one cell a frame. A tier "by length" is `log_3` of a
width in cells and a tier "by time" is `log_3` of a span in frames, as `RX/tier-reader/REPORT.md:234` counts them.

## 1. The answer, in five sentences

1. By the record's own definition, "A tier is a Closed view of the tier below that its consumer carries"
   (`OBJECT.md:29`), the water molecule is three tiers above the fold below the atom (fold, nucleus, atom, molecule,
   `TIERS.md:71-74`; on the kernel S5 is three rungs above S2, the rung with the fold's closure rule,
   `engine/SCAFFOLD.md:229-232`), the fluid element is four and the continuum five, and no record counts water from the
   walk, because the walk reaches the fold only on a 1+1D chain (LINKS-1 and S2, `TIERS.md:71, 330`) with the
   three-dimensional box owed (GF2, `TIERS.md:296`); the earlier search's 52 is the paper's other sense of tier, a reader
   `3^j` cells wide and `3^j` frames long (`papers/one_walk/one_walk.tex:881-882`), in which the O-H bond is tier `51.83`
   by length while water's own motions are tiers `59.99` (the 2.5 fs step) to `65.44` (1 ps) by time.
2. What the tier above inherits is the tier below's closed coarse update as its own step ("the coarse tier's fine step
   must be the fine tier's coarse update", `lean/CIRISHolon/Tier.lean:38-40`), handed up as conserved totals with the
   rest banked and only as a closed record (`engine/SCAFFOLD.md:121, 252-257`); on the walk that update is the walk
   itself at three times the cell, closed to rounding for the driven frame (at most `7.9e-17` on random states, L = 6,
   12, 18) and at third order in the wave number for the beat (`RX/tier-reader/REPORT.md:11-12`), so the walk's reader
   tiers repeat one law, while the physical tiers repeat "the procedure, not the law" (`TIERS.md:57`).
3. The object scales with the reader's acuity through one allocator that spends the reader's budget on which holons run
   fine and which are carried coarse on their totals, every change ledgered and a composite handed up whole or refused
   (`engine/SCAFFOLD.md:10-13, 121, 129-135, 391, 498`), "the observer's frame ≡ allocation, not thinghood" (`OBJECT.md:303`),
   measured by ACUITY-B at `0.0176` bohr off the full dynamics with `76.4 %` of pair evaluations skipped (64 hydrogen
   atoms at 10 bohr, 2,048 steps, `WO/ACUITY_B_RESULTS.md:12-24`); it scales with the reader's phase, its place in the
   15-step beat, "a time in the cycle. It is not a cell" (`standard/HSL-DRAFT.md:430-433`): a read at places 5 and 10
   holds `0.333120` and `0.666510` of the read at 15 (`engine/kernel/S1R_RESULTS.md:9-14`), and a wider reader's view of
   the walk closes only at its own frame ends, at third order, and is open at first order between them
   (`RX/tier-reader/REPORT.md:14, 230`).
4. Water's viscosity is in the record only on a fitted model of water, never on the walk: the driven read
   `η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴` Pa s, spread `[3.9, 5.0]`, overdamped, from a 50 m/s transverse drive on 432 rigid
   waters at a 293 K target, three seeds, equal to the equilibrium read on that box (`WO/RESPONSE1_RESULTS.md:17,
   67-70`), which `TIERS.md` enters at the fluid-element and continuum rows as "MEASURED once ... the cube's dynamics
   FENCED" (`TIERS.md:75-76`); it is `2.28` times under water's `1.002` mPa s at 20 °C (`REG/ladder.drop.json:5`;
   `units2.mjs`) and rises as the wave number falls (`WO/VIEW_SEARCH_RESULTS.md:13`), `η(k → 0)` is owed to campaign 27
   (`CAMPAIGNS.md:1678-1681`), and no kernel of the walk gives a viscosity (`RX/kinetic/REPORT.md:9`,
   `RX/tier-reader/REPORT.md:294`).
5. The right run is the scaffold's, tier by tier: S0 to S4 are built; S5 (144 rigid TIP3P waters, "DECLARED law, derived
   coarse law", the fluid element handed up whole) is staked in `engine/kernel/SPEC_S5.md` with no fragment written
   (`engine/SCAFFOLD.md:498-504`); the viscosity is then a run owed, RESPONSE-1's driven transverse read made on S5's
   recorded walks, as RESPONSE-1's staggered chart is "a reader of recorded walks and not a kernel step" (`:575`), and its
   long-wave value needs 8,000 to 67,000 waters (`WO/SEAM_NS0_REVIEW.md:83-85`); water from the walk itself waits on the
   electron (campaigns 131, 44), a derived nucleus (28), and a carrier with conserved momentum in a stationary state
   (A11), none of which the new kernel family holds (`engine/kernel/SPEC_READER.md:401`; `RX/kinetic/REPORT.md:118`;
   `RX/collective-kubo/REPORT.md:14`).

## 2. The tier chain from the walk to the cube

One row a tier, bottom up. *Derived*: a derivation stands on the record. *Run*: a kernel or the engine computed it.
*Measured*: a certificate or read on the engine's carriers. *Declared*: put in. *Owed*: a campaign or task names it.

| row | register name | what it is | takes from below: relation, kept | closure and price, with regime | instrument | link |
|---|---|---|---|---|---|---|
| S0 | none; `REG/ladder.one_cell.json` draws the walk as a `rung` (`:10, 69-71`) | the walk on one axis, "cells and photons" | nothing: the bottom | coarse law "the limit law of the walk itself (Konno)", second moment `(1 − b) t²` (`engine/SCAFFOLD.md:163-167`); K3 within 2 % at `a = 0.9`, frame 300 (`:179`); fine exactly when `cpp ≤ 1.0` and `budget_work ≥ 601` (`engine/kernel/SPEC.md:123`) | kernel S0, 5,188 bytes, 9 gates (`engine/SCAFFOLD.md:227`) | derived, run |
| S1, S1R | none | the walk in three axes; the read at a place in the beat | the same walk; coarse law "one derived number, `V`" (`engine/SCAFFOLD.md:273`) | a read at places 5 and 10 holds `0.333120` and `0.666510` of the read at 15, off `0.0639 %` and `0.0235 %` (`engine/kernel/S1R_RESULTS.md:9-14`, the gate's scene) | kernel S1, 9,707 bytes (`engine/SCAFFOLD.md:228`); S1R | derived, run |
| reader tiers `j = 1, 2, 3` | none; the draft `walk.tier` is a `rung` (`world-model.md:1046, 1050`) | the same walk read `3^j` cells wide and `3^j` frames long (`papers/one_walk/one_walk.tex:881-882`) | the coarse step is the fine coarse update (`lean/CIRISHolon/Tier.lean:38-40`); per block `a = sum × 0.19245008972987526`, `W`, `D = W − a²` (`engine/kernel/SPEC_READER.md:195-200`) | driven frame closed to `4.4e-17` to `7.9e-17` (random states, L = 6, 12, 18); fine beat `23.8` to `31.3 r³` per beat; tier 1 `30.96 r³`, tier 2 `855 r³`; mid-frame `0.72 r` to `1.31 r` (`RX/tier-reader/REPORT.md:11-14, 94`, free walk, plane waves); price "`eps_j -> eps_infinity + O(3^-j)` for any massless walk ... **Equal price per tier is forced**" (`conformance/omega/RIPPLES1_STAKE.md:268-276`) | `kernel_relational_simd.wasm` (`fd_*`) through the explorer's scripts; kernel tier `engine/kernel/SPEC_READER.md`, "DRAFT, not frozen, not reviewed" (`:3`) | derived (`ForcedThree.tripled_is_driven`, RIPPLES-1 C6), run, kernel tier owed |
| S2; `tiers.fold` | `REG/tiers.fold.json`, `recorded`, nothing below | charge and the links: the fold's closure rule | on the kernel "the gauge links on the walk" (`engine/SCAFFOLD.md:229`); off the kernel "the strong link on the walk's chain", slopes `0.749997` and `1.333328` (`TIERS.md:330`) | Casimir within `1e-9` of 0, 0 and 2 at every frame of three 64-frame runs (`engine/SCAFFOLD.md:322`); a record handed up only as a colour singlet (`:252-257`); dropped "none priced", window "not measured", "MEASURED on 1+1D only" (`TIERS.md:71`) | kernel S2, 72,539 bytes | derived on a chain, 1+1D; the three-dimensional hadron box owed (GF2, `TIERS.md:296`) |
| S3; `tiers.nucleus` | `input`, below `tiers.fold` by `context` | hadron and nucleus | nothing: "`Z`, `N` (proton and neutron number), mass, spin, charge radius, all declared inputs" (`TIERS.md:72`) | none | kernel S3, ten DECLARED rows, 74,243 bytes (`TIERS.md:374`; `engine/SCAFFOLD.md:230`) | declared; the derived nucleus owed (campaign 28, `CAMPAIGNS.md:1682-1685`) |
| S4; `tiers.chemistry` | `recorded`, below the nucleus by `context` | atom to chemistry: exact FCI cores and the derived force law | `(Z, A)` from S3's table, refused otherwise (`engine/SCAFFOLD.md:391`) | `2.10` mHa RMS against its own minimal-basis Hamiltonian, in sample on 65 geometries (`TIERS.md:73`); a composite's closure defect at most `1e-2` of the well (`engine/SCAFFOLD.md:391`) | engine `holon-chem`; kernel S4, slot 0 Morse DECLARED, slot 1 STO-3G FCI derived, 105,253 bytes (`engine/SCAFFOLD.md:231`) | derived on declared nuclei, measured, run |
| S5; `tiers.molecule` | `recorded`, below chemistry by `function`: "the rigid unit's coordinates are a molecule's centre of mass and its orientation, read from its atoms" (`REG/tiers.molecule.json:17-21`) | the rigid unit, six degrees of freedom | the atoms' positions | certified strict: held `893.8` fs against the staked `834` fs window, 0 of 111 controls, seed `0x53415425`, 17.5 ps (`WO/CENSUS_RESULTS.md:19-29`), on the 12-atom scene (`TIERS.md:74`); vibrations dropped at `+0.325 ± 0.099 kT` per water (`TIERS.md:74`) | engine all-atom walks; kernel S5a staked, TIP3P "DECLARED law, derived coarse law" (`engine/SCAFFOLD.md:504`) | measured on the engine; on the kernel declared and owed |
| sector | the hydrogen-bond network, `sector` | "a closed sector, not a level" (`TIERS.md:94-96`) | none | closed: cross-block at most `0.007` against a bar of `< 0.2`; carried: no, "increment to the momentum law exactly `0` on three walks" (`TIERS.md:83`) | engine | measured |
| S5; `tiers.fluid_element` | `tier`, the register's only one (`REG/tiers.fluid_element.json:7`; `standard/HOLON-DECL.md:190-194`); below the molecule by `function` (`:15-24`) | conserved densities, momentum on the faces | a count of molecules per cell and a momentum sum near each face (`REG/tiers.fluid_element.json:21-22`) | closure `D = 0.180`, SE `0.058`, rigid operator driven at 200 m/s, three longitudinal arms, 36 cycles pooled, 8 cells (`WO/RESPONSE1_RESULTS.md:13`); price `0.039 ± 0.0073` carried, 293 K, three seeds, lag 1 ps, budget `0.02` (`REG/tiers.fluid_element.json:147, 219-220`); window `(0.0033, 0.039)` (`TIERS.md:75`); carried by `own_next_state`, "the block's next state", not by the tier above (`REG/tiers.fluid_element.json:185, 212`) | engine `holon-lens::staggered` (`TIERS.md:75`); kernel S5a carries a cell's molecules on the cell chart (`engine/SCAFFOLD.md:498, 575`) | measured; on the kernel owed |
| continuum, the cube; `tiers.continuum` | `recorded`, below the fluid element by `context` (`REG/tiers.continuum.json:7, 17`) | the hydrodynamic fields | none checked: "Nothing here is derived from the fluid element by a checked relation" (`:40`) | `η(0.27 Å⁻¹) = 4.4 × 10⁻⁴` Pa s, once (section 5); "the cube's dynamics FENCED" (`TIERS.md:76`) | engine | measured once; fenced; owed (campaign 27; `TIERS.md:300`) |

From the walk to the cube: two rungs derived and run (S0, S1), the walk's reader tiers derived and run on the explorer's
scripts with their kernel tier a draft, one rung derived on a 1+1D chain (S2), one declared (S3), one derived on
declared nuclei (S4), one certified tier (the fluid element) and two measured recorded rows (the molecule, the
continuum) on the engine's Rust carriers. The kernel carries S0 to S4. S5 is staked (`engine/kernel/SPEC_S5.md`, commits
`a148983e`, `4b735994`, `65e35171`); its code `src/99_water5.wat` is in neither this worktree nor the merged
`scaffold/s5` parent `65e35171` (`git ls-tree`), the merge `b6bc48ad` kept main's 500-page kernel against the
contract's 489 pages, and `CAMPAIGNS.md:1833` places further `scaffold/s5` work in bank refs, of which this clone holds
none (`git for-each-ref refs/bank`: 0).

Off the chain by its own first law: the lattice-gas tier, "not a view of the molecular dynamics and ... never composed
through `closed_comp` as if it were" (`conformance/mesh/LG_PREREG.md:32-33`). Section 4 reads it.

**Water's place, counted from each base the record uses.**

| counted from | water's place | by whose definition | source |
|---|---|---|---|
| the fold below the atom | molecule 3, fluid element 4, continuum 5 | `TIERS.md`'s tower: "The ladder is six tiers" | `TIERS.md:71-76, 94` |
| the fold, as the workbench's bands | molecular 3; the cube 3 above molecular | the page's bands, of which atom, nucleus and fold are "None of the three ... a certified tier under the band-flip law" | `WO/WORKBENCH_FSD.md:518, 644-653` |
| S2, which "adds a third tier" | S5 three rungs up | the kernel's rungs | `engine/kernel/SPEC_S2.md:3-4`; `engine/SCAFFOLD.md:229-232` |
| S0, the walk on one axis | S5 five rungs up, the sixth | the kernel's rungs | `engine/SCAFFOLD.md:227-232` |
| T0, "vacuum / QVM / exact arithmetic" | molecules T2; "nuclear classical dynamics on T2" T3; condensed phases T5; continuum T6 | the observatory's ladder, "each rung = one commuting square, certified" | `WO/OBSERVATORY_BRIEF.md:44-54` |
| the walk's rung `ladder.one_cell` | `ladder.water` 14 rungs up; every link `context`, `shared_edge` or `theory_change`, none `function` | the drawn ladder, 24 rungs | `REG/ladder.*.json`, `span_z` and `below` (`ladder_rungs.mjs`) |
| the walk, the paper's reader tier | O-H bond `51.83` by length; water's motions `59.99` to `65.44` by time | `log_3` of cells or frames | section 3.6 |
| the walk, the register's standing | none: no certified tier stands between the walk and the molecule | a `tier` owes "a closure certificate, and a `price`" | `standard/HOLON-DECL.md:173, 190-194` |

"Three tiers up" holds from the fold (`TIERS.md`), from S2 (the kernel) and, for water's molecular dynamics, from T0
(the observatory). No record counts it from the walk.

## 3. The two senses of "tier"

### 3.1 The paper's reader tier

The paper uses the word at two places, line 787 ("the hand-written kernel against its reference, tier by tier") and
Ruling 2.37 (lines 881-893). Ruling 2.37 (d): "Proved, on the tiers' definition: a frame of tier $j$ is $3^j$ frames, so
a beat of tier $j$ is $3^{j+1}$ frames, and the tiers run at once: by the end of tier $m$'s beat every tier below has
ended its own" (`papers/one_walk/one_walk.tex:881-882`). In Lean: "tier `j` runs frames of `3^j` frames, so its beat is
`3^(j+1)` frames, and a tier's frame holds whole beats of every tier below" (`lean/CIRISHolon/RipplesWrite.lean:11-12`),
`beatEnd` and `tier_beat` (`:44-49`), `whole_below` (`:51-55`), `held_iff` (`:57-60`).

The tier's cell and frame grow together: "C6's tiers, which run `3^j` frames over blocks `3^j` cells wide, so every tier
keeps one tier-cell per tier-frame" (`conformance/omega/RIPPLES1_STAKE.md:47-48`, witness `cone_frames`,
`lean/CIRISHolon/StraightLine.lean:356`). The factor 3 is derived from the beat: "an isotropic tier needs a whole number
of beats ... exactly when `3` divides `f` ... and `3` is the smallest" (`conformance/omega/RIPPLES1_AMEND1.md:83-86`).
On the free walk the law is the same at every tier: "the coarse reader's walk is the same walk at three times the cell,
and nothing else" (`RX/tier-reader/REPORT.md:12`). The index is `j = log_3(cells)` (`:234`); the whole tiers under the
horizon are `j = 0` to `127`, and `N` sits at `127.78` (`:257`).

### 3.2 The register's tier

"**A tier is a Closed view of the tier below that its consumer carries.** The **consumer** is whatever reads the view:
the law of the tier above, the owed answers of a node in a causal kernel, the frame in a renderer, a downstream reading
in a generated scene" (`OBJECT.md:29-31`). "A **holon**, operationally, is a certified sufficient statistic at an acuity:
the smallest closed view its consumer cannot remove within its budget, with a price for what it drops" (`:33-34`).
*Closed* "means the view predicts its own next state within a stated budget"; *Carried* "means the consumer of the view
... loses more than the budget when the view is taken away" (`TIERS.md:27-30`). A `tier` standing owes "TWO things: a
closure certificate, and a `price` that reads carried for the consumer named in `carried_by`" (`standard/HOLON-DECL.md:173`).
"What is shared across tiers is the procedure, not the law. Each tier's law is forced by its closed view
(`closure_determines_dynamics`) and is different on every tier" (`TIERS.md:57-58`). "The ladder is six tiers" (`:94`).
One row is declared a `tier` (the fluid element); the others are `recorded` (`standard/HOLON-DECL.md:190-194`).

### 3.3 Where they meet

- **The stacking theorem.** "**Stacking**: a tier over a tier is a tier — the coarse tier's fine step must be the fine
  tier's coarse update, and the composite certificate is `closed_comp`" (`lean/CIRISHolon/Tier.lean:38-40`;
  `closed_comp` at `lean/CIRISHolon/Tiers.lean:36-44`). This is the lead's sentence in the record's form: what the tier
  above inherits is the tier below's coarse update. The reader tier's contract rests on it: "A stack of views is closed
  by composition: `Tiers.closed_comp`, `Tier.stack`, `Tier.rate_agree`" (`engine/kernel/SPEC_READER.md:13`), and its
  G-RD4 is "`ForcedThree.tripled_is_driven` on the kernel" (`:391`).
- **On the walk the two senses name one object.** The walk's coarse update is the walk at three times the cell, closed
  exactly for the driven frame and at third order at frame ends (`RX/tier-reader/REPORT.md:11-12`). That is a tier in
  the register's sense whose law is the paper's walk again: the one place in the record where a tier is a zoom.
- **RIPPLES-1's C6 builds the paper's tiers from the register's definition and prices them.** "Where it comes from.
  `OBJECT.md`, 'One question': a tier is a closed view of the tier below that its consumer carries; the gap is the value;
  every constant is a price in a regime" (`conformance/omega/RIPPLES1_STAKE.md:262-264`); "Tier `j` blocks space by
  `b_j = 3^j` cells and runs `3^j` frames ... Its price `eps_j(kappa)` is ... the part of the tier's view that the tier's
  own step does not carry ... **Equal price per tier is forced**" (`:268-276`).
- **The register holds no paper tier as a `tier`.** The world model's draft `walk.tier` is a `rung` with a closure
  certificate until its price is measured (`world-model.md:1046, 1050`; run owed O8, `:1185`).

### 3.4 Where they part

- The paper's tier is a zoom of one law at one cell a frame (`RIPPLES1_STAKE.md:47-48`). The register's tier carries a
  different law on every tier, chosen by what its consumer carries (`TIERS.md:57-58`).
- The paper counts by size. The register counts certified boundaries.
- Once walkers meet, even the walk's tier map is open: "The fd_* encounter does not scale with the tier as it stands",
  `0.2207` at the same angle and `1.203e-2` with the angle tripled at mix `0.25` (`RX/tier-reader/REPORT.md:16`, one
  fine beat, L = 18 to 6, `theta = pi/24`, `q = -1/3`; `engine/kernel/SPEC_READER.md:400`).

### 3.5 Other uses of "tier" in the record

- The kernel's rungs: "S2 adds a third tier" (`engine/kernel/SPEC_S2.md:3-4`); S0 to S8 (`engine/SCAFFOLD.md:227-235`).
- "The eight-tier ladder is `stack` applied seven times" (`lean/CIRISHolon/Tier.lean:40`;
  `lean/CIRISHolon/Tiers.lean:4, 39-40`) against "The ladder is six tiers" (`TIERS.md:94`).
- The first frame's rung counts "tier j at frame j" (`REG/ladder.the_first_frame.json:5`), from "reach (3^n - 1)/2 after
  frame n, so tier j closes at frame j" (`:33`). Ruling 2.37 (d) gives tier `j` a frame of `3^j` frames
  (`one_walk.tex:881`). Two clocks carry one word.
- The observatory's T0 to T6, "each rung = one commuting square, certified" (`WO/OBSERVATORY_BRIEF.md:44-54`).
- The mesh's "Single tier": one grain floor `g0` for every shard (`engine/MESH_DESIGN.md:61-67`).

### 3.6 The 52

**Where it came from.** `cube-port.md:575-576`: `bond_cells = 0.957e-10 / 1.794161e-35 = 5.3340e+24`, and
`bond_zooms = round(log_3(bond_cells))`, with `log_3 = 51.826`, printed `52`. It is used at `cube-port.md:549` ("`52`
threefold zooms above the cell") and `:596-597` ("The picture and the molecule are 52 tiers apart"). `cube-port.md:635`
quotes "a holon declared or owed about 52 tiers up" under the source `triple-cell`; neither the banked
`RX/triple-cell/REPORT.md` nor the scratch copy under `/tmp/claude-0/s/139123152730/scratchpad/explore/` holds that
phrase (grep: no hit).

**Its neighbours.** The kinetic explorer's similarity reader has `a = 8.46e-11 m` at tier `51.71` (one walker a cell)
and `52.71` (three) (`RX/kinetic/REPORT.md:113`). The water model's viscous length `ℓ_ν = ν/c_s = 1.2` to `1.8 Å`
(`WO/SEAM_NS0_PREREG_DRAFT.md:115-116`, a draft ruled REDESIGN at `:3`) is tier `52.03` to `52.40`; water's own
`ν/c_s = 6.768e-10 m` at 20 °C (`RX/kinetic/REPORT.md:109`) is tier `53.61`; the 3.1 Å spacing is `52.90`
(`units.mjs`, `units2.mjs`). A different number: `52,004` is the walker gas's sound-like speed `7.707e7 m/s` over water's
`1,482 m/s` at 20 °C (`RX/kinetic/REPORT.md:109, 111`), a ratio of speeds and no tier.

**Does it stand in its own sense?** As arithmetic of size, yes: a reader `3^52` cells wide is `1.159e-10 m`, the size of
an O-H bond (`units.mjs`). As "water is at tier 52", no, for three reasons the record gives:

1. A reader tier's frame grows with its cell (`RIPPLES1_STAKE.md:47-48`). A reader one bond wide (`5.334e24` cells) reads
   frames of `5.334e24` frames, `3.19e-19 s`. Water's times sit at higher tiers: S5's 2.5 fs step at `59.99`, the O-H
   stretch 9.12 fs at `61.17`, the bend 20.9 fs at `61.92`, the free rotation 535 fs at `64.87`
   (`WO/CENSUS_PREREG.md:111-113` for the periods), the census window 834 fs at `65.28`, 1 ps at `65.44`. Water's sound,
   `1,497 m/s` (`WO/RESPONSE1_PREREG.md:79`), is `2.0026e5` under one cell a frame, `11.11` tiers. No one reader tier
   holds water's lengths and water's times; the kinetic explorer says the same of the walker gas: "No tier reads both
   water's `nu` and water's sound" (`RX/kinetic/REPORT.md:9`).
2. The free walk at tier 52 is the walk (`RX/tier-reader/REPORT.md:12`). A reader there reads the walk at `1.16 Å`, not
   a molecule.
3. In the register's sense 52 counts nothing. The register counts closed views carried, and from the fold to the molecule
   there are three.

### 3.7 One word, several things

| word | the things it names | sources |
|---|---|---|
| tier | the paper's reader zoom; the register's closed and carried view; the kernel's rungs S0 to S8; the eight-tier `stack`; the six-tier tower; the observatory's T0 to T6; the first frame's tier clock; the mesh's grain floor | sections 3.1 to 3.5 |
| phase | the reader's place in the beat (`engine/kernel/SPEC_READER.md:7`; `RX/tier-reader/REPORT.md:230`); the coordination phases I, II, III (`OBJECT.md:140-142`); the three phases of a power line (`CLAUDE.md:79`); condensed phases (`WO/OBSERVATORY_BRIEF.md:53`); the phase of a refresh schedule, "The best any phase achieved was 0.466" (`WO/RUNG2_RESULTS_A2.md:117`) | as cited |
| acuity | a pixel test, `cpp ≤ 1.0` (`engine/kernel/src/20_acuity.wat:5-10`); the observer's allocation (`WO/ACUITY_B_RESULTS.md:10-32`); the draw allocator's 1 px tolerance, "not a fidelity" (`standard/HOLON-DECL.md:632-635`); a mesh grain, "every cell refined to observer acuity (512³)" (`engine/MESH_DESIGN.md:22`); the reader tier the cube page shows (`cube-port.md:11, 122`); the QVM dispatch (`TIERS.md:165, 169`) | as cited |
| fluid element | the staggered chart, momentum on the faces (`TIERS.md:75`); S5's element, the molecules of one cell of a 3 × 3 × 4 partition held three closes, on the cell chart, "S5 claims nothing about the chart" (`engine/SCAFFOLD.md:498, 575`); a band of "~µm – m", continuum fields T6, FENCED (`WO/WORKBENCH_FSD.md:647`) | as cited |
| cube | the cube page's periodic box of 18 sites, 9 cells (`cube-port.md:56, 549`); the continuum row (`TIERS.md:76`); the workbench's 1 km band (`WO/WORKBENCH_FSD.md:646`); CUBE-0, framed only on FLUID-1's S (a) with B (a) (`conformance/mesh/FLUID1_PREREG.md:148-150`) | as cited |
| price | "what a certificate charges" (`OBJECT.md:42`); "what the frame loses if this holon is coarse, in the allocator's unit" (`engine/SCAFFOLD.md:124`); the slowing `0.0205139` per unit of coupling (`CLAUDE.md:59`); the closure price `eps_j` (`RIPPLES1_STAKE.md:268-276`) | as cited |
| rent | "what persistence pays" (`OBJECT.md:43`); the driven shear rent `η` (`TIERS.md:75-76`); the one-walker view's loss `R(T)` (`conformance/unify/TAGGED_RETURN1_STAKE.md:57`); FLUID-1's rent clause, a bond's break probability (`conformance/mesh/FLUID1_PREREG.md:66-69`); `7.873 %` per beat to hold a pattern that is not the walk's own (`CLAUDE.md:95`) | as cited |
| mesh | the octree of grains, one floor (`engine/MESH_DESIGN.md:61-67`); the FHP-6 and FCHC-24 lattice gases of `holon-mesh` (`conformance/mesh/LG_PREREG.md:22-24`); the walk "told on the mesh" (`REG/ladder.one_cell.json:5`) | as cited |

## 4. Meshing and acuity

### 4.1 The rules, in the record's words

1. **One allocator.** "There is no renderer beside the simulation. A frame is a consumer with a budget. One allocator
   spends that budget on which holons run fine and which are carried coarse. Each tier advances its carried state and
   writes that state out as draw records. What is on the screen is the carried state, and every change of detail is a
   transition with a posted price" (`engine/SCAFFOLD.md:10-13`).
2. **The pixel is its measure.** "a holon smaller than a pixel has nothing a frame can read, so its price is zero and it
   is carried coarse" (`engine/SCAFFOLD.md:132-133`). On S0: fine exactly when `cpp ≤ 1.0` and `budget_work ≥ 601`
   (`engine/kernel/SPEC.md:123`).
3. **Coarsen and refine.** `coarsen(h)` "hands the holon's conserved totals to the tier above, banks the rest, posts the
   transition"; `refine(h)` "re-enters from above, restores the bank, posts the transition" (`engine/SCAFFOLD.md:121-122`).
   On S0 coarsen copies the cells to the bank and zeroes them; refine restores the bank and steps fine to the present
   (`engine/kernel/SPEC.md:129-133`).
4. **Acuity in time.** "A holon at human scale spans about `1e42` frames per drawn frame. What runs in real time is each
   tier's coarse law, jumped in closed form over any number of frames; cells are stepped only while a pixel resolves
   them" (`engine/SCAFFOLD.md:82-84`).
5. **The ledger.** "Every membership change goes through `coarsen` or `refine` and lands in the ledger, so the energy the
   frame cost is a column that balances" (`engine/SCAFFOLD.md:133-135`).
6. **A closed record, handed up whole.** "a transition posts only a closed record" (`engine/SCAFFOLD.md:252`); on S4 "a
   composite is handed up WHOLE or the request is refused" (`:391`); on S5 "the observer's frame hands a FLUID ELEMENT up
   whole or the request is refused" (`:498`); a rigid molecule is "never coarse alone: only inside an element" (`:486`).
7. **The price.** `price(h)`: "what the frame loses if this holon is coarse, in the allocator's unit"
   (`engine/SCAFFOLD.md:124`).

### 4.2 What acuity is, measured

"the observer's frame ≡ allocation, not thinghood" (`OBJECT.md:303`); "a holon is simulated as finely as its reader
resolves" (`OBJECT.md:112-113`). ACUITY-B on 64 hydrogen atoms at 10 bohr, 2,048 steps, a 20-bohr frame: the observed
atoms `0.0176` bohr off the full dynamics, defect `0.041` of a well depth, `3,153,920` of `4,128,768` pairs skipped
(`76.4 %`), 56 ledgered transitions (`WO/ACUITY_B_RESULTS.md:12-25`); "The observer's frame selects FINE ALLOCATION, not
thinghood; the tree falls either way" (`:31-32`). At 6 and 3 bohr the coarse region is load-bearing: `4.012` and `5.385`
bohr off, `0.381` and `7.708` of a well depth (`:41-46`). Its scope is pair-only scenes; the certified-water reading
waits on the O-O curve and the three- and four-body transition energies (`:90-96`).

### 4.3 How the object scales with acuity

- **In the register: the window.** "A tier's objectivity has a measure, its window: the range of budgets over which its
  carried set does not change ... A wide window is a fact about the substrate; a narrow or empty one puts the observer's
  budget into what the tier is" (`TIERS.md:45-49`). The fluid element's window is `(0.0033, 0.039)`, one decade
  (`TIERS.md:75`); "at a budget of 0.05 the carried set is EMPTY on seed 1 at 1 ps" (`REG/tiers.fluid_element.json:211`).
  Inside the window the object does not move with the reader's budget; outside it, it does.
- **In the declaration format: a renderer's tolerance.** The ladder's budget is "the draw allocator's 1 px (`Acuity`,
  `eps_px`) ... It says nothing of how far the picture is from the holon" (`standard/HOLON-DECL.md:632-635`), and "a
  stated conversion from the carrier's unit is owed" (`:693-694`). The situation language has no word "acuity" (grep);
  its reader carries a budget `{ quantity, bound, unit }` and a position (`standard/HSL-DRAFT.md:419-433`), and "a
  reader is a consumer with a position" (`:417`).
- **On the walk: the reader tier.** The width is `3^j` cells; the draft ABI `rd_marks(budget, tier, paint)` lets the
  kernel choose `j` from a budget (`cube-port.md:259`); the view keeps `a`, `W` and `D` per block
  (`engine/kernel/SPEC_READER.md:195-200`). "The discarded norm is a bound, not the price" (`RX/tier-reader/REPORT.md:13`);
  the price is the defect `|reduce(T psi) - h(reduce psi)|`, "and it takes both tiers run side by side to read it"
  (`:187`).

### 4.4 How the object scales with phase

- **The paper.** "by the end of tier $m$'s beat every tier below has ended its own" (`one_walk.tex:881-882`).
- **The kernel.** S1R carries "a read scheduled by a word, bit for bit with the referee, and its placements are thirds:
  `0.333120` and `0.666510`" (`engine/kernel/S1R_RESULTS.md:8-10`).
- **The tier map.** "A coarse reader that reads the tier below at its frame ends reads thirds" (`RX/tier-reader/REPORT.md:217`).
  Mid-frame the map is open at first order (`:14`), so "The reader's phase on the tier map is therefore three numbers:
  the hop inside its frame (only hop 0 of 5 is closed), the frame index mod 3 ..., and the block origin (27 places)"
  (`:230`).
- **A difference between two records.** `engine/kernel/SPEC_READER.md:392` states that "one that begins inside a frame
  pays at second order (G-RD5 and its pinned decimals)". G-RD5 as written runs `rd_sync()` then `rd_hop(15)`, a start at
  a frame boundary (`:343`). The explorer's first-order number (`RX/tier-reader/REPORT.md:14`) is a different quantity:
  the coarse state at a mid-frame hop against every fine hop end. The record holds no run of a mid-frame start under
  G-RD5's definition.
- **The register.** "A position is a time in the cycle. It is not a cell" (`standard/HSL-DRAFT.md:430-433`); of 108 held
  patterns, 36 are held at exactly one position, 60 at two and 12 at three (`:168-170`).
- **The physical tiers.** The phase enters as a cadence. The census window of 834 fs is set from the O-H stretch
  (9.12 fs), the bend (20.9 fs) and the free rotation at 300 K (535 fs) (`WO/CENSUS_PREREG.md:111-113`); "a period
  belongs to the coupling that measured it, never to nature and never to the engine" (`WO/RUNG2_RESULTS_A2.md:121-122`);
  the fluid element's readout cadence is campaign 27's (`CAMPAIGNS.md:1679`).

### 4.5 Meshing

- **One grain floor.** "until the re-root ledger gate lands, **a multi-tier mesh is uncertified by construction** ...
  **This document designs no multi-tier sharding and the runtime must refuse to construct one**"
  (`engine/MESH_DESIGN.md:63-67`). Its witness, `GrainFloor.lean::cert_does_not_transport_across_reroot` (`:61`), is not
  in this worktree's `lean/CIRISHolon/` (find: no hit). On a 0.6 m cube at 0.5 mm grain, refining the visible surface
  only takes `1.049e6` nodes against `1.534e8` for every cell at observer acuity, `146 ×`: "The acuity claim does not
  grow with the third power" (`:19-29`).
- **The lattice-gas tier is its own object.** "This tier is not a view of the molecular dynamics and is never composed
  through `closed_comp` as if it were" and "The molecular-to-lattice seam is a separate claim and is NOT MINE"
  (`conformance/mesh/LG_PREREG.md:32-42`). Its block chart's defect is the boundary fraction, `W(b) = 1 − max(0, b−2)²/b²`
  for `b < L`, identical for all 4,608 REG+ laws: "Hydrodynamics on this tier is a measured approximation, not a closed
  view" (`conformance/mesh/LG_RESULTS.md:8-16`). No Navier-Stokes limit is claimed (`LG_PREREG.md:133-139`).
- **FLUID-0.** No single-species FHP-6 law carries water's two transport coefficients: `Sc` from `0.107` to `0.449` over
  1,707 fitted laws, against water's `434.8` at 293 K (`conformance/mesh/FLUID0_RESULTS.md:15-22, 56`, L = 256, two
  seeds); "the fluid element above the liquid needs a closure in its carrier — a second species, or bound pairs" (`:76-77`).
- **FLUID-1.** Bonds held at the dimer's retention `0.5526` (293 K) give `Sc = 0.197 / 0.209`; the bond graph never spans
  (`0.289` bonds per particle) (`conformance/mesh/FLUID1_RESULTS.md:18, 39, 78-79`); water's ratio needs "a network that
  transmits stress, and the pair transmits none" (`:101-102`). CUBE-0 was to be "framed on it under the acuity rule" on
  S (a) with B (a) (`FLUID1_PREREG.md:148-150`); S (c) and B (c) fired.
- **The band-flip law.** "a band goes live ONLY on a node-G closure certificate — a coarse view of the dynamics beneath
  it, certified by the census. A tier certified on its OWN dynamics (node LG's lattice gas) is supporting machinery and
  research content; its certificate does NOT flip a band" (`WO/WORKBENCH_FSD.md:522-526`).
- **S7.** "one zoom, cell to horizon": "nested arenas, across the 9.63-decade limit of a single arena"
  (`engine/SCAFFOLD.md:234`), with no status on the row.

On every record acuity is a budget that sets fine against coarse, and the object is what stays carried across the
window. A certificate is not carried across a re-root of the grain (`MESH_DESIGN.md:61-67`), and a mesh tier is not
composed onto the molecules (`LG_PREREG.md:32-33`).

## 5. Viscosity

### 5.1 Every number in the record

| number | what | tier | regime | source |
|---|---|---|---|---|
| `η = 1.00` mPa·s, `ν = 1.00e-2` cm²/s, `ρ = 0.998` g/cm³, `D = 2.3e-5` cm²/s, `Sc ≈ 430` | water, measured | none: the kill band | 293 K; Kestin, Sokolov and Wakeham 1978; Krynicki, Green and Sawyer 1978; Mills 1973 | `conformance/mesh/FLUID0_PREREG.md:103-106` |
| `Sc = 434.8` | water, measured | the kill | 293 K, the same sources | `conformance/mesh/FLUID0_RESULTS.md:56` |
| `1.002` mPa s | water, measured | the drop rung's constant | 20 °C, Stokes-Einstein for the specks | `REG/ladder.drop.json:5` |
| `ν = 1.003e-6` m²/s, `c_s = 1482` m/s | water, measured | the kinetic explorer's target | 20 °C | `RX/kinetic/REPORT.md:109` |
| `c_s = 1,497` m/s | water, measured | RESPONSE-1's comparison | as quoted there | `WO/RESPONSE1_PREREG.md:79` |
| `η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴` Pa s, `[3.9, 5.0]`; `Γ_s = 3.18 × 10¹²` /s pooled, seed spread 25 % | the model's shear rent | fluid element to continuum | rigid operator, 432 waters, 50 m/s transverse drive, 293 K target, three seeds, overdamped on every seed | `WO/RESPONSE1_RESULTS.md:17, 67-70, 107` |
| `5.0 [4.2, 5.8]`, `3.9 [1.3, 6.5]`, `4.4 [3.8, 5.0]` × 10⁻⁴; control `5.8 [3.9, 7.7]` × 10⁻⁴ | per seed; the 200 m/s control | as above | as above | `WO/RESPONSE1_RESULTS.md:35-38, 42` |
| `1.8, 1.4, 1.5` × 10⁻⁴; `1.7, 1.8, 1.9` × 10⁻⁴; `5.0, 4.4, 5.8` × 10⁻⁴ | equilibrium `η = ρ Γ_s / k²` | as above | 128 flexible and 128 rigid at `k = 0.40 Å⁻¹`; 432 rigid at `0.27`; banked equilibrium walks, three seeds each; "η rises as k falls"; "not yet hydrodynamic" | `WO/VIEW_SEARCH_RESULTS.md:13, 33-37, 43` |
| `3.9, 3.5`; `3.0, 2.9`; `3.05, 3.0`; `2.4, 2.5` × 10⁻⁴ | equilibrium `η(k = 0.40 Å⁻¹)` | as above | 128 rigid, two seeds, at 312-317, 356-362, 400-412, 514-526 K; spread between campaigns "a factor of two" | `WO/TSCAN_HBOND_SEARCH_RESULTS.md:8-21` |
| `ν_l = 1.44 × 10⁻⁶` m²/s (`1.15, 1.45, 1.72`) | longitudinal, `Γ / k²` | as above | three 50 m/s seeds | `WO/RESPONSE1_RESULTS.md:151-153` |
| `ν = 3.9` to `5.0 × 10⁻⁷` m²/s; `ℓ_ν = 1.2` to `1.8 Å` | the model's kinematic viscosity and viscous length | as above | over `c_s = 2,800` to `3,300` m/s | `WO/SEAM_NS0_PREREG_DRAFT.md:115-116` (draft, REDESIGN, `:3`) |
| `2,800`; `3,200`-`3,300`; `~1470` m/s | the model's sound | as above | product of the overdamped rates at 50 m/s; the 200 m/s control's oscillation; the 432-water density mode | `WO/RESPONSE1_RESULTS.md:121-122`; `WO/VIEW_SEARCH_RESULTS.md:37` |
| fine-model `η` | owed | as above | "a fine arm T" | `WO/RESPONSE1_AMENDMENT_6.md:93-97` |
| 8,000 to 67,000 waters | the box the hydrodynamic side needs | continuum | "at water's relaxation time, and more for this model" | `WO/SEAM_NS0_REVIEW.md:83-85` |
| about `5x`; `η(k -> 0)` | the Stokes-Einstein violation; the long-wave limit | continuum | `k = 0.27 Å⁻¹`; campaign 27 | `CAMPAIGNS.md:1678-1681` |
| `2.28` | water's 1.002 mPa s over the model's `4.4 × 10⁻⁴` Pa s | none | this reading's arithmetic, one wave number against the long-wave value | `units2.mjs` |
| `ν` `0.331` to `2.811`, `D` `2.04` to `7.73` link²/step, `Sc` `0.107` to `0.449`; FHP-I `ν = 0.528`, `D = 4.88` | lattice-gas transport | the mesh tier, off the chain | 1,707 fitted laws of 4,608, L = 256, two seeds | `conformance/mesh/FLUID0_RESULTS.md:15-22, 55-56` |
| `ν(k=1) = 0.577 / 0.592`, `D(k=1) = 2.925 / 2.839`, `Sc = 0.197 / 0.209`; cold control `0.329 / 0.343` | the bonded lattice | the mesh tier | chart `E₀/kT_lat = 0.2112` from retention `0.5526`; "the lattice's length and time units are not set here" | `conformance/mesh/FLUID1_RESULTS.md:79, 86`; `FLUID1_PREREG.md:76-77` |
| `γ_2 = 0.055` to `0.057` half-cell³ per beat (`0.0547 ± 0.0010` at L = 20), `2.3e-3` cell³ per frame; `2.6531e-4` at `k = 0` against `2.6525e-4` at `k = 2 pi/L` | the one-walker view's loss | the walk's | one beat, L = 8 to 20; L = 12, N = 2, T = 1 for the pair; `theta = pi/24`, `q = -1/3`; "Gamma(k)/k^2 is not a viscosity" | `RX/shear-exact/REPORT.md:10-12` |
| `n ν = 2.06`, `n D = 3.10`, `c_s = 0.2569` (lattice units); Navier-Stokes window ratio `1.94` | the walker gas's kinetic closure | the walk's | two walkers; "no Navier-Stokes window at any density" | `RX/kinetic/REPORT.md:9, 115, 118` |
| `κ = 0.11` to `0.16` site³/beat | the contact-added loss of the transverse velocity current | the walk's | beat 1, L = 3 to 12; "a collisionless (Knudsen) damping, not `nu q^2`" | `RX/collective-kubo/REPORT.md:13` |
| `w = 0.4996` | the WAVE quantity on the stake's replay | the walk's | `R(q0) = 8.796154e-4`, `R(y1) = 8.810732e-4`, N = 2, L = 8, T = 1, `q = -1/3`; the staked point is L = 14 | `conformance/unify/TAGGED_RETURN1_STAKE.md:96, 128`; `units2.mjs` |

In the register water's viscosity sits on `tiers.continuum`: "Its viscosity was read once from a driven shear; the cube's
own dynamics are fenced, not measured" (`REG/tiers.continuum.json:5`), with the remainder "textbook; the viscosity as the
driven mode's rent" (`:37`) and no number there. `TIERS.md` writes it twice: the fluid element's status, "driven shear
rent `η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read" (`:75`), and the continuum's, "MEASURED once ... the cube's
dynamics FENCED" (`:76`). The record's viscosity is the rent of the driven transverse mode of the fluid element's carried
momentum, read on a fitted model by the engine. No kernel carries it.

### 5.2 What the walker-gas search measures, in the register's terms

The six explorers were asked "which run of the relational kernel family reads a water molecule and water's viscosity,
and how does an object scale to its reader's acuity and phase" (`RX/README.md:8-9`). In the register's words:

- **The view, the carrier, the consumer.** The view is one walker's transverse current mode; the carrier is the pair (or
  N walkers) in contact; the consumer is the reader of the stake's question: "A reader keeps one walker's transverse
  current and lets the partner go" (`conformance/unify/TAGGED_RETURN1_STAKE.md:57, 71`).
- **The carrier pays no rent.** "The joint walk charges no rent: after T beats with the contact on, the kernel's own
  inverse returns every amplitude" (`RX/shear-exact/REPORT.md:10`).
- **The view does: its loss is a price of a non-closed view.** "The spine proves that the one-walker view of a pair in
  contact is not closed and that the joint step returns. The stake reads the size of what that view loses in one beat"
  (`TAGGED_RETURN1_STAKE.md:51`). In `OBJECT.md`'s words this is the witness gap of a one-body projection ("The gap is
  the value", `:38-40`), charged as a PRICE ("the held-out prediction lost when a view is removed", `:42-43`). The
  stake's WAVE line asks whether that price behaves as a RENT of the form `ν k²` (VISCOUS), flat in `k` (FLAT) or as a
  loss of the uniform part (INVERTED) (`:96`).
- **Why it is not a viscosity of any tier above.** The register's viscosity is the rent of a carried conserved momentum
  on a tier with a window (`TIERS.md:75-76`). The walker gas has "No conserved momentum, so no viscosity to match"
  (`RX/kinetic/REPORT.md:118`) and runs in the Knudsen regime everywhere: "Mean free path over box side is 1.6e2 to
  4.4e4 in every run" (`RX/shear-exact/REPORT.md:13`). The search measures the price of a one-body view at the walk's own
  tier, at partner density `(N − 1)/L³`, on boxes of 8 to 24 half-cell sites a side. TAGGED-RETURN-1 says so of itself:
  "No viscosity of water" (`:165`).

## 6. The right run

The record's way to run a kernel for water is the scaffold's: one kernel, a tier contract, each tier with its own law,
declared where it is not derived, its coarse law derived, a closed record handed up whole, every transition ledgered
(`engine/SCAFFOLD.md` §0, §4, §10). The new kernel family (`kernel_relational_simd`, `kernel_walkers_simd`,
`kernel_collective_simd`, `kernel_contact_simd`, and the draft reader tier) is the bottom of that ladder: the walk, its
zoom and its phase.

**A. Water's law declared, its coarse law derived (the scaffold).**

1. S0, S1, S1R: the walk, its coarse laws, the read in thirds. Derived, run (`engine/SCAFFOLD.md:227-228`;
   `engine/kernel/S1R_RESULTS.md:8-14`).
2. The reader tier: the 27-to-1 view, the stack of sides `L` to `L/27`, the price of a view, the phase. Owed: the one
   review, the freeze, the fragments, the referee and the pins (`engine/kernel/SPEC_READER.md:3`). It carries G-TR6 of
   campaign 148 (e) (`conformance/unify/TAGGED_RETURN1_STAKE.md:8`).
3. S2, charge and the links. Derived on a 1+1D chain, run (`engine/SCAFFOLD.md:229`). The three-dimensional hadron box:
   owed (GF2, `TIERS.md:296`).
4. S3, hadron and nucleus. Declared, run (`engine/SCAFFOLD.md:230`). The derived nucleus: owed (campaign 28).
5. S4, the atom. Slot 1 derived, slot 0 declared, run (`engine/SCAFFOLD.md:231`). The O-O curve and the three- and
   four-body transition energies for a certified-water acuity reading: owed (`WO/ACUITY_B_RESULTS.md:90-96`).
6. S5a, the molecule and the fluid element. Staked (`engine/kernel/SPEC_S5.md`): 144 rigid TIP3P waters in a slab
   18.631 Å across, pairs cut by a shifted force at 6 Å, a Berendsen bath at 300 K and 0.5 ps, a 2.5 fs step; an
   element is the molecules of one cell of a 3 × 3 × 4 partition (edge 6.2103 Å) held for three closes, handed up whole
   (`engine/SCAFFOLD.md:498`); TIP3P is "DECLARED law, derived coarse law" (`:504`). Owed, as tasks: carry the contract's
   489-page layout onto main's 500-page kernel (merge `b6bc48ad`); write `src/99_water5.wat`; the referee's pins; the
   gates and plants of §15.4. No campaign number names S5 in `CAMPAIGNS.md` (grep).
7. S5b: the element law's horizon (M5b, framed against unframed at 16, 32, 64 and 128 frames; scratch `0.741 Å` against
   `1.544 Å` at 16 frames), the allocator, the bath under a frame (`engine/SCAFFOLD.md:575, 590-591, 600`). Owed.
8. S5c to S5f: the pair tables, the triple kinds, the field and the seam (flexible water and `replace0`), other species
   (`engine/SCAFFOLD.md:475-478`). Owed.
9. `η` on the kernel's carrier: RESPONSE-1's driven transverse read of S5's recorded walks; "The staggered chart ... is a
   reader of recorded walks and not a kernel step" (`engine/SCAFFOLD.md:575`). S5a's 18.631 Å gives a wave number of
   `0.337 Å⁻¹` across the slab (`units2.mjs`), between the record's reads at `0.40` (128 waters, `1.4` to `1.9 × 10⁻⁴`
   Pa s) and at `0.27` (432 waters, `4.4` to `5.8 × 10⁻⁴`) (`WO/VIEW_SEARCH_RESULTS.md:35-37`). Owed; campaign 27.
10. `η(k → 0)` and the long-wave sound: 8,000 to 67,000 waters (`WO/SEAM_NS0_REVIEW.md:83-85`), 56 to 465 times S5a's 144
    (`units2.mjs`); the seam's draft stake is ruled REDESIGN (`WO/SEAM_NS0_REVIEW.md:1, 10`). Owed; campaign 27.

**B. Water derived from the walk.**

11. An encounter under which the tier map stays closed. The present pulse leaves `0.2207` at the same angle and
    `1.203e-2` tripled at mix `0.25` (`RX/tier-reader/REPORT.md:16`); "what law a coarse tier's pulse obeys is campaign
    work, not this contract" (`engine/kernel/SPEC_READER.md:400`). Owed.
12. The walker gas's rent (TAGGED-RETURN-1, campaign 148 (e)) and the three-walker cell (TRIPLE-CELL-1, 148 (f),
    proposed). Drafts, not frozen (`conformance/unify/TAGGED_RETURN1_STAKE.md:1-3`;
    `conformance/unify/TRIPLE_CELL1_STAKE.md:1-3`); expected FLAT and DISSOLVES; they read a relaxation and a dissolving
    cell at the walk's tier, not water (`:165`; `:127`).
13. A carrier with conserved momentum and a collision-dominated window, read with the momentum-flux operator, beat by
    beat, in a stationary state (`RX/collective-kubo/REPORT.md:12-14`; `RX/kinetic/REPORT.md:118, 136-140`). Owed; A11,
    campaign 44.
14. The electron's mass and term. Owed; campaigns 131 and 44 (`cube-port.md:179`).
15. The atom from the walk: "the chain walk to atom is owed at the electron's mass and term, the low-energy coupling and
    the bound state" (`RX/triple-cell/REPORT.md:101`). Owed.
16. The nucleus derived (campaign 28) and the fold in three dimensions (GF2). Owed.
17. Then the molecule as a closed view of derived atoms, its fluid element with "a closure in its carrier"
    (`conformance/mesh/FLUID0_RESULTS.md:76-77`) that "transmits stress" (`conformance/mesh/FLUID1_RESULTS.md:101-102`),
    and `η` as that tier's rent. Owed, after 11 to 16.

**What the family lacks, in the record's words.** "No export names an atom or a molecule"
(`engine/kernel/SPEC_READER.md:401`); on the reader tier "The field is one walker's amplitude" (`:403`); "no read: the
walkers kernel has no charge label" (`RX/triple-cell/REPORT.md:92`); "No conserved momentum" (`RX/kinetic/REPORT.md:118`);
no stationary state (A11) and "The matter kernel alone supplies no metric evolution" (`RX/collective-kubo/REPORT.md:14`);
the Kubo operator, the time resolution, the order of limits and a collision-dominated regime (`:12`); an encounter that
scales with the tier (`RX/tier-reader/REPORT.md:16`).

## 7. The revised water cube: a delta to `cube-port.md`

The cube's mechanism stands: the walk's field, the reader tier's 27-to-1 view as the reader's acuity, the hop and the
frame as the reader's phase, no water drawn and no viscosity read from the kernel. The changes are to what the page says
about water and tiers.

1. **`cube-port.md:549`, the size row's last cell.** Replace "One bond is `5.3 × 10^24` cells: `52` threefold zooms above
   the cell." with "One bond is `5.3 × 10^24` cells. A reader that wide reads frames of `5.3 × 10^24` frames,
   `3.2 × 10^-19` s; the O-H stretch takes `9.12` fs, `1.5 × 10^29` frames." Sources: `CENSUS_PREREG.md:111` for 9.12 fs;
   `units.mjs`.
2. **`cube-port.md:575-576`, the calc rows.** Keep `bond_cells`. Replace `bond_zooms = round(log_3(bond_cells))` by
   `bond_tier = log_3(bond_cells)` = `51.83`, shown `51.8`; add `bond_frame_s = bond_cells × 5.984677e-44` =
   `3.1922e-19` and `stretch_tier = log_3(9.12e-15 / 5.984677e-44)` = `61.17`, shown `61.2`.
3. **`cube-port.md:596-597`.** Replace "The picture and the molecule are 52 tiers apart" with "The picture and the
   molecule are 52 tiers apart by size and 61 by time, and no reader of this walk is both. On the record's own ladder the
   molecule is three tiers above the fold (`TIERS.md:71-74`)."
4. **`cube-port.md:635`.** Drop the quotation "a holon declared or owed about 52 tiers up": no banked report holds it.
   Keep the measured `2.6313e-3` with contact against `2.3542e-3` free (L = 16, 20, 24; `RX/triple-cell/REPORT.md:99`).
5. **`cube-port.md:177`, the owed viscosity.** Replace "In the run, partners share the box and a sideways push pays rent
   (campaign 148). Its long-wave limit is campaign 27's." with "Owed: water's viscosity on the kernel. The kernel's
   water tier, S5, is staked and not built (`engine/kernel/SPEC_S5.md`); its viscosity is RESPONSE-1's driven read of
   its recorded walks, and the long-wave value, on 8,000 to 67,000 waters, is campaign 27's." Reason: campaign 148 (e)
   expects FLAT, and FLAT "kills 'a viscosity `nu k^2` is readable from the tagged mode on this carrier'"
   (`conformance/unify/TAGGED_RETURN1_STAKE.md:23, 102`).
6. **`cube-port.md:173`, the record's read.** Add its regime: "from a 50 m/s transverse drive at a 293 K target,
   overdamped, equal to the equilibrium read" (`WO/RESPONSE1_RESULTS.md:17, 67-70`), and "it rises as the wave number
   falls" (`WO/VIEW_SEARCH_RESULTS.md:13`).
7. **`cube-port.md:179`, the owed molecule.** Add the derived nucleus, campaign 28.
8. **`cube-port.md:147`, the `h-reader` line, and the record panel.** Add one sentence: "This reader's tier is a zoom of
   the walk (Ruling 2.37). Water's tiers are another ladder: fold, nucleus, atom, molecule, fluid element, continuum."
   The phase strip's caption takes the register's words: "a time in the cycle".
9. **The water table (`cube-port.md:549-563`).** Add rows: the molecule, three tiers above the fold, certified strict at
   `893.8` fs against `834` fs (`WO/CENSUS_RESULTS.md:19-29`); the fluid element, the register's one tier, window
   `(0.0033, 0.039)` (`TIERS.md:75`); water's sound at `1,482` m/s at 20 °C beside the page's `1,497`
   (`RX/kinetic/REPORT.md:109`; `WO/RESPONSE1_PREREG.md:79`); the model's `η` at its three wave numbers with regimes
   (section 5.1).
10. **A scene owed, not built.** "Water (S5)": fetched from the kernel once `src/99_water5.wat` lands, its acuity the S5
    frame that hands a fluid element up whole (`engine/SCAFFOLD.md:498`), not `rd_marks`. It is listed with the owed
    lines, as a build task.

## 8. The world model: a delta to `world-model.md`

The paper's reader tier is the right axis for this model. On the walk the two senses of tier name one object: the
walk's coarse update is the walk at three times the cell (`lean/CIRISHolon/Tier.lean:38-40`;
`RX/tier-reader/REPORT.md:11-12`), and `world-model.md:73-85` already states where it closes. The register's tiers enter
as a second ladder beside the rail, not as stations on it.

1. **`world-model.md:1130`, requirement 9: "the procedure repeats, the law does not".** Replace with: "On the walk the
   procedure and the law both repeat: the wider reader's walk is the same walk at three times the cell
   (`RX/tier-reader/REPORT.md:12`), and equal price per tier is forced (`RIPPLES1_STAKE.md:268-276`). The law changes
   from tier to tier on `TIERS.md`'s physical ladder (`TIERS.md:57-58`), which this page does not draw."
2. **`world-model.md:15`, the tier's definition.** Add the register's beside it: "In the register a tier is a closed view
   of the tier below that its consumer carries (`OBJECT.md:29`); the reader tier is one where its view closes, at its
   frame ends, and stands as a `rung` until its price is measured (O8)."
3. **`world-model.md:213`, "No atom, no molecule, no everyday length is marked".** Stands. Add: a size on the rail is not
   a tier of the register; the O-H bond sits at `51.83` by length and its stretch at `61.17` by time, so any marker of
   matter on a later rail carries both numbers.
4. **The phase axis (B.2).** Name `p` with the situation language's `position { cycle, at }` on the 15-place beat
   (`standard/HSL-DRAFT.md:430-433`), and the budget with its `budget { quantity, bound, unit }` (`:419-421`). The
   situation language has no tier field and no word "acuity"; the model's `j` enters it as a budget.
5. **R5 (`world-model.md:101`).** Stands. Add the measured reason: the encounter leaves `0.2207` at the same angle and
   `1.203e-2` tripled at mix `0.25` (`RX/tier-reader/REPORT.md:16`).
6. **The first frame.** If the page draws the first frame, it names which clock it draws: Ruling 2.37 (d)'s `3^j`
   frames to a tier frame, or the first-frame rung's "tier j closes at frame j" (`REG/ladder.the_first_frame.json:5, 33`).
7. **Requirement 17 (`world-model.md:1138`), "the acuity half".** Stands. Add its measured content: ACUITY-B's numbers
   (section 4.2), the window (`TIERS.md:45-49`), and the mesh's rule that a certificate does not cross a re-root
   (`engine/MESH_DESIGN.md:61-67`), which is the ground of R3.

## 9. What this changes for the work in flight

### 9.1 `engine/kernel/SPEC_READER.md` (DRAFT, `b523fe77`)

1. **§10 "It does not state", item 1 (`:399`).** "A viscosity, a rent or a return. Those are the stakes' reads". The
   stakes read a rent, its dependence on the wave number, a return, and a cell's dissolution; TAGGED-RETURN-1 expects
   FLAT, which kills a viscosity read on its carrier (`TAGGED_RETURN1_STAKE.md:23, 102`), and both stakes read no water
   (`TAGGED_RETURN1_STAKE.md:165`; `TRIPLE_CELL1_STAKE.md:127`). Say "a rent and whether it is a viscosity of the walker
   gas".
2. **§10 "It states", item 3 (`:392`).** Second order for a reader that begins inside a frame, against the explorer's
   first order for a coarse reader's mid-frame hops (`RX/tier-reader/REPORT.md:14, 230`). G-RD5 (`:343`) runs a
   frame-boundary start only. Before the freeze: a gate with a mid-frame start and its pinned order, or item 3 restated
   to what G-RD5 runs.
3. **Its tier (`:7`).** Say that it is the paper's reader tier; that a view's price in the register's sense is the
   defect of both tiers run side by side (`RX/tier-reader/REPORT.md:187`), which `rd_defect` reads; and that a `tier`
   standing for it waits on that price (`world-model.md:1185`, O8).
4. **"Three tiers up" on this contract.** The stack holds tiers 0 to 3 of the walk, sides `L` to `L/27` (`:7`); tier
   3's cell is 27 cells, `4.84e-34 m` (`units2.mjs`). Nothing on it is water (`:401`).
5. **The binary.** No `kernel_reader_simd.wasm` and no `pins_reader_simd.sha256` are in `engine/kernel/`. An untracked
   `docs/holon-draw/kernel_reader_simd.wasm` (18,362 bytes) is in the worktree (`git status`), another agent's work.

### 9.2 `conformance/unify/TAGGED_RETURN1_STAKE.md` (DRAFT 1)

1. **The task line (`:13`), "campaign 27".** Campaign 27's deliverable is "each as its own stake on the observatory's
   carrier" (`CAMPAIGNS.md:1678-1681`). The walker kernel is not that carrier. The stake serves 148 (e) and bridges C10
   to C12.
2. **VISCOUS (`:96, 102`).** It reads `ν = R(y1) / (T k²)` in half-cell² per beat on the walker gas: in the register's
   terms a price of a one-body view at the walk's tier, not a tier's rent. §11 says "No viscosity of water" (`:165`).
   Add the tier and the regime it is on: the walk, Knudsen.
3. **G-TR6 (`:8, 85`).** It runs on `kernel_reader_simd.wasm`, whose contract is a draft and whose binary and pins are not
   in `engine/kernel/`. The stake's freeze waits on the reader tier's freeze and pin, or G-TR6 moves to the family's
   `fd_*` field walk.
4. **The replay.** At L = 8, `w = 0.4996` (`:128`; `units2.mjs`), inside FLAT; the staked point is L = 14 (`:96`). For the
   review.

### 9.3 `conformance/unify/TRIPLE_CELL1_STAKE.md` (DRAFT 1)

1. **The task line (`:5, 11`), "campaign 27".** As in 9.2, item 1.
2. **CELL (`:69`).** It reads whether a three-walker cell holds at the walk's tier. HOLDS would be the first closed view
   of three walkers on the kernel, a candidate tier above the walk in the register's sense. DISSOLVES, the forecast
   (`W3` between `2.14e-3` and `2.16e-3`, `:88`), keeps the explorer's finding (`RX/triple-cell/REPORT.md:99`). §11 stands:
   "No bound state and no water molecule" (`:127`).
3. **MIRROR (`:70`).** It reads the contact's sign in the sector d32 and carries no tier count.

Neither stake reads anything three tiers up. Both read the walk's own tier.
