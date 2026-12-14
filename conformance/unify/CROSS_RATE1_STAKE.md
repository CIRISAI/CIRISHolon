# CROSS-RATE-1: where the light levels cross, read as a rate per unit of turn

Draft of 2026-12-13, for its one adversarial review. Campaign 131, with 135 beside it. Branch `unify/cross-rate1`, made
from `origin/main` at `23c7b2d4`. No code for this stake exists and nothing has been built or run for it. Records will
be `conformance/unify/cross_rate1_runs/`.

## Seen when this was written

**Every number of RANK-RATIO-1** (`RANK_RATIO1_RESULTS.md`, `RANK_RATIO1_AMEND1.md`, the logs under
`rank_ratio1_runs/logs/`, on main since #428). Each counts zero here. The ones this stake builds on:

- All eight lines fired R-NOT-READ. The E3 lines stopped on G-SAME for `e_3`: its fourth-order law held at 36 of 72
  modes on the box of 15, 90 of 108 on 21 and 36 of 108 on 27 (median `p` `3.447`, `3.906`, `2.901`), and its content name
  was none on 15, the middle copy on 21, the edge copy or none on 27. The E2 lines stopped on the mass order
  `G_e < G_o`: at the box of 15, strength `1/2`, 18 of 72 modes entered for `E2O2`; at strength `3/4`, 18 of 72 for
  `E2O1`.
- The entering counts (box 15, 21, 27; strengths `3/4, 1/2, 1/4`): `E2O2` 54, 18, 0 / 90, 72, 18 / 72, 54, 36; `E2O1`
  18, 0, 0 / 63, 18, 18 / 45, 36, 36; `E3O2` 36, 36, 18 / 108, 108, 72 / 72, 72, 18; `E3O1` 36, 18, 18 / 99, 72, 18 /
  18, 0, 0.
- After amendment 1 the levels are named by content: `o_1` pair 1 odd, `o_2` pair 2 odd, `e_2` pair 2 even at 9 of 9 cells
  on every box (G-SAME green); the margin `theta^2` from G-EVEN's angle.
- The light levels cross: the order of the named levels by rate differs from that at `j = 0`, strength `1/2` at 7, 5,
  5 of 9 cells on 15, 21, 27; the odd pair rises with the read's rate and the even three fall.
- G-EVEN's median angle between `u_1` and `u_-1`: box 15 `1.3304e-2, 2.6602e-2, 5.3151e-2`; box 21 `2.0637e-2,
  4.1279e-2, 8.2597e-2`; box 27 `1.0689e-2, 2.1378e-2, 4.2753e-2` at `eps L = 0.020508, 0.041016, 0.082031`. The angle
  is `eps L` only on 21. Over a factor 4 in the turn the angle's ratio to its first value is `0.99878 x 4`, `1.00059 x 4`,
  `0.99993 x 4` on 15, 21, 27.
- G-HEAVY: `F_b(1) = (1 - c w)^2 + t w^2 s^2` with `w = 3/L`, `s^2 = 1/3`, to `1.110e-15` at every mode of every box.
- G-FORM's medians `0.97198` to `1.03169` at 27 of 27 cells. `o_2 / o_1` at the middle cell `3.9927`, `4.0053`,
  `3.9996`. The form's heavy level over `Gamma_b`: `1.21611`, `1.20201`, `1.16644`.
- The medians at box 21, turn `1/512`, strength `1/2` (`MIRROR1_RESULTS.md`): `o_1` `3.421e-6`, `e_2` `1.828e-6`.
- The cost per request at 2 threads: `0.038`, `0.091`, `0.131` s on 15, 21, 27.
- The second read: 36 of 36 tables equal on their canonical digests.

**Drafter's arithmetic, counting zero.** From the laws (section 0), `r_o = a theta^2 Gamma` and `r_e = b theta^4 / Gamma`
cross at `Gamma_x = theta (b/a)^(1/2)`. At box 21, turn `1/512`, strength `1/2`: `a = r_o / (Gamma_b theta^2) =
3.421e-6 / (8.1787e-2 x 4.1279e-2^2) = 2.45e-2`. There `e_2` is below `o_1` (`1.828e-6` against `3.421e-6`); with
MIRROR-1's orders in the read (`q = 1.093` for the odd, `-0.929` for `e_2`) the two meet where
`(Gamma / 8.1787e-2)^2.022 = 1.828 / 3.421`, at `Gamma_x = 6.0e-2`, between strengths `1/4` and `1/2`, so
`C = Gamma_x / theta = 1.45` there.

**The forecast, from those numbers, counting zero:** X-ONE on both lines.

## 0. The spine and the record, read first

witness: `CIRISHolon.StraightLine.step6_sixteen`
witness: `CIRISHolon.SixSpin.secular_det`
witness: `CIRISHolon.SixSpin.cluster_form`
witness: `CIRISHolon.MirrorSpin.worn_of_copy`
witness: `CIRISHolon.MirrorFamilies.odd_is_class_difference`
witness: `CIRISHolon.CarrierSpectrum.W_levels`

- **Step 6** (`StraightLine.step6_sixteen`): one generation of sixteen words; the keystone puts three identical copies of
  it on the walk read at its own steps, and one read gives one copy a mass. The two light families' masses are owed
  (campaign 131). This stake reads where their two levels cross, which RANK-RATIO-1 found and could not read.
- **The levels.** `SixSpin.secular_det`: the kept map's levels are the zeros of a determinant as large as the read's rank,
  two. `SixSpin.cluster_form`: next to the six copies that is the 6 by 6 form `H = (1 - c G) diag(z_c)`,
  `G = U A^-1 V / 2L`, `A = 1 - c R_reg(z)`. Its hypotheses (an invertible regular part `A`, the six poles `D`) are
  constructed mode by mode by the form's script, as in RANK-RATIO-1.
- **The names.** `MirrorFamilies.odd_is_class_difference`: the odd pair is the difference of the two light classes; a
  level is named by its content (RANK-RATIO-1 amendment 1): pair 1 odd, pair 2 odd, pair 2 even and the rest. This stake
  reads two crossings, each of two named levels, and no lone copy.
- **The two laws.** `MirrorSpin.worn_of_copy`: an odd vector's spin vectors `u - v = c delta` stand `c` times one
  difference apart, and the read wears it by the square of that reach, so the odd level's rate is first order in the read
  and second in the angle: `r_o = a theta^2 Gamma`. The even levels are reached only through the heavy copy, fourth order
  in the angle and one over the read: `r_e = b theta^4 / Gamma` (`SIX_SPIN_FORM.md`, "The sizes of the two laws";
  MIRROR-1's `p`, `q`). The hypothesis `u - v = c delta` holds at first order in the angle; G-ANGLE holds the turns to
  the range where the record shows the angle linear in the turn.
- **Why the crossing.** Which level is lighter depends on the read's rate: below `Gamma_x` the odd is lighter, above it
  the even. That is the order RANK-RATIO-1's pairing needed and did not have. The crossing rate is the one object that
  does not depend on which level is lighter. By the two laws `Gamma_x = C theta` with `C = (b / a)^(1/2)`.

### Do the levels have a closed form?

Section 0's question, answered before any run is staked for what a formula gives.

- **The carrier's spectrum is closed** (`CarrierSpectrum.W_levels`): each momentum's two levels are `e^{± i Phi}`,
  `cos Phi = s cos m`. In the six-spin form each of the `2L` momenta of the block enters `R_reg(z)` through its beat's two
  levels, so `R_reg(z)` is a finite sum of `4L` closed terms, a rational function of `z`.
- **The light levels are the roots of that rational equation near the six copies' poles** (`cluster_form`). Its degree
  grows with the box: `4L` poles less the six. The record holds no closed form for its roots, and none is claimed here.
- **What is closed is the leading order.** The exponents of the two laws (`theta^2 Gamma`, `theta^4 / Gamma`) and so
  `Gamma_x ∝ theta`, exponent 1, follow from `worn_of_copy` and the form's sizes. **The stake runs nothing for that
  exponent.** It is a gate (G-LAW) that holds the instrument to the leading order.
- **What has no closed form is the coefficient.** `a` and `b`, and so `C = (b/a)^(1/2)`, are sums over the block's
  momenta through `A(z)`. They are the read.
- Owed, stated once: a Lean statement that at first order in `c` on the six near-degenerate copies the rank-two read
  wears exactly two directions, the heavy class vector and the odd combination `sum_c c |c, delta>`. It is not needed for
  this read.

## 1. The question

At what rate of the read does the odd level of each copy pair cross the pair-2 even level, per unit of the spin vectors'
angle, and is that rate one number of the walk, free of the box? With it, what read's rate and what angle does each
measured sector's pair of light masses ask for?

## 2. Definitions, fixed before any run

- **Carrier.** V-C turned along direction 1 by `+eps`, branch C (copies `-3 .. 2`), as RANK-RATIO-1.
- **Boxes.** `L = 15, 21, 27`, mirror modes 72, 108, 108 by RANK-RATIO-1's rule.
- **Turns at equal angle.** The angle is linear in the turn on each box (the record's ratios above). Its slope per box is
  `k_L = theta_L(j = 0) / eps_L(j = 0)` from RANK-RATIO-1: `9.73093`, `21.13229`, `14.07283`. The turns are set so the
  angle is the box of 21's at every box: `eps_{L,j} = 2^j x 2.0637e-2 / k_L`:

  | box | `j = 0` | `j = 1` | `j = 2` |
  |---|---|---|---|
  | 15 | `2.12076e-3` | `4.24153e-3` | `8.48306e-3` |
  | 21 | `1/1024` | `1/512` | `1/256` |
  | 27 | `1.46644e-3` | `2.93289e-3` | `5.86577e-3` |

  These are the decimal values fixed here; the host carries them as the IEEE doubles of those decimals.
- **The read.** Channel (a), C1, spin axis `(1,1,1)/sqrt 3`, place 0, read first and then the walk, tokens `54 b mod 2L`,
  512 beats; **five strengths** `t = 7/8, 3/4, 1/2, 1/4, 1/8` (`h = ln 8, ln 4, ln 2, ln 4/3, ln 8/7`), so that each
  crossing is bracketed, not extrapolated. The heavy rates by RANK-RATIO-1's closed form,
  `Gamma_b = -ln[(1 - 3c/L)^2 + 3t/L^2]`:

  | box | `7/8` | `3/4` | `1/2` | `1/4` | `1/8` |
  |---|---|---|---|---|---|
  | 15 | `2.6162e-1` | `1.9845e-1` | `1.1323e-1` | `5.0808e-2` | `2.4293e-2` |
  | 21 | `1.8659e-1` | `1.4232e-1` | `8.1787e-2` | `3.6883e-2` | `1.7673e-2` |
  | 27 | `1.4490e-1` | `1.1086e-1` | `6.3974e-2` | `2.8936e-2` | `1.3882e-2` |

- **Cells.** 3 boxes by 3 turns by 5 strengths: 45 cells. On 21, the 9 cells at strengths `3/4, 1/2, 1/4` are
  RANK-RATIO-1's, read again (G-REPLAY).
- **Starts and names.** `o_1`, `o_2`, `e_2` as built by `MIRROR1_STAKE.md` section 2; their names by RANK-RATIO-1
  amendment 1's rule (pair 1 odd, pair 2 odd, pair 2 even), held by G-SAME at every cell.
- **Rates.** `G` of a start: minus the least-squares slope of `ln F(t)` over beats 64 to 512, with the one-rate condition
  (half-window slopes within `0.125`, `G > 4L x 2^-52`). The heavy rate is `Gamma_b(t, L)`, G-HEAVY's.
- **The angle of a cell** `theta_{L,j}`: G-EVEN's median angle between `u_1` and `u_-1` at that box and turn, read in this
  run.
- **The two lines.** X1: `o_1` (pair 1 odd) against `e_2` (pair 2 even). X2: `o_2` (pair 2 odd) against `e_2`.
- **The crossing at a mode.** At each mode and each `(L, j)`, the least-squares lines
  `ln G_o = alpha_o + q_o ln Gamma_b` and `ln G_e = alpha_e + q_e ln Gamma_b` over the five strengths where both starts
  are one rate at all five; `ln Gamma_x = (alpha_e - alpha_o) / (q_o - q_e)`. The crossing is **bracketed** when
  `Gamma_x` lies between `Gamma_b(1/8, L)` and `Gamma_b(7/8, L)`. `Gamma_x(L, j)` is the median over the modes where it
  is bracketed.
- **The read width of a crossing.** Each `ln G` is held to `ln 1.125 = 0.11778` by the one-rate condition. With
  `w_i` the least-squares slope weights over the five `ln Gamma_b(t, L)` (fixed by the closed form), a slope is held to
  `delta_q = 0.11778 sum |w_i|` and the mean of each line to `0.11778`. At `x = ln Gamma_x`, with `x0` the mean of the five
  `ln Gamma_b`, `ln Gamma_x` is held to
  `delta_x = (2 x 0.11778 + |x - x0| (delta_q,o + delta_q,e)) / |q_o - q_e|`. The host prints `delta_x` per cell; the
  laws below take the cell's own `delta_x`.
- **The laws of the crossing**, the joint least-squares fit over the 9 `(L, j)` cells:
  `ln Gamma_x(L, j) = A + kappa ln theta_{L,j} + lambda ln L`. With `v_i` its weights for `kappa` and for `lambda`, each
  zero cell is `delta = max_i(delta_x,i) x sum |v_i|`, computed by the host from the cells' own widths and printed before
  the branch.
- **G-LAW** (a gate, section 4) holds `kappa` to the leading order's exponent 1.
- **The measured ratios** (arXiv:2510.01312v2, the paper's own 1 sigma, carried as relative widths in quadrature; the
  same source and sets as RANK-RATIO-1):

  | set | sector | `m_2/m_3` | width | `m_1/m_2` | width |
  |---|---|---|---|---|---|
  | record point, Table 6, tan beta 50 (primary) | up | `2.6544e-3` | `0.0278` | `1.9787e-3` | `0.0329` |
  | record point | down | `1.5405e-2` | `0.0240` | `5.0000e-2` | `0.0240` |
  | record point | charged leptons | `5.0653e-2` | `0.00549` | `4.7448e-3` | `0.00507` |
  | Standard Model, Table 2, `1e16` GeV (beside) | up | `3.2555e-3` | `0.0233` | `1.9793e-3` | `0.0320` |
  | Standard Model | down | `2.1287e-2` | `0.0184` | `5.0388e-2` | `0.0218` |
  | Standard Model | charged leptons | `5.8870e-2` | `0.00481` | `4.7467e-3` | `0.00478` |

  Two readings of a rate, as RANK-RATIO-1: A, a rate as a mass (MOVING-READ-1's adopted reading); B, a rate as a squared
  coupling (`ThirdShare.third_coupling`), where each mass ratio enters squared.

## 3. Instrument and kernel tier

Lane R's certified kernel `kernel.wasm` `6e83934a..0481` and runner `mr1_run.mjs` `ce93adce..a5be` at 2 threads; the
referee stage `br3ref mirror` and `br1ref` as RANK-RATIO-1 built them (`unify/rank-ratio1-run`, binaries `5492e85e..`,
`f28aae44..`); the form `six_spin/sixspin_box.mjs` with amendment 1's content weights (`unify/rank-ratio1-run`); a new host
`cross_rate1_runs/tools/cross_host.mjs`, on `ratio_host.mjs`, written after the freeze; a driver on RANK-RATIO-1's. No
Python. Every job through
`grace-sched run --owner holon --kind "c131 cross-rate1 <stage>" --peak 1.5 --priority low --wait 86400 -- nice -n 19 <command>`,
one at a time; the read made twice, in order, compared on canonical digests.

## 4. Gates (a red gate means no line is read)

- **RANK-RATIO-1's gates, on this stake's 45 cells:** G-COUNT (EXACT: 72, 108, 108; 0 on 9 and 18), G-ZERO
  (`abs(ln F(512)) <= 4L x 2^-52 x 512`) and G-HEAVY (`F_b(1)` against the closed form within `4L x 2^-52`) at each of the
  five strengths, G-EVEN (`4 x 4L x 2^-52`), G-TURN (EXACT), G-BITS (96 of 96 on each box), G-FORM-PIN (EXACT), G-ONE
  (`o_1, o_2, e_2` one rate at more than half of the modes at every cell), G-SAME with amendment 1's labels (the law half
  for `o_1, o_2, e_2` on every box at strength `1/2`; the content name the same on every box at every turn and strength),
  G-FORM (medians in `[0.875, 1.125]`).
- **G-REPLAY.** The 9 box-21 cells at strengths `3/4, 1/2, 1/4` give tables whose canonical digests equal
  RANK-RATIO-1's (`rank_ratio1_runs/logs/canon1_L21.txt`): 9 of 9. EXACT.
- **G-ANGLE.** At each box and turn, G-EVEN's median angle lies within `4e-3` relative of `2^j x 2.0637e-2`. The bar is
  set from the record's own curvature of the angle in the turn, `1.22e-3` at most over a factor 4 (box 15), doubled and
  taken to the next cell edge, `4e-3`; this is a ruling with its source, set with those numbers seen.
- **G-BRACKET.** At every one of the 9 `(L, j)` cells, for each of the 2 lines, the crossing is bracketed at more than half of the modes.
- **G-LAW.** `kappa` lies within its zero cell of 1: `|kappa - 1| < delta_kappa`.

## 5. Plants

Each plant is built for this instrument and pre-checked on its carrier before any line is read, and each is nonzero in
the sector the plant acts on. A plant fails when its gate or line stays as it was with the fault planted; 0 of them are
left so.

| plant | the fault | gate or line | it fails when |
|---|---|---|---|
| RANK-RATIO-1's P-COUNT, P-ZERO, P-HEAVY, P-EVEN, P-TURN, P-BITS, P-FORM-PIN, P-ONE, P-SAME, P-LABEL, P-FORM | as there | as there | as there |
| P-REPLAY | one bit of one replayed table flipped | G-REPLAY | 9 of 9 digests equal |
| P-ANGLE | box 15 read at box 21's turns (`1/1024 x 2^j`) | G-ANGLE | G-ANGLE passes on box 15 |
| P-BRACKET | the strengths `7/8` and `1/8` dropped from the fit | G-BRACKET | the bracket's printed range does not narrow to `Gamma_b(1/4)` to `Gamma_b(3/4)` |
| P-LAW | each `Gamma_x(L, j)` times `theta^(2 delta_kappa + 1)` | G-LAW | `kappa` moves by other than `2 delta_kappa + 1` within `1e-12`, or G-LAW stays green |
| P-BOX | each `Gamma_x(L, j)` times `L^(2 delta_lambda + 1) sgn(lambda~)` | every line | `lambda` moves by other than that within `1e-12`, or the line does not fire X-BOX |
| P-SECTOR | `C` times 2 (a check of the host) | every line | a printed `Gamma_sec` moves by other than a factor 2 within `1e-12` |

## 6. The lines (exactly one branch fires on each)

Two lines, X1 and X2, each with this table, taken in order. The counts tried are printed beside every branch: 2 lines,
9 box-turn cells, 5 strengths, 3 sectors, 2 band sets, 2 readings of a rate.

| branch | fires when | what it states |
|---|---|---|
| **X-NOT-READ** | a gate red | the line takes no read; the gate is printed |
| **X-BOX** | `|lambda| >= delta_lambda` | the crossing per unit angle depends on the box: the read's absolute rate (MOVING-READ-1's T5) is owed before it |
| **X-ONE** | none of the above | the crossing is `Gamma_x = C theta`, one number `C` of the walk per unit angle, with its band from the cells' widths |

**Under X-ONE the read is `C`, and with it each sector's ask.** With `a` the median of `G_o / (Gamma_b theta^2)` over the
cells (printed with its spread), the laws give, for a sector with measured `m_2/m_3` and `m_1/m_2`:
`theta_sec = ((m_2/m_3) / a)^(1/2)` (the angle the sector's second family asks) and
`Gamma_sec = C theta_sec (m_2/m_1)^(1/2)` (the read's rate its first family asks), with `t_sec` the strength that gives
`Gamma_sec` on each box by the closed form, or "beyond the read" past `Gamma_b(1, L)`. Under reading B each mass ratio
enters squared. Printed for each sector, band set and reading, with the bands carried through. At `Gamma_sec` the
even-first pairing's mass order holds by construction (`Gamma_sec > C theta_sec` exactly when `m_1 < m_2`).

**Forecast:** X-ONE on X1 and X2, from the arithmetic under "Seen". It counts zero.

## 7. What each outcome states, and what it owes

- **The branch X-ONE.** States: the odd and even light levels of the centred branch cross at `C` times the spin vectors'
  angle, one number of the walk; each sector's two light masses ask the read for `Gamma_sec` and the turn for
  `theta_sec`. Owes: the read's own rate and the hand's turn (campaigns 44, 133, 38, 130, 136), set against `Gamma_sec`
  and `theta_sec`; the word's spin for the spread between sectors (Candidate B); the mixing (135); the threshold
  corrections (136).
- **The branch X-BOX.** States: the crossing per unit angle moves with the box at equal angle. Owes: the read's rate on
  the walk with no box, staked before this line's `C` is set against a sector.
- **The branch X-NOT-READ.** The gate that stopped it, with its numbers.
- No outcome moves a row of the fair table by itself. The pattern of the light families from a democratic matrix's
  breaking is the flavour-democracy programme's (Fritzsch and Xing; Harari, Haut and Weyers), credited by name;
  `PRIOR_ART.md` is read for a crossing of two light levels in that programme before any page calls it new.

## 8. Processor cost, from RANK-RATIO-1's record

At 2 threads, `0.038`, `0.091`, `0.131` s a request on 15, 21, 27. 45 cell jobs: 15 on each box, 432, 648, 648 requests
each, 77,760 requests in all; 15 G-ZERO jobs (5 strengths per box) and the plant jobs; 6 referee jobs of 96 requests; 45
form jobs. The read is made twice. Nothing runs on the device.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-PARITY-PROTECT, M-BAR-FROM-THE-READ, M-OPTIMUM-AS-VALUE,
M-VOLUME-SCALE, M-REGIME, M-BARE-CHARGE, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS

- M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL: section 5, each plant with its gate or line, its sector and its
  failing outcome.
- M-PARITY-PROTECT: the mirror names the levels; the read takes the walk's inexact mirror, and P-EVEN acts across the
  branch.
- M-BAR-FROM-THE-READ: the bands are the paper's 1 sigma; the crossing's width and the laws' zero cells from the one-rate
  condition through the fits' weights; G-ANGLE's bar is named as a ruling with the record's curvature it was set from.
- M-OPTIMUM-AS-VALUE: no sweep meets a sector. `C` is a located crossing, and each sector's ask is computed from it, with
  the walk's own rate owed.
- M-VOLUME-SCALE: the lattice's size is a variable of `lambda` over three boxes at equal angle.
- M-REGIME: the regime is stated below.
- M-BARE-CHARGE: "charged leptons" names a sector; no charge is read.
- M-PROVENANCE-OVERREACH: each digest names what it digests.
- M-DEVICE-CLASS: the lines are read on the kernel's WebAssembly, bit for bit with the referee under G-BITS.

**The theorem's hypotheses this read constructs:** `u - v = c delta` (first order in the angle, held by G-ANGLE and
G-LAW), `cluster_form`'s `A` and `D` (by the form, mode by mode), and `Gamma != 0` (the read on at five strengths).

**The regime of every number read here.** V-C turned along direction 1 by `+eps` at the turns of section 2, branch C; the
boxes of 15, 21, 27 and their 72, 108, 108 mirror modes; 512 beats, the read first and then the walk at place 0, channel
(a), strengths `7/8, 3/4, 1/2, 1/4, 1/8`, token tracks `24 b mod 30`, `12 b mod 42`, `0`; light rates over beats 64 to
512, the heavy rate over beat 1 at `eps = 0`. The measured side: the paper's Table 6 at `2e16` GeV, tan beta 50, partners
at 3 TeV, zero threshold corrections (primary), and Table 2 at `1e16` GeV (beside), each at 1 sigma.
