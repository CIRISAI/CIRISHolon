<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-07T03:17:49.316Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/price_review/PRICE_FORM2_REVIEW.md -->
# PRICE-FORM-2 and the joint-rule kernel amendment: adversarial review (2026-12-06)

Reviewed on the files as they stand after the eight rulings were written in (re-read at 21:11).

**Verdict: fix before freezing. 4 blockers, 8 fixables.**

The design is sound in its main lines:
- The grid replaces the single joint line.
- The depth ratio 1/8 is derived and matches the record.
- All the calibration constants are exact.
- Every count reproduces.

The blockers:
1. The core correction can carry an uncaught error of about 6e-7 in A, enough to break the stake's own expected precision.
2. The row that decides (C) is never held to the ratio gate.
3. NOT-32/9 fires at one times a heuristic bound, and that is where an underestimated E does its harm.
4. The order of PRICE-FORM-1's own L2 amendment against the shared run is not fixed.

Scripts: `price_review/pf2.py`.

## Checks that PASS

- **The three fixed parts are real**, verified on `origin/main`.
  - (a) The stencil: `steps` forms `hz = (0.01 rho).clamp(1e-13, 0.02) * fac` and `hp = (0.01 min(vn, rho)).clamp(1e-12, 0.02) * fac`. The factor is applied after the clamp, so the error is proportional to `fac^4` wherever the 4th-order stencil is in its asymptotic range. Nothing in levels 2 to 4 or in PRICE-FORM-1's arms varies `fac`.
  - (b) The rounding at small radii: `photon_w_band = 2 asin(sqrt(max(1 - s s, 0)))/N` (`lorentz3.rs`).
  - (c) The inner ball: it ends at `R_IN = 1.0`, and the face points sit at `pi/3 = 1.0472`, which is `0.0461` beyond the end in `ln r`.
    - With the last panel `0.24671` wide, the Bernstein `rho = 2.3159` (author: 2.32) and `rho^-12 = 4.2e-5`.
    - D3's predicted ratios reproduce: `0.035`, `4e-5`, `0.022`, `2.1e-6`.
  - Each part has an arm that varies it alone: ST for the stencil, CORE for the cutoff and the noise, IN for the inner rule.
- **The depth ratio 1/8.** The scaling argument holds on a nested tensor dyadic grid with a single homogeneous point singularity of degree -2.
  - RESIDUE2 section 1 lists the band's singular points in the region. Inside `F` the only ones are the origin and the six face centres, both of degree -2. The origin is handled by the inner shells, so it does not depend on depth.
  - The photon's cusp surface `s(l/2) = 0` is a kink of `w_B`, and `F` ends on it with the analytic side inside. So there is no singularity along the fold edge, which would have given a ratio of `2^-1.5` or a logarithmic mode.
  - G-CAL shows `q = 0.124994` on two steps (`gcal.txt`). Its Aitken from depths 9, 12, 15 lands within `1e-10` of the 1/8 Richardson limit from 15 and 18.
  - From levels 3 to 4, `c1 = 0.6366`, and the depth error left at level 4 is `-1.94e-5`. That is one step, which is consistent with 1/8 but does not test it.
  - Richardson with a fixed, derived ratio is honest when M-ORDER gates it on the rows used (see blocker 2). The Aitken comparison is a gate: M-TRIPLE on row B, and inside `E_T` on row C.
- **The calibration constants.** All computed independently:
  - `J = 0.6395103518703109`, so `48 J = 30.69649688977` and `48 ln(4/3) = 13.80873947769`.
  - `Int_[0,1]^3 (x+u+v)^-2 = 6 ln 2 - 3 ln 3 = 0.86304621736` and `Int_[0,1]^2 (1+u+v)^-2 = ln(4/3)`.
  - P5's `(8/3)(sqrt3 - 3 sqrt2 + 3) = 1.30509365453` and `(4/3)(1/sqrt3 - sqrt2 + 1) = 0.21751560909` both check.
  - The jacobian `nn^3/(rf^3 t^2)` turns `w` (that is, `dOmega r^2 dr`) into `dx du dv`.
  - The six pyramids times four quadrants give the factor 24, and C1 and C3 come out as stated.
