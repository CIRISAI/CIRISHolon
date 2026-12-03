# ORDER_K400 stake: the order coefficient at washout strength K = 400

Frozen 2026-12-02, before any number at `K = 400` is computed by machine. Campaign 39. Instrument:
`engine/crates/holon-baryo/examples/order_k261.rs` with the argument `400`.

## Why a second point

`ORDER_K261_STAKE.md` was run at `K = 261` on its draft bars: the reviewer's fixes, written before
that run, were not folded in, by an error in the edit that was to apply them. The point `K = 261` is
read (`ORDER_K261_RUN.txt`). This stake carries the reviewed bars to a point not yet read.

## What is known

The model, the grid and the method are those of `ORDER_K261_STAKE.md`. `F` is the closed form's
`c_max(K, 0.5)`, printed by the instrument. The offset `F - c_max` at `p = 0.5`:

| K | 60 | 90 | 120 | 150 | 261 |
|---|---|---|---|---|---|
| offset | `+0.00035` | `+0.00011` | `+0.00003` | `-0.00006` | `-0.00022` |

It passes through zero near `K = 125` and falls by about `0.0003` per unit of `ln K`, so `-0.00034` at
`400`. The gap between `p = 0.5` and `p = 0.3` has closed (`-0.00003` at `261`). `c_err / c` rises as
`K^1.5`: `1.42e-4` at `261`, so `2.7e-4` at `400`. `kappa@max` sits above the formula's by `2.4 %` at
`150` and `2.0 %` at `261`. The unread yield is off the quadrature's by `5.45e-3` at `261`, rising
`1.7e-3` per unit of `ln K`: `6.2e-3` at `400`. The power-law fit `0.3707 - 0.2255 / K^0.607` gives
`0.3648` at `400`.

## Staked, at K = 400

- **G1.** `p = 0.5`: `|c_max - F| <= 0.0005`.
- **G2.** `p = 0.3`: `|c_max - F| <= 0.0006`.
- **G3.** `|c_max(0.5) - c_max(0.3)| < 0.0002`.
- **G4.** `kappa@max` is above the formula's by `0` to `3.5 %`; both maxima interior to the grid.
- **G5.** Order in `1/n` within `0.002` of `1`; `c_err / c <= 5e-4`.
- **G6.** `c_max(400) - 0.35335` within `0.0006` of `F - 0.35335`.
- **G7.** `c_max` at `p = 0.5` farther than `0.009` from the power-law fit's value.
- **G8, the sign.** `F - c_max < 0` at `p = 0.5`: the walk above the formula, as at `150` and `261`.
- **E0.** `K = 60` reproduces `0.35335 ± 0.00005` and `0.0946 ± 0.0005`; the unread yield at `n = 128`
  agrees with the quadrature within `8e-3`. The same at `n = 512` is printed.
- **Plants.** P1 (both sectors in one order: `|net| / |total| <= 1e-12`); P2 (`D > 0` at the peak);
  P3 (the formula without the plateau misses by more than `0.01`); P4 (a flavour weight of 2 leaves
  the formula's maximum unchanged to `1e-6`).

## Branches, the first that applies

B1: E0, P1 or P2 fails: instrument fault. B2: G1 fails above: the walk is above the band; the closed
form's next order or the grid's error, not separated. B3: G1 fails below. B4: G1 holds and another
statement fails, named with its number. B5: all hold: the walk follows the closed form within
`0.0005` to `K = 400`, a little above it, on the logarithm and not the power law.

## What it does not say

Whether the walk's lead over the formula past `K = 125` is the formula's next order or the 8000-point
grid's error. That needs the grid refined, and is the next deliverable of campaign 39.
