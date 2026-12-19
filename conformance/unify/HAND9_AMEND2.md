# HAND-9 amendment 2 (draft for the research lead): the survey on `f = 9`, and what the stake's rules give

Committed alone, before any integral of the carrier on `f = 9`. It records the survey that `HAND9_STAKE.md` section 3
("The survey, before any carrier integral"; "The node balls") requires, and applies the stake's rules to it. It changes
no rule, gate, bar, plant or branch of the stake (frozen at `a8826ed8`) or of amendment 1 (`a823b253`). Referee:
`holon_unify::hand6` with `Form::K9`, through `engine/crates/holon-kernel-ref/examples/hand9_survey.rs` (dd0bba5d);
records `conformance/unify/hand9_runs/SURVEY_K9.txt` and `SURVEY_F0_check.txt` at dd0bba5d; `lam = 1`, the record's
start.

## 1. Seen when this was written

The stake and amendment 1; G-K0 green on the WebAssembly forks; G-K2 green under amendment 1 (`gk2_amend1.txt`);
G-K3, G-K4, G-K5 green with their plants convicted; G-K1 green at 200 pairs (`hand9_runs/gk1_200/gk1.txt`); two
surveys, below. No integral of the carrier, no value of the point, of `S` or of the electron's integrand on
`f = 9, 10, 11`.

**Two surveys were seen, and the search changed between them.**
- **The first** (`SURVEY_K9.txt` at dcdd55f3) searched the half-gap's minima with HAND-6's procedure over the whole
  zone and then dropped the minima that fell in a ball's core. It read: 30 minima, 4 outside the cores (least
  `0.16811`); the cores' spheres `0.03849`, so `g_f = 0.03849`; strips through the minima `0.05301`, the family
  `0.02703`, the ridge points `0.02488`, so `delta = 0.02488`; `N = 736, 704, 672`, `3.99e8` exterior points at
  `N`; the ridge clause on all 20 points: least half-gap `0.0365`, "half-gap >= g_f: false".
- **The second** (9bec479f) searched the exterior itself, with the cores' points left out of the grid and every step
  into a core refused, as `HAND9_STAKE.md` section 3 ("G-Z0's minima and strip search excludes `r_n < R_n/2`")
  writes it. Its minima lie on the cores' spheres, and the strips through them reach the balled nodes' own complex
  zeros: `delta = 0.00299`. It also left out of the ridge clause the 2 of HAND-1's points that fall in a core, which
  turned the clause true. That exclusion is not the stake's (the stake leaves the cores out of the minima and strip
  search only) and is withdrawn here: the ridge clause is read below on all 20 points, as staked (dd0bba5d prints
  both; the 18-point reading is beside and decides nothing).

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
  node 26; the cores' spheres sampled `48 x 96` give `0.03849`. The 7 minima off the spheres are at least `0.16811`
  (dd0bba5d).
  **`g_f = 0.03849`.**
- **The strips.** Through all the exterior's minima `0.00299`, 3 not converged (the axis lines through the minima on
  a sphere reach the node's own complex zero); through the 7 off the spheres `0.05301`; the `3 x 48^2` family
  `0.02703` (1 % `0.0407`, median `0.4700`, 353 of 6,912 lines not converged); through HAND-1's ridge points
  `0.02488`. **`delta = 0.00299`.**
- **The grid** from `delta` by the stake's rule: `N = 5920, 5888, 5856`, `2.07e11` exterior points at `N`.
- **G-Z8 (i), the exterior:** `r_c = 0.1`, bar `0.99 g_f = 0.03810`, denominator bound `13.1249`.
- **The ridges, as staked, on all 20 of HAND-1's points.** The half-gap minus the bound is at least `3.139e-3`
  (`>= -1e-12`). The smallest bound is `0.0333`, below `0.95`, so the ridges are held by the strip, as HAND-8
  amendment 2 rules for F3: the ridge strip `0.02488` is above `delta` (true), and the ridges' least half-gap must be
  above `g_f`: `0.0365` against `0.03849`, **false**. 2 of the 20 points (the polished off-axis ends) lie in a
  ball's core; beside, deciding nothing, the other 18 read least half-gap `0.1064`, bound `0.0773`.
- **`max |d_j m|`** on a `64^3` grid is `2.16026`, at `(-0.0156, -0.7344, 0.1094) pi`; the series-side stencil bound
  `0.5 max |d_j m| 2^-10 = 1.055e-3`, against HAND-6's `< 1e-3`. The `64^3` sample gives a lower
  estimate of the maximum.
