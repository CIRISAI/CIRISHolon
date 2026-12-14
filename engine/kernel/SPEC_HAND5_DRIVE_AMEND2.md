# The HAND-5 integral driver, amendment 2: light's lines at the stake's tolerances `T = 1e-10` and `T2 = 1e-9`

2026-12-13. Committed alone, before any line of section 3 of `SPEC_HAND5_DRIVE.md` is taken. Amends that section's
tolerances, and nothing else.

## What has been seen

Gate G-DW case (i) matches bit for bit (driver on 1 and 4 threads, twin on 4); the other cases are running. Two
cost-only runs at `lam = 1`, scalar, `q = 0.035`: at `tol = 3.675e-6`, 39,192,576 rule points in 124.7 s on 8
threads; at `tol = 1e-9`, running. No value of a four-band line has been read.

## The fault

Section 3 took light's lines at HAND-1 stage 1's `trans` tolerances, `3e-3 q^2` and half. The stake reads light's
noise as HAND-1's: "`N_gamma`, HAND-1's (section 2)", and HAND-1's section 2 (`HAND1_STAKE.md`) defines
`N_gamma = 3 max(|D0(T) - D0(T2)|, |D0(6 points) - D0(5 points)|) / 2` "with cubature tolerances `T = 1e-10` and
`T2 = 1e-9`, absolute on `E2`". The stake's `N_L` (`max (|L6 - L5|, |L6 - L6(T2)|)`) names `T2` the same way. At
`3e-3 q^2` the window's tolerance runs from `3.7e-6` to `1.2e-7`, which on `Z = E2 / (2 N_f q^2)` is up to `5e-4`,
twenty-five times `b`: G-W5 (`N_gamma <= b / 3`, `N_L <= 1.31e-6`) could not be met by the instrument the stake
names, and the stake names the other.

## The amendment

- Each of light's lines (section 3: every `q` of the window, each axis, the scalar field and the two transverse
  links) is taken at `T = 1e-10` and at `T2 = 1e-9`, absolute on `E2`: `6 x 3 x 3 x 2 = 108` lines at each `lam`.
- Each link's `I0` is taken once for each `lam` and field at `T / 4 = 2.5e-11`; each link's `ID` at `3 T / 4` or
  `3 T2 / 4`. The scalar field is one call at its own tolerance (amendment 5 of HAND-1's driver).
- G-W6's lines are the 54 lines at `T` with `plants = 0x10`.
- G-W4's longitudinal lines keep `3e-6 q^2`; G-W9's line keeps `1e-13`.
- Caps and limits as section 3: four times and twice a forecast from cost-only runs at the line's own `lam`, field
  and tolerance.

Nothing else in `SPEC_HAND5_DRIVE.md` changes.
