# JOIN-RATE-2, amendment 2: G-FE as three like-for-like checks, G-PHI against the referee, G-LPM at the right temperature

**FROZEN 2026-12-15 after one review** (draft `eb7aeda6`; review `join_rate2_prefreeze/REVIEW_AMEND2.md`, thirteen
findings applied in one pass). Committed alone, before the gates are run again. Ruled by the research lead through the
lead on 2026-12-15, after the
diagnosis (`JOIN_RATE2_DIAGNOSIS.md`). It changes three gates. No bar is widened by hand: each new bar is derived
below. Lines read after this amendment are read under amendments 1 and 2.

## What the read will carry, stated plainly

The instrument's leading-order fermion-exchange rate is `a G + b G ln(1/G)` with `b = 3 / (2^10 pi)`, as in GGS's
Eq. (59). Its linear coefficient is `a = 3.54e-3`, `20 %` below the published `4.40e-3` of Eq. (58).

- The difference, `-0.86e-3 G`, sits entirely in the non-HTL part. GGS evaluate that part by the linearisation of
  Eq. (48), and the instrument resums it fully.
- Taken literally, Eq. (48) gives `-0.075e-3` for that part. The paper's implied value is `+1.69e-3`; the resummed value
  is `+0.828e-3`.
- The HTL part agrees with the paper's own semi-analytic method to `0.2 %` at `G = 1e-4`.

The read carries the instrument's rate.

## Everything seen before this amendment

- **The killed first gate run** and the probes of amendment 1 (`join_rate2_runs/PROBES.txt`).
- **The gate run under amendment 1** (`GATES2.txt`). Three gates read red:
  - G-FE: `+2.97, +2.47, +1.85, +1.68 %` over fit (60) at `G = 0.05, 0.1, 0.3, 0.6`.
  - G-PHI: `7.717033e-4` against `7.71e-4 +- 0.005e-4`. The fermionic part, `1.315938e-3`, was inside its window.
  - G-LPM: `5.252469e-4` against `[5.02e-4, 5.22e-4]`.
  - The other five gates read green, and the ten plants convicted.
- **The diagnosis** (`JOIN_RATE2_DIAGNOSIS.md`, `join_rate2_runs/SPLIT.txt`). The whole term-by-term table at
  `G = 1e-3` and `1e-4`:
  - direct `9.986596e-6` and `1.2127564e-6`;
  - HTL-only `9.159451e-6` and `1.1299397e-6`;
  - semi-analytic `C~` `9.18e-6` to `9.29e-6` and `1.1282e-6` to `1.1321e-6`;
  - `C-bar` literal `-7.459e-8` and `-7.459e-9`;
  - `I0 = 0`: `8.233953e-6` and `1.0368583e-6`;
  - `Sigma^H = 0`: `9.876891e-6` and `1.2020617e-6`.
- **Off the gate points** (`join_rate2_runs/PROBES.txt`): `fe_full(0.01) = 7.859304e-5` (instrument, level 4) against the referee's `7.859332e-5`
  (Gauss-Legendre, order 16, 10 levels; `7.859718e-5` at order 12, 8 levels): `3.5e-6` relative.
