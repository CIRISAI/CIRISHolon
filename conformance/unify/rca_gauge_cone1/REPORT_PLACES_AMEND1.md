# RCA-COLLECTIVE-1, RCA-PAIR-RETURN-1 and A5's walk-dependent runs, made again at Lean's places

Made under SPEC_READER amendment 1 (`engine/kernel/SPEC_READER_AMEND1.md`, commit baa0639e, the research lead's
ruling of 2026-12-21, "Derive and amend"). The amendment moves the family's pulses to Lean's strata. In
`engine/kernel/collective.mjs` the pulse now follows sub-steps 2 and 3 of each frame (`r===1||r===2`, was
`r===2||r===3`). The causal side of `clusters.mjs` and `collective_boxes.mjs` becomes `min(L, 12 beats + 2)`, which
was `min(L, 12 beats)` (amendment item 2.2). The code change is in the worktree, uncommitted: `collective.mjs`
6a0e7674, `clusters.mjs` bc910995, `collective_boxes.mjs` a6021439, the digests item 2.2 names. The collective
kernel `kernel_collective_simd.wasm` holds no schedule and keeps 5c09dbb3. The banked records stay the records of
the old places.

## The finding

Every gate is green and every plant is convicted at the new places. The two-beat responses move: the labelled
reference and the occupation calculation move together and still agree to 3.41e-13. One beat at fixed side counts
the same. Every count row at side 12 comes out equal to the bit. The count rows at L = 18 and 24 change because the
causal side grows from 12 to 14 there. The pulses play no part in that change.

| quantity | regime | old places (banked) | Lean's places (amendment 1) |
|---|---|---|---|
| largest labelled-vs-occupation error, collective gates | N = 1..6, L = 4..12, 1 or 2 beats, theta pi/24, Q -1/3, source 0.013 | 3.41e-13 (N = 1, L = 6) | 3.41e-13 (N = 1, L = 6; equal to the bit) |
| norm drift, collective gates | the same | at most 8.88e-16 | at most 1.11e-15 |
| missing tag exchange (plant) | N = 3, L = 6, 2 beats, rank 2 | 8.338 | 7.840, convicted |
| link and addition agreement with `channels.mjs` | N = 2, L = 4, 2 beats, twist 0.17 | 8.08e-15 and 5.90e-14 | 9.12e-15 and 4.996e-14 |
| complete three labels, labelled reference | L = 12, N = 3, rank 2, 1 beat, 187,056 amplitudes, 388.875 MiB | 2.27e-14 | 5.68e-14 |
| two-label transverse probe, tangentNorm2 | 1 beat, N = 2, L = 6, 12, 18, 24 | 1.000837, 13.927637, 23.807934, 28.580141 | 1.000546, 13.927597, 23.807877, 28.580100 |
| the same, abs normHessian | the same | at most 5.05e-12 (L = 24) | at most 4.53e-12 (L = 18) |
| pair return full depth vs labelled | N = 1..6, L = 4 or 6, 1 or 2 beats | 1.14e-13 | 1.42e-13 (N = 4, L = 4) |
| dropped opposite pair; dropped second transfer (plants) | N = 3..6, L = 4, 6 | 0.03184; 0.02096 | 0.04092; 0.03027, both convicted |
| held-out error, depth 1 and depth 2 | N = 6, L = 4, 1 beat | 9.18e-4; 1.64e-5 | 4.566e-3; 4.58e-5 |
| one transfer, actual largest discrepancy | N = 3, L = 12, same parity, 1 beat, 2,600 amplitudes, 3.25 MiB | 3.203e-6 | 2.141e-6 |
| two transfers vs labelled | the same | 2.27e-14 | 5.68e-14 |

Count rows: density 1/72, one beat, 20 sampled populations, theta pi/24, Q -1/3.

| quantity | L | old: side 12 | new host: side min(L, 14) | new places, side forced to 12 (scratch copy) |
|---|---:|---|---|---|
| population tail | 12 | 1.05e-15 | 1.05e-15 (side 12) | 1.05e-15 |
| | 18 | 9.72e-12 | 2.772e-8 (side 14) | 9.72e-12 |
| | 24 | 3.577e-11 | 8.198e-8 (side 14) | 3.577e-11 |
| rank one, largest bound | 12 | 1.109 | 1.109 | 1.109 |
| | 18 | 1.236 | 1.786 | 1.236 |
| | 24 | 1.268 | 1.833 | 1.268 |
| one transfer, largest bound | 12 | 0.11094 | 0.11094 | 0.11094 |
| | 18 | 0.12121 | 0.12018 | 0.12121 |
| | 24 | 0.123791 (0.12380) | 0.122997 | 0.123791 |
| A5 DSTAR (a4a_profile.mjs, side 12 hard-coded) | 12, 18, 24 | 15, 17, 17 | not read at side 14 | 15, 17, 17 |

The side-12 column equals the banked rows to the last printed digit. Each row is the same double. The scratch
copy is `collective_boxes.mjs` with `12*beats+2` set back to `12*beats` and its import pointed at the amended
`collective.mjs` (`/tmp/claude-0/s/139123152730/scratchpad/work/amend1/collective/boxes_side12.mjs`, `side12.mjs`,
output `side12.out`). The copy is not part of the record; it exists only to separate the side from the places.

