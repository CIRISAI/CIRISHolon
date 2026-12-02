# DIAL-1 results: can a slow drive move where a read falls?

Stake `DIAL1_STAKE.md` (32ced29d, frozen after one adversarial review, committed alone).
Instrument `engine/crates/holon-closure/examples/dial1.rs`; full output `DIAL1_RUN.txt`. Run 2026-12-02.

**Branch B4 by the stake's letter: D0, D1, D3 and the plant hold; D2 fails.**

| drive | `dF_1` | `dF_2` | staked | |
|---|---|---|---|---|
| none | `F_1 = 0.333129` | `F_2 = 0.666519` | D0 | holds |
| even, `eps 0.06`, `phi = 0` | `-0.000042` | `-0.000041` | D1, below `0.0007` | holds |
| even, `eps 0.06`, `phi = pi/2` | `+0.000018` | `+0.000026` | D1 | holds |
| still, axis 1, `eps 0.03` | `+0.000509` | `-0.000399` | | |
| still, axis 1, `eps 0.06` | `-0.000267` | `+0.000569` | D2, above `0.0007` and 1.6 to 2.4 times the `0.03` value | fails: `0.000569`, ratio `-1.43` |
| swinging, axis 1, `eps 0.05`, `phi = 0` | `+0.001811` | `-0.001836` | | |
| `phi = pi/2` | `-0.000601` | `+0.000612` | | |
| `phi = pi` | `-0.001702` | `+0.001726` | | |
| `phi = 3 pi/2` | `+0.000415` | `-0.000425` | D3: amplitude above `0.0007`, alternating part under 30 % | holds: `0.001829`, `4.0 %` |
| still, all axes, `eps 0.06` (plant) | `+0.000212` | `+0.000205` | below `0.0007` | holds |

What the run shows:

- **An even drive does not move the share.** Its largest shift is `0.000042`, though it changes the
  excess itself by up to `0.25 %`.
- **A swinging drive on one axis moves it, by an amount and sign set by the drive's phase.** The
  shift is a sinusoid over the phase: `dF_1 = 0.001757 cos phi - 0.000508 sin phi`, amplitude
  `0.001829`, 44 times the even drive's largest shift, with `dF_2 = -dF_1` to 2 %. The three frames' shares are
  `F_1`, `F_2 - F_1` and `1 - F_2`, so they move by `+d`, `-2d`, `+d`: the two frames that hold axis 1 as
  two unit steps gain alike and the frame that holds it as one double step loses, the sum fixed
  at one. `dF_2 = -dF_1` also keeps the two ways of writing two thirds, `F_2` and `1 - F_1`, equal.
- **A still drive on one axis does not move it in proportion.** Its shift reverses sign between
  `eps = 0.03` and `0.06` and stays under the bar at `0.06`. D2 was staked as a linear response and
  is not one at these strengths. The still drive also changes the history's total phase on axis
  1; the swinging drive, whose mean is zero, does not, and its response is clean.

Owed (campaign 105, next run): the still drive's curve over `eps` from `0.005` to `0.1` with the
strength at which it turns; the swinging drive's amplitude against its strength and its number of
cycles.

## What keeps the shares exact

The even drive is the answer to the question the stake left open. When the three axes are
treated alike the shares stay at thirds whatever the history does, by symmetry (D1, and the
paper argument before it). Exact thirds are the three axes being equivalent. In the model a
charge of a third is as exact as space is the same in its three directions, and the measured
neutrality of matter reads as a measurement of that sameness: with `u = 1 - F_1`, `d = -F_1` and the
electron at `-1`, three quarks of one colour shift by `-3 d` under an uneven drive, and a proton
with one quark of each colour does not shift at first order (`COLOUR1_RESULTS.md`).
