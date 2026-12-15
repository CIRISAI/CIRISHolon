# PARTNER-READ-1, amendment 1 (committed alone, before any referee, kernel text or host)

Stake `PARTNER_READ1_STAKE.md` (frozen `c1b25b6a`); tier contract `engine/kernel/SPEC_PARTNER_LOOP.md` (`b145bed8`).

**What is already known when this is written.** `lean/CIRISHolon/PartnerLoop.lean` (`68ab7a5f`, zero errors, plant
refused): in LORENTZ2's frame-frequency rule the particle and hole terms of every pair have equal weights
(`weights_equal`) and sum with the contact to zero (`partner_loop_zero`), so the integrand is zero pointwise at every
strength of the read. No number of the tier has been computed.

## Items

1. **G-CONV and P-CONV read the loop part alone.** With the total zero pointwise, a depth cap cannot move the total, so
   P-CONV could not convict G-CONV. G-CONV reads the loop part's integral (nonzero) at the four tolerances: it changes
   monotonically in magnitude and its last step is under `1e-6`. P-CONV (depth capped at 4) is nonzero in that
   observable. Line D still reads the total `delta(1)`, and its bar `b` is still three times the change of the total
   between the two finest tolerances, at least `1e-6`.
2. **G-CARRIER restated on the record's number.** `COMPOUND_KEEP_CHECK.txt` (branch `hand1/h5-electron`, line 15 and the
   `(pi/3)e_0` column) records the compounded leak `K_b = 0.7589` at `(pi/3) e_0`, `lambda = 1`, and `0.7346` at
   `lambda = 0.9457`. G-CARRIER reads the tier's `K_b` there against those, within `1e-4`. P-READ (`K_b` replaced by
   `lambda sum_s p_s`, the first order) moves it to `1.1667` at `lambda = 1`.
3. **The normalisation.** The contract wrote the pair's weight as `-coupling2 Z(l) / (2 sin Phi)`. The partner's
   self-energy has two fermion lines inside, each normalised by the walk itself (LORENTZ2: the electron has `Z = 1`), so
   the factor is `-coupling2 Z(l)`; the `1 / (2 sin omega)` of LORENTZ2's electron loop belongs to its internal scalar.
   The factor multiplies a pointwise zero and moves no line.
4. **G-BIT's points.** The kernel and the referee are compared on raw f64 hex of the integrand's four parts (loop re,
   loop im, contact re, contact im) at the 64 Gauss-Legendre nodes of the root box and at the 1000 random points of
   G-NODE (a fixed xorshift seed, `0x9E3779B97F4A7C15`), at `lambda = 0` and `1`, and on the four quadrature totals.
5. **G-NODE's pointwise bar** reads `abs(re(loop + contact)) <= 1e-13 max(1, 1 / sin Phi)` and the same for the
   imaginary part.
