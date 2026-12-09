# BARRINGTON kernel follow-ons: log

Branch `omega/barrington-kernel`, worktree `.claude/wt-barr-kernel`, from `origin/main` at `13bad2a8`.
Part A: BARRINGTON-4's and -5's lines on kernel tiers. Part B: the contract for `{E-SHIFT, E-BATH, E-COUP}`, up to its freeze.

| date | step | commit | result |
|---|---|---|---|
| 2026-12-09 | read the rules, CLAUDE.md, the line summary, both stakes and results, B2-BRIDGE's three files, the misfits amendment, both referees, the B2 and B3 tiers and gates, `Read.lean` (step 0) | - | both referees call the platform's `sin`, `cos`, `atan`, `acos`, `exp`, `log2`; a 0-import tier cannot call them. Precedent for this: SPEC_L2 section 6 and SPEC_WC section 6 (`Trig { Platform, Kernel }`) |
| 2026-12-09 | `df -h /` | - | 38 GB free (floor 30) |
| 2026-12-09 | BARRINGTON-4 amendment 1 (audit ADMITTED), committed alone | `f9500a7b` | twin in `Trig::Kernel`, gates K0 to K3 with plants, one branch per line R1 to R6 |
| 2026-12-09 | BARRINGTON-5 amendment 1 (audit ADMITTED), committed alone | `1219d529` | the same for N1 to N3; msun `log2` new to the kernel; N4 computes nothing and is not a tier line |
| 2026-12-09 | shared trig layer: `bk_trig.rs` (twin), `b4/00_trig.wat` = `b5/00_trig.wat` (L1 sincos and wrap, S0 atan, S4 exp copied unchanged; atan2, acos, log2 written), `pinbk_trig.rs`, `gate_bk_trig.mjs` | (next) | 0 imports; 5/5 scripts EXACT (4,096 arguments each; sincos over `|x| < 450`, through `wrap`); unit test: kernel within the K2 bars at 22 off-point arguments |
| 2026-12-09 | B4 tier built and run (twin `barrington4k.rs`, `pinb4.rs`, `b4/81..87`, `gate_barrington4.mjs`); rerun by the lead session from fresh pins, `b4.wasm` rebuilt byte-identical | (next) | K0 to K3 GREEN, P-K0..P-K3b CONVICTED; 19/19 records tier = twin (kernel); 17/19 = unedited referee (R2, R5 differ in one field each through the kernel's sine and cosine: `-7.0e-18`, `-9.4e-17`); C0..C5 GREEN and P-C0..P-C5 CONVICTED on the tier; **R1 to R6: Rk-TIER-SAME** |
