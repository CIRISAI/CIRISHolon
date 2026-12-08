# BREAK-RANK-ONE-1, line D7: D7-DOSE fires: the dose law holds across the read window on both planes

**Finding.** Line D7 is a read whose plane drifts one cell every `N` beats. It was read on both planes, D7a (AS1's moving plane
plus the drift) and D7b (the drift alone), at all five staked periods, `N = 1, 8, 64, 256, 512`, on all 1,296 modes of V-C at
`L = 12`, at `h`, `h/2` and `h/4` over 512 beats. All ten runs read on the dose law, with 0 misses.

- **The touched classes.** Every touched class meets the dose bar `|A - ell sigma| <= r + 3 z_R`, with `A_l` at the staircase's
  prediction `ell sigma_l(N)`.
- **The untouched classes.** Every untouched class is within `z_R`: at `N = 256` and `512`, `|a(h)| <= 4.68e-13` against
  `z_R = 1.364e-11`.

The stake predicted this before any run, as its expected outcome: a drifting read of one strength gives three equal long-time
masses at every drift period, and inside the read window it shows the staircase. **Met, it is a hit.** B7 gives no hierarchy.

Every read was taken on the certified WebAssembly kernel (`kernel.wasm` `6e83934a…0481`), and every run printed the bound
digests and checked them. Lane R's device lane is held to the same bits by XR6. The logs are in `break_rank_one1_run/logs/`
(`d7a.txt` is `D7a_N1`).

## The table (1,296 modes each; `A_l` is the range over modes)

| plane | `N` | dose slopes `sigma_l` (0, 1, 2) | prediction `ell sigma_l` (0, 1, 2) | `A_0` | `A_1` | `A_2` | largest `\|A - ell sigma\|` | smallest margin |
|---|---|---|---|---|---|---|---|---|
| D7a | 1 | 0.333330, 0.333330, 0.333340 | 3.993016e-2, 3.993016e-2, 3.993135e-2 | 3.99198e-2 to 3.99289e-2 | 3.99199e-2 to 3.99290e-2 | 3.99210e-2 to 3.99301e-2 | 1.040e-5 | 1.426e-4 |
| D7a | 8 | 0.333482, 0.333482, 0.333035 | 3.994841e-2, 3.994841e-2, 3.989486e-2 | 3.9948415e-2 | 3.9948414e-2 | 3.9894865e-2 | 9.721e-9 | 4.591e-6 |
| D7a | 64 | 0.337843, 0.337843, 0.324314 | 4.047076e-2, 4.047076e-2, 3.885016e-2 | 4.0470754e-2 | 4.0470767e-2 | 3.8850166e-2 | 1.155e-8 | 2.573e-6 |
| D7a | 256 | 0.393819, 0, 0.606181 | 4.717624e-2, 0, 7.261542e-2 | 4.7175575e-2 | within `z_R` | 7.2615131e-2 | 6.677e-7 | 2.926e-5 |
| D7a | 512 | 1, 0, 0 | 1.197917e-1, 0, 0 | 1.1978444e-1 | within `z_R` | within `z_R` | 7.227e-6 | 3.065e-4 |
| D7b | 1 | 0.333330, 0.333330, 0.333340 | 3.993016e-2, 3.993016e-2, 3.993135e-2 | 3.9930074e-2 | 3.9930075e-2 | 3.9931266e-2 | 8.470e-8 | 1.220e-5 |
| D7b | 8 | 0.333482, 0.333482, 0.333035 | 3.994841e-2, 3.994841e-2, 3.989486e-2 | 3.99484e-2 | 3.99484e-2 | 3.98949e-2 | 9.944e-9 | 4.670e-6 |
| D7b | 64 | 0.337843, 0.337843, 0.324314 | 4.047076e-2, 4.047076e-2, 3.885016e-2 | 4.04708e-2 to 4.04712e-2 | 4.04704e-2 to 4.04708e-2 | 3.88501e-2 to 3.88502e-2 | 4.316e-7 | 6.729e-6 |
| D7b | 256 | 0.393819, 0, 0.606181 | 4.717624e-2, 0, 7.261542e-2 | 4.71118e-2 to 4.71670e-2 | within `z_R` | 7.25843e-2 to 7.26113e-2 | 6.444e-5 | 3.363e-4 |
| D7b | 512 | 1, 0, 0 | 1.197917e-1, 0, 0 | 1.19261e-1 to 1.19689e-1 | within `z_R` | within `z_R` | 5.306e-4 | 3.346e-3 |

The dose slopes printed by every run equal the stake's regime table, which was fixed before any run.

At `N = 8`, `64`, `256` and `512` on D7a, every mode reads the same `A_l` to the printed digits.

## The stake's branch for line D7, read by its table

The stake's row: "**D7-DOSE** | on both planes, at all five `N` and every mode: each touched class meets the dose bar, and each
untouched class is within `z_R` | the dose law holds across the read window. A drifting read of one strength gives three equal
long-time masses at every drift period; inside the window the rates are the staircase's, to six figures. B7 gives no hierarchy."

Both planes are in, at all five `N`, on every mode, with 0 misses. **D7-DOSE fires.** D7-OFF-DOSE does not.

## D-MIXES

**D-MIXES does not fire.** The stake fires it before every D7 row if any leakage `lambda_{l l'}`, `l != l'`, exceeds `z_W` at any
mode. Across the ten runs the largest leakage is `4.899e-14` (D7a, `N = 512`), against `z_W = 5.457e-12`, and no mode is above it.

## The check row at `N = 512`

D7a's schedule at `N = 512` equals AS1's for `b < 512`, so its `a(h)` must be AS1's `1.194707e-1`. It reads `a(h) = 1.194707e-1`
on 1,296 of 1,296 modes, which is the check met. G-PIN reads the same `1.194707e-1` on AS1 itself
(`BREAK_RANK_ONE1_RESULTS_N1.md`).

## Printed beside, deciding nothing

The spread `max_l a_l / min_l a_l - 1` is up to `8.4e-5` at `N = 1`, `1.35e-3` at `8` and `4.2e-2` at `64`. At `N = 256` and
`512` it is unbounded (up to `9.7e16`, and `Infinity` on D7b at `512`), because an untouched class's `a(h)` sits at `1e-13` or at
zero.

The `d7` stage's header line prints D7a's plane description (`c = 0, d = +3`) for D7b too. The schedule a D7b run reads is the
one named on its `BRANCH` line, taken from `sched.txt`, which G-SCHED checks.
