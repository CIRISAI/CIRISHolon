KEY-BEAT-1, independent read of mend 2 (draft 3), a reader on model family sonnet

Read in full: `conformance/omega/KEY_BEAT1_STAKE.md` (draft 3, commit `7d2bdebe0`, 1,325 lines, section 20's "Mend 1" and "Mend 2" tables included), `conformance/omega/KEY_BEAT1_SHEET.md` (549 lines), `READ_OF_MEND_1_A.md`, `READ_OF_MEND_1_B.md`, draft 2 (`git show 7391eb4ec:conformance/omega/KEY_BEAT1_STAKE.md`, read through the draft 2 to draft 3 diff), `PROCESS.md` section 4 and `conformance/gravity/MISFITS.md` (M-CHEAPER-THAN-ITS-PRICE, M-FLOOR-UNSTAKED, M-BAR-FROM-THE-READ). The four `REVIEW_*_D1.md` and `SESSION_NOTE_D1.md` were opened where a mend row cites them. Emphasis of this read: the cost. Every check below ran as inline `python3 -c` on the stake's own counts and the sheet's own routes. No model weight was touched, no key fitted, nothing timed, no file outside this worktree and the `wt-gw-infer` format model opened.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/KEY_BEAT1_STAKE.md` prints `ADMITTED KEY_BEAT1_STAKE.md` (with its standing note that 78 of 110 misfits have no contact keyword). `python3 -B Audit/prereview_check.py conformance/omega/KEY_BEAT1_STAKE.md` passes; its notes report that its branch outcome spaces are the draft's own declaration (unchecked against the prose) and that 4 numbers with a unit sit outside a numbers block (8.3 %, 1.83 GB, 7.3 GB, 15 GB; refused only under `--strict-numbers`). Neither tool recounts the cost; the stake says so (section 10). A search for the hedge words of `CLAUDE.md` finds "toy" and "may" once, both inside the research lead's verbatim question quoted in "WHY THIS WORK"; none elsewhere. No "we", "us", "our".

## (1) Is every hole of both mend-1 reads answered in the text itself

Each of the 30 rows of the Mend 2 table was opened at the section it cites. A has 7 holes and 5 missing items (rows 1 to 12), B has 14 holes and 4 missing items (rows 13 to 30): every item has a row.

Answered in the text, and the arithmetic holds:

- Row 1 (A1, polar unit): section 7 and the sheet 5.1 now invert in place. Recounted from the sheet's steps: inversion `D^3 + D = 7,078,080`; a Newton step `+ 5 D^2` = 7,262,400; first-step extras 4,520,448; final step 7,114,944; checks 11,980,864; Kabsch 3,854,592; `P = 92,832,448` reproduces. `P + PHI = 98,539,900`; `620,089 x 98,539,900 = 6.1104e13` reproduces; the 11-inversion case reproduces at 9.976e13 (the row says 9.97e13) and the 9-inversion case at 9.07e13.
- Row 2, 3, 4, 5, 6, 7, 9, 10, 11, 12: in sections 10, 8 (G0, G15), 1, 11 (K5), 6, 18, as the rows say. The sheet carries no bar, answer word or rule (section 3 below).
- Rows 13 to 26: POSITION's taper and smoothed-spectrum null (section 6 and sheet 10.1), the shaped carrier family (G12), the per-row consequences (section 11), `Kg = 14` with 3,241 pairs (recounted: sum over k of `239 - k` = 3,241), RETURN's `def(k)` and `def_w(k)`, UNFLOORED, the printed "CONFOUNDED(15) at:", HD, and the bars as formulas in `t_0`. Recounted: `U = 7,600`, `Dp = 7,568`, `z_S = 5.30958`, `z_C = 4.49538` for 2,880 tests.
- Row 21 (forward passes 3.49e13): `6.29e12 + 3.51e12 + 1.242e13 + 1.242e13 + 6.66e10 + 1.47e11 + 6.7e9 = 3.486e13`. The per-byte unit 2,999,424 matches a count of the dense step (six blocks of qkv, proj, fc, fproj, plus attention at mean length and the tied head: 2,998,272, 1,152 apart).
- Rows 27 to 30: section 10 disk paragraph, G12, G13, section 6.

Not answered in the text: row 8's request for "how many keys the plan expects to take more than 9" is answered by a print, not an expectation (hole 8). Row 1's "620,089 derived" and row 8's "9.52e13" are stated and cannot be rebuilt from the text (holes 3 and 4). Row 19's drift fix opens a new hole (hole 2).

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No bar moved toward a seen number: nothing of v6 was seen, and every bar is a formula in `t_0` with its count. Two points:

- **Weakened (hole 2).** Mend 2 row 19 detrends both the test series `a_t` and the comparator `b_t` of `V_w(5)` and the shape series of `V^g_w(5)` by a running median over 15 positions. A running median over a window that holds a whole period removes the series' own level. A write whose lag-5 spectra differ from its lag-15 spectra by a steady amount at every `t` reads `V_w(5) = 0` after the detrend (checked: a constant `a_t = c` returns 0 at every position; a series at `c` on 10 of every 15 positions and `6c` on the other 5 keeps only the 5 spikes, 79 of 239 positions above 0), and that write reads MIRROR-15 with its frames' spectra unequal. G12's cases do not include it: SYN-MOVED has a periodic pattern, SYN-MOVED-DRIFT and SYN-TWIST-DRIFT a drift, and the printed ratios are for those.
- **New hole (hole 1).** CHAIN's break condition carries `tau_E` and the text does not define it.

The remaining mend changes (the in-place inversion, the limit of 10, the ladder {16, 4, 1}, the reduced program for S32 and V6Q32Z, the shaped family) cut cost and add controls; none moves a criterion toward MIRROR-15 or toward NO-BEAT except hole 2.

## (3) The question and the sheet

The stake asks the lead's question (does Plato's Key fitted within the model have the beat's fifteen-step period; "toy model" read as GoldWorm v6; Qwen and the training run staked later as KEY-BEAT-2 and KEY-BEAT-3). The reading is put to the lead line by line in section 17.

Blindness of the sheet, by search: no model name, no repository name, no dataset name, no "beat", "period", "mirror", "fifteen", "15" as a lag or shift, no expected value, no answer word, no bar for a result. The constants are routes' own (`C_UNSCALE`, `C_EXIT`, `C_KAPPA`, MAD 1.4826, the clip of `rho`). `Zu`, `Zd`, `F`, the shifts, the comparator, `Kg`, `--len`, `--dwin` are parameters the operator passes. The ranges 1 to 33 and "`2c <= 33`" show the lag ceiling and that a comparator shift exists; they name no lag of interest. The 3 x 3 block format of `kind = 0` schedule files shows that carriers are made of axis blocks of three; it gives no value. The Kabsch name appears once, in `kabsch_lambda`. No hole here.

Does the sheet let a blind author compute every G15 quantity exactly? Checked, section by section against G15's list (keys, `det`, `kappa_est`, `e_R`, refusals and causes, traces and weighted traces, sorted phases, `m`, `d`, `e_t`, units, counts, shares): the fits and the full-from-groups sum (4.2), twins and their maps (4.3, equal to the stake's maps at `N = 4,096`), the carriers and the shaped placement (4.4, equal to G12's text), the route (5, step for step the stake's section 7), the Householder and QL routes (6.1, 6.2), the statistics (7), the chain (8), pooled keys (9), tables (10), Haar (11). Counted: the unit of section 8 reads `3 x (256 - L - tlo)` = 720 differences at `L = 15`, `tlo = 1`; the spectral and shape ranges (`t_0..239`, `t_0..224`, `t_0..239-k`) equal the stake's. One quantity G15 needs is not computable from the sheet and not computable from the stake: `tau_E` (hole 1). Everything else in G15's list is.

