# CHARGES1 results: the charges of matter from the conserved count

Stake: `CHARGES1_STAKE.md` (with its two dated corrections). Code: `engine/crates/holon-unify/src/charges.rs`
(appended; the built items are unchanged). Tests: `engine/crates/holon-unify/tests/charges.rs`, 19 tests, all
passing; the census tables below print with `-- --nocapture`. Exact integers, exhaustive, zero dependencies.

## The result

With the six conditions on whole-number hypercharge (`|6Y| <= 6`, at most 16 Weyl states), the chiral
solutions are few, and the Standard Model generation is the smallest one **charged under all three factors**:

- **One generation, 15 states, is the smallest solution in which a field carries colour, weak isospin and
  hypercharge together (R4).** At 15 states the search finds exactly four sets, and they are the generation
  and its three images under `Y -> -Y` and `3 <-> 3bar`. Nothing smaller exists in R4. (The exchange of the
  labels `u^c` and `d^c` gives the same set.) The generation is
  `Q = (3,2,+1)`, `u^c = (3bar,1,-4)`, `d^c = (3bar,1,+2)`, `L = (1,2,-3)`, `e^c = (1,1,+6)` in `6Y`.
- **The staked size was 15; the smallest full-content solution (R2) has 14 states.** There are twelve, and
  they are one family: `(1,2,0) + (3bar,2,0) + (3,1,+y) + (3,1,-y)` for `6Y = 1..6`, and its colour-swapped
  image. All six conditions hold; the coloured doublet at `Y = 0` supplies the SU(3)^3 cancellation and the
  lone `Y = 0` doublet makes the doublet count `3 + 1`, even. Their doublets carry no hypercharge. So S1 is a
  miss on size and a hit on uniqueness at 15; the R4 reading, chosen after seeing this, restores 15 and
  uniqueness.
- **The 16 of SO(10) is the generation plus a neutral singlet, and the integer solutions with that content
  lie in the plane spanned by the Standard Model hypercharge and `B - L`.** Ten distinct solutions up to the
  `3 <-> 3bar` relabelling (twenty sets), none outside the plane.
- **Electric charge is quantised in thirds on the generation** (`Q = T3 + Y`), and the generation splits as
  `5bar + 10` of SU(5) with each part traceless in Y.
- **Prior results arrived at (convergent findings, credited):** the uniqueness of the generation's hypercharges
  given its multiplets and the anomaly conditions (Geng and Marshak 1989; Minahan, Ramond and Warner 1990);
  charge quantisation from anomaly constraints, with a Majorana neutrino (Babu and Mohapatra, Phys. Rev. D 41,
  271, 1990); and the anomaly conditions as a cubic Diophantine problem whose integer solutions reproduce the
  observed hypercharges (Lohitsiri and Tong, "Hypercharge Quantisation and Fermat's Last Theorem",
  arXiv:1907.00514, SciPost Phys. 8, 009, 2020). The 14-state family and the exhaustive counts at each size
  are what this search adds on the bounded alphabet.

## The counts

Arm A: alphabet bound `|6Y| <= 6`, no neutral singlet, at most 16 states. 182,257,166 colourless nodes visited.
R1 any chiral solution; R2 full content (a triplet, a doublet, a nonzero `Y`); R3 R2 and indecomposable; R4 R2
plus a field charged under all three factors.

| states | R1 | R2 | R3 | R4 |
|---:|---:|---:|---:|---:|
| 1 to 5 | 0 | 0 | 0 | 0 |
| 6 | 4 | 0 | 0 | 0 |
| 7 | 2 | 0 | 0 | 0 |
| 8 | 2 | 0 | 0 | 0 |
| 9 | 2 | 0 | 0 | 0 |
| 10 | 6 | 0 | 0 | 0 |
| 11 | 40 | 0 | 0 | 0 |
| 12 | 94 | 0 | 0 | 0 |
| 13 | 42 | 0 | 0 | 0 |
| 14 | 108 | **12** | 12 | 0 |
| 15 | 280 | **4** | 4 | **4** |
| 16 | 456 | 16 | 16 | 16 |

- R1: the smallest chiral solution of any content has **6 states**: six colour-and-weak singlets, for example
  `6Y = {-6,-3,-2,1,5,5}`, `{-5,-5,-1,2,3,6}`, `{-5,-1,-1,-1,4,4}`, `{-4,-4,1,1,1,5}`. (The stake expected five;
  inside `|6Y| <= 6` there are none with five.) The R1 sets at 6 to 8 states are all singlets; R2 begins at 14.
- At 16 states in arm A the sixteen R2 (and R4) sets are all of the content of the 16 with the hypercharge in
  the SO(10) plane and a charged `N^c` (below).
- Arm B (the neutral singlet `(1,1,0)` allowed once): 276,621,040 nodes. R1 by size
  `[1:1, 6:4, 7:6, 8:4, 9:4, 10:8, 11:46, 12:134, 13:136, 14:150, 15:388, 16:736]`; R2: 14 states 12,
  15 states 16 (the four of the orbit and the twelve of the 14-state family each with the singlet added),
  16 states 20 (the sixteen of arm A and the four of the orbit with the singlet added).

The search is checked against a naive enumeration of every chiral multiset on a small alphabet (bound 2, up to
8 states), under all four settings of the two new conditions (0, 10, 1 and 21 solutions); the two agree set
for set.

## The 16 of SO(10): the plane and the family

