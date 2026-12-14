# SPEC_WC amendment 1: results

**Outcome (a), certified with the lane, with the width scale.** Every gate of section 7 is green and every plant of section 8 is
caught. `p_modes_scaled` is bound (`SPEC_WC_AMEND1_BIND.md`, `4acaf9c7`), so the letter carries no "without the width scale", and
ONE-READ-1's R2 reads `s != 1` on this tier.

The WC kernel now takes its read axis from the header, carries any host-written table of up to 128 modes and 4,096 states
(carrier 3), and scales the moving read's width. It does all three in the same bits as the referee and the GPU lane.

- The kernel's whole `pinswca.json` (1,156,876 bytes, `b2872717`) regenerates byte for byte. It covers the seven script axes, B8,
  NODES45, HELD108 at three width scales, the scaled moving runs, the axis clears, the table imitation, the table over a carrier and
  the refuse script (28 refusals).
- The lane gives the same 1,156,876 bytes on the device. The frozen `pinswc.json` (376,577 bytes) still regenerates on the amended
  lane and on the amended kernel.
- The frozen `gatewc.mjs` passes unedited on the amended kernel: rho_ss `0.1137048929493`, rent/rho_ss `0.078734306`, half 41,
  tenth 153, hundredth 340. It also passes with `wc_axis(N0, N2)` and `wc_wscale(1.0)` inserted after each of its 123 `wc_init`
  calls.
- The node law reads on the kernel's own columns: every rate of states 1 to 44 is within `2.26e-16 = 2.04 u` of `walk_delta`
  (bar 8 u). N3's ratio is at least `2223.5` (bar 700). N4 lies in `[15.898, 16.038]` (bar `[15, 17]`). N5 is at most `6.9e-4`
  (bar `2.1e-3`).

Kernel `kernel.wasm` `539bbb3a`; lane PTX `a1b08bba`; branch `kernel/wc-build`, steps `d213364d`, `a8a4a33f`, `966b720e`, `78661ee0`,
`6bed6e9d` (the binding), `44a671b0` (the lane and the plants). Run records: `kernel/wca_runs/`.

## Gates

| gate | read | result |
|---|---|---|
| PINS | the 8 routines of `examples/words_nodes.rs` against `one_read1.rs` at `f5b14484` | 8 of 8 text-identical, blob `f4c686fc` as bound |
| WA1 | the kernel against the referee's kernel-mode pins, section by section, then the whole file | PASS: axes 366,249 chars, b8 3,108, nodes 178,636, held 4,905, moving_scaled 38,044, axis_clears 2,666, imitation 560,867, over 1,765, refuse 518; the whole file byte for byte |
| WA2 (i) | `Held` with its axis set, 7 axes | PASS: 173,376 FLAV entries bit for bit; group rho within `4.4e-15` relative (bar `1e-12`); group rent `2.86e-11` relative, reported |
| WA2 (k) | kernel mode against platform mode | PASS: worst FLAV entry `7.22e-16` after 4,000 beats (bar `1e-13`) |
| WA2 (ii) | carrier 3 imitating CORNERS, AXIS32, HALF16 | PASS: 1,430,752 state-beats in every FLAV and RENT bit; `k` digests NODES45 `6d54cf5fa07b8840`, HELD108 `ea8a5f9d85abe8a1` as bound |
| WA2 (iii) | HELD108 moving against `p_modes` (s = 1) and `p_modes_scaled` (s = 0.7, 1.3), axes 22 and 67, T = 256 | PASS: 10,368 reads bit for bit; `held_charge.rs` blob `b9c79533` as bound |
| WA2 (iv) | NODES45 columns against `beat_matrix` | PASS: worst entry `1.110e-15 = 10 u` (bar `1e-14`) |
| WA3 | the frozen `gatewc.mjs`, unedited and with the inserts | PASS both: WCG1, WCG3, WCG4, WCG5, WCG6 green; WA3's first item (angle bits) by construction |
| WA4 (i) | the origin's `g` and the node set | PASS: origin `g` all `0.0`; smallest G of states 1 to 35 `3.499999999999999` at 6 states (by construction) |
| WA4 (ii) | rates of states 1 to 44 from the kernel's columns | PASS: worst `2.264e-16 = 2.04 u` (bar 8 u) |
| WA4 (iii) | the origin | PASS as frozen: rate at most `8.898e-17` (bar `1e-15`); FLAV after 1,000 beats exactly `n` (bar `1e-14`). The kept eigenvalue's sign is in the next section |
| WA4 (iv) | N3, N4, N5 | PASS: ratio at least `2223.5`; N4 in `[15.8983, 16.0376]`; N5 at most `6.945e-4` |
| WA4 (rec) | the record's 22 printed values, platform mode, at 60 degrees and `h = 2/512` only | PASS: worst at `0.986` of half a unit in the last printed digit |
| WA5 | the lane's pins against `pinswca.json` | PASS: 1,156,876 bytes, equal byte for byte; WCG7 still PASS on the amended lane; 75 C at start, 79 C at most |
| WA6 | regime | PASS: no import, no `memory.grow`, 509 pages before and after. S0 9/9, S1 J1 to J7 and Y1, Y2, S2 G1 to G8, S1P with Q5 red as recorded, S3 N1 to N7, S4 A1 to A8, S1R 6 of 6, L1 PASS. Every earlier pin and generated table byte-identical; `c1_table_wc.wat` `65fc32f2`; in every `pins*.sha256` only the `kernel.wasm` line changed |
| WA7 | speed, reported | kernel `47.6 us` per beat (HALF16, mask {0}, axis 37, one thread); WCG8's frozen figure is 42 to 49 us |

