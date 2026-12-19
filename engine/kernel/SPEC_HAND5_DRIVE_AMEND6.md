# The HAND-5 integral driver, amendment 6: plant P-W8's line at tolerance `1e-6`

2026-12-13. Committed alone, before P-W8's line is run. Amends `SPEC_HAND5_DRIVE.md` section 3 ("G-W9's line: `--i0`
for field 0 at `lam`, `tol = 1e-13`, with P-W8's at `plants = 0x08`") for P-W8's line only. The lead's ruling of
2026-12-13 approves it.

## What was seen when this was written

- G-W9's own line (the scalar's charge, `--i0`, `lam = 1`, `tol = 1e-13`, on the register layout's server):
  `|zone integral|` `7.8e-17` (imaginary) and `1.3e-17` (real) against `1e-12`, 4,331,520 rule points
  (`conformance/unify/hand5_runs/light_gates.tsv`).
- P-W8 pointwise (`hand5_runs/CHECKS_MATRIX.txt`, G-W9 lambda 1): the adjoint's charge at 200 modes, max `2.430e1`,
  mean `-9.523e-1`; convicted.
- The cost law of an `--i0` line with a nonzero integrand (`hand5_runs/COST_I0.txt`): rule points
  `7.14e8 (tol / 2.5e-8)^-0.5`. At `tol = 1e-13` P-W8's line would be about `3.6e11` points, some 45 hours of card.

## The amendment

P-W8's line is the `--i0` scalar at `lam = 1` with `plants = 0x08`, at `tol = 1e-6`. The plant convicts G-W9 when the
line's `|zone integral|` exceeds `1e-3` (stake section 4); a line at `tol = 1e-6` stands within `1e-6` of its integral,
three orders below that margin, so the line decides the plant as the `1e-13` line would. Its cost by the law above is
about `1e8` rule points. G-W9's own line stays at `1e-13`.

Nothing else in `SPEC_HAND5_DRIVE.md` or its amendments changes.
