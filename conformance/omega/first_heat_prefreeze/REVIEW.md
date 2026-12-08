# FIRST-HEAT-1 stake: adversarial review (2026-12-06)

**Verdict: freeze after these fixes.** As written, an honest instrument would turn three gates red (G2, G4, G5). The expectation's sign assumption may also be wrong, and the band is wider than the record's. All of these can be fixed in the text; no new research is needed. The drafter computed no walk number (check 4 passes).

## Findings, most severe first

**1. Gate-breaking: a spurious half cell of source before the bath.**
- `walk::limits` integrates over the whole grid by trapezoid, and `tick_data` interpolates `g` linearly. Both therefore count `0.5 g[i_s] (z[i_s] - z[i_s-1])` of source on the cell just before `z_s`.
- In an emulation at off-point values, the error in the zero-start `Tr0` is -1.3 % (K=2, z0=3.3), -7.4 % (K=2, z0=4.7), -0.64 % (K=5, z0=3.3) and -5.4 % (K=5, z0=4.7) (`r2_grid.log`, `r3_diag.log`). The half cell accounts for all of it.
- Integrating from `i_s` instead brings the error down to 5.6e-4 or less (NZ=16000: 1.4e-4).
- Consequences:
  - G4 goes red against its 3e-3 bar.
  - `R_0` in FH2 is biased.
  - G2's bitwise check fails for a frame ending in `(z[i_s-1], z_s)`.
  - G2's aligned-versus-unaligned agreement fails because of this artifact, not because of frame phase.
  - Injected starts are affected too (`g[i_s] != 0`).
- Fix:
  - Define `R_0` and G4's walk side as the example's own trapezoid from `i_s` ("`limits()` is not used on a late source"), or as `walk(.., Order::Sym, kappa = 0)` on `edges_tau(n_M, z_s, Z1)`.
  - In G2, change "ends at or before `z_s`" to "ends at or before `z[i_s-1]`".
  - Replace G2's unaligned ladder with a phase-shifted aligned one: edges `z_s`, then `sqrt(z_s^2 + (2k+1)/n_M)`.
  - Add a plant to G4: `Tr0` from the full-grid `limits()` must fail it.

**2. The expectation's sign assumption may be wrong, and the branches don't handle a sign flip.**
- The `z^-2` weighting of the order defect (fewer frames per e-fold early on) favours the early inverse-decay phase, where the source is negative.
- A crude emulation of the two-sector net (midpoint frame tables, not `tick_data`; K=5, kappa=0.05, p=0.5, n_M 32/64/128) gives a zero-start `A` of the opposite sign to the thermal start (`+3.06e-3`).
- Zero-start over thermal: -1.97 (z0=0.5), -0.86 (1.0), -0.12 (2.2), -0.031 (3.3) (`r5_sign.log`).
- Fix:
  - Say in the expectation section that the proxy `A_late = R(z0) A_th` with `R > 0` assumes the sign and the walk may flip it.
  - B3: "if `Q_max <= 0` at every corner, the late start leaves no matter-sign excess at any mass"; report `1/Q_max` only when `Q_max > 0`.
  - Give the antimatter `Q_max` (s = -1) its own reported line.
  - The rule "`z0 < 0.25` uses the `0.25` column" cannot be bounded by the thermal `|A|max`, because the late `|A|` can exceed it (emulation: 6.0e-3 at z0=0.5 against a thermal 3.06e-3). Add columns at `z0` = 0.01, 0.05 and 0.1.

**3. The band is wider than the record's, and that choice decides the a=1 verdict.**
- FRAME_JOIN1_STAKE.md lines 44 and 52 define the band as `y_tau` ±15 % (`y^2` ±30 %) and `d` ±15 %. They put `c` outside the band: "one-sided, 1 to 3 times".
- The stake instead puts `2c` and the tan beta 45/55 values (`y` -21 % / +37 %) into its corners. `2c` is not an edge of the stated range; `3c` is.
- With the stake's own proxy scaling (`Q ~ d (c y^2)^0.85`), the most favourable corner at a=1 gives:

| band | proxy `Q_max` at a=1 | branch |
|---|---|---|
| record's band | 0.271 x 1.15 x 1.3225^0.85 = 0.395 | B3 |
| stake's corners | 0.96 | B3 |
| with `3c` | 1.35 | B2 |

- Fix:
  - B2 corners: `y` in {0.465, 0.535, 0.615} × `d` in {d/1.15, d, 1.15 d}, `c` fixed (9 corners).
  - Report tan beta 45/55 and `c` in {2c, 3c} as labelled readings, or as a separately named branch (for example "B2c, runs only with the unretrieved supersymmetric coefficient").

