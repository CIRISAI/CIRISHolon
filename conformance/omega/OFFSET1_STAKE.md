# OFFSET-1 stake: the palindrome with an offset

Written 2026-12-04 and committed alone before the code. Asked by the research lead after the
prior-art read of the same day (`PRIOR_ART.md`, "the walk's neighbours"): the frame is a
palindrome; what does a slight offset do to it?

## The question, in one piece

The frame is `U(k) = A B C B A` (`engine/crates/holon-closure/src/walk3.rs`, `frame_matrix`):
`A = exp(-i k1 s1 / 2)`, `B = exp(-i k2 s2 / 2)`, `C = exp(-i k3 s3)`. Each direction's travel is
split into two equal halves around the middle step. An offset makes the halves unequal.

- **Inner offset `d`.** `U_d(k) = A B1 C B2 A` with `B1 = exp(-i (1/2 + d) k2 s2)` and
  `B2 = exp(-i (1/2 - d) k2 s2)`. `d = 0` is the frame.
- **Outer offset `e`.** `U^e(k) = A1 B C B A2` with `A1 = exp(-i (1/2 + e) k1 s1)` and
  `A2 = exp(-i (1/2 - e) k1 s1)`. `e = 0` is the frame.
- **The one-pass walk.** `W(k) = exp(-i k1 s1) exp(-i k2 s2) exp(-i k3 s3)`, the walk of Mlodinow
  and Brun (arXiv:1802.03910) and of D'Ariano and Perinotti in two components.

Write `c_j = cos k_j`, `s_j = sin k_j`, and `cos w = (1/2) tr U`.

## The prediction, and how it was reached

By hand, and not run:

`(1/2) tr U_d(k) = c1 c2 c3 - s1 s3 sin(2 d k2)`.

At `d = 0` this is the frame's `c1 c2 c3`. At `d = 1/2` it is `c1 c2 c3 - s1 s2 s3`, the one-pass
walk's, and `U_{1/2} = A W A^-1`. The added term is odd in `d` and odd in each momentum, so
turning `d` to `-d` is the same as mirroring one direction. For small `k` it gives
`w = |k| + 2 d k1 k2 k3 / |k|` to first order: a speed that depends on direction, in proportion
to `d`.

The outer offset changes nothing that can be read from the frame alone:
`U^e = V U V^-1` with `V = exp(-i e k1 s1)`.

## What is computed

Exact arithmetic (`holon_closure::frames_exact`): entries in `Z[zeta]` over a power of two,
`zeta = exp(i pi / 128)`, checked integers, each matrix in lowest terms. The grid is the record's
32-grid, `k = 2 pi m / 32`, all 32,768 modes. The offsets are eighths, so every angle is a whole
multiple of `pi / 128`.

Floating point (`f64`) is used only for the readings marked so below.

## Gates

- **G1.** Every exact matrix built is unitary exactly.
- **G2.** At `d = 0` and at `e = 0` the offset frame equals the frame of `frames_exact::frame`
  exactly, at every mode.
- **G3.** The frame's return census on the 32-grid equals MASS-PERIOD-1's: the smallest `p` from 1
  to 128 with `U^p = 1` exactly is `1, 2, 3, 4, 6, 8, 16, 32` for `4, 4, 48, 5768, 48, 48, 96, 192`
  modes, and no such `p` exists for the other 26,560.

## Stakes

- **P1 (the formula).** For `d` in `{1/8, 1/4, 3/8, 1/2, -1/4}`, at every mode,
  `(1/2) tr U_d = c1 c2 c3 - s1 s3 sin(2 d k2)` exactly.
- **P2 (the outer offset is a change of where the frame starts).** For `e` in `{1/8, 1/4, 1/2}`, at
  every mode, `U^e = V U V^-1` exactly, with `V = exp(-i e k1 s1)`.
- **P3 (the far end is the one-pass walk).** At every mode `U_{1/2} = A W A^-1` exactly.
- **P4 (the offset's sign is a mirror).** For `d` in `{1/8, 1/4}`, at every mode,
  `tr U_{-d}(k1, k2, k3) = tr U_d(-k1, k2, k3)` exactly.
- **P5 (the unevenness, `f64`).** At `k = t (0.6, 0.48, 0.64)` (a unit vector) with `t = 0.01`, and
  for `d` in `{0.05, 0.2, 0.5}`, the reading `(w - t) t / (k1 k2 k3)` equals `2 d` to within
  `0.01`. The bar is derived: the next terms of `w` are of relative order `t^2 = 1e-4` times a
  factor below 10 at this direction, and `k1 k2 k3 / t^3 = 0.184`. At `d = 0` the reading's size is
  below `0.01`.

Reported, not staked:

- The return census of `U_{1/2}` on the 32-grid, by the rule of G3, beside the frame's.
- For `d` in `{0, 0.05, 0.2, 0.5}` (`f64`, central difference of step `1e-6`, on the 32-grid's
  modes with `sin w > 1e-3`): the largest speed along each direction and the largest `|v|`.
- The beat `P = F(3,1,2) F(2,3,1) F(1,2,3)` (`walk3::beat_p_s`'s order) built from offset frames,
  each with its inner offset on its own middle direction: the same reading as P5, with `w` the
  beat's phase over three, for the same `d`.
- What a lattice needs to carry an offset: the frame's steps are half-cells, so `d = 1/2` moves
  whole cells and needs no finer lattice, and `d = j / 2^n` needs cells `2^(n-1)` times finer for
  `n >= 2`. This is arithmetic and is stated, not run.

## Plant

The formula of P1 with the sign of its second term turned: P1 must fail at `d = 1/4`.

## Outcomes

Tested in the order B, C, D, E; the first that applies is the outcome, and A is what is left.

- **A.** G1 to G3 hold, P1 to P5 hold, the plant fails: an inner offset `d` adds exactly
  `- s1 s3 sin(2 d k2)` to the frame's clock, which is a handed, direction-dependent term of size
  `2 d` at first order; an outer offset adds nothing; and the one-pass walk is the frame at
  `d = 1/2`.
- **B.** A gate fails: the instrument is at fault; nothing is read.
- **C.** The gates hold and one of P1 to P4 fails: the hand algebra is wrong in the place printed.
- **D.** The gates and P1 to P4 hold and P5 fails: the exact formula holds and its small-`k`
  reading is wrong as printed.
- **E.** The plant passes: the instrument cannot see the fault it was built for; nothing is banked.

## What outcome A would and would not say

It would say that the palindrome is the one member of a family, indexed by `d`, that treats the
two hands alike, and that the walks in the literature sit at the far end of the same family. It
would say that the first-order unevenness those walks carry, which bounds their cell size, is
`2 d` times a fixed shape and is zero for the frame.

It would not say that nature has an offset, or what sets one. Step 5 of the straight line (the
excess of matter over antimatter is proportional to how fast the read changes) and step 10 (the
turn) are not tested here.
