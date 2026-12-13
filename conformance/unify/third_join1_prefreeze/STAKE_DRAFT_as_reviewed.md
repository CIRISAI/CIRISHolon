# THIRD-JOIN-1: the heavy family's coupling as one share of three, read at the top and at the join

DRAFT 2026-12-13, for one adversarial review before the freeze. No code for this stake exists and nothing in it
has been run. Campaigns 130, 136 and 38. Records will be `conformance/unify/third_join1_runs/`.

**Written with these numbers in view** (all on the record, none made for this stake): the tan beta at which the
top fits and the coupling there, `0.5619`, `0.5674`, `0.5733`, `0.5816` at partner scales 500, 1000, 2000 and
5000 GeV (`TABLE_ROWS2_RESULTS.md`); the closed loop's six rows from tan beta 50 to 53 (the same file, section
(c)) and FRAME-CHECKS-1's `1.8899` at `y = 0.5673`; CELL-WIDTH-1's fifteen rows (`CELL_WIDTH1_RESULTS.md`);
RANK-JOIN-1's grid and its factor `1.731`, square `2.996` (`RANK_JOIN1_RESULTS.md`). The drafter's own scaling
estimates from those tables are stated in section 5. Every comparison with a number already on the record is
arithmetic and counts zero. What this stake reads is new: the two engines at one coupling fixed in advance.

## 0. The spine and the record, read first

- `CIRISHolon.StraightLine.step3_thirds`: for every wave with a turn, the three shares after one frame sum to one
  whole, and with the score 1 each single wave holds a third. The hypothesis `Phi k ≠ 0` leaves out one corner
  of the walk's eight, the origin, which does not turn (`CIRISHolon.Forced.origin_no_turn`).
- `CIRISHolon.ForcedThree.three_copies`, `step_three_is_the_walk_on_a_class`: three copies of every word, and
  the read sits on one class. KEYSTONE-1 (`KEYSTONE1_READ.md`, K-RANK-ONE): the read's rate matrix on the three
  is rank one; in the copy basis every entry is `Gamma / 3`.
- `MASSES1_RESULTS.md`: one unified coupling `y_U`, fixed by the measured tau mass at a given tan beta, carried
  to the top and the bottom.
- `FRAME_JOIN1_STAKE.md`, `DERIVE_N_NOTE.md` chain 2: the joining relation is written with a unit Dirac coupling
  for the heavy neutral state, `m = v^2 / M`.
- `RANK_JOIN1_RESULTS.md`: with the heavy neutral state at the charged family's coupling the join does not
  close (RJ-MISS-HIGH); the squared coupling would have to be `2.996` times larger at the band's edge.

This stake does not test any of these. It reads the two engines at the coupling they give together.

## 1. The question

**H, the third.** The read's squared coupling is one whole. A word that turns holds one share of three, so the
heavy family's unified coupling is `y_H = 1 / sqrt 3 = 0.5773502691896258`. The heavy neutral state sits at the
corner that does not turn and holds the whole, `3 y_H^2 = 1`, which is the joining relation's unit coupling.

H leaves no tan beta to choose: the measured tau mass and `y_U = y_H` fix it. Two questions follow, and each is
read on an engine that exists.

- **T.** At that tan beta, where does the top's pole mass come out against the measured one?
- **J.** With the reader at `y_H`, at what cell width does the closed loop land on the measured horizon, against
  the measured cell?

H's derivation from the walk is owed as a Lean file and is not this stake's read (section 7).

## 2. Definitions

- **The masses engine.** `holon_unify::masses::predict(&Point::new(m_S, tan_beta))`, as `yu_scan.rs` calls it:
  `y_u` and `m_t_pole`. `tan_beta_H(m_S)` is the root of `y_u - y_H` on `[40, 57]` by 60 halvings.
  `m_t(m_S) = m_t_pole` at that root.
- **The staked point** is `m_S = 1000` GeV, the record's own (`MASSES1`, `TABLE_ROWS2`). **The window** is
  `m_S` in `{833, 1000, 2764}` GeV, the edges of ONE-CONTENT-1's window with supersymmetric dilution
  (`ONE_CONTENT1_RESULTS.md`, line 20).
