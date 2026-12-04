# REVIEW 5 of DRAW_ABI_DRAFT_v5.md and the revised SPEC_D1_DRAFT.md (read-only; wt-braid HEAD d523dc6b)

NOT CLEAN. 0 BLOCKER, 2 FIX. Round-4 items: all five CLOSED in text; F1 of this round (counter doubling) is a defect in the way R4-F1 was closed.

## 1. Round-4 items
| item | status | where |
|---|---|---|
| R4-F1 `taken` defined once, T order | CLOSED as specified (R8 lines 84-99: `$DRAW_TAKEN`, test with T before the record, decrement after, save/restore in pass 1); but see F1 below: the save/restore misses the counters. |
| R4-F2 65536 boundary | CLOSED | DG8e (line 243) pokes 70000 records at MARKS3 (0x400000/52 = 80659 capacity), default cap: count 65536, dropped 4464, last record at DRAWBUF + 65535*52, row 0 (0x4BF0, 0, 65536), DRAWTAB rows 1..63 unchanged. P22 (`<` to `<=`): record 65536 lands at DRAWTAB+0 (0x2250000), overwriting row 0 and rows 1, 2 (52 bytes), so DG8e is red on count 65537 and on the row bytes; DG8a at cap 4 gives count 5, also red. The put guard is stated as ungated defence in depth with no claimed behaviour (R8 lines 96-99): acceptable. |
| R4-F3 two-tile hook overlap | CLOSED except F2 below | the overlap predicate is right to the byte (see section 2). |
| R4-F4 sizes | CLOSED | `n0 = 8`, `n >= n0 + 2`, `T = 2` pinned. |
| R4-F5 SPEC_D1 | CLOSED | rows "4 when t3 >= 1, 2 when t3 = 0", fine and coarse alike (tile 0x4B07: Box row plus one Sphere row, pinned only when coarse; tile 0x4B08: beads and rods, absent at t3 = 0): correct. `draw_dropped` in the export list (line 98) and line 101. `d1_set_capd` replaces the header-word hook (line 99, 132); D8 cites `draw_dropped` = 0. D1 section 3 row present in the ABI. D10 before D11. |

## 2. FIX items

**F1. Pass 1 and pass 3 both run `$draw_admit`, so `draw_dropped` and `draw_skipped` are counted twice.**
`$draw_admit` (R8 lines 88-91) increments `draw_dropped` when it refuses and `draw_skipped` for a bad kind; pass 1 saves and restores only `($DRAW_TAKEN, $DRAW_T)` (lines 93-95, 150-152), pass 3 "runs the same selection". Hand trace, cap 4, two tiles: tile 0 = five untagged records of kind 5, tile 1 = one tagged kind-7 record then one untagged; `t_total = 1`.
- begin: TAKEN 0, T 1, COUNT 0.
- Tile 0 pass 1: save (0, 1); untagged admitted while `taken + 1 < 4`: records 1, 2, 3 admitted (taken 1, 2, 3); records 4, 5 dropped (dropped 2); cnt[5] = 3; restore (0, 1). Pass 2: row (0x4BF0, first 0, count 3). Pass 3: same selection; admitted 3 (taken 3, COUNT 3) and dropped bumps again: dropped 4.
- Tile 1 pass 1: save (3, 1); the tagged record `3 < 4` admitted (taken 4, T 0), the untagged `4 + 0 < 4` false: dropped 5; restore (3, 1); pass 2: row (0x4BF1, first 3, count 1); pass 3: admitted, dropped 6; COUNT 4.
Result: count 4 (right), rows right, TAKEN 4, but `draw_dropped` = 6 against the true 3; `draw_skipped` likewise doubles. DG8a (`n - 4`), DG8b (`draw_skipped` 1), DG8d (`n - n0`), DG8e (4464) and every per-step pin of `draw_dropped` would all be 2x.
Corrected sentence (R8 and pass 1): "Pass 1 saves and restores `($DRAW_TAKEN, $DRAW_T, $DRAW_DROPPED, $DRAW_SKIPPED)`; the counters are therefore incremented only by pass 3 (or: pass 1 calls `$draw_admit_quiet`, the same test without the counter bumps)." Add plant P24: "pass 1's restore of the counters removed": DG8a red (dropped = 2(n - 4)), DG1 green.

