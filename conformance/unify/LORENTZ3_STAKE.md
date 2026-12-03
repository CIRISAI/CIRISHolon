# LORENTZ3 stake: does the beat of three frames keep the electron's limiting speed at one loop?

Frozen 2026-12-02, before any integral below is computed. An adversarial reader reviewed the draft
with pointwise checks kept off the staked points (no loop integral); its fixes are in sections 1 to 8
and were made before any run. Campaigns 44 and 79.
Module `engine/crates/holon-unify/src/lorentz3.rs` (the walk and vertex layer exists; the integral
layer is listed in section 9), tests `engine/crates/holon-unify/tests/lorentz3.rs`, results
`conformance/unify/LORENTZ3_RESULTS.md`.
Follows: `LORENTZ1_STAKE.md` with its amendments and `LORENTZ1_RESULTS.md` (single frame, QED loop:
`delta_f = 0.0775832` per `e^2`, per axis `0.0708, 0.0896, 0.0723`, `kappa = -3.063`, `kappa_gamma = 0`),
`LORENTZ2_STAKE.md` and its results (with partners `kappa = -6.5584`, per axis `0.1582, 0.1783, 0.1619`,
mean `0.1661`), `conformance/omega/BEAT_CYCLE1_RESULTS.md` (beat P: 36 simple nodes, exact screw
symmetry, speed 3 cells per beat on the axes at the origin) and `NODES_READ1_RESULTS.md` (the origin is
the one node the read leaves alone; its open line is this campaign).

## 0. The question

On the single frame the electron is slower than light at one loop. LORENTZ-3 asks the same question on
the beat: the frame run three times with the axes cycled, `P = F(2,0,1) F(1,2,0) F(0,1,2)` in matrix
order (`beat_list()`, fifteen sub-steps, entry 0 applied last). The single frame has a different whole-step
axis from the other two, which is the 24 percent anisotropy of `delta_f,j`. The beat gives every axis the
same schedule (screw symmetry, `screw_residual` 3.3e-16). The campaign measures whether the cycling
removes, reduces or leaves the one-loop slowing.

Scope: QED only. The comparator is the single frame's QED number `delta_f = 0.0775832`, called `D_1`.
Partners, the non-abelian part and the read are not in this campaign (section 8).

Units and conventions are LORENTZ1's: cell = 1, frame = 1, hbar = 1, bare speed 1 cell per frame, all
per `e^2`, `kappa = 4 pi^2 (c_e - c_gamma)/e^2`. The beat fugacity is `Z`, the frame fugacity `z`, and
`Z = z^3`. Beat speed `3` cells per beat is speed `1` cell per frame.

## 1. The link field (reasoned, and fixed)

One U(1) link per half-cell hop. A sub-step with hop weight `alpha = 1/2` crosses one link. A sub-step
with `alpha = 1` crosses one link of length alpha. The link
variable of a sub-step is `A_s = (chi(x+alpha) - chi(x))/alpha` under a gauge shift `chi`, so for a
mode of momentum transfer `q` the gauge shift of the sub-step's variable is `i qhat_s chi` with

`qhat_s = (2/alpha_s) sin(alpha_s q_a / 2)`: `4 sin(q_a/4)` for `alpha = 1/2`, `2 sin(q_a/2)` for `alpha = 1`.

Every sub-step has its own vertex and its own `qhat_s`. The momentum-space photon vertex of the
first-order coupling is `lorentz3::vertex_spatial_l`, the sum over the sub-steps of axis `a` of
`-T_s`, `T_s = P_s(k+q) X'_s(k_a + q_a/2) S_s(k)`, with `X'` the derivative of
`X = cos(alpha p) - i sin(alpha p) sigma_a` at the hop midpoint momentum, `P_s` the factors left of the
insertion carrying `k+q`, `S_s` those right of it carrying `k`. This is LORENTZ1's vertex for the single
frame (test T2, `1e-13`), now applied to every sub-step of every weight.

Why this is the field: the Ward identity `X(p+q) - X(p) = qhat_s X'(p+q/2)` holds hop by hop, so
`sum_s qhat_s (-V_s) = U(k+q) - U(k)` telescopes exactly over any list. A single `qhat` per axis
breaks it, because on the beat each axis has hops of both weights (tests T4, T5). The scalar vertex is
`-i U(k)` for a potential constant over the beat (`vertex_phi_l`) and `vertex_phi_frame` for a potential
on one frame.

