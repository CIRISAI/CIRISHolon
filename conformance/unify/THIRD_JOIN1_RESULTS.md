# THIRD-JOIN-1 results: at the unified coupling `1 / sqrt 3` the top lies on the measured one, and the join closes at a cell of `1.275` Planck lengths. T-MET and J-WIDE, the staked forecast

Stake `THIRD_JOIN1_STAKE.md` (frozen `13a8fe73`, one review, every item answered). Instrument `d8cf0c26` and `adbde255`
(`third_top.rs`, `lanew_ref arith_at`, `third_join1.mjs`); gates and plants `728a59d0`
(`third_join1_runs/GATES.txt`); raw outputs `1b8b0dd1`, committed alone (`READ_T_raw.txt`, `READ_J_raw.jsonl`); the
reads `8d773e39` (`READ_T.txt`, `READ_J.txt`). Line J on lane W at letter (a), kernel `488faa8a...`. Regime: the masses
engine's tree-level matching at one partner scale; the reader at `y_U` itself (`join52.rs`'s convention), `g* = 228.75`,
the supersymmetric content, the unit Dirac coupling held at `v = 174` GeV, `sin^2 beta = 0.9996`.

## The finding

**Line T: T-MET.** With the unified coupling at `1 / sqrt 3 = 0.5773502691896258`, the measured tau mass fixes tan beta,
and the engine's top pole mass comes out on the measured one over the whole partner window:

| partner scale (GeV) | tan beta the tau fixes | top pole mass (GeV) | minus the measured `172.57` |
|---|---|---|---|
| 833 | `49.1995` | `173.363` | `+0.793` |
| 1000 | `49.2588` | `173.266` | `+0.696` (`+0.40 %`) |
| 2764 | `49.5611` | `172.651` | `+0.081` |

Under MASSES-1's own bar (the window's least and greatest widened by the engine's `3 %`: `167.47` to `178.56` GeV,
against `172.57 +- 0.29`) the line is met. Under the same bar at the staked point, the record's top at tan beta 50,
`174.787` GeV, meets, and its top at the tan beta where the join closed, `178.504` GeV at `51.9`, reads high.

**Line J: J-WIDE.** With the reader at `1 / sqrt 3` and the unit Dirac coupling, the closed loop's horizon stands above
the measured one at both edges of campaign 38's cell:

| cell width (Planck lengths) | horizon predicted / measured | `K` | `n'` | `T*` (GeV) | lightest (meV) | sum (meV) | passes | `q` | `e_J` |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `1.733037` | `2.17604` | `1.875832e4` | `1.77904e16` | `1.70182` | `60.681` | 13 | `0.3426` | `3.04e-4` |
| **1.08333** | **`1.413549`** | `2.40943` | `2.299804e4` | `1.60671e16` | `1.88435` | `60.907` | 11 | `0.2661` | `2.73e-4` |
| **1.23667** | **`1.054235`** | `2.78999` | `3.083645e4` | `1.38755e16` | `2.18197` | `61.285` | 7 | `0.1603` | `2.38e-4` |
| 2 | `0.461155` | `4.21839` | `7.049438e4` | `9.17709e15` | `3.29909` | `62.799` | 6 | `0.0841` | `2.18e-4` |

At the interval's upper edge the horizon is `5.4 %` above the measured one. The loop lands on the measured horizon at a
cell of **`1.275` Planck lengths** (the straight line in `(ln a, ln r_c)` between the read points `1.23667` and `2`),
`3.1 %` above that edge.

## What the two lines state

- **T-MET:** at `y_U = 1 / sqrt 3` the engine's top lies on the measured one inside MASSES-1's bar, over the partner
  window, with no tan beta chosen.
- **J-WIDE:** with the reader at `y_U = 1 / sqrt 3` and the unit Dirac coupling, the closed loop lands on the measured
  horizon at a cell outside campaign 38's interval, on its wide side, at `1.275` Planck lengths.

**Beside the branches, as arithmetic on the reads:**

- **One tan beta now serves the top and the join.** On the record the join closed at tan beta `51.9`, where the same
  coupling put the top at `178.5` GeV, high under MASSES-1's bar; the top fits at `48.9`. At the third the tau fixes
  `49.26`, the top is `0.40 %` from its measured value, and the join closes at that same tan beta at a cell of `1.275`.
  The gap that was three units of tan beta is `3.1 %` in the cell's width, and the cell is campaign 38's.
