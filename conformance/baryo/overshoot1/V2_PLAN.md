# OVERSHOOT-1, predictor v2: the plan, written before any v2 code

## Status, said plainly

This is the **THIRD form tried**. v0 (adiabatic, a4fb61d) and v1 (sudden step, 4020490) both failed
their retrodiction on T5's banked curves (`OVERSHOOT1_NOTE.md`); the lead had said no third try and
then **reopened it by instruction**, with a new framing. v2 is therefore made after seeing the banked
curves and both failures (a forking path), at the lead's instruction. **Only stakes on fresh points,
typed before any run, can be a clean test of it.** There will be no fourth form.

## The framing (the lead's words)

"Fermions and baryons are both waves and particles as they walk the commuting square at the
universe's frame rate." The square (`water_observatory/FLUID_ELEMENT_RESPONSE.md` section 2) is
coarsen-then-step against step-then-coarsen; where the orders differ the difference is the closure
defect. Here: EVOLVE (source and washout act on the coherent state) and READ (dephasing damps the
flavour coherence) are the two steps, and they do not commute. kappa -> 0 is the wave limit (Tr0),
kappa -> infinity the particle limit (Tr_inf). v0 and v1 sat at one corner, with reading and evolving
merged into one rate and the eigenmodes followed; v2 walks the square tick by tick.

## Derivations

**The tick.** `lepto.py` l.14: kappa = Im Lambda_tau/(H z), constant in z, so the coherence rate per
unit z is kappa; `dz = z H dt` (z = M/T, T proportional to 1/a in radiation domination, g* constant),
so **one Hubble time is Delta ln z = 1, an e-fold, Delta z = z (e - 1) from z to e z.** n frames per
Hubble time = ticks on the geometric grid z_k = exp(k/n). Anchor, fixed now: z = 1 (T = M1) is a tick
edge; the first tick starts at Z0 = 0.01, the last ends at 60. (The phase of the grid is a convention;
the phase sensitivity at n = 1 is reported as a diagnostic, not tuned.)

**Split of the generator.** The flavour block y = (A, B, X) = (N_pp, N_qq, N_pq) in the (p, perp)
basis, Delta-eps = 0 (E = eps1 P). dy/dz = g e_A - G y, G = A(z) + kappa R.
- EVOLVE part: source g e_A (g = D (N_N - N_eq), `lepto.py` l.57, 67) and washout
  (W/2){P, N} = rates (W, W/2, 0) on (A, X, B) (`lepto.py` l.68). In this basis it is diagonal, so its exact
  propagator over a tick [z_k, z_{k+1}] is elementary: with Om_k = Int W over the tick,
  A -> A e^{-Om_k} + S_k, X -> X e^{-Om_k/2}, B -> B, where S_k = Int g(z') exp(-Int_{z'}^{z_{k+1}} W) dz'
  (a one-dimensional quadrature of known functions).
- READ part: dephasing -kappa offdiag_tau(N) (`lepto.py` l.71). With the tau-basis coherence
  c = (s2/2)(A - B) + c2 X (s2 = 2 sqrt(p(1-p)), c2 = 2p - 1), it damps c at rate kappa and leaves the
  tau-basis populations alone: its exponential over h = Delta z is
  (A, B, X) -> (A, B, X) + (e^{-kappa h} - 1) c (s2, -s2, c2), exact, and trace-preserving.
  So the damping constant is c = 1: the coherence falls as e^{-kappa Delta z}.

**The walks** (over ticks k = 0 ... M - 1, y_0 = 0): symmetric (Strang) R_{h/2} E_k R_{h/2};
read-then-evolve E_k R_h; evolve-then-read R_h E_k. Tr = A + B at the end. The **defect** is
Delta(kappa) = |Tr_RE - Tr_ER| / Tr0, the difference between the two one-sided walks.

**The predictor under test = the symmetric walk at n = 1** (one frame per Hubble time, nothing to
tune). At fresh points ONLY the n = 1 walk will be evaluated; the n-ladder (n = 2 ... 128), which
converges to the model's own solution as a splitting integrator, will be run on T5's banked curves
only (a retrodiction). The alternative frames (uniform Delta z = 1; one tick per unit of Int W) are
run on the banked curves only, as a finding about what the frame is, never as a pass.

## The pass rule, fixed now (the lead's)

**PASS** only if ALL of, for the n = 1 symmetric walk on T5's 15 banked curves:
1. Tr_peak/Tr0 within 5 % of banked on all 15 (banked: refined parabola of T5's grid maximum,
   from `arms.json`; Tr_peak = maximum over kappa in [1e-2, 1e4], 20 points per decade, parabolic
   refinement in ln kappa; for the monotone curve it is the value at kappa = 1e4);
2. the one monotone curve (p = 0.15, K = 10) predicted monotone (the grid maximum within 1e-3 relative
   of the value at kappa = 1e4);
3. kappa_peak within a factor 1.5 of banked on the 14 others.
No fitted parameter anywhere. If n = 1 fails and another fixed frame closes, that is NOT a pass: the
finding is reported (which frame, by how much) and I stop.

**Predictions of the framing, stated now, not part of the pass rule:** (i) at n = 1 the defect
Delta(kappa) peaks within a factor 2 of kappa_peak (banked); (ii) Tr_peak/Tr0 from the n = 1 walk
is independent of p to within 5 % (max minus min over mean) at fixed K in {10, 30, 100, 300, 1000}
(the banked values themselves are 2.72-2.74, 2.80-2.96, 2.94-3.06, 3.07-3.18, 3.22-3.32).
Everything is also reported against Tr_inf.

## After the run

PASS: fresh-point stakes under the original brief (six or more points off T5's lattice and off the
test suites' points, a predicted-monotone point, one beyond K = 1000; plants: reading switched off
gives Tr0 exactly, washout switched off gives no kappa dependence at all), bands from the v2
residuals, `OVERSHOOT1_PREREG_DRAFT.md`. FAIL: a section appended to `OVERSHOOT1_NOTE.md` with the
n-ladder and what frame, if any, closes. The blinding rule is unchanged: no integration of the
flavour block at a staked point or a bracketing grid.
