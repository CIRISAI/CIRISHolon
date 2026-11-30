# VACUUM-GAP-1 plants at x = 49: specification, typed BEFORE the scheduled re-runs

x = 49 is outside the reserve (1.5 <= x <= 25). Sizes N = 98, 120, 140 (k = N/sqrt(x) = 14, 17.1, 20), chi = 32, alpha = 0, the
box-law fit M_inf + c/N^2 on the three sizes. These sizes are below the campaign's k = 20, 28, 36 (three sizes to k = 36 do not
fit in 600 s at x = 49: N = 98 took 133 s at chi = 32 and the cost grows faster than N); every plant compares chains
run at the SAME sizes, so a common finite-size bias cancels in the differences P1 and P2 test.
DISCLOSURE: before typing these tolerances I had read the predecessor's x = 49 readings in plants.log (mu = 0 at N = 98, chi = 16, 32, 48;
P3 at N = 98 and 120) and had seen that the Python instrument's x = 49 files exist in python_abandoned/plant_runs/ (not their numbers).

Paper values (continuum formula 1/sqrt(pi) + e^gamma m + 0.1907 m^2, m = 1/56 + mu/14; by hand):
mu = -1/4: m = 0, M = 0.564190.  mu = 0: m = 1/56, M = 0.596055.  mu = +1/4: m = 1/28, M = 0.628043.
Shifts: M(0) - M(-1/4) = 0.031865; M(+1/4) - M(-1/4) = 0.063853; M(+1/4) - M(0) = 0.031988. (First order alone: e^gamma/56 = 0.031805 each.)

P2 (the cancelling mass is the hidden one's negative): fires iff M_inf(0) - M_inf(-1/4) = 0.031865 within 0.0020 (i.e. in [0.02987, 0.03387]) AND M_inf(-1/4) within 1.5 % of 0.564190 ([0.55573, 0.57265]).
  Derivation of 0.0020: leave-one-out error of a fit <= 2.2e-4 (pilot, x = 0.5; gate <= 1.5e-4) so two fits differ by <= 3.1e-4 in quadrature; the chi = 32 versus 48 change at x = 49, N = 98 is 3.3e-4 (0.63583 vs 0.63550), taken once per chain: 4.7e-4 in quadrature; the lattice artefact of the shift, from the x = 0.5 pilot (difference 0.3118 against the formula's 0.3209, 2.8 %) scaled by 1/x to x = 49: 0.009/98 = 1e-4. Worst-case linear sum 3.1e-4 + 4.7e-4 + 1e-4 = 0.9e-3; the tolerance is twice it, 0.0020 (6 % of the shift).
  Fails: a difference outside the window (including a difference near zero, which would say the hidden mass is absent, or near 0.0637, which would say it is twice as large).
P1 (the wrong sign moves the gap UP, away from 1/sqrt(pi)): fires iff M_inf(+1/4) - M_inf(-1/4) = 0.063853 within 0.0040 (in [0.05985, 0.06785]) AND M_inf(+1/4) > M_inf(0) > M_inf(-1/4).
  0.0040 is twice P2's, because the difference spans two shifts and two chains with larger mass carry the same error sources.
  Fails: a difference near -0.064 (the sign reversed: the +1/4 chain is the cancelled one) or near 0.
P3 (the extrapolation recovers a closed form): the Coulomb-off chain, mu = 4, x = 49, same sizes and chi. The free staggered chain on an open chain has, by Jordan-Wigner and H^2 = T^2 + mu^2,
  gap(N) = 2 sqrt(mu^2 + 4 x^2 sin^2(pi/(2(N+1)))) in W units, M/g = gap/(2 sqrt x): 0.61308193, 0.59963323, 0.59233004 at N = 98, 120, 140 (engine function free_gap_exact; the example's freefit mode).
  The box-law fit of these EXACT values gives 0.572455 against the continuum |mu|/sqrt(x) = 4/7 = 0.571429 (the fit's own bias +0.18 %).
  Why mu = 4: the predecessor's choice is not recorded with a rationale; I keep it and give mine: it makes the free gap M/g = 0.571, the size of the Schwinger gaps being fitted (0.56 to 0.64), so the same sizes and the same box-law regime apply, and the staggered term (4 per site against a hop of 49) is nonzero in the sector the plant acts on.
  Fires iff (a) each lattice finite-N M/g is within 0.3 % (the gate's bar) of its exact value above, AND (b) the fit of the three lattice gaps is within 0.3 % of 0.572455 ([0.57074, 0.57417]).
  Pre-seen: the predecessor's N = 98 and 120 values (0.61488, 0.60274) are +0.29 % and +0.52 % off, so (a) is expected to fail at N = 120 at chi = 32; if so P3 is SILENT at chi = 32 and the finding is reported as it is (a truncation limit of this free chain at chi = 32), with a labelled chi = 48 follow-up, not a loosened bar.
