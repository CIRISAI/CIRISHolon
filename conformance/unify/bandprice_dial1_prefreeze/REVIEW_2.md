STILL OPEN: 1 BLOCKER, 3 FIX (v2a). Round-1 ids otherwise closed.

## 1. Round-1 ids
CLOSED: B-1 (bars = 3x record), B-2 (pi/3/(1+eps), 1e-12), B-3 (P7 table; +-0.01 and +-0.03 entries recomputed: -0.0048772, +0.0051275, -0.0139330, +0.0161887, ok), B-4 (B2 G-POL; B4 S1-holds/S2-fails; B3/B4/B5 are exhaustive and disjoint), F1 (see 2), F2, F3, F4 (bar 1.6e-3 = 1.5e-3 + 2e-5 rounded), F5a-d, F6, F7, F9, F10.
STILL OPEN: F8 (v2a sec 0 says "~ ... at long wavelength" then "Exactly, eps_DIAL = (1+eps)^2 - 1"). dial3.rs:26 multiplies g = 1 - cos(c k) by (1+eps_D) at every k; the walk's (1 - cos((1+eps) c k))/(1 - cos c k) is (1+eps)^2 only as k -> 0. Fix: delete "Exactly"; column header "eps_DIAL at long wavelength".

## 2. Departures
- Sh in closed form: CONFIRMED pointwise. int dOmega r^3 g_j ln(1/|D omega|) (g from the port, r = 1e-4, 10x20 sphere), X(l) - X(Dl) over eps: a=0, +0.02: (-0.00337, 0.00167, 0.00167); -0.02: (-0.00339, 0.00171, 0.00171); a=1 permuted likewise. Closed (-0.003377, +0.001689, +0.001689). Sign and size right (even part ~1%).
- S2 bar max(1e-7, 3 x step at 0): ACCEPT. Core terms c r (c ~ 6.5e-5) give ~3e-10 in X over the decade; monopole formula matches to 8 digits; signal 5.8e-4 .. 1.7e-3 is 5800x the bar. (Mine, 4e-6, was a ceiling not a need.)
- +-0.01 reported only: ACCEPT. e_R fixed 4.4e-5 with 3x firing B1: ACCEPT; NOTE it is "provisional" until level 3-4 is run, so the bar is not frozen: say which number is frozen.

## 3. G-LOC
BLOCKER. I_loc is checked with the exact regulated integrand (port, A with Z = e^-3mu, B with Z_B = e^-1.8mu, p = 0.8mu e_j, ellipsoid |Dl| < R, 20x40 directions along the readout axis, R = 0.002, mu = 3e-6, off the gate's mu and eps), raw units:
 eps=0: 1.047140 vs pi/3 1.047198 (-5.7e-5).
 driven readout: eps=+0.045: -1.116027 vs closed -1.116727 (+7.0e-4); eps=-0.015: 1.793138 vs 1.793429 (-2.9e-4); a=1, eps=0.045: +7.0e-4 (same).
 undriven readout j=1, eps=0.045: 1.048155 vs 1.048212 (-5.7e-5) : the eps^2 term (1.0e-3) is resolved and right.
So the driven closed form misses an odd term ~ +0.0165 eps raw (axis independent; quadrature is not the cause, the undriven case agrees to 6e-5). At the gate's eps = 0.03 that is ~5e-4 against bar 6e-4, at 0.045 over it; the gate can go red on a correct code. I did not finish the R and mu dependence (runs at R=0.001 and eps=0.03, mu=1.25e-6 queued, not finished: ballR1.txt, ball03.txt if present), so I cannot say whether the term is a flaw in I_loc (e.g. a missing O(eps) finite-mu piece) or an R-dependent remainder.
 Required: before the freeze fit the driven residual against R, mu at eps=+-0.02,+-0.03; either correct I_loc or put the residual in the bar (a bar of 1.5 x the largest measured residual, not 6e-4).
Bar derivation: FIX. 3.7e-4 (RESIDUE2 2c) is in units of 2/pi (0.66630 vs 0.66667); the gate is in raw units (x pi/2 = 5.8e-4); 1.5x is 8.7e-4, not 6e-4. Say units; my own undriven miss is 6e-5.
Plants: P12 (weight 1+eps for (1+eps)^2: shift (s/2 change) ~0.25 raw at 0.02) and P13 (pi/3 dropped from I_B: (s/2)(pi/3) = 0.011 at 0.02) go red by 20x or more. P11 shifts by 1.8e-3 at 0.03 (3x bar) but my residual is 5e-4, so P11 goes red only if the residual is fixed or the bar lowered; as written it is a marginal catch. 
Transverse constant: yes, the restored -2:+1:+1 rests partly on something ungated, but benignly. The undriven constant factor is 1 + eps^2/(2(1+eps)): first order zero, so it drops out of the odd slope; an O(eps) error in it is bounded by the bar/eps = 2e-2 raw, i.e. 8e-5 in X per unit eps, 0.05 sigma_S. The gap is the O(eps) claim itself: it rests on G-MAP/G-POL, which are gated. Say so; do not claim G-LOC tests it.
FIX: G-LOC's driven reading uses `Q^_a` and the sentence "bar derived" should read with the units.

## 4. Arm E
Not implementable as written: sec 0 says photon band AND vertices from the undriven list; sec 8 says electron walk and vertices from elist, band from plist; P1 (v1) was the first reading. The photon couples through the electron's links, so the vertices (sub_terms, w_chain, contact seagulls) can only come from elist; with vertices from plist the Ward identity and the electron band are inconsistent. Fix: "vertices, contact, electron band, walk from elist; only photon_w_band (and the block count from elist) from plist". Then G-0 check "plist = elist equals arm H" is unambiguous.

## 5. Branches
Exactly one per result: B1, B2 (G-POL fails), B3 (S1 and S2 hold), B4 (S1 holds, S2 fails), B5 (S1 fails): disjoint and exhaustive after B1. Gap: G-EVEN and S7 are in no branch (not in B1's list, S7 is reported only); state "S7 failing is reported inside B3". G-LOC failing is explicitly outside B1: fine.

Summary (under 1,500): v2a closes B-1..B-4, F1-F7, F9, F10. Open: (BLOCKER) G-LOC's driven closed form is off by ~ +0.0165 eps raw (checked at eps 0.045, -0.015, mu 3e-6, R 0.002; axis independent), 5e-4 at eps 0.03 against a 6e-4 bar, so the gate can fail a correct code; undriven constant and eps^2 term correct to 6e-5; fit R and mu dependence and fix I_loc or the bar. (FIX) G-LOC bar derivation mixes units (3.7e-4 is in 2/pi units; raw 5.8e-4, 1.5x = 8.7e-4); (FIX) eps_DIAL "Exactly" is only long wavelength (dial3.rs:26); (FIX) arm E's vertices are from elist, not the undriven list, in sec 8 vs sec 0. Confirmed: Sh closed form to 1% (a=0,1, +-0.02); S2 bar accepted; +-0.01 report-only accepted; branches B1-B5 exhaustive and disjoint; S7 not in a branch (NOTE).
