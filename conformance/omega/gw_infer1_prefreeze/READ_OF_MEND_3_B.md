GW-INFER-1, independent read of mend 3 (draft 4), a reader on model family opus

Written 2026-12-21. Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 4, commit `3ff880a34`, 1,405 lines;
the working tree equals that commit for this file), `conformance/omega/GW_INFER1_SHEET.md` (311 lines, unchanged since
draft 3: `git diff 2c5a9a9ed 3ff880a34` touches the stake only), and every file in
`conformance/omega/gw_infer1_prefreeze/`, with the two reads of draft 3 (`READ_OF_MEND_2_A.md`, `READ_OF_MEND_2_B.md`)
opened hole by hole. Section 20's "Mend 3" table (rows M3-1 to M3-10 and its missing-items table) was opened row by row
against the text, and the whole diff `b792ca0cb..3ff880a34` of the stake was read. This reader had not seen the plan,
the reviews being written, or the mend being made. No engine was run, nothing was timed, no two outputs were compared,
no dataset was fetched, and no sealed record was opened. The only arithmetic made was on the stake's own cost lines.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md`, exit 0,
with its standing note that 78 of 110 registered misfits have no contact keyword. `Audit/prereview_check.py` passes,
exit 0 (its notes: the branch outcome spaces are the draft's own declaration; 32 numbers with a unit outside a numbers
block, reported, not refused). A search for the hedge words CLAUDE.md lists and for "we", "us", "our" finds only the
research lead's quoted words ("we can use") and "us" as microseconds in the appendix.

## (1) Is every hole answered in the text itself

Every row of mend 3, opened where it points:

- M3-1 (RT given its release build): answered. Section 3's RT row now follows the fork's Makefile `wasm` target whole
  (cargo `+simd128`, `wasm_api`; `wasm-bindgen` 0.2.105 `--target web --weak-refs`; `tools/optimize-wasm.sh` with
  `wasm-opt` 132 from npm `binaryen` 132.0.0), the optimised file is the arm by sha256 at the build, the unoptimised file
  is not timed (one G8 TRUE run on S32, deciding nothing), and a tool not fetched leaves RT NOT-READ, never the
  unoptimised file. G1's list, section 12 item 9 (both files), section 10's builds, section 14's M-BASELINE-STARVED row,
  row SN2 and the head's commit list carry it.
- M3-2 (plant passes and the tie): answered. Section 7 "What ties a plant pass to its work" gives each plant's record
  from `E` alone (P2-doubled 512 steps, `E` twice; P14 358, `E` then its steps 0 to 101; P10b 264, `E` then its steps 0
  to 7), the step count and the sha256 of those bytes, and ties a plant pass to that record only. The sheet needs no
  change: its void rule reads the instrument's `digest_ok` field (sheet section 9). G10a can now be green.
