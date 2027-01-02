# HAND-9 amendment 3, on the research lead's word: both integrals on places laid by the carrier's own gaps, and what was owed before the read

2027-01-01. Committed alone, before any integral of the carrier on `f = 9, 10, 11`, light's or the electron's. The word
was given on 2027-01-01 to the question "Shall I amend HAND-9's frozen stake to the new layout, committed alone, then run
its remaining gates and its read on this machine?" ("Yes to all 6"). That question described light's layout alone. Section 3
changes the electron's rule as well, for the reason it gives, and section 4 restates the clauses that have no case on this
carrier or whose bar lies under its rounding. The amendment changes the stake (`a8826ed8`) and amendments 1
(`a823b253`) and 2 (`995854d7`) where section 4 says and nowhere else. The question, the carrier, the outcomes and their
order, `b = 2e-5` and the forecast stand.

**Reviewed once** at its first commit, `f1ba19f4c`, by a fresh reader (`hand9_prefreeze/REVIEW_AMEND3.md`: FREEZE AFTER
FIXES). This is the text with the fixes, applied in one pass and answered one by one in
`hand9_prefreeze/REVIEW_AMEND3_RESPONSE.md`. It is frozen at its commit.

## 1. Seen when this was written

- The stake, its amendments and their records. On `f = 9`: the gaps, the masses and the nodes' cones at `lambda = 1`; the
  count, the places, the steps and the weights of the layouts below; the kernels' pace; G-Z8 (i) on gaps alone; and at
  `lambda = 0.5` and `0`, off the staked strength, the point against its referee and its closed forms (section 5). G-W3 and the
  nodes of G-W0 are identities of matrices, seen at `lambda = 1` too.
- On the record's own carriers, F0, F3 and F5, the integrals of sections 2 and 3.
- **Not seen:** any integral of the carrier on `f = 9, 10, 11` at any strength, in light's lines or the electron's.
- **A first rule for light, and why it changed.** It had no clause 2, and clause 4 stood at `0.2`. At order 5 it read the
  longitudinal line above `b/10` on F0 at `0.90` and `0.95` and on F5 at `1` (`3.5e-6`, `5.4e-6`, `2.3e-6`), and `|m0|`
  above `b/30` on F0 at `0.86`, `0.90` and `0.95` (`1.8e-6`, `7.8e-7`, `1.1e-6`). Both clauses came in after that.
- **Two red gates at `lambda = 0.5`, and what changed.** G-Z1 read `1.4e-6` at one of its near-closings, and then `1.8e-6`
  on the nodes' spheres with 11 modes over, before item 3 took the box's least side; the clause G-Z2 (ii) read red as staked
  (item 9).
- **Written before this text:** the two generators, the light driver's new branch and its twin, the electron's driver and
  its twin, the changed clauses of the gate program, the referee's reversed mass and HAND-5's matrix gates on the kept forms.
  They were tried on F0, F3 and F5, on `f = 9` off the staked strength, and on gaps, places, weights and matrices alone.
  Their specifications, `SPEC_HAND6_DRIVE_AMEND6.md` and `SPEC_HAND9_RAYS.md`, were committed after this text's first commit and
  before their code.
- **Made between the first commit and this one,** with that code (`3a604d923`): G-ZT and G-RT on `f = 9` at `lambda = 0.3`
  with their plants, equal in every bit and no value printed; the places of A, B, E and E'; G-BALL; G-KA's electron lines;
  G-K3's electron clause on F0, F3 and F5 at `1` and on `f = 9` at `0.3` and `0.5`; P-Z8; HAND-5's matrix gates at `f = 0`
  and `f = 9` at `lambda = 0.5`. Sections 2, 3 and 5 hold their numbers. G-W1's lines and light's known answers were running
  and were not read.

## 2. Light: one tree of boxes in place of the grid and the 27 balls

