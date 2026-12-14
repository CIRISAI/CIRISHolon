# The HAND-6 driver, amendment 1: the exterior and the ball as separate parts

2026-12-13. Committed alone, before the code it governs is committed. Amends `SPEC_HAND6_DRIVE.md` sections 2 and 3.

## What has been seen

Gate G-ZT's CPU part on the driver as first written (`hand6_runs/G_ZT_cpu.txt`): the driver on 1 and 2 threads and the
twin equal in every bit and count, P-ZT caught; no value printed.

## The amendment

- The line also prints, for each of the sixteen lines `l`, `EXT{l}_bits` and `BALL{l}_bits`: the exterior's and the
  ball's sums each divided by `(2 pi)^3`, as section 2 forms them (`E` is unchanged, `(exterior + ball) / (2 pi)^3`).
- `--no-ext` and `--no-ball` take only the ball's or only the exterior's units; the other part's sums are `+0.0` and its
  count `0`. The stake's checks (G-Z3: the grids `N'` and `N''`, the ball at three quarters of its orders) are then
  formed by the reader from the parts of separate runs, each part's bits the same as in a run that takes both.
- Gate G-ZT is run again on the amended driver and twin.

Nothing else changes.
