# JOIN-RATE-2, amendment 4: the exchanged particle's spike is taken at its own width

**Committed alone, before the gates are run again.** It changes how one stretch of one integral is computed, in the program and in the
separate rule that checks it. It changes no gate, no bar, no forecast, no plant and no branch. An independent reader was asked whether it
changes a criterion; it does not. The reader's corrections to the text and to the search for spikes are in.

## What was seen before this amendment

- **The gate run under amendment 3** (`join_rate2_runs/GATES3.txt`, program `90937bce8109ad12`), two lines:
  - **G-FE (i): RED.** The decade slopes are `b_34 = 9.2981e-4`, `b_45 = 9.2937e-4` and `b_56 = 9.3278e-4`, against `b = 3 / (2^10 pi) =
    9.3255e-4`. The ratio of successive changes is `7.79` against `0.5`. The gate's other half holds, `|b_56 - b| = 2.3e-7` against `2.9e-5`.
  - **G-FE (ii): green** at its two staked couplings, `1e-4` and `1e-5`.
  - No other gate was reached. The run was stopped on 2027-01-02, since no read follows a red gate. Of the eleven values in its store only
    those the two lines print were looked at.
- **`f(G) = fe_full(G) / G` before and after the change below**, at the gate's four couplings and two others. "After" is from the builds on the
  way to this form; the last build gives the gate's eight values again.

  | `G` | the program before | after, level 4 | the separate rule before | after, (12, 8) |
  |---|---|---|---|---|
  | `1e-6` | `1.6415336e-2` | `1.64194036e-2` | `1.59746e-2` | `1.64193975e-2` |
  | `1e-5` | `1.4267526e-2` | `1.42730573e-2` | `1.38384e-2`; by (16, 10) `1.38983e-2` | `1.42727572e-2` |
  | `1e-4` | `1.2127564e-2` | `1.21275431e-2` | | `1.21274937e-2` |
  | `1e-3` | `9.9865965e-3` | `9.98660010e-3` | | `9.98658007e-3` |
  | `0.01` | `7.8593044e-3` | `7.8593052e-3` | `7.8593320e-3` by (16, 10) | |
  | `0.2` | `5.16090352e-3` | `5.16090352e-3` | | |

  Also seen, all after the change: level 3 at the four couplings, `9.99166164e-3`, `1.21173168e-2`, `1.42963568e-2` and `1.64542218e-2`
  from `1e-3` down; level 5 at `1e-5` and `1e-6`, `1.42727555e-2` and `1.64193955e-2`; and `3.78428747e-3` at `G = 1`.
- **So the outcome of G-FE (i) under this amendment is known before its rerun: green.** The ratio is `0.182` against `0.5`, and
  `|b_56 - b| = 4.0e-7` against `3.6e-7 + 2.5e-5`. The true ratio is near `0.32`, and the program's `0.182` holds an error of its own: at `1e-5`
  its level 4 is `3.0e-7` above its level 5 and above the separate rule. The same error with the other sign reads `0.51`, which is red. The
  amended separate rule's own ratio is `0.3165`; a remainder that goes as `sqrt G` gives `0.3162`.
- **(ii) is known green too:** its integral has the HTL self-energy alone, and does not change. **(iii) is all but known:** the two direct parts
  differ by `2.0e-8` and `4.9e-8` of `f`, against tolerances of at least `5.1e-6` and `1.0e-5`.
- **The stretch above the light cone alone**, by each rule of before and by the amended ones, at the nine cells of
  `join_rate2_runs/SPIKE.txt`; and what the old rules leave out of it, summed over their own outer nodes, at `1e-6` to `1`, in the same file.
- **The Higgs exchange** at the outer level 2 has the same ten figures and the same count of panels before and after.
- **No line of the read has ever been computed.**

## Why

Above the light cone the exchanged particle is real, and its propagator has a spike: at `k0^2 - K^2 = G/8` for `K` well above `sqrt G`, with a
half-width in `k0` of about `G^2 / (256 pi K^2)` for `K` between `sqrt G` and `2`, and wider than that for harder `K` (`5.5` times at `12`). For
softer `K` a second one stands nearer the cone. At `p = 1`, `K = 1.5` the half-width is `2.4e-5` at `G = 0.2`, `6.4e-10` at `1e-3`, `6.4e-14` at
`1e-5` and `6.4e-16` at `1e-6`. The numbers `k0` is written in are `2.2e-16` apart there.

- **The program** took this stretch with its adaptive rule in `k0`. At `1e-3` that rule finds the spike. At `1e-5` and `1e-6` it finds it in some
  cells and steps over it in others: at `p = 1`, `K = 1.5` it returns `0.995` and `0.26` of the stretch. The error is `5.5e-6` and `4.1e-6` in
  `f`, and the changes between slopes that G-FE (i) reads are `2.0e-6` and `3.6e-7`. So the gate's ratio came out at random.
