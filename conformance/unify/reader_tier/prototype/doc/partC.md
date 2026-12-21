# C. The stakes

## C.1 Two stakes, because the two reads do not share a carrier

The baseline asks for one staked campaign: "the rent of a shear mode on the many-walker kernel and the three-walker cell". The two reads are on different carriers with different views:

| | TAGGED-RETURN-1 | TRIPLE-CELL-1 |
|---|---|---|
| walkers | 2, labelled, full coordinates, the partner uniform over its class | 3, labelled, relative coordinates, all started at one site |
| box | L = 14 and L = 8 half-cells | L = 16 half-cells |
| the view | walker 0's mode after the tagged walker alone is reversed | the weight on tuples with all three at one site |
| the reader | kept across the echo, reading once at its end | kept across the beat, reading once at its end |
| what a red gate stops | five lines | two lines |

One stake holding both would let a red gate on one carrier stop the reads on the other, and its branch table would have two unrelated NOT-READ conditions on every line. Each draft is complete alone. Both run on the committed `engine/kernel/kernel_walkers_simd.wasm` (15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583`); the reader tier enters TAGGED-RETURN-1 through one gate, G-TR6, as a second kernel for the one-walker free curve, and does not enter TRIPLE-CELL-1.

What each is under: TAGGED-RETURN-1 is campaign 148's deliverable (e), GANTT G9, quoted in its header, and serves bridge C10–C12 · Row 18, campaign 27 and campaign 44. TRIPLE-CELL-1 has no deliverable of its own on record; its header names it a sixth deliverable (f) of campaign 148, whose text is shown in D.4 for the lead's word, and it serves GANTT A9b and campaign 27. If the lead rules against (f), the draft's header line changes to the item the lead names and nothing else in it moves.

## C.2 Where each required part is

| the task asks for | TAGGED-RETURN-1 | TRIPLE-CELL-1 |
|---|---|---|
| header: campaign, GANTT or bridge item, kernel tier with digest | lines 5 to 8 | lines 5 and 6 |
| the PROCESS stake block (`task`, `experiment`, `status`, `frozen_at`, a `rule.<LINE>.*` group for each line) | "The stake block" | "The stake block" |
| section 0, the spine and the record read first | section 0 | section 0 |
| carrier | section 2 | section 2 |
| views, and the three relational rows (one thing or the set, which reader, the joint) | section 3 | section 3 |
| gates, each with a number or EXACT, each with its planted fault | section 4: G-TR0 to G-TR7 | section 4: G-TC0 to G-TC5 |
| kills | section 5, "Kills." | section 5, "Kills." |
| the branch table, NOT-READ first, edges on cell edges, one branch a line | section 5: RATE, WAVE, C0, CP, C2 | section 5: CELL, MIRROR |
| the bar with its derivation | section 6 | section 6 |
| a forecast that counts zero | section 7 | section 7 |
| "Seen when this was written" | section 8 | section 8 |
| the staked parameter point, not one that was seen | section 9: N = 2, T = 1, PAIR_B, theta = pi/24; L = 14 at q = -1/3 (modes q0, y1); L = 8 at q = 0, +1/3, +2/3 (mode q0) | section 9: N = 3, sector d32, L = 16, 1 beat, PAIR_B, theta = pi/24, q = -1/3, contact on and off |
| lessons registered, each misfit with its row | section 10 | section 10 |
| what is not claimed | section 11 | section 11 |
| the second instrument, made separately | section 12 | section 12 |
| runs and cost | section 13 | section 13 |
| the pre-review block | section 14 | section 14 |
| `misfits:` line, ids from `conformance/gravity/MISFITS.md` | 26 ids | 24 ids |
| `witness:` lines, Lean names found by grep in this session | 9 lines: 8 names, one `none` with its reason | 7 lines: 6 names, one `none` |

The witness names, each found once in `lean/CIRISHolon/` by grep in this session: `RelationalEndToEnd.cyclic_reversible`, `RelationalEndToEnd.closure_iff`, `RelationalEndToEnd.six_pulse_geometry`, `RelationalEndToEnd.relational_closure_witness`, `LocalState.walker_N2`, `LocalState.site_pairs_blind_triple_sees`, `ContactDensity.collective_contact`, `ContactDensity.triple_invisible`, `StraightLine.step2_three_frames_one_beat`, `ReadStack.kept_three_thirds`, `WalkCPT.cpt_travel`, `LocalStateWords.sector_rank_words3`. No Lean file was checked with `lake` in this session; the names were read in the source.

## C.3 The audit and the pre-review, as run

From the worktree, read only (`python3 -B`, so no cache file is written there):

```
cd R
python3 -B Audit/prereg_audit.py W/stake/TAGGED_RETURN1_STAKE.md        -> ADMITTED TAGGED_RETURN1_STAKE.md
python3 -B Audit/prereg_audit.py W/stake/TRIPLE_CELL1_STAKE.md          -> ADMITTED TRIPLE_CELL1_STAKE.md
python3 -B Audit/prereg_audit.py W/stake/dated_TAGGED_RETURN1_STAKE.md  -> ADMITTED dated_TAGGED_RETURN1_STAKE.md
python3 -B Audit/prereg_audit.py W/stake/dated_TRIPLE_CELL1_STAKE.md    -> ADMITTED dated_TRIPLE_CELL1_STAKE.md
python3 -B Audit/prereview_check.py --root W/mirror W/stake/TAGGED_RETURN1_STAKE.md -> PASSED   TAGGED_RETURN1_STAKE.md  (its own arithmetic is consistent; this is not a review)
python3 -B Audit/prereview_check.py --root W/mirror W/stake/TRIPLE_CELL1_STAKE.md   -> PASSED   TRIPLE_CELL1_STAKE.md  (its own arithmetic is consistent; this is not a review)
```

- The `dated_` copies are the drafts with a freeze-date first line, which switches on the audit's rules for dated drafts (a fail statement, the hypothesis and construct words, the plant's sector). Both forms are admitted.
- The audit prints with every run: "78 of 110 registered misfits have NO contact keyword and cannot be caught by this audit". ADMITTED says the 32 it can test did not fire. It is not a review.
- The pre-review ran on a scratch mirror, `W/mirror`, holding copies of the tree files the drafts cite and the six explorer reports at the paths where D.3 banks them (`conformance/unify/reader_explore/<name>/REPORT.md`). In the tree the pre-review passes after those six reports are banked and not before: the drafts cite them as the source of every seen number.
- sha256 of the two drafts as audited: `964398843aabc13db49cca2b6c9626416f4d9268382fc47296c1446268cc2959` (TAGGED-RETURN-1, 29,839 bytes) and `a82936816e4ea01b623a24cb993348958cb71aa78431a4a744936c41b07179c9` (TRIPLE-CELL-1, 20,163 bytes).

## C.4 What was run for the stakes, and what was not

No staked point was run, by anyone, on the staked read. Run in this session, all at points the explorers had seen:

| run | file | printed |
|---|---|---|
| the echo control: N = 2, L = 8, T = 1, q = -1/3, PAIR_B, theta = pi/24 | `W/stake/c_echo.mjs 2 8 1` | `R(q0) = 8.796154e-4`, `g = 0.056295` (the shear-exact explorer printed 8.7962e-4 and 0.0563); `R(y1) = 8.810732e-4`, `R(y2) = 8.832199e-4`, `R(z1) = 8.426496e-4`, `R(x1) = 7.301048e-4`; joint inverse error 1.110e-16; 3.4 s |
| the cells and edges by hand | `W/stake/hand.mjs`, `W/stake/hand2.mjs` | one pulse on a coincident pair keeps 0.9894043786, 0.9957224307, 0.9969884501, 0.9931928018 of the tagged current at q = -1/3, 0, +1/3, +2/3; ratios of loss to q = -1/3: 0.4037, 0.2842, 0.6425; the mirror ratio by two estimates: -0.786 and -0.690 |
| one walker's free curve on two kernels (G-TR6's read, on the prototype) | `W/t_free.mjs` | largest difference between the reader tier (`rd_hop`, `rd_mode`) and the shear-exact explorer's printed walker-kernel curve: 4.950e-5 over 130 entries (L = 6, 8, 10, 12, 16; modes q0, y1; beats 0 to 12), against four printed decimals |

The formula for the count cell was checked against a run at q = -1/3 only (0.9894043786). At q = 0, +1/3 and +2/3 it is the derivation of the draft's section 6 and no run: those three are the staked charges.

## C.5 What is written at the freeze, and the order

1. The six explorer reports are banked (D.3) and committed. Both drafts cite them.
2. TRIPLE-CELL-1 has no other dependency. It is committed alone, reviewed once by a fresh agent whose numerical checks stay off sector d32, fixed in one pass, and frozen: the freeze line, the date, and the instrument's commit are written then.
3. TAGGED-RETURN-1 names the reader tier's digest in its header and in G-TR0 and G-TR6 (the placeholder `<the shipped reader tier's digest, written at the freeze>`). It freezes after the tier is pinned (B.1 rows 9 to 11). If the lead wants it frozen before the tier ships, G-TR6 moves out of the draft into an amendment committed alone before any staked run, and the draft's header loses its fourth line; nothing else in it names the tier.
4. The staked run of TAGGED-RETURN-1 at L = 14 is estimated in its section 13 at 524 s on one thread (from one timed 3.4 s replay at L = 8, scaled by the cube of the class volume). That is an estimate from one timing, and it is above this design phase's two-minute bound for a single run; it is a campaign run under the campaign's own rules (`nice -n 19`, one thread, one at a time).

## C.6 The draft of `conformance/unify/TAGGED_RETURN1_STAKE.md`, whole

Between the two fences, byte for byte (`W/stake/TAGGED_RETURN1_STAKE.md`).

`````markdown
{{STAKE1}}
`````

## C.7 The draft of `conformance/unify/TRIPLE_CELL1_STAKE.md`, whole

Between the two fences, byte for byte (`W/stake/TRIPLE_CELL1_STAKE.md`).

`````markdown
{{STAKE2}}
`````