## Cost, recounted

Per-key route, from the sheet's steps (multiply-add or division counts one): the stake's 92,832,448 holds. Counted strictly, an operation to an entry per step is: update 3 (`mu * X`, `Xi / mu` joined by the add, the `0.5` factor), the change `ch` 2 (a difference, then a multiply-add), the norm `nn` 1: `6 D^2`, where the stake writes `5 D^2`; the final step `0.5 * (X + Xi^T)` is 2 per entry, the stake writes `D^2`. Per key that is `9 D^2 + D^2 = 368,640` more (`P` = 93,201,088). The Householder reduction counted from the sheet's 6.1 is 4,792,381 with the inner update `a - (f e + g a)` at 2 operations, 5,971,997 at 3; the stake's `PHI` carries 4,792,560 for it. Strict counting adds up to 1.55e6 a key, 9.6e11 over 620,089 keys (1.0 % of the cap).

Keys, V6D and DS each (per set): SCHEDULE 12,192 (12 x 4 x 254), CHAIN lag-15 11,520 (12 x 4 x 240), RETURN 6,732 (12 x 33 x 17), DEPTH 187, shaped floors 146,304 (4 x 3 x 12,192), isotropic floors 73,152 (2 x 3 x 12,192), twins 1,536 (12 x 32 x 4): **251,623**. S32 and V6Q32Z each: 3,048 + 2,880 + 1,683 + 187 = **7,798**. These four reproduce. The sets total 518,842; the stake's 620,089 leaves 101,247 for G9, G10, G12, G13, G15, G17, run 0 and CHAIN's carrier gate (a gate worth up to 23,712 keys a set if every write reads MIRROR-15). My count of those parts is 70,000 to 105,000 depending on the carrier gate. The text does not list them (hole 4).

