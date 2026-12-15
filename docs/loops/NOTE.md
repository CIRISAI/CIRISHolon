# Loops on a sphere: what the page draws

`docs/loops/index.html` opens from a file, makes no network request, and draws with Canvas 2D. Its mathematics is one
file, `loops-math.js`, which `selftest.mjs` loads unchanged. `selftest.out` is the test's output (all lines ok).

## What is drawn, and the Lean name behind each thing

| on the page | Lean |
|---|---|
| the fifteen steps, axes `x y z y x` with sizes `1 1 2 1 1`, each frame turned one place | `StraightLine.frame`, `beat`, `beat_list`; `OrderBlind.subs` |
| one step turns the arrow by `size * k_axis` about its axis | `ClosedGroup.turnAbout` (from `OrderBlind.rot` at half that angle) |
| the read, its keep `e` | `Read.read` |
| the two reads' axes and their overlap `1/3` | `ClosedGroup.colour`, `EndToEnd.middleAxis`, `EndToEnd.two_reads` |
| the leak of a step | `ReadLeak.leak` (colour corner), `ClosedGroup.lossChance` (any axis) |
| chord squared over four equals the leak, when the step starts at the read's axis | `ClosedGroup.lossChance_eq` with `colour_loss_is_leak` |
| each step's keep, their product, `K_b` | `CompoundKeep.hopFactor`, `beatKeep`, `Kb`, `Kb_zero_iff`, `Kb_turn` |
| first-order mass `lam G / 3` | `ReadLaw.G`, `ReadLeak.beat_leak` |
| the beat's turn and the shares | `StraightLine.gturn`, `cum`, `Phi`, `share`, `sigma`, `orbitShare` |
| the rows and their shares, the mirror member | `NuWords`, `NuStep9.fast_share`, `third_share`, `mirror_share` |
| the four-band gap in the numbers panel | `engine/kernel/SPEC_LANDSCAPE.md` section 1 (`cos Phi = s cos m`), `NoLogAtOne.orbitM`, `closings` |
| speed on the frame, the frame's turn | `StraightLine.vel`, `phase`, `frameCos`, Step 8 |
| the census patterns | `StraightLine.period_one` to `period_thirty_two`, `Periods.periods_32` |
| the line's bars `c(t)` | `Contact.beat`, `PairLine.weight_is_first_power`; turn `1.5 h G` and keep `e^(-h)` from the referee `lorentz3::line_kept_sum` and `hand4_line.rs` |

## Drawn with no theorem behind it

- The patch the path wraps and its signed size (closed by the shortest arc home, reduced to `(-2 pi, 2 pi]`). The search
  of `lean/` and `conformance/` for Berry, holonomy, solid angle, oriented, handed and chirality finds no theorem on this
  object. `SectionHolonomy` is a `Z_2` holonomy on the selector models; DRIFT-1's Berry term is a path in the strength.
- The pale solid joining a closed loop's corners.
- The bright bands at axes other than the colour corner: `lossChance` holds at every axis, put into `CompoundKeep`'s
  product; `CompoundKeep` itself is proved on the colour corner.
- The read's keep taken as `1 - lam` when walking with the read: a width-zero read done with chance `lam`.
- The place's move is not drawn: on the record it is a change between the class vectors of three copies
  (`PlaceMove.class_vectors_orthogonal`), complex vectors, not directions on this sphere.

## Where the brief and the files differ

- `gturn` is `1 - cos(size k)`, a score; the angle on the sphere is `size k` (`turnAbout`, `OrderBlind.rot`).
- The record's momentum `k` is the same object in `OrderBlind` (half-angle `size k / 2`) and in Step 7's `wave`
  (half-angle `size h` with `k = 2 h`, `frameCos (2 h)`). The page uses `k`, as `NuWords` and `NuStep9` do.
- NuStep9's mirror flips the middle wave number only (`k1 -> -k1`), not all three.
- The census counts returns on the frame, one frame again and again: every frame has the cosine `frameCos`
  (`wave_frame_zero`, `_one`, `_two`).

## What the picture shows that the tables did not

1. **The arrow comes back in half the frames when the count is even.** One frame repeated, each census pattern's wave is
   back after its census count (`1, 2, 3, 4, 6, 8, 16, 32`), and the arrow after `1, 1, 3, 2, 3, 4, 8, 16`. A step turns
   the arrow by twice the wave's own half-angle, so the wave carries a sign the arrow does not show.
2. **With the frames turned, the period 3 and period 6 patterns do not close within 64 beats.** The axis waves
   (periods 1, 2, 4, 8, 16, 32) close at the same frame either way.
3. **A pattern and its mirror take the same leak at every step and turn the other way about the middle axis.** With the
   read across the middle axis the period-3-or-6 row and its mirror wrap patches of equal size and opposite sign,
   `+1.9374` and `-1.9374`; on the colour corner they do not (`+1.8260` and `-4.0626`), because the colour corner is not
   on the mirror's plane. The fast row wraps `+0.5365` and `-0.5365` from the colour corner, and from the middle axis it
   does not move at all: it rides the read's own line, and the read takes nothing from it.
4. **Mass forms on the band across the steps' axes.** A read on a step's own axis takes nothing from that step; the
   bright bands sit across the axes the pattern moves on, and light alone leaves the sphere dark everywhere.
