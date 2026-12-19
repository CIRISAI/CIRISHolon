# TF3-WALK-1: the three-flavour walk on the physical densities, with the full `Delta L = 2` rate, and the loop's root

Campaigns 121 and 131. **FROZEN 2026-12-14** after one adversarial review (`tf3_walk1_prefreeze/REVIEW.md`, on the draft `760f2bed`: B 3,
M 7, S 6, N 3), every finding applied in this one pass (`tf3_walk1_prefreeze/REVIEW_RESPONSE.md`). No instrument exists and no value
of it has been computed. Records: `conformance/omega/tf3_walk1_runs/`.

## Seen

DL2-WASH-1 (`DL2_WASH1_STAKE.md`, amendments 1 and 2, `DL2_WASH1_RESULTS.md`, `dl2_wash1_runs/READ1.txt`): at the cell `A_off =
+1.2540163e-3`; with the low-energy `Delta L = 2` term and the lighter states' on-shell washout, W-ERASED on all three switch-on lines,
`A_on = -1.2547087e-4` (`perp = l2`, L-zB) and `-8.8967966e-7` (`l3`); the windows to `z = 60` `-1.6470473e-4` and `-1.0762124e-4`;
S-R1 stands (`0.99979`). This is its owed run. The loop (`CELL_WIDTH1_STAKE.md`, `x_join.rs`): `n' = a (d / eta) A(kappa(n'))`, `kappa =
c_k y_tau^2 sqrt(n' / h)`, `M = M_Pl / sqrt(h n')`, `r = J / (n' N_meas)`; at the cell `n' = 20356.383029616172`, `r = 1.597`
(`FIRST_HEAT3_CELL_RESULTS.md`). BDP hep-ph/0401240 Appendix A, Eqs. (166) to (172), (185), (190), (193), (202), (205) to (216), opened at
the PDF (`sha256 86e20748...`); Plümacher hep-ph/9604229 Eqs. (9), (10), (28) to (30). FIRST-HEAT-2 E1 (the lighter states alone, filled,
short by `580` and `10.8`).

## 0. The spine

`CIRISHolon.StraightLine.step5_no_change_no_matter`: with one travel per sector, a read unchanged from frame to frame leaves the sectors
with one count; changing reads put them one frame apart. Here the travel is one map on the pair (the `Delta L = 2` processes turn leptons
into antileptons). The first clause carries over, argued here and read by G-SYM with the read off: with reads keeping the trace and the
start, `(R x 1) E (1 x R)` iterated from a symmetric start leaves a sector-symmetric state before the last read, so the counts agree.
The case the run looks at is the second clause with the joint travel.

## 1. The carrier

Per sector (lepton `l`, antilepton `b`) the excess is a real symmetric `3 x 3` matrix in the directions `(l1, l2, l3)` the heavy states
couple to (one Dirac mass, `first_heat2_prefreeze/REVIEW.md` M4): `M_j = M m1 / m_j`, `K_j = K m_j / m1`, `z_j = z m1 / m_j`, `r_j = m_j /
m1`; all three filled at `Z0`. The record's grid (`geomspace(Z0, 60, 8000)` in `z`), `edges_tau` rungs `32, 64, 128`, `p = 0.5`, the
cell (`a = 1.1100728148769303`, `K = 2.8641865924810377`, `M = 1.7078e16` GeV, `kappa = 0.03936503864352331`), tan beta `50`. A frame is
`R_b`, then `E` on the pair, then `R_l` (lepton evolve-then-read, antilepton read-then-evolve, as the record).

- **The read** on `t = (sqrt p, sqrt(1 - p) cos phi, sqrt(1 - p) sin phi)`: `n += (exp(-kappa h) - 1)(t u^T + u t^T - 2 alpha t t^T)`,
  `u = n t`, `alpha = t . u`, the double commutator's exact frame. At `p = 0.5`, `phi = 0` it is the record's read on `(l1, l2)` term for
  term. `phi` is campaign 131's; **three lines: `phi = 0`, `pi/4`, `pi/2`.** At `0` and `pi/2` the read leaves `l3`, `l2` untouched.
