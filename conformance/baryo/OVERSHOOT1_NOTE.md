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


## Third form (v2): the walk round the evolve and read square, at the lead's instruction

`V2_PLAN.md` (commit 54c46db) was written before the code and says plainly that v2 is the third form tried, made after seeing the banked curves and two failures, and that only fresh-point stakes could be a clean test. The tick: kappa is per unit z (`lepto.py` l.14), `dz = z H dt`, so one Hubble time is one e-fold of z, ticks on `z_k = exp(k/n)`, an edge at z = 1. The evolve step is diagonal in the (p, perp) basis, so its propagator over a tick is exact and elementary; the read step damps the tau-basis coherence by `exp(-kappa dz)` (damping constant 1) and keeps the populations. The pass rule was fixed in advance: n = 1 symmetric walk, Tr_peak/Tr0 within 5 % on all 15 curves, the monotone curve monotone, kappa_peak within 1.5.

**The n = 1 walk fails all of it.** (`retrodiction_v2.log`; ratio is Tr_peak/Tr0.)

| p | K | banked | banked kappa_peak | n=1 walk | err | n=1 kappa_peak | defect-peak kappa |
|---|---|---|---|---|---|---|---|
| 0.50 | 10 | 2.734 | 1.407 | 2.930 | +7% | 299 | 0.32 |
| 0.50 | 30 | 2.814 | 0.630 | 3.922 | +39% | 473 | 0.30 |
| 0.50 | 100 | 2.939 | 0.415 | 4.330 | +47% | 668 | 0.16 |
| 0.50 | 300 | 3.073 | 0.319 | 5.692 | +85% | 841 | 0.15 |
| 0.50 | 1000 | 3.230 | 0.258 | 7.419 | +130% | 944 | 0.96 |
| 0.30 | 10 | 2.742 | 2.344 | 2.724 | -1% | 266 | 0.33 |
| 0.30 | 30 | 2.848 | 0.835 | 3.856 | +35% | 668 | 0.42 |
| 0.30 | 100 | 2.966 | 0.521 | 4.458 | +50% | 596 | 0.49 |
| 0.30 | 300 | 3.096 | 0.394 | 6.177 | +100% | 944 | 0.85 |
| 0.30 | 1000 | 3.248 | 0.313 | 8.330 | +156% | 1059 | 1.30 |
| 0.15 | 10 | 2.719 | 10000.000 | 2.182 | -20% | 335 | 0.37 |
| 0.15 | 30 | 2.964 | 2.121 | 3.307 | +12% | 422 | 0.55 |
| 0.15 | 100 | 3.065 | 1.030 | 4.122 | +35% | 750 | 0.67 |
| 0.15 | 300 | 3.177 | 0.728 | 6.242 | +96% | 841 | 1.19 |
| 0.15 | 1000 | 3.316 | 0.558 | 8.883 | +168% | 944 | 1.66 |

At n = 1 the walk shows **no overshoot on any curve**: its curve rises to a plateau at large kappa that sits above the banked peak (the large-kappa limit of a walk with 10 ticks is not the flavoured limit, because the washout acts coherently for a whole tick of width up to 8 in z before it is read). The reported kappa_peak is the grid edge of that plateau. Only the K = 10, p = 0.5 and 0.3 and p = 0.15 K = 10 points are near banked. The grid shifted by half a tick moves Tr_peak/Tr0 by up to 26 %, so the n = 1 answer also depends on the phase of the frame.

### The n-ladder (error against n), two curves

Peak is Tr_peak/Tr0 of the symmetric walk; errors are the largest difference from the banked curve over its 61-point kappa grid, relative to Tr0; defect is the largest |Tr_RE - Tr_ER|/Tr0 over kappa.

**p = 0.3, K = 100 (banked peak 2.966)**

| n | ticks | peak | kappa_peak | err (sym) | err (RE) | err (ER) | defect |
|---|---|---|---|---|---|---|---|
| 1 | 10 | 4.458 | 596 | 2.22e+00 | 2.22e+00 | 2.22e+00 | 7.56e-01 |
| 2 | 19 | 4.075 | 1.33e+03 | 1.83e+00 | 1.83e+00 | 1.83e+00 | 3.99e-01 |
| 4 | 36 | 3.088 | 0.725 | 6.71e-01 | 6.71e-01 | 6.71e-01 | 1.97e-01 |
| 8 | 70 | 2.993 | 0.562 | 2.09e-01 | 2.09e-01 | 2.09e-01 | 9.85e-02 |
| 16 | 140 | 2.969 | 0.53 | 8.16e-02 | 8.16e-02 | 8.16e-02 | 4.93e-02 |
| 32 | 280 | 2.963 | 0.522 | 3.96e-02 | 3.96e-02 | 3.96e-02 | 2.47e-02 |
| 64 | 558 | 2.961 | 0.52 | 2.25e-02 | 2.25e-02 | 2.25e-02 | 1.23e-02 |
| 128 | 1115 | 2.961 | 0.519 | 1.47e-02 | 1.47e-02 | 1.47e-02 | 6.17e-03 |

