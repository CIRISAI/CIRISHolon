<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-06T23:36:31.099Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/price_review/PRICE_FORM1_REVIEW2.md -->
# PRICE-FORM-1 stake: second review (2026-12-06)

**Verdict: not ready to freeze.**
- **Secondary test:** 13 of my 14 first-pass items are fixed as asked. One new disclosure consequence is not applied (item S-1 below).
- **Main test:** unchanged since my first addendum. It needs 3 blockers fixed:
  - M-B1: the branch rule can report a convergence that has not been shown.
  - M-B2: the error E can be too small when only three levels are used.
  - M-B3: the fixed-part check misses the direction rule's Gauss order, and needs code the draft does not list.
- **Main test, also owed:** 5 fixables.
- **Unaffected:** the level-5 definition itself and the arithmetic are right.

## Part 1: the 14 first-pass items, one line each

| item | status |
|---|---|
| B1 S-PAIR is an identity | **Fixed.** G-PAIR (pointwise `1e-12`, integrated `1e-10`, red is B0); the 46-number statement; R2 and NONE-HOLDS removed; "What is not claimed" says so. |
| B2 S-ADD is false in exact arithmetic | **Fixed.** It is now a measurement of the 34 pair terms, decided at k = 2, with ratios to the single-step shifts. The old R3 estimate is withdrawn. |
| B3 bar model | **Fixed** (option a). `b_c = 3.805e-6 x 4 = 1.522e-5` for PAIRS-NULL; `5b = 8.8e-4` as the ceiling; PAIRS-SMALL only at level 3. The extrapolation caveat is stated. |
| B4 level-1 decision rule | **Fixed** in form: `|r_L1| - (sum|c|) e_1 > 5b`; E1 is decided for any `e_1 < 5.2e-4` (checked: `(1.48e-3 - 4.4e-4)/2`). **Owed before freeze:** the lead must write the value of `e_1` into the stake. |
| F1 branch precedence | **Fixed.** PRESENT, then NULL with at least five terms, then OPEN. |
| F2 plants 2 to 4, plant 1 relabelled | **Fixed.** The prediction is moved, not the datum. `2b = 3.52e-4` reads OPEN and `6b = 1.056e-3` reads PRESENT (both checked against the k = 2 bars). |
| F3 gates without plants | **Fixed.** Plants 7, 8 and 9 added; plant 5 now runs through G-PAIR and G-IE. Plant 9's count of 10 pair terms through step 0 is right (3 + 7). |
| F4 G-A bar | **Fixed.** Computed in code from the same doubles; `1e-5` against the quoted values. |
| F5 `3.805e-6` | **Fixed.** |
| F6 count readings | **Fixed.** `(16/9) sum alpha^2`, axis runs and `128/36` are staked and failed. a1, b1, c1 are marked as one reading. 23 forms. |
| F7 look-elsewhere | **Fixed**, in the text. |
| F8 "What follows" | **Fixed.** |
| F9 `0x7f` not blind at level 1 | **Fixed**, at form 18. |
| F10 the floor | **Fixed.** Dropped. |

**S-1 (from my first addendum, not applied; blocking for R2).** The disclosed values already exclude PAIRS-NULL, so R2 earns nothing.
- The lead's level-1 values for `0x01` and `0x40` are two of d9's inputs. By the identity, d9's single-step combination is a sum of three pair terms: `g{0,2} + g{0,4} + g{2,4} = X(d9) - [X(0x01) + X(0x14) + X(0x40) - 2X(P)] = +4.75e-4`.
- This uses banked level 2 for P, d7 and d9, and level 1 for the two masks.
- So at least one pair term is at least `1.58e-4`, ten times `b_c`. That stays true for any level-1 error below about `7e-5`.
- The draft's sentence "No pair term is decided" is true term by term. The branch PAIRS-NULL, however, is already excluded.

**Fix:**
- Add to the disclosure paragraph: "the identity at d9, with the disclosed `0x01` and `0x40`, gives three pair terms summing to `4.75e-4`; PAIRS-NULL is excluded at freeze."
- Mark R2 as written after that disclosure, earning nothing.
- One pair term among the three may already be near `b = 1.76e-4`, which bears on PAIRS-SMALL against PAIRS-PRESENT at level 3. Say so.

## Part 2: the main test