Rebuild of V6D's row (multiply-adds, e13): keys `24.79` + combs (391 x 228,925,440) `0.09` + chains (11,520 x 14 D^3) `1.14` + cross sums of the fits `3.38` (SCHEDULE, CHAIN, RETURN at 32 positions x 4,096 pairs a lag, DEPTH, twins, floors' `Y_t`) + carriers' cross terms `0.38` (12 D^2 a key and carrier; SYN-TWIST's `4 D^3`) + the `m` statistics `1.27` = **3.11e13**; the scatter `Sigma` of the pooled keys, which RETURN's `def_w` and DEPTH read, adds `0.20` = **3.30e13**; the carrier gate at 12 mirror writes adds up to `0.23` = 3.53e13. The stake's 3.52e13 matches the last figure. S32's row by the same rule: 1.86e12 without `Sigma`, 2.40e12 with it; the stake writes 1.95e12. G15, G13, G17 and G12: the order of magnitude agrees (G17 at 3 writes, original and turned copy, is about 2e12); the run-0 row reproduces at about 7e11 (8,000 Haar draws at about 6.1e7 each, 4 x 3,100 surrogate tables, 100 keys).

Total of the table's cells: `70.4 + 3.9 + 8.15 + 5.77 + 4.25 + 2.07 + 0.719` (e12) = **9.5259e13**, not "at most 9.52e13". The numbers block gives 9.52298e13 from the same cells; the 3-digit cells do not sum to it. Margin to the cap by the cells: 4.7 %. With S32's `Sigma` (+0.9e12) and strict counting (+0.96e12) the total is about 9.71e13, 2.9 % under. A twelfth inversion on every key is not the stake's "11 inversions, 9.97e13, and no more": at 11 inversions the total is 9.98e13 by the cells and about 1.016e14 strictly. The limit of 10 holds in every count; the sentence about 11 does not.

Forward passes, 3.49e13 apart: the full campaign is 1.30e14. The stake states the 1.0e14 cap for the analysis only and says so in the cost line.

Memory, recounted: the worker's list (2,032 sums and keys, 1,020 `Y_t`, 1,016 rung keys, 960 chain sums, 528 + 528 RETURN sums, 128 twin sums) is 6,212 matrices of 294,912 bytes = 1.832 GB; four workers 7.33 GB. Reproduces. Disk, recounted: 12 x 805,306,368 = 9,663,676,416; with the plant copy 10,468,982,784; free after it 44,965,023,744; thirteen synthetic sets 10,468,982,784 and 44,965,023,744 free. Reproduces. Other figures: 2,757,504 f32 values (two tables 98,304, 384 for `ln_f`, six blocks of 443,136 with their norm biases); `0xCF0000 = 207 x 65,536`; the 53 tensors' byte count 11,231,288 = 8 + 4,656 + 4 x (2,757,504 + 49,152). All hold.

## Holes, in order of weight

### 1. `tau_E` has no formula (BLOCKS: a bar of CHAIN)

Where: section 6, rule CHAIN, "Read and break" (lines 538 to 541): "`tau_E` is `e_t`'s tolerance from the keys' a posteriori bounds `e_R` (section 7) carried through 15 products." Section 7 defines `e_R` per key and gives no rule for carrying it. The block `S-CHAIN` and the stake block cite `tau_E` too.