Amendment 2's rule asks `6.78e8` points at `N, N', N''` and `1.09e8` in the balls, and the 27 balls ask an instrument of
their own. A uniform grid pays everywhere for the sharpest place of the zone. A tree of boxes is fine only there.

**The rule** (`hand9_layout/layout.mjs`). It reads two things, the half-gap of the carrier and the closed cones of its 35
gapped nodes (`hand_ladder1_runs/cone_law.mjs`), and nothing of `S`. The zone is cut into 64 boxes of side `pi/2`. A box is
halved along one axis while one of clauses 1 to 4 holds, then by clause 5 alone:
1. it reaches inside `|k| < 0.18`, where the origin's ball has the whole weight (`1 - psi < 1.2e-14`), and a side is above
   `0.05`; a box wholly inside is left out;
2. a side is above `pi/8`;
3. at its centre or a corner, a side is above `(c_0/c_2)^(1/2)`, the distance to the half-gap's complex closing along that
   axis (`c_0 + c_2 t^2` its square near its least value);
4. it meets `0.22 < |k| < 0.68`, the partition's edge, and a side is above `1.02 pi/32`;
5. on some node's cone, within `0.7` of the node, its order-5 and order-7 sums differ by more than `1e-9`.

Each box takes a product Gauss-Legendre rule. The tree is written as text. The driver and its twin read the text and repeat
none of these tests.

| layout | first cells | boxes | least side | sha256, first 16 |
|---|---|---|---|---|
| A | from `-pi` | `30,125` | `2.397e-5` | `5ad641447ccf540e` |
| B | moved by `pi/6` on each axis | `31,191` | `2.397e-5` | `455238c029608de2` |

**Where the answer is on record** (order 5 against HAND-6's and HAND-8's grids; the bar is `b/3 = 6.67e-6`, the longitudinal
line's `b/10 = 2e-6`). These two were read by a scratch evaluator on a scratch laying of this rule, made after the first
rule of section 1 failed, `9,370` and `13,415` boxes; the generator above lays `9,366` and `13,400`. Section 4 item 5 reads
them again in the read's own driver.

| carrier | strength | `(3/2) max |Delta D0|` | largest longitudinal line |
|---|---|---|---|
| F0 | `0.95` | `4.70e-8` | `5.1e-7` |
| F5 | `1` | `2.57e-7` | `6.6e-7` |

At order 4 on F0 at `0.95` the longitudinal line reads `2.8e-6`, above its bar. With clause 3 loosened by `1/0.65` it reads
`4.8e-6` at order 5. So the orders are 5 and 6, and clause 3 stands at `1`. The reader of this text read three more at order
5 on the generator's own layouts: F0 at `0.90`, longitudinal `1.9e-8` and `|m0|` `3.4e-9`; at `0.86`, `|m0|` `1.9e-9`; and
at `pi/4 + 4.505e-6`, where the half-gap at `(pi, pi, pi)` is this carrier's `3.6e-5`, `2.5e-7` and `1.4e-9`.

**On this carrier's cones** (each node's closed cone summed over the layout, `3/2` of the largest of the six pairs against
order 10): on the worst node A at order 6 `5.85e-9`, A at order 5 `1.72e-8`, B at order 5 `3.00e-8`; over the 35 nodes together
`3.81e-8`, `1.28e-7`, `1.94e-7`. B at order 4 sums to `1.03e-5`, above `b/3`.

## 3. The electron: rays graded by the gap on its own edge

HAND-5's rule asks `60,450,624` points at level 3 and `95,551,488` at level 4, and the processor path of amendment 1 returns
`776` a second on four threads. The rule grades its directions toward the middle of each cube face, along both axes of the
face, for the six places `(pi/3) e_a` where the gap closes at `lambda = 0`. At `lambda = 1` on this carrier nothing closes: the
least gap anywhere on the edge of the electron's region is `0.0943`, by those six places, and `0.190` to `0.494` at the cube's
corners.

**The rule** (`hand9_layout/rays.mjs`). It reads the electron's phase gap at the photon's fold, `pi - Phi`, and nothing of
the integrand. Each cube face starts as 16 square cells. A cell is quartered while the gap varies over it by more than the
factor `1 + q`. Along a direction, `1/2 < r < R(n)` with `R` the fold is cut from the fold inward into panels, the first two
equal, each later one twice the one before, the first at most `q_x/4` of the cell's least gap. Inside `r < 1/2` the
directions are a product rule and the panels halve toward the origin.

| layout | `q`, `q_x` | cells | panels | sha256, first 16 |
|---|---|---|---|---|
| E | `1`, `1` | `288` | `1,483` | `5c18634193695c62` |
| E' | `1/2`, `1` | `975` | `4,929` | `52ec01d9ec041dfd` |

**Where the answer is on record** (layouts laid at `q = q_x = 1` from each carrier's own gap; `X_j` and `delta_f` less the
record's; the bar is `b/3 = 6.67e-6`):

| carrier | strength | points | order | `delta_f` | its axes |
|---|---|---|---|---|---|
| F0 | `1` | `147,456` | 8 | `-1.79e-8` | `-2.09e-8, -1.70e-8, -1.56e-8` |
| F3 | `1` | `196,608` | 8 | `-1.80e-8` | `-2.10e-8, -1.71e-8, -1.57e-8` |
| F5 | `1` | `147,456` | 8 | `-1.80e-8` | `-2.10e-8, -1.72e-8, -1.58e-8` |
| F0 | `0` | `1,972,152` | 5 | `-1.50e-6` | `-1.50e-6` on each |

At zero strength the record is the clause's own `0.0205139`; the closing there asks the finer cells of section 4 item 12.
At order 6 the first three read `-1.78e-8, -1.73e-8, -1.98e-8`. On F0 at `0.08370366`, where its least gap on the edge is this
carrier's at the six places (`0.0977`), E's rule at orders 6 and 8 and E''s at order 6 agree within `3.2e-10`.

**The common `-1.8e-8`** is the rounding of the point's stencils near the origin. The record's rule starts at `r = 1e-6`, where
its steps are `1e-8`; this rule stops at `2^-13`. Carried to `2^-15` this rule moves by `7e-10` on F0,
and carried to `2^-21` by `2.7e-7` on F0 and on F5. PRICE-FORM-2's stake has the same rounding as its D6.

## 4. The amendment

1. **Light's exterior.** The grids `N, N', N''` and the 27 node balls go, and with them the strips, the `17.5`, the balls'
   `0.1` and G-Z3's forecast. The exterior is a layout of section 2. The origin's ball and the partition `psi` stand as HAND-6
   has them: `2 x 48` radial, `48`, `96`, and the `3/4` orders.
