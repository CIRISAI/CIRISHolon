# Lane GW, step 3: the kernel, joined (SPEC_GOLDWORM section 17)

Run 2026-12-09 through the scheduler. Merge `5f126445` (`kernel/ripples-lanes` at `4978dce7`). Logs: `logs/step3_join.log`
(job `115215-9ee831`, rc 0, 1,136 s), `logs/step3_gates.log` (job `121119-b708db`, rc 0, 77 s) and the files they name.

## The finding

The kernel computes RATCHET's traced GoldWorm through its own primitives (`$osum_dot_f32`, the read `$read_axis_f32` at width
192, `$exp_f32`, `$tanh_f32`, `$gelu_f32`, the contract's term `$trace_term_f32` on ruling 2's `$sm64_at`), and every pin of
section 9 equals the referee's, bit for bit, joined (`kernel.wasm`, H-W) and standalone (`gw.wasm`, H-S). All 16 `gw-logits`
files are sha256-equal across R-N, R-W, H-R, H-W and H-S (3,817,472 logits each); `S32`/`T2` is RATCHET's own posted
`be3b9838...3c41`. The layer norm is called through the read about the uniform axis and gives lib.rs's bits on every step.

| gate | reading |
|---|---|
| GW1 (H-W, H-S) | 61 rows each, 0 red: 4 input cores and `gwdraws.bin` equal their pins; 16 `gw-logits` files and their hex picks; `T4`'s steps 100 to 199 equal `T1`'s 0 to 99 on 4 cores; `gw-state` (S32, S64 on T2, 13 states x 256 steps) and picks; `gw-codes` (S32, S32P, 9,216 each); `gw-hash` (36,864) and the twelve; `gw-read` (1,700 cases); `gw-leaf` (4,110 inputs per leaf; 4,007 named, 0 differ); `gw-dot` (15) |
| GW3 (H-W, H-S) | 16 of 16 pins: R-N, R-W, H-R, H-W, H-S equal by sha256 |
| GW5 (H-W, H-S) | `gw-refuse` 34 of 34 rows equal (return, refusals, why); the overflow core refused at step 65 with why 5 |
| GW-SM (kernel half) | `$sm64_at(0, 1) = 0xE220A8397B1DCDAF`; the 36,864 hashes equal lib.rs's `splitmix` |
| GW4, module | `kernel.wasm` (233,201 B, sha256 `56f255de...5c89`): 0 imports, 0 `memory.grow`, `(memory 1206 1206)`, 1206 pages before and after on 25 instances; `gw.wasm` (5,518 B, sha256 `319939cf...a9c6`): the same at 126 pages; 38 GW functions, 1,866 instructions, every one on section 6's list; section 3's 13 f32 constants printed with their bits |
| GW4, earlier lanes | on the 1206-page kernel: 21 earlier pin and table files byte-identical by their sha256 files (S0 to L1, lane M, amendment 5, amendment 6), lane R's `pinsr.json` and `d5_table_s1x_r.wat` regenerated equal to git, 0 earlier pins, sha256 files, tables or TS call files changed in git; gates `gate.mjs`, `gate1r.mjs` (6 of 6), `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate4.mjs`, `gatel1.mjs`, `gatex.mjs` (XG1) green, `gate3p.mjs` in its recorded state (branch (b), the line equal to `S1P_RESULTS.md`'s); XR1 (5,540 calls), XK1 (13,312 calls), XA1/XA3/XA6/XA2 (6,371 calls; 2,340 pins, 0 differ); TSG1 (19 of 19 tables; sector 8,399, net 9,653, sixteen 991, words 1,963, refuse 100, every digest equal), TSG6 at 1206 pages; XC1 and XD1 green at 1206 pages |

## The plants (`logs/plantsgw.log`)

| plant | gate | caught |
|---|---|---|
| GWP1 (`0xBF58476D1CE4E5B9` written `...E5B8` in `01_splitmix.wat`) | GW-SM, GW1 (`gw-hash`, `gw-codes`, `gw-logits`) | yes, 39 red rows |
| GWP2 (`idx = (h rem_u atoms) + 1`) | GW1 (`gw-codes`, `gw-logits`) | yes, 36 |
| GWP3 (`$osum_dot_f32` from `n - 1` down to `0`) | GW1 (`gw-dot`, `gw-read`, `gw-logits`) | yes, 35 |
| GWP3b (CODE's `j` loop `3, 2, 1, 0`) | GW1 (`gw-codes`) | yes, 4 |
| GWP4 (the negation removed) | GW1 (`gw-codes`, `gw-logits`) | yes, 36 |
| GWP7a (an import) | GW4 | yes: imports 1 |
| GWP7b (a `memory.grow` in a dead function) | GW4 | yes: `memory.grow` 1, outside the list |
| GWP9 (`gw_step`'s `pos = 256` refusal removed) | GW5 | yes: the 257th step returns logits (`ret 1`, why 9 left from before) against the referee's refusal (why 3) |
| GWP12 (the read normalised) | GW1 (`gw-read`, `gw-logits`) | yes, 34 |

## What was fixed in the harness during the step (no gate, bar or pin moved)

- `step3_join.sh`'s first run (`logs/step3_join_run1.log`, job `113327-260acd`) ran `xa0.sh` before building `pinr`, which
  `xk0.sh` and `xa0.sh` run without building; `XA0` turned red on "pinr failed" alone, every other line green. The build moved
  ahead of `xa0.sh`; the rerun is the record.
- `build.sh` leaves `src/00_memory_gw.wat` out of any directory that also holds `00_memory.wat`, so the joined module is the
  same text it was; `build_gw.sh` builds `gw.wasm` from `00_memory_gw.wat`, `01_splitmix.wat`, `g0_goldworm.wat`.
- Every script that asserted 950 pages now asserts 1206 (93 occurrences in 22 scripts, history strings extended); no other
  change to them.

## Speed (decides nothing)

`S32` on `T2`, one thread, node v20: H-W 2.64 ms per byte, H-S 2.68 ms per byte (R-N 1.11, R-W 1.71, step 2).
