# FORM-SOLVE-CHECK: the six-spin form's levels as converged eigenpairs, against the record

2026-12-15. Asked for by the lead after TURN-ONE-2's G-VEC went red. Instrument: `six_spin/sixspin_one.mjs lev vec=1` at
`c1bf1178`. Driver and checker: `form_solve_check/run.sh`, `check.mjs`. Records: `form_solve_check/logs/`. Every job ran
through the scheduler. Nothing on `origin/main` was edited.

## The finding

The record's form takes each level by Durand-Kerner and one fixed-point step, then its vector by three inverse iterations.
Here each level is polished to a converged eigenpair `H(z_k) x_k = z_k x_k` with the two-sided Rayleigh quotient, `H`
re-evaluated every step, until its residual is at or under `2 b_P` (`b_P = 16 L 2^-52 + 2 x 216 x 2^-52 x 1e-3 x 30`) or
for 40 steps.

**Every read on main that used the form holds on the polished form.** On TURN-SPREAD-1's 270 cells the five light levels move at most
`1.5e-7` relative, and `r(cell)` moves at most `1.2e-7`. The line TS is ONE-SCALE again, number for number:
- `r` from `0.812666` to `0.823254`, 270 of 270 cells over 0.5;
- `n_med 1.000175`, 81 of 81 groups in `(0.5, 1.5)`;
- `D(1)` from `-1.2805e-4` to `1.0276e-4`.

On the T-ONE line cells, the form's values of TURN-ONE-1 and TURN-ONE-2 are unchanged to every printed digit: N
`0.255919` (`lambda = 1`) and `0.256100` (`lambda*`), P `3.90749` and `3.90473`, H `0.991346` and `0.991587`.

Two kinds of level do not converge to `2 b_P` within 40 steps:
- **TURN-SPREAD-1's heavy level** (rank 6) on 90 of 270 cells, all at strength `3/4`. That is 1,350 levels: 270 on box 15
  and 540 on each of 21 and 27. Residual `2.2e-12` to `1.9e-6`. The heavy level enters no line of TURN-SPREAD-1; its
  hand's view prints it beside.
- **T-FRAME light and heavy levels** at TURN-ONE-2's standing read: 12 levels in 7 of 18 T-FRAME cells, residual `8.6e-9`
  to `4.8e-4`. Among them are the four modes where the record's level 1 is not a root: box 15 F1s key 161, box 27 F11
  key 263, box 27 F1s keys 10 and 270. All 18 T-ONE cells converge at every level.

The closed-form ratios `0.064813 : 0.52621 : 1` are `TurnBreak.quadratic_ladder_var`'s. They do not pass through this
solve.

## Per cell

### TURN-SPREAD-1, 270 cells (`logs/spread_L*.txt`)

| box | cells | largest move, levels 1 to 5 | largest move, level 6 | levels not converged |
|---|---|---|---|---|
| 15 | 90 | `4.1e-8, 3.0e-8, 3.1e-8, 1.2e-8, 1.1e-8` | `0.31` | 270, all level 6, at `t = 3/4` |
| 21 | 90 | `5.3e-8, 1.5e-7, 2.8e-8, 9.4e-8, 2.6e-8` | `0.62` | 540, all level 6, at `t = 3/4` |
| 27 | 90 | `5.4e-8, 1.2e-7, 2.5e-8, 7.8e-8, 2.3e-8` | `0.37` | 540, all level 6, at `t = 3/4` |

At `t = 1/2` and `1/4` every level of every cell converges, in at most 13 and 5 steps. The unpolished path pins to the
record: one cell a box, rates and convergence columns, byte for byte (`logs/run.out`, PIN lines). The polished line and
gates are in `logs/spread_line_polished.txt` and `logs/spread_gcells_polished.txt`:
- G-ONE, G-FORM, G-AGREE and G-SAME are as recorded;
- G-FORM's rank medians run `0.99661` to `1.06759`;
- `r / r_k` runs `1.00144` to `1.01063`.