- **The travel `E`, exact over a frame** (BDP Eqs. 205 to 213, linearised per sector): the inverse decays wash each sector's excess; the
  s-channel `l phi <-> l-bar phi-bar` turns leptons into antileptons and washes `delta = n_l - n_b` only; the t-channel `l l <-> phi-bar
  phi-bar` (and its conjugate) washes each sector, so the sum `sigma = n_l + n_b` too. Per element `ab`, with `e = exp(-(W_a + W_b)/2)`,
  `g = exp(-(Q_a + Q_b)/2)` over the frame: `n_l <- (n_l e + s) - (delta/2) e (1 - g)`, `n_b <- (n_b e + s) + (delta/2) e (1 - g)`, `s
  = SV_a / 2` on the diagonal. Tables: **`W_j = w_j + q_t,j`** (washes `sigma` and the source), **`Q_j = q_s,j`** (washes `delta` alone),
  `SV_j` the source washed by `W_j`. One decay feeds one sector (`g/2` each), so `A = 2 f(128) - f(64)`, `f = n_M Tr(n_l - n_b)` in units
  of `N_eq(0)` (the record's `A_phys`). The two-copy travel is the same unit with `W_j = w_j + q_j`, `Q_j = 0`.
- **`w_j = (1/r_j) W(z_j; K_j)`**, `W(z; K) = (K/4) z^3 K1(z)`. **The source** `g_j = (1/r_j) D_j(z_j) x_j`, `x_j` by the record's
  exponential integrator stepped between the grid's points in `z_j` (at `j = 1` it is `walk::source(K)` in every bit).
- **`q_j = q_s,j + q_t,j`**, `q_{s,t},j = Delta W_j(z) F_{s,t}(z_j)`, from `N_j` alone (orthogonal directions: no interference), at every
  `z`. `Delta W_j = c_j / z^2`, `c_j = omega_f (M / 1e10 GeV)(m_j / eV)^2` (DL2-WASH-1's, `F_susy = 2`). `F_{s,t}(z_j) = (1/16)
  Int_0^inf dpsi psi^4 K1(psi) G_{s,t}(psi^2 / z_j^2)` (Plümacher Eqs. 9, 10, `sigma-hat = |M|^2_av / (8 pi s)`), `G_s = S / (3 x^2)`,
  `G_t = T / (3 x^2)`, `x = s / M_j^2`, from the Born amplitudes of one Majorana state with the doublet contraction (weights `1 : 1 : 1`
  for the direct, crossed and interference terms; `1/2` for the identical `phi-bar phi-bar`):
  `S = (x^2/2)(B - (pi/c_N) delta(x - 1)) + (1/D)(x - (1 + x) ln(1 + x)) + x - ln(1 + x)`, `T = x^2/(1 + x) + x ln(1 + x)/(x + 2)`,
  `B = 1/((x - 1)^2 + c_N^2 x^2)`, `1/D = (x - 1) B`. `2 S` and `2 T` are BDP Eqs. (190), (193) with `N_1` alone, and `T / x` is
  Plümacher's Eq. (30) bracket; `S` and `T` each tend to `3 x^2 / 2` (BDP Eq. 202, `|M_+|^2 = |M_t|^2`), so `G_s(0) = G_t(0) = 1/2`. The
  RIS subtraction is BDP's (Eq. 185). The width runs with `s` (`c_N x`, two massless products), keeping that limit exact; `c_N =
  Gamma_j / M_j = y^2 / (4 pi)` (the supersymmetric width), `y^2 = m1 M / v_u^2 = 1.2641` at the cell, one value for all `j`. Series:
  `G = G_s + G_t = 1 - x/6 + (55/36 - kappa_N/3) x^2 + (25/18 - 10 kappa_N/9) x^3 + ...`, `kappa_N = 1 + c_N^2`; the builder computes
  `g_k` to `k = 21` by series arithmetic; `F = Sum g_k m_k / z_j^(2k)`, `m_k = 2^(2k - 1) Gamma(3 + k) Gamma(2 + k)` (`24`, `1152`,
  `92160`, ...).
- **The tail** past `Z1 = 60` to `Z_T = 60 x 2^15`, per rung: the frame's generator to second order, `Y' = L0 Y + S0 + (C Y + C_S)/(2 n_M
  z)`, `L0 = L_Rl + L_E + L_Rb`, `C = [L_Rl, L_E] + [L_E, L_Rb]` (BCH of `R_l E R_b`, `[L_Rl, L_Rb] = 0`, `h = 1/(n_M z)`), RK4 at step
  `h_T`: `1/4`, halved until every rate of the point times `h_T` is at most `0.35`. `g_j`, `F_{s,t}` from tables on the step's points and
  midpoints to `z_c = 1440` (`z_3 = 64.3`); past `z_c`, `g_j = 0` and `F` the series to `k = 6`. `e_rest = max_j c_j / Z_T + Int_{z_c}^{Z_T}
  Sum_j Delta W_j 2 |t_7(z_j)| dz + Sum_j N_j(z_c)` (the series' remainder bound of G-THERM; the undecayed count).

## 2. The read and the bar

At the cell's `n'`: `A_on` (every term), `A_off` (`w_1` only, the record's cell; DL2-WASH-1 amendment 1), `R3 = A_on / A_off`, `tol =
e(A_on) + e(A_off) + e_T + e_rest`, `e = |r_top - r_mid| / |r_top|`. On each line the first that holds:

| branch | condition |
|---|---|
| W-NOT-READ | a gate red, or `tol` not finite, or `tol > 0.02` |
| W-STANDS | `|R3 - 1| <= tol` |
| W-RAISED | `R3 > 1 + tol` |
| W-BAND | `R3 >= 1/1.15` |
| W-ZERO | `|R3| <= tol` |
| W-REDUCED | `R3 > tol` |
| W-ERASED | otherwise (`R3 < -tol`) |

**The loop, on each line.** `f(n') = n' - a (d / eta) A_on(n')`, `A_on` walked directly at `kappa(n')`, `M(n')` (every rate and `c_N`
moved with it), at `n' = 2^(k/2)`, `k = 0..67`; a point's sign is resolved when its `e(A_on) + e_T + e_rest < 1`. Each sign change of
`f` between resolved points with `A_on > 0` at both is bisected to `2^-30` in `ln n'`; around each interior minimum of `f / n'` between
resolved points a golden-section search of twelve walks looks for a pair of roots. The largest root `n*`, `r = J / (n* N_meas)`: L-MET
`r` in `[1/2, 2]`; L-LOW `r < 1/2`; L-HIGH `r > 2`; L-NO-ROOT no root with `A_on > 0`. Points with `c_N >= 1` (BDP Eq. 216: the
subtraction needs `c_N < delta < 1`; their numerical check is at `delta = 0.1`) carry no root; a sign change across one is printed
and not bisected. The maximum of `a (d / eta) A_on / n'` over the scan is printed. Edges: FRAME-JOIN-1's J1.

**Each line takes one branch per table; the read states one for `phi` where the three lines agree, and W-SPLIT or L-SPLIT, with the
three printed, where they do not. Forecast (counts zero):** W-ERASED and L-NO-ROOT on all three lines.

## 3. Gates (red means no read) and plants