- **Outcomes already known under the new definitions:**
  - check (i): the pair at `1e-3`, `1e-4` gives `b = 9.29811e-4`, `0.29 %` under `3 / (2^10 pi)`;
  - check (ii): at `1e-4`, green;
  - check (ii) at `G = 1e-3`: **read red under the first form of this check** (the exact HTL part `9.1595e-6`, `0.27 %`
    under the method's spread `[9.1845e-6, 9.2862e-6]`). The staked points were moved to `1e-4` and `1e-5` after that;
  - check (iii): the instrument's non-HTL part, `+0.827e-3` and `+0.828e-3` per unit `G`;
  - G-PHI: the instrument's `7.717033e-4`;
  - G-LPM: `5.252469e-4`, which lies inside the new window.
- **Not yet run:** the instrument at `G = 1e-5`; the semi-analytic method at `1e-5`; the referee at any gate point; the
  instrument at level 3 at the gate points.

## The gates as amended

All instrument values are at amendment 1's rule (tanh-sinh level 4). The referee is `holon_unify::join_rate2_gl`
(`94343b2f`). It uses composite Gauss-Legendre rules on panels graded geometrically toward every breakpoint, and the
HTL quasiparticle energies as `k0` breakpoints. It is separate code; only the integrands are shared.

### G-FE (i): the analytic log coefficient

- `f(G) = fe_full(G) / G` at `G = 1e-3, 1e-4, 1e-5, 1e-6`, level 4. The decade slopes are
  `b_{k,k+1} = (f(G_{k+1}) - f(G_k)) / ln 10`, giving `b_34`, `b_45` and `b_56`.
- **Derivation of the bar.**
  - Let the slopes' departures from `b` shrink by a ratio `rho <= 1/2` per decade. This covers `c G^nu (ln 1/G)^m` with
    `nu >= 1/2` at these `G`: `0.316` for `sqrt G`, `0.441` for `sqrt G ln(1/G)`.
  - Then the tail gives `|b_56 - b| <= |b_56 - b_45| rho / (1 - rho) <= |b_56 - b_45|`.
  - The ratio is not assumed. The gate reads `rho = |b_56 - b_45| / |b_45 - b_34|` and requires `rho <= 1/2`.
  - Quadrature adds `e_q = (|f_4 - f_3|(1e-5) + |f_4 - f_3|(1e-6)) / ln 10`, from level 4 against level 3 at the gate
    points themselves.
- **Green when** `rho <= 0.5` and `|b_56 - 3 / (2^10 pi)| <= |b_56 - b_45| + e_q`.
- **Forecast:** green. Neither `1e-5` nor `1e-6` has been run.
- **Plant:** P-FE2 halves `b`; P-FE2 serves (i) as well as (iii).

### G-FE (ii): the HTL part against the paper's semi-analytic method

- GGS state the method's condition on page 17. The integral is split "in a region where `|k| >= k* >> sqrt(G) T`" and
  "a region where `|k| <= k* << |p|`", and "the result should only be valid when `|p| >> sqrt(G) T`". It goes on: "Due
  to the phase space suppression, this does however not spoil the LO calculation of the flavour relaxation rate". The
  `p` cut (`1e-3`, `1e-2`) lies below `sqrt G` at the staked points. It does not enforce `|p| >> sqrt(G) T`; it stands
  in for the excluded region, whose share scales as `sqrt G`.
- **Staked at `G = 1e-4` and `1e-5`.** The instrument's HTL-only `fe_full` (the HTL `Sigma^A` and `Sigma^H` fully
  resummed) is compared with the semi-analytic `C~` (Eqs. 50 and 54, built in the instrument). The method's choices
  are fixed here: `k* = 10 sqrt G` and `20 sqrt G`, and the `p` cut `1e-3` and `1e-2`.
- **Green when**, at each `G` (`1e-4`, `1e-5`), the HTL-only value lies within `[min, max]` of the four
  semi-analytic values at 128 Gauss-Legendre nodes. The interval is widened on each side by the largest change between
  64 and 128 nodes: the method's own spread and its own quadrature.
- **Printed beside, deciding nothing:**
  - `G = 1e-3`, with its `-0.27 %`;
  - at every `G`, `sqrt G / k*` (`0.1` and `0.05` by construction) and `k*` against `p = 1`
    (`k* = 0.32` to `0.63` at `1e-3`, `0.1` to `0.2` at `1e-4`, `0.032` to `0.063` at `1e-5`). This shows the departure
    falling as `k* << p` tightens.
- **Forecast at `1e-5`, not yet run:** the HTL-only value near `1.3444e-7`. Extrapolated, the spread's top is near
  `1.3434e-7` to `1.3457e-7`, so the forecast is marginal.
- **Plant:** P-SH, `Sigma^H := 0` in the HTL-only integral. Its `0.9 %` at `1e-4` was measured on the direct
  integral, not on the HTL-only one.

### G-FE (iii): the non-HTL part, two independent evaluations

- The non-HTL part is `n(G) = fe_full(G) - fe_full_HTL-only(G)`, at `G = 1e-3` and `1e-4`. The instrument computes it;
  so does the referee, at (order 16, levels 10).
- **Tolerance, from the two rules' own error estimates,** summed over the four integrals (direct and HTL-only, each in
  both rules):
  - for the instrument, `|level 4 - level 3|`;
  - for the referee, `|(16, 10) - (12, 8)|`.
- **Green when** `|n_instrument - n_referee| <= tolerance` at both `G` (`1e-3`, `1e-4`).
- **Plants**, applied to the instrument only:
  - P-I0 moves `n` by `-1.76e-3 G`;
  - P-FE2 halves it.
- **(iii) checks the quadrature only.** Both rules call the same integrand, `fe_point_flt`, so the transcription of
  `I0` and `I1 - I1~` rests on the review. The reviewer confirmed it against Eqs. (32) and (33).
- **The tolerance** is a conservative error estimate, not a strict bound: the shared inner `k0` rule's own error,
  `2.3e-9` relative at `G = 0.2`, sits in neither difference.
- **Printed beside, deciding nothing:**
  - the timelike part of `n` (direct minus HTL-only, `|k0| > K`) at both `G`. HTL-only drops the quasiparticle poles,
    and the direct integral keeps them broadened;
  - `n(1e-3) / G` against `n(1e-4) / G`;
  - Eq. (58)'s `4.40e-3` and fit (60);
  - the `-0.86e-3` difference, stated as the paper's Eq. (48) against full resummation, with Eq. (48) taken literally
    beside it. That value, `-0.075e-3`, depends on the quadrature's light-cone handling.

### G-PHI: the bosonic coefficient against the referee

