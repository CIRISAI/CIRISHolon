KEY-BEAT-1, independent read of mend 1 (draft 2), a reader on model family sonnet

Read in full: `conformance/omega/KEY_BEAT1_STAKE.md` (draft 2, commit `7391eb4ec`, 1,122 lines, with its mend table of 53 rows), `conformance/omega/KEY_BEAT1_SHEET.md` (514 lines), the four reviews and the note in this directory (`REVIEW_HOLES_D1`, `REVIEW_BARS_D1`, `REVIEW_RELATIONAL_D1`, `REVIEW_FEASIBLE_D1`, `SESSION_NOTE_D1`), and `PROCESS.md`. `conformance/gravity/MISFITS.md` was read in its opening part only; the rows the stake and reviews name were read in the stake's own table. Draft 1 was not opened with `git show`; its content was taken from the reviews' quotations of it, so a mend row's claim about what draft 1 said is checked against the reviews, not against draft 1. Tools run: `python3 -B Audit/prereg_audit.py` and `python3 -B Audit/prereview_check.py` from the worktree root; inline `python3 -c` arithmetic (bars, counts, cost, plant landings, hex of seeds). No engine, no weights, nothing under `/tmp`, nothing written but this file.

## (1) Is every hole answered in the text itself

I checked the rows that carry a number, a bar, a floor or a rule against the section each cites. Most answers stand in the text. Three do not.

- **Bars (reviewer H1 to H13 of the bars read).** Recomputed: `z_S = 5.3096` (`1 - 0.01/182,016`), `z_C = 4.4954` (`1 - 0.01/2,880`), Haar `3.4205` (`1 - 0.01/32`), `t_D = 6.1313` (7 df, 42 tests), `t_T = 4.2896` (15 df, 31 lags). All five equal the stake's digits. `182,016 = 12 x (7,600 + 7,568)` and both inner sums (`sum (254 - p)`, `sum (253 - p)` over `p = 1..32`) check by hand. `713 = 23 x 31`, `372 = 12 x 31`. The PERM chance `3 x 32^2 / 140^4 = 8.0e-6` and `15!!/12^16 = 1.1e-11` check; `713 x 8.0e-6 + 23 x 1.1e-11 = 0.0057` and `372 x 8.0e-6 = 0.0030`. The bars are fixed in the text and none moved toward a seen value.
- **Seeds.** The ASCII seeds of the draws (`KEYPERM1`, `KEYTWST1`, `KEYSIGM1`, `KEYCARR1`, `KEYHAAR1` and the rest) hex-decode to the values the stake prints.
- **Cost (feasibility H1 to H13, row 41 of the mend).** Not answered. The row says "fixed in section 10: at most 9.8e13 under 1.0e14". The sum of the four terms is right (`8.44e13 + 8.2e12 + 2.3e12 + 2.8e12 = 9.77e13`). The unit `P = 7.99e7` is wrong against the sheet's own inversion. See hole 1.
- **Gates and plants.** Each gate G0 to G17 has a plant row and a red outcome in the text. The P8 landing (`-7.79 x sqrt(4000) = -492.7`) and the P9 value `2 sin 24 deg = 0.8135` check. `e_min = sin^2(0.1) = 0.009967` checks.
- **The 15-step plant.** A rotation of 24 degrees in every plane has `R^15 = I`, so P10b is a true period-15 key; the comb statistic at `p = 15` and `p = 30` is zero by arithmetic and at every other `p` in 1..33 it is far from zero except at `p = 5, 10, 20, 25` where `cos(24p) = cos(48p)` also makes the trace gap vanish. The plant's design is sound because the stake reads the comb on the key, not on the trace gap alone. This is my own check, not a quantity the stake states.
- **Not checked row by row.** I did not re-derive every one of the 53 rows against its section. I sampled all rows that name a bar, a count, a floor, the cost, the disk or a gate; the rows about wording, ordering of sections and seen-before text were read, not recomputed.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No bar moved. The five bars recompute to the same digits as the draft-1 review quotes, and they come from counts of tests fixed before the run, not from a seen value. No rule was weakened: SCHEDULE keeps its bracket form, the floor `a_w` keeps its ladder `{16, 4, 1, 1/4, 1/16}`, and CHAIN keeps `e_min`. The mend opened three new places.