| gate | green when | plant, failing number |
|---|---|---|
| **G-DL2** (first) | two-copy travel in the record's normalisation (`g` a sector, `A = (2 f(128) - f(64))/2`), lighter sources off, DL2-WASH-1's low-energy terms and switch-ons in `W`: `phi = 0` and `pi/2` give DL2-WASH-1's windows to half a unit of their eighth printed figure, and its `A_on` (S-O2, S-O3, three lines) and `A_off` within `e + e_DL2 + e_T + e_T,DL2` relative | P-DL2: `phi = 0` read against S-O3's strings: `-1.2547e-4` against `-8.8968e-7` |
| G-PHYS | the pair with `Q = 0`, lighter off: the nets are the two-copy nets times `0.5` in every bit | P-PH: `s = SV` in place of `SV/2`: factor `2` |
| G-PAIR | one `E` on set states (`n_l`, `n_b` with every element nonzero, `e, g` in `(0, 1)`) against `sigma' = sigma e + SV`, `delta' = delta e g`, within `8 u` times the sum of the magnitudes of the terms | P-PAIR: `(1 - g)` as `(1 - g^2)`: `delta'` off by `delta e g (1 - g)` |
| G-SYM | read off, every term and source on: `Tr n_l = Tr n_b` in every bit | P-SYM: the lepton's `SV_1 (1 + 2^-20)`: off by `2^-20 Sum SV_1 / 2` |
| G-SRC | `j = 1` tables equal `walk::source(K)`'s and `w_j` DL2-WASH-1's on-shell term, in every bit | P-SRC: `1/r_j` dropped from `w_j`: off by `r_j` |
| G-AMP | `S`, `T` against Simpson over `u` of `(s + u)(|P_s|^2 + 1/u'^2 + Re P_s / u')` (`|P_s|^2` in closed form) and `(s/2)(1/t'^2 + 1/u'^2 + 1/(t' u'))`, relative `1e-10` at 12 points of `x` off the pole | P-AMP: `T` without the `1/2`: `G_t(0) = 1` against `1/2` |
| G-THERM | (i) `F` at `z_j = 60` and `200` against the series to `k = 6` within `2 |t_7| +` the quadrature's halving difference, the bound holding where the printed ratios `|t_(k+1) / t_k|` stay at most `1/2` for `k = 7..20`; (ii) `F(c_N)`, `F(c_N/2)`, `F(c_N/4)`, `F(c_N/8)` at `z_j = 1`: `|F(c_N/4) - F(c_N/8)| <= 0.6 |F(c_N/2) - F(c_N/4)|` (first order gives `0.5`) | P-RIS: the subtraction dropped: `F` grows as `1/c_N`, ratio `2` |
| G-TAIL | at every point read, `h_T` and `h_T/2`: green when `|t_(h/2) - t_h|` is below G-TAIL0's bound, else the contraction from `2 h_T` over `h_T/2` at least `8`; `e_T = |t_(h/2) - t_h| / (15 |A|)` | P-TAIL-NM: `n_M` dropped from `1/(2 n_M z)` in the `h_T/2` run: `f` moves by its order part |
| G-TAIL0 | the tail with every rate and source off: `f` moves at most `48 N_T u M_Y`, `M_Y = n_M max |Y(Z1)|` | P-TAIL0: the washout left on |
| G-ODE | the walk's frames on `[60, 120]` (sources continued) against the tail, DL2-WASH-1's rule: every rate times `2^k`, `k` in `[floor(log2(1/I)) - 2, ceil(log2(1/I)) + 2]` and `0`, `I = max_j Int_60^120 (W_j + Q_j)`; the increment of the Richardson `f` within `e(walk) + e_T` at the smallest `k` whose order part (with `C` against without) exceeds `10` times that; red if none | P-ODE-SIGN: `C` with its sign flipped |
| G-ARITH | the tail in the host against the Rust referee within `64 x 2^-52` times the step count; the closed forms within `64 x 2^-52` | P-ARITH: `omega_f`'s last bit |
| G-K, G-PLAT, XD0 | kernel = referee (kernel mode) in every `OUT` bit; referee (platform) = the builder's general path in every bit; kept fragments by digest | P-K: last `OUT` word to its next `f64`; P-PLAT: `Q` read one frame late; one byte |
| G-LOOP | every term but `w_1` off, the loop's root is `n' = 20356.383029616172` within `1e-5` relative (FIRST-HEAT-3 G-CELL's bar) | P-LOOP: `a = 1`: `n' = 1.68561e4` |
| G-REC | each string at its file and line: the cell's row, DL2-WASH-1's strings, `J`, `N_meas`, `eta`, `d`, the masses, BDP's `0.186` | P-REC: `2.24` read as `2.25` |

