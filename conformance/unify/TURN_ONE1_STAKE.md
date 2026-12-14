# TURN-ONE-1: the hand's turn on the read's first direction, at the hand's own size and the record's standing read

**DRAFT 2026-12-14, for one adversarial review; not frozen.** Campaign 131, with 44 and 135 beside it. Branch
`unify/turn-spread1` (the stake), run on `unify/turn-spread1-run`, which carries RANK-RATIO-1's instrument
(`dd8c9fb6`) and TURN-SPREAD-1's extensions of it (`45cf984f`). No code for this stake exists. Nothing has been built
or run for it. Records will be `conformance/unify/turn_one1_runs/`.

## Seen when this was written

Each number here counts zero.

- **The one-direction turn's two laws** (MIRROR-1, `MIRROR1_RESULTS.md`; `SIX_SPIN_FORM.md`). On the six copies with
  spin, branch C, the mirror modes of the box of 21:
  - the odd pair is reached at second order in the turn, `p = 1.998` and `1.997`, and first order in the read,
    `q = 1.093`, `1.094`;
  - `e_2` and `e_3` are reached at fourth order, `p = 3.837` and `3.906`, and go as one over the read, `q = -0.929`,
    `-0.999`;
  - the second pair is worn at 4 times the first (`MirrorSpin.second_is_four_times_first`; MIRROR-1 read `4.003` to
    `4.034`).
- **RANK-RATIO-1** (`RANK_RATIO1_RESULTS.md`): all eight lines R-NOT-READ.
  - `e_3`'s law changes with the box: fourth order at 36 of 72, 90 of 108 and 36 of 108 modes.
  - The E2 lines stopped on the mass order at the box of 15.
  - The light levels cross as the read and the turn vary, at 7, 5 and 5 of 9 cells.
  - `o_2 / o_1 = 3.9927, 4.0053, 3.9996` on 15, 21, 27.
  - The spin vectors' angle over `eps L` is `0.649, 1, 0.521` on 15, 21, 27.
- **The read's place** (ODD-PLACE-1, `ODD_PLACE1_RESULTS.md`): the read on the front wears the same half at every place;
  `Gamma_O / Gamma_b = 1.000000` at the three strengths.
