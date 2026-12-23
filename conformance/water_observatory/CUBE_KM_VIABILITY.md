# Is the water cube viable at 1 km × 1 km on the walk?

*For the research lead, 2026-12-21: the answer for the last section of
`conformance/water_observatory/CUBE_PORT_HANDOFF.md`.*

**No, in all four senses: (a) cell by cell, a 1 km × 1 km face is 3.1 × 10⁷⁵ cells and one second is
1.7 × 10⁴³ frames; (b) the reader tier that shows 1 km on a screen (tier 72.8 on 1,000 pixels) is 70
tiers above the frozen reader's top tier 3, and with the kernel's encounter on it does not close (0.2207
a tier frame); (c) the kernel's water is 144 rigid TIP3P molecules in an 18.631 Å slab, 11.73 decades
below 1 km, with no checked relation from the walk to water; and (d) the ported page draws nothing at
1 km.** What stands is the page at its own scales, as a design: the free walk's tiers 0 to 3 and the
144-molecule slab, in 68,026,368 bytes. Its host module `docs/water-cube/cube.mjs` and its gate
`smoke.mjs` are written, untracked, and run the walk alone; the tracked `docs/water-cube/index.html` is
the old 1 km page. S5a's kernel is built, untracked, and stands at 3 of 8 gates; its time for a check
of 8 steps is 8.2 to 13.1 ms over its two runs, against a 16.67 ms frame, and the draw time is not
measured. At 1 km the record holds one figure LIVE, and it is arithmetic: ρgh = 9.79 MPa at the bottom
of a kilometre of water.

**How this was read.** From the worktree `water-cube-relational-kernel` at `c325ec1e` with its
uncommitted files (`git status`); nothing there was edited, staged or committed. Repository paths are
relative to the worktree. Three shorthands:
- `KM/` is `conformance/water_observatory/cube_port/work/km-viability/`, banked from the session's scratch folder at 21:02 UTC, each file checked by sha256 against its source. It holds `km.mjs`, 789 lines:
  75 checks and anchors, 0 failed, and 357 of the four readers' figures set against it (341 agree,
  8 differ in the last digit, 6 by under 0.06 %, 2 differ, both one reader's walk age). It also holds
  `m10.mjs`, the page on S5a's first kernel step, and `fix2.mjs`, the figures this answer's second pass
  added. Their outputs are `km.out`, `m10.out` and `fix2.out`. Reader 3's 149-line script and its output, banked at `c325ec1e` as `km.mjs` and
  `km.out`, are `KM/km.reader3.mjs` and `KM/km.reader3.out`.
- `AB/` is `conformance/water_observatory/cube_port/work/km-viability/ab/`: runs on the reader
  prototype `conformance/unify/reader_tier/prototype/kernel_reader_simd.wasm`, banked byte for byte.
  The prototype's numbers bind nothing (`engine/kernel/SPEC_READER.md:3`).
- `DESIGN/` is `conformance/water_observatory/cube_port/design/`, the port's drafts, committed in
  `b98b9690` and byte-identical to the scratch drafts.