Not run, named: a field per half-cell link with the whole hop's phase the average of its two links
gives the whole-hop vertex `cos(q_a/4)` times the midpoint vertex. The same telescoping holds with the
single `4 sin(q_a/4)` per axis: the two-half-links variant gives the same product qhat times vertex and
differs in the vertex alone. It differs from the per-hop field by `O(q^2)` in the whole-hop
vertex and is not LORENTZ1's, so G1 excludes it from this campaign.

Inherited mismatch, stated: the photon's dispersion uses `sin^2(l_j/2)` on every axis as in LORENTZ1,
while the fermion's hops are half and whole on every axis of the beat.

Gate **G2** (Ward): `ward_residual_l` at rounding (`<= 1e-12` in the max-norm, 20 random `(k, q)`) on
`frame_list()` and `beat_list()`, and with the frame-resolved field (section 3) the same telescoped
identity summed over frames and the temporal links, `<= 1e-12`.

## 2. The photon clock: two arms

**Arm F (primary).** The photon propagates on the frame clock and is the same photon as LORENTZ1:
`sin^2(w/2) = S1 - S2 + S3`, Feynman gauge, `D(tau, l) = e^{-i w |tau|}/(4 sin(w/2))`, `tau` in frames, the
scalar potential and three spatial components as LORENTZ1 section 2. The electron runs on the beat.
Arm F is primary because nothing about light is changed, only the electron's schedule, so any shift
against LORENTZ1 is the schedule's.

The photon field is constant over one frame and independent between frames. A beat sees three photon
times `m = 0, 1, 2` (the `frame` label of `Sub`). The vertex of photon component `a` at time `m` acts on
the sub-steps of frame `m` only; the scalar component at time `m` is `vertex_phi_frame(list, m, q, k)`.
Two vertices at times `m`, `m'` are joined by `D` of their frame separation (section 3); the fermion
between them is the beat's partial product. The contact term joins two sub-steps of the same frame
(`D(0)`); two vertices on different frames are the loop, not a contact.

**Arm B.** The photon is rebuilt on the beat clock: the walker `W_P(l) = U_P(l/2)^2`, `U_P` the beat
matrix, with eigenphase `w_P(l) = 2 omega_P(l/2)` per beat. The whole-beat photon is

`D_B(tau_B, l) = e^{-i w_P(l) |tau_B|} / (4 sin(w_P(l)/2))`, `tau_B` in beats, `w_P = 2 omega_P(l/2)`,

so the denominator is `4 sin(omega_P(l/2))`. The field is the whole-beat field, one field over the
three frames: the vertices are `vertex_spatial_l` and `vertex_phi_l`, and G2 is the plain Ward residual.
The denominator vanishes where `omega_P(l/2) = pi`, a surface in the zone; the instrument reports the
integrand's weight on it and excludes a ball of radius `0.45 mu` around it (G6). Arm B has the same
aliased channel as arm F (section 3). Arm B is reported with arm F; it is not graded. Beat P has nodes
inside the half-zone (`l/2` at `(0.212, 0.212, -0.212) pi` and its like, and at `(1/3, 0, 0) pi`
cycled), so the arm-B photon has soft and threshold points that arm F does not. The instrument reports
the contribution of a ball around each (section 5, G6).

**Fit variable (arm F).** `Z = exp(-3 mu)` for `A`, the beat quasi-energy being 3 times the frame's.
The frame fugacity is `z = Z^{1/3} e^{2 pi i n/3}`, `n = 0, 1, 2`. The three cube-root branches are the
three frame-phases of one beat pole. The principal branch `n = 0` (`z = e^{-mu}`, real, below threshold,
loop real) is staked and fitted. The branches `n = 1, 2` are computed on the control integrals of one
`mu` and reported; they are not fitted.

`A(mu) = -[(1/2) tr Sigma(Z,0) - (1/2) tr Sigma(1,0)]/(Z - 1)`.
`B_j` is defined from the part of `Sigma` odd in `p`, at `Z_B = exp(-3 * 0.6 mu)`, `p = 0.8 mu e_j`
(the same Euclidean invariant `P^2 = mu^2` in frame units as LORENTZ1 amendment 4):

