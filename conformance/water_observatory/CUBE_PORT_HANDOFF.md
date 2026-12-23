# The water cube's port to the kernel: handoff of 2026-12-21

Branch `worktree-water-cube-relational-kernel` on origin (`CIRISAI/CIRISHolon`; the old name
`cirisholon` redirects). Base `0aa4577b`. Origin's `main` (`5c405b3f`) is 37 commits ahead of the
base, so a pull request rebases first. Work uncommitted when this note was written (S5a's
sources, referee, gate and plant hosts and run logs as their authors left them; the relational
family's code under SPEC_READER Amendment 1 as its workflow left it; the page files in progress) is
on the branch `bank/2026-12-21/worktree-water-cube-relational-kernel`: snapshot commits
made by `tools/bank_worktrees.sh` on top of the work branch. Origin refuses `refs/bank/*` from this
session, so the snapshot is a branch. The session's scratch work is committed as records in
`conformance/water_observatory/cube_port/` and `conformance/unify/reader_tier/`, each with a README
that lists every file and every item not copied.

## Later the same day (2026-12-22): the lead's words, the step by hand, two drafts

- **The lead's words.** Amendment 8 stands ("It is fine"). The work branch was fast-forwarded to `3d04d6d5`.
  The 1 km answer is to be amended: "With this result and acuity mesh, it should be" viable. The text module
  is edited by hand and uses the ways the holon folds space to make matter. Two sideways questions: is a
  remainder useful elsewhere, and does an operation repeat another.
- **The step.** SPEC_S5 Amendments 9 (`de8e8dae`, code `ae554df5`) and 10 (`aa886147`): `m_advance` 0.653 to
  0.666 ms a step from 1.19 to 1.25, every pin unchanged, gates 8 of 8 on two runs each, 35 of 35 plants
  each, the joined half green each. `WaterMd` is 0.573 ms: the kernel is 1.14 to 1.16 times its referee and
  S5a is not shipped. The cause given below (the neighbour list) is withdrawn in Amendment 9.
- **Two drafts shown to the lead, nothing frozen** (`cbc8080d`):
  `conformance/water_observatory/CUBE_KM_VIABILITY_AMEND1_DRAFT.md` and
  `engine/kernel/S5_LEVEL2_STAKE_DRAFT.md`. The first finds a fourth owed item the session's first answer
  to the lead did not carry: the kernel's coarse element keeps and moves every member, so a mesh level needs
  a composite carried without its members.
- **The lead's ruling on `v128`** ("Yes please do"): SPEC_S5 Amendment 11. `m_advance` 0.560 to 0.580 ms against
  `WaterMd`'s 0.561 to 0.592 timed the same day: parity. Gates 8 of 8 on two runs, 36 of 36 plants, the joined
  half 10 of 10 after item 7, M0 11 of 11. `kernel_s5.wasm` is `c9e81dca…`, 163,229 bytes.
- **On the lead's word:** `engine/ci-gates.sh` and `tools/regen_platform_files.sh` carry S5a; `CAMPAIGNS.md`
  carries the water-cube milestone and campaigns 149 to 152. `GANTT.md` is not touched: it is the publication
  plan toward 18/18, its tables are parsed by `tools/evidence`, and that tool needs a store this machine lacks.
- **The lead's word, "Get a clear margin first":** SPEC_S5 Amendment 12. The unrolled site loop read slower in
  scratch and is not kept; the pair test on two lanes is. `m_advance` 0.506 to 0.538 ms against `WaterMd`'s
  0.557 to 0.586 the same day. Gates 8 of 8 twice, 36 of 36 plants, the joined half 10 of 10, M0 11 of 11.
  `kernel_s5.wasm` is `a6a863fe…`, 163,809 bytes. `engine/kernel/S5_STEP_BOUND.lean` checks under lean 4.14.0.
- **The lead's ruling on that margin:** "Yes ship it and fast forward the work branch". S5a is shipped; the work
  branch is fast-forwarded. `SCAFFOLD.md` is not edited: its text is shown first.
- **The lead's word on S5b ("Proceed"):** SPEC_S5 Amendments 13 to 17, `engine/kernel/S5B_RESULTS.md`.
  `kernel_s5.wasm` is `a7b1e975…`, 168,912 bytes; S5a's shipped `a6a863fe…` is kept in
  `engine/kernel/certified/`. `gate5b.mjs` 6 of 6 on two runs with `gate5.mjs` 8 of 8 inside, 12 of 12 S5b
  plants, 36 of 36 S5a plants, the joined half 10 of 10, M0 11 of 11 and 6 of 6. The allocator (M8), the wall
  and the element together (M12) and the molecule-type column (M13) equal the referee by bits.
- **S5b's staked read.** The framed run ends in frame 59: the kernel traps in `m_close`, in the frame the
  referee names, with the staked ratio under 1.0 in the 58 frames before it (0.479750 at 16 frames, at most
  0.892765 at frame 40). Two coarse elements do not act on one another and pass through one another; a
  hand-over then opens their pairs (frame 43: the nearest oxygens 1.770 Å apart, the largest pair energy
  2,515.871 kJ/mol, `m_temp` 226.54 K to 1,240.52 K).
  S5a's shipped module traps in the same frame. The outcome is neither branch (a)'s letter nor (b)'s;
  Amendment 15 item 5 reads it as (a) with 59 frames.
- **The step.** S5b's module takes 0.942 to 0.996 of the time of S5a's module (13 paired readings); its least
  batch is 1.05 to 1.17 times ahead of `WaterMd`'s in 8 of 8 rounds (`node step_time5.mjs`, then
  `cargo run --release -p holon-kernel-ref --example step_time5`).
