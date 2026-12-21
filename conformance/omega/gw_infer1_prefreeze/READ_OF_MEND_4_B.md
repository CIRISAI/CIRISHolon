GW-INFER-1, independent read of mend 4 (draft 5), a reader on model family opus

Written 2026-12-21. Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 5, commit `8f12a942c`, the working tree
equal to it for this file), its stake block, sections 1 to 20 with the four mend tables, and the whole diff
`028bb305f..8f12a942c` (the stake only; 62 lines in, 16 out); `conformance/omega/GW_INFER1_SHEET.md` (unchanged since
draft 3: its last commit is `b792ca0cb`); every file in `conformance/omega/gw_infer1_prefreeze/`, with the two reads of
draft 4 (`READ_OF_MEND_3_A.md`, `READ_OF_MEND_3_B.md`) opened hole by hole. Record opened where a point turned on one:
the fork's `tools/optimize-wasm.sh` in the Read step's scratch checkout at `753d1fdb` (wording only). This reader had not
seen the plan, the reviews being written, or the mend being made. No engine was run, nothing was timed, no two outputs
were compared, no dataset was fetched, no sealed record was opened.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md`, exit 0,
with its standing note that 78 of 110 registered misfits have no contact keyword. `Audit/prereview_check.py` passes,
exit 0 (notes only: branch outcome spaces are the draft's own declaration; 32 numbers with a unit outside a numbers
block, reported, not refused). A search of the stake and the sheet for the hedge words CLAUDE.md lists and for "we",
"us", "our" finds only the research lead's quoted words ("we can use") and "us" as microseconds in the appendix.

## (1) Is every hole answered in the text itself

Every row of mend 4, opened where it points:

- M4-1 (B hole 1, blocking: rule 3's "never answered over one host's cells alone"): answered in section 6. The clause now
  reads "never answered over one host's cells alone on account of its precondition; a cell unread for another reason
  (G8, a digest void, load, the hour bound, an arm that did not load) is listed and rule 3 is answered over the cells
  read, as every speed rule is". On B's outcome (both equality rules ALL-EQUAL, both GATE groups green, part A void twice
  by load, part B read) exactly one answer fires: rule 3 over the seven Chromium cells, the Node cells listed. The
  stricter course is put to the lead (section 17).
- M4-2 (B hole 2, blocking; A hole 4): answered in section 6 ("rules 4 to 7: EQ-PAGE-ALL-EQUAL, rule 2's answer over
  every core and sequence ... the same whole answer for rule 7, never its comparisons on S32Z alone") and in rule 7's
  COLD-NOT-READ ("EQ-PAGE not EQ-PAGE-ALL-EQUAL (rule 2's whole answer, over every core, as section 6 states for rules 4
  to 7)"). On B's outcome (EQ-PAGE-DIFFERS on S64 alone) both places now give COLD-NOT-READ. Listed in section 17.
- M4-3 (B hole 3, G9's scope): kept as staked and put to the lead (section 17). It changes no criterion; the process key
  (id, start time) answers the wrapped id, and G9 (i)'s fetch log and part H's fresh launches stand.
- M4-4 (B hole 4): G2 and G5 are now in rule 7's COLD-NOT-READ list, matching section 6.
- M4-5 (A hole 3, B hole 5): section 7 now says rule 7 has no warm-up and no trial is discarded; 72 trials a cell and
  part H's 1,152 s agree with it.
- M4-6 (B hole 6): judged not a hole, and the check holds: section 10 builds part E's 20 min from the equality producers
  alone (K-S, K-J, R-W about 3 min each in Node and in the page, 18; H-R and R-N about 1 min each, 2), so G7's B-JS runs
  enter only as "G7 1 to 12". The sum now says so. 20 + 28 + 10 + 10 + 30 + 17 + 20 + 72 + 1 = 208 and
  20 + 58 + 10 + 10 + 30 + 17 + 20 + 72 + 12 = 249 min a session, as stated.
- M4-7 (A hole 1, the optimiser's silent skip): answered in section 3's RT row: the `wasm-bindgen` output is copied aside
  before the script, the script runs with `SKIP_WASM_OPT` unset, both sha256 and the script's output are printed, and RT
  is NOT-READ when the two digests are equal or a "Skipping" line was printed. The script as read (`set -eu`; two
  "Skipping ..." `echo` lines each followed by `exit`; otherwise `wasm-opt ... -o <file>.optimized` and `mv` over its
  input) matches the row: both skip paths print a line beginning "Skipping", and a failing `wasm-opt` exits nonzero,
  which leaves no optimised file and no arm.
- M4-8 (A hole 2): G8's printed-beside list now carries the one TRUE batch run on S32 of the unoptimised build.
- M4-9 (A hole 5): G10a now says "the same sequence's first 102 bytes" (P14) and "first 8 bytes" (P10b) and points to
  section 7's plant record.
- M4-10 (A hole 6): the regime line names `wasm-bindgen` 0.2.105 and `wasm-opt` version 132 (npm `binaryen` 132.0.0).

Both missing items of reader B (rule 3 with one host's cells all unread for another reason; one scope for rule 7's
precondition) are answered by rows M4-1 and M4-2 in the text. Reader A listed none that changes a criterion. The earlier
mends' rows stay answered; spot checks of M3-2's plant records, M3-3's two-half precondition, M3-4's process key, the
seal's four points and G8's floor and VOID rule hold in draft 5.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No bar moved; no number was set or changed beside a seen figure. M4-2 takes the stricter of the two readings (the
whole of EQ-PAGE for rule 7), which can only add NOT-READ outcomes. M4-1 does not loosen rule 3's precondition: it
removes a clause that left an outcome with no answer, and it makes rule 3 behave as every other speed rule on cells
unread for a non-precondition reason; the stricter course is named for the lead. M4-4 adds two gates to a list whose
answers already agreed through the precondition. M4-7 adds a NOT-READ condition that protects the comparator's release
build; it gives no comparator less than its best. No plant lost its sector, no gate became unable to fail, and no
pair of answers of one rule can now fire together: I checked each rule's first-match order against the changed
text (rule 3 with its two-half precondition and unread-cell listing; rule 7 with its whole EQ-PAGE precondition; rule 6
when the RT build is refused, which reads no cell and so is SPEED-RT-NOT-READ by "no cell is read").

Three wording points, none of which changes a criterion:

**Hole 1 (does not block). "RT is NOT-READ" names an arm, not a rule.** Where: section 3's RT row (M4-7's sentence and
the earlier "a tool that cannot be fetched ... leaves RT NOT-READ"). The consequence is fixed elsewhere and agrees: rule 6
reads no cell and is SPEED-RT-NOT-READ by "no cell is read"; in rule 7, RT's G8 on S32Z cannot be green with no arm
(G8 green needs a non-void plant (a) and (b)), so RT's cell is unread and listed by rule 7's own clause. Wording: "RT's
cells of rules 6 and 7 are unread, with the reason".

**Hole 2 (does not block). A failing `wasm-opt` is not named among RT's conditions.** Where: section 3's RT row. Under
the script's `set -eu` a failing `wasm-opt` exits nonzero and leaves the `wasm-bindgen` output in place (the `mv` does
not run). The row's two tests (digests equal; a "Skipping" line) both catch it, since the file is unchanged, so no
unoptimised file can become the arm. Wording: add "or the script exited nonzero".

**Hole 3 (does not block). Rule 7's settling ratio.** Where: section 7 ("For each arm in a cell, the ratio of the median
of its first three rounds over its last three is printed (the warm-up's settling)"). For rule 7, which now has no
warm-up, the printed ratio is a drift figure over cold trials, not a warm-up's settling. It decides nothing. Wording.

## (3) The question, and the sheet

The stake still asks the research lead's question: lane GW (`gw.wasm`, `kernel.wasm`) on 27 sets of weights (23 new,
written by rule, three of them GoldWorm v6's skeleton with a drawn object; values as their own time axis in rule 8)
against RATCHET's trace engine (native, Node, page), the Rust referee, RATCHET's in-browser page engine (the lead's "repo
for evaluating another in browser option", its cells kept and sealed), ONNX Runtime Web and the lead's rten fork at its
release build, in Node and in a page, for equality in bits inside one class and for time and cold start. The reading of
the lead's words is listed for the lead to overrule (section 17). Mend 4 changed none of this.

The sheet is unchanged in mend 4 (last commit `b792ca0cb`). It gives no value and no expected answer ("nothing here says
what your scripts will be compared with"); its section 9 defines only arithmetic on raw timing files; a search for
"separat", "bound", "expect", "faster", "slower", "kernel", "onnx", "rten", "trace" and the registration's name finds only
the must-not-open list (line 9 to 11) and the opening disclaimer. It states no rule under test (`PROCESS.md` section 5
rule 2).

## Missing

Nothing that changes a criterion.

## Verdict

freeze. Every hole and missing item of the two reads of draft 4 is answered in the text itself, not only in the mend 4
table; the two blocking holes of reader B now give exactly one answer on the outcomes that raised them. No rule was
weakened, no bar moved toward a seen number, no comparator lost its best, and no new pair of answers can fire together.
The stake asks the lead's question, the sheet gives no value and states no rule under test, and the audit admits it.
Holes 1 to 3 above are wording and change no rule, answer, bar, gate or plant.
