# SPEC_L2, amendment R7: the dropped-core bar of L2G3, by the contract's own rule

2026-12-07. Ruled by the session lead; committed alone, before L2G3 is read again. `SPEC_L2.md` stands in every other line.

## The defect

Section 9 bars the dropped core at "`1e-9` of its printed three digits". That number is half a unit of the third printed
digit of P's values (`-2.95e-7`: half unit `5e-10`, plus room), and section 9 says every L2G3 bar is derived from the
printed precision. Where a row's printed core is above `1e-6` in size, half a unit of its third digit is `5e-9`: the record
cannot hold any computation to `1e-9` there, so no correct kernel can meet the frozen bar on those rows. The defect is in
the bar, not in the kernel.

## The rule (replacing that one bar)

For each row and axis, with the dropped core printed as `d.dd x 10^e`:

    |core - printed| <= 0.5 x 10^(e - 2) + 5e-10

half the printed third-digit unit of that row, plus the same `5e-10` allowance for order and transcendentals that the
`X` bar carries. For P's rows (`e = -7`) this is `1e-9`, the frozen number; for d7 and d9 at level 2 (`e = -6`) it is
`5.5e-9`.

**No other bar changes.** `X_j` within `1e-10`, `PV_j` within `1e-8`, the volume within `1e-8` of `4.95968318`, the
quadrupole integrals below `1e-10`, and the counts stand as frozen.

## What was seen before this amendment (disclosure)

The kernel's level-2 rows for P, d6, d7, d9 (`engine/kernel/l2_runs/L2G3_kernel_*_L2.json`, commit 5e17139f), read
under the frozen text:

| row | `X` worst | `PV` worst | volume | core printed | core, kernel | worst core distance |
|---|---|---|---|---|---|---|
| P | `4.45e-11` | `4.83e-11` | `4.9596831817` | `-2.95e-7, -5.29e-7, -3.54e-7` | `-2.9539e-7, -5.2854e-7, -3.5359e-7` | `4.65e-10` |
| d6 | `3.10e-11` | `1.97e-11` | `4.9596831817` | `-5.17e-7, -5.16e-7, -5.18e-7` | `-5.1670e-7, -5.1650e-7, -5.1795e-7` | `4.95e-10` |
| d7 | `4.73e-11` | `3.61e-11` | `4.9596831817` | `-1.08e-6, -1.31e-6, -1.03e-6` | `-1.0848e-6, -1.3069e-6, -1.0314e-6` | `4.8e-9` |
| d9 | `3.52e-11` | `4.72e-11` | `4.9596831817` | `-2.75e-6, -1.97e-6, -2.30e-6` | `-2.7464e-6, -1.9749e-6, -2.2997e-6` | `4.9e-9` |

Every line but the core passed on every row. The core failed the frozen `1e-9` on d7 (`4.8e-9`) and d9 (`4.9e-9`), and
all six of those core values lie inside their printed values' own rounding intervals. P's levels 3 and 4 had not been
read. Nothing else was seen.

## Plant

**LP18.** A row's dropped core moved by one printed unit (`10^(e - 2)`, e.g. `1e-8` on d7's first axis) after the sum
must turn L2G3 red under this bar.

## Reading

`L2_RESULTS.md` records both readings: as frozen, L2G3 red on the core line for d7 and d9; as amended here, the reading
that follows. The outcome letter is read under this amendment and says so.