### WA4 (iii): the origin's rate and the sign of the kept eigenvalue (reported only)

The lead asked for this (2026-12-07). `slowest_rate`'s bracket for the real root ends at `+1e-300`. Where the kept eigenvalue rounds
positive, it returns the bracket's end (`1.556e-60`), and the row is green whatever the columns hold. The kept eigenvalue is read
here as `n^T D n / (n . n)` on the kernel's columns. It is positive at 7 of the 14 script points, and at exactly those 7 the rate is
the bracket's end:

| axis | h | rate | kept |
|---|---|---|---|
| 7 | 3/512 | `8.898e-17` | `-4.448e-17` |
| 7 | 5/512 | `1.556e-60` | `+4.673e-17` |
| 22 | 3/512 | `1.556e-60` | `+2.027e-17` |
| 22 | 5/512 | `1.075e-17` | `-5.204e-18` |
| 37 | 3/512 | `4.044e-17` | `-2.038e-17` |
| 37 | 5/512 | `5.828e-17` | `-2.862e-17` |
| 52 | 3/512 | `1.556e-60` | `+9.107e-18` |
| 52 | 5/512 | `1.429e-17` | `-6.939e-18` |
| 67 | 3/512 | `1.556e-60` | `+5.139e-17` |
| 67 | 5/512 | `1.556e-60` | `+3.318e-17` |
| 83 | 3/512 | `8.898e-17` | `-4.448e-17` |
| 83 | 5/512 | `1.556e-60` | `+4.676e-17` |
| 89.5 | 3/512 | `1.556e-60` | `+1.755e-17` |
| 89.5 | 5/512 | `3.614e-17` | `-1.807e-17` |

Every kept value is within `5.2e-17 = 0.47 u` of zero. SPEC_WC amendment 2 reads `K = 2 |n^T D n| / (n . n)` beside the rate with
derived bars.

## Plants

| plant | named gate | result |
|---|---|---|
| WA-P1 axis stores exchanged | WA1; WA2 (i) | caught on both (kernel: axes section; referee plant 101) |
| WA-P2 `wc_axis` not clearing FLAV | WA1 | caught (axes) |
| WA-P3 the unit check dropped | WA1 (refuse) | caught (refuse, return 6 turns `1`) |
| WA-P4 the dot keeping `$WC_N2` | WA1; WA2 (i) | caught on both (referee plant 104) |
| WA-P5 GTAB transposed | WA1; WA2 (ii) | caught on both (nodes; referee plant 105) |
| WA-P6 the scale on `delta(t)` | WA1; WA2 (iii) | caught on both (held, s = 0.7; referee plant 106) |
| WA-P7 `wc_init` leaving the axis zero | WA3 | caught (WCG1, WCG3, WCG5 red; WA1 red too) |
| WA-P8 the lane's axis from its compiled constant | WA5 | caught (first difference at byte 217, the first state of the first script axis); the unplanted PTX was rebuilt and checked back |
| WA-P9 NODES45's `q = 0.1` slot at `0.12` | WA4 (iv) | caught: N4 at `[32.78, 33.37]` (the contract's estimate is 33); WA4 (rec) and WA1 red too |
| WA-P10 `wc_mode` writing META | WA1 (over) | caught (nodes, the first table section read) |
| WA-P11 `ht1` not scaled | WA1 (moving scaled) | caught (beat 2) |
| WA-P12 `wc_axis` leaving BANK | WA1 (axis clears) | caught (after_load) |
| WA-P13 `wc_axis` leaving `t` | WA1 (axis clears, moving) | caught |
| WA-P14 WP6's two variants | WA6 | both caught (imports 1; memory.grow 1) |