## A5 (OMITTED-BOUND), its walk-dependent runs

- **LOOSE (column E).** Runs 1 and 2 (`a5_heldout.mjs`, 4 workers forward and 1 worker reversed) give equal
  numbers. Each has 4 records on the boxes N = 3 L = 4, N = 3 L = 8 and N = 4 L = 6, 1 beat, source 0.013, theta
  pi/24, Q -1/3. The 34 informative components range in ratio from 6041.98 to 5.851e7 (median 57602.8); the old
  places gave 5223.25 to 1.632e7 (median 70108.8). The 12 informative joints range from 5869.81 to 2.891e6
  (median 17894.5); the old places gave 5088.18 to 3.813e6 (median 17413.4). There is no violation. The bounds are
  the same doubles, because they are counted. Only the measured deltas moved. LOOSE reads HELD on these runs.
- **G-HELD.** 46 informative, 0 violations, smallest ratio 5869.81 (was 5088.18). Its plants are convicted: run 1
  on N = 3 L = 4 (12 of 12, scale 4.550e-8, was 2.475e-8), run 2 on N = 4 L = 6 (22 of 22, scale 1.883e-10, was
  1.171e-10). G-JOINT is green and its plant is convicted. Column K is read on no box, as before.
- **The a4a profile and DSTAR.** `a4a_profile.mjs` hard-codes `side=12` (line 27) and takes its depth-1 samples at
  side 12. It takes them with `pairReturn`'s counted layer norms. The pulse places do not enter those. It was run
  as it is. G-REPRO against the banked `pair_return.out` rows reads 2.78e-17, which is green. The plant (theta
  pi/12) is convicted at 1.857. G-COPY-A4A is EXACT 26 and green, and G-COMPLETE is 627 of 627 and green. The
  profile logs of runs 1 and 2 equal the amendment-3 logs line for line, except for the table's file name and the
  timestamps. DSTAR reads 15, 17 and 17 at L = 12, 18 and 24, with r2 = 1.0458467978354783e-7,
  1.921559131759481e-7 and 5.260917026127884e-7. Each table differs from the amendment-3 table on 3 sample lines
  and the meta lines. The sample is n = 16 at d = 1, base 0.028364893527237253 against 0.028364893527237228, a
  difference of 2.5e-17. The runs differ in Node version: v26.3.0 for the banked runs, v22.23.5 now.
- **What the hard-coded side reads at the amended cone.** The amended boxes put L = 18 and 24 at side 14. There
  the population tail alone gives `144 tail` = 3.99e-6 at L = 18 and 1.181e-5 at L = 24, against the 1e-6 bar. No
  depth up to 19 meets the bar there. This is arithmetic on the tail with `limit = 20`. It is not a DSTAR read.
  DSTAR at side 14 needs a profile on side-14 samples (S = 7, V = 343). That copy is not made here.
- **Hard-coded in `collective.mjs` of the bench (`rca_gauge_cone1/collective.mjs`).** The rank 2 to 8 resource
  forecast fixes `(63/64)**191`, which is side 12 at L = 24. It prints the same numbers, for example 2.619e-6 at
  rank 7 and 3.322e-7 at rank 8. Those numbers stay the side-12 forecast.

## Timing

The rank-one batch over the three large targets took 26.27 s with four workers. It took 1.330 s on the banked run.
The one-transfer batch took 77.37 s; it took 3.444 s before. The load average was 1.26 at the start of the
collective run and 6.08 at its end. It was 5.76 at the start of the pair run and 10.23 at its end. Other workflows
shared the 4-core machine. Each job is also larger at side 14: rank one at 26,032 amplitudes and 45.125 MiB (was
16,380 and 28.4375), one transfer at 50,656 amplitudes and 51.6875 MiB (was 32,112 and 32.6875). These timings are
not a read.

## Files

Run from the worktree root under `nice -n 19`, one at a time, Node v22.23.5, 4 cores, 2026-12-21T21:20:40Z to
21:26:39Z:

- `rca_gauge_cone1/collective_places_amend.out`: `node conformance/unify/rca_gauge_cone1/run.mjs collective --bench`
- `rca_gauge_cone1/pair_return_places_amend.out`: `node conformance/unify/rca_gauge_cone1/run.mjs pairs --bench`
- `a5_runs/logs/run1_a5_heldout_places_amend.log`: `a5_heldout.mjs --workers 4 --read`
- `a5_runs/logs/run2_a5_heldout_places_amend.log`: `a5_heldout.mjs --reverse --workers 1 --read`
- `a5_runs/logs/gates_a4a_profile_places_amend.log`: `a4a_profile.mjs --gates-only --candidate K2`
- `a5_runs/logs/run1_a4a_profile_places_amend.log`, `run1_table_places_amend.jsonl` (+ `.unfixed.jsonl`):
  `a4a_profile.mjs --candidate K2 --table ...`
- `a5_runs/logs/run2_a4a_profile_places_amend.log`, `run2_table_places_amend.jsonl` (+ `.unfixed.jsonl`):
  `a4a_profile.mjs --reverse --candidate K2 --table ...`

`read_runs.sh` was not used: it changes to `/Users/macmini/CIRISHolon-wt/fwd-b` and overwrites `logs/run{1,2}_*.log`.
No banked script or record was edited.
