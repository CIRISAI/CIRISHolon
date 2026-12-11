# WORD-COST-4, amendment 1: the stake's audit lines

2026-12-11, approved by the research lead. Committed alone. Campaign 139.

## What this changes

The form of the stake's footer, and nothing else. No gate, bar, line, plant or number moves, and the read stands as
taken.

## What was already seen

The read was taken before this amendment (`WORD_COST4_RESULTS.md`, `d262e130`): 12 gates green, 11 plants caught,
lines A2 (`x = 91.617 %`), B1 (`R4 = 5.2613`, `z = -1.58`), C2 (`0.0720` against `0.0646`), D2 (span `0.1035`) and
CMP4-BOTH-AT-A-PRICE.

## The fault

The stake was frozen (`607d4b0e`) without the prereg audit being run on it. `Audit/prereg_audit.py` refuses its
footer on five counts:

| what the audit refuses | what this amendment writes |
|---|---|
| the witness line names a file, not a theorem | one theorem's name on each witness line |
| it cites `M-REGIME`, which is not in the registry | the regime in plain words |
| `M-PLANT-SECTOR` is contacted and not cited | cited, with each plant's sector |
| no plant states its failing outcome | the failing outcome, with its number |
| a theorem is cited without the hypothesis the run constructs | the hypothesis and how the run constructs it |

## The footer as amended

The stake's text from its `misfits:` line to its end is replaced by the lines below. With them the audit says
ADMITTED.

misfits: M-VOLUME-SCALE (contacted: `u_g`, 16 against 32 modes an axis, and 64 reported), M-PLANT-OBS (each plant
names its gate), M-PLANT-SECTOR (each plant is nonzero in the sector the plant acts on: the rent of the states its
own gate reads), M-DEVICE-CLASS (contacted: the lines are read on the kernel; the referee is held to it by G9).

The regime of every number read here: `delta = h = 0.02`, `a = 0.01`, each word held over its corner's part of the
zone; line D stakes the pump's regime.

A plant fails when its gate or line stays green with the fault planted; 0 of the 11 plants may be left green.

witness: `StraightLine.Phi` (step 3, with `gturn`: a mode's turn, zero only at a whole turn on every axis).
witness: `Forced.origin_no_turn` (with `corner_turns` and `Phi_corner`).
The hypothesis of these that the run constructs is a mode off a whole turn, `Phi k != 0`: each word is held over
its corner's part of the zone, 512 states, of which only the sharp origin mode has `Phi = 0`. The stake reads the
rent of those states; it tests neither file.
