# tier-reader, rerun at Lean's places

**Made under:** `engine/kernel/SPEC_READER_AMEND1.md` (commit `baa0639e`), item 2.2: `$fd_hit(h)` reads bit `h + 1`. Kernel `engine/kernel/kernel_relational_simd.wasm`, sha256 `c6195249a74e9d5a015b1837699f9e89bf76a647cb8d125647cbe3707d022aa4` (printed by `01_check_kernel_places_amend.mjs`); the old schedule's is `9bbe340a...6cdd`. Written 2026-12-21, Node v22.23.5, nice 19, load average 6.4 to 7.1 (other sessions' jobs), each run under 2 s.

This is group 1's rerun of the explorer (amendment item 3.2), a record beside `REPORT.md`. `REPORT.md` and the `out_*.txt` beside it stand as the old schedule's record.

**The finding.** The hop reference at Lean's places equals the amended kernel bit for bit: 0 differing bytes in 54 cases. The free walk's tables (2a, 2c, 2d's free columns, the free half of section 3) are byte-identical. The coarse pulse still fails at zeroth order on the uniform state at mix 0.25 (`2.207e-1` at the same angle, `1.203e-2` tripled, the same digits). At mix 0 with the angle tripled the uniform state closes (`7.739e-16`, was `8.167e-16`), and a plane wave still pays at first order off the y axis, with a smaller coefficient: `d0 / r = 0.0629` along (0.36, 0.48, 0.8) and `0.1301` along x at r = 0.0125 (was `1.0906` and `0.2957`).

## Programs

`fdref_places_amend.mjs` is `fdref.mjs` with `fdHit` reading bit `h + 1`; `fdref.mjs` stays, Appendix R.3 quotes it. Each program that imports it runs from a copy that imports the copy: `01_check_kernel_places_amend.mjs`, `01b_sanity_places_amend.mjs`, `02_tier_closure_places_amend.mjs`, `02F_encounter_places_amend.mjs`, `03_price_places_amend.mjs`. In `01b_sanity.mjs` the schedule plant `onebased` reads bit `h + 1`, which is now the reference itself; the copy keeps it (it reads 0) and adds `oldplaces`, which reads bit `h`, the committed family's places. `04_phase.mjs`, `05_lowest_modes.mjs` and `06_turn_limit.mjs` run `theta = 0` and stand.

Outputs: `out_01_check_kernel_places_amend.txt`, `out_01b_sanity_places_amend.txt`, `out_02A_places_amend.txt` to `out_02E_places_amend.txt` (`02_tier_closure_places_amend.mjs A` to `E`), `out_02F_places_amend.txt`, `out_03_places_amend.txt`.

The banked programs, run as they are on the amended kernel (outputs kept outside the repository): `01_check_kernel.mjs` reads `2.089e-2` worst and 7,781,814 differing bytes on schedules 0 and 1 (the reference holds the old places), 0 on schedule 2 and the free walk; `01b_sanity.mjs` reads `max|kernel - ref| = 3.422e-3`, and its plant `onebased` reads 0.

## 1. The hop reference against the kernel

Regime: L 6, 12, 18 x schedules 0, 1, 2 x three twists x 1 and 3 beats, `theta = pi/24`, `q = -1/3`, mix 0.25, random states of norm 1.

| number | old places | Lean's places |
|---|---|---|
| worst \|kernel - reference\|, both coefficient sets, 54 cases | `0` | `0` |
| differing bytes | 0 | 0 |
| reference inverse round trip, worst | `6.245e-17` | `6.592e-17` |
| free walk (theta 0, twist (0.11, 0.07, -0.05)), L 6, 12, 18 | 0 bytes | 0 bytes |

`01b_sanity`, L 12, schedule 1, twist (0.3, -0.7, 1.1), seed 5:

| number | old places | Lean's places |
|---|---|---|
| the beat moves the state | `3.448e-2` | `3.445e-2` |
| plant: the schedule one sub-step off | `3.422e-3` (`onebased`, bit `h + 1`) | `3.422e-3` (`oldplaces`, bit `h`); `onebased` `0` |
| plant: the layer angles exchanged | `9.521e-3` | `9.591e-3` |
| plant: the twist sign | `3.242e-2` | `3.175e-2` |
| kernel inverse against reference inverse | `0` | `0` |

## 2. The tier map

- 2a, twisted plane waves, free (`out_02A`): byte-identical.
- 2b, three beats against three frames (`out_02D`), and 2c, two tiers (`out_02E`), free: byte-identical.
- The driven frame (`out_02C`): free rows byte-identical; with the kernel encounter and a twist, worst `7.86e-17` (was `7.89e-17`).
- 2d, packets and one-site starts, untwisted, L 18 -> 6 (`out_02B`): the free columns are byte-identical. The kernel-encounter and tripled-angle columns move in the second or third digit, for example (`d0`, kernel encounter / tripled):

| state | old places | Lean's places |
|---|---|---|
| gauss sigma 3, n (0,0,0) | 0.4739 / 0.4518 | 0.4695 / 0.4357 |
| gauss sigma 3, n (1,1,0) | 1.230 / 1.161 | 1.240 / 1.165 |
| one site (9,9,9), block corner | 0.2514 / 0.2514 | 0.2527 / 0.2528 |
| page state (two sites) | 0.2608 / 0.2610 | 0.2610 / 0.2610 |

### 2e. The encounter under the tier map (`out_02F`)

Regime: one fine beat, L 18 -> 6, `theta = pi/24`, `q = -1/3`, random spin-copy vector, `d0` per unit of kept norm.

| regime | state | old places: theta / 3 theta | Lean's places: theta / 3 theta |
|---|---|---|---|
| schedule 1, mix 0.25 | uniform | 2.207e-1 / 1.203e-2 | 2.207e-1 / 1.203e-2 |
| schedule 1, mix 0.25 | r 0.0125 (0.36,0.48,0.8) | 2.207e-1 / 1.919e-2 | 2.206e-1 / 1.266e-2 |
| schedule 1, mix 0.25 | r 0.0125 (0,1,0) | 2.206e-1 / 8.635e-3 | 2.206e-1 / 1.205e-2 |
| schedule 1, mix 0.25 | r 0.0125 (1,0,0) | 2.204e-1 / 1.090e-2 | 2.204e-1 / 1.229e-2 |
| schedule 0, mix 0.25 | uniform | 2.207e-1 / 1.203e-2 | 2.207e-1 / 1.203e-2 |
| schedule 2, mix 0.25 | uniform | 5.433e-1 / 2.604e-2 | 5.433e-1 / 2.604e-2 (schedule 2 rows all unchanged) |
| schedule 1, mix 0 | uniform | 1.743e-1 / 8.167e-16 | 1.743e-1 / 7.739e-16 |
| schedule 1, mix 0 | r 0.0125 (0,1,0) | 1.743e-1 / 3.648e-16 | 1.743e-1 / 4.195e-16 |
| schedule 1, mix 0 | r 0.0125 (1,0,0) | 1.740e-1 / 3.696e-3 | 1.741e-1 / 1.626e-3 |
| schedule 1, mix 0 | r 0.0125 (0.36,0.48,0.8) | 1.743e-1 / 1.363e-2 | 1.742e-1 / 7.857e-4 |

Schedule 1, mix 0, coarse angle tripled, `d0 / r` at r = 0.1, 0.05, 0.025, 0.0125:
- along (0.36, 0.48, 0.8): old `1.1743, 1.0981, 1.0881, 1.0906`; Lean's places `0.1689, 0.0718, 0.0606, 0.0629`;
- along x: old `0.3433, 0.3080, 0.2982, 0.2957`; Lean's places `0.1987, 0.1497, 0.1343, 0.1301`;
- along y: `0` to rounding on both (`d0` `3.6e-16` to `4.2e-16`).

These are the numbers amendment item 2.7 names for section 10's "does not state" 2 (`0.2207`, `1.203e-2`, `7.739e-16`, `0.0629`, `0.1301`, `4.195e-16`), now made in the repository.

## 3. The price (`out_03`)

Regime: L 6 -> 2, T one fine beat on the kernel. Free: byte-identical (`|R T Q| = 1`, singular values 1 (x6), 0.942809 (x18), 0 (x24)). Kernel encounter (`theta = pi/24`, `q = -1/3`, mix 0.25, schedule 1):

| number | old places | Lean's places |
|---|---|---|
| `\|R T Q\|` | 0.999998691 | 0.999991839 |
| Frobenius^2 of `R T Q` | 22.389269 of 48 | 22.220938 of 48 |
| smallest singular value of `R T Q` | 0 | `1.295e-8` (eight below `5e-7`, printed 0.000000) |
| `sigma(RTQ)^2 + sigma(RTR^dagger)^2 = 1`, worst | `8.44e-15` | `9.55e-15` |
| `\|R T R^dagger - F_c\|`, c = 0, 1, 2 | 0.999966 | 1.006796 |
| witness pair (0,0,0), (1,0,0): `\|a1 - a2\|` after one beat | 0.145447 | 0.138405 |