What fails: a BREAK is `e_t > z_C u_w + tau_E` and `e_t > e_min`. The first clause has one term nobody can compute from the text, so two readers (the instrument and the operator applying words to the blind author's numbers, G15) get different `B_w`. G15 says "those words equal its own, EXACT". The sheet gives `e_R` and `e_t`, so a blind author's numbers reach the operator, and the operator has no formula for `tau_E`. A bar with no formula is M-BAR-FROM-THE-READ. G12's HOLDS and BREAKS cases (`c` = 1, 0.98, 0.9, 0.8) read it, so the gates depend on it too.

Fix: write `tau_E` as a formula in `e_R` of the 15 composed keys and of `M`'s polar factor, in section 7 (for example the first-order sum of the 15 keys' `e_R` and the lag-15 key's `e_R` carried through `||asym(.)||_F^2 / ||.||_F^2`, stated with its derivation), print its value per position beside `e_t`, and add its quantity to the sheet's section 8 print so G15 compares it in bits. Rerun G12's CHAIN cases with it stated.

### 2. Mend 2's detrend erases a steady lag-5 spectral difference (BLOCKS: weakens MIRROR-15)

Where: section 6, SCHEDULE, "Spectra" and "Shape" (lines 475 to 495); the sheet's `DT` (section 7, "Running median"); mend 2 row 19.

What fails: `DT(y) = y - runmedian_15(y)`. For a series at a steady level the running median is that level, so the series is zero after the detrend. `V_w(5)` counts the detrended `a_t = eps_t(5) - eps_t(15)` above `2 E_w`; a write whose frames' spectra differ by a steady amount at every position (a frame-to-frame ramp of angles with a steady step is such a write) has `V_w(5) = 0`, `V^g_w(5)` likewise on the distances, `P_w = 15`, and so reads MIRROR-15 with the conjunct "`R_t` and `R_(t+5)` have equal spectra" false. The stake's own G12 sets (BEAT, SYN-MOVED, SYN-MOVED-DRIFT, SYN-TWIST, SYN-TWIST-DRIFT, SYN-BEAT-DRIFT) show none of this: each moves a pattern with `t mod 15`, which survives a median over one period. Checked: constant 0.01 gives max 0.0 after the detrend; 10 positions at 0.01 and 5 at 0.06 per 15 keep 79 of 239 above 0 with max 0.05; a ramp from 0.01 to 0.02 across the period keeps a peak of 0.0047 from a raw 0.0193.

Fix: keep the detrend for the drift it was made for and add two things. (a) The removed level is read: print the median `mi` of the raw `a_t` per write and require it at most `E_w` (the comparator's own detrended-and-raw maximum) for MIRROR-15; above it the write reads PERIOD-15 with the level named. (b) G12 gains SYN-OFFSET: BEAT's keys with each frame's angles scaled by a steady factor, which must read PERIOD-15 and not MIRROR-15, with its plant. Both change a deciding quantity, so the next read checks them.

### 3. The cost lines state 9.52e13 where the cells sum to 9.526e13, and the 11-inversion sentence fails on a strict count (does not block)

Where: stake block `cost:` (line 85), section 10 "Total" paragraph (lines 898 to 901), the numbers block's `9.52e13` and `100,525,291`, mend 2 rows 1, 8, 20.

What fails: see "Cost, recounted". The cells sum to 9.5259e13 (cap margin 4.7 %), the numbers block derives 9.52298e13 from the same cells, and the text prints "at most 9.52e13". The strict per-key count (`6 D^2` a step, `2 D^2` in the final step, Householder at 3 for the inner update) adds 1.55e6 a key, so "one more inversion and no more" does not hold. The limit of 10 holds under every count here (9.5259e13 to 9.71e13).

Fix (wording and arithmetic): state the total as the sum of the cells (9.53e13), state the multiply-add convention in one line (a multiply-add, a division, a sum term, a difference each one), recount `P`, `PHI` and the step under it (`P = 93,201,088`, `PHI = 6.9e6` at 3 per inner update), restate the guard from the recounted total, and delete "11 inversions, 9.97e13, and no more" or restate it from the recount.

### 4. The 620,089 polar factors and the fits are not itemised (does not block)

Where: section 10 table and its "Total" paragraph.

What fails: four parts reproduce (251,623 a set for V6D and DS, 7,798 for each control); 101,247 keys are named only as "G12, G13, G15, G17, run 0". The fits (`1,024` windows x `D^2` a position and quarter; RETURN's `32 x 4,096` pairs a lag and write), the `Sigma` of pooled keys, the carriers' cross terms and the `m` statistics are in the row figures and in no formula; S32's 1.95e12 reads 1.86e12 without `Sigma` and 2.40e12 with it, V6D's 3.52e13 reads 3.30e13 with it and 3.11e13 without. The cap margin of 4.7 % is smaller than the sum of the unstated pieces (4.5e11 for S32's pair, 1.96e12 for each of V6D and DS if `Sigma` is not in the row). The text says every part prints its own counts and stops on a difference; a part that exceeds the budget stops the run after it has spent it.

Fix: add a table of per-part keys and per-key terms (keys, polar and phases, combs, chains, fit sums, `Sigma`, cross terms, `m` statistics), with the gates' 101,247 split by gate, and state whether `Sigma` is counted. Each part's printed counts then compare with a stated figure, term by term.

### 5. Memory leaves out the carriers' a-free terms and the order the carriers are read in (does not block)

Where: section 10 "Memory" (lines 918 to 921); the sheet 4.4; section 8 G12 ("formed once per key and carrier", "one rung's 1,016 keys").

What fails: the 1.83 GB list holds no matrix for the two a-free terms (`P1 + P2`, `P3`) of a carrier's 1,016 position keys: 2,032 matrices, 0.60 GB, so 2.43 GB a worker and 9.73 GB for four workers (under 12 GB). If the six carriers' terms are held at once the worker needs 5.43 GB and four workers 21.7 GB, over the machine. SYN-TWIST's dense `B_t` (255 matrices, 75 MB) is not listed either.

Fix (wording): state that one carrier's terms are held at a time and add its 2,032 matrices to the list (2.43 GB, 9.7 GB for four).

### 6. Disk leaves out the JSON lines and the build directories (does not block)

Where: section 10 "Disk" (lines 923 to 932).

What fails: 44.9e9 free is counted from the state files and the plant copy only. The sheet's output (section 12) writes every number as a decimal and a hex object, about 40 bytes a number; a key line with its 192 phases is about 8 KB, so V6D's 245,000 position-type keys are about 2 GB of lines a set, the four sets and the gates about 6 GB (estimate from the sheet's format, not a measure), and `cargo install wasm-tools` and the referee's target directory are Gigabytes. The floor of 30 GB is held by the probe, so the run stops safely, but "44.9e9 stays free" is not the peak.

Fix (wording): add the lines' size to the paragraph from the sheet's format and name where lines and builds go and when they are deleted.

### 7. G17's scope is stated two ways (does not block, wording)

Where: section 10 table row G17 ("the five writes turned") against section 8 G17 ("writes 1, 6 and 12").

What fails: a count of 2.07e12 reproduces for three writes (original and turned copy); "five" matches no scope in the text.

Fix: "three writes (1, 6 and 12)".

### 8. The count of keys over 9 inversions is not an expectation, and 2^40 to 2^44 is unmeasured (does not block)

Where: section 7 "The limit", mend 2 row 8.

What fails: measured counts stop at condition number 2^40 (9 inversions); the refusal sits at `kappa_est > 2^44`. A key between the two has no measured inversion count, and one that needs an 11th is refused, cause `newton`, which turns its write UNRESOLVED on every rule that reads it. The mend answers with a printed count after the run. Row 8's request was for an expectation before it.

Fix: measure the inversion count at `2^41`, `2^42`, `2^43` on a synthetic key at `D = 192` and print them in section 7; state that a write with a `newton` refusal is UNRESOLVED and what the lead does then (an amendment committed alone, as section 11 says for HU).

## What is missing

- `tau_E` as a formula, in the stake and as a printed quantity in the sheet (hole 1).
- A G12 case with a steady lag-5 spectral offset, and the printed level of the removed median (hole 2).
- A per-part table of keys and terms that rebuilds 620,089, the fits and the table cells' sum (holes 3, 4).
- The carriers' a-free terms in the memory list, the lines in the disk paragraph (holes 5, 6).

## Verdict

fix first. 8 holes, 2 block (hole 1: a bar of CHAIN with no formula; hole 2: the detrend weakens MIRROR-15). The 30 rows of mend 2 are answered in the text; no bar moved toward a seen number; the sheet is blind and lets a blind author compute every G15 quantity but one (`tau_E`); the audit admits the draft. The cost holds: `P = 92,832,448` reproduces, the four sets' key counts reproduce, V6D's row rebuilds to 3.30e13 plus its carrier gate against the stake's 3.52e13, the limit of 10 inversions stays under the cap by 4.7 % on the cells and 2.9 % on a strict count, memory (1.83 GB, 7.3 GB) and disk (10.47e9 written, 44.97e9 free) reproduce in their own terms. After holes 1 and 2 are applied and read once more, holes 3 to 8 are wording and arithmetic and the text can be frozen with a status-lines-only commit.
