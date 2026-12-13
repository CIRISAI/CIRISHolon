# THIRD-JOIN-1 amendment 1: line J's closing cell, located

Committed alone, before any run of it. It changes no branch of the frozen stake (`13a8fe73`): the read stands as
recorded, T-MET and J-WIDE (`THIRD_JOIN1_RESULTS.md`, `8fe32727`).

**Seen when this was written:** the whole of the results record, with `r_c(y_H, a)` at the four read points
(`1.733037`, `1.413549`, `1.054235`, `0.461155` at `a = 1, 1.08333, 1.23667, 2`) and the stake's straight-line `a_x =
1.27523`; and CELL-BEAT-2's second pilot (`cell_beat2/pilot_pump/pilot_ratio_g32_means.txt` on branch
`unify/cell-beat1`), where a wall with the read on, held by a pump equal to the turn with the turn at `1.5` of the read,
gives a cell of `1.2623` and `1.2746` Planck lengths at two strengths on a grid of 32.

## Why

The stake prints `a_x` from a straight line between two read points `0.76` apart, "deciding nothing". Campaign 38's
next stake reads the wall's own cell against the cell the join asks for, and needs that cell to four figures with its
margin, on the record before the wall is read.

## What is added

- **`a_J`**, the root of `r_c(y_H, a) - 1` on the bracket `[1.23667, 2]`, where G-MONO-J holds and the sign changes
  (`+5.42e-2`, `-0.539`). Bisection, each point a closed loop exactly as the stake's section 2 defines it, under the
  gates the read points were under: G-KREF, G-ARITH, G-RES and G-CONV at that loop. It stops after 14 halvings (the
  bracket is then `4.7e-5` wide), or sooner when `|r_c - 1| <= e_J` at both ends of the bracket.
- **Its margin.** `a_J` is the final bracket's midpoint. `e_a` is half the final bracket's width plus `e_J / s`, with
  `e_J` the larger of the two ends' margins and `s` the size of the slope, `|r_c(hi) - r_c(lo)| / (hi - lo)`, on the
  last bracket whose two ends both stood more than `e_J` from one.
- **The gate G-LOC:** every loop of the bisection green on its four gates; the final bracket has `r_c(lo) >= 1 >=
  r_c(hi)`. Red: NOT LOCATED, and nothing is printed as `a_J`.
- **The plant P-L:** the bisection keeping the half without the sign change. G-LOC must turn red. The plant is
  nonzero in the sector the plant acts on, the bisection's choice of half: its final bracket's two values of
  `r_c - 1` have one sign.

Printed: every bisection point's `a`, `r_c`, `K`, `n'`, passes, `q`, `e_J`; the final bracket; `a_J`, `e_a` and `s`;
the stake's straight-line `1.27523` beside. Records: `third_join1_runs/LOCATE_raw.jsonl`, committed alone, then
`LOCATE.txt`.

## Forecast

From the three read points `1.08333`, `1.23667`, `2` by a parabola in `(ln a, ln r_c)` (the drafter's arithmetic): `a_J`
near `1.268`, between that and the straight line's `1.275`; `e_a` near `2e-4`.

## What it states

`a_J` is the cell at which the closed loop, with the reader at `1 / sqrt 3` and the unit Dirac coupling, lands on the
measured horizon. It decides no branch here.

misfits: M-BAR-FROM-THE-READ, M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-OPTIMUM-AS-VALUE, M-COND-PROBE

- M-BAR-FROM-THE-READ: no bar is set here. `a_J` becomes a bar only in a later stake, which cites this record as it
  stands before that stake's read.
- M-PLANT-OBS, M-PLANT-SECTOR: P-L acts in the bisection's own choice of half, the sector G-LOC reads; its failing
  number is the final bracket's two values of `r_c - 1`, of one sign.
- M-LOOP-BLIND: "closed loop" is the stake's fixed-point iteration; no loop marginal is read.
- M-OPTIMUM-AS-VALUE: `a_J` is a root located by sign changes, not a fit.
- M-COND-PROBE: the location is taken after the frozen read and conditions nothing in it.

witness: `CIRISHolon.Locks.J_sq`
