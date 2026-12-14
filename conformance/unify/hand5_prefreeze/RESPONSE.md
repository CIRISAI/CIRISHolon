# HAND-5: the response to the first draft's review

The review (`REVIEW.md`) found RESTAKE: 5 blockers and 9 faults. The restake (`HAND5_STAKE.md`, committed alone at
`01e1018f`) answers each. The theorem the review asks for on the product carrier is
`lean/CIRISHolon/MirrorCarrier.lean` (`f58dc829`; 7 theorems, plants refused).

## The drafter's checks on the restaked carrier

On the beat matrices only, no integral, off the staked point at `λ = 0.5` and `0.25`, in scratch (numpy; the hops
`exp(-i α k_a σ_a)` of `beat_list()` in `walk_matrix` order, `m = λ G / 3`, `W = E diag(U, U†) E`):

| check | `λ = 0.5` | `λ = 0.25` |
|---|---|---|
| the 36 nodes, `U = ±1` | 36 of 36 | 36 of 36 |
| `W` at the nodes against `node_carrier`'s `s · mix (m)` | `5.0e-16` | `5.0e-16` |
| smallest node gap `2 dist (m, π Z)` | `0.283` | `0.583` |
| origin speed, 26 directions | `1.000000000` to `1.000000001` | same |
| spectrum under the cyclic shift of the axes | `8.9e-16` | `8.9e-16` |
| `min |phase| >= min (m, ε) / 2` off the nodes, 1,000 modes | fails 103 | fails 0 |
| the same bound with the mirror copied | fails 432 | fails 537 |

The bound in the last two rows wraps with the phases and is not a gate; G-W8 uses the pairing identity instead.

## Item by item

- **B1 (the angle not analytic; the electron's cone faster than light).** The mixing is now `E = mix (m / 2)` with
  `m = λ G / 3`, linear in the turn as Wilson's term, a polynomial in the hops; `m` is quadratic at the origin, so the
  bands go as `±sqrt (v^2 + m^2)` and the speed at the origin is `1` (checked on 26 directions, G-W0). No square root
  of a hop operator appears; the vertices of `E` are divided differences of an entire function.
- **B2 (seven cones gapless).** By `MirrorCarrier.node_carrier` the carrier at every node is `s · mix (m)`, a phase gap
  `2 m`; `m = λ G / 3 > 0` at all 35 (`ReadLaw.law_zero_iff`), and no node's `m` is a multiple of `π` on the ladder.
  G-W0 checks it at the 36 nodes.
- **B3 (the mirror is `U(-k)`, not the partner; not the antiparticle).** The mirror is `U(k)†`, the `-v·σ` partner,
  equal to `U` at every node; it carries the same charge, and section 2 says it is not the antiparticle frame. The
  mixing is once a beat, so no hop-by-hop interleaving of a reversed list arises.
- **B4 (G-W8 blind, and failing off the nodes).** The gap at the nodes is now a theorem checked exactly (G-W0). G-W8
  is the pairing of phases `±φ`, an identity for `V = U†` (`τ_z W τ_z = τ_x W† τ_x`) that the copied mirror breaks.
- **B5 (P-W3 cannot give light a mass; the second-order vertex undefined).** P-W3 is now the second-order vertex of
  `E` left out, which breaks the diamagnetic term; G-W2's fit basis is named. The second-order vertices are the
  second divided differences of `exp (-i m τ_x / 2)` times the vertices of `m`.
- **S1 (outcome 2's edge below the logarithm's resolution).** G-W5 now bounds `N_L <= b / (3 ln 80) = 1.5e-6`, so the
  edge `b / ln 80` is resolved.
- **S2 (G-W1 pointwise).** The mirror block's integrand is compared with HAND-1's at `(-k, -q)`; P-W4 plants the
  wrong map.
- **S3 (P-W1's number).** P-W1 now acts on G-W8, the pairing, which the copied mirror breaks (checked).
- **S4 (the electron on the same carrier).** The electron's deficit `delta_f(λ)` is read on `W`; ONE-SPEED is
  `|delta_gamma - delta_f| <= b`, and G-W1 holds `delta_f(0) = X_F`.
- **S5 ("nothing set" overstated).** Section 7 states the owed runs: the read after each hop against floor 4's once a
  beat, and R-ONE with `m = G / 3` among the forms that map a leak to a mass.
- **S6 (G-W4's bar carried over).** G-W4 keeps the first clause alone; the ratio is reported.
- **S7 (G-W6 undefined).** The reversed carrier is defined: `beat_rev_list()`'s matrix for `U`, its adjoint for the
  mirror, the same `m`.
- **S8 (the wrong theorem cited).** `gap_iff` is no longer cited as what the carrier satisfies; `node_carrier` is the
  theorem on the product carrier, its hypothesis constructed at the 36 nodes.
- **S9 (the object the spine names).** The carrier is now the object `MirrorCarrier` states, and section 5's forecast
  follows from its node theorem.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BOUND-HYPOTHESIS-UNMET.

- M-PLANT-OBS, M-PLANT-SECTOR: P-W1 and P-W3 replaced as above, each nonzero in the sector the plant acts on.
- M-BOUND-HYPOTHESIS-UNMET: S8 as above.

witness: `CIRISHolon.MirrorCarrier.node_carrier`.
