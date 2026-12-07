# ARRAY-DRIVE-1 amendment 3: the display server, and where the power state is read

2026-12-07. Ruled by the research lead (two questions, both answered as below) after the pilot's first block voided
four times on two clauses of the protocol. Committed alone, before any block is kept. No read has been made.

## 1. What was seen

Block 1 of P0, four attempts, each one trial, each void (`~/.local/share/holon/array_drive1/p0/block01_a1` to `_a4`,
kept on the record and never read). From their records, only these fields were looked at:

| attempt | power state before, after | SM clock before, after (MHz) | worst 10 ms clock deviation in the capture | other processes listed | utilisation samples from other processes |
|---|---|---|---|---|---|
| 1 | 3, 0 | 1455, 2370 | `0.38 %` | Xorg | none |
| 2 | 3, 0 | 1455, 2355 | `0.51 %` | Xorg | none |
| 3 | 3, 0 | 2355, 2355 | `0.35 %` | Xorg | none |
| 4 | 3, 0 | 2355, 2355 | `0.39 %` | Xorg | none |

Coverage `1.0` and median sample `12.3 us` in all four. No timing series, onset, correlation or spectrum of any
attempt was opened. The support check (`66dc6645`) had already shown Xorg on the device with `display_active` 0.

## 2. G-GPU-IDLE: the display server

**Old (section 11).** "... record every process holding the device; the only one allowed is the capture binary."

**New.** "... record every process holding the device. The capture binary is allowed. A process of type `G` whose
name ends in `/Xorg` is allowed to be listed, is recorded in every trial's record as excepted, and voids nothing by
being listed. Any other listed process voids the block, as before."

Unchanged: after the trial the binary reads NVML's per-process utilisation samples since the trial's start, and **a
sample from any other PID, the display server's included, voids the block.** `display_active` is read before each
block as Q7 rules. Plant P-GPU-BUSY stands as frozen.

Why: the display server is on this device for the whole campaign, in every arm alike, with the display itself on the
other adapter; a rule that voids on its presence voids every block and tests nothing. The in-trial utilisation
samples are what catch it doing work.

## 3. The clock rule: where "before" is read

**Old (section 4, item 6).** "... or in which the performance state differs before and after, is a clock void."

**New.** "... or in which the performance state read at the end of the pre-settle (in its last 300 ms, before the
capture starts, never during a capture) differs from the performance state read after the capture, is a clock void."
The state before the pre-settle is still read and recorded; it no longer enters the rule.

Unchanged: the 1 % rule on every sensor's 10 ms clock estimates; no root, no clock pinning; throttle bits logged and
not used; as-treated and as-kept reads and the CLOCK branches; P0 commits its clock-void rate, and above 10 % the rule
returns to the research lead.

Why: the card idles in state 3 and steps to state 0 when the sensors start, so the frozen clause voided every trial
while the clock inside the capture held within half the bar. The pre-settle exists to pin the clock (section 6); the
rule is about the capture.

## 4. What does not change

Every arm, phase, layout, gate other than the two clauses above, plant, floor, bar and branch; amendments 1 and 2.
The four void attempts stay on the record, unread. P0 restarts at block 1 with the next attempt number.
