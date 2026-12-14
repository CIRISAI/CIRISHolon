# NORMAL-GAP: the Bauer and Fike bound in Lean, and the 4 by 4 node gap of the carrier

witness: `NormalGap.node_gap_4x4` (`lean/CIRISHolon/NormalGap.lean`: 60 theorems, zero errors, zero warnings, no
`sorry`, axioms `propext`, `Classical.choice`, `Quot.sound` only; four planted false statements refused, one error
each). Spine: Mathlib's C*-algebra library (`Matrix.instCStarRing` and the `Matrix.L2OpNorm` instances,
`IsStarNormal.spectralRadius_eq_nnnorm`, `spectrum.map_inv`, `spectrum.singleton_sub_eq`, `spectrum.isCompact`,
`spectrum.nonempty`, `Units.add`, `spectrum.subset_circle_of_unitary`); `MirrorCarrier.carrier`, `mix_split`,
`node_carrier` and the projectors `P`, `Q`; `NodeGap.block`, `beat_lipschitz`, `sin_halfGap`; `NodeVertex.mass`,
`mass_first`, `respGen`; `GappedNoLog.bounded_no_log`, `floquet_denominator`; `NoLogAtOne.μ`, `orbitM`, `rep`,
`orbitM_eq`. Campaign 44. No stake: nothing here is a read. It pays the step `NODE_GAP.md` and `NODE_VERTEX.md` owed to
a spectral bound for normal matrices.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BOUND-HYPOTHESIS-UNMET, M-BARE-CHARGE. The sector the plant acts on is the Lean statement
itself: each planted statement is false, and the checker refuses each (Bauer and Fike at half the norm; the mixing
moving by half its angle; the node's levels at half the mass; the node's pair `2 |cos m|` apart).
M-BOUND-HYPOTHESIS-UNMET: the node theorems take `Q (k_n) = s` real; Lean meets it at `(pi/3, 0, 0)` (`node_rep1`), and
HAND-5's gate G-W0 checks it at all 36 nodes of `NODES.md`. M-BARE-CHARGE: `spectrum.singleton_sub_eq` names a set of
one point, and no charge is read.

## The finding

