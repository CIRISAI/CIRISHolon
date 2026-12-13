# BREAK-RANK-ONE-3 results: one turn of the walk gives every light copy a mass, and one light scale

2026-12-11. Campaign 131. Stake `BREAK_RANK_ONE3_STAKE.md` (frozen `d90bde34`), amendment 1 (`745d4836`), amendment 2
(`471ff9b6`, `5fe4d2ec`). Kernel lane R (`kernel.wasm` `6e83934a..`), bit for bit with the referee stage `br3ref.rs`
(`kernel/s1x-br3`, `53a99f22`). Logs in `break_rank_one3_run/logs/`, the fitted rates in `break_rank_one3_run/rates/`.

## The finding

**The stake is met on all three lines: Q-FROZEN, S-SECOND and F-FORM fire, as forecast before the run.**

A turn of the walk off three, along one direction, breaks rank one. Every light copy takes a mass. The mass is second
order in the turn, exponent `p = 1.9762`, and goes as one over the read's rate, exponent `q = -1.0820` at the median
(`-1.0827` to `-1.0820`, 378 of 378 included modes inside `(-1.5, -0.5)`). The five light copies come out within
`0.791` of one another (`rho` median `0.7909`, from `0.7853` to `0.8096`; the form's `0.7843`; 1,674 of 1,674 included
mode-rungs within `3f` of the form, largest miss `4.5e-2`). One turn gives one heavy scale and one light scale. The
second light scale, the world's first family, is not one turn's.

## Gates and plants (all green, all convicted)

| gate | read | plant |
|---|---|---|
| G-ZERO | the heavy copy's class rates `(1.194707e-1, <= z_R, <= z_R)` on 1,296 of 1,296 modes; the sector starts keep their weight on 3,888 of 3,888 mode-strengths (19,440 starts), largest `2.567e-13` against `5.457e-12`; `Gamma_b = 2.468601e-1, 1.400305e-1, 6.257473e-2` at strengths `3/4, 1/2, 1/4`, the same at every mode | P1, the diluted read: fails 1,296 of 1,296, largest `6.924e-1` |
| G-RUNG (amendment 2) | the median of `x` over the split modes is `2^j / 256` at the 4 staked rungs, off by `0` | P6, `eps_*` doubled: fails 4 of 4 |
| G-TURN | 0 of 15,936 requests differ from `T(eps_j)` to the bit | P3 fails 96 of 96; P3b fails 2,592 of 2,592 |
| G-BITS | 96 of 96 referee series equal lane R's bit for bit | P2, the turn moved by `1e-9`: 96 of 96 differ |
| G-ONE-EXP (amendment 1) | the one-rate modes are more than half of the modes in range at every rung and strength: 432 of 432 (R0, R1, R2, Q34), 378 of 378 (R3, 54 out of range), 378 of 432 (Q14, 54 left out) | P4, the weak read on the 13 split drawn modes: 13 of 13 fail |
| line S | | P7: `p = 0.9762`, S-OTHER |
| line F | | P8: `rho` median `0.0395`, F-WORLD |
| line Q | | P9: `q` median `1.0665`, Q-DIRECT |

## The lines

| line | branch | the numbers |
|---|---|---|
| Q, the order in the read (rung 2, strengths `3/4, 1/2, 1/4`) | **Q-FROZEN** | `q` median `-1.0820`; 378 modes in `(-1.5, -0.5)`, 0 in `(0.5, 1.5)`, 0 elsewhere |
| S, the order in the turn (strength `1/2`) | **S-SECOND** | `p = 1.9762` on 1,674 included mode-rungs |
| F, the light copies against one another | **F-FORM** | `rho / rho_form` median `1.0085`; 1,674 within `3f`, 0 at or under `0.05`, 0 between |

## What the turn does on the box of 12 (amendment 2's finding, on the staked box)

With `n_1, n_2, n_3` the mode numbers, the turn along direction 1 leaves the 864 modes with `n_2 + n_3` odd exactly
unsplit: their six levels are one level, largest `|D|` `2.5e-15` at every staked rung. It splits the other 432 by
exactly `2 pi eps` (378 modes) or `6 pi eps` (54 modes), six levels in a straight line. The lines are read on the
432. Off the box of 12 (`L = 15, 18, 21`) no mode is unsplit.

## Printed beside, deciding no line

- The light rates sit under the form's: `T / T_form` median `0.8139, 0.8087, 0.7942, 0.7726` at rungs 0 to 3, and
  `T Gamma_b / D^2` median `9.2800` against the form's `35/3`.
- The light rates over the largest, rung 0: `0.7854, 0.7854, 0.9527, 0.9527, 1`.
- A light start's weight on the six sectors after 512 beats, rung 0: `3.77e-4` on the heavy sector and `0.205` to
  `0.223` on each of the five light ones.
- The heavy copy's own vector keeps `0.500000` on sector 3, which no read touches, at every mode.
- Arithmetic on line S's fit (exponent `1.9699`): the largest light rate over `Gamma_b` equals a measured second
  mass over third at `x = 0.0431` (`0.0037`), `0.0990` (`0.019`) and `0.1759` (`0.059`).
- Rungs 6 and 8, the 32 drawn modes: 19 of the 32 are unsplit on this box, so the printed medians fall on unsplit
  modes and read no crossover.

## What the outcome states

Stake, section 7: a turn of the walk off three breaks rank one into one heavy and one light scale; every light copy
takes a mass of second order in the turn over the read's rate, the five within `0.785` of one another. A second light
scale is owed to campaign 131's next stake, and the mixing with it to campaign 135. No row of the fair table moves by
this read alone.

## For the research lead

1. Half of the heavy copy's vector lies in sector 3, which no read touches (the review's finding B1, now measured:
   `0.500000` at every mode). Its bearing on KEYSTONE-1's count of copies.
   The count is proved (`lean/CIRISHolon/SixCopies.lean`): six sectors are three classes by two parities; a class
   is two sectors of opposite parity, one half-step of the keystone's walk apart (the odd places of the beat are
   after steps 1, 4, 6, 9, 11 and 14, and the words' places 0, 5 and 10 are even); a half-step moves every site and
   the front together, so a site's sector counted from the front is kept; a plane sits in one sector; a vector spread over a
   class has exactly half its weight on each; a read on one sector leaves the other half alone.
2. One turn gives one light scale. What gives the second is 131's next stake.
3. On the box of 12 a turn along one direction splits a third of the modes.

## The passes

The staked box was run five times. Pass 1: G-RUNG red as frozen, which gave amendment 2. Passes 2 to 4 stopped on
faults of the driver or the host (a split-only lane file read by G-BITS; referee answer files appended; plant P4's
modes looked up among unsplit modes), each fixed in the driver or host with its log kept (`gbits_first.txt`,
`gbits_second.txt`, `gone_first.txt`, `grung_as_frozen.txt`). Pass 5 ran in order from G-RUNG with fresh answer
files; G-ZERO's answers, which no rung enters, are those of pass 1. The lane's answers are the same bytes across
passes where compared (R2). No line was read before pass 5.

The regime of every number here: the box of 12, 1,296 modes of which 432 split, six copies, one turn along direction
1 at fractions `eps_* 2^j`, the read at strengths `3/4, 1/2, 1/4`, 512 beats, beats 64 to 512 fitted.
