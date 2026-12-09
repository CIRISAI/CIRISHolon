# Lane W log (SPEC_S1X amendment 8; RANK-JOIN-1; FIRST-HEAT-3 A2)

- 2026-12-09 step 0 (contract draft): 2df98691 — SPEC_S1X_AMEND8.md draft committed alone; prereg audit ADMITTED.
- 2026-12-09 step 0 (blind review): b8d55f8d — FREEZE AFTER FIXES, 10 must-fix, 10 should-fix, 8 builder gaps; review committed alone.
- 2026-12-09 step 0 (freeze): cc49ef9e — every finding applied in one pass; audit ADMITTED; frozen alone.
- 2026-12-09 step 1 (amendment 1): e33ab3b4 — XW2 (0)'s frame_join reprint masks S_IO on the J2 (b) line; seen first: 45 of 46 filtered lines byte for byte, S_IO 101.264 (frame.rs after e9d95e79) against the record's 102.765.
- 2026-12-09 step 1 (crate 4, XW2 (0), WP9): see commit — crate 4 built (3.4 s); 5 digests and 7 spans equal to git, TOKEN_DIFF holds for solve_with and rhs_with; frame_join reprint 46/46 lines with S_IO masked (45/46 unmasked); XW2 (0) GREEN; WP9 CAUGHT (x_join span DIFFERS). Step 1 CERTIFIED. (The logged reruns of XW2 (0) and WP9 in lane_w_runs/step1 were made outside the scheduler, 30 s each; the first runs went through it.)
