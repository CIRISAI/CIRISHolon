# HAND-6 amendment 2: P-Z5a replaced by a plant on the `q = 0` line, and G-Z5's forecast on the staked layouts

Committed alone, before the plant it states is run. It changes no outcome cell of the frozen stake (`HAND6_STAKE.md`),
no gate, no bar, no branch and the read. The research lead's ruling of 2026-12-13: P-Z5a is replaced by amendment, by a
plant that acts on the `q = 0` line, its failing size derived before it is run.

**Seen when this was written.** The stake, amendment 1, `SPEC_HAND6_DRIVE.md` with its amendments 1 and 2, and every
record in `hand6_runs/`: G-ZT green three times and P-ZT caught; the jet equal to `hand5::pol_integrand_f`; G-Z0 green at
the five strengths with P-Z0 and P-Z0b caught; G-Z1 green on amendment 1's bar with P-Z1, P-Z1b, P-Z1c caught; G-Z2
(i), (ii), (iv) green with P-Z2a, P-Z2c, P-Z2d caught; G-Z4 green with P-Z4 caught; G-Z7 green on `N = 64` with P-Z7
caught; G-Z8 (i) and (ii) green with P-Z0's clause and P-Z8 caught; the checkpoint's resumed line equal to the whole.
From `G_Z5_plants_N64.txt` and the host lines below, at `λ = 1`, as the `q = 0` lines' parts only (no value of the read
exists; the `q = 0` lines are zero by the stake's definition):

1. On the layout `N = 64`, `nr = nc = 24`, `np = 48`: unplanted `|m0_a| = 1.059e-6` on each axis, the scalar's
   `1.4e-18`. With P-Z5a (bit `0x02`) the line `E13` moves by `1e-13` of itself: the same `|m0_a| = 1.059e-6`. P-Z5b
   (bit `0x08`) moves the scalar's clause to `9.28e-2`.
