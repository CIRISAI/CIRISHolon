# RANK-JOIN-1 results: rank one's coupling does not close the join on the band; RJ-MISS-HIGH

Stake `RANK_JOIN1_STAKE.md` (frozen `1d7329fc`), read on lane W at letter (a) under amendments 1 (`fcd2e8ea`), 2 (`b1c0cda4`) and
3 (`5cfd9bd0`). Kernel `488faa8a...`; frozen instrument `9d2bfc20` (crate 2); the reader at tan beta 50 (`y_tau = 0.535`,
`c = 4.83e-3`, `d = 8.92e-3`, `eta = 6.1e-10`, `g* = 228.75`). Raw lane outputs `rank_join1_run/reads/raw.jsonl` (`914943fb`,
committed alone); the host's lines `rank_join1_run/READ.txt` (`0994994f`; a rerun reproduces them byte for byte); the gates
`rank_join1_run/GATES_run1.txt`, `GATES_run2.txt`.

## The finding

**BRANCH RJ-MISS-HIGH, decided by the grid.** At rank one's Dirac coupling (`m_D = 104.574` GeV, `G0 = m_D^2 sin^2(beta) / m* =
1.39754e16` GeV), the walk's fixed point does not close the join anywhere on `K` in `[0.25, 4.04901]` at tan beta 50.

| quantity at `K = 2.02450`, the band's lower edge | read | the join needs |
|---|---|---|
| `n*` | `1.38879e4` | `>= 1.24587e5` |
| `T*` | `2.06759e16` GeV | `<= 6.90311e15` GeV |
| `g = K T* - G0` | `+2.79e16` GeV | `<= 0` |
| the walk's upper bound `n_max` (over `kappa`) | `7.49e4` | above `1.24587e5` to reach it at any reader |

- `g > 0` at **37 of 37** grid points on `[0.25, 4.04901]`, every point read (one root each, the direct check within `2.7e-5`,
  the identity `r_join = sin^4(beta)(m1/m~)^2` within `7.8e-16` at 38 points). No crossing.
- **The coupling factor** `(2.02450 m* T*(2.02450) / sin^2 beta)^(1/2) / 104.574 = 1.731`: to close the join at the band's edge at
  tan beta 50, rank one's `104.6` GeV would have to be **`181.0` GeV**.

**Beside `181.0` GeV, with their sources and no claim attached:**
- the record's band for the join's Dirac mass, `172.4` to `243.8` GeV (`conformance/omega/JOIN_INPUTS1_RESULTS.md` line 13, at
  `4e131a21`): `181.0` lies inside it;
- the top pole mass at the join, `178.5` GeV, where the closed loop lands on the measured horizon at tan beta `51.9`
  (`conformance/unify/TABLE_ROWS2_RESULTS.md` line 24, at `35a13e6b`; campaign 136): `181.0` is `1.4 %` above it.
Whether one tan beta serves the join and the top is campaign 136's question and is not answered here.

## The stake's forecast beside the outcome

The forecast branch, RJ-MISS-HIGH, is the branch that fired (the stake recorded it in advance as the expected negative, not a hit).
Its three figures did not come out: the forecast put a crossing at `K_x` about `1.46`; `g` stays positive down to `K = 0.25`, so
there is no crossing on the grid, and `r_x` (forecast near `3.8`) has no value here. `n*(2.02450)` is `1.39e4` against the
forecast `3.4e4`.

## G-MONO, the ruling, and `K T*`

G-MONO read red: `T* = 2.0676e16, 1.9501e16, 1.8767e16, 1.8456e16, 1.8481e16` GeV at `K = 2.02450, 2.4, 2.8642, 3.4, 4.04901`;
`T*` falls over the first four, so the staked "non-decreasing in `K`" is not met. The lead session ruled (amendment 3, committed
alone before any read, reported to the research lead, whose word stands above it) that the stake's own G-MONO clause governs: the
one-root decision is withdrawn and the grid decides. The grid decided RJ-MISS-HIGH; the withdrawn one-root decision would have
read the same (`g(2.02450) > 0`).

What G-MONO was there to protect, the stake's line on `g` (the minimum of `g` on the band at its lower edge, which needs `K T*`
increasing on the band), holds: **`K T*` rises at every one of the 12 read steps across `[2.02450, 4.04901]`**, from `4.186e16` to
`7.483e16`, and the band's least `g` is `2.79e16` at `2.02450`. Below the band `K T*` falls from `4.806e16` at `K = 0.25` to its
least, **`3.281e16` at `K = 0.845`**, then rises; that least is **`2.35` times `G0`**, so `g` has no zero on the grid.

| `K` | `n*` | `T*` (GeV) | `K T*` (GeV) | `g = K T* - G0` |
|---|---|---|---|---|
| 0.25 | 1.60639e2 | 1.92246e17 | 4.8062e16 | 3.4086e16 |
| 0.272731 | 2.10049e2 | 1.68121e17 | 4.5852e16 | 3.1876e16 |
| 0.297528 | 2.73309e2 | 1.47386e17 | 4.3851e16 | 2.9876e16 |
| 0.32458 | 3.53784e2 | 1.29543e17 | 4.2047e16 | 2.8072e16 |
| 0.354092 | 4.55466e2 | 1.14171e17 | 4.0427e16 | 2.6452e16 |
| 0.386287 | 5.83018e2 | 1.00912e17 | 3.8981e16 | 2.5005e16 |
| 0.421409 | 7.41803e2 | 8.94619e16 | 3.7700e16 | 2.3725e16 |
| 0.459725 | 9.37863e2 | 7.95632e16 | 3.6577e16 | 2.2602e16 |
| 0.501525 | 1.17786e3 | 7.09963e16 | 3.5606e16 | 2.1631e16 |
| 0.547125 | 1.46892e3 | 6.35745e16 | 3.4783e16 | 2.0808e16 |
| 0.596871 | 1.81841e3 | 5.71394e16 | 3.4105e16 | 2.0129e16 |
| 0.65114 | 2.23390e3 | 5.15526e16 | 3.3568e16 | 1.9593e16 |
| 0.710343 | 2.72257e3 | 4.66974e16 | 3.3171e16 | 1.9196e16 |
| 0.77493 | 3.29052e3 | 4.24766e16 | 3.2916e16 | 1.8941e16 |
| 0.845389 | 3.94197e3 | 3.88084e16 | 3.2808e16 | 1.8833e16 |
| 0.922254 | 4.67983e3 | 3.56178e16 | 3.2849e16 | 1.8873e16 |
| 1.00611 | 5.50421e3 | 3.28424e16 | 3.3043e16 | 1.9068e16 |
| 1.09759 | 6.41010e3 | 3.04334e16 | 3.3403e16 | 1.9428e16 |
| 1.19738 | 7.39111e3 | 2.83418e16 | 3.3936e16 | 1.9961e16 |
| 1.30625 | 8.43375e3 | 2.65321e16 | 3.4658e16 | 2.0682e16 |
| 1.42502 | 9.52219e3 | 2.49697e16 | 3.5582e16 | 2.1607e16 |
| 1.55459 | 1.06340e4 | 2.36284e16 | 3.6732e16 | 2.2757e16 |
| 1.69593 | 1.17461e4 | 2.24820e16 | 3.8128e16 | 2.4153e16 |
| 1.85013 | 1.28284e4 | 2.15127e16 | 3.9801e16 | 2.5826e16 |
| 2.01835 | 1.38535e4 | 2.07016e16 | 4.1783e16 | 2.7808e16 |
| 2.0245 | 1.38879e4 | 2.06759e16 | 4.1858e16 | 2.7883e16 |
| 2.20186 | 1.47929e4 | 2.00335e16 | 4.4111e16 | 3.0136e16 |
| 2.4 | 1.56111e4 | 1.95014e16 | 4.6803e16 | 3.2828e16 |
| 2.40206 | 1.56186e4 | 1.94967e16 | 4.6832e16 | 3.2857e16 |
| 2.62047 | 1.63086e4 | 1.90798e16 | 4.9998e16 | 3.6023e16 |
| 2.85873 | 1.68462e4 | 1.87729e16 | 5.3667e16 | 3.9691e16 |
| 2.8642 | 1.68562e4 | 1.87673e16 | 5.3753e16 | 3.9778e16 |
| 3.11865 | 1.72214e4 | 1.85673e16 | 5.7905e16 | 4.3929e16 |
| 3.4 | 1.74307e4 | 1.84555e16 | 6.2749e16 | 4.8773e16 |
| 3.40221 | 1.74316e4 | 1.84550e16 | 6.2788e16 | 4.8812e16 |
| 3.71155 | 1.74816e4 | 1.84286e16 | 6.8399e16 | 5.4423e16 |
| 4.04901 | 1.73826e4 | 1.84809e16 | 7.4829e16 | 6.0854e16 |

## Gates and plants (second run, `GATES_run2.txt`)

| gate | read | result |
|---|---|---|
| G-ARITH | all twelve figures, host and referee alike: `104.574`, `0.74466`, `205.050`, `172.426`, `243.847`, `14.78`, `1.35139e16`, `1.87674e16`, `1.92861`, `2.02450`, `1.39754e16`, `1.24587e5`. Printed beside (amendment 2): `G0 / 2.02450 = 6.90312e15` and `m1/m* = 2.86422` | GREEN |
| G-ARITH plant (`g* = 106.75` in `T*`) | `T(4.76e4) = 1.3512e16`, `T(1.68561e4) = 2.2707e16`, host and referee | convicts |
| G-PIN (first half) | at `K = k1 = 2.8641866`: `n* = 1.68561e4`, `kappa = 3.58211e-2`, `T* = 1.8767e16` and `1.87674e16`; bit for bit with the referee in kernel mode (every root, `nmax`, `kstar`, `amax`, `imax`, the `A` and `FSCAN` digests) | GREEN |
| G-PIN (second half) | FIRST-HEAT-3's G-A row 1 on lane W (`conformance/omega/first_heat3_run/GA.txt`, `d4ca1edc`): kernel and referee bit for bit; the kernel's `A` equals the record's `A_th` in every bit, `+1.1526611e-3`, `+2.7844839e-3` | GREEN |
| G-PIN plant `K = 64.2` | `n* = 4.07420e3`, `T* = 3.81734e16`: misses | convicts |
| G-READER | tan beta 45 `2.8506e16`, tan beta 55 `1.2099e16`, `2c` `1.17e16` (the record's `1.1667e16` reproduced) | GREEN |
| G-READER plant `c` halved | `T* = 3.47961e16`, above the primary's | convicts |
| G-IDENT | `m_D = 205.050/0.9998`: `K_x = 2.8642257` (prints `2.8642`), `r_x = 0.9992`; the identity within `7.8e-16` at 22 points | GREEN |
| G-IDENT plant `m_D = 174` | no sign change on `[2.4, 3.4]` (`g = 8.11e15`, `2.41e16`) | convicts |
| G-MONO | as above | RED (handed to the grid, amendment 3) |

## Amendments and what was seen when each was written

- **Amendment 1** (`fcd2e8ea`, after one blind review): binds the stake to lane W, the gates and the read's grid and bisection;
  opens the prior art (no number moves). Seen: lane W's kernel gates and the platform reprint of FRAME-JOIN-1's banked rows; no
  value at any of this stake's `K`.
- **Amendment 2** (`b1c0cda4`): the gates' first run (`GATES_run1.txt`, `6a43a89d`) printed G-ARITH red on two rows the script had
  added beyond the gate's twelve figures, `T_threshold` and `m1/m*`, where host and referee agree (`6.90312e15`, `2.86422`) and the
  stake prints its rounded `6.90311e15`, `2.86423`. Amendment 2 holds the script to the twelve; the two are printed beside.
- **Amendment 3** (`5cfd9bd0`): the lead session's ruling on G-MONO. Seen: the five `T*` and `K T*` rising at all five; no read.

## Prior art

- `r_x = sin^4(beta)(m1/m~)^2`: JOIN-INPUTS-1's paper result 6 (credited in the stake).
- **Convergent finding:** Branco, Gonzalez Felipe, Joaquim and Rebelo, hep-ph/0202030, and Akhmedov, Frigerio and Smirnov,
  hep-ph/0305322: up-type Dirac couplings leave thermal leptogenesis short of the observed excess. Their lightest heavy state sits at
  `1e3` to `1e6` GeV; this read places it at the walk's `T*`, near `2e16` GeV, and reaches the same shortfall. Credited by name.
- The democratic, rank-one mass matrix: Harari, Haut and Weyers (1978), convergent, as credited in KEYSTONE-1.

## Owed

What breaks rank one and how it moves the excess-maker's coupling: campaign 131. One tan beta for the join and the top: campaign
136.
