# LORENTZ3, amendment 1: made after the pointwise tests and before any integral

`LORENTZ3_STAKE.md` stands. The pointwise layer (`tests/lorentz3.rs`, T9 to T15; no integral) showed
four places where the stake's text could not be coded as written. They are fixed here, before any
integral is computed.

## The pointwise readings

| gate | test | reading |
|---|---|---|
| G1, pointwise | T9: the new path on `frame_list()` against `lorentz.rs`, both closings | `5.9e-16` |
| G2, frame-resolved | T10: one frame, three frames | `6.8e-16`, `1.3e-15`; opposite link sign `2.0`, `2.6` |
| G3, pointwise | T11: inside against outside closing, frame, beat, reversed beat | `8.0e-16`, `2.0e-15`, `1.3e-14` |
| G7 | T12: `Rv(k) = P(-k)^{-1}` at 20 `k` | `4.7e-16` |
| G8 as staked | T13: the image with the scalar link after each frame | `0.10` to `2.0`: does not hold |
| G8, mirrored links | T13: the same image with the scalar link before each frame | at most `2.4e-15`: holds |
| aliased surface | T15: the integrand at the `(1,1,1)` crossing, `|l| = 1.1023`, and beside it | `3.51`, `3.22` |

## The fixes

1. **G8.** Time reversal carries the scalar link after a frame to the link before it. The reversed
   beat's integrand is the exact image of the forward beat's when the scalar links are mirrored with
   the frames (`2.4e-15`), and is not the image with the links left after each frame. Which side of a
   frame the scalar link sits on is a labelling of the same chain of links, and it moves the cut at
   which the beat begins. G8 is therefore read at two levels: pointwise with mirrored links (holds),
   and for the integrated `A`, `B_j` and `d` with the links as staked, which the run measures.
   Sub-branches `a` and `b` apply as staked; sub-branch `s` is taken only if the integrated odd
   parts are zero to rounding, not on the pointwise test.
2. **P6.** A frame is a palindrome of sub-steps, so reversing the sub-steps inside one frame changes
   nothing. P6 is the reversed beat with its first two blocks exchanged (`broken_reversal_list`);
   it breaks the mirrored-links image by `0.24` to `2.4` at the test points.
3. **P5.** The Ward residual holds no photon sum, so it cannot convict the dropped `Dn >= 1` terms.
   P5 convicts G1's companion: with the terms dropped the integrand changes by `0.33` or more at
   every test point, and the integrated `A` on `frame_list()` must leave LORENTZ1's value.
4. **The gauge function's index.** `c_m` in section 3 is indexed by the block's position in time,
   not by its label; only that makes the telescoped sum `c_2 U(k+q) - c_{-1} U(k)`.

The aliased surface shows no growth in the integrand at `mu = 0.05`; the `1/mu` diagnostic of `A`
stays as staked.