2. **Light's five lines:** the main line, A at order 6 with the ball; `N'`, A at order 5; `N''`, B at order 5; the ball at
   the `3/4` orders; the step halved on A at order 5 with the ball. The certified reader `hand6_read` takes them as it takes
   HAND-8's. `N_gamma`, `3/2` of the largest of its four differences, is at most `b/3`; the balls' share of that budget is
   now inside it. **The lines are checked first:** the record prints each line's form, strength, plant bits, layout digest,
   order, step scale and ball orders, the electron's three lines with them, and the read is taken only where they are this
   list's. Plant **P-L**: `N'` given in the place of `N''` is refused.
3. **The step.** In a box of least side `s`, `h = min(|k|/64, s/64, 2^-11)`; in the origin's ball `h = min(|k|/64, 2^-11)`. The
   strip and ball clauses of amendment 2 item 6 go; its cap stands.
4. **The electron's three lines:** E at order 8 with the inner ball at orders `8` and `16` and `12` halvings is the read; E'
   at order 6 with `6`, `12` and `10` is its check; and E' once more with the point's two stencil steps halved, as light's
   fifth line is, by the referee's point, since the kernel forms its steps inside. G-W5's electron clause is
   `e_f = (3/2) max_j max(|X_j(E) - X_j(E')|, |X_j(E') - X_j(E' halved)|) <= b/3`. `delta_f` is the read's axis mean, its
   axes reported apart. HAND-5's levels 3 and 4 go. Plant **P-E**: the check on 96 uniform cells, one panel, order 2, must
   read above `b/3` (the same cells miss by `4.8e-3` on F3).
