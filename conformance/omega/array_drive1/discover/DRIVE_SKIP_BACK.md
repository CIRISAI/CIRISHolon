# Discovery: drive and skip on the card, forward and backward (amendment 13; counts as zero under amendment 2)

2026-12-09. Instrument: medium W3, device kernel `kernels/array_walk3.cu` (PTX `0d2b9ed2...`, no fused multiply-add),
host, twin and referee `array-walk3` at `f0069f5a`, with plants P18 and P19 at the commit after amendment 13's
correction 2. Mode SYNC, 38 positions of 16 cells, 800 ticks, the coin at 45 degrees. Every capture held the one
device lock with no other compute process on the card, which read 64 to 73 C. Records: `array_drive1/w3/spec.txt`
(the CPU gate), `w3/a13/` (the first take), `w3/a13_h/` (the replacement plants and line H again); the cycle and
timer records stay in the session's data directory with their digests in `w3/COUNTERS_SHA256SUMS`. Nothing here
concerns anything beyond this card.

## The instrument holds

- **G-D-SPEC and G-W3-W2, on the CPU, before any capture.** A referee written on one array of 608 cells from
  `Drive.lean`'s site maps (`shiftFn`, `reflFn`, `reflInv`, `slabFn`, `slabInv`) and the coin, against the twin, in 18
  arms: 0 weights, 0 amplitudes and 0 end sums differ, the norm within `3.8e-14` of `1`. Medium W3's twin against
  medium W2's in `c0`, `k36m2`, `k8m4` and `e200`: 0 differ.
- **On the card.** 30 unplanted captures (10 of lines F, H and J in the first take, 15 of line G, 1 reference, 4 of
  line H again), every one with G-D-BITS, G-D-NORM, G-D-PLACED, G-D-CONE and G-D-FRONT green, and G-E-RETURN on the
  echo arms.
- **Plants.** P12 (the backward block's wall lets its weight go) and P13 (the naive hop of two at the skip block's
  wall, `naive_slab_not_injective`): G-D-BITS red and G-D-NORM red on the card's record (`0.36` and `0.14` from `1`),
  in-sector count 353 each. P14 and P15 turned G-D-BITS red and left G-E-RETURN green, where amendment 13 named
  G-E-RETURN: away from the walls the wrong step order is the same map, and no weight above rounding reaches the
  skip's wall (correction 2). Their replacements P18 and P19, backward ticks at one step where the forward ticks
  took two: G-E-RETURN red (the weight at the source `0.0053`) and G-D-BITS red, in-sector count 120 each.

## The lines

**Line F, skip's front: F-SAME, as predicted.** The furthest nonzero cell first reaches cell 606 at tick 286 for the
skipped whole path and for the drive at two steps a tick, and at tick 510 for both with a block of 8.

**Line G, what skip costs in the chip's own time: G-HALF, as predicted.** Five captures each, taken in turn:

| arm | arrival tick | cycles a tick, against plain | cycles to arrival, against nothing driven |
|---|---|---|---|
| nothing driven | 573 | `1` (`11,903` to `12,440` cycles) | `1` |
| the whole path at two steps a tick (drive) | 286 | `1.69` to `1.83` | `0.834` to `0.910`, median `0.877` |
| the whole path skipped | 286 | `1.07` to `1.12` | `0.523` to `0.550`, median `0.550` |

A skip block is the plain walk on every second cell: it crosses in half the ticks by taking half the steps a cell,
and its tick costs about a plain tick, so it crosses in `0.55` of the undriven cycles where the drive, which takes
every step, crosses in `0.88`. The global timer's records give the same two ratios, `0.877` and `0.550` (`4.72`, `4.14` and
`2.60 ms` to arrival; the SM clock held at `1,455 MHz` within a capture), read from the kept timer files with a script
that is not in the repository.

**Line H, backward: H-RETURN, as predicted** (read after P18 and P19 were caught; the first take read the same
values before G-E-RETURN had a plant that convicts it). The weight at cell 304 after the last tick:

| arm | what runs | returns to within |
|---|---|---|
| `k36m2e120` | the whole path at two steps a tick, 120 ticks, then each tick backward | `1.04e-14` |
| `k36m4e60` | the same at four steps a tick, 60 ticks | `1.04e-14` |
| `z36e120` | the whole path skipped, 120 ticks, then the skip's inverse | `5.3e-15` |
| `r30e100` | every position plain for 100 ticks, then a block of 30 at `m = -1` with the rest plain (`reverse_slab_undoes` in its wall form) | `5.8e-15` |

**Line J, a front that meets a block at 0, -1 and -2 steps a tick: J-AS-DERIVED, as predicted.** At `m = 0` the
weight through the right end is exactly `0` at all 800 ticks and no weight passes the block's first cell (cell 480).
At `m = -1` the front arrives at tick 572 (574 staked, within 2) and the weight through the end is `1.7087e-4`, the
same as with nothing driven. At `m = -2` it arrives at tick 509 (510 staked) with `1.2065e-2` through the end, the
same as the block at two steps a tick.

## Read beside the lines

A block's tick in the chip's cycles: `24,450` at `m = 0`, `34,100` at `-1`, `44,200` at `-2`, against `20,700` to
`21,400` at 2, `29,600` to `30,700` at 3 and `38,400` to `40,300` at 4, with a plain tick at `11,900`. A step run
backward adds `9,700` to `12,500` cycles and a step run forward `8,800` to `9,500`.

## What it is

The walk's own arithmetic run on a classical chip, bit for bit against a referee written from the Lean, as
amendments 7 and 8 were. Skip and drive are the Lean's two constructions of a faster block (`slab_perm`,
`m_tick_slab_perm`); they give the same front (`slab_front_inside`, `two_tick_slab`) and both run backward. Line G is
the chip's own time.
