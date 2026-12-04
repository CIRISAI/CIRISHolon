# LORENTZ-3C: the one-loop electron on the beat, with light on the beat's band and in its own cell

DRAFT 2, not frozen. Written 2026-12-03 **after** an exploration whose numbers are listed in section 0
and are not this campaign's reading; revised after its first review (`r-3c`, 13 findings, all taken)
and before any run under it. Records will be `conformance/unify/lorentz3c_runs/`. `LORENTZ3_STAKE.md`,
`LORENTZ1Q_STAKE.md` and `LORENTZ1R_STAKE.md` are used by reference where named. `LORENTZ3B_STAKE.md`
(held) is superseded: its photon is photon B below and it is not run on its own.

## 0. The question, and what has been seen

LORENTZ-1Q: on the single frame, with the photon held to its cell zone, the electron's one-loop speed
shift is regulator-free and differs by axis (`0.0697`, `0.0885`, `0.0712`, mean `D_C = 0.0764796`).
LORENTZ-1R: a shift runs as a logarithm exactly when the photon's reading gives weight to a point where
photon and electron are both soft. The beat cycles the three axes. The question: **on the beat, is there
a reading of the photon under which the electron's shift is free of the regulator and the same on the
three axes, and what is its value under each cut staked here.**

Seen before this stake (exploration on a GPU lane in scratch; `mu_k = 0.2 / 2^k`):

- Photon W, no cut, adaptive lane, `mu = 0.1, 0.025, 0.00625, 0.0015625, 0.000390625`: axis means
  `0.9615, 1.1662, 1.2834, 1.3587, 1.420009`; the three axes agree to `1e-6` at the last. With
  `6.349 ln(mu) / (16 pi^2)` added the steps are `0.149, 0.062, 0.020, 0.0055`.
- An earlier uniform grid on the same quantity disagreed between its depths by `0.04` to `0.5` below
  `mu = 0.025`; those rows are not used.
- LORENTZ-1R's sphere measurement (`64 x 128`) under photon W at the photon's soft points in the zone:
  `0` at `l = 0`, at the eight corners and at an off-axis soft point; at each of the six axis points
  `(+-2 pi / 3, 0, 0)` and permutations `G_delta = -(0.10568, 1.26572, 1.80322)`, the first on the point's
  own axis and the other two cycled; the sum is `-6.349` on each axis.
- Photon W on the cube of arm K at `mu = 0.1, 0.025, 0.00625, 0.0015625` (`k = 1, 3, 5, 7`): axis means
  `0.0969, 0.1873, 0.21816, 0.22577`; the axes agree to `6e-4, 1e-4, 9e-6, 1e-6`. `0.22577 / 3 = 0.0753`
  and the extrapolation `0.2283 / 3 = 0.0761` sit beside the single frame's `D_C = 0.0765`.
- Photon B, no cut, `mu = 0.1, 0.025, 0.00625`: the axes differ by `0.04` to `0.06`.
- The cell of arm V, by a reviewer's Monte Carlo: it is the cube of arm K less four corner tetrahedra,
  `0.0330` of the zone, invariant under the cyclic permutation of the axes and not under inversion.

Not seen: arm K at `k = 6, 8, 9`; any integral over the tetrahedra or the cell; any value on
`beat_rev_list()` or `control_list()` under a cut; photon B under a cut; any value on a cube other than
arm K's; the sphere measurement under any cut.

## 1. Definitions

**Electron, vertices, loop, readout.** As `LORENTZ3_STAKE.md` sections 1 and 2 on a list of three
blocks: lower band of the list's matrix filled, `Z = exp(-3 mu)`, `A(mu)` from
`(1/2) tr [Sigma(Z, 0) - Sigma(1, 0)]`, `B_j = i (c_j(p) - c_j(-p)) (0.5 / v_j)` at `Z_B = exp(-1.8 mu)`,
`p = +-0.8 mu e_j`, with `v_j` from `vs_of(walk_matrix(list, p))` (not `sin(3 p_j)`, which the exploration
used and which differs at order `p^3`); `delta_j = A - B_j`. A piece that is missing or not finite makes
its regulator "not read"; no `delta` is formed from it.

