# RANK-RATIO-1: the second light scale on the centred branch, read as the ratio the turn's size drops out of

Draft of 2026-12-13, for its one adversarial review. Campaign 131, with 135 and 118 beside it. Branch
`unify/rank-ratio1`, made from `origin/main` at `14dc34aa`. Main carries lane R's certified kernel and its runner, and the
referee stage is on `kernel/s1x-br3` at `800db5c0` (section 3). No code for this stake exists. Nothing has been built or
run for it. Records will be `conformance/unify/rank_ratio1_runs/`.

## Seen when this was written

**The survey, word for word as the lead's brief asks.** `conformance/kernel_spike/SURVEY_RANK_ONE.md` (worktree
`wt-spike`), section 5, its table of `R` at strength `1/2` on the box of 21 (`Gamma_b = 8.178687e-2`), computed from
`MIRROR1_RESULTS.md`'s medians after MIRROR-1 was read. Every printed value counts zero.

| pairing (first / second) | turn `1/1024` | `1/512` | `1/256` |
|---|---|---|---|
| `e_3 / o_2` | `106.3` | `94.5` | `90.5` |
| `e_3 / o_1` | `1703` | `1521` | `1473` |
| `e_2 / o_2` | `972` | `794` | `736` |
| `e_2 / o_1` | `15570` | `12770` | `11980` |

- **The exponents beside it**, from `MIRROR1_RESULTS.md`:
  - the odd pair: `p = 1.998` and `1.997` in the turn, `q = 1.093` and `1.094` in the read;
  - `e_2` and `e_3`: `p = 3.837` and `3.906` in the turn, `q = -0.929` and `-0.999` in the read;
  - the edge start `e_1`: `p = 2.629`.
- The survey's words on these: "`R` moves by `15 %` over a factor 4 in the turn, as the exponents `p = 3.906` against
  `2 x 1.998` give, and by `q` it goes as about `Gamma^-2.2`, so it is set by the read's rate and the box, not by the
  turn."
- **The measured `R` the survey printed:** `0.606` (up), `2.358` (down) and `0.0806` (charged leptons). These come
  from `KEYSTONE1_STAKE.md`, line Q, the ratios at `1e16` GeV (Antusch, Hinze and Saad, arXiv:2510.01312v2, Table 2,
  Standard Model running, PDG 2024 inputs). Section 2 recomputes them from the same table's Yukawa couplings
  (`0.6080`, `2.3670`, `0.080629`). The survey's figures are the line-Q ratio table's rounded entries.

**Seen in drafting, also counting zero.**

- **MIRROR-1's pass off the staked point** (`mirror1_run/OFF_POINT.md`): the box of 15, 72 mirror modes, turns `0.0015`,
  `0.003`, `0.006`, `Gamma_b = 1.984509e-1, 1.132350e-1, 5.080766e-2` at strengths `3/4, 1/2, 1/4`, and each start's
  median rate at its 5 runs.
- **The drafter's arithmetic on those medians** at strength `1/2`, with `Gamma_b = 1.132350e-1`:

  | pairing | turn `0.0015` | `0.003` | `0.006` |
  |---|---|---|---|
  | `e_3 / o_2` | `2.670e4` | `1.261e4` | `8729` |
  | `e_3 / o_1` | `4.264e5` | `2.003e5` | `1.370e5` |
  | `e_2 / o_2` | `8658` | `8138` | `7531` |
  | `e_2 / o_1` | `1.382e5` | `1.292e5` | `1.182e5` |

  - On the box of 15, `e_3`'s order in the turn is `3.499` (`OFF_POINT.md`), so the `e_3` pairings move with the turn
    there: `e_3 / o_2` falls by a factor `3.06` over a factor 4.
  - The even starts are labelled by eigenvalue order at each box, so `e_3` on the box of 15 and `e_3` on the box of 21
    are both "the third even start", and their sameness as one copy is not read.
