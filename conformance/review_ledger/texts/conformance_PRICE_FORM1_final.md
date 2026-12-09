<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-07T03:18:12.587Z
**PRICE-FORM-2 is not ready to freeze: 4 blockers and 8 fixables.** I reviewed both drafts as they stand after the eight rulings. The design holds in its main lines: the grid replaces the single joint line, the 1/8 depth ratio is derived correctly, and every calibration constant and point count checks out.

## What checks out
- **The three fixed parts are real**, verified on main:
  - **Stencil step.** `steps` multiplies by `fac` after the clamp, and no existing level or arm varies `fac`.
  - **Rounding at small radii.** It comes from `1 - s*s` inside `photon_w_band`.
  - **Inner ball.** It ends 0.0461 short of the face points in `ln r`; the Bernstein factor 2.3159 and D3's predicted ratios reproduce.
  - Each part has an arm that moves it alone (ST, CORE, IN).
- **The 1/8 ratio.** The scaling argument is sound for a single degree −2 point on a nested dyadic grid.
  - RESIDUE2 section 1 says that inside F the only singular points are the origin (handled by the inner shells, independent of depth) and the six face centres (degree −2).
  - The fold is a kink of the photon phase, with its smooth side inside F, so there is no slow mode along the fold edge.
  - The calibration run's ratio is 0.124994, and its Aitken estimate from depths 9, 12, 15 matches the 1/8 Richardson limit to 1e-10.
  - Levels 3 to 4 are a single step: consistent with 1/8, but they do not test it.
- **Calibration constants**, recomputed: J = 0.6395103518703109, 48J = 30.69649688977, 48 ln(4/3) = 13.80873947769. Plant P5's constants and the 24-fold factor also check.
- **The rational bound.** No rational other than 32/9 with denominator below 111,111 can sit within 1e-6, as stated.
- **Old bits in the kernel amendment.** `8.0 * 1e-k` equals the literal `8e-k` for k = 3 to 6, and `fac = 1.0` leaves bits unchanged. LJ2 and LJ3(a) hold the old rule and the instrument bit for bit.
- **Reach of E.** Random rounding over 1.34e9 points is negligible. The only systematic rounding is at the origin and the fold, and both are handled. E ≤ 1e-6 in A is reachable.

## Blockers
1. **The core correction K carries an uncaught error of about 1e-6 in I (about 6e-7 in A).**
   - **Cause:** the CORE arm uses inner rule (0.25, 6), and changing rmin changes the width of the last inner panel (0.2467, 0.2489, 0.2450). At order 6 that moves the inner rule's error, of order 1e-4, by +4.7e-6 and −8.3e-6.
   - **Effect:** the quadratic extrapolation carries this into K as about −1.0e-6. `E_core` registers only about 1e-7, and M-CORE's ratio (about 11.6) passes.
   - **Fix:** run both CORE arms with inner rule (0.125, 10) or (0.25, 16), where this effect is about 1e-9 relative. Add to M-CORE that the two rules' K agree within `max(E_core, nu)`.
2. **Row C decides but is never held to the ratio gate.** M-ORDER, M-MODE and M-TRIPLE read rows A and B only, yet the estimate is built on row C.
   - **Fix:** add row C's ratio from depths 15, 18, 21 to M-ORDER, and its Aitken comparison to M-TRIPLE. Optionally add cell C,12 (429,936,000 points) so M-MODE can run on row C.
   - The 0.0125 and 5e-7 tolerances are not derived; either derive them from `E_dec` or call them screens.
3. **NOT-32/9 fires at 1×E, which is where an underestimated E does harm.**
   - **Why it bites:** E is a sum of "last step" bounds, which can fall short by several times, and blocker 1 is a term ten times its own bound. An E that is too small turns a true 32/9 into a false NOT; a false IS needs an unlikely landing near 32/9.
   - **Fix:** NOT-32/9 needs delta > 2E_A. Between E_A and 2E_A, read NOT-PINNED and report the ratio. IS stays at delta ≤ E_A ≤ 1e-6.
4. **The order of the shared run with PRICE-FORM-1 is not fixed.**
   - **The gap:** PRICE-FORM-1's status file says its depth-18 and depth-21 values are governed by "a PRICE-FORM-1 L2 amendment, committed alone before use", including whether D_FP and D_dir carry over. That amendment is not on main.
   - **The contradiction:** the stake's last section still says "PRICE-FORM-1 is not amended", which conflicts with ruling 2.
   - **Fix:** use ruling 2's wording. Add a G-ORDER gate: no row-A cell at depth 18 or 21 runs until PRICE-FORM-1's L2 amendment is on main. With that, neither stake can be written after the shared numbers are seen.

