# NU-DOSE-1: the one adversarial review (fresh agent, model opus, 2026-12-14), on the draft at b8a54173

Verdict: **do not freeze.** M1 is settled by kinematics before the run; M3 reads an effect one order higher in h, so the
stake's "opposite signs" inference compares two mechanisms; D is decided by the stake's own arithmetic; one plant convicts
in the wrong gate.

What the reviewer computed: a density-matrix model of lane R's block, read and walk, in the session's scratch space (not
in the repository), off the staked point: L = 6, 12, 18; h = 1/100, 1/200, 1/400; k = (pi/3, +-pi/3, 0) and k1 = +-pi/6;
T = 384, fit from T/8. Its first tries used h = 1/128 and 1/256 (1/256 is the staked h) at those other L and momenta;
everything was rerun at the h values above, and only those are quoted.

1. Blocking. M1 cannot fail: on block (0, ., 0), B = exp(-i k1 sigma_y), dispersion exactly linear at the plane's own speed;
   the with member is read at the same comoving site every frame, F levels near (1 - 1/L)^2, G falls far below f h.
   Off-point (L = 12): Delta_1 = +1.97e-4, +6.46e-5, +1.86e-5 at h = 1/100, 1/200, 1/400 (WITH-STANDS, about h^1.7).
   Fix: M1 a control with forecast WITH-STANDS from the comoving depletion; say before the run how G maps onto the rule.
2. Blocking. M3's sign comes at a different order: first order equal (c equal: nhat flips only its y part, n_y = 0), second
   order cancels; off-point Delta_3 = -5.39e-9, -7.54e-10, -1.06e-10 at h = 1/100, 1/200, 1/400 (about h^2.8, negative),
   stable over L = 6, 12, 18 and windows 192, 384, 768. No symmetry forces it to zero: the antiunitary (k1 -> -k1, complex
   conjugation) with the adjoint gives F_with(plane at +x) = F_against(plane at -x), a relabelling, not a tie.
   Fix: read Delta's leading order from h, h/2, h/4; compare signs across orbits only at a shared order.
3. Should fix. D is decided by arithmetic: one frame of read then walk costs 1 - 2pf + 2pf^2c^2, returns are O(p^2); D does
   not depend on v and D_with = D_against; G-LAW cannot fire unless the extrapolation breaks. Fix: D a control of the
   instrument and the extrapolation; strike "G-LAW and NEITHER are live"; use 2 + sqrt 3 exactly.
4. Should fix. G-FORK's plant (axis 0 for axis 1 at a = (0,1,0)) is convicted by G-REF, not G-FORK. Fix: a plant that shows
   at a = (1,1,1) (q with l + 1, or one stored su2 entry sign-flipped).
5. Should fix. G-FORK does not certify the fork's walk, read and fidelity. Fix: replay a read on the fork at a = (1,1,1)
   byte-equal to the certified kernel; check every function outside sxr_blockm is the certified kernel's.
6. Should fix. G-REF holds only if the host computes q_m as the kernel does: q = (SX_TWO_PI m) / l, then f64.add(k1, q);
   name m = 0 (q = +0.0). Prefer a plant on the fork (a = (1,1,0)).
7. Should fix. G-CPT's 4 eps is chosen: -k1 sits at index 2L - m with q = 4 pi - q_m, rounding up to ulp(2 pi) per angle.
   Fix: derive the tolerance, or compare at an exact -k1 passed as the base; name the index.
8. Should fix. z_G under-derived: a per-frame error up to n eps t moves the slope over 64..512 by about 1.93 times that,
   over F_min for the logarithm. Fix: z_G = 1.93 n eps / F_min, z_R rescaled.
9. Minor. The member table checks out (omega = pi/8, pi/3, pi/2; periods 16, 6, 4; v1 = +-1, +-0.5774, 0; each against
   member is conj(u_with), same band). The block spans 4 pi with B_{m+L} = B_m; the plane at even sigma2 never reads the
   odd half-cell sublattice; the against members sit at m = 2L - 1 and 2L - 2: state these.
10. Minor. Tie "the member the read leaves standing" to the rule by a statement on the record, or stake the mapping.
    No hedge words found.
