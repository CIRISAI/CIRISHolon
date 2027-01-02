# TURN-ONE-2 results: the kernel holds the six-copy form level by level at the hand's size, and its ratios are four and one

2027-01-02. Stake `TURN_ONE2_STAKE.md` (frozen at `be0fad90` on `unify/turn-one2`), amendments 1 to 6, the last two committed alone
on 2027-01-02 before the stages they touch (`131cfc776` is amendment 6). Instrument, host and driver on `claude/turn-one2-rerun`
(`53470737d`, `03dffdd93`). Logs in `turn_one2_runs/logs_cpu/`. Campaign 131.

## The finding

A word has six copies, and one turn of the hand's size sets their phases apart. TURN-ONE-1 could not read how the copies wear there,
because its starts mixed levels. Here each start is one level of the form, written on its own vector.

**The kernel holds the form, level by level.** Each of the 6,912 starts decays at one rate, on every mirror mode of the boxes of 15, 21
and 27, for both turns, at the hand's size for `lambda = 1` and for `lambda* = 0.946455`. Its rate is the form's: the medians by level run
from `0.95985` to `0.99991` of it.

**The ratios, with the turn on one direction (T-ONE):**

| line | fires | value | boxes 15, 21, 27 | the form's |
|---|---|---|---|---|
| P, the second pair over the first, `lambda = 1` | **FOUR** | `3.89894` | `3.5081, 3.9033, 3.8989` | `3.90749` |
| P, `lambda*` | **FOUR** | `3.90257` | `3.4956, 3.9026, 3.9047` | `3.90473` |
| H, the top light level over the heavy, `lambda = 1` | **ONE-SCALE** | `0.980755` | `0.99488, 0.96090, 0.98075` | `0.981817` |
| H, `lambda*` | **ONE-SCALE** | `0.989498` | `0.99478, 0.95985, 0.98950` | `0.991563` |
| N, the lightest over the next, `lambda = 1` | **HIT**, neutrinos, reading A | `0.256480` | `0.28506, 0.25619, 0.25648` | `0.255919` |
| N, `lambda*` | **HIT**, neutrinos, reading A | `0.256241` | `0.28607, 0.25624, 0.25610` | `0.256100` |

**With the turn alike on the three frames (T-FRAME), all six lines fire NOT-READ.** The form's own levels do not converge at 12 places
there, which amendment 3 had written down before the run.

## What the numbers say

- **N and P are one number.** On T-ONE the two lightest levels are the odd members of the first and second pairs, so `N = 1 / P`, box by
  box. The two HITs and the two FOURs are one reading: the second pair wears four times as fast as the first.
  `MirrorSpin.second_is_four_times_first` holds at the hand's size on the kernel, to `2.5 %`.
- **What N stands on is the record's own neutrino row.** The stake sets N against `0.0447 / 0.1787 = 0.25014`, the neutrino rule's `1`
  and `4` at the lightest mass `2.2404` meV. No experiment has measured that ratio. So this HIT says the copies and the neutrino rule
  both have a one and a four. On the charged families N stands far off: the nearest, down over strange, is `0.050`.
- **The turn's size does not move the ratios.** From half the turn to twice it, the form's three ratios go as the turn to a power between
  `-0.285` and `0.285`, and on the largest box between `-0.052` and `0.025`. So on this carrier H reaches charm over top, `3.26e-3`, at no
  size of the turn in that range. Another carrier has to give it.
- **The value was known.** The form gave `0.2559` and `3.907` before the stake was written, and the stake says so. What was not known is
  whether the kernel holds them at this size. It does.

## The forecast

- **The six T-ONE lines: met.** N a HIT on the neutrinos in reading A, P FOUR, H ONE-SCALE, and the kernel's rate under the form's on the
  levels the read sees.
- **The six T-FRAME lines: not met.** The stake forecast CROSSED. They fire NOT-READ, which comes first in the order, because their
  carrier's gates are red. Their crossed counts are 72 of 72, and 106 to 108 of 108, over the CROSSED bar at every box.
- **Every gate green: not met.** G-VEC was red in the first run, and amendment 3 solved the form's levels to convergence. With that,
  T-ONE's gates are green and T-FRAME's are not.

The forecast counts zero.

## Every branch

The regime of every number: the walk V-C on branch C with the turn on direction 0 (T-ONE) or alike on the frames (T-FRAME), the read first
and then the walk at place 0, channel (a), strength `3.8986e-3`, rates over beats 512 to 4,096, on lane R's certified kernel
(`6e83934a..0481`).

| line | branch | entered | crossed |
|---|---|---|---|
| P-ONE-1, H-ONE-1, N-ONE-1, P-ONE-star, N-ONE-star | FOUR, ONE-SCALE, HIT, FOUR, HIT | 63 of 63, 99 of 99, 108 of 108 | 9 of 72, 9 of 108, 0 of 108 |
| H-ONE-star | ONE-SCALE | 63 of 63, 99 of 99, 90 of 90 | 9 of 72, 9 of 108, 18 of 108 |
| P-FRAME-1, H-FRAME-1, P-FRAME-star, H-FRAME-star | NOT-READ | none | 72 of 72, 108 of 108, 108 of 108 |
| N-FRAME-1 | NOT-READ | 0, 1, 2 | 72 of 72, 107 of 108, 106 of 108 |
| N-FRAME-star | NOT-READ | 0, 0, 1 | 72 of 72, 108 of 108, 107 of 108 |

