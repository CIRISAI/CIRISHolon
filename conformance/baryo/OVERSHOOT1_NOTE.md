# OVERSHOOT-1 note: T5's mechanism sentence gets the direction, not the size

*Finished result, not a preregistration. No fresh points were chosen and no staked point was integrated.*

## What was tried

T5 killed its own monotone stake (A4) and wrote that the overshoot of the flavoured value at
intermediate kappa follows from the slow washout rate of the Zeno-protected store staying below
the flavoured slow rate. The idea of OVERSHOOT-1 was to turn that sentence into a forward,
parameter-free predictor and test it blind. Two forms were tried, and no more:

- **v0** (`predict.py`): adiabatic eigenmode quadrature of the 3x3 generator,
  `Gamma = W diag(1,0,1/2) + kappa r r^T`, source `g = D (N_N - N_eq)`, read-out of the mode amplitudes.
- **v1** (`predict_v1.py`, plan `V1_PLAN.md` committed before the code): the same, with the state frozen and
  read in the tau basis once the adiabaticity parameter of the slow mode exceeds 1 after the washout
  maximum. v1 is a second form made after seeing v0's residuals (a forking path). Its pass rule was
  fixed before it ran: all 14 overshooting curves within 20 % in (ratio minus one), the monotone curve
  monotone, continuity across p = 1/2, no fitted parameter.

Neither has a fitted parameter. Neither integrates the flavour block: the limits `Tr0`, `Tinf` are
quadratures and agree with T5's banked values to 5 digits.

## Retrodiction on T5's fifteen curves (ratio = Tr_peak / Tr_flavoured)

Banked values are the parabolic refinement of T5's grid maxima (they differ from the grid maxima by
at most 0.5 % in ratio). Residual is in (ratio minus one), predicted over banked.

| p | K | banked ratio | banked kappa_peak | v0 ratio (resid) | v1 ratio (resid) | v1 kappa_peak |
|---|---|---|---|---|---|---|
| 0.50 | 10 | 1.0867 | 1.407 | 1.0483 (-44%) | 1.0483 (-44%) | 1.965 |
| 0.50 | 30 | 1.2272 | 0.630 | 1.1359 (-40%) | 1.1359 (-40%) | 0.626 |
| 0.50 | 100 | 1.3282 | 0.415 | 1.2345 (-29%) | 1.2345 (-29%) | 0.391 |
| 0.50 | 300 | 1.4138 | 0.319 | 1.3315 (-20%) | 1.3316 (-20%) | 0.299 |
| 0.50 | 1000 | 1.5054 | 0.258 | 1.4412 (-13%) | 1.4525 (-10%) | 0.157 |
| 0.30 | 10 | 1.0391 | 2.344 | 1.0313 (-20%) | 1.0314 (-20%) | 3.699 |
| 0.30 | 30 | 1.2018 | 0.835 | 1.0871 (-57%) | 1.0872 (-57%) | 1.328 |
| 0.30 | 100 | 1.3145 | 0.521 | 1.1147 (-64%) | 1.2147 (-32%) | 0.368 |
| 0.30 | 300 | 1.4035 | 0.394 | 1.1562 (-61%) | 1.3327 (-18%) | 0.321 |
| 0.30 | 1000 | 1.4964 | 0.313 | 1.2122 (-57%) | 1.4415 (-11%) | 0.274 |
| 0.15 | 10 | 1.0000 | 10000.000 | 1.0003 (n/a) | 1.0000 (n/a) | 10000.000 |
| 0.15 | 30 | 1.1079 | 2.121 | 1.1008 (-7%) | 1.1009 (-7%) | 2.469 |
| 0.15 | 100 | 1.2753 | 1.030 | 1.2283 (-17%) | 1.2284 (-17%) | 1.187 |
| 0.15 | 300 | 1.3762 | 0.728 | 1.2954 (-21%) | 1.2954 (-21%) | 0.834 |
| 0.15 | 1000 | 1.4744 | 0.558 | 1.3611 (-24%) | 1.3612 (-24%) | 0.637 |

## Result

**v1 fails its own rule, and so does v0.** 6 of 14 overshooting curves miss by more than 20 % under
v1 (worst -57 %, p = 0.3, K = 30; 9 of 14 under v0, worst -64 %). Every miss is an under-prediction.
The continuity check passes under v1 (K = 1000, ratio minus one at p = 0.4999 and p = 0.5 differ by
4.6 %; under v0 the ratio jumps from 1.02 to 1.44) and the eps check passes (no change). v1 equals v0
at p = 0.5 and p = 0.15, where the sudden step never triggered; it changes only the p = 0.3 curves.
There is no v2.

## What the mechanism sentence does and does not give

It gets, from a predictor with no fitted parameter:

- the **sign**: overshoot on all 14 curves where T5 found one;
- the **K trend**: the overshoot grows with K, and the peak moves to smaller kappa as K grows;
- the **monotone curve** (p = 0.15, K = 10): predicted monotone, peak ratio 1.0000;
- the **peak position** to within a factor of 0.61 to 1.59 of the banked position (the banked position is
  itself read off a grid 7.6 points per decade and refined by a parabola);
- the **order** of the size: 1.03 to 1.45 against banked 1.04 to 1.50.

It does not give the **size** to better than a factor that grows to about two in the overshoot itself
(ratio minus one), always on the low side. So the sentence names the direction of the effect and
where it sits; the amount needs the dynamics of the passage through W of order kappa, which a
quadrature of the instantaneous eigenvalues does not carry. A test of the size would need either the
full propagator (which is the model integrated) or a derivation that has not been found here.

## What this licenses

Nothing about leptogenesis in nature. T5's own caveat stands: the overshoot's size "holds in a
pure-reader two-flavour toy" that omits thermal-mass oscillations, spectators and the third
flavour, and a more complete published calculation shows only about a 4 % bump. The derived
property here would have been a property of this toy only; the toy's overshoot is not predicted by
the mechanism sentence at the size it has.

## Files

`conformance/baryo/overshoot1/`: `predict.py`, `retrodiction.json`, `retrodiction.log`,
`pscan_K1000.json` (v0); `V1_PLAN.md`, `predict_v1.py`, `retrodiction_v1.json`, `retrodiction_v1.log` (v1).
