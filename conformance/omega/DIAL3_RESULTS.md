# DIAL-3 results: the constant drive, converged

Run 2026-12-02 on the stake frozen the same day (`DIAL3_STAKE.md`); output in `DIAL3_RUN.txt`;
instrument `engine/crates/holon-closure/examples/dial3.rs`. Campaign 105. Branch **B5: every stake
holds.**

## What was found

A constant push on one axis moves the three placement shares by `+d, -2d, +d`, and the curve of `d`
against the push's strength belongs to the model, not to the length of the history. It rises, turns
near strength `0.025`, and changes sign at `0.0503`.

| strength | first share | second share (the double-step frame) | third share |
|---|---|---|---|
| 0.01 | `+0.000290` | `-0.000579` | `+0.000290` |
| 0.03 | `+0.000451` | `-0.000903` | `+0.000451` |
| 0.04 | `+0.000304` | `-0.000608` | `+0.000304` |
| 0.06 | `-0.000421` | `+0.000842` | `-0.000421` |
| 0.08 | `-0.001559` | `+0.003118` | `-0.001559` |

Three-point estimate from `T = 512, 1024, 2048`. The first and third shares agree to the last printed
digit at every strength.

## The stakes

- **F0.** Undriven shares: `0.333129, 0.666519` at the shortest pair, `0.333321, 0.666657` at the
  longest, `0.333333, 0.666667` by the three-point estimate. Holds.
- **F1.** At `0.03` and `0.06` the longest pair agrees with the middle pair within `0.000029` on every
  share, against bars of `0.000062` or more. DIAL-2's difference at `0.06` was `0.000116`; the ratio of
  the two differences is `4.0`, the fall expected of a remainder in `1/T^2`. Holds.
- **F2.** The second share is negative at `0.04` and positive at `0.06` in all four estimates
  (`-0.000614, -0.000610, -0.000609, -0.000608`; `+0.000836, +0.000841, +0.000842, +0.000842`). Holds.
- **F3.** First and third shares equal within `0.0 %` at `0.01, 0.03, 0.08`. Holds.
- **Plant.** The same push on all three axes alike moves no share by more than `0.000013`. Caught.

## The turn

The zero of the second share is between `0.050000` and `0.050625`. A quadratic through the shifts at
`0.01` and `0.03` puts the zero at `0.0516` and the turn at `0.0258`; the measured zero is `0.975` of
that. The curve is a parabola in the strength to 2.5 %, with linear and quadratic terms of opposite
sign: the share's first derivative with respect to one axis's total phase is small at `Phi = 2` beside
its second.

## What it does not say

The curve is the 16-mode set's at `Phi = 2`. The reviewer's 8-mode set at the same `Phi` shows no turn
below `0.07`. No laboratory field is claimed to act as such a drive.
