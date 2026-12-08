# DRIFT-1 results, part 1: the mode arm and the time-boundary arm

Stake `DRIFT1_STAKE.md`, amendment `DRIFT1_AMEND1.md`, ruling `DRIFT1_RULING1.md`. Instrument at commit 10559da8. Run 2026-12-04 at lattice 32 and at 16; read under gate set `modes`, 17 of 17 green at both. Branches and VALUES lines are the same at 32 and 16. Outputs: `drift1_runs/`. The packet arm (P9, line PKT) is unread; it waits on the lean walker of ruling 1 item 6.

## Values

Drive: the turn angle on one axis scaled by `1 + lambda`; the walk's speed limit on that axis becomes `1 + lambda` cells per frame. 300 non-edge (pattern, axis) pairs.

| quantity | value |
|---|---|
| speed change along the driven axis per unit lambda, fastest | 0.666550 of light's speed, at m32 = [4, 8, 20], axis 2 (rescale part 0.288675, dispersion part 0.377875, same sign) |
| the same, slowest | 0.091683, at m32 = [4, 8, 28], axis 1 |
| largest and smallest full first-order response, cells per frame per unit strength | 1.362758 and 0.223610 |
| drift over one swing cycle of 64 beats, strength 0.0125 / 0.025 / 0.05, median | 0.0180 / 0.0720 / 0.288 cells |
| the same, largest | 0.0508 / 0.203 / 0.814 cells |
| part of the swing drift odd in the strength (exact product), largest at 0.05, 64 beats | 9.5e-4 cells; halves with each doubling of the cycle |
| reversal-odd drift of the ratchet, largest at 0.05, 64 beats | 0.0126 cells; ratios 0.57 and 0.49 per doubling of the cycle |
| reflection at a sudden time boundary, strength 0.0125 / 0.025 / 0.05, largest | 1.07e-3 / 4.33e-3 / 1.77e-2 |
| the same, median | 4.85e-5 / 1.99e-4 / 8.34e-4 |
| ramp length at which the reflection has fallen to a tenth | 3 beats for all 300 pairs (median 0.75 of the pattern's own period) |
| reflection of the reference pattern at light's speed, k = (0.3, 0, 0) | 0 at every strength |
| reflected velocity against minus the transmitted one | equal in every component; largest angle 2.1e-8 rad |

## Branches

| line | branch | read |
|---|---|---|
| D | D-GENERIC | 300 of 300 pairs drift off the driven axis as well |
| Z | Z-FLOOR | largest 1.3628 inside [0.5, 3]; smallest 0.2236, not below 0.05 |
| O | O-DIFFER | 28 of 28 orbits depend on which axis is driven |
| CH, CH2 | CH-NONE, CH2-NONE | the drift does not follow the turn fraction |
| SER | SER-SLOW | 204 of 300 (0.68) have the second order under a tenth of the first; staked 0.90 |
| NA | NA-DECAYS | ratios 0.62, 0.42, 0.40, 0.47 (M_res); 0.57, 0.49, 0.48, 0.49 (M_rt) |
| LK | LK-OTHER | 5.38 (window 3.2 to 4.8) and 22.44 (window 2.5 to 6): the leakage falls as the fourth power of the cycle length or faster, not the second |
| RAT | RAT-SMALL | 300 of 300 |
| TB1 | TB-NOT | 281 of 300 ratios inside [3.6, 4.4]; 19 outside, from 3.465 to 4.883 |
| TB2 | TB-FAST-ONLY | 0 of 900 cases keep a tenth of the reflection at a 16-beat ramp |
| TB3 | TB-RETRACES | the reflected part goes back the way the pattern came |

Predictions met: P2, P3, P4, P4b, P6, P8, TB2, TB3. Not met: P1 (no pair has a response below 0.05: every pattern responds), P5, P7, TB1.
