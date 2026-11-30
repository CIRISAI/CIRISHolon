# CHARGES1 results: the charges of matter from the conserved count

Stake: `CHARGES1_STAKE.md`, unchanged since it was committed before the first run. Code:
`engine/crates/holon-unify/src/charges.rs` (appended; the built items are unchanged). Tests:
`engine/crates/holon-unify/tests/charges.rs`, 19 tests, all passing; the tables print with `-- --nocapture`.
Exact integers, exhaustive, zero dependencies. The search split-checks against a naive enumeration of every
chiral multiset on a small alphabet (bound 2, up to 8 states) under all four settings of the two new
conditions (0, 10, 1 and 21 solutions); the two agree set for set.

Readings of "solution": R1 any chiral solution; R2 full content (a colour triplet, a weak doublet and a field
with `6Y != 0`); R3 R2 with no proper sub-multiset that is itself a solution; R4 R2 and some one field is
a colour triplet, a doublet and has `6Y != 0` (a field of the kind `Q`).

## Solution counts by size and reading

Arm A: `|6Y| <= 6`, no neutral singlet, at most 16 Weyl states; 182,257,166 colourless nodes visited.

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
| 14 | 108 | 12 | 12 | 0 |
| 15 | 280 | 4 | 4 | 4 |
| 16 | 456 | 16 | 16 | 16 |

The chiral solutions of 6 to 10 states are colourless singlets only; examples at 6 states are
`6Y = {-6,-3,-2,1,5,5}`, `{-5,-5,-1,2,3,6}`, `{-5,-1,-1,-1,4,4}`, `{-4,-4,1,1,1,5}`.

Arm B: the neutral singlet `(1,1,0)` allowed once; 276,621,040 nodes. R1 by size: 1 state 1; 6: 4; 7: 6; 8: 4;
9: 4; 10: 8; 11: 46; 12: 134; 13: 136; 14: 150; 15: 388; 16: 736. R2: 12 at 14 states, 16 at 15 (the four
below plus the twelve of the next section, each with the singlet added), 20 at 16 (the sixteen of arm A and the
four with the singlet added).

## The 14-state family

The smallest full-content solutions have 14 states. There are twelve, and they are one family:

`(1,2,0) + (3bar,2,0) + (3,1,+y) + (3,1,-y)` for `6Y = y = 1, ..., 6`, and the same with `3 <-> 3bar` throughout.

All six conditions hold: the two coloured singlets have equal and opposite hypercharge, so U(1)^3, gravity and
SU(3)^2 U(1) cancel between them; the coloured doublet at `Y = 0` supplies the SU(3)^3 cancellation; the lone
`Y = 0` doublet makes the doublet count `3 + 1`, even. Their doublets carry no hypercharge, and none of their
fields carries colour, weak isospin and hypercharge together. They are indecomposable (R3 equals R2). Their
coloured doublet has electric charges `+-1/2`, so charge is not quantised in thirds on them.

## The Standard Model generation

One generation, 15 states, is the smallest set in which one field carries colour, weak isospin and hypercharge
together (R4: none below 15). At 15 states the search finds exactly four sets, and they are the generation and
its images under `Y -> -Y` and `3 <-> 3bar` (the exchange of the labels `u^c` and `d^c` gives the same set):

`Q = (3,2,+1)`, `u^c = (3bar,1,-4)`, `d^c = (3bar,1,+2)`, `L = (1,2,-3)`, `e^c = (1,1,+6)` in `6Y`.

The same four are the R2 sets at 15 states. The generation is the unique R4 solution of its size up to those
two relabellings.

## The 16 of SO(10): the plane of Y and B - L

With the neutral singlet allowed, the integer solutions with the content `(3,2) + 2 (3bar,1) + (1,2) + 2 (1,1)`
are twenty sets, ten distinct up to `3 <-> 3bar`, and every one lies in the plane spanned by the Standard
Model hypercharge and `B - L`. In `6Y` on `(Q, u^c, d^c, L, e^c, N^c)`, pairs unordered:

| `6Y` | reading |
|---|---|
| `(1,-4,2,-3,6,0)` | the generation plus a neutral `N^c`: `t = 0` of the line `Y + t (B - L)` |
| `(-1,-2,4,3,0,-6)` | `t = -2`: `e^c` and `N^c` exchange roles |
| `(1,-1,-1,-3,3,3)`, `(2,-2,-2,-6,6,6)` | `B - L` and twice `B - L` |
| `(-1,1,1,3,-3,-3)`, `(-2,2,2,6,-6,-6)` | minus once and minus twice `B - L` |
| `(1,-3,1,-3,1,5)`, `(1,-2,0,-3,2,4)`, `(-1,-1,3,3,-5,-1)`, `(-1,0,2,3,-4,-2)` | rescaled mixtures `a Y + b (B - L)` with `a` = 1/3 or 2/3 |

