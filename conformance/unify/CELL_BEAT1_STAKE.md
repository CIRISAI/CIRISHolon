# CELL-BEAT-1 stake: the entropy for each boundary cell on the beat, and the cell the count of words gives

Frozen 2026-12-11 after one adversarial review by a fresh agent (`cell_beat1_prefreeze/REVIEW.md`, answered item by
item in `cell_beat1_prefreeze/RESPONSE.md`), its fixes applied in one pass. Campaign 38. First draft committed alone
before any code (`ed729d15`). Revised before the freeze, after the tier and the gates that do not touch the beat's
entropy were run. Seen before the freeze: CELL1 again on the frame, the chains, the beat as three frames, the screw
chain by chain, the node counts 8 and 36, the plants P1 to P5 and P7 chain by chain. No transverse average of the
beat's entropy was seen.

witness: `StraightLine.cell_holds` (Step 11, with `cellWidth`: a cell `2 sqrt k` Planck lengths wide holds `k` nats).
witness: `StraightLine.step2_three_frames_one_beat` (Step 2: three frames to a beat; on the beat the directions are alike in the price).
witness: `ForcedThree.frame_spans_three_cells` (the step is three cells).
witness: `WordCost.count_when_no_share` (a closed set is counted by its words).
witness: `StraightLine.beat_turn` (the beat turned one place is the beat from its next frame; G7 holds the instrument to it, and no line reads it).
The hypothesis of these that the run constructs is `0 <= k` of `cell_holds`: `k` is an entropy. The stake reads the
entropy of a cut, which none of these gives; it tests none of these files.

## 0. The spine and the record, read first

- Step 11 proves the algebra of the cell: width `2 sqrt k` holds `k` nats. It does not give `k`.
- CELL1 (`conformance/unify/CELL1_RESULTS.md`, frozen stake `CELL1_STAKE.md`) read `k` on a single frame: the filled
  band of the frame's walk holds `0.193870`, `0.388739`, `0.720300` nat for each boundary cell on the three axis cuts,
  mean `k1 = 0.434303`, and it noted that the value depends on where in the step the state is read. With `k1` shared
  among the frame's 8 cones (`w_F = k1 / 8 = 0.054288`) and CELL1's species rule, the step is `3.25` to `3.71` Planck
  lengths; a step is three cells, so the cell is `1.08` to `1.24` against one.
- On a single frame the directions differ; on the beat they are alike (Step 2). A cut's entropy is not kept by a
  rotation that depends on momentum, so Step 2 does not prove the three cuts alike on the beat. That is read here.
- The beat's walk is beat P of `conformance/omega/BEAT_CYCLE1_STAKE.md`: three frames with the axes cycled, an exact
  threefold screw symmetry, and 36 simple nodes in the zone, the 8 corners and 28 more (`BEAT_CYCLE1_RESULTS.md`).
- The three copies of every word live on a lattice three times finer than the step, and each class of sites carries
  an exact copy of the walk (`FORCED_THREE.md`): the walk on the fine lattice is the walk at mode `3 k`.
- A closed set is counted by its words, one unit a word (`CLOSED_SET_MASS.md`): three families of sixteen are 48
  words.

## 1. The question

Read on the beat, is the entropy for each boundary cell alike on the three axes? And is the cell one Planck length,
under the count of words, and for the walk on its own fine lattice with no count at all?

## 2. Definitions

- **The frame's walk.** CELL1's row 1: `F(q; a, b, c) = e^{-i X_a / 2} e^{-i X_b / 2} e^{-i X_c} e^{-i X_b / 2}
  e^{-i X_a / 2}`, `X_j = q_j sigma_j`, five sub-steps.
- **The beat's walk.** Three frames, the directions turned one place each frame:
  `B(q) = F(q; 3, 1, 2) F(q; 2, 3, 1) F(q; 1, 2, 3)`, fifteen sub-steps, an SU(2) element `B = b0 - i b . sigma`,
  `n = b / |b|`.
