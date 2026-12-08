# MOVING-READ-1 results: MR-ONE-AND-NO-SPEED-LAW, read under amendments 1 and 2

Read from the run records already banked on `omega/moving-read1-run` (`conformance/omega/moving_read1_runs/`: `g0.txt`,
`gates.txt`, `first_gates/`, `read-b.txt.gz`, `read-a.txt`, `read-a_L12.txt`, `barx.txt`; commits `47f581a6` and
`0c74eddc`). The instrument is `holon-closure/src/moving_read.rs` and `src/bin/moving_read1.rs` at `0c74eddc`. Nothing was rerun
to write this file. Every number below is as printed. The stake (`MOVING_READ1_STAKE.md`, frozen at `b0dbf878`) is read exactly
as frozen, under its rulings (`MOVING_READ1_RULINGS.md`, points 1 to 10 as recommended), amendment 1 (G2's plane on the wrap pair;
G2's plants on the read's scale) and amendment 2 (AS1's deciding read at `L = 12`). Both amendments were written after a run was
seen and say so.

## The outcome

**MR-ONE-AND-NO-SPEED-LAW** fires, under amendments 1 and 2. The read touches one of three interleaved classes of `U(3k)` and
gives no speed law. Line A1 is A1-ONE (read on AS1, ruling 6 (b)). Line B is B-NOT-G. Line C is **C-FRAME**. Line A2 is **not
read** (AS4 needs the arm-A finder extended to walk plus read, which is not built). This is the outcome the stake expected:
"MR-ONE-AND-NO-SPEED-LAW, with A2-NONE and line C at C-FRAME", except that A2 is unread.

**As frozen, without the amendments**, the outcome is different:
- Without amendment 1, G2 is red in the first gates run (`first_gates/gates.txt`: "G2 RED; plant along e_1 NOT CONVICTED;
  plant spin e_1 NOT CONVICTED"), so the outcome is **NOT READ** (G2 named).
- With amendment 1 and without amendment 2, AS1 at `L = 6` has no mode off the cone. A1 is then A1-NONE's "not read" case, and
  the outcome is **MR-NEITHER**.

**How it is counted.** The stake says: "The runs check four theorems. None is a hit." That sentence stands as written. The
research lead's ruling of 2026-12-07 on KEYSTONE-1 (`conformance/unify/KEYSTONE1_RULING_2026-12-07.md`) counts a reading met under
a disclosed amendment as "a hit under the amendment" ("a hit means we were right or converged"). That ruling names KEYSTONE-1's
reading only. Whether it also counts this file's outcome as a hit under amendments 1 and 2 is the lead's call, and this file does
not make it.

Standing lines (the stake's, printed whatever fires):
- **Not buildable from the record** (Part 1). A1 and C1 to C4 are the stated price.
- **Line A2:** not read.
- **Line C:** C-FRAME.
- **Arm C of THREE-FAMILIES-1:** C-FAMILY is not met by this object (test (a)). Arm C stays C-TRIVIAL-TASTE.

## Gates (`g0.txt`, `gates.txt`)

| gate | printed | verdict |
|---|---|---|
| G0, the read with no place reproduces the record (V-beat, `L = 16` and `32`) | free per place `[0, 12, 20, 20, 12, 0, ...]`; 108 distinct (54 + 54) at both `L`; plant (spin axis `e_3`): 248 at `L = 16`, 504 at `L = 32`, convicted; D2 residual `3.543e-15` | green; floor `phi = 3.543173e-15`, zero bar `3.543e-13`, `100 phi > 1e-8`: false |
| G1 (i), T1 on V-C `L = 6` | `3.210e-17` over 27 `T`, 2 Kraus, 4 planes | green |
| G1 (ii), T3' on V-beat `L = 16` | place 0: 768 modes, max relative `8.973e-16`; place 2: `1.228e-15`; plant (diluted read): `9.047e-1` and `1.000e0`, convicted | green |
| G2, colour along the diagonal (amendment 1) | `d = +3`: `3.262e-16` at shift `-2`; `d = 0`: `3.247e-16` at 0; `d = -3`: `3.255e-16` at `-2`; plants on the read's scale `r' = 0.393` (along `e_1`) and `0.410` (spin `e_1`), bar `> 0.1`; on `L = 9` the shift follows the sign of `d`: true | green, both plants convicted |
| G3, the planted register | on `P (x) X`: `1 (x) X`, `1 (x) X^2` with classes `[2, 2, 2]`; on `P (x) T2`: none; on V-C, 26 of 26 translations commute, `F_d` among them | green |
| G4, T2 on V-C | class of the plane at places 0 to 14: all 0, constant over 9 beats; plant (advance 1 a beat): classes `[0, 2, 1]`, convicted; plant (GC2): `1.000`, convicted | green |
| G5, the reduction (V-C `L = 6`) | worst `1.505e-14` (zero bar `3.543e-13`) at `d = +3, 0, -3`, places 0 and 2; tilted plant smallest `1.354e0`, convicted | green |

The first gates run, before amendment 1, had G2 red: `d = +3` at `2.565e-2`, `d = -3` at `2.574e-2`, and plants at `2.454e-2`
and `2.614e-2` against the mis-scaled bar `0.1`. Amendment 1 discloses it. GR1 and GR2 (test (c)'s boost) were not run. They gate
R-c1 and R-c2 only, which "run only if" the decisive run comes out other than expected (the stake's smallest decisive run).

## Line A1 (`read-a.txt`, `read-a_L12.txt`)

| read | printed | holds |
|---|---|---|
| AS1 at `L = 6`, place 0, `d = +3` | modes off the cone: 0; (iii) `0 of 0` | empty (amendment 2: every `3 k_a` is a multiple of pi) |
| AS1 (i) at `L = 12`, place 0, `d = +3` | `1.555e-18` (zero bar `3.543e-13`) | yes |
| AS1 (ii) | smallest copy-basis off-diagonal `4.166667e-2` (`f = 4.166667e-2`; distinct bar `3.543e-13`) | yes |
| AS1 (iii) | `(Gamma, 0, 0)` on 1296 of 1296 modes; `Gamma_1` in `[1.194707e-1, 1.194707e-1]`; largest of the other two classes `3.248e-13`, 8 % under the zero bar, and the two within it of each other | yes |
| AS2 | not built | read on AS1 by ruling 6 (b) |

**A1-ONE** (first row that applies: AS1 holds in full; AS2 reported when it exists). The stake stakes AS1 at `d = +3, -3, 0`,
places 0 to 4, `L = 6` and `12`. Only the smallest decisive run's point (place 0, `d = +3`) was printed at `L = 12`. The other
points belong to "everything else", which runs only if the decisive run is not as expected.

The coupling relation the stake fixed before any comparison, for A1-ONE: Dirac masses `(Gamma, 0, 0)`, heavy states equal by
default, light masses `(Gamma^2/M, 0, 0)`. This is **R-ONE**, the edge of R-DIRAC with two couplings zero. `Gamma` carries `L`
(T5).

## Line B (`read-b.txt.gz`)

V-beat `L = 16`, places 0 and 2, `d = +3`, `h = 2/512` and `h/2`, 512 beats, fit over beats 64 to 512; 768 returning modes off the
cone.

| read | place 0 | place 2 |
|---|---|---|
| `first/f` | `[0.974531318, 0.999962766]` | `[0.968335090, 0.999961476]` |
| envelope `[1 - f, 1]` | `[0.968750000, 1]` | the same |
| max `|first/f - (1 - f cos^2)|` | `7.843e-4` | `3.282e-3` |
| spared (`|Gamma_1|` at or below the zero bar) | 0 | 0 |
| pattern dependence `(max - min)/max`, first order | `2.543e-2` | `3.163e-2` |
| the same, second order | `6.999e-1` | `8.427e-1` |
| largest relative spread inside one `g` value (50 values), first / second order | `2.514e-2` / `2.170e0` | `3.133e-2` / `5.356e0` |
| `Gamma_1 L` | `4.872657e-1 .. 4.999814e-1` | `4.841675e-1 .. 4.999807e-1` |

V-frame `L = 32`, place 0, `d = +3` (items 4 and 5): the fourth state's smallest `|Gamma_1|` is `1.546489e-2`, above the zero
bar. On the frozen triple, the representative triples within 0.5 % of `1 : 4 : 22.3923` number 0 at first order (`Gamma^2`
ratios rest/axis `[0.989422, 1.010992]`, (3/6 with)/axis `[0.989902, 1.010441]`) and 0 at second order (`[0.071523,
41.619334]`, `[0.181975, 8.699930]`).

Branches, first that applies:
- B-RULE: no (0 triples, and the fourth state is not at rounding).
- B-FORM-G: no. The dependence is above the distinct bar at both orders, but the spread inside one `g` value is also above it at
  both orders and both places, so at no order is `Gamma` a function of `g` alone.
- **B-NOT-G** fires. NU-DERIVE-1 reading: N stands.

Printed beside, deciding nothing: the Richardson rate is not held to the zero bar (ruling 3). At place 2 the smallest `first/f`,
`0.968335`, sits `4.1e-4` under the envelope's lower edge `0.968750`; the stake expected every pattern inside it. G1 (ii)'s exact
first-order loss meets T3' to `1.228e-15` at that place.

## Line C (`barx.txt`)

R-c3 under M1 (`m^2 ~ Gamma^4`), places 0 and 2, `L = 16` and `32`; 2,000 sphere points, 20,000 orientations, `j <= 8`; IceCube's
weightings along the uniform-to-vertical segment, plus 432 random and single-bin shapes.

| read | printed |
|---|---|
| isotropic `chi^2` (uniform reference) | `2.5963` for 4 degrees of freedom |
| plant S1 (vertical corner) | min `Delta chi^2 = 64.855`: fires |
| plant S1' (least-excluding weighting) | min `Delta chi^2 = 12.663`: fires |
| R-c3, `L = 16` (places 0 and 2 alike) | `max |r_j>=1| = 8.3372e-2`, above the zero bar; least-excluding min `Delta chi^2 = -1.621`, excluded 0.0000; vertical corner excluded 0.2255; kill: false |
| R-c3, `L = 32` (places 0 and 2 alike) | `max |r_j>=1| = 4.1643e-2`; least-excluding min `-1.629`, excluded 0.0000; vertical corner 0.0000; kill: false |

Branches, first that applies:
- NOT READ: no (S1' fires, and test (b) gives a law).
- C-KILL and C-KILL-SMALL-BOX: no (no kill at any `L`).
- C-FRAME-CONSTRAINED: no (0 % at the least-excluding weighting at every `L`).
- **C-FRAME** fires: the `j >= 1` parts are above the zero bar, and less than 1 % is excluded at every `L`. The two places agree,
  so ruling 10's stricter-branch rule is not needed.

Beside: the stake's paper figures for the plants were `1.60` (S1, uniform corner), `65.1` (S1, vertical) and `12.77` (S1'); the
run's are `1.110` at the least-excluding weighting, `64.855` and `12.663`. The vertical corner's 22.5 % at `L = 16` is the stake's
estimate and is printed at `0.2255`.

## Line A2

AS4 (the finder extended to walk plus read on V-beat) was not built or run. A2 is not read. The stake expected A2-NONE (CS2: a read
diagonal in position cannot create a momentum translation the walk lacks).

## Agreement with KEYSTONE-1's reading and ruling

`conformance/unify/KEYSTONE1_READ.md` (on `origin/main`) reads this campaign's records at `0c74eddc` and quotes them:
- G0 to G5 green, the floor `3.543173e-15`;
- G2's plants at `r' = 0.393` and `0.410`;
- AS1 (i) `1.555e-18`;
- AS1 (ii) `4.166667e-2`;
- AS1 (iii) `(Gamma, 0, 0)` on 1296 of 1296, `Gamma_1 = 1.194707e-1`, the zero classes at most `3.248e-13`;
- the empty point at `L = 6`;
- point 3's spreads `2.514e-2` and `3.133e-2` (second order `2.170` and `5.356`).

Every one equals this file's. It says "MOVING-READ-1 reads as its own records state", and so does this file.

This file adds what the keystone did not need: line B's branch (B-NOT-G), line C's (C-FRAME), the unread A2, and this campaign's
own outcome under its amendments and as frozen.

Where they part, so that it is plain:
- KEYSTONE-1's ruling counts K-RANK-ONE as a hit under its amendment 1. This file leaves the count of MOVING-READ-1's own outcome to
  the lead, and quotes the stake's "None is a hit".
- The keystone's convergent finding (the democratic mass matrix of Harari, Haut and Weyers) is the keystone's reading of AS1.
  This file's coupling relation is the stake's own R-ONE, stated before any comparison.
