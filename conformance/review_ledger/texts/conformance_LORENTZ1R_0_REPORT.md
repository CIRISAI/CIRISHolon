<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-03T19:12:17.603Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review1r/REPORT.md -->
# Review of LORENTZ1R_STAKE.md draft 1 (read-only; checks with loc.py at 45 digits, s = 1e-3, 1e-4, single process)

## Verdict
DO NOT FREEZE as drafted. Three blocking findings (B1 exact angles, B2 P1 cannot fire, B3 R4 not executable) and four
that must be fixed in the same edit (B4 B-column gap, B5 outcome rules for R2 to R4, B6 B_j sign/def, B7 grid points).
Everything else checks out; the table, R3's vertex table and the A column are right.

## What I verified and found correct
- Normalisation (hand): measure s^2 ds dOmega/(2 pi)^3 times g s^-3 = (1/8 pi^3) int g dOmega times (-ln mu). A = -int a gives
  +G_A; B = +int b gives -G_B. With g_A = (1-m)/8: G = (4 pi/8 pi^3)(-2/8) = -2/(16 pi^2). Unit = 8 g. OK. `dens` returns
  +d/dz (its docstring says "-d/dz"; the code and the prediction's L_A = +SA agree with the stake).
- d/dz of the kernel: at p=0, z=1, pref = 1/(2s), omega = w = s at the origin, dM/dz = pref/(omega+w)^2 (Pu+Pl) = 1/(8 s^3) 1,
  independent of n. -phi_out dM phi_in = +1/(8 s^3) (phi_out phi_in = -U Up = -1). With so = si = +-i sigma on m axes the
  term is -1 each: (1-m)/(8 s^3). The -phi_out M phi_in term is included correctly.
- R3 vertex table: rederived by hand from X(theta - pi/2) = i sigma X(theta) (so X' -> 0.5 1 on the shifted axis) and
  X(k - pi) = -X (so the partner's suffix/prefix X flips sign). All 12 entries match, including the sign of the surviving
  ones and that so = si. m = 3,2,2,1 correct.
- Numerics at the origin, s = 1e-4: A*8 = -2,-1,-1,0 on the four images for three different n (direction independent).
- P3's "must not change" holds: product terms of q are O(s^4) against O(s^2), a relative s^2 change, which touches only s^-1.
- At the seven points s^3 * density scales as s (points 1, 2, 7 on all images; point 4 on the shifted images) or s^3 (points 3,
  5, 6; point 4 unshifted), for A and all B_j, for n generic, n_0 = 0, and n_0 flipped. So the s^-3 coefficient is zero in
  every direction, lowest power of the density s^-2 or s^0.

## BLOCKING

### B1. "the shift enters exactly" is false in f64; the series are not Laurent series as computed
Sentence: "Sines and cosines of `alpha (c_a + 2 pi e_a) + alpha s n_a` are expanded about their constant angle, so the shift
enters exactly."
In f64, sin(pi) = 1.22e-16, cos(pi/2) = 6.1e-17, sin(2 pi) = -2.4e-16. Every constant term that must be exactly zero is
~1e-16 (the vector part of U on shifted images; the photon's 1-q = prod cos^2(l/2) at the seven points; the constant of
an - lu). The method needs the *lowest present order*, so a series whose true leading coefficient is 0 at s^0 and c s^1 at
s^1 becomes a series with leading coefficient 1e-16 at s^0: its quotient (1/(an-lu)), sqrt (vn, sqrt q(1-q)) and n = v/vn have
radius of convergence ~1e-16 and are garbage at any s. This kills the shifted images at the origin and every point of R2.
(Not caught at the unshifted origin because every constant angle there is exactly 0.)
Replacement: "The constant angle alpha (c_a + 2 pi e_a) (and l_a/2 of the photon, and alpha (k_a + l_a/2) of the vertices)
is an exact multiple of pi/4: it is held as an integer number of eighth turns, reduced mod 16, and its sine and cosine are
taken from an exact table (0, +-1 and +-sqrt(1/2), the last the one f64 constant) -- never from f64 pi. The series in s about
it use the angle-addition formulas on that table. A coefficient that is structurally zero is the exact zero."
and add to G1: "a series with a leading order above its first stored order is stored with that order, not as a small
number; a test with a constant term of 1e-16 must be refused or flagged."

### B2. P1 cannot fire: the contact term does not reach s^-3
Sentence: "P1 the contact term dropped: `B` of the unshifted image leaves `-2` on every axis."
contact = pref T, pref = 1/(2s), T = O(1): it is O(s^-1), its p-derivative O(s^-1). I computed b_j with and without the
contact at s = 1e-4 on the unshifted and the axis-0 image: identical to 4 decimals (3.5714, 2.2857, 0.1429 and 5.3571, 1.1429,
0.0714, x8 units). Dropping it changes nothing in R1, so the plant is a null plant mislabelled as one that "must change".
(It also means the stake never says that the contact term is irrelevant to ln mu; it should, as a result.)
Replacement for P1: "P1 the vertex term `so M si` dropped from L: A of every image becomes +1 (g_A = 1/8), and B_j of the
unshifted image leaves -2." (A is then 1/8 in every direction, so A = +1 unit on all four images; I did not run B for it, so
state B's changed-ness as 'changes', not a value.) Add as a separate staked statement: "P1b the contact term dropped
changes none of the sixteen entries to 1e-12."

### B3. R4 is not executable as written
Sentence: "`s^3` times the density from the referee's point (`L1PIECE_PHASE=product`, with the derivatives in `z` and `p`
taken by the series, not by differences: the comparison is of `L` and `S` themselves, order by order) agrees with the series
summed to its last kept order to `1e-9` relative at `s = 1e-3`."
The referee's point (f64) returns L and S, not derivatives; "density from the referee's point" needs a difference
(f64 noise 1e-13/H with H >= 1e-4, truncation H^2: never 1e-9), and the sentence forbids differences. "order by order" does
not mean anything for an f64 value. No tolerance is given at s = 1e-2. I cannot check `L1PIECE_PHASE` (outside the files
I was allowed), and at the seven points the referee's 1-q is a difference of order-one numbers (about 1e-18 at s=1e-3 for
m = 3), so R4 can only be at the origin and its images. Replacement:
"R4 the series against the integrand. At the origin, on each of the four images, at 64 directions and s = 1e-2 and 1e-3:
(a) the value parts of the series for L (loop) and S (loop + contact) at z = 1, p = 0, summed to the last kept order, agree with
the referee's `l1_point` loop and contact (L1PIECE_PHASE=product) to 1e-9 relative at s = 1e-3 and with error falling as
s^K (K the number of kept orders) between 1e-2 and 1e-3; (b) the dual parts (d/dz of loop, d/dp_j of S, dv_j/dp_j) agree
with the 45-digit central differences of `loc.parts` (H = 1e-18) to 1e-9 relative at s = 1e-3. Met where both hold at all
256 (direction, image) points, missed otherwise."

## MUST FIX in the same edit

### B4. R3 does not explain the B column; the stake should say so or close it
R3 as written derives only A = (1-m)/8 (and its vanishing of the cancellation). The B column: unshifted B = A; shifted:
B_j = A - 2 [axis j shifted]: B_0 = -3 on the axis-0 image (A = -1), -1 on the other axes; axes 0 and 1: B = (-2,-2,0), A = 0.
Nothing in R3 gives this. Also note the B density is *not* direction independent: at the origin, unshifted, 8 g_B,j(n) =
4 - 6 n_j^2 (checked at three n: 3.5714, 2.2857, 0.1429 for n = (1,2,3)/sqrt 14; -2, 4, 4 at n = e_x), average over the sphere
4 - 2 = 2 so G_B = 2, B = -2; axis-0 image: 8 g_B,0 = 6 - 9 n_0^2 (-3 at e_x, 5.3571 at n above; average 3). The whole numbers
arise only after the angular average (A is the only direction-independent one).
Fix: either add the sentence "R3 explains A only; the B column (B_j = A - 2 on a shifted axis j, A otherwise) is derived
by no argument in this stake and is staked by R1 alone", or stake the per-direction forms as part of R1:
"unshifted: 8 g_B,j(n) = 4 - 6 n_j^2 for j = 0,1,2, to 1e-9 at the grid directions", which is also the independent check
that the integrated whole numbers are not an accident (see B8).
Also the last R3 sentence ("the photon meets the electron's current only at the next order ... not protected") is an
explanation with no staked content; mark it as prose or delete it.

### B5. R2, R3, R4 have no met/missed rule; R2's "lowest power present" is not defined
R1 says "Met where all sixteen agree; missed where one does not". R2 ("integrates to zero ... and the lowest power ... is
reported"), R3 ("Staked, each entry to 1e-12") and R4 have none; "reported" alone is not an outcome. Replacement for R2:
"R2 the seven points. At each of the seven other points and each of the four images (28 combinations), for A and for each
B_j, the coefficient of s^-3 is below 1e-9 of the unit in modulus at every grid direction (hence its integral is zero). The
lowest order of s whose coefficient exceeds 1e-9 of the unit at some grid direction, per (point, image, density), is reported.
Met where all 112 vanish, missed otherwise." (Observed here: the lowest power of the density is s^-2 at points 1, 2, 7 on all
images and at point 4 on the shifted images; s^0 at points 3, 5, 6 and at point 4 unshifted. The prediction's "fall as s"
holds for the first group only; the second falls as s^3. State this, it is a mild correction to the prediction's wording.)
"Lowest power present" is only definable with a threshold; the sentence above supplies it. Add to R3: "Met where all
entries agree to 1e-12 (the 12 vertex entries, U = 1 on 4 images, and the four A values (1-m)/8); missed otherwise."

### B6. B_j's sign convention is not stated
The stake defines `b_j` and says "B_j carries -G_B,j" but never defines B_j. Add: "`B_j` is the integral of `b_j` over the
zone with the measure d^3 l / (2 pi)^3 (no sign), `A` is minus the integral of `a`; since int_mu^1 ds / s = -ln mu, `A` carries
+G_A and `B_j` carries -G_B,j." Also define dv_j/dp_j: "the dual part of the sigma_j component v_j of Up (band formula of
SPEC_L1 section 2 step 3), which is +1 at p = 0", and state that the real parts are integrated and the imaginary part of
every G is reported and is below 1e-9 of the unit (loc.py finds it zero to 1e-30 or so).

### B7. Grid directions must avoid the zeros of the leading coefficients
At the seven points 1 - q = prod cos^2(l_a/2) has leading coefficient (n_a/2)^2 per pi-axis; sqrt(q(1-q)) = |prod cos|
needs a sign choice per direction, and where n_a = 0 the series of 1-q is identically zero (sqrt of the zero series, not a
series of leading order 2m). A trapezoid in phi from phi_k = 2 pi k / 48 hits n_0 = 0 (phi = pi/2) and n_1 = 0 (phi = 0, pi),
exactly these degenerate directions; n_2 = cos theta is never 0 with 24 Gauss nodes. Add: "phi_k = 2 pi (k + 1/2) / n_phi
(no node has n_0 or n_1 = 0); the square root of a series takes the branch positive for s > 0 (sqrt(c^2 s^(2m) (1+..)) =
|c| s^m sqrt(1+..)); sqrt of the zero series is the zero series". (Numerically the density is smooth through n_0 = 0 at
s = 1e-3, 1e-4, so the point is only that the method must not divide by a leading coefficient that is zero.)

## Minor
- G1 lists "square root" once; list the cases the campaign uses: leading order 2 (vn, sqrt q at the origin), leading order 2m
  up to 6 with a perfect-square leading coefficient, the zero series, a quotient whose denominator has leading order 1 with a
  complex coefficient (an - lu), and a quotient by a series with leading order 0 equal to 1.
- G2: say what K is ("kept: K0 orders beyond the leading one, K0 the least for which all entries are stable, reported, and
  K0 + 2"). The s^-3 coefficient depends only on finitely many low orders, so the gate fails only if K0 is too small; that is
  its job, but then also stake that K0 is not larger than 8.
- G3: the integrand g(n) at the origin is a quadratic polynomial in n (checked: 4 - 6 n_j^2 etc.), so (24,48) is exact to
  roundoff and G3 at 1e-12 is sensible; at the seven points the s^-3 coefficient is zero so G3 is trivial there. The rational/
  |n_a| non-analyticity lives in the s^-2 coefficient, which is not integrated. (The stake never claims g is rational; fine.)
  Precision: R1 1e-9 and G2/G3 1e-12 of the unit are reachable in f64 if B1 is fixed (the s^-3 coefficient is built from
  leading orders; cancellations lose 2 to 3 digits, giving ~1e-13); without B1 they are not.
- G4 is declared "R1 and is not a second test": a gate that is not a test. Replace by a real one: "G4 per direction: g_A(n)
  and g_B,j(n) at 12 directions, all 4 images, agree with s^3 * `loc.dens` at s = 1e-4 and 1e-5 after one Richardson step in s
  to 1e-6 of the unit." (Independent of the integration; catches errors that cancel in the sphere average.)
- P2 "A on the axis-0 image leaves -1": it moves to -1.04 (6-point axis average; B_0 -> 2.96, B_1,B_2 -> 0.277; unshifted A
  stays -2). State "-1.04 to 0.01 and all of B_0, B_1, B_2 change by more than 0.1" so it can fail either way. P2's weights
  0.4/0.6 keep sum 1 so the unshifted image is unchanged (as observed), which is the control.
- P3: apply to the origin only ("q' = sum sin^2 can exceed 1 at the seven points, where sqrt(q(1-q)) is not real"); and the
  section-4 header "each must change the named entry" contradicts P3; say "P1, P2 must change ...; P3 must not".
- The stake's integrand has 1-q = prod cos^2 and ew = (1-2q, 2 sqrt(q(1-q))) with no min(q,1), the SPEC has the
  inclusion-exclusion q and q <- min(q,1). They agree algebraically; state "equal to SPEC step 4 to 1e-15 relative at the
  origin" so R4 compares like with like.
- "U = 1 at order s^0 on every image": true at the origin only; say so (at the other points U -> +-1 as the above scaling shows).
- R1 never says the images are separate (not averaged); the prediction's mean row is the arm-P figure and is not staked.