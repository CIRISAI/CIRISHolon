# READ-TURN-RULE: the neutrino rule written in a reader's turn, against the record's own turn in one pass

`lean/CIRISHolon/ReadTurnRule.lean` (6 theorems, zero errors, no `sorry`; the plant `turnRule (pi/4) = 5` refused). Campaign
118. Proved statements only.

## The identity (proved)

With `v = tan (pi/4 - theta)`, the rule `4 / (1 - v)^2` equals `2 (1 + sin 2 theta) / (1 - cos 2 theta)` wherever
`sin theta != 0` and `cos theta + sin theta != 0` (`rule_turn`, on `tan_quarter_sub`: `tan (pi/4 - theta) =
(cos theta - sin theta)/(cos theta + sin theta)`). The denominator `1 - cos 2 theta` is the strength of a read that turns its
reader by `theta` (`NuShareStrength.strength`). At the turns of 1, 2, 3, 5 and 6 frames of `pi/12` the right side is
`12 + 6 sqrt 3`, `4 + 2 sqrt 3`, `4`, `12 - 6 sqrt 3`, `1` (`turn_values`). The pair's dose ratio
`(1 + v)/(1 - v)` is `cos theta / sin theta` (`dose_ratio_cot`); at `theta = pi/12` it is `2 + sqrt 3`.

## Is `v = tan (pi/4 - theta)` the record's own relation? No.

The record's pass (`NuPass`: the read at light's speed stays on a pattern moving at `v` along its line for
`1 / (1 - v)` frames, NU-PASS-2: frames) turns a reader at `pi/12` a frame by `theta_pass (v) = (pi/12) / (1 - v)` in one
pass (`pass_turn`). That is not the identity's `theta (v) = pi/4 - arctan v` (`pass_not_identity`):

| row | `v` | the identity's `theta` | the record's pass turn |
|---|---|---|---|
| third, with the read | `1/sqrt 3` | `pi/12` (one frame) | `pi (3 + sqrt 3)/24 = 0.1972 pi` |
| rest | `0` | `pi/4` (one beat) | `pi/12` |
| lightest, against | `-1` | `pi/2` (two beats) | `pi/24` |

The record's pass turn grows with `v`; the identity's turn falls with it. The identity holds because the rows' speeds
along the line are tangents of multiples of `pi/12` (`1 = tan (pi/4)`, `1/sqrt 3 = tan (pi/6)`, `0 = tan 0`); with
`v = tan (pi/4 - theta)` the rule is rewritten in `theta`. On the record's definitions it is a coincidence of the angles:
no theorem on the record makes the rule's `v` the reader's turn. `BEAT_ROWS.md` is unchanged by it.
