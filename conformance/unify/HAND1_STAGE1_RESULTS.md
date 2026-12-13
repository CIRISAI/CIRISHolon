# HAND-1, stage 1: results

Stake `HAND1_STAKE.md` with amendments 1 to 6. Kernel stage A of HAND-1, the drivers `hand1_drive2/3/4.mjs`, the
reader `engine/crates/holon-unify/examples/hand1_read.rs`. Lines in `hand1_runs/stage1_*.txt` and
`stage1_amend5_list0_long.txt`; the read in `hand1_runs/STAGE1_READ.txt`. Taken 2026-12-12 and 2026-12-13.

## The result

**Light's one-loop response on the beat runs with the regulator: outcome 2, RUNS. Its logarithm is
`L = -1.92640`, the same on all six pairs to `7e-5`, against amendment 1's `-1.845477` derived from the 35 of the
beat's 36 cones that are slower than light: within 5 % on every pair, AS DERIVED.** Amendment 1 forecast RUNS with
that logarithm before any integral was taken; the read is a hit under amendments 5 and 6.

| pair `(q along, link)` | `L` (6 points) | `L` (5 points) | `L` (half tolerance) |
|---|---|---|---|
| 0, `A_1` plus | `-1.926425` | `-1.898258` | `-1.926423` |
| 0, `A_2` minus | `-1.926359` | `-1.898159` | `-1.926409` |
| 1, `A_0` minus | `-1.926411` | `-1.898257` | `-1.926409` |
| 1, `A_2` plus | `-1.926366` | `-1.898163` | `-1.926420` |
| 2, `A_0` plus | `-1.926427` | `-1.898271` | `-1.926425` |
| 2, `A_1` minus | `-1.926410` | `-1.898255` | `-1.926409` |

Mean `-1.926400`; `|L| / 2 = 0.963`, more than `10 N_L = 0.282` clear of zero on every pair. The 5-point fits sit
`0.028` above the 6-point fits, which is `N_L`; the two polarisations carry one logarithm (amendment 1).

## The gates

- G-H1c, the single frame: 108 integrals, largest `|E2|` `8.81e-11` of its bar. Green.
- The forward beat: 108 integrals, `29,869,428,736` evaluations, 0 boxes at the depth cap; the reversed beat 108,
  none capped.
- G-H5: `N_L = 0.028203` against `0.0369`. Green.
- G-H7: the three axes' `L` spread `6.1e-5` (plus) and `5.2e-5` (minus) against `N_L`. Green.
- G-H6: the reversed beat's `L` within `5.5e-5` of the forward's. Green.
- G-H3, the longitudinal static link: `|E2| / (3 q^2)` at `q = 0.05` is `2.1e-8` to `2.4e-8` against
  `1e-3 |Z_B| = 2.2e-5`; the ratio between `q = 0.2` and `q = 0.1` is `3.122`, `3.051`, `3.073` in `[3, 6]`, resolved
  at `3e-6 q^2` (spread `0.071`). Green, under amendments 5 and 6.
- The plants of amendment 4 in the reader: P-H5 turns G-H7 red, P-H7's second form turns G-H5 red, P-H6 fires RUNS;
  amendment 5's resolution check convicts stage 1's coarse lines (spread `0.426`).

Every branch that fired: stage 1's first read, NOT READ (G-H3 red at `3e-5 q^2`, the ratio read below the
integrator's floor); amendment 5's first tightening, UNRESOLVED on the ratio between `q = 0.1` and `0.05` (spread
`0.422`, reported: `3.395`, `3.544`, `3.122`); under amendment 6, RUNS.

## What it says

Light on the beat does not have one price at one loop: its deficit carries the logarithm of the 35 slow cones, as
derived (`CONE_COUNT.md`, `ConeCount.lean`). The electron's price `X_F = 0.0205139` has no such logarithm. For the
two to give one speed, something has to stop the 35 cones' running for light while leaving it massless: the read's
turn as a mass between a thing and its mirror does exactly that, zero at the origin and nowhere else
(`HAND5_NOTE.md`, `WilsonRead.lean`, `ReadLaw.lean`).

## Owed

- Light's price with the read's masses on the 35 cones (HAND-5), staked on this stage's integrals.
- The read's turn `δ` and axis `χ` from the walk; the width is derived (`ReadWidth.lean`).
- The replay amendment 6 names: G-H3's lines at `3e-7 q^2` and the reversed beat's at `3e-6 q^2`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ.

- M-PLANT-OBS, M-PLANT-SECTOR: the plants are amendment 4's, each nonzero in the sector the plant acts on, all caught.
- M-BAR-FROM-THE-READ: G-H3's resolution condition was narrowed after the read was seen (amendment 6), and is said so
  above and there.

witness: `CIRISHolon.ConeCount.all_36`, `CIRISHolon.StraightLine.step2_three_frames_one_beat`.
