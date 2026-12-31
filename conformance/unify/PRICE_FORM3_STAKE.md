# PRICE-FORM-3 stake (FROZEN 2026-12-31): does the frame's own cut pay 32/9 to `1e-6`, read on the certified kernel's own point function with the face points mapped away

**FROZEN 2026-12-31.** Campaign 128. Committed alone (`5d5612d2`) on branch `claude/price-form3`, from main at `9ec900d1`,
before any code of its instrument. Reviewed once by a fresh reader (`price_form3_prefreeze/REVIEW.md`, verdict FREEZE
AFTER FIXES); the decisions on its findings are in `price_form3_prefreeze/REVIEW_RESPONSE.md`, and the fixes were applied
in one pass (`bc810dd8`). The text below is the reviewed text of `bc810dd8` unchanged except this header. The prereg
audit passed at this commit.

`CAMPAIGNS.md` entry 128 says that deciding `32/9` at `1e-6` "takes a new staked design: the split cells first, then
the leading term subtracted at the face points". This stake takes the other route that
`conformance/kernel_spike/SPIKE_PRICE_FORM2.md` lists, design 2 of its section 4 (the "adapted rule" of task 7 in its
section 8), and takes it before the split cells are read: the split names which depth carries the slow term, and this
rule has no depth. PRICE-FORM-2 (frozen `c71748fd`) is untouched: its grid, its gates and its branches stand as
staked. Its amendment 2 says of its own row A: "row A therefore reads red, and a red model gate is NOT-PINNED. That is
known before the grid."

## Rulings (the research lead, 2026-12-31; written in before the review)

The draft of this stake put five proposals to the research lead, who ruled them as written.

1. **The tier.** The read is made on the certified kernel run as WebAssembly on the CPU, the tier PRICE-FORM-2's
   amendment 3 names (branch `claude/price-form2-cpu`, `70012d29`). No GPU cell is computed. Its cost is under one hour
   of four cores.
2. **Where the rule lives.** The point rule is a list written by the referee; the kernel evaluates every point with its
   own `l2_point`; the host adds. No new kernel function and no new certified tier. The spike's design 2 asks for both;
   ruling 7 of PRICE-FORM-2 puts the parameterised rule in the referee, and this keeps to it.
3. **A check, not a blind read.** The drafter has seen this design's answer in scratch ("Seen before freezing"). The
   stake is frozen as a check of a seen number on the record's instrument, and its `expected` is marked a CHECK.
4. **The bar.** `E_dec = 1e-6` in `A`, PRICE-FORM-2's, unchanged.
5. **The controls** d6, d7 and d9 are PRICE-FORM-2's. None is run here.

By the same word PRICE-FORM-2's queue on the CPU is paused between two of its cells while this stake's cells run. Its
split cells are the last two of that queue, so they are read after this stake. The draft the research lead ruled on
quoted entry 128 only as far as "a new staked design"; the entry's order, the split cells first, was found by the
review, is stated at the head of this stake, and is put to the research lead with the review's report.

## The question

PRICE-FORM-2's, word for word. On the frame's own cut P (five sub-steps per frame, offset 0) the band integral
`I = PV Int_F g d^3 l` gives the coefficient `A = -2 I / (pi ln 3)`. The research lead's hypothesis is a count: five places
per frame, one per bit, three frames, so `A = 2^5 / 3^2 = 32/9` exactly, that is

    I* = -(16/9) pi ln 3 = -6.1358085248,    A* = 3.5555556.

`A = 0.5794762893 x (-I)`, so `1e-6` in `A` is `1.7257e-6` in `I`. The price is `(A ln 3 - 2/3) / (16 pi^2)`: `0.0205139`
at PRICE-FORM-1's sixth resolution, `0.0205143` at PRICE-FORM-2's cell B21, `0.0205144` at `32/9`. Its equality on the
three axes is not at stake here; this stake reads its closed form.

## Why this design

