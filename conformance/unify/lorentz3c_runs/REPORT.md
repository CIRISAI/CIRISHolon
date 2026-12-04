# Adversarial review of LORENTZ3C_STAKE.md (draft 1)

Checks made: node list (nodes_probe), geometry of the cut regions (Python, soft set `2 k_n + 4 pi m`, |m|<=2), algebra of the
settle rule, source reading of `lorentz3.rs`, `lorentz3_pt.rs`, `run_ad.sh`, `l3ad.cu`. No integral run, nothing evaluated at a staked mu
under a cut, nothing the stake lists as "Not seen". Scripts: `geo.py`, `settle.py`, `settle2.py` in this directory.
Units: L' = ln-coefficient in units of 1/(16 pi^2) (S1's 6.349 is L'). One log step per factor 4 in mu is Lambda = L' * ln4/(16 pi^2) = 0.008779 L'.

## Facts established (used below)

- Photon-soft points in the zone: 0; 6 axis points (+-2pi/3 e); 4 off-axis points (0.4242 pi)(s1,s2,s3) with an ODD number of minus signs
  (norm 2.308, NOT doubly soft); the 8 zone corners (norm 5.44, doubly soft). 28 of the 36 are doubly soft; the 8 that are not are exactly
  the 8 off-axis points `(+-0.2121 pi)^3` and `(+-0.7879 pi)^3` of the node list (odd-minus patterns; their negatives are not nodes).
- Arm V (nearest soft point of the photon, lattice incl. non-doubly-soft): the cell is the cube `|l_a| <= pi/3` MINUS four corner tetrahedra
  (the corners toward the 4 off-axis soft points; leg `t = pi - 3a/2 = 1.1426`, `a = 0.4242 pi`). Cell volume `(2pi/3)^3 - 4 t^3/6 = 8.19`,
  fraction of the zone `0.0330` (Monte Carlo 0.0326 +- 0.001); cube `1/27 = 0.0370`; 10.8% of the cube is not in the cell; cell is contained
  in the cube (0 of 30,000 points outside); max |l| in the cell 1.739. Cell is invariant under cyclic permutation (30,000/30,000), NOT under
  inversion (99.19% agree): its symmetry is tetrahedral (permutations + even sign flips), not "cubic".
- The six electron nodes `k = +-pi/3 e` sit at `l = -k (+p)`, i.e. exactly ON the six face centres of the cube and exactly on the cell's
  bisector planes (equidistant from 0 and the axis soft point: margin 0.000). All other electron nodes are strictly inside or strictly outside.
  Four interior electron nodes `l = (0.666)(+-,+-,+-)` (even-minus patterns) are inside both regions with the photon regular (margin 0.56).
- The axis doubly-soft points are electron nodes with `s = -1` (Omega = pi), photon `w_B = 0`.

## Findings

### 1. BLOCKING. The settle rule: wrong in both directions, and N does not carry what it lets through.
Text: "settles on axis j when |d(9)| <= 0.4 |d(7)| and |d(11)| <= 0.4 |d(9)| ... Its floor is N_j = |d_j(11)|/3 + 3T".

