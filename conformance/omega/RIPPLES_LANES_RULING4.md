# RIPPLES lanes, ruling 4: XD-P1 is replaced by three plants, XD-P1a, XD-P1b and XD-P1c, and each must convict

COMMITTED 2026-12-08, alone, by the research lead's word ("pursue all 3"), after lane D's step-2 gates ran on kernel `60a46681`
and before lane D's step 2 is certified. **No branch, edge, bar or prediction of RIPPLES-1 or RIPPLES-2 moves, and no gate
changes.** Only lane D's plant list changes.

## What was already seen
Two results were in before this ruling: lane D's step-2 gates XD1 and XD4 are GREEN, and four of its five step-2 plants are
caught (XD-P4, XD-P5, XD-P6, XD-P7). XD-P1 as frozen in `SPEC_S1X_AMEND7.md` section 8 was missed.

The miss is a theorem, not a gate fault (`engine/kernel/ripples_runs/step2/RECORD.md`, "Why XD-P1 fails by construction"):
- Every `A_r(d)` in KTAB is Hermitian, and each frame's five sub-steps are palindromic.
- So the right-multiplied string product is the adjoint of the left-multiplied one.
- `d-sum` reads a product only through its Frobenius weight, which is exact in f64 for `j <= 5`.
- So the plant leaves every bit unchanged. This was checked exhaustively at `j = 2` (324 strings) and at `j = 3` (5,832 strings).

XD-P1 is kept in the record as a control, with that proof. It no longer gates.

## The three plants
The counts below come from the step-2 agent's scratch checks. No pin was taken with any of these three plants in place.

| plant | the fault | where it shows |
|---|---|---|
| **XD-P1a** | `$sd_dsum`'s frame orientation is fixed at `r = 0` instead of `r = fr mod 3` | nonzero on 29,184 of 104,976 strings at `j = 4`, and already nonzero at `j = 2` |
| **XD-P1b** | `$sd_dsum` multiplies the factors in a swapped order that is not a reversal, `A_j ... A_2 A_0 A_1` | nonzero on 4,608 of 104,976 strings at `j = 4`; 0 differences at `j = 2` and `j = 3` |
| **XD-P1c** | `$sd_coh` right-multiplies, `A^(n-1)(D - d) A_{r_n}(d)` in place of `A_{r_n}(d) A^(n-1)(D - d)` (`d7_digitx.wat`, line 355) | nonzero on 296 of 729 nonzero sites of `A^(4)`; changes the `sxd_coh(4)` and `sxd_coh(6)` digests |

Each plant is planted alone, on the certified build. XD1 must turn RED on each, naming the row that fails. Lane D's step 2 is
certified when XD1 and XD4 are GREEN unplanted, and XD-P1a, XD-P1b, XD-P1c, XD-P4, XD-P5, XD-P6 and XD-P7 each convict. If any of
the three is missed, lane D's step 2 stays uncertified, and the miss is recorded with its reason.
