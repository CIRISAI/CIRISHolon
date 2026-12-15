# TURN-ONE-2, amendment 3: the form's levels as converged eigenpairs; G-VEC and G-CONV gate their own carrier

**DRAFT 2026-12-15.** Written on the lead's ruling of 2026-12-15 after G-VEC went red. Committed alone, to be reviewed once by
a fresh agent, fixed in one pass and frozen before the rerun. The host change it reads is `c1bf1178`, committed alone
before this amendment.

## What was seen

All of it, before this amendment was written.

- **The run stopped at gvec** (logs at `7ade98fa`). Every gate before it was green with its plant convicted:
  - G-COUNT; G-ZERO and G-HEAVY on 15, 21, 27;
  - G-REPLAY 2 of 2; G-FORM-PIN, and its `vec` clause 12 of 12;
  - G-TURN, G-RAY, G-EMBED and G-BITS (192 of 192) on 21, 15, 27;
  - G-PLACE; G-CONV, 36 of 36 under TURN-SPREAD-1's amendment 1.

  The kernel's lane tables of the 12 eigen-start cells exist, on the unpolished starts. Nothing of them was read: G-ONE-P,
  G-FORM-P, the lines and the second read were not taken.
- **G-VEC red**, bar `2 b_P`. Modes with every level within the bar, by cell:

  | box | O11 | O1s | F11 | F1s |
  |---|---|---|---|---|
  | 15 | 45 / 72 | 45 / 72 | 7 / 72 | 8 / 72 |
  | 21 | 72 / 108 | 72 / 108 | 39 / 108 | 38 / 108 |
  | 27 | 36 / 108 | 36 / 108 | 7 / 108 | 6 / 108 |

  The largest residuals run from `5.6e-11` (21 O11) to `2.0e-4` (27 F11). P-VEC was convicted.
- **The cause is the form's solve.** The form takes a root by Durand-Kerner and one fixed-point step, then a vector by three
  inverse iterations at that root. That root is not the nonlinear eigenvalue to the vector's rounding. The failures include
  levels separated from every other: box 27 O11 and O1s, key 459, level 2, gap `0.74`, residual `4.7e-13` to `1.6e-12`.
  More fixed-point steps change no rate, bit for bit (1, 3 and 10 steps, off-point).
- **The polish, in scratch.** Each level was polished by the two-sided Rayleigh quotient with `H` re-evaluated.
  - Off-point (T-FRAME at turn `0.03`, box 27, the standing read): modes failing went from 102 of 108 to 1 of 108.
  - At the 12 staked cells, 40 steps:
    - **T-ONE:** every level of all 6 cells converged, residual at most `7.3e-17`. Rates moved at most `3.1e-3` relative
      (27 O1s), at most `4e-6` elsewhere.
    - **T-FRAME:** box 21 converged. Five levels did not:
      - box 15 F1s key 161, box 27 F11 key 263, box 27 F1s keys 10 and 270, all level 1 (the middle copy, `w_b = 1/6`),
        with gap `0.47` to `0.76` to the five-fold cluster near `7.23e-5`: residual `1.6e-5` to `9.7e-5`, with
        `||H - z|| = 0.55` to `0.74`. The iterate does not settle: the record's `2.78e-5` at box 15 key 161 moves to
        `6.90e-5` after 4 steps and `7.00e-5` after 12. At box 27 F1s the record holds two rates at or under zero.
      - box 27 F11 key 488, level 6: residual `8.6e-9` after 40 steps.
- **The record's other forms on the polished solve** (`FORM_SOLVE_CHECK.md`, `95c6ca6b`, the lead's item A). At all 36
  form cells and TURN-SPREAD-1's 270:
  - TURN-SPREAD-1's light levels move at most `1.5e-7`, and its line is ONE-SCALE number for number. Its heavy level does
    not converge at strength `3/4` on 90 cells (residual `2.2e-12` to `1.9e-6`).
  - The T-ONE form values are unchanged to every printed digit: N `0.255919` and `0.256100`, P `3.90749` and `3.90473`,
    H `0.991346` and `0.991587`. All 18 T-ONE form cells converge, the largest move `3.1e-3` (27 O1s).
  - 12 T-FRAME levels in 7 of 18 T-FRAME form cells do not converge, residual `8.6e-9` to `4.8e-4`: 15 Fhs, F1s, F2s; 27
    Fh1, Fhs, F11, F1s, F2s. T-FRAME's crossed counts are unchanged.
- **What was not seen:** no kernel answer to a polished start exists.

## The amendment

1. **The starts and the form's levels.** At all 36 form cells the form is run with `vec=1` (`c1bf1178`). Each level is
   returned as a converged eigenpair `H(z_k) x_k = z_k x_k`. From the record's root it is polished by the two-sided Rayleigh
   quotient, with `H` re-evaluated at every step, until its residual is at or under `2 b_P` or for 40 steps. The level's
   rate, content weights, label and `w_b` are the polished pair's. So are the ranks, the crossed rule, the eigen-starts
   (section 2) and G-FORM-P's `g_k`, at all 36 form cells. The lines' values beside are the polished form's.
2. **G-VEC** as written, bar `2 b_P`, read on the polished pair at the 12 kernel cells. P-VEC (level `k + 1`'s vector at
   level `k`) stands and must convict.
3. **G-FORM-PIN.** The first clause (no `vec`; `sixspin.txt` and `kept_branch.txt` byte for byte) stands. The `vec` clause
   becomes a print that gates nothing: at each of the 12 kernel cells, the largest relative difference of the `vec=1` rows'
   rates from the record's rows.
4. **G-CONV** reads what its name says. Every level at the 36 form cells is a converged eigenpair, residual at or under
   `2 b_P`. Plant **P-CONV**: at box 21, T-ONE, `lambda = 1`, `sigma = 1`, every level's polish is stopped after one step
   (`plant=onestep`). It fails when G-CONV still passes at every mode of that cell.
5. **Scope: the one change to how lines enter.**
   - G-VEC and G-CONV gate the lines of their own carrier. T-ONE's 18 form cells (6 of them kernel cells) gate the six
     T-ONE lines. T-FRAME's 18 gate the six T-FRAME lines.
   - A level that does not converge is printed with its cell, mode and residual, and its carrier's lines fire NOT-READ.
     No mode is crossed for failing to converge.
   - Every other gate stays a gate of the whole read.
6. **Known when this is written:** the T-FRAME cells fail to converge at 12 levels in 7 of 18 form cells (5 levels at the
   kernel cells). Under item 5, the six T-FRAME lines fire NOT-READ. This amendment reads the T-ONE lines, whose form values
   are known (above).
7. **The rerun.** From stage `form`, in the stake's order: the 36 polished form cells, new starts, new kernel answers, every
   gate, the lane tables twice, the lines. Every line that fires is reported as read under this amendment.
8. **Owed, named and not worked here:** what the form holds at the four T-FRAME modes where the record's root is not a
   root (box 15 F1s key 161, box 27 F11 key 263, box 27 F1s keys 10 and 270).
