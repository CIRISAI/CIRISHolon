# LORENTZ-3C: the one-loop electron on the beat, with light on the beat's band and in its own cell

DRAFT, not frozen. Written 2026-12-03 **after** an exploration whose numbers are listed in section 0 and
are not this campaign's reading. What is staked here is what that exploration did not compute. Records
will be `conformance/unify/lorentz3c_runs/`. `LORENTZ3_STAKE.md`, `LORENTZ1Q_STAKE.md` and
`LORENTZ1R_STAKE.md` are used by reference where named. `LORENTZ3B_STAKE.md` (held) is superseded by
this file: its arm is arm B below, and it is not run on its own.

## 0. The question, and what has been seen

LORENTZ-1Q: on the single frame, with the photon held to its cell zone, the electron's one-loop speed
shift is regulator-free and differs by axis (`0.0697`, `0.0885`, `0.0712`). LORENTZ-1R: a shift runs as a
logarithm exactly when the photon's reading gives weight to a point where photon and electron are both
soft. The beat cycles the three axes. The question: **on the beat, is there a reading of the photon
under which the electron's shift is free of the regulator and the same on the three axes, and what is
that one number.**

Seen before this stake (exploration on a GPU lane, scratch, not committed as results):

- Photon W (section 1), no cut, `mu = 0.1 .. 0.00039`: the three axes agree to `1e-6` at the smallest
  regulator, and the shift is `1.106 - 6.349 ln(mu) / (16 pi^2)` to the run's reach.
- The sphere measurement of LORENTZ-1R at the photon's soft points in the zone: `0` at `l = 0`, at the
  eight corners and at the off-axis points; at each of the six axis points `(+-2 pi / 3, 0, 0)` and
  permutations, `G_delta = -(0.10568, 1.26572, 1.80322)` cycled with the axis; sum `-6.349` on each axis.
- Photon W with the cube cut (arm K below) at `mu = 0.1, 0.025, 0.00625, 0.0015625`:
  `0.0969, 0.1873, 0.21816, 0.22577` (axis mean), axes agreeing to `1e-6` at the last.
- Photon B (one field per beat), no cut: the axes differ by `0.04` to `0.08` at every regulator.

Not seen: any value at `mu < 0.0015625` under a cut; any value under the cell cut (arm V); any value on
the reversed beat; the cut readings of photon B; the sphere measurement at any point under a cut.

## 1. Definitions

**Electron, vertices, loop, readout.** As `LORENTZ3_STAKE.md` sections 1 and 2 on `beat_list()`: three
blocks, lower band of the beat matrix filled, `Z = exp(-3 mu)`, `A(mu)` from
`(1/2) tr [Sigma(Z, 0) - Sigma(1, 0)]`, `B_j` from the part odd in `p` at `Z_B = exp(-1.8 mu)`,
`p = +-0.8 mu e_j`, `delta_j = A - B_j`. Regulators `mu_k = 0.2 / 2^k`.

