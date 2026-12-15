# TURN-SPREAD-1: the answer to the review, item by item

The review is `REVIEW.md` (unchanged as sent), on the draft `0eb58a60`. 2 blocking, 5 major, 5 minor, 5 notes. Every
finding is accepted and applied to `TURN_SPREAD1_STAKE.md` in one pass. Nothing was run on the kernel for this answer.

| # | accepted | what changed in the stake |
|---|---|---|
| B1 | yes | The spread's own move is read at one mode against `s = 0`: `D(s) = ln r(s) - ln r(0)`, with its floor `delta_D` from the form's rounding (the kernel's width cancels in the difference at one mode). `n` is the slope of `ln |D|` against `ln s`. TWO-SCALE and FIRST now require `r > 0.1` at `s = 0` and `r < 0.1` at `s = 1`. ONE-SCALE prints the order and size of the spread's move. Section 1 asks both: one scale, and the order of the spread. |
| B2 | yes | (a) place `p` is request place `5p`, `Carrier::Vc { start: p }`. (b) The identity with its indices: place `p` at `(k, e)` is place 0 at `k'_a = k_((a + p) mod 3)`, `e'_a = e_((a + p) mod 3)`, spin `v'_a = v_((a + p) mod 3)`, the direction the review checked for `p = 1`. (c) `modes=<file>` in the referee stage and the form script. (d) The object: the walk's six levels and six spin vectors on the referee, and the form's six rates. (e) The bar `b = 16 L x 2^-52`, absolute, derived for the walk's levels (G-EVEN) and for the form's rates (the `2L`-term sum of `R_reg`, eight operations a term). |
| M1 | yes | Three orientations `o = 0, 1, 2` of the spread against the mode set, all read by the line; section 0 gives the reason from `frame_turn` and HAND-5's addendum. Cells 108 to 270; requests `62,208` to `155,520`. |
| M2 | yes | G-FORM matches the kernel's sorted rates to the form's sorted levels one to one by rank. The kernel's own `r_k` is read, and G-AGREE holds `r` to it within `phi`. The line decides on the form's `r` (computed, as CROSS-RATE-1's frozen stake reads its crossing) only with the kernel holding it under G-FORM and G-AGREE. |
| M3 | yes, with a different derivation | `r` is a ratio of two levels each held in `[0.875, 1.125]`, so the form's `r` over the kernel's lies within the ratio of the band's ends: `phi = 1.125 / 0.875 = 9/7`, `ln phi = 0.251314`, either side. The review's `(1/0.875)^2` counts the low end twice. `delta_n` is gone with B1. The ruling's reach is stated: RANK-RATIO-1's G-FORM held four named starts; this stake holds five sorted ranks to the same band. That extension is for the lead's ruling at the freeze. |
| M4 | yes | P-R1 (`g_1 / 20` at every line cell: the line must leave ONE-SCALE) and P-R2 (`r = 0.3` at every cell: the line must fire BETWEEN). P-N kept as a check of the host, on `D`. |
| M5 | yes | G-REPLAY's requests use MIRROR-1's default starts, no `own=1`. |
| S1 | yes | The rung index is `i`. |
| S2 | yes | `a` from `ELECTRON_staked_lam1.txt`'s level-4 line, 17 digits; IEEE bits printed (`3f6015120919e400`, `bf920f740fd98620`, `3f900cd1ceb649c0`). |
| S3 | yes | The middle band is closed, `0.1` and `0.5` included. |
| S4 | yes | Title "with the hand's spread"; section 0 states the turns are the hand's ratios at sizes about a thousand times under `X`. |
| S5 | yes | P-ONE plants a built series `exp(-G t^2 / 256)`, half-window slopes `1.375 G` and `3.125 G`, which fails the one-rate condition at every mode by construction. |
| N1 | yes | Section 0: at `s = 0` the carrier is the walk at mode `(1 + eps) k`, block included. |
| N2 | yes | "Seen" says the drafter's arithmetic sits on the staked box and two staked turns, off the point only in strength. |
| N3 | yes | The hand's view prints convergence; the heavy level is the one with the largest rate. NOT-READ fires on an unconverged root at a line cell. |
| N4 | yes | "may" removed from G-TURN and the plants' preamble; "inputs" now "measured values". |
| N5 | noted | The numbers the review checked are kept. |

## For the lead's ruling at the freeze

1. The surveyed G-ZERO ("`a = 0` reproduces BREAK-RANK-ONE-3's `0.791`") cannot hold: `a = 0` on three axes is the turn
   alike on the three axes, not BREAK-RANK-ONE-3's one-axis carrier, and `0.791` is branch Z without spin on the box of
   12. The stake holds the new path to the one-axis record by G-REPLAY (RANK-RATIO-1's nine canonical digests), with the
   surveyed plant, `eps` doubled. G-ZERO keeps the record's meaning: the sector starts keep their weight at no turn.
2. G-SAME's surveyed plant ("`e_3` with no cone") is replaced by `g_1`'s order moved by one in the turn on the box of
   27, which convicts whenever the host is right.
3. G-FORM's band over five sorted ranks (M3).
4. The forecast is ONE-SCALE, from the drafter's and the review's arithmetic: on three axes the five light levels sit
   within `0.82` of one another at every spread, and the spread moves `r` by about `1.5e-5` of itself, at first order.
