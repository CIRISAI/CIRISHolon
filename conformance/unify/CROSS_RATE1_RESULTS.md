# CROSS-RATE-1 results: the form's crossing, and the walk's test stopped at G-ONE and G-FORM under amendment 1

Stake: `CROSS_RATE1_STAKE.md`, frozen at `5190df62`. Amendment 1: `CROSS_RATE1_AMEND1.md`, frozen at `1e10b58a` after one
review (`cross_rate1_amend1_prefreeze/REVIEW.md`), host changes at `42ec72cf`. The first draft of the amendment
(`a4359453`) was superseded by `dcdeb76e` and then `1e10b58a` before any gate was read under it. Campaign 131. Branch
`unify/cross-rate1-run`. Records: `cross_rate1_runs/logs/`.

**Regime of every number here.**
- The walk: V-C turned along direction 1 at the turns of `turns.txt` (box 21 at `2^j / 1024`; 15 and 27 at equal `chi`),
  branch C.
- The boxes: 15, 21 and 27, with 72, 108 and 108 mirror modes.
- The read: channel (a), C1, spin axis `(1,1,1)/sqrt 3`, place 0, read first and then the walk, tokens `54 b mod 2L`,
  512 beats, strengths `7/8, 3/4, 1/2, 1/4, 1/8`.
- The rates: rates per beat over beats 64 to 512, half-rates over 64 to 288 and 288 to 512.
- Lane R's kernel `6e83934a..0481` and runner `ce93adce..a5be` at 2 threads, bit for bit with the referee (G-BITS).

## What fired

**Both lines, X1 and X2: X-NOT-READ.** Under amendment 1, G-ONE and G-FORM are red, and both are gates of the whole
read. No staked line was read. The plants stage, G-VAR, the P-BOX-CARRIER crossings, the line plants and the second read
were not reached.

| gate | under amendment 1 | plant |
|---|---|---|
| digests | bound | |
| G-ZERO, five strengths | green on 15, 21, 27 | P-ZERO convicted (108 of 108) |
| G-HEAVY | green on 15, 21, 27 (box 21 largest `8.9e-16` against `1.87e-14`) | P-HEAVY convicted |
| G-EVEN | green on 15, 21, 27 | P-EVEN convicted |
| G-TURN | green (0 of 8,640, 12,960, 12,960 differ) | P-TURN convicted |
| G-BITS | green, 96 of 96 on each box | P-BITS convicted |
| G-CHI | green, 9 of 9, largest `9.78e-11` | P-CHI convicted (3 of 3) |
| G-FORM-PIN | green | P-FORM-PIN convicted |
| G-REPLAY | green, 9 of 9 | P-REPLAY convicted |
| G-START (amendment 1) | green, 135 of 135 cell-starts | P-START not reached |
| **G-ONE** | **red** at box 21 C2x18: one rate at 72, 72, 36 of 108 (`o_1`, `o_2`, `e_2`); green at the other 44 cells | not reached |
| G-SAME | green for `o_1`, `o_2` and `e_2` (`e_2` names `p2e` at 45 of 45 cells; laws 54 of 72, 90 of 108, 72 of 108) | not reached |
| **G-FORM** | **red** at the three strength-`1/8` cells of box 27; medians `0.92336` to `1.18226` over the 45 cells | not reached |

G-FORM's medians at the red cells, as (`o_1`, `o_2`, `e_2`), against the bar `[0.875, 1.125]`:

| cell | medians |
|---|---|
| box 27 C0x18 | `0.92336`, `0.93317`, `1.17585` |
| box 27 C18 | `0.92354`, `0.96824`, `1.17936` |
| box 27 C2x18 | `0.99969`, `0.93312`, `1.18226` |

**The two-level cells, decided by the form** (amendment 1, section 2). There are 16 cell-starts. The form's one-rate
count equals the walk's at every one of them:
- box 21 C0x18 and C18: `o_1`, `o_2`, `e_2`;
- box 21 C2x18: `e_2`;
- box 27 C0x18, C18 and C2x18: `o_1`, `o_2`, `e_2`.

The amended test brings each to one rate at 108 of 108, except two cells:
- box 21 C2x18 `e_2`: 36 of 108;
- box 27 C2x18 `e_2`: 90 of 108.

