# The kernel's words, re-read: a philological backpass of the WAT engine (2026-12-13)

Read and measure only. Nothing was committed, pushed or edited outside this file and the scratch directory
`engine/kernel/spike/phil/` in wt-spike. Every build ran through `grace-sched` at `nice -n 19`. No GPU job ran. Campaign 109
is named by no fork or file read here.

Format as `PHILOLOGY_BACKPASS.md` (origin/main `a0a76a5f`): each word, what it has meant, where it first occurs in its sense
(repository, commit, date; the date is the sense's), what the record supports, and a verdict. KEEP: the word says what the
record says. GLOSS: keep the word, add the sentence that fixes its sense. AMEND: the wording changes; the proposed word is given.

Sources opened: `engine/kernel/{build.sh, SPEC*.md, src/*.wat, b2..b5/, dp1/}` and `engine/SCAFFOLD.md` in wt-pa (origin/main);
the fork-only fragments and SPECs in wt-s1x, wt-ts, wt-ripples-lanes, wt-lane-w, wt-wc, wt-pf2run, wt-hand1d2 (`h5/`),
wt-ripples-reads, wt-goldworm, wt-b2x, wt-cell; the translators `engine/kernel/gpu/translate.mjs` (wt-hand1k) and
`engine/crates/holon-gpu/s1x/{translate.mjs, build.sh}` (wt-ripples-reads); `holon-draw-ladder/src/{story.rs, scenes/}` and
`docs/ladder/` in wt-pa; the Lean files named below in wt-pa; `conformance/omega/ONE_READ1_RESULTS.md`; `STEELMAN.md` ("The
tower"). The inventory is `SPIKE_FINAL_KERNEL.md` beside this file; its counts are not repeated.

## A. The tiers and lanes

The codes come from `engine/SCAFFOLD.md` section 8 (commit `96fe3b15`'s neighbours, 2026-12-01): **S** is a step of the
scaffold ("Each step adds one rung"), numbered by rung: S0 cells and photons, S1 cells in three axes, S2 charge and the links,
S3 hadron and nucleus, S4 atom. Every later code was coined in its SPEC's title. The letters P (S1P) and X (S1X) are not
expanded in any SPEC; their sense is the SPEC's subject. **L** is the loop (SPEC_L1: "the single frame's one-loop
integrand"). First commits: `git log --diff-filter=A --format='%h %ad' --date=short -- <SPEC or fragment>` run in the
worktree holding the file.

| code | letters | first in its sense | what it computes | in the frame's words | rung it serves | floor / step | Lean | SPEC | Rust referee | verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| S0 | scaffold step 0: "cells and photons" | `96fe3b15` 2026-12-01 (SPEC.md); fragments `9f20c3cf` 2026-12-01 | a one-axis two-component walk on 601 cells in f64, its coarse totals, a 52-byte mark per cell, and an exact i32 Hadamard arm on 121 cells | the walk on one axis: one cell per frame | "space and time come in pieces" (the one-axis form of scene 1) | floor 1, step 1 | `StraightLine.step1_one_cell_per_frame` (stated on three axes; S0 is its one-axis case) | `SPEC.md` | `holon_closure::walk::Walk`; holon-kernel-ref `coarse.rs`, `exact.rs` | GLOSS: "S0, the walk on one axis". Its step function's comment AMEND (section B, *read*) |
| S1 | scaffold step 1: "cells in three axes" | `cb6e1f25` 2026-12-01; `60_walk3` `f59afc50` 2026-12-01 | the three-axis walk on a 64^3 box, sub-steps `S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)`, its acuity and marks; an exact i32 arm on 32^3 | the frame: five steps `a b c b a` of sizes 1 1 2 1 1 | "space and time come in pieces" (scene 1's `scene1_marks` is written as this tier's referee) | floor 1, steps 1 and 2 | `step1_one_cell_per_frame`, `step12_five_is_least` | `SPEC_S1.md` | `holon_closure::walk3::Walk3`; `kernel3.rs`, `exact3.rs` | KEEP |
| S1P | not expanded; the SPEC's subject is "the cycled beat" | `daf73124` 2026-12-02 | S1's frame with the axis order taken from `t3 mod 3` (`w3_cycle`), and the speed table `V3P` | the beat: three frames, each with the directions turned one place | "space and time come in pieces" | floor 2, step 2 | `step2_three_frames_one_beat` | `SPEC_S1P.md` | `Walk3` with cycle on; `kernel3.rs` | AMEND: say "S1P, the beat" in prose (the code stays: gates and pins name it) |
| S1R | R the read | `d9068737` 2026-12-02; fragment `2b48c855` | 4,096 modes, each a three-component flavour vector, turned through the fifteen sub-steps of a beat and read once at `place1r` | the read: `R_n(e) = e I + (1 - e) n n^T` at one step of the beat | "what a read does" (scene 3 runs the same instrument, `held_reads::Held`) | floor 0, floor 2; step 7 (the 7.873 % upkeep) | `Read.read`, `Read.read_contracts`, `WordCost.rent_is_throughput` | `SPEC_S1R.md` | holon-kernel-ref `read1r.rs` | KEEP |
| S2 | scaffold step 2: "charge and the links" | `6eca6950` 2026-12-01; `7fe78a3f` | 36 complex amplitudes of the LINKS-1 SU(2) chain stepped by `U = exp(-i W / 8)`, its closure and marks | the closed group: thirds never seen alone (confinement on a chain) | "why forces exist" (rung not built) | floor 3 | none found | `SPEC_S2.md` | `links2.rs` (`holon_unify::links`) | KEEP |
| S3 | scaffold step 3: "the nucleus, DECLARED" | `64f88d67` 2026-12-01; `1d2bfede` | reads a table of ten nuclei (Z, A, spin, mass, radius) and draws them | a measured table carried for drawing; its derivation owed | "atoms and molecules" (the nucleus band of the micro scenes) | above the tower | none found | `SPEC_S3.md` | `nucleus3.rs` | GLOSS on DECLARED (section B) |
| S4 | scaffold step 4: "the atom" | `5403767a` 2026-12-01; `eb08ac75` | 64 hydrogen atoms or one molecule, a pair law from a carried curve slot, velocity Verlet, the composite layer | atoms and the read that keeps a few facts | "atoms and molecules" | above the tower | none found | `SPEC_S4.md` | `atom4.rs` | KEEP |
| L1 | L the loop: "the single frame's one-loop integrand" | `1e2b918c` 2026-12-03; `88d4748e` | the one-loop integrand of one frame at a point `l` (2 by 2 complex sub-step matrices), and its integral over a base box | the price of the interacting walk on one frame | "the three phase beat" | floor 8 | none found | `SPEC_L1.md`, `SPEC_L1_AMEND1.md` | `loop1.rs` | KEEP |
| L2 | L the loop, on the beat: "the band price on the three-frame beat, for any cut" | `ff5d98ad` 2026-12-06; `c0_beat2` `cac5db99` 2026-12-06 (wt-pf2run) | the band price on the beat for any cut, sixteen evaluations of loop plus contact, and the point rule | the price `0.0205` per unit of coupling, on the beat and on every cut | "the three phase beat" | floor 8, step 12 | none found | `SPEC_L2.md` and amendments (wt-pf2run) | `beat2.rs` (wt-pf2run) | GLOSS: its internal prefix AMEND (section C) |
| S1X / lane M | X not expanded; "the driven and read walk, part M, the mode lane" | `10ac1d5f` 2026-12-06; `d0_modex` `898eddcd` 2026-12-07 | the frame and beat as unit quaternions at a mode, driven by `1 + lambda` on one axis, band velocities and records | the drive: the turn set a fraction further along one direction | "what mass is" (speeds) | floor 1, steps 8 and 10 | `DriveProgram.driven_frame_scaled_mode`, `step8_speeds` | `SPEC_S1X.md` and amendments 1 to 6 | holon-kernel-ref `walkx/` (`Mode { Platform, Kernel }`) | GLOSS |
| R | lane R, "the block lane" | `a8079d1a` 2026-12-07; `d1_blockx` `4b242114` | the beat from any sub-step list at a place, the block `B_q` over `2L` modes, and the block's read in channels A and G | three copies and one read: one class carries the mass | "what mass is" | floor 7 | `OneClass.one_class_read`, `ForcedThree.three_copies` | `SPEC_S1X_AMEND2.md` | `walkr/` | KEEP |
| C | lane C, "the correlator lane" | `61b5b149` 2026-12-08; `d6_corrx` `4b32aa85` | bands, correlators, slabs, the chain's capacity and the ladder's Mellin harmonics for RIPPLES-1 | the first frame's ladder of blocks, priced | "the first frame" (an instrument for RIPPLES-1) | sized floor 13 | `Ripples.pauli_cap_every_k` | `SPEC_S1X_AMEND7.md` | holon-unify `ripples_c.rs`; holon-kernel-ref `walkc.rs` | KEEP |
| D | lane D, "the digit lane" | `61b5b149` 2026-12-08; `d7_digitx` `4b32aa85` | the frame's position-space kernel from the sub-step lists, the digit sum over `18^j` strings, coherent kernels | the first frame's digits | "the first frame" (RIPPLES-2) | sized floor 13 | `Ripples.delta_sq_cap` | `SPEC_S1X_AMEND7.md` | `ripples_d.rs` | KEEP |
| W | lane W, "the baryo walk's lane" | `2df98691` 2026-12-09; `d8_walkw` `a18f5f19` | TS's kind-0 walk on lane W's slot over a grid of `kappa`, the roots and the fixed points | matter over antimatter along the washout | "why there is something and not nothing" (RANK-JOIN-1, FIRST-HEAT-3) | floor 6, sized floor 10 | none found | `SPEC_S1X_AMEND8.md`, `_A1` (wt-lane-w) | `walkw.rs` | GLOSS: W is the baryo walk, not "walk" alone |
| D-W | lane D-W, "the doubling extension of the digit lane" | `89b2411d` 2026-12-09; `d9_doublex` `abca08f7` | the coherent recursion with multipliers and the walker's law and moments for RIPPLES-3 | the first frame's digits, doubled | "the first frame" (RIPPLES-3) | sized floor 13 | none found | `SPEC_S1X_AMEND9.md` | `ripples_dw.rs` | KEEP |
| TS | the two-sector walk | `8b8c76ff` 2026-12-07; `e0_two_sector` `dbb02888` 2026-12-08 | the two-sector walk with its read schedules (travel then read, read then travel), the shared read and the dilated read, on Bloch vectors and 2 by 2 and 4 by 4 complex matrices | antimatter is the frame read backward; a changing read leaves an excess | "why there is something and not nothing" | floors 5 and 6, steps 4 and 5 | `Locks.antiparticle_frame`, `Antiparticle.dilatedRead_eq_kraus`, `step5_no_change_no_matter` | `SPEC_TS.md`, `_AMEND1` | `two_sector.rs` | KEEP |
| WC | the words held: "the sixteen words held on the walk, with the pump, the rent and the shared read" | `80c36f10` 2026-12-07; `c0_words` `49abe763` | S1R's beat on carrier tables for the sixteen words, the pump, the rent, the set reads, and the operator read | the sixteen held; a closed set's mass is its count of words | "what a read does", "what a thing is" | floors 2 to 4, step 7 | `WordCost.rent_is_throughput`, `WordCost.sixteen_over_three`, `Forced.corner_thirds` | `SPEC_WC.md` and amendments (wt-wc) | `words.rs` (wt-wc) | GLOSS: WC is the campaign's word-cost, the tier holds the words |
| X2 (B2X) | X2 "the kernel extension {E-SHIFT, E-BATH, E-COUP}"; B2X the branch | `0add359a` 2026-12-09; `c0_x2` `d08ca92b` | S1's frame symbol at a mode in exact `Cyc<32>`, the shift, the bath and the contact on two things | two things in contact: the ground's reach, BQP | an instrument, no rung (B2-BRIDGE) | floor 0 | `Antiparticle.readUnitary_unitary` | `SPEC_B2X.md`, `_AMEND1` | `x2.rs` (wt-b2x) | AMEND: one code, X2; B2X stays the branch name |
| GW | GoldWorm | `7e69974d` 2026-12-08; `g0_goldworm` `65953260` 2026-12-09 | RATCHET's traced GoldWorm forward pass in f32, its read about an axis and its trace terms | a model read through the kernel's read | an instrument, no rung (the GoldWorm object) | floor 0 | `Read.read` (named in `read_axis_f32`'s comment) | `SPEC_GOLDWORM.md` | `goldworm.rs` (RATCHET `trace_engine` `d60123e7`) | GLOSS |
| TRACE (TR) | "the kernel's one trace, and its first instance, the ladder of blocks (lane TR)" | `d3e17002` 2026-12-08 (DRAFT) | nothing yet: "Nothing in this file has been written, built or run"; pages 950 to 1077 reserved | the first frame's ladder of blocks, moved from Rust to the kernel | "the first frame" (its stated purpose) | sized floor 13 | none found | `SPEC_TRACE.md` | none | AMEND: one code, TRACE (the file says "lane TR") |
| HAND-1 | the hand, stage 1 | `a16d6d74` 2026-12-10 (SPEC_HAND1); `d0_hand1` `a16d6d74` | the static polarisation integrand at one point and over a 4 by 4 by 4 Gauss-Legendre box; stage A2 the read inside light's loop | the hand: the contact that turns the walk, and the size `0.0205` that gives the electron and light one speed | "the three phase beat" (scene 6 is grounded in `HAND1_AMEND1.md` and `Contact.lean`) | floor 8; owed edge 44 | `Contact.beat_contracts`, `Contact.pair_kept_iff` | `SPEC_HAND1.md`, `_READ`, `_DRIVE` and amendments 1 to 6 (9 on wt-hand1d2) | `hand1.rs` | GLOSS |
| HAND-5 | the hand, stage 5 | `a4c43bf3` 2026-12-13 (wt-hand1d2); `e0_hand5` `a1742f92` 2026-12-13 | the four-band static polarisation integrand at one point, by HAND-1's routines | the hand, four bands | "the three phase beat" | floor 8; owed edge 44 | none found | `SPEC_HAND5*.md` (4 files) | `hand5.rs` | GLOSS |
| CELL | the cell | `eaca8967` 2026-12-11; `00_cell` `e2d1d794`, `01_on` `77c0ce70` | the entropy of a cut of a walk's filled band; with the read on, the kept length of a flavour vector | the cell: which length is one cell | "the smallest and the biggest are tied together" (campaign 38) | sized floor 14, step 11 | `step11_cell_and_two_portions` | `SPEC_CELL.md`, `SPEC_CELL_ON*.md` | `cell.rs`, `cell_on.rs` | KEEP |
| b2 | BARRINGTON-2 | `c8f7505d` 2026-12-08 | exact `Cyc<32>` frames (`frame32`), Bell and swap gates, state-vector tapes | the ground's reach on one thing | an instrument, no rung | floor 0, step 10 | `DriveProgram.walk_frame_period_32` | `conformance/omega/BARRINGTON2_STAKE.md` | holon-closure `src/barrington2_ref.rs` | AMEND: say "B2" (the stake's word); `b2` collides with L2's prefix (section C) |
| b3 | BARRINGTON-3 | `eb40d359` 2026-12-08 | two walkers in ballistic scattering on 16 sites, the flat-band cage, exact gates | two things in contact | an instrument, no rung | floor 0 | none found | `BARRINGTON3_STAKE.md` | holon-closure `src/barrington3_ref.rs` | KEEP (as B3) |
| b4 | BARRINGTON-4 | `59bee24e` 2026-12-09 | exact and f64 arithmetic, the read's Kraus operators and unitary dilation, a Walk3 copy | the read written reversible with a bath | an instrument, no rung | floor 0 | `Antiparticle.dilatedRead_eq_kraus` | `BARRINGTON4_STAKE.md`, `_AMEND1` | holon-kernel-ref `barrington4k.rs` | KEEP (as B4) |
| b5 | BARRINGTON-5 | `59bee24e` 2026-12-09 | the rent's beat, Bennett's reversible run, a census of periods, NAND programs | the upkeep and the ground's reach | an instrument, no rung | floor 0, step 7 | `WordCost.rent_is_throughput` | `BARRINGTON5_STAKE.md`, `_AMEND1` | `barrington5k.rs` | KEEP (as B5) |
| dp1 | DRIVE-PROGRAM-1 | `da96ad27` 2026-12-09 | the driven frame `D(m; k)` in exact `Mx<32>` by repeated turns, the closed-form frame, and hops on a field | the drive picks the frame | an instrument, no rung | floor 1, step 10 | `DriveProgram.driven_frame_scaled_mode` | `conformance/omega/DRIVE_PROGRAM1_STAKE.md` | holon-closure `examples/drive_program1.rs` | KEEP (as DP1) |

Count: 28 rows. KEEP 15, GLOSS 9, AMEND 4 (S1P, X2, TRACE, B2).

## B. The recurring nouns

"Fragments" here are the 50 distinct fragment files (the base set, the fork-only fragments, the CELL and side-module files);
the count after each word is how many of them use it (`grep -l -i -w`).

| word | in the kernel | the frame's own word | verdict |
|---|---|---|---|
| read (21) | the read `R_n(e)`, in S1R, WC, TS, lane R, HAND-1, CELL, GW, B4, B5 | the read | KEEP for the word; AMEND for one use. One use is wrong: `10_walk.wat` line 63 "`$step_fine`, one frame, read then travel" names S0's coin `(a, b)` a read. The coin is a turn (a unitary mix of the two components), not `R_n(e)`, and "read then travel" is step 4's antimatter order. AMEND to "one frame of the one-axis walk: the coin (a turn), then the hop" (a comment: the digest does not move, section C) |
| walk (15) | the stepping of the state | the walk | KEEP |
| frame (21) | (i) the walk's frame (S1, X2, DP1, lane M); (ii) S0's export `frame(n)`: allocate, step `n` walk frames, write marks | the frame | GLOSS: "`frame(n)` advances the walk `n` frames and draws once" |
| beat (8) | three frames, fifteen sub-steps | the beat | KEEP |
| sub-step (8) | one hop along one axis by `n` half-cells | "step" ("each frame is five steps"); Lean `SubStep` | KEEP (Lean's word) |
| axis (26) | one of three directions, 0 to 2 or 1 to 3 | direction | KEEP; GLOSS where a SPEC counts from 1 (`SPEC_S1` axes 1, 2, 3 = `$w3_sub` 1, 2, 3; `$x3_sub` 0, 1, 2) |
| place (12) | the sub-step index at which the read falls (`place1r`, lane R's `place`) | where in the beat a thing is read | KEEP |
| kept, marked (4, 1) | the read's two branches (HAND-1's `line_kept_sum`, CELL's kept length) | the kept and the marked branch | KEEP |
| marks (9) | the 52-byte draw records (`MARKS`, `$marks`, `marks_digest`) | none; a different thing from the read's marked branch | GLOSS: "a mark is a draw record, one instanced shape; it is not the read's marked branch" |
| fine (6) | the walk resolved cell by cell (`$step_fine`, "the fine law") | the walk | GLOSS: "fine: the walk held cell by cell" |
| coarse (5) | the totals a holon keeps when the view bins cells (`30_coarse.wat`, "the coarse law") | the holon's view | GLOSS: "coarse: the holon's conserved totals, the walk not resolved" |
| acuity (3) | the rule that picks fine or coarse from the view's cells per pixel and the budget | none | GLOSS: "acuity: how many cells a pixel holds decides whether the walk is drawn or its totals" |
| view (2) | the consumer's frame in device pixels (`set_view`) | a holon is "a view the dynamics never splits" | GLOSS: "the screen's view, not the holon's" |
| cpp (6) | cells per device pixel | none | KEEP |
| ledger (9) | one row per transition: tier, holon, direction, quantity moved, price | the holon's ledger (`OBJECT.md`) | KEEP |
| bank (4) | what a coarsened holon set aside, restored on refine | none | KEEP |
| price (8) | SCAFFOLD section 4 `price(h)`: "what the frame loses if this holon is coarse, in the allocator's unit" | the price: `0.0205` per unit of coupling, floor 8 | AMEND: SCAFFOLD's sense becomes "cost" (`cost(h)`, the allocator's cost); "price" is kept for the walk's price |
| regime (6) | SPEC section 2 "the regime": core f64/f32/i32/i64 only; header field `regime` at offset 0 | "a constant is a price in a regime": the physical regime of a number | AMEND: in prose, "the instruction set" (SPEC section 2); the header field keeps its name, frozen by the byte contract |
| closure (7) | SCAFFOLD section 10: stepping then summarising equals summarising then stepping | `Object.Closed` (`CIRISOntology@1c883fa`, 24 August 2026); a thing is a pattern that closes | KEEP |
| holon (29) | the drawn whole with its ledger, edge and price | holon | KEEP |
| tier (25) | (i) a kernel layer with its pages, SPEC and prefix (S0 to L2, TS, WC, X2, B2 to B5, DP1, CELL); (ii) SCAFFOLD's rung of the ladder; (iii) on the first frame's rung, a block level `3^j` (`first.rs` "tier j") | none | GLOSS: "a kernel tier is a set of fragments on pages of its own; the first frame's levels are levels" |
| lane (10) | a fragment set inside S1X's region with its own letter (M, R, C, D, W, D-W, GW, TR); X2 calls itself a tier, B2 to B5 and DP1 tiers | none | AMEND: one rule. "Tier" for a fragment set on pages of its own with its own SPEC; "lane" only for S1X's parts, which share S1X's leaves and letter rules. Under that rule TS, GW, W, D-W, X2 are tiers on the lanes' line |
| fork, join (1, 0) | a new tier forked from the latest certified lanes kernel, joined later by digest | none | KEEP |
| twin (4) | the Rust referee ("Twin: engine/crates/holon-kernel-ref/src/x2.rs"; "Rust twin" in HAND-1's SPECs) | "the twin" is the digital twin of a world (`project-holon-as-integrator-twin-and-kindscope`) | AMEND: "referee" (CLAUDE.md's word: "Rust is the bit-for-bit referee"); "twin" is kept for the world twin |
| referee (20) | the Rust code the kernel matches bit for bit | referee (`LINEAGE.md` section 10, May 2026) | KEEP |
| kernel mode, platform mode (8, 0) | the referee's switch `Mode { Platform, Kernel }`: Rust's `sin`, `cos`, `atan2` against the kernel's own transcendentals (`SPEC_S1X.md` section 3) | none; "mode" is the frame's momentum mode | AMEND in prose: "the referee on the kernel's transcendentals" and "on the platform's"; the Rust enum keeps its name |
| mode (16) | (i) a wave of fixed momentum `k` (S1R's 4,096 modes; "a thing held at mode `k`"); (ii) the referee's `Mode`; (iii) WC's "stationary mode" and "moving mode" of the read; (iv) lane M, "the mode lane" | mode `k` (step 10) | GLOSS: "mode is a momentum; the referee's switch and WC's two read schedules are named otherwise" |
| letter (0 in fragments; SPECs) | the certification outcome (a) to (d) of a lane (`SPEC_S1X.md` section 9) | none | GLOSS: "the letter is the lane's certificate: (a) certified, (b) device certified with speed owed, (c) kernel certified, (d) not" |
| instance (1) | the 52-byte `Instance` record of `holon_draw` | none | GLOSS: "a draw instance"; in SPIKE_FINAL_KERNEL "per-instance memory" is a wasm module instance |
| flavour (2) | the three-component vector a mode carries (S1R "4,096 flavour modes", `FLAV1R`, WC's `wc_flav`) | the state the read acts on (`Read.lean` `Vec`) | GLOSS: "the flavour vector is what the read reads" |
| sector (1) | TS's two sectors | matter and antimatter | KEEP |
| lambda (SPECs; `$lam`) | lane M's drive: the factor `1 + lambda` on one axis | the turn a fraction further (step 10) | GLOSS: "lambda is the drive's extra turn" |
| box (6) | (i) S1's box of half-width `min(2 t3 + 2, 32)` half-cells; (ii) L1's base box and HAND-1's 4 by 4 by 4 Gauss-Legendre box | (i) is the light cone of step 1 | GLOSS: "S1's box is the walk's reach after `t` frames; L1's and HAND's are quadrature cubes in the zone" |
| point rule (SPEC_L2) | L2's quadrature of one point and its outcome | none | GLOSS |
| header (21) | each tier's fixed fields at its base | none | KEEP |
| slot (17) | (i) a device thread's region (`--slot-base`); (ii) S4's curve slot; (iii) a matrix slot in a work region | none | GLOSS |
| record (13) | lane M's 512-byte call record (inputs `I_j`, outputs `O_j`) | rung 11 "the record"; the conformance record | GLOSS: "a call record" |
| leaf, leaves (5, 8) | a function that takes and returns values only, so the device translates it | none | KEEP |
| refusal (3) | a call the kernel declines, counted | none | KEEP |
| digest (4) | (i) FNV fold of marks and ledger (`$digest`); (ii) a kernel binary's sha256 | none | GLOSS: "the marks digest is FNV; the kernel's digest is sha256" |
| pins, plant, gate (1, 6, 2) | referee outputs as JSON; a planted fault a gate must convict; a check that compares bits | the method's words | KEEP |
| exact (16) | integer and cyclotomic arithmetic (`Cyc<32>`, i32 amplitudes) | exact arithmetic | KEEP |
| certified (4) | matched the referee on every gate, every plant caught | certified | KEEP |
| copy (10) | a memory copy (`$fine_copy`, `$w3_copy`, `$r1_copy`) | the three copies of every word (floor 7) | GLOSS: "a copy here is a memory copy" |
| words (`$fine_zero (param $words)`, `$fine_copy`; "i64 words") | eight-byte memory slots | the five-bit word of a thing (floor 4) | AMEND: "eight-byte slots" in comments, and `$n8` for the parameter at the next certified rebuild (an internal rename moves the digest, section C) |
| DECLARED | S3's table and S4's slot 0, "enters on a DECLARED table" (SCAFFOLD section 8) | a measured number is an observable, derived or a derivation owed | GLOSS: "DECLARED: a measured table drawn while its derivation is owed" |
| rent, pump (3, 3) | the share of the held state the pump restores each beat (WC, B5) | the upkeep of step 7 (7.873 % per beat) | GLOSS: "rent is step 7's upkeep" |
| carrier (3) | WC's carrier tables `g_s` | the charge carrier of `StraightLine` (`gturn`, `cum`, `Phi`) | KEEP |
| band (8) | the walk's band `omega(k)` | the band | KEEP |
| contact (2) | L2's contact term; X2's E-COUP | the contact that turns the walk | KEEP |
| node (2) | the 36 nodes of the beat's band | the node it meets (floor 4) | KEEP |
| bath, dilated read (3) | the read written as a reversible step on a doubled space (TS kinds 3 and 4, B4) | step 4: a reversible step with a bath | KEEP |
| cell (6) | a site of the lattice | the cell | KEEP |
| turn, hop, drive (6, 2, 1) | DP1's `turn(a, j)`, the hop by `z` half-cells, the drive `m` | the turn, the hop, the drive | KEEP |
| hand (21) | 21 of 21 are "hand-written"; HAND-1 and HAND-5 name the campaign | the hand: what turns the walk | GLOSS: "HAND-n reads the hand's size; 'hand-written' means written by hand in WAT" |

Count: 55 rows. KEEP 27, GLOSS 21, AMEND 7 (read in S0's comment, price, regime, lane, twin, kernel mode/platform mode, words). Section C adds 2 AMENDs of internal prefixes (L2's `b2_`; DP1's and B4's at the join). In all: 85 verdicts, KEEP 42, GLOSS 30, AMEND 13.

## C. Names that are frozen and names that are free

**The build.** `engine/kernel/build.sh` (wt-pa) wraps every `src/*.wat` in `(module ...)`, in glob order, and runs
`wasm-tools parse`, then `wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types`.
`wasm-tools parse` writes a `name` custom section from the `$identifiers`: in the built kernel it is 12,070 bytes
(`wasm-tools objdump`, `0x1df12` to `0x20e38`).

**The experiment** (`engine/kernel/spike/phil/` in wt-spike; three builds of wt-pa's `src` at `a0a76a5f`):

| build | change | bytes | sha256 | sha256 after `wasm-tools strip --all` |
|---|---|---|---|---|
| `a` | none | 134,712 | `519ce282d92284b09029eef66242a64e589989935d1da9c06c450eaebd432d3d` (= tracked `kernel_read.wasm`) | `d792715cbee0af4f4bfec05b6d5538dde951dde3ab136bb4761247ada18b0bb2` |
| `c` | one comment line added at the top of `10_walk.wat` | 134,712 | `519ce282…2d3d` (unchanged) | `d792715c…0bb2` |
| `b` | that comment, and `$r1_zero` renamed `$r1_clear` (5 sites, `a0_read1r.wat`) | 134,713 | `83343d81c6cc7fa61f2756200efd8ef6f2b604d7de1e190ce98d6fedd2a9db40` | `d792715c…0bb2` |

So a comment never moves the digest. An internal rename moves the digest through the name section only: the code
section is byte-identical (the stripped digests are equal). Every `pins*.sha256` names `kernel.wasm` or `kernel_read.wasm`
by sha256, so a rename re-pins each such line and leaves every bit line of every gate as it was.

**Internal names are frozen in four places beyond the digest.**
1. The two device translators read the printed module (`wasm-tools print`, which prints the name section's names) and take
   roots by function name: `holon-gpu/s1x/translate.mjs` "A root is a function name (`$` omitted) or `export:<name>`";
   `s1x/build.sh` passes `sxc_rec`, `sxc_line`, `sxc_pairsum`, `sxc_chain`, `sdw_site,sdw_terms,sdw_end,sd_disp` and `$ROOTS`.
   The CUDA identifiers are made from the names (`cname(f.name)`), so the device text a device gate holds to "its last
   certified text" changes with any rename in the reachable set.
2. L2's translator (`engine/kernel/gpu/translate.mjs`, wt-hand1k) plants on `k_b2_step` (plant GP1) and reads the globals
   `$L2_*` of `c1_table_l2.wat` by name.
3. SPEC_GOLDWORM section 6 binds GW's primitive names (`$osum_dot_f32`, `$read_axis_f32`, `$exp_f32`, `$tanh_f32`, ...,
   "no `gw_` prefix").
4. The SPECs bind names as part of the byte contract ("Every name, offset and operation" in SPEC.md; "Names, offsets and
   operation order here are binding" in SPEC_WC, SPEC_B2X).

**Frozen by tier** (read by a gate, host, pin file or translator):

| tier | export names (prefix) | header offsets | page and pointer literals | pin lines | other |
|---|---|---|---|---|---|
| S0 | bare: `memory`, `init`, `frame`, `set_view`, `set_budget`, `pick`, `digest`, `exact_init`, `exact_step`, ... (`gate.mjs`, 5 read) | SPEC.md section 3 (`regime` 0 to `exact_t` 72) | `=== 300` (`gate.mjs`) | `pins.sha256`: `kernel.wasm` `6a7a9701` | |
| S1, S1P | `w3_`, `x3_` (`gate3.mjs` 11, `gate3p.mjs` 9) | 128 to 176 | none | `pins3`, `pins3p`: `fcb2b1be` | tables `61_table3`, `62_table3p` by sha256 |
| S1R | `r1_` (`gate1r.mjs` 8) | `$HEAD1R` + 0 to 48 | `0x1E90000`, `0x1E90100`, `=== 512` | `pins1r`: `fcb2b1be` | `a1_table1r` |
| S2 | `g_` (`gate2.mjs` 8) | 192 to 232 | `0x1E00000` to `0x1E10000` (5) | `pins2`: `fcb2b1be` | `91_table2` |
| S3 | `n_` (`gate3n.mjs` 4) | 256 to 288 | `0x1E20000`, `0x1E20400` | `pins3n` (no kernel line) | `96_table3n` |
| S4 | `a_` (`gate4.mjs` 13) | 00_memory.wat | `0x1E30000` to `0x1E54000` (5) | `pins4`: `fcb2b1be` | `98_table4` |
| L1 | `l1_` (`gatel1.mjs` 4) | `$HEADL1` | `0x1F00000`, `500 * 65536` | `pinsl1`: `fcb2b1be` | `b1_table_l1` |
| HAND-1 | `h1_`, `h1r_` (`gate_hand1.mjs` 5, `gate_hand1_read.mjs` 4) | `H1_IN` | `0x1F30000`, `0x1F30100`, `=== 500` | `pins_hand1`: `3694277f`; `pins_hand1_read`: `519ce282` | |
| L2, WC, lanes, TS, GW, W, X2, D-W, HAND-5 | `l2_`, `wc_`, `sx_`/`sxm_`/`sxr_`/`sxc_`/`sxd_`/`sxw_`/`sxdw_`, `ts_`, `gw_`, `x2_`, `h5_` | each tier's SPEC | the page-count and pointer literals listed in `SPIKE_FINAL_KERNEL.md` section 3 | per fork, `SPIKE_FINAL_KERNEL.md` section 3 | translator roots (above) |
| CELL, B2 to B5, DP1 | own modules: `cell_size`, `on_phi`, `b2_frame32`, `b2_build_w_exact`, `b3_*`, ... | own | own `(memory ...)` lines | B2-BRIDGE's sums files | |

One fact the table carries: on origin/main the `kernel.wasm` line of `pins1r`, `pins2`, `pins3`, `pins3p`, `pins4` and
`pinsl1.sha256` is `fcb2b1be` and that of `pins.sha256` is `6a7a9701`, while the tracked `kernel.wasm` is `3694277f`; the
base gates' bit lines read function outputs only, so the base pins certify the bits and the digest lines name the binary of
the day each tier was certified.

**Free:** every other `$identifier` (locals, internal functions and globals not in a translator's reachable set and not
named by a SPEC table), and every comment. A free rename moves the kernel's sha256 and nothing else.

**Name collisions a join meets** (separate modules today, so none links wrong now):
- L2's internal prefix is `b2_` (`$b2_step`, `$b2_walk`, `$b2_band`, ..., `c0_beat2.wat`: "beat2"), and the BARRINGTON-2
  module exports `b2_frame32`, `b2_build_w_exact`; B3 calls `$b2_cos`, `$b2_sin`. AMEND: L2's prefix to `l2_`, at a
  certified rebuild of L2 with its device text regenerated (plant GP1's pattern `k_b2_step` moves with it).
- DP1's `$frame`, `$turn`, `$slot`, `$find` and B4's `$w_init`, `$w_step`, `$init` against S0's `$frame`, `$init` and lane W's
  `$w_*`. AMEND at the join: DP1 to `dp1_`, B4's Walk3 copy to `b4w_`.
- `$l1_sincos`, `$l1_wrap`, `$atan`, `$a_exp` appear in `b4/00_trig.wat`, `b5/00_trig.wat` and `src_cell/00_cell.wat` as copies
  under the main kernel's names.

## D. The kernel's order against the ladder's

**Which tier runs each rung today.** No rung is run by a WAT tier. The ladder page loads one binary,
`holon_draw_ladder.wasm` (`docs/ladder/index.html` line 79), built from Rust; no file under `docs/` in any worktree loads
`kernel.wasm`, and no scene under `holon-draw-ladder/src/scenes/` calls the kernel. Scene 1's `scene1_marks` is written as
"the bit referee for a hand-written kernel that emits the same 52-byte records" (`grid.rs`), and `SPEC_TRACE.md` names
scene 13's Rust field "the old path". The Rust each scene runs, and the tiers and instruments that compute the same floor:

| n | rung | what the scene runs (Rust) | the kernel tier that computes the same | instruments reading the same floor |
|---|---|---|---|---|
| 1 | space and time come in pieces | `holon_closure::walk3::Walk3`, `frame` | S1, S1P (S0 its one-axis form) | lane M (speeds, the drive), DP1, B2, X2's frame symbol |
| 2 | the counted gap | `frame::cells`, `frames` (arithmetic) | none | none |
| 3 | what a read does | `holon_closure::held_reads::Held` (RENT-CUT-1's row) | S1R | WC (kind 0 is `Held::beat`'s order), TS's read, lane R's read, CELL_ON, GW's `read_axis_f32`, B4, B5 |
| 4 | what mass is | a picture grounded in `step8_speeds`, `Contact.lean`, `WordCost.lean` | none | lane M (`vel_*`), lane R (rank one on three copies), WC (word cost) |
| 5 | why there is something and not nothing | a picture of `beat_list` against `beat_rev_list` | none | TS, lane W |
| 6 | the three phase beat | the 36 wells (`NODES.md`, `HAND1_AMEND1.md`) | none | L1, L2, HAND-1, HAND-5 |
| 7 | why forces exist | not built | S2 (the links) | X2's E-COUP, B3 |
| 8 | what a thing is | not built | none | WC (step 7's upkeep), the closure rule in S0's coarse law |
| 9 | atoms and molecules | `holon_draw_atoms`, `holon_render::tip3p` | S3, S4 | none |
| 10 | the tiers between | `ciris_sim_core` gravity | none | none |
| 11 | the record | `holon_closure::frame` | none | none |
| 12 | the smallest and the biggest are tied together | `holon_closure::frame` | none | CELL (campaign 38) |
| 13 | the first frame | `scenes/frame/first.rs` (SplitMix64, `RootKernel`) | TRACE (drafted, nothing built) | lanes C, D, D-W |

**The fragments in the ladder's order, beside today's.** The build concatenates by file name. Today's names are the
order the tiers were made, with the lanes' prefixes `c`, `d`, `e`, `g` chosen per fork:

| ladder's order (rung) | fragment | today's position |
|---|---|---|
| shared | `00_memory`, `01_splitmix`, the trig and numerics now inside `b0_loop1` and `30_coarse` | 1, 2; numerics at 7 and 18 |
| 1 | `10_walk`, `50_exact` (S0); `60_walk3`, `61_table3`, `62_table3p`, `80_exact3` (S1, S1P); `d0_modex`, `d4`, `d5` (lane M); `c0_x2` | 3, 7, 8 to 10, 13, lanes 23 onward, X2 after the lanes |
| 1 (drawing) | `20_acuity`, `30_coarse`, `40_marks`, `70_acuity3` | 4 to 6, 11 |
| 3 | `a0_read1r`, `a1_table1r` (S1R); `c0_words`, `c1_table_wc` (WC) | 19, 20; WC at `c0` |
| 4 | `d1_blockx`, `d2_kreadx`, `d3_axisx` (lane R) | after `d0_modex` |
| 5 | `e0_two_sector` (TS), `d8_walkw` (lane W) | `e0`; `d8` before `e0` by name |
| 6 | `b0_loop1`, `b1_table_l1` (L1); `c0_beat2`, `c1_table_l2` (L2); `d0_hand1` (HAND-1); `h5/e0_hand5` (HAND-5) | 21, 22; `c0`; `d0`, sharing the prefix with `d0_modex`; HAND-5 in its own directory |
| 7 | `90_links2`, `91_table2` (S2) | 14, 15 |
| 9 | `95_nucleus3`, `96_table3n` (S3); `97_atom4`, `98_table4` (S4) | 16 to 19 |
| 13 | `d6_corrx`, `d7_digitx`, `d9_doublex` (C, D, D-W); TRACE | after lane R |
| none (instruments) | `g0_goldworm` | `g0` |

Today's order is history's, not the ladder's, in four places: L1 (rung 6) sits after S1R (rung 3) and S4 (rung 9) because
it was made on 2026-12-03, after them; S2 (rung 7) sits before S3 and S4 and after the three-axis walk, the order of
2026-12-01's scaffold steps; the lanes' `c`/`d`/`e` prefixes follow the order the forks were taken (L2 and WC `c0`, S1X
`d0`, TS `e0`), so `c0_beat2` and `c0_words` and `c0_x2` share one prefix and `d0_hand1` shares `d0` with `d0_modex`; and
the drawing fragments (acuity, coarse, marks) are interleaved with the walk's.

## E. One walk and one read

**(i) The frame's step.** Every separate body that steps the walk:

| # | file (fork) | function, lines | representation | what differs |
|---|---|---|---|---|
| 1 | `10_walk.wat` (base) | `$step_fine` 64 to 111 | position, one axis, f64 | one axis: a coin then a hop, not five steps |
| 2 | `50_exact.wat` (base) | `$exact_step` 29 to 88 | position, one axis, exact i32 | as 1, in integers (Hadamard) |
| 3 | `60_walk3.wat` (base) | `$w3_sub` 116 to 189, `$w3_sub1..3`, `$w3_step` 198 to 226 | position, three axes, f64 | the frame `1 2 3 2 1` with sizes 1 1 2 1 1, three explicit branches for `t3 mod 3` (the beat, S1P) |
| 4 | `80_exact3.wat` (base) | `$x3_sub` 6 to 83, `$x3_step` 109 to 116 | position, three axes, exact i32 | the frame only, no cycle; the 0.5 factors dropped |
| 5 | `b4/87_barrington4.wat` | `$w_sub` 824, `$w_step` 871 to 876 | position, three axes, f64 | a copy of Walk3, every site every sub-step |
| 6 | `a0_read1r.wat` (base) | `$r1_beat` 103 to 186 | mode, flavour 3-vector, Cayley rotation `(1 - u^2, 2u)/(1 + u^2)` | the schedule packed in `0x21262464` with sizes in `0x1084`; the read inline |
| 7 | `c0_words.wat` (wt-wc) | `$wc_size` 34, `$wc_g` 38, `wc_beat` 429 to 576 | mode, flavour 3-vector | as 6 on carrier tables; the schedule as "frame `f = s / 5` uses `(f, f+1, f+2) mod 3` as `a b c b a`" |
| 8 | `b5/20_b5_float.wat` | `$rent_build` 22, `$rent_beat` 105 | mode, flavour 3-vector | as 6, for the rent |
| 9 | `src_cell_on/01_on.wat` (wt-cell) | `$on_turn` 53, `$on_beat` 72 | mode, flavour 3-vector | the beat's whole turn as one rotation `(s, c)`, then the read |
| 10 | `b0_loop1.wat` (base) | `$l1_ax` 305, `$l1_X` 315, `$l1_bx` 384 (and `$l1_Xp`, `$l1_bxp`) | mode, 2 by 2 complex | one frame, axes `0 1 2 1 0`, weights `0.5 0.5 1 0.5 0.5`; derivative matrices beside |
| 11 | `c0_beat2.wat` (wt-pf2run) | `$b2_step` 177, `$b2_walk` 261 | mode, 2 by 2 complex | any cut's sub-step list; orders 0 to 2 |
| 12 | `d0_hand1.wat` (base) | `$h1_step0_direct` 294, `$h1_step_ax` 334, `$h1_mmul_step` 383, `$h1_step_mmul` 452, `$h1_prefixes` 436, `$h1_suffixes` 505 | mode, 2 by 2 complex | 11's step in a faster bit-identical form, prefix and suffix products |
| 13 | `d0_modex.wat` (S1X) | `$sx_rot` 96, `$sx_frame` 112, `$sx_frame_k` 145, `$sx_frame_d` 153, `$sx_beat3` 164, `$sx_beat` 176, `$sx_beat_driven` 197 | mode, unit quaternion | the frame as `a b c b a` products, the beat as `F[2,0,1] F[1,2,0] F[0,1,2]`, the drive's factor on one axis |
| 14 | `d1_blockx.wat` (S1X) | `$r_beat` 95 to 116 | mode, unit quaternion | any sub-step list (up to 45) from a place |
| 15 | `src_cell/00_cell.wat` (wt-cell) | `$walk` 141 (`cell_size`) | mode, unit quaternion | the program in `PROG` |
| 16 | `c0_x2.wat` (wt-b2x) | `$x2_symbol` 350, `$x2_frame` 389, `$x2_shift` 334 | mode, exact `Cyc<32>` 2 by 2; position for the shift | S1's frame symbol from its impulse response |
| 17 | `b2/85_barrington2.wat`; byte-identical copies in `b4/81_b4_exact.wat` 331 and `b5/10_b5_exact.wat` 275 | `$frame32` 487 | mode, exact `Mx2<32>` | three copies of one body |
| 18 | `dp1/86_drive_program1.wat` | `$turn` 381, `$frame` 441, `$driven` 430 | mode, exact `Mx<32>` | the closed form `a b c b a` with the middle doubled; the drive by repeated turns |
| 19 | `dp1/86_drive_program1.wat` | `$hop_sx` 939, `$hop_sy` 963, `$onsite` 994 | position field, exact | the hops on a field of sites |
| 20 | `b5/20_b5_float.wat` | `$fm_build` 815 | mode, f64 | the frame's matrix at each mode |
| 21 | `d7_digitx.wat` (lane D) | `$sd_build` 100 | position kernel, f64 | the frame's kernel from the sub-step lists, 32 strings a frame |
| 22 | `b3/86_barrington3.wat` | `$b3_s1_e_step` 508, `$b3_cage_step` 687, `$s2_step_with_gate` 721 | position, one axis, two walkers, exact | two things on 16 sites |
| 23 | `e0_two_sector.wat` (TS) | `$ts_travel` 283, `$ts_walk_y` 353, `$ts_walk16` 417, `$ts_walkd` 663 | Bloch vector, 2 by 2 and 4 by 4 complex | a different operation: the travel is tabled per frame, `A = eq + (A - eq) exp(-om) + sv` |

Calling and not stepping on their own: lane C (`$sc_band` calls `$sx_beat`), lane W (`$sxw_walk` calls TS's `$ts_walk_y`),
HAND-5 (`$h5_parts` calls HAND-1's), lane D-W (calls lane D's leaves). Not the walk: S2's `$g_step` (the chain's
Hamiltonian `exp(-i W / 8)`), S4's `$a_step` (Verlet), GW (a forward pass). **23 separate bodies step the walk** (25 counting
`$frame32`'s two copies). They encode the one schedule `0 1 2 1 0 | 1 2 0 2 1 | 2 0 1 0 2` nine ways: packed bits (6),
explicit call sequences (3, 4, 5), `$l1_ax` (10), declared lists (11, 12, 14, 21), quaternion palindromes (13, 15), the
`(f, f+1, f+2)` rule (7), closed forms (17, 18), and S1P's three branches (3).

**(ii) The read.** Every separate body of `R_n(e)`:

| # | file | function | representation | form |
|---|---|---|---|---|
| R1 | `a0_read1r.wat` | inline in `$r1_beat` 134 to 151 | flavour 3-vector, `n = (N0, 0, 1/2)` folded in | `p = n (n . f)`; `f = p + e (f - p)` |
| R2 | `c0_words.wat` | `wc_beat`, kind 0 | flavour 3-vector | R1's order (`Held::beat`) |
| R3 | `c0_words.wat` | `$wc_brow` 402, kind 1 | 3 by 3 real matrix `B` | `((B_q0 f0) + (B_q1 f1)) + (B_q2 f2)` |
| R4 | `e0_two_sector.wat` | `$ts_rb` 272, `$ts_read` 288, kinds 0 to 2 | Bloch vector, 3 by 3 | `read_bloch` |
| R5 | `e0_two_sector.wat` | `$ts_bath` 608, `$ts_dilation` 620, kinds 3 and 4 | 4 by 4 complex | the dilated read and the bath trace |
| R6 | `d1_blockx.wat` | `$r_read_a` 382, `$r_read_a2` 436, `$r_read_a3` 460, `$r_read_g` 533, `$sxr_read_l1`, `$sxr_read_s` | 2 by 2 complex blocks, `n` by `n` density | `Block::read`, channels A and G |
| R7 | `d0_hand1.wat` | `$h1r_p` 885, `$h1r_beat` 910, `$h1r_pair` 1036, `$h1r_line` 1102 | `P = (1 - eps) n n^T + eps I`, 3 by 3; then 4 by 4 complex | the read matrix times the turn, inside light's loop |
| R8 | `src_cell_on/01_on.wat` | `$on_beat` 72 | flavour 3-vector, `ON_T0`, `ON_T2` = `N0`, `1/2` | R1's |
| R9 | `g0_goldworm.wat` | `$read_axis_f32` 38 | f32 vector, unnormalised axis | `d = (a . f)/(a . a)`; `out = along + e across` |
| R10 | `b4/87_barrington4.wat` | `$bath_kraus` 476, `$u_read` 489 | Kraus operators; 4 by 4 unitary | S1R's read dilated |
| R11 | `b4/82_b4_f64.wat` | `$read_channel` 404, `$choi` 434 | f64 channel, Choi matrix | the read as a channel |
| R12 | `b5/20_b5_float.wat` | `$rent_beat` 105 | flavour 3-vector | R1's, for the rent |

**12 separate bodies implement the read.** S0's "read" (`$step_fine` step 1) is a coin and is not among them (section B).

**(iii) The beat.** Bodies that run three frames turned one place: 3 (S1P's branches), 6, 7, 8, 9, 13 (`$sx_beat`,
`$sx_beat_driven`), 14 (`$r_beat` over a beat's list), 11 and 12 (on `beat_list`), R7's `$h1r_beat`, 23 (TS's frames with
their read schedule): **11 bodies.**

**What ONE-READ-1 covers.** `ONE_READ1_RESULTS.md`: branch ONE, 4,307 sessions, 353,508,704 calls on five kernels
(`539bbb3a` WC kind 0, `6fe2bdea` WC operator, `7a6214de` and `c2e47b50` lane R, `06805289` TS), none differing from the
referee. That is R2, R3 (WC), R6 (lane R), R4 and R5 (TS): **5 of the 12 read bodies**. R1, R7, R8, R9, R10, R11 and R12 are
outside it; the run owed reads each of the seven against `R_n(e)` on its own kernel, and R1 is the body the other three
flavour-vector forms (R2, R8, R12) copy in order.

**Which bodies one definition serves, body for body.**
- One read leaf on a flavour 3-vector in R1's operation order (`p = n (n . f)`, `f = p + e (f - p)`) serves R1, R2, R8, R12
  bit for bit: their order and constants are R1's. R9 is the same operation in f32 with an unnormalised axis; it takes the
  same leaf in f32 with `n = a / |a|` written first.
- One 3 by 3 apply in R3's order serves R3, R4 (kinds 0 to 2) and R7's `P` (R7 builds `P` and multiplies it into the turn,
  so it takes the apply with its own product order).
- One dilation serves R5 and R10 (`Antiparticle.dilatedRead_eq_kraus` states that they are the same read); R11 is that
  dilation's channel and takes it as its input.
- R6 is the read on blocks of a density matrix; it stays its own body, on the same `n` and `e`.
- The step: one schedule table (axis and size for each of the fifteen sub-steps) serves all 23 stepping bodies, and one
  sub-step leaf per representation serves each family: position f64 (3, 5, 21), position exact (2 and 4, one axis and three;
  19, 22), flavour rotation (6, 7, 8, 9), 2 by 2 complex (10, 11, 12), unit quaternion (13, 14, 15), exact cyclotomic (16,
  17, 18), and the mode matrix in f64 (20). Body 1 joins the position f64 family as its one-axis case. Body 23 is TS's
  tabled travel and stays its own. Seven leaves and one table serve 22 of the 23.
