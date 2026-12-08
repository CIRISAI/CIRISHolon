# WORLDS-CENSUS-1: rulings on the instrument's readings (2026-12-04, before any gate, stage or plant is run)

The instrument's author listed 30 readings of the frozen stake in `WORLDS_CENSUS1_CODE_NOTES.md`. All 30 stand as
written there. The six that needed a ruling:

- **Reading 3, G-WRAP "every position":** every kind R world of every cut with `m <= 9`, all offsets, six random
  `(k, q)`, four gauge vectors. Stands.
- **Reading 9, G-K:** K2, K3 and the K6 zeros on every cut; K5 on the four test cuts, with K5 on every cut read as the
  per-world condition W2. The volume of `F` is not computed for cuts other than P; the G-K line says so. Stands.
- **Reading 17, G-REV:** the mirrored reversal agrees with P to 5e-9 at level 2 (P's own axis agreement there), and
  without the mirror differs by more than 1e-6. Stands.
- **Reading 20, plant 11:** `X_1` is the second axis. Stands.
- **Reading 22, level-2 survivors:** the worlds whose level-1 axis spread is at most 1e-6. Stands.
- **Reading 27, Family 4b:** classes are compared across cuts by position. Stands.

The driver's five plant tests live in an example and are run with `cargo test --example worlds_census1`; the lead runs
them with the gates. Nothing in the stake moves.