`B_j(mu) = [tr(s_j Sigma(Z_B, +p)) - tr(s_j Sigma(Z_B, -p))] / (2 * 2i * v_j(p))`,

`v_j` the beat's `v` along `j` (`vs_of`). On the single frame the p-independent part of the sigma trace
vanishes and the definition reduces to LORENTZ1's. On the beat the p-independent sigma part is the node
shift, reported separately as `d` along `(1,1,1)` (section 4). This odd-part definition is primary
because it removes the node shift from the speed by construction.
`delta_f,j = A - B_j`, extrapolated `mu -> 0` by LORENTZ1's fit
`{1, mu, mu ln mu, mu^2}` on `mu in {0.025, 0.05, 0.1, 0.2}`, accepted when it agrees with the
three-term fit `{1, mu, mu ln mu}` on the three smallest to `1e-3` in the intercept. Speed along `j`
is `(1 + B_j)/(1 + A)`. `D_P = (1/3) sum_j delta_f,j` on the forward beat, arm F. The term `1/mu` is
added to the reported fits of `A` as a diagnostic only (section 3); it is not part of the accepted fit.

## 3. The loop on the beat, written as a definition

`Sigma(Z, p) = e^2 int_{[-pi,pi]^3} d^3l/(2 pi)^3 [ sum_{m,m'} Sigma^loop_{m m'} + sum_m Sigma^c_m ]`,
`k = p - l`. The loop term joins the out-vertex at photon time `m` to the in-vertex at `m'` through the
beat propagator `(Z - U_P(k))^{-1}` with the partial products of the beat between them and the photon
factor `D(tau)` of the frame separation. The sign rule `eps_0 = -1`, `eps_i = +1` and the
Feynman assignment (particle pole inside, hole pole outside, the lower band filled at every `k`) are
LORENTZ1's. The frame-frequency integral is done by residues; the closed form is derived by the
integral-layer writer from this definition and gated by closing inside against outside (G3).

Photon time structure, all three stated:
(i) The sum runs over beats: the two vertices are separated by `tau` frames, `tau = 3 Dn +` (the
difference of their time positions in the list), all `Dn` included.
(ii) For `Dn = 0` and different frames both time orderings are included.
(iii) `tau` is counted from the time position in the list (the leftmost entry is the latest in time),
never from the frame label: `beat_rev_list` keeps labels with blocks, so labels are not times.
The statement: `tau` is the number of frames elapsed between the two vertices, counted from list position
(leftmost entry latest); `D(tau) = e^{-i w |tau|}/(4 sin(w/2))`; the frame fugacity `z^(frames elapsed)`
multiplies the electron line.