**Mathlib carries the bound. Matrices over `C` with the operator norm of `EuclideanSpace` are a C*-algebra, and in a
C*-algebra the spectral radius of a normal element is its norm. From that the Bauer and Fike bound follows in a few
lines: each eigenvalue of `A + D`, `A` normal, lies within `|D|_op` of the spectrum of `A`. On the carrier:
`W (k) = E (k) diag (U (k), U (k)^dagger) E (k)` is `(2 lambda + 3)`-Lipschitz in `|k|_1`, `5` at `lambda = 1`; at a node
it is `s mix (m)`, whose two levels `s e^{-i m}` and `s e^{i m}` are `2 sin mu` apart. So near a node every level of
`W (k)` lies within `5 |k - k_n|_1` of one of the two, and two levels across the node's pair stay at least
`2 sin mu - 10 |k - k_n|_1` apart: `C = 10` at one mode, `5 (|k - k_n|_1 + |k' - k_n|_1)` across two modes. The
carrier's Floquet denominators `|1 - e^{i (phi - phi')}|` across the pair obey the same bound, and a response with
bounded numerators over them has logarithm coefficient zero.**

At the orbits' half-gaps the bound keeps the pair apart on `|k - k_n|_1 < (2 sin mu) / 10`: `0.1839` at orbit 1
(`mu = 7/6`), `0.1197` at orbit 2, `0.0915` at orbit 3, `0.0559` at the corners (`mu = 2 pi - 6 = 0.2832`).

## Proved

Smallest piece first.

1. **Bauer and Fike in a C*-algebra.** `z - a` is normal when `a` is, and the inverse of a normal unit is normal
   (`normal_shift`, `normal_inv`). The resolvent's spectrum is the inverse of the shifted spectrum
   (`spectrum.map_inv`, `spectrum.singleton_sub_eq`), and its norm is its spectral radius
   (`IsStarNormal.spectralRadius_eq_nnnorm`): if every point of the spectrum of `a` is at least `r > 0` from `z`, then
   `|(z - a)^{-1}| <= 1 / r` (`resolvent_norm_le`). If `z` were further than `|d|` from the whole spectrum (its nearest
   point exists, `spectrum.isCompact`, `spectrum.nonempty`), `z - a - d` would be a unit (`Units.add`). So each point of
   the spectrum of `a + d` lies within `|d|` of the spectrum of `a` (`bauer_fike`).
2. **For matrices.** `Matrix n n C` with the operator norm is a C*-algebra (`instMatCStar`, scoped to this file's
   namespace, built from Mathlib's `Matrix.L2OpNorm` instances). An eigenvalue is in the spectrum
   (`eigen_mem_spectrum`); `X^dagger X = c 1` with `c <= r^2` gives `|X| <= r` (`norm_le_of_ct_mul`). Each eigenvalue of
   `A + D`, `A^dagger A = A A^dagger`, lies within `|D|_op` of the spectrum of `A` (`IsLevel`, `matrix_bauer_fike`).
3. **The mixing.** `E = mix theta` is `fromBlocks (c 1) (-i t 1) (-i t 1) (c 1)`, and such a form has
   `X^dagger X = (c^2 + t^2) 1` (`form`, `form_ct_mul`, `form_real_imag_ct`). So `E` is unitary (`mix_unitary`), and
   `mix theta - mix theta'` has `X^dagger X = (2 - 2 cos (theta - theta')) 1`: `|mix theta - mix theta'| <= |theta - theta'|`
   (`norm_mix_sub`).
4. **The beat's block.** `U (k) = NodeGap.block (Q (k))`, the block `NodeGap.beat_sep_near` reads. The block is additive
   and `block x` has `x^dagger x = x x^dagger = |x|^2 1` (`block_sub`, `block_ct_mul`, `block_mul_ct`), so
   `diag (U, U^dagger)` is unitary and moves by `|diag U (k) - diag U (k')| <= |Q (k) - Q (k')|` (`diag`,
   `diag_ct_mul`, `norm_diag_sub`, `norm_diag_le_one`).
5. **The carrier is Lipschitz.** `W - W' = (E - E') D E + E' (D - D') E + E' D' (E - E')`, every unitary factor of norm
   one, so `|W - W'| <= 2 |theta - theta'| + |D - D'|` (`carrier_sub_norm`). With `theta = m / 2`, `m = lambda G / 3`,
   `NodeVertex.mass_first` (`2 lambda`) and `NodeGap.beat_lipschitz` (`3`):
   `|W lambda k - W lambda k'| <= (2 lambda + 3) |k - k'|_1` (`W`, `d1`, `W_lipschitz`). `W` is unitary, so its levels lie
   on the unit circle (`W_mem`, `level_norm`).
6. **The node.** At a node `Q (k_n) = s` is real with `s^2 = 1` (`node_s_sq`), and `W lambda k_n = s mix (m (k_n))`
   (`node_W`, from `MirrorCarrier.node_carrier`). With `mix m = e^{-i m} P + e^{i m} Q`, `P Q = Q P = 0` (`proj_QP`
   added here), `z - s mix m = (z - s e^{-i m}) P + (z - s e^{i m}) Q` is invertible off the two node levels
   (`split_unit`): the node's spectrum is `{s e^{-i m}, s e^{i m}}` (`node_spectrum`), the node's carrier is normal
   (`node_normal`), and its two levels are `2 |sin m|` apart (`node_pair_apart`, from
   `GappedNoLog.floquet_denominator`).
7. **The 4 by 4 gap.** By points 1, 5 and 6, every level of `W lambda k` lies within `(2 lambda + 3) |k - k_n|_1` of
   `s e^{-i m}` or of `s e^{i m}` (`node_levels`). At `lambda = 1` and a node of orbit `i != 0`, with
   `|sin m| = sin mu` (`NodeGap.sin_halfGap`): a level of `W (k)` on the side of `s e^{-i m}` and a level of `W (k')` on
   the side of `s e^{i m}` are at least `2 sin mu - 5 (|k - k_n|_1 + |k' - k_n|_1)` apart (`levels_apart`,
   `node_gap_4x4`); at one mode, two levels across the pair are at least `2 sin mu - 10 |k - k_n|_1` apart
   (`node_gap_levels`). When `5 |k - k_n|_1 < sin mu` the two sides are disjoint, so each level carries exactly one side
   (`clusters_disjoint`).
8. **The denominators.** For `|z'| = 1`, `|1 - z z'^*| = |z' - z|` (`denom_eq`): the Floquet denominator
   `|1 - e^{i (phi - phi')}|` of two levels `e^{i phi}`, `e^{i phi'}` is their distance, and across the pair it is at
   least `2 sin mu - 5 (|k - k_n|_1 + |k' - k_n|_1)` (`floquet_denominator_ge`).
9. **The chain closed.** On the ball `|k|_inf <= Lambda` about the node, with the transfer `q e`, `|e_j| <= 1`,
   `0 < q < delta`, the two modes are within `3 Lambda` and `3 (Lambda + delta)` of the node in `|.|_1` (`d1_shift`,
   `d1_ball`, `d1_ball_shift`). A response `respGen` whose numerators are bounded by `C` and whose denominators are the
   carrier's Floquet denominators across the node's pair, at modes `k_n + k` and `k_n + k + q e`, is bounded by
   `C / g` times the ball's volume with `g = 2 sin mu - 15 (2 Lambda + delta) > 0` (`respGen_bounded_ball`), and so has
   logarithm coefficient `0` (`node_no_log_4x4`, through `GappedNoLog.bounded_no_log`).
10. **A node met.** At `(pi/3, 0, 0)`, orbit 1 (`m = 7/6`, `mu = 7/6`), the fifteen hops all turn about the first axis
    and their half-angles add to `pi`: `Q = -1` (`rot_zero`, `rot0_add`, `node_rep1`; `mass_rep`). There two levels
    across the pair stay `2 sin (7/6) - 10 |k - k_n|_1 = 1.8389 - 10 |k - k_n|_1` apart (`node_gap_rep1`).

## The closed form (addendum)

`lean/CIRISHolon/CarrierSpectrum.lean` (19 theorems, zero errors, zero warnings, no `sorry`, axioms `propext`,
`Classical.choice`, `Quot.sound` only; three planted false statements refused: the closed form with `cos theta` for
`cos 2 theta`, 2 errors; the levels without the root, 2 errors; the two levels `sin Phi` apart, 1 error) gives the
carrier's spectrum exactly, at every `k`. With `U = s - i (v . sigma)`, `diag (U, U^dagger) = s - i tau_z (v . sigma)`
and `E tau_z E = tau_z` (`diag_block`, `mix_tz_mix`), so `W = (s cos m) 1 - i A` with
`A = s sin m tau_x + (v . sigma) tau_z = WilsonRead.dirac v (s sin m)` and `A^2 = (|v|^2 + s^2 sin^2 m) 1`
(`carrier_closed`, `W_closed`, `WilsonRead.dirac_sq`). The levels of `W lambda k` are exactly `cos Phi +- i sin Phi`,
`cos Phi = s cos m`, `sin Phi = sqrt (|v|^2 + s^2 sin^2 m)`, both present when `sin Phi > 0` (`shift_levels`,
`level_plus`, `level_minus`, `W_levels`, `W_levels_iff`), on the unit circle (`unit_phase`), and `2 sin Phi` apart
(`levels_apart_exact`). At a node the two are `node_spectrum`'s `s e^{-+ i m}` (`node_levels_closed`), with no
Lipschitz step. MirrorCarrier writes the blocks as the record does; `tau_z (P) = fromBlocks P 0 0 (-P)` is `tz`. The
closed form was found by the ladder session's agent and checked by the lead session; `GANTT3.md`'s numeric check of it,
`cos Phi = cos m cos omega` on 2,000 points to `1.4e-15`, is `carrier_closed` proved.

## A ruling the research lead owns

The research lead ruled the 4 by 4 gap carried as HAND-6's numeric gate, with the Lean statement owed to a spectral
bound for normal matrices (`NODE_VERTEX.md`). The statement is now proved from Mathlib, with no new dependency and no
change to `lakefile.toml` or `lake-manifest.json`. Whether HAND-6's gate stays as the numeric check of the same bound or
retires is the research lead's.

What is left of `GAPPED_NO_LOG.md`'s three pieces, in one sentence: light's response on `W` (`HAND5_STAKE.md`,
section 2) written in Lean as the zone sum of its vertex numerators over these Floquet denominators; with it,
`node_no_log_4x4` gives each gapped node of the full carrier `L = 0`, and the vertex bounds are `NODE_VERTEX.md`'s.

## A run

HAND-5 (campaign 44) reads light's `L` at `lambda = 1` on the four-band carrier; its read is in progress. Its gate G-W0
checks `W = s mix (m)` at the 36 nodes of `NODES.md`, the hypothesis `Q (k_n) = s` of points 6 to 10, which Lean meets at
`(pi/3, 0, 0)`. The bound here reads the carrier's eigenphases near each node: on `|k - k_n|_1 < (2 sin mu) / 10` the pair
stays apart, `0.0559` at the corners.

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, with the namespace renamed, and checked with
`lake env lean`. None is committed.

| plant | statement | errors |
|---|---|---|
| NGP1 | Bauer and Fike at half the norm: each eigenvalue of `a + d` within `abs(d) / 2` of the spectrum of `a` | 1 (`linarith failed`) |
| NGP2 | the mixing moves by at most half its angle's change | 1 (`linarith failed`) |
| NGP3 | the node's levels are `s e^{-+ i m / 2}` | 1 (`unsolved goals`) |
| NGP4 | the node's two levels are `2 abs(cos m)` apart | 1 (`unsolved goals`) |

## Prior art

The bound is Bauer and Fike, "Norms and exclusion theorems", Numer. Math. 2, 137 (1960). That the spectral radius of a
normal element of a C*-algebra is its norm, and the C*-structure on matrices, are Mathlib's
(`Mathlib/Analysis/CStarAlgebra/Spectrum.lean` and `Matrix.lean`, Jireh Loreaux and coauthors). The spectrum of
`s (e^{-i m} P + e^{i m} Q)` and the Lipschitz bounds are standard. `PRIOR_ART.md` is searched before any page calls the
statement new.
