# HAND-6 amendment 6: an addendum read locating `λ*`

Committed alone, before any line at the strengths it names is run or looked at. It changes no gate, no bar, no plant
and no cell of section 6's tables; the ladder's branch (IN THE WINDOW (1)) stands. It adds a read at three strengths to
locate the zero `λ*` of `d` closer than the ladder's linear interpolation. The research lead's request of 2026-12-14,
as the coordinator relayed it: the values of `d` at `0.90`, `0.95` and `1` do not lie on a line (slopes `0.330` and
`0.232` a unit of `λ`), so the linear `λ* = 0.946455` is good to about `1e-3` only.

**Seen when this was written.** The stake, amendments 1 to 5, `SPEC_HAND6_DRIVE.md` with its amendments 1 and 2, and
every record in `hand6_runs/`, among them the ladder (`READ_LADDER.txt`, on main as #441): `d = -8.0331e-2, -3.6086e-2,
-1.5309e-2, +1.1683e-3, +1.27773e-2` at `0.82, 0.86, 0.90, 0.95, 1`; `delta_gamma = -5.8039e-2, -1.3970e-2,
+6.6148e-3, +2.2828e-2, +3.4147e-2`; the electron's `delta_f` at those strengths; `N_gamma <= 2.5e-6`, `e_f = 1.07e-14`.
No line and no gate at `0.9400`, `0.9450` or `0.9475` has been run.

## 1. The strengths and their lines

`λ = 0.9400`, `0.9450`, `0.9475`, each read as the ladder's strengths are (amendment 5 section 2): the host gates of
stake section 3 at that strength (G-Z0 with its strip and grid rule `N' = 32 ⌈17.5 / (32 δ_λ)⌉`, `N = N' + 32`,
`N'' = N - 64`; G-Z1 on amendment 1's bar; G-Z2 (i), (ii); G-Z8 (i), (ii)), then on the card the five lines of the
ladder (the read at `N` with the ball, the exterior at `N'` and `N''`, the ball at three quarters of its orders, the step
halved on `N'`), one pass, and the gates of the read's layout (G-Z2 (iii), G-Z3, G-Z5, outcome 2's test; G-Z6 reported).
A strength whose gate is red is not used.

`d(λ) = delta_gamma(λ) - delta_f(λ)`, `delta_f` the electron's axis mean at level 4 at the same strength (read by
`h5-electron`), `e_f` its level step.

## 2. `λ*` and its error

`λ*` is the zero within the bracket of the quadratic through `(λ_i, d_i)` at the three strengths `0.9400, 0.9450,
0.9475`, the read's own points (the bracket is expected between the two with opposite signs; if the three have one
sign, the quadratic's zero is taken through the three of `0.9400, 0.9450, 0.9475, 0.95` nearest it and that is stated).

Its error is the sum of two parts, each stated:

- **the reads':** `σ_d / |d'(λ*)|`, `σ_d = max_i (N_gamma(λ_i) + e_f(λ_i))` and `d'` the quadratic's slope at `λ*`;
- **the fit's remainder:** `|λ*_quad - λ*_alt|`, `λ*_alt` the zero of the quadratic through the three of the four
  strengths `0.9400, 0.9450, 0.9475, 0.95` that bracket `λ*` most tightly other than the first three (the ladder's
  `0.95` in place of the farthest of them).

## 3. The prices at `λ*`

`delta_gamma(λ*)` and `delta_f(λ*)` are interpolated the same way, by the quadratic through the same three strengths,
each with the same two-part error (the reads' error and the alternative quadratic's difference).

misfits: M-BAR-FROM-THE-READ (no bar moves; the method and its error are fixed before any new line is read),
M-PLANT-OBS (no plant changes), M-PLANT-SECTOR (no plant changes: each plant of the stake and of amendments 1 and 2 stays
nonzero in the sector it acts on, as those state), M-VERDICT-DROPS-A-STAKE (section 6 and the ladder's branch stand).

The regime of every number here: the strengths `0.9400, 0.9450, 0.9475` (and the ladder's `0.95`), each on its own
layout, HAND-5's electron at level 4, `b = 2e-5`.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat` (the three directions alike on the beat).
