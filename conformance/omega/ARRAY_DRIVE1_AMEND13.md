# ARRAY-DRIVE-1 amendment 13: skip beside drive, and both run backward

2026-12-09. On the research lead's word ("we had drive and skip as 2 things, this was drive. skip did something
different with the same effect, and both could be forward and back. do backwards now"). Committed alone, before the
kernel it describes is written and before any capture. It adds arms to the walk medium of amendments 7 and 8, whose
gates and rulings stand. Every read here is discovery under amendment 2's rule.

## 1. What was seen before this was written

- `array_drive1/discover/DIAL_FIRST.md`: the drive forward at 2, 3 and 4 steps a tick (the front at tick 574, 287,
  191, 143; an extra step at `0.81` of a plain tick), and the echo of the plain walk (200 steps forward and 200 back
  return within `8.9e-15`).
- No capture exists with a driven block run backward, with a block at 0 or fewer steps a tick, or with a block whose
  cells hop two. Amendment 8 says of the first: "The wall form of the Lean's `m = -1` region ... is not built here".
- Amendment 6's first faster block had a wall that was not a bijection, and amendment 7 replaced it with the drive.

## 2. The two things, as `Drive.lean` has them

- **Drive** (`mTickEquiv`, `m_tick_slab_perm`): the plain step everywhere, then the step restricted to the block
  with reflecting walls, `m - 1` times. For `m` below 1 the restricted step is taken backward, `1 - m` times: once
  at `m = 0`, twice at `m = -1`, three times at `m = -2`. `m_tick_slab_bulk`: deep inside, a site moves `m` plain
  steps an outer tick.
- **Skip** (`slabFn`, `slab_perm`): 1 step in which a cell of the block hops 2 cells, with the wall rule:
  the right-mover of the block's last cell becomes the left-mover of the cell before it, and the left-mover of the
  block's first cell becomes the right-mover of the cell after it. Its inverse is `slabInv`.
  `naive_slab_not_injective`: without the wall rule a hop of two in a block is not a step.
- **The same effect:** `slab_front_inside`, `two_tick_slab`: deep in the block, both carry a site two cells an outer tick.
- **On the walk's weights:** a forward step is its coin and then its hop; a backward step is the inverse hop and
  then the inverse coin; a tick run backward is its steps run backward in the reverse order. A skip tick is one
  coin and the hop of two.

## 3. Medium W3 and its arms

Medium W3 is medium W2 with each position's steps of a tick given as a list (forward or backward, plain or
restricted to its block, or a skip). Kernel `kernels/array_walk3.cu`, host, twin and referee `array-walk3`; W2's
kernel is not changed. All captures in mode SYNC, 16 cells a position, 38 positions.

- `kNmM`: the last `N` positions at `M` steps a tick, `M` from `-2` to `4`.
- `zN`: the last `N` positions skip.
- `kNmMeT`, `zNeT`: that arm for `T` ticks, then each of those ticks run backward, `T` times.
- `rNeT`: every position plain for `T` ticks; then the `N` middle positions at `m = -1` and the rest plain, `T` ticks.

