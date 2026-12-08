# BREAK-RANK-ONE-1, line D8: D8-TWO-EQUAL fires: a second read of the record's strength gives a second family exactly as heavy as the third

**Finding.** Line D8 reads two planes at place 0 on V-C at `L = 12`, on all 1,296 modes, at `h = 2/512`, `h/2` and `h/4` over 512
beats (fit 64..512). Plane A is C3's plane, which is class 0. Plane B is plane A moved by two cells, which is class 1. Each beat is
read A, then read B, then the walk. The two read classes take one rate, and the third class takes none:

- `a_0 = a_1 = 1.194707e-1` at every mode, the value AS1 saw. The two differ by at most `6.020e-14`, against the equality bar
  `2 z_R = 2.728e-11`. They are over that bar at 0 modes.
- `A_0 = A_1 = 1.1978444e-1` against `ell = 1.1979167e-1`, with `r_0 = r_1 = 3.137e-4`. The dose bar `|A - ell| <= r + 3 z_R` is
  met on 2,592 of 2,592 (mode, class) pairs, with a smallest margin of `3.065e-4`.
- `a_2` lies in `[-4.592e-13, 2.759e-13]`, against `z_R = 1.364e-11`. It is over `z_R` at 0 modes.
- The largest leakage `lambda_{l l'}` is `4.283e-14`, against `z_W = 5.457e-12`. It is above `z_W` at 0 modes, so D-MIXES does not fire.

The stake predicted this before any run, as its expected outcome: "D8-TWO-EQUAL, with `a_0 = a_1 = 1.194707e-1` (AS1's seen value)
and class 2 at rounding." **Met, it is a hit**, a check of paper arithmetic, made under amendment 3. That amendment rests D8's read
order on commutation, moves G-ORDER onto the states, and binds the reader. It changed no branch, no bar and no prediction.

What it closes: a second read at the record's strength gives two equal masses and one zero, rank two with two equal. It cannot make
a light second family.

## B3's read, beside (class 2, deciding nothing)

Class 2 is never touched, and its all-orders read sits at rounding:

- `G(h)` lies in `[-5.993e-16, 3.704e-16]`.
- `b_2 = 2(G(h) - 2G(h/2))/h^2` lies in `[-4.721e-11, 7.829e-11]`, against `z_b = 6 n eps / h^2 = 4.191e-9`. The largest `|b_2| / z_b`
  is `1.868e-2`.
- `1 - F_2(512)` lies in `[-3.082e-13, 1.894e-13]`.

T2's "at any order in `h`" holds on D8's untouched class.

## The gates, in amendment 3's order (all through the scheduler, all green before the read)

| step | what | line |
|---|---|---|
| 1 | G-ORDER's plant on the states (D8P, `L = 12`, referee in kernel mode) | CONVICTED: largest `\|\|RHO_X - RHO_Y\|\|_F` is `2.5358e-4`, which is `4.841e5 z_G` (floor `10 z_G`, `z_G = 5.2387e-10`). It is over `z_G` at 663,552 beats in 1,296 modes. The first beat is at most `2.53e-6`, under the order term's bound of `3.5825e-6` a beat. |
| 2 | G-ORDER on the lane (D8, read A then B against read B then A) | GREEN: 3,888 requests, 1,990,656 beats. The largest is `2.8622e-16`, which is `5.46e-7 z_G`, and no beat is over `z_G`. Bits: 96 of 96 referee rows equal the lane's word for word, on G-PIN's 32 drawn modes. |
| 3 | D8 on the lane, read by `d8read.mjs` | `BRANCH D8: D8-TWO-EQUAL` |

Every run printed the bound digests and checked them:

| file | sha256 |
|---|---|
| `kernel.wasm` | `6e83934a…0481` |
| `mr1_run.mjs` | `ce93adce…` |
| `br1_host.mjs` | `668aeb8a…` |
| `gorder_state.mjs` | `8f993593…` |
| `gorder_lane.mjs` | `07ccb8c3…` |
| `d8read.mjs` | `246d9c43…` |
| `br1ref.rs` | `8b2382d7…` (binary `ac9f98b8…`) |

D8's 11,664 records were answered on the certified WebAssembly kernel. Lane R's device lane is held to the same bits by XR6.

The logs are in `break_rank_one1_run/logs/`:

- `a3_gplant_states.txt` (step 1)
- `a3_gorder_states.txt` (step 2)
- `d8.txt` (step 3)

## Every branch of line D8, read in the stake's order

| branch | condition | read | fired |
|---|---|---|---|
| D-MIXES | any `lambda_{l l'} > z_W` | largest `4.283e-14`, 0 above | no |
| D8-THIRD-MOVES | `\|a_2\| > z_R` at any mode | largest `4.592e-13`, 0 modes | no |
| D8-TWO-UNEQUAL | `\|a_0 - a_1\| > 2 z_R` at some mode | largest `6.020e-14`, 0 modes | no |
| D8-TWO-EQUAL | at every mode `A_0`, `A_1` meet the dose bar at `ell` | 2,592 of 2,592 | **yes** |
| D8-OTHER | anything else | not reached | no |

## Where line D8 leaves campaign 131

With D7 and D8, the stake reads that neither a drifting read of one strength nor a second read of the same strength breaks rank one
into a hierarchy. The stake names what is owed, each as a later run:

- a copy split below the read's rate, with a frame source;
- a read that depends on the word;
- a mass term from the interacting walk.

A light second family needs a second read weaker by the measured ratio (`3.7e-3`, `1.9e-2` and `5.9e-2` in the three charged
sectors). The next staked line is BREAK-RANK-ONE-2 (B1 at the fine step, doses `1 : 2 : 2`).
