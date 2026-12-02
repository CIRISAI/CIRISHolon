# MASS-PERIOD-1 results: the patterns that return, the ones that jump, and the ones a read leaves alone

Stake `MASS_PERIOD1_STAKE.md` (8c58099c), frozen after one adversarial review and committed alone
before the run. Code `engine/crates/holon-closure/examples/mass_period1.rs`; output
`MASS_PERIOD1_RUN.txt`. Run 2026-12-02. M1, M2, M3, M4 and the three plants hold: branch B2.
J1 does not hold as written (below).

## The result

**On the kernel's lattice the walk's returning patterns have exactly the eight periods derived on
paper: 1, 2, 4, 8, 16, 32, and 3 and 6. Of 32,768 modes, 6,208 return and 26,560 never do. The
only patterns at rest are 368 modes of period 4: a quarter turn of phase each frame. The only
patterns that jump as a packet are sheets along an axis, one cell per frame.**

| period | 1 | 2 | 3 | 4 | 6 | 8 | 16 | 32 | none |
|---|---|---|---|---|---|---|---|---|---|
| the frame | 4 | 4 | 48 | 5,768 | 48 | 48 | 96 | 192 | 26,560 |
| beat P (in beats) | 8 | 8 | 72 | 720 | 72 | 96 | 192 | 384 | 31,216 |

Plants: 30 half-cells per axis gives periods 5 and 15 (12 and 24 modes); 24 half-cells gives
period 12 (48 modes) and no 16. The two tolerance passes agree mode for mode.

## At rest

368 modes of the frame have zero group velocity and a phase that turns: every one has period 4
(`omega = pi/2`). They are the modes with two of the three momenta at a quarter turn, whatever the
third: a line of modes, so a pattern can be given any shape along that third axis and it stays
where it is, turning a quarter each frame. This is the bare walk's one rest phase.

## Left alone by a read

| read along | modes with a state the read leaves alone, by period |
|---|---|
| axis 1 | 4: 8, 8: 16, 16: 32, 32: 64 |
| axis 2 | 4: 128, 8: 16, 16: 32, 32: 64 |
| axis 3 | 4: 2,048, 8: 16, 16: 32, 32: 64 |
| the diagonal | none |

The three axes differ because the frame steps them in a fixed order with axis 3 in the middle.
No mode of period 3 or 6 has a read-stable state under any of the four reads. Beat P gives
4: 16, 144, 128 on the three axes and twice the frame's counts at 8, 16 and 32; none on the diagonal.

## Jumps

J1 as staked asked for the 32 axis modes in the family `(N = 1, d = e_a)`; the run finds 15 of the 31
with `v != 0`. The stake's bookkeeping was wrong: the state labelled `+v` is the forward mover for
half the axis momenta and the backward mover for the other half, so each axis wave has one state
that jumps `+e_a` every frame and one that jumps `-e_a`, and the two families share them.
The families the instrument ranks largest (1,052 modes for `N = 1` along each axis) are mostly the
plane `k_a = pi/2`: there a one-cell shift and one frame give the same phase, which is a coincidence
of phases on a pattern that repeats every four cells, not a moving packet. A packet jumps only
when its modes share one velocity: that is the axis waves with the other two momenta both `0` or
both `pi` (28 of the 1,052), which move one cell per frame along the axis, exactly. The instrument's
family count did not test for a shared velocity; that test is owed (campaign 103).

## What it says about a word and a counter

- A returning pattern is its first `N` frames and a counter, with `N` one of eight values. Nothing
  else on the bare walk can be carried that way: four modes in five never return.
- A counter does not move a pattern faster than the walk does. The exact jumpers are sheets at one
  cell per frame, which is the limiting speed.
- The walk's own rest phase is a quarter turn per frame, a Planck-scale phase. A longer period
  needs something that traps a wave, and nothing in the bare walk does.