**p = 0.15, K = 1000 (banked peak 3.316)**

| n | ticks | peak | kappa_peak | err (sym) | err (RE) | err (ER) | defect |
|---|---|---|---|---|---|---|---|
| 1 | 10 | 8.883 | 944 | 6.69e+00 | 6.69e+00 | 6.69e+00 | 1.92e+00 |
| 2 | 19 | 7.444 | 2.11e+03 | 5.24e+00 | 5.24e+00 | 5.24e+00 | 6.09e-01 |
| 4 | 36 | 4.477 | 3.35e+03 | 2.26e+00 | 2.26e+00 | 2.26e+00 | 2.47e-01 |
| 8 | 70 | 3.474 | 0.713 | 6.24e-01 | 6.24e-01 | 6.26e-01 | 1.19e-01 |
| 16 | 140 | 3.380 | 0.604 | 2.10e-01 | 1.93e-01 | 2.30e-01 | 5.96e-02 |
| 32 | 280 | 3.351 | 0.574 | 8.89e-02 | 7.78e-02 | 1.01e-01 | 2.98e-02 |
| 64 | 558 | 3.341 | 0.564 | 5.22e-02 | 4.72e-02 | 5.76e-02 | 1.49e-02 |
| 128 | 1115 | 3.338 | 0.56 | 4.43e-02 | 4.40e-02 | 4.58e-02 | 7.46e-03 |

The walk converges to the model's solution as n grows, but only at FIRST order (the error halves per doubling from n = 16, for the symmetric order too), and the peak first appears between n = 4 and n = 8. The one-sided walks and the symmetric walk have the same error: the error is dominated by the large-kappa end, not by the order of the two steps.

### The predictions of the framing

- (i) the defect between the one-sided walks peaks within a factor 2 of kappa_peak on **3 of 14** curves (ratios 0.14 to 4.15). Not borne out. The defect is large (up to 1.9 Tr0) at n = 1 and falls as 1/n; it does not mark the peak.
- (ii) Tr_peak/Tr0 independent of p within 5 %: the n = 1 walk's spread at fixed K is 29/17/8/9/18% (K = 10, 30, 100, 300, 1000). Not borne out. **The banked regularity itself holds**: spread 0.8/5.2/4.2/3.3/2.6%, and note that its K = 30 spread is 5.2 %, so the 5 % threshold written in the plan would not have passed the banked data at K = 30.

### What frame, if any, closes (a finding, not a pass)

Run on the banked curves only. **One frame per unit of integrated washout** (a tick ends each time the washout has e-folded the asymmetry once, `frames_washout.log`) closes all three parts of the rule: Tr_peak/Tr0 within 3.2 %% (worst, p = 0.3, K = 10), the monotone curve predicted monotone, kappa_peak within a factor 1.00-1.47 on the other 14. Uniform ticks of one unit of z do not (error up to 11.7 %, kappa up to 17.7x). The caveats are heavy and this is not a prediction: that frame uses 12, 36, 118, 354 and 1179 ticks at K = 10, 30, 100, 300, 1000, so at large K it is the converged integrator of the ladder above, and the discriminating cases are K = 10 and 30 (12 and 36 ticks, within 3.2 % and 1.9 %); it was found after the run, among three frames tried; and its p-spread at fixed K (4.7, 6.2, 7.5, 5.8, 3.6 %) does not meet the 5 % of prediction (ii) either. What it does say: the frame rate that matters to this model's peak is the washout clock, not the Hubble clock. The universe's own expansion tick (one frame per e-fold of z) is too coarse by a wide margin: it needs 4 to 8 frames per e-fold (on the two curves laddered) before an interior peak appears at all.

### Status

No fourth form. No fresh points were chosen, no draft prereg written, and no staked point was integrated. The result of the third form: the walk at the universe's frame rate does not reproduce the overshoot, and the regularity found in the banked data (Tr_peak/Tr0 nearly independent of p) is a banked fact, not a prediction of any form tried here.