5. **G-KA, the known answers, new.** In the read's own drivers, on layouts laid by the same rules. Light on F0 at `0.95` and
   F5 at `1`, order 5: `(3/2) max |Delta D0| <= b/3` against the record's lines, `|Z_long| <= b/10`, `|m0| <= b/30`, the
   scalar `<= 1e-12`, and the ball's part equal to the record's in every bit on F0. Light also on F0 at `0.90` and `0.86`
   against the record, and at `lambda = 0.785402668`, `4.505e-6` over `pi/4`, where `(pi, pi, pi)` has this carrier's
   half-gap: no line is on record there, and `|Z_long| <= b/10`, `|m0| <= b/30` and the scalar are its clauses. The electron
   on F0, F3 and F5 at `1`, order 8: each axis within `b/3`. Plants: **P-KA**, light's boxes uniform at `pi/8`, order 3, on
   F5 (`6.6e-3` seen; the longitudinal line `2.3e-2`); **P-KAe**, P-E's cells on F3 (`-4.8e-3` seen).
6. **G-BALL restated on the cones**, for A at orders 6 and 5 and B at order 5: at every one of the 35 nodes `3/2` of the
   cone's sum against order 10 is at most `b / (12 x 27) = 6.17e-8`, the stake's bar for 27 balls. Plant **P-BALL**: a
   layout whose boxes about `(pi, pi, pi)` stop at the side `4.5e-4`, four times that node's own scale (`3.49e-3` at order
   5, seen). The stake's own ball rule, summed on the same cones with its partition, reads `8.8e-8` at one of the 27, above
   that bar.
7. **G-ZT on boxes, and G-RT for the rays.** G-ZT: a layout of `1,593` boxes at order 2 with the ball at `24, 24, 48`,
   `lambda = 0.3`: the driver on 1 and 3 threads and the twin equal in every bit, no value printed; and on A at orders 6 and
   5 and B at order 5 the count, the weights' sum and the sha256 of every place, step and weight equal in driver and twin.
   G-RT: the same for the electron's driver and twin, on a layout of 96 cells and on E and E'. Plants: P-ZT, `lambda` one
   unit in the last place; **P-PT**, one letter of a layout's text changed.
8. **G-Z1** at the 1,400 modes and at 200 on the spheres `g_n/v_max`, `3 g_n/v_max` and `30 g_n/v_max` about the 27 nodes
   amendment 2 balled, each with the step of the box of A that holds it. **G-K0** at the same 200. **G-K3's electron clause
   restated:** at 100 of the places HAND-5's point gate draws, the turned points differ by at most
   `1.5e-13 (SA/hz + SB_j/(3 hp))`, the scale of H5E-G1 (d): the stake's `1e-13` on the values the stencils take, through
   the five-point rule's weights, whose sizes sum to `3/2`. The staked `1e-13` on the point itself is below its rounding:
   F0, F3 and F5 miss it at `1` by `4.8e-13` to `7.6e-13`. P-K3 must exceed each of G-K3's three bars, the electron's in its
   own number.
9. **G-Z2 (ii) restated as a limit.** Its bar `2 q^2` is the size of F0's departure at the origin, where the largest `m/k^2`
   is `1.333` at `lambda = 1`. Here it is `7.334`, and the departure, `O(q^2)` still, grows with its square. The clause is
   now: from `q = 1e-3` to `5e-4` the departure falls by at least 3, and its value extrapolated in `q^2` is at most `1e-6`,
   the two bars of (i). P-Z2d must fail it.
