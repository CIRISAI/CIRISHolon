GW-INFER-1, independent read of mend 2 (draft 3), a reader on model family opus

Written 2026-12-21T05:20Z. Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 3, commit `b792ca0cb`, 1,331
lines; the working tree equals that commit), `conformance/omega/GW_INFER1_SHEET.md` (311 lines), and every file in
`conformance/omega/gw_infer1_prefreeze/`: REVIEW_HOLES_D1, REVIEW_RELATIONAL_D1, REVIEW_BARS_D1, REVIEW_FEASIBLE_D1,
SESSION_NOTE_D1, READ_OF_MEND_1_A, READ_OF_MEND_1_B and SESSION_NOTE_D2 (as corrected in commit `b582fa788`, made after
draft 3). Section 20's "Mend 2" table (13 rows, SN1 to SN3, the missing-items table) was opened row by row against the
text. The sheet's mend-2 diff was read with `git diff cfa807c40 b792ca0cb`. This reader had not seen the plan, the
reviews being written, or the mend being made. No engine was run, nothing was timed, no two outputs were compared, no
dataset was fetched. One machine fact was read for hole 4: `/proc/sys/kernel/pid_max` is 32768, and `/proc/loadavg`
showed the last process id 29320 at this read.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md`, exit 0,
with its standing note that 78 of 110 misfits have no contact keyword. `Audit/prereview_check.py` passes; its notes say
the branch outcome spaces are the draft's own declaration, and 32 numbers with a unit sit outside a numbers block
(reported, not refused).

## (1) Is every hole answered in the text itself

Mend 2's rows, opened at the sections they name:

- Row 1 (P7 on `C7`): answered. G7 now plants one ulp of `C3`, falls back to `C2` on a zero count, and states "nonzero
  in" as the count of EXP calls whose output bits change, printed on S32/T1 before G7 reads it (section 8, G7).
- Row 2 and SN3 (the seal): answered. Section 7 "The seal" points (1) to (4); rules 4 and 7 give "read and sealed" with
  the packs' sha256; the hour bound prints only its verdict for parts with sealed arms; `score_sealed.mjs` is not called
  by `run.sh`; sections 14 and 18 carry it.
- Row 3 and SN1 (the sheet states the rule under test): answered. The sheet's section 9 now defines only absent, void,
  medians, `ln_r`, `M`, `L` and `own_L`; the words "separated", the sign rule and the bound are gone from it (checked by
  search and by the diff). Stake section 9 and section 7 say the instrument applies the separation rule.
- Row 4 (G8 (ii) cannot fail): answered in G8's text by the triangle inequality; no criterion changed.
- Row 5 (G4(b) on unequal lengths): answered in G4(b); unequal refusal steps reach DIFFERS.
- Row 6 (B-JS hashing cost): answered in section 10 and in the sheet's CODE paragraph.
- Row 7 (GATE labels, void scope): answered in section 7 "The labels" and "Void, and its scope", and the sheet's section 9
  agrees with it word for word on absent, void pair and void cell.
- Row 8 (G10b's doubled-pass assumption): kept, and put to the lead in section 17. No criterion moved.
- Row 9 (KS writer's flags): answered in section 3.
- Row 10 (rule 7's one-step tie): answered in rule 7, section 7's tie paragraph and G8 (the one-byte TRUE run made twice
  on S32Z).
- Row 11 (no planted fault on the page timer): answered: GATE/Chromium in part GC, P2-doubled, P14, P10b and P10c, the
  isolation and tick an EXACT row, each speed rule's NOT-READ naming its host's GATE group.
- Row 12 (two P2s, P10-null): answered in G10 and section 19.
- Row 13 (the precondition's reason): answered in section 6.
- SN2 (the rten build): answered for the note as it stood when draft 3 was written. The note was corrected after draft 3
  (commit `b582fa788`): `wasm-opt` can be fetched (npm `binaryen` 132.0.0), the fork's own `tools/optimize-wasm.sh` then
  runs and writes a smaller `rten_bg.wasm` (2,961,226 bytes against 3,783,915), and the note asks the next mend to stake
  the optimised file. Draft 3's section 3 still reads "`wasm-opt` is not on this machine and is not installed for the
  run ... so the arm is the `wasm-bindgen` output as written", section 12 item 9 still lists only the unoptimised file,
  and the mend table has no row for the correction. Not answered: hole 2.

Draft 1's and draft 2's holes stay answered as mend 1's table says (spot checks: G10's plant on GATE null pairs, COLD's
rescale and its four counts, section 6's refusal reading, G9's process and profile, G12's 1,736 and 1,069, the derived
chances `7.05e-5`, `1.09e-4`, `3.42e-4`, `1.19e-2` and `924 / 1,947,792 = 4.74e-4`; the last is an upper bound, since a
median of 12 above every null needs at least the 6 largest plant draws above every null).

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No rule was weakened and no bar moved toward a seen number. P7's move from `C7` to `C3` is set from arithmetic on the
sheet's EXP off every staked point, and it makes a plant that could not convict into one that can. The seal grew; no
staked read was dropped from the stake (rules 4 and 7 keep their answer sets and are scored on the lead's word). G8's
(ii) is reworded, not removed; the gate's content is (i), as before. No pair of answers of one rule can both fire on the
text, except as hole 3 below.

Holes found in draft 3. Holes 1, 3 and 4 were in the text before mend 2 and no reader raised them; hole 2 is the
session's own correction, left for this mend.

**Hole 1 (blocks). A plant pass cannot meet the digest tie, so every GATE cell is void and G10a is red by construction,
or the operator decides an unwritten case.** Where: section 7 "What ties a time to its work" ("A pass's time is read only
when its own logits digest and step count equal the equality file's for that core and sequence"); section 7 "Void, and
its scope" ("A pair (real, a null, or a plant) is void in a session when any of its timed passes has no digest or a wrong
one ... A cell is void in a session when any pair of it that has passes is void"); G10a ("every timed pass's digest and
step count is checked as in section 7") and G10b (the same). A P2-doubled pass writes 512 steps, a P14 pass 358 (256, a
reset, 102 more) and a P10b pass 264; the equality file for that core and sequence holds 256. Read as written, every
plant pass has a wrong step count and digest, every plant pair is void, so every GATE cell is void in every session, its
nulls leave `M` and `L`, no plant is separated, G10a is red in both groups, and every speed rule is NOT-READ. Read
leniently, the operator invents the expected digest after the freeze. Fix: define each plant pass's expected record: for
P2-doubled, two runs each equal to the equality file (512 steps, the file's digest twice); for P14 and P10b, the
equality file's 256 steps followed by the first 102 (P14) or 8 (P10b) steps of the same sequence's equality file (after
the reset the position restarts at 0, so these equal its steps 0 to 101 or 0 to 7), with step counts 512, 358 and 264;
a plant pass is tied to that record and to nothing else. This changes a gate's criterion as written.

**Hole 2 (blocks). The RT arm is not given its best: draft 3 stakes the unoptimised rten build though the fork's own
release target can be followed whole here.** Where: section 3's RT row ("`wasm-opt` is not on this machine and is not
installed for the run ... the arm is the `wasm-bindgen` output as written"), section 12 item 9, mend row SN2; against
`SESSION_NOTE_D2.md` S2 as corrected in `b582fa788` (`wasm-opt` version 132 from npm `binaryen` 132.0.0, the fork's
script with `--enable-simd --enable-reference-types -O2`, `rten_bg.wasm` 2,961,226 bytes, sha256 `860c955d...1ae`;
taken as generated). Section 3's own rule says a tool that cannot be fetched leaves RT NOT-READ; this tool can be
fetched, so the stake's choice not to install it gives rule 6's comparator less than its release build
(M-BASELINE-STARVED, the stake's own row in section 14). It changes which bytes rule 6 times. Fix: section 3's RT row
names the Makefile's `wasm` target followed whole (cargo with `+simd128` and `wasm_api`, `wasm-bindgen` 0.2.105,
`tools/optimize-wasm.sh` with `wasm-opt` 132 from npm `binaryen` 132.0.0, each tool's version recorded), the arm named by
sha256 at the build (G1); the unoptimised file reported beside, deciding nothing; section 12 item 9 lists both files as
seen; a mend row answers the note's correction.

**Hole 3 (blocks). Rule 3's precondition is per host, and the text does not say whether a failed half makes the rule
NOT-READ or leaves that host's cells unread.** Where: section 6, the speed rules' NOT-READ ("or the rule's equality
precondition is not met (rules 3 and 8: EQ-NEW-ALL-EQUAL for the Node cells and EQ-PAGE-ALL-EQUAL for the Chromium
cells ...)"). The case is reachable: EQ-PAGE's NOT-READ fires on EQ-NEW-NOT-READ only, so EQ-NEW-DIFFERS (say H-R against
K-S on one core) with EQ-PAGE-ALL-EQUAL is a possible pair of answers. Then one reading gives SPEED-TRACE-NOT-READ; the
other gives an answer over the seven Chromium cells, with the Node cells listed as unread. Two answers can fire on one
outcome. Fix: one sentence, either "a host whose precondition is not met leaves that host's cells unread and listed"
(the rule answered over the other host's cells) or "the rule is NOT-READ when either half is not met"; the choice
changes a criterion.

**Hole 4 (blocks). G9's process-id row can turn red with no cache fault.** Where: G9 ("(ii) the browser's process id and
the renderer's process id printed for the trial differ from every earlier trial's"). This guest's `pid_max` is 32768 and
the counter stood at 29320 at this read, so it wraps soon. "Every earlier trial" names no scope; read across sessions,
three sessions of builds, Node producers and about 200 Chromium launches each in part H alone (several processes a
launch) can pass a full wrap of 32,768 ids, after which a fresh browser takes an id an earlier trial held, G9 is red, and
rule 7 is COLD-NOT-READ with every cache dropped. Fix: scope the comparison to the trials of the same part and session,
and compare the pair (process id, process start time in clock ticks, field 22 of `/proc/<pid>/stat`), which a new
process cannot share with an earlier one; P9b still convicts (two contexts of one browser share both). This changes a
gate's criterion.

**Hole 5 (does not block). The cost figures do not add up to the parts listed.** Section 10's parts sum to about 198 to
239 min a session (E 20, F1 and F2 14 to 29 each, G 7, GC 8, A 30, B 17, H 15, C1 to D2 72, G7 1 to 12), about 3.3 to
4.0 h, where the stake block says about 3.65 h and section 10 says 3.45 to 3.65 h. G10a's design (A, A', A'', P2-doubled
at twice the work, P14 at 1.4 times, P10b, six rounds, three warm-up passes an instance, four cores) is about 160 single
passes a core, about 10 min a group at the seen pass times, not 7 and 8. The hour bound covers every part; only the
estimate's lines change.

**Hole 6 (does not block). "read and sealed" is not in rule 4's or rule 7's answer list.** The stake block lists four or
five answers per rule; rules 4 and 7 print a sixth line before the lead's word. Say in the stake block that "read and
sealed" is a status of the read, not an answer, and that exactly one listed answer follows from `score_sealed.mjs`
(M-VERDICT-DROPS-A-STAKE). Wording.

**Hole 7 (does not block). Group COLD's `L` and `M` hold the sealed cells' nulls.** Rule 7 prints the ORT and RT cells
whole "(their medians, `ln r` and own bands)" before the lead's word but does not say whether group COLD's `L`, `M` and
bound are printed then. They hold no median of a sealed arm, only null maxima, so printing them breaks no seal; say which
is done. Wording.

## (3) The question, and the sheet

The stake still asks what the research lead asked: lane GW (`gw.wasm`, `kernel.wasm`) on 27 sets of weights, 23 of them
new and three a trained v6 skeleton with a drawn object, against RATCHET's trace engine (native, Node, page), the Rust
referee, RATCHET's in-browser page engine, ONNX Runtime Web and the lead's rten fork, for bit equality inside one class
and time, cold start and the weights' values as a time axis beside the others. The reading of the lead's words is listed
for the lead to overrule (section 17), and rule 4's and rule 7's page-engine cells are kept and sealed, not dropped.

The sheet gives no value and no expected result. It names no engine under test, no cell list, no registration, and no
rule's answer. After mend 2 its section 9 defines only the arithmetic on raw files (absent, void, medians, `ln_r`, `M`,
`L`, `own_L`); "separated", the three-session sign rule and the bound are not in it. It states no rule under test
(`PROCESS.md` section 5 rule 2). Its must-not-open list names GoldWorm and kindscope (mend 1 row 44, kept with reason).

## Missing

- The expected digest and step count of a P2-doubled, P14 and P10b pass (hole 1).
- The optimised rten build as the RT arm, and a mend row for the session note's correction (hole 2).
- Rule 3's behaviour when one host's equality precondition fails and the other's holds (hole 3).
- The scope and the key of G9's process comparison (hole 4).

## Verdict

fix first. Holes 1 to 4 each change a gate's criterion, a compared arm's bytes or which answer fires; each fix is a
sentence or a row. Holes 5 to 7 change no criterion. Everything else in mend 2 stands as written: every hole of the two
reads of draft 2 and of the session's note as it stood is answered in the text, no rule was weakened, no bar moved toward
a seen number, the sheet states no rule under test, and the audit admits the file.
