# PERIOD-SPEEDS-1 results: how fast the returning patterns move, period by period

Stake `PERIOD_SPEEDS1_STAKE.md` (6f49019d), committed alone before the code and reviewed once
(clean; the reviewer's checks were on lattices of 20 and 28 and on random momenta). Code
`engine/crates/holon-closure/examples/period_speeds1.rs`; output `PERIOD_SPEEDS1_RUN.txt`. Run
2026-12-03. G1 and G2 hold, P1 to P3 hold, the plant is caught: outcome A.

## The result

**On the frame the patterns that return after 8, 16 or 32 frames all move at exactly light's speed.
The patterns that return after 3 or 6 frames all move at one speed, `0.816497 = sqrt(2/3)` of
light's, with at most `0.577350 = 1/sqrt(3)` along any one direction. Period 4 holds everything
from rest to light, and the 368 modes at rest are all of period 4. Nothing moves faster than one
cell per frame.**

Speeds in cells per frame, light `= 1`. Periods 1 and 2 sit on a cone and have no single velocity.

| period (frames) | modes | at rest | speed along one axis | `|v|` |
|---|---|---|---|---|
| 3 | 48 | 0 | `0` to `0.577350` | `0.816497` |
| 4 | 5,768 | 368 | `0` to `1` | `0` to `1` |
| 6 | 48 | 0 | `0` to `0.577350` | `0.816497` |
| 8 | 48 | 0 | `0` to `1` | `1` |
| 16 | 96 | 0 | `0` to `1` | `1` |
| 32 | 192 | 0 | `0` to `1` | `1` |
| never | 26,560 | 0 | `0` to `0.980048` | `0.064657` to `0.990253` |

## Beat P

| period (beats) | modes | at rest | speed along one axis | `|v|` |
|---|---|---|---|---|
| 3 | 72 | 0 | `0.175940` to `0.433013` | `0.324082` to `0.511443` |
| 4 | 720 | 0 | `0` to `1` | `0.255122` to `1` |
| 6 | 72 | 0 | `0.016510` to `0.560841` | `0.272666` to `0.623391` |
| 8 | 96 | 0 | `0` to `1` | `0.333333` to `1` |
| 16 | 192 | 0 | `0` to `1` | `0.333333` to `1` |
| 32 | 384 | 0 | `0` to `1` | `0.333333` to `1` |
| never | 31,216 | 0 | `0.000025` to `0.971465` | `0.027054` to `0.990027` |

Beat P has no mode at rest. Its slowest returning pattern moves at `0.255122`; its patterns of
period 8, 16 and 32 run from a third of light's speed to light's.

## Checks

| check | value | bar |
|---|---|---|
| G1 period counts equal MASS-PERIOD-1's | frame and beat P | equal |
| G2 central difference against `sin k_a cos k_b cos k_c / sin omega` | `4.9e-10` | `1e-6` |
| P1 largest speed along an axis | `1.000000000` on both | `1 + 1e-6` |
| P2 the frame's modes at rest | `368`, all period 4 | `368`, all period 4 |
| P3 (mode, axis) pairs at light's speed | `360`, none off the axes | none off the axes |
| plant: beat P undivided | `3.000000001` | must exceed the limit |