- **From box 15 to box 21 at strength `1/2`**, turn medians against turn medians, the slope of `ln R` against `ln L` is
  `-14.5` (`e_3 / o_2`), `-14.5` (`e_3 / o_1`), `-6.9` (`e_2 / o_2`) and `-6.9` (`e_2 / o_1`). The two boxes' turns
  differ.
- **Carried to 27 by the same slope**, as arithmetic only, these give `2.4`, `40`, `141` and `2260`.
- `Gamma_b(1/2)` on the box of 15 over the box of 21 is `1.3845`, against `21/15 = 1.4`.
- **The mirror-mode counts:** 72 on the box of 15, 108 on the box of 21, 0 on the boxes of 9 and 18
  (`MIRROR1_STAKE.md`, `mirror1_prefreeze/REVIEW.md`, item 5). The review's count on the box of 27 is "108 of 108 on
  `L = 27`" (`REVIEW.md`, verdict).
- MIRROR-1's logs (`mirror1_run/logs/`), for the processor cost of section 8.

**What these make the forecast** (section 6): R-SCALES on lines E2O2, E2O1 and E3O1, and R-BAND (down) on line E3O2.
The forecast rests on a slope taken between two boxes at different turns. On the box of 15 the even starts' orders
differ from the box of 21's.

## 0. The spine and the record, read first

witness: `CIRISHolon.StraightLine.step6_sixteen`
witness: `CIRISHolon.Locks.rate_rank_one`
witness: `CIRISHolon.SixCopies.six_is_three_and_two`
witness: `CIRISHolon.MirrorFamilies.odd_is_class_difference`
witness: `CIRISHolon.MirrorSpin.second_is_four_times_first`
witness: `CIRISHolon.MirrorKeeps.reach_splits`
witness: `CIRISHolon.SixSpin.cluster_form`

- **Step 6 of the straight line** (`StraightLine.step6_sixteen`): five signs and one parity give sixteen words, one
  generation. The keystone puts three identical copies of every word on the walk read at its own steps, and one read
  gives one of them a mass (`STEELMAN.md`, floor 7). This stake reads the masses the two other families take when the
  walk is turned.
- **Rank one.** `Locks.rate_rank_one`: on the read's class the rate matrix on the three copies has rank exactly one for
  every `Gamma != 0`. Its one nonzero rate is `Gamma`, on the class vector (`rate_class_vector`). The hypothesis
  `Gamma != 0` is the case this stake reads: the read is on at every strength. At turn zero the two light families are
  massless. The stake reads what a turn gives them, not what the theorem proves.
- **The six copies.** `SixCopies.six_is_three_and_two`: six sectors are three classes by two parities. The block's diagonal
  holds six copies, and the read wears one sector (`unread_half_untouched`).
- **The mirror's families.** `MirrorFamilies.odd_is_class_difference` and `even_is_class_sum`:
  - the odd pair is the difference of the two light families, once at each parity;
  - the even vectors are their sum, together with the heavy class.

  So `o_1, o_2` and `e_1, e_2, e_3` are the objects the spine names. The stake reads them and no lone copy.
- **The two laws.**
  - `MirrorKeeps.reach_splits`: the mirror-even part of a breaking reaches the read only from mirror-even vectors, and
    the odd part only from mirror-odd ones.
  - `MirrorSpin.second_is_four_times_first`: when copy `c`'s spin vectors stand `c` times one difference apart, the
    second pair is worn at `4` times the first. Its hypothesis, `u - v = c delta`, holds at first order in the turn.
    The stake constructs it only at the turns `1/1024` to `1/256`, where `MIRROR1_RESULTS.md` read `4.003` to `4.034`.