Totals: kernel 14 of 14 (`plantswca.mjs`, rerun whole on the final kernel), referee 4 of 4 (`plantswca_ref`), lane 1 of 1
(`plantswca_gpu.sh`).

## Carrier 3 at T = 4096 (asked by the lead, 2026-12-07)

The table carrier runs the held ladder to `T = 4096` at a scaled width. No frozen size in SPEC_WC or its amendments limits `T`:
`wc_params` requires `T >= 1` in the moving mode, and the schedule is formed beat by beat with nothing stored per beat.

The kernel probe (`wca_runs/probe_t4096.txt`) ran HELD108 at axis 22 with each state reading its own place. It took 1,728 states,
4,096 beats, s = 1.0, 0.7 and 1.3. It recorded 0 refusals, `t = 4096`, and every read finite (rho in `[0.588, 0.742]`). It ran at
170 to 212 us per beat and stayed at 509 pages before and after: the kernel's fixed 33.4 MB, with no growth. The axis and widths
are off ONE-READ-1's grid.

The sizes that bound the carrier are frozen: 4,096 states (`MAXS`, MTAB, META) and 128 modes (GTAB). HELD108 uses 1,728 states and
108 modes.

## Builder's decisions (recorded, none changes a gate or bar)

- `words_nodes.src.rs` sits in `holon-kernel-ref/src/`, not in `examples/`, so that cargo does not build the copy of `one_read1.rs`
  as an example. Its blob is the bound `f4c686fc`.
- `AXIS_ONE = 37` serves the moving-scaled runs, the imitation, the table over a carrier and the refuse script's unit test.
  `HELD_AXES = [22, 67]` serves the held script and the axis clears' A and B. All of them come from the contract's script axes.
- WA2 (i) gates rho at the contract's `1e-12` relative and reports the group rent (`2.86e-11` relative at 7 degrees, `Held`'s
  cancellation); the contract bars rho only.
- `wcrun.mjs` does not exist on the branch. WCG3 runs through `gatewc.mjs` and `wclib.mjs`'s `rentRun`, and WA3 runs that frozen
  script.
- The refuse script and B8 call step 3 and step 4 exports, so they were read from step 4.
- The referee's `init` keeps memory outside the header, as the kernel does. The lane's `init` was brought to the same rule.
- The lane's BANK lives on the host. `wc_axis` clears it there, and FLAV and RENT on the device per thread (`wc_axis_clear`).
- GTAB goes into the lane's constant memory at `wc_carrier(3)`, the only point after which a beat can read it.
- Referee plant 106 (WA-P6 on WA2 (iii)) is an addition outside the contract's plant list. It was added once the binding made
  WA2 (iii) at `s != 1` readable, as the row "WA2 (iii) once bound" names.
- `gpuwca.sh` is the device wrapper. It takes the lock, waits for no other compute process and 75 C or below, and stops at 83 C.
  It is modelled on `gate_s1x/gpu_run.sh`'s bit mode.
- A first WA-P14a run crashed the host, because the planted import was not stubbed. The host was fixed to stub every import, as
  `wclib.mjs` does, and the rerun reads WA6 red. Both runs are in `wca_runs/step2_plants.txt`.

## Owed

SPEC_WC amendment 2 (`47763e9c`), the next certified step: the read-kind selector, kind 1's matrix read, and WA4 (iii) read
through `K` beside the rate.
