<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-06T23:34:17.983Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/price_review/PRICE_FORM1_REVIEW.md -->

---

# Second pass (2026-12-06): the main test, and the secondary test after the lead's disclosure

**Verdict on the main test: fix before freezing. 2 blockers, 6 fixables.** The arithmetic checks out, and level 5 can be run once the owed code exists. The branch rule can report CONVERGES-TO-32/9 on a run that has not moved off level 4 (M-B1). The fixed-part check also misses one of the parts it is meant to cover (M-B2).

## Main-test checks that PASS

- **Seen values.** `I2, I3, I4` axis means are `-6.12468544, -6.13551264, -6.13564862`, from `routeR_L2/3/4.txt` through `level5.py`. `d34 = -1.35986e-4`, `I* = -6.13580852`, gap `I4 - I* = 1.5990e-4` (`9.27e-5` in `A`), `dA/dI = 0.57948`. All are right.
- **The code reading.** On `origin/main`, `level(k)` has arms for 1, 2 and 3 and a catch-all that is level 4. `dir_rule` maps `nth 12, 18, 26` to `(6,4), (9,5), (12,6)` and everything else to `(15,6)`. So `run 5` today reruns level 4.
  - The point formula reproduces `11,400,000`, `60,450,624` and `95,551,488`.
  - Level 5 at `m = 18, ng = 6` has `311,904` directions times `336 + 114 = 450` radial points, which is `140,356,800` points.
  - Levels 3, 4 and 5 differ only in `m`. Level 2 also changed `ng` and the panel, so the drafter is right to leave it out of the sequence.
- **The extrapolation rule.** With errors that shrink geometrically, `I_n = I_inf + C q^n`, Aitken's rule gives `I_inf = I5 + d45 q/(1-q)`. That is right.
  - The scenario numbers reproduce: `q = 1/8` gives `-6.1356680`, `1/4` gives `-6.1356940`, `1/2` gives `-6.1357846`.
  - Landing on `I*` needs `q = 0.5404` (`I5 = -6.1357221`).
  - Counting the whole correction as error is conservative, and correct.
- **G-SUB's claim.** `dyadic(m)` holds the edges `2^-i` for `i <= m`. Level 5's panels above `2^-15` in `u`, `v` and the wedge are level 4's panels, with the same Gauss nodes and weights. `fold_radius` depends on the direction only, so those points match exactly.
- **Plants M1 to M4 are each convicted by their gate.**
  - M1 drops `36 x 450 = 16,200` points, and the dropped cell's volume share is far above `1e-8`.
  - M2 leaves the count at `95,551,488`.
  - M3 gives `311,904 x 432 = 134,742,528`.
  - M4 is caught by G-SUB.
- **The second instrument is kept out of the branches.** Its run record is not on main, so this is the right ruling. "What is not claimed" now states that CONVERGES-TO-32/9 does not derive 32/9. That is right.

## Main-test blockers

**M-B1. CONVERGES-TO-32/9 can fire on a run that has not moved off level 4.** The branch needs only `E < 1.599e-4` and `delta <= E`. That allows `delta + E` up to about twice the gap, so the error band can hold both `32/9` and level 4.

Worked case: suppose the approach is fast (`q = 1/8`) and `|D_FP| = 1.45e-4`.
- `I_inf = -6.1356680`, `E = 1.495e-4`, `delta = 1.405e-4 <= E`, so the branch reads **CONVERGES-TO-32/9**.
- Yet `I_inf` is only `1.9e-5` from `I4`.
- The run cannot tell 32/9 from "the limit is where level 4 sits".

**Fix: the run must separate the two candidates it names.**
- **NOT-PINNED** if `q <= 0` or `q >= 1`, or if both `|I_inf - I*| <= E` and `|I_inf - I4| <= E`.
- **CONVERGES-TO-32/9** if `|I_inf - I*| <= E` and `|I_inf - I4| > E`.
- **CONVERGES-ELSEWHERE** if `|I_inf - I*| > E`.

These cover every outcome once, and the edges sit on the inequalities. The old clause `E >= gap` can stay as a further NOT-PINNED condition, or be dropped.

Under this rule the lead's own case (`q = 0.54`, correction `8.64e-5`) still reads CONVERGES-TO-32/9 whenever `|D_FP| + s5 + |c5| < 7.3e-5`. So the prediction can still be met. It just cannot be met by a run that stalls.

**M-B2. The fixed-part check misses the Gauss order of the direction rule, and the radial Gauss order is not decoupled.** In `gen_points`, the inner log panels, the wedge panels and the direction panels all use the same `xg, wg` from `dir_rule`. So `ng = 6` sets the direction rule as well as the radial rules, and the check varies only the radial rules. The direction `ng` error is fixed along levels 3, 4, 5 and is measured nowhere. `CONVERGES-ELSEWHERE`'s "the number our cut pays" depends on it.

**Fix, two parts:**
1. **Code owed.** Decouple the radial Gauss order from the direction rule as well as the wedge depth. The check runs level 2's directions (`ng 5`) with radial `ng 6` and `8`, so it cannot be built without this.
2. **A direction arm, FP-dir.**
   - At fixed `m = 12`, compare direction `ng 6` with `ng 8`, using level 4's radial rules.
   - Directions are `6 (2 x 13 x 8)^2 = 259,584`; radial points per direction are `336 + 78 = 414`, as at level 3. That is `107,467,776` points.
   - Add `|D_dir|` to `E`.
   - A cheaper version at `m = 9` has `153,600` directions and `63,590,400` points, but its estimate is weaker.

