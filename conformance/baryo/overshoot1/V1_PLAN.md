# OVERSHOOT-1, predictor v1: the plan, written before any v1 code

## Status, said plainly

v0 (`predict.py`, commit a4fb61d: adiabatic eigenmode quadrature, no fitted parameter) was run on T5's
fifteen banked curves and FAILED: 9 of 14 overshooting curves miss by more than 20 % in
(ratio minus one), worst 63.5 % (p = 0.3, K = 100), and its end read-out jumps at p = 1/2
(`pscan_K1000.json`: 1.02 at p = 0.4999, 1.44 at p = 0.5, banked flat near 1.5). **v1 is a second
attempt made after seeing the banked curves and v0's residuals. That is a forking path.** Only
stakes on fresh points, typed before any run, can be a clean test of it. There will be no v2.

## Diagnosis that motivates v1

The adiabatic read-out assigns trace `t.v_i` to the late flavoured modes. For p != 1/2 the
doublet (rates pW, (1-p)W) is split by W|2p-1|, which is smaller than the rotation rate of its
eigenvectors while W falls through order kappa. The adiabatic theorem does not hold there, and
following the modes through it does not conserve the trace (it loses up to 1/sqrt(2) of it). The
trace is conserved by the reading term, so the right late-time statement is on the STATE, not on
the mode amplitudes.

## v1: sudden approximation at the end of the adiabatic era (option (a))

Same generator as v0 (`lepto.py` l.7-14, 50-75): Gamma(z) = W D + kappa r r^T, three real
eigenpairs (lambda_i, v_i), Hellmann-Feynman coupling v_j.dv_0/dz = W' (v_j^T D v_0)/(lambda_0 - lambda_j),
D = diag(1, 0, 1/2).

1. Adiabatic parameter of the slow mode: alpha(z) = max_{j != 0} |W'(z)| |v_j^T D v_0| / (lambda_j - lambda_0)^2.
2. z_m = argmax W (W rises, then falls as z^{5/2} e^{-z}). z* = the first z > z_m with alpha(z) > 1;
   if there is none, z* = the first z with W(z) <= eps*kappa, eps = 1e-3.
   **The constant 1** is the textbook boundary between adiabatic and sudden (rotation rate of the
   eigenvector equal to the gap); it is not tuned, and no other value will be run on the table. eps is a
   numerical stopping point where W/kappa is negligible (state is in the tau-diagonal subspace to
   O(eps)); the result must not move by more than 1 % in (ratio minus one) between eps = 1e-3 and
   1e-4, which is checked and reported, not tuned.
3. Before z*: adiabatic, all three modes, as v0: c_i(z*) = Int_{Z0}^{z*} g (v_i(z).e_A) exp(-Int_z^{z*} lambda_i) dz,
   state y(z*) = sum_i c_i v_i(z*) (signs continuous in z).
4. At z*: freeze the STATE; read it in the tau basis, a = C^2 A + S^2 B - sqrt2 C S xt, b = S^2 A + C^2 B + sqrt2 C S xt
   (A, B, xt the p-basis components). This is basis-independent in the degenerate doublet (no mode
   labels are used after z*), and is continuous across p = 1/2.
5. After z*: flavoured evolution, the coherence dumped by kappa (dropped, with its small feed
   W C S c into a, b; stated as an error source):
   Tr = a e^{-p Omega*} + b e^{-(1-p) Omega*} + Int_{z*}^{Z1} g [p e^{-p Omega(z)} + (1-p) e^{-(1-p) Omega(z)}] dz,
   Omega(z) = Int_z^{Z1} W.
Fixed from v0 and unchanged: the source g, the quadrature grid, the kappa grid (20 per decade,
1e-2 to 1e4), the parabolic peak refinement, the banked reference (banked curves, parabolic
refinement on its 61-point grid).

Why (a) and not (b): a first-order correction in v_i.dv_j/dz is not small where the total rotation
of the doublet is up to 45 degrees, and it does not conserve the norm; (a) is exact for a rotation
that is fast against the gap.

## The pass rule, fixed now

v1 PASSES retrodiction only if ALL of:
- each of the 14 overshooting banked curves has |(R_pred - 1)/(R_ref - 1) - 1| <= 0.20, R = peak ratio
  Tr_peak/Tr_flavoured, R_ref the banked parabolic-refined peak (as in `retrodiction.json`);
- the monotone banked curve (K = 10, p = 0.15) has predicted R_peak - 1 < 0.005 (called monotone);
- continuity: at K = 1000, (R - 1) at p = 0.4999 and p = 0.5 differ by <= 5 %;
- the eps check above (<= 1 % in R - 1 on the p = 0.3, K = 100 curve);
- no fitted parameter: nothing in v1 is tuned on the table.
Any failure = v1 fails; STOP; write `conformance/baryo/OVERSHOOT1_NOTE.md` with both tables.

## Expected failure modes (written before running)

Weak washout (pK of order 1: p = 0.15, K = 10-30) where the early era is not adiabatic either;
the dropped coherence feed after z*; the slaving of the third mode. The blinding rule is unchanged:
no flavour-block integration at any staked point or bracketing grid.
