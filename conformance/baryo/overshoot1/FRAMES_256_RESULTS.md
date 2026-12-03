# The walk at 256 frames per unit: results

Run 2026-12-02 on the stake frozen the same day (`FRAMES_256_STAKE.md`); output `FRAMES_256_RUN.txt`;
instrument `engine/crates/holon-baryo/examples/frames_256.rs`. Campaign 24. Branch **B5: every
statement holds.** 460,800 frames at the top rung; 18 seconds on one core.

## What was found

At 256 frames per unit the fixed-duration walk gives the first-order coefficient `-0.09842` at
`K = 10`, `kappa = 0.1581`, against the prediction `-0.09841`. The Richardson value is `-0.098383`,
`2.2e-5` from the prediction; at 128 frames it was `7.6e-5` away.

The walk's excess over the prediction falls by a quarter per doubling of the frame count: it is
second order in one over the frame count.

| K | ratio of the excess, 256 to 128 | 128 to 64 |
|---|---|---|
| 10 (five cells) | `0.220` to `0.237` | `0.260` to `0.264` |
| 46 (five cells) | `0.262` to `0.266` | `0.275` to `0.276` |

## The stakes

- **F1.** The ratio is in `[0.22, 0.29]` at all ten included cells. Holds; the smallest, `0.2202`, is
  at the edge, at the cell with the smallest excess (`K = 10`, `kappa = 1`).
- **F2.** `|R(256) - a| = 2.24e-5`, under half of `7.58e-5`; `R(256)` rounds to `-0.0984`. Holds.
- **F3.** The order is closer to one than at the rung below, at every cell (`1.0011` from `1.0039`
  at `K = 10`; `1.0070` from `1.0235` at `K = 46`). Holds.
- **F4, F5.** Signs agree at the ten cells; ten of twelve cells are included. Hold.
- **Plants.** The banked ladder's ratio is `1.000` at every cell, never in the band. Caught.

## A note on the K = 10 ratios

At `K = 10` the ratio has gone below a quarter (`0.237` to `0.220`). The excess there is `1e-5` to
`3e-6`, and the prediction it is measured from is itself known to `2.5e-7`. The next rung would say
whether the prediction's own error is what is being read.