## Main-test fixables

**M-F1. G-FP cannot see a decoupling that was never done.** With level 2's settings, a code path that still ties the wedge depth and radial `ng` to the direction rule reproduces level 2 exactly. G-FP is then green on the very fault it guards against.

**Fix:** add point counts to G-FP. The coarse arm has `60,000 x 432 = 25,920,000` points (`336 + 96` radial). The refined arm has `60,000 x 1,016 = 60,960,000` (`888 + 128`). Add plant **M6**, an FP path that ignores the decoupled settings; it must be caught by G-FP's counts.

**M-F2. Gates with no plant.**
- G-OLD: plant **M5**. `dir_rule`'s catch-all is edited to `(18, 6)`, so level 4 silently becomes level 5. It must be caught by G-OLD's count, which would read `140,356,800` for level 4.
- G-AX5: reuse the census's plant 11 (`X_1` raised by `2e-7`).

**M-F3. Check the rule on a known integrand first (cheap, recommended).**
- `routeR_test.txt` already integrates the boundary peak `1/|l - (pi/3) e_0|^2` with the same point rule: level 3 `6.719985125`, level 4 `6.720000248`.
- The point set carries 35 % of the band integral near those six boundary points.
- Without the self-energy integrand, the test-function run took 8.8 s of wall time for levels 1 to 4 together.

Proposed gate **G-CAL**, run before level 5:
- Integrate the test function at `m = 9, 12, 15, 18`, all with `ng = 6`.
- Aitken from `(9, 12, 15)` must land within its own correction of the `m = 18` value.
- The run also prints `q` for the test function.
- If the m-sequence is not geometric on this integrand, Aitken on the band integral is not trusted, and the result is NOT-PINNED.

The peak converges about 10 times faster in relative terms than the band integral did (`2.3e-6` against `2.2e-5` from level 3 to 4). So G-CAL is a necessary check, not a sufficient one. The stake should say so.

**M-F4. Cost: state it in points; memory is the binding resource.**
- Points: level 5 is `140,356,800`, `1.469` times level 4. FP is `86,880,000` (`0.909`). FP-dir is `107,467,776` at `m = 12`. G-CAL costs test-function evaluations only.
- Memory: `gen_points` holds every `Pt` (`[f64;3]`, `f64`, `u8`, so 40 bytes) and then flattens the per-thread vectors into one. Level 5 holds about 5.6 GB, with a transient peak near 11.2 GB.
- The machine shows 17 GB available now, with the census running. Level 5 is runnable, but only alongside the census through grace-sched with a memory cap, or after the census's stage 2.
- The draft's "about 3,700 s" is a projected duration. The house form is points, as in the census stake. Replace it with the point ratio.

**M-F5. A run against the census.** Level 5 is P at offset 0 on route R's evaluator. It shares no output with the census, and the census's G-Part1 reads only levels 2 and 3. That is fine. State it, so that a reader does not expect the census to cross-check level 5.

**M-F6. The prediction's name.** The prediction is recorded as the research lead's, with the drafter's note. That is fine. Add one line: by `level5.py`, the predicted outcome needs `q` near `0.54`, a slow approach.

## Secondary test, updated after the lead's disclosure

- **B4 is resolved for E1.** E1 is now a reported row, and R1 is marked. PASS.
- **New, blocking: the disclosure already rules out S-ADD SURVIVING.** The draft says "S-ADD and S-PAIR are not decided by the values seen". The disclosed level-1 values include both outside inputs of S-ADD's d9 prediction (`Cc01o0 0.0200962`, `Cc40o0 0.0201405`).
  - `X(0x01) + X(0x14) + X(0x40) - 2X(P)` = `0.0177002`, using banked level 2 for d7 and P.
  - Against d9's `0.0181753`, the residual is **`+4.75e-4`**. The k = 3 bar is `b = 2.64e-4` and `5b = 1.32e-3`.
  - This mixes level 1 with level 2. P's level-1 value (`0.02047`) agrees with its level 2 to the digits shown.
  - S-ADD can therefore no longer SURVIVE. It can read only OPEN or FAILS.
  - The three pair terms at d9 sum to about `4.8e-4`. That is larger than either outer single-step shift (`-3.73e-4` for `0x01`, `-3.29e-4` for `0x40`) and about 50 times R3's estimate.

  **Fix:** record in the disclosure that S-ADD's SURVIVES is excluded at freeze. Withdraw R3, or restate it as FAILS or OPEN, marked as written after the disclosure. Under B1 and B2 above, the measurement of the 34 pair terms is the honest form of this test. Their size is already known to be of order `1e-4`.
- **B1 to B3 and F1 to F10 stand as written.** The draft still carries S-PAIR as a test, R2, R4, the `3.85e-6` and the G-A bar of `1e-12`.

## Sources added in this pass

- The revised draft, all of it.
- `open2/price/level5.py`.
- On `origin/main`:
  - `lorentz3c_formula.rs`: `level`, `dir_rule`, `dyadic`, `gen_points`, `Pt`, `RMIN` and the dropped-core estimate.
  - `lorentz3c_runs/route_r/routeR_L4.txt`, `routeR_test.txt` and `routeR_ladder_check.txt`.
- `free -g` on this machine.

**Off-point values used in this pass:**
- The `q = 1/8`, `|D_FP| = 1.45e-4` case in M-B1, chosen to show the hole.
- The point counts for FP-dir and G-CAL.
- The 40-byte `Pt` size.