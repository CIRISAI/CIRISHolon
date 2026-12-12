# CELL-BEAT-2 stake: what a wall shares on the beat with the read on, and the cell it gives

Draft, 2026-12-11, committed alone before any code. Campaign 38. It follows CELL-BEAT-1
(`CELL_BEAT1_RESULTS.md`), which read the count with the read off and owed this one. Seen before this draft: every
number of CELL-BEAT-1; the read model's own map run at each of the 36 nodes from a whole start (a length of `0.263`
to `0.281` after 512 beats at the standing strengths, `1` at the origin); nothing of a cut's count with the read on.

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
  and wears every other momentum (`ReadEdges.left_alone_iff_origin`, `ReadEntropy.whole_iff_origin`).
- **Whole and worn.** A flavour vector of length one is whole: nothing else holds any part of it. A shorter one is
  worn, and its entropy is `held r`, from zero when whole to `log 2` at length zero (`ReadEntropy.held_whole`,
  `held_none`, `held_strictAnti`).
- **The share.** Two cells either side of a wall, joined by a link that keeps the weight `w`, share
  `log 2 - held w` with each other: half of `S(A) + S(B) - S(AB)`. A whole link shares the side's own entropy, the
  count taken with the read off; a link worn to nothing shares nothing (`ReadEntropy.shared_whole`, `shared_none`).
  The theorem is for one link. The share of a cut of the walk is read here.
- **The rates** are on the record: NODES-READ-1 (`conformance/omega/NODES_READ1_RESULTS.md`) gives the loss in each
  beat at each of the beat's 36 nodes, zero at the origin and `1.25 h` at the other 35, at its standing strengths.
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
  start.
- **Arm H, the history.** `f` starts whole along the read's line, `f = n_R`, and takes 512 beats, each a turn and
  then the read, at NODES-READ-1's standing strengths `delta = 3/512`, `h = 2/512`. `w_H(k) = |f_512(k)|`.
- **Arm P, held by the pump.** RENT-CUT-1's beat and upkeep at its own values: the read before the beat's turn,
  `delta = h = 0.02`, and after each beat the pump `f <- f + a (n_R - f)`, `a = 0.01`. `w_P(k)` is the length of
  the state the pump holds, the fixed point `f* = (1 - a) M f* + a n_R` with `M` one beat's map.
- **The counts, on each arm's `k_on`.** Arm W, the count of words, each word one walk read: `k_W = 48 k_on`, a cell
  `c = 2 sqrt(k_W) / 3`, one exactly when `k_on = 3/64`. Arm T, the walk on its own fine lattice:
  `3 k_on` on a fine cell's face, one exactly when `k_on = 1/12`. Arm O, one walk on the step: `k_on`, one exactly
  when `k_on = 9/4`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** Tier CELL, forked onto pages of its own with one fragment added: the kept length `w` from `Phi(k)`
for an arm, the table `w(q) n(q)` along a chain, and `s_on` from segments of `L` and `2 L` sites. Its specification
is committed alone before the fragment. The referee is the Rust twin in `holon-kernel-ref`, bit for bit. The GPU
form joins by digest and reads no line here.

- **G1, the tier.** Kernel against referee, bit for bit, at 256 pins or more (seed 2), chains from 12 to 96 sites
  with segments to 192, both arms; 0 imports.
- **G2, the read off again.** With the keep at one the tier's `k_a^on` at `G = 64`, `Lfac = 16`, `Lcap = 96` is
  within `1e-3` relative of CELL-BEAT-1's sum at the same grid on each of the 3 axes: CELL-BEAT-1's own rule for
  the step from a chain to one twice as long.
- **G3, one link.** On the dimer chain with every link's weight set to `w`, the cut through a link gives
  `log 2 - held w` within `1e-10` at `w = 0, 1/4, 1/2, 3/4, 1`, and the cut between links gives `0` within `1e-10`.
- **G4, the wear.** Arm H's map at the standing strengths: the kept length is `1` at `Phi = 0` to the bit; at
  `Phi = 3.5` the rate of the map iterated agrees with the record's `4.889176e-3` within `1e-8`
  (`NODES_READ1_RUN.txt`, G0); and at 200 fixed momenta the length never grows from one beat to the next.
