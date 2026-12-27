# Line "count": the count with the walk's step right (S5c, brief 33, #546)

State at 23:20 UTC, 27 December. The module, the referee, the pins, the gate and its faults are built. G0, G1 and
G3 to G6 are green. **G2 is red on 60 ps a step: +1.17% apart at the most, the bar 1%.** The brief's own next step
for it (part 6, FS3: 120 ps a step) runs in the queue now, then the planted faults, then the rows heard again.

W = /tmp/claude-0/s/584917408965/scratchpad/tmp/gap/build/count, K = the worktree's engine/kernel.

## Built (worktree wt/b_count, uncommitted)

- `engine/kernel/briefs/STEP.md`: brief 33, seven parts, bars first, and its amendments, each dated by its cause.
- The referee: `crates/holon-kernel-ref/src/water5/count5c.rs`, `src/water5c.rs`, test `tests/kernel5c_ref.rs`,
  example `examples/pin5c.rs`. Two lines register them (`src/water5.rs`, `src/lib.rs`).
- The module: `src_s5c/00_memory.wat`, `src_s5c/9v_count5.wat` (a fork of `src_s5n/`), `build_s5c.sh`,
  `kernel_s5c.wasm` (295,414 bytes, sha256 8404bfcf...b53a).
- `pins5c.json` (395 records, 4 scripts), `pins5c.sha256`, `PINS5C_SHAPE.md`, `scripts5c.mjs`.
- `gate5c.mjs` (G1 to G6; `--walk MODULE [--heard FILE] [--ps N]`, `--no-walk`, `--no-cost`), `plants5c.mjs`
  (nine faults; `--walks DIR FILE [--ps N]`, `--one`).
- `COUNTED_RESULTS.md`: the paper of TIP4PQ/2005 cited by name; the lines on ice that #548 names. The step's
  section and the restated table are not in it yet.
- S5n's module, sources and pins are untouched (G6 checks 8 files by their digests).

## Tests

| test | bar | reading | |
|---|---|---|---|
| G0 the referee's own | 6 of 6 | `kernel5c_ref`: 6 passed; sums within 1.1e-16 and 1.7e-16; closed forms within 0.21% and 0.09% | pass |
| G1 the pushes, 10 ps at 5 fs, 240 waters of law 7 | 1.5% each | +1.03%, −0.44%, +0.12%, −0.26% (travel, turnings x, y, z); over the walk's 60 ps +0.36, +0.58, +0.57, +0.07% | pass |
| G2 three steps, 60 ps each | every pair within 1% | 2.5668 ± 0.0058 (5 fs), 2.5836 ± 0.0056 (2.5 fs), 2.5971 ± 0.0125 (1.25 fs) kJ/mol: +1.17% at the most | **miss** |
| G3 a step of zero | by bits | 396 records of S5n's 5 scripts | pass |
| G4 bits | by bits | 395 records of 4 scripts | pass |
| G5 two frequencies | 0.5% | within 0.09% | pass |
| G6 the rest | | 9 refusals move no byte; 199 exports, no import, 1,613 pages; 8 files by digest | pass |
| FS2 the places' heat, bath 300 K, 5 fs | 1.5 K from 294.7 | 295.29 K | met |
| FS6 a count on 1,200 waters | 2 ms | 1.16 ms, the median of five processes | met |

The gate without walks: `S5c kernel gates: 4/4 (791 records)`. With the walks of 60 ps: `5/6`.

## What G2's miss is made of (read from the kept sums, W/gate/parts.txt)

- The count of the 1.25 fs walk rises inside its own 60 ps: 2.53, 2.55, 2.54 kJ/mol in its first three parts and
  2.60 to 2.63 in its last six. One walk at one step moves by 3.5%. The bar between the steps is 1%.
- The bath's reading holds a part that is no motion of a rigid water: the sites' speeds are chords of a turning. The
  takes' own heats sum to 0.36% less than the bath's reading at 5 fs, 0.09% at 2.5 fs, 0.02% at 1.25 fs. Counted at
  the takes' own heat over `u_heat(4)` (on trial, W/gate/own_heat.mjs) the three stand 2.5750, 2.5856, 2.5976:
  0.87% apart at the most. G1's offsets over 60 ps fall by the same 0.36%.
- Each motion's own heat over `u_heat` times the places' heat, 60 ps: −0.26, −0.58, −0.59, −0.23% at 5 fs. The ear
  with each motion's own heat stands within 0.16% of the pushes for every motion at every step.

## Rows heard again (W/rehear)

- W1:0.03 (steam, 750, 660, 580 K): the pass's unit by its calls, steps, digests and 117 numbers by bits. Right over
  read on the motions' sums: −2.43 ± 0.19, −3.17 ± 0.26, −2.89 ± 0.18% of the free energy.
- R2:5:0 (ice) runs. R3:5:0 (liquid) and five more units wait in the same job.

## Not done yet

The gate at 120 ps; the plants' full run; the liquid's and ice's rows; the factor's function; the 102 rows restated;
the chain on them; `S5C_RESULTS.md`; the step's section of `COUNTED_RESULTS.md`.