- **HAND-5** (`HAND5_ELECTRON_RESULTS.md`, `hand5_runs/ELECTRON_staked_lam1.txt`, addendum 1
  `ELECTRON_addendum1_cyc.txt`):
  - the hand's size on the three axes at `lambda = 1`, level 4: `X = (0.021411882388725895, 0.020993026489482414,
    0.021704879734873256)`, mean `0.021369929537693854`;
  - the three values turn one place when the read's place in the beat moves one frame, to `2.4e-13`.
  - At `lambda = 0.90` and `0.95`, level 4 (`ELECTRON_hand6_lam0.90.txt`, `ELECTRON_hand6_lam0.95.txt`):
    `(0.02197180406669597, 0.021563627940629666, 0.02223492264197635)` and
    `(0.02170449513350105, 0.02129060273027114, 0.021982463309751187)`.
- **HAND-6** (`HAND6_RESULTS.md`): light and the electron have one one-loop price at `lambda* = 0.946455`, by linear
  interpolation between `0.90` and `0.95`.
  - The coordinator's message gave `0.9457`. This stake uses the record's `0.946455`.
- **The record's standing read** (`HAND2_NOTE.md`, "the count under the read": "the record's standing read,
  `h T = 2`"; the keystone's `h = 2/512` over `T = 512` beats, `KEYSTONE1_STAKE.md`). Its strength is
  `t_s = 1 - e^(-2/512) = 3.8986e-3`.
  - At that read the heavy copy's lifetime is longer than the window. A light start's fidelity there is a beat between
    two levels, not a rate (`BREAK_RANK_ONE3_STAKE.md` section 2, `OFF_POINT.md`: the two halves of the window differ
    by a factor `0.46` to `0.87`).
- **The frame's cadence** (`FRAME_CADENCE_NOTE.md`; `StraightLine` steps 2 to 4): a frame is five hops and then one
  read, three reads a beat, the directions turned one place each frame.
- **TURN-SPREAD-1's form arithmetic** (`TURN_SPREAD1_STAKE.md`, "Seen"). On box 21, with `r` the lightest light level
  over the median of the other four:
  - the one-axis turn gives `r = 1.137e-2` at turn `1/1024`, strength `1/2`, and `2.26e-2` at strength `3/8`;
  - the turn on three axes gives `r = 0.82`.
- **TURN-SPREAD-1's run so far.** Its gates on box 15 and G-REPLAY, all green, and no line. G-REPLAY reproduced
  RANK-RATIO-1's nine box-21 tables through the per-axis path, 9 of 9 canonical digests.
- **The drafter's arithmetic for this stake** (`turn_spread1_prefreeze/drafter_form.mjs`, box 21, 108 mirror modes,
  one axis at `0.03`, strength `0.3`; both off the staked point):
  - light medians `4.527e-4, 1.722e-3, 7.517e-3, 8.204e-3, 1.499e-2`, heavy `1.727e-2`;
  - lightest over next `0.2297`; `r = 5.58e-2`.

  At strength `0.01`, the same turn: light medians `1.290e-5, 5.166e-5, 2.393e-4, 2.393e-4, 4.269e-4`, heavy
  `4.657e-4`; lightest over next `0.2294`. At a turn of the hand's size, the heaviest light level reaches the heavy
  rate's size.

**The forecast:** none is made. The read is at a size of turn and a strength of read no instrument has evaluated.

## 0. The spine and the record, read first

witness: `CIRISHolon.ForcedThree.kick_proportional_is_turn`
witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`
witness: `CIRISHolon.StraightLine.frame_turn`
witness: `CIRISHolon.Locks.rate_rank_one`
witness: `CIRISHolon.SixCopies.six_is_three_and_two`
witness: `CIRISHolon.SixSpin.cluster_form`
witness: `CIRISHolon.MirrorSpin.second_is_four_times_first`
witness: `CIRISHolon.MirrorFamilies.odd_is_class_difference`

- **The turn is the hand's** (`ForcedThree.kick_proportional_is_turn`). A contact whose kick on direction `j` is
  proportional to the mode is the walk driven on that direction. The theorem takes whole hops. Its hypothesis
  `Drive.AddsAngles` is the walk's. The run constructs the case off whole hops by sub-step sizes, as
  BREAK-RANK-ONE-3 and MIRROR-1 did.
- **The read picks a first direction** (`StraightLine.step2_three_frames_one_beat`, `frame_turn`).
  - The beat started at frame `p` is the beat with its axis labels turned `p` places. Place `p` at mode `k` and sizes
    `e` is place 0 at `k'_a = k_((a + p) mod 3)` and `e'_a = e_((a + p) mod 3)` (TURN-SPREAD-1's G-PLACE).
  - The read at place `p` stands before frame `p`, whose first direction is `p`. HAND-5's addendum carries the hand's
    value with the place: the value on the read's first direction is `X_0` at every place.
  - So the hand's turn on the read's first direction has the size `X_0` at every place. Moving the place moves the
    direction, and gate G-PLACE holds that the set of levels does not move.
- **Two carriers, from the cadence.**
  - **C1, the one-direction turn**: every sub-step on the read's first direction at its size times `1 + eps`, through
    the whole beat. MIRROR-1, ODD-PLACE-1's partner runs, SIX_SPIN_FORM and RANK-RATIO-1 use this carrier on axis 0.
  - **C2, the frame's turn**: one read a frame, and the hand's turn follows the frame's read. In frame `f` (the beat's
    sub-steps `5f .. 5f + 4`, order `(f, f+1, f+2)`), the sub-steps on that frame's first direction `f` are at their
    size times `1 + eps`; the other sub-steps of frame `f` are unturned.
  - **They are not the same carrier.** C1 turns axis 0's sub-steps in all three frames: sizes `3, 3` in frame 0,
    the `6` in frame 1, `3, 3` in frame 2. C2 turns axis 0's pair in frame 0, axis 1's pair in frame 1 and axis 2's
    pair in frame 2. So C2 turns each direction once a beat, and `frame_turn` carries C2 to itself.
  - Both are read as separate lines.
  - The read stays once a beat at place 0, as the six-copy form is derived for. C2 is the hand's cadence, not a
    change of the read's.