10. **On the main line:** G-Z5 with P-Z5c (`HAND6_AMEND2.md` section 2, which withdrew P-Z5a), G-Z2 (iii) with P-Z2b,
   outcome 2's test with P-Z9, and G-Z6 reported (`HAND6_AMEND4.md`) with P-Z6, caught when the planted `delta_plus,0` reads
   `1e-4` above the unplanted one and the other five values do not move. **P-Z3:** `N'` taken on uniform boxes at `pi/8`,
   order 3; on the cones alone one node is `0.66` off. **On the test layout of item 7 at `lambda = 1`,** read by verdicts
   and differences alone: G-Z5's scalar clause with P-Z5b, and G-Z7 with P-Z7. **G-Z7 restated.** The kept mass reads the
   hops in order, so the reversed carrier's is the leak of the reversed beat with every read before its hop, `m(-k)`. The
   point's bit `0x10` leaves the mass on the forward beat (`SPEC_HAND5_AMEND1.md` section 2), and on `f = 9` that is another
   carrier: at HAND-5's 20 modes at `lambda = 0.5` it misses the forward point at `(-q, -k)` by `3.3`, where F0 reads
   `2.2e-14`. So the referee's twin builds the reversed carrier whole, with its own mass, on the layout with the sign of
   every place changed, and it is read against the driver's forward line at the stake's `1e-10`. Plants: P-Z7, and
   **P-Z7b**, the bit alone. The read takes the forward carrier, and nothing in it moves.
11. **G-Z8 (i)** at every place the lines evaluate and every step's, the `3/4` ball's and the halved steps' with them: in
   the region `r_n < R_n/2` of a node amendment 2 balled, at least `0.99 g_n`; elsewhere with `|k| >= r_c = 0.1`, at least
   `0.99 g_f = 0.03810`. **P-Z0:** the region of `(pi, pi, pi)` counted as exterior; the gate must fail.
12. **Three of HAND-5's clauses have no case on this carrier.** G-W0's `q* >= 8 q_max` kept a finite window of `q` inside
   every node's gap. This read has no window: its derivative is at `q = 0`, its steps are item 3's, and G-Z1 reads them. The
   clause goes on `f = 9, 10, 11`, where the half-gap at `(pi, pi, pi)` is `3.6e-5`; the rest of G-W0 stands. **G-W1, both
   clauses,** is taken at `f = 0`, where G-K0 makes the fork HAND-8's in every bit: on `f = 9` at `lambda = 0` the kept mass
   is not zero off the nodes (`0.2529` at `(0.3, -0.7, 1.1)`), so that form has no massless limit: its point misses the
   massless beat's by `4.7` on that clause's own scale. The light clause keeps `1e-12` and P-W4. The electron's clause keeps
   its own bar, `|delta_f(0) - 0.0205139| <= b/3`, on `1,608` cells laid at `q = q_x = 2` down to the side `2^-12`, order 5,
   with P-W9a and P-W9b.
13. **Beside, deciding nothing, after the read:** `f = 10` and `f = 11` on layouts laid by the same rules from their own
   gaps and cones, their masses added to the generators and the layouts committed before their lines, with G-ZT on each; and
   each light node's cone weight in place of each ball's contribution.

**The origin's window, which amendment 2 owed.** `cos Phi = cos omega cos m` gives `omega <= Phi <= (omega^2 + m^2)^(1/2)`.
At `lambda = 1`, `m <= 7.334 k^2` for `|k| <= 0.1` (20,000 directions at five radii), and `omega` is the massless beat's. So
`1 <= Phi/omega <= (1 + 5.98 k^2)^(1/2)` with `omega = 3|k|`, which is `1.0295` at `|k| = 0.1`, against the survey's
`1.0264`. Inside `r_c = max(0.1, 2 g_f/3) = 0.1` the gap is at least the massless beat's, and its denominators are bounded
as HAND-6 bounds them.

## 5. Read off the staked strength, or on gaps alone, before this text

