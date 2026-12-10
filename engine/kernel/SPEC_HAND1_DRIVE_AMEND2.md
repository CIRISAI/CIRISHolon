# The HAND-1 integral driver (stage B), amendment 2: smooth partition of unity with node-centred spherical shells

2026-12-10. Committed alone, before any driver, Rust twin or kernel code implementing this quadrature is written.
Amends `engine/kernel/SPEC_HAND1_DRIVE.md` (and `SPEC_HAND1_DRIVE_AMEND1.md`) without modifying either.

## What has been seen

Only `--cost-only` runs (`re_bits=HIDDEN im_bits=HIDDEN`) on `beat_list` (`list_id = 0`), after optimizing
`d0_hand1.wat` (3.6x faster, bit-for-bit certified on all 65,536 pins, 40 special, 12 refuse, all 4 plants, and
Gate G-D1 against `hand1_drive_ref`):

- `list=0 field=0 axis=0 q=0.4 tol=4.8e-4 plants=0 threads=6`:
  `evals=128,073,728`, `boxes=2,001,152`, `capped=1,984` (at `MAX_DEPTH = 22`), `secs=176.030` (~1.06M evals/s).
- `list=0 field=2 axis=0 q=0.4 tol=4.8e-4 plants=0 threads=6`: capped at `20,000,000` evals (`capped=340`) in `43.176s`
  (~594k evals/s).

No value of `E2`, `Z_E`, `Z_B`, `Delta` or `L` on `beat_list` (`list_id = 0`) or `beat_rev_list` (`list_id = 1`) has
been read or printed.

## Reason (the fault)

The plain 3D Cartesian octree of `SPEC_HAND1_DRIVE.md` scales each box's error bar with box volume (`boxTol * share`).
On `beat_list` (`list_id = 0`) and `beat_rev_list` (`list_id = 1`), the integrand has conical singularities at the 36
Dirac nodes `k_m` (and their shifts `k_m +- q`), where the 35 slow cones have small velocity determinants `|det V|`
down to `0.008362` (`conformance/unify/HAND1_AMEND1.md`). Every Cartesian box touching one of those cones has
`err = O(vol) > tol * vol`, forcing octree refinement down to `MAX_DEPTH = 22` (`1,984` depth-capped boxes even at
the coarsest point `q = 0.4, tol = 4.8e-4`). Across all 6 values of `q` down to `q = 0.0125` (`tol = 2.34375e-7`),
the plain octree requires `O(10^10)` evaluations per integral (~100+ hours on 8 CPU cores for stage 1).

## Amendment: exact smooth partition of unity + spherical node shells

The integrand `f(k) = pol_integrand_l(list, field, q, k, plants)` is unchanged (exact `SPEC_HAND1.md` kernel bits).
Only the quadrature of `I = (2 pi)^(-3) int_{[-pi, pi)^3} f(k) d^3 k` is amended:

1. **Exact singular set `S(list, q)`.**
   - For `list_id in {0, 1}` (`beat_list`, `beat_rev_list`): the 36 Dirac nodes `k_m` of `conformance/unify/HAND1_AMEND1.md`
     (and `lorentz3c_runs/geometry/NODES.md`), plus the shifted points `k_m + q` and `k_m - q` wrapped to `[-pi, pi)^3`.
   - For `list_id = 4` (`frame_list`): the 8 Dirac nodes `{0, pi}^3`, plus `k_m +- q` wrapped to `[-pi, pi)^3`.
   - Each distinct singular centre `c_p in S` is assigned a ball radius `R_p > 0` chosen strictly smaller than half the
     minimum periodic distance to any other centre in `S` (so the open balls `B(c_p, R_p)` are pairwise disjoint on the
     torus `T^3`), capped at `R_max = 0.25`.

2. **Smooth radial partition of unity (zero boundary jumps).**
   Define the `C^3` radial bump on `u in [0, 1]`:
   ```
   psi(u) = 1 - u^4 * (35 - 84*u + 70*u^2 - 20*u^3)    for 0 <= u < 1
   psi(u) = 0                                           for u >= 1
   ```
   (`psi(0) = 1`, `psi(1) = 0`, and `psi^(j)(0) = psi^(j)(1) = 0` for `j = 1, 2, 3`).
   For each centre `c_p`, set `w_p(k) = psi(d_T(k, c_p) / R_p)` where `d_T` is periodic Euclidean distance on `[-pi, pi)^3`.
   Because the balls `B(c_p, R_p)` are pairwise disjoint:
   ```
   I = sum_p I_ball(p) + I_ext
   ```
   is an **exact algebraic identity** with:
   - `I_ball(p) = (2 pi)^(-3) int_0^{R_p} int_{-1}^{1} int_0^{2 pi} w_p(c_p + r u_hat) f(c_p + r u_hat) r^2 dr d(cos theta) dphi`
   - `I_ext     = (2 pi)^(-3) int_{[-pi, pi)^3} (1 - sum_p w_p(k)) f(k) d^3 k`.

3. **Quadrature of each part (binding deterministic summation order).**
   - **Exterior `I_ext`:** the existing 8 x 8 x 8 adaptive Cartesian octree of `SPEC_HAND1_DRIVE.md` (with `tol_ext = tol / 2`).
     Because `1 - sum_p w_p(k)` vanishes to 4th order at every singular centre `c_p` and is `C^3` across every sphere
     `r = R_p`, the exterior integrand has no conical singularities and no boundary jumps.
   - **Each node ball `I_ball(p)`:** spherical coordinates around `c_p` with graded radial panels `r = R_p * t^3`
     (`dr = 3 R_p t^2 dt`, `t in [0, 1]`, putting `r^2 dr = 3 R_p^3 t^8 dt` which annihilates the `1/r` and conical
     singularities at `r = 0`), integrated by adaptive composite 4-point Gauss-Legendre in `(t, cos theta, phi)` to
     per-ball tolerance `tol_ball = tol / (2 * |S|)`, summed in fixed ascending centre index `p = 0 .. |S|-1`.
   - Total error bound: `|err(I_ext)| + sum_p |err(I_ball(p))| <= tol / 2 + tol / 2 = tol`.

4. **Gate G-D2 (certification before any staked read on `beat_list` or `beat_rev_list`).**
   Before any staked read of HAND-1 stage 1 is taken with the amended driver:
   - **Bit-for-bit twin:** on `frame_list` (`list_id = 4`, `field in {0, 2}`, `q = 0.4`, `axis = 0`, `tol = 4.8e-4`),
     the WASM driver (1t and 4t) matches its Rust twin bit for bit on `re_bits`, `im_bits`, `evals`, and `|E2| <= 1e-12`.
   - **Unpartitioned agreement (G-D2b):** on `frame_list` (`list_id = 4`, `q = 0.4`, `tol = 4.8e-4`) and on one
     control integral (non-staked radius check: varying `R_max` from `0.25` to `0.18`), the partitioned integral agrees
     to within `tol`, proving partition-of-unity invariance (`sum_p w_p + (1 - sum_p w_p) == 1`).
   - **Plant P-D2:** dropping one ball `p = 0` (the origin cone) from `I_ball` while keeping `1 - sum_p w_p` in `I_ext`
     must fail G-D2b by `>> tol`.

Nothing in `conformance/unify/HAND1_STAKE.md`, `HAND1_AMEND1.md`..`HAND1_AMEND4.md`, or `engine/kernel/SPEC_HAND1.md`
changes. The integrand bits are identical; only the quadrature of the zone integral is amended.