## 4. Printed beside, deciding nothing

`F_susy = 3`, `1`; the constant width (BDP Eq. 167) against the running width at every point, the regime's measure; the two-copy travel;
lighter sources off; `q` off; each line at `a = 1` and `3.53`; `F_s`, `F_t` at `z_j = 0.1, 1, 3, 10, 30`; `min_z (W_j + Q_j)`; each row's
`sigma` at `Z_T`; `Sum SV_j` with `W_j = 0` against `N_j(Z0) - N_j(60)`.

## 5. Instrument

Kernel tier: hand-written WebAssembly on the processor (the lead's brief: processor only). A fork of lane W2 on pages of its own
(`fork_tf3/`: every fragment kept by digest, the memory line raised, one unit `g0_tf3walk.wat`: ten tables `H, W1..3, Q1..3, SV1..3`, the
pair, the read and `E` above, `$a_exp`), specified by `SPEC_S1X_AMEND8_A5.md` committed alone before the build; its referee `walkw_tf3.rs`
(kernel and platform modes); the builder `x_tf3.rs` in crate 4 (sources, rates, `F`, tables, the tail's tables, the general path); one
example `tf3`; the host `gate_w/tf3.mjs` (gates, read, loop, tail). Through the scheduler, its own data root. Cost: a cell is `3 x 2 x 1800
n_M` frames of the pair (`806,400` frame-steps), `24,000` thermal integrals and `3 x 4` tails; the read is `3` cells, the loop at most
`3 x (68 + 30 k + 12 m)` cells for `k` roots and `m` minima, the beside rows about `30`, the gates about `40`. Made twice in order, bytes
compared.

## 6. Owed beside every outcome

The supersymmetric off-shell amplitudes (here `F_susy` times the Standard Model's propagator structure); the flavour structure that fixes
`phi` (131).

## 7. Prior art

BDP hep-ph/0401240 (the subtracted rate); Plümacher hep-ph/9604229 (the reduced cross sections); Barbieri, Creminelli, Strumia,
Tetradis hep-ph/9911315; Engelhard, Grossman, Nardi, Nir hep-ph/0612187 (`PRIOR_ART.md` C16). The results note carries the pass of
`PRIOR_ART.md` and the searches.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-FIRST-VIOLATION-ONLY,
M-IDLE-CALIBRATED-TIMEOUT, M-JOINT-PASS-REGION, M-HUGE-TIMES-TINY, M-LOOP-BLIND, M-PROVENANCE-OVERREACH
- **M-SOLVED-THEN-PREDICTED.** DL2-WASH-1's rows and the loop's root are on the record and enter only as gates; the forecast counts zero.
- **M-BAR-FROM-THE-READ.** Edges `0`, `1`, `1/1.15`, `0.02`, `1/2`, `2`, the measured errors; none from a value of this stake.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Each plant is nonzero in the sector the plant acts on (tables, the pair, the
  rate, the tail, the records, the loop) and changes what its gate compares, with its failing number.
- **The regime.** Boltzmann statistics with BDP's subtraction and the running width, `c_N < 1`; `F_susy` in the supersymmetric limit.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row. **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's timeout senses nothing.
- **M-JOINT-PASS-REGION.** Each line takes one branch per table; the read states one for `phi` where the three agree, else SPLIT.
- **M-LOOP-BLIND.** "Loop" names the record's closed iteration of the join (`n'` against the excess); no holonomy is read.
- **M-PROVENANCE-OVERREACH.** A digest names the file it was taken of and nothing beside it.
- **M-HUGE-TIMES-TINY.** `exp` of a complete washout underflows to the exact `0`; every rate of the tail times `h_T` is at most `0.35`
  (at the cell `q_3(60) h = 0.076`, the third state's own washout at its peak `0.21`, `kappa h = 0.0098`); the sources enter from tables.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
