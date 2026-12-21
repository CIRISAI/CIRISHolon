GW-INFER-1, independent read of mend 2 (draft 3), a reader on model family sonnet

Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 3, 1,330 lines, section 20's "Mend 1" and "Mend 2" tables included), `conformance/omega/GW_INFER1_SHEET.md` (307 lines), `READ_OF_MEND_1_A.md`, `READ_OF_MEND_1_B.md`, `SESSION_NOTE_D2.md` as corrected by commit `b582fa788` (the worktree head, one commit after draft 3's `b792ca0cb`), and the four reviews of draft 1 as cited by the mend tables. Records opened where a point turned on one: `PROCESS.md` section 5 rules 1 and 2, the sheet's section 6 (EXP), `SESSION_NOTE_D2.md` S2 and S3. No engine was run on any weights, nothing was timed, no two engines' outputs were compared, no dataset was fetched. Two arithmetic checks were made on the stake's own definitions, off every staked logit and time: (a) the sheet's EXP Horner chain in Node on 1,000,000 uniform arguments in [-30, 5) with one ulp up in `C3`, `C2` and `C7` (scratch `mend2read/exp.mjs`: 1,937, 29,822 and 0 results change); (b) `npm view binaryen@132.0.0` answers (version 132.0.0, tarball at registry.npmjs.org), which is the existence check on the tool the session's corrected note names.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md` (with its standing note that 78 of 110 misfits have no contact keyword). `Audit/prereview_check.py` passes (its own arithmetic only; 32 numbers with a unit outside a numbers block are reported, not refused). A search of the stake for the hedge words CLAUDE.md lists ("may", "might", "suggests", "appears", "toy", "not yet", "indicative", "if correct") and for "we", "us", "our" finds none.

## (1) Is every hole answered in the text itself

Each row of the mend 2 table (rows 1 to 13, SN1 to SN3) and each "missing" item was opened at the section it names. Answered in the text, not only in the table:

- Row 1 (P7): G7 now plants one ulp of `C3` (`0x3E2AAAAB` to `0x3E2AAAAC`), states "nonzero in" as the count of EXP calls whose output bits change over S32/T1, printed before G7 reads it, with the fall-back to `C2` before G7 runs; the section 10 table lists it. My Node check agrees in order with the stake's claim: `C7` changes 0 results, `C3` about 1.9e-3, `C2` about 3.0e-2 of results (the stake quotes 2.6e-3 and 2.8e-2 on its own 4,000,000 draws; a different draw, same order; the printed count decides, so this changes nothing).
- Row 2 and the seal (A hole 2, B1): section 7 "The seal" points (1) to (4), the stake block, rules 4 and 7, sections 14 (M-RESERVE-BREACHED, M-VERDICT-DROPS-A-STAKE) and 18 all say the same thing: every time of rule 4's four cells and of rule 7's KS and R-W cells in every form goes only under `sealed/`, the pack prints only its sha256 and byte count, gates over sealed lines print EXACT or a count, the hour bound prints only a verdict for sealed arms, and a scoring command the run does not call computes exactly one answer on the lead's word. I looked for a remaining leak path: the raw timing files and both comparers' group outputs are covered; the open ORT and RT cells of group COLD hold the kernel's cold time in their real pairs but not the KS or R-W/C time, so the sealed composite (R-W over KS) needs a sealed cell; rule 3's open ratios are K-S/C over R-W/C on gated cores, and the KS time is the sealed factor. No leak found.
- Row 3 (the sheet states the rule under test): the sheet's section 9 now defines absent, void, medians, `ln r`, `M`, `L` and own bands only; it does not define "separated", the same-sign condition over sessions or the bound. The stake's section 9 says so, section 7 gives the instrument the rule, and G10b compares what both computers compute. Section 17 lists the choice. The text meets `PROCESS.md` section 5 rule 2.
- Row 4 (G8 clause (ii)): the triangle-inequality sentence is in G8 itself and the gate's content is stated as clause (i).
- Row 5 (G4(b) on an unequal pair): in G4(b) and in section 6; both comparers must refuse the pair, which counts as agreement; the rule prints DIFFERS from the refusal steps.
- Rows 6, 7, 9, 12, 13: in section 10 (hashing carried, 0.01 to 0.15 s a step), section 7 "The labels" and "Void, and its scope" (sheet section 9 matches), section 3 (`ks_write.mjs` and its plant flags), section 8 and section 19 (P2-doubled; no P10-null in the block), section 6 rules 4 to 7 ("holds K-S/C to K-S in bits").
- Row 8 (G10b's median rule against a warm second pass): kept as staked with the risk put to the lead in section 17; the per-core deviations are printed. I re-derived the chance: median of 12 exceeds the largest of 24 nulls only if the top 6 of the 36 values are all plant draws, `C(12,6)/C(36,6) = 924/1,947,792 = 4.74e-4`; the condition is necessary, so the figure is an upper bound.
- Row 10 (rule 7's tie) and row 11 (GATE/Chromium, P10c): in rule 7 (bit-class trials tied to step 0 of the S32Z/T2 equality file; KS, ORT, RT to their own one-byte TRUE run at its twice-run distance, bits equal at distance 0), in G8 (the one-byte run twice on S32Z), in G10 (two groups, `crossOriginIsolated` and a tick at or below 0.005 ms as an EXACT row, plant P10c), in section 6's NOT-READ lists and in section 10.
- SN1 and SN3: taken (the sheet asks no rule; the seal as above).
- Stake arithmetic recomputed and holding: 1,736 steps and 444,416 logits a core, 11,554,816 over 26 cores; HOT's 1,069 (5 x 131 + 200 + 214); 189 runs; 6/((M+1)(M+2)(M+3)) at M = 42, 36, 24, 6; the twelve parts of a session; the cost range.

Not answered in the text: the correction to the session's note (hole 1 below). The mend table's row SN2 answers the first version of the note; the note was corrected after draft 3 was committed and draft 3 does not carry the correction.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No rule was weakened. No bar was moved toward a seen number: every band is measured by rule, the seen figures set nothing, and the underived numbers are listed beside what they were set near. Expected answers are reasoned from the stake's own mechanism. The answers of each rule are ordered and exclusive, and each answer has a row in the prereview block that reaches it. The G8 plants, the G10 plants (P2-doubled, P14, P10b, P10c), P9 and P9b, P7 and P7b each name a sector and convict by an error in the thing they break. The checks of COLD's subnormal arithmetic (hq near `2^-64`, `zc * hq` near `2^-128`, `a` near half that, `a * yc` near `2^-131`, `c` and `e` near `2^-125`, `DOT(v, e)` near `2^-8`) hold, and the sheet's TANH of a subnormal is exactly `+0.0`, so GELU gives `0.5 a`, as the stake's chain has it.

One hole remains where a comparator is given less than its best (hole 1, blocks). Wording and choice points that change no criterion are holes 2 to 6.

## (3) Does the stake still ask what the research lead asked; does the sheet give no values and state no rule under test

The stake asks the lead's question: the kernel's lane GW (`gw.wasm`, `kernel.wasm`) on weights it was never pinned on (23 new cores, three of them a trained v6 skeleton with a drawn object, plus the values as a timing axis in rule 8), beside RATCHET's trace engine native and in Node and in a page, the Rust referee, RATCHET's page engine, ONNX Runtime Web and the lead's rten fork, in Node and in a browser page, for equality in bits within one class and for time, cold start and size beside the others. The reading of the lead's words is put to the lead in section 17 and each line can be overruled.

The sheet gives no result value, no expected answer, no cell list, no engine under test and no registration name; its seeds, constants (by bits) and the S2 text are inputs the blind author needs. It does not state the rule under test (hole-free on this point after row 3). Its function section agrees with SPEC_GOLDWORM on the points I checked (EXP, TANH, GELU, LN, CODE, one step, refusal, reset), and its 13-state definition is what G7's exchange protocol uses. Its must-not-open list names GoldWorm and kindscope so that the author knows what not to open; that list names no engine under test (kept in mend 1, row 44).

## Holes, in order of weight

### 1. The RT arm is given the unoptimised build while the optimised build is available (BLOCKS)

Where: stake section 3, the RT row (lines 200 to 202: "`wasm-opt` is not on this machine and is not installed for the run ... the arm is the `wasm-bindgen` output as written"); section 12 item 9 (lines 778 to 782, which lists only the unoptimised `rten_bg.wasm`, 3,783,915 bytes); mend 2 row SN2 (line 1121, which answers the first version of the session's note); section 10's cost; the header's commit list (it stops at the note `d2f423ac`, not `b582fa788`). The record: `SESSION_NOTE_D2.md` S2, corrected 2026-12-21T05:16Z in commit `b582fa788` after draft 3: npm `binaryen` 132.0.0 gives `wasm-opt version 132`; the fork's own `tools/optimize-wasm.sh` with it on the path (`--enable-simd --enable-reference-types -O2`, 40 s) turns `rten_bg.wasm` into a 2,961,226-byte file, sha256 `860c955d...1ae`; "the arm to stake is the optimised file: it is what the fork's own release target makes, and a compared arm is given its best (M-BASELINE-STARVED). Asked of the next mend." The registry answers for `binaryen@132.0.0` (checked here).

What: draft 3 stakes rten as built without its Makefile's last step, a file about 22 % smaller than the fork's release build, for the arm that stands in rules 6 and 7 and the cold cell of rule 7's size and time. That is a comparator given less than its best, the fault the stake's own M-BASELINE-STARVED row names, and the premise ("`wasm-opt` is not on this machine") is the part of the note the author withdrew. Made-up outcome: SPEED-RT-KERNEL-SLOWER (or a cold-start ranking in rule 7) is read against an arm that a user following the fork's own build would not run; the result is then contested as starved.

Fix (a change to an arm, so it blocks until applied and read): the RT row states that the Makefile's `wasm` target is followed whole: cargo (`+simd128`, `wasm_api`), `wasm-bindgen` 0.2.105 `--target web --weak-refs`, then `tools/optimize-wasm.sh` with `wasm-opt` version 132 from npm `binaryen` 132.0.0 (fetched into scratch, never into the repository); the optimised file is the arm, named by sha256 at the build (G1 lists both it and the unoptimised file, and the tool's version, digest of its tarball and the script's own command line); the unoptimised file is run once per cell beside it and reported, deciding nothing (or listed as not run); a tool that cannot be fetched leaves RT NOT-READ with the reason, as the row already says. Section 12 item 9 lists both files' sizes and digests as seen; row SN2 is rewritten to answer the corrected note; the header names `b582fa788`.

### 2. Rule 7's trial count disagrees with its own design (does not block)

Where: section 7 ("For rule 7 the same design over trials (12 of each instance, every trial its own browser)") against section 10's table ("48 trials a cell in rule 7 (12 of each instance)") and part H's cost ("4 cells x 48 trials ... about 15 min").

What: the design gives instance A 12 timed passes in the `real` block and 12 in the `nullA` block, and B likewise: 6 round-slots of 12 each is 72 timed trials a cell (84 passes with warm-up in the Node cells, which rule 7 has none of), not 48. Neither count changes a rule, an answer or a bar; the cost of part H rises from about 13 to about 19 minutes by the stake's own 4 s a trial, inside the hour. Fix (wording): state 72 and the part's recomputed cost, or state that A's and B's trials are shared across pairs, and say which.

### 3. Rule 3's Chromium cells do not take the kernel-to-referee equality, as rules 4 to 7 do not (does not block, a listed choice to extend)

Where: section 6, NOT-READ of the speed rules ("rules 3 and 8: EQ-NEW-ALL-EQUAL for the Node cells and EQ-PAGE-ALL-EQUAL for the Chromium cells"), section 17's last-but-one item.

What: a Chromium cell of rule 3 compares K-S/C against R-W/C, each held only to its Node twin by EQ-PAGE; whether K-S equals R-W on that core is rule 1's, which the Chromium cells do not require. The Node cells of rule 3 do require it. Section 17 puts the same question for rules 4 to 7 to the lead. Adding EQ-NEW to either changes a criterion, so it is not done here. Fix (wording): section 17's item names rule 3's Chromium cells with rules 4 to 7.

### 4. A sealed rule's one line and a red gate (does not block)

Where: rules 4 and 7 ("the results give rule 4 the one line 'SPEED-KS: read and sealed'"), against the answer list that begins with NOT-READ.

What: if a gate is red or a precondition fails, the rule was not read, and "read and sealed" would be false. The NOT-READ conditions of rules 4 and 7 depend on no sealed time (gates, precondition, load, hour bound). Fix (wording): say that a NOT-READ whose condition holds without a sealed line is printed at once with its reason, and "read and sealed" is the line for a rule that was read.

### 5. P7's quoted rates (does not block)

Where: G7, the parenthesis "10,555 of them, `2.6e-3`, and of `C2` 112,164, `2.8e-2`". My check on 1,000,000 draws of the same range gave `1.9e-3` and `3.0e-2`. The orders agree, the plant convicts, and the count printed before G7 decides. Fix (wording): none needed; if kept, say "of the order of `2e-3`".

### 6. Smaller points (do not block)

- The header of section 20 says an independent read of this mend comes next; this file is that read. After hole 1 is applied the same question (does the change touch any criterion) is asked once more of one reader, as `PROCESS.md` section 5 rule 1 asks for a read that says freeze on the text to be frozen.
- Section 14's M-RESERVE-BREACHED row and section 7 both name the commit paths; the pack's bank-ref name is not given. Fix (wording): name it (for example `refs/bank/<date>/kernel.gw.infer1/seal-s<n>`).

## What is missing

- The RT arm's optimised build named in section 3, section 12 item 9, row SN2, G1 and the header (hole 1).

## Verdict

fix first. One hole changes an arm (hole 1) and so blocks; it is a change of one row and the lists that name its bytes, and it moves no rule, answer, bar, gate or plant. Everything else in mend 2 stands as written: the 13 rows and 3 session-note rows are answered in the text, no rule was weakened, no bar moved toward a seen number, the seal holds in every form I could find, the sheet states no rule and gives no values, the stake still asks the lead's question, and the audit admits it. After hole 1 is applied, holes 2 to 6 are wording and can be applied in the same pass or left; the text can then be frozen with a status-lines-only commit.