| gate | on `f = 9` at | reads | bar |
|---|---|---|---|
| G-W0, G-W8, G-W9 | `lambda = 0.5` | `9.0e-16`; `7.8e-16`; `1.5e-14` | `1e-12` |
| G-W3, both beats | `lambda = 1`, 20 points | `1.1e-15` | `1e-12` |
| P-W5, P-W1, P-W8; P-W2 | the same | `1.3e3`, `1.9`, `0.031`; `0.11` | fail above `1e-3` |
| G-W1's light clause, P-W4, item 12 | on `f = 0` at `lambda = 0` | `8.4e-15`; `9.8e-3` | `1e-12`; fails |
| G-Z7, item 10, at the referee's own 12 modes | `lambda = 0.5` | whole `1.2e-14`; the bit alone `1.1` | `1e-10` |
| G-K3's electron clause, item 8 | `lambda = 0.3`, `0.5` | `8.0e-12`, `7.7e-12`; of its scale `4.0e-15`, `5.5e-15` | `1.5e-13` |
| the same on F0, F3, F5 | `lambda = 1` | `4.8e-13`, `4.8e-13`, `7.6e-13`; of its scale `3.1e-15`, `2.3e-15`, `5.7e-15` | `1.5e-13` |
| P-K3 in the electron's number | the five together | of its scale `0.014` to `0.21` | fails |
| G-Z1, item 8 | `lambda = 0.5` | `3.08e-8`; the spheres `2.88e-8` | `1e-7` |
| P-Z1c, a coefficient by `1e-6` | `lambda = 0.5` | `1.003e-6` | fails |
| G-Z2 (i) | `lambda = 0.5` | fall `3.94`; `2.79e-8` | `3`; `1e-6` |
| G-Z2 (ii) as staked | `lambda = 0.5` | `2.19` times `2 q^2` | `1` |
| G-Z2 (ii), item 9 | `lambda = 0.5` | fall `4.00`; `7.5e-11` | `3`; `1e-6` |
| P-Z2d, item 9 | `lambda = 0.5` | fall `1.00`; `2.08` | fails |
| G-Z4 | `lambda = 0` | nodes `6.63e-7`; sums `7.60e-7` | `3e-6`; `1e-5` |
| G-Z8 (ii) | `lambda = 0.5` | least fall `826` | `500` |
| P-Z8 | `lambda = 0` | least fall `0.875`, at `(0, 0, -2/3) pi` | fails |
| G-Z8 (i), item 11 | `lambda = 1`, A at order 2 | `1.0014` of the region's own | `0.99` |
| P-Z0, item 11 | `lambda = 1`, A at order 2 | `0.00096` of `g_f` | fails |

Light's five lines ask `19.0` million points and the electron's three `3.0` million.

misfits: M-BAR-FROM-THE-READ, M-STALE-INSTRUMENT, M-CHEAPER-THAN-ITS-PRICE, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS,
M-PLANT-SECTOR, M-PROVENANCE-OVERREACH

- M-BAR-FROM-THE-READ: no value of the read exists. `b`, `b/3`, `b/10`, `b/30` and G-BALL's bar are the stake's, and item
  9's bars are G-Z2 (i)'s. Item 8's bar for G-K3 is the stake's `1e-13` carried through the stencil's weights, written after
  the clause read red on F0, F3 and F5; item 9 was written after G-Z2 (ii) read red at `lambda = 0.5`; light's rule after
  the first rule failed, and the electron's after the trials of section 3. Section 1 says what each saw.
- M-STALE-INSTRUMENT: the kernels do not change. The drivers, their twins and the gate program do; each record names its commit.
- M-CHEAPER-THAN-ITS-PRICE: the counts are of the layouts' own text, before the read.
- M-CONTROL-CANNOT-FAIL: each restated gate keeps its plant or takes a new one, a plant that convicts nothing on this read is
  not named (P-Z5a), and item 5 reads the whole chain on answers the record holds.
- M-PLANT-OBS, M-PLANT-SECTOR: each plant is nonzero in the sector it acts on and names the gate that reads it: P-BALL and P-Z0
  the region of `(pi, pi, pi)`, P-KA and P-Z3 light's boxes, P-E and P-KAe the electron's cells, P-PT the layout's text, P-L the
  list of lines.
- M-PROVENANCE-OVERREACH: a sha256 names a layout's text and nothing more. What a layout resolves is read by items 2, 4, 5
  and 6.

witness: `CIRISHolon.WilsonRead.gap_iff` (every node but the origin is gapped), `CIRISHolon.MirrorCarrier.node_carrier`
(the nodes' cones), `CIRISHolon.ConeCount.origin_cancels` (the origin's ball)