- **The lead's question, "Seems like a rescue is due on the interactions?":** a scratch read on the referee,
  `engine/kernel/s5b_runs/rescue_scratch/` (no stake, no pin, no kernel text). Two forms, A (pairs of different
  coarse elements evaluated) and B (the coarse set kicked and drifted as one object), each run 512 frames at two
  frame positions with no halt and no two oxygens under 2.391 Å. A skips 4.2 % and 4.9 % of pair passes, B
  26.5 % and 38.1 %. Both warm the framed water: 309 and 318 K under A, 358 and 326 K under B, against 295 K.
  S5a's law halts in frame 56 at the second position, its ratio past 1.0 at frame 28.
- **The cause of that warming, and its cure (a second scratch read, same directory):** the heat enters on the
  steps that refine. S5a's step hands over before the kick, and that kick uses forces computed while the pairs
  about to open were skipped. The true energy rises by 198 to 712 kJ/mol in 512 frames in S5a's order; with the
  hand-over between the drift and the force pass it changes by −11.8 to −0.1 against the unframed run's −10.6,
  and neither form halts.
- **The lead's word, "go autonomous from here":** `CAMPAIGNS.md` committed and the branch pushed; then S5r
  staked: `engine/SCAFFOLD.md` §15.6 and `SPEC_S5.md` Amendment 18, committed alone before any S5r code. One
  selector `m_set_rule` (0 S5a's law; 1 an element is an object; 2 the coarse set is one object), the
  hand-over between the drift and the force pass, coarse sites moved without SHAKE. Gates R0 to R5 with R9 and
  R10, eleven plants, branches (a) to (f). Root-document texts written under that word: §15.6, the S5r row of
  §15.2's table, `CAMPAIGNS.md`'s S5r sentences, and SPEC_S5 Amendments 18, 19 and 20.
- **S5r built and read: branch (f)** (`engine/kernel/S5R_RESULTS.md`, logs in `engine/kernel/s5r_runs/`).
  `kernel_s5.wasm` is `b1769a4f…`, 170,118 bytes, 1,206 over S5b's; S5b's `a7b1e975…` is the file at
  `6aabaedf`. `gate5r.mjs` 6 of 6 on two runs with `gate5b.mjs` 6 of 6 and `gate5.mjs` 8 of 8 inside; the
  kernel equals the referee by bits after 3,350 calls; 12 of 12 S5r plants, 36 of 36 S5a plants, 12 of 12 S5b
  plants, the joined half 10 of 10; R0 4 of 4, M0 11 of 11 and 6 of 6. Amendment 19 (the plants' lists) was
  committed alone before the first kernel gate run; that run was red on R9 by the gate file's own check, and
  Amendment 20 was committed alone before the rerun.
- **S5r's read.** All four framed runs (each form at two positions) return from 512 frames, where S5a's law
  halts in frames 59 and 56. With everything refined `|m_work|` is 3.070e-12 to 1.319e-11 kJ/mol against the
  derived bound 2.020e-6 to 6.270e-6; every pair that left returned (763 to 7,772 pairs). The true energy
  changes by −2.971 and +2.188 kJ/mol (rule 1) and −11.843 and −7.720 (rule 2) against the unframed run's
  −10.573. The ratio reads 0.45 to 0.52 at 16 frames and first reaches 1.0 in frames 56 to 401; the floor of two
  unframed runs `1e-10` Å apart reaches it in frames 416 and 487. The fine molecules read 278.90 to 291.22 K
  against 294.39 K. Rule 2 skips 23.9 % and 38.7 % of pair passes, rule 1 5.2 % and 4.2 %.
- **S5r's step.** Unframed, this module's median batch is 0.984 to 0.985 of S5a's shipped module's; its least
  batch is 1.09 to 1.15 times ahead of `WaterMd`'s in 8 of 8 rounds (475 to 504 µs a step against 546 to 557).
  A framed step under rule 2 is 0.87 to 0.89 of the unframed step.
- **S5m staked, built and read: branch (h)** (`engine/kernel/S5M_RESULTS.md`, logs in
  `engine/kernel/s5m_runs/`; `engine/SCAFFOLD.md` §15.7 and `SPEC_S5.md` Amendment 21, committed alone at
  `91540dad` before any S5m code; Amendments 22 to 25, each committed alone before the run it governs). Rule 3:
  the coarse set at rest as one object of the cube's mass, a lone molecule handed up one cell edge beyond the
  box, on the slab tiled 3 x 3 (1,296 molecules). One hand-written text builds two modules: `kernel_s5.wasm`
  (`aa11f176…`, 171,889 bytes, 144 molecules) and `kernel_s5m.wasm` (`115ccdf0…`, 66,207 bytes, 1,296).
  `gate5m.mjs` 9 of 9 on three runs; the kernel equals the referee by bits after 7,277 calls; 22 of 22 S5m
  plants, 36 of 36 S5a plants, 12 of 12 S5b plants, 12 of 12 S5r plants, the joined half 10 of 10; L0 5 of 5.
- **S5m's read.** All five framed runs return from 512 frames, one under a frame that walks one slab side.
  Every pair that left returned with the energy it left with, by bits (27,224 to 33,742 pairs on nine slabs).
  Moved by 0.25 Å, the 269 and 250 molecules beyond 24.993 Å of the frame's centre change no bit outside
  themselves. The ratio at 16 frames reads 0.5481 and 0.4426 on nine slabs against 0.5444 and 0.4417 on one.
  The fine molecules read 276.16 to 296.62 K against 296.72 K.
- **S5m's step.** A framed step on 1,296 molecules is 1.17, 1.15 and 1.32 ms (the median of five processes, in
  three runs) against `WaterMd`'s 5.20, 5.28 and 5.31 on the same molecules. Unframed the mesh module's step is
  6.9 ms, above `WaterMd`'s; `kernel_s5.wasm` on the slab reads 0.5 to 3.2 % above S5r's module.
- **S5w staked, built and read: branch (h)** (`engine/kernel/S5W_RESULTS.md`; 2026-12-23). The window of 1,296
  molecules is placed anywhere on a folded cube 1,578.6 m across, `16·3^77` molecules: the far corner's bits are
  the origin's, an excursion and its return leave no bit, and the counts of 26 levels close in whole numbers.
  The walk module `kernel_s5w.wasm` (73,587 bytes; `src_s5w/9c_walk5.wat`, hand-written, the S5 text unchanged)
  equals the referee after 4,690 calls at its first run; `gate5w.mjs` 9 of 9 on two runs; 23 of 23 planted
  faults caught. A framed step reads 0.78 and 0.97 ms against `WaterMd`'s 6.96 and 6.67; a placement 0.18 to
  0.79 ms.
- **Build mode from 2026-12-23**, on the research lead's word ("We can stop pre-registering stakes etc... since
  we know it works, we are in build mode"; then "Perfect, full speed ahead"): no stake, no freeze, no branch
  declared beforehand. A capability is built from a brief in `engine/kernel/briefs/` (`CLAUDE.md`, "How a build
  runs"): the referee, the hand-written kernel equal to it by bits, tests with a planted fault each, a cost
  under the brief's budget. The queue: the coarse clock with heat and phase (`briefs/CLOCK.md`, written,
  nothing built), the totals and the draw, the allocator's price, the model's own ice constants, the page. The
  three stake drafts for campaigns 149, 151 and 152 were written by agents on 2026-12-23 and are not committed
  as stakes; their contracts are the briefs' raw material.
- **Waits on the lead:** the ruling on S5b's branch and on whether S5b ships; whether S5r ships; whether S5m
  ships; a pull request that lands S5w on main; the two drafts; the texts listed below. Root-document texts
  written under the word "go autonomous from here" since S5r: `engine/SCAFFOLD.md` §15.7, §15.8 and their rows
  of §15.2's table, `CAMPAIGNS.md`'s S5m and S5w sentences, SPEC_S5 Amendments 21 to 29, `CLAUDE.md`'s "How a
  build runs", and the register's statements `kernel.water`, `kernel.water_rule`, `kernel.water_ground`,
  `kernel.water_walk`, `kernel.stake_s5r`, `kernel.stake_s5m` and `kernel.stake_s5w`.

## Picked back up (2026-12-22): S5a at branch (g)

A second session took the work up from `91d94d3a` on another machine (x86-64 Linux, glibc 2.39, rustc
1.95.0, the record's toolchain) and banked it on the branch `claude/laughing-heisenberg-jrdlp6`, cut from
the work branch. The work branch itself is where the section below left it.

**S5a reads branch (g)** (`engine/kernel/S5_RESULTS.md`, rewritten): M0 green under release (11 of 11)
and debug (10 of 10, `m0_a` a release reading); `gate5.mjs` 8 of 8 on two runs with every line equal;
M9's joined-kernel half green (fork base held, 10 of 10); `pins5.json` equal byte for byte on its second
writing; 35 of 35 plants caught. `kernel_s5.wasm` is the first run's binary, `6a762bbe…b375`; no kernel
line changed. Made in order, each amendment alone: SPEC_S5 Amendment 6, branch (b) (`a30288a7`); the
`site_forces` accessor (`9a14394d`); Amendment 7, the gates' owed readings (`47945066`) and their code
(`98c717ce`); Amendment 8, ten plant lists (`e7f696ec`) and `plants5.mjs` (`c5c6eed9`); S5a's pages in
`LANDING_INVENTORY.md` (`aa202ef0`).

**Two things wait on the research lead before S5a is called certified and shipped.**
- *Amendment 8 is the session's application of the ruled principle.* On the pinned gates 35 of 35 plants
  turned their first-named gate red and ten turned M6 or M4 red outside their lists: M6 reads every dir-3
  quantity of `fence5` and `framed5` by bits (Amendment 5 item 1), and M4 reads `ledger_count` against the
  pinned `2·E`. The lists gained them, as Amendments 3 and 5 ruled for the earlier cases. The narrower way:
  M6 reads `−U` and `+U′` of `fence5` alone at the stake's printed precision.
- *The speed.* `m_advance` is 1.217 to 1.241 ms a step against `WaterMd`'s 0.573 ms on the same machine,
  2.1 times. A tier ships only when it beats its referee; the kernel's all-pairs test against the
  referee's neighbour list is the difference. The amendment that gives the kernel a list, with its gate
  and plant, is the next S5a work.

**Still as the section below has them:** SPEC_READER Amendment 1's consequences (RCA-GAUGE-CONE-1's
amendment 3, A5's window, mend 3 of both stakes, the contact tier's minor, the eighteen root-document
lines), asks 2 to 13, and the page files. Texts owed to be shown: `SCAFFOLD.md` §15.4's plant table and
its M0 (e), M4 and M6 rows as Amendments 3 to 8 read them; `SCAFFOLD.md` §8 and §15.2, `CAMPAIGNS.md:1833`
and `GANTT.md` for S5a's new state.

## Where it stopped (2026-12-21, 23:13 UTC)

The work branch ends at the commit that adds this section. The page files below are on the bank branch.

**Rulings given and committed, each amendment alone:**
- SPEC_S5 Amendment 3 (`a7492a91`): each plant list gains the gates its own gate rows turn red; the rule stands; `:549` names M1 first. Ask 1 below is ruled.
- SPEC_S5 Amendment 4 (`0c0fe062`): the stake accommodates its target, the record. The walls are S5a's own z springs, not the 1 km cube's; the record's run presses them at 8,044 of 23,503 force passes. M0 (e) reads the list's completeness and prints the wall passes; M4 subtracts the walls' impulse (1.187e-8 against 2.316137e-5).
- SPEC_S5 Amendment 5 (`5e4b7f01`): M6 reads `−U` and `+U'` against the pinned ledger (the session's choice, left to it by the lead); five plants' lists gain the gates the check saw red. `plants5.mjs` carries Amendments 3 and 5 (`fd1a83e6`); all 35 plants build.
- SPEC_READER Amendment 1 (`baa0639e`), its code (`b2787189`) and its reruns (`ee833066`): the independent check reads STANDS.

**S5a** (`54235f50`, not certified; `engine/kernel/S5_RESULTS.md`): 3 of 8 gates. Branch (b) fires (M0 (c) red under the debug profile only; CONST5 already holds release's bits); branch (d)'s wall clause is answered by Amendment 4. Owed before `pins5.json`, in order: branch (b)'s amendment; the `site_forces` accessor of Amendment 2 item 4, committed alone; `gate5.mjs` reading `−U` and `+U'` (M6), `E` pinned for M4's `ledger_count ≤ 2·E`, SCENE0's rows for M2, M0 (a) by bytes; `pins5.json`; the gates; the plants; two runs; `S5_RESULTS.md` rewritten. The step is 1.2 to 2.1 ms on the kernel against 0.59 ms in Rust, and a tier ships only when it beats its referee. The run's proposed texts for SCAFFOLD §8, §15.2 and §15.4, CAMPAIGNS:1833 and GANTT are shown before they are written.

**SPEC_READER Amendment 1's consequences** (`conformance/unify/reader_tier/AMEND1_REPORT.md`):
- RCA-GAUGE-CONE-1 reads red at Lean's places: its PAIR_A plant lands at 8.085e-3 under its 1e-2 bar; the equal-copy pair sits π/144 off both old cuts; the zero at `k_y = π/288` stands. Its amendment 3, committed alone, decides it.
- A5's window moves to side 14; its amendment and a DSTAR read at side 14 are owed.
- TRIPLE-CELL-1: D goes from +2.771e-4 to −2.4502e-5 and m reads 2.739 to 4.827, in SAME's region (draft 3 forecast MIRROR). TAGGED-RETURN-1's R(q0) moves 1.378e-5. Both go into mend 3.
- The contact tier's spin minor goes from 0.0218073 to 0.0146087 (`papers/IV.md:101`; `A9A_LOCAL_STATE_STAKE.md` lines 383 and 411).
- Eighteen root-document lines have proposed text in the report's section 7; `CLAUDE.md` does not move.

**Held for the lead's word (on the bank branch, uncommitted):** `docs/ladder/kernel_relational_simd.wasm` (`c6195249`, end_smoke 101 of 101), `docs/holon-draw/kernel_reader_simd.wasm` (`15ff7152`), `docs/water-cube/cube.mjs` and `smoke.mjs` (the cube's pin `7d533471` refuses both families; W-03, W-13 and W-14 red). The four were committed to the work branch at `91d94d3a6`. They are not in the tree merged to `main` on 2026-12-23: a push to `main` that changes `docs/` deploys the pages, `docs/ladder/live_simd.html` runs the first of them, and publishing is the lead's. `git checkout 91d94d3a6 -- docs/` brings them back.

**Asks now open:** 2 to 13 below; the page files above; RCA-GAUGE-CONE-1's amendment 3 and A5's window amendment, drafted for the word; the eighteen root-document lines, shown.

## The asks of the research lead

Each waits on the word given. The first blocks a run.

1. **Ruled (Amendment 3).** **S5a's plant lists (`engine/kernel/SPEC_S5.md`, Amendment 2, item 7, lines 462 to 503).**
   The rule of `engine/SCAFFOLD.md:525` is that each plant turns its first-named gate red and no
   gate outside its list. The gate rows turn more gates red than the lists name: M1 reads every
   pinned value of the eight scripts and the marks digests of `framed5` and `fence5`; M11 reads
   `wall5b` and `rows5` by bits after every step. Plant `:549` leaves its first-named gate M6
   green: the two sites it trades have equal masses, so every count M6 reads is unchanged, and
   M1 sees it. Proposed: each list gains the gates its own gate rows turn red, the rule stands,
   and plant `:549` names M1 first. The other way: the rule becomes "the first-named gate goes
   red; any other red is recorded". The amendment says `plants5.mjs` is written after the
   ruling, in a commit of its own.
2. **S5A-SHEAR-1's campaign number** (`conformance/water_observatory/S5A_SHEAR1_STAKE.md`, the
   Campaign bullet and `task:`). No campaign names a read on S5a; campaign 27's carrier is the
   observatory's.
3. **TRIPLE-CELL-1's rows.** Campaign 148 (f), "three walkers started at one cell: whether the
   cell holds, and the contact's sign in the mirror sector", was named on 2026-12-21 and is
   written into the stake (`a1e2dd82`). Its rows in `CAMPAIGNS.md` and `GANTT.md` are shown
   before they are written.
4. **The cube page's title and its one kilometre line.** "From the walk to water, on the
   kernel", or ruling 7's "The water cube, on the kernel". The old title, "1 km³ Water Cube",
   does not stand on the walk (the answer below). The page's smoke check W-14 bars the string
   "1 km" (`cube_port/design/cube-on-s5.md:1005`); the one LIVE figure at 1 km, ρgh = 9.79 MPa at
   the bottom of a kilometre of water, goes on the page as a card only on the lead's word.
5. **`m_close()` for S5a**, asked by the cube's design: one amendment with its gate (the count
   of closes equals the checks made) and its plant (`m_close` called twice, caught at the first
   check). Without it the page steps water one check at a time.
6. **`engine/SCAFFOLD.md:575` sets two drives side by side.** It sets the face chart's
   D = 0.180 at 200 m/s against the cell chart's 0.622, which is the cell chart's graded 36-cycle
   average at 50 m/s on arm L (`conformance/water_observatory/RESPONSE1_RESULTS.md:12, :179`),
   and names no drive for the 0.622. `TIERS.md:75` sets the same 0.180 against the cell chart's
   0.31, the cell chart at 200 m/s, at its floor of 0.342 (`RESPONSE1_RESULTS.md:180`): one
   drive. The line to name its drives is `SCAFFOLD.md:575`.
7. **`docs/holon-draw/fluid3d.js`** has no importer once the cube is ported. Removing it is the
   lead's call (ruling 4).
8. **The world model's names**: the register prefix `walk.`, the directory `docs/reader/`, the
   control "Begin here" and the URL key `n0`.
9. **The reader tier's allocator**: SPEC_READER's own amendment (fragment
   `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, 249 pages more, 798 in all;
   SPEC_READER section 10) is the lead's to call. Until then the mixed-tier allocator stays in
   the host's `allocate()`.
10. **The vendored `docs/holon-draw/draw.js`** is the crate's file as of `f206a4f`; the crate's
    copy has changed in eight commits since (latest `f308fb0c`). Copy again, and under which gate.
11. **A pull request**, on the word, after the rebase onto origin's `main`. The word came on
    2026-12-23 ("push/merge"), with `main` merged into the branch in place of a rebase. Gate
    10a1 (misfit registry, `engine/ci-gates.sh`) read red on `M-RECORD-BYTE-REUSED`, which is
    not registered in `conformance/gravity/MISFITS.md`. The gate now lists the name as an offer
    the lead has not ruled on, and reads green; whether it is registered is still the lead's.
    The reader tier's design offers that misfit on the lead's
    word (its open question 10 and section D.6; the text proposed at
    `conformance/unify/reader_tier/design/tier-and-stake.md:1568`: "a field of a shared record
    written with a meaning its consumer does not read. Remedy: every byte of a record a tier
    writes is stated against the consumer's own header, and a gate compares it"). It is the one
    id of the gate's scan that the registry lacks on this branch, in five files: the design
    (`tier-and-stake.md:102, :1568`), the prototype's `prototype/doc/part0.md` and `partD.md`
    under `conformance/unify/reader_tier/`, the 1 km workflow's result record
    `conformance/water_observatory/cube_port/process/results/wf_47588c18-22f.json`, and this
    note.
12. **Four faults in the record, found by the 1 km check** (`CUBE_KM_VIABILITY.md`, "Faults
    found in the record"):
    - `conformance/water_observatory/WORKBENCH_FSD.md:367` says "A kilometre of water is ~3e31
      molecules"; 1 km³ holds 3.34 × 10³⁷, and 3 × 10³¹ is a 1 km column 0.90 m² across.
    - `standard/registry/ladder.water.json` says 144 molecules in its plain text (`:5`) and 196 in
      its carrier state (`:9`).
    - `conformance/water_observatory/RESPONSE1_PREREG.md:22-23` says "L ≳ 8 nm, ~35,000 waters";
      an 8 nm cube holds 17,101 waters at 33.4 a cubic nm, and 35,000 fill 10.16 nm.
    - The workbench still draws a 1 km cube (`docs/workbench/app.js:3354`, `:4387`); the port's
      plan takes up only `docs/index.html:29-30`.
13. **Root and site texts, shown before they are written**: `MISFITS.md`, `README.md`,
    `STANCE.md`, `docs/index.html`, the sitemap, the `pages.yml` and `ci-gates` blocks, the
    `walk.*` declarations, the S5 rows of `engine/SCAFFOLD.md` and `CAMPAIGNS.md`
    (`CAMPAIGNS.md:1833` puts `scaffold/s5`'s work in the bank refs; origin holds none of it),
    and every root-document number the pulse amendment moves (RCA-GAUGE-CONE-1's numbers that
    depend on where the pulses fall, cited in `GANTT.md:135-167`, `papers/V.md` C.3,
    `CAMPAIGNS.md:1152`, `conformance/unify/END_TO_END_AUDIT_M4.md` and
    `conformance/unify/RCA_KERNEL_BRIDGES.md`).

Three concerns, each said once.
- **SCENE1 drifts upward.** S5A-SHEAR-1's author computed from `data/water_slab.txt` a net
  upward momentum, P_z = 2516.4172 amu Å/ps (0.970010 Å/ps for the slab), so the slab's top
  molecule reaches the 12.0 Å ceiling near step 1,649 of `slab5(0)`'s 2,500. S5a's M0(e) reads
  the wall energy zero at every force pass; if the wall is met, S5a lands at its branch (d).
- **S5a's kernel step is slower than the Rust step.** M10 reads 1.023 to 1.641 ms a step over
  its two runs (`engine/kernel/s5_runs/gate5_run1.log:25`, `plants5_run1.log:26`, both in the
  bank branch) against 0.5895 ms for WaterMd's release build on the same water, 19,000 steps in
  11.2 s (`conformance/water_observatory/cube_port/design/s5-build.md:447`): 1.73 to 2.78
  times. WaterMd walks a Verlet list, and the kernel tests every pair
  (`engine/kernel/SPEC_S5.md:82-85`). A kernel tier ships only when it matches the referee and
  beats it on the staked benchmark.
- **S5a's build wrote and ran `plants5.mjs` before ask 1 is ruled.** The first plant run
  (`engine/kernel/s5_runs/plants5_run1.log`, uncommitted) catches 1 of 35 plants, with
  `pins5.json` absent and the control red on M1, M2, M4, M9 and M11. Amendment 2 puts
  `plants5.mjs` after the ruling, in a commit of its own; that order holds for what is
  committed.

## The request

"Port the water cube to the new kernel maximally: find the right way to run the kernel to get
H2O and the appropriate viscosity. Start a new world model like the ladder, purely on the final
paper's physical assumptions and the holon concept that the object scales to the acuity and
phase of the reader." Then: "The walk defines what is inherited by the tier above. Water is 3
tiers up? Look at meshing and acuity and how the object scales to the phase of the reader." Then:
"Is the water cube viable at 1 km × 1 km on the walk?"

## What is settled

- **The kernel's water tier is S5** (`engine/kernel/SPEC_S5.md`): 144 rigid TIP3P molecules, a
  declared, fitted model; an 18.631 Å slab, periodic in x and y, walled in z; SHAKE, a shifted
  force at 6 Å, a Berendsen bath at 300 K, a 2.5 fs step. Its fluid element is the molecules of
  one cell of a 3 × 3 × 4 partition (edge 6.2103 Å), held three closes and handed up whole or
  refused. The derived water law reaches the kernel at S5c to S5e (`engine/SCAFFOLD.md` §15).
- **Three up.** The molecule is the third row above the fold (`TIERS.md:71-74`); S5 is three
  rungs above S2 (`engine/SCAFFOLD.md:229-232`). Counted from the walk on the kernel's ledger,
  water is rung 5, a count of staked rungs. No count of closed views carried by the register
  gives three: the nucleus is an `input`, fold to nucleus to chemistry are joined by `context`,
  the molecule is a `function` of chemistry, and the fluid element, the one `tier`, is a
  `function` of the molecule.
- **The reader.** Its acuity is its tier j (a frame of 3^j frames, a width of 3^j cells); its
  phase is its hop, its frame and the hop where it began reading. By length the O-H bond is
  tier 51.83; by time water's O-H stretch is tier 61.16.
- **Viscosity.** The record's one read is η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴ Pa s, spread [3.9, 5.0],
  on the engine's derived model of water, read from driven kick cycles (RESPONSE-1); it rises as
  k falls. TIP3P's shear rent on S5a is S5A-SHEAR-1's (draft): the equilibrium form, with no
  amendment of S5a, at k1 = 0.337244 Å⁻¹ and 2k1, forecast MODEL and KINETIC. The long-wave
  η(k → 0) is campaign 27's, on 8,000 to 67,000 waters on the observatory's carrier.
- **One kilometre.** Not viable on the walk; the answer is the last section.

## State of each line of work

| Line | State | Where |
|---|---|---|
| The reader tier's contract | FROZEN 2026-12-21 after one adversarial review | `engine/kernel/SPEC_READER.md`, `SPEC_READER_REVIEW.md` (`9c0d833d`) |
| SPEC_READER Amendment 1: G-RD12's bar derived from counted operations, and the relational family's pulses moved to Lean's strata (pair A on edge middles 1 and 4, pair B on face middles 2 and 3) | the lead ruled "derive and amend". The amendment is committed alone (`baa0639e`). G-RD12's bar is 1.4507, the geometric middle of the counted line ratios at side 24 (the control 1.0000154 times `fd_beat`, the planted pulse 2.1045 times); it convicts P-RD12 while a pulse line runs above 0.3494 of a shift line's time, measured 0.4753 to 0.5345. The code change is two WAT lines and four hosts (`walkers.mjs`, `collective.mjs`, `clusters.mjs`, `collective_boxes.mjs`); being made. Owed: group 1 under RCA-GAUGE-CONE-1's amendment 3, group 2 with A5's own amendment before its read, group 3 with every tier gate and the 23 plants, each rerun beside the old records | running; `engine/kernel/SPEC_READER_AMEND1.md`; the bank branch holds the code as left; `conformance/unify/reader_tier/amend1_snapshot/` holds the workflow's scratch work |
| The reader tier in the repository | the prototype runs every gate green and catches 22 of 22 plants; the fragments, a second author's `reader_ref.mjs`, the hosts, the pins, `READER_RESULTS.md` and the Rust referee `reader.rs` are owed; G-RD12 runs on a quiet machine | `conformance/unify/reader_tier/prototype/` |
| TAGGED-RETURN-1 (campaign 148) | draft 3; the independent read of mend 2 says FREEZE; held for mend 3 on the amended family (pins, forecasts, replays and plant landings recomputed), an independent read, then a status-only freeze | `conformance/unify/TAGGED_RETURN1_STAKE.md`, `study/forward/kernel.g9.tagged_return/reviews/` |
| TRIPLE-CELL-1 (campaign 148 (f)) | draft 3 with the task named; the same hold | `conformance/unify/TRIPLE_CELL1_STAKE.md`, `study/forward/kernel.c148.triple_cell/reviews/` |
| S5a, water on the kernel | Amendment 2 committed (`53aa0250`). The module `kernel_s5.wasm` is built (159,451 B) from `src_s5/`; its referee `water5.rs`, `gate5.mjs` and `gate5_m9.sh` are written. The first gate run reads 3 of 8 (M3, M6, M7 green) with `pins5.json` absent. The plant lists wait on ask 1; two runs and `S5_RESULTS.md` follow | running; `engine/kernel/` and `engine/crates/holon-kernel-ref/` in the bank branch until committed |
| S5A-SHEAR-1, TIP3P's shear rent on S5a | draft 1 (`d7727bf5`); three reviews, a mend, an independent read and the audits come next; it runs on S5a once S5a is certified | `conformance/water_observatory/S5A_SHEAR1_STAKE.md` |
| The cube page | the design is checked (STANDS-WITH-FIXES, 17 items, all applied); the host `cube.mjs` and its gate `smoke.mjs` are written and run the walk alone; the page is built after S5a and the reader tier ship | `conformance/water_observatory/cube_port/design/cube-on-s5.md`; `cube_port/pages_wip/` |
| The world model | the draft and its 105 changes, applied with no fault | `conformance/water_observatory/cube_port/design/world-model.md`, `world-model-delta.md` |
| The 1 km question | answered and checked (STANDS-WITH-FIXES, 13 faults, all applied) | `conformance/water_observatory/CUBE_KM_VIABILITY.md` |

## Next, in order

1. The ruling on ask 1; then `plants5.mjs` in a commit of its own; S5a's gates, plants, two
   runs and `S5_RESULTS.md`.
2. Under SPEC_READER Amendment 1 (`baa0639e`): the code; the reruns of groups 1 to 3 beside the
   old records; the report, with the proposed root-document text shown to the lead.
3. Mend 3 of both stakes on the amended family; an independent read on a different model from
   the mender; `Audit/prereg_audit.py` and `Audit/prereview_check.py`; status-only freeze
   commits; then the instruments, the blind second author, gates, plants, two runs, results.
4. S5A-SHEAR-1: three reviews (one on a different model), the mend, an independent read, the
   audits, the freeze; the run on certified S5a.
5. The reader tier into the repository (fragments, second author, hosts, pins, results, the
   Rust referee).
6. The pages: the cube on S5a and the reader tier, and the world model's page; smoke checks
   W-15 to W-25 with their plants; screenshots on a desktop and a phone; an adversarial review
   of every claim on the page.
7. The texts of ask 13 shown; the checks before a merge (`engine/`:
   `python3 ../standard/tools/holonc.py --check --vectors`; the `rungs_dump` example;
   `holonc --ladder rungs.tsv --vectors --check`; `node ../docs/ladder/end_smoke.mjs`); the
   rebase; the pull request on the word.

## Is the water cube viable at 1 km × 1 km on the walk?

No, in all four senses. The answer, with every number and its source, is
`conformance/water_observatory/CUBE_KM_VIABILITY.md`; its arithmetic is in
`conformance/water_observatory/cube_port/work/km-viability/`.

- **(a) The walk, cell by cell.** The cell is 4√(ln 2)/3 = 1.1100728 Planck lengths,
  1.794161 × 10⁻³⁵ m, and the frame 5.984677 × 10⁻⁴⁴ s. A 1 km × 1 km face one cell thick is
  3.1065 × 10⁷⁵ cells, the cube 1.7315 × 10¹¹³, and one second 1.6709 × 10⁴³ frames. Stepped hop
  by hop at the reader prototype's 2.430 × 10⁷ site-hops a second, one frame of the face takes
  5.11 × 10⁶⁹ s, 1.17 × 10⁵² times the walk's age.
- **(b) A reader's view at the acuity that shows 1 km.** One cell a pixel on 1,000 pixels is tier
  72.825 (71.563 on 4,000). The frozen reader holds tiers 0 to 3 on sides up to 54, its top cell
  27 cells (4.844 × 10⁻³⁴ m), and its i32 period word holds 3^j only to j = 19. On the free walk
  each tier frame closes at third order, 30.956 r³ (6.34 × 10⁻⁸ a tier frame at tier 73 on the
  1 km wave), but a 60 Hz drawn frame holds 4.12 × 10⁶ tier-73 frames: 26.7 days hop by hop for
  the face. With the kernel's encounter on, one tier frame costs 0.2207 and the view does not
  close.
- **(c) Water at 1 km.** No checked relation runs from the walk to water: 0 relations from the
  walk, 2 `function` links and 3 `context` links, the nucleus an `input`, the continuum's dynamics
  FENCED. The kernel's water is 144 rigid TIP3P molecules in an 18.631 Å slab, 11.73 decades below
  1 km; 1 km³ holds 3.34 × 10³⁷ molecules, and one simulated second of it at the referee's step is
  5.47 × 10⁴⁶ s. The long-wave viscosity has no read (campaign 27).
- **(d) The page.** It draws nothing at 1 km. Its design spans 2.72 of the 37.75 decades from the
  cell to 1 km (the walk 1.43, the water 1.29), in 68,026,368 bytes of WebAssembly memory.

What stands is the page at its own scales, as a design: the free walk's tiers 0 to 3 and the
144-molecule slab. At 1 km the record holds one figure LIVE, and it is arithmetic on measured
constants: ρgh = 9.79 MPa, 96.6 atmospheres, at the bottom of a kilometre of water (FSD-W3,
`WORKBENCH_FSD.md:646`; `:85-86`). The runs that would carry the walk and water toward 1 km are
listed in the answer, 26 of them, each once with its campaign: among them O8 (the reader tier's
price), campaign 122 with 58 (the closure price tier to tier), the law of a coarse tier's pulse,
GF2, campaigns 28, 44 and 131 (the nucleus, the electron's term, what breaks rank one), S5b to
S5e, a coarsening level above the fluid element, S5A-SHEAR-1, campaign 27 (η(k → 0)) and the
rungs beneath the cube.
