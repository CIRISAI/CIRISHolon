# CELL-BEAT-3 stake: the wall held by a pump equal to the turn, read against the join's cell

DRAFT 2026-12-13, for one adversarial review before the freeze. No code for this stake exists and nothing in it has
been run. Campaign 38, the cell's length (the fair table's dark-energy row). It is CELL-BEAT-2 (`CELL_BEAT2_STAKE.md`,
frozen `acae123c`) with one arm added, read on the fork of its amendment 1 (`CELL_BEAT2_AMEND1.md`, `490d0594`).
Every definition, gate and plant of CELL-BEAT-2 that this file names is taken by reference and stands as frozen
there, with amendment 1's G6 in place of the stake's.

**Frozen only after the bar is on the record.** The bar of line E is `a_J +- e_a` as THIRD-JOIN-1 amendment 1
prints them in `third_join1_runs/LOCATE.txt` (branch `unify/third-join1`). This stake is frozen only after that
record is committed, and the freeze copies its two figures, with the record's commit, into section 2 below in place
of the names. Arm E is read only after the freeze.

**In view when drafted.** CELL-BEAT-2's two reads: as staked, G6 red and every line at its 0 branch
(`CELL_BEAT2_RESULTS.md`); under amendment 1, a cell of `0.9559` on arm H and `0.7792` on arm P under the count of
words on the one whole cone (`CELL_BEAT2_AMEND1_RESULTS.md`), with every axis value, `k_on`, `k_wear` and the mean
kept length that record prints. Both pilots off the staked point (`cell_beat2/pilot_pump/`, grid 32, chains to 48,
the frozen tier `kernel_cell_on.wasm`): the pump's eight strengths at `delta = h = 0.02` (`pilot_g32_means.txt`), and
the ratios (`pilot_ratio_g32.txt`, `pilot_ratio_g32_means.txt`), whose rows at a pump equal to the turn are a cell of
`1.2623` (turn `0.015`, read `0.01`), `1.2746` (turn `0.03`, read `0.02`) and `1.1191` (turn and read `0.01`).
THIRD-JOIN-1's results (`THIRD_JOIN1_RESULTS.md`): the closed loop lands on the measured horizon at a cell of
`1.27523` Planck lengths by a straight line between the read points `1.23667` and `2`. The lead session's parabola
in `(ln a, ln r_c)` through the read points `1.08333`, `1.23667` and `2` puts the located cell near `1.268`
(amendment 1's forecast). `LOCATE.txt` is not in view: it is being run.

witness: `HeldRatio.held_iff` (the pump's fixed point is the solve of `1 + ((1 - a) / a) (1 - M)` on the whole vector).
witness: `HeldRatio.held_eq` (where that map has an inverse the held state is its inverse on the whole vector).
witness: `HeldRatio.first_order_ratio` (a beat that removes `ε G` enters with the pump as `(1 - a) (ε / a)`).
witness: `HeldRatio.same_ratio_same_held` (two beats and two pumps at one ratio hold the same state).
witness: `ReadEntropy.share_whole_iff_origin` (the read leaves the origin's share whole and lowers every other).
witness: `Contact.beat_contracts` (a beat in either order never lengthens the vector).
witness: `StraightLine.Phi_eq` (the beat's whole turn at a momentum, in closed form).
witness: `StraightLine.cell_holds` (Step 11: a cell `2 sqrt k` Planck lengths wide holds `k` nats).
witness: `ForcedThree.frame_spans_three_cells` (the step is three cells).
The hypothesis of these that the run constructs is `Phi k ≠ 0`, the momenta the read wears, and `a ≠ 0` with the
solve's determinant a unit, the case `held_eq` covers. The stake reads the share of a cut of the whole walk, summed
over the box's modes, in the state a pump equal to the turn holds; none of these gives it, and it tests none of these
files.

## 0. The spine and the record, read first (each with only what it proves)

- **What a pump holds** (`lean/CIRISHolon/HeldRatio.lean`, 4 theorems, no `sorry`). The theorem as stated:
  `held_iff`: `f = (1 - a) • (M *ᵥ f) + a • v ↔ ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M)) *ᵥ f = v`;
  `held_eq`: under `IsUnit ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M)).det` and that fixed point,
  `f = ((1 : Matrix n n K) + ((1 - a) / a) • (1 - M))⁻¹ *ᵥ v`. It proves what state a pump of strength `a` holds
  under a beat `M`, and that at first order only the beat's strength over the pump's enters
  (`first_order_ratio`, `same_ratio_same_held`). It says nothing of which pump the wall has.
- **The read and the beat** (`ReadEntropy`, `Contact`, `StraightLine.Phi_eq`): CELL-BEAT-2 section 0, unchanged. The
  read leaves the origin whole and wears every other momentum; a length never grows under a beat in either order.
- **The cell** (`StraightLine.cell_holds`, `ForcedThree.frame_spans_three_cells`): a cell `2 sqrt k` wide holds `k`
  nats, and the step is three cells. Arm C of CELL-BEAT-2 counts the words on the one whole cone, `k_C = 48 k_on`,
  one Planck length exactly when `k_on = 3/64`, so the cell is `sqrt(k_on / (3/64))` Planck lengths.
- **The rates** (NODES-READ-1, `conformance/omega/NODES_READ1_RESULTS.md`): the standing strengths
  `delta = 3/512`, `h = 2/512`, the turn at `3/2` of the read.
- **The record's two cells with the read on** (`CELL_BEAT2_AMEND1_RESULTS.md`): `0.9559` after 512 beats at the
  standing strengths, `0.7792` held by RENT-CUT-1's pump (`delta = h = 0.02`, `a = 0.01`). Its "What is owed": what
  in the walk sets the pump against the read on the wall.
- **The join's cell** (THIRD-JOIN-1, `THIRD_JOIN1_RESULTS.md` and amendment 1): with the unified coupling at
  `1 / sqrt 3` and the unit Dirac coupling, the closed loop lands on the measured horizon at `a_J`, located by
  bisection with its margin `e_a` (`LOCATE.txt`).

## 1. The question

**Hypothesis P=T.** On the horizon's wall the pump equals the turn: `a = delta`, with the turn at `3/2` of the read,
NODES-READ-1's standing ratio. Held so, what cell does the wall give under the count of words on the one whole cone,
and does it stand on the cell at which the join closes on the measured horizon?

P=T is the candidate for CELL-BEAT-2's owed number. Its derivation from the walk is owed and is not this stake's
read.

## 2. Definitions

- **The walk, the beat, the cut, the grid, the state `P_w`, the share `s_on`, `k_a^on`, `k_on`, `k_wear`.**
  CELL-BEAT-2 section 2, unchanged.
- **Arm E, held by a pump equal to the turn.** Arm P's beat and upkeep unchanged in form (RENT-CUT-1's: the read
  before the beat's turn, then the pump `f <- f + a (n_R - f)` after each beat), at `delta = 3/512`, `h = 2/512`,
  `a = 3/512`. `w_E(k)` is the length of the state that pump holds, the fixed point `f* = (1 - a) M f* + a n_R` with
  `M` one beat's map. On the tier: `kind = 1`, `order = 1`, `band = 0`, `delta = 3/512`, `keep = exp(-2/512)`,
  `a = 3/512`, `pw = (1, 1, 1)`.
- **The staked value.** Arm E's `k_on` at `G = 256`, `Lfac = 16`, `Lcap = 96`, as CELL-BEAT-2 stakes its values,
  with G6 taken on amendment 1's ladder to chains of 192 sites. The cell is `c_E = sqrt(k_on / (3/64))` Planck
  lengths.
- **The bar.** `a_J` and `e_a` as `LOCATE.txt` prints them, copied here at the freeze with the record's commit:
  `a_J = [LOCATE.txt]`, `e_a = [LOCATE.txt]`. If THIRD-JOIN-1 amendment 1 reads NOT LOCATED there is no bar and this
  stake is not frozen.
- **The stated precision** `p`: the largest last relative step of G6E.
- **The ladder of strengths, printed beside.** Arm E with the ratios held, `h = 2 delta / 3` and `a = delta`, at
  `delta = 3/512, 3/256, 3/128, 3/64`, at `G = 64`, `Lfac = 16`, `Lcap = 96` only. `delta_J` is the strength at which
  the cell equals `a_J`, by a straight line in `(delta, c)` between the two ladder points that bracket `a_J`, or
  "outside" when none do.
- **Arm E1, printed beside.** Arm E with the turn equal to the read: `delta = h = a = 3/512`, at `G = 64`.

## 3. Instrument, gates and checks (a red gate gives E-NOT-READ)

**Kernel tier.** The fork of the read-on fragment of tier CELL for chains of 192 sites,
`engine/kernel/kernel_cell_on192.wasm` (`SPEC_CELL_ON.md`, `SPEC_CELL_ON_AMEND1.md`, `SPEC_CELL_ON_AMEND2.md`),
certified for CELL-BEAT-2 amendment 1 (`CELL_BEAT2_AMEND1_RESULTS.md`, "The fork, certified"). The referee is the
Rust twin `engine/crates/holon-kernel-ref/src/cell_on.rs`, bit for bit. **The tier takes the turn, the keep and the
pump as parameters** (`SPEC_CELL_ON.md` section 1: the block `PAR` at `0x500` holds `delta` at 0, `keep` at 8, `a` at
16, `kind` at 60, `order` at 64; `src_cell_on192/01_on.wat` lines 9 to 15 load them). Arm E needs no new kernel code:
the host gains one entry in its table of arms (`engine/kernel/cellbeat2.mjs`, `ARM`, lines 27 to 29), and the ladder
and arm E1 are entries of the same form. The GPU form joins by digest and reads no line here.

- **G1, the tier.** The fork's certification taken again whole: its 256 pins (`pins_cell_on192.json`, seed 3) bit
  for bit, the frozen fragment's 1,416 pins and tier CELL's 4,628 on the fork bit for bit, the twin's frozen pins
  written again to the frozen digest, 0 imports.
- **G1E, the tier at arm E's own point.** The kernel against the referee, bit for bit, at 64 pins drawn at arm E's
  parameters (`kind = 1`, `order = 1`, `delta = a = 3/512`, `keep = exp(-2/512)`; chains from 12 to 192 sites, seed 4),
  written by the twin's pin example before the kernel is run on them. The kernel's code does not change; the fork's
  own 256 pins hold no point at these parameters.
- **G5P, the instrument held to the record.** At arm P's own strengths (`delta = h = 0.02`, `a = 0.01`), the mean of
  `f* . n_R` over RENT-CUT-1's 4,096 modes is `0.113704892949` within `1e-12`, CELL-BEAT-2's G5 second half and its
  bar, before arm E is read.
- **G5E, arm E's fixed point.** At 200 fixed momenta (CELL-BEAT-2's list, splitmix64 seed 38), the residual of the
  fixed point `|f - ((1 - a) M f + a n_R)|` in the host's arithmetic, at arm E's strengths, is under `1e-13`.
- **G8E, the length against the host's own form.** At CELL-BEAT-2's 8 fixed momenta with `Phi` between `0.5` and
  `24`, off the nodes, arm E's kept length equals `|a (1 - (1 - a) Z R)^(-1) n_R|`, the read and then the turn, one
  3 by 3 solve in the host's own arithmetic, within `1e-12`. The bar: the solve's condition is `1 / a = 512/3 =
  170.7`; at 8 units in the last place of a length under one, `170.7 x 8 x 2^-53 = 1.5e-13`, inside `1e-12`.
- **G6E, convergence.** Amendment 1's G6 for arm E, each step within `1e-3` relative: `G` at 64, 128, 256 for the
  three axes at the beat's start (`Lfac = 16`, `Lcap = 96`); `Lcap` at 48, 96, 192 and `Lfac` at 16 against 32 (at
  `Lcap = 192`) for the three axes at `G = 64`; and `Lcap` 96 against 192 at `G = 128` on the axis whose step from
  96 to 192 is largest at `G = 64`. `p` is the largest last relative difference. A step over `1e-3` gives
  E-NOT-READ, with the trend.
- **G7E, the screw.** Axis `a` read from the beat's start equals axis `a + 1` read from the next frame's start, and
  on round the three, within `1e-8` nats for arm E at `G = 64`: CELL-BEAT-2's G7 and its bar, `4.7e-9` for a chain
  of 192 sites.

## 4. Plants (each must turn its gate red)

- **P1:** one multiply dropped in the fork's eigenvalue routine. G1 and G1E must fail: neither the fork's 256 pins nor
  arm E's 64 may all match.
- **P5:** the pump at `a = 0.011` in arm P's strengths. G5P's mean must miss `0.113704892949` by more than `1e-12`.
- **P10:** the pump at `1.1 delta` in the kernel's parameter block for arm E, the host's forms kept at `a = delta`.
  G5E's residual must exceed `1e-13`, and G8E's difference must exceed `1e-12`, at each checked momentum.
- **P9:** the order swapped in the kernel's parameter block for arm E, the turn before the read. G8E must fail.
- **P6:** `Lcap` at 12 in place of 48 in the convergence steps. G6E must fail.
- **P7:** the kept length taken from a turn with axis 1's part doubled (`pw = (1, 2, 1)`). G7E must fail.

Each plant is built for this instrument, names the gate it must turn, and is nonzero in the sector the plant acts on:
P1 in the eigenvalues every share is summed from, P5 and P10 in the pump, P9 in the order of the turn and the read,
P6 in the chain's length, P7 in the turn the kept length is taken from. A plant fails when its gate stays green with
the fault planted; none of the 6 is left green.

## 5. Forecast, before the run (the drafter's arithmetic from the pilot's rows)

- At a pump equal to the turn and the turn at `1.5` of the read, the pilot's two strengths, turn `0.015` and
  `0.03`, give `1.2623` and `1.2746`: the doubling moves the cell by `1 %`. `HeldRatio` puts the movement in the
  factor `1 - a` and the beat's second order, which go to zero with the strength, so the drafter carries the cell
  down linearly in the turn: `1.2500 + 0.82 delta`, which gives `1.2548` at `delta = 3/512`.
- Arm P at the staked resolution stands `0.2 %` above its pilot value (`0.7792` against `0.7776`). Carried over, the
  forecast cell is `c_E` near `1.255` to `1.26`.
- Against `a_J` near `1.268` to `1.275`, with `e_a` near `2e-4` and `p c_E` near `4e-4`: **E-NARROW**, by about
  `1 %`, with `delta_J` between `0.02` and `0.03` on the ladder.

## 6. Outcomes: one branch for the line

| line | branches (exactly one) |
|---|---|
| **E, the wall's cell against the join's** | E-NOT-READ: a gate is red or a plant is not caught. E-MEETS: `abs(c_E - a_J) <= e_a + p c_E`. E-NARROW: `c_E < a_J - (e_a + p c_E)`. E-WIDE: `c_E > a_J + (e_a + p c_E)` |

Printed beside, deciding nothing: the three axis values of arm E and their spread against `max(1e-3, 2 p) k_on`
(line A's kind of print); `k_on`, `c_E`, `p`; the wear's own share `k_wear` on arm E (`band = 1`) and
`k_on - k_wear`; the mean kept length over the grid; the part of `k_on` from momenta within `pi/6` of the origin on
every axis; the ladder's four cells at `G = 64` and `delta_J` or "outside"; arm E1's cell at `G = 64`; arm E's cell at
`G = 64` beside its staked value at `G = 256`.

## 7. What each outcome states

- **E-MEETS:** the wall's own cell with the read on, held by a pump equal to the turn at the standing strengths, is
  the cell at which the join closes on the measured horizon at the third's tan beta, within `e_a + p c_E`.
- **E-NARROW or E-WIDE:** at the standing strengths it stands off that cell, below or above, by the printed
  `c_E - a_J`, and the printed `delta_J` says at which strength on the ladder the two meet.
- **E-NOT-READ:** the gate that is red, with its number; no cell is read.
- **Owed beside every outcome, each a campaign:** why the pump equals the turn on the wall (P=T, campaign 38); the
  turn's size, the hand's (campaign 44); the ratio of the turn to the read.
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers.

misfits: M-SPINE-UNREAD, M-VOLUME-SCALE, M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-BAR-FROM-THE-READ, M-LOOP-BLIND

- M-SPINE-UNREAD: section 0 reads `HeldRatio`'s statement of what a pump holds and Step 11's cell; the stake reads a
  cut's share in the held state, which no theorem gives.
- M-VOLUME-SCALE: the grid and the chain's length are doubled under G6E, to `G = 256` and 192 sites.
- M-PLANT-OBS: each plant names the gate it must turn, and each gate has one.
- M-PLANT-SECTOR: each plant is nonzero in the sector the plant acts on, named in section 4.
- M-DEVICE-CLASS: every staked value is read on the kernel's WebAssembly, bit for bit with the twin; the card joins
  by digest and reads no line.
- M-BAR-FROM-THE-READ: the bar `a_J +- e_a` is THIRD-JOIN-1's located record, committed before this freeze and copied
  into it; nothing of arm E is read before it is fixed.
- M-LOOP-BLIND: "closed loop" is THIRD-JOIN-1's fixed-point iteration, which sets the bar; this stake reads no
  loop marginal.

The regime of every number read here: the beat's walk read from the beat's start, the state `P_w` of CELL-BEAT-2
section 2; arm E held by a pump equal to the turn, `delta = a = 3/512`, `h = 2/512`, the read before the turn;
`G = 256`, `Lfac = 16`, `Lcap = 96`, G6E to 192 sites; the bar in THIRD-JOIN-1's regime, the reader at `1 / sqrt 3`
and the unit Dirac coupling.
