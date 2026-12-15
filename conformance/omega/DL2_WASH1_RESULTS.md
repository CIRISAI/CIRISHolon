# DL2-WASH-1 results: the `Delta L = 2` washout on the walk's protected direction

Campaign 121, with 117. Stake `DL2_WASH1_STAKE.md` (frozen at `6ab32110`), amendment 1 (`69ce4893`), amendment 2 (`c2d7a2fb`).
Instrument: lane W2's fork `kernel_dl2.wasm` (`48932bc1`), its referee `dl2_ref` (kernel and platform modes), the builder
`dl2_wash1`, the host `gate_w/dl2.mjs` (`28f5821e`). Records: `dl2_wash1_runs/GATES_run3.txt`, `READ1.txt`, `READ2.txt`.

## The finding

**With the `Delta L = 2` washout of the three light masses on their own directions and the lighter heavy states' own on-shell
washout of the orthogonal direction added to the two-sector walk, the record's excess turns sign. All three lines fire W-ERASED
at the cell's own length, at `F_susy = 2`.** The read carries the washout of `perp` across to `p`. With the term on `p` alone
(`m1^2`, `perp` unwashed) the excess stands at `R2 = 0.99979`.

At the cell (`a = 1.1100728148769303`, `K = 2.8641865924810377`, `M = 1.7078e16` GeV, `kappa = 0.03936503864352331`, `z_B =
3.96122`), the terms-off reference is `A_off = +1.2540163e-3` (`e = 5.2173e-4`), the record's thermal cell at the cell's `K`
(amendment 1). With the terms on:

| line (switch-on on `perp`) | S-O2 (`perp = l2`): `R2`, `tol`, `A_on` | S-O3 (`perp = l3`): `R2`, `tol`, `A_on` | the line's branch |
|---|---|---|---|
| L-zB (`z_on = 3.9612`) | `-0.10005521`, `5.83e-4`, `-1.2547e-4` | `-7.0946e-4`, `1.116e-3`, `-8.897e-7` | **W-ERASED** |
| L-1 (`z_on = 3.991` / `22.402`) | `-0.10000512`, `5.82e-4`, `-1.2541e-4` | `-2.8286e-4`, `1.575e-3`, `-3.547e-7` | **W-ERASED** |
| L-3 (`z_on = 11.973` / `67.205`) | `-0.09486735`, `5.70e-4`, `-1.1897e-4` | `-2.8034e-4`, `1.589e-3`, `-3.516e-7` | **W-ERASED** |

- **The bracket.** The three switch-ons give one branch, so the read states it for the term: **W-ERASED**. On `l2` the excess
  turns sign and keeps `9.5 %` to `10.0 %` of the record's size, `166` to `172` tolerances from the nearest edge. On `l3` it is
  washed to `2.8e-4` to `7.1e-4` of the record's size, on the negative side, `0.18` to `0.64` tolerances from the edge `0`; the
  stake's order of tests puts `R2 <= 0` in W-ERASED.
- **Where the sign turns.** On the kernel, before the tail: the window to `Z1 = 60` already reads `-1.6470e-4` (S-O2, L-zB) and
  `-1.0762e-4` (S-O3, L-zB). The tail past `Z1` carries it to `Z_T = 1,966,080` with `e_T` at most `1.3e-7`.
- **The forecast** ("below the band in both primary rows, W-REDUCED or W-ERASED"): **met**, in both rows of all three lines.
- **Every cell** of the read: kernel = referee in kernel mode in every bit (G-K, 49 cells), platform referee = the builder's
  general path in every bit (G-PLAT), the tail in the host = the tail in the Rust referee (G-ARITH), on every row.

## What it gives the size of the matter excess, beside `K = 2.86`