- **The state.** The filled band `P(q) = (1 - n . sigma) / 2`, as CELL1.
- **Numbering.** Axes are numbered 1 to 3 here and 0 to 2 in the instrument.
- **The cut and its entropy.** As CELL1, section 1 and section 2: a plane normal to axis `a`, one cell of boundary
  for each transverse site, `k_a = (1 / (2 pi)^2) Int d^2 q_perp S_cut(q_perp)` by the correlation matrix of a segment.
  `k_a^B` is that number for the beat's walk; `k_B` is the mean of the three.
- **Where the beat is read.** `B` above is read from the beat's start, where the frame's one read sits. The beat
  read from the start of its second and third frames is `B'(q) = F(q; 1, 2, 3) F(q; 3, 1, 2) F(q; 2, 3, 1)` and
  `B''`, the next turn. The screw symmetry carries axis `a` of `B` to axis `a + 1` of the next start, so the mean
  over the three axes is the same number at each of the three starts (gate G7). `k_B` is that mean, taken at the
  beat's start; the nine values are reported, and so are the three axis values at each of the beat's other twelve
  sub-step starts.
- **The cones.** `N_B` is the number of momenta in the zone where `|b| = 0`, the count the referee's search returns
  (gate G5 holds its list to the record's 36 points).
- **One cone's share.** `w_B = k_B / N_B`. CELL1's is `w_F = k1 / 8`.
- **The counts.** Arm W, the count of words: `k_W = 48 w_B`. Arm R, CELL1's species rule with `w_B` in place of
  `w_F`: `k_lo = 45 w_B + 4 (0.75 w_S) + 24 (0.005)`, `k_hi = 48 w_B + 4 (1.25 w_S) + 24 (0.03)`,
  `w_S = 0.30 / (4 pi)`.
- **The cell under a count.** `c(k) = 2 sqrt(k) / 3` Planck lengths: the step from Step 11, over three.
- **The target of arm W.** `c = 1` exactly when `k_W = 9/4`, that is `w_B = 3/64`, `k_B = 3 N_B / 64` (`27/16` at
  36 cones).
- **Arm T, the walk on its own fine lattice, no count.** The walk at mode `3 k` on the fine lattice is 27 classes of
  sites, one for each residue of the three coordinates mod 3 (`ForcedThree.step_three_is_the_walk_on_a_class` on each
  axis; `Drive.frame_period_32_mul` with independent multipliers), each an exact copy of the beat's walk on a lattice
  of spacing three. Arm T counts sites and reads nothing of the ninefold of words (campaign 131). A plane between two fine sites cuts
  each class once, and a class has one boundary cell for every nine fine cells of the plane, so the fine lattice
  holds `k_T = 27 k_B / 9 = 3 k_B` nats for each fine boundary cell, and the fine cell is `c_T = 2 sqrt(3 k_B)`
  Planck lengths. `c_T = 1` exactly when `k_B = 1/12`.
- **Arm O, one walk on the step.** The beat's walk alone on the step's face: `k_O = k_B`, `c_O = 2 sqrt(k_B) / 3`.
  `c_O = 1` exactly when `k_B = 9/4`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** Tier CELL: a self-contained kernel on pages of its own, 0 imports, carrying tier L1's sine
and cosine, with one fragment that gives `S_cut` for a row, a start, an axis and a transverse momentum, under a
specification committed alone before the fragment. Its referee is a Rust twin in `holon-kernel-ref`, bit for bit,
and the twin is held to CELL1's instrument `engine/crates/holon-unify/src/cell.rs` by gate G2. The GPU form is the
kernel's translation, joined by digest. Rust is the referee.

- **G1, the tier.** Kernel against referee, bit for bit, at the pins of `engine/kernel/pins_cell.json` (seed 1),
  among them chains at every length the run uses, from 12 sites to the cap of 192 (`M` to 4096); 0 imports.
- **G2, CELL1 again.** On the frame's walk at `G = 256`, `Lfac = 16`, `Lcap = 96`: the three axis values within
  `2e-5` of `0.193870`, `0.388739`, `0.720300`.
- **G3, the chains.** CELL1's P1 and P2 on the tier, from tables the host writes with the kernel's own sine and
  cosine: the critical chain's `S(2L) - S(L) = (1/3) ln 2` within `1e-2` at `L = 24, 48, 96` (the tier holds chains
  to 192 sites; the table holds the chain beside its complement, twice the entropy, halved by the gate); the dimer's
  cut `ln 2` and `0` within `1e-10`.