Normalising `Y` to one gives the one-parameter family `Y + x (B - L)`; an overall rescaling of the charge unit
moves a solution along its ray. `t = -1`, `(0,-3,3,0,3,-3)`, is anomaly free but not chiral (`e^c` and `N^c`
are a conjugate pair); `|t| >= 3` leaves the bound. Every integer `t` from -30 to 30 is anomaly free (tested).
At 16 states in arm A the sixteen R2 sets are all of this content, all in the plane. The 16 is the generation
plus `(1,1,0)`: under SU(5), `16 = 10 + 5bar + 1`.

## SU(5)

`5bar = (d^c, L)` at `6Y = (2,-3)`, and `10 = (Q, u^c, e^c)` at `6Y = (1,-4,6)`. With `d^c` at `y`, the traceless
SU(5) hypercharge has `L = -3y/2`, `u^c = -2y`, `Q = y/2`, `e^c = 3y`. The `5bar` has `sum n y6 = 0` and
`sum n y6^3 = -30`; the `10` has `0` and `+30`, equal and opposite. All four sets of the orbit embed; a charge
moved off the generation (`e^c` at 5) does not. The 16 test accepts the generation plus `(1,1,0)` and refuses
the 15 alone.

## Charges in thirds

With `Q_em = T3 + Y`, the generation's charges in sixths are `Q: 4, -2`; `u^c: -4`; `d^c: 2`; `L: 0, -6`;
`e^c: 6`, that is `+2/3, -1/3, -2/3, +1/3, 0, -1, +1`, every one a multiple of 1/3. `u u d` has `+1`
and the electron `-1`. Among the 16-content solutions, `t = 0` and `t = -2` have charges in thirds; `t = -1`
has `+-1/2`.

## The plants' outputs

- P0: the generation is among the four R2 sets at 15 states.
- P1 (Witten dropped): R1 then contains `{(1,2,0)}` (2 states); with the condition it does not. R2 at 17 states
  then contains the generation plus `(1,2,0)`; with the condition it does not.
- P2 (SU(3)^3 dropped): R2 at 15 states is 116, against 4 with the condition; the 116 include the generation
  with `u^c` as `(3,1,-4)`.
- P3 (bound `|6Y| <= 5`): R2 has 10 sets at 14 states, 0 at 15, 12 at 16; R4 has 0 at every size to 15 and 12
  at 16 (all 16-content sets of the plane).

## Staked and found

- Smallest colourless chiral set: staked 5 states; found 6.
- Smallest full-content set (R2): staked 15; found 14 (the family above). The generation is the smallest set
  with one field charged under all three factors (R4).
- Bound-5 plant: staked none at 15 or fewer and none at 16 on R2; found 10 sets at 14 states and 12 at 16 on
  R2; on R4 none at 15 or fewer and 12 at 16.

## Prior results the search arrives at

Convergent findings, credited: the uniqueness of the generation's hypercharges given its multiplets and the
anomaly conditions (Geng and Marshak, Phys. Rev. D 39, 693, 1989; Minahan, Ramond and Warner, Phys. Rev. D 41,
715, 1990); charge quantisation from anomaly constraints with a Majorana neutrino (Babu and Mohapatra, Phys.
Rev. D 41, 271, 1990); and the anomaly conditions recast as `x^3 + y^3 = z^3`, whose integer solutions
reproduce the observed hypercharges (Lohitsiri and Tong, "Hypercharge Quantisation and Fermat's Last
Theorem", arXiv:1907.00514, SciPost Phys. 8, 009, 2020; the only one of the four fetched). The exhaustive
counts at each size and the 14-state family are what this search adds on the bounded alphabet.

## What this gives the frame

For a conserved count with whole-number charges, the allowed assignments on the bounded alphabet are the
finite lists above. Below the generation the chiral content is colourless singlets (6 states and up) and the
14-state family; with a right-handed neutrino the solutions are the points of the Y and B - L plane, and the
16 with the generation's hypercharge, the content of the frame's predicted SO(10) reader, is its `t = 0` point.
