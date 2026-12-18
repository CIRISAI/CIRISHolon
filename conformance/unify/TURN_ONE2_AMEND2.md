# TURN-ONE-2, amendment 2: the driver's match string for G-REPLAY

2026-12-15. Committed alone, before the rerun of stage replay.

## What was seen

Stages digests, count and zero on 15, 21, 27 are done: G-COUNT green with P-COUNT convicted, and G-ZERO and G-HEAVY green
with their plants convicted (`turn_one2_runs/logs/`). In stage replay the host printed `G-REPLAY GREEN: 2 of 2 equal;
P-REPLAY CONVICTED`. `S/SO.req` and `S/SF.req` on box 21 have the record's digests (`12c33ef7..`, `9ef99f06..`); the planted
`PSO.req` differs. The driver searched for `G-REPLAY GREEN; P-REPLAY CONVICTED`, did not find it, and stopped the run.

## The amendment

The driver's stage replay searches for `G-REPLAY GREEN:` and for `P-REPLAY CONVICTED`, the host's own words. The gate, its
bar and its plant do not change. Stage replay is run again from the start.
