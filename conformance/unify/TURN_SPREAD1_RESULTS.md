# TURN-SPREAD-1 results: line TS fires ONE-SCALE, the forecast met

2026-12-14. Stake `TURN_SPREAD1_STAKE.md` (frozen at `0828d083` on `unify/turn-spread1`, copied at `97d9e164`),
amendments 1 (`379ddfaa`) and 2 (`fc994910`), instrument `45cf984f`. Read at 15:38; logs in
`turn_spread1_runs/logs/` (`741f492e`, `d84dad7a`).

## The finding

A turn of the walk on all three axes, at the hand's spread (`3.33 %` across the axes) or none, in every orientation,
gives the five light copies one scale. `r = g_1 / median(g_2 .. g_5)` lies from `0.81267` to `0.82325` at all 270
cells: `0.81280` to `0.82325` at the 27 cells with no spread, `0.81267` to `0.82325` at the 81 cells with the full
spread. The spread moves `r` at first order, `n_med = 1.000175`, with all 81 groups in the cell `(0.5, 1.5)`, and by
little: `D(1)` from `-1.2805e-4` to `+1.0276e-4` against `ln phi = 0.251314`. Branch **ONE-SCALE** fired. The forecast
was ONE-SCALE with `n_med` in `(0.5, 1.5)`: **met**, on both counts.

## The line, TS