Gauge convention for the frame-resolved field: `phi_m` sits on the time link after frame `m`. Under a
gauge function constant per frame, `c_m`, the spatial shift is `qhat_s c_m` and the temporal shift is
`(c_m - c_{m-1})`; the telescoped sum gives `c_2 U(k+q) - c_{-1} U(k)`. The frame-resolved Ward gate G2
uses this convention (the reviewer's off-point check: `9e-16` with it, `2.3` with the opposite sign).

Aliased channel. The beat has a frame-aliased channel, `omega_P(-l) + 3 w(l) = 0 mod 2 pi`, a
two-dimensional surface in the zone that the single frame does not have (the reviewer's scan off the
staked point found it along `(1,0,0)` at `|l| = 1.68` and along `(1,1,1)` at `1.107`). The instrument
reports the integrand's weight on this surface and the `1/mu` coefficient of `A`; a `1/mu` term in `A`
is B1.

Nodes: the beat has 36 simple nodes, with gaps 0 and `pi`. The nodes at gap `pi` are inverted relative
to the origin as on the single frame. Theorem T1 of LORENTZ1 (`U(k + pi e3) = -U(k)`, static
polarisation zero) does not carry over, because the beat has no such shift symmetry. The integral layer
computes `Z_E`, `Z_B` of the beat in a reported piece (section 4, R2); `kappa_gamma` is reported from it
and `kappa = kappa_gamma - 4 pi^2 D_P` is stated beside it.

## 4. The reversed-beat arm (its own arm)

The forward beat is `P = F(2,0,1) F(1,2,0) F(0,1,2)` (`beat_list()`). The reversed beat has the same
three frames in the opposite order: `Rv = F(0,1,2) F(1,2,0) F(2,0,1)`, a new list `beat_rev_list()` with
the block order reversed and the frame labels kept with their blocks. Each frame is a palindrome, so
reversing the blocks reverses the sub-step order. Exact identity, checked by a free gate (G7):
`Rv(k) = P(-k)^{-1}`, since `F(k)^{-1} = F(-k)` for a palindromic frame.

For each of `P` and `Rv` the loop of sections 2 and 3 is run on the same `mu` points, same
tolerance, same fit. Observables, per axis `j` and along `n = (1,1,1)/sqrt 3`:
- `delta_f,j(fwd)`, `delta_f,j(rev)`; `even_j = (fwd + rev)/2`, `odd_j = (fwd - rev)/2`.
- the position shift of the origin node: `p*_j = -i (1/2) tr(s_j Sigma(Z, 0)) / 3` at `mu -> 0` (the zero
  of `Z - U_P(p) - Sigma`, with `1 - U_P(p) = 3 i p . sigma` at the origin), by the same four-term fit;
  `d_fwd = p*(fwd).n`, `d_rev = p*(rev).n`, `even = (d_fwd + d_rev)/2`, `odd = (d_fwd - d_rev)/2`.

The shift of the origin node along `(1,1,1)` is forbidden on the single frame by symmetry (the
`sigma` part of `Sigma(1,0)` is odd under `l -> -l`, LORENTZ2 T2). On the beat it is allowed, because the
beat is a different walk. The instrument reads it at `Z = exp(-3 mu)`, not at `Z = 1`, where the
cubature stalls on the face singularities (LORENTZ1 amendment 4).

Gate G8 (section 5) decides what the reversed arm measures. If G8 passes, the sector-odd part of the
speed shift is zero by symmetry at one loop, the node shift satisfies `p*_rev = -p*_fwd`, and the
reversed-beat arm measures the node shift alone: its sector-odd part is `2 d_fwd`, reported with its
floor `N_x`. If G8 fails, the sector-odd speed part is measured and sub-branches a and b of section 7
apply. Nothing is staked about the sign or size of `d_fwd`.

## 5. Gates (tests in `tests/lorentz3.rs`; integral gates are `#[ignore]`d pieces, one file per piece)

Noise floor. For a quantity `x`, `N_x = 3 * max( |x(tol 1e-5) - x(tol 3e-6)|, |x(4-term) - x(3-term)| )`
with the two cubature orders `1e-5` and `3e-6` (absolute per `e^2`, LORENTZ1 amendment 5) and the two
fits of section 2, taken at the extrapolated value. `N` without a subscript is the largest `N_x` over the
three axes of the same arm. `N` is numerical only; it does not include the ball truncation or the
aliased channel. Every "within the noise floor" below is a comparison against this rule.

- **G1 (single frame through the new path).** `frame_list()` through the integral layer, arm F, reproduces
  LORENTZ1's stored pieces `A`, `B_0`, `B_1`, `B_2` at the four `mu` to `1e-7` (the agreement
  LORENTZ2 held between its two orders), and the intercepts `0.0775832` (axis mean) and
  `0.0708, 0.0896, 0.0723` (per axis) to `1e-6`, and `kappa = -3.063`. No new integral is quoted before
  this passes.
- **G2 (Ward).** Section 1. Residual at rounding, `<= 1e-12`, frame and beat, and the frame-resolved
  residual with the gauge convention of section 3. Pure-gauge factorisation
  (LORENTZ1 W3): the contribution of the longitudinal part of a general covariant-gauge photon to
  `A - B_j` vanishes to `1e-6` at `mu = 0.2` on the beat, so `delta_f,j` does not depend on the gauge
  parameter. This needs the integral layer's `gauge_l` (section 9).
- **G3 (coupling and closing).** Inside and outside contour closings agree pointwise to `1e-12` and
  integrated to `1e-7` at `mu = 0.2`. The coefficient of `ln(1/mu)` in `A` (fit `{1, ln mu, mu, mu ln mu}`
  on the four `mu`) lies within 15 percent of `1/(8 pi^2) = 0.012665`, the Feynman-gauge value;
  LORENTZ1's measured coefficient was `0.01394`. The gated quantity is the ratio of the beat's
  coefficient to the single frame's, which lies in `[0.80, 1.25]` (the bars LORENTZ2 used). The
  coefficient of `ln(1/mu)` in each `delta_f,j` has magnitude `<= 0.1/(8 pi^2) = 1.27e-3`, so the
  logarithms cancel in the shift.