The line printed NOT-READ only for the absence of the run's gate file in the scratch root. For this print, the convergence
column was set to the light levels' state. With the polished convergence column taken as written, TURN-SPREAD-1's
convergence clause reads the heavy level's non-convergence (`logs/spread_line_polished_convflag.txt`).

### TURN-ONE-2, 36 cells at the standing read (`logs/one2_L*.txt`)

- **T-ONE, 18 cells:** every level converges, in at most 10 steps. The largest moves:
  - 27 O1s, levels 3 and 4: `2.9e-3` and `3.1e-3`;
  - 27 Ohs, level 2: `6.5e-4`; level 6: `3.2e-2`;
  - 15 O2s, level 1: `9.5e-5`;
  - every other cell: at most `4e-6`.
- **T-FRAME, 18 cells:** 11 converge. Not converged:

  | cell | levels (mode:level:residual) |
  |---|---|
  | 15 Fhs | `9:6:4.8e-4`, `135:1:1.1e-4` |
  | 15 F1s | `161:1:5.0e-5` |
  | 15 F2s | `215:1:7.3e-5` |
  | 27 Fh1 | `262:1:5.7e-6`, `497:6:3.1e-5` |
  | 27 Fhs | `603:6:1.8e-6` |
  | 27 F11 | `263:1:9.7e-5`, `488:6:8.6e-9` |
  | 27 F1s | `10:1:1.9e-5`, `270:1:1.7e-5` |
  | 27 F2s | `488:6:7.6e-5` |

  Level 1 moves by up to `1.16` relative (27 F1s, where the record's rate is at or under zero), `0.81` (15 F1s) and
  `0.21` (15 Fhs).

## The reads on main, on the polished form

| read | the record | polished | holds |
|---|---|---|---|
| TURN-SPREAD-1 line TS | ONE-SCALE; `r` `0.812666` to `0.823254`; `n_med 1.000175`; `D(1)` `-1.2805e-4` to `1.0276e-4` | the same to every printed digit; `r(cell)` within `1.2e-7` | yes |
| TURN-SPREAD-1 G-FORM, G-AGREE | `0.99661` to `1.06759`; `1.00144` to `1.01063` | the same | yes |
| TURN-ONE-1 and TURN-ONE-2 form values, T-ONE | N `0.255919`, `0.256100`; P `3.90749`, `3.90473`; H `0.991346`, `0.991587` | the same | yes |
| TURN-ONE-1 and TURN-ONE-2 form values, T-FRAME | crossed at 106 to 108 of 108 modes | the same counts | yes |

## The regime

- **TURN-SPREAD-1:** V-C turned on three axes at `eps_i(L)(1 + s a)`; boxes 15, 21, 27; holding strengths `3/4, 1/2, 1/4`;
  token step 54.
- **TURN-ONE-2:** T-ONE and T-FRAME at `sigma X_0(lambda)`, `sigma = 1/2, 1, 2`, `lambda = 1` and `lambda*`, at the standing
  read `t_s = 3.8986e-3`.
- **Both:** branch C; the form's `2L` momenta; the polish at most 40 steps to `2 b_P`.

## Owed

What the form holds at the T-FRAME modes where the record's root is not a root, and why TURN-SPREAD-1's heavy level at
strength `3/4` stops short of `2 b_P`. One run: a solve of `det(z - H(z)) = 0` near the copy poles, by a method that
resolves the five-fold cluster and the heavy level at strong read.

## Text proposed for main (not applied)

For `six_spin/` (beside `sixspin.txt`): "The form's levels in `sixspin.txt` and `kept_branch.txt` are Durand-Kerner roots
with one fixed-point step. Polished to converged eigenpairs (`FORM_SOLVE_CHECK.md`), the light levels move at most
`1.5e-7` on TURN-SPREAD-1's cells and every read built on them holds."