- **The reference** is the referee's evaluation of the paper's Eq. (43) integral with (41), per unit `a_B`. It is
  computed at (order 16, levels 10) and at (order 20, levels 12); its error is the difference between the two.
- **The integrand,** as `join_rate2::phi_point` writes it, is GGS's Eq. (40) with (41), in the variables of
  Eq. (43):
  - the statistical factor `(e^(k0) + e^(q0)) / ((e^(k0) - 1)(e^(q0) + 1))`;
  - `sign(p0) sign(q0)`;
  - the shapes of Eq. (34);
  - the overall minus sign.
  - The reviewer confirms it term by term.
- **Green when** the referee's error is at most `5e-9` relative (eight figures) and
  `|instrument - referee| <= |instrument level 4 - level 3| + referee error`.
- The fermionic part keeps its frozen window, `1.32e-3 +- 0.005e-3`.
- **Printed beside:** the paper's `7.71e-4` and the offset from it.
- **Forecast:** the referee near `7.71703e-4`; green.
- **Plants:**
  - P-PHI41 convicts the fermionic part.
  - P-PHIB scales the instrument's bosonic value by `1 + 1e-5` and convicts the bosonic comparison.
- The eight-figure bar is a requirement on the referee's ladder, (16, 10) and (20, 12), staked here. If the referee
  misses it, the gate is red with no fault shown in the instrument.
- G-PHI no longer compares the bosonic value with the paper. The transcription is confirmed by the review, and the
  `+0.09 %` offset from the printed `7.71e-4` stays unexplained.

### G-LPM: the reference at the right temperature

- Besak and Bödeker (arXiv:1202.1288, section 5): "The SM couplings are evaluated at the scale `mu = 2 pi T` using the
  1-loop renormalization group equations." GGS's Table 1 row "RGE scale `10^9` GeV" (`g1 0.394`, `g2 0.577`,
  `g3 0.689`, `h_t 0.600`, `lambda -0.049`) is therefore at `T = 10^9 / (2 pi) = 1.59e8` GeV.
- Besak and Bödeker's Table 2, interpolated log-log between `1.05e8` GeV (`5.4e-4`) and `1.68e9` GeV (`5.1e-4`), gives
  `5.354e-4` there.
- **The window,** by the stake's own rule, runs from GGS's Eq. (91) value (`5.08e-4`) to that one, each widened by
  `0.06e-4`: `[5.02e-4, 5.414e-4]`. Interpolation linear in the value gives `5.355e-4`, a top of `5.415e-4`. The value already seen, `5.252469e-4`, lies inside.
- **Plant:** P-LPM (`d(r) = 1`) gives `2.63e-4`, which convicts.

**Plants convict from a green baseline.** The plant run first runs the gates unplanted. A plant counts as convicting
only a check that is GREEN there and RED under the plant. The referee's values are computed once and shared, since no
plant acts on the referee.

**Timeouts** (M-IDLE-CALIBRATED-TIMEOUT):
- **Measured:** `fe_full` costs `150` to `270` s at `1e-3` and `1e-4`, which brackets `1e-5` and `1e-6` with growth;
  the referee costs `360` s at (16, 10) and `90` s at (12, 8).
- **The G-FE block:** about 16 instrument integrals and 8 referee integrals, about `7000` s.
- **G-PHI:** 3 instrument and 2 referee integrals, the (20, 12) rule untimed, about `2000` s.
- **G-CM:** `6500` s.
- **Timeouts:** gates `62000` s, about four times `15500` s. Plants `90000` s: the baseline plus three G-FE runs that
  reuse the referee, about `22000` s, times four.

The other gates (G-JP1, G-MONO, G-MT, G-CM, G-END) and the read are unchanged.

## Review

One fresh reviewer (Opus) who opens the papers reads this amendment and the code before the rerun. Their findings and
the answers sit in `join_rate2_prefreeze/REVIEW_AMEND2.md`.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-COND-PROBE, M-IDLE-CALIBRATED-TIMEOUT

- **M-SOLVED-THEN-PREDICTED.** The outcomes already known are listed above: (i) at `1e-3` and `1e-4`; (ii) at `1e-4`;
  (ii) at `1e-3`, red, and the points moved after it; G-PHI's instrument value; G-LPM's value.
- **M-BAR-FROM-THE-READ.** Each new bar is derived above. The points of (ii) were moved after a red reading. The move
  rests on the method's own stated condition, and the old point is printed beside.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant acts on its check's own observable and is nonzero in the sector the plant
  acts on: P-FE2 on (i) and (iii), P-SH on (ii), P-I0 on (iii), P-PHI41 and P-PHIB on G-PHI, P-LPM on G-LPM.

- **M-LOOP-BLIND, M-COND-PROBE.** By word only: "loop" and "inside" name the 1-loop running and a value inside a window; no
  loop-class observable is read and no operator is applied after a step.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