- **The origin's gap law.** At `|k| = 0.1` the half-gap over 4,000 directions is `0.29983` to `0.30793`; the least over
  directions is within `4.12e-3` of `3 |k|` out to `|k| = 0.27`, and every direction within `9.703e-2` (F0, the same
  code: `1.42e-3` and `5.369e-3`). Owed: the stake's "origin's gap-law window re-derived with this form's quadratic
  form" (`HAND9_STAKE.md` section 3, the survey); this survey prints the numbers and does not derive the window.

## 4. The stake's rules applied

1. **G-Z0's bar `g_f >= 0.05` reads NOT READ** at `lam = 1`: `g_f = 0.03849`, on the cores' spheres about the four
   `theta eps` nodes (14, 19, 23, 26).
2. **G-Z0's ridge clause reads RED**: on all 20 points the ridges' least half-gap `0.0365` is below `g_f = 0.03849`.
   G-Z0 is red; under the stake a red or NOT READ gate means no staked read is taken.
3. **The series-side stencil bound fails**: `1.055e-3` against `1e-3`.
4. **`delta = 0.00299` gives `N = 5920`**, `2.07e11` exterior points a line, about 18,000 times HAND-8 F5's
   `N = 224` (`1.12e7`). Its price before any read (M-CHEAPER-THAN-ITS-PRICE) is beyond this machine.

## 5. Where each bar comes from, as the record gives it

- **G-Z0's `0.05`** has no derivation in the record. It is bare in HAND-6's draft (8d81ba9c), frozen at
  `HAND6_STAKE.md` (G-Z0) and carried here by reference (`HAND9_STAKE.md` section 3). The integral's error terms take
  `g_f` through G-Z8 (i), not through `0.05`. If the `0.05` goes, P-Z0's G-Z0 clause (NOT READ at the half-gap
  `3.604e-5`) goes with it, and P-Z0 stands on G-Z8 (i).
- **The stencil's `1e-3`** is derived: it is the place of `phi1`'s series branch, `|z| < 1e-3` (`SPEC_HAND5.md`), and
  the condition is that no stencil straddles the branch (`SPEC_HAND8_MASS_AMEND2.md`, "Seen"). It is not a tolerance;
  its failure stands, and a ruling on it is a ruling on the instrument: the step or the branch's place.
- **`delta` and `N`** follow the stake's rule. The `17.5` in `N' = 32 ceil(17.5 / (32 delta))` has no derivation in
  the text.
- **The balls' `0.1`** (`HAND9_STAKE.md` section 3, "The node balls") is stated without derivation.

## 6. Rulings for the research lead

1. G-Z0's `0.05` at `g_f = 0.03849` (item 1), with P-Z0's G-Z0 clause if it goes.
2. The ridge clause read RED on all 20 points (item 2): whether HAND-1's 2 points in a ball's core belong to the
   ridge clause, or the ball takes them as it takes the minima and the strips.
3. Whether the exterior's strip sees a balled node's own complex zero (`delta = 0.00299` against `0.05301` through the
   minima off the cores' spheres), since the partition already gives that neighbourhood to the ball.
4. The stencil (item 3): the step or the branch's place in the instrument.
5. The grid's price at `N = 5920` (item 4), and the `17.5` and the balls' `0.1`, which the record does not derive.

Each item is the stake's rule applied as written. Nothing here sets or moves a bar.

misfits: M-BAR-FROM-THE-READ, M-STALE-INSTRUMENT, M-CHEAPER-THAN-ITS-PRICE, M-PLANT-OBS, M-PLANT-SECTOR

- M-BAR-FROM-THE-READ: every number here is the stake's rule applied to a band-structure survey; no value of the read
  exists, and no bar moves. The survey's search changed after a first survey was seen (section 1); both are
  disclosed with their numbers.
- M-STALE-INSTRUMENT: the survey program changed twice after a record was written (9bec479f, dd0bba5d); this amendment
  names the commit each record was taken at.
- M-CHEAPER-THAN-ITS-PRICE: the grid's count follows from `delta` before the read (section 4, item 4).
- M-PLANT-OBS, M-PLANT-SECTOR: no plant changes; each stays nonzero in the sector it acts on, as the stake states it.

witness: `CIRISHolon.WilsonRead.gap_iff` (every node but the origin is gapped: the `g_n` of section 2),
`CIRISHolon.MirrorCarrier.node_carrier` (the node's cone, its velocity matrix)
