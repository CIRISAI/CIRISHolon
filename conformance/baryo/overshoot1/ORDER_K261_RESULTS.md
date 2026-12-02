# The order coefficient past K = 60: results at K = 261 and K = 400

Run 2026-12-02. Campaign 39. Stakes `ORDER_K261_STAKE.md` and `ORDER_K400_STAKE.md`; outputs
`ORDER_K261_RUN.txt` and `ORDER_K400_RUN.txt`; instrument
`engine/crates/holon-baryo/examples/order_k261.rs`.

## What was found

The walk's order coefficient passes `3/8` at `K = 261` and follows the closed form to `K = 400`.

| K | walk, `p = 0.5` | walk, `p = 0.3` | closed form | closed form minus walk | power-law fit |
|---|---|---|---|---|---|
| 60 | `0.35335` | `0.35247` | `0.35370` | `+0.00035` | |
| 261 | `0.37523` | `0.37526` | `0.37500` | `-0.00022` | `0.3630` |
| 400 | `0.38123` | `0.38140` | `0.38084` | `-0.00039` | `0.3648` |

The walk is `0.012` above the power-law fit at `261` and `0.016` at `400`: the coefficient climbs on
the logarithm. Past `K = 125` the walk sits a little above the closed form, by `0.0002` to `0.0004`.

## The two runs

**K = 400, on the reviewed bars: every statement holds (branch B5).** `|c_max - F| = 0.00039` and
`0.00056` at the two mixes; the gap between mixes `-0.00017`; `kappa@max` `1.8 %` above the
formula's; order `1.0002`; `c_err / c = 3.0e-4`; the sign negative as staked; four plants caught.

**K = 261, on the draft's bars: branch B1.** The reviewer's fixes were written before this run and
were not folded into the stake, by an error in the edit that was to apply them, so the run was read
on the draft. By the draft's bars the unread-yield check fails (`5.45e-3` against `3e-3`) and nothing
below it is read. On the reviewer's bars, set down before the run, the same numbers read: yield check
within `8e-3`; `|c_max - F| = 0.00022` and `0.00026` within `0.0005` and `0.0006`; `kappa@max` `2.0 %`
above; `c_err / c = 1.42e-4` within `3e-4`; rise from `K = 60` `0.02188`; and the gap between mixes
`-0.00003`, outside the reviewer's `[0, 0.0009)`. The second point was staked to carry those bars to a
value not yet read.

## The unread yield

The walk's unread yield is `5.9e-3` above the quadrature's at `K = 400`, the same at 128 and at 512
frames per e-fold to seven figures. The difference is not the frames'. It is the 8000-point grid's or
the quadrature's.

## Next

The grid refined to 16,000 and 32,000 points at `K = 261` and `400`, to say whether the walk's lead
over the closed form is the form's next order or the grid.
