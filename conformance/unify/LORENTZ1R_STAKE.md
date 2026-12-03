# LORENTZ-1R: the logarithm in the electron's one-loop speed is a law of the vertex, image by image

Stake, draft 3, 2026-12-03. It replaces drafts 1 and 2, whose method (series arithmetic) is dropped after
review: the instrument's own points do the work in double precision. It uses no value of LORENTZ-1Q.

## 0. What has been seen, and what has not

Seen before this stake, by the exploration probes of commit `ab148a65` and a 45-digit scratch calculation
(`LORENTZ1R_PREDICTION.md`):
- the single frame's table of `ln mu` coefficients of `A`, `B_j` at the origin on its four images;
- beat P's table: `A = -2`, `B_j = -2` on the unshifted image and `A = 2/3`, `B_j = -10/9` on each of the seven
  shifted images, on every axis;
- the order-`s^0` vertex sums of both lists on every image;
- `A` alone on three equal frames (`triple_list`).

Not computed by anyone before this stake: any vertex sum or coefficient of `control_list`,
`beat_rev_list`, `broken_reversal_list`, the single frames `F(1,2,0)` and `F(2,0,1)`, the two-frame list
`F(1,2,0) F(0,1,2)`, or `B_j` of `triple_list`. These are the blind lists.

## 1. Definitions

A list is a sequence of sub-steps (`lorentz3::Sub`) made of whole frames; `N` is its number of frames. An
image `e` in `{0, 1}^3` is the photon momentum `l + 2 pi e`. Everything is the instrument's
(`lorentz3.rs`): the loop, the contact term, the photon on the frame clock with `rho = 1`, the Feynman
assignment, closing inside.

- **The vertex strength.** At `l = s n` with `s = 1e-9`, `k = -(l + 2 pi e)`, the spatial vertex sum
  `V_a = vertex_spatial_l(list, a, l + 2 pi e, k)`. Where `V_a = i N kappa_a sigma_a` to `1e-6` with `kappa_a`
  real, `kappa_a` is the strength of axis `a` on that image. On the unshifted image `kappa_a = 1`, which is
  the statement that the vertex is the derivative of the step. The scalar strength `tau` is defined the
  same way from the sum over frames of `vertex_phi_frame`, `sum_m = -i N tau`.
- **The coefficients.** With `mu = 1e-7` and `mu << s << 1`, the densities are
  `a = (1/2) tr [L(Z) - L(1)] / (Z - 1)` at `p = 0`, `Z = e^(-N mu)` (`sig_diff_point`), and
  `b_j = Re[ i (c_j(p) - c_j(-p)) / (2 v_j) ]` at `Z = e^(-0.6 N mu)`, `p = 0.8 mu e_j`, with
  `c_j = (1/2) tr(sigma_j S)`, `S` the loop plus the contact term (`sigma_total_l_opt`) and `v_j` the
  `sigma_j` component of `walk_matrix(list, p)` (`vs_of`). These are the integrands of `A` and `B_j` of
  LORENTZ-1 as `big_b_img_ls` and `sig_diff_img_ls` form them. The coefficient of `ln mu` in `A` is
  `G_A = (1 / (8 pi^3)) int s^3 a dOmega` and in `B_j` it is `G_B,j = -(1 / (8 pi^3)) int s^3 b_j dOmega`, in
  units of `1 / (16 pi^2)`, taken at `s = 4e-3, 2e-3, 1e-3` and extrapolated to `s = 0` by the quadratic
  through the three. The sphere is Gauss-Legendre in `cos theta` (16 nodes) times 32 equal steps in
  `phi` offset by `0.37` of a step. The imaginary parts are reported.

The tool is `engine/crates/holon-unify/examples/lorentz1r.rs`.

## 2. The staked law

On every image of every list on which `tau = 1` and all three `kappa_a` exist:

`G_A = 1 - sum_a kappa_a^2`,  `G_B,j = G_A - 2 (1 - kappa_j^2)`,

so the coefficient of `ln mu` in the speed shift `delta_j = A - B_j` on that image is

`G_delta,j = 2 (1 - kappa_j^2)`.

