# FRAME-SIXTEEN-1 results: the sixteen from the word

Stake `FRAME_SIXTEEN1_STAKE.md` (fd85d349), committed alone before the code. Code
`engine/crates/holon-baryo/examples/frame_sixteen.rs`; output `FRAME_SIXTEEN1_RUN.txt`. Run 2026-12-02.

## The result

**One beat bit and a count of three steps give the charges of a whole generation. The walk leaves
excesses at `0, 1/3, 2/3, 1, 1, 4/3, 5/3, 2` of the unit for the eight read moments, each within
`0.02 %`; one less than those are the charges `-1, -2/3, -1/3, 0, 0, +1/3, +2/3, +1`. With the
three ways of choosing one or two steps, and one parity bit, that is sixteen words whose weak
isospin and hypercharge are exactly one generation's, with every anomaly sum zero.**

## S1. The walk (holds)

| read after `j` of 3 steps, width from `b` frames ahead | offset | excess over the unit | charge |
|---|---|---|---|
| `b = 0, j = 3` | 0 | 0 | -1 |
| `b = 0, j = 2` | 1/3 | 0.33330 | -2/3 |
| `b = 0, j = 1` | 2/3 | 0.66664 | -1/3 |
| `b = 0, j = 0` | 1 | 1.00000 | 0 |
| `b = 1, j = 3` | 1 | 1.00000 | 0 |
| `b = 1, j = 2` | 4/3 | 1.33330 | +1/3 |
| `b = 1, j = 1` | 5/3 | 1.66650 | +2/3 |
| `b = 1, j = 0` | 2 | 1.99960 | +1 |

Largest departure from the line `0.020 %` (staked `0.2 %`). The two sectors at offset 1 are the same
moment of the walk: they differ by exactly `0`.

## S2. The arithmetic (holds)

Five signs with even parity: 16 words. `Q = w1 + (s1 + s2 + s3)/3`, `T3 = (w1 - w2)/2`, `Y = Q - T3`.
The multiset of `(T3, Y)` is one generation's: the quark doublet `(+-1/2, 1/6)` three times, the
lepton doublet `(+-1/2, -1/2)`, `(0, -2/3)` and `(0, 1/3)` three times each, `(0, 1)` and `(0, 0)`.
Multiplicities by step count `1, 3, 3, 1` for each beat bit. The sums of `Q`, of `Y`, of `Y^3`, of
`Y` over the doublets and of `Y` over the coloured words are all exactly `0`. With odd parity the
multiset is a different one (plant convicted). The table is the spinor construction of SO(10)'s
sixteen (Wilczek and Zee, to open): a convergent finding. What is the frame's is where the bits
come from: when in the beat a thing is read.

## S3. The neutrino as its own mirror

The two neutral sectors are one moment of the walk, so in the frame the neutrino is its own
antiparticle. With the frame's spectrum `2.2404`, `8.94`, `50.18` meV and `sin^2 theta_12 = 0.307`,
`sin^2 theta_13 = 0.0220` (typed from memory, to open), the three terms are `1.5184`, `2.6842` and
`1.1040` meV and the effective double-beta mass lies between `0.0618` and `5.3066` meV, as staked
(below 6, and reaching below 1).

## What is still owed

The rule is read off the charges, not yet forced by the walk: the second weak bit and its parity
have no walk observable here, and the three ways of choosing a step are equal thirds of a frame,
not yet the kernel's three axes. `GENERATIONS1_RESULTS.md` already has the kernel side of this: the
three-axis walk has 8 Weyl nodes, and under a symmetric step they group as `1 + 3 + 3 + 1`.
