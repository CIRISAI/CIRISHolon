# SCAN-8PI-1: the one review before freeze (fresh agent, model opus, 2026-12-14)

Reviewed: `SCAN_EIGHT_PI1_STAKE.md` at `6848f4b1`. Verdict: **FIX-THEN-FREEZE**. No numerical check at the staked point.

BLOCKER
1. No gate convicts a sign error in the offsets: G-HALF runs at zero offsets (subtracting 0.0 changes no bits); P-HALF shows the offsets are wired, not their sign; G-OFF checks the weights, not how they enter the flow. The stake's sign is right (the low side is the MSSM continuation minus delta_i, the exact inverse of `triplet::unify`, `st0.inv[i] + s.offsets[i]`). Fix: G-SIGN at HALF-1's gate point (m_S = 796.62127327235203, tan beta 50, y held at 5.9969999023586040e-1, no re-solve), offsets `offsets_with(m_S, |_,_| e*m_S)` = (5/2, 25/6, 4)/2pi; r_i = [s_i^off(M_Z) - s_i^0(M_Z)] / (-delta_i) in [0.98, 1.02] (one loop gives 1; the largest two-loop term about +0.009; the edge twice that). Plants P-SIGN (offsets added: r = -1) and P-INDEX (offsets rotated one index).

FAULT
2. `solve_yu` and `top_mass` call `flow`, not `flow_off`. Fix: `solve_yu_off`, `top_mass_off` on `flow_off`; G-HALF pins them at zero offsets (the y_U string; add the pole top at HALF-1's point).
3. HALF-1's G-TAU is dropped (solve_yu returns about 1.5 silently if f(1.5) < 0). Fix: carry G-TAU with P-TAU (bracket (0.05, 0.1)).
4. "One change" is not true: tan beta 50 -> 48.9 and m_S -> each survivor's T_SUSY also move. List all three; G-HALF pins only the zero-offset, tan beta 50 path. Optionally print HALF-1's point at 48.9 beside.
5. Where the offsets are subtracted is not stated (before or after the DR-bar to MS-bar c/12pi step; bytes differ). Fix: on the DR-bar side, right after the MSSM integrate and before c/12pi, mirroring `triplet::unify`.
6. Line H can only come out H-NOT-READ or H-OUT (lightest stop 2259 GeV, SPECTRUM1_RESULTS.md line 31, so Q > 1500 at every survivor): it reads nothing. Fix: (a) drop line H and print Eq. (9) at every C survivor beside, labelled outside the formula's stated range; or (b) stake a Higgs instrument valid at multi-TeV stops; if none is on the record, line H is printed only.

NOTE
7. P-CUT convicts only if survivor 0 passes `lhc_ok`; plant on the first survivor that passes (3439, red). G-SURV's 3851 has no plant: truncate the list by one.
8. G-OFF's second half has no plant: a plant taking the logarithm against M_Z in place of m_S.
9. P-ERR in the gate's own terms: survivor 0's m_S set to -1 turns G-ERR red (checked: NaN reaches `integrate`, `bad()` refuses).
10. 1.353e16 against 1.3529e16 fine as written; print N at 1.3529e16 beside.
11. The survivors were built on the engine's own boundary (1/alpha_U = 25.2511 at 1.353e16 against 8 pi = 25.1327): gauginos move about 0.5 %. Say it once.
12. Two gluino conventions: the offsets use `sp.gluino` (TRIPLET-1's); PARTNER_SCALE_NOTE section 5 used M_3(Q). Name the difference.
13. L_w relative to T_SUSY is small by construction but each delta_i is not; the per-coupling counts printed beside show which coupling decides.

Checked and sound: one branch per line, empty cases defined; the bar is HALF-1's `in_bar`; the Higgs band is HIGGS-1's; weights sum to (5/2, 25/6, 4); P-OFF and P-HALF nonzero in their observables; the DR-bar to MS-bar sign; no room to choose the outcome after the read once 1 and 5 are fixed.