### What checks out
- **Level 5 refines only what changed from 3 to 4.** Verified on `origin/main` `lorentz3c_formula.rs`:
  - `gen_points` reads from `Lv` only `panel` (the inner log panels).
  - Everything else comes from `dir_rule(lv)`, keyed on `nth`: the dyadic edges `ed = dyadic(m)` for the directions and the wedge, and the Gauss nodes `xg, wg` (order `ng`) for directions, inner panels and wedge.
  - `level(3)` and `level(4)` differ only in `nth` (26 → 34). Both have panel `0.25`, and `dir_rule` gives `(12,6)` → `(15,6)`.
  - `RMIN = 1e-6`, `R_IN` and the fold search are fixed.
  - So 3 → 4 changed only `m`, and a level 5 at `(18, 6)` with panel `0.25` continues the sequence with equal steps in `m`, which Aitken's rule needs.
  - Point counts reproduce: `311,904 x 450 = 140,356,800`.
  - The `Lv` fields `ng, nw, npr, npx, npphi` are used only by the unused `gen_points_patches`. Say so in the stake, so that nobody "fixes" them.
- **Aitken's form.** For `I_n = I_inf + C q^n`, `I_inf = I5 + d45 q/(1-q)` is right. The scenario numbers reproduce, and landing on `I*` needs `q = 0.5404`.
- **Plants M1 to M4.** Each turns its gate red:
  - M1 removes 16,200 points, and the dropped cell's volume share is far above `1e-8`.
  - M2 reads 95,551,488 points.
  - M3 reads 134,742,528 points.
  - M4 fails G-SUB.
- **The second-instrument ruling.** It is right. No run record is on main, so its values are printed beside the result under the stated label and enter no branch.

### Blockers

**M-B1. "Within E of `I*`" does not separate 32/9 from level 4.**
- The branch needs only `E < 1.599e-4` and `delta <= E`. So `delta + E` can reach about twice the gap.
- Worked case: `q = 1/8` with `|D_FP| = 1.45e-4` gives `I_inf = -6.1356680`, `E = 1.495e-4` and `delta = 1.405e-4 <= E`. That reads **CONVERGES-TO-32/9**, yet `I_inf` is only `1.9e-5` from `I4`.

**Fix (the decision with a stated factor, fixed before the run).** Use factor 1 on a bound E (E is a sum of absolute bounds, not a standard error), and require separation:
- **NOT-PINNED:** `q <= 0` or `q >= 1`; or `|I_inf - I*| <= E` and `|I_inf - I4| <= E` both hold.
- **CONVERGES-TO-32/9:** `|I_inf - I*| <= E` and `|I_inf - I4| > E`.
- **CONVERGES-ELSEWHERE:** `|I_inf - I*| > E`.

These cover every outcome once, and the edges sit on the inequalities. A factor of 2 would make TO easier to reach and separation harder; I recommend against it.

On q near 1 no separate cap is needed. The correction alone reaches the gap at `q = 0.6456`, and above that the separation clause makes the result NOT-PINNED. The fixed-part check "moving the integral by more than E" cannot happen, because `|D_FP|` is inside E. A large `|D_FP|` makes both candidates fall within E, which reads NOT-PINNED. Under this rule the lead's case (`q = 0.54`) still reads TO whenever `|D_FP| + s5 + |c5| < 7.3e-5`.

**M-B2. With only three levels, Aitken's own correction can underestimate its error several times over.**
- Three levels cannot detect a second error mode, and `m` refines two things at once: the directions toward the axes and the wedge toward the fold.
- Synthetic check (`aitken2.py`): a fast mode with `q1 = 1/8`, plus a slow mode (`q2 = 0.8`) whose remaining tail at level 4 is `1e-5` to `8e-5`. Both modes are fitted to the observed `d34`.
- Results:
  - The observed q is `0.14` to `0.22`.
  - Aitken's error is `7.4e-6` to `5.7e-5`, which is **2.5 to 6.5 times its correction** and up to **1.9 times `|d45|`**.
  - With a slow mode at `q2 = 0.5`, the error is 1.1 to 1.2 times the correction.
- In these cases the bias puts `I_inf` above the true limit, that is, on the level-4 side of it. A hidden slow mode therefore produces a false **CONVERGES-ELSEWHERE**.

**Fix (choose, and state before the run):**
- (a) The extrapolation term of E becomes `2 max(|d45|, |d45| q/(1-q))`, so it is never below twice the last step. Call it a heuristic bound.
- (b) Also, or instead, add level 6 (`m = 21`, `ng 6`).
  - Size: 418,176 directions × `336 + 132` radial points = **195,706,368 points**, 2.05 times level 4.
  - Use it as a consistency gate: Aitken from (4, 5, 6) agrees with Aitken from (3, 4, 5) within E. If not, the result is NOT-PINNED.
  - Level 6 can be staked now as conditional: it runs only if the level-5 branch is TO or ELSEWHERE with `delta` or `|I_inf - I4|` within 2E of the edge.
- (c) In any case, run **G-CAL** before level 5, since it costs little.
  - Integrate route R's boundary-peak test function `1/|l - (pi/3) e_0|^2` with the same point rule at `m = 9, 12, 15, 18`, all at `ng 6`.
  - `routeR_test.txt` already has it at levels 3 and 4: `6.719985125` and `6.720000248`.
  - Aitken from (9, 12, 15) must land within its E of the `m = 18` value.
  - The stake must say this is necessary, not sufficient: the test function converged about 10 times faster in relative terms than the band integral.