(a) For remainder `a mu + b mu ln mu`: `d(k) = -3 mu_k [a + b (ln mu_k + (4/3) ln 4)]`, so `d(k+2)/d(k) = 0.25 |g(k+2)/g(k)|`,
`g(k) = a + b(ln mu_k + 1.848)`. Pure `a mu`: ratios 0.25, 0.25. Pure `b mu ln mu`: 0.325, 0.308 (the 0.4 bar is above both, not derived from
them). The exploration's own cube-cut differences (0.0904, 0.0309, 0.00761; ratios 0.342, 0.246) fit a=-0.72, b=+0.27 (4 points) with predicted
ratios 0.297, 0.290: passes.
(b) A TRUE regulator-free limit FAILS the rule when `a/b` lies in (2.3, 6.5): `d` crosses zero near k = 9..11 and the ratio explodes. LORENTZ-1P's
fitted `(c1,c2) = (-0.35,-0.19)` has a/b = 1.84, just outside the interval; nothing in the stake excludes the interval.
(c) A SMALL log PASSES. With remainder at the exploration's size (|d(7)| = 0.0076), logs with |L'| up to 0.05 to 0.15 pass in the directions
a-only, b-only, a=+-b (e.g. a-only: L' in [-0.054, +0.10]; a=-b: [-0.045, +0.13]; worst direction found 0.27). The rule is relative: a remainder
3x larger (b-dominated, d(7) = 0.022) hides |L'| up to 0.13 to 0.8. Same-sign log and remainder: passes iff Lambda <= 0.0625 * remainder step at k=7
(0.0625 * 0.0076 = 4.8e-4, L' <= 0.054). So "guaranteed rejected": only |L'| > ~0.27 at the exploration's remainder size. A single doubly-soft axis point carries
`L' = (0.1057, 1.2657, 1.8032)` cycled over the axes; the rule is NOT guaranteed to see the 0.1057 component, nor any half-included point.
(d) The extrapolation `X = x(11) + d(11)/3` is exact for `a mu`; for `b mu ln mu` it is off by `-1.848 b mu_11 = -1.8e-4 b` (b = 0.27: -5e-5, inside N). So under the
stake's own remainder form it is justified. But a log that passes (c) moves the value by `|K| c` with `K = -9.465` (the intercept the four-term form gives ln mu on this window;
LORENTZ1Q's number) : for L' = 0.1, `c = 6.3e-4`, shift `6e-3`, thirty times N = 2e-4. LORENTZ1Q's N carried exactly this term (`|K| max(|L|, L_res) = 2.8e-3`); 3C's N drops it, so every "within N"
test (S3 alike, S4, X_V - X_K) is stated at a resolution the rule does not have.
(e) `3T` is below the worst case: `X = (4/3) x(11) - (1/3) x(9)`, each x = A - B_j has error <= 2T, so |err X| <= (10/3) T = 3.3T.

Replacement (reuse LORENTZ1Q's staked machinery, whose resolution study exists; regulators k = 5,7,9,11 are four points exactly as 1Q's windows):
"On windows `Wa = {k=3,5,7,9}`, `Wb = {k=5,7,9,11}`: `x_j(W)` is the intercept of the exact four-point solve of `{1, mu, mu ln mu, mu^2}`; `L_j(W)` is the `ln mu`
coefficient of the exact solve of `{1, ln mu, mu, mu ln mu}`. Axis j **settles** iff `|L_j(Wb)| <= L_res = 3e-4` (per ln mu; L' = 0.047).
`X_j = x_j(Wb)`. `N_x = 3 max(|x_j(Wb) - x_j(Wa)|, |x_j(T) - x_j(10T)|) + |K| max(|L_j(Wb)|, L_res)`, `K = -9.465`." Derivation of `L_res`
at T = 1e-5 on this window: worst-case noise in `L` is `sum|row| * 2T = 632.9 * 2e-5 = 0.0127 L' = 8.0e-5`; bias from an unmodelled `mu^2 ln mu` of coefficient 20
(1Q's synthetic bound) is `0.0011 * 20 = 0.022 L' = 1.4e-4`; sum `2.2e-4 <= 3e-4`. Intercept noise on this window is 7.6e-4 (worst case) and belongs in `N_x`
(it is 38 T, not 3 T). Keep the d-ratios as a REPORT with their derived edges (0.25 linear, 0.325/0.308 mu ln mu), not as the rule. Add: "if all |d| <= 4T the arm settles trivially."
If the 0.4-ratio rule is kept, change `3T` to `(10/3)T`, and add the a/b in (2.3, 6.5) interval as a stated way the rule can fail a true limit.

### 2. BLOCKING. Arm V has no integration method and no gate that can show it reaches T.
Text: "Arm V, the cell. Weight 1 where l = 0 is the nearest soft point ... 0 elsewhere", with "an adaptive sum on a GPU lane".
Arm K's faces coincide with box faces if the lane's root box is the cube (as in the exploration, `L3AD_BOX`); arm V's boundary is four triangles of planes
`-sum l_a = 1.999` (cut-off corner areas 1.13 each) NOT aligned with any box. An indicator weight on an adaptive box rule leaves every straddling box with
error ~ f * h^3, so boundary boxes never meet `tau (h/pi)^3`; at `h = 1e-3` the boundary error is ~1e-3 and reaching 1e-5 needs ~1e12 boxes. T = 1e-5 is unreachable by an indicator. CG3 tests zone and K's cube only; CG5 tests the indicator's symmetry only.
Replacement: define arm V as `X_V = X_K - sum over the four corner tetrahedra`, each tetrahedron integrated by an exact affine map to a box (they contain no doubly soft point and
no node: electron-nodes `(0.666)(odd-minus)` are not in them; they are regular), and add "CG3c: the two exact-integral functions integrated over the four tetrahedra and over the cell to 1e-8 by the lane against an independent quadrature". Say that in the cube the K root box is the integration domain, not an indicator on the zone grid (the initial grid G=8 has faces at multiples of pi/4, not pi/3). Without this, Z2 (which needs S3) is unreachable.

### 3. BLOCKING. S1 is garbled and its bar is mis-centred; its role contradicts "does not change the outcome".
Text: "its d(11) on each axis is within 2e-3 of 6.349 ln(4)/(16 pi^2) = 0.05574... times the sign that makes the shift rise: d_j(11) = +0.0557, bar 2e-3."
Exact statement: `x(mu) = c - 6.349 ln mu /(16 pi^2) + R(mu)`, so `d(11) = 0.055738 + [R(11) - R(9)]`. Exploration (small.txt, tol 1e-4): d(9) = 1.420009 - 1.358717 = 0.061292, so the remainder step at k=9 is +0.005554; earlier
remainder steps 0.152, 0.062, 0.020, 0.0055 (ratios 0.41, 0.32, 0.28 -> toward 0.25). Predicted remainder step at k=11: 0.0014 to 0.0016, `d(11) = 0.0572 +- 0.0004`. The stake's bar `[0.0537, 0.0577]` has its upper edge 0.0005 above the prediction and its lower half (below the pure-log value 0.0557) is unreachable if the remainder steps keep their sign. Replacement:
"S1: arm N does not settle (by the rule of section 1: `|L_j| > L_res`) and on each axis `d_j(11) in [0.05574, 0.0612]` (log step 6.349 ln4/(16 pi^2) = 0.055738 plus a remainder step between 0 and the k=9 step 0.00555, both edges forced by the monotone steps seen); prediction 0.0572." S1 is not blind (k<=9 seen, one new step); say so.
Also: section 1 calls arm N "the control that must run", but section 5 says "S1 ... do not change the outcome". Make S1 not met a Z1 (instrument does not reproduce the known log).

### 4. BLOCKING. The outcomes are not exactly-one.
- K settles and alike, V settles and alike, but X_K outside [0.2263, 0.2303] (S2 interval): S2 fails so Z2 does not hold; Z3 no; Z4 no; Z1 no. NO outcome. Same for S3 failing on "X_j agree" only while settling (Z4 needs "an arm settles and its X_j differ": applies, but if also K fails to settle on one axis then Z3 and Z4 both apply).
- "an arm settles" is undefined when it settles on two axes.
- Z3 and Z4 overlap: K fails on axis x (Z3) while V settles on all axes, not alike (Z4).
- Because the beat and W and the cut are cyclic-invariant, alikeness is a symmetry of the integrand (W's s(l) is cyclic invariant; no-cut axes agree to 1e-6 in the exploration), so Z4 can arise only from numerical error or a defect; it should be a Z1 trigger (gate) rather than an outcome.
Replacement: precedence Z1 > Z3 > Z4 > Z2; define "arm settles" = settles on all three axes; Z3 = at least one of K, V does not settle; Z4 = both settle and some arm's three X_j differ by more than N; Z2 = both settle and each arm's X_j agree within N; the S2 interval is reported (S-item), not part of Z2.

### 5. SHOULD FIX. CG5 cannot fail as written and states the wrong symmetry.
Text: "Arm V's region has the cubic symmetry of the soft-point set under the cyclic permutation ... No doubly soft point other than l = 0 lies in its closure."
Soft-point set symmetry is tetrahedral (cyclic + transpositions + even sign flips); inversion fails (above). The closure statement is true by construction (nearest-soft cells contain no other soft point) and says nothing; the thing that matters is that the cell's boundary passes through six electron nodes (`l = +-pi/3 e` at p = 0). Any symmetric-but-wrong indicator passes the cyclic test (e.g. "nearest of the doubly-soft points only" is exactly the cube, which is cyclic invariant). Replacement: "CG5: the lane's indicator equals a brute-force nearest-soft test in Rust over the full lattice `2 k_n + 4 pi m, |m| <= 2` on 10^6 fixed points except within 1e-9 of a tie; the cell volume is `(2pi/3)^3 - (2/3)(pi - 3a/2)^3 = 8.19` (a = 2 k from node_list), fraction of the zone 0.0330, reported to 1e-6 from the tetrahedra; the six electron nodes `l = +-pi/3 e` are listed as lying on the boundary."

### 6. SHOULD FIX. CP1 cannot be missed; CP2 is not a plant; CP3, CP4 are weak or ill-defined.
- CP1 "cube widened to |l_a| <= 0.7 pi": half-width 2.199 contains all six axis doubly-soft points (2.094) by 0.105 >> mu, plus the 4 off-axis soft points and the corner electron nodes `(+-pi/2)^3`; those carry G_delta = 0 (seen) so the argument is unchanged. The log is the full `L' = 6.349` per axis, step 0.0557 vs d(9) ~ 0.002: ratio ~1, always caught. A plant that cannot be missed tests nothing about the rule's sensitivity (finding 1c). Add graded plants: CP1b widen only the +x face to 0.7 pi (one axis point: `L' = (0.106, 1.266, 1.803)` cycled; per-axis steps 0.0009, 0.0111, 0.0158) with the stated result "settles flagged on the two axes with 1.27, 1.80; the 0.106 axis is reported"; CP1c a half-included axis point (a half-space cut through one axis point), expected `L' = 0.5 x (0.106, 1.266, 1.803)`.
- CP2 text: "must differ from it by more than N at k=11 ..., or the campaign says the two are not told apart" — a result that is allowed to be either is not a plant. Also arm F's aliased surface (LORENTZ3_AMEND3: surface weight doubling with mu, B1) may meet the cube; then CP2 carries a `1/mu` term in A and cannot be read. Replacement: CP2 "reported, no stake; if A carries a 1/mu term the plant returns 'not read'".
- CP3 "contact term dropped. Must move X by more than N": catches presence, not a wrong contact term (wrong sign, factor 1/2). Add CP3b: contact term x 1/2 (and x -1). N here is 2e-4 (finding 1d: should be >= 2.8e-3 if the resolution term is in); say the shift expected, or state "must exceed N at every axis".
- CP4 "control_list() in place of the beat under arm K. Its three X_j must differ by more than N": in the exploration the W wrapper is `W.get_or_init(|| whole_list(&beat_list()))` and `lorentz3_pt` refuses W for any list but the beat, i.e. for `control_list` or `beat_rev_list` the photon would silently remain the beat's. Define "photon W of a list" as `W_list(l) = U_list(l/2)^2` built from THAT list and have the lane/referee take the list; a plant that changes the electron's list but leaves the photon at the beat's mixes two defects. (Rev: tr of the reversed-order product is not tr of the forward product in general, so S4's photon is also not "the same".)
- CP5 "alpha changed by 1e-6 ... Must fail CG1": fine, but CG1 draws uniform random points; add 64 points within 1e-3..1e-5 of each of `l = 0`, `+-pi/3 e` (p-shifted) and the six axis points, at the staked p = +-0.8 mu e_j and z = Z, Z_B (cancellation near the peaks is where a lane differs from the referee). CG1 also lacks control/W.

### 7. SHOULD FIX. The readout assembly is under no gate for three frames.
`run_ad.sh` (the exploration lane) uses `vj = sin(nf * 0.8 mu)`; the Rust `big_b_piece` uses `v_j = vs_of(walk_matrix(list, p)).v[j]` (frames do not commute, so sin(3p) is only the leading behaviour; error relative ~ (3p)^2: 3.6e-3 at k=3, 2e-4 at k=5, 2.5e-6 at k=7; times B ~ 0.2: ~4e-5 at k=5, comparable to T). CG2 uses `frame_list()` (nf=1) only; CG1 is pointwise. Add "CG2b: beat/W, no cut, the lane's A and B_j at k = 3 and k = 5 against Rust `big_a_l_fast`/`big_b_l_fast` at T to 2T" (cheap; no cut so no staked quantity) and state the v_j used.

### 8. SHOULD FIX. CG3's test functions have only centred peaks, and the cut faces run through electron nodes.
Text: "`1/d` and `1/d^{3/2}`, `d = sum sin^2 l_a + m^2` ... on the zone and on arm K's cube". Both are peaked at 0 (and at the `{0,pi}^3` points in the zone). The production integrand also has half-peaks on the six face centres (electron nodes `l = +-pi/3 e + p`, p = +-0.8 mu e_j moves the peak across the face) and four interior electron peaks `(0.666)(+-,+-,+-)`. Add the same two functions centred at `(pi/3, 0, 0)` on the cube (half-ball on the boundary) and at an interior point, against an independent quadrature. Also note: for B_j the odd part divided by `v_j ~ 2.4 mu` picks up a face term that does not shrink with mu (O(1) flux through the face, cut-shape dependent); this is the mechanism by which `X_V - X_K` or a different half-width h in (0, 2pi/3) will differ, and it is why "one number" is overclaimed (finding 13). Add a plant CP6: cube half-widths 0.40 pi and 0.30 pi must settle and give X different by more than N (shape dependence is the finding, not a nuisance).

### 9. SHOULD FIX. Tolerances.
- CG4 "agrees between T = 1e-5 and T = 1e-4 to 1e-4": ten times looser than T and 4 T above the expected `d(11) ~ 5e-4` noise budget (20% of d(11)); the exploration's tol 1e-4 vs 1e-5 pieces agree to ~1e-6 (matrix.txt: delta 1.166088 vs 1.166088 at k=3). Replace: "agree to 2T = 2e-5".
- `3T` -> `(10/3)T` (finding 1e).
- Expected sizes at k=11 for arm K (remainder `a mu`: d = 4.6e-4; `mu ln mu`: 7.9e-4): noise on d is <= 4T = 4e-5 (5 to 9%), compatible with a ratio test at 0.25 vs 0.4 but not with an absolute floor of 3T on X.
- Missing-piece guard: boxcut.txt line 3 (`mu=0.0015625 ... A= ... delta= -0.260116`) printed a delta with A empty (the A piece did not finish). Gate: a missing or non-finite piece makes the whole row `not read`, never a delta.

### 10. SHOULD FIX. Blindness and Section 0.
- S2 is mostly a rerun: `0.2283` is the stake's own estimator (`x + d/3`) applied to the exploration's k=7 point (0.22577 + 0.00761/3 = 0.22831); the upper edge 0.2303 is the four-point `{1, mu, mu ln mu}` fit's intercept (0.23019). Only k = 9, 11 are new, and the interval ([0.2263, 0.2303]) covers both models (tail 0.0025 linear, 0.0044 mu ln mu); its lower edge asks for a tail > 5e-4, five times smaller than either model. It cannot fail unless a log appears (which finding 1 handles). "The three X_j agree within N" is a symmetry (1e-6 seen at k=7). Label S2 "extrapolation of seen points, not blind".
- S3's settle half follows from geometry: the cell is a subset of the cube, contains no doubly-soft point; `X_V = X_K - (4 regular tetrahedra)`. Only `X_V - X_K` is unseen; say so and drop "blind" for the settle clause.
- S5: "if it settles, differ by more than N": if photon B under K does not settle the item is vacuous and unreportable. B with no cut is already nearly flat (delta 0.7595 -> 0.7673 axis 0; 0.8111 -> 0.8320; 0.8026 -> 0.8172 from k=3 to 5) with axes 0.04 to 0.08 apart; the cut-reading is a modest extrapolation. Replacement: "S5 met iff B under K settles and its three X_j differ by more than N; not met otherwise".
- Section 0's seen list should add: (i) arm K's axes at k = 3, 5 agree to 1e-4, 9e-6; (ii) B without cut is nearly flat in mu with axes unequal (0.04..0.08, "at every regulator" holds for k<=5; D=2 rows at 0.0125, 0.003125 are unconverged); (iii) the no-cut W D=2/D=3 rows disagree (1.511 vs 1.343 at 0.003125): depth-cap dependence; (iv) the cell geometry above if the exploration computed it (`l3sdist*` exist). Not listed and worth listing as seen: X/3 = 0.0761 against 1Q's single-frame `D_C = 0.07648` (a 0.5% coincidence; the cuts differ, so not like for like).
- Pre-register that comparison: state "the beat's per-frame value X/3 is compared with D_C = 0.0764796 and with D_1 = 0.0775832", with a bar, before the run; otherwise it is a post-hoc reading.

### 11. NOTE. Definitions checked against the code.
- Photon W normalisation: `1/(4 sin(w_B/6))`: code path `photon_w_beat/3 -> w`, `sh = sin(w/2) = sin(w_B/6)`, `d0 = 0.25/sin(w/2)`, `c_part/c_hole` prefactor `0.25/sh`, `Z e^{i n w} = Z e^{i w_B}`. Matches. `w_B = 2 asin(sqrt(1 - s^2))` in [0, pi] with kink at s = 0 (omega_P(l/2) = pi/2). Small-l limit = frame photon: yes (`U_P ~ U_f^3`).
- "lower band of the beat matrix filled for three blocks": `band_from(suf_k[0])` is the lower band of the product `U_P(k)`; the frame-referred diagnostic (`LORENTZ3_FILL=frame`) is off unless the env var is set; require it unset in the gates.
- "its phase over a beat never exceeds pi, so the electron cannot trade a whole beat": true for the photon, but the aliasing condition (AMEND3: `Omega_P(-l) + 3 w(l) = 0 mod 2 pi`) with `3 w = w_B in [0,pi]`, `Omega in [0,pi]`: the sum is in [0, 2pi], equal to 0 or 2 pi only at (w_B, Omega) = (0,0) or (pi,pi). (0,0): doubly soft points whose electron node is gap-0 (s=+1: the origin, the `(0,+-1,+-1)` family); NOT the axis points (s=-1, sum = pi). (pi,pi): `l = p - k_n` for a gap-pi node `k_n` (s=-1) at which `s(l) = (1/2) Re tr U_P(l/2) = 0`. Equality is therefore isolated points, not a surface, but the stake asserts it without the check; replace the sentence with "the aliasing sum lies in [0, 2 pi] and reaches 0 or 2 pi only at isolated points; a pointwise check of `w_B(p - k_n)` at the 18 gap-pi nodes is part of CG1". (I did not evaluate it: no built binary prints w_B at a given l.)
- Arm V "nearest soft point": ties are the measure-zero bisector planes; the soft lattice is `2 k_n + 4 pi m` and includes points outside the zone and the 8 non-doubly-soft points; the stake should say so. Points outside the zone never become nearest for zone points near 0, so the cell lies inside `|l_a| <= pi/3`. "halfway to the nearest doubly soft points" holds only on the axes; four of the eight cube corners (odd-minus ones, distance 1.81 from 0) lie 0.50 from an off-axis non-doubly-soft soft point and are in the cube but not in the cell.
- Arm N "no cut" is the centred zone `[-pi, pi]^3` (LORENTZ1Q's arm C analogue); the integrand repeats on 4 pi (AMEND3), so say "centred, not the eight-image mean".
- The committed `lorentz3.rs` in this branch (wt-3cs) has no photon W; the exploration copy has `photon_omega` wrapping `LORENTZ3_WBAND` with the beat list hard-coded. The referee of CG1 has to be committed first (as a function of the list), else "the integrand is lorentz3.rs" refers to code that does not exist at the freeze commit.

### 12. NOTE. Gauge invariance and the Ward identity.
The pointwise vertex Ward identity (`ward_residual_l`) is independent of any cut; LORENTZ3B had it as a gate (GB3) and 3C has dropped it: restore it (20 random points, 1e-12). The INTEGRATED self-energy's gauge independence needs the whole periodic l-domain (the gauge term telescopes under a shift of l); a cut breaks that, so X is a Feynman-gauge number and would change with the gauge parameter. The stake fixes Feynman gauge but section 6 should say the cut result is not gauge-invariant and that X is a property of (photon W, cut shape, gauge). The cut also breaks the translation (shift) structure that relates A and B_j through Z1 = Z2; delta_j = A - B_j is not then a ratio of invariant quantities. State it.

### 13. SHOULD FIX. Section 6 overclaims.
Text: "Z2 says the beat has one regulator-free number for the interacting electron's speed against light's, the same in the three directions, for this photon."
- "one number": X depends on the cut shape (K vs V differ by four tetrahedra; half-widths between 0 and 2pi/3 all remove every doubly-soft point and should all settle with different X); "regulator-free" is guaranteed by construction (1R's law removes the log when no doubly soft point is in the region), so the content of Z2 is only that the construction works on the beat and that the instrument sees no log at L_res.
- "the same in the three directions": a symmetry of W and a cyclic-invariant cut; no-cut axes already agree to 1e-6. Not evidence for a physical alikeness; B (not cyclic invariant) is the contrast.
- Photon W was chosen after the exploration showed it makes the axes agree; section 0 says the exploration is not the reading, but the choice of W is post hoc (selected among W and B on the axes' behaviour). Say so in section 6.
- Underclaimed: it should say X is not gauge invariant and depends on the cut (findings 8, 12). It correctly says it does not decide that photon W is the world's photon.
Replacement for the Z2 sentence: "Z2 says that, with every doubly soft point of photon W removed by a cut, the beat's one-loop shift runs with no logarithm above L_res on the three axes and is the same on them (as the cyclic symmetry requires); its value is a property of (W, cut shape, Feynman gauge): `X_K` for the cube, `X_V` for the cell, and `X_V - X_K` measures the cut."

## Verdict
**Fix and re-review.** Blocking: 1 (rule and N), 2 (arm V integration and gate), 3 (S1), 4 (outcomes). The others are SHOULD FIX/NOTE and can be folded into the same rewrite. Items that can be left as they are: photon W definition and normalisation, the filling, the regulators, the extrapolation formula for pure `a mu`.
