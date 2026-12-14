# TURN-SPREAD-1: the turn on all three axes at the hand's three sizes, and whether their spread gives a second light scale

**DRAFT 2026-12-14, for one adversarial review; not frozen.** Campaign 131, with 44 beside it. Branch
`unify/turn-spread1`, made from `origin/main` at `64fcbe88`. The instrument is RANK-RATIO-1's, on
`unify/rank-ratio1-run` at `dd8c9fb6` (section 3); the instrument branch starts from that commit, as CROSS-RATE-1's did.
No code for this stake exists. Nothing has been built or run for it on the kernel. Records will be
`conformance/unify/turn_spread1_runs/`.

## Seen when this was written

**The record, each number counting zero.**

- BREAK-RANK-ONE-3 (`BREAK_RANK_ONE3_RESULTS.md`): one turn along direction 1, box of 12, branch Z, the form without
  spin: the five light copies within `0.791` of one another (`rho` median `0.7909`), second order in the turn
  (`p = 1.9762`), one over the read (`q = -1.0820`). One turn gives one light scale.
- MIRROR-1 and the six-spin form (`MIRROR1_RESULTS.md`, `SIX_SPIN_FORM.md`): on branch C, the same one-axis turn on the
  mirror modes gives two laws. The odd pair goes as the read times the turn squared; the even three go as the turn to
  the fourth over the read. Box 21, turn `1/1024`, strength `1/2`: light medians `1.5e-8, 1.4e-7, 8.6e-7, 3.4e-6, 3.4e-6`,
  heavy `8.2e-2`.
- RANK-RATIO-1 (`RANK_RATIO1_RESULTS.md`): every line R-NOT-READ; the light levels cross as the strength and the turn
  vary, at 7, 5 and 5 of 9 cells on the boxes of 15, 21 and 27. The spin vectors' angle is `eps L` only on the box of 21.
- HAND-5 (`HAND5_ELECTRON_RESULTS.md`, `HAND5_AMEND3.md`, `hand5_runs/ELECTRON_staked_lam1.txt`): the hand's size on
  the three axes at `lambda = 1`, level 4: `X = (0.021411882388726, 0.020993026489482, 0.021704879734873)`, mean
  `0.021369929537694`. Relative to the mean, `a_j = X_j / mean - 1 = (+1.963172e-3, -1.763707e-2, +1.567390e-2)`,
  spread `3.3311e-2`. At `lambda = 0` the three agree within `5.72e-9`. The read's place in the beat moved one frame
  turns the three values one place (`hand5_runs/ELECTRON_addendum1_cyc.txt`: `g2_(j+1)(l) = g1_j(T l)` to `1.6e-13`).

**The drafter's arithmetic, counting zero.** A Node copy of `six_spin/sixspin_box.mjs`'s form with one size of turn per
axis, evaluated from the walk's quaternions alone on the 108 mirror modes of the box of 21, tokens `54 b mod 42`, with
no kernel. `r` is the smallest of the five light levels' rates over the median of the other four, its median over the
modes.

- **The form reproduces the record at the record's own point** (one axis, `1/1024`, strength `1/2`): light medians
  `1.526e-8, 1.398e-7, 8.448e-7, 3.388e-6, 3.470e-6`, heavy `9.833e-2`; `r = 1.137e-2`.
- **Off the staked strengths, at strength `3/8`:**

  | turn on the axes | `r` | the five light medians | heavy |
  |---|---|---|---|
  | one axis, `1/1024` | `2.26e-2` | `2.0e-8` to `2.6e-6` | `6.70e-2` |
  | three axes, `1.526e-5`, no spread (`s = 0`) | `0.82322` | `2.539e-6` to `3.234e-6` | `6.70e-2` |
  | three axes, `1.526e-5`, the spread (`s = 1`) | `0.82322` | `2.551e-6` to `3.255e-6` | `6.70e-2` |
  | three axes, `6.104e-5`, `s = 0` | `0.81860` | `4.054e-5` to `5.182e-5` | `6.68e-2` |
  | three axes, `6.104e-5`, `s = 1` | `0.81860` | `4.057e-5` to `5.216e-5` | `6.68e-2` |
  | the spread alone, `6.104e-5 x a_j` | `0.82349` | `2.899e-6` to `3.698e-6` | `6.70e-2` |
  | three axes, `1/1024`, `s = 0, 1/4, 1/2, 1` | `0.61485, 0.61443, 0.61490, 0.61584` | `6.9e-3` to `1.4e-2` | `1.56e-2` |

