# NU-PASS-1: the one adversarial review (fresh agent, model opus, 2026-12-14), on the draft at fff9cef9

Verdict: **do not freeze.** Two gates fail by construction, one control fails by construction, and both staked lines are
forced by kinematics without the stake saying so.

What the reviewer computed, off the staked point: a scalar band model of block (pi/4, 0), omega(k) = acos(cos(pi/4) cos k),
the stake's 13-momentum packet, centre L/2, density on whole cells; L = 40 at k = +-0.3 pi, L = 48 at k = +-7 pi/24, L = 24 at
k = pi/4 (scratch, outside the repository).

1. Blocking. G-ONE-PASS fails on the third with member: speed spread about 0.088, width 1.8 to about 7 cells by frame 75,
   tails wrap; peak over end value 24, 42, 16 (L = 40, 48, 24), under the chosen 100. Fix: the host's exact free plane
   weight, the kernel's gated against it; one crossing as a rule taken from the free evolution.
2. Blocking. The plant (window 2 T1) ends at relative travel 2L, a tail; the second crossing is at 3L/2, mid-window, unread.
   Fix: the rule of finding 1 reads every frame; plant the window at 1.5 T1 (or past it).
3. Blocking. G-SPEED compares the centre speed with v1; a packet moves at its weighted mean band speed (curvature of v(k)
   about -0.03 per grid step squared). At L = 24 a correct packet is off v1 by 0.051 (gate fails) and the m*+1 plant by
   0.038 (not convicted). Fix: the host's mean speed from the 13 weights; a derived bar.
4. Blocking. C1 fails by construction: block (0,0) is exactly linear, omega = |k1|, eigenvector fixed; the with packet stays
   16 cells from a plane at its own speed, plane weight about 1e-16, Q_with about 0. Fix: start it under the plane
   (x0 = 0), exempt from G-ONE-PASS, or drop C1.
5. Should fix. PD checks the instrument: Q (1 - v) = 2p (read weight) to about 1% (model 1.004, 1.000, 1.012); G-LAW is
   TABLE_ROWS1 section 2 read back; the band [2.89, 4.54] fails only if the instrument is broken, and uses +-2 steps while
   about 16% of the weight lies beyond. Fix: say so; the host's exact first-order forecast and an O(p^2) bar.
6. Should fix. P3 is forced by dwell: first-order takes about 0.59 (with) and 0.16 (against) at 2p = 1/2; saturation does not
   plausibly reverse 3.7. NU-DOSE-1 amendment 4's DOSE-AGAINST was a rate per unit time. Fix (the lead's choice): say P3
   reads dwell, or stake the dwell-normalised take Q_with g_with - Q_against g_against.
7. Should fix. Q counts K1 outcomes, not weight taken; the flipped part stays at the plane, spreads over both bands, and is
   read again; at strong read Q double counts. Fix: also print the weight left in the freely evolved packet, and name
   which one the reading uses.
8. Should fix. band() fixes the eigenvector phase by a branch on nhat_z; a switch across the 13 momenta scrambles the packet
   and shifts the centre. Fix: one branch over all 13, gated; measure x0 from rho_0.
9. Should fix. G-TRACE's bar is n^2 eps t under the stake's own model, not n eps t; the half-trace plant is trivial.
   Fix: n^2 eps t; a plant at bar scale.
10. Should fix. No instrument section (kernel tier, fork sha256, host stage, scheduler command, rho read-back). Add one.
11. Minor. z_Q is derived (conservative by 2); the TIE band about 2e-8 against differences near 0.4 is dead in practice:
    say so.
12. Minor. No bias between the members from the half-cells: each puts 1/2 on each sublattice; say Q carries 1/2 for both.
13. Minor. No kill clauses; PD's band edges not stated inclusive or exclusive.
No hedge words; the claims match the record.
