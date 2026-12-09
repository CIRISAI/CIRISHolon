# TRACE-FRAME-1 log

One line per step: date, step, commit, result.

- 2026-12-09, worktree `.claude/wt-trace-frame` on `stake/trace-frame1` from `origin/main` `b19a6cfd`; read the rules, `CLAUDE.md`, `Read.lean`, `ReadAny.lean`, `Antiparticle.lean`, `StraightLine.lean` (steps 1 and 4, `cone_frames`, `run_bijective`, `reach_onsite`), `SPEC_GOLDWORM.md` (all), `SPEC_TRACE.md` (on `origin/main` as a DRAFT of 2026-12-08, not frozen; its section 1 paragraph on the frame per tier is word for word the contract's), `lib.rs` on `kernel/goldworm`, `SPEC_B2X.md`, `SPEC_B2X_AMEND1.md`, `B2X_RESULTS.md` (on `kernel/b2x`), `BARRINGTON_LINE_SUMMARY.md`, `BARRINGTON4_RESULTS.md`, `PRIOR_ART.md`, RATCHET's `OBJECT_DESIGN.md` at `d60123e7` (through git). Lane GW: steps 0 to 2 committed on `kernel/goldworm` (`0c986002`), step 3 merged the lanes kernel (`5f126445`); no `GOLDWORM_RESULTS.md`, no letter.
- 2026-12-09, scratch arithmetic off every staked point (`exp_`'s constants only): `LN2HI + LN2LO - ln 2 = -5.5e-14`; `LN2HI` has 15 significant bits; Taylor remainder at `|r| <= 0.3466` relative `1.03e-8`; `2 gamma_14 = 1.669e-6`; total `1.70e-6 < 2^-19`.
- 2026-12-09, draft stake written; `prereg_audit.py` ADMITTED (and under `--survey`); committed alone below.
- 2026-12-09, blind review (fresh agent, opus) returned FREEZE AFTER FIXES: 8 MUST FIX, 9 SHOULD FIX, 5 NOTES; committed alone below.