- **Rank one** (`Locks.rate_rank_one`), at every `Gamma != 0`: the case read; the read is on.
- **Six copies, 5 light and 1 heavy** (`SixCopies.six_is_three_and_two`) and **one form** (`SixSpin.cluster_form`). The levels of the kept map
  are those of `H = (1 - c G) diag(z_c)`. Its hypotheses, an invertible regular part and the six poles, are
  constructed mode by mode by the form's script. The object read is the closed group of six copies, never a lone copy.
- **The pairs** (`MirrorFamilies.odd_is_class_difference`; `MirrorSpin.second_is_four_times_first`). The odd pair is the
  difference of the light classes. Under `u - v = c delta` the second pair is worn at 4 times the first. Line P reads
  that number at the hand's size. The theorem's hypothesis holds at first order in the turn; the run constructs the
  turn at the hand's size, where first order is not assumed.

**RANK-RATIO-1's three reasons, each answered in the carrier.**

1. `e_3`'s law changed with the box. No line here reads a named start's law. The lines read ratios of the form's
   levels, by rank and by content. Whether a ratio depends on the box is gate-free: it is the named branch BOX of each
   line, read on four boxes.
2. The levels crossed as the read and the turn varied. The read here is one read, the record's standing read. The turn
   is one size, the hand's, with its halving and doubling only for the exponent. A crossing across those three sizes,
   or across the boxes, is the named branch CROSSED of each line, not a kill.
3. `o_2 / o_1 = 3.993` to `4.005`. That is line P's quantity, read at the hand's size.

## 1. The question

At the hand's own size on the read's first direction (C1), and on the frame's first direction frame by frame (C2),
under the record's standing read, what are three ratios of the six copies' levels?
- the second pair over the first;
- the heaviest light over the heavy;
- the lightest over the next.

Are they free of the box? Where do they stand against the measured ratios?

## 2. Definitions, fixed before any run

- **The hand's size.** `eps_H(lambda) = X_0(lambda)`, the hand's value on the read's first direction, level 4. At
  `lambda = 1`, `0.021411882388725895`. At `lambda* = 0.946455`, the linear interpolation of the level-4 `X_0` between
  `0.90` and `0.95` that HAND-6 used for `lambda*`: `0.02172344734` (the host computes it from the two printed values).
  Beside, deciding no line: the axis means `0.021369929537693854` and `0.02167792341`.
- **Turn scales.** `eps = sigma eps_H`, `sigma = 1/2, 1, 2`. The lines are read at `sigma = 1`. The halving and the
  doubling give the exponents and the crossings.
- **Carriers.**
  - C1: V-C with the sub-steps on axis 0 at size times `1 + eps`, every frame. `br3ref mirror epsv=(eps, 0, 0)`.
  - C2: V-C with the sub-steps of frame `f` on axis `f` at size times `1 + eps`, `f = 0, 1, 2`. A new option,
    `subv=` (one factor per sub-step), in the referee and the form.
  - Both on branch C (copies `-3 .. 2`).
- **The read of the lines.** Channel (a), C1 spin axis `(1,1,1)/sqrt 3`, place 0, the read first and then the walk, one
  read a beat on V-C's plane. Tokens `54 b mod 2L`, 512 beats. Strength `t_s = 1 - e^(-2/512) = 3.8986e-3`, the
  record's standing read.
- **The strengths that hold the form to the walk.** `t = 3/4, 1/2, 1/4`. At these the kernel's light rates are one
  rate over the window, as the record's G-FORM read them. The standing read's lifetime exceeds the window, so there
  the kernel's fidelity is printed and decides no gate.
