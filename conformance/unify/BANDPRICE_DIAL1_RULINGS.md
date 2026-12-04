# BANDPRICE-DIAL-1: rulings on the instrument's readings (2026-12-04, before any staked arm)

Committed alone, before the instrument's code. The first level-2 gate run (`scratchpad` record, to be filed with the
results) was not green for four instrument reasons, all fixed before any arm: G-LOC's ball reached a radius where the
photon's weight underflows, so its bar was not a number and the gate compared nothing; GW-WARD's test points sat on the
flat edges of the ramp; G0's file path was wrong; the contact term for a nonlinear angle was not written. The stake is
unedited.

1. **`g`.** The stake's `g = A - B_j` is route R's `g`, the ladder's `b - a`.
2. **G-LOC's core.** Shells start at `max(0.05 mu, 1e-7)` with an analytic core tail, accurate to `O((r0/mu)^2)`.
   A bar or reading that is not a number, or zero readings compared, fails the gate.
3. **S2's sign.** The step is `X(rho small) - X(rho large)`.
4. **`J = 1 / (1 + eps)`.**
5. **`nu_0`** is the undriven shell's noise.
6. **The contact term for a nonlinear angle** is the Peierls second mixed difference with difference-quotient
   vertices, normalised by the unit photon direction. It equals arm H's contact term to `1e-10` where the angle is
   linear, and the second-order Ward gate GW-WARD2 passes with it (`7.0e-16` against `1e-12`) and fails with the legacy
   vertex. Normalising by the photon momentum instead would change legs U and E at first order in `eps` and leave L and
   A unchanged; legs U and E are reported under this reading and named as such.
7. **`e_R = 4.4e-5`** is no longer provisional: it is the level-2 resolution error of the band price, `0.0205138`
   (level 4) minus `0.0204696` (level 2) `= 4.42e-5`.
