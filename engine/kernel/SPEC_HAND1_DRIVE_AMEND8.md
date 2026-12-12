# The HAND-1 integral driver, amendment 8: gate G-D5s's bar

2026-12-11. Committed alone, before the fifth driver is used. Amends `SPEC_HAND1_DRIVE_AMEND7.md`, section 2,
in one sentence, and nothing else.

## What was seen

Gate G-D5, case (i) (the frame, weight 0, field 0, `q = 0.05`, `tol = 7.5e-6`, `--read 0.03 eps2`):

- G-D5 PASS: with `--part all` the fifth driver prints the fourth's line and ` part=all`.
- G-D5t PASS for `ext` and for `near`: driver on 1 and 4 threads and twin on 4, bit for bit.
- The counts add exactly; the exterior takes 11,304,960 of 16,605,184 rule points.
- **G-D5s FAIL as written.** One part of the difference integral holds the value: `all = -1.373320e-4`,
  `ext = 4.741486e-6`, `near = -1.420735e-4`, and `all - (ext + near) = 0` exactly. The other part is zero to
  rounding: `all = 4.125778e-17`, `ext = 4.125035e-17`, `near = 1.049016e-20`, and `all - (ext + near) =
  -3.06e-21`. Against that part's own size the miss is `7.42e-5`; against the integral's size it is `2e-17`.
- P-D5 CONVICTED: with a shell left out the miss is `1.00` of the size.
- Case (iii) had not printed when this was written.

## The fault and the fix

The bar was set against each part's own size. A part that is zero to rounding has no size of its own, and its
rounding is set by the terms that cancel in it, which are of the integral's size.

**G-D5s (replaces amendment 7's sentence).** The two orders of adding differ by at most one rounding for each
sum added after the exterior's: `n_c` cubes and `n_n` shells, `n_c` the line's `centres` and `n_n = n_c / 3`.
In each of the two parts, `|all - (ext + near)| <= (n_c + n_n) eps M`, `eps = 2^-52`, with `M` the sum of the
complex sizes of `ext` and `near`, `M = |ext| + |near|`. The counts add exactly, as before. On the frame
`n_c + n_n = 32`.

**P-D5** is read against the same `M`: the miss must be more than `1e-9 M`.
