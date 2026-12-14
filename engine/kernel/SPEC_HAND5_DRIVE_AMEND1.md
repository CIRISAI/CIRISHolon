# The HAND-5 integral driver, amendment 1: plant P-DWa

2026-12-13. Committed alone, before gate G-DWa is run. Amends `SPEC_HAND5_DRIVE.md` section 2, plant P-DWa, and
nothing else.

## What has been seen

Gate G-DW is running; G-DWa has not been run. No value of a four-band line has been read.

## The fault

P-DWa leaves the link's `I0` out. At `lam = 0` that `I0` is the zone integral of the link's integrand at `q = 0`,
light's mass term at one loop, and it is zero by gauge invariance (HAND-1's Ward identity on each block; the four-band
G-W2 reads the same at every `lam`). Leaving out a zero moves nothing: the plant could not be caught, and a plant that
cannot be caught is no plant.

## The plant

**P-DWa:** the scalar field's line taken at `q = 0.05` on axis 0 (`tol = 7.5e-6`, `3e-3 q^2`) in place of `q = 0.1`,
compared with the same sum of HAND-1's lines at `q = 0.1`. The scalar's `E2` goes as `q^2` at small `q` (HAND-1
stage 1), so the wrong momentum moves it by about three quarters of its value; it must miss by more than `10` times
G-DWa's bar.