1. The cost unit the mend added (`P = 7.99e7`) is the new hole; it is wrong (hole 1).
2. CHAIN's expected answer under the null is VOID, and K5 does not list CHAIN, so a VOID CHAIN ends no kill (hole 4).
3. The mend moved the floor from "stated" to "printed per write", which is sound, but the floor is read on additive carriers only; the model's own noise is not in it (hole 5).

## (3) The question, and the sheet

**The question.** Does Plato's Key on GoldWorm v6 have the 15-step period that mirrors the holon walk's beat (five steps a frame, three frames a beat; `StraightLine.step2_three_frames_one_beat`), and would the stake find it and refuse a false one. The stake can answer yes: the plant P10b is a real 15-period key and the comb and SCHEDULE rules read it. It can refuse a false one: PERM reads the shuffled order, the DS control (dense layout, all weights drawn) reads ARCHITECTURE-15, and MIRROR-15 is limited in text to spectra and pairwise distances. A false PERIOD-15 that survives is a DS that also reads 15 with PERM also 15; the stake names that as ARCHITECTURE-15 and does not call it a beat. The one beat the read cannot see is a period carried in the model's noise and not in its key; the floor ladder does not cover that (hole 5).

**The sheet.** Can a blind author compute every G15 quantity exactly: the sheet defines the arithmetic (SplitMix64, Gaussian stream, permutation), the inputs and file layouts, the fits (quarter, group, full-from-groups, twins, carrier), INV and scaled Newton with the exit, Kabsch for `det = -1`, the Householder and QL eigenphases, the statistics of its sections 7 to 9, the Haar draws, the output fields and the commands. Each step names its order of summation. I found one place where a quantity is not fixed: the sheet's Newton loop ends "with step 19 without exit: throw", and the stake counts 9 inversions in its cost. The sheet allows 20 (hole 1). Nothing else I traced was left to the author's choice.

**Leaks.** The sheet holds no bar, no expected value, no answer word and no named lag. A search for `15`, `period`, `beat`, `mirror`, `goldworm`, `plato`, `expected` returns only the SplitMix constant `0x9E3779B97F4A7C15` and the groups `g = 0..15`. The comparator shift, `Zu`, `Zd`, `F` and `--len` are command-line parameters the operator supplies. The sheet does state the form of the rule under test (`unequal`, `dip`, `repeat`, the share `S(p)`, the antisymmetric share `e_t`, the clip to `[0, 1/2]`). PROCESS section 5 rule 2 says the sheet "does not state the rule under test"; here it states the statistics the rule reads, not the rule's thresholds or its outcomes (hole 6). The ranges `p = 2..33` and `k = 2..32` appear in the sheet; they bound the lag set and do not single out 15.

## (4) The audit

- `python3 -B Audit/prereg_audit.py conformance/omega/KEY_BEAT1_STAKE.md`: **ADMITTED**. It prints a note that 78 of the 110 registered misfits have no contact keyword in this stake; the verdict is ADMITTED.
- `python3 -B Audit/prereview_check.py conformance/omega/KEY_BEAT1_STAKE.md`: **PASSED** ("its own arithmetic is consistent; this is not a review"). Notes: the branch blocks enumerate 4, 4, 96, 8, 240, 16 and 96 outcomes over 2, 2, 5, 3, 6, 4 and 5 readings; three numbers with a unit (1.83 GB, 7.3 GB, 15 GB) stand outside a numbers block and are refused only under `--strict-numbers`.

The check passes the cost line because it sums the four terms; it does not recount `P`. Hole 1 is invisible to both tools.

## Holes, in order of weight

### 1. The polar-factor unit is 7.99e7; the sheet's inversion makes it 1.11e8, and the plan goes over the cap (BLOCKS)