2. `m0_a`'s parts, each `/ 6` of the line's `(2 π)^-3` integral: the ball at `nr = nc = 24, np = 48` reads
   `-3.3010688955e-3` and at the read's orders `nr = nc = 48, np = 96` `-3.3010688852e-3` on each axis (the ball is
   converged in its orders to `1.0e-11`); the exterior reads `3.3000099804e-3` at `N = 64` and `3.3010679635e-3` at
   `N = 128`. So `m0_a = -1.059e-6` at `N = 64` and `-9.217e-10` at `N = 128` (with the ball at the read's orders),
   a fall of `1,149` for `ΔN = 64`. The scalar's line is `1e-18` at both.

## 1. Why P-Z5a cannot convict

Bit `0x02` leaves out the first sum of `E`'s second-order vertex. That sum enters the link's response at `q ≠ 0` (it
moves the `q^2` link lines `E3`, `E4`, ... by `O(1)` of themselves, item 1) and is zero at `q = 0` to rounding, so the
`q = 0` line that G-Z5's `m0` clause reads is unchanged to `1e-13`. Its expected `|m0|` on `N = 64` is the unplanted
`1.059e-6`, below the stake's failing number `10 b / 30 = 6.7e-6`. It is withdrawn as G-Z5's plant; P-Z5b stays.

## 2. The replacement, P-Z5c

**The plant.** In the reader, the ball's part of each link's `q = 0` line is multiplied by `1 + ε`, `ε = 0.1`:
`E[13 + a] -> E[13 + a] + ε BALL[13 + a]`, every other line kept. It acts on the `q = 0` line itself, in the sector G-Z5
reads (the identity `∫ ∂_a^2 (filled phases) = 0` split between the ball and the exterior).

**Its failing size, derived.** The shift of `m0_a` is exactly `ε BALL[13 + a] / 6`. The ball's part at `λ = 1` is
`-3.3010689e-3` (item 2), converged in the ball's orders to `1e-11`, and the ball is the same at every `N`; so the plant
moves `m0_a` by `3.301e-4` on each axis at `λ = 1`, `49.5` times G-Z5's failing number `10 b / 30 = 6.7e-6`.
**G-Z5 must fail, `|m0_a| >= 3.3e-4` on each axis at `λ = 1`.** At the ladder's strengths the ball's part is the same
integrand at another mass: in the ball `m = λ G / 3` with `G = O(|k|^2)` near the origin (`G <= 4.858` on the zone),
and the `q = 0` link integrand's ball part is the origin's cone, which carries no mass at the origin (`ReadLaw.law_zero_iff`);
the mass enters at `O(λ G / 3)`, and from `λ = 1` to `0.82` the ball's part moves by a part in `0.18 G / 3 <= 0.29` of
itself, so the plant's shift there is at least `2.3e-4`, 35 times the failing number. The reader prints the planted
shift beside the bar at each strength.

## 3. G-Z5 on the staked layouts, forecast

`m0_a` is the exterior's quadrature error against the ball's exact part (the ball is converged, item 2). The exterior's
error falls with `N` at least as `e^{-δ_λ N}` (the strip, G-Z0) and, for the partition's edge, as
`e^{-σ^2 N^2 / 4}` with `σ = 0.05`. Measured from `N = 64` to `128`: a fall of `1,149`, `e^{-0.110 ΔN}`, faster than the
strip's `e^{-0.0686 ΔN} = 81` and slower than the partition's `e^{-7.68} = 2,160` alone. On the slowest derived law, the
strip's, from the measured `9.2e-10` at `N = 128`: `|m0| <= 9.2e-10 e^{-0.0686 (N - 128)}`, which is `9.2e-10` at
`N = 128`, `1.3e-12` at `N'' = 224`, `1.4e-13` at `N' = 256`, `1.6e-14` at `N = 288`. **G-Z5 at `λ = 1` is forecast
green** on the read and on both check grids, against `b / 30 = 6.7e-7`, by `4e7` at `N = 288` and by `5e5` at
`N'' = 224`; at `N = 128` (measured) it is green by `728`. At the ladder's strengths the strip is wider and the products
`δ N` on the read's grids are `22.2, 24.4, 27.2, 24.0` at `0.82, 0.86, 0.90, 0.95` (`N = 160, 128, 160, 160`), each
above `λ = 1`'s `19.8` at `N = 288`: the strip's factor there is smaller than at the staked read, and G-Z5 is forecast
green at each. The check grids `N'' = 96, 64, 96, 96` give `δ N'' = 13.3, 12.2, 16.3, 14.4`, against `λ = 1`'s
`8.8` at `N = 128`, where it is measured green by `728`.
The scalar's clause is zero mode by mode and reads `1e-18`.

misfits: M-PLANT-OBS (P-Z5c names G-Z5 and its failing number), M-PLANT-SECTOR (P-Z5c is nonzero in the sector G-Z5
reads: the link's `q = 0` line, its ball part), M-CONTROL-CANNOT-FAIL (G-Z5 is an identity and carries P-Z5c and
P-Z5b), M-BAR-FROM-THE-READ (the bar is the stake's `b / 30`; the forecast is from the `q = 0` lines, which carry no
value of the read), M-VOLUME-SCALE (`N` is a quadrature resolution; nothing scales with a volume), M-DEVICE-CLASS (the
host lines are the certified point on the CPU; the device is bit for bit with it).

The regime of every number here: `λ = 1`, the layout of stake section 3 (`ψ` at `0.45`, width `0.05`; the ball to
`0.9`), the exterior at `N = 64` and `128`, the ball at `nr = nc = 24, np = 48` and at the read's `48, 48, 96`.

witness: `CIRISHolon.ReadLaw.law_zero_iff` (the origin carries no mass at any strength, so the ball's part is the
massless cone's at leading order), `CIRISHolon.StraightLine.step2_three_frames_one_beat`.
