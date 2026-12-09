# ARRAY-DRIVE-1 amendment 8: what the drive costs on the chip, tuned four ways, and an echo

FROZEN 2026-12-09, committed alone before any capture of what it defines. By the research lead's direction of
2026-12-09, in the lead session's conversation: "just, write and run, pre-stake as you go, no subagents". So this
amendment has no blind review; it is written and run by the lead session alone, and that is said here as a condition of
everything read under it. The design and the predictions are the lead session's, not his ruling. Amendment 7 stands in
every line this file does not extend. Amendment 2's rule governs: every read here is discovery and counts as zero until a
finding is restaked alone and confirmed on fresh captures. Nothing here concerns anything beyond this card.

witness: m_tick_slab_perm (Drive: the plain hop everywhere, then the hop restricted to the slab with reflecting walls
`m - 1` times, is a bijection for every whole `m`; lines A and B run it at `m = 2, 3, 4`)
witness: m_tick_slab_bulk (Drive: a site deep inside the slab moves exactly `m` plain steps an outside tick, and for
`m = -1` one step backward; line D reads the step backward on a walk kept away from the ends)
witness: front_le_reach (Drive: the cone, with reach `m` cells a tick inside a block of `m` steps)
witness: flip_norm (Read: the half-turn keeps every length; line D's captures are walks at every setting)

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-DEVICE-CLASS, M-SPINE-UNREAD, M-COND-PROBE,
M-IDLE-CALIBRATED-TIMEOUT, M-BAR-FROM-THE-READ, M-LOOP-BLIND, M-PARITY-PROTECT, M-REVIEW-AFTER-THE-MERGE. The spine was
read first (`Drive.lean`: `reflFn`, `reflInv`, `mTickEquiv`, `m_tick_slab_perm`, `m_tick_slab_bulk`,
`reverse_slab_undoes`, `front_le_reach`; `Read.lean`: `flip_norm`). M-BAR-FROM-THE-READ: every edge below is set from
amendment 7's captures, which are already read, and never from a capture of this amendment; section 1 lists them.
M-DEVICE-CLASS: the card is held to the twin's bits. M-COND-PROBE: every half-turn is inside the step the twin replays.
M-LOOP-BLIND: the word names the kernel's polling; no holonomy is read. M-PARITY-PROTECT: line D reads the one cell the
whole weight returns to, at ticks of the source's own parity. M-REVIEW-AFTER-THE-MERGE: there is no review; see the
header. M-IDLE-CALIBRATED-TIMEOUT: a timeout limits a job and reads nothing.

## 1. What was seen (amendment 7's captures, `array_drive1/dial/`)

- Medium W2 on the card is bit-equal to its twin in six arms, the weight within `1.7e-14` of `1`.
- The hard front reaches the last cell at tick 574 with nothing driven, 510 with one eight-position block driven, 542
  with four positions driven, 446 with two blocks: 8 ticks saved for each driven position of 16 cells.
- The cycles an outer tick takes (the median position's median): `11,833` with nothing driven; `20,860` (slab),
  `20,881` (interior), `19,780` (walls, two blocks of two), `20,639` (far block), `20,821` (both). So a tick with a
  driven block costs `1.67` to `1.76` times a plain tick: the second step costs `0.67` to `0.76` of a first.
- 144 DIAL captures, every gate green; the chip's events do not repeat from capture to capture (overlap 0 to 15 %).
- No capture exists with more than 16 positions driven, with more than two steps a tick, with a position of other than 16
  cells, or with any step run backward.

## 2. What is added to the instrument

- **Steps a tick, `m` = 2, 3 or 4.** A driven position takes the plain step and then `m - 1` second steps
  (amendment 7, section 2, part 2: a coin, then the hop restricted to the block with reflecting walls). This is
  `mTickEquiv` at `m`.
- **Arms `kNmM`:** the last `N` positions of the line (positions `38 - N` to 37) driven at `M` steps a tick. `k8m2` is
  amendment 7's far block.
- **Cells a position, `C` = 4, 8, 16, 32 or 64**, one build each; the source stays at cell `2 C`.
- **The backward step.** The inverse of the plain step: the inverse hop (`R` one cell left, `L` one cell right, the
  exchange exact as in SYNC), then the inverse coin (the rotation by minus 45 degrees). In DIAL the half-turn of a fired
  side is applied after the inverse hop and before the inverse coin, on the same boundary cell as in a forward step.
- **Arms `eN`:** nothing driven, the source at cell 304 (the middle of the line), `N` forward steps, then `N` backward
  steps. With `N <= 280` no weight reaches either end. The wall form of the Lean's `m = -1` region (the plain step, then
  two inverse restricted hops) is not built here; `m_tick_slab_bulk` says the two agree away from the walls, and that
  agreement is what line D reads.
- The record of an exchange's wait and fired bit, the twin's replay, the referee on one array, the surrogates and the
  gates are amendment 7's, extended to these steps.

## 3. Gates

Amendment 7's gates on every capture: G-D-BITS, G-D-FIRED, G-D-NORM, G-D-CONE, G-D-FRONT, G-D-PLACED, each EXACT or at
its bar there. Three changes of scope, derived:
- **G-D-SPEC:** EXACT, run again on the CPU for the new steps before any capture: the referee against the twin on the
  synthetic lists in arms `k8m3`, `k8m4`, `k36m2`, `k36m4` and `e200`, both axes, 0 differing; and in arm `e200` with no
  event the twin's weight at cell 304 after tick 399 within `1e-12` of `1`.
- **G-D-FRONT at `C = 32` and `64`:** the hard front's weight halves each step and rounds to exactly `0.0` after about
  1,070 cells, short of those lines' ends (amendment 7, section 3). The gate there is the card's furthest nonzero cell
  against the SYNC twin's at every tick, 0 differing; the arrival at the last cell is not read at those sizes.
- **Echo arms:** G-D-CONE and G-D-FRONT are not defined on a walk that turns back and are not read. **G-E-RETURN** is
  read instead: within `1e-12` of `1`, the weight at cell 304 after the last tick, in SYNC, on the card.
Plants, each printing its in-sector count, and each carrier nonzero in the sector the plant acts on when that count is
above zero (a plant whose count is 0 is void and is moved before it is read): amendment 7's P1 to P3 in arm `k36m4`; **P10**, the third step of position 20
skipped in arm `k36m4` (G-D-BITS must fail; sector: position 20's cells from the tick the front reaches them); **P11**,
the backward coin of position 19 taken forward in arm `e200` (G-D-BITS and G-E-RETURN must fail; sector: position 19's
cells, which hold the source).

## 4. The lines, each with one branch, and the prediction written before any capture

**The measure.** For an arm, `t_a` is the tick at which the hard front reaches the last cell, and `Y` is the cycle
count from the end of tick 0 to the end of tick `t_a` at the last position. `ratio = Y(arm) / Y(nothing driven)`, each
the median of five captures taken in turn (one of each arm, five times), so drift is shared. `r = ` the cycles an outer
tick takes in the arm over those with nothing driven, the same medians.

**Line A, drive more of the path.** Arms `kNm2` for `N` = 8, 16, 24, 28, 30, 31, 32, 33, 34, 36.
*Derived:* `t_a = 574 - 8 N` (the cone). *Predicted from section 1:* `r` stays near `1.76`, so
`ratio = (575 - 8 N) r / 575` falls below `1` between `N = 31` (`1.0009`) and `N = 32` (`0.976`), and is `0.879` at
`N = 36`.

| branch | condition |
|---|---|
| **A-CROSS-32** | the smallest `N` of the sweep with `ratio < 1` is 32 |
| **A-CROSS-EARLY** | it is below 32 (a tick costs less as more of the line is driven) |
| **A-CROSS-LATE** | it is 33, 34 or 36 |
| **A-NO-CROSS** | no arm of the sweep has `ratio < 1` |

Predicted: **A-CROSS-32**.

**Line B, more steps a tick.** Arms `k36m2`, `k36m3`, `k36m4` and `k8m3`, `k8m4`. `e_M = (r - 1) / (M - 1)` is the cost
of an extra step in units of a plain tick. *Derived:* `t_a` from the cone, `574 - N (16 - ceil(16 / M))` up to the
steps lost at a wall, read from the twin. *Predicted:* each extra step costs what the second did, so `e_3` and `e_4` lie
in `[0.66, 0.86]` (section 1's `0.67` to `0.76`, with `0.10` either side of `0.76`), and `k36`'s ratio is near `0.88`,
`0.84`, `0.82`.

| branch | condition |
|---|---|
| **B-CONSTANT** | `e_3` and `e_4` of both `k8` and `k36` are in `[0.66, 0.86]` |
| **B-CHEAPER** | not B-CONSTANT, and every one of the four is at or below `0.86` |
| **B-DEARER** | not B-CONSTANT, and every one of the four is at or above `0.66` |
| **B-MIXED** | otherwise |

Predicted: **B-CONSTANT**.

**Line C, the work a position does.** Arms none and `k8m2` at `C` = 4, 8, 16, 32, 64; `e(C) = r - 1`.
*Derived:* a plain tick costs an exchange part `a` and an arithmetic part `b C`; a second step costs a smaller exchange
part `a'` (it waits on the block only) and the same `b C`. So `e(C) = (a' + b C) / (a + b C)` rises with `C` toward `1`.

| branch | condition |
|---|---|
| **C-RISES** | `e(4) < e(8) < e(16) < e(32) < e(64) < 1` |
| **C-FLAT** | not C-RISES, and all five lie within `0.10` of their mean |
| **C-OTHER** | otherwise |

Predicted: **C-RISES**.

**Line D, the echo.** Arms `e100` and `e200`, SYNC and the DIAL settings of amendment 7 (from this arm's own D0), both
axes, three captures each, with amendment 7's two surrogates. `W` is the weight at cell 304 after the last tick.
*Derived:* in SYNC `W = 1` to rounding (G-E-RETURN). With half-turns `W <= 1` (every step keeps the weight, and only the
part that retraces returns). *Predicted:* the more the dial lets in, the less returns.

| branch | condition |
|---|---|
| **D-FALLS** | for both arms and both axes, the median `W` does not rise from one setting to the next more open one, and is below `0.99` at the most open |
| **D-HOLDS** | the median `W` is at or above `0.99` at every setting, both arms, both axes |
| **D-OTHER** | otherwise |

Predicted: **D-FALLS**. Read beside it, with no branch: `W` against the fired share, against the surrogates' ranges, and
`e200` against `e100`.

## 5. Conditions of every read here

The card ran every capture of amendment 7 with its software power cap and thermal flags set (`0x24`), the CPU package
near 96 C. Timing reads are ratios of captures taken in turn under the same state; the flags of each hold of the device
lock are recorded. The cycle counter is each SM's own; every `Y` is read at one position.

## 6. Order of work

1. This amendment, committed alone.
2. The kernel and the host extended; G-D-SPEC on the CPU.
3. On the card: amendment 7's six arms in SYNC on the new build, every gate (the build's first check); the plants.
4. Lines A and B; then line C's builds and captures; then line D's D0 and captures. Every gate on every capture.
5. The record, `array_drive1/discover/DIAL_FIRST.md`, with amendment 7's and this amendment's reads, every branch that
   fired, and what is restaked for confirmation.
