# RIPPLES lanes, ruling 3: a float-reduced sine argument is reduced again until it lies in the sine's domain

COMMITTED 2026-12-08, alone, after `SPEC_S1X_AMEND7.md` (`61b5b149`) and rulings 1 and 2, before lane C's first pin and
before any gate of RIPPLES-1 or RIPPLES-2 runs. **No branch, edge, bar or prediction of RIPPLES-1 or RIPPLES-2 moves. No bit that
amendment 7 binds moves where it was defined, and no staked record refuses.**

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-COND-PROBE, M-VOLUME-SCALE.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant below names the pins it is read on and the arguments where it is nonzero.
- **M-PROVENANCE-OVERREACH.** The counts below come from a host script run once in scratch through the scheduler, which mirrors
  the bound formula (POW3 correctly rounded in big integers; `Math.sin`, `Math.cos`, `Math.exp` standing in for the kernel's, at
  most an ulp apart in the directions and the points). No lane ran, no pin was taken and no read was made.
- **M-COND-PROBE.** "Inside the domain" names `$sx_sc`'s fixed domain `|r| < 64` (lane M), set before this ruling; no
  condition here probes a read or chooses a branch.
- **M-VOLUME-SCALE.** "Lattice" names lane D's fixed `spec` form at the staked carrier and control sizes of amendment 7; the
  ruling changes no size and reads nothing that scales with the volume.

witness: none (a ruling on one argument reduction; it states no Lean claim and moves no read).

## What was already seen

- `SPEC_S1X_AMEND7.md` section 1, "Arguments reduced in floats" (C-7 and the continuum forms): `r = y - TWO_PI * nearest(y /
  TWO_PI)`, four operations, then `$sx_sc(r)`, "the reduction's error is at most `|y| u` in the angle". `$sx_sc` refuses
  `|r| >= 64` (lane M's domain). Once `ulp(y)` passes `64`, near `y = 2^58 = 2.9e17`, the single pass can leave `|r| >= 64` and the
  record refuses.
- **G-WIN's W-SHARP ladder** (RIPPLES-2; amendment 7, sections 2.6 and 7: `ladpt` over tiers `-40 .. 40` at the 64 period points,
  on C-7's `100 x 200` rule, `1,280,000` records) reaches `y n_a / 2 = 3^40 x n_a / 2`, up to `1.8e19`. Under the single pass,
  **`874,031` of the `1,280,000` records refuse**: lowest refusing tier `37` on `72,850`, `38` on `275,678`, `39` on `312,517`,
  `40` on `212,986`; the smallest refusing argument `4.53e17`. A refused record is no read, so G-WIN could not be read for W-SHARP.
- **Every other staked argument lies far inside the domain:** C-7's profile (`x = e^t`, `t <= 10`) at most `1.10e4`; RIPPLES-1's
  `g_4` ladder (`i_hi = J - j* <= 5`, `x < 3`) at most `364.5`; the carrier's continuum and lattice spectra (tiers `1 .. 5`,
  `k <= 1/9`) at most `13.5`; G-ISO's continuum forms the same; the control's slab spectra (tiers `1` and `2`, `k_m = 2 pi m /
  729`, `m <= 728`) at most `28.24`; line R and line L read C-7's harmonics, at most `1.10e4`.
- **Lane D's lattice W-SHARP** (`sin(b k n_a / 2)`, not reduced, `spec`'s lattice form) refuses at `b |k n_a| / 2 >= 64`. Its
  staked largest argument is `28.24` (the control's slab, tier 2 at `m = 728`); the carrier's `13.5`. No staked lane D record
  refuses.
- With the reduction applied again while `|r| >= 64`, **no record of G-WIN refuses**, two passes suffice on every argument, and
  `1,300,160` arguments take the second pass.

## The ruling

1. **The reduction.** In section 1's "Arguments reduced in floats", `r = y - TWO_PI * nearest(y / TWO_PI)` is applied to `y`,
   and again to `r` while `|r| >= 64`, at most 32 passes in all (two passes sufficed on every argument of a sweep of `2,048,000` finite `y`, 2,000 per binade over
   the binades `2^0` to `2^1023`, and on every staked argument; 32 is the stop),
   then `$sx_sc(r)`, which refuses a non-finite `r` as before. Where one pass lands inside the domain nothing changes: the bits
   amendment 7 binds there stand.
2. **Lane D's lattice sine** stays unreduced. Its domain, `b |k n_a| / 2 < 64`, is a domain line of `spec`: the refuse script
   pins a lattice W-SHARP record at `b k / 2 = 64.5` (refused) and at `63.0` (read).

**Why.** The float argument `y = fl(3^i x n_a / 2)` already carries its own rounding, `|y| u`, which is above `50` radians
wherever the second pass is needed. No reduction of `fl(y)` recovers the angle there, exact or not; amendment 7's bound,
`|y| u` in the angle, stays the bound. Those tiers weigh at most `64 / ((3^i x)^3 prod_a n_a^2)`, below `1e-37` of `G(x)` from
tier `37` up on the `100 x 200` rule, so no read moves. The bound holds whatever the sine returns: `sinc^2(y) <= 1 / y^2` for every `y`, so a record's term is
bounded by its tier's weight independent of the reduction. The second pass only keeps the record inside `$sx_sc`'s domain, and it
moves no bit that one pass already defines.

## Plants (each a one-line change to a copy; each must turn its gate red, and the plant FAILS if the gate stays green)

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| XC-P11 | the second pass removed (one pass, then `$sx_sc`) in a copy of `d6_corrx.wat` | XC1 (c-mellin: `ladpt` W-SHARP records at tiers `-40 .. 40` along the octant rule's first directions, whose refused count and outputs are pinned) | every argument with one-pass `|r| >= 64` (`y` above about `4.5e17`) |
| XD-P7 | `spec`'s lattice sine taken through `$l1_sincos` without `$sx_sc`'s guard | XD1 (refuse: the record at `64.5` is read) | every lattice W-SHARP record at `b |k n_a| / 2 >= 64` |

## What moves

| text | before | after |
|---|---|---|
| amendment 7, section 1, float-reduced arguments | one pass, then `$sx_sc` | passes while `|r| >= 64` (at most 32), then `$sx_sc` |
| amendment 7, section 6, c-mellin and refuse | as written | plus XC-P11's `ladpt` records and lane D's two `spec` edge records |
