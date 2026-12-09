<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-07T10:00:41.485Z
**Review of the RANK-JOIN-1 draft (campaign 130)**

**Not ready to freeze.** The numbers are right, but two branch rows state outcomes the run cannot support, R7 compares values at two different tan beta points, and r_x is not yet pinned down to one value.

**Arithmetic.** I reproduced every listed number in Node: 104.574, 0.5827, 0.7449, 205.050, 172.426, 243.847, 1.1785, 1.961, 3.845, 14.78, 2.492e5, 0.322, 2.0252 and 4.0503, 1.39796e16, 6.903e15, 1.2459e5, 139.4, 119.5, 105.9, 116.4, 1.649, 225.9, 0.822 and 143, 1.3512 and 1.3513e16, 4.8811e15, and 3.37e4 with its shortfall of 3.70. The off-point check at m_D = 150 GeV agrees: (2.864/K)² = 3.492, the same as JOIN-INPUTS-1's scaling. Every line reference checks.

**MUST-FIX**
1. **NO-ROOT and MISS-HIGH rows (lines 138, 140): "≥ 1.649" is wrong under R2.** 1.649 holds T* at 1.8767e16, and R2 lets T* move with K. Replace it with the printed factor (2.0252 · m* · T*(2.0252))^½ / 104.574. In the NO-ROOT row, drop the factor entirely.
2. **R7 (line 90) compares across tan beta.** At tan beta 55 the join's own r is 0.80162, so its band is [138.4, 195.8] GeV, and the drafter's 143 GeV falls inside it. Remove "expected short", and state that R2's read holds at tan beta 50 only. Line 101's "the one live route is R2" is then false.
3. **R6 is closed only by the drafter's own "<~1 %" estimate**, yet the MISS-HIGH row cites "R3 to R6". Mark R6 owed (the running printed by amendment), or cite only R3 to R5.
4. **r_x is not fully defined.**
   - Say which root T*(K) is: the largest, as FRAME-JOIN-1 R3 rules.
   - Use one m*: 0.78226 and the engine's 0.78219 both appear.
   - State whether sin⁴β enters. With it, the lower edge is 2.0243, not 2.0252.
   - Credit JOIN-INPUTS-1 paper result 6. r_x = sin⁴β (m1/m̃)² is that identity, so r_x is K_x restated. The new measurement is K_x.
5. **The "HIT for K" wording (line 152).** K staked nothing here, and this stake expects MISS-HIGH. JOIN-HOLDS would mean the stake's prediction missed while K's coupling keeps the join. Word it that way.

**SHOULD-FIX**
- **Item 2, the factor 3.4.** MASSES1 line 36 defines it as 2.2404/0.667 = 3.359 (= (1.101/0.601)² = (174/104.574)²/0.824). It is taken at M* = 1.35e16 GeV with R_kappa. So the first reader has the number right and the drafter has the setting right. KEYSTONE line 364's "that is MASSES1's 3.4" is loose. Against the 205.1 GeV join the comparison is 3.845; against the band edge it is 2.72. Add one line saying this, because the draft never mentions 3.4.
- **Item 3, the two heavy masses.** This is an identity, not a coincidence: r = K_join/(n* N_meas) with T* = M_Pl/√(h n*) gives r = (T*/T_need)² exactly, because 0.34549 = √(3/8π). From the rounded inputs it gives 1.9285; it reproduces 1.92861 only with 1.87674/1.35139. Print those.
- **R5:** "174.00" is 173.91 at 1.35e16 exactly.
- **Gate G-MONO** checks monotonicity at five points, which does not prove it. Also print n_max(2.0252), the walk's upper bound on n*, at no extra cost. If it is below 1.2459e5, MISS-HIGH holds at that point without the root.
- **JOIN-HOLDS fires before NO-ROW** when crossings fall both inside and outside the band. Say this is intended, or reorder.
- **K_x at tan beta 48.93** (MASSES1's own value from the top mass, quoted in OBJECT.md) should be printed beside the read.

**Item 7.** Nothing is wrongly called an input or setting. Item 8: the estimates stay out of every branch condition, except through R6 (MUST-FIX 3).

**Item 6.** The threshold n* ≥ 1.2459e5 is derived correctly. One root at K = 2.0252 is decisive only if T*(K) is monotone in K.

My Node checks are in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/rj1_review.mjs`.

**Verdict:** ready to freeze once MUST-FIX 1 to 5 are applied.

