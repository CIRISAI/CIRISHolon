# FILL-WRITE-1, read: the first frame's write fills the heaviest state inside FIRST-FILL-1's bar on the certified kernel (W-INSIDE, `R_W = 0.998316`), and reproduces the derivation's `0.998384` (A-AGREES)

Stake `FILL_WRITE1_STAKE.md`, frozen at `ef0d5dbf` after one review (`fill_write1_prefreeze/`); amendment 1 (`FILL_WRITE1_AMEND1.md`,
`ebaac929`, committed alone before the rerun); the lane binding `engine/kernel/SPEC_S1X_AMEND8_A4.md` (`dedc6ee7`, committed alone
before any code). Builder `first_write1.rs` (`90fed199`); crate 4's `x_write1.rs`, `wframes` `fwcell`/`fwx`, host
`gate_w/fw1.mjs` (`5132d94a`; under amendment 1 `9b717890`). Kernel: lane W's certified `488faa8a`. Records:
`fill_write1_runs/` (`GATES_run1.txt`, `GATES.txt`, `READ1.txt`, `READ2.txt`). The read was made twice in order; the two files are
byte-identical (sha256 `57e84ad9...`). Kernel = referee (kernel mode) in every bit on all 11 cells of the read.

## The finding, at the cell's own length

The heaviest state written by the first frame (a third at each of tier one's frames 3, 6, 9, whole at frame 9), then walked by the
record's decays and inverse decays, leaves `A_W = +1.2518959e-3` against the filled start's `A2 = +1.2540075e-3`.

| line | branch | the number |
|---|---|---|
| W, FIRST-FILL-1's bar | **W-INSIDE** | `R_W = 0.9983161`, `tol_R = 7.717e-4`, `|R_W - 1| + tol_R = 2.456e-3 <= 0.01`; W9 order `1.0013`, `e = 2.523e-4`; A2 order `1.0011`, `e = 5.207e-4` |
| A, the derivation's `0.998384` | **A-AGREES** | `R_W - 0.998384 = -6.79e-5` against `tol_A + b_A = 2.683e-4 + 7.03e-5 = 3.386e-4` |

In the stake's words: W-INSIDE, "the first frame's write fills the heaviest state as FIRST-FILL-1 asks: run"; A-AGREES, "the walk
reproduces the derivation's number within `tol_A + b_A`". Both are the forecast branches.

## View P: the two parts

| part | walk | arithmetic (`RUN2.txt`) |
|---|---|---|
| (i) the write phase alone (handover at the filled run's own `x`) | `9.5129e-4` | `9.509e-4` |
| (ii) the handover alone, `1 - A2_W / A2` | `7.3282e-4` | `6.653e-4` |

The write phase agrees to `4e-7`. The handover sits at `7.33e-4`: the second calibration on the record, `A_1 / A2 = 3.357` per unit
offset, gives `7.31e-4`, the value the review's M2 named; the difference between the two calibrations is the term `b_A` carries.

## Beside, deciding nothing

| row | `R` | `tol_R` | branch it would fire |
|---|---|---|---|
| R-REF's other reference, `R_W' = A_W / A2_W` (`A2_W = +1.2530886e-3`) | `0.9990482` | `7.73e-4` | W-INSIDE |
| W9s, the write starting at frame 1 | `0.9979824` | `7.03e-4` | W-INSIDE |
| W9l, written evenly | `0.9986261` | `8.60e-4` | W-INSIDE |
| W3, whole at frame 3 | `0.9996867` | `1.00e-3` | W-INSIDE |
| width `a = 1` | `0.9981286` | `7.37e-4` | W-INSIDE |
| width `a = 3.53` (H0's first frame overfills the record's capacity there, B-OVERFULL `4.987`) | `0.9993878` | `9.36e-4` | W-INSIDE |

## Gates and plants (`GATES.txt`, run 2 under amendment 1)

XW2 (0) (20 DIGESTS rows), G-REDUCE (the whole-at-start write equals `fill_on` filled in every bit of `grid`, `g`, `w`, `wc`),
G-A2 (`+1.2540075e-3`, order `1.0011`), G-WRITE (`i_W = 1051` on both sides, `i_3 = 545`, `i_6 = 864` equal to
`partition_point(z_first sqrt(3k))`, `min |n_i - 3k|` at least `2.44e-4`; worst `3.58e-3` of the bound inside the write and
`1.21e-8` past it), G-RICH, G-K, G-REC: all green, every plant convicted (XW-P, P-REDUCE, P-A2-FILL `+5.4628779e-3`, P-W-STEP 559
points over, P-RICH `tol_R = 7.69e3` under the plant, P-K, P-REC). Run 1 (`GATES_run1.txt`) read P-RICH on the order clause alone and
missed it; amendment 1 reads it on the whole rule.

## What it says

The derivation (`FIRST_FILL_RATE_NOTE.md`, `FirstFillRate.lean`) said the first frame's write fills the heaviest state at the rate
FIRST-FILL-1 asks, and keeps `0.99838` of the filled excess. Walked on the certified kernel, the write keeps `0.99832`: inside the
bar by a factor of four, right-signed, and at the derivation's number within its own error. The fill is derived and run.

## Owed

The size of the excess: one tan beta (campaign 136) and the `Delta L = 2` washout (DL2-WASH-1, campaign 121). The bath's own
thermalisation at the first frame, 119's second read.

## Prior art

As `FIRST_FILL_RATE_NOTE.md`, "Prior art and convergent findings": the early wrong-sign part from an empty start and the thermal
initial abundance, Buchmüller, Di Bari and Plümacher (hep-ph/0401240, hep-ph/0406014, hep-ph/0205349), credited.