**Photon W of a list (the list's band, read every frame).** `s(l) = (1/2) Re tr U_list(l/2)`,
`w_B(l) = 2 asin(sqrt(1 - s^2))` in `[0, pi]`, phase per frame `w_B(l) / 3`:
`D(tau, l) = e^{-i (w_B / 3) |tau|} / (4 sin(w_B / 6))`, `tau` in frames, Feynman gauge. It is built from
the list in use: the reversed beat and the control list carry their own. At small `l` it is the frame
photon. `w_B(l) + Omega_list(k)` reaches `0` or `2 pi` only at isolated points, so the surface on which
LORENTZ-3's arm F traded a whole beat of quasi-energy is absent. It enters `lorentz3.rs` as a public
function of the list after this stake is frozen; the exploration's environment switch is not used.

**Photon B (one field per beat).** `LORENTZ3B_STAKE.md` section 1.

**Soft points.** The photon is soft at `l = 2 k_n + 4 pi m`, `k_n` the 36 nodes of the list
(`node_list`). A soft point is doubly soft where `-l` is again a node. For the beat, in the zone: `l = 0`;
the six axis points `+-(2 pi / 3) e_a` (doubly soft); four off-axis points `a (s_0, s_1, s_2)`,
`a = 0.4242 pi`, with an odd number of minus signs (not doubly soft); the eight corners (doubly soft).

**The regions.**

- **arm K, the cube.** `|l_a| <= pi / 3`, integrated as its own box (not as a weight on the zone). Its
  faces are halfway to the six axis points. Six electron nodes `l = +-(pi / 3) e_a` lie on its face
  centres at `p = 0`.
- **arm V, the cell.** The points whose nearest photon soft point is `l = 0`. It is arm K's cube less
  the four corner tetrahedra cut off by the bisector planes toward the four off-axis soft points
  `a s`: the part with `s . l > 3 a / 2` is removed, for each of the four sign patterns `s`. Every piece of arm V is the cube's piece minus
  the four tetrahedra's, each tetrahedron integrated by an exact map to a box. The tetrahedra contain no
  soft point and no node.
- **arm N, no cut.** The zone `[-pi, pi]^3`. The control that must run.

**Regulators, windows, reading, floor.** `k = 5 .. 9` (`mu = 0.00625 .. 0.000390625`), LORENTZ-1Q's.
`LORENTZ1Q_STAKE.md` section 1's paragraphs "Windows", "The reading and its floor", "Resolution" and
"The ratio" are used unchanged with the tool `lorentz1q WIN alt:<file>`: `Wa = {k = 5..8}`,
`Wb = {k = 6..9}`, `x_j(W)` and `L_j(W)` by the exact four-point solves, `K = -9.465`, and
`N_x = 3 max(|x_j(T) - x_j(10 T)|, |x_j(Wb) - x_j(Wa)|) + |K| max(|L_j(Wb)|, L_res)`, with the two
settings `T = 1e-5` and `10 T = 1e-4` on the piece (the reading is at `T`), and `L_res = 1e-3`: the
resolution LORENTZ-1Q found where the curve's higher terms are four times LORENTZ-1P's, taken because
the cube's seen points fit `a = -0.72`, `b = 0.27` in `a mu + b mu ln mu`, twice LORENTZ-1P's. So `N` is
`9.5e-3` or more: four per cent of the cube's value. An axis **runs** by LORENTZ-1Q's QR rule
(`L_j(Wa)`, `L_j(Wb)` of one sign, `|L_j(Wb)| >= 1e-4 + |L_j(Wa) - L_j(Wb)|`, `R_j >= 0.85`) and
**settles** otherwise, provided `|x_j(Wb) - x_j(Wa)| <= 1e-3`. An arm settles when its three axes do; its
value is `X = (1/3) sum_j x_j(Wb)` and its `N` the largest `N_x`. The steps `d(k) = x(k) - x(k - 1)` and
their ratios are reported against `0.5` (a remainder falling as `mu`) and `1` (a logarithm); they are
not the rule.

## 2. Instrument and gates

The integrand is `lorentz3.rs`. The integral is the adaptive GPU lane of the exploration (octree,
4-point Gauss cubed, kink-aware line rule on `s = 0`), committed with the records as source, with the
Rust integrand its referee.

- **CG1 (the lane against the referee).** For each of frame/F, beat/F, beat/W, beat/B, rev/W, control/W:
  256 fixed pseudo-random points, and 64 points at distances `1e-3 .. 1e-5` from each of `l = 0`,
  `l = +-(pi / 3) e_a + p` and the six axis points, at `p = +-0.8 mu e_j` and `z = Z, Z_B` for `mu` off the
  staked regulators (`mu = 0.004`): largest `|lane - referee| / max(1, |referee|) <= 1e-10`.
- **CG2 (the lane against the record).** `frame_list()`, frame photon, no cut, reproduces LORENTZ-1Q's
  arm C at `k = 5, 7, 9`: `A` and the three `B_j` to `1e-6`.
- **CG2b (the three-frame readout).** beat/W, no cut, at `mu = 0.1` and `0.025` (seen): the lane's `A` and
  three `B_j` at `T` against the Rust path (`sig_diff` and `sigma` integrals of `lorentz3.rs` with photon
  W, its own cubature) to `1e-3`, the Rust path's reach.
- **CG3 (exact integrals).** `1/d` and `1/d^{3/2}`, `d = sum_a sin^2(l_a - c_a) + m^2`, `m = 0.2 / 2^k`,
  `k = 0, 5, 9`, against an independent CPU quadrature written for the gate, to `1e-8`: centred at `c = 0`
  on the zone, on arm K's cube, on each of the four tetrahedra and on the cell; centred at
  `c = (pi / 3, 0, 0)` on the cube (a half peak on a face); centred at `c = (0.666, 0.666, 0.666)` on the
  cube and the cell.
- **CG4 (convergence).** Every piece of the reading agrees between `T` and `10 T` to `2e-5`.
- **CG5 (the cell).** The lane's cell (cube less four tetrahedra) agrees with a brute-force
  nearest-soft-point test in Rust over `2 k_n + 4 pi m`, `|m_a| <= 2`, on `10^6` fixed points of the
  cube, except within `1e-9` of a tie. The four planes and vertices are printed from `node_list`. The
  cell's volume from the tetrahedra is `(2 pi / 3)^3 - (2 / 3)(pi - 3 a / 2)^3`, `0.0330` of the zone.
- **CG6 (the sphere).** LORENTZ-1R's sphere measurement, `64 x 128`, at `l = 0` under photon W:
  `|G_delta,j| <= 2e-3` on each axis.
- **CG7 (Ward).** `ward_residual_l` on `beat_list()`, `beat_rev_list()`, `control_list()` `<= 1e-12` at 20
  fixed `(k, q)`.
- **CG8 (the axes).** On the beat under photon W, arm N: the three `delta_j` agree to `2e-5` at every
  regulator of the run. The integrand and the zone are invariant under the cyclic permutation of the
  axes, so a difference is a defect.
- **S1 as a gate (arm N runs at the measured slope).** Arm N is QR on each axis, kind log-like, with
  `L_j(Wb)` within `1e-3` of `-6.349 / (16 pi^2) = -0.04021` (the bar is `L_res`). Not blind: `k = 5, 7, 9`
  of arm N are seen. If it is not met the instrument does not reproduce the logarithm it measured
  point by point, and there is no reading.

## 3. Plants

- **CP1 every copy let back in.** Photon W on the cube `|l_a| <= 0.7 pi`. Must be QR on every axis with
  `L_j(Wb)` within `1e-3` of `-0.04021`.
- **CP1b one copy let back in (graded, blind).** Photon W on the box `l_0 in [-pi/3, 0.7 pi]`,
  `|l_1|, |l_2| <= pi / 3`: one axis point inside. By the sphere measurement the logarithm is
  `L_j = -(0.10568, 1.26572, 1.80322) / (16 pi^2) = -(6.69e-4, 8.015e-3, 1.1419e-2)` on axes 0 and the two
  others in the cycled order the measurement gives. Must be QR on the two axes with the larger
  coefficients, each `L_j(Wb)` within `1e-3` of its value. The third axis's `L_0(Wb)` is reported; it is
  below `L_res` and is not staked.
- **CP2 the frame photon in the cube.** Reported, no stake; if `A` carries a `1 / mu` term it is "not
  read".
- **CP3 the contact term halved.** Must move arm K's `x_j(Wb)` by more than `N` on every axis.
- **CP4 an axis broken.** `control_list()` with its own photon W on arm K's cube. Its three `x_j(Wb)`
  must not agree: largest difference above `N`, or an axis runs.
- **CP5 the lane.** One sub-step's `alpha` changed by `1e-6` in the lane only. Must fail CG1.
- **CP6 the size of the cube (blind).** Photon W on the cubes `|l_a| <= 0.30 pi` and `|l_a| <= 0.40 pi`
  (neither holds a doubly soft point other than `0`; the second holds the face nodes inside). Each must
  settle. Their `X` are reported against arm K's: this measures how much of the value is the cut's
  shape.

## 4. Staked, before the run

- **S2 (arm K settles; an extrapolation of seen points, not blind).** Arm K settles, and
  `X_K` lies in `[0.2188, 0.2378]`: `0.2283`, the seen points' extrapolation, with `N = 9.5e-3`.
- **S3 (the cell; blind in its value).** Arm V settles. `X_V - X_K` is reported; no value is predicted.
  That it settles follows from the cell lying inside the cube; the difference is what is unseen.
- **S4 (reversal; blind).** `beat_rev_list()` with its own photon W on arm K's cube settles and its `X`
  agrees with `X_K` within `N`.
- **S5 (one field per beat; blind).** Met if photon B on arm K's cube settles on all three axes and its
  three `x_j(Wb)` differ by more than `N`, or if one or more axes run while another does not. Not met
  otherwise.
- **S6 (the beat against the frame; pre-registered comparison).** `X_K / 3` and `X_V / 3` are compared
  with `D_C = 0.0764796`. Met for a region if `|X / 3 - D_C| <= N / 3`. The single frame's cut is the
  whole cell zone and these regions are a twenty-seventh of it, so the two are not the same reading;
  the comparison is fixed here so that it is not made after the fact.

## 5. Outcomes: exactly one, taken in this order

- **Z1 no reading.** A gate (S1 included) fails, or a plant does not return as stated.
- **Z3 the cut does not stop the running.** Arm K or arm V does not settle. The sphere measurement is
  then made at every soft point and node in the region and reported.
- **Z4 settles, not alike.** Both settle and, in one or both, the three `x_j(Wb)` differ by more than
  `N`. By CG8's argument this is a defect and is reported as one.
- **Z2 regulator-free and alike.** Both settle and in each the three `x_j(Wb)` agree within `N`. The
  values are `X_K` and `X_V`, each with its `N`.

S2 (its interval), S3's difference, S4, S5, S6 and CP6's values are reported met or not met and do not
change the outcome.

## 6. What it decides, and what it does not

Z2 says that on the beat, with photon W held to a region that excludes its doubly soft copies, the
interacting electron's speed against light's is free of the regulator and the same in the three
directions, with a value that is stated per region: `X_K`, `X_V`, and CP6's two cubes. The value is not
one number until a rule fixes the region; this campaign measures how far it moves with the region and
does not supply the rule. It is a Feynman-gauge value. It does not say the value is zero; the
exploration says it is not. Cancelling it by one setting of the walk is a further campaign and a
put-in, to be stated as such. It does not decide that photon W is the world's photon: arm F's finding
stands for a photon on the frame clock. Partners, the non-abelian part and the read are not included.