- **G4 (cubature convergence).** The `3e-6` and `1e-5` pieces agree to `1e-6` in the intercept of each
  `delta_f,j`, for each of `P` and `Rv`, and boxes at the depth cap are reported.
- **G5 (threefold symmetry).** The screw symmetry guarantees, up to `O(mu)` and cubature noise, that on
  beat P the three `delta_f,j` agree within `N`: `max_j - min_j <= N`.
  The screw maps axis `j` to `j+1` with the frame label cycled, and the near-origin spin rotation is a
  constant `R`, so the trace part and the `s_j` projections are invariant. The single frame does not
  pass this (`0.0708, 0.0896, 0.0723`, spread `0.0188`).
- **G6 (the other nodes and the aliased surface).** The loop integral runs over the whole zone, and the
  35 other nodes enter as intermediate states of the fermion line, not as a fitted region. Only the
  origin node's pole is read (`A`, `B_j` at `p` near 0). `lorentz.rs` gives no regulator for the 35: its
  `integrate_with_balls` has centres `l = 0` and `l = p` only, and the rest is adaptive cubature with a
  depth cap of 20. The integral layer therefore adds a centre `l = p - k_n` for each node `k_n` of the 36
  (and for arm B the photon's own nodes), with the ball radius `0.45` times the distance to the nearest
  other centre. Every ball is capped at radius `0.45 mu`. The nodes other than the origin are soft peaks
  of width `mu` for `mu > 0`, integrable; only the origin's pair (`l = 0` and `l = p`) is singular. The
  instrument reports, for each ball, its contribution to `A` and to `B_j` at each `mu` against that of
  an equal-volume ball at a regular point, and the boxes at the depth cap in it. A ball whose
  contribution exceeds `N` is named in the result with its node; the node's gap (0 or `pi`) tells whether
  a threshold opens there. For the aliased channel of section 3 the instrument reports the integrand's
  weight on the surface `omega_P(-l) + 3 w(l) = 0 mod 2 pi` and the `1/mu` coefficient of `A`; a `1/mu`
  term in `A` is B1.
- **G7 (reversal identity).** `Rv(k) = P(-k)^{-1}` to `1e-13` at 20 random `k`; `omega_of` of the two
  lists agree at `k` and `-k`.
- **G8 (reversal covariance), pointwise, no integration.** The `Rv` integrand equals the image of the
  `P` integrand under `k -> -k` with inversion and `sigma_y` conjugation, at 20 fixed `(l, p)`, to
  `1e-12`. If G8 passes, the sector-odd part of the speed shift is zero by symmetry at one loop, the node
  shift satisfies `p*_rev = -p*_fwd`, and the reversed-beat arm measures the node shift alone: its
  sector-odd part is `2 d_fwd`. If G8 fails, the sector-odd speed part is measured and sub-branches a
  and b apply as in section 7.

## 6. Plants

Every plant names the gate it convicts.
- **P1 contact term dropped.** The sum of contact terms removed from `Sigma`. Convicts G2 (pure-gauge
  factorisation): the longitudinal part no longer factorises; the integrated
  trace of `Sigma(1,0)` is reported with and without it, and the plant must show a difference above `N`.
- **P2 control list.** `control_list()` (two equal frames then one cycled) through the same code.
  Convicts G5, through the screw residual: the three per-axis shifts differ by more than `N`, and the
  screw residual of the control list (`1.54`) is far above the beat's `3.3e-16`.
- **P3 one `qhat` per axis.** `ward_residual_axis_l` in place of `ward_residual_l`. Convicts G2: it
  must fail at the third-order size already measured, `1.78e-5, 1.44e-4, 1.15e-3` at `|q|` near
  `0.1, 0.2, 0.4` (ratios 8.10, 7.95), and pass on the single frame (`<= 1e-12`).
- **P4 closing swapped.** The inside and outside closings exchanged (particle pole outside, hole pole
  inside). Convicts G3 (inside against outside, pointwise).
- **P5 photon terms dropped.** The `Dn >= 1` photon terms removed from the sum over beats. Convicts G2,
  the frame-resolved residual.
- **P6 reversal broken.** The sub-steps reversed inside one frame only. Convicts G8.

## 7. Staked outcomes: exactly one branch each

`D_P` is the beat's axis-mean `delta_f` (forward, arm F, principal branch). `D_1 = 0.0775832`. Cell edges:
`0.9 D_1 = 0.0698249`, `0.5 D_1 = 0.0387916`, and the noise floor `N` of the beat arm. A central value
within `N` of `0.9 D_1` or `0.5 D_1` is reported as lying on the edge; the branch letter is set by the
central value. `N` is numerical only; it does not include the ball truncation or the aliased channel.
B2 to B5 apply only if B1 is not taken.

- **B1 a gate fails, no reading.** Any of G1 to G8 fails, a plant is not detected, or `A` carries a
  `1/mu` term.
- **B2 the cycling does not help.** Gates pass and `D_P >= 0.9 D_1` (including `D_P > D_1`, a worse
  slowing).
- **B3 smaller by 2 or more, resolved from zero.** `D_P <= 0.5 D_1` and `|D_P| > N`. A negative `D_P`
  beyond `N` (the electron faster) is in B3 and is reported with its sign.
- **B4 consistent with zero.** `|D_P| <= N`.
- **B5 smaller, by less than 2 and more than 10 percent.** `0.5 D_1 < D_P < 0.9 D_1`.

Sub-branch for the sector-odd part (given B2, B3, B4 or B5): **s** G8 passes: the odd speed part is zero
by symmetry, and `d_fwd` is reported with its floor; **a** G8 fails and `max_j |odd_j| <= N` (the
reversed beat gives the same speed shifts to the floor); **b** G8 fails and `max_j |odd_j| > N` (the
sector-odd part is resolved, its sign and size reported per axis). The origin node's shift along
`(1,1,1)` is reported beside the letter: `d_fwd`, `d_rev`, `even`, `odd`, each against its own `N_x`.
The letter is decided on the speed shifts and on G8. Arm B and the branches `n = 1, 2` are reported and
not branched.

The branches grade `D_P`, the electron's shift alone. `kappa_gamma` enters
`kappa = kappa_gamma - 4 pi^2 D_P` and is reported, not branched; theorem T1 does not apply on the beat.
No value of `D_P` is predicted. The beat averages the whole-step axis, so the spread G5 is staked to
vanish; the mean is a number to be measured.

## 8. What it decides, and what it does not

It decides the electron's speed at one loop in QED on this beat, arm F, against the single frame's QED
value, and whether the speed shift carries a part that reverses with the order of the frames.
It does not include the partners (LORENTZ2's loop on the beat is owed), the non-abelian part or the read.
B4 says the beat's one-loop electron shift is below `N`, with `kappa_gamma` reported beside it: higher
loops, the partners and the read are open. B2 says the grid's schedule, the cycling of the axes, is not
what restores the speed. B3 and B5 say the cycling reduces the slowing and name the remainder. Branch
letter b of the odd part says the order of the frames is itself a variable of the physics, and the single
frame has no such variable.
The beat's `kappa_gamma` is reported from R2 (the beat's static polarisation), since T1 of LORENTZ1 does
not apply to it; `kappa = kappa_gamma - 4 pi^2 D_P` is then stated.
Against the laboratory bounds (5e-21) only an exact zero matters. B3, B5 and a B4 at the instrument's
floor leave the electron's shift fourteen or more orders above them. QED alone is not the frame's
content: the partners more than double the single frame's slowing.

## 9. What the integral layer needs (to be written in `lorentz3.rs`)

Exists: `Sub`, `frame_list`, `beat_list`, `control_list`, `walk_matrix`, `vs_of`, `omega_of`,
`vertex_spatial_l`, `vertex_phi_l`, `vertex_phi_frame`, `contact_pair_l`, `ward_residual_l`,
`ward_residual_axis_l`, `screw_residual_list`. Missing:

- `pub fn beat_rev_list() -> Vec<Sub>`: blocks of `beat_list()` in reverse order, labels kept.
- `pub fn vertex_spatial_frame(list: &[Sub], m: usize, a: usize, q: [f64;3], k: [f64;3]) -> M2`:
  `vertex_spatial_l` restricted to the sub-steps with `frame == m`.
- `pub fn contact_pair_frame(list: &[Sub], m: usize, a: usize, q: [f64;3], k: [f64;3]) -> M2`:
  `contact_pair_l` restricted to the slots of frame `m`.
- `pub fn contact_phi_frame(list: &[Sub], m: usize, p: [f64;3]) -> M2`: the scalar seagull per frame;
  LORENTZ1 has it as `+(1/2) U(p)`.
- `pub fn ward_residual_frame_l(list: &[Sub], q: [f64;3], k: [f64;3]) -> f64`: the telescoped
  identity with a field varying frame by frame, spatial and temporal links, in the gauge convention of
  section 3.
- `pub fn beat_propagator(list: &[Sub], z: C, k: [f64;3]) -> M2` and band data of `U_P(k)` at `k`:
  `Band`-like struct (`pu`, `pl`, `lu`, `ll`) from `vs_of`, as `lorentz::band` does for the frame.
- `pub fn sigma_loop_l(list: &[Sub], z: f64, p: [f64;3], closing: Closing, l: [f64;3]) -> M2`:
  the double sum over `(m, m')` and beats with `D(tau)` at fugacity `z`, residues by section 3;
  `pub fn sigma_contact_l(list: &[Sub], p: [f64;3], l: [f64;3]) -> M2`.
- `pub fn sigma_l(list: &[Sub], zb: f64, p: [f64;3], closing: Closing, o: &Opts, tol: f64, centres: &[[f64;3]]) -> SigmaVal`
  over `integrate_with_balls`, `centres` from `node_centres(list, p)` below.
- `pub fn big_a_l(list, mu, o, tol)`, `pub fn big_b_l(list, j, mu, o, tol)`, `pub fn node_shift_l(list, mu, o, tol) -> [f64;3]`.
- `pub fn node_centres(list: &[Sub], p: [f64;3]) -> Vec<(f64 /*radius*/, [f64;3])>`: the 36 nodes by the
  closed-form search of `nodes_read1`, `l = p - k_n`, radii by G6.
- `pub fn photon_clock_f(l: [f64;3]) -> f64` (`photon_omega(1.0, l)`) and
  `pub fn photon_clock_b(list: &[Sub], l: [f64;3]) -> f64` (`2 * omega_of(walk_matrix(list, l/2))`).
- `pub fn gauge_l(list, variant, zeta, l, k, p) -> (M2, M2)`: the longitudinal factorisation for G2.
- `pub fn polarization_l(list, field, axis_q, q, o, tol)`: the beat's `Z_E`, `Z_B` for `kappa_gamma` (R2).
- `pub fn noise_floor(lo: &[f64], hi: &[f64], fit4: &[f64], fit3: &[f64]) -> f64` as section 5.
- `pub fn reversal_covariance_residual(l, p) -> f64`: the G8 pointwise comparison.

Pieces (one file each under `conformance/unify/lorentz3_runs/`): `A_<arm>_<walk>_mu<mu>`,
`B{0,1,2}_<arm>_<walk>_mu<mu>` for `arm in {F, B}`, `walk in {single, fwd, rev}`, `mu` of section 2, at
`1e-5` and `3e-6`; `T2_<walk>`, `out_A_<walk>_mu0.2`, `ball_<walk>_<node>_mu<mu>`, `branch_n{1,2}_mu0.2`,
`P1_*` to `P6_*`. A summariser `analyse_lorentz3` writes `lorentz3_runs/SUMMARY.txt`: the table of
`A`, `B_j`, `delta_f,j`; the extrapolations; the gates; the plants; the branch.

Run commands, one job at a time, low priority:
`CARGO_BUILD_JOBS=4 nice -n 10 cargo run --release -p holon-unify --example lorentz3 -- single`
`CARGO_BUILD_JOBS=4 nice -n 10 cargo run --release -p holon-unify --example lorentz3 -- F`
`CARGO_BUILD_JOBS=4 nice -n 10 cargo run --release -p holon-unify --example lorentz3 -- rev`
`CARGO_BUILD_JOBS=4 nice -n 10 cargo run --release -p holon-unify --example lorentz3 -- B`
Fast tests: `CARGO_BUILD_JOBS=4 nice -n 10 cargo test --release -p holon-unify --test lorentz3`.
