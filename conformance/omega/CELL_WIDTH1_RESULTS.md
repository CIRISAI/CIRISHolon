# CELL-WIDTH-1 results: the origin of matter and the final horizon at each cell width

Stake `CELL_WIDTH1_STAKE.md` (8de036a7), committed alone before the code. Code:
`engine/crates/holon-baryo/examples/cell_width.rs`, on FRAME-JOIN-1's functions. Run 2026-12-02.

## The result

**A wider cell lowers the temperature of the origin of matter and shrinks the predicted
horizon together. At the measured width, 3.53 Planck lengths, the temperature at tan beta 50
is `6.43e15` GeV, `1.339` times the instant-reheating bound of `4.8e15` GeV (it was `3.910`
times at one Planck length), and the predicted final horizon is `0.2262` of the measured one
(it was `1.9286`).**

Both plants pass: `a = 1` gives `n* = 1.68561e4`, `r = 1.9286`; `a = 2` gives
`n' = 5.69518e4`, `r = 0.5708`. Every row's direct re-run agrees to `2.2e-5` or better.

| a | tan beta | n' | n* (frames) | kappa | T* (GeV) | T* / 4.8e15 | r | lightest (meV) |
|---|---|---|---|---|---|---|---|---|
| 1 | 50 | 1.68561e4 | 1.68561e4 | 0.03582 | 1.8767e16 | 3.910 | 1.9286 | 1.613 |
| 2 | 50 | 5.69518e4 | 2.84759e4 | 0.06584 | 1.0210e16 | 2.127 | 0.5708 | 2.965 |
| 3.25 | 50 | 1.26208e5 | 3.88333e4 | 0.09802 | 6.8586e15 | 1.429 | 0.2576 | 4.414 |
| 3.53 | 50 | 1.43741e5 | 4.07197e4 | 0.10460 | 6.4268e15 | 1.339 | 0.2262 | 4.710 |
| 3.71 | 50 | 1.55322e5 | 4.18657e4 | 0.10874 | 6.1825e15 | 1.288 | 0.2093 | 4.896 |
| 1 | 45 | 7.30602e3 | 7.30602e3 | 0.01460 | 2.8506e16 | 5.939 | 4.4496 | 1.062 |
| 2 | 45 | 2.70262e4 | 1.35131e4 | 0.02809 | 1.4821e16 | 3.088 | 1.2029 | 2.042 |
| 3.25 | 45 | 6.52971e4 | 2.00914e4 | 0.04366 | 9.5353e15 | 1.987 | 0.4979 | 3.175 |
| 3.53 | 45 | 7.55988e4 | 2.14161e4 | 0.04698 | 8.8619e15 | 1.846 | 0.4300 | 3.416 |
| 3.71 | 45 | 8.25221e4 | 2.22431e4 | 0.04908 | 8.4820e15 | 1.767 | 0.3939 | 3.569 |
| 1 | 55 | 4.05537e4 | 4.05537e4 | 0.10401 | 1.2099e16 | 2.521 | 0.8016 | 2.502 |
| 2 | 55 | 1.13216e5 | 5.66080e4 | 0.17379 | 7.2415e15 | 1.509 | 0.2871 | 4.180 |
| 3.25 | 55 | 2.16619e5 | 6.66520e4 | 0.24039 | 5.2352e15 | 1.091 | 0.1501 | 5.782 |
| 3.53 | 55 | 2.40578e5 | 6.81524e4 | 0.25334 | 4.9677e15 | 1.035 | 0.1351 | 6.094 |
| 3.71 | 55 | 2.56045e5 | 6.90148e4 | 0.26136 | 4.8153e15 | 1.003 | 0.1270 | 6.286 |

## Outcomes

| outcome | branch |
|---|---|
| **W1, the temperature** | above the bound at all three measured widths, by `1.429`, `1.339` and `1.288` (tan beta 50); at tan beta 55 and `a = 3.71` it is `1.003` |
| **W2, the horizon** | MISS-LOW at all three measured widths: `0.2576`, `0.2262`, `0.2093` |
| **W3, the reader's range** | at `a = 3.53` the range over tan beta 45 to 55 is `0.1351` to `0.4300`: it does not contain 1 |
| **W4, both at once** | no row. Nearest in the horizon: `a = 3.25`, tan beta 45, `r = 0.4979` with the temperature `1.987` times the bound. Nearest in the temperature: `a = 3.71`, tan beta 55, `1.003` times the bound with `r = 0.1270` |

The expectation typed in the stake held: `n'` moved by `8.53` at `a = 3.53` (window 3.53 to
12.5), `T*` landed at `6.43e15` GeV (window `5.3e15` to `1.0e16`) and `r` at `0.2262` (window
`0.15` to `0.55`).

## What it says

The two quantities move on one line. `r T*^-2` is fixed by the joining relation, so every
row obeys `r = 1.9286 (T* / 1.8767e16)^2`: bringing the temperature to the bound puts the
horizon at `0.126` of the measured one, and keeping the horizon inside a factor of two keeps
the temperature at `9.56e15` GeV or above, `1.99` times the bound. No cell width and no
reader between tan beta 45 and 55 satisfies both. The cell width that puts the horizon ratio
at 1 with the tan beta 45 reader is near 2, the width one nat per cell gives (`r = 1.2029`
there). What would satisfy both is a joining relation with a different power of the
temperature or a different `v`, which is campaign 72, or a reheating history that is not
instant, which is campaign 56.
