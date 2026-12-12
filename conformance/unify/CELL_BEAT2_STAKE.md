# CELL-BEAT-2 stake: what a wall shares on the beat with the read on, and the cell it gives

Frozen 2026-12-11 after one adversarial review (`cell_beat2_prefreeze/REVIEW.md`, answered in
`cell_beat2_prefreeze/RESPONSE.md`), before any code. Campaign 38. It follows CELL-BEAT-1
(`CELL_BEAT1_RESULTS.md`), which read the count with the read off and owed this one. Seen before this draft: every
number of CELL-BEAT-1; the read model's own map run at each of the 36 nodes from a whole start (a length of `0.263`
to `0.281` after 512 beats at the standing strengths, `1` at the origin; `cell_beat2_prefreeze/NODES_MAP_SEEN.txt`);
nothing of a cut's count with the read on. Arm W carries CELL-BEAT-1's rule unchanged. Arm C, the count of words on
the one whole cone, is defined in this stake, after CELL-BEAT-1's read (section 2); its target sits 36 times below
arm W's.

witness: `ReadEntropy.share_whole_iff_origin` (the read leaves the origin's share whole and lowers every other).
witness: `ReadEntropy.shared_eq` (a link that keeps the weight `w` shares `log 2 - held w`; gate G3 holds the instrument to it, and no line reads it).
witness: `ReadEdges.left_alone_iff_origin` (the read leaves exactly one momentum alone, the origin).
witness: `Contact.beat_beat_contracts` (beat after beat a length never grows).
witness: `StraightLine.Phi_eq` (the beat's whole turn at a momentum, in closed form).
witness: `StraightLine.cell_holds` (Step 11: a cell `2 sqrt k` Planck lengths wide holds `k` nats).
witness: `ForcedThree.frame_spans_three_cells` (the step is three cells).
The hypothesis of these that the run constructs is `Phi k ≠ 0`: the run looks at the momenta the read wears. The
stake reads the share of a cut of the whole walk, summed over the box's modes, which none of these gives; it tests
none of these files.

## 0. The spine and the record, read first

- **The read** is a meeting of a thing with the bath (`Read.lean`). It keeps the part of the thing's flavour vector
  along its own line and the share `e` of what lies across. Underneath it is one reversible step of the thing with a
  fresh piece of the bath (`Read.read_mixture`, `Antiparticle.dilatedRead_eq_kraus`): what the thing gives up, the
  bath holds. That holding is the record.
- **A beat is a turn and then a read** (`Contact.beat`). The turn at momentum `k` is `delta Phi(k)`, and `Phi` is zero
  at the origin of the zone and nowhere else (`StraightLine.Phi_eq_zero_iff`). So the read leaves the origin whole
  and wears every other momentum (`ReadEdges.left_alone_iff_origin`, `ReadEntropy.whole_iff_origin`). RENT-CUT-1's
  beat, arm P's, is the read and then the turn; a length never grows in either order (`Contact.beat_contracts`).
  `Phi` is evaluated at the band's momentum `q` throughout.
- **Whole and worn.** A flavour vector of length one is whole: nothing else holds any part of it. A shorter one is
  worn, and its entropy is `held r`, from zero when whole to `log 2` at length zero (`ReadEntropy.held_whole`,
  `held_none`, `held_strictAnti`).
- **The share.** Two cells either side of a wall, joined by a link that keeps the weight `w`, share
  `log 2 - held w` with each other: half of `S(A) + S(B) - S(AB)`. A whole link shares the side's own entropy, the
  count taken with the read off; a link worn to nothing shares nothing (`ReadEntropy.shared_whole`, `shared_none`).
  The theorem is for one link with one weight, and `ReadEntropy.beat_lowers_share` orders that link alone. On the
  walk the kept length changes with the momentum, and that change is itself a pattern the two sides share. The share
  of a cut of the walk is read here, with the wear's own part beside it.
- **The rates** are on the record: NODES-READ-1 (`conformance/omega/NODES_READ1_RESULTS.md`) gives the loss in each
  beat at each of the beat's 36 nodes, zero at the origin and `4.883e-3` to `4.890e-3` (`1.25 h`) at the other 35, at
  its standing strengths.
- **What holds a state up** is on the record: RENT-CUT-1 (`conformance/omega/RENT_CUT1_STAKE.md`) holds a state
  against the read with a pump after each beat, `f <- f + a (n - f)`, and the held state settles at
  `rho = 0.113704892949` on its 4,096 modes.
- **The count with the read off** is CELL-BEAT-1's: a boundary cell holds `k_B = 0.856883` nats on the beat, the
  axes `0.731001`, `1.088167`, `0.751481` at the beat's start, and no arm gives a cell of one.

## 1. The question

With the read on, what do the two sides of a wall share for each boundary cell on the beat? Is the cell one Planck
length under the count of words, for the walk on its own fine lattice, or for one walk on the step?

## 2. Definitions

- **The walk, the beat, the cut, the grid.** CELL-BEAT-1's, section 2, unchanged: the beat's walk `B(q)`, its band
  vector `n(q)`, a plane normal to axis `a`, one boundary cell for each transverse site, sums over the cubic grid of
  the box's momenta with no refinement.
- **The flavour vector and its read.** At each momentum `k` a flavour vector `f(k)`, and the read's line
  `n_R = (sin 60deg, 0, cos 60deg)`. One beat turns `f` about flavour axis 2 by `delta Phi(k)` and reads it about
  `n_R` with the keep `exp(-h)`. `Phi(k)` is `StraightLine.Phi_eq`'s closed form.
- **The kept length** `w(k) = |f(k)|`, between zero and one. It depends on `k` through `Phi(k)` alone.
- **One vector (this stake's definition).** The thing at momentum `k` has one direction, the band's `n(k)`, and the
  read wears its length: the state of the cut is `P_w(q) = (1 - w(q) n(q) . sigma) / 2`. With `w = 1` at every
  momentum it is CELL-BEAT-1's filled band. The other reading, a flavour space of its own beside the band's, is not
  read here.
- **The share of a cut.** For a chain along axis `a` at a transverse momentum, with `S_seg(L)` the entropy of a
  segment of `L` sites in the state `P_w`: `s_on = S_seg(L) - S_seg(2 L) / 2`, half of what two adjacent segments
  hold of each other. With `w = 1` it is CELL-BEAT-1's `S_seg(L) / 2` wherever the chain has converged.
  `k_a^on` is the mean of `s_on` over the transverse grid, and `k_on` the mean over the three axes, at the beat's
  start. Both segments are cut from one table of `M = points(2 L)` Fourier points (4096 at `2 L = 192`).
- **The wear's own share** `k_wear`: the same sum with the band's vector replaced by the fixed vector `(0, 0, 1)` at
  every momentum and the same `w(q)` and chain lengths. A fixed vector shares nothing when whole, so `k_wear` is what
  the pattern of wear shares by itself. It fires no line.
- **Arm H, the history.** `f` starts whole along the read's line, `f = n_R`, and takes 512 beats, each a turn and
  then the read, at NODES-READ-1's standing strengths `delta = 3/512`, `h = 2/512`. `w_H(k) = |f_512(k)|`.
- **Arm P, held by the pump.** RENT-CUT-1's beat and upkeep at its own values: the read before the beat's turn,
  `delta = h = 0.02`, and after each beat the pump `f <- f + a (n_R - f)`, `a = 0.01`. `w_P(k)` is the length of
  the state the pump holds, the fixed point `f* = (1 - a) M f* + a n_R` with `M` one beat's map.
- **The counts, on each arm's `k_on`.** Arm W, the count of words, CELL-BEAT-1's rule unchanged: one cone's share
  `k_on / 36`, `k_W = 48 k_on / 36`, a cell `c = 2 sqrt(k_W) / 3`, one exactly when `k_on = 27/16`. Arm C, the count
  of words on the one whole cone: `k_C = 48 k_on`, one exactly when `k_on = 3/64`. Its reason: with the read on, the
  read leaves one of the 36 cones whole, the origin's (`ReadEntropy.share_whole_iff_origin`), and arm C reads the
  whole share as that cone's. What it rests on is reported: the part of `k_on` from the momenta within `pi/6` of the
  origin on every axis. Arm T, the walk on its own fine lattice: `3 k_on` on a fine cell's face, one exactly when
  `k_on = 1/12`. Arm O, one walk on the step: `k_on`, one exactly when `k_on = 9/4`.

## 3. Instrument, gates and checks (a red gate gives the 0 branch on every line of the arms it covers)

**Kernel tier.** Tier CELL, forked onto pages of its own with one fragment added: the kept length `w` from `Phi(k)`
for an arm, the table `w(q) n(q)` along a chain, and `s_on` from segments of `L` and `2 L` sites. Its specification
is committed alone before the fragment. The referee is the Rust twin in `holon-kernel-ref`, bit for bit. The GPU
form joins by digest and reads no line here. G1, G2 and G3 cover both arms; G4 and G8 on arm H cover arm H; G5 and
G8 on arm P cover arm P; G6 and G7 are taken for each arm and cover that arm. The chain's length follows the band's
gap, as CELL-BEAT-1's; G6's steps also hold the region round the origin, where the kept length reaches one.

- **G1, the tier.** Kernel against referee, bit for bit, at 256 pins or more (seed 2), chains from 12 to 96 sites
  with segments to 192, both arms; 0 imports.
- **G2, the read off again.** With `w = 1` at every momentum the tier's `k_a^on` at `G = 64`, `Lfac = 16`,
  `Lcap = 96` is within `1e-3` relative of CELL-BEAT-1's sum at the same grid on each of the 3 axes. At `w = 1`,
  `s_on - S_seg(L) / 2 = (S_seg(L) - S_seg(2 L)) / 2`, the step from a chain to one twice as long, which
  CELL-BEAT-1 read as `1.21e-4`, `8.12e-5` and `1.18e-4` at this grid: an eighth of the bar.
- **G3, one link.** On the dimer chain with every link's weight set to `w`, the cut through a link gives
  `log 2 - held w` within `1e-10` at `w = 0, 1/4, 1/2, 3/4, 1`, and the cut between links gives `0` within `1e-10`.
- **G4, the wear.** Arm H's map at the standing strengths: the kept length is `1` at `Phi = 0` to the bit; at
  `Phi = 3.5` the rate `-2 ln` of the size of the leading eigenvalue of one beat's map is the record's closed form
  `4.889531e-3` within `5e-10`, the record's printed figure (`NODES_READ1_RUN.txt`, G0); and at 200 fixed momenta
  with `Phi` above `1e-3` the length grows from no beat to the next by more than 4 units in its last place. The last
  part holds the instrument to `Contact.beat_beat_contracts`; no line reads it.
- **G5, the pump.** Arm P's fixed point leaves a residual under `1e-13` at 200 fixed momenta, and the mean of
  `f* . n_R` over RENT-CUT-1's 4,096 modes is `0.113704892949` within `1e-12`: the record's last printed place is
  `5e-13`, the record's state had settled to `2.8e-17`, and 4,096 solves round to `1e-15`.
- **G8, the order and the length.** At 8 fixed momenta with `Phi` between `0.5` and `24`, off the nodes, the kept
  length of each arm equals a form the host computes by itself in its own arithmetic, within `1e-12`. Arm H:
  `|(R Z)^512 n_R|`, the turn `Z` and then the read `R`, 512 products of 3 by 3 matrices. Arm P:
  `|a (1 - (1 - a) Z R)^(-1) n_R|`, the read and then the turn, one 3 by 3 solve. The bar: 512 beats, each to 8
  units in the last place of a length under one, is `9.1e-13`; the solve's condition is `1 / a = 100`.
- **G6, convergence.** CELL-BEAT-1's rule, each step within `1e-3` relative, for each arm: `G` at 64, 128, 256 for
  the three axes at the beat's start (`Lfac = 16`, `Lcap = 96`); `Lcap` at 24, 48, 96 and `Lfac` at 16 against 32
  (at `Lcap = 96`) for the three axes at `G = 64`; and `Lcap` 48 against 96 at `G = 128` on the axis whose step
  from 48 to 96 is largest at `G = 64`. The stated precision `p` is the largest last relative difference. The
  staked values are those at `G = 256`, `Lfac = 16`, `Lcap = 96`. A step that does not meet `1e-3` at the largest
  size run gives the 0 branch on every line of that arm, with the trend.
- **G7, the screw.** Axis `a` read from the beat's start equals axis `a + 1` read from the next frame's start, and
  on round the three, within `1e-8` nats for each arm at `G = 64`: `Phi` is the same under a turn of the axes, so
  the kept length rides the screw with the band. The bar: a segment of 192 sites has 768 eigenvalues, each good to
  `768 x 2^-52`, and the entropy's slope is at most `ln 2^52 = 36`, which gives `4.7e-9` for a chain.

## 4. Plants (each must turn its gate or line red)

- **P1:** one multiply dropped in the fragment's eigenvalue routine. G1 must fail.
- **P2:** `w = 0.99` at every momentum in place of one. G2 must fail on each of the 3 axes.
- **P3:** the link's weight entered as `w^2` in place of `w`. G3 must fail at `w = 1/2`.
- **P4:** the read's keep at `exp(-2 h)`. G4's rate must miss the record's by more than `5e-10`.
- **P5:** the pump at `a = 0.011`. G5's mean must miss `0.113704892949` by more than `1e-12`.
- **P6:** `Lcap` at 12 in place of 24 in the convergence steps. G6 must fail.
- **P7:** the kept length taken from a turn with axis 1's part doubled. G7 must fail.
- **P8:** the orbit of the screw whose value at the beat's start is the largest, multiplied by
  `1 + 10 max(1e-3, 2 p)`, applied after G6 and G7. Line A must read NOT ALIKE on that arm.
- **P9:** the order swapped in the fragment: arm H's read taken before its turn, arm P's turn before its read. G8
  must fail on each of the 2 arms.

Each plant is built for this instrument, names the gate or line it must turn, and is nonzero in the sector the plant
acts on: P1 in the eigenvalues every share is summed from, P2 and P3 in the weight a link keeps, P4 in the read's
keep, P5 in the pump, P6 in the chain's length, P7 in the turn the kept length is taken from, P8 in line A's own
three values, P9 in the order of the turn and the read. A plant fails when its gate or line stays green with the
fault planted; 0 of the 9 may be left green.

## 5. Forecast, before the run

No number for `k_on` is on the record and none is forecast. The targets are fixed before the read, on each arm:
`27/16` under the count of words, `3/64` under the count of words on the one whole cone, `1/12` for the walk on its
fine lattice, `9/4` for one walk on the step, each at a part in a thousand. Eight targets, four on each of two
numbers. A ONE on any of them is one outcome in eight targets.

## 6. Outcomes: one per line, for each arm X in {H, P}

| line | branches (exactly one) |
|---|---|
| **A_X, the three axes** | A0: a gate is red or a plant is not caught. A1 ALIKE: the three axis values agree within `max(1e-3, 2 p) k_on`. A2 NOT ALIKE: otherwise; the three values are the record |
| **B_X, the cell under the count of words** | B0: as A0. B1 ONE: `abs(48 k_on / 36 - 9/4) <= 9/4 x max(1e-3, 2 p)`. B2 WIDER: `48 k_on / 36` above that band. B3 NARROWER: below it |
| **C_X, the count of words on the one whole cone** | C0: as A0. C1 ONE: `abs(48 k_on - 9/4) <= 9/4 x max(1e-3, 2 p)`. C2 WIDER: `48 k_on` above that band. C3 NARROWER: below it |
| **D_X, the walk on its fine lattice** | D0: as A0. D1 ONE: `abs(3 k_on - 1/4) <= 1/4 x max(1e-3, 2 p)`. D2 WIDER: above. D3 NARROWER: below |
| **E_X, one walk on the step** | E0: as A0. E1 ONE: `abs(k_on - 9/4) <= 9/4 x max(1e-3, 2 p)`. E2 WIDER: above. E3 NARROWER: below |

Reported whatever fires, for each arm: the three axis values, `k_on`, each count's cell, `k_on` beside CELL-BEAT-1's
`k_B`, the wear's own share `k_wear` and `k_on - k_wear`, the mean kept length over the grid, and the part of
`k_on` that comes from momenta within `pi/6` of the origin on every axis.

## 7. What each outcome states, and what none does

- **What `k_on` is.** It is the share of the state `P_w`: half of what two adjacent segments hold of each other. It
  holds the band's share as the read leaves it and the share the pattern of wear makes, and `k_wear` gives the
  second by itself. `k_on` is not bounded by `k_B`.
- **B1 on an arm** states that with the read on, in that arm's regime, the count of words by CELL-BEAT-1's rule
  gives a cell of one Planck length within the bar. **C1** states it for the count of words on the one whole cone,
  a rule defined in this stake, with the part of `k_on` near the origin beside it. **D1** and **E1** state the same
  for the walk on its fine lattice and for one walk on the step.
- **B2, B3, C2, C3, D2, D3, E2, E3** give those cells as numbers, in the arm's regime.
- **A2** states that the share depends on the axis with the read on, with its sizes.
- A ONE in one arm and not the other states that the cell's length is a price in the regime that holds the wall's
  state; which regime the horizon's wall is in is then the debt.
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers.
- Not read here: a flavour space of its own beside the band's; the bosons' own weights; other strengths of the read
  or the pump than the two records' own.

misfits: M-SPINE-UNREAD (section 0: the spine gives one link's share and the origin left whole; the stake reads a
cut's share), M-VOLUME-SCALE (contacted: the grid and the chain's length are doubled under G6),
M-PLANT-OBS and M-PLANT-SECTOR (each plant names its gate and its sector, section 4), M-DEVICE-CLASS (contacted: the
lines are read on the kernel's WebAssembly, bit for bit with the twin; the card joins by digest and reads no line).

Every number here is a price in one of two named regimes, and section 7 says what a difference between them states.
The regime of every number read here: the beat's walk read from the beat's start, the state `P_w` of section 2;
arm H after 512 beats from a whole start at `delta = 3/512`, `h = 2/512`; arm P held by the pump at
`delta = h = 0.02`, `a = 0.01`; `G = 256`, `Lfac = 16`, `Lcap = 96`.