**F2. The `-1` path leaves `draw_count` and `draw_rows` stale, and the overlap test does not say how `src` is read.**
Section 2 (lines 133-139): "first the checks, then `$draw_begin` ...; it returns -1, writes nothing (rows 0, count 0) and leaves every counter alone if ...". The checks run before `$draw_begin`, so `DRAW_COUNT`/`DRAW_ROWS` keep the previous build's values; DG8f asserts "count 0 and rows 0" and would fail against a correct build whenever DG8a-e ran earlier in the same instance. And `src` is an i32: a src of 0x80000000 or more is negative signed; the predicate "computed in 64 bits, `src + 52 n > 0x2260000`" is true only if `src` is read as unsigned. Corrected sentence: "On refusal it sets `$DRAW_COUNT` and `$DRAW_ROWS` to 0, writes no record and changes no other global; `src0`, `src1` are read as unsigned i32 (zero-extended to 64 bits); `n` as signed." The predicate itself is right: a half-open `[src, src + 52 n)` meets `[0x1F10000, 0x2250800)` iff `src < 0x2250800` and `src + 52 n > 0x1F10000`, and it rejects `n < 0` and anything past 0x2260000; DG8e's `(MARKS3, 70000, MARKS3, 0)` passes it (end 0x1C78540 < 0x1F10000), `n = 0` is accepted. P23 (check removed): `(draw_ptr, 10, ...)` then proceeds and returns a count, not -1: DG8f red; the negative-`n` case is a separate test and stays green, which is fine.

## 3. Checked clean (new in v5)
- Hand trace of DG8d with the corrected counters (cap n0, T = 2): tile 0 admits `n0 - 2`, drops 2; tile 1's poked tagged record admitted (taken `n0 - 2 < n0`), T 1; its untagged dropped; the holon admitted: COUNT = n0, dropped = 2 + (n - n0 - 2) = n - n0, rows tile 0x4BF0 kind 5 and tile 0x4BF1 kinds 5, 7; `first` of tile 1's rows = n0 - 2 (COUNT at tile start). Correct.
- `$DRAW_COUNT` = `$DRAW_TAKEN` after pass 3 and after each admitted `$draw_put`; NOTE: `draw_test_put` writes through `$draw_put` without `$draw_admit`, so TAKEN stays 0 while COUNT is 1; harmless (its own `$draw_begin` precedes the next use), but the sentence "COUNT = TAKEN after every `$draw_put`" is then false for that hook; add "of a writer that calls `$draw_admit`".
- P6 stays red on DG8a with the decrement after the test; P18 red on DG8d; P20, P21, P19, P17 unchanged and correct.
- DG4 decoder, R11 scratch (0x2250600..0x2250800), memory (550), D1 tile coarse values (0x4B07 = `state3`, 0x4B08 = 0, consistent with R4's "constant or header word named per tier", now in the ABI's section 3 table): unchanged and consistent.

## 4. Final whole-document pass (anything a writer must guess)
- F1 and F2 above; no other guess found. Minor: section 10 says DG8d "line 243" and DG9 "line 244": they are the DG8 and DG9 rows (lines 243-244 in the file): correct. W1's table cell "named in W1's spec" is open by design (W1 not frozen). `$draw_end` is described only as "fixes `$DRAW_ROWS`" (also set by every `$draw_row`): say whether `draw_rows` is read after `$draw_end` only (it is, by every gate).

## Summary
Round-4 five items closed. Two FIX: (F1) pass 1 and pass 3 both call `$draw_admit`, which bumps `draw_dropped` and `draw_skipped`; only TAKEN and T are restored, so a two-tile cap-4 trace gives dropped 6 for a true 3 and DG8a, b, d, e would all read 2x: save and restore the two counters (plant P24). (F2) the -1 path runs before `$draw_begin`, leaving count and rows stale for DG8f; and `src` must be read unsigned: set count and rows to 0 on refusal. DG8e, P22, P23, DG8d arithmetic and SPEC_D1 checked correct.
