# CELL-BEAT-3 stake: the wall held by a pump equal to the turn, read at the standing strengths and in the limit of small strength, against the record's cells

FROZEN 2026-12-13 after one adversarial review (`cell_beat3_prefreeze/REVIEW.md`, verdict FIX-THEN-FREEZE; every item
answered in `cell_beat3_prefreeze/REVIEW_RESPONSE.md`; the revision is `a05cf8af`, and this freeze changes this
paragraph and the next and nothing else). No code for this stake exists at the freeze and nothing in it has been run.
Campaign 38, the cell's length (the fair table's dark-energy row). It is CELL-BEAT-2 (`CELL_BEAT2_STAKE.md`, frozen
`acae123c`) with one family of arms added, read on the fork of its amendment 1 (`CELL_BEAT2_AMEND1.md`, `490d0594`).
Every definition, gate and plant of CELL-BEAT-2 that this file names is taken by reference and stands as frozen
there, with amendment 1's G6 in place of the stake's.

**Every edge below is a figure on the record at the freeze.** THIRD-JOIN-1 amendment 2's record
(`third_join1_runs/LOCM.txt`, branch `unify/third-join1`) sets no edge here. It feeds one printed line (section 6),
read as that record stands when this stake's read is taken, and printed as "not located" where it holds no pair of
points that bracket the cell.

**In view when drafted and revised.**
- CELL-BEAT-2's two reads: as staked, G6 red and every line at its 0 branch (`CELL_BEAT2_RESULTS.md`); under
  amendment 1, a cell of `0.9559` on arm H and `0.7792` on arm P under the count of words on the one whole cone
  (`CELL_BEAT2_AMEND1_RESULTS.md`), with every axis value, `k_on`, `k_wear`, the convergence steps and the mean kept
  length that record prints.
- Both pilots off the staked point (`cell_beat2/pilot_pump/`, grid 32, chains to 48, the frozen tier
  `kernel_cell_on.wasm`): the pump's eight strengths at `delta = h = 0.02` (`pilot_g32_means.txt`), and the ratios
  (`pilot_ratio_g32.txt`, `pilot_ratio_g32_means.txt`). The rows at a pump equal to the turn are a cell of `1.2623`
  (turn `0.015`, read `0.01`), `1.2746` (turn `0.03`, read `0.02`), `1.1191` (turn and read `0.01`) and `1.1291` (turn
  and read `0.02`).
- **The count was chosen with the pilot in view.** CELL-BEAT-2 read four counts. The pilot prints the cell under one,
  the count of words on the one whole cone (arm C), and the other three are exact multiples of it: `3/4` (arm T),
  `1/6` (arm W) and `1 / sqrt 48` (arm O). Under them the pilot's `1.2623` is `0.9467`, `0.2104` and `0.1822`. Arm C is
  the only count that comes near the join's cell. The lines below are read under arm C, and the other three cells are
  printed beside them.
