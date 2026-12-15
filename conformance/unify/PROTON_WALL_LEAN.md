# PROTON-WALL-LEAN: the proton stable at tree level behind the wall, in Lean

File: `lean/CIRISHolon/ProtonWall.lean` (zero errors, no `sorry`, no `axiom`; Mathlib only). Row: "proton
stability: derived (stable at tree level behind the wall)".

## The statement

**Dimension four and five, `Z_4^R`** (`RCHARGES1_RESULTS.md`):

- `z4r_terms`: with the 16 at `1` (and at `3`) and the 10 at `0`, superpotential charge `2`: `16 16 10` and
  `16 16 10 10` allowed; `16^4` (the proton operator), `10 10` (the Higgsino mass), `16 10`, `16^3` (holding
  `u^c d^c d^c`) and `16 10 10` forbidden.
- `z4r_unique`: **for every `N ≥ 3`** and integer charges, the Yukawa and the neutrino operator allowed, the
  Higgsino mass forbidden, and `A_3 = A_2 mod eta(N)` (Green-Schwarz), force `N = 4`, `h = 0 mod 4`,
  `2q = 2 mod 4`. RCHARGES-1 counted `N = 3..48` exhaustively; Lean proves it for every `N`.

**The wall** (`TRIPLET_C1_STAKE.md`, sections 1 and the parity table; `TRIPLET_C1_RESULTS.md`, C4 and C5):

- `parity_counts`: the horizon's `P' = diag(-1 x 6, +1 x 4)`: on the 10, 6 odd (the triplets) and 4 even (the
  doublets); on the 45, 24 odd and 21 even, the odd ones exactly the mixed pairs, the `(6,2,2)` that carry baryon
  number to leptons.
- `odd_vanishes_on_wall`: a field odd under the reflection about the wall is zero on the wall.
- `kk_zero_mode_iff`, `triplet_no_zero_mode`: a component has a level at zero exactly when even at both walls;
  the triplet's lightest level is `M_c`.
- `triplet_blocks`, `triplet_propagator_zero`: `H` at `0`, `H^c` at `2`: `H H` and `H^c H^c` forbidden, and `16 16
  H^c` too. For every truncation at `n` levels, the triplet mass matrix `[[0, A], [B, 0]]` has inverse
  `[[0, B^-1], [A^-1, 0]]`: the `(T_H, Tbar_H)` block is exactly zero, so triplet exchange gives no
  dimension-five operator.
- `proton_tree_level`: the row, the statements together.

## Where Lean stops and the engine takes over

Lean proves the charge arithmetic, the uniqueness for every `N`, the parity counts, the wall's zero and the
propagator's zero at every truncation. The engine (`engine/crates/holon-unify/src/boundary.rs`, `rcharges.rs`)
holds: the exhaustive count of 54 allowed superpotential monomials, none violating baryon number (C5 (a)); the
1,726 four-dimensional textures, none keeping the symmetry (RCHARGES-1 R3, R4); the two-loop solve with
`M_c = 7.83e15` GeV, `M_s / M_c = 1.2765`, and 3,649 of 3,851 spectra solving (C1 to C3).

## Premises ledger

| premise | kind | source |
|---|---|---|
| the 16 at `1`, the 10 at `0` | theorem here (`z4r_unique` forces them) | RCHARGES-1 |
| the anomaly coefficients `A_3 = 6(q-1) + 3`, `A_2 = 6(q-1) + (h-1) + 2` | definitions, from the fermion content | `RCHARGES1_STAKE.md`, A5 |
| `P' = diag(-1 x 6, +1 x 4)` | definition of the wall | `TRIPLET_C1_STAKE.md`; the 10 splits into the triplets and the doublets only under Pati-Salam |
| `A`, `B` invertible | quantified, every truncation | the `H H^c` masses of each level |

No measured number enters this row.

## The plant

A copy in the scratch directory, namespace `PlantProtonWall`, with the parity's boundary moved from `6` to `5`:
Lean refuses `parity_counts` (`decide` proves it false).

## Prior art and convergent findings

`PRIOR_ART.md` read for it: C27 (the unique `Z_4^R`; the four-dimensional no-go), C28 (a boundary in place of the
triplet), C24 (the lifetime's scaling), and the narrative entries on `Z_4^R` and on five-dimensional orbifold
unification. Searched again:

- Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange, "A unique `Z_4^R` symmetry for the MSSM",
  Phys. Lett. B 694, 491 (2011), arXiv:1009.0905 (abstract opened): the unique discrete R symmetry commuting with
  SO(10), Green-Schwarz anomaly-free; dimension-four operators absent, dimension five suppressed.
  `z4r_terms` and `z4r_unique` are their result; our theorem states it for every `N` under the two anomaly
  conditions RCHARGES-1 imposed.
- Kawamura, "Triplet-doublet splitting, proton stability and extra dimension", Prog. Theor. Phys. 105, 999
  (2001), hep-ph/0012125 (abstract opened): five-dimensional SU(5) on `S^1/(Z_2 x Z_2')`, the triplet split from
  the doublet by the boundary parity. `kk_zero_mode_iff` and `triplet_no_zero_mode` are that mechanism.
- Fallbacher, Ratz and Vaudrevange, arXiv:1109.4797; Hall and Nomura, hep-ph/0103125; Dermisek and Mafi,
  hep-ph/0108139; Alciati, Feruglio, Lin and Varagnolo, hep-ph/0603086 (the published form of the wall's zero):
  credited as `PRIOR_ART.md` and `TRIPLET_C1_RESULTS.md` record them, opened there.

The walk's part: the wall is the horizon, and the group the wall leaves is the one GROUP-1's search returned.

## Proposed text

Row (`STEELMAN.md`, frame column, unchanged word): "derived (stable at tree level behind the wall: `Z_4^R`, the
only R symmetry for every `N`, forbids dimension four and five, and the wall's parity zeroes the triplet's
exchange at every truncation and the 24 baryon-violating vectors on the wall, proved in Lean,
`ProtonWall.proton_tree_level`)".

`EndToEnd.lean` header line:

```
  proton stability          | `ProtonWall.proton_tree_level`              | none (the 3,649 of 3,851 solve
                            | (`z4r_unique`, `triplet_propagator_zero`)   | is the engine's, TRIPLET-C1)
```

CAMPAIGNS.md line: "PROTON-WALL-LEAN: `Z_4^R` unique for every `N`, the wall's parity and the triplet's zero
propagator in Lean (`ProtonWall.lean`), branch `lean/three-rows`."