It is zero exactly where the vertex on axis `j` is the derivative of the step, and positive wherever
the vertex is weaker. The law fits the two tables already seen (single frame: `kappa = 0` on a shifted
half-step axis; beat P: `kappa = 1/3` in magnitude on every axis of every shifted image); that is how
it was found and is not a test of it.

- **R1 the blind lists.** On each of the six blind lists and each of its eight images where the law
  applies, `G_A` and the three `G_B,j` from section 1 agree with the law, computed from that image's own
  `kappa`, to `2e-3` of the unit. Met where every entry agrees. Missed where one does not; the entry is
  reported and the law is not cited.
- **R2 the seen lists, as a check of the tool.** The single frame's sixteen entries and beat P's
  thirty-two agree with the values of section 0 to `2e-3`. A failure is a fault of the tool: no reading.
- **R3 scope.** The images where `tau != 1` or a vertex sum is not a multiple of `sigma_a` are listed with
  their coefficients and are outside the law. If more than a quarter of the blind images fall outside,
  the law is reported as not general and R1 is read on the rest only, with that stated.
- **R4 the seven other points.** For the single frame and beat P, at each point of `{0, pi}^3` other than
  the origin and each image, `|G_A|` and `|G_B,j|` at `s = 1e-3` are below `1e-2` and fall by a factor of
  `1.8` or more from `s = 2e-3` to `s = 1e-3`: no logarithm comes from those points.

## 3. What follows from the law, stated before the blind run

Let a way of reading the photon give the image `e` the weight `w_e >= 0`, the weights summing to 1.
The coefficient of `ln mu` in `delta_j` is `sum_e w_e 2 (1 - kappa_j,e^2)`. No term is negative. The speed
shift is free of the regulator if and only if `w_e = 0` on every image on which some `kappa_j` is not
`+-1`: for the single frame and for beat P, on every shifted image. The periodic zone (`w_e = 1/8` on all
eight) is excluded; on beat P it runs as `14/9` of the unit on every axis. The readings that satisfy it include
the photon limited to its own cell zone (the centred cut), a cell photon interpolated linearly to the
half-cell points (weight `prod_a cos^2(l_a / 4)` on the half-cell axes, which is of order `s^2` at an
image), and a photon on the half-cell links. Which of them makes the electron's finite shift equal the
photon's on the beat is the next campaign and is not decided here.

## 4. Gates

- **G1 the instrument.** The probe's points are the instrument's: `sig_diff_point` is LG2's own function
  (`8.5e-14` against the kernel's referee) and `sigma_total_l_opt` is LORENTZ-3's integrand.
- **G2 the extrapolation.** Every entry changes by less than `2e-4` of the unit between the quadratic
  through three radii and the line through the two smallest.
- **G3 the sphere.** Every entry of the single frame and beat P changes by less than `1e-6` with 24 nodes
  and 48 steps.
- **G4 the regulator.** Every entry of the single frame and beat P changes by less than `2e-4` at
  `mu = 1e-8`.

## 5. Plants

- **P1 a sub-step's vertex dropped.** `vertex_spatial_l_opt` with the first half sub-step of axis 0
  dropped changes `kappa_0` on the unshifted image of the single frame to `1/2`. The loop is not changed,
  so the law must fail there by `2 (1 - 1/4) = 1.5` in `G_delta,0`: the comparison must be red.
- **P2 the contact term dropped** (`PlantOpts::no_contact`): reported. It is of order `1 / s` and must leave
  every coefficient unchanged to `2e-3`.
- **P3 a wrong law.** `G_B,j = G_A - (1 - kappa_j^2)` in place of the law: must be red on the blind lists
  wherever some `kappa_j` is not `+-1`.

## 6. What it decides

Whether the logarithm in the electron's speed is fixed, image by image, by how far the photon's vertex
falls short of the derivative of the step. If R1 is met, section 3 stands as a consequence and the
question of the speed of light on this frame is the finite comparison of the electron's shift with the
photon's for the readings that give no weight to the shifted images. It marks nothing of LORENTZ-1Q.
