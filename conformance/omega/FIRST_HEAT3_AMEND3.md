# FIRST-HEAT-3 amendment 3: plant XT-P2 of amendment 2 replaced, before any plant or gate is run

FROZEN 2026-12-13, committed alone on `omega/first-heat3-run` after amendment 2 (`0f1e5752`) and before any plant, gate or read of
it is run. Amendment 2 stands in every line this file does not replace. It changes no bar, no branch and no prediction.

misfits: M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.
- **M-CONTROL-CANNOT-FAIL.** This file exists because amendment 2's XT-P2 cannot fail (section 0); its replacement was checked on
  paper to change the bits of one pinned record.
- **M-PLANT-OBS, M-PLANT-SECTOR.** The replacement is read on XT2's refused batch, and it is nonzero in one record of that batch
  (`n_end = 16,777,217`) and in `refusals_t`; it changes nothing else.

witness: `step8_speeds` (as amendment 2; this file changes a plant of the lane's refusal gate and reads nothing the spine proves)

## 0. What was seen

Written after the fragment `engine/kernel/src/f0_tensorx.wat`, the referee `walkx/tensor.rs`, `fh3t_ref.rs`, the host `fh3t.mjs`
and `engine/kernel/pinst.json` (`eff71ce6...`, the referee's kernel-mode pins) were written and the joined kernel built
(`2275b5d1...`; the module without `f0_tensorx.wat` is `488faa8a...`, the certified kernel at `95270a45`). No plant, no gate and no
read has been run; the pins were written and not compared with the kernel.

Reading the fragment against amendment 2's plant table: XT-P2 removes "the finite test on `p1`". The record's guard on `p1` has two
clauses, `p1 - p1 == 0` and `|p1| < 64`, and `NaN` and `+inf` both fail the second (`|NaN| < 64` and `inf < 64` are false). With
the first clause removed, both records are still refused with the same outputs and the same `refusals_t`: the plant cannot turn
XT2 red. With both clauses removed the records reach `l1_sincos`, whose own guard traps (`unreachable`), so the plant would land
as a trap and not as a read.

## 1. The replacement

| # | plant | must turn red | landing (on paper) |
|---|---|---|---|
| XT-P2 | a copy of the fragment with the test `n_end <= 16,777,216` removed | XT2 | the refused batch's record `(p1, n_start, n_end) = (0.1, 1, 16,777,217)` is accepted: its `O5 = 16,777,216` steps and its state nonzero where the pins hold `+0` and `O47 = 1.0`; the batch returns `1` against `0`; `refusals_t` one lower after it |

Everything else in amendment 2, section 7, stands.