- **The rational bound.** `|p/q - 32/9| >= 1/(9q)`, so IS at `E_A <= 1e-6` excludes every other rational with `q < 111,111`.
- **The point counts.** Every cell checked: A,9; B,9; C,15; C,21; level 5 and 6.
- **The kernel amendment's old bits.**
  - `8.0 * 1e-k` equals the literal `8e-k` in f64 for `k = 3` to `6`, so `tag_r` at `rmin_k = 6` is L2's.
  - `fac = 1.0` returns its operand's bits.
  - `l2_rule`, `l2_level` and `l2_init` keep `(6, 0)`.
  - LJ2 (a, b, c) and LJ3 (a) hold the old rule and the instrument bit for bit.
  - LJ3 (b)'s volume identity, `V(rmin) = V(1e-6) + (4 pi/3)(1e-18 - rmin^3)`, is right.
  - The bounds hold: largest `L = 440`, largest inner table `930`, and the refusal `(0.125, 12, 5)` gives `1116 > 1024`.
- **Reach of E: what is fine.**
  - Random rounding over `1.34e9` points summed by Neumaier adds about `sqrt(N) x 1e-16`, which is negligible.
  - The only systematic rounding is the `1 - s s` loss at the origin (moved by `rmin = 1e-5`) and at the fold (capped at depth 21, `E_T`'s `2e-8` floor).
  - `E_A <= 1e-6` is reachable. The expected range `4e-8` to `2e-7` needs blocker 1 fixed and a small stencil term.

## Blockers

**1. The core correction carries an uncaught error of about `1e-6` in `I` (6e-7 in `A`).**
- The CORE arm runs on the arm base, inner rule `(0.25, 6)`. The inner panels are equal divisions of `[ln rmin, 0]`, so changing `rmin` changes the width of the last panel next to the pole: `0.24671`, `0.24893`, `0.24496` at `rmin = 1e-3`, `1e-4`, `1e-5`.
- At order 6 the inner rule's error is `rho^-12`, about 4e-5 relative, and finding 1 identifies it with `D_FP` (about 1e-4). That error then moves by `+4.7e-6` (from `1e-3` to `1e-4`) and by `-8.3e-6` (from `1e-4` to `1e-5`).
- The core contents being differenced are `6.3e-4` and `6.3e-5`.
- The quadratic extrapolation's weights `(0.00112, -0.123, 1.122)` carry this into `K` as about `-1.0e-6` in `I`.
- `E_core = |P2(0) - P1(0)|` registers only about `1e-7` of it.
- M-CORE's ratio comes out near `11.6`, inside `[8, 12.5]`, so the gate does not catch it.

**Fix:**
- Run both CORE arms with the high-order inner rule, `(0.125, 10)` or `(0.25, 16)`. There the width change moves the error by about `1e-9` relative times 1e-4.
- Add to M-CORE: `K` from `(0.25, 16)` and `K` from `(0.125, 10)` agree within `max(E_core, nu)`.
- Cost at depth 12 with `(0.125, 10)`: `146,016 x (560 + 78, 740 + 78, 930 + 78)` = `93.2M + 119.4M + 147.2M` points per `fac`.
- The alternative is to anchor the inner panels at `R_IN`. That changes the bits at `rmin_k = 6` and so breaks LJ2; I do not recommend it.
- The same width change sits inside `core_AB` (`+3.6e-6`). M-ADD's 5 % tolerance hides it. Report it.

**2. The deciding row C is not under the ratio gate.**
- M-ORDER and M-TRIPLE read rows A and B only, and M-MODE reads row B only. Yet `I_hat` is built on `R_C(18, 21)`.
- The second-mode amplitude can depend on `ng_dir` and `ng_w`, which differ in row C.
- Row C has depths 15, 18, 21, so its `q` can be formed.

**Fix:**
- Add row C to M-ORDER: `q_C = [I_C(21) - I_C(18)]/[I_C(18) - I_C(15)]`, within the same window.
- Add `Ait_C(15, 18, 21)` against `R_C(18, 21)` to M-TRIPLE.
- Optionally add cell C,12, which allows one M-MODE inequality on row C: `405,600 x 1,060 = 429,936,000` points.
- M-ORDER's `0.0125` and M-TRIPLE's `5e-7` are not derived. Either derive them from `E_dec`, or state them as screens. `E_T` then stays the bound, valid under M-MODE's contraction of at most 1/2. I checked that `E_T`'s claim is right: the difference of successive Richardson values bounds the remainder exactly when the second mode's ratio is at most 1/2.

**3. NOT-32/9 at one times E is weaker than IS, and E's failures produce false NOTs.**
- E is a sum of "last step" and "correction taken whole" bounds.
- PRICE-FORM-1's review showed such bounds underestimating by 2.5 to 6.5 times under a hidden mode (`aitken2.py`). Blocker 1 is an uncaught term ten times its own bound.
- An underestimated E turns a true 32/9 into NOT-32/9.
- A false IS needs the estimate to land within E of 32/9 by chance.
- So the asymmetry falls on NOT.

**Fix (fixed before the run):**
- **NOT-32/9** when `delta > 2 E_A`.
- When `E_A < delta <= 2 E_A`, read **NOT-PINNED**, and report `delta/E_A`.
- Keep IS at `delta <= E_A <= E_dec`.

With this, a NOT is as decisive as an IS. It excludes 32/9 even if E is short by a factor of 2.

**4. The shared run and PRICE-FORM-1's L2 amendment.**
- Ruling 2 has PRICE-FORM-1 read row A at depths 18 and 21 first, "under its own frozen rule (its stake, amendments 1 and 2, and its L2 amendment)".
- `PRICE_FORM1_STATUS.md` (db68ef3e) says that run "will be governed by a PRICE-FORM-1 L2 amendment, committed alone before use". That amendment must also say whether `D_FP` and `D_dir` (measured on the Rust instrument) carry over.
- It is not on main. The stake's last section still says "PRICE-FORM-1 is not amended", which contradicts ruling 2.

**Fix:**
- Replace that sentence with ruling 2's wording.
- Add a gate, **G-ORDER**: no row-A cell at depth 18 or 21 is computed until PRICE-FORM-1's L2 amendment is on main. PRICE-FORM-2 is frozen before any such cell either way.
- The record of those two cells carries both stakes' names, as the amendment's section 9 says.

With that, nothing leaks: neither stake can be written after the shared numbers are seen.

## Fixables

**5. The evidence for the fixed parts: one overstatement each.**
- **The stencil.** The self-check's relative change between `h` and `h/2`, `1e-7` to `1.4e-5`, is far above the truncation of a 4th-order stencil at `h/rho = 0.01` (about `3e-10`). So D4's `fac^4` is a hypothesis for whatever dominates, and M-ST is what tests it. Write it as "tested", not "derived".
- **The rounding.** Identity D makes the axes equal in exact arithmetic only. Rounding breaks the symmetry at every point, not only at small radii. The axis-spread table fits the small-r story but does not single it out.
  - Either make D6's predicted fall (spread at `rmin 1e-5` at least ten times smaller than at `1e-6`) a model gate,
  - or say plainly that `s_ax` stays in E whatever its source.

**6. E_core misses a `ln rmin` stencil artifact.**
- D5 says any `ln rmin` term comes from the stencil and scales as `fac^4`.
- At `fac 1/4` it is 1/256 of its size at `fac 1`, but `|P2(0) - P1(0)|` does not see a log term.
- **Fix:** add `E_ln = |K(fac 1) - K(fac 1/4)| / 255` to E. The fac-1 CORE arm, now reported only, then enters E.

**7. Calibration: the class is enough for the freeze, with blocker 2 applied.**
- C1 and C3 are homogeneous of degree -2 in the rule's own coordinates. They satisfy D1 by construction.
- So G-CAL2 tests the estimator's arithmetic and the grid's self-similarity. It cannot test whether D1 applies to the band; that is M-ORDER, M-MODE and M-TRIPLE on the band itself.
- RESIDUE2 section 1 supports D1 for the band (the face centres are degree -2 and nothing lies on the fold edge).
- So ruling 4 stands, provided row C is under the ratio gate.
- C2 is good: it has the band's cone ratio (`9x^2`) and changes sign.
- State in the stake: "G-CAL2 tests the estimator on integrands of the model's class, not the model's fit to the band."

**8. Look-elsewhere: restate the odds.**
- "One in a hundred at `1e-6`" assumes a uniform prior over `+-1e-4`.
- The drafter's own projection puts the value about `2e-5` below 32/9 in A, with unknowns of `1e-5` to `3e-5`.
- Under a normal prior with that centre and spread, the chance of landing within `1e-6` of 32/9 is `1.1 %` to `2.4 %`.
- Write "about one in forty to one in ninety, given the projection".
- Add one line: IS excludes rationals with `q < 111,111`, but not non-rational closed forms within `1e-6`.
- Record the projection (`A ~ 3.55553`) as a named comparator, and print the result's distance from it.

**9. The kernel amendment.**
- (a) **Add an exact-value gate at certification.** Today, a bug shared by kernel and referee (JP8, JP9) is caught only by PRICE-FORM-2's G-CAL2.
  - Proposed **LJ7:** at row C's rule, depths 15 and 18, the 1/8-Richardson of channel 0 is within `1e-8 x 48 ln(4/3)` of exact, channel 2 the same against `48 J`, and channel 1 within `1e-8` of zero.
  - With LJ7, JP8 and JP9 are convicted by the amendment itself.
- (b) **Reduction order.** Ruling 6's lane reduces "in mesh order", but section 3 sums directions "rising `d`, Neumaier", with no tolerance anywhere. State where bit equality is taken: per-direction PART/CAL, with totals formed by one named host rule. Otherwise the GPU totals cannot equal the referee's in bits.
- (c) **Add plant JP14:** `CAL` based 8 bytes high, overlapping LIST. It must be caught by LJ2 (b) and LJ1.
- (d) Every other plant, JP1 to JP13, turns its gate red as stated. JP1's clamp-binding points must exist, and the script counts them, which is good.

**10. Wording that reads stronger than it is.**
- The title's "exactly 32/9" should read "to `1e-6`". IS-32/9 is agreement within `E_A`, on one instrument, under model gates.
- Change "a ladder that leaves no part of the rule fixed" to "every setting but `R_IN`, the stencil's order, the fold search and the photon's `1 - s s` formula". "What is and is not claimed" names only `R_IN`.
- "The estimator held to exact integrals": add "of the model's class" (see 7).

**11. Small things.**
- "The GPU cost" projects hours. The house form is points, which the table already gives. Keep the operation counts, and drop the hour figures until L2's measured rate exists.
- Plant P4's "read-back spoofed" clause should name the check that convicts it.
- M-ADD's 5 % should say it is a screen.

**12. Controls.** Consistent with ruling 5:
- `E^ctrl` takes B to C whole except the stencil, which is right for a control.
- The count of 3,044 rationals with `q <= 100` in `[3, 4)` and the `0.7 %` and `4e-7` figures check out.
- The controls cost `1.18e10` points together, more than P's grid. State this beside the order of work.

## Sources read
- The two drafts, read twice (before and after the rulings).
- `origin/main`:
  - `lorentz3c_formula.rs`: `steps`, `derivative`, `fold_radius`, `level`, `dir_rule`, `gen_points`.
  - `lorentz3.rs`: `photon_w_band`, `loop_impl_w`, `contact_w`.
  - `RESIDUE2.md` sections 0 and 1.
  - The `SPEC_L2.md` layout lines.
  - `PRICE_FORM1_STAKE.md`, `AMEND1.md`, `AMEND2.md`.
- `wt-price` (db68ef3e): `PRICE_FORM1_STATUS.md` and `price_form1/gates/gcal.txt`.
- No census output was opened.

## Values off the campaign's point used here
- The inner-rule contamination model: the Bernstein estimate scaled to `D_FP = 1.07e-4`, an assumption taken from finding 1.
- `a1 = -0.7`, from the dropped-core estimate.
- The normal priors in item 8.
- The cell C,12 count.