- M3-3 (rule 3's per-host precondition): answered for the precondition: section 6 now requires EQ-NEW-ALL-EQUAL and
  EQ-PAGE-ALL-EQUAL both for every cell of rule 3. The wording added opens hole 1 below.
- M3-4 (G9's process ids): answered. G9 (ii) compares process keys (id, start time in clock ticks, field 22) over the
  trials of the same part and session; P9b still convicts, since two contexts of one browser share the browser's key.
- M3-5 (rule 7's trial count): answered: 72 trials a cell in section 7, section 10's part H (4 x 72 x 4 s = 1,152 s,
  plus 8 plant trials, about 20 min) and the table of underived numbers.
- M3-6 (cost): answered. The parts sum as stated: 20 + 28 + 10 + 10 + 30 + 17 + 20 + 72 + 1 = 208 min and
  20 + 58 + 10 + 10 + 30 + 17 + 20 + 72 + 12 = 249 min a session; 60 + 3 x 208 + 8 = 692 min (11.5 h) and
  60 + 3 x 249 + 117 = 924 min (15.4 h). The stake block's cost line agrees.
- M3-7 ("read and sealed" not an answer): answered in the stake block's seal line and in rules 4 and 7, with the
  NOT-READ printed at once when its condition holds without a sealed time.
- M3-8 (groups KS's and COLD's `M`, `L`): answered: they stay in the seal, said in the stake block and rules 4 and 7;
  reader B's view is put to the lead (section 17). This keeps the seal at least as tight as before; it widens nothing.
- M3-9 (P7's quoted rates): answered: G7 states orders (`2e-3`, `3e-2`) with both checks named; the printed count
  decides.
- M3-10 (the seal's bank ref): answered: `refs/bank/<date>/kernel.gw.infer1/seal-s<n>`, outside the ref
  `tools/bank_worktrees.sh` writes for this branch.

Every missing item of both reads (the optimised RT build; the plant records; rule 3 with one host's precondition
failing; G9's scope and key) is answered by the row the table names, in the text.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No bar moved toward a seen number. No plant lost its sector. Rule 3's precondition was strengthened, the seal kept its
scope (and kept groups KS's and COLD's statistics inside it), the plant tie was defined where it was undefined, and RT
was given its release build. G9's comparison scope was narrowed from "every earlier trial" to the same part and session
(hole 3, a note). Two holes block: one opened by mend 3's wording, one in the text since draft 3 that no reader raised.

**Hole 1 (blocks). Rule 3's new clause "is never answered over one host's cells alone" contradicts the speed rules'
unread-cell rule.** Where: section 6, the speed rules' NOT-READ (lines 341 to 343: "rule 3: EQ-NEW-ALL-EQUAL and
EQ-PAGE-ALL-EQUAL both, for both hosts' cells, so that rule 3 is NOT-READ when either is not met and is never answered
over one host's cells alone"). By grammar the second conjunct is unconditional. Against it, the same section says a
cell is unread and listed when its part was voided twice by load, stopped by the hour bound, or a pass's digest voids it,
and the answers are taken "over the cells read". Reachable outcome: both equality rules ALL-EQUAL, both GATE groups
green, part A (rule 3's Node cells) void twice by a load above 4.0, part B read. The unread-cell rule answers rule 3
over the seven Chromium cells; the new clause forbids that answer, and no NOT-READ condition fires (cells were read), so
the operator decides, or rule 3 gets no answer (M-VERDICT-DROPS-A-STAKE). Section 17 shows the intent ("rule 3 is
NOT-READ when either half of its precondition is not met, rather than answered over one host's cells"). Fix, one
phrase in section 6: "... and is never answered over one host's cells alone on account of its precondition; a cell
unread for another reason (G8, a void, load, the hour bound) is listed and the rule is answered over the cells read",
or, if the lead wants rule 3 never answered over one host for any reason, a NOT-READ clause saying so. Either choice
fixes which answer fires, so it blocks.

**Hole 2 (blocks). Rule 7's equality precondition is scoped to S32Z in rule 7 and to every core in section 6.** Where:
section 6's speed-rule NOT-READ ("rules 4 to 7: EQ-PAGE-ALL-EQUAL, which holds K-S/C to K-S in bits on every core it is
timed on"; EQ-PAGE-ALL-EQUAL is rule 2's answer over every core and sequence) against rule 7's own list (line 396:
"EQ-PAGE not EQ-PAGE-ALL-EQUAL on S32Z"). Reachable outcome: EQ-PAGE-DIFFERS on one cell of S64 only, S32Z equal in
every session. Section 6 gives COLD-NOT-READ; rule 7's list, read with "on S32Z" scoping the comparison, reads rule 7
over its four cells. Two answers can fire on one outcome. The text stood in draft 3 (line 391 there) and neither read
of draft 3 raised it. Fix, one sentence: either rule 7's list reads "EQ-PAGE not EQ-PAGE-ALL-EQUAL" (section 6's
global precondition, matching rules 4 to 6), or section 6 says that rule 7's precondition is EQ-PAGE's comparisons on
S32Z only. Either choice changes a criterion as one of its readings has it, so it blocks.

**Hole 3 (does not block). G9's scope was narrowed without need.** Where: G9 (ii) ("every earlier trial of the same
part in the same session"). With the key (process id, start time), a reused id after a wrap no longer collides, so the
wrap risk reader B of draft 3 raised is answered by the key alone; the narrowing to one part adds nothing against the
wrap and drops a cross-part check that costs nothing. A browser process that survived from part B into part H is still
caught by part H's own fresh launches and by G9 (i)'s fetch log, so no cache fault escapes on the text as written. Left
as staked; a wider scope is the lead's.

**Hole 4 (does not block). Rule 7's gate list names fewer gates than section 6's shared NOT-READ names for rules 4 to
7.** Rule 7 lists G0, G1, G9, G10a, G10b, G11, G12; section 6 lists G0, G1, G2, G5, G10a, G10b, G11, G12. A red G2 or G5
makes EQ-NEW NOT-READ (rule 1's list), hence EQ-PAGE NOT-READ (rule 2's list), hence rule 7 NOT-READ by its
precondition under either reading of hole 2, so the answers agree. Wording: add G2 and G5 to rule 7's list.

**Hole 5 (does not block). Rule 7's warm-up.** Section 7 sets "3 passes of each instance, discarded" and then says rule
7 has "the same design over trials"; the 72 trials and part H's cost count no warm-up trial. A cold trial has no warm-up
by its definition. Wording: say rule 7 has no warm-up trials.

**Hole 6 (does not block). G7's runs are counted twice in the session cost.** Part E's 20 min includes "G7's 20 runs of
B-JS" and the session sum adds "G7 1 to 12" again. The estimate errs high by at most 12 min a session; the hour bound
governs every part. Wording.

## (3) The question, and the sheet

The stake still asks what the research lead asked: lane GW (`gw.wasm`, `kernel.wasm`) on 27 sets of weights, 23 new and
written by rule, three of them GoldWorm v6's skeleton with a drawn object, against RATCHET's trace engine (native, Node,
page), the Rust referee, RATCHET's in-browser page engine (the lead's "repo for evaluating another in browser option"),
ONNX Runtime Web and the lead's rten fork (now its release build), in Node and in a page, for bit equality inside one
class and for time, cold start and the weights' values as a time axis. The reading of the lead's words is listed for the
lead to overrule (section 17); the page engine's cells are kept and sealed, not dropped.

The sheet is unchanged in mend 3 and gives no value and no expected result: no engine under test, no cell list, no
registration, no rule's answer. Its section 9 defines only absent, void, medians, `ln_r`, `M`, `L`, `own_L` and the
plant pairs' `ln_r`; "separated", the three-session sign rule and the bound are not in it, so it states no rule under
test (`PROCESS.md` section 5 rule 2). Its void rule reads `digest_ok`, which M3-2's plant records now define on the
instrument's side; no sheet change is owed by mend 3.

## Missing

- Rule 3's answer when its precondition holds and one host's cells are all unread for another reason (hole 1).
- One scope for rule 7's equality precondition, shared by section 6 and rule 7 (hole 2).

## Verdict

fix first. Every hole and missing item of the two reads of draft 3 is answered in the text, no rule was weakened, no
bar moved toward a seen number, the sheet gives no values and states no rule under test, the stake asks the lead's
question, and the audit admits it. Two holes change which answer fires on a reachable outcome (hole 1, opened by mend
3's wording of rule 3; hole 2, in the text since draft 3), each a one-sentence fix. Holes 3 to 6 change no criterion.