- **The separate rule** put a cut on the spike, and its last panel beside the cut is wider than the spike, so what it returned there was
  chance: at `1e-6`, `23` percent of the stretch at `p = 1`, `K = 3` and `174` percent at `p = 4`, `K = 6`. Its check, G-FE (iii), stands at
  `1e-3` and `1e-4`. There (16, 10), the reference, was right to `2.3e-7` in `f` at `1e-3` (the reader's count) and low by `1.6e-4` at `1e-4`, and
  (12, 8) was low by `1.5e-4` and `3.7e-4`.

## The change

1. **The integrand above the cone is written in the distance from the cone,** `u = k0 - K` (`join_rate2_cone::fe_cone`). It is the frozen
   integrand, with `k0^2 - K^2 = u (2K + u)` carried through every difference, so that nothing cancels at the cone. For `K` far below `p` the
   rounding of the frozen form stays, about `1e-16 (p / K)^2`.
2. **The program's rule there** (`join_rate2_cone::above`): `u = top e^-y` next to the cone; `u = w + h sinh t` about each spike, at its own
   place `w` and half-width `h`; short pieces, each by the adaptive Gauss-Kronrod rule at amendment 1's relative tolerance `1e-7`. Its absolute
   floor is a tenth of that tolerance of the whole stretch, or `1e-14 G` (at `G` over 1, `1e-14`), whichever is more, shared over the pieces.
   The floor before was `1e-14`. The spikes are found by a scan in `ln u`, and two that stand closer than its step (`K` under about
   `0.06 sqrt G`) by following each least `|x^2 - a^2|` of the scan down between its neighbours.
3. **The separate rule there** (`join_rate2_gl::above_gl`): Gauss-Legendre panels of its own ratio `0.15`, toward the cone and toward each
   quasiparticle, as many as bring the last one under a quarter of the half-width. It finds the quasiparticles by a search of its own. Shared
   are the integrand, its range above the cone and the doubling of item 4. So G-FE (iii) cannot see an error in `fe_cone`; the check in sixty
   figures below can.
4. **The two signs of `s` are one number,** `F(-s, -k0) = -F(s, k0)`. The program computes `s = +1` and doubles it. The separate rule keeps
   both signs below the cone and doubles above it.
5. **Nothing else moves.** Below the cone, the outer rule and its level, the tolerance and budget there, the Higgs exchange, the LPM equation
   and the semi-analytic method are as they were. With the HTL self-energy alone nothing stands above the cone, as before. The diagnosis
   form `bar` keeps amendment 2's rule.
6. **The run starts afresh.** The program has a new digest, so its store is empty. The gates, the plants and both reads are computed anew,
   into `PROGRAM4.txt`, `GATES4.txt`, `PLANTS4.txt`, `READ.txt` and `READ_AGAIN.txt`. `GATES3.txt` stays as the record of the red gate.

## How it is checked

- **The form, in sixty figures** (`join_rate2_runs/spike_form.gp`). At 837 points, on and off the spikes, in the default mode and under three
  plants' faults, the new form is the frozen integrand to `1.8e-9` of its cell's stretch. The bar is the program's own tolerance, `1e-7`. With `p`
  moved by a part in a million the same check reads `4.3e-5`. Twenty-four of the points are a test of the program.
- **The two rules.** At 600 cells over `G` from `1e-6` to `3`, `p` and `K` from `0.01` to `10`, they agree to `1e-7`, the same bar. Amendment 1's
  rule fails it.
- **Two spikes closer than a step.** At 600 cells with `K` from `1e-4` to `0.1` of `sqrt G` the two rules agree to the same bar and the cell's own
  rounding. The scan alone fails it. In the cell where the independent reader found it out, `G = 1e-6`, `p = 1.25e-4`, `K = 3.70e-7`, the
  program gave `8.3442`, and gives `8.0664`, which is the reader's value.
- **By the independent reader,** the frozen integrand in 113-bit arithmetic by a rule of the reader's own, over 1,140 cells at each of eight
  couplings: the stretch is the amended one to `5e-11` of itself. That was done before the mend of the search.
- **The two signs.** At 4,000 points they are one number. The wrong sign fails.
- **The store's tests** of amendment 3 pass unchanged.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-COND-PROBE, M-PLANT-OBS, M-PLANT-SECTOR

- **M-SOLVED-THEN-PREDICTED.** G-FE (i)'s outcome under this amendment is known and said above. It is a gate, and it decides no line of the read.
- **M-BAR-FROM-THE-READ.** No bar moves: `rho <= 1/2` and `|b_56 - b| <= |b_56 - b_45| + e_q` are amendment 2's, and so is (iii)'s tolerance.
- **M-COND-PROBE.** By word only: a spike is a place in an integrand; no operator is applied after a step.
- **M-PLANT-OBS, M-PLANT-SECTOR.** No plant changes. P-I0 and P-FE2 act in the new form as in the frozen one, each on its gate's own observable,
  and each is nonzero in the sector it acts on. P-SH acts on the integral with the HTL self-energy alone, which has no stretch above the cone.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