- **G4, the beat is three frames.** `B`'s quaternion equals the product of the three frames' at 200 fixed points
  within `1e-12`, each frame's `cos(omega)` equals the product of its three cosines within `1e-12`
  (`StraightLine.wave_frame_re`), and `b0^2 + |b|^2 = 1` within `1e-12`.
- **G5, the cones.** The referee's search (a grid of starts and Newton's method, as BEAT-CYCLE-1's) returns 36
  simple nodes for the beat, each within `1e-5` of one of the record's 36 points
  (`conformance/omega/BEAT_CYCLE1_RUN.txt`) with none missing and none extra, and 8 for the frame.
- **G6, convergence.** CELL1's rule, each step within `1e-3` relative: `G` at 64, 128, 256 for the nine values
  (`Lfac = 16`, `Lcap = 96`); `Lcap` at 48, 96, 192 and `Lfac` at 16 against 32 (at `Lcap = 192`) for the three axes
  at the beat's start, at `G = 64`; and `Lcap` 96 against 192 at `G = 128` on the axis whose step from 96 to 192
  was largest at `G = 64`. The stated precision `p` is the largest last relative difference. The staked values are
  those at `G = 256`, `Lfac = 16`, `Lcap = 96`, as CELL1's. A step that does not meet `1e-3` at the largest size run
  gives A0 on every line, with the trend; it is not rounded into a number.
- **G7, the screw.** Axis `a` of the beat read from its start equals axis `a + 1` of the beat read from its next
  frame's start, the next to the third, and the third back to the first, for the three axes at each of the three
  grids, within `1e-9 k_B`: the grid is carried to itself, so the sums differ by rounding alone. Before the read the
  same identity is held chain by chain: 48 chains at `Lcap = 24`, within `1e-9`.

## 4. Plants (each must turn its gate or line red)

- **P1:** one multiply dropped in the fragment's eigenvalue routine. G1 must fail.
- **P2:** the frame's walk with one outer half-step reversed (CELL1's P4), read at `G = 64`: its mean over the
  three axes must differ from the frame's mean at `G = 64` by more than `1 %`, far beyond G2's `2e-5`.
- **P3:** the critical chain's band doubled (two cones). G3 must read `(2/3) ln 2`, a failure of `(1/3) ln 2`.
- **P4:** the beat built with its second frame's directions not turned. G4 must fail.
- **P5:** the cone search with its tolerance at `1e-2`. G5 must fail (a count above 36).
- **P6:** `Lcap` at 12 in place of 48 in the convergence steps. G6 must fail.
- **P7:** the beat read from its next frame's start replaced by the frame taken three times, the axes not cycled.
  G7 must fail, chain by chain and on the read; on the read the planted sum at `G = 64` stands at all three grids.
- **P8:** one orbit of the screw (axis 1 at the beat's start, axis 2 at the next frame's start, axis 3 at the
  third, so G6 and G7 stay green) multiplied by `1 + 10 max(1e-3, 2 p)`, applied after G6 and G7. Line A must read
  NOT ALIKE.

