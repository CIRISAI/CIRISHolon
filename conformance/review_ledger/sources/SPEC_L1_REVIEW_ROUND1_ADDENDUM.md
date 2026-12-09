<!-- Recovered 2026-12-09 from the transcript of subagent ar-l1-745eb290febe3e56 (session 4066a70d): its message of 2026-12-03T15:12:13Z, the addendum to round 1 (the exact formulas). Text verbatim. -->
Both exact formulas are right, the slope is right, and the bar is consistent. I re-read SPEC_L1.md at commit 35b166f2 (the file's mode 2/3 text and the LG7 and test-function scripts).

**The formulas.** My own quadrature of the Bessel integrals matches a brute tensor rule (graded 6-point Gauss panels on the quarter period, 8-fold symmetry) to about 1e-13. The values are:

| m | I_1 | I_2 |
|---|---|---|
| 0.2 | 0.8783915161335 | 1.0558987130376 |
| 0.05 | 0.97864655342 | 1.64208434922 |

The factor 2/√π is Γ(3/2)⁻¹, and the average of e^{-t sin²l} over a period is e^{-t/2}I_0(t/2). Both are correct.

**The slope.** The coefficient is (4/π²) ln(1/m), because each of the 8 peaks contributes 4π ln(1/m)/(2π)³. Over k=5..9 the exact I_2 gives 0.405309 per ln(1/m), against 4/π² = 0.405285. That is a gap of 2.4e-5, which is a finite-m correction. If the gate reports the slope against the exact one, it should say the two agree to about 1e-4.

**The bar.** A box tolerance of 1e-8·(2π)³/(192·nslab) bounds the error of the divided sum at 1e-8, so a 1e-6 bar leaves a factor of 100. I ran the integrator at m=0.2 with the same rmin, nslab, maxd and tolerance, using my section 3 port on the sin² test functions:

| function | mind | error | boxes | capped |
|---|---|---|---|---|
| I_1 | 1 | -5.7e-13 | 536,064 | 0 |
| I_1 | 3 | -2.9e-13 | 2,649,600 | 0 |
| I_2 | 1 | +2.7e-12 | 658,944 | 0 |

The I_2 run at mind=3 hit my 590 s limit and was killed, so there is no number for it. I did not run m=0.05 through the integrator. The dropped region s < 1e-8 m contributes about 1e-24.

**Two points on the new text.**
- **Image count.** "`images` is not read" is correct, since the function is 2π-periodic.
- **Capped nodes.** With `mind = 1` and a tolerance of 1e-8, no capped node appears, so LG7 does not exercise `capped` or `maxd` either. Finding 3's second grid (`1e-13, 1, 3`) is still needed for that.

The blocking count stays at 5, and the findings, replacement text and verdict from my earlier report still stand. I made no change to REPORT.md (/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/reviewl1/REPORT.md); this is the addendum. The LG7 scratch scripts are lg7.py and lg7b.py in the same directory.
