# BREAK-RANK-ONE-1: the smallest decisive run, D7a at `N = 1`: on the dose law

**Finding.** The read was V-C, `L = 12`, place 0, with the plane moved one cell every beat. All 1,296 modes and all three
classes meet the dose bar at `h`, `h/2` and `h/4` over 512 beats, so there are 0 misses. The three long-time masses are equal,
as the staircase predicts:

| class | `A_l` (every mode) | prediction `ell sigma_l(1)` | largest `|A - ell sigma|` | smallest margin `(r + 3 z_R) - |A - ell sigma|` |
|---|---|---|---|---|
| 0 | `3.9919755e-2` to `3.9928935e-2` | `3.9930159e-2` | `1.040e-5` | `1.444e-4` |
| 1 | `3.9919923e-2` to `3.9928957e-2` | `3.9930159e-2` | `1.024e-5` | `1.426e-4` |
| 2 | `3.9921030e-2` to `3.9930137e-2` | `3.9931350e-2` | `1.032e-5` | `1.435e-4` |

The dose slopes are `sigma_l(1) = 0.333330, 0.333330, 0.333340`, the values the stake fixed before any run. The leakage
`lambda_{l l'}` is at most `2.711e-14`, against `z_W = 5.457e-12`, and no mode is above it, so D-MIXES does not fire. Beside the
read, the spread `max_l a_l / min_l a_l - 1` is at most `8.354e-5`.

**Branch fired: D7a_N1, on the dose law at this `N` and plane.** D7-DOSE is decided only with both planes at all five `N`. By
the stake's order of work, `N = 8, 64, 256, 512` come next, then D7b, then D8.

The read was taken on the certified WebAssembly kernel (`kernel.wasm` `6e83934a…0481`). Lane R's device lane is held to the same
bits by XR6 and by step R6's 15,904 records, all equal bit for bit (`kernel/s1x-build`, `7123266b`).

## Digests (amendment 1, `2458a2e8`), printed by every stage

The stage script refuses any other digest. These are the digests it ran with:

- `br1_host.mjs` `668aeb8a…30fc`
- `mr1_run.mjs` `ce93adce…a5be`
- `kernel.wasm` `6e83934a…0481`
- `br1ref.rs` `58ae47eb…9b33` (at `49f61e95`), built as binary `ee82a41f…69c8`

## Gates, in the stake's order, each plant convicted before the next

| gate | read | plant |
|---|---|---|
| G-FLOOR | HELD-READS-1's counts at `L = 16` and `32`: 108 distinct free values (54 of period 3, 54 of period 6). `phi = 3.543173e-15` reproduced. | spin axis `e_3`: 248 and 504 distinct, CONVICTED |
| G-OCT | 1,296 modes in one bin `(cos^2 = 1/3, angle = pi)`. `ell` within `z_R` relative on the read class for 1,296 of 1,296 modes (largest miss `8.1e-16`), and the other classes within `z_R`. | diluted read: 0 of 1,296 pass, CONVICTED |
| G-PIN | `(1.194707e-1, <= z_R, <= z_R)` on 1,296 of 1,296 modes; the unread classes reach at most `4.579e-13`, against `z_R = 1.364e-11`. 192 of 192 referee series (kernel mode) equal lane R's bit for bit. | carrier X (amendment 1): 1,152 of 1,152 modes fail, CONVICTED. Counted by `gpinx_count.mjs` from the same table, 730 of them fail on finite fits, with the unread classes' finite `|a(h)|` at `1.3e-2` or more against `z_R = 1.4e-11`. The other 422 have a fit that is not a number: their fidelity series reaches zero or below, so `ln F` is not finite. Such a fit fails the gate by the stake's own comparison `(Gamma > z_R, |a| <= z_R, |a| <= z_R)`, because no comparison with NaN holds. The host's one-line range printed NaN to NaN because of those 422. |
| G-SCHED | D7a and D7b give `0, 2, 1`, one step every `N` beats, at all five `N`; D8 gives `{0, 1}`, and `2 sigma` is an integer at every application | drift dropped: CONVICTED |
| G-ARITH | 6 of 6 lines agree to seven figures between the host and the referee | class sequence `0, 1, 2`: CONVICTED |
| G-B2 | B2 closed by count. Classes moved: the screw 0 of 3, the reversal 2 of 3, the one-cell shift 3 of 3 | one-half-cell hop: 3 of 3, CONVICTED |

G-ORDER's plant waits for D8 (amendment 1).

The jobs ran through the scheduler at `--priority low` and `nice -n 19`, with 4 worker threads, and used no device. No device
step waited on the 75 C start mark while they ran, so no job was paused. Every stage's output is in
`break_rank_one1_run/logs/`.