**4. "Runs" must carry its model condition.**
- ΔL=2 washout multiplies the standard efficiency by exp(-79) to exp(-229) at the record's masses. B1's text should read: "runs in the decays-and-inverse-decays model; ΔL=2 washout omitted". The same qualifier goes on N1.
- The direction of ΔL=1 is stated only for the literature efficiency. For the frame's net, more early production enlarges the negative phase (finding 2). State: "direction unknown for the frame's net; up for the literature efficiency at K ~ 3".
- Name a further omission: Yukawa perturbativity. `y = sqrt(m~ M)/v_u`, with `v_u = 174` GeV, is about 1.2 at K=2.864, 5.2 at K=55.25 and 5.6 at K=64.2, at M = 1.88e16.

**5. G5 cannot pass in double precision.**
- In the emulation (off-point: K=5, kappa=0.05), the second difference over `|A(1)|` is 8.8e-11 at z0=2.2 and 2.4e-8 at z0=4.7, against a bar of 1e-12 (`r4_g5.log`).
- The plant's effect (2e-6) is below the worst-case rounding bound `m u (|Tr_ER| + |Tr_RE|)/|net|`, about 4e-6 at z0=4.7 (m about 2.3e5 frames, u = 1.1e-16).
- Fix: change the plant to `sv x (1 + 1e-3 N_i)`, a second difference of 2e-3. Set the bar to that rounding bound computed per cell by the instrument (at most about 1e-5), and state the derivation.

**6. The non-thermal cap `f <= 1` is a hand-picked number.**
- At `f = 1` the Hubble rate changes by 41 %, and with it the frame count and kappa, which both scale as 1/H. The decays also release entropy.
- Fix: N1 when `sqrt(1 + f_peak) - 1 <= 0.015`, that is `f_peak <= 0.030`. Here `f_peak` is the maximum over z of `4.855e-3 z N_N(z)`, counting injected and bath-made heavy states, not only the value at injection. N2 above that.
- Disclose that a sneutrino at boson number gives 5.664e-3 per unit (+17 %), not 4.855e-3; the equal-number convention is the record's `d`.

**7. The FH2/FH3 tolerance is not derived.**
- Adding √2 × 1 % = 1.41 % in quadrature combines G6's ceilings, not measured errors, and the Richardson errors of two A values on similar ladders are correlated. "Table edge 1.5 %" cites no table, and `R_0`'s own error is left out.
- Fix: per cell, tolerance = e(A_late) + e(A_th) + e(R_0), each measured and reported. If a fixed number is required, use the linear sum of the ceilings: 1 % + 1 % + 0.3 % = 2.3 %.
- FH3: at z0=5.5, K=55.25, the literature already gives `R` about 0.995 (z99 = 5.79), so state the remaining margin, or test `|R_A/R_0 - 1|`.

**8. The cell edge and the list of outcomes.**
- FH1's edge 0.9977 is the lower 1-sigma edge, applied to the record's eta of 6.1e-10, which is itself 0.44 % below the Planck central value. A `Q_max` in [0.9977, 1.0044) reads "runs" although the central measured excess (6.127e-10) is not reached. Say "within 1 sigma of the measured excess" in B1's text.
- Add an explicit NOT READ outcome (from G6/G7), on which FH4 is not read.
- FH4 should target `Q = 0.9977`, not `A = A_th` (which is `Q = 1`), so it matches FH1's edge.

**9. The table's edge claims.**
- "Q < 1e-2" below z0 = 0.25 is false. At n' = 4.12e6 the reader sits at kappa = 0.56, the thermal maximum, and the bound is 0.0195 (a=1), 0.0687 (a=3.53) and 0.0722 (a=3.71), and 15 % higher at the `d` corner.
- "Efficiency below 1e-4" above z0 = 10 holds only at K=2.864. The literature zero-start ratio at z0=10 is 0.0098 at K=30 and 0.067 at K=80.
- The maximum of `R z^1.15` is still inside the table (about z0 = 6 at K=30 and 7 at K=80; at z0=10 the product is 0.139 and 0.95 against maxima of 6.3 and 8.6), so the truncation does not move `Q_max` by the proxy.
- Fix: report `Q` at both edge columns; a row whose edge `|Q|` exceeds 10 % of `|Q_max|` (either sign) is NOT READ.