- THIRD-JOIN-1's results and its amendment 1: the closed loop lands on the measured horizon at a cell of `a_J =
  1.26919 +- 2.41e-4` Planck lengths (`third_join1_runs/LOCATE.txt`, `d8ea2067`), with every point of its bisection.
  The lead session's decisions on the review's blockers were committed (`ba507255`,
  `cell_beat3_prefreeze/DECISIONS_before_LOCATE.md`) before that record was opened; this revision was written after.
- The regime of that cell, found while revising: THIRD-JOIN-1 reads it with the reader at the Standard Model's
  coefficient, and `FRAME_JOIN1_STAKE.md` R3 says the supersymmetric coefficient "is not retrieved and is expected to be
  larger by 1 to 3". A pilot off the record (four closed loops at a cell of one) puts the join's closing at a cell of
  one at `1.3403` times the Standard Model's coefficient; THIRD-JOIN-1 amendment 2 (`f0688875`) locates it under
  gates. The join therefore gives a curve, the closing cell against the reader's coefficient, and not one cell.
- `JOIN_UNCERT1_STAKE.md`'s table of the reader's inputs and their sources.

witness: `HeldRatio.held_iff` (the pump's fixed point is the solve of `1 + ((1 - a) / a) (1 - M)` on the whole vector).
witness: `HeldRatio.held_eq` (where that map has an inverse the held state is its inverse on the whole vector).
witness: `HeldRatio.first_order_ratio` (a beat that removes `ε G` enters with the pump as `(1 - a) (ε / a)`).
witness: `HeldRatio.same_ratio_same_held` (two beats and two pumps at one ratio hold the same state).
witness: `ReadEntropy.share_whole_iff_origin` (the read leaves the origin's share whole and lowers every other).
witness: `Read.read_contracts` (the read never lengthens the vector), with `Contact.turnZ_dot` (the turn keeps every length).
witness: `StraightLine.Phi_eq` (the beat's whole turn at a momentum, in closed form).
witness: `StraightLine.cell_holds` (Step 11: a cell `2 sqrt k` Planck lengths wide holds `k` nats).
witness: `ForcedThree.frame_spans_three_cells` (the step is three cells).
The read and then the turn, the order of every arm here, never lengthens the vector, by `read_contracts` and
`turnZ_dot` together; `Contact.beat_contracts` is the same statement for the turn and then the read. The hypothesis
of these that the run constructs is `Phi k ≠ 0`, the momenta the read wears, and `a ≠ 0` with the solve's determinant
a unit, the case `held_eq` covers. `first_order_ratio` and `same_ratio_same_held` are exact for a beat of the form
`1 - ε G` with one fixed `G`; the walk's beat has that form at first order in its strength only, which is why line E0
below reads the limit. The stake reads the share of a cut of the whole walk, summed over the box's modes, in the
state a pump equal to the turn holds; none of these gives it, and it tests none of these files.

## 0. The spine and the record, read first (each with only what it proves)

- **What a pump holds** (`lean/CIRISHolon/HeldRatio.lean`, 4 theorems, no `sorry`). The theorem as stated:
  `held_iff`: `f = (1 - a) • (M *ᵥ f) + a • v ↔ ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M)) *ᵥ f = v`;
  `held_eq`: under `IsUnit ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M)).det` and that fixed point,
  `f = ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M))⁻¹ *ᵥ v`. It proves what state a pump of strength `a` holds
  under a beat `M`, and that at first order only the beat's strength over the pump's enters
  (`first_order_ratio`, `same_ratio_same_held`), with the factor `1 - a` beside it. It says nothing of which pump the
  wall has.
- **The read and the beat** (`ReadEntropy`, `Read.read_contracts`, `Contact.turnZ_dot`, `StraightLine.Phi_eq`): the
  read leaves the origin whole and wears every other momentum; a length never grows under the read and then the turn.
- **The cell** (`StraightLine.cell_holds`, `ForcedThree.frame_spans_three_cells`): a cell `2 sqrt k` wide holds `k`
  nats, and the step is three cells. Arm C of CELL-BEAT-2 counts the words on the one whole cone, `k_C = 48 k_on`,
  one Planck length exactly when `k_on = 3/64`, so the cell is `sqrt(k_on / (3/64))` Planck lengths.
- **The rates.** The standing strengths `delta = 3/512`, `h = 2/512` are the means of ABSORB-1's two ramps
  (`conformance/omega/ABSORB1_STAKE.md` line 19: `delta_t = (Phi / T)(1 + t / T)`, `h_t = (2 / T)(1.5 - t / T)`, `Phi =
  2`, `T = 512`), carried by NODES-READ-1 (`conformance/omega/NODES_READ1_RESULTS.md`). The turn at `3/2` of the read
  is the ratio of those means. It is neither derived nor staked there; moment by moment the ramps' ratio runs from
  `2/3` to `4`.
- **The record's two cells with the read on** (`CELL_BEAT2_AMEND1_RESULTS.md`): `0.9559` after 512 beats at the
  standing strengths, `0.7792` held by RENT-CUT-1's pump (`delta = h = 0.02`, `a = 0.01`). Its "What is owed": what
  in the walk sets the pump against the read on the wall.
- **The record's cells a line here is read against.** One Planck length, the frame's cell. Campaign 38's interval,
  `1.08333` to `1.23667`, CELL-1's step over three under its staked species rule (`CELL1_RESULTS.md`). The join's cell
  at the Standard Model's coefficient, `a_J` (THIRD-JOIN-1 amendment 1).

## 1. The question

**Hypothesis P=T.** On the horizon's wall the pump equals the turn: `a = delta`, where the turn is the coefficient
`delta` of `Phi` in the beat's whole turn `delta Phi(k)`. That reading of "the turn" is part of the hypothesis:
`Phi` averages 15 over the zone and reaches 24 at its corner, and a pump of `15 delta`, or of `delta Phi(k)` at each
momentum, has an equal claim to the name and is not read here. The turn is held at `3/2` of the read, the ratio of
ABSORB-1's ramp means.

Held so, what cell does the wall give under the count of words on the one whole cone, at the record's standing
strengths and in the limit of small strength, and where does it stand among the record's cells?

P=T is a statement of ratios, and `HeldRatio` makes a held state a function of ratios at first order in the strength
only. Its own read is therefore the limit, line E0. Line E is the same wall at the standing strengths, the regime of
arms H and P. P=T is the candidate for CELL-BEAT-2's owed number; its derivation from the walk is owed and is not this
stake's read.

## 2. Definitions

- **The walk, the beat, the cut, the grid, the state `P_w`, the share `s_on`, `k_a^on`, `k_on`, `k_wear`.**
  CELL-BEAT-2 section 2, unchanged.
- **Arm E at a strength `delta`.** Arm P's beat and upkeep unchanged in form (RENT-CUT-1's: the read before the
  beat's turn, then the pump `f <- f + a (n_R - f)` after each beat), with `h = 2 delta / 3` and `a = delta`. `w(k)`
  is the length of the state that pump holds, the fixed point `f* = (1 - a) M f* + a n_R` with `M` one beat's map. On
  the tier: `kind = 1`, `order = 1`, `band = 0`, `keep = exp(-2 delta / 3)`, `a = delta`, `pw = (1, 1, 1)`.
- **The three strengths.** `delta_3 = 3/512` (the standing strength), `delta_2 = 3/1024`, `delta_1 = 3/2048`.
- **The staked resolution.** `G = 128`, `Lfac = 16`, `Lcap = 96`. CELL-BEAT-2 staked `G = 256`; its amendment 1 read
  arm P's steps from 64 to 128 and from 128 to 256 at `3.5e-4` and `3.6e-4`, alike, so the larger grid buys no
  precision this stake's edges can use. The cell at a strength is `c(delta) = sqrt(k_on / (3/64))` Planck lengths.
- **Line E's value.** `c_E = c(delta_3)`. Its margin is `e_E = p_3 c_E`, with `p_3` the stated precision at
  `delta_3`: the largest last relative step of G6E there.
- **Line E0's value.** `c_0 = 2 c(delta_1) - c(delta_2)`, the straight line through the two smallest strengths taken
  to zero. Its margin is `e_0 = 2 |c(delta_2) - c(delta_1)| + 3 p_1 c_0`, with `p_1` the stated precision at `delta_1`.
  The first term covers an approach to the limit as slow as the square root of the strength, for which the line's
  value stands `1.41` of that step from the limit; the second is the three reads' own precision carried through
  `2 c(delta_1) - c(delta_2)`. The third point's residual is `r_3 = c(delta_3) - (3 c(delta_2) - 2 c(delta_1))`.
- **The edges.** One: `1`. Campaign 38's interval: `1.08333` and `1.23667`. The join's cell at the Standard Model's
  coefficient, restated at the measured baryon ratio's centre: `a_M = a_J x 6.12 / 6.10 = 1.27335`, exact because the
  cell enters the join's reader only through `a d / eta` (`engine/crates/holon-baryo/examples/cell_width.rs` line
  42), with `a_J = 1.26919` and `eta` entered as `6.1e-10` against the measured `6.12 +- 0.04` in units of `1e-10`
  (`conformance/baryo/t5/RESULTS.md`). Its own margin is `e_a = 2.42e-4`.
- **The band of the join's measured numbers,** `e_sys = 0.011739 = 0.0092193 a_M`, the root of the sum of four
  squares. The baryon ratio's one sigma: `0.04 / 6.12 = 0.6536 %`. The measured horizon's one sigma over the loop's
  slope: `1.3023 % / 2.0101 = 0.6479 %`, with `H0 = 67.36 +- 0.54` and `Omega_Lambda = 0.6847 +- 0.0073`
  (`conformance/sources/SOURCES1.md`, Planck 2018), the horizon as `1 / (H0 sqrt(Omega_Lambda))`, Planck's correlation
  of `0.9` between the two applied as `JOIN_UNCERT1_STAKE.md` prints it, and the slope `d ln r_c / d ln a = -2.0101`
  between `LOCATE.txt`'s points at `1.26052406` and `1.27245109`. The centres `67.4` and `0.685` the join enters
  against Planck's: `0.0404 %`. The conversion's three figures, `8.92e-3` against `8.9167e-3`: `0.0373 %`.
- **What is the join's regime and is in no band here:** the reader's coefficient at the Standard Model's value; the
  conversion's bracket of `15 %`, a placeholder on the record (`JOIN_UNCERT1_STAKE.md`); the unit Dirac coupling at `v
  = 174`; the reader's coupling at `1 / sqrt 3` and the tan beta it fixes.
- **Arm E1, printed beside, not certified.** Arm E's form with the turn equal to the read, `delta = h = a = 3/512`,
  at `G = 64`. No pin is taken at its point, and its print says so.

## 3. Instrument, gates and checks (a red gate gives the NOT-READ branch of the lines it covers)

**Kernel tier.** The fork of the read-on fragment of tier CELL for chains of 192 sites,
`engine/kernel/kernel_cell_on192.wasm` (`SPEC_CELL_ON.md`, `SPEC_CELL_ON_AMEND1.md`, `SPEC_CELL_ON_AMEND2.md`),
certified for CELL-BEAT-2 amendment 1 (`CELL_BEAT2_AMEND1_RESULTS.md`, "The fork, certified"). The referee is the
Rust twin `engine/crates/holon-kernel-ref/src/cell_on.rs`, bit for bit. The tier takes the turn, the keep and the
pump as parameters (`SPEC_CELL_ON.md` section 1: the block `PAR` at `0x500` holds `delta` at 0, `keep` at 8, `a` at
16, `kind` at 60, `order` at 64), so the arms need no new kernel code. The GPU form joins by digest and reads no line
here.

**Code this stake adds, committed before any gate is run.**
- In the host `engine/kernel/cellbeat2.mjs`: the arms `E1`, `E2`, `E3` (arm E at the three strengths) and `EQ` (arm
  E1) in its table; the kernel's pump taken apart from the host's own in `pump()` and `lengthHost`, so plant P10 can
  set one and not the other; and a reader for this stake's two lines, their margins, their branches and the prints of
  section 6.
- In the twin's pin example `engine/crates/holon-kernel-ref/examples/pin_cell_on.rs`: a mode `--arm-e` that writes
  64 pins at each of the three strengths (seed 4, chains from 12 to 192 sites). Its frozen modes and their outputs
  are unchanged, which G1's digest check shows.

**Gates.**
- **G1, the tier.** The fork's certification taken again whole: its 256 pins (`pins_cell_on192.json`, seed 3) bit
  for bit, the frozen fragment's 1,416 pins and tier CELL's 4,628 on the fork bit for bit, the twin's frozen pins
  written again to the frozen digest, 0 imports.
- **G1E, the tier at arm E's own points.** The kernel against the referee, bit for bit, at 64 pins at each of the 3
  strengths, written by the twin's `--arm-e` mode before the kernel is run on them. The kernel's code does not
  change; the fork's own 256 pins hold no point at these parameters.
- **G5P, the instrument held to the record.** At arm P's own strengths (`delta = h = 0.02`, `a = 0.01`), the mean of
  `f* . n_R` over RENT-CUT-1's 4,096 modes is `0.113704892949` within `1e-12`, CELL-BEAT-2's G5 second half and its
  bar, before any arm E is read.
- **G5E, arm E's fixed point.** At 200 fixed momenta (CELL-BEAT-2's list, splitmix64 seed 38), the residual of the
  fixed point `|f - ((1 - a) M f + a n_R)|` in the host's arithmetic is under `1e-13`, at each of the 3 strengths.
- **G8E, the length against the host's own form.** At CELL-BEAT-2's 8 fixed momenta with `Phi` between `0.5` and
  `24`, off the nodes, arm E's kept length equals `|a (1 - (1 - a) Z R)^(-1) n_R|`, the read and then the turn, one
  3 by 3 solve in the host's own arithmetic, within `16 x (1 / a) x 2^-53`: the solve's condition is `1 / a`, and 16
  units in the last place of a length under one are carried through it. That is `3.0e-13`, `6.1e-13` and `1.2e-12`
  at the three strengths.
- **G6E, convergence, at each strength.** Each step within `1e-3` relative, amendment 1's bar. At `delta_3`: `G` at
  64 against 128 for the three axes at the beat's start (`Lfac = 16`, `Lcap = 96`); `Lcap` at 48, 96, 192 and `Lfac`
  at 16 against 32 (at `Lcap = 192`) for the three axes at `G = 64`; and `Lcap` 96 against 192 at `G = 128` on the
  axis whose step from 96 to 192 is largest at `G = 64`. At `delta_1`: `G` at 64 against 128, and `Lcap` at 96
  against 192 at `G = 64`, for the three axes. At `delta_2`: `G` at 64 against 128 for the three axes. `p` at a
  strength is the largest last relative difference there. A step over `1e-3` at `delta_3` gives E-NOT-READ, and at
  any of the three gives E0-NOT-READ, with the trend.
- **G7E, the screw.** Axis `a` read from the beat's start equals axis `a + 1` read from the next frame's start, and
  on round the three, within `1e-8` nats for arm E at `G = 64`, at `delta_3` and at `delta_1`: CELL-BEAT-2's G7 and
  its bar, `4.7e-9` for a chain of 192 sites.
- **G-E0, the limit is approached in order.** `c(delta_1)`, `c(delta_2)`, `c(delta_3)` are monotone in the strength,
  and `|r_3| <= |c(delta_2) - c(delta_1)|`: over the ladder the second order stays under the first, 1 comparison.
  Red gives E0-NOT-READ with the three cells.
- **G-BR, the branch function.** On 7 fixed cells with a margin of `1e-3`, `0.95`, `1.0005`, `1.04`, `1.15`, `1.25`,
  `1.2734` and `1.30`, the reader's branch function returns BELOW, ONE, BETWEEN, IN, ABOVE-ON, ABOVE-ON and ABOVE-OFF.

## 4. Plants (each must turn its gate red)

- **P1:** one multiply dropped in the fork's eigenvalue routine. G1 and G1E must fail: neither the fork's 256 pins nor
  arm E's may all match.
- **P5:** the pump at `a = 0.011` in arm P's strengths. G5P's mean must miss `0.113704892949` by more than `1e-12`.
- **P10:** the pump at `1.1 delta` in the kernel's parameter block for arm E, the host's forms kept at `a = delta`.
  G5E's residual must exceed `1e-13`, and G8E's difference must exceed its bar, at each checked momentum.
- **P9:** the order swapped in the kernel's parameter block for arm E, the turn before the read. G8E must fail.
- **P6:** `Lcap` at 12 in place of 48 in the convergence steps. G6E must fail.
- **P7:** the kept length taken from a turn with axis 1's part doubled (`pw = (1, 2, 1)`). G7E must fail.
- **P-E0:** the third cell replaced by `c(delta_3) + 2 |c(delta_2) - c(delta_1)|`. G-E0 must fail: `|r_3|` then
  exceeds the step.
- **P-BR:** the interval's two edges swapped in the branch function. G-BR must fail: the cell `1.15` no longer
  returns IN.

Each plant is built for this instrument, names the gate it must turn, and is nonzero in the sector the plant acts on:
P1 in the eigenvalues every share is summed from, P5 and P10 in the pump, P9 in the order of the turn and the read,
P6 in the chain's length, P7 in the turn the kept length is taken from, P-E0 in the ladder's third point, P-BR in the
edges the branches are cut at. A plant fails when its gate stays green with the fault planted; none of the 8 is left
green.

## 5. Forecast, before the run (the drafter's arithmetic from the pilot's rows)

- At a pump equal to the turn and the turn at `1.5` of the read, the pilot's two strengths, turn `0.015` and
  `0.03`, give `1.2623` and `1.2746`: the doubling moves the cell by `1 %`. Carried down linearly in the turn, `1.2500
  + 0.82 delta`: `1.2548` at `delta_3`, `1.2524` at `delta_2`, `1.2512` at `delta_1`, and `1.2500` at zero.
- Arm P at its staked resolution stands `0.2 %` above its pilot value (`0.7792` against `0.7776`). Carried over:
  `c_E` near `1.255` to `1.26`, `c_0` near `1.250` to `1.253`, with `e_E` near `5e-4` and `e_0` near `0.004`.
- Both stand above campaign 38's upper edge `1.23667` by `1.1 %` to `1.9 %`, and under `a_M + e_a + e_sys = 1.28533`:
  **E-ABOVE-ON and E0-ABOVE-ON.** Arm E1 near `1.11`.

## 6. Outcomes: one branch for each line

With `x` the line's cell and `e` its margin (`c_E`, `e_E` for line E; `c_0`, `e_0` for line E0), and `U = a_M + e_a +
e_sys = 1.28533`:

| branch (exactly one for each line) | condition |
|---|---|
| NOT-READ | a gate the line is under is red, or a plant is not caught |
| BELOW | `x < 1 - e` |
| ONE | `abs(x - 1) <= e` |
| BETWEEN | `1 + e < x < 1.08333 - e` |
| IN | `1.08333 - e <= x <= 1.23667 + e` |
| ABOVE-ON | `1.23667 + e < x <= U + e` |
| ABOVE-OFF | `x > U + e` |

Printed beside, deciding nothing: the three axis values at each strength and their spread; `k_on`, the cell and `p`
at each strength; `r_3`; the cells under the other three counts, `3/4`, `1/6` and `1 / sqrt 48` of each line's; the
wear's own share `k_wear` at `delta_3` (`band = 1`) and `k_on - k_wear`; the mean kept length over the grid; the part
of `k_on` from momenta within `pi/6` of the origin on every axis; arm E1's cell at `G = 64`, marked not certified;
and, for each line's cell, the reader's coefficient at which the join closes there, by a straight line in `(ln m, ln
a)` between the two of THIRD-JOIN-1's located points that bracket it (`LOCM.txt`, with amendment 1's `(1, 1.26919)`),
or "above the Standard Model's point" when the cell is over `1.26919`.

## 7. What each outcome states

- **ONE:** under P=T the wall's own cell with the read on is the frame's cell, one Planck length, within the margin.
- **IN:** it stands inside campaign 38's interval, the step over three under CELL-1's species rule.
- **ABOVE-ON:** it stands above that interval and at or under the cell at which the join closes with the reader at
  the Standard Model's coefficient, within the join's measured numbers. The join closes at that cell for a reader's
  coefficient at or above the Standard Model's, the side the record expects the supersymmetric coefficient on; the
  printed coefficient says which.
- **ABOVE-OFF:** it stands above every cell at which the join closes for a coefficient at or above the Standard
  Model's.
- **Under the interval (BETWEEN or BELOW):** it stands between one and `1.08333`, or under one, as the table's
  edges place it, with the printed coefficient.
- **NOT-READ:** the gate that is red, with its number; no cell is read on that line.
- **Line E against line E0:** how far the standing strengths stand from the limit, the printed `c_E - c_0`.
- **What a line on an edge is worth.** P=T was formed with the pilot in view as the candidate nearest the join's
  cell. Among simple candidates, a pump over the turn of `1/2`, `2/3`, `3/4`, `1`, `4/3`, `3/2` or `2`, the turn over
  the read at `1` or `3/2`, and two counts, there are about 28, with cells spread from about `0.6` to `2.0`; a window
  of `1 %` about a given cell holds `0.47` of them on average. A line that lands on an edge is one candidate of about
  28.
- **What no outcome states.** The join's `a` is the cell in Planck lengths and the frame in Planck times; the wall's
  strengths here are per beat, and no line of this stake ties the two.
- **Owed beside every outcome, each a campaign:** why the pump equals the turn on the wall, and which reading of the
  turn (P=T, campaign 38); the ratio of the turn to the read, `3/2` from ABSORB-1's ramp means (campaign 38); the
  turn's size, the hand's (campaign 44); the reader's supersymmetric coefficient (campaign 136).
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers.

**Prior art.** The entropy of a boundary cell with the cutoff at the Planck scale and the species count are
convergent findings, credited in `PRIOR_ART.md` ("The cell's size from the entanglement entropy of a species-counted
lattice-fermion band": Srednicki; Jacobson; Gioev and Klich; Casini and Huerta; Dvali and Redi). The review adds
Bombelli, Koul, Lee and Sorkin (1986), Susskind and Uglum (1994), and Wolf, Verstraete, Hastings and Cirac (2008) for
the mutual-information form of `s_on`; they are opened and added to that entry before any page cites this read. A cell
fixed by a pumped, read steady state is searched for in `PRIOR_ART.md` and outside it before it is called new.

misfits: M-SPINE-UNREAD, M-VOLUME-SCALE, M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-BAR-FROM-THE-READ, M-LOOP-BLIND, M-POPULATION-CHOICE, M-BASE-RATE-OMITTED

- M-SPINE-UNREAD: section 0 reads `HeldRatio`'s statement of what a pump holds and Step 11's cell; the stake reads a
  cut's share in the held state, which no theorem gives.
- M-VOLUME-SCALE: the grid and the chain's length are doubled under G6E, to `G = 128` and 192 sites.
- M-PLANT-OBS: each plant names the gate it must turn, and each gate has one.
- M-PLANT-SECTOR: each plant is nonzero in the sector the plant acts on, named in section 4.
- M-DEVICE-CLASS: every staked value is read on the kernel's WebAssembly, bit for bit with the twin; the card joins
  by digest and reads no line.
- M-BAR-FROM-THE-READ: every edge is a figure on the record before this stake's first read: one, CELL-1's interval,
  and THIRD-JOIN-1's located cell with the record's measured numbers.
- M-LOOP-BLIND: "closed loop" is THIRD-JOIN-1's fixed-point iteration, which gives one edge; this stake reads no
  loop marginal.
- M-POPULATION-CHOICE: the count (arm C) and the hypothesis (P=T) were chosen with the pilot in view; the header says
  so, the other counts are printed, and section 7 gives the number of candidates.
- M-BASE-RATE-OMITTED: section 7 states the base rate of a simple candidate landing on a given cell.

The regime of every number read here: the beat's walk read from the beat's start, the state `P_w` of CELL-BEAT-2
section 2; arm E held by a pump equal to the turn's coefficient, the read before the turn, the turn at `3/2` of the
read, at `delta = 3/512`, `3/1024` and `3/2048`; `G = 128`, `Lfac = 16`, `Lcap = 96`, G6E to 192 sites; the join's edge
in THIRD-JOIN-1's regime, the reader at `1 / sqrt 3`, the Standard Model's coefficient and the unit Dirac coupling.
