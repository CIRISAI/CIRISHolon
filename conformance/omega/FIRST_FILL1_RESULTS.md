# FIRST-FILL-1, read: at the paper's Yukawa rate the empty first frame leaves the wrong sign (Y-FLIPS); the filling asks for a rate 428 times the paper's, equal to the expansion at the first frame (G-MORE, `G* = 1`)

Stake `FIRST_FILL1_STAKE.md`, frozen at `be5e791f`; amendment 1 (`FIRST_FILL1_AMEND1.md`, `de2a1a28`, committed alone before the
rerun); the lane binding `engine/kernel/SPEC_S1X_AMEND8_A3.md` (`d87f6aa2`, committed alone before any code). Instrument committed
before any gate: the builder `examples/first_fill1.rs` (`e50356cd`), crate 4's `x_fill1.rs`, `wframes`' modes and the host
`engine/kernel/gate_w/ff1.mjs` (`125cc8a6`; the host's change under amendment 1 at `477d6cff`). Kernel: lane W's certified
`488faa8a`. Records: `conformance/omega/first_fill1_runs/` (`SOURCE.txt`, `COST.txt`, `GATES_run1.txt`, `GATES.txt`, `READ1.txt`,
`READ2.txt`). Both read passes were made in order, and the two files are byte-identical (sha256 `a6addc4d...`). The kernel equals the
referee in kernel mode in every bit on all 231 cells of the read.

## The finding, at the cell's own length (`a = 4 sqrt(ln 2) / 3`)

In a bath held thermal from the first frame, the heaviest state starts empty. The walk's Yukawa rate (Besak and Bödeker's leading-order
2 to 2 rate, Eq. 29, at the unified coupling held flat) is `G_Y = 2.3377e-3` of the expansion at the first frame. It fills the state
only partly before it decays: `N_N / N_eq = 0.087` at `z = 0.33`, `0.25` at `z = 0.67` and `0.76` at `z = 1.34`. The empty start then
leaves the excess with the wrong sign.

| line | branch | the number |
|---|---|---|
| Y, the paper's rate | **Y-FLIPS** | `R_fill = A_X / A2_X = -1.9511436`, `tol_R = 2.8176e-3`, `692.5 tol_R` from the nearest edge. `A_X = -2.3758929e-3` (order `1.0213`, `e = 9.2443e-4`); `A2_X = +1.2176925e-3` (order `1.0011`, `e = 5.1965e-4`) |
| G, the rate the walk asks for | **G-MORE** | `G* = 2^0 = 1`: the filling asks for a rate equal to the expansion at the first frame. `G* / G_Y = 427.77`, the factor asked of the owed rates (`F_susy`, `F_U`, the gauge class) |

In the stake's words:
- **Y-FLIPS:** "the rate leaves the wrong sign, as the empty start does: at the paper's rate the heaviest state's filling is the first
  frame's state, campaign 122's".
- **G-MORE:** "the filling asks for more than the paper's rate: `G* / G_Y` is the factor the owed rates (`F_susy`, `F_U`, the gauge
  class) are asked for, to a factor 2".

Both are the forecast branches. The forecast's "`G* / G_Y` of order ten" did not come out; the factor is `428`.

A rate that grows as `T` is slower than the expansion at the first frame and overtakes it frame by frame, as `G sqrt(n)`. At `G* = 1`
it equals the expansion at frame 1 and is `90.5` times it at frame 8192 (`z = 0.95`). Under it the empty state is `63 %` filled by
`z = 0.021` and `99.95 %` by `z = 0.084`.

## Line G, point by point (the cell)

"Inside" means `|R_fill - 1| + tol_R <= 0.01`, the record's `G6_RICH`.

| `G` | `R_fill` | `tol_R` | inside |
|---|---|---|---|
| `2^-16` | `-2.3535` | `2.11e-3` | no |
| `2^-8` | `-1.7102` | `3.28e-3` | no |
| `2^-6` | `-0.4899` | `6.26e-3` | no (G-RICH false near the crossing; decides nothing) |
| `2^-5` | `+0.2362` | `8.88e-3` | no |
| `2^-3` | `+0.8921` | `3.76e-3` | no |
| `2^-2` | `+0.9658` | `3.00e-3` | no |
| `2^-1` | `+0.99168` | `2.07e-3` | no (`0.0104`) |
| **`2^0`** | **`+0.99827`** | **`4.89e-4`** | **yes**; inside at every point to `2^16` |
| `2^4` | `+0.999975` | `4.14e-5` | yes |
| `2^16` | `+0.9999998` | `4.42e-5` | yes |

The crossing of zero lies between `2^-6` and `2^-5`. G-RICH holds at every point from `k* = 0` to `16`.