- So, in that arithmetic: the turn on three axes gives the five light levels one scale, second order in the turn (the
  rates grow 16 times when the turn grows 4 times); the spread moves `r` by less than `1e-4` of itself at the turns
  staked below; the one-axis turn's two laws are gone. At `1/1024` on three axes the light rates reach the heavy
  rate's size, out of the regime of six copies under one read.
- **The forecast from it, counting zero:** ONE-SCALE, with the exponent `n` inside its zero cell.

## 0. The spine and the record, read first

witness: `CIRISHolon.ForcedThree.kick_proportional_is_turn`
witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`
witness: `CIRISHolon.StraightLine.frame_turn`
witness: `CIRISHolon.Locks.rate_rank_one`
witness: `CIRISHolon.SixCopies.six_is_three_and_two`
witness: `CIRISHolon.SixSpin.cluster_form`
witness: `CIRISHolon.DriveProgram.driven_frame_scaled_mode`

- **The turn is the hand's** (`ForcedThree.kick_proportional_is_turn`): a contact whose kick on axis `j` is
  proportional to the thing's own mode, `(m_j - 1) k_j`, is the walk driven at `m_j` on that axis, exactly; with
  `DriveProgram.driven_frame_scaled_mode`, the frame at mode `m_j k_j`. The theorem takes one whole hop per axis and
  lets the three differ. Its hypothesis `Drive.AddsAngles` is the walk's; the run constructs the case off whole hops,
  `m_j = 3 (1 + eps_j)`, by sub-step sizes, as BREAK-RANK-ONE-3 did on one axis. HAND-5 read the hand's size on the
  three axes and found three values, so a turn by the hand is a turn of three sizes. This stake reads what three sizes
  do to the light copies. It reads no size of the hand.
- **The axes on the beat** (`StraightLine.step2_three_frames_one_beat`, `frame_turn`): turning the axes one place
  carries each frame to the next and the beat to itself with its first frame moved to the end. So the beat started at
  frame `p` is the beat started at frame 0 with its axes turned `p` places. Gate G-PLACE holds the instrument to this
  with the three sizes turned with the axes; the lines read place 0.
- **Rank one** (`Locks.rate_rank_one`): on the read's class the rate matrix on the three copies has rank exactly one
  for every `Gamma != 0`. The hypothesis `Gamma != 0` is the case read: the read is on at every strength.
- **The keystone's B2** (`KEYSTONE1_STAKE.md`, the table of breakings): the screw `L` turns the axes and steps one
  frame; it keeps both the copy and the class. A turn of the axes alone breaks nothing. What this stake turns is the
  size of the hop on each axis, which no map of B2 keeps.
- **Six copies, 5 light and 1 heavy** (`SixCopies.six_is_three_and_two`) and **one form** (`SixSpin.cluster_form`): the levels of the kept
  map next to the six copies are the levels of `H = (1 - c G) diag(z_c)`. Its hypotheses, an invertible regular part
  and the six poles, are constructed mode by mode by the form's script from the walk's quaternions. The object read is
  the closed group of six copies: five light levels and one heavy, never a lone copy.

## 1. The question

The hand turns the walk on all three axes, by three sizes `X_0, X_1, X_2` that differ by `3.3 %`. A turn on one axis
gives the five light copies one scale (BREAK-RANK-ONE-3) or two laws on the mirror modes (MIRROR-1). On three axes at
sizes `eps (1 + s a_j)`, as the spread `s` goes from 0 to 1: does one light level fall away from the other four, as a
power of the spread?

## 2. Definitions, fixed before any run

- **Carrier `T(eps_0, eps_1, eps_2)`.** V-C (`U(3k)`: beat P with every sub-step three times larger, start 0) with every
  sub-step along axis `j` at its size times `1 + eps_j`, `j = 0, 1, 2`. Branch C, the centred branch: the block built on
  the base mode moved back 3 copies, copies `-3 .. 2` (RANK-RATIO-1's). At `(eps, 0, 0)` it is RANK-RATIO-1's carrier.
- **The spread.** `a = (+1.963172e-3, -1.763707e-2, +1.567390e-2)`, HAND-5's level-4 values over their mean, less 1,
  each the IEEE double of `X_j / mean - 1` as the host computes it from the three printed `X_j`. Sum `0` to rounding.
- **The four spreads.** `s = 1, 1/2, 1/4, 0`. `eps_j = eps (1 + s a_j)`. `s = 0` is the turn alike on the three axes.
- **Boxes.** `L = 15, 21, 27`, with RANK-RATIO-1's mirror modes: `72, 108, 108` (its G-COUNT rule, section 2 there).
- **Turns.** Three rungs at fixed `eps L`: `eps_r(L) = 21 x 2^(r - 16) / L`, `r = 0, 1, 2`, the IEEE double of that
  quotient. On 21: `1.525879e-5, 3.051758e-5, 6.103516e-5`; on 15: `2.136230e-5, 4.272461e-5, 8.544922e-5`; on 27:
  `1.186795e-5, 2.373589e-5, 4.747179e-5`. `eps L = 3.2043e-4, 6.4087e-4, 1.2817e-3` on every box. The rungs are the
  regime of six copies under one read: the drafter's arithmetic puts the top rung's light rates under `1e-3` of the
  heavy rate, and the turn `1/1024` on three axes, four octaves over the top rung on 21, at the heavy rate's size.
- **The read.** Channel (a), C1, spin axis `(1,1,1)/sqrt 3`, the read first and then the walk, one read a beat on V-C's
  plane, tokens `54 b mod 2L` (`24 b mod 30`, `12 b mod 42`, `0` on 15, 21, 27), 512 beats. Strengths
  `t = 3/4, 1/2, 1/4`, `c = 1 - sqrt(1 - t)`. `Gamma_b(t, L) = -ln[(1 - 3 c / L)^2 + 3 t / L^2]`, RANK-RATIO-1's closed
  form, held by G-HEAVY.
- **Places.** The read at place `p = 0, 1, 2`: the beat started at frame `p`. Lines read place 0. Places 1 and 2 enter
  gate G-PLACE.
- **Cells.** 3 boxes by 3 strengths by 3 rungs by 4 spreads: 108 cells. The 81 with `s > 0` are the line's cells.
- **The form's levels.** At each mode and cell, `six_spin/sixspin_box.mjs`'s form, extended to one size of turn per axis
  and to a place `p`, gives six rates `-2 ln |z|`: the heavy level (the largest) and the five light levels
  `g_1 <= g_2 <= .. <= g_5`. This is computed, from the walk's quaternions and the read's strength alone.
- **`r`.** At a mode, `r = g_1 / median(g_2, g_3, g_4, g_5)`. `r(cell)` is its median over the box's mirror modes.
- **The kernel's rates.** Lane R answers the fidelity of `b` and of the walk's own five light starts (`br3ref mirror`
  with `own=1`, BREAK-RANK-ONE-3's `e_1 .. e_5`). A start's rate is minus the least-squares slope of `ln F` over beats
  64 to 512. One rate: the slopes over beats 64 to 288 and 288 to 512 differ by at most `0.125` of the larger, and the
  rate exceeds `4L x 2^-52`.
- **The width `r` is held to.** G-FORM holds each of the form's light levels to the walk's rate within `0.125`. `r`
  carries two levels, `g_1` and one of the others (or the mean of two), so a cell's `r` is held to
  `phi = 1.125^2 = 1.265625`, `ln phi = 0.235566`.
- **The exponent `n`.** At each box, strength and rung, the least-squares slope of `ln r(cell)` against `ln s` over
  `s = 1/4, 1/2, 1`. The points are spaced `ln 2`, the weights are `(-1, 0, 1) / (2 ln 2)`, so an error of `ln phi` in
  each `ln r` moves `n` by at most `delta_n = ln phi / ln 2 = 0.339850`. `n` inside `(-0.339850, 0.339850)` is an
  exponent of zero. `n_med` is the median of `n` over the 27 box-strength-rung groups; the count of groups in each cell
  of the line's table is printed.
- **The spread's own move.** `Delta = ln r(s = 1) - ln r(s = 0)` at each box, strength and rung, against `ln phi`.
  Printed beside; it decides no line.
- **The cells of `r`.** Three bands, bounded at `0.1` and `0.5`: under `0.1`, from `0.1` to `0.5`, over `0.5`.
- **The rounding bar for a level difference:** `16 L x 2^-52` (`7.46e-14` at `L = 21`), RANK-RATIO-1's G-EVEN bar.

## 3. Instrument and kernel tier

- **Kernel tier.** Lane R's certified kernel `kernel.wasm` `6e83934a..0481` and its runner `mr1_run.mjs` `ce93adce..a5be`
  (`break_rank_one1_run/tools/`), bound by digest as RANK-RATIO-1 bound them (`rank_ratio1_runs/logs/digests.txt`). The
  request language already carries any 15 sub-step sizes; no kernel change. The lines' fidelities are the kernel's
  WebAssembly answers, bit for bit with the referee in kernel mode under G-BITS. No device step: the card is held by
  another run, and lane R's device lane is held to the same bits by XR6.
- **The referee stage.** `br3ref mirror` (`engine/crates/holon-kernel-ref/examples/br3ref.rs`, `dd8c9fb6`), extended by
  one option, `epsv=<e0>,<e1>,<e2>` (the three sizes as IEEE bits), and `place=<p>`. With neither option it is the
  stage that wrote RANK-RATIO-1's tables; G-REPLAY holds it to them through the new path. The binary is built from the
  instrument commit and its digest printed before any request.
- **The form's script.** `six_spin/sixspin_box.mjs` (`cb7971e7..`), extended by the same two options under a new name,
  `six_spin/sixspin_axes.mjs`; with the sizes `(eps, 0, 0)` and place 0 it prints what `sixspin_box.mjs`
  prints (G-FORM-PIN). Its digest is printed and committed before any form job.
- **The host,** `turn_spread1_runs/tools/spread_host.mjs`, on RANK-RATIO-1's `ratio_host.mjs`: the cells, `r`, `n`,
  `Delta`, the gates, the plants, the line. **The driver** is a bash script on RANK-RATIO-1's `drive.sh`; a red gate
  stops it. No Python enters the repository.
- **The run.** Every referee, form, kernel and host job goes through the scheduler, one at a time:

  ```
  grace-sched run --owner holon --kind "c131 turn-spread1 <stage>" --peak 1.5 --priority low --wait 86400 -- nice -n 19 <command>
  ```

  with `CARGO_BUILD_JOBS=4 RUSTC_WRAPPER= CARGO_INCREMENTAL=0` and the worktree's own target directory for every build.
  CPU only. The read is made twice, in order, and the answer tables compared on their canonical digests.
- **The count of requests.** 108 cell jobs of 6 starts on each mirror mode: 36 on 15 (432 requests each), 36 on 21 and
  36 on 27 (648 each), `62,208` in all; 9 G-ZERO jobs; 9 G-REPLAY jobs on 21 (648 each); 3 G-BITS referee jobs of 96
  requests and 3 for its plant; one form job per cell. RANK-RATIO-1's measured cost per request is `0.038`, `0.091`,
  `0.131` s on 15, 21, 27.

## 4. Gates (a red gate means no line is read)

- **G-COUNT.** `br3ref mirror` selects `72, 108, 108` mirror modes on 15, 21, 27. EXACT.
- **G-ZERO.** At `eps_j = 0`, on each box at each of the 3 strengths, the 5 sector starts `B_1 .. B_5` keep their
  weight at every mirror mode: `|ln F(512)| <= 4L x 2^-52 x 512` (`9.55e-12` at `L = 21`).
- **G-HEAVY.** At `eps_j = 0`, the kernel's `F_b(1)` equals `(1 - c w)^2 + t w^2 s^2` at every mode, box and strength
  within `4L x 2^-52`, with `w L / 3` and `3 s^2` printed (RANK-RATIO-1's gate).
- **G-REPLAY.** Through the new path, `epsv = (eps, 0, 0)` at place 0 on the box of 21 at RANK-RATIO-1's nine cells
  (`eps = 2^j / 1024`, `j = 0, 1, 2`, strengths `3/4, 1/2, 1/4`) gives answer tables whose canonical form (rows sorted
  bytewise, `LC_ALL=C sort`) has the digests of `rank_ratio1_runs/logs/canon1_L21.txt`: 9 of 9. EXACT. This is the
  keystone's walk turned on one axis, read again by the three-axis path.
- **G-FORM-PIN.** `sixspin_axes.mjs` with `(eps, 0, 0)` at place 0, `L = 21`, token step `54`, on MIRROR-1's tables
  with the invocations that wrote them, reproduces `six_spin/sixspin.txt`
  (`340bcadb8ea19407f75d89427556d2e1faef1e9e963b1729698d1d973410bd0e`) and `six_spin/kept_branch.txt`
  (`8717115821df8a175eb9d11347489aae7f214a4a3d40d12d28de3330077863fb`) byte for byte, as RANK-RATIO-1's G-FORM-PIN held
  `sixspin_box.mjs` to them. EXACT.
- **G-TURN.** Every request's 15 sub-step sizes equal `T(eps_0, eps_1, eps_2)`'s, rebuilt by the host from `eps_r(L)`,
  `s` and `a`; its base is branch C's; its plane is V-C's. 0 requests may differ. EXACT.
- **G-PLACE.** On the referee, at every mirror mode `k`, every box, rung and spread with `s > 0`, and `p = 1, 2`: the six
  levels of the beat started at frame `p` with sizes `(eps_0, eps_1, eps_2)` equal the six levels at place 0 at the
  mode `pi^p k` with the sizes turned `p` places, `pi` the axis turn of `StraightLine.frame_turn`, within
  `16 L x 2^-52`; the six spin vectors equal place 0's carried by `pi^p`, within the same bar. A red G-PLACE convicts
  the instrument: no line is read, and the stage is fixed before any rerun.
- **G-BITS.** On each box, at the cell `r = 1`, `t = 1/2`, `s = 1`, the referee in kernel mode answers 96 requests (the
  6 starts on the first 16 mirror modes); 96 of 96 series equal lane R's bit for bit.
- **G-ONE.** At every one of the 81 line cells, each of the five light starts is one rate at more than half of the
  box's mirror modes.
- **G-FORM.** At every one of the 81 line cells, for each light start, the median over the modes where it is one rate of (the form's
  nearest light level) over (the kernel's rate) lies in `[0.875, 1.125]`. The bar is the one-rate condition's width,
  RANK-RATIO-1's G-FORM ruling.
- **G-SAME.** For each of `g_1 .. g_5`, its order in the turn, the median over the modes of the least-squares slope of
  `ln g_i` against `ln eps_r` over the three rungs at `t = 1/2`, `s = 1`, lies in the same cell on the three boxes, the
  cells bounded by the half-integers.

## 5. Plants

Each plant is nonzero in the sector the plant acts on, and is read as its gate or line is read. A plant fails when its
gate or line stays as it was with the fault planted; 0 of the 12 may be left so.

| plant | the fault | gate or line | the sector | it fails when |
|---|---|---|---|---|
| P-COUNT | the cone exclusion dropped (`nocone=1`) | G-COUNT | the mode set | box 27 gives 108 (it must give 144) |
| P-ZERO | the read diluted (channel 2) at `1/2`, box 21 | G-ZERO | the read's reach | G-ZERO passes at every mode |
| P-HEAVY | `B_1`'s `F(1)` given as `b`'s | G-HEAVY | the heavy start | G-HEAVY passes at 1 mode or more |
| P-REPLAY | `eps` doubled in the new path | G-REPLAY | the one-axis turn | 1 of the 9 digests or more equal |
| P-FORM-PIN | the form with the block's momentum count `2L + 1` | G-FORM-PIN | the form's sum over momenta | the output equals the record's |
| P-TURN | the spread applied one axis over (`a_(j+1)` on axis `j`) | G-TURN | the spread | 1 request with `s > 0` or more passes |
| P-PLACE | the read at place 1 with the sizes not turned (`(eps_0, eps_1, eps_2)` against place 0's at `pi k` with the same sizes) | G-PLACE | the spread across the axes | G-PLACE passes at more than half of the modes, box 21, top rung, `s = 1` |
| P-BITS | the referee's three sizes each moved by `1e-9` | G-BITS | the turn's bits | 1 series of 96 or more equal, on any box |
| P-ONE | the first light start's series replaced by `b`'s at every cell | G-ONE | the start the rate is read from | G-ONE passes for it at 1 cell or more |
| P-FORM | the form with a plus for the minus in `cluster_form` (the false form `SixSpin.lean` refuses) | G-FORM | the form's pole term | G-FORM passes at every cell |
| P-SAME | `g_1` on box 27 multiplied by `eps_r / eps_0` before G-SAME's slope | G-SAME | the light level's order | G-SAME passes for `g_1` |
| P-N (a check of the host) | each `r(cell)` times `s^D`, `D = (2 delta_n + 1) sgn(n~)`, `n~` the unplanted `n_med`, `sgn(0) = +1` | the line | the exponent | the planted `n_med` differs from `n~ + D` by more than `1e-12` |

## 6. The line (exactly one branch fires)

One line, TS, read over the 81 line cells. The branches are taken in order; the first whose condition holds fires.

| branch | fires when | what it states |
|---|---|---|
| **NOT-READ** | a gate red; or a form level at a line cell not finite, or at or under `4L x 2^-52`, the cell and mode named | the line takes no read; the gate or cell is printed |
| **R-NOT-READ** | at some box, rung and spread, `r(cell)` lies in different bands at two of the three strengths | the light levels cross with the read: `r` is the read's, not the turn's; the cells are printed |
| **TWO-SCALE** | `r < 0.1` at all 81 line cells, and `1.5 < n_med < 2.5` | the spread gives a second light scale, second order in the spread: one light level falls away from the other four as the spread squared |
| **FIRST** | `r < 0.1` at all 81 line cells, and `0.5 < n_med < 1.5` | the spread gives a second light scale at first order in the spread |
| **ONE-SCALE** | `r > 0.5` at all 81 line cells | the turn on three axes gives the five light levels one scale, at every spread read |
| **BETWEEN** | none of the above | the cells in each band and the groups in each cell of `n` are counted, and an amendment names what fired |

Every outcome falls in exactly one row: the conditions are taken in order, and BETWEEN takes what the others leave,
among them `r` between `0.1` and `0.5`, `r < 0.1` with `n_med` at or outside the windows `(0.5, 1.5)` and
`(1.5, 2.5)`, and the bands mixed across boxes or rungs.

**Printed beside, deciding nothing:**

- `n_med`, the count of the 27 groups with `n` in its zero cell, in `(0.5, 1.5)`, in `(1.5, 2.5)` and elsewhere; `Delta`
  at the 27 groups against `ln phi`.
- `r` at `s = 0`, the turn alike on the three axes, at its 27 cells; and `r` on RANK-RATIO-1's one-axis cells from
  G-REPLAY.
- The kernel's own `r`, from the five light starts' rates sorted, at every cell where all five are one rate.
- **The hand's view.** The sizes `eps_j = X_j`, HAND-5's three values themselves, on the three boxes at strength
  `1/2`, place 0: `r`, the five light levels and the heavy level of the form. This view stands outside the regime of
  the rungs (the drafter's arithmetic puts the light rates at the heavy rate's size already at `1/1024`).
- **The measured light ratios, from the record.** `KEYSTONE1_STAKE.md`, line Q's inputs (Antusch, Hinze and Saad,
  arXiv:2510.01312v2, Table 2, Standard Model running to `1e16` GeV): `m_u / m_c = 1.9793e-3`, `m_d / m_s = 5.0388e-2`,
  `m_e / m_mu = 4.7467e-3`; at `M_Z` (its Eq. (4)) `1.9775e-3`, `5.0327e-2`, `4.7469e-3`. RANK-RATIO-1's primary point
  (the paper's Table 6, `2e16` GeV, tan beta 50, partners at 3 TeV, zero threshold corrections): `1.9787e-3`,
  `5.0000e-2`, `4.7448e-3`. The neutrinos, line Q's row at the record's `m_1 = 2.2404` meV: `m_1 / m_2 = 0.2498`.
  Under reading A (a rate as a mass) `r` is set beside these; under reading B (a rate as a squared coupling) beside
  their squares. `r` is the smallest light level over the median of four; a measured ratio is a first family over a
  second. The two are set side by side; no line reads one against the other.

**Forecast.** ONE-SCALE, with `n_med` inside `(-0.339850, 0.339850)`, from the drafter's arithmetic. It counts zero.

## 7. What each outcome states, and what it owes

- **TWO-SCALE.** The hand's spread across the axes gives the first family its own scale, as the spread squared. Owes:
  the ratio set against each sector with the hand's own size (44), the mixing (135).
- **FIRST.** The same at first order in the spread. Owes as TWO-SCALE.
- **ONE-SCALE.** A turn of the walk on three axes, at the hand's spread or none, gives the five light copies one scale.
  The second light scale is not the spread's at this order. Owes: the second scale from what the record names next (the
  word's spin across sectors, Candidate B; the mirror's two laws on one axis, MIRROR-1), each staked as its own run.
- **BETWEEN.** The counts in the 3 bands and the 4 cells of `n`, to an amendment.
- **R-NOT-READ.** The light levels cross with the read; `r` waits on the read's own rate (campaigns 44, 38, 139, 130,
  136; MOVING-READ-1's T5).
- **NOT-READ.** The gate or cell that stopped it, with its numbers.
- No outcome moves a row of the fair table by itself. The line goes to the research lead with its numbers. A light
  scale named by any branch is set beside the flavour-democracy programme's breakings (Harari, Haut and Weyers;
  Fritzsch and Xing), credited by name, and `PRIOR_ART.md` is read before any page calls it new.

misfits: M-SPINE-UNREAD, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BAR-FROM-THE-READ, M-VOLUME-SCALE, M-REGIME, M-BARE-CHARGE, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-FIRST-VIOLATION-ONLY

- **M-SPINE-UNREAD.** Section 0 and the witness lines. The spine proves that a mode-proportional kick is a turn, that the
  beat turned one place is the beat, rank one on the read's class, the six sectors and the six-copy form; the stake
  reads none of these. It reads how the five light levels of the closed group of six spread under three sizes of turn,
  which no theorem fixes. Hypotheses constructed: `Drive.AddsAngles` off whole hops by sub-step sizes; `Gamma != 0`;
  the form's regular part and poles, mode by mode.
- **M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL.** Section 5: each of 12 plants names its gate or line, its
  sector, and the outcome that counts as it failing, with a number.
- **M-BAR-FROM-THE-READ.** No bar is taken from a read of this stake: `phi` and `delta_n` from G-FORM's ruled width; the
  bands of `r` and the windows of `n` on cell edges; the rounding bars from the block's arithmetic.
- **M-VOLUME-SCALE.** The lattice's size enters through three boxes at fixed `eps L`; no single box is the answer.
- **M-REGIME.** Stated below.
- **M-BARE-CHARGE.** "Charged leptons" names a sector; no charge is read.
- **M-PROVENANCE-OVERREACH.** Each digest names what it digests: the kernel, the runner, the referee build, the form
  script, the canonical tables.
- **M-DEVICE-CLASS.** No device step; the lines are on the kernel's WebAssembly, bit for bit with the referee.
- **M-FIRST-VIOLATION-ONLY.** Every cell and group that misses a band or window is counted, not the first.

**The regime of every number read here.** V-C turned on axis `j` by `eps_r(L) (1 + s a_j)`, `eps_r(L) L = 21 x 2^(r - 16)`,
`r = 0, 1, 2`, `s = 1, 1/2, 1/4, 0`, `a` HAND-5's level-4 spread at `lambda = 1`; branch C (copies `-3 .. 2`); the boxes
of 15, 21, 27 and their 72, 108, 108 mirror modes; 512 beats, the read first and then the walk at place 0 (places 1
and 2 in G-PLACE), channel (a), strengths `3/4, 1/2, 1/4`, token tracks `24 b mod 30`, `12 b mod 42`, `0`; the form's
levels computed, the kernel's light rates over beats 64 to 512.
