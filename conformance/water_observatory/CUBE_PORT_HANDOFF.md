# The water cube's port to the kernel: handoff of 2026-12-21

Branch `worktree-water-cube-relational-kernel` on origin (`CIRISAI/CIRISHolon`; the old name
`cirisholon` redirects). Base `0aa4577b`. Origin's `main` (`5c405b3f`) is 37 commits ahead of the
base, so a pull request rebases first. Work not yet committed when this note was written is in
`refs/bank/2026-12-21/worktree-water-cube-relational-kernel` on origin. The session's scratch
work is committed as records in `conformance/water_observatory/cube_port/` and
`conformance/unify/reader_tier/`, each with a README.

## The asks of the research lead

Each waits on the word given. The first blocks a run.

1. **S5a's plant lists (`engine/kernel/SPEC_S5.md`, Amendment 2, item 7, lines 462 to 503).**
   The rule of `engine/SCAFFOLD.md:525` is that each plant turns its first-named gate red and no
   gate outside its list. The gate rows turn more gates red than the lists name: M1 reads every
   pinned value of the eight scripts and the marks digests of `framed5` and `fence5`; M11 reads
   `wall5b` and `rows5` by bits after every step. Plant `:549` leaves its first-named gate M6
   green: the two sites it trades have equal masses, so every count M6 reads is unchanged, and
   M1 sees it. Proposed: each list gains the gates its own gate rows turn red, the rule stands,
   and plant `:549` names M1 first. The other way: the rule becomes "the first-named gate goes
   red; any other red is recorded". `plants5.mjs` is written after the ruling, in a commit of
   its own.
2. **S5A-SHEAR-1's campaign number** (`conformance/water_observatory/S5A_SHEAR1_STAKE.md`, the
   Campaign bullet and `task:`). No campaign names a read on S5a; campaign 27's carrier is the
   observatory's.
3. **TRIPLE-CELL-1's rows.** Campaign 148 (f), "three walkers started at one cell: whether the
   cell holds, and the contact's sign in the mirror sector", was named on 2026-12-21 and is
   written into the stake (`a1e2dd82`). Its rows in `CAMPAIGNS.md` and `GANTT.md` are shown
   before they are written.
4. **The cube page's title**: "From the walk to water, on the kernel", or ruling 7's "The water
   cube, on the kernel". The old title says "1 km³"; the answer to the 1 km question is below.
5. **`m_close()` for S5a**, asked by the cube's design: one amendment with its gate (the count
   of closes equals the checks made) and its plant (`m_close` called twice, caught at the first
   check). Without it the page steps water one check at a time.