Where: section 10, "Work, counted" (lines 791 to 798), the stake block line 82, mend row 41 and the misfit row M-CHEAPER-THAN-ITS-PRICE.
What: the stake prices an inversion at `D^3 = 7,077,888` and 9 inversions at `9 D^3`. The sheet's `INV` (section 5.1) is Gauss-Jordan on a `D x 2D` augmented matrix: for each column `c`, `D - 1` rows each update `2D - 1 - c` entries. That is `191 x 55,200 = 10,543,200` multiply-adds, `1.49 D^3`, an inversion. Nine inversions cost `9.49e7`, and with the stake's own `4.42e6` and `1.18e7` the polar factor costs `P = 1.11e8`, not `7.99e7`. At 667,734 polar factors the base `8.44e13` becomes `8.44e13 + 667,734 x (1.111e8 - 8.0e7) = 1.05e14`; with the three added terms (`1.33e13`) the plan is **1.18e14, over the cap 1.0e14**. The stake's own bound ("stays under it for `P <= 8.7e7`") fails at the sheet's `P`. The stake counts 9 inversions; the sheet allows up to 20 before it throws, so the worst key costs more again. The Kabsch term is also off: `667,734 x 3.7e6 = 2.47e12`, the stake says `2.8e12`.
Fix: count the inversion as `1.49 D^3 = 1.05e7` (or change the sheet to a `D^3` algorithm), restate `P`, the total and the bound, and either cut the plan below 1.0e14 (fewer rungs, stride on SCHEDULE's keys) or raise the cap by a ruling before the freeze. State the inversion cap per key (9 typical, 20 worst) and what the total is at 20.

### 2. The P count and the cost parts are stated two ways (does not block, wording)

Where: line 792 (`7.99e7`) against lines 796 and 797 (`8.0e7`, `8.37e7`); Kabsch `2.8e12` against `3.7e6` a key.
What: one quantity at two values; the second is a rounding and the third does not follow from the key count.
Fix: one value and its derivation, printed by the run as the stake already requires of each part's counts. Folds into hole 1.

### 3. G15 is exact on one Node binary's math functions (does not block)

Where: the sheet's Gaussian stream (`Math.log`, `Math.cos`, `Math.sin`) and G15's "bit for bit".
What: `Math.cos`, `Math.log` and `Math.sin` are engine-dependent in the last bit. Two authors on one Node binary agree; on two binaries they can differ and G15 goes red for a reason that is not the sheet.
Fix: state the binary's version in the stake and in the sheet's log, and say G15 is run on one binary.

### 4. CHAIN's expected answer is VOID and no kill covers a VOID (does not block)

Where: section 6 CHAIN, section 11 K1 to K5.
What: under the null CHAIN is expected VOID, so the joint is unmeasured. K5 does not list CHAIN; a VOID with no kill leaves JOINT undecided with no stated end.
Fix: name the outcome of JOINT when CHAIN is VOID, in one line, in section 6.

### 5. The floor `a_w` is read on additive carriers; the model's own noise is outside it (does not block)

Where: section 5 (carriers of record) and the BLIND outcome.
What: a beat the key cannot see (a period in the noise, not in the fitted map) is called BLIND only at the carrier amplitudes of the ladder; the floor says how small a carried beat can be, not whether the model's own residual carries one.
Fix: say in section 16 that BLIND reads the key, not the residual, and that a residual beat is a run owed; the stake already lists it elsewhere as not claimed, so one sentence at BLIND.

### 6. The sheet states the statistics of the rule under test (does not block, wording)

Where: sheet sections 7 and 8, against PROCESS section 5 rule 2.
What: a blind author needs the definitions to compute G15; the rule 2 text says the sheet does not state the rule under test. Bars, outcomes and the answer words are absent; the statistics are present.
Fix: put in the stake's section 18 one line: "the sheet defines the quantities the rules read, not the rules, the bars or the answer words", and keep the sheet as it is.

### 7. The audit tools do not recount `P` (does not block)

Where: `Audit/prereview_check.py`.
What: it sums parts and passes a unit it does not recompute; hole 1 stood through both tools.
Fix: a line in the stake's section 10 naming the unit's source (the sheet's loop) so the next reader recounts it.

## What is missing

- A statement of the cost when the Newton loop runs its 20 inversions, and of how many keys the plan expects to take more than 9.
- The cost of G17's conjugation checks and of the blind author's G15 runs; neither is in the total.
- JOINT's answer when CHAIN is VOID (hole 4).
- The binary and its version for G15 (hole 3).
- A line saying BLIND reads the key and not the residual (hole 5).

## Verdict

**fix first.** The bars, the counts, the seeds, the plants and the sheet's reach hold; the mend moved no bar toward the seen and weakened no rule. One hole blocks: the polar-factor cost is counted at `9 D^3` where the sheet's inversion costs `1.49 D^3`, and at the sheet's price the plan is 1.18e14 against the cap 1.0e14 (hole 1). Six more do not block (holes 2 to 7). Total: 7 holes, 1 blocks. Fix hole 1 in one pass, rerun both audit tools, and the stake is ready to freeze.