- **G5, the pump.** Arm P's fixed point leaves a residual under `1e-13` at 200 fixed momenta, and the mean of
  `f* . n_R` over RENT-CUT-1's 4,096 modes is `0.113704892949` within `1e-11`.
- **G6, convergence.** CELL-BEAT-1's rule, each step within `1e-3` relative, for each arm: `G` at 64, 128, 256 for
  the three axes at the beat's start (`Lfac = 16`, `Lcap = 96`); `Lcap` at 24, 48, 96 at `G = 64`. The stated
  precision `p` is the largest last relative difference. The staked values are those at `G = 256`, `Lfac = 16`,
  `Lcap = 96`. A step that does not meet `1e-3` at the largest size run gives the 0 branch on every line of that
  arm, with the trend.
- **G7, the screw.** Axis `a` read from the beat's start equals axis `a + 1` read from the next frame's start, and
  on round the three, within `1e-9 k_on` for each arm at `G = 64`: `Phi` is the same under a turn of the axes, so
  the kept length rides the screw with the band.

## 4. Plants (each must turn its gate or line red)

- **P1:** one multiply dropped in the fragment's eigenvalue routine. G1 must fail.
- **P2:** the keep at `1 - 1e-2` in place of one. G2 must fail on each of the 3 axes.
- **P3:** the link's weight entered as `w^2` in place of `w`. G3 must fail at `w = 1/2`.
- **P4:** the read's keep at `exp(-2 h)`. G4's rate must miss the record's by more than `1e-8`.
- **P5:** the pump at `a = 0.011`. G5's mean must miss `0.113704892949` by more than `1e-11`.
- **P6:** `Lcap` at 12 in place of 24 in the convergence steps. G6 must fail.
- **P7:** the kept length taken from a turn with axis 1's part doubled. G7 must fail.
- **P8:** one orbit of the screw multiplied by `1 + 10 max(1e-3, 2 p)`, applied after G6 and G7. Line A must read
  NOT ALIKE on that arm.

Each plant is built for this instrument, names the gate or line it must turn, and is nonzero in the sector the plant
acts on: P1 in the eigenvalues every share is summed from, P2 and P3 in the weight a link keeps, P4 in the read's
keep, P5 in the pump, P6 in the chain's length, P7 in the turn the kept length is taken from, P8 in line A's own
three values. A plant fails when its gate or line stays green with the fault planted; 0 of the 8 may be left green.

## 5. Forecast, before the run

No number for `k_on` is on the record and none is forecast. The targets are fixed before the read, on each arm:
`3/64` under the count of words, `1/12` for the walk on its fine lattice, `9/4` for one walk on the step, each at a
part in a thousand. Six targets, three on each of two numbers. A ONE on any of them is one outcome in six targets.

## 6. Outcomes: one per line, for each arm X in {H, P}

| line | branches (exactly one) |
|---|---|
| **A_X, the three axes** | A0: a gate is red or a plant is not caught. A1 ALIKE: the three axis values agree within `max(1e-3, 2 p) k_on`. A2 NOT ALIKE: otherwise; the three values are the record |
| **B_X, the cell under the count of words** | B0: as A0. B1 ONE: `abs(48 k_on - 9/4) <= 9/4 x max(1e-3, 2 p)`. B2 WIDER: `48 k_on` above that band. B3 NARROWER: below it |
| **D_X, the walk on its fine lattice** | D0: as A0. D1 ONE: `abs(3 k_on - 1/4) <= 1/4 x max(1e-3, 2 p)`. D2 WIDER: above. D3 NARROWER: below |
| **E_X, one walk on the step** | E0: as A0. E1 ONE: `abs(k_on - 9/4) <= 9/4 x max(1e-3, 2 p)`. E2 WIDER: above. E3 NARROWER: below |

Reported whatever fires, for each arm: the three axis values, `k_on`, each count's cell, `k_on` beside CELL-BEAT-1's
`k_B`, the mean kept length over the grid, and the share of `k_on` that comes from momenta within `pi/6` of the
origin on every axis.

## 7. What each outcome states, and what none does

- **B1 on an arm** states that with the read on, in that arm's regime, the count of words gives a cell of one Planck
  length within the bar. **D1** and **E1** state the same for the walk on its fine lattice and for one walk on the
  step.
- **B2, B3, D2, D3, E2, E3** give those cells as numbers, in the arm's regime.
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