FEW, BOX, CROSSED, ORDER, AWAY and P-OFF fired on no line. Twelve lines were tried: eight of H and N against eight ratios in two readings,
four of P against one. The HIT and ORDER windows together cover `0.465` (H) and `0.466` (N) of `1e-6` to `0.5` in the logarithm.

## Gates

| gate | result |
|---|---|
| G-COUNT | green: 72, 108, 108 mirror modes |
| G-REPLAY | green: 2 of 2 request files have the record's digests |
| G-FORM-PIN | green: `340bcadb..0bd0e` and `87171158..863fb`; every mode solved in no step equals the record byte for byte at the 12 kernel cells |
| G-ZERO, G-HEAVY | green on 15, 21, 27 at strengths `3/4`, `1/2`, `1/4` |
| G-TURN | green: 0 of 3,024, 4,536 and 4,536 requests differ |
| G-RAY, G-EMBED | green: 288, 432 and 432 modes, the largest `4.441e-16` and `5.551e-16` |
| G-BITS | green: 192 of 192 series equal the certified kernel's bit for bit, on each box |
| G-PLACE | green: 108 of 108 modes, both turns, both places, the largest `6.662e-16` against `7.748e-14` |
| G-CONV | T-ONE green; T-FRAME red at 12 levels in 8 of 18 cells |
| G-VEC | T-ONE green, the largest `1.852e-13` against `1.976e-13`; T-FRAME red at 5 modes in 3 cells |
| G-DISTINCT | green at all 36 cells |
| G-ASSIGN | T-ONE green; T-FRAME red at 4 modes in 3 cells (box 27, keys 500, 702, 253, 270) |
| G-ONE-P | green: 0 of 12 cells fail; every start is one rate at every mode |
| G-FORM-P | green: medians `0.95985` to `0.99991`, inside `[0.875, 1.125]` |
| G-SECOND | green: 4 of 4 tables equal on each box, made a second time |

G-CONV's and G-VEC's red cells on T-FRAME are the ones amendment 3 lists (it counts seven form cells and names eight). G-ASSIGN's four modes
were not known before the run. They gate the same six lines.

**Plants: every one convicted.** P-COUNT (144), P-REPLAY, P-FORM-PIN, P-ZERO, P-HEAVY, P-TURN (648 of 648), P-RAY and P-EMBED (0 of 108
pass), P-BITS (192 of 192 differ), P-PLACE (0 of 108 pass), P-CONV (108 levels), P-VEC, P-DISTINCT and P-ASSIGN (108 of 108 fail),
P-ONE, P-START (TURN-ONE-1's own starts, one rate at `0, 108, 108, 0, 108, 0` of 108), P-FORM, P-SECOND, P-SCOPE, P-HIT, P-BOX, P-CROSS.

## Beside the lines, deciding nothing

- **The kernel's rate over the form's, by how much of the level the read sees.** No part of it: `0.9987` to `0.9999`. A sixth: `0.9810` to
  `0.9939`. A third: `0.9598` to `0.9830`. A click leaves weight on the class it reads and a part of it comes back. The shortfall shrinks
  as the box grows, as the stake's review said.
- **By content,** the first pair's odd level over the heaviest is `2.64e-3`, `1.34e-2` and `6.20e-3` on the three boxes at `lambda = 1`.
  It is not free of the box.
- **At `M_Z`:** H, up `3.68e-3`, down `1.88e-2`, charged leptons `5.89e-2`; N, up `1.98e-3`, down `5.03e-2`, charged leptons `4.75e-3`.

## What changed after the freeze

- **Amendments 1, 2 and 4** change where the run branch starts, the driver's match string and a table that was not cleared. **Amendment 3**
  solves the form's levels to convergence and lets each turn's gates stop its own six lines.
- **Amendment 5** runs every stage again from the first on a 4-core cloud machine with no scheduler; a stand-in runs the driver's jobs one
  at a time. Files of earlier runs that the gates read were made again there and held to the record's digests. One planted job that had
  stopped with an error was mended.
- **Amendment 6** solves both sides of G-PLACE alike. The gate was red before it, at 81 and 68 of 108 modes, because one side held
  converged levels and the other the record's roots. It also makes P-SCOPE read the cell amendment 3 names, and makes two gates print
  what fails.
- **P-SCOPE cannot show** a red T-ONE cell spilling over to T-FRAME, since T-FRAME is NOT-READ already (amendment 6 says so).

## What it owes

By the stake's section 7, and no outcome moves a row of the fair table by itself:

- **HIT:** the other sectors (the word's spin across sectors), the mixing (135), the threshold corrections (136), and the contact that
  makes the hand's size a turn (44, 133).
- **ONE-SCALE:** the next carrier, staked. On this one a light level sits beside the heavy one, so charm over top is not in it.
- **T-FRAME:** what the form holds where the record's root is not a root (amendment 3, item 10), and the read at a tied pair by the pair's
  sum.

## Credit

Three light copies of one family wearing off a rank-one form: Harari, Haut and Weyers (1978), and the breakings of Fritzsch and Xing, as
`PRIOR_ART.md` credits them (C28b, C78). The secular equation the levels solve: Golub (1973), C79.
