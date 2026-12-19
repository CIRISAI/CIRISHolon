<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-07T23:42:48.313Z
I found four must-fix problems that change outcomes before the run. COMPARE's written prediction (CMP-NEITHER) does not follow from its own error rule, and WORD-COST-1's B3 window is not robust. All the hand arithmetic checks out.

**Disclosure.** My first sanity script for R1 ran at the staked point (δ=h=0.02, a=0.01). I am withholding that value, and the stake's disclosure should record that the reviewer saw it. Everything else below is off-point, or is precision or arithmetic.

**Arithmetic, confirmed.** S_16=23/4 (19/4 without origin), S_p=11/8, 7/8, 7/8 (mean 25/24), S_n mean 17/24, R2=138/25, N2=17/25. The own shares at c=1,2,4 and c=3,5,6 match. The Q table, G6 sums and Result H's 1.049 all check. No word is misassigned. Corners turn 0.16|n| rad per beat (Φ=8|n|).

## Must-fix

1. **COMPARE / WC2 §4: u_2 is about 0.20, not about 0.** The corners converge slowly on the 256/512/1024 ladder: at c=3, p=5, rem is about 1e-3, so bar_F≈1e-2. Propagating as §4 says gives z_2≈+0.7, which reads *consistent* (CMP-CHARGE). In WC2 B2, |5.52−16/3|=0.187 ≤ u_2+0.064, so **B2 fires, not the staked B3.**
   - Replace with: "R2 is read from the exact cum_c(p)/Φ_c once G4 is green; u_2 is the largest |F_c−cum/Φ| measured, not 10·rem."
   - Or keep the rule, restake B2 and CMP-CHARGE, and say so.
2. **WC1 §7 B3 window: "|R − 14/3| ≤ 0.056".** The hand estimate ("classes within about 1 %") is for one read. Under the comb, the rent rises more at faster-turning corners.
   - Off-point: δ=h=0.015 gives R=4.602 (spread 4.2 %); a=0.02 gives 4.566. Both are below 4.611.
   - Replace with: "B3: the free words are exactly states 0 and 1. R, its distance from 14/3 and the paid spread are reported."
3. **WC1 plant (i) and WC2 plant (v) cannot turn G6 red.** Q is computed from the bits of c, so a complemented k table leaves every Q unchanged.
   - Replace with: "G6 counts |n| per state from the carried g table (the axes with g=2 at a size-1 sub-step), not from c."
4. **SPEC WCG2m and WCG2 (HALF16 rho): "within 1e-15 relative".** Summing 4,096 values in a different order (Held's `mode_m` puts m_1 slowest, unlike S1R) differs by up to 5e-15 in my test. A correct kernel would fail.
   - Replace with "within 1e-12 relative". Per-state bit equality already carries the exact check.
5. **SPEC §1: "computed once per state ... never in the beat".** The moving mode needs sin, cos and exp of δ(t), h(t) every beat, and TRIG has no room for per-beat values.
   - Add: "In the moving mode, l1_sincos and $a_exp run in the beat, per state."

## Should-fix

- **SPEC WP4: "the 14 paid b = 1 states"** should read "the 7 paid b = 1 states".
- **SPEC WP1 "nonzero in"** is wrong for mask {0}. Sub-step 0 turns only axis 0, so c=2, 4, 6 are unchanged. Use: "states where g at sub-step p is nonzero".
- **WC1 G1: "WP1 to WP6, WP8 and WP9"** should be "WP1 to WP6, WP8, WP9 and WP10", to match SPEC §11. SPEC (d) should also say "WCG1 to WCG6 and WCG2m".
- **SPEC WCG2: "equals Held's f".** State the index maps. Held's `Small{l:2}` index has axis 0 in bit 2, while `corner_index` has it in bit 0. Held's HALF16 index is m_3 + 16(m_2 + 16 m_1).
- **WC1 §1 against §4.** §1 calls the cost the 7.873 % rent fraction, but §4 uses absolute rent. Off-point, R under fractions is 4.15 against 4.64 under absolute rent. Delete "a held state costs 7.873 % of itself per beat" or say absolute rent is chosen.
- **WC2 §2 origin: "the unit's own definition".** A stronger grounding exists: "the limit k→0 of cum_k(15)/Φ_k, which is 1 from every direction". Also, the origin pair's Q² is the same under F↔1−F. F=1/2 would give R2=5.04.
- **The convention behind 138/25.** The real lever is p_w=15−5|n|, chosen so the group means are the thirds. WC1 uses "5 × colour axis" instead, and COMPARE should state that the two campaigns read different places. The colour mean as a ratio of means gives 5.52; a mean of ratios gives 5.775.
- **COMPARE u_1.** H3's residual is an absolute error in ρ, not a relative error on R, and A-flat does not apply in run S, where every state shares {0,5,10}. Use: "u_1 = R1 × max over paid states of |r_kernel − r_instrument| / r".
- **COMPARE neutron edge "0.01".** It is not derived. Either derive it or report |N−1.0014| alone.
- **WC2 plant (ii).** With the history held still, D(15)≈1e-13 but D(5)≈0.2–0.4, so F reads about −1e12, not 0/0. The plant is still convicted; fix the wording.
- **G6 "integer sixths".** Each Q² is in ninths; say "integer ninths".

## What the run actually measures

- **WC2:** R2 is fixed by HELD-CHARGE-1's proved theorem plus the labels. The new content is G4, the theorem at the corners (not among HELD-CHARGE-1's 108 grid patterns), and the reported b-offset.
- **WC1:** N=1 and the free origin are decided before the run. For a turning state, rent = a(1−ρ)/(1−a), which is close to a/(1−a), so R near 14/3 comes mostly from the pump. The real measurements are the corners' comb ρ_ss and the size of X.

The scripts are in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/word_cost/review/` (`r1.mjs` holds the staked-point run; `r1off.mjs`, `r1frac.mjs`, `p2.mjs`, `u2.mjs` and `ord.mjs` are off-point or precision checks).

