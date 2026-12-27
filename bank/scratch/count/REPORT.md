# Line count: the count with the walk's step right (S5c, brief 33, #546)

State at 22:05 UTC: the module, the referee, the pins, the gate and its faults are built. G0 and G3 to G6 are green.
G1 and G2 (the walks) and the pass's units heard again wait in the queue; nothing of them is read.

## Built (worktree wt/b_count, uncommitted)
- `engine/kernel/briefs/STEP.md`: brief 33, seven parts, bars first; its amendments at the end, written before G1
  and G2 were walked.
- The referee `crates/holon-kernel-ref/src/water5/count5c.rs`, its scripts `src/water5c.rs`, the pin writer
  `examples/pin5c.rs`, the test `tests/kernel5c_ref.rs`; two lines of registration in `src/water5.rs` and `src/lib.rs`.
- The kernel `engine/kernel/src_s5c/` (a fork of `src_s5n/`, which stays byte for byte), `build_s5c.sh`,
  `kernel_s5c.wasm` (295,414 bytes, sha256 8404bfcf…b53a), `pins5c.json` (395 records, sha256 bc0685c8…4031),
  `pins5c.sha256`, `PINS5C_SHAPE.md`, `scripts5c.mjs`, `gate5c.mjs`, `plants5c.mjs`.

## Tests read so far
| test | bar | reading | |
|---|---|---|---|
| G0 `kernel5c_ref` | 6 of 6 | 6 passed: the two sums within 1.7e-16 of the host's; closed forms within 0.21% (bar 0.5%) | pass |
| G3 a step of zero | by bits | 396 records of pins5n.json's 5 scripts are this module's with the step at zero | pass |
| G4 bits | by bits | 395 records of 4 scripts | pass |
| G5 two frequencies | 0.5% | within 0.09% of the closed forms; the weight left out moves a free energy by 3.7% | pass |
| G6 the rest | | 9 refusals move no byte; 199 exports, no import, 1613 pages; 8 files by their digests | pass |
| FS6 the cost | 2 ms, median of five | a count 1.16 ms on 1,200 waters (S5n's 0.93 ms in one process) | met |
| G1 the pushes, G2 three steps | 1.5%, 1% | in the queue | not read |

`node gate5c.mjs --no-walk`: `S5c kernel gates: 4/4 (791 records)`.

## On trial so far
- The lead's chain on a copy of the pass (`chain/base`) gives the lead's counted readings, counted sheet and table by
  bytes (40 s).
- A probe with every factor at 0.95 (`chain/flat95`): the classical side stays by bytes; the density at 300 K stands
  1.86% under the classical one (2.01 on main), the heat of boiling 7.71 kJ/mol less (8.12), ice melts 30.3 K lower
  (31.4). It is a probe of the chain and no restating.

## Not done yet
- G1 and G2: the gate's walks (`gate/walk_job.sh`, in the queue since 21:46).
- The units heard again by both counts (R3:5:0 in the queue since 21:37; then R2:5:0, steam, ice's sides).
- The factor's functions, the 102 rows restated, the table as on main and restated.
- `S5C_RESULTS.md`, the corrections of `COUNTED_RESULTS.md`, the plants' full run.
