# TF3-WALK-1: the three-flavour walk on the physical densities, with the full `Delta L = 2` rate, and the loop's root

Campaigns 121 and 131. Draft for review; no instrument exists and no value of it has been computed. Records: `conformance/omega/tf3_walk1_runs/`.

## Seen

DL2-WASH-1 (`DL2_WASH1_STAKE.md` with amendments 1 and 2; `DL2_WASH1_RESULTS.md`; `dl2_wash1_runs/READ1.txt`): at the cell, `A_off =
+1.2540163e-3`; with the low-energy `Delta L = 2` term and the lighter states' on-shell washout of `perp`, W-ERASED on all three switch-on
lines, `A_on = -1.2547087e-4` (`perp = l2`, L-zB) and `-8.8967966e-7` (`l3`); the window to `z = 60` already negative; S-R1 stands
(`0.99979`). Its owed run is this one. The loop (`CELL_WIDTH1_STAKE.md`; `x_join.rs`): `n' = a (d / eta) A(kappa(n'))`, `kappa = c y^2
sqrt(n' / h)`, `M = M_Pl / sqrt(h n')`, `r = J / (n' N_meas)`; at the cell `n' = 20356.383029616172`, `r = 1.597`
(`FIRST_HEAT3_CELL_RESULTS.md`). BDP hep-ph/0401240 Appendix A, Eqs. (166) to (172), (185), (190), (193), (202), (212), (213), (215),
opened at the PDF (`sha256 86e20748...`); Plümacher hep-ph/9604229 Eqs. (9), (10), (28) to (30). FIRST-HEAT-2 E1 (the lighter states,
filled, short by `580` and `10.8` alone).

## 0. The spine

`CIRISHolon.StraightLine.step5_no_change_no_matter`: with one travel per sector, a read unchanged from frame to frame leaves the sectors
with one count; changing reads put them one frame apart. Here the travel is one map on the pair of sectors (the `Delta L = 2` processes
turn leptons into antileptons). The first clause holds for it: with reads `R` keeping the trace and the start, the frame `(R x 1) E (1 x
R)` iterated from a symmetric start leaves a sector-symmetric state before the last read, so the counts agree. G-SYM reads it with the
read off. The case the run looks at is the second clause with the joint travel.

## 1. The carrier

