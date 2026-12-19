# DRAW_RESULTS: the draw-buffer ABI gates and plants

All eighteen leaf gates of `DRAW_ABI.md` section 6 are green on the committed `kernel.wasm`, and all 26 plants of section 7 are caught on the gate the contract names, with every green column held. The outcome is the first branch of section 8: stake met.

Contract: `DRAW_ABI.md` (FROZEN 2026-12-03, not changed by this work). Commit: this commit. `kernel.wasm`: 122127 bytes, sha256 `a80fa395071050cda78424ff27193cd0bc31d201fd1e9dc45ff113255c84ebdd`, 550 pages, 0 imports.
Outputs: `gatedraw.mjs` (full run, DG5 included): 18/18 leaves green. `plantsdraw.mjs`: control green, 26/26 caught.

## Gates (`gatedraw.mjs`)

| gate | what is compared | scripts or cases | verdict |
|---|---|---|---|
| DG1 bytes | `DRAWBUF[0, count*52)` against the referee's bytes (FNV of the bytes); the DG8b poke build at the default cap | 40 scripts (S0, S1, S1P, S2, S1R, S3, S4), 1547 scripted states | green |
| DG2 digest | `draw_digest()` against the pinned digest, which the referee asserts equals `Frame::digest`; a fresh instance gives the basis | same 1547 states | green |
| DG3 rows | every row field, prefix sums, no count-0 row, pad, `draw_rows`, dropped, skipped, zeroed, refusals | same 1547 states | green |
| DG4a growth | `byteLength` before and after 1000 builds | 36044800 before, 36044800 after (550 pages) | green |
| DG4b decoder | code section walked: opcode 0x40 count, rejected opcodes | 251 functions, 13887 opcodes read, memory.grow 0, rejected 0 | green |
| DG5 original stands | the eight existing gates; every `pins*.sha256` line | 8 of 8 green, 23 sha256 lines checked | green |
| DG6 imports | import section length | 0 entries | green |
| DG7 host | JS fold over one view and its subarray equals the pin; a host that skips the build is shown stale | 1547 states, 1492 stale-view demonstrations, 0 problems | green |
| DG8a cap 4 | count, tagged present, dropped, refusals, clamps; the worked example's bytes | n = 149: build returned 4, dropped 145; set_cap(0) and set_cap(65537) refused | green |
| DG8b bad kind | skipped, dropped, count; the worked example (cap 4) | record 0 kind poked to 13: count 148, skipped 1, dropped 0; worked example returned 4 | green |
| DG8c finite | bytes 0..39 of every copy-path record | 1547 states, 0 non-finite | green |
| DG8d two tiles | cap n0, T = 2, tile order, counts | n0 = 8, n1 = 141: returned 8, dropped 141 | green |
| DG8e boundary | 65536 records, last record, DRAWTAB rows 1..63 | 70000 records: count 65536, dropped 4464, 1 row | green |
| DG8f overlap | -1 with count 0, rows 0, counters untouched | three refused calls (overlap, negative n, negative-i32 src0); accept_n0 returned 0 | green |
| DG9i to DG9iv put path | bytes, zeroed, count, kind 0 and 11 | 9 cases: finite, kind1, underflow_ay (i); nan_px_inf_sy, neg_inf_angle (ii); huge_ax, f32_overflow_pz (iii); kind0, kind11 (iv) | green |

DG5 reads `gate3p.mjs` as `engine/ci-gates.sh` does: it runs `--json` and requires Q1, Q2, Q3, Q4, Q6 and Q7 true. Q5 is recorded red in `S1P_RESULTS.md` and is not counted. It runs `gatel1.mjs` with `--no-speed`, so its timing bar is not part of DG5.

## Plants (`plantsdraw.mjs`): control green (the unplanted copy passes `gatedraw.mjs`, DG5 included); 25 anchors each matched exactly once