- **The top's bar.** Measured `172.57` GeV (the record's value throughout), error `0.29` GeV (the direct
  measurements' average; opened at its source before the read, by amendment if either figure moves).
  `s_W` is half of the largest minus the smallest `m_t(m_S)` over the window.
  `sigma_T = sqrt(0.29^2 + s_W^2)`. `pull_T = (m_t(1000) - 172.57) / sigma_T`.
- **The walk's root** at washout `K`, reader coupling `y` and cell width `a`: lane W's `sxw_solve(c, y, h, d,
  eta, scale = a, 1, 1e10, 1400)` on the tables of `K`, the largest root `n'`, with `c = 4.83e-3`,
  `d = 8.92e-3`, `eta = 6.1e-10`, `g* = 228.75`, `h = 1.66 sqrt(g*)`, the ladder `32, 64, 128`, `p = 0.5`, the
  `kappa` grid `150` points on `[1e-8, 2]`: FRAME-JOIN-1's reader with CELL-WIDTH-1's scan, unchanged.
  `r = final_horizon_from_epoch(n', g*, 174) / N_meas`, `N_meas` from `H0 = 67.4`, `Omega_Lambda = 0.685`, as
  `cell_width.rs` forms it.
- **The closed loop** at `(y, a)`: start `m = 2.24` meV; `K = washout_k(m, g*, 0.9996, 2, 174)`; the root;
  `r`; `m = lightest_mass_mev(r N_meas)`; repeat until `|r / r_prev - 1| < 1e-6`, at most 60 passes. It is
  `join52.rs`'s loop with the cell width placed as `cell_width.rs` places it, and a tighter stop.
  `r_c(y, a)` is its converged `r`.
- **`a_x`** is the root of `r_c(y_H, a) - 1` on `[1, 2]` by 40 halvings.
- **The cell's bar.** `[3.25 / 3, 3.71 / 3] = [1.08333, 1.23667]` Planck lengths: CELL-1's measured cell,
  `3.25` to `3.71` (`CELL1_RESULTS.md`, line 9), over the forced three (`ForcedThree.lean`), which is campaign
  38's own interval (`CAMPAIGNS.md`, 38; `STEELMAN.md`, "The owed edges", the cell).

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** The walk's roots are lane W of S1X at letter (a) (`kernel/lane-w`, kernel `488faa8a`,
`SPEC_S1X_AMEND8.md`), through `lanew_run.mjs`'s `walkRoot`; the tables are the frozen instrument's
(`wframes`). The loop, the bisection and the closed forms are host arithmetic in `third_join1.mjs`, forked from
`rank_join1.mjs`, and checked against the referee by G-ARITH. The masses engine has no kernel tier: it is
`holon-unify`'s two-loop running, read as MASSES-1 and TABLE-ROWS-2 read it, through a new example
`third_top.rs` that only calls `predict`.

| gate | what it reads | green when |
|---|---|---|
| G-PIN-M | `predict` at `(1000, 50.0)`; the top-fit root at `m_S = 1000` | `y_u = 0.600649` and `m_t = 174.8` to the printed figures; tan beta `48.93`, `y_u = 0.5674` to the printed figures (`TABLE_ROWS2_RESULTS.md`) |
| G-PIN-J | the closed loop with `join52.rs`'s stop (`1e-4`, 40 passes) and scan (`1, 1e9, 1200`) at `a = 1`, `y = 0.600649` and `y = 0.671921` | `K = 2.375`, `n* = 2.235e4`, `r = 1.455`; and `K = 2.887`, `r = 0.985`, each to the printed figures |
| G-PIN-A | the loop opened (`K = washout_k(2.24, ...)` held), `y = 0.535`, `a = 1` and `a = 2` | `n' = 1.68561e4`, `r = 1.9286`; `n' = 5.69518e4`, `r = 0.5708` (`CELL_WIDTH1_RESULTS.md`), each within `1e-4` relative |
| G-ARITH | the host's closed forms against the referee's (`lanew_ref arith`) at every read point | every figure equal to 12 significant figures |
| G-RES | each read root against the lane's direct evaluation at it | `|direct / n' - 1| <= 1e-4` |
| G-CONV | each closed loop | stopped by its rule inside 60 passes |
| G-BRACKET | the two bisections | a sign change on the bracket; if `r_c(y_H, 1) <= 1` or `r_c(y_H, 2) >= 1` line J takes its edge branch with no root |
| G-EDGE | `a_x` against the bar's two edges, `pull_T` against `2` | none within `1e-3` relative of its edge; within it, that line is NOT READ and an amendment tightens the stop |

G-RES's `1e-4`: CELL-WIDTH-1's rows hold `2.2e-5` or better, and a shift of `1e-4` in `n'` moves `r` by at
most `2e-4` (`r` goes as `n'^-1` on the joining relation), under G-EDGE's `1e-3`.

## 4. Plants (each must turn its gate red, and is nonzero in the sector the plant acts on)

| plant | fault | gate | failing number |
|---|---|---|---|
| P-M | tan beta `50.5` in G-PIN-M's first row | G-PIN-M | `y_u` moves in its third figure |
| P-G | `g* = 106.75` in the loop | G-PIN-J | `K`, `n*` and `r` leave the printed figures |
| P-A | `r` formed from `n' / a` in place of `n'` at `a = 2` | G-PIN-A | `r` leaves `0.5708` by a factor near `2` |
| P-R | the root replaced by `1.01 n'` | G-RES | `1e-2` against `1e-4` |
| P-H | the host's joining constant with `v = 246` | G-ARITH | the constant moves by `(174 / 246)^4` |
| P-C | the stop at `1e-1` | G-CONV's companion: the loop's last two `r` printed, their ratio above `1e-6` | the ratio |