**Photon W (the beat's band, read every frame).** `W_P(l) = U_P(l/2)^2`, `s(l) = (1/2) Re tr U_P(l/2)`,
`w_B(l) = 2 asin(sqrt(1 - s^2))` in `[0, pi]`, and the photon's phase per frame is `w_B(l) / 3`:
`D(tau, l) = e^{-i (w_B / 3) |tau|} / (4 sin(w_B / 6))`, `tau` in frames, Feynman gauge. At small `l` it is
the frame photon. Its phase over a beat never exceeds `pi`, so the electron cannot trade a whole beat of
quasi-energy with it (the channel that gave LORENTZ-3's arm F no reading).

**Photon B (one field per beat).** `LORENTZ3B_STAKE.md` section 1: the list as one block, phase `w_B`
per beat.

**Soft points.** The photon is soft at `l = 2 k_n + 4 pi m`, `k_n` the 36 nodes of the beat
(`node_list`). A soft point is **doubly soft** where `-l` is again a node of the electron.

**The cuts.** The integral runs over `l` in `[-pi, pi]^3` times a weight:

- **arm V, the cell.** Weight 1 where `l = 0` is the nearest soft point of the photon (Euclidean distance
  in `l`), 0 elsewhere.
- **arm K, the cube.** Weight 1 on `|l_a| <= pi / 3`, 0 elsewhere: the cube whose faces are halfway to the
  nearest doubly soft points.
- **arm N, no cut.** Weight 1. Run as the control that must run.

**The limit.** For an arm, `x_j(k) = delta_j(mu_k)`. The run takes `k = 3, 5, 7, 9, 11`
(`mu = 0.025 .. 9.8e-5`). `d(k) = x(k) - x(k - 2)`. The arm **settles** on axis `j` when
`|d(9)| <= 0.4 |d(7)|` and `|d(11)| <= 0.4 |d(9)|` (a remainder falling as `mu` gives `0.25`; a
logarithm gives `1`). Its value is `X_j = x_j(11) + d_j(11) / 3` and its floor is
`N_j = |d_j(11)| / 3 + 3 T`, `T` the piece tolerance of section 2.

## 2. Instrument and gates

The integrand is `lorentz3.rs` (`sigma_total_l_opt` with the photon phase of section 1; `sigma_point_b`
for photon B). The integral is an adaptive sum on a GPU lane, to be committed with this campaign under
`engine/` with the Rust integrand as its referee. Piece tolerance `T = 1e-5` on `A` and on each `B_j`.

- **CG1 (the lane against the referee).** 256 fixed pseudo-random points for each of frame/F, beat/F,
  beat/W, beat/B, rev/W: largest `|lane - referee| / max(1, |referee|) <= 1e-10`.
- **CG2 (the lane against the record).** `frame_list()` with the frame photon and no cut reproduces
  LORENTZ-1Q's arm C at `k = 3, 5, 7, 9`: `A` and the three `B_j` to `1e-6`.
- **CG3 (exact integrals).** The lane's integrator on `1/d` and `1/d^{3/2}`,
  `d = sum sin^2 l_a + m^2`, at `m = 0.2 / 2^k`, `k = 0, 5, 9, 11`, to `1e-8` of the exact values, on the
  zone and on arm K's cube (exact values for the cube from an independent quadrature in the gate).
- **CG4 (convergence).** Every piece of the reading agrees between `T = 1e-5` and `T = 1e-4` to `1e-4`.
- **CG5 (the cell).** Arm V's region has the cubic symmetry of the soft-point set under the cyclic
  permutation of the axes: its indicator agrees at `l` and at the cycled `l` on `10^6` fixed points; its
  volume fraction is reported. No doubly soft point other than `l = 0` lies in its closure.
- **CG6 (the sphere).** LORENTZ-1R's sphere measurement, `64 x 128`, at `l = 0` under photon W:
  `|G_delta,j| <= 2e-3` on each axis.

## 3. Plants

- **CP1 the copy let back in.** Arm K with the cube widened to `|l_a| <= 0.7 pi` (one axis point inside
  on each side). Must not settle: `|d(11)| > 0.4 |d(9)|` on one axis or more.
- **CP2 the frame photon.** Photon phase `photon_omega(1, l)` on the beat with arm K's cube. Reported
  against arm K; must differ from it by more than `N` at `k = 11` (the cut does not make the photon's
  clock irrelevant), or the campaign says the two are not told apart.
- **CP3 a wrong vertex.** The contact term dropped. Must move `X` by more than `N`.
- **CP4 an axis broken.** `control_list()` in place of the beat under arm K. Its three `X_j` must differ
  by more than `N`.
- **CP5 the lane.** One sub-step's `alpha` changed by `1e-6` in the lane only. Must fail CG1.

## 4. Staked, before the run

- **S1 (arm N runs).** Arm N does not settle, and its `d(11)` on each axis is within `2e-3` of
  `6.349 ln(4) / (16 pi^2) = 0.05574`... times the sign that makes the shift rise: `d_j(11) = +0.0557`,
  bar `2e-3`.
- **S2 (arm K settles, alike).** Arm K settles on all three axes; the three `X_j` agree within `N`; and
  `X` lies in `[0.2263, 0.2303]` (the exploration's four points extrapolated, `0.2283`, with `2e-3`).
- **S3 (arm V settles, alike; blind).** Arm V settles on all three axes and its three `X_j` agree within
  `N`. No value is predicted. `X_V - X_K` is reported.
- **S4 (reversal; blind).** `beat_rev_list()` under arm K settles and its `X` agrees with arm K's within
  `N`.
- **S5 (photon B under a cut; blind).** Photon B under arm K: its three `X_j`, if it settles, differ by
  more than `N` (one field per beat does not treat the axes alike).

## 5. Outcomes: exactly one

- **Z1 no reading.** A gate fails or a plant does not return as stated.
- **Z2 a regulator-free shift, alike on the axes.** S2 and S3 both hold. The beat's one-loop shift under
  photon W in its own cell is `X_V` (and `X_K` under the cube), with `N`. If `|X_V - X_K| > N` the value
  depends on the shape of the cut and both are reported as such.
- **Z3 the cut does not stop the running.** Arm K or arm V does not settle on one axis or more. The
  sphere measurement is then made at every soft point in the arm's region and reported.
- **Z4 settles, not alike.** An arm settles and its `X_j` differ by more than `N`.

S1, S4, S5 are each reported met or not met and do not change the outcome.

## 6. What it decides, and what it does not

Z2 says the beat has one regulator-free number for the interacting electron's speed against light's,
the same in the three directions, for this photon. It does not say that number is zero; the exploration
says it is not. Cancelling it by one setting of the walk is a further campaign and a put-in, stated as
such. It does not decide that photon W is the world's photon: arm F's finding stands for a photon on the
frame clock, and the cut is a rule put in by LORENTZ-1R's condition, not derived from the walk. Partners,
the non-abelian part and the read are not included.
