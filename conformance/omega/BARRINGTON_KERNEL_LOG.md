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
| 2026-12-09 | B5 tier built and run under amendment 1 (twin `barrington5k.rs`, `pinb5.rs`, `b5/10..88`, `gate_barrington5.mjs`) | `5113435a` | 14/14 records tier = twin (kernel); K0..K3 GREEN; **P-K3a FAILED** (flip on mode 0's `y` component, weight `n_1 = 0` in the read, erased); K-GATE not passed; no line read |
| 2026-12-09 | BARRINGTON-5 amendment 2 (audit ADMITTED), committed alone, everything already seen | `c07bf015` | P-K3a moved to the lowest exponent bit of mode 0's `x` component (weight `sin(pi/3)`), carrier condition `|f_0| > 1e-6` |
| 2026-12-09 | B5 rerun under amendment 2: fresh pins, `b5.wasm` rebuilt byte-identical | (next) | K0, K1, K2(a), K2(b) (0 of 32,768 periods differ), K3 (14/14) GREEN; P-K0..P-K3b CONVICTED (P-K3a: `f_0 0.7033 -> 1.4066`, N1 `12eb49c7` vs `aa0336e7`); D0..D3 GREEN, P-D0a..P-D3 CONVICTED on the tier; **N1 to N3: Nk-TIER-SAME**. N1, N3 digests = unedited referee; N2 differs only through the kernel's trig in the trace sums (largest move `1.2e-14` on `1e4`) |
| 2026-12-09 | Part B: SPEC_B2X draft (audit ADMITTED), committed alone | `0add359a` | X2 = {E-SHIFT, E-BATH, E-COUP}; gates XG0..; lines LX1 (seven generators at pi/4, three ways) and LX2 (the coupling carried over 8 widths, 0.297123 rad to pi/4) |
| 2026-12-09 | Part B: one blind review (fresh agent, document and cited files only, checks off the staked points), committed alone | `21d05c6a` | 8 MUST FIX (among them: the spine already proves the reversible read, `Antiparticle.readUnitary_*`, `dilatedRead_*`), 13 SHOULD FIX |
| 2026-12-09 | Part B: all 21 fixes applied in one pass; audit ADMITTED plain, `--survey`, and with the freeze date; frozen, committed alone | `dad5233d` | gates XG0 to XG9 each with a plant; LX1, LX2 with line plants; kills K-GATE, K-STALE, K-COUNT. Build not started: the kernel branch is the lead's call |

LINE STATUS: BLOCKED. Part A is DONE (BARRINGTON-4 R1 to R6 and BARRINGTON-5 N1 to N3 all TIER-SAME on tiers B4 and B5). Part B is frozen and stops at the build, as briefed. Question for the research lead: X2 is a fragment of the certified kernel (it calls `$l1_sincos` and `$atan`, reads XC3, drives S1R's transitions), so building it changes `kernel.wasm`. Which kernel branch does X2 build on, and is B2-BRIDGE's gate B0 pin of main's `kernel.wasm` re-recorded on that kernel (or does B0 stay out of XG0)?

## Part B build, on the lanes kernel (branch `kernel/b2x`, worktree `.claude/wt-b2x`, target `.claude/tgt-b2x`)

| date | step | commit | result |
|---|---|---|---|
| 2026-12-09 | the research lead's ruling on SPEC_B2X section 13: "Lanes kernel, just fork the latest and proceed, merkle ftw" | - | X2 builds on `kernel/ripples-lanes` at `4978dce7` |
| 2026-12-09 | `git merge origin/main` (a merge) | `7ba77338` | no conflict; `engine/kernel/kernel.wasm` (sha256 `60a466815a693614...`) and every file under `engine/kernel/src/` byte-identical to `4978dce7` |
| 2026-12-09 | B2-BRIDGE B0 against the joined kernel, from the files on disk | - | 7 of 25 digests differ: `kernel.wasm` and six `pins*.sha256` whose one line is a `kernel.wasm` digest (`35fa0825...`, stale against their own branch's kernel); 18 results and sources unchanged. B2-BRIDGE amendment 2 held; question sent to the lead |
| 2026-12-09 | SPEC_B2X amendment 1 (audit ADMITTED), committed alone | `d7556fba` | `BASE2X = 0x6F80000` (page 1784), `(memory 1785 1785)`, fragment `src/c0_x2.wat`, XG0's list = the joined kernel's own gates (harness `xa0.sh` chain, `gatea`, `gatets`, `gatec`, `gated`), page-count literals 950 -> 1785 in the harness |
| 2026-12-09 | X2 harness: page-count literal 950 -> 1785 in 22 gate, plant and harness scripts (amendment 1 item 6), committed alone | `ff297743` | 30 hunks, page-count and memory-line literals only |
| 2026-12-09 | X2 referee: `holon-kernel-ref/src/x2.rs`, `examples/pinx2.rs` (writes `pinsx2.json`), `examples/gatex2_ref.rs` (writes `x2ref.json`; QVM legs read from the unchanged `b2_bridge.rs` tables) | (next) | referee's frames32 = `frames_exact::frame` leg on 2 x 65,536 runs (`f6f6884f...`, `cb0d7775...`); exact `U_read(e_3, pi/4)` = `u_read_e3_pi4_exact` on 6/6 probes; XG8 GREEN (worst `1.11e-16`, 3 of 64 differ in bits), plant `8.88e-16` CONVICTED; stabrank: 6 of the 7 generators' states narrow, 5 stabilizer, `W_y|+0>` non-stabilizer, `W_x|++>` not in `Z[e^{i pi/4}]` |
| 2026-12-09 | X2 fragment `src/c0_x2.wat`, memory line `(memory 1785 1785)`, kernel built | (next) | `kernel.wasm` 233,639 B, 0 imports, sha256 `889e7022...`; gatex2.mjs's kernel gates GREEN on the first build (XG1 550/550 pins) |
