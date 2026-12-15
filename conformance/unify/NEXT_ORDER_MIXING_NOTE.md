# The mixing at the six-spin form's next order in the turn: the closed forms

Campaign 135. 2026-12-15. Closed forms, committed before any number is set against the measured mixing:
`lean/CIRISHolon/NextOrderMixing.lean` and this page, branch `unify/kept-mixing`. It follows `READER_WALKS_NOTE.md`.

## The finding

1. **A reader that walks gives the two words one form at every order.** A reader that is a thing of the walk turns by
   its own beat, the same unitary `R` every beat, so the walker and the reader take one joint step `J = (W (x) R) C`
   every beat. The up word, read in the next beat, meets the same joint operator as the down word (`joint_one_step`).
   Their mass states are the joint step's eigenvectors, one set for both, at every order in the turn: with this reader
   the two words' vectors never differ, and the mixing is the identity. The beat-to-beat change of the walker's numbers
   `(alpha, beta, gamma)` (`READER_WALKS_NOTE.md`) is the trace of one periodic joint motion, not a change of the step.
2. **A read whose strength changes from beat to beat gives the two words different vectors at first order in the turn,
   and first order in that change.** This is step 5's change of the read, the record's one beat-to-beat change. The
   closed forms follow.

## The closed forms (a read whose strength changes over a beat)

Notation: the six copies' spin vectors `u_J = u + eps x_J v + O(eps^2)`, with `u` their common spin vector at no turn,
`v` its orthogonal, and `x_J` the copies' spin tilt per unit turn; `R` the plane's regular read in spin
(`SixSpin.cluster_form`), `M = (1 - c R)^-1`; `theta_J` the copies' phases (the ladder `6 pi eps J` for the turn alike
on three axes, `LightFamilies`); `c` the read's kept weight for the down word and `c' = c + dc` for the up word.

1. **The read enters the first order only through one ratio** (`ratio_closed_form`):
   `r(c) = M_vu / M_uu = c R_vu / (1 - c R_vv)`.
   To first order in the turn the form's coupling is `G_ab = M_uu a_a b_b`, `a_a = 1 + eps conj(x_a) r`,
   `b_b = 1 + eps x_b r~` (`r~ = M_uv / M_uu`), so the heavy vector is `h_J = (1 + eps conj(x_J) r) / sqrt 6` before
   normalising.
2. **The two words' ratios differ by** (`ratio_change`)
   `dr = r(c') - r(c) = dc R_vu / ((1 - c R_vv) (1 - c' R_vv))`.
3. **The light vectors** are `k_J = h_J / (theta_J - mu)` at the roots `mu` of `sum_J h_J^2 / (theta_J - mu) = 0`
   (`LightFamilies.compressed_eigvec`). A change `dh_J = eps conj(x_J) dr / sqrt 6` of the heavy weights moves each root
   by `d mu_k = -2 sum_J h_J dh_J / (theta_J - mu_k) / sum_J h_J^2 / (theta_J - mu_k)^2` and each vector by
   `dk_J / k_J = dh_J / h_J + d mu_k / (theta_J - mu_k)`.
4. **The mixing to first order.** With `k^_k` the unit light vectors and `h^` the unit heavy vector,
   `V_kl = delta_kl + <k^_k | dk^_l> + O(eps^2 dc^2)`, so for `k != l`
   `V_kl = sum_J conj(k^_kJ) k^_lJ (dh_J / h_J + d mu_l / (theta_J - mu_l))`, and `V_6l = <h^ | dk^_l> + <dh^ | k^_l>`.
   Every entry is first order in `eps` (through `x_J`) and first order in `dc` (through `dr`): `V - 1 = eps dc K`, with
   `K` a matrix of the walk's own numbers at the mode (`x_J`, `theta_J / eps`, `R_vu`, `R_vv`, `c`).

## The numbers, and the one the record does not fix

- `dc`: the read's change over one beat at the join. The record fixes it: the read changes by `1 / n` of itself per
  frame, `n* = 3.25e4` frames per Hubble time at tan beta `51.9` (TABLE_ROWS2), so `dc / c = 3 / n* = 9.2e-5` per beat.
- `K`: computable from the walk at each mode (the copies' spin tilt, the ladder, the plane's regular read).
- **`eps`: the families' turn at the join. The record does not fix it**: the hand's size is not the families' turn
  (`EndToEnd.hand_two_rows`), and the measured charm over top asks `1.88e-4` on the box of 21 at strength `1/2`, which
  is a measured number, not the walk's. The mixing is `eps x 9.2e-5 x K`; no angle is set against `0.22431`, `0.0411`,
  `0.00382` until `eps` is derived. That is the one number owed (131, with 135).

## The record

- `lean/CIRISHolon/NextOrderMixing.lean`: 3 theorems (`joint_one_step`, `ratio_closed_form`, `ratio_change`), zero
  errors, no `sorry`, no `axiom`. The plant (`ratio_change`'s `c' - c` made `c' + c`, namespace
  renamed) is refused (exit 1).
