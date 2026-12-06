# FIRST-HEAT-2 amendment 1 and rulings on the instrument's readings

Committed alone, 2026-12-06, after the instrument was written and before it has been compiled or
run. No number of this campaign has been computed by the walk.

## Amendment 1: one table entry corrected

The stake's table under candidate E prints the middle heavy state's required asymmetry as
`1.845e-2`. From the stake's own inputs it is `n' eta / (a d) = 2.697085e5 x 6.1e-10 / 8.92e-3 =
1.84442e-2`, which rounds to `1.844e-2`. The stake's own bar for that state, `0.9977 x 1.84442e-2 =
1.840e-2`, already uses the correct value. **The entry is corrected to `1.844e-2`.** No bar changes.
Found by the instrument's writer, whose gate G-E3 (the table reproduced to the printed figures)
would otherwise have turned red on the typo (`first_heat2_prefreeze/INSTRUMENT_REPORT.md`).

## Rulings on the fourteen readings

The instrument's writer marked fourteen places where the stake can be read two ways, and implemented
the first, literal or record-following reading of each. The same rule as FIRST-HEAT-1's rulings
applies: the literal text; else the record's convention; else the stricter reading. **Every one of
the fourteen is ruled as implemented**, as listed with its alternative in the instrument report. Two
are named here because they touch numbers:

- **The reheating ceiling** in `z0 = M / T_max` is the recomputed `4.7818e15` GeV, which is what
  reproduces the stake's own table (`3.925`, `0.981`, `0.175`); the record's rounded `4.8e15` is printed
  beside it. FIRST-HEAT-1's own cells keep the record's `z0 = 3.910`.
- **The washout values** for E are the record's columns (`2.864`, `11.43`, `64.2`); the values that
  one Dirac mass would give (`11.456`, `64.13`) are printed in the header.

Faults found on the first build are repairs to the code, so that it does what the stake, this
amendment and these rulings say; each is listed in the run record.
