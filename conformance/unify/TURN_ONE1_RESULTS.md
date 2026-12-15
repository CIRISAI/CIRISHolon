# TURN-ONE-1 results: all twelve lines fire NOT-READ on G-ONE, G-FORM and G-FORM-S

2026-12-15. Stake `TURN_ONE1_STAKE.md` (frozen at `9909c5f3` on `unify/turn-spread1`, copied at `0f650d29`),
amendment 1 (`3a1346ae`: the boxes of 15, 21, 27, because lane R's certified kernel refuses `L > 32`), instrument
`ae2e4cfc`, host and driver under amendment 1 `55399a7f` (host `3572c8e9`). Logs in `turn_one1_runs/logs/`
(`514a21e7`, `d4174950`, `ba108493`, `7dadd0bd`).

## The finding

At the hand's own size, `X_0 = 0.0214`, the kernel's five light starts do not each decay at one rate. The one-rate test
(slopes over the window's two halves within `0.125`) fails at most modes. At the record's standing read, all five
starts are one rate at 0 of 72, 0 of 108 and 0 of 108 modes on T-ONE, and at 2, 2 and 0 modes on T-FRAME. At the
holding strengths only T-ONE at half the hand's size (`sigma = 1/2`) passes, at 7 of its 9 cells. G-ONE, G-FORM and
G-FORM-S are red. By section 6, every one of the twelve lines (`P`, `H`, `N` on T-ONE and T-FRAME at `lambda = 1` and
`lambda* = 0.946455`) fires **NOT-READ**: "a gate red". No ratio is read.

This matches TURN-SPREAD-1's hand's view (`TURN_SPREAD1_RESULTS.md`). At the hand's sizes the light levels sit at the
heavy level's size: on box 21 the five light levels run `6.3e-3` to `1.64e-2` against a largest rate of `1.70e-2`. When
the levels lie that close, the light starts mix and do not decay as single rates.

## Gates

| gate | result |
|---|---|
| G-COUNT | GREEN: 72, 108, 108, 180 on 15, 21, 27, 33 (read before amendment 1); P-COUNT convicted (box 27 gives 144) |
| G-ZERO | GREEN on 15, 21, 27 at all three strengths, every mode; largest `|ln F(512)|` `1.739e-13` against `6.821e-12` (15), `1.185e-13` against `9.550e-12` (21), `1.670e-13` against `1.228e-11` (27); P-ZERO convicted (108 of 108 fail) |
| G-HEAVY | GREEN on 15, 21, 27; P-HEAVY convicted |
| G-REPLAY | GREEN, 9 of 9 canonical digests equal RANK-RATIO-1's; P-REPLAY 0 of 9 equal, convicted |
| G-FORM-PIN | GREEN; P-FORM-PIN convicted |
| G-TURN | GREEN: 0 of 9,936 (15), 0 of 14,904 (21), 0 of 14,904 (27) requests differ from the written vectors; P-TURN convicted (648 of 648 fail) |
| G-BITS | GREEN, 192 of 192 on each box; P-BITS convicted on each |
| G-PLACE | GREEN: T-ONE and T-FRAME, `p = 1, 2`, 108 of 108 modes within `7.748e-14` (largest `6.662e-16`); P-PLACE passes at 0 of 108, convicted |
| G-CONV | GREEN: every mode of 96 of 96 cells converged; P-CONV 0 of 108 converge, convicted |
| **G-ONE** | **RED**: 47 of the 54 holding cells have a light start that is one rate at not more than half of the modes (the host's line prints "of 72", the stake's count before amendment 1; it counted the 54 cells listed in `gcells.txt`). The 7 cells that pass: T-ONE at `sigma = 1/2` on 15 (3 strengths), 21 (`t = 3/4, 1/2`) and 27 (`t = 3/4, 1/2`) |
| **G-FORM** | **RED**: 40 of the 54 cells outside `[0.875, 1.125]` or with no mode where all five starts are one rate. Where the rank medians exist, they lie from `0.9544` to `1.1181` |
| **G-FORM-S** | **RED** at all 6 standing-read cells: all five starts one rate at 0 / 72, 0 / 108, 0 / 108 (T-ONE) and 2 / 72, 2 / 108, 0 / 108 (T-FRAME) |

One-rate counts at the holding cells, the five starts by box (from `gcells.txt`). T-ONE at `sigma = 1/2`: 45 to 72 of 72
(15), 36 to 108 of 108 (21), 54 to 108 of 108 (27). T-ONE at `sigma = 1`: 0 to 99 per start, all five at 0 to 36 modes.
T-ONE at `sigma = 2`: all five at 0 modes on every box. T-FRAME at every scale: all five at 0 modes on every box (single
starts 0 to 61).

The run stopped at gcells, as the driver stops on a red gate. P-ONE, P-FORM-S and P-FORM were not run. The lines,
the beside lines and the second read follow GATES_GREEN in the driver and were not taken. A red gate means no line is
read.

## What it states, and what it owes

NOT-READ (section 7): "the gate, cell or group that stopped it, with its numbers". The numbers are above. At the
hand's size, the turn on one direction or on each frame's first direction mixes the five light starts. The kernel's
single-rate fit does not hold the form's levels there, so the stake's ratios `P`, `H`, `N` take no read on the kernel.

Owed, as one run: the six copies' ratios at the hand's size, read by content. Each light level's rate is taken from its
own eigenvector, the form's level with its content weights, which the stake already prints. Section 7's CROSSED debt
names this read: "a read by content at the hand's size alone". It needs a kernel hold that does not ask a mixed start
to decay at one rate. One example is the kernel's fidelity projected on the form's six eigenvectors, held to the form
within `phi`. The box of 33 on lane R is owed as a kernel tier (amendment 1).

## The regime

V-C on branch C (copies `-3 .. 2`), turned by `sigma X_0(lambda)` as T-ONE (positions 0, 4, 7, 11, 13) or T-FRAME
(positions 0, 4, 5, 9, 10, 14), `X_0(1) = 0.021411882388725895`, `sigma = 1/2, 1, 2`; the boxes of 15, 21, 27 with 72,
108, 108 mirror modes; the read first and then the walk at place 0, channel (a); holding strengths `3/4, 1/2, 1/4` over
512 beats (rates over 64 to 512), the standing read `t_s = 3.8986e-3` over 4,096 beats (rates over 512 to 4,096); lane R's
certified kernel `6e83934a..0481`, runner `ce93adce..a5be`.