PRICE-FORM-2 refines the rule by dyadic depth toward each face point, and its row A's last step ratio reads `0.758`
where its model derives `1/8` (`SPIKE_PRICE_FORM2.md`, section 4; amendment 2's "What was seen when this was written"
has it as `0.76`). By its D1 the integrand near a face point is a sum of homogeneous terms of degree `-2, -1, ...` in
the distance, smooth in direction away from the point. A map that takes the face point's corner to a cube carries the
Jacobian `p^2`, so a term of degree `-2 + k` becomes `p^k` times a function of direction: the innermost cells of the
depth ladder are gone, and Gauss-Legendre meets no singular point. Whether the sums then converge as that says is M2's
to test.

The kernel already exports the integrand at a point. `l2_point(l)` writes `[g_0, g_1, g_2, 1, q_0, q_1, q_2, 0]`, `hz` and
`hp`; it is the function the kernel's own direction sum calls at every radial point (`engine/kernel/src/c0_beat2.wat`,
`$b2_point`). The kernel's certification holds it to the referee's `point` in kernel mode, bit for bit, at the point
script's points (64 drawn inside `F`, then the specials): L2G1's `point` script at `fac 1`, and the joint rule's
`point2` script (LJ1) at `fac` 1/2, 1/4 and 1/8, on four worlds. Of the rule in force it reads the stencil factor alone
(`fac`, offset 112); the other seven settings of `l2_rule2` do not enter it.

## Seen before freezing (all of it)

- PRICE-FORM-1's read and PRICE-FORM-2's 75 records, as `PRICE_FORM2_AMEND2.md` and the spike list them; device cell B21
  reads `A = 3.5555361596`, and the staked extrapolation `R_B(18, 21) = -6.1357744300` gives `A = 3.5555357984`.