**10. Minor items.**
- G2's plant is undefined if the arrays start at zero. Say "g below `i_s` filled from `walk::source(K)`".
- G3's plant should name the last frame. An early frame at K=55/64 is washed out by `exp(-Int W)` below the 1e-12 |total| bar and would not convict.
- G1(b) and G1(c) have no plants. Suggested for G1(b): `decays` taken from the washout-on `sv` sum must fail the per-decay bitwise check.
- G6's [0.98, 1.05] is the record's thermal range (1.003 to 1.024, CONST_TAU_WALK.md) padded by hand; say so.
- G1(c)'s 1e-3: the record's P-2 tolerance was 2e-3, and the identical code path should reproduce the printed digits (about 5e-6 relative). Either is fine; say which.

**11. Citation and arithmetic errors.**
- `z_i^max` from Eq. 127 with Eq. 59 at K=2.864 is **3.26**, not 3.06 (3.961 - 2 e^{-3/2.864} = 3.961 - 0.702). The values at K = 11.43 and 55.25 are right.
- K=55.25 is the p=0.3 crossing (55.2538). At p=0.5, which is this stake's `p`, it is 55.2422 (TWO_SECTOR_WALK.md:344).
- FH2's expected `R_0` at a=1 is 0.181 (`expect.log`, 0.1811 at 3.91); 0.182 came from the proxy's interpolation.
- Disclosure: this review computed the numbers in its off-point list, including the crude two-sector emulation. Add them to "What was already seen", and amend "Nothing of the walk at a late start … has been computed by anyone".

## Checks by number

| check | result |
|---|---|
| 1. Bars derived | Fails at FH2/FH3 tolerance, the `f` cap, G5, G6 range and the c/y corners (findings 3, 5, 6, 7, 10). The eta edge 6.086/6.1 = 0.99771 is recomputed and correct. |
| 2. One branch per outcome | FH2, FH3 and FH4 PASS (in B2/B3 rows `s A_0 < s A_th` at the root, so `N_req > 0` whenever `s A_1 > 0`). FH1 needs the sign and NOT READ cases (findings 2, 8). |
| 3. Gates and plants | Gates run before any read: PASS. G1(a), G6 and G7 plants can fail: PASS. G2, G3 and G5 plants: findings 10 and 5. G4's plant works but is crude: finding 1. |
| 4. No smuggled answer | PASS. The notes show no cargo or walk run; every expectation number is single-sector literature quadrature. No staked bar is set from the quantity it grades. |
| 5. Physics | Late-start initial conditions (sectors at `(1/2, 1/2, 0)` at `z_s`, `x = N_i - N_eq(z_s)`) and the absolute net in units of `N_eq(0)` (the unit `d` multiplies): PASS. Linearity in `N_i` holds exactly. Omitted processes and the cap: findings 4 and 6. |
| 6. Independent arithmetic | Every off-point check agrees with the stake's formulas, except `z_i^max` (finding 11) and the edge claims (finding 9). `T_max` (4.781e15; 4.568e15 at r = 0.030), `z0`, `Y = 1.8207e-3`, the `f` coefficient 4.855e-3, the ΔL=2 exponent (87 at M = 9e15, z_B = 5) and the proxy `Q_max` arithmetic (0.271, 0.929, corners 0.96 and 3.3) all reproduce. |
| 7. Record | Findings 3 and 11. The drafter's sign convention is confirmed: FRAME_JOIN1_RESULTS line 11 says "lepton = ER gives matter". The archive OBJECT.md line 898 quote, CONST_TAU_WALK caveat (ii), ORDER_K261's 3e-3 and 2.2e-3, and the CELL_WIDTH1 plant values are cited correctly. |

## Off-point values the review used (to disclose)
- **Literature equations:** K = 2.0, 5.0, 30.0, 80.0; z0 = 2.2, 3.3, 4.7 and 4.0 to 11.0; r = 0.030; ΔL=2 exponent at M = 9e15, z_B = 5.
- **8000-point grid emulation:** NZ = 8000 and 16000.
- **Crude two-sector emulation:** K = 5.0, kappa = 0.05, p = 0.5, n_M = 32/64/128; z0 = 0.01 (thermal), 0.5, 1.0, 2.2, 3.3, 4.7.
- **Reused at staked values:** only the stake's own Q bound and the eta edge (pure arithmetic, no walk). The `z_B` and `z_i^max` formulas were also rechecked at K = 2.864, 11.43 and 55.25, as literature arithmetic.

Scripts and logs are in this folder: `r1_formulas`, `r2_grid`, `r3_diag`, `r4_g5`, `r5_sign`, each as `.py` with its `.log`.
