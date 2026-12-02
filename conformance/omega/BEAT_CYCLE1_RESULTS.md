# BEAT-CYCLE-1 results: a local beat with an exact threefold symmetry

Stake `BEAT_CYCLE1_STAKE.md` (31dd5f6f), frozen after one adversarial review and committed alone
before the run. Code `engine/crates/holon-closure/examples/beat_cycle1.rs`; output
`BEAT_CYCLE1_RUN.txt`. Run 2026-12-02.

## The result

**The kernel's frame run three times with the axes cycled (beat P) is local and has an exact
threefold screw symmetry. It has 36 simple nodes, not 8: the 8 corners in orbits `1 + 3 + 3 + 1`
as derived on paper, and 28 more off the corners. A read at its two frame boundaries leaves
`0.333129` and `0.666519` of a whole-beat read: thirds, to `0.06 %`.**

Gates: G1 (Cayley: 8 nodes, the corners) pass; G2 (the kernel's frame in all six orders: 8 nodes,
handedness the middle axis's sign, zero in each gap) pass; G3 (the screw: `3.3e-16`; the control
fails by `1.54`) pass; G4 pass for P (both searches return the same 36 nodes), **fail for S**.
By the stake's letter a G4 failure is branch B1. The failure is confined to S, whose zeros are not
isolated points (2,159 of the first search's 2,207 are not simple, and the two searches return
different sets), so a point search cannot list them. P1, P2, S1 and R1 hold. P's reading is B2.

## P's nodes (speeds in cells per frame)

| orbit | where (`k / pi`) | count | gap | handedness | speeds |
|---|---|---|---|---|---|
| origin | `(0,0,0)` | 1 | 0 | `+` | `1, 1, 1` |
| corner triple | `(1,0,0)` cycled | 3 | pi | `-` | `1, 1/3, 1/3` |
| corner triple | `(1,1,0)` cycled | 3 | 0 | `-` | `1/3, 1/3, 1/3` |
| far corner | `(1,1,1)` | 1 | pi | `+` | `1/3, 1/3, 1/3` |
| on the axes | `(2/3,0,0)`, `(4/3,0,0)` cycled | 6 | 0 | `+` | `1, 0.683013, 0.183013` |
| on the axes | `(1/3,0,0)`, `(5/3,0,0)` cycled | 6 | pi | `+` | `1, 0.227671, 0.061004` |
| half corners | `(1/2,1/2,1/2)` with an even number of `3/2` | 4 | 0, pi | `-`, `+` | `1/3, 1/3, 1/3` |
| half corners | the other four | 4 | pi, 0 | `+`, `-` | `1/3, 1/3, 1/3` |
| off-axis | `(0.212071, 0.212071, 1.787929)` and its like | 4 | pi | `-` | `0.684473, 0.110527, 0.110527` |
| off-axis | `(0.787929, 0.787929, 1.212071)` and its like | 4 | pi | `-` | `0.543035, 0.543035, 0.236838` |

Handedness sums to zero in each gap: gap 0 is `+1 - 3 + 6 - 4`, gap pi is `-3 + 1 + 6 + 4 - 8`.
The half-corner rows are read from `BEAT_CYCLE1_RUN.txt`: four nodes in gap 0 with `-` and four in
gap pi with `+`. The set is carried to itself by the cycle with gap and handedness kept.

## The six-order beat (S)

Its corners are as derived: `(0,0,0)` simple at speed `1`, `(pi,pi,pi)` simple at speed `1/3`, the
six mixed corners not simple. Away from the corners its zeros are not isolated. S is not a walk of
simple nodes.

## The read (R1)

| `Phi` | `T x D` (whole beat) | fractions at the frame boundaries | off the thirds |
|---|---|---|---|
| 2 (staked) | `-8.818109e-2` | `0.333129`, `0.666519` | `0.061 %`, `0.022 %` |
| 1.2 | `-6.927589e-2` | `0.333475`, `0.666817` | `0.043 %`, `0.023 %` |
| 4 | `-8.261720e-2` | `0.333122`, `0.666639` | `0.064 %`, `0.004 %` |
| 6 | `-7.547978e-2` | `0.336444`, `0.669953` | `0.93 %`, `0.49 %` |

## What it says for the kernel

- **The read's thirds have a local carrier.** On beat P a word's three step bits are the three
  frames of the beat: the read falls after none, one, two or all three. Nothing in the kernel's
  frame changes; the tier adds flavour, the read and the cycling of the axes.
- **The colour count does not come from P's nodes.** The corner triples are there, each with one
  handedness, among 36 nodes at five different speeds. The beat with exactly `1 + 3 + 3 + 1` is the
  Cayley step, which is not local. Where the three of colour sits in a local walk is open
  (campaign 100).