- PRICE-FORM-2 on the CPU tier, branch `claude/price-form2-cpu`: its certification and device plants, and its first owed
  cell W10_18 (`42cd4932`; `-6.1356735271`, `-6.1356732865`, `-6.1356734154` on the three axes at that cell's rule). Its
  read forms no estimate while cells are owed.
- A scratch evaluation of 2026-12-30 with the integrand written afresh from `SPEC_L2.md` and its derivatives taken
  exactly (no stencil), on this stake's rule: `-6.1357743435295` at 20 nodes, `-6.1357742926406` at 24,
  `-6.1357743074525` at 26, `-6.1357743079987` at 28, `-6.1357743077833` at 32; on a twelvefold-reduced rule in extended
  precision `-6.1357743077945` at 44, 52 and 60 nodes; by tanh-sinh `-6.1357743069933`. That is `A = 3.5555357276`,
  `1.98280e-5` below `32/9`.
- A search for a closed form of that value: 39 constants in every basis of two and three, 11,882 bases. Two relations
  under the chance limit, where forty numbers that are not the integral gave 0 to 11 each. None found.
- **This design on the certified kernel, in scratch, on 2026-12-31** (a Node host, its own fold search, not the
  referee's list). At `fac 1/4`: `-6.13524677352`, `-6.13574525606`, `-6.13577434009`, `-6.13577428770`,
  `-6.13577430517` at 12, 16, 20, 24 and 28 nodes. At 24 nodes: `-6.13577375595`, `-6.13577425602`, `-6.13577428770`,
  `-6.13577428968` at `fac` 1, 1/2, 1/4, 1/8, the steps in the ratios `0.0634` and `0.0625`, the axis spread `2.39e-7`,
  `1.50e-8`, `9.50e-10`, `7.95e-11`. Volume `4.9596831808` at every count from 8 nodes. No refusal.
  So the kernel's own integrand on this rule reads `A = 3.555535726`, the number of the line above.
- The two integrands on the same nodes, from values printed to eleven places: at 24 nodes the kernel's limit in `fac`
  is `2.8e-9` above the exact-derivative value, and the limit formed from each pair of neighbouring `fac` values is the
  same to `5e-10`; at 20 and at 28 nodes, with the stencil's offset measured at 24 nodes taken off, it is `1.3e-9` and
  `0.7e-9` above. The cause is not traced. It is 600 times under `E_dec`, and the floor `nu` below stands above it.
- On these readings the node steps at `fac 1/4` are `5.2e-8` from 20 to 24 nodes and `1.7e-8` from 24 to 28. The second
  is under `nu`, so M2 is met by its floor. On the arm the step from `fac 1/2` to `1/4` is `3.2e-8`, above `nu`, and the
  step from `1/4` to `1/8` is `2.0e-9`, under it: M1 forms one ratio.
- The fold on P, in scratch: `R(n)` runs from `pi/3 = 1.047197551` on the axes to `1.065570843` on the diagonals, and a
  radius off by one part in `1e6` moves the photon by `1.006e-6` to `1.047e-6` over a grid of 969,624 directions.
- The calibrators on this rule, in scratch, with no kernel and flat weights: at 20 to 32 nodes C1 is within `2e-14` of
  its exact value, C2 within `5e-15` of zero and C3 within `6e-13`; C1 with the hidden slow mode is `2.97e-4` off at 32
  nodes.
- **The review's readings**, all off the staked cells (`price_form3_prefreeze/REVIEW.md`), on the certified kernel with
  this rule at `fac 1/4`. With every radius moved by one part in `1e8`, `I` moves by `7.9e-6`, `2.40e-5`, `3.25e-5` and
  `3.61e-5` at 4, 6, 8 and 10 nodes, down for larger radii, equal and opposite for the two signs (made again by the
  drafter). The axis means at 6 and 8 nodes are `-5.5193036822` and `-6.0498210414`, and the terms' absolute values add
  to `16.8` and `17.0`. The half-trace at the referee's fold is at most `7.1e-15` over 4,000 random directions, and
  `ds/dR = -1.5` on an axis. One quadrant's share of the principal value is `7.8e-3`, `3.9e-3` and `3.9e-3` on the three
  axes. C1 formed from a list's own `l` and `W` at 12 nodes is exact to `1.1e-12`.
- Nothing here is blind. The staked cells are at the node counts and stencil factors already run in scratch.

## The rule D(n), fixed before the run

World P: `l2_world(0, 0, 0)`. Each face `(a, sg)`, `a = 0, 1, 2`, `sg = +-1`, and each quadrant `(su, sv)` is one unit
cube in `(t, u, v)`: the direction is `m = sg e_a + su u e_(a+1) + sv v e_(a+2)`, `n = m / |m|`, the radius `R(n)` is the
referee's `fold(n)`, and `l = t R(n) n`. The measure is `t^2 R^3 / q^(3/2) dt du dv` with `q = 1 + u^2 + v^2`. The face
point is `t = 1, u = v = 0`. Each cube is cut in seven boxes: `t` in `[0, 1/2]` whole; `t` in `[1/2, 1]` with `(u, v)` in
the three quarters away from the face point; and the quarter at the face point as three pyramids with their apex there
(`x = 1 - t`; `(x, u, v) = p (1, a, b) / 2`, `p (a, 1, b) / 2`, `p (a, b, 1) / 2`, Jacobian `p^2 / 8`). Every box carries
the `n`-point Gauss-Legendre rule in each of its three variables, with the nodes and weights of
`holon_unify::lorentz::gauss_legendre(n)`, called by the list writer; `Beat2::gl`'s kernel-mode table stops at 16
nodes. A cell has `168 n^3` points. For each cube their directions number `n^2` in the first box, `3 n^2` in the three
quarters, `n^3` in the first pyramid and `n^2` in each of the other two, and the referee makes one fold search for
each. The rule has no inner cutoff, no inner log panel and no depth: PRICE-FORM-2's `rmin`, `panel`, `ng_in`, `m_dir`
and `m_w` have no counterpart, and `R_IN` enters only as the start of the fold search.

The referee writes the list for each `n`: every distinct direction with its `n` and its `R`, the first box's `24 n^2`
carrying the weight `du dv / q^(3/2)` for the principal value; and every point's `l`, its weight with the measure and
the index of its direction, in the order face, quadrant, box, then the three node indices. It sums the calibrators
over the same list (G6). The kernel is set to `l2_rule2(12, 6, 0.25, 6, 12, 6, 5, fac_k)`, of which `l2_point` reads
`fac` alone. Each worker thread holds its own instance of the kernel; the outputs are gathered by list index, and the
sums are formed on one thread in list order in f64 with Neumaier's compensation, PRICE-FORM-2's host rule; the plain
sums are printed beside them.

## The cells, the estimator and its error, fixed before the run

Cells `(n, fac)`: the ladder `n = 20, 24, 28, 32` at `fac` 1/4 and 1/8, and the stencil arm `n = 24` at `fac` 1 and 1/2.
Ten cells, `30,363,648` points. For a cell, `I_j = Sum W (g_j - q_j) + PV_j` on each axis and `I` is their mean. `q_j` is
the quadrupole the kernel writes beside `g_j`, and `PV_j = Sum_dir w (1 - 3 n_j^2) ln R / 4` is its principal value, summed
over the first box's `24 n^2` directions; it is zero on the axis mean identically.

- **Stencil limit** (five-point stencil, error proportional to `fac^4`, PRICE-FORM-2's D4):
  `S(n) = I(n, 1/8) + [I(n, 1/8) - I(n, 1/4)] / 15`.
- **The estimate:** `I_hat = S(32)`, `A_hat = -2 I_hat / (pi ln 3)`, `delta = |A_hat - 32/9|`.
- **The floor** `nu = 2e-8` in `I`, PRICE-FORM-2's: a difference at or below it is rounding, no ratio is formed from it,
  and it enters the error whole. It is `1.2 %` of `E_dec`.
- **The error:** `E_I = E_n + E_st + s_ax + nu`, `E_A = 0.5794762893 E_I`.

| term | definition | why it bounds that source |
|---|---|---|
| `E_n` | `max(|S(32) - S(28)|, nu)` | node steps that contract by at least `1/2` leave a remainder no larger than the last step (M2 checks the contraction) |
| `E_st` | `|I(32, 1/8) - I(32, 1/4)| / 15` | the whole of the correction `S` applies: what is left after it is of the next order in `fac` (M1 checks the law) |
| `s_ax` | largest minus smallest of the three axes' `S(32)` | the axes are equal by PRICE-FORM-2's identity D, so their spread is rounding and whatever else breaks the symmetry |
| `nu` | `2e-8` | rounding, added whole. The sums are compensated; a plain f64 sum of a cell's 5.5 million terms, whose absolute values add to about 17, is within `1.0e-8` of exact in the worst case. This integrand sits `2.8e-9` from the exact-derivative one at 24 nodes (above). `nu` is PRICE-FORM-2's value, argued there from its deepest cells; on this rule these two are its reason, and it covers both together |

Every difference is formed from the cells' f64 bits, which the record holds in hexadecimal, never from a printed decimal.

## Branches (exactly one fires, read in this order; PRICE-FORM-2's rule and words)

1. **NOT READ.** Any instrument gate below is red.
2. **NOT-PINNED.** Not 1, and one of: a model gate is red; `delta <= E_A` and `E_A > E_dec`; `E_A < delta <= 2 E_A`.
3. **IS-32/9.** Not 1 or 2, and `delta <= E_A` (so `E_A <= E_dec`).
4. **NOT-32/9.** Not 1 or 2, and `delta > 2 E_A`. `A_hat`, `E_A` and `delta / E_A` are reported.

## Gates

**Instrument gates (red is NOT READ).**
- **G1 TIER.** (i) The kernel's digest is `f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac`, the certified
  one. (ii) The referee built for this run writes the pins the kernel was certified against again, into a directory of
  the run (`L2_PINS_DIR`), byte for byte: `pinsl2.json` (SHA-256 `450218a7bdabf66de13519aad7d0baf8cfe93cd726f582d478d200a6a5bca694`)
  and `pinsl2j.json` (`e3477620b85ea711725772d7849bdaf93355c9ff445bb7977c21aef541836f0e`), each equal to the committed
  file (`engine/kernel/L2J_RESULTS.md`). (iii) On every cell the kernel's ten outputs at every point equal those of the
  referee's `point` in kernel mode (`Trig::Kernel`) bit for bit: 0 differ of `168 n^3` compared, and the count compared
  is asserted.
- **G2 LIST.** The list the host read has the digest of the list the referee wrote; a cell has exactly `168 n^3` points;
  every one of the ten outputs at every point is finite; `fac_k` and `fac` read back from the header of every worker's
  kernel after its last point are the cell's; the refusal count of every worker's kernel is 0.
- **G3 FOLD.** No radius is NaN, and for every direction of the list the half-trace `s` of the walk at `R n / 2` (the
  referee's `vs_of(walk_matrix(..)).1`, the function its bisection brackets) is at most `1e-13` in absolute value.
  `|ds/dR|` is `1.5` on an axis, so this holds a radius there to `7e-14`. The bar is ten times the bisection's bracket,
  and it is this tight because `I` moves by `3.6e-5` when every radius moves by one part in `1e8` (the review, at 10
  nodes): `1e-13` is worth under `1e-9` in `I`. The photon at the fold point reads through `1 - s s` and resolves a
  radius to `1e-8` only; it is printed and gates nothing.
- **G4 VOL.** The sum of the weights is within `1e-8` of `4.95968318` on every cell (PRICE-FORM-2's gate and constant).
- **G5 PV.** Each of the three `PV_j` is below `1e-10` in absolute value at every `n` (PRICE-FORM-2's audit bar).
- **G6 CAL.** PRICE-FORM-2's calibrators `K(x, u, v)`, `x = 1 - t` (its table of C1, C2 and C3), summed by the referee
  over the list as written: `T(l) = K (1 + u^2 + v^2)^(3/2) / (R^3 t^2)` times the point's own weight, with the face,
  `u`, `v` and `t = |l| / R` formed back from the point's `l`, and `R` its direction's. At every `n` of the ladder C1 is
  within `1e-8` of `48 ln(4/3) = 13.808739477685`, C2 within `1e-8` of `0`, C3 within `1e-8` of `30.69649688977`.
- **G7 PLANTS.** Every plant below reads as stated.

**Model gates (red is NOT-PINNED).**
- **M1 ST.** On the arm at `n = 24`, `[I(1/2) - I(1/4)] / [I(1) - I(1/2)]` and `[I(1/4) - I(1/8)] / [I(1/2) - I(1/4)]` are
  both in `[1/24, 1/12]` (the law gives `1/16`; PRICE-FORM-2's window). A ratio is waived only where its numerator, the
  later step, is at or below `nu`; a ratio whose denominator alone is at or below `nu` is red. The number of ratios
  formed is reported; with none formed the stencil's steps are all at the floor and M1 is met by it.
- **M2 NODE.** `|S(28) - S(24)| <= |S(24) - S(20)| / 2` and `|S(32) - S(28)| <= |S(28) - S(24)| / 2`, an inequality whose
  left side is at or below `nu` counting as met. The record says of each whether the inequality or the floor met it.

## Plants (each must read as stated; a plant FAILS if the gate it names stays green)

plants: each device plant is put on a cell of this grid, whose totals are nonzero in the sector the plant acts on
(`I` near `-6.14`, the volume `4.96`, C1 `13.8`, one quadrant's share of a `PV_j` of order `1e-2`); each is run on this
instrument before the branch is read.

| plant | what is planted | must read |
|---|---|---|
| Q1 | one pyramid of one quadrant left out of the `n = 20` list | G2 red (`168 n^3 - n^3` points) and G4 red (short by more than `1e-8`) |
| Q2 | the list's first direction's radius times `1 + 1e-6`, planted before its points and weights are formed | G3 red at that direction: `|s|` above `1e-6` against `1e-13` |
| Q3 | one weight of the list file raised by one ulp after it is written | G2 red on the digest |
| Q4 | the cell `(20, 1/8)` run at `fac 1/4` | G2 red on the header; with the read-back spoofed, G1 red, more than 0 points differing |
| Q5 | a kernel assembled from the sources at `676ec4e1` with the `0.25` of `$b2_point`'s quadrupole changed in its last place; the same build unplanted gives G1's digest | G1 red on the digest; with the digest check off, G1 red on the bits |
| Q6 | C1 plus PRICE-FORM-2's hidden slow mode, `1e-3 x [(x+|u|+|v|)^(-5/2) - (1+|u|+|v|)^(-5/2)]`, exact value known | G6 red: further than `1e-8` from its exact value at `n = 32`, a mode the map does not remove |
| Q7 | synthetic cells whose limit is `32/9` | IS-32/9 |
| Q8 | synthetic cells whose limit is `A = 3.5555357` | NOT-32/9 |
| Q9 | Q7 with the arm's steps in the ratio `1/4` | M1 red: NOT-PINNED |
| Q10 | Q7 with node steps that do not contract | M2 red: NOT-PINNED |
| Q11 | Q7 with `delta = 1.5 E_A`, then `2.5 E_A` | NOT-PINNED, then NOT-32/9 |
| Q12 | Q7 with, at every cell, one axis raised by `1e-6` and another lowered by `1e-6` (every mean unchanged, every model gate green) | `s_ax = 2e-6` alone carries it: `E_A` above `E_dec`, NOT-PINNED; with `s_ax` left out of `E_I` the same cells read IS-32/9 |
| Q13 | the referee's twin run with its plant `S1Shift` (the kernel-mode sine's `S1` moved by `1e-12` relative) on the cell `(20, 1/4)`, on the unplanted list | G1 red on the bits, more than 0 points differing |
| Q14 | one hexadecimal digit changed in a copy of the committed `pinsl2.json`, and the referee's pins compared with the copy | G1 red: the files differ |
| Q15 | one quadrant's directions left out of the principal-value sum at `n = 20` | G5 red: a `PV_j` above `1e-10` |
| Q16 | Q7 with G4 marked red | NOT READ |
| Q17 | Q7 with one cell's record absent | no branch is printed |
| Q18 | the `n = 20` list with the first box's `l` written at `t / 2`, its weights unchanged | G6 red on C1; G2's count and G4 green |
| Q19 | Q7 with arm steps `1e-9`, then `1e-6` | M1 red: NOT-PINNED |

Q7's cells form both M1 ratios and both M2 inequalities with every left side above `nu`. In Q9 to Q12 and Q19 the
planted steps are above `nu`, the gate or term named is the only one that turns, and the code prints every model gate
for each plant.

## Prediction

The research lead's, as PRICE-FORM-2 has it: **IS-32/9**. expected: NOT-32/9 with `delta` near `1.98e-5`, a CHECK of the
scratch readings above and not a prediction.

## What is and is not claimed

- IS-32/9 says the band integral of route R on P, with the stencil and the node count taken to their limits, is `32/9`
  within `E_A <= 1e-6`. NOT-32/9 says the same integral excludes `32/9` by more than twice `E_A`, and reports the number
  the cut pays. Neither moves the price's equality on the three axes or any other row.
- Held as in PRICE-FORM-2 and not taken to a limit: the fold search (scan `0.01` from `R_IN = 1.0`, bisection to `1e-14`,
  worth under `1e-10` in `I`), the stencil's order (five points) and the photon's `1 - s s` formula. The band's
  arithmetic is the kernel's as certified; this stake changes the points it is asked at and nothing else.
- The agreement of this read with PRICE-FORM-2's cells is not gated. Both are on record, and B21's `A = 3.5555361596`
  sits `4.3e-7` from the scratch reading of this design.
- A NOT-32/9 leaves the price's closed form a derivation owed; the band's exact leading form at a face point is owed
  already by PRICE-FORM-2's ruling 4. The hypothesis of 2026-12-07 is the research lead's to rule on.

## The tier and the box

Kernel tier: L2 with the joint-rule amendment, the certified kernel named in G1, run as WebAssembly under Node on the CPU
(PRICE-FORM-2's amendment 3). The referee is `holon-kernel-ref/src/beat2.rs` in kernel mode, unchanged: it writes the
lists with its own `fold` and evaluates every point with its own `point`. The estimator, the branch code and the synthetic
plants are Rust; the host is Node. One job at a time under `nice -n 19` with four threads, while PRICE-FORM-2's queue is
paused between two of its cells.

**Order of work.** This stake committed alone; one review by a fresh reader, whose numerical checks stay off the staked
cells; the fixes in one pass; the freeze. Then the referee's list writer and twin, the host, the estimator; the
calibration pass; the ten cells, smallest first; the device plants; the branch. The branch code refuses to print a branch
until every cell and every gate is present.

witness: none (the stake reads a numerical integral, the walk's price at first order in the coupling on its own cut.
`CIRISHolon.StraightLine` step 2 names it, "The number, computed", and says PRICE-FORM-2 decides its closed form at
`1e-6`; step 12 holds the cut it is read on; `STEELMAN.md` floor 8 states that the number is not in Lean.
`Locks.price_coefficient` and `KeptLeak.kept_W_one` hold the arithmetic of `32/9`; neither is tested here.)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-BAR-FROM-THE-READ, M-FLOOR-UNSTAKED,
M-FORMAT-FLOOR, M-REFEREE-FIT-FORM, M-RETRODICTION-AS-PREDICTION, M-VACUOUS-SUCCESS, M-REGIME.

- M-PLANT-OBS, M-PLANT-SECTOR: the plants line above.
- M-DEVICE-CLASS: one device class, the WebAssembly kernel on a CPU; no GPU cell enters, and the bits are the referee's.
- M-PROVENANCE-OVERREACH: a digest names the file it was taken of. The kernel's digest is read from the file loaded,
  and a list's digest from the bytes the host summed.
- M-BAR-FROM-THE-READ: `E_dec`, G4's bar and constant, G5's bar, M1's window and the `1/2` of M2 are PRICE-FORM-2's,
  and so is `nu`, all frozen on 2026-12-07, before any cell of PRICE-FORM-2's grid and before any reading of this rule.
  G4's constant is route R's volume, a reading of another observable. G6's `1e-8` is a hundredth of `E_dec`; G3's
  `1e-13` is ten times the bisection's bracket. No bar on `I` or `A` is taken from a reading.
- M-FLOOR-UNSTAKED: M1 and M2 read ratios, and `nu` is their staked floor.
- M-FORMAT-FLOOR: differences are formed from f64 bits, as stated under the estimator.
- M-REFEREE-FIT-FORM: `S(n)` is an extrapolation in `fac` of the form `fac^4`; the whole of its correction is in `E_st`,
  and M1 tests the form.
- M-RETRODICTION-AS-PREDICTION: the answer was seen before this was written; the stake is a check and says so.
- M-VACUOUS-SUCCESS: G1 and G2 assert their counts, M1 reports how many ratios it formed, and M2 says of each
  inequality whether the floor met it.
- M-REGIME: `nu` is PRICE-FORM-2's value, taken there in the regime of its deepest cells; its reason on this rule is in
  the error table. Every reading above carries its rule, its node count and its `fac`.