The integer solutions with the content `(3,2) + 2 (3bar,1) + (1,2) + 2 (1,1)`, written
`(Q, u^c, d^c, L, e^c, N^c)` in `6Y` with the pairs unordered (each also exists with `3 <-> 3bar`):

| `6Y` | reading |
|---|---|
| `(1,-4,2,-3,6,0)` | the generation plus a neutral `N^c`: `t = 0` of the line `Y + t(B-L)` |
| `(-1,-2,4,3,0,-6)` | `t = -2`: `e^c` and `N^c` exchange roles; electric charges again in thirds |
| `(1,-1,-1,-3,3,3)` and `(2,-2,-2,-6,6,6)` | `B - L` and twice `B - L` |
| `(-1,1,1,3,-3,-3)` and `(-2,2,2,6,-6,-6)` | minus once and minus twice `B - L` |
| `(1,-3,1,-3,1,5)`, `(1,-2,0,-3,2,4)`, `(-1,-1,3,3,-5,-1)`, `(-1,0,2,3,-4,-2)` | rescaled mixtures `a Y + b (B-L)` with `a` = 1/3 or 2/3 |

The 16-content solutions are the integer points of the plane `{a Y + b (B-L)}` that fit the bound, which is the
statement that normalising `Y` to one gives the one-parameter family `Y + x (B-L)` with `x` real; an overall
rescaling of the charge unit moves a solution along its ray. `t = -1` (`(0,-3,3,0,3,-3)`) is in the family and
anomaly free but is not chiral, since `e^c` and `N^c` are then a conjugate pair; `|t| >= 3` leaves the bound.
Every integer step of `t` from -30 to 30 is anomaly free (tested), as SO(10) requires. The hypercharges of the
16 are those of the generation plus the singlet at `6Y = 0`: `16 = 10 + 5bar + 1` under SU(5), the `1` the
right-handed neutrino. No 16-content solution is outside the plane (S2 hit).

## The embeddings

- **SU(5).** `5bar = (d^c, L)` at `6Y = (2, -3)` and `10 = (Q, u^c, e^c)` at `6Y = (1, -4, 6)`. In the traceless
  hypercharge of SU(5) with `d^c` at `y`: `L = -3y/2`, `u^c = -2y`, `Q = y/2`, `e^c = 3y`. The `5bar` has
  `sum n y6 = 0` and `sum n y6^3 = -30`; the `10` has `0` and `+30`. All four sets of the orbit embed; a charge
  moved off the generation (`e^c` at 5) does not.
- **SO(10).** The 16 = generation (embedded as above) + `(1,1,0)`; the test refuses the 15 alone.
- **Electric charge in thirds.** With `Q_em = T3 + Y`, the generation has charges in sixths
  `{4, -2 | -4 | 2 | 0, -6 | 6} / 6` for `(Q | u^c | d^c | L | e^c)`: `{+2/3, -1/3, -2/3, +1/3, 0, -1, +1}`,
  every one a multiple of 1/3, and `u u d` has `+1`, the electron `-1`. The 14-state family has no such
  quantisation (its coloured doublet at `Y = 0` has charges `+-1/2`). Among the 16-content solutions
  `t = 0` and `t = -2` have charges in thirds; `t = -1` has `+-1/2`.

## The plants

| plant | result |
|---|---|
| P0, the generation is found | yes: among the four R2 sets at 15 states |
| P1, drop Witten | R1 now contains `{(1,2,0)}`, two states; with the condition it does not. R2 at 17 states then contains the generation plus `(1,2,0)`; with the condition it does not |
| P2, drop SU(3)^3 | R2 at 15 states rises from 4 to **116**; among them the generation with `u^c` taken as `(3,1,-4)` instead of `(3bar,1,-4)` |
| P3, bound `|6Y| <= 5` | **miss as staked (on R2):** R2 has 10 sets at 14 states, none at 15, 12 at 16, because the 14-state family needs only `|6Y| <= 5` for `6Y = 1..5`, and the staked "none at 16" fails on the SO(10)-plane sets, 12 of which fit. On R4 (post-run reading): none at 15 or fewer; the twelve at 16 are 16-content plane members |

The first two plants show that conditions 5 and 6 each remove solutions the built four sums keep: the built
module cannot see `u^c` as a 3, nor a lone doublet.

## Verdicts, one per outcome

- S1, size: **miss** (smallest R2 is 14 states, a named family of twelve). S1, uniqueness at 15: **hit** (the
  four sets of the orbit). S1 read on R4 (post-run): **hit** (15, the orbit, none below).
- S2: **hit** (all 16-content solutions in the plane).
- S3: **hit** (the `5bar + 10` split, the traces, the thirds).
- P0, P1, P2: **hit**. P3: **miss** on R2 (both halves), **hit** on R4 at 15 states or fewer.
- Expectation noted in the stake for R1 (colourless sets smaller than 15): hit; the smallest has 6 states,
  not 5.

## What this gives the frame

For the walk's requirement of a conserved count with whole-number charges, the allowed assignments on the
bounded alphabet are the finite lists above. The generation is the unique smallest solution that lets a
single field be charged under all three gauge factors; below it, the only chiral content is colourless
singlets (6 states and up) and the 14-state family whose weak doublets carry no hypercharge. With a
right-handed neutrino the solutions are the points of the `Y`-`(B-L)` plane, and the charges that the frame's
predicted reader (the SO(10) Yukawa-unification value at the grand-unification scale) needs, the 16 with the
hypercharge of the generation, are its `t = 0` point.
