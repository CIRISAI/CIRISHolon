# LORENTZ-3C, amendment 3: a second, regulator-free route to arm F's value

2026-12-03, before any integral of the run and before any value of arm F has been seen by either route.

## 1. The claim under test

A local analysis made after the freeze (exploration; to be banked with the records) concludes that on a
region invariant under the cycling of the axes that holds no resonant point but `l = 0` in its interior
and the six points `+-(pi / 3) e_a` on its boundary, `delta_j(mu) = X + 0.60 mu ln(1 / mu) + O(mu)` with one `X`
for the three axes, and

    X = -[ (2 pi)^{-3} PV Int_region g(l) d^3 l + 1 / (24 pi^2) ],
    g(l) = (1/2) tr d_Z Sigma(Z, 0; l) at Z = 1  +  Re[(i / 3) d_{p_j} c_j(1, p; l)] at p = 0,

`Sigma` the loop plus contact of `sigma_total_band` at `l`, `c_j = (1/2) tr(sigma_j Sigma)`, PV a spherical
exclusion about `l = 0`. The constant `1 / (24 pi^2)` is the origin's contact term,
`(2/3 + ln[kappa^2 / (xi^2 + (3 p)^2)]) / (16 pi^2)` for a readout at `Z = e^{-kappa mu}`, `Z_B = e^{-xi mu}`, `p` in units
of `mu`; the stake's `3, 1.8, 0.8` make the logarithm zero. So `X` is free of the regulator and belongs to
the stated readout point.

## 2. Route R

`X_F^R`: the formula of section 1 over the first band `F`, by a CPU quadrature independent of the GPU lane
(spherical shells about the origin with the angular average taken first, polar maps at the six
boundary points, the fold's radius by root-finding on each ray), the integrand by analytic or
finite-difference derivatives of a port of `sigma_total_band` that agrees with the Rust referee to
`1e-12` at 100 fixed points (gate RG1). Run at two resolutions; `e_R` is their difference (gate RG2:
`e_R <= 5e-4`). The three `j` are computed separately (gate RG3: they agree to `2 e_R`).

## 3. Staked

- **S11 (the two routes agree; blind on both sides).** `|X_F^R - X_F| <= N_F + e_R`, `X_F` and `N_F` arm F's
  reading by the regulator ladder (amendment 2). Either route may finish first; this bar is fixed
  before either is seen.
- **S12 (the approach; blind).** Arm F's ladder points satisfy
  `|delta_j(mu_k) - X_F^R - 0.60 mu_k ln(1 / mu_k)| <= 12 mu_k` at `k = 5 .. 9` on each axis (the `O(mu)` term's
  coefficient is unknown; `12` allows one of the size of the logarithm's at `k = 5`, `0.60 ln(160) = 3.0`,
  four times over).

Reported met or not met. They do not change arm F's outcome, which is read by the ladder alone. If S11
is not met, the analysis of section 1 is wrong or incomplete for `F`, and that is the finding.