The loop closes on the measured horizon at `K = 2.86` with the record's excess `+1.2540e-3` at the cell. With the `Delta L = 2` terms
on, the walk's excess at that same `K` is `-1.2547e-4` in the `l2` cut and `-8.90e-7` in the `l3` cut (L-zB): one tenth of the record's size with the opposite sign, or washed out. The stake's section 7 for W-ERASED: the factor
is printed (`R2` above), and the loop's root at that excess, with the masses against `1e14` GeV (`M / 1e14 = 170.78`, `M_2 =
4.279e15`, `M_3 = 7.623e14` GeV), is the next read.

**Owed, one run (campaigns 121 and 131):** the three-flavour walk on the physical densities, with the lighter states' own sourced
excess on `perp` (FIRST-HEAT-2 E1) and the `Delta L = 2` rate below the switch-on with its RIS subtraction, and the loop's root at
the excess it gives.

## Every branch that fired

**Primary width, `F_susy = 2`:** L-zB W-ERASED, L-1 W-ERASED, L-3 W-ERASED (six rows, each W-ERASED).

**Beside, deciding nothing** (`READ1.txt`):

| variant | L-zB | L-1 | L-3 | S-O2 `R2` (L-zB) | S-O3 `R2` (L-zB) |
|---|---|---|---|---|---|
| `F_susy = 3` | W-ERASED | W-ERASED | W-ERASED | `-0.06758` | `-2.04e-4` |
| `F_susy = 1` | W-ERASED | W-ERASED | W-ERASED | `-0.14900` | `-2.76e-3` |
| `sqrt(108.75 / g*)` | W-ERASED | W-ERASED | W-ERASED | `-0.09932` | `-6.92e-4` |
| `z_on,1 = 1` | W-ERASED | W-ERASED | W-ERASED | `-0.07639` | `-5.52e-4` |
| `a = 1` (`A_off = +1.1526611e-3`) | W-ERASED | W-ERASED | W-ERASED | `-0.09718` | `-7.72e-4` |
| `a = 3.53` (`A_off = +2.7844839e-3`) | W-ERASED | W-SPLIT (S-O2 W-ERASED, S-O3 W-REDUCED) | W-SPLIT (S-O2 W-ERASED, S-O3 W-REDUCED) | `-0.08478` | `-3.69e-5` |

At `a = 3.53` ("on H0's first frame, which at this width overfills the record's capacity") the S-O3 rows on L-1 and L-3 read `R2 =
+1.04e-5` and `+1.15e-5` with `tol = 2.5e-3` and `2.4e-3`.

- **S-R1, BCST's case-(a) limit** (`r_perp = 0`, the term `m1^2` on `p`): `R2 = +0.99978824`, `tol = 1.02e-3`, W-STANDS. The term on
  the direction the decaying state couples to spares the excess: a convergent finding with Barbieri, Creminelli, Strumia and
  Tetradis (hep-ph/9911315, section 4, case (a)), credited by name.
- **S-1F, the textbook single-flavour form** (`Q = I`, `m-bar^2`): the net is washed to exactly `0` in double precision, `R2 = 0`,
  `tol` undefined (`0/0`), W-NOT-READ. Against BDP Eq. (136): `exp(-integral from z_B of Delta W) = 1.12e-124`, below the double's
  range for the net.
- **The errata's exponents** from one stated `z_B = 4`: `77.79` (`M = 6.4268e15`) and `227.15` (`1.8767e16`) with `m-bar^2`; `0.1499`
  and `0.4379` with `m1^2`.
- **Per row at the cell:** `c_1 = 2.17932`, `c_2 = 34.7137`, `c_3 = 1093.67`; `r_p` over `[z_B, 60]` `0.51384`; `r_perp` over `[Z0, 60]`
  `21.648`, `21.582`, `15.787` (S-O2) and `288.69`, `61.494`, `30.904` (S-O3) on L-zB, L-1, L-3. The common excess at `Z_T` on rung
  128 (what the coupled form would differ on) and every row's `e(A_on)`, `e_T`, `e_rest` are in `READ1.txt`.

## The replay

The read was made twice, in order, on the certified fork (scheduler jobs `201700-431b03`, `2621` s, and `210042-0253ff`, `2259` s,
each at `0.1` GB): `READ1.txt` and `READ2.txt` are byte-equal, sha256 `851ac8ae81771e21ff5e400fe17151bdfde06e05303383e5ab9c2e703951c2ad`.

## Gates and plants (run 3, `GATES_run3.txt`, scheduler job `200654-0984eb`, `DL2 GATES GREEN`)

| gate | read | plant | |
|---|---|---|---|
| XD0 (a), (b) | 32 kept fragments, 0 differ; the base rebuilds `2275b5d1` | XD-P0; a digest identity | convicts |
| G-OFF | tables = `source(K)`'s and `om_perp = 0` in every bit at `K = 2.864`, `a = 1`, `a = 3.53` and the cell's `K`; `A` = `+1.2540024e-3`, `+1.1526611e-3`, `+2.7844839e-3` against the record | P-OFF-ON | convicts |
| G-QUAD | every term's trapezoid against `c (1/z_on - 1/Z1)` within its bound | P-DOUBLE | convicts |
| G-ONSHELL | `j = 2`: `|diff| 2.63e-6` against `5.49e-6`; `j = 3`: `4.92e-6` against `5.18e-6` | P-ONSHELL | convicts |
| G-GEN | `dl_net` = lane W in the fork = lane W in `488faa8a` in every bit; `exp(+-0) = 1.0` on the kernel and both referee modes | P-PROJ | convicts |
| G-PATH (a), (b) | the `A` channel's end states equal in bits; (b) in G-GEN | P-SWAP | convicts |
| G-FORM | (i) and (ii) within their bounds | P-PROJ-INV | convicts |
| G-ZB | Eq. (59)'s root `3.96108758574327` | P-ZB59 | convicts |
| G-ERRATA | `77.79`, `227.15`, `79.46`, `232.03` | P-ZB | convicts |
| XD1 (G-K) | the kernel = the referee in kernel mode, net and six end words | XD-P1; P-K (1 of 7 words) | convict |
| XD2 (G-PLAT) | the platform referee = the general path | XD-P3; P-PLAT (net `bedc3886fb580000` against `bedc3747ccf80000`) | convict |
| G-TAIL | every row green | P-TAIL-NM (`9.07e-7` against `8.38e-8`) | convicts |
| G-TAIL0 | the net moves `0` against `4.19e-8` | P-TAIL0 | convicts |
| G-ODE | every row agrees at the first `k` of its window clearing `10` tolerances | P-ODE-SIGN | convicts |
| G-ARITH | the tail, host = referee | P-ARITH | convicts |
| G-REC | 23 strings, 0 not found | P-REC | convicts |

Printed beside as controls under amendment 2: P-RK2 (contraction `4.01`, its step difference below G-TAIL0's bound) and XD-P2 (0
of 7 `OUT` words differ between the platform referee and the kernel on its table). Gates run 2 (`GATES.txt`, red: G-REC, P-RK2,
XD-P2) and run 1 (`GATES_run1_crash.log`) are on the record before amendment 2.

## The proposed `CAMPAIGNS.md` line for campaign 121

DL2-WASH-1 read (2026-12-14, `omega/dl2-wash1-run`, `conformance/omega/DL2_WASH1_RESULTS.md`; amendments 1 and 2; gates run 3
green with every plant convicting): with the `Delta L = 2` term on all three directions and the lighter states' on-shell washout of
`perp`, all three switch-on lines fire W-ERASED at the cell, `F_susy = 2`: `R2 = -0.100` (`l2`) and `-7.1e-4` (`l3`) on L-zB, the
forecast met; the term on `p` alone stands (`0.99979`, BCST case (a), convergent). Owed: the three-flavour walk on the physical
densities with the lighter states' own excess on `perp` and the rate below the switch-on, and the loop's root at its excess.
