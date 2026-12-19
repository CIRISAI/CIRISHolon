# HAND-9 amendment 2 (draft for the research lead): the survey on `f = 9`, and what the stake's rules give

Committed alone, before any integral of the carrier on `f = 9`. It records the survey that `HAND9_STAKE.md` section 3
("The survey, before any carrier integral"; "The node balls") requires, and applies the stake's rules to it. It changes
no rule, gate, bar, plant or branch of the stake (frozen at `a8826ed8`) or of amendment 1 (`a823b253`). Referee:
`holon_unify::hand6` with `Form::K9`, through `engine/crates/holon-kernel-ref/examples/hand9_survey.rs` (9bec479f);
records `conformance/unify/hand9_runs/SURVEY_K9.txt` and `SURVEY_F0_check.txt`; `lam = 1`, the record's start.

## 1. Seen when this was written

The stake and amendment 1; G-K0 green on the WebAssembly forks; G-K2 green under amendment 1 (`gk2_amend1.txt`);
G-K3, G-K4, G-K5 green with their plants convicted; G-K1 at 2 pairs green; the survey. No integral of the carrier, no
value of the point, of `S` or of the electron's integrand on `f = 9, 10, 11`.

**The referee's check on F0**, through the same code with no node left out: `g = 0.11104`, `delta = 0.06864`,
`N = 288, 256, 224`, G-Z3's forecast `1.98e-6, 2.35e-7, 2.77e-8`, the denominator bound `4.5574`, the ridges' smallest
bound `1.2578`: HAND-8 amendment 2's numbers.

## 2. The node balls

`R_n = min(0.25, half the distance to the nearest other node, |n|_T - 0.9)`; `g_n` the least half-gap in `r_n < R_n`
by descent from the node; `v_max` the largest singular value of the node's velocity matrix (`node_velocity`);
`r_0 = g_n / (32 v_max)`. A node is balled when `g_n < 0.1`: **27 of the 35 nodes off the origin.**

| orbit | nodes | `R_n` | `g_n` | `v_max` | balled |
|---|---|---|---|---|---|
| `(pi/3) e_a` | 6 | `0.14720` | `0.0943` to `0.1391` | `1` | 2 (nodes 1, 3) |
| `(2 pi/3) e_a` | 6 | `0.25` | `0.0717` to `0.2214` | `1` | 2 (nodes 6, 8) |
| `(pi/2)^3` | 8 | `0.25` | `2.799e-3` to `5.878e-2` | `1/3` | 8 |
| `theta eps` | 4 | `0.25` | `1.731e-2` to `3.659e-2` | `0.68447` | 4 |
| `(pi - theta) eps` | 4 | `0.25` | `3.160e-3` to `1.946e-2` | `0.54304` | 4 |
| `pi e_a` | 3 | `0.25` | `7.564e-2` to `8.413e-2` | `1` | 3 |
| `(pi, pi, 0)` | 3 | `0.25` | `9.585e-3` to `9.845e-3` | `1/3` | 3 |
| `(pi, pi, pi)` | 1 | `0.25` | `3.603e-5` | `1/3` | 1 |

At `(pi, pi, pi)`, `r_0 = 3.378e-6` and the ball takes 17 shells (33 step-halved). The 27 balls take `17,805,312`
points under the rule and `91,029,504` under the step-halved rule. G-Z8 (i)'s ball bounds `1 / (2 sin(0.99 g_n))` run
`5.24` to `1.40e4` (`SURVEY_K9.txt`, one line a ball).

## 3. The exterior, the balls' cores `r_n < R_n / 2` left out

- **The minima.** The `60^3` grid with the cores' points left out, each grid minimum polished with every step into a
  core refused: 74 minima, 67 of them on a core's sphere. The least is `0.03850`, on the sphere of the `theta eps`
  node 26; the cores' spheres sampled `48 x 96` give `0.03849`. The 7 minima off the spheres are at least `0.16811`.
  **`g_f = 0.03849`.**
- **The strips.** Through all the exterior's minima `0.00299` (the axis lines through the minima on a sphere reach the
  node's own complex zero); through the 7 off the spheres `0.05301`; the `3 x 48^2` family `0.02703` (1 % `0.0407`,
  median `0.4700`, 353 of 6,912 lines not converged); through HAND-1's ridge points `0.02488`. **`delta = 0.00299`.**
- **The grid** from `delta` by the stake's rule: `N = 5920, 5888, 5856`, `2.07e11` exterior points at `N`.
- **G-Z8 (i), the exterior:** `r_c = 0.1`, bar `0.99 g_f = 0.03810`, denominator bound `13.1249`.
- **The ridges.** 2 of HAND-1's 20 points (the polished off-axis ends) lie in a ball's core. At the other 18 the
  smallest bound is `0.0773`, below `0.95`, so the ridges are held by the strip, as HAND-8 amendment 2 rules for F3: the
  ridge strip `0.02488` is above `delta`, so `delta` covers them, and their least half-gap `0.1064` is above `g_f`.
- **`max |d_j m|`** on a `64^3` grid is `2.16026`, at `(-0.0156, -0.7344, 0.1094) pi`; the series-side stencil bound
  `0.5 max |d_j m| 2^-10 = 1.055e-3`, against HAND-6's `< 1e-3`.
- **The origin's gap law.** At `|k| = 0.1` the half-gap over 4,000 directions is `0.29983` to `0.30793`; the least over
  directions is within `4.12e-3` of `3 |k|` out to `|k| = 0.27` (F0, the same code: `1.42e-3`).

## 4. The stake's rules applied

1. **G-Z0's bar `g_f >= 0.05` reads NOT READ** at `lam = 1`: `g_f = 0.03849`, on the cores' spheres about the four
   `theta eps` nodes (14, 19, 23, 26). Under the stake a red or NOT READ gate means no staked read
   is taken.
2. **The series-side stencil bound fails**: `1.055e-3` against `1e-3`.
3. **`delta = 0.00299` gives `N = 5920`**, `2.07e11` exterior points a line, about 18,000 times HAND-8 F5's
   `N = 224` (`1.12e7`). Its price before any read (M-CHEAPER-THAN-ITS-PRICE) is beyond this machine.

Each of the three is the stake's rule applied as written, and each is the research lead's to rule on. Nothing here sets
or moves a bar.

misfits: M-BAR-FROM-THE-READ, M-CHEAPER-THAN-ITS-PRICE, M-PLANT-OBS, M-PLANT-SECTOR

- M-BAR-FROM-THE-READ: every number here is the stake's rule applied to a band-structure survey; no value of the read
  exists, and no bar moves.
- M-CHEAPER-THAN-ITS-PRICE: the grid's count follows from `delta` before the read (section 4, item 3).
- M-PLANT-OBS, M-PLANT-SECTOR: no plant changes; each stays nonzero in the sector it acts on, as the stake states it.

witness: `CIRISHolon.WilsonRead.gap_iff` (every node but the origin is gapped: the `g_n` of section 2),
`CIRISHolon.MirrorCarrier.node_carrier` (the node's cone, its velocity matrix)