Fronts are read with the source at cell 32 (as amendment 8's lines A and B) and echoes with the source at cell 304
(as its line D).

## 4. The lines, each staked before its captures (exactly one branch fires a line)

**Line F, skip's front.** Arms `z36`, `z8`, with `k36m2` and `k8m2` taken beside them. Read: the tick at which the
furthest nonzero cell first reaches cell 606 or beyond.
*Derived:* skip and drive both move the front two cells a tick within the block; a front that enters a skip block
from outside is one cell behind the drive's.
- **F-SAME:** the two arrival ticks differ by 1 or less at `N = 36` and at `N = 8`. *Predicted.*
- **F-OTHER:** otherwise.

**Line G, what skip costs in the chip's own time.** Arm `z36` against `k36m2` and nothing driven, five captures
each, taken in turn. Read: cycles from the first tick to the arrival tick, against nothing driven.
*Derived from amendment 8's cost record:* a skip tick is one coin, one exchange, one record and a hop of two, so it
costs between `1.0` and `1.3` plain ticks, and the whole path is crossed in half the ticks: `0.50` to `0.65` of the
undriven cycles. The drive at two steps read `0.902`.
- **G-HALF:** the ratio is `0.65` or less. *Predicted.*
- **G-BETWEEN:** above `0.65` and below `0.90`.
- **G-AS-DRIVE:** `0.90` or more.

**Line H, backward.** Echo arms `k36m2e120`, `k36m4e60`, `z36e120` (a driven or skipped line run back) and `r30e100`
(the `-1` case in its wall form: `reverse_slab_undoes`). Read: the weight at cell 304 after the last tick.
*Derived:* each tick is a permutation of the sites composed with coins, so its backward run returns the start; in
`r30e100` the weight stays 140 cells or more from the block's walls, where `reverse_slab_undoes` holds.
- **H-RETURN:** all 4 arms return within `1e-12` of `1`. *Predicted.*
- **H-PART:** at least 1 arm and fewer than 4 return within `1e-12`. The arms that do not are named.
- **H-NONE:** no arm returns within `1e-12`.

**Line J, a front that meets a block at 0, -1 and -2 steps a tick.** Arms `k8m0`, `k8m-1`, `k8m-2`, source at cell 32.
*Derived:* at `m = 0` the plain step and one restricted step backward cancel inside, so nothing moves in the block
and nothing passes it: the weight gone through the right end is exactly `0` at every tick. At `m = -1` and `-2` a
right-mover is turned at the wall and carried on through the block as a left-mover at 1 and 2 cells a tick, so the
front arrives as with nothing driven (tick 574) and as at two steps a tick (tick 510).
- **J-AS-DERIVED:** at `m = 0` the weight through the right end is exactly `0` at all 800 ticks; the arrival at
  `m = -1` is within 2 ticks of 574 and at `m = -2` within 2 ticks of 510. *Predicted.*
- **J-OTHER:** otherwise; the three readings are printed.

## 5. Gates and plants

- **G-D-SPEC, EXACT, on the CPU before any capture:** a referee written on one array of 608 cells from the Lean's
  site maps (`shiftFn`, `reflFn` and its inverse, `slabFn`, `slabInv`) and the coin, against the twin, in every arm
  of section 4 on both axes: 0 differing.
- **G-W3-W2, EXACT:** medium W3 in arms `c0`, `k36m2`, `k8m4` and `e200` gives the bits of medium W2's twin: 0 differing.
- **G-D-BITS, G-D-NORM (within `1e-12` of `1`), G-D-PLACED** on every capture, as amendment 7 has them; G-D-CONE with
  the reach of a tick equal to its number of steps (2 for a skip); G-D-FRONT on the forward arms; **G-E-RETURN**
  (within `1e-12` of `1`) on the echo arms, as amendment 8 has it.

Plants, each nonzero in the sector the plant acts on and each read before the line it guards:
- **P12:** one backward restricted step of position 33 lets its wall's weight go instead of reflecting it, arm
  `k8m-1`. G-D-BITS and G-D-NORM must fail.
- **P13:** the skip block's last cell hops two with no wall rule (the naive slab), arm `z8`. G-D-NORM must fail:
  this is `naive_slab_not_injective` on the card.
- **P14:** in `k36m2e120` the backward ticks take the plain step backward before the block's steps. G-E-RETURN must fail.
- **P15:** in `z36e120` the backward ticks use the forward wall rule. G-E-RETURN must fail.

## 6. What a read here says

The lines are the walk's own arithmetic run on a classical chip, bit for bit against a referee written from the
Lean, as amendments 7 and 8 were. Line G is the chip's own time. A skip block is the plain walk on every second
cell, so it crosses in half the ticks by taking half the steps a cell. None of this is a measurement of light's speed,
and nothing here concerns anything beyond this card.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-NONBIJECTIVE-STEP, M-DEVICE-CLASS.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant acts on cells the front has reached, checked by its printed in-sector count.
- M-BAR-FROM-THE-READ: `1e-12` is amendment 8's echo bar; the edges `0.65` and `0.90` come from amendment 8's cost
  record, and no skip or backward capture exists.
- M-NONBIJECTIVE-STEP: every step is one of the Lean's permutations composed with a coin; G-D-NORM reads it, and P13
  plants the map the Lean proves is not one.
- M-DEVICE-CLASS: the card against its twin and the referee, bit for bit, on the one card.

witness: `CIRISHolon.Drive.m_tick_slab_perm`, `CIRISHolon.Drive.m_tick_slab_bulk`,
`CIRISHolon.Drive.reverse_slab_undoes`, `CIRISHolon.Drive.slab_perm`, `CIRISHolon.Drive.slab_front_inside`,
`CIRISHolon.Drive.two_tick_slab`, `CIRISHolon.Drive.naive_slab_not_injective`.
