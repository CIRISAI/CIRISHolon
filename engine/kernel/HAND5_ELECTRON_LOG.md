# HAND-5 electron: the log

Branch `hand1/h5-electron`, worktree `.claude/wt-h5e`. Contract `engine/kernel/SPEC_HAND5_ELECTRON.md` (acdf883a);
its review and amendment 1 (85909b69). Records in `conformance/unify/hand5_runs/ELECTRON_*`.

## Built

- Instrument `holon_unify::hand5e` + `examples/hand5e_checks.rs` (`carrier g2 g3 g4 g5 g6 g6scan g7w g9`).
- Bit referee `holon_kernel_ref::h5e`, pin writer `examples/pin_h5e.rs`, G1(d) `examples/check_h5e_ref.rs`.
- Kernel `kernel_h5e.wasm` sha256 `fce15ab3...` (build `build_h5e.sh`: src/ minus 00_memory, h5e/00_memory (502 pages),
  L2's c0_beat2/c1_table_l2 from f6db6910, h5e/f0_h5e.wat). Pins `pins_h5e.json` `8871f8ef...`.
- Device fork `h5e/gpu/`: translate.mjs (L2's translator with this tier's roots and `select`), h5ert.cuh (the map with
  page 501: header/OUT/PART/SIGOUT private, WORK aliased onto L2 WORK), h5egpu.cu, h5egpu_lib.mjs, gate_h5egpu.mjs,
  build.sh. Translation runs (128 functions); nvcc not yet run.

## Gates read (no staked read taken)

| gate | number | result |
|---|---|---|
| carrier W = hand5::Carrier | 0 at 600 points | PASS |
| H5E-G1(a) kernel = referee bits | sigma 5,632, point 2,630, dir 32, refuse 9; 0 differing | PASS |
| H5E-G1(b) regime | 0 imports, 502 pages | PASS |
| H5E-G1(c) L2's pins on the fork | 13,957 calls, 0 differing | PASS |
| H5E-G1(d) platform referee vs instrument | Sigma 5e-15; g within 1.9e-2 of bar at lam 0.25, 1, all plants; at lam 0 g 126x the bar at L2's special point (0, pi/3 - 1e-7, 0), Sigma there 3.9e-10 | FAIL at one point (reported to lead) |
| H5E-G2(a) | Sigma 1.29e-14; g 5.0e-2 of the scaled bar | PASS |
| H5E-G2(b) mirror vs Route R reversed | 4.37e-12 at |l| = 4.1e-3 (abs diff ~ 1e-16 |l|^-4: cancellation, order of products differs) | FAIL (reported) |
| H5E-G3 frame Ward | 7.9e-16 (P), 1.4e-15 (rev) | PASS; NOE, P-W2 caught 0.118; MIRORD missed 8.8e-16 (reported: a valid chain) |
| H5E-G4 vs time domain | 5.2e-15 | PASS; LEFTE0 0.46, SWAPB 4.6, NOEPAIR 0.19 caught |
| H5E-G5 origin slope | -1.0009 (>= -1.5) | PASS |
| H5E-G6 | links 1.2e-13; scalar with minus sign 0.11 at q = 0.05, linear in q (1.1e-3 at 5e-4) | FAIL scalar line (reported) |
| H5E-G7w second-order Ward | 7.7e-15 | PASS; NOE2 caught 0.51 |
| MIRORD on G2(b) | 2.07 | CAUGHT |

Departures: one build of kernel_h5e.wasm (1 s) and one translation were run outside the scheduler.

## Amendment 2 (152d4d98), the gates read under it (`ELECTRON_amend2_gates.txt`): all green, every plant caught

G6: scalar minus-sign residual 0.9456 of 3q (1.418e-2 at q = 5e-3, 1.417e-3 at 5e-4), plus sign >= 1.996 |V|, links
1.3e-13; P-W8 caught (5.998 at both q). G2(b): 9.48e-4 of its arithmetic bar (n = 218); MIRORD 3.95e8 of it. G1(d):
lambda = 0 at 0.194 of its bar on points inside F (as L2G2(b)), all plants <= 1.9e-2. G2(a), G3, G4, G5, G7w as before.
Departures: `target-h5e` (537 MB) kept as the build dir; one `g2at` read (seconds) run outside the scheduler.

## The device

H5E-G1 on the device: 5,632 sigma and 2,630 point pins, 0 differing, no error flags. GP2 caught (every call differs).
A level-1 production run at the staked `lambda = 1` was made before the gates (two launch shapes); only its bits were
compared (24 of 24 totals equal) and its audit read (green); no value of it was read. From here every shape, speed or
cost check uses `lambda = 0` or `0.3` until G-W1's electron clause is green and both P-W9 plants are caught.

## Device stages

- GP7 caught: trap flag set, run void, exit 9 (`ELECTRON_GP7.txt`).
- Level-2 speed read at lambda = 0: X = 0.02046959499809972, 0.020469599955536717, 0.020469595839593492 against Route R's
  0.0204695950, 0.0204696000, 0.0204695958 (every axis within 4.5e-11), 11,400,000 points in 218.5 device-seconds
  (52,200 points/s), audit green (`ELECTRON_L2_lam0_speed.txt`).
- G-W1 at lambda = 0, level 3: 32 slices running (campaign_gw1.sh). Once the disk fell to 29 GB the scheduler held a slice until it recovered.

## Spin-down, 2026-12-13

G-W1's electron clause GREEN (6.54e-7 against 6.67e-6); P-W9a and P-W9b CAUGHT. Staked read lambda = 1: level 3 has
slices 0 to 30 of 32 on disk (`ELECTRON_staked_L3_checkpoint.txt`), slice 31 and level 4 not run; no value read.
Resume (from the worktree): `cd engine/kernel/h5e/gpu && nice -n 19 ./campaign_staked.sh > build/runs/campaign_staked.log 2>&1`
(it re-checks the plants, skips finished slices, runs slice 31, combines level 3, then level 4 in 48 slices). Then
`campaign_hand6.sh` (HAND-6's M4). Then message delta_f(1) to the lead and h5-light-gpu.

## Next

The device's bit gate (queued, the card at 77-78 C waiting for 75), the speed read at level 2, then G-W1's electron
clause at lambda = 0, level 3 (P-W9b's expected number from its channel 7 first), then P-W9a and P-W9b.