**M-B3. The fixed-part check does not cover the direction rule's Gauss order, and the code it needs is not all listed.**
- `xg, wg` serve the directions, the inner panels and the wedge alike. The check runs level 2's directions (`ng 5`) with radial `ng 6` and `8`, so the owed code must decouple the **radial Gauss order** as well as the wedge depth. The draft lists only the depth.
- The direction `ng = 6` is fixed along 3, 4, 5 and measured nowhere. Its error is not in E.

**Fix:**
- List the radial-`ng` decoupling as owed code.
- Add an arm **FP-dir**: at `m = 12`, direction `ng 6` against `ng 8`, with level 4's radial rules.
  - Size: 259,584 directions × 414 radial points = **107,467,776 points**.
  - A weaker version at `m = 9` is 63,590,400 points.
  - Add `|D_dir|` to E.

### Fixables

**M-F1. G-FP cannot see a decoupling that was never done.** With level 2's settings, an un-decoupled path reproduces level 2 exactly.

**Fix:** add point counts to G-FP: the coarse arm `60,000 x 432 = 25,920,000`, the refined arm `60,000 x 1,016 = 60,960,000`. Add plant **M6**, an FP path that ignores the decoupled depth and `ng`; it must be caught by G-FP's counts.

**M-F2. Gates and logic with no plant.** Add:
- **M5:** `dir_rule`'s catch-all set to `(18, 6)`. G-OLD must read level 4 at `140,356,800`.
- **G-AX5:** reuse the census's plant 11 (`X_1` raised by `2e-7`).
- **The branch code has no plants at all.** Feed synthetic triples `(I3, I4, I5)` and synthetic `D_FP`:
  - **M7:** an exact geometric triple with `q = 0.54` and `D_FP = 0` must read TO with `I_inf = I*` to `1e-12`.
  - **M8:** `q = 1/8` with `|D_FP| = 1.45e-4` must read NOT-PINNED under the M-B1 rule.
  - **M9:** `q = 1.1` must read NOT-PINNED.
  - **M10:** `q = 1/8` with `D_FP = 0` must read ELSEWHERE.

**M-F3. State cost in points; memory is the binding resource.**
- Points:
  - Level 5: 140,356,800 (1.469 × level 4).
  - FP: 86,880,000 (0.909).
  - FP-dir: 107,467,776.
  - Level 6, if staked: 195,706,368.
  - G-CAL: test-function evaluations only.
- `gen_points` holds every `Pt` (40 bytes) and then flattens the per-thread vectors into one. Level 5 holds about 5.6 GB, with a transient peak near 11.2 GB. Level 6 holds 7.8 GB, with a peak near 15.7 GB.
- 17 GB is available now, with the census running. Run through grace-sched with a memory cap. Level 6 should run after census stage 2.
- Replace "about 3,700 s" with the point ratio.

**M-F4. Wording that reads stronger than the test.**
- (i) **CONVERGES-TO-32/9** is one instrument's three-level extrapolation within a heuristic bound. The report must not call it "the coefficient is 32/9", nor call the second instrument's quoted values a "bracket". Consider renaming the branch CONSISTENT-WITH-32/9.
- (ii) **CONVERGES-ELSEWHERE** says "`A_inf` and `E` are reported as the number our cut pays". Make it "route R's extrapolated value". E omits the direction `ng` until M-B3 is applied, and M-B2's bias acts in this direction.
- (iii) The hypothesis text explains why the cuts pay less ("finer cuts split the places"). The main test reads P alone and does not test that explanation. Say so.
- (iv) By the census's definitional fact W3a, every cut has 5 bits and 3 frames. What is specific to P is 5 **places per frame** (`m = 5`). Write the reading that way, so that "5 bits" is not read as singling out P.

**M-F5.** Level 5 shares no output with the census, which re-reads only levels 2 and 3. State this, so that no cross-check is expected.

## Sources read
- The current draft and `price/draft_before_review.md` (diffed by reading).
- `price/level5.py`.
- On `origin/main`:
  - `lorentz3c_formula.rs`: `level`, `dir_rule`, `dyadic`, `gen_points`, `gen_points_patches`, `Pt`, `RMIN`.
  - `lorentz3c_runs/route_r/routeR_L4.txt`, `routeR_test.txt` and `routeR_ladder_check.txt`.
- `free -g` on this machine.

## Values off the campaign's point used here
- The two-mode synthetic sequences in `price_review/aitken2.py`. They are chosen to probe the rule, not fitted to data.
- The worked case `q = 1/8`, `|D_FP| = 1.45e-4`.
- The point counts for level 6, FP-dir and G-CAL.
- The 40-byte `Pt` size.
