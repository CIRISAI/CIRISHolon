# FILL-WRITE-1 stake review (draft `9e9c893c`)

One adversarial review by a fresh agent (model opus), 2026-12-14, read-only; its numerical checks kept off the staked point
(no `R_W`, no write weight, no read at `a = 1.1100728` with W9). Recorded as returned, in substance.

Verdict: **freeze after the listed fixes**. The carrier matches the note's profile and handover; the branches are exclusive; the
plants act in the right sectors with the right numbers; G-RICH will hold; `b_A`'s arithmetic sums correctly.

## B

- **B1. Line A (section 4): `tol_R` swamps `b_A`, and the forecast contradicts the branches.** `tol_R ~ |R| (e_W + e_2)`, with
  `e_2 = 5.21e-4` for A2 (FIRST-HEAT-3 at the cell; READ1 `G = 2^-16` A2_X `e 5.2068e-4`), so `tol_R ~ 1e-3`; `b_A = 1.36e-5` is
  about 1 % of it. The forecast "A-DIFFERS by 1e-5 to 1e-4" would fire A-AGREES. A window of about `1e-3` around `0.99838` also
  holds `0.99905`, the write phase without the handover. Fix: (a) read line A on the ratio's own Richardson spread, rung by rung,
  whose errors are correlated (both runs share every ladder frame after the first), derived, `tol_R` printed beside, planted; or
  (b) keep `tol_R`, forecast A-AGREES and drop the five-place claim.

## M

- **M1. The reference object decides 41 % of `1 - R`.** FIRST-FILL-1's reference is filled under the same rates; the analogue
  here is A2_W (filled, held at `x = 0` to `i_W`, then `D`), against which the handover offset disappears. Fix: name A2 a ruling
  with its direction of bias; print A2_W and `R_W' = A_W / A2_W` beside, each with the branch it would fire.
- **M2. `b_A`'s handover term understates the calibration's uncertainty about 9 times.** A second calibration is on the record:
  `A_1 = 4.209e-3` (FIRST-FILL-1's P-A2-FILL arithmetic), `3.357` per unit offset relative to A2, against `3.054`; they differ by
  9 %; `A_1` predicts `A(Z0) - A(z_s) = 9.56e-9` against the printed `8.7e-9`. The `3.054` route also mixes the sectors' start
  shift. The term should be about `6e-5`. Fix: carry the spread of the two calibrations, re-sum `b_A`.
- **M3. No view separates the two parts line A tests** (`9.51e-4` and `6.65e-4`). Fix: two cells deciding nothing: W9 handed over
  at `x_ref(z_W)` (the write phase alone); the handover alone (filled to `i_W`, then `x = 0`).
- **M4. M-INSTRUMENT-NOT-THE-STATEMENT missing.** `edges_tau(n_M, z_s, 60)`'s first edge is at `sqrt(z_s^2 + 2/n_M)`: `0.250`
  at 32, `0.125` at 128; the write (`z` to `0.0313`) is inside the first ladder frame at every rung and reaches the walk only through
  `g` on `ext_grid`. Fix: add the paragraph and the misfit.

## S

- **S1.** `w = floor(n/3)/3` with no tie rule; the arithmetic used `floor(n/3 + 1e-12)`. Fix: form `n_i` the same way on both
  sides; print `min_i |n_i - 3k|` and `i_3`, `i_6`, `i_W` against `partition_point(z_first sqrt(3k))`.
- **S2.** G-REDUCE exercises only the post-handover integrator; say so; name the side P-W-STEP sits on.
- **S3.** Where each third lands is the note's reading, not the Lean's (`write_whole_at_nine` proves `beatEnd 1 = 9` and the thirds'
  sum); state it as a ruling of the note.
- **S4.** List the arithmetic's beside values already computed (`0.99806`, `0.99869`, `0.99970`, `x_ref = 2.1786e-4`).
- **S5.** Give A2 and its record line at `a = 1` and `3.53`; carry 3.53's B-OVERFULL wording.
- **S6.** State R-BATH and R-SRC inherited; add M-REGIME.
- **S7.** Grid terms missing from `b_A`, each about `1e-6`: the `g` table's step across a grid cell (about `1.7e-3` of the write
  phase); the handover at the first grid point past `n = 9` (about `2e-3` of `x_ref`).

## N

- **N1.** RUN2 prints `0.998384` to `0.998385`; using it removes the `5e-6` rounding term.
- **N2.** W-INSIDE's "derived and run": "run" suffices.
- **N3.** Checked and correct: P-REDUCE's `D(z_s) N_eq ~ 1.56e-4`; P-W-STEP's `N_eq / 3 ~ 0.33`; `b_A`'s three terms sum to
  `1.36e-5`.

Needing no change: frame counting from `t = 0` (`n(z_s) = 1.00024`), the handover at `x = 0`, both fixed before the read; G-RICH
(line G at `G = 1`, `2^-1` read order `1.0007`, `1.0026`); the linear weight's neglect of the washout's `z`-dependence is priced by
`c`'s spread.
