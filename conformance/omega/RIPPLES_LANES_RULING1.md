# RIPPLES lanes, ruling 1: four readings of RIPPLES-1 and RIPPLES-2 that the lanes bind

Committed alone, 2026-12-08, before `engine/kernel/SPEC_S1X_AMEND7.md` (lanes C and D), after RIPPLES-1's freeze
(`0eaaf168`) and its amendments 1 (`24a51c74`) and 2 (`2a15538a`), and RIPPLES-2's freeze (`f623eba8`). The research lead
ruled each item on the blind review of `SPEC_S1X_AMEND7`'s draft. Each changes the frozen text of a gate or a plant so that
the gate tests what its stake states. **No branch, edge, bar or prediction of either stake moves.**

## What was already seen

- The draft of `SPEC_S1X_AMEND7` and its one blind review, with the review's off-point arithmetic (pure `python3 -I`, outside
  the repository):
  - the one-frame kernel `A_r(d)` in exact Gaussian rationals from `walk3.rs`'s sub-steps (G-KERNEL's own object; nothing
    was built from it);
  - G-C6's sharp-window sums at `L = 243` and `2187` (not the staked `729`);
  - one tier of the lattice window forms at `k = 0.3` and `0.05` (G-ISO's object off its read period);
  - the builder's count, off point, of random quadruples whose two associations round differently: `0.283` of `10^5`.
- No lane, referee or device exists. No staked read of either stake has been taken: no `P_O(k)` of the walk, no `eps_j`, no
  `p_j`, no spectrum of a leak, no `g_4`.

## Item 1. G-KERNEL's "18 displacements" are the 18 slots of the frame's move set

**The text** (RIPPLES-2, G-KERNEL): "the kernel has 18 displacements and none with a zero on the double-hop axis, EXACT".
The same count stands in the stake's "Constructed" line and in task D-1 ("32 paths onto 18 displacements").

**What the kernel is.** Built from `walk3.rs`'s five sub-steps in exact rationals, the 32 sign strings of frame `r` land on
the 18 slots `{-1, 0, 1}^2 x {-1, +1}` (in the frame's axis order `(a, b, c)`, `c` the double hop). In every frame, four
slots vanish by interference: `(d_a, d_b) = (+-1, 0)` with `d_c = +-1`, two strings each, which cancel (frame 0:
`P0+ (sigma_z / 2) P0+ = 0`). **14 entries are nonzero, in each of the three frames.** Counted as nonzero entries, the clause
is red on the walk's own kernel.

**The ruling.** The clause reads: the kernel's support lies in the 18 slots of the move set, none with `d_c = 0`; every one of
the 18 entries of every frame equals `walk3.rs`'s exact build; the four slots that vanish by interference are exactly `0`;
14 are nonzero, and the count is printed. EXACT. The equality with the exact build is IEEE equality, entry by entry (the
exact build has no sign of zero, so a zero of either sign is the exact `0`). The kernel's table equals the referee's in
every bit.

**What moves.** The wording of G-KERNEL's third clause. The `1e-14` clauses, the turn clause, the plant, line L's lower
bound `p_j >= 1/6` (which reads the double-hop axis, never `0`) and every branch stand.

## Item 2. G-BIT-P is a re-association, in both stakes

**The text.** RIPPLES-1: "G-BIT-P, one operation reordered in the device's pairwise sum (pair 1 of the first `2^10`
summands)". RIPPLES-2: "one pair of the fixed-order sum at `j = 3` reordered".

**The fault.** IEEE addition is commutative. Swapping one pair's operands changes no bit, so G-BIT stays green and the plant
fails by construction.

**The ruling.** G-BIT-P re-associates. In the device's pairwise sum, every aligned group of four terms among the first `2^10`
(RIPPLES-1: the first `2^10` summands of each pinned family; RIPPLES-2: the first `2^10` strings of the `j = 3` tree) is
combined as `(s0 + (s1 + s2)) + s3`, in place of the bound tree's `(s0 + s1) + (s2 + s3)`. Carrier: the device lane.
Sector: the pins whose groups round differently under the two associations; the plant is nonzero in that sector (the count
is printed; `0.283` of random quadruples differ off point). The plant FAILS if G-BIT stays green.

**What moves.** The plant's definition in both stakes. G-BIT, its pins and its EXACT bar stand.

## Item 3. G-ISO reads the continuum forms of the stake's own table

**The text** (RIPPLES-2, G-ISO): "W-GAUSS, W-POISSON, W-ROOT, W-TOPHAT: `g_4 = 0` to `1e-12`; W-SHARP: the referee's value
to `1e-10` and the printed `3.04` to `0.03`". The row names no window form. The stake's carrier table, from which `0
exactly` and `3.04` come, is "[arithmetic, continuum forms]". G-LADDER compares the lattice block with the continuum form to
`2e-3`.

**The fault the reading prevents.** On the lattice forms (`|W(b |q~|)|^2`, `q~_a = 2 sin(k n_a / 2)`) an isotropic window is
cubic at order `k^2`. Off point, one tier, (100) against (111): W-GAUSS differs by `3.8e-2` at `b = 9`, `k = 0.3` and
`3.1e-6` at `b = 3`, `k = 0.05`; W-POISSON by `6.8e-3` and `1.0e-5`. The `1e-12` clause is red on the lattice forms.

**The ruling.** G-ISO reads `g_4` for all five windows on the continuum forms of the stake's table: W-SHARP as the continuum
cube's `prod_a sinc^2(b k n_a / 2)`, the isotropic windows as `|W(b |k|)|^2`. G-LADDER and the carrier's readouts keep the
lattice blocks, as staked.

**What moves.** Nothing in the stake's text but the form G-ISO names, which is the table's own. Its bars, its plant (the
`l1` norm, which is cubic in the continuum form too) and every branch stand.

## Item 4. G-C6's increment clause is read on W-SHARP

**The text** (RIPPLES-1, G-C6): "for each staked window ... the per-tier increments of the block variances equal
`sigma_j^2` within `1e-12` relative".

**What the clause is.** On the field's own nested grid, the variance of the tier-`j` block average of `zeta_(>=j)` (tiers
`j` and above) is `sum_(i>=j) sigma_i^2 prod_a c_(ij,a)`, where `c_(ij,a)` is the fraction of pairs of cells of one tier-`j`
block that share a tier-`i` interval. For the sharp window `c = 1` and the increment `V_j - V_(j+1)` is `sigma_j^2`
exactly. G-C6-P's `0.199` is this reading (`c_(33,a) = (26^2 + 1^2) / 27^2`), on the sharp window, as G-C6-P's carrier
states. A smooth window's tier-`j` read weights the cells unequally, the overlaps are below `1`, and its increment is not
`sigma_j^2`: the clause holds for W-SHARP only.

**The ruling.** G-C6's increment clause is read on W-SHARP, in the reading above. The smooth windows are held by G-C6's first
clause (the two-point function against `sum_j sigma_j^2 b_j^3 |W_j(k)|^2` at every lattice `k`), and their shapes by G-R and
G-WIN, which read the same window table against the Gamma closed forms. W-SHARP's two-point function is read by the real-space
route `F_(j,a)(k) = |sum_(z < b) e^(-i k z)|^2 / b`, the transform of the block's own cells, squared.

**What moves.** G-C6's increment clause, from every staked window to W-SHARP. G-C6-NEST, G-C6-P, G-R6, G-R6-FIX and every
branch of line T stand.

## The record after this ruling

| gate or plant | frozen | after this ruling |
|---|---|---|
| G-KERNEL, third clause | "18 displacements" | the 18 slots; 14 nonzero, 4 exactly `0`; equal to the exact build |
| G-BIT-P (both stakes) | one pair reordered | every aligned group of four in the first `2^10` re-associated |
| G-ISO | form unnamed | the continuum forms of the stake's table |
| G-C6, increments | every staked window | W-SHARP |
| branches, edges, bars, predictions | as frozen | as frozen |

witness: span_frame (G-KERNEL's move set: one frame spends two half-cells on every axis)
witness: frame_axes_differ (the double-hop axis, never `0`)
witness: beat_axes_alike (G-ISO: the isotropy the continuum forms read)
witness: nonfactoring_iff_not_closed (G-C6-NEST and G-C6-P, unchanged)
misfits: M-PLANT-OBS (G-BIT-P is re-derived for the device lane, the carrier of record, and fires there), M-PLANT-SECTOR (each
plant names its sector, nonzero there), M-CONTROL-CANNOT-FAIL (a commuted pair cannot fail; the re-association can),
M-INSTRUMENT-NOT-THE-STATEMENT (G-ISO's `1e-12` is the table's statement; the lattice instrument would test another),
M-WORD-NAMES-THE-WRONG-QUANTITY ("displacements" read as nonzero entries names the wrong count; the slots are the stake's
quantity), M-VOLUME-SCALE (contacted by "lattice": the rulings add no grid and change no `L`; the lattice forms stay
G-LADDER's, with its `2e-3`).
