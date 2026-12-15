# CROSS-RATE-1 results: the form's crossing, and the walk's test stopped at strength 1/8

Stake: `CROSS_RATE1_STAKE.md`, frozen at `5190df62`. Campaign 131. Branch `unify/cross-rate1-run`. Records:
`cross_rate1_runs/logs/`.

## The finding: where the light levels cross, computed from the form

The six-spin form gives the crossing of each odd level with the pair-2 even level, computed before any gate or lane
job (`logs/form_cross.txt`, `4d570ce1`; `logs/formlaws.txt`, `7f23a73a`). At the reference `chi_0 = chi_21(1/512) =
1.4478e-2`:

| line | `C_form(chi_0)` | band | `kappa` (the form's own zero cell) | `lambda` (the form's own zero cell) |
|---|---|---|---|---|
| X1, pair 1 odd against pair 2 even | `4.581` | `2.855` to `7.350` | `0.455` (`0.684`) | `-0.666` (`1.675`) |
| X2, pair 2 odd against pair 2 even | `3.172` | `2.441` to `4.121` | `0.726` (`0.378`) | `0.046` (`0.927`) |

Per cell, `Gamma_x,form / chi` runs `4.20` to `7.88` on X1 at seven cells, with box 27's two upper turns (bracketed at
36 of 108 modes) at `4.93` and `1.30`, and `2.42` to `3.95` on X2. The bands and zero cells in this table are the form's own scatter. The
lines would add the kernel's departure.

**What the crossing says about the order of the light levels at the record's standing read.** RANK-RATIO-1 read at
strength `1/2` on box 21 at its middle turn, where `Gamma_b(1/2, 21) = 8.18e-2`. The form puts that cell's crossings at
`Gamma_x,form = 7.60e-2` (X1, `t_x = 0.471`) and `3.97e-2` (X2, `t_x = 0.267`). So at the standing read both odd levels
already sit above the pair-2 even level: the even level is the lighter at `1/2`, and it is the heavier below `t_x`. That
is RANK-RATIO-1's crossing cells (7, 5, 5 of 9) located as a rate.

Regime: V-C turned along direction 1 at the turns of `turns.txt` (box 21 at `2^j / 1024`; 15 and 27 at equal `chi`,
G-CHI to `9.78e-11`), branch C, boxes 15, 21, 27 (72, 108, 108 mirror modes), channel (a), C1, spin axis
`(1,1,1)/sqrt 3`, place 0, read first and then the walk, tokens `54 b mod 2L`, strengths `1/8` to `7/8`, rates in units of
the beat.

## The walk's test

Lane R's kernel `6e83934a..0481` and runner `ce93adce..a5be` at 2 threads, all 45 cells (`logs/digests.txt`). In the
stake's order:

| gate | result | plant |
|---|---|---|
| digests | bound | |
| G-ZERO, five strengths | green on 15, 21, 27 | P-ZERO convicted (108 of 108) |
| G-HEAVY | green on 15, 21, 27 (box 21: largest `8.9e-16` against `1.87e-14`) | P-HEAVY convicted |
| G-EVEN | green on 15, 21, 27 (box 21: median angles `2.064e-2`, `4.128e-2`, `8.260e-2`) | P-EVEN convicted |
| G-TURN | green (0 of 8,640, 12,960, 12,960 differ) | P-TURN convicted |
| G-BITS | green, 96 of 96 on each box | P-BITS convicted |
| G-CHI | green, 9 of 9, largest `9.78e-11` | P-CHI convicted (3 of 3) |
| G-FORM-PIN | green | P-FORM-PIN convicted |
| G-REPLAY | green, 9 of 9 | P-REPLAY convicted |
| **G-ONE** | **red** at the six strength-`1/8` cells of boxes 21 and 27 | not reached |
| G-SAME | `o_1` green, `o_2` green, `e_2` red (no named `e_2` at the same `1/8` cells) | not reached |
| G-FORM | red at the same cells (no one-rate `e_2` mode to compare) | not reached |

**G-ONE.** `e_2` is one rate at more than half the modes at 39 of 45 cells. It is not one rate at strength `1/8` on boxes
21 and 27:

| cell | `e_2` one rate | walk's half-rates, median (64-288, 288-512) | gap |
|---|---|---|---|
| box 21 C0x18 | 0 of 108 | `4.277e-7`, `5.242e-7` | `0.186` |
| box 21 C18 | 0 of 108 | `6.745e-6`, `8.293e-6` | `0.187` |
| box 21 C2x18 | 0 of 108 | `1.069e-4`, `1.296e-4` | `0.175` |
| box 27 C0x18 | 36 of 108 | `3.523e-8`, `4.655e-8` | `0.244` |
| box 27 C18 | 18 of 108 | `5.555e-7`, `7.374e-7` | `0.247` |
| box 27 C2x18 | 0 of 108 | `8.795e-6`, `1.167e-5` | `0.231` |
| box 15 C18 (green) | 72 of 72 | `6.949e-7`, `7.810e-7` | `0.112` |

The bar is `0.125`. At strength `1/2` (box 21 C1) the gap is `1.4e-3`.

**Both lines: X-NOT-READ.** G-ONE is a gate of the whole read, and G-SAME red for `e_2` stops both lines. No staked line
was read. The line plants were not reached. The second read of the tables was not made.

## The form at strength 1/8

The form was asked for `e_2`'s fidelity at those cells (`cross_rate1_runs/tools/form_fid.mjs`, committed alone at
`f271c15e`; `logs/form_fid.txt`, `7a2d35de`). It uses the form's six levels and right vectors, `e_2`'s start as
`br3ref mirror` builds it, and `F(t) = |sum_k a_k <s|x_k> z_k^t|^2`, read with G-ONE's half-rates.

The form gives the walk's two half-rates at every mode:

| cell | form's half-rates, median | form's gap | walk's gap | form one rate | both within `ln 1.125` |
|---|---|---|---|---|---|
| box 21 C0x18 | `4.278e-7`, `5.242e-7` | `0.1859` | `0.1859` | 0 | 108 of 108 |
| box 21 C18 | `6.746e-6`, `8.294e-6` | `0.1867` | `0.1867` | 0 | 108 of 108 |
| box 21 C2x18 | `1.070e-4`, `1.297e-4` | `0.1755` | `0.1749` | 0 | 108 of 108 |
| box 27 C0x18 | `3.522e-8`, `4.655e-8` | `0.2437` | `0.2437` | 36 | 108 of 108 |
| box 27 C18 | `5.554e-7`, `7.374e-7` | `0.2468` | `0.2468` | 18 | 108 of 108 |
| box 27 C2x18 | `8.794e-6`, `1.167e-5` | `0.2316` | `0.2310` | 0 | 108 of 108 |
| box 15 C18 | `6.949e-7`, `7.810e-7` | `0.1121` | `0.1119` | 72 | 72 of 72 |
| box 21 C1 (control, `1/2`) | `1.827e-6`, `1.828e-6` | `0.0014` | `0.0014` | 108 | 108 of 108 |

The one-rate counts are equal to the walk's on every cell. The form's levels in `form_fid.mjs` equal `form_core.mjs`'s
rates to the bit at every mode.

The walk and the form agree. What fails at `1/8` is the gate's premise, one rate: there `e_2`'s fidelity carries two of
the form's levels whose rates are too close to separate in 512 beats. The fault is in the gate. It is fixed by an
amendment committed alone before any rerun. At those cells the amendment replaces the one-rate condition by its derived
form: the walk's half-rates against the form's. The amendment goes to a fresh reviewer before it is frozen.

## Owed

The amendment to G-ONE at strength `1/8` (with G-SAME and G-FORM, which read the same cells). After it, one run: the
read from `gcells` in the stake's order. That run is G-REPLAY, G-ONE, G-SAME and G-FORM, the plants with G-VAR and the
P-BOX-CARRIER crossings, the lines X1 and X2, and the second read.

## Campaign 131, proposed CAMPAIGNS.md line

CROSS-RATE-1 (`unify/cross-rate1-run`): the form's crossing `C_form(chi_0) = 4.581` (X1) and `3.172` (X2), `kappa`
`0.455` and `0.726`. The walk's test is stopped at G-ONE, where `e_2` is not one rate at strength `1/8` on boxes 21 and
27 (gaps `0.175` to `0.247` against `0.125`). The form gives the walk's two half-rates there at every mode, so the fault
is the gate's premise. Owed: the amendment to G-ONE at `1/8`, reviewed, then the rerun from `gcells`.