| quantity | value |
|---|---|
| cells under 0.1 / 0.1 to 0.5 / over 0.5 | 0 / 0 / 270, of 270 |
| cells within a factor `phi` of a band edge | 0 |
| `r` at `s = 0` (27 cells) | `8.12798e-1` to `8.23250e-1` |
| `r` at `s = 1` (81 cells) | `8.12666e-1` to `8.23254e-1` |
| `n_med` | `1.000175` |
| groups by cell of `n`: `|n| < 0.5`, `(0.5, 1.5)`, `(1.5, 2.5)`, elsewhere | 0, 81, 0, 0 of 81 |
| group `n` | `0.98005` to `1.00407` |
| `D(1)`, median over modes, at the 81 groups | `-1.2805e-4` to `+1.0276e-4` |
| modes whose `D` is read, per group | 63 to 108 (more than half the box's mirror modes in every group) |

The branches in order: NOT-READ did not fire (every gate green; every form level finite, above `4L x 2^-52`, every root
search converged under amendment 1; `D` read at more than half the modes in every group). R-NOT-READ did not fire
(every cell in one band). TWO-SCALE and FIRST did not fire (`r < 0.1` at no cell). ONE-SCALE fired (`r > 0.5` at all
270 cells).

`r` at `s = 0`, the turn alike on the three axes, by box and strength (top rung, `x34`, `x12`, `x14` for `t = 3/4, 1/2,
1/4`): box 15 `0.82266`, `0.82271`, `0.82256`; box 21 `0.82324`, `0.82325`, `0.82310`; box 27 `0.82238`, `0.82229`,
`0.82212`. The kernel's own `r_k` at the same cells: `0.82099` to `0.82205`. Every cell's `r` and `r_k` are in
`logs/line.txt`.

## Gates (all green)

| gate | number |
|---|---|
| G-COUNT | 72, 108, 108 mirror modes on 15, 21, 27, against 72, 108, 108 |
| G-ZERO | 72 of 72, 108 of 108, 108 of 108 modes at each strength; largest `|ln F(512)|` `1.739e-13` against `6.821e-12` (15), `1.185e-13` against `9.550e-12` (21), `1.670e-13` against `1.228e-11` (27) |
| G-HEAVY | every mode, box and strength within `1.332e-14`, `1.865e-14`, `2.398e-14`; largest `1.110e-15`; `w L / 3` and `3 s^2` both `1.000000000000`; `Gamma_b` at 21: `1.423162222e-1`, `8.178687320e-2`, `3.688337124e-2` |
| G-REPLAY | 9 of 9 canonical digests equal RANK-RATIO-1's `canon1_L21.txt` |
| G-FORM-PIN | `sixspin.txt` `340bcadb..0bd0e` and `kept_branch.txt` `87171158..863fb` byte for byte |
| G-TURN | 0 of 40,176 (15), 0 of 60,264 (21), 0 of 60,264 (27) requests differ |
| G-PLACE | `p = 1, 2` on every box: 72 of 72, 108 of 108, 108 of 108 modes within `b`; largest: levels `4.441e-16`, spin vectors `2.220e-16`, form rates `5.551e-16` |
| G-BITS | 96 of 96 referee series equal lane R's bit for bit on each box |
| G-ONE | 0 of 270 cells where any light start is one rate at not more than half the modes |
| G-FORM | medians of `g_i / G_(i)` by rank from `0.99661` to `1.06759`; 0 of 270 cells outside `[0.875, 1.125]` |
| G-AGREE | `r / r_k` from `1.00144` to `1.01063` at the 243 line cells; 0 outside `[7/9, 9/7]` |
| G-SAME | order in the turn on 15, 21, 27: `g_1` 1.996, 1.997, 1.994; `g_2` 2.005, 2.003, 2.005; `g_3` 1.998, 1.999, 1.998; `g_4` 2.003, 2.002, 2.003; `g_5` 2.001, 2.001, 2.000; every level in the cell 2 on all three boxes |
| amendment 1's convergence | every mode of every cell converged |

## Plants (every one convicted)

| plant | what its gate or line did |
|---|---|
| P-COUNT | box 27 gives 144 with the cone exclusion dropped |
| P-ZERO | G-ZERO fails at 108 of 108 modes with the diluted read |
| P-HEAVY | passes at 0 of 72 / 108 / 108 modes at every box and strength |
| P-REPLAY | 0 of 9 digests equal with `eps` doubled |
| P-FORM-PIN | form digest `e3b0c442..` and kept `09bbad5d..`, neither the record's |
| P-TURN | G-TURN fails 648 of 648 requests (box 21, cell `T2s1o0x12`) |
| P-PLACE | passes at 0 of 108 modes, box 21 |
| P-BITS | 96 of 96 series differ on each box |
| P-ONE | G-ONE red at 270 of 270 cells for the first start |
| P-FORM | G-FORM red (median down to `-12883.9`), G-AGREE and G-SAME red |
| P-AGREE | G-AGREE red, `r / r_k` `0.47119` to `0.47551`, 243 of 243 outside |
| P-SAME | G-SAME red for `g_1` (box 27's order 2.994, cell 3) |
| P-R1 | the line fires BETWEEN |
| P-R2 (amendment 2) | the line fires BETWEEN |
| P-N | planted `n_med` `2.0001749954443917` against unplanted `1.0001749954443888`; difference from `+1` is `2.9e-15`, under `1e-12` |
| P-CONV (amendment 1) | the bar over `2^20` converges 0 of 108 modes (box 21, `T2s1o0x12`); the bar itself 108 of 108 |

## The second read

The read made again in order: 93 of 93 answer tables (90 cells and 3 G-ZERO tables) equal on their canonical digests
on each of the boxes 15, 21, 27 (`logs/second.txt`, `canon1_L*.txt`, `canon2_L*.txt`).

## Printed beside, deciding nothing

**The hand's view.** The sizes `e_j = X_j`, HAND-5's three values, at strength `1/2`, place 0; every root search
converged.

| box | `o` | `r` | five light levels | largest rate |
|---|---|---|---|---|
| 15 | 0 | `0.89823` | `2.077e-2 2.242e-2 2.278e-2 2.295e-2 2.323e-2` | `2.401e-2` |
| 15 | 1 | `0.87659` | `1.989e-2 2.233e-2 2.279e-2 2.293e-2 2.322e-2` | `2.367e-2` |
| 15 | 2 | `0.86850` | `1.947e-2 2.229e-2 2.274e-2 2.294e-2 2.321e-2` | `2.421e-2` |
| 21 | 0 | `0.40440` | `6.312e-3 1.508e-2 1.604e-2 1.630e-2 1.644e-2` | `1.703e-2` |
| 21 | 1 | `0.47422` | `7.265e-3 1.530e-2 1.604e-2 1.629e-2 1.643e-2` | `1.712e-2` |
| 21 | 2 | `0.48236` | `7.859e-3 1.532e-2 1.604e-2 1.630e-2 1.645e-2` | `1.719e-2` |
| 27 | 0 | `0.40921` | `4.865e-3 1.085e-2 1.220e-2 1.263e-2 1.285e-2` | `1.366e-2` |
| 27 | 1 | `0.34399` | `4.190e-3 1.102e-2 1.232e-2 1.267e-2 1.291e-2` | `1.424e-2` |
| 27 | 2 | `0.48132` | `5.845e-3 1.133e-2 1.215e-2 1.263e-2 1.282e-2` | `1.381e-2` |

At the hand's own sizes, outside the regime of the rungs, the lowest light level stands apart from the other four on the
boxes of 21 and 27: `r` from `0.344` to `0.482`, the other four from `0.0151` to `0.0165` (21) and `0.0109` to
`0.0129` (27). On the box of 15 it stays with them, `r` from `0.869` to `0.898`.

**The measured light ratios, from the record**, set beside `r`, no line reading one against the other. At the rungs
`r = 0.813` to `0.823`; in the hand's view `0.344` to `0.898`.

| ratio | at `1e16` GeV (reading A) | its square (reading B) |
|---|---|---|
| `m_u / m_c` | `1.9793e-3` | `3.918e-6` |
| `m_d / m_s` | `5.0388e-2` | `2.539e-3` |
| `m_e / m_mu` | `4.7467e-3` | `2.253e-5` |
| `m_1 / m_2` (record's neutrinos) | `0.2498` | `0.0624` |

## What it states, and what it owes

ONE-SCALE, as section 7 words it: a turn of the walk on three axes, at the hand's spread or none, in every orientation,
gives the five light copies one scale; the spread moves it at first order (`n_med = 1.000175`), by `|D(1)| <= 1.28e-4`.
The second light scale is not the spread's. Owed, each staked as its own run: the second scale from what the record
names next, the word's spin across sectors (Candidate B) and the mirror's two laws on one axis (MIRROR-1). TURN-ONE-1
(`TURN_ONE1_STAKE.md`, the turn with one size per sub-step position) is the run staked beside this one.

No outcome moves a row of the fair table by itself. The one-scale reading of the democratic mass matrix's light block
is set beside the flavour-democracy programme's breakings (Harari, Haut and Weyers; Fritzsch and Xing), credited by
name.

## The regime

V-C turned on axis `j` by `eps_i(L) (1 + s a_((j + o) mod 3))`, `eps_i(L) L = 21 x 2^(i - 16)`, `i = 0, 1, 2`,
`s = 1, 1/2, 1/4, 0`, `o = 0, 1, 2`, `a` HAND-5's level-4 spread at `lambda = 1`; branch C (copies `-3 .. 2`); boxes 15,
21, 27 with 72, 108, 108 mirror modes; 512 beats, the read first and then the walk at place 0 (places 1 and 2 in
G-PLACE), channel (a), strengths `3/4, 1/2, 1/4`; the form's levels computed, the kernel's light rates over beats 64 to
512 on lane R's certified kernel `6e83934a..0481` with runner `ce93adce..a5be`.