Printed beside:
- **`G*` against `1`:** `<= 1`.
- **`G*` with "inside" at the measured `tol_R` alone:** `2^4`.
- **`A2_X / A2`,** what the rates do to the record's filled excess: `0.9710` at `G_Y`; it falls to `0.551` at `2^16` (`A2_X =
  +6.914e-4`, `READ1.txt` line 39).

## The frames (the cell)

| H0's frame `n` | `T` (GeV) | `z` | `Gamma_D / H` | `Gamma_Y / H` | `Gamma_fill / H` at `G*` | `Gamma_tau / H` |
|---|---|---|---|---|---|---|
| 1 | `1.6353e18` | `0.0104` | `1.63e-6` | `2.34e-3` | `1.00` | `4.11e-4` |
| 16 | `4.0882e17` | `0.0418` | `1.04e-4` | `9.35e-3` | `4.00` | `1.64e-3` |
| 256 | `1.0220e17` | `0.167` | `6.50e-3` | `3.74e-2` | `16.0` | `6.58e-3` |
| 4096 | `2.5551e16` | `0.668` | `3.54e-1` | `1.50e-1` | `64.0` | `2.63e-2` |
| 8192 | `1.8067e16` | `0.945` | `9.12e-1` | `2.12e-1` | `90.5` | `3.72e-2` |

Every power of two from 1 to 8192 is in `READ1.txt` lines 45 to 58.

The heavy state's occupation `N_N / N_eq` (lines 59 to 61):

| `z` | `0.021` | `0.084` | `0.334` | `0.668` | `1.338` | `2.675` |
|---|---|---|---|---|---|---|
| empty, `G_Y` | `0.0023` | `0.0165` | `0.0869` | `0.251` | `0.755` | `1.159` |
| filled, `G_Y` | `1.0001` | `1.0017` | `1.026` | `1.092` | `1.239` | `1.173` |
| empty, `G* = 1` | `0.633` | `0.9995` | `1.0016` | `1.0029` | `1.120` | `1.170` |

## The rows beside, and the widths beside (deciding nothing)

| width | line Y | line G | row S | row 12 | `z_Y = 0.1` | `z_Y = g_U` |
|---|---|---|---|---|---|---|
| **cell** | Y-FLIPS `-1.9511` | G-MORE, `G* = 1`, `427.77` | Y-NOT-READ (`tol_R 0.333`; `R -6.20`) | Y-FLIPS `-2.1829` | Y-FLIPS `-2.2902` | Y-FLIPS `-1.9920` |
| `a = 1` | Y-FLIPS `-1.9538` (`714.4 tol_R`) | G-MORE, `G* = 1`, `410.16` | Y-NOT-READ (`R -6.19`) | Y-FLIPS `-2.1857` | Y-FLIPS `-2.2931` | Y-FLIPS `-1.9947` |
| `a = 3.53` (on H0's first frame, which at this width overfills the record's capacity) | Y-FLIPS `-1.9042` (`567.5 tol_R`) | G-MORE, `G* = 0.5`, `318.74` | Y-NOT-READ (`R -6.19`) | Y-FLIPS `-2.1361` | Y-FLIPS `-2.2404` | Y-FLIPS `-1.9455` |

- **Row S** (the added rate also in each sector's source, ruling R-SRC's other choice) would fire Y-NOT-READ at every width. Its empty
  run's Richardson order is `0.906`, with `e = 5.3e-2`, inside `0.1` and above the `1 %` ceiling. Its `R` is printed: `-6.2`. The
  scatterings' source deepens the early sign under either choice.
- **Row 12** puts Table 2's 1 to 2 rate in place of the record's `D` for `z <= 1` (`G_12 = 1.0287e-3`). Rows `z_Y = 0.1` and
  `z_Y = g_U = 0.7065` move the switch-off. Each fires Y-FLIPS.

## Every gate and plant

`GATES.txt`, run 2, under amendment 1:
- **XW2 (0):** 19 DIGESTS rows. The two new `x_fill1.rs` spans equal `git show e50356cd:...first_fill1.rs` lines `11-14` and
  `16-173`. XW-P-F1a convicts.
- **G-ZERO** (plant P-ZERO-ON convicts: the `g` table's FNV `9164ba24...` against `5d6c6770...`):
  - The late empty starts reproduce `-1.8988103e-5` and `-1.4450308e-3`.
  - The empty starts at `Z0` reproduce `-2.9549530e-3` (the cell, at `K = 2.864`), `-2.7193110e-3` and `-6.4239781e-3`.
  - Every `g`, `w`, `wc` table equals `late_on`'s in every bit.
- **G-A2** (plant P-A2-FILL convicts: `+5.4628779e-3` against the arithmetic's `+5.46e-3`): `+1.2539937e-3` (the cell, at `K =
  2.864`), `+1.1526444e-3`, `+2.7845896e-3`, each within half a unit of the last printed figure, order `1.0011`.
- **G-FAST** (plant P-FAST-OFF convicts: `R = -2.356`): `R_fill = 0.99999981` at `G = 2^16`, against `tol_R + b_F = 4.43e-5` (`b_F
  = 1.44e-7`).
- **G-INT** (plant P-INT-EULER convicts: 7,959 points over): worst `0.167` of the bound.
- **G-X** (plant P-X-DM convicts): `N_c` from `1145` to `1199`, worst `6.8e-4` of the bound, at six points.
- **G-RICH's plant P-RICH** (amendment 1, read on a pair) convicts: `tol_R = 1.8e5`.
- **G-K** (plant P-K convicts): 17 of 17 cells in the gates, and 231 of 231 in the read.
- **G-ARITH** (plant P-LOG convicts): every closed form within `64 x 2^-52` of the referee's.
- **G-REC** (plant P-REC convicts): 32 of 32 strings at their files and lines.

## Three things to say plainly

1. **The two gate rows at the cell are read at `K = 2.864`, and the read at `K = 2.8641865924810377`.** These are G-ZERO (ii) and
   G-A2, under amendment 1. FIRST-HEAT-3's cell read (amendment 5) was made at `K = 2.864` (`first_heat3_run/a_cell/A2_READ1.txt`
   line 1). The cell's `K = 2.8641865924810377` is the `K` of its width row's fixed point (`FIRST_HEAT3_CELL_RESULTS.md`). On the first
   gate run the two rows, read at the cell's `K`, gave `-2.9550604e-3` and `+1.2540075e-3` against the record's `-2.9549530e-3` and
   `+1.2539937e-3` (`GATES_run1.txt`).
2. **The gap that difference makes in FIRST-HEAT-3's `A` at the cell.** The filled first frame, `A2`, is `+1.2540075e-3` at the cell's
   `K` against the record's `+1.2539937e-3` at `2.864`: `1.4e-8` absolute, `1.1e-5` relative. Amendment 5's bar there was `1.0424e-3`,
   so the gap is `1.1e-5` of that bar, and FIRST-HEAT-3's branch at the cell (A-HOT-OWED) is not moved by it.
3. **Numbers of the deciding cells printed before the read.** `COST.txt` printed `A_X = -2.3758929e-3`, line Y's empty run at the
   cell's `G_Y`. G-RICH's clean pair in `GATES.txt` is line Y's cell itself, and printed its orders, errors and `tol_R = 2.8176e-3`,
   though not `R`. G-FAST printed line G's point `2^16`. These were seen before the read was queued, and the read was made as staked,
   with nothing changed after them.

## What it says

**The smallest piece.** In a hot bath every particle is made and unmade at some rate. If that rate is slower than the universe's
expansion, the particle never catches up with its equilibrium number. At the walk's first frame, the heaviest state's own Yukawa
reactions run at a quarter of a percent of the expansion. They pick up as the universe cools, but by the time the state starts to decay
it is only three-quarters filled. A state that fills that late makes the early, opposite-sign part of the excess, and the walk keeps that
part (FIRST-HEAT-1). So the excess comes out with the wrong sign.

**The number.** To fill the heavy state in time, the walk needs a rate that keeps pace with the expansion at the first frame, `G* = 1`.
That is 428 times the paper's leading-order Yukawa rate carried to the first frame.

**What can supply it.** The owed rates are named in the stake:
- the gauge class: the sixteen's charges under the unified vectors above `M_U`, at order `alpha_U^2 T`, with `G` near `4.7e-4` before
  its charge factors;
- `F_susy`, the MSSM's channels and the partner's own filling;
- `F_U`, the unified theory's plasma.

Under Y-FLIPS the heaviest state's filling is the first frame's own state, which campaign 122 writes down. The record's filled start
(A2) is that state.

## Owed, each a run

- The rate `G* / G_Y = 428` asked of the gauge class above `M_U`, `F_susy` and `F_U`, each one number against it (campaigns 119, 117).
- The bath's own thermalisation at the first frame, 119's second read.
- The first frame's state, with the heaviest state filled (campaign 122).
- The rate across `T ~ M`; the `Delta L = 1` scatterings in the washout (row S's form reads NOT-READ at the record's ceilings, and its
  rungs are owed a finer ladder); campaign 121's `Delta L = 2` term; JOIN-RATE-1's H-HALF carried to the reader.

## Prior art

- The production rate is Besak and Bödeker's (arXiv:1202.1288v2); reproducing it at the walk's couplings is credited to them.
- The empty start's early sign is Buchmüller, Di Bari and Plümacher (hep-ph/0401240), and Nardi, Nir, Roulet and Racker
  (hep-ph/0601084).
- That a thermal start at `T >> 1e15` GeV is not reached by Standard Model rates is the record's own statement (`CAMPAIGNS.md` 119).
  The read gives it a number for the heaviest state.
