<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-03T15:04:25.120Z
I wrote the round-3 review to `REPORT3.md` in `review1q/`. It has one blocking finding, so I would not freeze draft 3 as is.

**Blocking:**
- **Resolution counts.** The "runs on all 486" numbers describe the first two QR conditions only, not the staked rule with `R >= 0.85`.
- **What the rule does.** On a true log at the stated resolution, QR fires on 324 of 486 and "decaying" takes 162. Those 162 are read as numbers.
- **Does N cover them?** The worst bias on those cases is 0.76 N, so yes.
- **Fix.** Replace the sentence with the counts the rule actually gives. The report has the wording.

**Minor:**
- **R bands.** They separate a log from `1/mu` only where `|L_j(Wb)| >= 1e-3` and `|c4|,|c5| <= 5`. At 3e-4 a true log has R from 0.73 to 2.17.
- **R threshold.** Keep 0.85. At 0.7, `0.3 sqrt(mu)` is called running on 90 of 150 curves. A decaying correction also makes N wide: 17% of D in my test.
- **QG0b.** The formulas and the `4/pi^2` slope check out against a midpoint grid. Three wording points:
  - The integrals are means over the zone, divided by `(2 pi)^3`.
  - The "2.6e-5" is the worst-case bound on I_2's slope, not a bound for A.
  - QP4 is ten times the bar, so it only convicts a gross error. I propose `2e-7 ln(1/m)` instead.
- **Outcome list.** It is exactly-one per arm and per pair, with no gap and no double outcome.

I also ran the tool on synthetic input. QP2 gave R 0.9906 and 1.0096, QP3 gave power with R 2.0054, and the control's log term was 2.84e-3.

Round 2 findings B1 (tolerance on the piece), B4, B7 and B8 are closed. B2 and B5/B6 are closed in form, and B3 is reopened as the blocking finding.

=== 2026-12-03T15:31:29.098Z
2 blocking findings. I would not run yet. The full report is in `review1q/REPORT4.md`.

1. **QG1b on B_j at k = 9.**
   - A uniform D = 3 grid is the floor of the frozen run, 8³ boxes per base box.
   - A used 3.03e6 boxes, which is that floor. B_0 on arm C used 7.54e6 boxes (40 capped) at the looser 3e-6, so the adaptive rule refined about 2.5 times beyond D = 3.
   - The B_j amplification is 3200 at k = 9, so a 1e-6 bar on the piece needs 2.5e-10 absolute on each lane integral.
   - My estimate, not a measurement, puts D = 3 at the edge of that and D = 4 well inside it. For A the D = 3 gate is meaningful, because it compares the floor-off run with the full floor.
   - The same bar is loose at k = 5, by about 16 times.
   - My replacement text gives A at D = 3 and B_j at a depth D_B, measured on the lane at k = 9 and written into an amendment before the run.
   - It adds a resolved-grid condition (D and D + 1 differ by at most 2.5e-7) and a QP5 plant at D_B − 1.

2. **A4 fallback.**
   - "Agrees with the uniform grid" has no stated D or bar. If the grid is the unresolved party, the finer mind = 3 run fails it too and the arm goes to Q1 for a reason unrelated to the physics.
   - The text doesn't say that the mind = 3 pieces are the ones read.
   - QG0 and QG0b were made at mind = 1 and must be made again at mind = 3.
   - The fallback should be per arm.
   - QG1b is missing from the Q1 list.
   - I wrote a replacement A4.

Minor findings:
- QG0 should also be made at mind = 1, like the reading.
- The lane's 1e-10 point bar can contribute up to 3.2e-7 on B_j at k = 9. I propose 3e-11.
- The three guards share the tiling and the floor, so a narrow feature off the eight points is invisible to all of them.
- The prediction is scored a miss when an arm is Q1 or Q1b. Mark it "not decided" instead.

On the prediction file:
- The table arithmetic checks out.
- The sign agrees with the stake's definition of L_j: the tool is fed a − b, the predicted L = +6.3326e-3, and A at −2 units matches LORENTZ3's positive ln(1/μ) coefficient.
- A true log of the predicted size is QR on all 486 of my curves. An unmodelled `a μ ln²μ` term with a ≥ 0.7 would read it as decaying, so the mark needs a sentence for that case.
- The run cannot mark the three shifted-image rows or the "seven points fall as s" claim. A and B_j individually are readable from the tool but have no staked outcome.

Last line of the report: run, once finding 1 is restated, A4 is replaced per finding 2, and findings 3 to 9 are applied. Not yet as the amendment stands.