**Before the amendment** (the stake's test alone, `logs/gcells.txt` at `6a2719d9`):
- G-ONE was red at the six strength-`1/8` cells of boxes 21 and 27.
- `e_2` was one rate at 0, 0, 0 of 108 (box 21) and 36, 18, 0 of 108 (box 27).
- `o_1` and `o_2` were one rate at exactly half, 54 of 108, at five of those cells.

## The finding: where the light levels cross, computed from the form

The form's crossing was computed before any gate (`logs/form_cross.txt`, `4d570ce1`; `logs/formlaws.txt`, `7f23a73a`).
At `chi_0 = chi_21(1/512) = 1.4478e-2`:

| line | `C_form(chi_0)` | band | `kappa` (form's own zero cell) | `lambda` (form's own zero cell) |
|---|---|---|---|---|
| X1, pair 1 odd against pair 2 even | `4.581` | `2.855` to `7.350` | `0.455` (`0.684`) | `-0.666` (`1.675`) |
| X2, pair 2 odd against pair 2 even | `3.172` | `2.441` to `4.121` | `0.726` (`0.378`) | `0.046` (`0.927`) |

By its own widths the form sits in X-ONE on both lines. On box 21 at its middle turn, it puts the crossing at
`Gamma_x,form = 7.60e-2` (X1, `t_x = 0.471`) and `3.97e-2` (X2, `t_x = 0.267`), against RANK-RATIO-1's standing read at
`Gamma_b(1/2, 21) = 8.18e-2`. So at that read the pair-2 even level is the lighter of each crossing pair.

## Beside the staked lines: the form holds the walk at strength 1/8

The form's own `e_2` fidelity (`form_fid.mjs` at `f271c15e`; `logs/form_fid.txt` at `7a2d35de`) gives the walk's two
half-rates mode by mode:

| cell | form half-rates (median) | form gap | walk half-rates (median) | walk gap | both within `ln 1.125` |
|---|---|---|---|---|---|
| box 21 C0x18 | `4.278e-7`, `5.242e-7` | `0.1859` | `4.277e-7`, `5.242e-7` | `0.1859` | 108 of 108 |
| box 21 C18 | `6.746e-6`, `8.294e-6` | `0.1867` | `6.745e-6`, `8.293e-6` | `0.1867` | 108 of 108 |
| box 21 C2x18 | `1.070e-4`, `1.297e-4` | `0.1755` | `1.069e-4`, `1.296e-4` | `0.1749` | 108 of 108 |
| box 27 C0x18 | `3.522e-8`, `4.655e-8` | `0.2437` | `3.523e-8`, `4.655e-8` | `0.2437` | 108 of 108 |
| box 27 C18 | `5.554e-7`, `7.374e-7` | `0.2468` | `5.555e-7`, `7.374e-7` | `0.2468` | 108 of 108 |
| box 27 C2x18 | `8.794e-6`, `1.167e-5` | `0.2316` | `8.795e-6`, `1.167e-5` | `0.2310` | 108 of 108 |
| box 15 C18 | `6.949e-7`, `7.810e-7` | `0.1121` | `6.949e-7`, `7.810e-7` | `0.1119` | 72 of 72 |
| box 21 C1 (`1/2`) | `1.827e-6`, `1.828e-6` | `0.0014` | `1.827e-6`, `1.828e-6` | `0.0014` | 108 of 108 |

G-START under amendment 1 holds the form's total decay at beat 512 to the walk's within `ln 1.125` at more than half
the modes of all 135 cell-starts.

## Owed

The lines X1 and X2 on this carrier. Under the frozen stake and amendment 1 a red gate means no line is read, so the next
step is the research lead's.

## Campaign 131, proposed line

In `cross_rate1_runs/CAMPAIGNS_LINE.md`.

## Amendment 2: drafted, its order check failed, not made

The research lead's word of 2026-12-15 opened a second amendment. Its draft (`CROSS_RATE1_AMEND2.md`, `420247fb`) was
never frozen. It added to G-ONE's bar at the two-level cell-starts the form's own departure `d(L, j)`. That is the median
`|ln(h_form / h_walk)|` over each turn's one-rate cell-starts, both windows, at the modes that are one rate by the stake's
test. The draft required `d` to go as the turn squared, the order of the marked strings the form leaves out: on each box,
the slope of `ln d` against `ln eps` had to lie in `[1.5, 2.5]` before any bar was used. The tool is `cross_host.mjs
departure` (`a254b1c0`, committed alone before it ran), and the log is `logs/departure.txt` (`bee4faaa`).

| box | `d` at j0 | `d` at j1 | `d` at j2 | slope |
|---|---|---|---|---|
| 15 | `2.69e-6` | `8.60e-6` | `2.35e-6` | `-0.098` |
| 21 | `2.03e-5` | `5.26e-5` | `1.45e-4` | `1.417` |
| 27 | `9.50e-6` | `1.67e-5` | `4.61e-5` | `1.141` |

The check fails on every box. Ruled by the lead, the amendment is not made, for two reasons:
- **G-ONE.** The term fails the order check it had to pass. It is also about 7 times too small to bear on box 21 C2x18
  `e_2`, whose window-288-512 departure is `1.0e-3` against amendment 1's bar `5.8e-4`.
- **G-FORM.** Amendment 1, section 2, frozen, already rules that a G-FORM median outside `[0.875, 1.125]` at a two-level
  cell is read under the stake's rule unchanged, and is not a second fault to amend.

Both lines stay X-NOT-READ on this instrument.

## The host check on the converged solve

The form's levels here come from Durand-Kerner with one refinement and inverse iteration. TURN-ONE-2 found that solve
unconverged on its own carrier, and the departures above have no order in the turn. So the form was recomputed with
TURN-ONE-2's solver (`c1bf1178`, taken as text into `tools/form_levels_conv.mjs`). That solver makes each level a
converged eigenpair of `H(z) x = z x` by the two-sided Rayleigh quotient, with `H` re-evaluated at every step, until the
residual is at or under `2 b_P` or 40 steps have run. The tools were committed alone before they ran (`3d63996a`). The
logs are at `fcc1267d` and `3ff072d9`. No kernel job ran, and no gate or line was read.

**(a) The finding holds to every printed figure.** On the converged levels:
- `C_form(chi_0)` is `4.580753` (X1, band `2.855` to `7.350`) and `3.171938` (X2, band `2.441` to `4.121`), the banked
  `4.581` and `3.172`;
- `kappa` is `0.45485` and `0.72571`, and `lambda` is `-0.66589` and `0.04551`;
- the nine median `Gamma_x` lines are identical to the record's.

Per mode, the crossing files are byte-equal at 4 of 9 cells. At the other five they move by at most `7.3e-6` relative
(box 27, j 2). Logs: `logs/form_cross_conv.txt`, `logs/formlaws_conv.txt`.

**(b) The 16 two-level cell-starts** (`logs/conv_check.txt`):
- **The form's half-rates move** by medians of `6e-9` to `6.4e-7`, and at most `3.9e-6`.
- **Box 21 C2x18 `e_2`** departs from the walk by `2.35e-4` (window 64-288) and `9.66e-4` (window 288-512), against
  amendment 1's bar `9.45e-3` and `5.76e-4`. It is one rate at 36 of 108, still red.
- **The other 15** stay green, with box 27 C2x18 `e_2` at 90 of 108.

G-ONE's red there is the walk against the form. It is not the host's solve.

**(c) The departure's order on the converged solve** (`logs/departure_conv.txt`):

| box | `d` at j0 | `d` at j1 | `d` at j2 | slope |
|---|---|---|---|---|
| 15 | `1.97e-6` | `2.42e-5` | `3.37e-5` | `2.054` |
| 21 | `1.97e-5` | `5.00e-5` | `1.45e-4` | `1.440` |
| 27 | `1.17e-6` | `5.24e-7` | `4.40e-5` | `2.622` |

Box 15 now scales as `eps^2`. Boxes 21 and 27 stay outside `[1.5, 2.5]`.

**(d) Levels not converged** (`logs/form_one_conv.txt`): 9 to 18 per cell, out of 432 or 648, at strengths `7/8` and `3/4`
only. Every level converges at `1/2`, `1/4` and `1/8`, the strengths where the two-level cells and the red gates sit.

## Owed

The lines X1 and X2, on an instrument whose starts are the form's own eigenvectors: the read by content. It waits on
TURN-ONE-2's rerun proving that instrument.