Each plant is built for this instrument, names the gate or line it must turn, and is nonzero in the sector the plant
acts on: P1 in the eigenvalues every cut's entropy is summed from, P2 in the frame's band, P3 in the chain's count of
cones, P4 and P7 in the beat's own program, P5 in the search's stop, P6 in the chain's length, P8 in line A's own
three values at each start. A plant fails when its gate or line stays green with the fault planted; 0 of the 8 may be left green.

## 5. Forecast, before the run

No number for `k_B` is on the record and none is forecast. The targets are fixed before the read: a cell of one
needs `k_B = 27/16` under the count of words at 36 cones, `1/12` for the walk on its fine lattice, `9/4` for one
walk on the step. CELL1's frame value, `w_F = 0.054288`, gives `c = 1.076` under the count of words. Three arms (W,
T, O) set three targets on the one number `k_B`: `27/16`, `1/12` and `9/4`, each at a part in a thousand. Arm R is
a bracket set by the borrowed boson weights. A ONE on any of the three is one outcome in three targets.

## 6. Outcomes: one per line

| line | branches (exactly one) |
|---|---|
| **A, the three axes on the beat** | A0: a gate is red or a plant is not caught. A1 ALIKE: at each start the three axis values agree within `max(1e-3 k_B, 2 p k_B)`. A2 NOT ALIKE: otherwise; the nine values are the record |
| **B, the cell under the count of words** | B0: as A0. B1 ONE: `abs(k_W - 9/4) <= 9/4 x max(1e-3, 2 p)`. B2 WIDER: `k_W` above that band. B3 NARROWER: below it |
| **C, the cell under CELL1's rule** | C0: as A0. C1: `c(k_lo) <= 1 <= c(k_hi)`. C2: `1 < c(k_lo)`. C3: `1 > c(k_hi)` |
| **D, the walk on its fine lattice** | D0: as A0. D1 ONE: `abs(3 k_B - 1/4) <= 1/4 x max(1e-3, 2 p)`. D2 WIDER: `3 k_B` above that band. D3 NARROWER: below it |
| **E, one walk on the step** | E0: as A0. E1 ONE: `abs(k_B - 9/4) <= 9/4 x max(1e-3, 2 p)`. E2 WIDER: above. E3 NARROWER: below |

Reported whatever fires: the nine `k`, `N_B`, `w_B`, each arm's `k` and cell, the frame's values beside them, and
the read from each of the fifteen sub-step starts at `G = 64`.

## 7. What each outcome states, and what none does

- **B1** states that the count of words, 48 at the beat's mean share for a cone, gives a cell of one Planck length
  within the bar.
- **B2 or B3** states the cell under the count of words as a number, and that the count of species is owed.
- **D1** states that the walk on its own fine lattice holds a quarter of a nat on a cell's face with no count of
  species at all; **E1** states the same for one walk on the step. **D2, D3, E2, E3** give those cells as numbers.
- **A2** states that the cut's entropy depends on the axis on the beat as it does on the frame, with its sizes.
- Each of B1, D1 and E1 states the value read from the beat's start; the means from the other sub-step starts are
  reported beside it and fire no line.
- No outcome moves a row of the fair table by itself. The read goes to the research lead with its numbers.
- Not read here: the bosons' own weights, borrowed from CELL1 in arm R; the entropy with the read on.

misfits: M-SPINE-UNREAD (section 0: the spine gives the cell's algebra and not `k`; the stake reads `k`),
M-VOLUME-SCALE (contacted: the grid, the chain's length and its factor are doubled under G6, a chain's length
follows its own gap, and the slow cones' tail is stepped again at `G = 128`), M-PLANT-OBS and M-PLANT-SECTOR (each plant names its gate and its sector, section 4),
M-DEVICE-CLASS (contacted: the lines are read on the kernel's WebAssembly, bit for bit with the twin; the
translation for the card joins by digest and reads no line here).

The regime of every number read here: the filled band of the beat's walk, read from the beat's start, with the read
off; `G = 256`, `Lfac = 16`, `Lcap = 96`.