## Fixables
5. **Fixed-part evidence.** The stencil's self-check change (1e-7 to 1.4e-5) is far above 4th-order truncation (about 3e-10), so the fac⁴ law is a hypothesis tested by M-ST, not derived. Rounding breaks the axis symmetry everywhere, not only at small radii, so the spread table does not single out the small-radius story. Make D6's predicted fall in spread a gate, or say `s_ax` stays in E whatever its source.
6. **E_core misses a `ln rmin` stencil artifact.** Add `|K(fac 1) − K(fac 1/4)| / 255` to E.
7. **Calibration (ruling 4).** The class is enough for the freeze, provided blocker 2 is applied. C1 and C3 satisfy the depth law by construction, so G-CAL2 tests the estimator, not whether the law fits the band. That job falls to the model gates on the band itself, so say so in the stake.
8. **Look-elsewhere odds.** "One in a hundred" assumes a uniform prior over ±1e-4. Under the drafter's own projection (about 2e-5 below 32/9 in A, unknowns 1e-5 to 3e-5), the chance is 1.1–2.4%, about one in forty to one in ninety.
   - Name the projection (A ≈ 3.55553) as a comparator, and print the result's distance from it.
   - Add one line: IS excludes rationals but not non-rational closed forms within 1e-6.
9. **Kernel amendment:**
   - **(a)** Add an exact-value gate, LJ7: at row C's rule, depths 15 and 18, channels 0 and 2 within 1e-8 relative of their exact values and channel 1 within 1e-8 of zero. Then a bug shared by kernel and referee (plants JP8, JP9) is caught at certification, not only by G-CAL2.
   - **(b)** State where bit equality is taken: the GPU reduces in mesh order, while section 3 sums directions in rising order with Neumaier.
   - **(c)** Add plant JP14: the CAL region 8 bytes high, overlapping LIST.
10. **Wording.**
    - "Exactly 32/9" should read "to 1e-6".
    - "Leaves no part of the rule fixed" should name the fixed parts: R_IN, the stencil's order, the fold search and the `1 - s*s` formula.
    - "Held to exact integrals" should add "of the model's class".
11. **Small items.**
    - Drop the projected hours until L2 has a measured rate; points are the house form.
    - Name the check that convicts plant P4's spoofed read-back.
    - Call M-ADD's 5% a screen.
12. **Controls.** They are consistent with ruling 5, and the 3,044-rationals and 0.7% figures check. Say that the three controls together cost 1.18e10 points, more than P's whole grid.

No census output was opened. Files are in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/price_review/`:
- `PRICE_FORM2_REVIEW.md`
- `pf2.py`

=== 2026-12-07T03:22:29.320Z
**Freeze, after one wording fix in D7.** All 4 blockers and 8 fixables are fixed as asked, and both file hashes match the ones you gave (e2ab5ae3…, bf761a19…).

**The one fix.** D7 says the high-order inner rules move the error between cutoffs by less than 1e-12. By the same model as blocker 1, the movement is about 2.2e-11 at (0.125, 10) and 1.1e-12 at (0.25, 16). Replace "where that movement is below `1e-12`" with "where that movement is about `2e-11` at `(0.125, 10)` and `1e-12` at `(0.25, 16)`, far below `nu = 2e-8`". No gate or branch changes.

**My 12 items:**
- **B1 (core correction):** fixed. CORE now runs at two high-order inner rules, M-CORE requires their K values to agree, and P16 convicts the old design.
- **B2 (row C under the ratio gate):** fixed. Cell C,12 is added, and M-ORDER, M-MODE and M-TRIPLE now read row C; P18 tests it.
- **B3 (NOT at twice the bound):** fixed. NOT-32/9 now needs delta > 2E_A, and the band between E and 2E reads NOT-PINNED; P15 checks both sides.
- **B4 (order of the shared run):** fixed by G-ORDER, P17, and the lane refusing a depth-18 or depth-21 cell whose job does not name PRICE-FORM-1's L2 amendment commit.
- **5 (fixed-part evidence):** fixed. fac⁴ is a hypothesis tested by M-ST, and the axis spread stays in E whole.
- **6 (`ln rmin` artifact):** fixed with E_ln = |K_1 − K| / 255.
- **7 (calibration class):** fixed. The stake now says the calibration tests the model's class, not the model's fit to the band.
- **8 (look-elsewhere odds):** fixed. The odds are restated, A_proj is printed with every branch, and the line on non-rational closed forms is added.
- **9 (kernel amendment):** fixed. LJ7 checks exact values at certification, bit equality is per direction with one named host rule for totals, and JP14 and JP15 are added.
- **10–12 (wording, small items, controls):** fixed.

**The author's own calls, all accepted:**
- **Screens with E_T as the bound.** Calling 0.0125 and 5e-7 screens is right, and their stated implications check. At the window edge, Aitken and the 1/8 Richardson differ by 1.6 % of the last depth step, 3.5e-8 in I, which is 2 % of E_dec. And 5e-7 is 0.29 E_dec.
- **G-ORDER's "computed or read".** It is stricter than I asked; I accept it.
- **fac⁴ tested by M-ST rather than a D6 gate.** That was one of the two options I offered.
- **The plants.** P15–P18 and JP14–JP15 each turn their gate red as stated.
- **The odds.** "One in forty to one in ninety, given the projection" is right, with A_proj = 3.55553 printed with every branch.

**Totals, confirmed.**
- **Whole grid on P: 9,000,459,840.** Rows A, B and C total 526,279,680 + 1,491,578,880 + 3,405,840,000. The arms total 3,576,761,280, and each new CORE cell checks.
- **Each control: 4,227,969,024.** That is 3,947,910,336 − 79,724,736 + 359,783,424.

The "Last check" section is appended to `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/price_review/PRICE_FORM2_REVIEW.md`.

