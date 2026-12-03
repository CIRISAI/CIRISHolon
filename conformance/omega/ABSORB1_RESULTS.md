# ABSORB-1 results: the excess is carried by the change of the read

Run 2026-12-02 on the stake frozen the same day (`ABSORB1_STAKE.md`); output in `ABSORB1_RUN.txt`;
instrument `engine/crates/holon-closure/examples/absorb1.rs`. Campaign 86. Branch **B5: every stake
holds.**

## What was found

In the read model the excess `D(15)` is zero unless the read's strength changes through the history.

| arm | `D(15)` |
|---|---|
| read off | `0` exactly, at both history lengths |
| read on and constant, travel constant | `0` |
| read on and constant, travel changing | `0` |
| read changing, travel constant | `-0.0877` |
| read changing, travel changing (the standing model) | `-0.0882` |

A changing travel with a constant read leaves nothing. A changing read with a constant travel leaves
`99.5 %` of the standing excess. The reason is exact: with the read at the start of each beat or at
its end, the two histories differ only by which neighbouring read sits between two steps, and equal
reads make them the same history.

The three placement shares stay at thirds in every arm that has an excess (`0.3331` to `0.3332`).

## The stakes

- **A0.** The standing model reproduces `D(15) = -8.818109e-2`, shares `0.333129, 0.666519`. Holds.
- **A1.** Read off: every placement gives the same probability to the last bit. Holds.
- **A2.** `D(15; 0.05) / D(15; 0.025) = 1.9269`, inside `[1.8, 2.1]`. Holds.
- **A3.** Read constant: `|D(15)| = 0` with the travel still and with it moving. Holds.
- **Plant.** A read of one thousandth strength, passed off as no read, gives `D(15) = -3.9e-4`. Caught.

## The excess against the read's strength

| scale of the read | 0.025 | 0.05 | 0.1 | 0.2 | 0.25 | 0.5 | 1 | 2 |
|---|---|---|---|---|---|---|---|---|
| `D(15)` (1e-2) | `-0.940` | `-1.812` | `-3.364` | `-5.796` | `-6.726` | `-9.272` | `-8.818` | `-3.976` |

Linear below `0.05`, largest near `0.5`, falling beyond. A read twice the standing strength leaves less
than half the excess: a strong read erases what a moderate read writes.

## What it does not say

The model has a damping, not a complex amplitude with an imaginary part. The theorem of Nanopoulos
and Weinberg, which requires an absorptive part for an excess, is named from memory and is to be
opened at its source before the two are set side by side.
