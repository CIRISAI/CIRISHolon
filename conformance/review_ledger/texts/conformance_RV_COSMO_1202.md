<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-02T17:49:11.824Z
[SendMessage to team-lead] Review of 55/56/61/63/65/72/74 done (read-only; nothing run). 78 does not exist in this worktree's CAMPAIGNS.md (ends at 74 plus the "63, run" entry), so it is not reviewed.

SUMMARY
1. No single change meets both bounds. The neutrino Yukawa moves r only (r -> r/y^4); T* is set by the walk and does not move. v = 246 and non-instant reheating both go the wrong way.
2. Best near-miss with no new free number: y_nu = y_tau (the reader's own value) at the measured width gives r = 1 near tan beta 53 with T* about 1.16 x the bound (computed here).
3. 61 is nearly answered by two banked rows: the fixed point is r ~ 1.78, still MET. 56's obvious answer is unfavourable: about 53 % of draws land in the band.

All arithmetic below is "computed here" unless a file is cited.

EXTRA QUESTION. Relation: r = 1.9286 (T*/1.8767e16)^2 / (y^4 (v/174)^4); r = 1 at y^2 v^2 / T* = 2.24 meV, i.e. T* = 1.351e16 at y = 1 (DERIVE_N_NOTE.md:168).
- Yukawa below one: at T* = 4.8e15, r = 0.126, so y = 0.126^(1/4) = 0.596 gives r = 1 (band: 0.50 to 0.71). Natural: it is third-family Yukawa unification, the record's own 0.42 to 0.73. But y does not lower T*; a second change is needed (cell width >= 3.21, since the walk's maximum n* <= 8.03e4 gives T* >= 8.60e15 at a = 1, 1.79 x bound, for any reader). With y_nu = y_tau and a = 3.53: r = 13.7 / 2.76 / 0.471 at tan beta 45 / 50 / 55, T*/bound 1.846 / 1.339 / 1.035. Closest row: a = 3.71, tan beta 55: T* 1.003 x bound, r = 0.1270/0.732^4 = 0.442. Misses both by under 12 %. Oddity: the largest Yukawa giving the lightest neutrino needs a reason.
- v: 246 divides r by 3.995 (P-v, 0.4827). Meeting both needs v = 174 x 0.596 = 104 GeV: a fit, no such Higgs value.
- Non-instant reheating: lowers the maximum bath temperature (radiation density never exceeds V). Wrong direction; confident, standard physics.
- Second neutrino: as washout, banked row K = 11.43 gives T* = 2.29e16, r = 2.879, worse on both. As the joining mass, M = v^2/m2 = 3.39e15 GeV is under the bound but r = 0.063.
- The one assumption that could do it alone is M* = T* (a "free choice", DERIVE_N_NOTE.md:170): keep M = 1.88e16, r = 1.929, and ask only for a bath at M/z. Needs z >= 3.91. CONST_TAU_WALK.md caveat (ii) puts freeze-out at z about 8, so the excess is fixed at 2.3e15 GeV, under the bound; what is unproven is production of the heavy states starting at z = 3.9 (equilibrium abundance there about 15 % of relativistic; from memory, unverified). That is campaign 74.

55. STATUS: arm (a) answered by existing tables; arm (b) open. ANSWER: the whole reader range is excluded if the bound applies: T*/4.8e15 = 5.94, 3.91, 2.52 (CELL_WIDTH1_RESULTS.md, a = 1), and no reader at a = 1 gets under 1.79. Bound arithmetic checks: V^(1/4) = 1.408e16, factor 0.3395. Unfavourable; high confidence. NEXT: write the stake with Planck A_s and the pivot (0.05/Mpc) opened; arm (a) is a table copy.

56. STATUS: answerable now from the stake's scaling (n* ~ (c y^2)^1.48 d^1.74, factor 1.6 at one sigma). ANSWER: lognormal centred 1.929, sigma ln 1.6: P(in [1/2, 2]) = 53 %. With c flat on 1 to 3 times, about 64 %. The MET carries no statistical weight; the cell width alone moves r by 8.5. NEXT: sampler over y_tau, d, c, splittings, H0, Omega_Lambda calling the frame_join fixed point.

61. STATUS: nearly answered. Rows K = 2.864 (r 1.929) and K = 11.43 (r 2.879) give r ~ K^0.29, about +0.20 in r per unit K. Fixed point with m1 = 2.24/sqrt(r): r^1.145 = 1.929, r = 1.78, K = 2.15, m1 = 1.68 meV, sum 60.7 meV. Still MET; medium confidence (slope extrapolated below K = 2.864). NEXT: loop washout_k(lightest_mass_mev(N_pred)) in frame_join.rs to convergence.

63. STATUS: one sentence owed, derivable. ANSWER: 1 is the radial light step (N cells of radius); pi N^2 nats is area/4, so one nat occupies 4 Planck areas, side 2; a cell holding k = 2.63 to 3.45 nats has side 2 sqrt(k) = 3.24 to 3.72. Two and 3.53 are area sides, one is radial. If so, CELL-WIDTH-1's use of a = 3.53 as the time step is the wrong count and a = 1 stands (r 1.929, T* 3.91 x bound). Medium confidence; it is a definition, and it leaves the cell anisotropic.