- **Boxes.** `L = 15, 21, 27, 33`, the mirror modes of RANK-RATIO-1's rule. The counts are `72, 108, 108` and, on 33,
  the rule's count computed by the host from the rule's arithmetic (the box of 33 is new to lane R).
- **The form's levels.** At each mode: six rates `-2 ln |z|` from `six_spin/sixspin_axes.mjs` (extended by `subv=`),
  ascending, `g_1 .. g_6`. `g_6`, the largest, is the heavy level.
  - Each level carries its six content weights: pair 1 even, pair 1 odd, pair 2 even, pair 2 odd, middle, edge
    (RANK-RATIO-1 amendment 1's, from the level's eigenvector).
  - A level's label is its largest weight.
  - Convergence is TURN-SPREAD-1's amendment 1: the last 10 steps at or under `216 x 2^-52 x max(1, |r|max)`.
- **The three ratios, at a mode.**
  - `P` = (the rate of the level labelled pair 2 odd) over (the rate of the level labelled pair 1 odd). A mode where
    either label is missing or held by two levels does not enter `P`.
  - `H` = `g_5 / g_6`, the heaviest light over the heavy.
  - `N` = `g_1 / g_2`, the lightest over the next.

  At a box each ratio is its median over the modes that enter. The line's value is the median of the four box values.
- **The width `phi = 9/7`** (TURN-SPREAD-1's, from G-FORM's band). A ratio of two levels, each held to the walk within
  `[0.875, 1.125]`, is held within `phi`.
- **Free of the box.** A ratio is free of the box when its four box values lie within a factor `phi` of their median.
- **Crossed.**
  - A mode is crossed for a line when the label of either of its two levels differs between `sigma = 1/2, 1, 2`, or
    when `P`'s labels do not enter at all three.
  - A line is CROSSED when its crossed modes are more than half of some box's modes.
- **The exponent** of a ratio in the turn. At each box, the least-squares slope of `ln` (box value) against
  `ln sigma` over the three scales. Printed with every line; it decides no branch.
- **The measured ratios, from the record.**
  - Source: `KEYSTONE1_STAKE.md` line Q, Standard Model running to `1e16` GeV (Antusch, Hinze and Saad,
    arXiv:2510.01312v2, Table 2), and the neutrino row at the record's `m_1 = 2.2404` meV.
  - `m_2 / m_3`, against `H`: `m_c/m_t = 3.26e-3`, `m_s/m_b = 2.13e-2`, `m_mu/m_tau = 5.887e-2`; neutrinos
    `8.97 / 50.16 = 0.17883`.
  - `m_1 / m_2`, against `N`: from line Q's Yukawas, `m_u/m_c = 2.87e-6 / 1.45e-3 = 1.9793e-3`,
    `m_d/m_s = 0.65e-5 / 1.29e-4 = 5.0388e-2`, `m_e/m_mu = 2.6935e-6 / 5.6745e-4 = 4.7467e-3`; neutrinos
    `2.2404 / 8.97 = 0.24977`.
  - At `M_Z`, line Q's other column, printed beside.
  - Reading A takes a rate as a mass and sets the ratio against these values. Reading B takes a rate as a squared
    coupling (`ThirdShare.third_coupling`) and sets it against their squares. Both are read; neither is chosen.
  - `P` is set against `4`, the theorem's number. The record holds no measured second-pair-over-first-pair, and none
    is quoted.

## 3. Instrument and kernel tier

- **Kernel tier.** Lane R's certified kernel `kernel.wasm` `6e83934a..0481` and runner `mr1_run.mjs` `ce93adce..a5be`,
  bound by digest. The request language carries any 15 sub-step sizes; no kernel change. CPU only; no device step.
- **The referee stage.** `br3ref mirror` at `45cf984f`, with its `epsv=`, `place=`, `modes=` and `lev=`, extended by
  `subv=<15 bits>`. With none of the new options its output is RANK-RATIO-1's byte for byte (G-REPLAY).