## 5. Staked, before the read

The drafter's scaling, from the record's tables and nothing else: `tan_beta_H(1000)` near `49.25`;
`m_t(1000)` near `173.2` GeV, the window `172.7` to `173.3`, `sigma_T` near `0.45`, `pull_T` near `+1.5`;
`r_c(y_H, 1)` near `1.75`; `a_x` near `1.37` by CELL-WIDTH-1's open-loop slope (the closed loop's slope is not
on the record). **Forecast: T-MET and J-WIDE.**

## 6. Outcomes: one branch for each line

**Line T**, at the staked point:

| branch | condition |
|---|---|
| T-NOT-READ | a gate red, or G-EDGE fires on `pull_T` |
| T-MET | `|pull_T| <= 2` |
| T-HIGH | `pull_T > 2` |
| T-LOW | `pull_T < -2` |

**Line J**:

| branch | condition |
|---|---|
| J-NOT-READ | a gate red, or G-EDGE fires on `a_x` |
| J-IN | `1.08333 <= a_x <= 1.23667` |
| J-NARROW | `a_x < 1.08333`, or `r_c(y_H, 1) <= 1` |
| J-WIDE | `a_x > 1.23667`, or `r_c(y_H, 2) >= 1` |

Printed beside each line and deciding no branch: `tan_beta_H` and `m_t` at each window point; `K`, `n'`, `T*`,
`T* / 4.8e15`, the lightest neutrino and the sum at `(y_H, 1)` and at `(y_H, a_x)`; `r_c(y_H, a)` at
`a = 1, 1.08333, 1.23667, 2`.

## 7. What each outcome states, and what is owed beside it

- **T-MET with J-IN:** one coupling, fixed by the count of three, gives the top from the tau with no tan beta
  chosen and closes the join on the measured horizon at the measured cell. Campaign 136's one tan beta and
  campaign 130's factor are then one statement, and the derivation of H is the run owed.
- **T-MET with J-NARROW or J-WIDE:** H gives the top; the join at `y_H` closes at a cell outside the measured
  one, by the printed `a_x`. The cell (38) and the reader's coefficient are where it is carried.
- **T-HIGH or T-LOW:** the top does not sit at `y_H` inside the window; the printed `m_t(m_S)` say at which
  partner scale it would.
- **Owed beside every outcome:** H from the walk, as a Lean file on `step3_thirds` and `origin_no_turn`: that a
  mass read's squared coupling is shared in thirds at a corner that turns and held whole at the origin. This
  stake reads H's consequences and proves no part of it.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR,
M-OPTIMUM-AS-VALUE, M-THIRDS, M-LOOP-BLIND, M-BARE-CHARGE, M-COND-PROBE

- M-SOLVED-THEN-PREDICTED: `y_H` is a number fixed here before either engine is run at it; tan beta is solved
  from the tau, and the top and the horizon are read after it. The record's figures in view are listed at the top.
- M-BAR-FROM-THE-READ: `sigma_T` takes its window term from the run; the window's three points are fixed here,
  and the branch reads the staked point only.
- M-CONTROL-CANNOT-FAIL, M-PLANT-OBS: each gate has a plant with its failing number (section 4).
- M-OPTIMUM-AS-VALUE: `a_x` is a root, compared with an interval taken from the record; no fit is made.
- The regime: every number is at the reader of section 2, `g* = 228.75`, the supersymmetric content, the partner
  scale stated with it.
- M-PLANT-SECTOR: the carrier is two engines, and each plant acts in the sector its gate reads: P-M in the
  masses engine's running; P-G, P-A, P-R and P-C in the walk's root and the closed loop; P-H in the host's
  closed forms. Each is nonzero there by the failing number of section 4.
- M-LOOP-BLIND: "the closed loop" is the fixed-point iteration of `join52.rs`; no loop marginal of a circuit or
  a diagram is read.
- M-BARE-CHARGE: "the charged family" names the heavy family's charged words; no bare charge is read.
- M-COND-PROBE: no read is conditioned on another's outcome; lines T and J each take their branch from their
  own number, and the window enters line T only through `sigma_T`.
- M-THIRDS: the third here is `step3_thirds`'s single share with the score 1; the stake reads no lone word's
  charge and makes no claim on the closed group's thirds.

witness: `CIRISHolon.StraightLine.step3_thirds`, `CIRISHolon.Forced.origin_no_turn`,
`CIRISHolon.ForcedThree.three_copies`