- **What the cell has to be.** A step of three cells at `1.275` is `3.826` Planck lengths; with a cell of width
  `2 sqrt k` holding `k`, that is `k = 3.66` nats a boundary cell, against `2.63` to `3.45` under CELL-1's staked
  species rule (`CELL1_RESULTS.md`).
- **At a cell of one** the loop reads `1.73304`. `sqrt 3` is `1.73205`; the difference, `9.9e-4`, is `3.2` times the
  loop's margin there, `3.04e-4`. Printed beside; no claim rests on it.
- RANK-JOIN-1's `181.0` GeV over `174 y_H` is `1.802`: its factor at the third's coupling, with its own reader at
  `0.535`, is not `sqrt 3`. Not read here, as the stake says.

## Gates and plants (`third_join1_runs/GATES.txt`; every gate green, every plant convicts)

| gate | read | plant |
|---|---|---|
| G-PIN-M | the banked rows `0.569553`, `172.726` and `0.600649`, `174.787`, and the top-fit root `48.926`, `0.56735`, each string equal | P-M1: `0.617246`, `175.791`; P-M2: the root at `49.069`, past `49.0` |
| G-MONO-T | `y_u` strictly increasing on 35 points of `[40, 57]` at each of the three partner scales, no `Err` | P-T: the last step falls at each |
| G-PIN-J | `join52.txt`'s two rows on platform-mode roots, each string equal; the kernel bit for bit with the referee in kernel mode | P-G: the strings leave |
| G-PIN-A | `1.68561e4`, `1.92861` and `5.69518e4`, `0.57081`, each string equal; kernel and referee bit for bit | P-A: `1.14163` against `0.57081` |
| G-KREF | every root of the four read loops' last pass bit for bit with the kernel-mode referee | P-K: one bit differs |
| G-ARITH | the host's four closed forms equal to the referee's to 12 figures at each read point | P-H: the horizon moves by `0.25029753 = (174 / 246)^4` |
| G-RES | each read root within `1e-4` of the lane's direct evaluation (the largest residual `1.0e-5`) | P-R: `9.9e-3` |
| G-CONV | each loop stopped inside 60 passes, and one further pass moves `r` by `2.1e-7`, `8.8e-8`, `1.1e-7`, `5.3e-8` | P-C: `1.3e-2` |
| G-MONO-J | `1.733037`, `1.413549`, `1.054235`, `0.461155`: strictly decreasing, `q < 1` at each | P-J: the order rises |
| G-EDGE-J | `|r_c - 1|` is `0.4135` and `5.42e-2` at the two edges, against margins `2.73e-4` and `2.38e-4` | P-E: inside the margin at each edge |

## The stake's forecast beside the outcome

Forecast: **T-MET and J-WIDE, with `r_c(y_H, 1.23667)` between `1.05` and `1.21`.** Read: T-MET and J-WIDE, `1.05424`.
The drafter's figures against the reads: tan beta at 1 TeV `49.26` (read `49.2588`); the top there `173.26` (`173.266`);
the window `172.65` to `173.35` (`172.651` to `173.363`); the loop at a cell of one `1.75` (`1.7330`).

## Prior art

One Yukawa fixed by the tau at large tan beta: `PRIOR_ART.md` C25 (Ananthanarayan, Lazarides and Shafi; Hall, Rattazzi
and Sarid), a convergent finding. The democratic matrix and its heavy vector `(1, 1, 1) / sqrt 3`: C28b (Harari, Haut
and Weyers; Fritzsch; Koide). A unified third-family coupling of `1 / sqrt 3` is searched for again before any page
calls it new.

## Owed

- **Which word is read as one copy** (campaign 130): the derivation that the charged heavy family's squared coupling is
  one copy's third of the read (`ThirdShare.lean`) and the heavy neutral state's is the whole.
- **The cell** (campaign 38): which count on the wall gives `1.275` Planck lengths, or what in the join moves its
  closing cell to the count's `1.08` to `1.24`.
- **The bottom and the Higgs at this tan beta** (campaigns 136, 88): the engine's values at `49.26`, staked before they
  are read.