- **The form.** `six_spin/sixspin_axes.mjs` at `45cf984f`, extended by a 15-entry turn (one per sub-step) and the six
  content weights of each level in its `lev` rows.
- **The host,** `turn_one1_runs/tools/one_host.mjs`, on TURN-SPREAD-1's `spread_host.mjs`; **the driver** `drive.sh`.
- **The run.** Every job through the scheduler, one at a time per campaign, beside TURN-SPREAD-1's:

  ```
  ~/.local/bin/grace-sched run --owner holon --kind "c131 turn-one1 <stage>" --peak 1.5 --priority low --wait 86400 -- nice -n 19 <command>
  ```

  with `CARGO_BUILD_JOBS=4 RUSTC_WRAPPER= CARGO_INCREMENTAL=0` and the worktree's own target directory. The lane tables
  are made twice, in order, and compared on their canonical digests.
- **Kernel cells.** 2 carriers by 3 scales by 3 holding strengths by 4 boxes, at `lambda = 1`: 72 cells, 6 starts
  (`b` and the walk's own five, `own=1`) on every mirror mode. Beside them, 8 cells at the standing read and
  `sigma = 1`, printed.
- **Form cells.** 2 carriers by 3 scales by 2 `lambda` by 4 boxes at the standing read: 48 cells; plus the 72 kernel
  cells' forms.

## 4. Gates (a red gate means no line is read)

- **G-COUNT.** The rule's mirror modes: `72, 108, 108` on 15, 21, 27, and on 33 the count the host computes from the
  rule's arithmetic. EXACT.
- **G-ZERO.** At no turn, on each box at each holding strength, the 5 sector starts keep their weight:
  `|ln F(512)| <= 4L x 2^-52 x 512`.
- **G-HEAVY.** At no turn, `F_b(1) = (1 - c w)^2 + t w^2 s^2` within `4L x 2^-52` at every mode, box and holding
  strength.
- **G-REPLAY.** The new binary through `epsv = (eps, 0, 0)` gives RANK-RATIO-1's nine box-21 tables, canonical digests of
  `rank_ratio1_runs/logs/canon1_L21.txt`: 9 of 9. EXACT.
- **G-FORM-PIN.** The extended form reproduces `six_spin/sixspin.txt` (`340bcadb..0bd0e`) and `six_spin/kept_branch.txt`
  (`87171158..863fb`) byte for byte on MIRROR-1's 5 tables. EXACT.
- **G-TURN.** Every request's 15 sub-step sizes equal its carrier's at its scale. 0 requests differ. EXACT.
- **G-PLACE** (line (ii) of the brief). On box 21 at `sigma = 1`, `lambda = 1`, the standing read, for `p = 1, 2`:
  - C1 with the turn on direction `p`, at place `p`, at the modes `m` with `m_p = 0`, `m_(p+1) = n_2`,
    `m_(p+2) = n_3`, against C1 at place 0 on the mirror mode `(0, n_2, n_3)`;
  - C2 at place `p`, mode `m`, against C2 at place 0 at the image mode.

  In each, the form's six rates agree within `16 L x 2^-52`, absolute, at every mode; the set of levels is the same.
- **G-BITS.** On each box, at `C1`, `sigma = 1`, `t = 1/2`, 96 requests (6 starts on the first 16 mirror modes) answered
  by the referee in kernel mode equal lane R's bit for bit, 96 of 96.
- **G-ONE.** At each of the 72 kernel cells, each of the five light starts is one rate at more than half of the box's
  mirror modes.
- **G-FORM.** At each of the 72 kernel cells, for each rank, the median of `g_i / G_(i)` over the modes where all five
  starts are one rate lies in `[0.875, 1.125]` (TURN-SPREAD-1's ruling 3 of 2026-12-14).
- **G-CONV.** Every form level at the 48 line cells and the 72 kernel cells has converged under amendment 1's rule.

## 5. Plants

Each plant is nonzero in the sector the plant acts on. A plant fails when its gate or line stays as it was with the
fault planted; none of the 14 is left so.

| plant | the fault | gate or line | the sector | it fails when |
|---|---|---|---|---|
| P-COUNT | the cone exclusion dropped | G-COUNT | the mode set | box 27 gives 108 (it must give 144) |
| P-ZERO | the read diluted (channel 2) at `1/2`, box 21 | G-ZERO | the read's reach | G-ZERO passes at every mode |
| P-HEAVY | `B_1`'s `F(1)` given as `b`'s | G-HEAVY | the heavy start | passes at 1 mode or more |
| P-REPLAY | `eps` doubled | G-REPLAY | the one-axis turn | 1 of 9 digests or more equal |
| P-FORM-PIN | the momentum count `2L + 1` | G-FORM-PIN | the form's sum | the output equals the record's |
| P-TURN | C2's turn on all three directions of every frame | G-TURN | the carrier | 1 request or more passes |
| P-PLACE | C1 at place 1 with the turn left on direction 0 | G-PLACE | the read's first direction | passes at more than half of the modes |
| P-BITS | the turn moved by `1e-9` | G-BITS | the turn's bits | 1 series of 96 or more equal, on any box |
| P-ONE | the first light start's series replaced by `exp(-G t^2 / 256)` | G-ONE | the start's rate | G-ONE passes for it at 1 cell or more |
| P-FORM | a plus for the minus in `cluster_form` at one kernel cell | G-FORM | the form's pole term | G-FORM passes at every cell |
| P-CONV | the convergence bar over `2^20` at one line cell | G-CONV | the root search | every mode still converges |
| P-BOX | box 33's value of every ratio times `phi^2` | every line | the box | a line not CROSSED fires other than BOX |
| P-HIT | every line's value set to `m_d / m_s` (reading A) and the box values to it | every `H` and `N` line | the sector bands | a line fires other than HIT naming down, reading A |
| P-CROSS | the labels of the levels at `sigma = 2` swapped pairwise at every mode | every line | the labels | a line fires other than CROSSED |

## 6. The lines (exactly one branch fires on each)

Twelve lines: the ratios `P`, `H`, `N` on carriers C1 and C2 at `lambda = 1` and `lambda* = 0.946455`, all at the
standing read and `sigma = 1`. The branches are taken in order; the first whose condition holds fires.

| branch | fires when | what it states |
|---|---|---|
| **NOT-READ** | a gate red; or a level at a line cell not finite or at or under `4L x 2^-52` | the line takes no read |
| **CROSSED** | the line's crossed modes exceed half of some box's modes | the levels the ratio names change identity as the turn halves or doubles: the ratio is not one object; the boxes and counts are printed |
| **BOX** | the ratio is not free of the box | the ratio depends on the box at the hand's size: the box's scale is owed (MOVING-READ-1's T5) before the ratio is set against a measured one |
| **HIT** (lines `H`, `N`) | the line's value lies within a factor `phi` of a measured ratio, reading A or B | the ratio stands on that sector's measured value; every sector and reading met is named |
| **FOUR** (lines `P`) | the line's value lies within a factor `phi` of `4` | the second pair is worn at 4 times the first at the hand's size |
| **ORDER** (lines `H`, `N`) | not HIT, and the value lies within a factor `10` of a measured ratio, reading A or B | the right size within a decade, the coefficient off; the nearest sector and its factor are named |
| **ONE-SCALE** | the value is at or over `0.5` | the two levels are one scale |
| **AWAY** | none of the above | the value and its nearest measured ratio, with the factor, are printed |

The edges: `phi` and `10` are factors on the measured values; `0.5` is a factor of 2 between the two levels. A value
falls in exactly one row because the rows are taken in order and AWAY takes the rest.

**Printed beside every line, deciding nothing:** the four box values; the exponents in the turn; the crossed counts;
the same ratios at the axis mean; the ratios at the three holding strengths (from the kernel cells' forms and the
kernel's own sorted rates); the kernel's fidelity at the standing read; the measured ratios at `M_Z`; the counts tried
(12 lines, 2 readings, 4 sectors).

## 7. What each outcome states, and what it owes

- **HIT on `N` or `H`.** At the hand's own size and the record's standing read, the one turn the hand gives puts a
  ratio of the six copies on a sector's measured value. Owes: the other sectors (the word's spin across sectors,
  Candidate B), the mixing (135), the threshold corrections (136).
- **FOUR on `P`.** `MirrorSpin.second_is_four_times_first` holds at the hand's size.
- **ORDER.** The size of the ratio is the walk's within a decade. Owes: the coefficient, from the read's own rate (44,
  38, 139, 130, 136; MOVING-READ-1's T5).
- **ONE-SCALE, AWAY.** The carrier, at this size and read, does not give that sector's ratio. Owes: the next carrier,
  staked.
- **CROSSED.** The named levels change identity across the turn's octave. Owes: a read by content at the hand's size
  alone.
- **BOX.** The 4 box values differ by more than `phi`. Owes: the box's scale before the ratio is set against a sector.
- No outcome moves a row of the fair table by itself. The lines go to the research lead with their numbers. A
  sector met is set beside the flavour-democracy programme's breakings (Harari, Haut and Weyers; Fritzsch and Xing),
  credited by name, and `PRIOR_ART.md` is read before any page calls it new.

misfits: M-SPINE-UNREAD, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BAR-FROM-THE-READ, M-VOLUME-SCALE, M-REGIME, M-BARE-CHARGE, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-FIRST-VIOLATION-ONLY, M-OPTIMUM-AS-VALUE, M-LOOP-BLIND, M-HOMOG

- **M-SPINE-UNREAD.** Section 0. The stake reads the six copies' ratios at the hand's size, which no theorem fixes.
  Hypotheses constructed: `Drive.AddsAngles` off whole hops, `Gamma != 0`, the form's regular part and poles,
  `u - v = c delta` (not assumed at the hand's size; line P reads it).
- **M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL.** Section 5.
- **M-BAR-FROM-THE-READ.** `phi` from G-FORM's band, `10` and `0.5` as decade and factor edges, the rounding bars from
  the block's arithmetic. None taken from a read.
- **M-OPTIMUM-AS-VALUE.** No size is swept to meet a sector. The size is the hand's and the read is the record's; the
  octave serves the exponent and the crossing.
- **M-VOLUME-SCALE.** The lattice's size enters through four boxes and the branch BOX.
- **M-REGIME.** Below.
- **M-BARE-CHARGE.** "Charged leptons" names a sector; no charge is read.
- **M-PROVENANCE-OVERREACH.** Each digest names what it digests.
- **M-DEVICE-CLASS.** No device step.
- **M-FIRST-VIOLATION-ONLY.** Every crossed mode and every box is counted.
- **M-LOOP-BLIND.** "One-loop" names HAND-6's price of light and the electron, from which `lambda*` is taken. No loop
  marginal is read here.
- **M-HOMOG.** "local" appears only in the scheduler's path, `~/.local/bin`. The carriers are uniform on the box: the
  turn is the same at every site, and no local or distant part of the box is read apart.

**The regime of every number read here.** V-C on branch C, turned by `sigma X_0(lambda)` as C1 (axis 0 every frame) or C2
(axis `f` in frame `f`). `X_0(1) = 0.021411882388725895` and `X_0(lambda*) = 0.02172344734`, HAND-5's level 4.
`sigma = 1/2, 1, 2`. The boxes of 15, 21, 27, 33 and their mirror modes. 512 beats, the read first and then the walk at
place 0, channel (a). The lines at the standing read `t_s = 3.8986e-3`, held to the walk at `t = 3/4, 1/2, 1/4`. The
form's levels are computed; the kernel's rates are taken over beats 64 to 512. Measured: Standard Model running to
`1e16` GeV, and the record's neutrino point.