65. STATUS: needs the paper opened. ANSWER: the frame cannot absorb evolving w: OBJECT.md:432 caps the organised share at 1e-4 where a fit wants 0.4. Suggested kill line: 5 sigma in two independent combinations. Also J2's 64.2 meV bound is LambdaCDM-only; in w0wa it is 163 meV (FRAME_JOIN1_STAKE.md J2) and no longer separates the orderings. NEXT: open arXiv:2607.27410, write the number in PREDICTIONS.md item 1.

72. STATUS: answerable by hand; final_horizon_from_epoch takes v, and y enters as y v. ANSWER: primary r = 1.929/y^4: band y 0.991 to 1.401 at v = 174 (r = 1 at 1.178); at v = 246, y 0.701 to 0.991. At a = 3.53: y 0.580 to 0.820. With y free the relation always reaches r = 1; it measures y, it does not test. NEXT: the table, with y_nu = y_tau as the one non-free row.

74. STATUS: needs new code, small: an example building Ticks::new(s, &edges_tau(n, z_min, Z1)) with z_min = T*/T_bath in place of Z0 = 0.01 (TauLadder::new hardcodes Z0). ANSWER: likely unfavourable: a late start cuts the source, n* falls, T* rises. Perturbative inflaton decay needs m_inflaton > 3.8e16 GeV; preheating can reach such masses (Giudice, Peloso, Riotto, Tkachev 1999; from memory, unverified) but needs a coupling the frame does not state.

CONTRADICTIONS
- CELL_WIDTH1_RESULTS.md's last line sends non-instant reheating to "campaign 56"; it is 55/74.
- PREDICTIONS.md item 3 prints 2.24 meV; the run's own value is 1.61 (FRAME_JOIN1_RESULTS.md), 1.68 at the fixed point.
- If a = 3.53 is the frame, J1 reads MISS-LOW (0.2262), superseding the MET.

=== 2026-12-02T17:49:24.763Z
The review is sent to team-lead. It covers campaigns 55, 56, 61, 63, 65, 72 and 74; campaign 78 does not exist in this worktree's `CAMPAIGNS.md` (it ends at 74 plus the "63, run" entry), so it is not reviewed. Nothing was built or run; every figure not cited to a file was computed by hand.

**Extra question: no single change meets both bounds.**
- **Neutrino Yukawa below one:** it moves the horizon ratio only (`r -> r/y^4`); `T*` is set by the walk and does not move. On the line, `T* = 4.8e15` GeV gives `r = 0.126`, so `y = 0.596` restores `r = 1` (band 0.50 to 0.71). That value is natural, since it is the record's own unified third-family Yukawa (0.42 to 0.73), but it needs a second change to lower `T*`.
- **Best near-miss with no new free number:** `y_nu = y_tau` at the measured width 3.53 gives `r = 1` near tan beta 53 with `T*` about 1.16 times the bound. The closest single row (width 3.71, tan beta 55) has `T*` at 1.003 times the bound and `r = 0.442`.
- **`v` = 246 vs 174:** 246 goes the wrong way (`r` divided by 3.995). Meeting both would need `v` = 104 GeV, which is a fit.
- **Non-instant reheating:** wrong direction; it only lowers the maximum bath temperature.
- **Second neutrino:** as the washout mass it is worse on both (`T* = 2.29e16`, `r = 2.879`); as the joining mass it gets under the bound but `r = 0.063`.
- **The one assumption that could do it alone** is `M* = T*`: keep the mass at `1.88e16` GeV and ask only for a bath at `M/z` with `z >= 3.91`. The walk's freeze-out is at `z` about 8, so the excess is fixed below the bound; what is unproven is producing the heavy states from a late start, which is campaign 74.

**Per campaign:**
- **55:** the whole reader range is excluded if the gravitational-wave bound applies (`T*` is 2.52 to 5.94 times it at one Planck length, and no reader gets under 1.79). Whether the bound applies to the frame's own epoch is open.
- **56:** about 53 % of draws land in the band from the stake's own scaling, about 64 % with the unknown supersymmetric coefficient flat on 1 to 3. The MET carries no statistical weight.
- **61:** the two banked rows give `r ~ K^0.29`; the fixed point is `r` about 1.78 with the lightest neutrino at 1.68 meV, still MET. The slope is extrapolated below `K = 2.864`.
- **63:** one is the radial light step, two is the side of the area one nat occupies, and 3.25 to 3.71 is the side of the area a cell holding 2.63 to 3.45 nats occupies. If so, CELL-WIDTH-1 used an area side as the time step and the one-Planck-length result stands.
- **65:** the frame cannot absorb an evolving `w` (organised share capped at 1e-4 where a fit wants 0.4). The paper is still unopened. The 64.2 meV neutrino bound is LambdaCDM-only.
- **72:** with the Yukawa free the relation always reaches `r = 1`, so it measures `y` rather than testing anything. Bands: `y` 0.991 to 1.401 at `v` = 174, 0.701 to 0.991 at `v` = 246.
- **74:** needs a small new example (the walk started at `z_min = T*/T_bath` instead of 0.01). The likely answer is unfavourable: a late start cuts the source and pushes `T*` up.

**Contradictions in the records:**
- `CELL_WIDTH1_RESULTS.md`'s last line sends non-instant reheating to campaign 56; it belongs to 55 and 74.
- `PREDICTIONS.md` item 3 prints 2.24 meV for the lightest neutrino, while the run's own value is 1.61 meV.
- If 3.53 is the frame's width, J1 reads MISS-LOW at 0.2262, superseding the MET.