| plant | edit | red wanted | green wanted | actually red | verdict |
|---|---|---|---|---|---|
| P1 | rows 0 and 1 swapped after the build | DG3,DG2 | DG1 | DG2, DG3, DG7, DG8a, DG8b, DG8d | caught |
| P2 | pass 3 copies 48 bytes | DG1,DG2 | DG3 | DG1, DG2, DG7, DG8a, DG8b, DG8d, DG8e | caught |
| P3 | pass 3 fills each kind range from its end | DG1,DG2 | DG3 | DG1, DG2, DG7, DG8a, DG8b, DG8d, DG8e | caught |
| P4 | `memory.grow` in `$draw_begin` | DG4b | DG4a | DG4b | caught |
| P5 | tile id +1 in `w3_draw_build` | DG3,DG2 | DG1 | DG2, DG3, DG7, DG8a, DG8b | caught |
| P6 | tagged treated as untagged in `$draw_admit` | DG8a,DG8d | DG1 | DG8a, DG8b, DG8d | caught |
| P7 | one row's count +1 | DG3,DG2 | DG1 | DG2, DG3, DG7, DG8a, DG8b, DG8d, DG8e, DG9i, DG9ii, DG9iii | caught |
| P8 | `$w3_write_instance` alpha 255 to 254 (native edit) | DG5,DG1,DG2 | DG3 | DG1, DG2, DG7, DG8a, DG8b, DG8d, DG5 | caught |
| P9 | digest folds tile as 4 bytes | DG2 | DG1,DG3 | DG2, DG7, DG8a, DG8b, DG8d, DG8e, DG9i, DG9ii, DG9iii | caught |
| P10 | second row's `first` +1 | DG3,DG2,DG7 | DG1 | DG2, DG3, DG7, DG8a, DG8b, DG8d | caught |
| P11 | host skips `draw_build` (`--skip-build`) | DG7 | DG1 | DG7 | caught |
| P12 | a count-0 row written | DG3,DG2 | DG1 | DG2, DG3, DG7, DG8a, DG8b, DG8d, DG8e, DG8f | caught |
| P13 | `g_draw_build` reads MARKS3 | DG1 | DG5 | DG1, DG2, DG3, DG7 | caught |
| P14 | `(import "Math" "sin" ...)` added | DG6 | DG1 | DG6 | caught |
| P15 | pinned byte 0 on the pinned row | DG3 | DG1,DG2 | DG3 | caught |
| P16 | coarse byte inverted | DG3 | DG1,DG2 | DG3, DG8a, DG8b, DG8d, DG8e, DG9i, DG9ii, DG9iii | caught |
| P17 | kind-skip test removed | DG8b,DG1 | DG3 | DG8b, DG1 | caught |
| P18 | cap taken per tile | DG8d | DG1 | DG8b, DG8a, DG8d | caught |
| P19 | non-finite test removed from `$draw_put` | DG9ii,DG9iii | DG1 | DG9ii, DG9iii | caught |
| P20 | `draw_set_cap` upper bound removed | DG8a | DG1 | DG8a, DG8b, DG8d, DG8e, DG8f | caught |
| P21 | non-finite test before demotion | DG9iii | DG9i,DG9ii | DG9iii | caught |
| P22 | cap test `<` replaced by `<=` | DG8e,DG8a | DG1 | DG8a, DG8b, DG8d, DG8e, DG8f | caught |
| P23 | overlap check removed from `draw_test_two_tiles` | DG8f | DG8a,DG8b,DG8c,DG8d,DG8e | DG8f | caught |
| P24 | pass 1 restore of `$DRAW_DROPPED` removed | DG8a,DG8d,DG8e | DG1,DG2,DG3 | DG8a, DG8b, DG8d, DG8e, DG8f | caught |
| P25 | pass 1 restore of `$DRAW_SKIPPED` removed | DG8b | DG1,DG8a | DG8b | caught |
| P26 | refusal path leaves count and rows unset | DG8f | DG8a,DG8b,DG8c,DG8d,DG8e | DG8f | caught |

Plants are caught when every wanted red gate is red and no wanted green gate is red. Other gates may be red as well, because the plants corrupt shared state; those are listed under "actually red" and are not part of the contract's columns. Decoder proofs (section 6a item 4): (a) clean over the built module, 251 functions and 0 rejected; (c) P4 is caught by DG4b alone. (b) the history run over the ten earlier committed `kernel.wasm` files (`node gatedraw.mjs --no-dg5 --decoder-history`) decodes all ten clean, from 33 functions and 1611 opcodes to 222 functions and 13062 opcodes; it is reported and is not a leaf.

## The runs, in order

Run 1 of the gate read 2 of 18, because the gate script read the pin file in a shape it did not have. Run 2 read 12 of 17, because the script nested its call arrays one level too deep. Run 3 read 17 of 17 and, with DG5, 18 of 18.

The first plant run caught 23 of 26. P6, P18 and P22 were red on every gate the contract names and also on DG1, which the contract defines at the default cap. The cause was the script reporting the worked example's cap-4 byte check under DG1. The script was corrected so that check reports under DG8a, and the second plant run caught 26 of 26.

Between those runs only `gatedraw.mjs` changed. `kernel.wasm`, `src/b8_draw.wat` and the referee were not changed, and the contract `DRAW_ABI.md` was not changed.

## Outcome (section 8)

All of DG1 to DG9 green and every plant red on its named gate: stake met.