- **One form.** `SixSpin.cluster_form`: next to the six copies, the kept map's levels are the levels of
  `H = (1 - c G) diag(z_c)`, a 6 by 6 form built from the six levels and `G`, the plane's read of the six spin vectors.
  - Its hypotheses are a regular part `A` that can be inverted and the poles `D` of the six levels.
  - The form's arithmetic constructs both, mode by mode, from the walk's quaternions (`six_spin/sixspin.mjs`,
    `SIX_SPIN_FORM.md`).
  - Gate G-FORM holds the kernel's rates to it.
- **The three sizes** (`SIX_SPIN_FORM.md`, "The sizes of the two laws"):
  - the heavy copy at the read's own rate;
  - the odd pair at the read times the turn squared;
  - the even three at the turn to the fourth over the read.
- **Why `R`.** Call the heavy rate `G_b`, the odd start's `G_o` and the even start's `G_e`. With `m_3 : m_2 : m_1 =
  G_b : G_o : G_e`, the ratio is

  ```
  R = (m_1 / m_3) / (m_2 / m_3)^2 = G_e G_b / G_o^2
  ```

  It goes as `eps^4 / eps^4 = eps^0` at leading order. The turn's size drops out. The size is the hand's debt
  (campaigns 44, 133) and is not read here.
