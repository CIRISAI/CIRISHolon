# REVIEW 6 of DRAW_ABI_DRAFT_v6.md

CLEAN. No BLOCKER, no FIX.

1. Round-5 F1 (pass 1 leaves a trace): CLOSED. Pass 1 saves and restores TAKEN, T, dropped, skipped (R8 and the pass text); counters bump only in pass 3. Round-5 F2 (refusal path): CLOSED. COUNT and ROWS set to 0 before -1; src unsigned (`i64.extend_i32_u`, `i64.gt_u`/`i64.lt_u`), n signed (`i32.lt_s`).
2. Worked example, my trace: tile 0 admits records 1-3 (taken 0,1,2 with T 1), drops 4 and 5 (dropped 2), skips record 6 (kind 13: skipped 1); tile 1 admits tagged record 7 (3 < 4, T to 0), drops record 8 (4+0 < 4 false): dropped 3, count 4, rows 2, 4+3+1 = 8. Skipped 1 follows from record 6 alone. Without restores: dropped 6, skipped 2: matches.
3. Plants: P24 red on DG8a (2(n-4)), DG8d, DG8e, green on DG1-3; P25 red on DG8b (skipped 2), DG8a green (no bad kind in S1); P26 red on DG8f when run after DG8a-e (DG8e leaves count 65536); each edit compiles.
4. Signed n / unsigned src: consistent. n < 0 refused first; for n > 0 the 64-bit sum cannot wrap; a src of 0x80000000 or more is read unsigned and exceeds 0x2260000: refused. n = 0 accepted. Overlap predicate unchanged and correct.
5. No contradiction introduced; SPEC_D1 cites v6.