Per sector `s` (lepton `l`, antilepton `b`) the excess `n_s` is a real symmetric `3 x 3` matrix in the lepton directions `(l1, l2, l3)`
the three heavy states couple to (one Dirac mass, `first_heat2_prefreeze/REVIEW.md` M4): `M_j = M m1 / m_j`, `K_j = K m_j / m1`, `z_j =
z m1 / m_j`, all three filled at `Z0` (the record's start). The record's grid, `edges_tau` rungs `32, 64, 128`, `p = 0.5`, the cell
(`a = 1.1100728148769303`, `K = 2.8641865924810377`, `M = 1.7078e16` GeV, `kappa = 0.03936503864352331`), tan beta `50`. One frame is
`R_b`, then `E` on the pair, then `R_l` (the lepton evolve-then-read, the antilepton read-then-evolve, as the record).

- **The read** on the direction `t = (sqrt p, sqrt(1 - p) cos phi, sqrt(1 - p) sin phi)`: `n += (exp(-kappa h) - 1)(t u^T + u t^T - 2
  alpha t t^T)`, `u = n t`, `alpha = t . u`. At `p = 0.5`, `phi = 0` it is the record's read on `(l1, l2)` term for term (`c = (A - B)/2`).
  `phi`, the direction of the read's `perp` part between `l2` and `l3`, is campaign 131's; **three lines read it: `phi = 0`, `pi/4`,
  `pi/2`.**
- **The travel `E`, exact over a frame.** Per element `ab`, with `e = exp(-(w_a + w_b)/2)`, `g = exp(-(q_a + q_b)/2)` over the frame and
  `delta = n_l - n_b`: `n_l <- (n_l e + s) - (delta/2) e (1 - g)`, `n_b <- (n_b e + s) + (delta/2) e (1 - g)`, `s = sv_a / 2` on the
  diagonal. This is `sigma = n_l + n_b` washed by `w` and fed by the whole source, `delta` washed by `w + q` (BDP Eqs. 205 to 213: the
  `Delta L = 2` processes wash the net and keep the sum). One decay feeds one sector, `g/2` each, so `A = 2 f(128) - f(64)`, `f = n_M
  Tr(n_l - n_b)` in units of `N_eq(0)` (the record's `A_phys`).
- **`w_j`**, the inverse decays of state `j` on `l_j`: `(m1 / m_j) W(z_j; K_j)`, `W(z; K) = (K/4) z^3 K1(z)` (`w_1` is the record's `W`).
  **`sv_j`**, the record's source `g_j = (m1 / m_j) D_j(z_j) x_j`, `x_j` by the record's exponential integrator in `z_j` on the record's
  grid (at `j = 1` it is `walk::source(K)` in every bit), washed by `w_j`.
- **`q_j = Delta W_j(z) F_j(z)`**, the `Delta L = 2` rate on `l_j` from `N_j` alone (orthogonal directions: no `N_i`-`N_j` interference),
  at every `z` (no switch-on). `Delta W_j = c_j / z^2`, `c_j = omega_f (M / 1e10 GeV)(m_j / eV)^2` (DL2-WASH-1's, `F_susy = 2`).
  `F_j(z) = (1/16) Int_0^inf dpsi psi^4 K1(psi) G(psi^2 / z_j^2)`, the thermal average (Plümacher Eqs. 9, 10; `sigma-hat = |M|^2_av /
  (8 pi s)`) of `G(x) = (S + T)/(4 x^2)`, `x = s / M_j^2`, from the Born amplitudes with one Majorana state (derived here, `C = 3`, `C' =
  3/2` fixed by BDP Eq. 202):
  `S = (x^2/2)(B - (pi/c) delta(x - 1)) + (2/D)(x - (1 + x) ln(1 + x)) + x - ln(1 + x)` (s and u channels, `l phi-bar <-> l-bar phi`),
  `T = x (x/(1 + x) + 2 ln(1 + x)/(x + 2))` (t and u channels, `l l <-> phi-bar phi-bar`; BDP Eq. 193), `B = 1/((x - 1)^2 + c^2 x^2)`,
  `1/D = (x - 1) B`. The RIS subtraction is BDP's (Eq. 185, `(1/D^2 + 1/R^2) -> (1/D^2 + 1/R^2) - (pi/c) delta(x - 1)`). The width runs
  with `s` (`c x`, two massless decay products), so `G(0) = 1` exactly and `q_j -> Delta W_j` at low temperature (`G = 1 - x/6 + O(x^2)`,
  `F = 1 - 4/z_j^2 + ...`); `c = Gamma_j / M_j = y^2 / (4 pi)` (the supersymmetric width, doubled), `y^2 = m_j M_j / v_u^2 = m1 M /
  v_u^2 = 1.2641` at the cell, one value for all three. With `1/D^2` in place of the subtracted `B`, `S` is Plümacher's Eq. (28) bracket (`a_j = 1`).
- **The tail** past `Z1 = 60` to `Z_T = 60 x 2^15`: per rung, the frame's generator to second order, `Y' = L0 Y + S + (C Y + C_S)/(2 n_M
  z)`, `L0 = L_Rl + L_E + L_Rb`, `C = [L_Rl, L_E] + [L_E, L_Rb]` (BCH of `R_l E R_b`; `h = 1/(n_M z)` on `edges_tau`), RK4 at step `1/4`,
  `g_j` and `F_j` from tables on the step's points to `z_c = 1440` (`z_3 = 64.3`), past it `F_j = 1 - 4/z_j^2 + 1152 g2 / z_j^4` (`g2 = (71/12 - 3 (1 + c^2)/2)/4`) and `g_j =
  0` with their remainders bounded and added to `tol` (`e_rest`). Richardson on the carried `f`.

## 2. The read and the bar

At the cell's `n'`: `A_on` (every term), `A_off` (`w_1` only, the record's cell; DL2-WASH-1 amendment 1), `R3 = A_on / A_off`, `tol =
e(A_on) + e(A_off) + e_T + e_rest`, `e = |r_top - r_mid| / |r_top|`. On each line the first that holds:

| branch | condition |
|---|---|
| W-NOT-READ | a gate red, or `tol > 0.02` |
| W-STANDS | `|R3 - 1| <= tol` |
| W-RAISED | `R3 > 1 + tol` |
| W-BAND | `R3 >= 1/1.15` |
| W-REDUCED | `R3 > 0` |
| W-ERASED | otherwise |

**The loop, on each line.** `f(n') = n' - a (d / eta) A_on(n')`, `A_on` walked directly at `kappa(n')`, `M(n')` (every rate and `c`
moved with it), scanned at `n' = 2^k`, `k = 0..33`, each sign change with `A_on > 0` bisected to `2^-30` in `ln n'`; the largest root
`n*`; scan points with `c >= 1` (BDP Eq. 216, `delta = 1`) are printed and carry no root. `r = J / (n* N_meas)`: L-MET `r` in `[1/2,
2]`; L-LOW `r < 1/2`; L-HIGH `r > 2`; L-NO-ROOT no root with `A_on > 0`. The edges are FRAME-JOIN-1's J1. The read states a branch for
`phi` only where the three lines fire one. **Forecast (counts zero):** W-ERASED and L-NO-ROOT on all three lines.

## 3. Gates (red means no read) and plants

| gate | green when | plant, failing number |
|---|---|---|
| **G-DL2** (first) | in the record's normalisation (two-copy travel, `g` a sector, `A = (2 f(128) - f(64))/2`), lighter sources off, DL2-WASH-1's low-energy terms and switch-ons in `w`: `phi = 0` and `pi/2` give DL2-WASH-1's `A_on` for S-O2 and S-O3 on its three lines and its `A_off`, each within `e + e_DL2 + e_T + e_T,DL2` relative | the read on `t` with `sqrt(1 - p)` dropped: `A` moves by its own size |
| G-PHYS | coupling off, lighter off: the physical walk's nets are the two-copy nets times `0.5` in every bit | P-PH: `s = sv` in place of `sv/2`: factor `2` |
| G-SYM | read off: `Tr n_l = Tr n_b` in every bit, coupled and every source on | P-SYM: the lepton's `sv_1` raised one ulp: nonzero |
| G-SRC | `j = 1` tables equal `walk::source(K)`'s in every bit; `w_j` equal DL2-WASH-1's on-shell term in every bit | P-SRC: `m1 / m_j` dropped: `sv_j` off by `m_j / m1` |
| G-AMP | `S` and `T` against Simpson over `u` of `3 (s + u)(Re P_s + 1/(u - M^2))^2` and `(3/2) s (1/(t - M^2) + 1/(u - M^2))^2` (with `|P_s|^2` in closed form), relative `1e-10` at 12 points of `x` off the pole | P-AMP: `T`'s `2` on the log as `1`: off by `x/6` at small `x` |
| G-THERM | `F_j` at `z_j = 60` against `1 - 4/z_j^2 + 1152 g2 / z_j^4` within `92160 |g3| / z_j^6` (`g3 = (83/15 - 14 (1 + c^2)/3)/4`); `F` at `c`, `c/2`, `c/4`, `c/8` at `z_j = 1` converges (`|F(c/4) - F(c/8)| <= 0.6 |F(c/2) - F(c/4)|`, first order `0.5`) | P-RIS: the subtraction dropped: `F` grows as `1/c`, ratio `2` |
| G-TAIL, G-TAIL0, G-ODE, G-ARITH | DL2-WASH-1's bars, on this tail (G-ODE on the walk's frames over `[60, 120]` with the sources continued) | DL2-WASH-1 amendment 2's P-TAIL-NM; P-TAIL0; P-ODE-SIGN; P-ARITH |
| G-K, G-PLAT, XD0 | kernel = referee (kernel mode) in every `OUT` bit; referee (platform) = the builder's general path in every bit; kept fragments by digest | P-K (last `OUT` word to its next `f64`); P-PLAT (`q` read one frame late); one byte |
| G-LOOP | every term off but `w_1`, the loop reproduces `n' = 20356.383029616172` within `1e-5` relative (FIRST-HEAT-3 G-CELL's direct bar) | P-LOOP: `a = 1`: `n' = 1.68561e4` |
| G-REC | each string at its file and line: the cell's row, DL2-WASH-1's `A` strings, `J`, `N_meas`, `eta`, `d`, the masses, BDP's `0.186` | P-REC: `2.24` read as `2.25` |

## 4. Printed beside, deciding nothing

`F_susy = 3`, `1`; the constant width (BDP Eq. 167); the two-copy travel; lighter sources off; `q` off (the lighter sources alone); each
line at `a = 1` and `3.53`; `F_j(z)` at `z_j = 0.1, 1, 3, 10, 30`; each row's `sigma` at `Z_T` (the sum the coupling keeps).

## 5. Instrument

A fork of lane W2 on pages of its own (`fork_tf3/`: every fragment kept by digest, the memory line raised, one unit `g0_tf3walk.wat`
with ten tables `H, W1..3, Q1..3, SV1..3`, the pair of states, the read and `E` above, `$a_exp`), specified by `SPEC_S1X_AMEND8_A5.md`
committed alone before the build; its referee `walkw_tf3.rs` (kernel and platform modes); the builder `x_tf3.rs` in crate 4 (sources,
rates, `F_j`, tables, the tail's tables, the general path); one example `tf3` (tables, referee, tail); the host `gate_w/tf3.mjs` (gates,
read, loop, tail). Processor only, through the scheduler, its own data root. The read is made twice in order and the bytes compared.

## 6. Owed beside every outcome

The supersymmetric off-shell amplitudes (here `F_susy` times the Standard Model's propagator structure); the three heavy states' own
CP-odd terms at `O(h^4)` (zero for one Dirac mass, FIRST-HEAT-2 R E2); the flavour structure that fixes `phi` (131).

## 7. Prior art

BDP hep-ph/0401240 (the subtracted rate, Eqs. 185 to 215); Plümacher hep-ph/9604229 (the reduced cross sections); Barbieri, Creminelli,
Strumia, Tetradis hep-ph/9911315; Engelhard, Grossman, Nardi, Nir hep-ph/0612187 (`PRIOR_ART.md` C16). The results note carries the
pass of `PRIOR_ART.md` and the searches.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-FIRST-VIOLATION-ONLY,
M-IDLE-CALIBRATED-TIMEOUT, M-JOINT-PASS-REGION, M-HUGE-TIMES-TINY, M-LOOP-BLIND, M-PROVENANCE-OVERREACH
- **M-SOLVED-THEN-PREDICTED.** DL2-WASH-1's rows and the loop's root are on the record and enter only as gates; the forecast counts zero.
- **M-BAR-FROM-THE-READ.** Edges `0`, `1`, `1/1.15`, `0.02`, `1/2`, `2`, the measured errors; none from a value of this stake.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Each plant is nonzero in the sector the plant acts on (tables, the pair, the
  rate, the tail, the records, the loop) and changes what its gate compares, with its failing number.
- **The regime.** Boltzmann statistics with BDP's subtraction, the running width, `c < 1` for the loop; `F_susy` in the supersymmetric limit.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row. **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's timeout senses nothing.
- **M-JOINT-PASS-REGION.** Each line takes one branch per table; the read states one for `phi` only where the three agree.
- **M-LOOP-BLIND.** "Loop" names the record's closed iteration of the join (`n'` against the excess); no holonomy is read.
- **M-PROVENANCE-OVERREACH.** A digest names the file it was taken of and nothing beside it.
- **M-HUGE-TIMES-TINY.** `exp` of a complete washout underflows to the exact `0`; every rate of the tail times its step `1/4` stays
  below `0.1` (`q_3(60) = 0.30`, `w_3` at its peak `0.21`, `kappa = 0.039`); the sources enter from tables, never through a stiff step.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
