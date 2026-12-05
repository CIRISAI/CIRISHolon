# OFFSET-1 results: the palindrome is the even-handed member of a family

Stake `OFFSET1_STAKE.md` (frozen at 9093b91b, committed alone before the code, reviewed once; the
reviewer's checks were at 200 random momenta off the grid with random offsets, and the review
corrected the side of one conjugation and the derivation of one bar before the freeze). Code
`engine/crates/holon-closure/src/frames_exact.rs` and `examples/offset1.rs`. Output
`OFFSET1_RUN.txt`. Run 2026-12-04, 41 seconds, every staked identity in exact arithmetic on all
32,768 modes of the 32-grid. G1 to G3 hold, P1 to P5 hold, both plants are convicted: outcome A.

## The result

**Make the two halves of the frame's middle direction unequal, `1/2 + d` and `1/2 - d`, and the
frame's clock becomes exactly**

`cos w = cos k1 cos k2 cos k3 - sin k1 sin k3 sin(2 d k2)`.

**The added term has a hand: it changes sign in a mirror, and turning `d` to `-d` is the same as
mirroring one direction. At `d = 0`, the palindrome, it is gone. At `d = 1/2` the frame is the
one-pass walk, direction 1 then 2 then 3, up to a change of where the frame starts.**

| stake | read |
|---|---|
| P1, the formula, at `d = 1/8, 1/4, 3/8, 1/2, -1/4` | 0 modes differ, of 32,768, at each |
| P2, the outer offset is `V U V^-1`, at `e = 1/8, 1/4, 1/2` | 0 modes differ at each |
| P3, `U_{1/2} = A^-1 W A` | 0 modes differ |
| P4, `-d` is a mirror, at `d = 1/8, 1/4` | 0 modes differ at each |
| P5, the leading unevenness is `2 d` (`f64`) | `0.097055`, `0.396919`, `0.996149` against `0.1`, `0.4`, `1.0`; `-0.002937` at `d = 0` |

The differences in P5 are the first-order correction the stake derived: `-0.0029`, `-0.0031`,
`-0.0039`.

Plants: at `d = 1/4` the formula with its sign turned, and the builder with the two halves
exchanged, each fail at all 27,900 modes where the handed term is not zero, and at no other.

## What an offset does to the walk

Reported, not staked.

| | palindrome, `d = 0` | `d = 0.05` | `d = 0.2` | one-pass, `d = 1/2` |
|---|---|---|---|---|
| largest speed along any one direction | `1` | `1` | `1` | `1` |
| largest speed in any direction, `|v|` | `1.000000` | `1.203742` | `1.396182` | `1.224745` |
| leading unevenness on the beat | `-0.0029` | `0.0970` | `0.3966` | `0.9942` |

- **The top speed stops being round.** Along each direction nothing passes one cell per frame, at
  any offset. But only the palindrome keeps the speed in every direction at or below `1`. With an
  offset, patterns moving along a diagonal go faster: `1.224745 = sqrt(3/2)` for the one-pass
  walk. For the palindrome `|v| <= 1` follows by hand from the clock: with `x_j = cos^2 k_j`,
  `|v|^2 = (x1 x2 + x1 x3 + x2 x3 - 3 x1 x2 x3) / (1 - x1 x2 x3)`, and the top is at most the
  bottom because `x1 x2 + x1 x3 + x2 x3 - 2 x1 x2 x3 <= 1` on the unit cube.
- **The beat does not remove the hand.** Three offset frames with the directions moved round one
  place each keep the term at nearly full size: `0.9942` against `1` at `d = 1/2`.
- **The same return times, in different numbers.**

  | returns after (frames) | 1 | 2 | 3 | 4 | 6 | 8 | 16 | 32 | never |
  |---|---|---|---|---|---|---|---|---|---|
  | palindrome | 4 | 4 | 48 | 5,768 | 48 | 48 | 96 | 192 | 26,560 |
  | one-pass | 8 | 8 | 672 | 1,328 | 672 | 704 | 192 | 384 | 28,800 |

  The palindrome's census is MASS-PERIOD-1's, reproduced here exactly (gate G3).
- **The outer offset does nothing to the frame's clock.** It moves where in the frame the read
  falls, which is step 9 of the straight line.
- **A slight offset needs finer cells.** The frame's steps are half-cells. `d = 1/2` needs
  nothing finer; `d = j / 2^n` with `j` odd needs a lattice `2^(n-1)` times finer.

## What it says

The palindrome is not one choice among equals. It is the one member of the family that treats
left and right alike, and the one whose top speed is the same in every direction. The one-pass
walk sits at the far end with the hand at full size. An offset is a dial between them, and the
size of the hand at leading order is `2 d`.

Not tested here: whether nature has an offset, what would set one, and the links to step 5 (the
excess of matter) and step 10 (the turn).

## Credit

The one-pass walk is Chandrashekar's and Mlodinow and Brun's, and in two components it has the
dispersion of D'Ariano and Perinotti's Weyl walk (`PRIOR_ART.md`, "the walk's neighbours"). The
symmetric splitting is Strang's (1968). Ours: the family between them on the walk, its exact
clock, and the two readings above.
