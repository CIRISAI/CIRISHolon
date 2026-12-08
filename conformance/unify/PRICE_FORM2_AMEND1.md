# PRICE-FORM-2 amendment 1: G-CAL2's held-out clause compares like with like

Committed alone 2026-12-07, before any calibration cell of PRICE-FORM-2 has run, on the research lead's instruction
through the session lead. It amends `PRICE_FORM2_STAKE.md` (frozen at `c71748fd`) in one clause of G-CAL2 and adds one
plant. Nothing else in the stake changes.

## 1. The clause

The stake's G-CAL2 says: "For R1 to R3, `R(15, 18)` must lie within `E_T` (formed from depths up to 18) of the depth-21
value", and its calibration table: "the limit from depths up to 18 against the depth-21 value".

**Replaced by:** For R1 to R3, `R(15, 18)` must lie within `E_T` (formed from depths up to 18) of `R(18, 21)`, the same
estimator formed with the held-out depth; the raw depth-21 value and its distance from `R(15, 18)` are printed beside it
and feed nothing.

**Why.** As written the clause compares an extrapolated limit with an unextrapolated value. The raw depth-21 value
carries its own depth error, `c1 2^-21`. On PRICE-FORM-1's `gcal` record (R3's function `1/|l - (pi/3) e_0|^2` at
`m = 9, 12, 15, 18`: `6.719864131756`, `6.719985124956`, `6.720000248328`, `6.720002138725`, ratio `q = 0.124994`) the
step from 15 to 18 is `1.89e-6`, so the error left at depth 21 is about `1.89e-6 / 8 / 7 = 3.4e-8`. That exceeds `E_T`'s
floor `2e-8`, and on a geometric sequence `E_T` sits at its floor. The frozen reading would therefore have fired G-CAL2
red, and the run NOT READ, on a correct instrument. It was a mis-specified instrument gate; the replacement compares the
held-out estimate with the estimate, which is what the table's "held-out check" asks.

## 2. What was seen when this was written

- PRICE-FORM-1's `gcal` record at depths 9 to 18 (above) and the estimate of the depth-21 error made from it.
- The rebuilt native binary's LJ1 pass (`e63d7020`; `price_form2/gates/LJ1_gpu_native_rebuilt.txt`) and P level 2's
  24 totals and 8 calibration totals, bit-equal to the certified lane's (`LJ1_totals_rebuilt.txt`).
- Row A's step ratios from PRICE-FORM-1's record: `0.093` (depths 12, 15, 18) and `0.758` (15, 18, 21).
- The pause gates on P levels 2 and 3 (the lane's thermal duty cycle; levels the record already holds).
- No PRICE-FORM-2 cell had run: no G-OLD cell, no calibration cell, no cell beyond row A.

## 3. Plant P19

| # | plant | must read |
|---|---|---|
| P19 | R3's depth-21 calibration value (channel 6, on each of rows A, B and C) shifted by `1e-7` | G-CAL2 red: `|R(15, 18) - R(18, 21)|` moves by `8/7 x 1e-7 = 1.14e-7`, above `E_T`'s floor |

## 4. What does not change

The question, the estimator, `E`, every other gate, the branches and their order, every other plant, the controls, the
order of work.

**The sector the plant acts on** is the carrier G-CAL2's new clause reads: the channel-6 calibration total at depth 21,
which enters `R(18, 21)` with weight `8/7`. The plant is nonzero in that sector and in no other (no band cell, no other
channel, no other depth).

misfits: M-BARE-CHARGE (contacted by the word "discharged" only; no physical charge is named), M-PLANT-SECTOR (discharged above: the sector the plant acts on is the depth-21 channel-6 total, nonzero in it), M-PLANT-OBS (contacted: the plant shifts the observable the clause compares, `R(18, 21)`, by `1.14e-7`), M-DEVICE-CLASS (contacted: the calibration totals come from the GPU-native lane, bit-equal per direction to the referee; no gate reads a device-dependent quantity), M-MAINTENANCE-LENS (contacted: "repaired" here means a gate's wording corrected before its read; no maintenance claim is made of any carrier), M-BAR-FROM-THE-READ (contacted: the clause is repaired before any calibration cell exists; the bar, `E_T` from depths up to 18, is the stake's and is not moved, only the compared quantity is made the estimator's own), M-INSTRUMENT-NOT-THE-STATEMENT (contacted: the held-out check tests the estimator, so it compares estimate with estimate)

witness: none (a correction to a numerical gate of a quadrature estimator; nothing mechanized in Lean)
