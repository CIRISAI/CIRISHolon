# The HAND-1 integral driver, amendment 9: the cap and the limit of the long set with the third driver

2026-12-12. Committed alone, before any line it covers is taken again. Amends `SPEC_HAND1_DRIVE_AMEND5.md`,
section 2, in the sentence "Every other run keeps amendment 1's `2000000000` and `timeout 3000`", for the long set
taken with the third driver, and nothing else. No tolerance, no driver, no list and no gate changes.

misfits: M-IDLE-CALIBRATED-TIMEOUT (contacted: `timeout 3000` was set from one point's cost and spent on a loaded
machine; the limits below come from times measured on the loaded machine, the regime they are spent in, and a
limit stops a job and reads nothing), M-RESERVE-BREACHED (no reserve is declared here; "stay unread" is the
order of the read, `KERNEL_B_LOG.md`).

witness: none (this amendment sets a cap and a time limit for runs; it adds no gate and reads nothing).

## What was seen

Counts and times only. No value of a line on lists 0 and 1 was read; the stored lines stay unread until every
integral is in (`KERNEL_B_LOG.md`).

- Stage 1's chain (`hand1_runs/stage1_chain.sh d3 12`), list 0. `trans` at `q = 0.025, 0.0125`: 36 lines, 36 `OK`.
- `I0` at `tol = 1.875e-8`, three link fields: 2,373,752,832 rule points each (amendment 5 forecast `2.6e9`), in
  2,258 to 2,570 s on 12 threads.
- `long` at `q = 0.1` (`tol = 3e-7`, `ID` at `2.25e-7`): two lines `OK`, 1,244,878,848 and 1,242,322,944 rule
  points, 3,603,157,260 and 3,596,528,004 kernel calls, 0 boxes at the depth cap, in 2,553 and 2,657 s on 12
  threads, the machine loaded at 18 to 30 of 32 cores. The third line (field 1, axis 0) reached `timeout 3000`
  and printed no line.
- `long` at `q = 0.05` (`tol = 7.5e-8`, `ID` at `5.625e-8`): the lines of field 1 and field 2 reached
  `timeout 3000` and printed no line. Field 3 was running when this was written.
- The runner writes `FAILED <the line's parameters>` for a run that prints no line. Amendment 1 asks for `CAPPED`
  with its counts; the third driver killed at the limit prints none.

## The fault

Amendment 5 forecast the cost of `I0` and gave it its own cap and limit. It gave the long set none: at `q = 0.1`
the long set runs within 15 % of `timeout 3000` on a loaded machine, and at `q = 0.05` its tolerance is 4 times
tighter.

## The cap and the limit, derived from the counts above

- **`q = 0.05`.** By the law the exterior's cost has followed on every point seen, `tol^-0.44`
  (`DRIVE2_COST.txt`, amendment 5), 4 times tighter costs `4^0.44 = 1.84` times the points:
  `1.245e9 x 1.84 = 2.29e9` rule points and `6.63e9` kernel calls. The cap is four times the forecast, as
  amendment 5 set `I0`'s: `max_evals = 10000000000`. At the rate measured on the loaded machine,
  `3.60e9 / 2,657 = 1.36e6` calls a second, the forecast takes 4,880 s; the limit is twice that:
  `timeout 9800`.
- **`q = 0.1`.** The cap stays `2000000000` (the two lines took `1.245e9`). The limit is twice the longer of the
  two times seen: `timeout 5400`.
- A run that reaches its limit is recorded as `CAPPED limit <the line's parameters>`; a run that reaches
  `max_evals` prints the driver's own `CAPPED` line with its counts. Neither is left running and neither is read.
- The `FAILED` lines of the long set are moved, as written, to `hand1_runs/stage1_long_limit_reached.txt`
  before the lines are taken again, so that the runner takes them again. They hold parameters only.
- The lines are taken by `hand1_runs/stage1_long9.sh`, which calls the third driver as `stage1_lead3.sh` does,
  with these caps and limits and nothing else changed, after the chain has ended. The driver's bits do not depend
  on the thread count (gate G-D3t), so the thread count is the machine's.

## What this does not change

`trans` and every run of the second driver keep amendment 1's cap and limit. Gate G-D3d, the tolerances of
amendment 5, and the order "no value read until every integral is in" stand.
