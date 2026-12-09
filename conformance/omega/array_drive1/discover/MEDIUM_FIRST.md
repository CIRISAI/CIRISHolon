# Discovery: the medium M, first captures and the twin (counts as zero under amendment 2)

2026-12-07.

## On the card (four captures, no slab, `medium/first/`, `medium_first.mjs`)

Correlation of an ossicle's `x` with the next one along the chain (median, best lag within 20 ms):

| neighbour coupling `kappa` | next | two along | four along | best lag |
|---|---|---|---|---|
| 0 | 0.05 | 0.05 | 0.05 | none |
| 0.01 | 0.16 | 0.06 | 0.06 | 0 ms |
| 0.05 | 0.80 | 0.49 | 0.08 | 0 ms |
| 0.2 | 0.61 | 0.30 | 0.07 | 0 ms |

Coupling works on the card through unsynchronised shared memory; zero coupling shows nothing. At 1 ms bins no lag is
resolved. The kick is lost in the oscillators' own chaos without a twin.

## The twin 0 (CPU, deterministic, timing term off; `array-medium1-twin`, `twin0/ens.txt`)

Two runs from the same seeds, one kicked at the source and one not; the difference is the disturbance, exactly. The
arrival time at each position is when the difference first passes a threshold. `kappa = 0.05`, noise `0.001`, twist
`1.1` degrees, 40 seeds per arm; the block is positions 14 to 21, the far block 30 to 37. Mean and standard error,
in samples:

| arm | threshold | crossing the block (13 to 22) | after it (22 to 37) |
|---|---|---|---|
| none | `1e-3` | `411 +- 25` | `662 +- 29` |
| **the slab** (interior and walls tick twice) | `1e-3` | **`207 +- 16`** | `741 +- 32` |
| interior only | `1e-3` | `303 +- 24` | `672 +- 30` |
| walls only | `1e-3` | `316 +- 18` | `792 +- 22` |
| far block | `1e-3` | `434 +- 27` | `246 +- 22` (it runs through the far block) |

At `1e-6` the slab crosses in `225 +- 11` against `290 +- 15`; at `1e-1`, `317 +- 31` against `412 +- 32`.

What it says: in the lattice, a region that ticks twice carries a disturbance across it **twice as fast** (`1.99`, at
`1e-3`), as `Drive.lean`'s `slab_front_twice` says; the interior alone gives `1.36` and the walls alone `1.30`; a far
block leaves the crossing unchanged (`434` against `411`). This is the slab in a lattice, on any machine. It is
amendment 4's second gate, a planted pace recovered, and it is the reference the card's captures are read against:
what the card adds beyond this twin is what the chip contributes.