6. **`TIERS.md:75`** gives the cell chart's closure as 0.31; `RESPONSE1_RESULTS.md:12` and
   `engine/SCAFFOLD.md:575` give 0.622.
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
11. **A pull request**, on the word, after the rebase onto origin's `main`.
12. **Root and site texts, shown before they are written**: `MISFITS.md` (M-RECORD-BYTE-REUSED),
    `README.md`, `STANCE.md`, `docs/index.html`, the sitemap, the `pages.yml` and `ci-gates`
    blocks, the `walk.*` declarations, the S5 rows of `engine/SCAFFOLD.md` and `CAMPAIGNS.md`
    (`CAMPAIGNS.md:1833` puts `scaffold/s5`'s work in the bank refs; origin holds none of it),
    and every root-document number the pulse amendment moves (RCA-GAUGE-CONE-1's numbers that
    depend on where the pulses fall, cited in `GANTT.md:135-167`, `papers/V.md` C.3,
    `CAMPAIGNS.md:1152`, `conformance/unify/END_TO_END_AUDIT_M4.md` and
    `conformance/unify/RCA_KERNEL_BRIDGES.md`).

One concern, said once. S5A-SHEAR-1's author computed from `data/water_slab.txt` that SCENE1
carries a net upward momentum, P_z = 2516.4172 amu Å/ps (0.970010 Å/ps for the slab), so the
slab's top molecule reaches the 12.0 Å ceiling near step 1,649 of `slab5(0)`'s 2,500. S5a's
M0(e) reads the wall energy zero at every force pass; if the wall is met, S5a lands at its branch
(d). S5a's own gates read it.

## The request

"Port the water cube to the new kernel maximally: find the right way to run the kernel to get
H2O and the appropriate viscosity. Start a new world model like the ladder, purely on the final
paper's physical assumptions and the holon concept that the object scales to the acuity and
phase of the reader." Then: "The walk defines what is inherited by the tier above. Water is 3
tiers up? Look at meshing and acuity and how the object scales to the phase of the reader."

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
- **One kilometre.** See "Is the water cube viable at 1 km × 1 km on the walk?" below.

## State of each line of work

| Line | State | Where |
|---|---|---|
| The reader tier's contract | FROZEN 2026-12-21 after one adversarial review | `engine/kernel/SPEC_READER.md`, `SPEC_READER_REVIEW.md` (`9c0d833d`) |
| SPEC_READER Amendment 1: G-RD12's bar derived from counted operations, and the relational family's pulses moved to Lean's strata (pair A on edge middles 1 and 4, pair B on face middles 2 and 3) | the lead ruled "derive and amend"; the bar is derived from counted lines (control 1.0000154 of `fd_beat`, the planted pulse 2.10451); the amendment is drafted, then reviewed, committed alone, coded, rerun and checked | running; `conformance/unify/reader_tier/amend1_snapshot/` holds its work as of this note |
| The reader tier in the repository | the prototype runs every gate green and catches 22 of 22 plants; the fragments, a second author's `reader_ref.mjs`, the hosts, the pins, `READER_RESULTS.md` and the Rust referee `reader.rs` are owed; G-RD12 runs on a quiet machine | `conformance/unify/reader_tier/prototype/` |
| TAGGED-RETURN-1 (campaign 148, the tagged return) | draft 3; the independent read of mend 2 says FREEZE; held for mend 3 on the amended family (pins, forecasts, replays and plant landings recomputed), an independent read, then a status-only freeze | `conformance/unify/TAGGED_RETURN1_STAKE.md`, `study/forward/kernel.g9.tagged_return/reviews/` |
| TRIPLE-CELL-1 (campaign 148 (f)) | draft 3 with the task named; the same hold | `conformance/unify/TRIPLE_CELL1_STAKE.md`, `study/forward/kernel.c148.triple_cell/reviews/` |
| S5a, water on the kernel | Amendment 2 committed (`53aa0250`); the referee's and the kernel's authors are writing; gates, plants (after ask 1), two runs and `S5_RESULTS.md` follow | `engine/kernel/SPEC_S5.md`, `engine/kernel/src_s5/` (in the bank ref until committed) |
| S5A-SHEAR-1, TIP3P's shear rent on S5a | draft 1 (`d7727bf5`); three reviews, a mend, an independent read and the audits come next; it runs on S5a once S5a is certified | `conformance/water_observatory/S5A_SHEAR1_STAKE.md` |
| The cube page | the design is checked (STANDS-WITH-FIXES, 17 items, all applied); the page is built after S5a and the reader tier ship | `conformance/water_observatory/cube_port/design/cube-on-s5.md` |
| The world model | the draft and its 105 changes, applied with no fault | `conformance/water_observatory/cube_port/design/world-model.md`, `world-model-delta.md` |

## Next, in order

1. The ruling on ask 1; then `plants5.mjs` in a commit of its own; S5a's gates, plants, two
   runs and `S5_RESULTS.md`.
2. SPEC_READER Amendment 1 committed alone; the code; the reruns; the report, with the proposed
   root-document text shown to the lead.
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
7. The texts of ask 12 shown; the checks before a merge (`engine/`:
   `python3 ../standard/tools/holonc.py --check --vectors`; the `rungs_dump` example;
   `holonc --ladder rungs.tsv --vectors --check`; `node ../docs/ladder/end_smoke.mjs`); the
   rebase; the pull request on the word.

## Is the water cube viable at 1 km × 1 km on the walk?

(Written after the check of the answer; see the section below this line.)