**Words.** *Tier j* (the paper's) is a width of 3^j cells and a frame of 3^j frames
(`papers/one_walk/one_walk.tex:881-882`). A *`tier`* (the register's) is a closed view a consumer
carries, owing a closure certificate and a measured price (`standard/HOLON-DECL.md:173`). *S0 to S8*
are the kernel's rungs (`engine/SCAFFOLD.md:227-242`).

## (a) The walk, run cell by cell

**Not viable.** One frame of the 1 km face, stepped hop by hop, takes 5.1 × 10⁶⁹ s, 1.2 × 10⁵²
times the walk's age.

- **The cell** is a third of the step that holds one word counted whole: 4√(ln 2)/3 = 1.1100728
  Planck lengths, proved inside (1.1100, 1.1101) (`lean/CIRISHolon/ClosedGroup.lean:363-364`;
  `conformance/unify/CLOSED_GROUP.md:85-88`). That is 1.794161 × 10⁻³⁵ m
  (`conformance/omega/FRAME_SUMMARY.txt:27`). Derived.
- **The frame** is one cell at light speed, 5.984677 × 10⁻⁴⁴ s (`FRAME_SUMMARY.txt:28`). A frame is
  five hops of 1, 1, 2, 1, 1 half-cells and carries the field from one corner of its cell to the
  opposite corner. Three frames make a beat (`lean/CIRISHolon/StraightLine.lean:156-162`;
  `lean/CIRISHolon/CubeWalk.lean:80-83`). Forced by the geometry.
- **1 km** is 5.5736 × 10³⁷ cells. The face, one cell thick, is 3.1065 × 10⁷⁵ cells, and the cube is
  1.7315 × 10¹¹³ cells (`KM/km.out:120-124`). One second is 1.6709 × 10⁴³ frames
  (`KM/km.out:62`). So one second is:
  - 5.19 × 10¹¹⁸ cell-frames (2.60 × 10¹¹⁹ hops) for the face;
  - 2.89 × 10¹⁵⁶ cell-frames for the cube (`KM/km.out:129-133`).
- **Memory.** A cell holds eight sites, and a site holds two 96-byte field buffers
  (`engine/kernel/SPEC_READER.md:81, :148`). The face is then 4.77 × 10⁷⁸ bytes, 1.33 × 10⁷¹ times
  the reader module's 35,979,264 bytes (`SPEC_READER.md:79`; `KM/km.out:134-137`).
- **Time.** The prototype steps 2.430 × 10⁷ site-hops a second: side 54, four tiers with pulses on
  tier 0, 15 hops in 98.4 ms (`conformance/unify/reader_tier/prototype/build/gates_final.txt:15`;
  `conformance/unify/reader_tier/prototype/t_reader.mjs:360`; Node v22, one thread).
  - One frame of the face takes 5.11 × 10⁶⁹ s.
  - That is 1.17 × 10⁵² walk ages. The age is 7.2749 × 10⁶⁰ frames, 13.796 Gyr
    (`FRAME_SUMMARY.txt:31`; `KM/km.out:143-150`).
- **The reader's words count less than a second.**
  - The beats word, an i32, holds 2,147,483,647 beats, which is 3.86 × 10⁻³⁴ s
    (`SPEC_READER.md:91`).
  - One `rd_hop` call takes at most 2.57 × 10⁻³⁵ s (`SPEC_READER.md:168`; `KM/km.out:153-156`).
- **The record's design never steps cells at this scale.** What runs in real time is each tier's
  coarse law, jumped in closed form, and "cells are stepped only while a pixel resolves them"
  (`engine/SCAFFOLD.md:82-84`). S0 allocates fine only at one cell a pixel or fewer
  (`engine/kernel/SPEC.md:123`). At 1 km on 1,000 pixels a pixel is 5.57 × 10³⁴ cells
  (`KM/km.out:160`).

## (b) A reader's view of the walk at the acuity that shows 1 km

**Not viable.** The frozen reader and the kernel hold no tier near the one that shows 1 km. On the
free walk each tier frame closes at third order, but a 60 Hz drawn frame of the view takes days to
step, and its own walk drifts from the walk. With the encounter on, the view does not close.

- **A tier.** Tier j keeps one tier-cell per tier-frame at every tier
  (`conformance/omega/RIPPLES1_STAKE.md:46-48`). The reader tier's tier j is the same tier: it hops
  once per 3^j fine hops, and each of its sites is 3^j fine sites, a site being half a cell
  (`SPEC_READER.md:148, :178`).
- **The tier that shows 1 km.**
  - At one cell a pixel on 1,000 pixels (1 m a pixel) it is tier 72.825 (73.455 by the half-cell
    mark).
  - On 4,000 pixels (0.25 m a pixel) it is tier 71.563.
  - The sandbox's rule, 3 pixels on a 900-pixel stage, gives 3.333 m, tier 73.92
    (`engine/crates/holon-sandbox/src/tier.rs:380-383`).
  - 1 km itself is tier 79.11 (`KM/km.out:66-70`).
  - The whole tiers near a pixel are 72 (a cell of 0.4042 m), 73 (1.2126 m) and 74 (3.6378 m)
    (`KM/km.out:173-191`).
  - The world model's draft page rule (px 6) resolves tier 76 on 1,000 pixels and tier 74 on 4,000.
    Its block cap raises the face to tier 77 (415 blocks) and the cube to tier 78 (313 blocks)
    (`DESIGN/world-model.md:40, :42`; `AB/resolved_ab.out`).
- **Not held.** The frozen reader holds at most four tiers, of sides L, L/3, L/9 and L/27, with
  L ≤ 54 (`SPEC_READER.md:7, :160-161`). Its top tier is 3: a cell of 27 cells, 4.844 × 10⁻³⁴ m.
  - On the prototype, `rd_init(54, 4)` returns 0. Sides 56 and 1,000 return 1, and 5 or 73 tiers
    return 2 (`AB/proto_checks.out:1`).
  - A side above 54 is "a tier of its own" (`SPEC_READER.md:429`).
  - The i32 period word holds 3^j only up to j = 19 (`SPEC_READER.md:105`).
  - So the tiers that show 1 km are 69 to 71 tiers past what the contract holds.
  - On the kernel's ledger, S7, "one zoom, cell to horizon", carries no status
    (`SCAFFOLD.md:234`).
- **Memory and time over 1 km.** Tier 73 is 1,649.4 sites across, 30.5 times side 54.
  - Its face is 5.22 × 10⁸ bytes and its cube 8.61 × 10¹¹ bytes.
  - A 60 Hz drawn frame holds 4.12 × 10⁶ tier-73 frames.
  - Stepped hop by hop, one drawn frame takes 26.7 days for the face and 120.5 years for the cube
    (`KM/km.out:183-186`).
  - Tier 74 takes 0.99 day for the face. Tier 72 takes 721 days (`KM/km.out:177, :195`).
- **The price on the free walk.** A tier frame begun at a face costs 30.956 r³, with r the wave
  number counted per site of the tier below: the frozen pin is read on side 18 to 6 along
  (0.36, 0.48, 0.8), with r per side-18 site (`gates_final.txt:6`; `SPEC_READER.md:348, :401`).
  - Run down to the 1 km wave numbers it holds: 30.956 to 30.960 at r = 4.2 × 10⁻⁴ to 1.25 × 10⁻²
    (`AB/proto_small_r.out`).
  - Tier 73's closure on the 1 km wave uses r = 1.27 × 10⁻³, from tier 72's site of 0.2021 m, and
    costs 6.34 × 10⁻⁸ a tier frame (`KM/km.out:173, :187`; `KM/fix2.out:2`). Counted per tier 73's
    own site, r = 3.81 × 10⁻³ and the price 1.71 × 10⁻⁶ are tier 74's closure (`KM/km.out:196`).
  - Begun inside a frame the price is second order, 6.0 to 9.5 × 10⁻⁶.
  - Read mid-frame it is first order, 9.1 × 10⁻⁴ to 1.7 × 10⁻³
    (`conformance/unify/reader_explore/tier-reader/REPORT.md:14`; `KM/km.out:187`).
  - Equal price per tier is forced for a massless walk (`RIPPLES1_STAKE.md:268-278`). In each tier's
    own wave number κ, the prototype's tiers 1 and 2 pay 1.1465 and 1.1734 κ³, 2.35 % apart
    (`gates_final.txt:6-7`; `KM/km.out:201`).
- **Its own walk drifts.** The paper's dispersion is ω = r − (S/6) r³ a frame, with the paper's r
  counted per cell, and S = 0.26026 along (0.36, 0.48, 0.8) (`papers/one_walk/one_walk.tex:1402`;
  `tier-reader/REPORT.md:64`; `KM/km.out:171`). A tier-J cell is six sites of the tier below, so
  its wave number per cell is k cell_J = 6r (`KM/km.out:200`).
  - Against the walk, tier J's own walk runs off by (S/6)(k cell_J)³ = 36 S r³ a tier frame. On the
    1 km wave at tier 73 that is 0.0790 rad a drawn frame, 4.74 rad a second (`KM/km.out:189`).
  - Against the view one tier below, it runs off by 32 S r³ = 8.3283 r³ a tier frame, since the tier
    below, whose cell is two of its sites (k cell_J−1 = 2r), runs off the walk by
    3 × (S/6)(2r)³ = 4 S r³ in its three frames: 0.0703 rad a drawn frame at tier 73
    (`KM/km.out:189`; `KM/fix2.out:2, :4-5`). The run meets it: over 2,187 tier frames the
    price grows 8.33 to 8.37 r³ a frame (`AB/proto_accum.out:1-5`).
  - Against the walk the drift reaches a radian a drawn frame on every wave shorter than 429 m
    (413 m against the view below) (`KM/km.out:189`).
- **With the encounter on, the view does not close.** One tier frame costs 0.2207 per unit of kept
  norm (`SPEC_READER.md:409`; `tier-reader/REPORT.md:16`).
  - The regime: side 18 to 6, θ = π/24, q = −1/3, mix 0.25, schedule 0 or 1, a uniform state with
    one random spin and copy vector at every site, the coarse pulse at the same angle. Schedule 2
    costs 0.543. Tripling the coarse angle leaves 1.203 × 10⁻² at mix 0.25.
  - It is a failure at zeroth order in the wave number.
  - The prototype reproduces it: 0.22067 on seed 31, and 0.1230 to 0.2566 over 40 spin-copy vectors,
    median 0.2241 (`AB/proto_encounter.out:1-6`).
  - The reader's amendment 1 (written today, untracked) moves the family's pulses to Lean's places;
    0.2207 and 1.203 × 10⁻² print the same digits there (`engine/kernel/SPEC_READER_AMEND1.md:89,
    :535`).
  - The contract leaves the law of a coarse tier's pulse to campaign work (`SPEC_READER.md:409,
    :428`).
  - The port's walk runs the free walk, `rd_init(L, tiers, 0, 1, 0, -1/3, 0)` with no pulse on any
    tier (`docs/water-cube/cube.mjs:13`, untracked; `SPEC_READER_AMEND1.md:78`). So the page draws
    the case that closes.
- **Standing.** The world model's draft declares the walk's wider tier a `rung` "with a closure
  certificate until that price is measured" (`DESIGN/world-model.md:1046, :1050`). No register entry
  holds the reader tier (`DESIGN/cube-on-s5.md:385-387`; no match in `standard/registry/` at
  `c325ec1e`). A `rung` is "a scale shown or used with no closure claim" (`HOLON-DECL.md:175`).
- **The world model's re-seat** (draft) moves a box to base b: "a re-seat changes the labels (cells,
  metres, seconds) and no byte of the kernel's state", and "A re-seat carries no price and no gap
  across it" (`DESIGN/world-model-delta.md:460`; `engine/MESH_DESIGN.md:61-63`).
  - At base 77 a side-18 box is 9 cells of 98.22 m, 884.0 m across (`KM/km.out:212`).
  - Its own walk moves its lowest (1,1,0) and (1,1,1) modes at 0.9558 c and 0.9135 c, by
    w(q) = arccos(cos q1 cos q2 cos q3) (`StraightLine.lean:1263-1267`; `KM/km.out:216`).
  - The walk moves the same 625 m and 510 m waves short of c by only 1.4 × 10⁻⁷⁵ and 2.7 × 10⁻⁷⁵
    (`one_walk.tex:1402`; `KM/km.out:749`).
  - So the box shows the walk's own nine-cell box with metres written on it, not the walk at 1 km.

## (c) Water on the walk at 1 km

**Not viable.** No checked relation runs from the walk to water. The kernel's water is 144 molecules
of a declared model, 11.73 decades below 1 km, with one coarsening level. The long-wave viscosity
has no read. The record's only 1 km flow is a shallow-water solver filed as an engineering artifact
and joined to no row.

**The chain from the walk up** (`TIERS.md:71-76`; `standard/registry/tiers.*.json`):

| row | what the record holds | joined to the row below by |
|---|---|---|
| the fold (gauge vacuum, hadron) | MEASURED on 1+1D only: SCHWINGER-3 M_V/g = 0.553116, 2.0 % from the continuum (`TIERS.md:71`). The 3+1D hadron box GF2 reads G1 to G3 NOT READ at N ≤ 10, against a staked 40 and 60 (`conformance/crystal/GF2A_QCD2_RESULTS.md:18-20`) | nothing: `below` is empty (`tiers.fold.json:14`) |
| the nucleus | DECLARED: Z, N, mass, spin, charge radius (`TIERS.md:72`). Its standing is `input`, "taken from outside the ladder" (`tiers.nucleus.json:7`; `HOLON-DECL.md:176`). The run MASSES1 gives the proton's mass from one Yukawa coupling and α_U, 0.977 GeV against the measured 0.938, a hit (`TIERS.md:327`); the nucleus row does not take it | `context`: "Nothing here is derived from the fold below it" (`tiers.nucleus.json:18, :40`) |
| atom → chemistry | MEASURED on exact FCI cores; "Nothing about real water" (`TIERS.md:73`; `tiers.chemistry.json:50`). The walk-to-atom link: runs owed 11 to 13 | `context` (`tiers.chemistry.json:17`) |
| the molecule | the rigid unit, six degrees of freedom. MEASURED on three all-atom walks; certified strict on the 12-atom scene, 893.8 fs against 834 (`TIERS.md:74`) | `function` (`tiers.molecule.json:17`) |
| the fluid element | the register's one `tier`. Price 0.039 ± 0.0073, carried by its own next state, in the window (0.0033, 0.039). Closure D = 0.180 ± 0.058 on the face chart at 200 m/s, against a 0.2 bar. Read on 8 cells of a 432-water box, 2.936 Å a cell (`tiers.fluid_element.json:7, :147-150, :185, :219-220`; `conformance/water_observatory/RESPONSE1_RESULTS.md:13`; `RESPONSE1_PREREG.md:27`) | `function` (`tiers.fluid_element.json:18`); it reads density in cells and momentum on the cell faces within 0.25 Å (`:47`) |
| the continuum / the cube | recorded. No views, no reads, certificate `none`. "MEASURED once ... the cube's dynamics FENCED" (`tiers.continuum.json:26-32`; `TIERS.md:76`) | `context`: "Nothing here is derived from the fluid element by a checked relation" (`tiers.continuum.json:17, :40`) |

**The count.** There are 0 relations from the walk, 2 `function` links and 3 `context` links, and 1
of the 6 rows stands as a `tier` (`KM/km.out:337-345`). The molecule and the fluid element are read
on the engine's derived model of water, "not water" (`tiers.fluid_element.json:147`). On the kernel's
ledger, water is rung S5:
- S0 and S1 are derived, and S2 is derived on a chain;
- S3 is DECLARED;
- S4's slot 0 is DECLARED and its slot 1 derived (`SCAFFOLD.md:227-231`).

**The kernel's water, S5a.**
- **The model.** 144 rigid TIP3P molecules, "a fitted model, Jorgensen et al. 1983, and not the
  engine's derived law". S5's word is "DECLARED law, derived coarse law", and every mark carries the
  DECLARED flag (`SCAFFOLD.md:504`; `engine/kernel/SPEC_S5.md:39, :230`).
- **The slab.** 18.630983 Å across, periodic in x and y, with walls at −10.815491 Å and 12.0 Å
  (`SPEC_S5.md:27`). It uses SHAKE, a 6 Å shifted-force cut with no Ewald sum, a Berendsen bath at
  300 K and a 2.5 fs step (`SCAFFOLD.md:498`). The molecules fill 12.42 Å of liquid inside the
  22.815 Å between the walls (`KM/km.out:232-234`).
- **Memory is sized for 144 and fixed.** 448 bytes a molecule, 99,064 bytes of regions, and a
  489-page module of 32,047,104 bytes (`SPEC_S5.md:44, :59-70`; `SCAFFOLD.md:508`).
- **Pairs.** Every pair i < j is tested, with no neighbour list: 10,296 tests a step
  (`SPEC_S5.md:82-85`).
- **The fluid element** is the molecules of one cell of a 3 × 3 × 4 partition, edge 6.2103 Å
  (8 molecules at liquid density). It is born when at least 2 molecules have dwelt in the cell for 3
  closes (`SPEC_S5.md:192-206`).
  - The partition, the dwell and the 8 steps a close "are DECLARED by this contract ... not derived"
    (`SPEC_S5.md:205-206`).
  - Outside the observer's frame an element "moves as one object, its relative motion banked, its
    internal and element-element pairs not evaluated" (`SPEC_S5.md:6-8`). Each molecule keeps its
    448 bytes (`SPEC_S5.md:59-70`). Coarsening saves pair work, not memory.
  - The element carries the cell chart's variables (`SCAFFOLD.md:575`). Driven at 50 m/s and pooled
    over 36 cycles of three longitudinal seeds, the cell chart is OPEN: D = 0.622 against a floor of
    0.492 (`RESPONSE1_RESULTS.md:12, :179`). On the 200 m/s control, outside the linear regime, it
    reads 0.310 at its floor of 0.342 (`RESPONSE1_RESULTS.md:180`).
- **S5b to S5f** add species and term kinds, and no level. They bring the molecule-type column, pair
  tables, triples, the field and the seam, flexible water, Stillinger-Weber, Sutton-Chen and ring
  polymers (`SCAFFOLD.md:471-478`).
  - The coarsening table's largest composite is the fluid element. Its other rows are a rigid
    molecule, a flexible molecule, an ion pair and a reacting pair (`SCAFFOLD.md:484-490`).
  - M5b reads the element law's horizon at 32, 64 and 128 kernel frames of 8 steps each, at most
    2.56 ps of water (`SCAFFOLD.md:590-591`).

**Scale.**
- **Up to 1 km.** 1 km is 5.37 × 10¹¹ slab widths (11.73 decades) and 1.61 × 10¹² element edges
  (12.21 decades, 25.58 factor-of-3 coarsenings) (`KM/km.out:250-251`). One arena spans 9.63
  decades, or 6.42 for a dense 3D scene (`SCAFFOLD.md:25`; `tier.rs:9-11`).
- **Count.** 1 km³ holds 3.34 × 10³⁷ molecules at 33.4 a cubic nm
  (`engine/crates/holon-render/src/tip3p.rs:52`). That is 2.32 × 10³⁵ S5a slabs and 4.18 × 10³⁶
  elements (`KM/km.out:236-245`).
- **Memory.** Its S5a state is 1.50 × 10⁴⁰ bytes, 3.48 × 10³⁰ wasm32 memories (`KM/km.out:271`).
  One 4 GiB memory holds 9,515,808 molecules, a cube 65.8 nm on a side: 2^32 bytes, less S0 to S4's
  486 pages (31,850,496 bytes) and S5a's fixed regions ELEM5, ROW5 and MARKS5 (34,552 bytes), over
  448 bytes a molecule (`SPEC_S5.md:44, :56-70`; `KM/km.mjs:443`; `KM/km.out:273`;
  `KM/fix2.out:14`).
- **Time.** One simulated second is 4 × 10¹⁴ steps.
  - For S5a's own 144 molecules that is 7,470 years at the Rust referee's 0.5895 ms a step: 11.2 s
    over 19,000 steps, which the record prints as 0.59 ms (`DESIGN/s5-build.md:447`;
    `KM/fix2.out:11`).
  - At the kernel's M10 step, 1.023 to 1.641 ms over its two runs, it is 12,963 to 20,801 years
    (`engine/kernel/s5_runs/gate5_run1.log:25`; `engine/kernel/s5_runs/plants5_run1.log:26`;
    `KM/fix2.out:12-13`).
  - For 1 km³ it is 5.47 × 10⁴⁶ s at the referee's step and 1.52 × 10⁴⁷ s at the kernel's first-run
    unframed step (`KM/km.out:260`; `KM/m10.out:13`).

**Viscosity.**
- **The one read.** The record's one viscosity of the liquid is η(0.27 Å⁻¹) = 4.4 × 10⁻⁴ Pa s, spread
  [3.9, 5.0], overdamped on every seed, on the derived model (`RESPONSE1_RESULTS.md:17`).
  - It is 2.28 times under water's 1.002 × 10⁻³ Pa s at 20 °C (`KM/km.out:274`).
  - It depends on k: 1.4 to 1.9 × 10⁻⁴ on 128 waters and 4.4 to 5.8 × 10⁻⁴ on 432
    (`conformance/water_observatory/VIEW_SEARCH_RESULTS.md:13`).
  - The hydrodynamic side "needs 8,000 to 67,000 waters" (`SEAM_NS0_REVIEW.md:84-85`), 56 to 465
    times S5a's 144.
  - No TIP3P or mW viscosity read is on the record (`DESIGN/tiers-and-water.check.md:313`;
    `S5A_SHEAR1_STAKE.md:50`). The literature's bulk TIP3P is 0.321 mPa s at 298 K, with Ewald sums
    (`S5A_SHEAR1_STAKE.md:50`).
- **S5a's longest shear wave** is k1 = 2π/L = 0.337244 Å⁻¹ (`S5A_SHEAR1_STAKE.md:317`). A periodic
  slab tiled over a face repeats one slab's motion, so the tiling carries no longer wave.
- **Decay times.** At water's ν = 1.003 × 10⁻⁶ m²/s (`reader_explore/kinetic/REPORT.md:109`) the
  shear rate is ηk²/ρ (`RESPONSE1_PREREG.md:20-21`).
  - The k1 mode decays in 87.7 fs.
  - A 1 km mode decays in 2.53 × 10¹⁰ s, 800 years, 2.88 × 10²³ times longer.
  - A 1 km flow at 1 m/s has Re = 1.0 × 10⁹. It feels viscosity only below its Kolmogorov length,
    0.178 mm, which is 2.9 × 10⁵ element edges (`KM/km.out:278, :284`).
- **No viscosity on the walk's own kernel.**
  - The frozen reader states "No export names an atom or a molecule" (`SPEC_READER.md:410`).
  - The uniform walker gas "has number diffusion and no Navier-Stokes window at any density"
    (`kinetic/REPORT.md:9`).
  - A Kubo shear viscosity "is not readable" (`reader_explore/collective-kubo/REPORT.md:12`).
  - Naming the three-walker cell [2,1] "the water molecule" is "Not supportable"
    (`triple-cell/REPORT.md:97-99`).

**What carries a 1 km flow.**
- **`km_world` alone.** The Rust engine's `km_world` is 256 × 256 columns of 3.90625 m over 1 km,
  500 m deep, stepped as shallow water (`engine/crates/holon-render/src/km_world.rs:24, :44-47,
  :101`). No line of it names viscosity.
  - Its coarse block holds 0.026 m against a 0.25 m budget, established by convergence with Mori and
    Zwanzig (`STANCE.md:147, :160-164`).
  - STANCE files the water cube and the cube's coarse path under engineering artifacts, "not
    evidence for any claim above" (`STANCE.md:136-148`).
- **The workbench's 1 km band** is held "FENCED as dynamics; the hydrostatic readout LIVE (it is
  arithmetic on measured constants, labelled as such)", and its exit is "the rungs beneath certify"
  (`conformance/water_observatory/WORKBENCH_FSD.md:646`).
- **ρgh at 1 km** is 9.79 MPa, 96.6 atmospheres (998.2 kg/m³, 9.80665 m/s²; `KM/km.out:298`). That is
  the spec's own "~9.8 MPa at 1 km, about 97 atmospheres" (`WORKBENCH_FSD.md:85-86`).

## (d) The page

**Not viable at 1 km; viable at its own scales, as a design.** The ported page draws nothing at
1 km. Its design (`DESIGN/cube-on-s5.md`, revised) runs the walk and the 144-molecule slab in
68,026,368 bytes. The code written for it runs the walk alone: the host module
`docs/water-cube/cube.mjs` loads `kernel_reader_simd.wasm` and no other binary (`cube.mjs:3-4`), and
its gate `smoke.mjs` runs that module under Node (`smoke.mjs:1-5`); both are untracked. The tracked
`docs/water-cube/index.html` is the old page, "1 km³ Water Cube" (`index.html:6`; last changed in
`2731448f`, 2026-12-02).

- **What it draws at each acuity** (`DESIGN/cube-on-s5.md`). One canvas shows one row at a time
  (`:326`).
  - **The walk**, on the reader tier: tiers 0 to 2 at side 18, and tier 3 at side 54, whose cell is
    27 cells, 4.844 × 10⁻³⁴ m (`:352-355`). It is the free walk, with no pulse on any tier
    (`docs/water-cube/cube.mjs:13`). This is the row the written code runs.
  - **Water**, on S5a: the same 144 molecules at all four window presets (`:585-590`). The presets
    are the whole slab (every atom fine), half the slab across (4.6577 Å, the default), one box
    across (3.1052 Å) and closed (every group carried). This row is the design's: `cube.mjs` does not
    host S5a, and `kernel_s5.wasm` is built, untracked, at 3 of 8 gates (`gate5_run1.log:26`).
  - **The continuum**: a fenced card with no kernel behind it (`:92, :748`).
  - Smoke check W-14 bars "1 km", "500 Mt", "Navier" and "mW" from the page (`:1005`).
  - The unitless Navier-Stokes cube and the mW layer leave the page (`:798-808`).
- **Span.** From the cell to 1 km is 37.75 decades. The design's drawn span is 2.72 of them: the walk
  1.43 (1 to 27 cells) and the water 1.29 (0.957 to 18.631 Å) (`KM/km.out:316`). At the 1 km view
  (3.333 m resolved) the slab is 1.79 × 10⁹ times too small to see, 19.39 tiers below
  (`KM/km.out:320`).
- **Memory.** The reader's 35,979,264 bytes and S5a's 32,047,104 make 68,026,368 bytes. That is
  1.58 % of a 4 GiB wasm32 memory, the same on a phone and on a desktop (`cube-on-s5.md:972`;
  `KM/km.out:302`).
- **Desktop, the walk: kernel time.**
  - Measured at 0.211 ms a hop at side 18 and 0.505 ms at side 24
    (`DESIGN/cube-port.md:525-527`).
  - Side 54 runs 5.733 ms a hop on one free tier. On four tiers with pulses on tier 0 it runs
    7.327 ms (`AB/proto_checks.out:11`), and G-RD12 reads 6.560 ms in that regime
    (`gates_final.txt:15`; `rd_init(54, 4, 1, …)` at `t_reader.mjs:360`). The page's free walk on
    four tiers is not measured; tiers 1 to 3 add 1.24 % to tier 0's site-hops (`KM/fix2.out:6-7`).
  - At the page's top rate, 60 hops a second (`cube-port.md:125`), the kernel takes 12.66 ms a wall
    second at side 18. At side 54 it takes 344.0 ms on one free tier and 439.6 ms on four tiers with
    pulses on tier 0 (`KM/fix2.out:8`).
  - A drawn frame holds at most one hop: 0.211 ms of kernel at side 18, and 5.733 to 7.327 ms at
    side 54. The draw time is not measured.
- **Desktop, water: kernel time.** S5a's kernel stands at 3 of 8 gates (M3, M6 and M7 green), with
  `pins5.json` absent; its logs are uncommitted (`engine/kernel/s5_runs/gate5_run1.log:2, :26`). M10,
  its time a step on scene 1, under Node, one thread, `nice -n 19`:
  - the first gate run, 2026-12-21T20:10:36Z: 1,641.1 µs unframed and 1,333.7 µs framed
    (`gate5_run1.log:25`);
  - the plant run's control, 20:26:02Z: 1,289.6 µs unframed and 1,022.7 µs framed
    (`engine/kernel/s5_runs/plants5_run1.log:2, :26`).
  - The step is 1.73 to 2.78 times the Rust referee's 0.5895 ms (`s5-build.md:447`;
    `KM/fix2.out:12-13`).
  - The kernel's time for a check of 8 steps is 10.67 to 13.13 ms on the first run and 8.18 to
    10.32 ms on the second, against 16.67 ms at 60 Hz (`KM/m10.out:4`; `KM/fix2.out:12-13`). The draw
    time is not measured: the one draw check, E11, ran on SwiftShader and counts 3 draw calls, 444
    instances and 23,088 bytes uploaded (`cube-port.md:34, :532`).
  - At 30 checks a second (240 steps, desktop only; `cube-on-s5.md:921`) the kernel takes 245 to
    394 ms a wall second over the two runs. At the default 8 checks a second it takes 65 to 105 ms
    (`KM/m10.out:6-7`; `KM/fix2.out:13`).
- **Phone.** No frame time is measured on a phone; the page's draw check E11 ran on SwiftShader
  (`cube-port.md:532`). The record's emulation is a 6× CPU throttle
  (`engine/crates/holon-draw/results/ATOMS_BEFORE_AFTER.md:52`).
  - Under it a check takes 49.1 to 78.8 ms of kernel over S5a's two M10 runs, 2.9 to 4.7 drawn frames
    (`KM/m10.out:10`; `KM/fix2.out:13`). At the 0.5 ms estimate and the referee's step it takes 24.0
    to 28.3 ms (`KM/km.out:314, :752`).
  - Side 54 allows at most 29.07 hops a second on one free tier and 22.75 on four tiers with pulses
    on tier 0 (`KM/fix2.out:9`).
  - Below 720 pixels the page offers no 30 checks a second (`cube-on-s5.md:931-934`).
- **A 1 km cube page on the kernel.** 1 km³ of S5a state is 3.48 × 10³⁰ wasm32 memories
  (`KM/km.out:271`).
- **The old page.**
  - It drew 1 km with a 64³ GPU fluid of 15.625 m voxels (`docs/holon-draw/fluid3d.js:1, :17`).
  - Its viscosity is a per-step weight with no unit (`:272-273`). At 60 frames a second that is
    ν = 36.6 m²/s, 3.65 × 10⁷ times water's.
  - Its gravity, 22 voxels/s² a G (`:1107`), is 343.75 m/s² on a 1 km cube, 35.05 g
    (`KM/km.out:323-325`).
  - Its zoom jumps from the cube at 52.36 m (zoom 0.64) to a 3 Å to 4 nm box of mW molecules
    (zoom 0.65): 10.12 decades with nothing drawn between (`docs/water-cube/index.html:194, :345`;
    `KM/km.out:327`).

## What the ported page can truthfully show at 1 km

At 1 km the ported page draws nothing live, and it says so. The page is a design
(`DESIGN/cube-on-s5.md`); the code written for it, `cube.mjs` and `smoke.mjs`, untracked, runs the
walk alone.

| item | from | what it shows at 1 km |
|---|---|---|
| the walk, tiers 0 to 3 | the reader tier (`kernel_reader_simd.wasm`), the free walk; run by the written host module (`cube.mjs:13`) and its gate `smoke.mjs` | its widest box, 27 cells (4.844 × 10⁻³⁴ m): the walk at its own scale. Each tier frame closes at third order, 30.956 r³ |
| water, 144 molecules | S5a (`kernel_s5.wasm`, built, untracked, 3 of 8 gates), drawn live by the design (`cube-on-s5.md:85-92`); `cube.mjs` does not host it | an 18.631 Å slab, 11.73 decades below 1 km. The design draws density in 36 boxes, momentum on 99 faces, and each hand-over of an element as a ledger row (`cube-on-s5.md:89-92`) |
| the ladder | a panel, no kernel | each row's relation, standing, status and numbers (`cube-on-s5.md:740-748`) |
| the continuum | a fenced card, no kernel | "MEASURED once ... the cube's dynamics FENCED" (`TIERS.md:76`); η(0.27 Å⁻¹) = 4.4 × 10⁻⁴ Pa s on the derived model |
| ρgh at the bottom of a kilometre of water | a card: arithmetic on measured constants | 9.79 MPa, 96.6 atmospheres, LIVE by FSD-W3 (`WORKBENCH_FSD.md:646`). W-14 bars the string "1 km" (`cube-on-s5.md:1005`), so this card goes on the page on the lead's word |
| the cube band (1 km), the fluid-element band (µm to m), the H-bond network (~10 nm) | fenced (`WORKBENCH_FSD.md:646-648`) | named on the card, not drawn |
| the 64³ GPU fluid, `km_world`'s flow, the mW layer | leave the page (`cube-on-s5.md:798-808`) | engineering artifacts (`STANCE.md:136-148`) |
| tier 77's box, 884 m (on the world model's rail, not on the cube page) | the reader tier re-seated at base 77 (`world-model-delta.md:460`) | the walk's nine-cell box with cells named 98.22 m; the world model's draft declares the walk's boxes `rung`s (`world-model.md:1044, :1046`), and a re-seat carries no certificate across it |

**Words for the page** (middle-school English):
1. "Space is made of cells, and time of frames. A pattern moves at most one cell each frame. That is
   the top speed. The widest box here is 27 cells."
2. "This water is 144 molecules in a slab 1.86 billionths of a metre across. Their rules come from a
   water model chosen in 1983. They are not worked out from the walk."
3. "A cube of water one kilometre on each side holds 3.34 × 10³⁷ molecules. Nothing on this page
   computes that much water. How water flows at that size is not shown here. The steps below it must
   be checked first."
4. "At the bottom of a kilometre of water, the water above pushes with 9.79 million pascals, 96.6
   times the push of the air at sea level. This is arithmetic on measured numbers, not a
   simulation."

Lines 3 and 4 name a kilometre, so they go on the page only on the lead's word (W-14).

## Runs owed

Each is a run, with what it reads, once. Three are the world model's O-runs (items 2, 5 and 26):
none has a campaign assigned, and the lead's baseline places the staked O-runs under campaigns 148, 27
and 44, with 149 the next unused number (`DESIGN/world-model.md:1176`).

*The walk and the reader tier:*
1. **The reader tier into the repository:** its fragments, the reference `reader_ref.mjs`, the
   gates, plants and pins (`SPEC_READER.md:3, :346`), and the Rust referee owed before the tier ships
   (`SPEC_READER.md:413`). No campaign.
2. **O8, also F5, the reader tier's price as a staked read:** what a consumer loses when the wider
   tier's own walk stands in for the view, with a standard error and nulls, so that `walk.tier`
   stands as a `tier` (`world-model.md:1185`; `cube-on-s5.md:384-388`). For a 1 km view it is read
   at the 1 km wave, r = 4.2 × 10⁻⁴ to 3.8 × 10⁻³ a site of the tier below, at tiers 72 to 74
   (`KM/km.out:178, :187, :196`). Campaign: none assigned (the O-run baseline above).
3. **G-R6-FIX on RIPPLES-1's instrument:** the fixed point of the closure price, tier to tier, that
   the spine forces (`RIPPLES1_STAKE.md:268-278, :390-393`). Campaign 122, with 58.
4. **The law a coarse tier's pulse obeys** (a twist and rotation rows for each tier), so that the
   tier map closes with the encounter on (`SPEC_READER.md:409, :428`). No campaign.
5. **O5, side 54's window of four tiers,** with the gap law over three maps (`world-model.md:1182`).
   Campaign: none assigned (the O-run baseline above).
6. **A reader box that spans 1 km at the tier that shows it:** sides of 550 to 4,948 sites against
   54, and a period word past 3^19 (`SPEC_READER.md:105, :429`). No campaign.
7. **A closed-form jump of the free walk over n frames on the reader tier**, the scaffold's
   `frame(n)` (`SCAFFOLD.md:82-84`), one phase a mode by `frameCos` (`StraightLine.lean:1263-1267`).
   It is read against the tier's own walk, which drifts 0.079 rad a drawn frame at tier 73. No
   campaign.
8. **S7, one zoom from the cell to the horizon across nested arenas** (37.75 decades, 3.92 arenas),
   and S6's ground and ocean (`SCAFFOLD.md:233-234`). No campaign.

*The chain from the walk to water:*

9. **GF2, the 3+1D hadron box:** G1 to G3 at the staked volume (`TIERS.md:296`;
   `GF2A_QCD2_RESULTS.md:18-20`). No campaign; it has its own freeze.
10. **The nucleus as a derived quantity:** S3's ten DECLARED rows swapped for a derived table
    (`CAMPAIGNS.md:1682-1685`). Campaign 28.
11. **The electron's term:** RCA-GAUGE-CONE-1's charged and transverse poles on one finite-density
    state (`CAMPAIGNS.md:975, :1152`). Campaign 44.
12. **What breaks rank one,** which gives the two light families their masses, the electron's among
    them (`CAMPAIGNS.md:567-568`). Campaign 131.
13. **The bound state of an electron word on a proton on the walk**, the last link from the walk to
    the atom (`triple-cell/REPORT.md:101`). No campaign.
14. **TRIPLE-CELL-1:** three walkers started at one cell, and whether the cell holds
    (`conformance/unify/TRIPLE_CELL1_STAKE.md:5`). Campaign 148 (f).
15. **A11:** the stationary state of the interacting beat, with a connected charged and transverse
    response, which a Kubo read on the walk needs (`GANTT.md:137`; `collective-kubo/REPORT.md:14`).
    No campaign; GANTT task A11, blocked.

*The kernel's water:*

16. **S5a to its gates M0 to M11**, M10 among them, with the results recorded (`SCAFFOLD.md:510-523`).
    The first kernel gate run reads 3 of 8, with `pins5.json` absent
    (`engine/kernel/s5_runs/gate5_run1.log:2, :26`). The first plant run catches 1 of 35 plants, and
    30 of 35 change a gate or read line of the control (`plants5_run1.log:3, :240`). No campaign.
17. **S5b's M5b:** the element law's horizon at 32, 64 and 128 kernel frames of 8 steps
    (`SCAFFOLD.md:591`). No campaign.
18. **S5c to S5e:** the engine's derived force law of water on the kernel (`SCAFFOLD.md:475-477`).
    No campaign.
19. **A coarsening level above the fluid element**, an element of elements; the table ends at the
    element and the ion pair (`SCAFFOLD.md:484-490`). No campaign and no stake.
20. **S5A-SHEAR-1:** TIP3P's shear rent on S5a at k1 = 0.337244 Å⁻¹ and 2k1
    (`S5A_SHEAR1_STAKE.md:1, :7`). Campaign: none by the stake's own line; the number is the lead's
    (handoff ask 2).

*The continuum:*

21. **η(k → 0), the Stokes-Einstein violation and the long-wave sound speed**, each its own stake on
    the observatory's carrier at 8,000 to 67,000 waters (`CAMPAIGNS.md:1678-1681`;
    `SEAM_NS0_REVIEW.md:83-85`). Campaign 27.
22. **The continuum's crossover**, owed as a measurement under a frozen stake (`TIERS.md:300`). No
    campaign.
23. **The fluid element's fine-model seeds and RESPONSE-1's arm T** (`TIERS.md:298`;
    `RESPONSE1_AMENDMENT_6.md:93-97`). No campaign.
24. **The rungs beneath the cube, certified as closed views of the molecular dynamics.**
    - Node G's rung 1 is the H-bond network; rung 2 is the fluid element, on a successor carrier of
      at least 400 atoms (`WORKBENCH_FSD.md:647-648`; `RUNG2_RESULTS.md:231`).
    - Then CUBE-0, the cube band's flip.
    - Then a continuum `tier` joined to the fluid element by `function` (`tiers.continuum.json:14-18`).
    - No campaign.

*The page:*

25. **S8:** a measured frame time on a phone at each rung, the reader at sides 18 and 54 and S5a
    included (`SCAFFOLD.md:242`). No campaign.
26. **O7:** the page in a browser on a phone and on a wide screen, shown to the lead before any
    publication (`world-model.md:1184`). Campaign: none assigned (the O-run baseline above).

## Where the readers parted, settled

- **The walk's age.** One reader took n_own = 7.650 × 10⁶⁰, which is the horizon in cells, as the
  age. The age is age_own = 7.2749 × 10⁶⁰ frames (`FRAME_SUMMARY.txt:29, :31`), so one face frame is
  1.1744 × 10⁵² ages, not 1.1169 × 10⁵². The verdict stands on either.
- **ρgh.** 4.905 MPa is the figure at `km_world`'s 500 m depth. 9.789 MPa at 1 km is the spec's own
  (`WORKBENCH_FSD.md:85-86`).
- **Desktop frame time.**
  - One reader charged a check and a 5-hop frame to every drawn frame, 5.77 and 33.2 ms. That is 480
    steps and 300 hops a second, against the page's caps of 240 and 60 (`cube-on-s5.md:921`;
    `cube-port.md:125`).
  - The canvas shows one row at a time (`cube-on-s5.md:326`), so a drawn frame holds at most one
    check or one hop of kernel time: 8.18 to 13.13 ms for a check over S5a's two M10 runs, and for a
    hop 0.211 ms (side 18), 5.733 ms (side 54, one free tier) or 7.327 ms (four tiers, pulses on
    tier 0).
  - Each is under 16.67 ms. The draw time is not measured.
- **Side 54 a hop.** The count is 5.697 ms (`cube-port.md:528`). G-RD12 reads 6.560 ms on four tiers
  with pulses on tier 0 (`gates_final.txt:15`; `t_reader.mjs:360`). The run is 5.733 ms on one free
  tier (1.006 times the count) and 7.327 ms on four tiers with pulses on tier 0 (1.286 times)
  (`AB/proto_checks.out:11`). The page's free walk on four tiers is not measured.
- **`kernel_s5.wasm`.** No commit holds it. `69fe3b5e` (2026-12-21T19:01:08Z) holds no wasm, and at
  HEAD `c325ec1e` the file is built and untracked: 159,451 bytes, sha256 `6a762bbe…` (`git status`;
  `KM/km.out:739`). Its first gate run reports M10 (`gate5_run1.log:25`), and the plant run's control
  reports it again (`plants5_run1.log:26`); both postdate every reader.
- **Which fluid element.** The register's `tier` is read on RESPONSE-1's 2.936 Å cell: 1 km is
  12.53 decades above it. S5a's element is 6.2103 Å: 12.21 decades. S5a's element carries the cell
  chart's variables (`SCAFFOLD.md:575`), OPEN under drive at 50 m/s; the register's `tier` rests on
  the face chart at 200 m/s (`tiers.fluid_element.json:147`).
- **"A face one slab thick."** Read as 18.631 Å of liquid it is 6.22 × 10²⁵ molecules. Read as S5a's
  slab tiled it is 4.15 × 10²⁵. The ratio is L/4a = 1.500.
- **Viscous time over 1 km.** L²/ν = 31,600 years is a different quantity. The decay time
  1/(νk²) = 800 years is the record's form, ηk²/ρ (`RESPONSE1_PREREG.md:20-21`). That form gives
  139.4 fs on the 432-water box against the record's "~140 fs".
- **Compute for one second of 1 km³.** It is 4.64 × 10⁴⁶ s at the 0.5 ms estimate, 5.47 × 10⁴⁶ s at
  the referee's 0.5895 ms, and 1.52 × 10⁴⁷ s at the kernel's first-run unframed M10.
- **The base-77 box.** "Viable as the free walk" and "not represented" both hold. The box is tier 0's
  bytes on the world model's rail, not SPEC_READER's. It moves its lowest modes at 0.956 c and
  0.913 c.
- **The mesh at 1 km.** The mesh design's own rule gives 512 leaves across at any domain: 1.049 × 10⁶
  nodes and 1.51 × 10⁸ bytes (`engine/MESH_DESIGN.md:16-30`). At one leaf a pixel it is 4.0 × 10⁶
  nodes on 1,000 pixels. The design's claim is a surface, and single-tier (`MESH_DESIGN.md:61-63`).

## Faults found in the record, said once

1. **FSD-W1's count.** The hero demo, "the 1 km × 1 km water cube" (`WORKBENCH_FSD.md:366`), says "A
   kilometre of water is ~3e31 molecules" (`:367`). 1 km³ holds 3.34 × 10³⁷; 3 × 10³¹ is a 1 km
   column 0.90 m² across (`KM/km.out:331`).
2. **The page ladder's water rung** says 144 molecules in its plain text and 196 in its carrier
   state (`standard/registry/ladder.water.json:5, :9`).
3. **RESPONSE-1's "L ≳ 8 nm, ~35,000 waters"** (`RESPONSE1_PREREG.md:22-23`). An 8 nm cube holds
   17,101 waters at 33.4 a cubic nm, and 35,000 fill 10.16 nm (`KM/km.out:290`).
4. **The cell chart beside the face chart, at two drives.** `TIERS.md:75` and the register's
   remainder (`tiers.fluid_element.json:200`) set the face chart's 0.180 against the cell chart's
   0.31. Both are pooled 36-cycle reads at 200 m/s: the cell chart's 0.310 sits at its floor of 0.342
   (`RESPONSE1_RESULTS.md:180, :214`). `SCAFFOLD.md:575` sets the same 0.180 "at 200 m/s" against
   0.622 and names no drive for it; 0.622 is the cell chart at 50 m/s on three longitudinal seeds
   (`RESPONSE1_RESULTS.md:12, :179`). Handoff ask 6 reads 0.31 and 0.622 as one closure given twice;
   they are the two drives, and the line that mixes them is `SCAFFOLD.md:575`.
5. **The workbench still draws a 1 km cube.** It shows "1 km × 1 km × 1 km CUBE · {massMt} Mt H₂O"
   (`docs/workbench/app.js:3354`) and zooms "from 1 km³ into live mW molecules" (`:4387`). The
   port's plan takes up only `docs/index.html:29-30` (`cube-on-s5.md:1087`).

**The concern, once.** S5a's kernel step is 1.73 to 2.78 times the Rust referee's over its two M10
runs (1.023 to 1.641 ms against 0.5895 ms; `gate5_run1.log:25`; `plants5_run1.log:26`;
`s5-build.md:447`). The referee walks WaterMd's Verlet list, and the kernel tests every pair
(`s5-build.md:496`; `SPEC_S5.md:82-85`). A kernel tier ships only when it matches the referee and
beats it on the staked benchmark (`CLAUDE.md:182`).

## Every number, with its source

| # | quantity | value | regime | source |
|---|---|---|---|---|
| | **units** | | | |
| 1 | the cell | 1.1100728 Planck lengths = 1.794161 × 10⁻³⁵ m | derived; proved inside (1.1100, 1.1101) | `ClosedGroup.lean:363-364`; `FRAME_SUMMARY.txt:26-27` |
| 2 | the frame | 5.984677 × 10⁻⁴⁴ s | the cell at light speed | `FRAME_SUMMARY.txt:28` |
| 3 | a site (a reader's mark) | half a cell, 8.9708 × 10⁻³⁶ m | reader tier | `SPEC_READER.md:148`; `KM/km.out:58` |
| 4 | hops a frame; frames a beat | 5 (1, 1, 2, 1, 1 half-cells); 3, so 15 hops a beat | forced by the geometry | `StraightLine.lean:156-162`; `CubeWalk.lean:80-83` |
| 5 | one second | 1.6709 × 10⁴³ frames, tier 90.59 | arithmetic | `KM/km.out:62, :96` |
| 6 | a 60 Hz drawn frame | 2.7849 × 10⁴¹ frames, tier 86.86 | arithmetic | `KM/km.out:95` |
| 7 | the walk's age | 7.2749 × 10⁶⁰ frames = 4.354 × 10¹⁷ s = 13.796 Gyr | the record | `FRAME_SUMMARY.txt:31`; `KM/km.out:146` |
| | **(a) the walk cell by cell** | | | |
| 8 | 1 km | 5.5736 × 10³⁷ cells; tier 79.11 | arithmetic | `KM/km.out:66, :120` |
| 9 | the face (one cell thick); the cube | 3.1065 × 10⁷⁵ cells; 1.7315 × 10¹¹³ cells | arithmetic | `KM/km.out:122-124` |
| 10 | one second of the face; of the cube | 5.19 × 10¹¹⁸ cell-frames (2.60 × 10¹¹⁹ hops); 2.89 × 10¹⁵⁶ (1.45 × 10¹⁵⁷ hops) | five hops a frame | `KM/km.out:129-133` |
| 11 | the face's bytes; the cube's | 4.77 × 10⁷⁸ B = 1.33 × 10⁷¹ reader modules; 2.66 × 10¹¹⁶ B | 192 B a site, 8 sites a cell | `SPEC_READER.md:81`; `KM/km.out:134-137` |
| 12 | the reader module | 549 pages, 35,979,264 B | frozen contract | `SPEC_READER.md:79` |
| 13 | the reader's widest box; 1 km in such boxes | 54 sites = 27 cells = 4.844 × 10⁻³⁴ m; 2.06 × 10³⁶ | frozen contract | `SPEC_READER.md:160-161, :429`; `KM/km.out:138-140` |
| 14 | the prototype's rate | 2.430 × 10⁷ site-hops a second | side 54, four tiers with pulses on tier 0, 15 hops in 98.4 ms; Node v22, one thread | `gates_final.txt:15`; `t_reader.mjs:360` |
| 15 | one frame of the face, hop by hop | 5.11 × 10⁶⁹ s = 1.17 × 10⁵² walk ages | at row 14's rate | `KM/km.out:143, :150` |
| 16 | one second of the face, hop by hop | 8.54 × 10¹¹² s | at row 14's rate | `KM/km.out:152` |
| 17 | the beats word at its largest | 2,147,483,647 beats = 3.86 × 10⁻³⁴ s | i32 | `SPEC_READER.md:91`; `KM/km.out:153` |
| 18 | one `rd_hop` call at its largest | 4.29 × 10⁸ frames = 2.57 × 10⁻³⁵ s | i32 | `SPEC_READER.md:168`; `KM/km.out:156` |
| 19 | the largest tier the period word holds | j = 19 (20 read unsigned) | i32, 3^19 = 1,162,261,467 | `SPEC_READER.md:105`; `KM/km.out:158` |
| 20 | cells a pixel at 1 km | 5.57 × 10³⁴ (1,000 px); 1.39 × 10³⁴ (4,000 px) | S0 steps fine only at ≤ 1 | `SPEC.md:123`; `KM/km.out:160-162` |
| | **(b) the reader's view** | | | |
| 21 | the tier that shows 1 km on 1,000 px | 72.825 by cell (73.455 by mark) | one cell a pixel, 1 m | `KM/km.out:67, :165` |
| 22 | the tier that shows 1 km on 4,000 px | 71.563 (72.194) | 0.25 m a pixel | `KM/km.out:70, :167` |
| 23 | the sandbox's acuity at 1 km | 3.333 m, tier 73.92 | 3 px of a 900 px stage | `tier.rs:380-383`; `KM/km.out:68` |
| 24 | cells of tiers 72, 73, 74 | 0.4042 m; 1.2126 m; 3.6378 m | arithmetic | `KM/km.out:173, :182, :191` |
| 25 | the world model's resolved tier | 76 (1,000 px), 74 (4,000 px); at the cap, face 77 (415 blocks), cube 78 (313) | draft rule, px 6 | `world-model.md:40, :42`; `AB/resolved_ab.out` |
| 26 | `rd_init` on the prototype | (54, 4 tiers) → 0; side 56 or 1,000 → 1; 5 or 73 tiers → 2 | prototype run | `AB/proto_checks.out:1` |
| 27 | tier 73's field over 1 km | 1,649.4 sites across (30.5 × side 54); face 5.22 × 10⁸ B; cube 8.61 × 10¹¹ B | 192 B a site | `KM/km.out:183` |
| 28 | tier 74's; tier 72's | 549.8 sites, face 5.80 × 10⁷ B, cube 3.19 × 10¹⁰ B; 4,948.1 sites, face 4.70 × 10⁹ B, cube 2.33 × 10¹³ B | 192 B a site | `KM/km.out:174, :192` |
| 29 | tier frames in a drawn frame | 1.24 × 10⁷ (72); 4.12 × 10⁶ (73); 1.37 × 10⁶ (74) | 60 Hz | `KM/km.out:176, :185, :194` |
| 30 | one drawn frame, hop by hop | tier 73: face 26.7 days, cube 120.5 years; tier 74: face 0.99 day, cube 1.49 years; tier 72: face 721 days, cube 9,764 years | row 14's rate | `KM/km.out:177, :186, :195` |
| 31 | the third-order pin | 30.9561 r³ a tier frame | free walk, (0.36, 0.48, 0.8), r 0.0125 per side-18 site (the tier below), side 18 to 6, begun at a face | `gates_final.txt:6`; `SPEC_READER.md:348` |
| 32 | the same at the 1 km wave numbers | d/r³ 30.956 to 30.960 | r per site of the tier below, 4.2 × 10⁻⁴ to 1.25 × 10⁻², prototype run | `AB/proto_small_r.out` |
| 33 | one tier frame on the 1 km wave | tier 72: 2.35 × 10⁻⁹; tier 73: 6.34 × 10⁻⁸; tier 74: 1.71 × 10⁻⁶ | pin × r³, r per site of the tier below: 4.23 × 10⁻⁴ (tier 71's site), 1.27 × 10⁻³ (tier 72's), 3.81 × 10⁻³ (tier 73's) | `KM/km.out:178, :187, :196`; `KM/fix2.out:1-3` |
| 34 | tier 73, begun inside a frame; read mid-frame | 6.0 to 9.5 × 10⁻⁶; 9.1 × 10⁻⁴ to 1.7 × 10⁻³ | 3.7106 to 5.8666 r²; 0.72 to 1.31 r | `gates_final.txt:6`; `tier-reader/REPORT.md:14`; `KM/km.out:187` |
| 35 | price per own site | tier 1: 1.1465 κ³; tier 2: 1.1734 κ³; ratio 1.0235 | prototype, 18 to 6 to 2 | `gates_final.txt:6-7`; `KM/km.out:201` |
| 36 | S; 36 S; 32 S | 0.26026; 9.3694; 8.3283 | along (0.36, 0.48, 0.8) | `one_walk.tex:1402`; `tier-reader/REPORT.md:64`; `KM/fix2.out:4` |
| 37 | the price over 2,187 tier frames | 8.33 to 8.37 r³ a tier frame | prototype run against the view below, r 4.2 × 10⁻⁴ to 0.0125; 32 S = 8.3283 | `AB/proto_accum.out` |
| 38 | drift on the 1 km wave a drawn frame | against the walk: tier 72 0.0088 rad; tier 73 0.0790 rad (4.74 a second); tier 74 0.711 rad. Against the view below: 0.0078, 0.0703, 0.632 rad | (S/6)(k cell_J)³ = 36 S r³ and 32 S r³ a tier frame; 60 Hz | `KM/km.out:180, :189, :198, :200`; `KM/fix2.out:1-3` |
| 39 | wavelength drifting 1 rad a drawn frame | against the walk: 206 m (72); 429 m (73); 893 m (74). Against the view below: 198 m, 413 m, 858 m | as row 38 | `KM/km.out:180, :189, :198` |
| 40 | the encounter on, one tier frame | 0.2207 (schedules 0 and 1); 0.543 (schedule 2); 1.203 × 10⁻² with the coarse angle tripled | uniform state, side 18 to 6, θ π/24, q −1/3, mix 0.25; the same digits at Lean's places (amendment 1, untracked) | `SPEC_READER.md:409`; `tier-reader/REPORT.md:16`; `SPEC_READER_AMEND1.md:89` |
| 41 | the same on the prototype | 0.22067 and 0.54331 (seed 31); 0.1230 to 0.2566 over 40 spin-copy vectors, median 0.2241 | prototype run, schedule 1, mix 0.25 | `AB/proto_encounter.out:1-6` |
| 42 | the driven frame | closes to 4.417 × 10⁻¹⁶ (0.0073 of its bar); 4.112 × 10⁻¹⁶ (0.0069) at Lean's places | G-RD4, sides 6, 12, 18; the second by amendment 1, untracked | `gates_final.txt:5`; `SPEC_READER_AMEND1.md:384` |
| 43 | untwisted lowest modes, side 54 to 18 | (1,1,0) 0.1125; (1,1,1) 0.2202; (2,1,0) 0.2695; an axis 2.9 × 10⁻¹⁶ | free walk, one tier frame | `AB/proto_box54.out` |
| 44 | the base-77 box | cell 98.22 m; box 884.0 m; frame 3.28 × 10⁻⁷ s | world model's rail | `KM/km.out:212-213` |
| 45 | its lowest modes | (1,1,0) 0.9558 c, drift 0.0436 rad a frame; (1,1,1) 0.9135 c, drift 0.1046 rad | w(q) = arccos(cos q1 cos q2 cos q3) | `StraightLine.lean:1263-1267`; `KM/km.out:216` |
| 46 | the walk on those waves (625 m, 510 m) | short of c by 1.36 × 10⁻⁷⁵ and 2.71 × 10⁻⁷⁵ | (S/6)(k cell)² | `one_walk.tex:1402`; `KM/km.out:749` |
| | **(c) water** | | | |
| 47 | register links | 0 from the walk; 2 `function`; 3 `context`; 1 of 6 rows a `tier` | the register at HEAD | `tiers.*.json`; `KM/km.out:337-345` |
| 48 | SCHWINGER-3 | M_V/g = 0.553116, 2.0 % from the continuum | 1+1D | `TIERS.md:71` |
| 49 | GF2a's exact arm | N = 10 against a staked 40 and 60 | QCD2 colour lanes | `GF2A_QCD2_RESULTS.md:18` |
| 50 | the proton's mass | 0.977 GeV against 0.938 | MASSES1, one Yukawa coupling and α_U | `TIERS.md:327` |
| 51 | the molecule | certified strict, 893.8 fs against 834; vibrations dropped at +0.325 ± 0.099 kT a water | the engine's derived model | `TIERS.md:74` |
| 52 | the fluid element | price 0.039 ± 0.0073, window (0.0033, 0.039); D = 0.180 ± 0.058 against a 0.2 bar | closure: the rigid operator driven at 200 m/s, three longitudinal arms, 36 cycles pooled, 8 cells; price: the rigid operator at 293 K in equilibrium, three seeds, lag 1 ps; the derived model of water (not water) | `tiers.fluid_element.json:147-150, :219-220`; `RESPONSE1_RESULTS.md:13` |
| 53 | RESPONSE-1's cell | 2.936 Å (L = 44.39 bohr = 23.49 Å, 8 cells) | the observatory's carrier | `RESPONSE1_PREREG.md:27`; `KM/km.out:292` |
| 54 | the cell chart under drive | D 0.622 against a floor of 0.492 (OPEN); on the 200 m/s control 0.310 against a floor of 0.342 (at its floor) | 50 m/s, three longitudinal seeds, 36-cycle average, 8 cells; the control at 200 m/s, outside the linear regime | `RESPONSE1_RESULTS.md:12, :179-180` |
| 55 | S5a | 144 molecules; L = 18.630983 Å; walls at −10.815491 and 12.0 Å | TIP3P, 6 Å shifted force, 300 K, 2.5 fs | `SPEC_S5.md:27`; `SCAFFOLD.md:498` |
| 56 | S5a's liquid | 12.42 Å thick in a 22.815 Å gap; 0.0182 a cubic Å between the walls | at 33.4 a cubic nm | `KM/km.out:232-234` |
| 57 | S5a's memory | 448 B a molecule; 99,064 B of regions; 489 pages = 32,047,104 B | fixed layout | `SPEC_S5.md:44, :59-70`; `SCAFFOLD.md:508` |
| 58 | pair tests a step | 10,296 | every pair, no list | `SPEC_S5.md:82-85`; `KM/km.out:266` |
| 59 | the element | edge 6.2103 Å, 8 molecules; 36 a slab | 3 × 3 × 4 partition | `SPEC_S5.md:192-196`; `KM/km.out:230` |
| 60 | M5b's horizon | 32, 64, 128 frames; 128 frames = 2.56 ps | framed5 | `SCAFFOLD.md:590-591`; `KM/km.out:282` |
| 61 | 1 km over the slab; over the element | 5.37 × 10¹¹, 11.73 decades, 24.58 tiers; 1.61 × 10¹², 12.21 decades, 25.58 coarsenings | arithmetic | `KM/km.out:250-251` |
| 62 | one arena | 9.63 decades; 6.42 for a dense 3D scene | f64 arena | `SCAFFOLD.md:25`; `tier.rs:9-11` |
| 63 | 1 km³ | 3.34 × 10³⁷ molecules; 2.32 × 10³⁵ slabs; 4.18 × 10³⁶ elements | 33.4 a cubic nm (999.17 kg/m³) | `tip3p.rs:52`; `KM/km.out:236-245` |
| 64 | 1 km³ of S5a state | 1.50 × 10⁴⁰ B = 3.48 × 10³⁰ wasm32 memories | 448 B a molecule | `KM/km.out:271` |
| 65 | what one 4 GiB memory holds | 9,515,808 molecules, a cube 65.8 nm a side | (2^32 − 486 × 65,536 − 34,552) B / 448 B: S0 to S4's 486 pages and S5a's fixed ELEM5, ROW5 and MARKS5 set aside | `SPEC_S5.md:44, :56-70`; `KM/km.mjs:443`; `KM/km.out:273`; `KM/fix2.out:14` |
| 66 | S5a's step | 0.5 ms estimated; 0.5895 ms on the Rust referee (11.2 s over 19,000 steps; the record prints 0.59); on the kernel 1.641 ms unframed and 1.334 ms framed (first gate run), 1.290 and 1.023 ms (the plant run's control) | estimate; release Rust with a Verlet list; the kernel at 3 of 8 gates, `pins5.json` absent, Node, one thread, `nice -n 19` | `SCAFFOLD.md:508`; `s5-build.md:447`; `gate5_run1.log:25`; `plants5_run1.log:26` |
| 67 | one simulated second of S5a's 144 molecules | 7,470 years (referee); 16,905 to 20,801 years (kernel, first run); 12,963 to 16,346 years (kernel, second run) | 4 × 10¹⁴ steps | `KM/fix2.out:11-13`; `KM/m10.out:12` |
| 68 | one simulated second of 1 km³ | 4.64 × 10⁴⁶ s (estimate); 5.47 × 10⁴⁶ s (referee); 1.52 × 10⁴⁷ s (kernel, first run, unframed) | slabs tiled | `KM/km.out:260`; `KM/m10.out:13` |
| 69 | η of the derived model | 4.4 × 10⁻⁴ Pa s [3.9, 5.0], 2.28 under water at 20 °C | k = 0.27 Å⁻¹, the 432-water box, three seeds, overdamped on every seed | `RESPONSE1_RESULTS.md:17`; `KM/km.out:274` |
| 70 | η by box | 1.4 to 1.9 × 10⁻⁴ (128 waters); 4.4 to 5.8 × 10⁻⁴ (432) | equilibrium transverse current | `VIEW_SEARCH_RESULTS.md:13` |
| 71 | waters the hydrodynamic side needs | 8,000 to 67,000; boxes of 6.2 to 12.6 nm; 56 to 465 × 144 | water's relaxation time | `SEAM_NS0_REVIEW.md:84-85`; `KM/km.out:288` |
| 72 | S5a's k1; the 1 km wave | 0.337244 Å⁻¹; 6.28 × 10⁻¹³ Å⁻¹; ratio 5.37 × 10¹¹ | 2π/L | `S5A_SHEAR1_STAKE.md:317`; `KM/km.out:276` |
| 73 | shear decay | k1 mode 87.7 fs; 1 km mode 2.53 × 10¹⁰ s = 800 years; ratio 2.88 × 10²³ | water's ν = 1.003 × 10⁻⁶ m²/s, rate ηk²/ρ | `kinetic/REPORT.md:109`; `RESPONSE1_PREREG.md:20-21`; `KM/km.out:278` |
| 74 | a 1 km flow at 1 m/s | Re 1.0 × 10⁹; Kolmogorov length 0.178 mm = 2.87 × 10⁵ element edges | water's ν | `KM/km.out:284` |
| 75 | `km_world` | 65,536 columns of 3.90625 m, 500 m deep; wave speed 70.0 m/s | shallow water | `km_world.rs:24, :44-47`; `KM/km.out:296` |
| 76 | `km_world`'s coarse path | 0.026 m against 0.25 m (the mean alone 0.19 m) | its own solver | `STANCE.md:147, :160-164` |
| 77 | ρgh at 1 km | 9.79 MPa = 96.6 atm | 998.2 kg/m³, 9.80665 m/s² | `WORKBENCH_FSD.md:85-86`; `KM/km.out:298` |
| | **(d) the page** | | | |
| 78 | the page's memory | 68,026,368 B (549 + 489 pages), 1.58 % of 4 GiB | wasm32, fixed | `cube-on-s5.md:972`; `KM/km.out:302` |
| 79 | the walk, a hop | 0.211 ms (side 18); 0.505 ms (side 24) | measured, one thread, shared container | `cube-port.md:525-527` |
| 80 | side 54, a hop | 5.697 ms by count; 6.560 ms G-RD12 (four tiers, pulses on tier 0); run: 5.733 ms on one free tier, 7.327 ms on four tiers with pulses on tier 0; the free walk on four tiers not measured (tiers 1 to 3 add 1.24 % of site-hops) | prototype, Node v22 | `cube-port.md:528`; `gates_final.txt:15`; `t_reader.mjs:360`; `AB/proto_checks.out:11`; `KM/fix2.out:6-7` |
| 81 | the walk's speeds | 1, 5, 15, 60 hops a second | the page's control | `cube-port.md:125` |
| 82 | the walk's kernel time a wall second at 60 hops | 12.66 ms (side 18); 344.0 ms (side 54, one free tier); 439.6 ms (side 54, four tiers, pulses on tier 0) | as rows 79 and 80 | `KM/km.out:306`; `KM/fix2.out:8` |
| 83 | water's speeds | 1, 8, 64 (default), 240 (desktop only) steps a second | the page's control | `cube-on-s5.md:921` |
| 84 | a check of 8 steps | kernel: 10.67 to 13.13 ms (first run), 8.18 to 10.32 ms (second run); referee 4.72 ms | row 66; kernel time, draw time not measured | `KM/m10.out:4`; `KM/fix2.out:12-13`; `KM/km.out:308` |
| 85 | water's kernel time a wall second | 65.5 to 105.0 ms at 64 steps; 245.4 to 393.9 ms at 240 | row 66, kernel, both runs | `KM/m10.out:6-7`; `KM/fix2.out:12-13` |
| 86 | the kernel's time in one drawn frame at the page's top rates | water view: one check at most, 8.18 to 13.13 ms; walk view: one hop at most, 0.211 ms (side 18), 5.733 ms (side 54, one free tier), 7.327 ms (four tiers, pulses on tier 0); a 60 Hz frame 16.67 ms; draw time not measured | one row at a time; 240 steps and 60 hops a second | `cube-on-s5.md:326, :921`; `cube-port.md:125`; `KM/m10.out:8`; `KM/fix2.out:6, :12-13` |
| 87 | phone emulation | a check 49.1 to 78.8 ms (kernel, two M10 runs), 24.0 to 28.3 ms (0.5 ms estimate, referee's step); side 54: 34.40 ms a hop on one free tier (at most 29.07 hops a second), 43.96 ms on four tiers with pulses on tier 0 (at most 22.75) | 6× CPU throttle | `ATOMS_BEFORE_AFTER.md:52`; `KM/m10.out:10`; `KM/fix2.out:9, :12-13`; `KM/km.out:314, :752` |
| 88 | the design's drawn span | 2.72 of the 37.75 decades from the cell to 1 km (walk 1.43, water 1.29) | arithmetic | `KM/km.out:316` |
| 89 | the slab at the 1 km view | 1.79 × 10⁹ times under the 3.333 m resolved; 19.39 tiers below | sandbox acuity | `KM/km.out:320` |
| 90 | the old GPU fluid | voxel 15.625 m; ν = 36.6 m²/s at 60 frames a second (3.65 × 10⁷ × water's); 1 G = 343.75 m/s² = 35.05 g | the page's cube taken as 1 km | `fluid3d.js:17, :272-273, :1107`; `KM/km.out:323-325` |
| 91 | the old zoom's gap | 10.12 decades, 52.36 m (zoom 0.64) to 4 nm (zoom 0.65), drawn by nothing; 10.10 from 50 m | `index.html` as committed | `index.html:194, :345`; `KM/km.out:327` |
| 92 | FSD-W1's "~3e31" | a 1 km column 0.898 m² across; 1 km³ holds 1.11 × 10⁶ times more | 33.4 a cubic nm | `WORKBENCH_FSD.md:367`; `KM/km.out:331` |

Checker's item on the record's 0.31 (faults, item 4): its wording "no cell-chart 0.31" was not used, because `RESPONSE1_RESULTS.md:180` holds the cell chart's pooled 0.310 at 200 m/s; item 4 is rewritten to the record instead.