- **A rate as a mass.** The lines take a rate as a mass: relation R-ONE of MOVING-READ-1 ("a read's rate is a Dirac
  mass"), as `BREAK_RANK_ONE3_RESULTS.md` printed "the largest light rate over `Gamma_b` equals a measured second mass
  over third".
  - `ThirdShare.third_coupling` reads a rate as a squared coupling. Under that reading `m` goes as `G^(1/2)`, and the
    ratio is `R^(1/2)`.
  - `R^(1/2)` is printed beside every `R`. It decides no line.

## 1. The question

On the centred branch, does one turn and one read give the two light families of a sector, as `R` measures them? If
not, is `R` set by the box (the read's absolute rate) or by a box-free value away from every sector? Read for each of the
four pairings of an even start as the first family and an odd start as the second: `e_3 / o_2`, `e_3 / o_1`,
`e_2 / o_2` and `e_2 / o_1`. Which pairing is the world's is the research lead's to rule. The stake rules none and reads
all four side by side.

## 2. Definitions, fixed before any run

- **Carrier.** V-C (`U(3k)`: beat P with every sub-step three times larger, start 0) with every sub-step along direction
  1 at its size times `1 + eps`.
  - Branch C, the centred branch: the block built on the base mode moved back 3 copies, copies `j = -3 .. 2` from the
    base.
  - This is MIRROR-1's branch C. `TURN_BRANCH.md` derives it as the branch that keeps the walk's half-turns of space.
- **Boxes.** `L = 15`, `21`, `27` (`f = 1/(2L)`): the three boxes on the record with mirror modes. The boxes of 9 and
  18 have 0. The boxes of 24, 30 and 33 are read by no record, and their counts are printed beside by G-COUNT.
- **Mirror modes.** On each box, the base modes `(0, n_2, n_3)` that `br3ref mirror` selects: exactly one of `3 n_2 / L`
  and `3 n_3 / L` a whole number, every one off V-C's cone. Their counts are 72, 108 and 108.
- **The read.** Channel (a), C1, spin axis `(1,1,1)/sqrt 3`, place 0, the read first and then the walk.
  - One read a beat on V-C's plane, tokens `54 b mod 2L`, for 512 beats.
  - Strengths `s = 3/4, 1/2, 1/4`.
- **Cells.** On each box, the 9 cells of 3 turns by 3 strengths: `eps = 1/1024, 1/512, 1/256` at each of the 3
  strengths.
  - That makes 27 cells in all.
  - On the box of 21, 5 of the 9 cells are MIRROR-1's runs C0, C1, C2, C34 and C14. They are read again (G-REPLAY).
- **Starts.** `b = B_0`, `o_1`, `o_2`, `e_1`, `e_2`, `e_3`, built as `MIRROR1_STAKE.md` section 2 builds them on branch
  C. The even three are labelled by eigenvalue order, the largest first.
- **Rates.** `G` of a start at a mode and cell is minus the least-squares slope of `ln F(t)` over beats 64 to 512
  (`rate_fit`).
- **One rate.** The rates over beats 64 to 288 and 288 to 512 differ by at most `0.125` of the larger, and `G` is over
  `n eps_64`, with `n = 4L` (`1.87e-14` at `L = 21`).
- **A mode enters a cell for a pairing** when `b` and the pairing's two starts are each one rate in that cell and in
  the other two turns at the same box and strength.
- **`R` at a mode:** `G_e G_b / G_o^2`, the three rates read from the same run.
  - `R(L, s, eps)` is the median over the entering modes.
  - `R(L, s)` is the median of `R(L, s, eps)` over the 3 turns.
- **The read's own width.** Each of the three rates is held to `0.125` by the one-rate condition. `R` carries them to
  the powers 1, 1 and 2, so a cell's `R` is held to a factor `phi = 1.125^4 = 1.6018`. The interval of a cell is
  `[R / phi, R phi]`. `phi` is derived from the one-rate condition and set from no read.
- **The turn's slope.** `tau(L, s)` is the least-squares slope of `ln R(L, s, eps)` against `ln eps` over the 3 turns.
- **The box's slope.** `sigma(s)` is the least-squares slope of `ln R(L, s)` against `ln L` over the 3 boxes.
- **Cells of a slope.** Each slope is read in cells 1 wide, centred on whole numbers, as MIRROR-1 reads its orders.
  A slope in `(-0.5, 0.5)` is a slope of zero.
- **The measured `R`**, at `1e16` GeV, from the Yukawa couplings of Antusch, Hinze and Saad (arXiv:2510.01312v2,
  Table 2) as `KEYSTONE1_STAKE.md` line Q prints them.
  - Each band is PDG 2024's 90 % intervals (`KEYSTONE1_STAKE.md`, line Q), carried to the ratio as relative widths
    in quadrature, `m_2` counted twice.
  - The running's own uncertainty to `1e16` GeV is not in the source's table. The bands hold the low-scale inputs
    alone.

  | sector | `R` | relative width | band (the cell edges) |
  |---|---|---|---|
  | up, `y_u y_t / y_c^2` | `0.60799` | `0.0332` (`m_u` `0.07/2.16`, `m_c` `2 x 0.0046/1.2730`, `m_t` `0.29/172.57`) | `0.58778` to `0.62820` |
  | down, `y_d y_b / y_s^2` | `2.3670` | `0.0227` (`m_d` `0.07/4.70`, `m_s` `2 x 0.8/93.5`, `m_b` `0.007/4.183`) | `2.3132` to `2.4209` |
  | charged leptons, `y_e y_tau / y_mu^2` | `0.080629` | `5.1e-5` (`m_tau` `0.09/1776.93`) | `0.080625` to `0.080634` |

  The three bands lie apart by factors of `3.89` and `7.54`. Both exceed `phi^2 = 2.566`, so the interval of one cell
  meets at most one sector.

## 3. Instrument and kernel tier

- **Kernel tier.** Lane R's certified kernel, `kernel.wasm` `6e83934a..0481`, through its runner `mr1_run.mjs`
  `ce93adce..a5be`.
  - Both are on main at `conformance/unify/break_rank_one1_run/tools/`, and both are bound by the digests MIRROR-1
    printed (`mirror1_run/logs/digests.txt`).
  - The turned axis is lane R's `sxr_axis` (SPEC_S1X amendment 6, letter (a), certified with the device).
  - The lines are read on the kernel's WebAssembly, and no device step enters.
- **The referee stage.** `br3ref mirror` (`engine/crates/holon-kernel-ref/examples/br3ref.rs`, `kernel/s1x-br3` at
  `800db5c0`), with `br1ref answer kernel` for G-BITS.
  - It writes the requests, the mirror modes and the starts at any box.
  - MIRROR-1 ran it at `L = 15` and `21` (`MIR_L`).
  - The binary is built from `800db5c0` and its digest printed before any request.
- **The form's arithmetic.** `six_spin/sixspin.mjs` and `six_spin/kept_branch.mjs` (Node, on main), from the walk's
  quaternions alone.
- **The host,** built after the freeze. It is a Node reader, `rank_ratio1_run/tools/ratio_host.mjs`, on MIRROR-1's host
  `mirror1_run/tools/mirror_host.mjs`. It carries:
  - the cells, the entering modes, `R`, `tau` and `sigma`;
  - the bands and the branch tables;
  - the plants.
- **The driver** is a bash script on MIRROR-1's `drive.sh`. A red gate stops it before any line is read.
- No Python enters the repository.
- **The run.** Every kernel, referee and form job goes through the machine's scheduler:

  ```
  grace-sched run --owner holon --kind "c131 rank-ratio1 <stage>" --peak 1.5 --priority low --wait 86400 -- nice -n 19 <command>
  ```

  - Jobs run one at a time.
  - The read is made twice, in order, and the answer tables' digests are compared.

## 4. Gates (a red gate means no line is read)

- **G-COUNT.** `br3ref mirror` selects `72`, `108` and `108` mirror modes on the boxes of 15, 21 and 27, and `0` on the
  boxes of 9 and 18. EXACT. The counts on 24, 30 and 33 are printed beside.
- **G-ZERO.** At `eps = 0`, on each box and at each of the 3 strengths:
  - the 5 sector starts `B_1 .. B_5` keep their weight at every mirror mode, `abs(ln F(512)) <= n eps_64 T` with
    `n = 4L` and `T = 512` (`9.55e-12` at `L = 21`);
  - `Gamma_b(s)` is printed, the median over the modes of `-ln F(1)` of `b`.
- **G-EVEN.** From the referee's levels on branch C, at every mirror mode of each of the 3 boxes and at each of the 3 turns:
  - `abs(E_1 - E_-1)` and `abs(E_2 - E_-2)` are at most `4 n eps_64` (`7.5e-14` at `L = 21`);
  - `abs(E_1 - E_0)` is over 100 times that bar.
- **G-TURN.** EXACT.
  - Every request's carrier is its cell's turn to the bit, its base is branch C's, and its plane is V-C's.
  - 0 of the requests differ.
- **G-BITS.** On the box of 21, at the cell `eps = 1/512`, `s = 1/2`, the referee in kernel mode answers 96 requests:
  the 6 starts on the first 16 mirror modes. 96 of 96 series equal lane R's bit for bit.
- **G-REPLAY.** The five cells of the box of 21 that MIRROR-1 ran, its tags C0, C1, C2, C34 and C14, give answer
  tables whose digests equal MIRROR-1's (`mirror1_run/logs/ANSWERS_SHA256.txt`): 5 of 5 equal. EXACT.
- **G-ONE.** At every one of the 27 cells, each of `b, o_1, o_2, e_2, e_3` is one rate at more than half of the box's
  mirror modes.
- **G-FORM.** At every one of the 27 cells, for each of the 5 light starts, the median over the modes where the start
  is one rate of (the form's nearest light level's rate) over (the kernel's `G`) lies in `[1 - 0.125, 1 + 0.125]`.
  - **The bar's derivation.** A kernel rate is held to `0.125` by the one-rate condition, so `0.125` is the width the
    comparison can resolve.
  - `SIX_SPIN_FORM.md`'s 25 rows on the box of 21 put the medians between `0.98681` and `1.01509` on branch C and
    `1.00010` to `1.05899` on branch Z. Its largest deviation, `0.05899`, lies inside `0.125`.
  - No value of the bar is taken from a read of this stake.

## 5. Plants

Every plant is built for this instrument and pre-checked on its carrier after the freeze, before any line is read. Each
plant is nonzero in the sector the plant acts on. A plant fails when its gate or line stays as it was with the fault
planted, and 0 of the 11 are left so.

- **P-COUNT (G-COUNT):** the mode rule asked for "both of `3 n_2 / L`, `3 n_3 / L` whole".
  - Sector: the mode set.
  - G-COUNT fails when the count on the box of 21 differs from 108. It must differ.
- **P-ZERO (G-ZERO):** the read diluted, BREAK-RANK-ONE-1's G-OCT plant (channel 2), at strength `1/2` on the box of 21.
  - Sector: the read's reach.
  - G-ZERO must fail at 1 mode or more.
- **P-EVEN (G-EVEN):** branch Z's levels given as branch C's.
  - Sector: the branch.
  - G-EVEN must fail at 108 of 108 modes on the box of 21. MIRROR-1's P2 failed so, with differences `8.961e-4` to
    `1.416e-2`.
- **P-TURN (G-TURN):** the turn applied to all 3 directions.
  - Sector: the turn.
  - G-TURN must fail on every request.
- **P-BITS (G-BITS):** the turn in the referee's copy moved by `1e-9`.
  - Sector: the turn's bits.
  - 96 of 96 series must differ.
- **P-REPLAY (G-REPLAY):** C1's answer table with one bit of its last record flipped.
  - Sector: the replayed bytes.
  - G-REPLAY must fail on 1 of 5 digests.
- **P-ONE (G-ONE):** `b`'s series read in place of each light start's.
  - Sector: the start the rate is read from.
  - G-ONE must fail at every cell.
- **P-FORM (G-FORM):** the form with a plus for the minus in `cluster_form`, `A + c V D (D - z)^-1 U`. This is the
  planted false form `SixSpin.lean` refuses.
  - Sector: the form's pole term.
  - G-FORM must fail at 1 cell or more.
- **P-TAU (every line):** each `R(L, s, eps)` multiplied by `eps / (1/512)` before the slopes.
  - Sector: the turn's slope. It moves each `tau` by exactly 1.
  - Each line must fire R-TURN.
- **P-BAND (every line):** each `R(L, s)` multiplied by `2.3670 / R(21, 1/2)`.
  - Sector: the band. The box-21 cell at `s = 1/2` then sits at the down sector's value.
  - Each line must fire R-BAND, naming down at that cell (or R-TURN, if the unplanted line fires R-TURN).
- **P-SIGMA (every line):** each `R(L, s)` multiplied by `(L / 21)^-3`.
  - Sector: the box's slope. It moves each `sigma` by exactly `-3`, which the host must print to `1e-12`.
  - The line's branch must be R-SCALES or R-BAND, or R-TURN if the unplanted line fires R-TURN. If the unplanted
    line fires R-SCALES, the printed median `sigma` must move by `-3`.

## 6. The lines (exactly one branch fires on each)

Four lines, one for each pairing, each with the same table: **E3O2** (`e_3 / o_2`), **E3O1** (`e_3 / o_1`), **E2O2**
(`e_2 / o_2`) and **E2O1** (`e_2 / o_1`). The first branch whose condition holds fires.

| branch | fires when | what it states |
|---|---|---|
| **R-NOT-READ** | a gate red, or at some cell fewer than half of the box's mirror modes enter for the pairing | the line takes no read |
| **R-TURN** | the median of `tau(L, s)` over the 9 box-strength pairs lies outside `(-0.5, 0.5)` | `R` depends on the turn's size: the two laws do not cancel the turn at this order |
| **R-BAND** | the interval `[R(L, s) / phi, R(L, s) phi]` meets a sector's band at 1 or more of the 9 box-strength pairs | one turn and one read give that sector's two light families at that box and strength; the branch names every sector, box and strength it meets |
| **R-SCALES** | the median of `sigma(s)` over the 3 strengths lies outside `(-0.5, 0.5)` | `R` follows the box as a power: the read's absolute rate decides it |
| **R-LIMIT** | none of the above | `R` holds a box-free value away from every sector |

Every outcome of a line falls in exactly one row: the conditions are taken in order, and the last row takes what the
others leave.

**Printed beside, deciding no line:**

- on each line: `R(L, s, eps)` at all 27 cells; `R^(1/2)`; `tau(L, s)` and `sigma(s)`; the count of entering modes;
  the nearest sector to each `R(L, s)`, in factors of `phi`;
- once: `Gamma_b(s)` on each box; the odd pair's second over first at every cell, against `4`;
  `e_1`'s rate law; the median rate of each start at each cell.

**Forecast.** R-BAND (down) on E3O2, and R-SCALES on E3O1, E2O2 and E2O1, from the arithmetic under "Seen when this was
written". It counts zero.

## 7. What each outcome states, and what it owes

- **The branch R-BAND on a line (sector X, box `L`, strength `s`).**
  - **It states:** on the centred branch, one turn and one read give sector X's two light families with that pairing, at
    the read strength `s` on the box `L`. The pairing it names is the reading the research lead rules on.
  - **It owes:**
    - the read's absolute rate, the walk's own reason for that box and strength (MOVING-READ-1's T5: `Gamma` goes as
      `1/(2L)` at first order). This is a staked run of its own; R-BAND names a cell and does not claim the walk picks
      it;
    - the turn's size `h*`, which puts sector X's `m_2/m_3` in place (BREAK-RANK-ONE-3 printed `x = 0.0431`, `0.0990`
      and `0.1759`; the hand, 44 and 133);
    - the word's spin in the form for the other two sectors (Candidate B of the survey, B9, on a box where
      `cos^2 theta_0` varies, through channel (b));
    - the mixing between up and down forms (135).
- **The branch R-LIMIT.**
  - **It states:** `R` does not move with the box and stands away from every sector's band. With that pairing the first
    family takes its mass from a second source.
  - **It owes:** B5's loop and Candidate B, each staked.
- **The branch R-SCALES.**
  - **It states:** `R` goes as a power of the box. The read's absolute rate is the deciding debt, and it comes before the
    hand.
  - **It owes:** the read's rate on the walk with no box, staked as its own run; then this stake's `R` at that rate.
- **The branch R-TURN.**
  - **It states:** the turn's size does not drop out of `R`, so the hand's `h*` enters both light families together.
  - **It owes:** `h*` (44, 133), then the form's levels at it.
- **The branch R-NOT-READ.** The gate or the cell that stopped it, with its numbers.
- **The four lines together** say which pairing, if any, lands on a measured `R`. That reading goes to the research
  lead with its numbers. No outcome moves a row of the fair table by itself. Every sector `R-BAND` names is a
  convergent reading of the flavour-democracy programme's breaking (Fritzsch and Xing; Harari, Haut and Weyers), and is
  credited by name. `PRIOR_ART.md` is read for `m_1 m_3 / m_2^2` before any page calls the relation new.

## 8. Processor cost, from MIRROR-1's record

- **Requests.** MIRROR-1's lane jobs on the box of 21 answer 648 requests each (108 modes by 6 starts;
  `mirror1_run/logs/requests.txt`).
- **Elapsed time.** Successive jobs in `lanes.txt` start 68 to 70 s apart: 648 requests in about 69 s of elapsed time
  per job, through `mr1_run.mjs` at the driver's thread count.
  - `drive.sh` passes `TH`, default 3, and the logs do not print it.
  - MIRROR-1 ran 14 lane jobs: 4 for G-ZERO and its plant, 1 for G-BITS and 9 for the other runs.
  - The two referee jobs of G-BITS took 2 s each.
- **This stake's requests:**
  - per cell: 432 on the box of 15 (72 by 6), 648 on the box of 21 and 648 on the box of 27;
  - G-ZERO: 5 sector starts per mode at 3 strengths and one plant;
  - G-BITS and P-BITS: 96 each;
  - in all, 27 cells, 9 G-ZERO jobs and 1 plant job, 2 referee jobs, and 12 replays of the lines' plants on the
    host.
- **Cost per request off the box of 21.** A request on the box of `L` walks a block of `2L` momenta, so the cost per
  request at 15 and 27 differs from 21's. The driver prints each job's elapsed time, and the first job on each box is
  the measurement.
- **What it holds.** Each lane job holds one scheduler slot at `--peak 1.5`, under `nice -n 19`. Nothing runs on the
  device.

misfits: M-SPINE-UNREAD, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-PARITY-PROTECT, M-BAR-FROM-THE-READ,
M-OPTIMUM-AS-VALUE, M-VOLUME-SCALE, M-REGIME, M-LOOP-BLIND, M-BARE-CHARGE, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS

- **M-SPINE-UNREAD.** Section 0 and the witness lines.
  - The spine proves rank one at every strength, the six sectors, the mirror's sum and difference of the light
    families, the second pair at 4 times the first, and the 6 by 6 form.
  - The stake reads none of these. It reads the ratio of the two laws' sizes, which no theorem fixes, on the objects
    the spine names: the odd pair and the even three, never a lone copy.
- **M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL.** Section 5.
  - Each of the 11 plants is built for this instrument and pre-checked on its carrier.
  - Each names its gate or line and its sector, and states the outcome that counts as it failing.
- **M-PARITY-PROTECT.** The mirror `j -> -j` protects the odd pair in `MirrorKeeps` and not on the walk.
  - The lines read the law the walk's inexact mirror leaves.
  - P-EVEN acts across the branch.
- **M-BAR-FROM-THE-READ.** No bar is taken from a read of this stake.
  - The bands are the measured `R` with PDG's 90 % widths.
  - `phi` comes from the one-rate condition, and G-FORM's bar from the same.
  - The slopes' cells are MIRROR-1's.
- **M-OPTIMUM-AS-VALUE.** R-BAND fires if any of 9 box-strength pairs meets a band. It names the cell and claims no
  value for the read's strength. The strength the walk gives is owed as a run (section 7).
- **M-VOLUME-SCALE.** The read's rate goes as `1/(2L)` at first order (MOVING-READ-1, T5), so the stake reads `R`
  on three boxes. The lattice's size is a variable of line R-SCALES, and no single box is taken as the answer.
- **M-REGIME.** The regime of every number is stated in the paragraph below.
- **M-LOOP-BLIND.** "Loop" names B5's radiative candidate only. No loop marginal is read.
- **M-BARE-CHARGE.** "Charged leptons" names a sector of the sixteen. No charge of a state is read.
- **M-PROVENANCE-OVERREACH.** The digests are of MIRROR-1's answer tables (`ANSWERS_SHA256.txt`), of the kernel and
  of the runner, each named for what it digests. The referee binary's digest is printed at build and claims only that
  build.
- **M-DEVICE-CLASS.** The lines are read on the kernel's WebAssembly, bit for bit with the referee in kernel mode under
  G-BITS. No device class enters.

**The regime of every number read here.**

- The walk: V-C turned along direction 1 by `1/1024`, `1/512` and `1/256`, on branch C (copies `-3 .. 2`).
- The boxes and modes: the boxes of 15, 21 and 27 and their 72, 108 and 108 mirror modes.
- The read: 512 beats, the read first and then the walk at place 0, channel (a), at strengths `3/4`, `1/2`, `1/4`.
  Rates are taken over beats 64 to 512.
- The measured `R`: at `1e16` GeV, Standard Model running from PDG 2024 inputs, not the record's own point
  (tan beta near 49, partners at 1 to 3 TeV), whose ratios line Q of `KEYSTONE1_STAKE.md` owes.
