# Survey: the content the carry demands above the meeting scale

Read only, 2026-12-13, branch `unify/gauge-carry` from `origin/main` `d654ff48`. No build of the engine, no run.
Arithmetic on printed numbers only, marked "(arith)". The Lean step is `lean/CIRISHolon/ForceWholeCarry.lean`.

## The verdict

**With holonomics at every scale and the sixteen one multiplet of the act from the cell down to `M*`, the
coupling is `1/2` at every scale of that interval and `b_U = 0` there (`ForceWholeCarry.b_zero`): the carry is
the identity, and it asks the unified theory above `M*` to be finite at one loop. The record derives the group
(SO(10), with E6's 27 as the larger home) and the three sixteens, whose index alone gives `b = -18`; it names none
of the rest of the content, and `b_U = 0` asks that rest for index `18`, the condition of the finite-unification
programme.**

## 1. The group the record derives

GROUP-1 (`conformance/unify/GROUP1_RESULTS.md`): of 132 representations, 4 hold one generation chirally and
anomaly-free, SO(10)'s `16`, `16bar` and E6's `27`, `27bar`. The smallest group is SO(10). SIXTEEN-FORCED-1 reads
the sixteen off the walk. The record runs supersymmetric partners below the meeting scale (RUNNING-1, HALF-1,
ONE-CONTENT-1), so the unified theory is read here as supersymmetric SO(10).

## 2. The one-loop coefficient with the record's matter

Supersymmetric one-loop coefficient `b = sum_i T(R_i) - 3 C_2(G)`, `d (1/alpha) / d ln mu = -b / (2 pi)`.

| group | `C_2(G)` | matter: three families | `b` from matter and gauge alone | index the rest must carry for `b_U = 0` |
|---|---|---|---|---|
| SO(10) | `8` | `3 x 16`, `T(16) = 2`: `6` | `-18` (`so10_three_sixteens`) | `18` |
| E6 | `12` | `3 x 27`, `T(27) = 3`: `9` | `-27` (arith) | `27` |
| SU(5) | `5` | `3 x (5bar + 10)`: `6` | `-9` (arith) | `9`; the finite model's `4 (5 + 5bar) + 24` carries `4 + 5 = 9` (`su5_finite_count`) |

SO(10) indices in the normalisation `T(10) = 1`: `T(16) = 2`, `T(45) = 8`, `T(54) = 12`, `T(120) = 28`,
`T(126) = 35`, `T(210) = 56`. Contents with index `18` include `54 + 16 + 16bar + 2 x 10` and
`45 + 16 + 16bar + 6 x 10` (arith); which one, and whether its Yukawa couplings meet the two-loop conditions, the
record does not say.

## 3. What the record names of that content

None of it.
- RUNNING-1 and HALF-1 run with "no threshold at the meeting scale" and stop at `M_U`.
- JOIN-RATE-1 leaves "the unified theory's states above the meeting scale" as one of three owed factors
  (`CAMPAIGNS.md`, campaign 136).
- The heavy spectrum (campaigns 131, 130, 136, 88) is the rank-one breaking, the heavy neutral states of the seesaw
  and the partners. It is not the unified theory's Higgs content.
- `F_U`, JOIN-RATE-1's plasma ratio, is a rate, not a beta coefficient.

## 4. How much running HALF-1's numbers leave room for (arith, counting zero)

- The cell's scale: `E_cell = E_Planck / 1.110 = 1.22089e19 / 1.110 = 1.0998e19` GeV, so
  `L = ln (E_cell / M*) = ln (1.0998e19 / 1.3529e16) = 6.7007` e-folds.
- At one loop `1/alpha (M*) = 1/alpha (cell) + (b / 2 pi) L`.

| reading of the half at `M*` | `Delta = 25.2511 - 1/alpha_U` | `b` that `Delta` would take | regime |
|---|---|---|---|
| DR-bar, `8 pi = 25.1327` | `+0.1184` | `+0.111` | the engine's scheme, partners at 1 TeV, tan beta 50 |
| MS-bar SU(5), `25.2654` | `-0.0143` | `-0.013` | HALF-1's one-loop shift `0.133` |
| MS-bar SO(10), `25.3449` | `-0.0938` | `-0.088` | HALF-1's shift `0.212` |

The bound: `|b_U| <= 0.111` if the whole of HALF-1's gap is running. The meeting scale's own error moves `1/alpha`
by `0.0076` (HALF-1), which is `b = 0.007`. The scheme shift, `0.133` to `0.212`, is larger than the gap.

The record's three sixteens alone, `b = -18`, would move `1/alpha` by `-19.2` over `L`, to `5.94` at `M*` (arith;
`minimal_runs` proves the move exceeds `19`). Minimal supersymmetric SU(5), `b = -3`, would move it by `-3.2`, to
`21.93` (arith). Both are excluded by HALF-1's `25.25` by two orders of magnitude over the room.

## 5. Prior art

- **Convergent finding:** a unified theory whose gauge beta function vanishes above the unification scale.
  - Kapetanakis, Mondragon and Zoupanos, "Finite Unified Models", hep-ph/9210218, Z. Phys. C 60, 181 (1993): SU(5)
    models "finite to all orders before the spontaneous symmetry breaking".
  - Section 2 of that paper states the one-loop condition `sum_i l(R_i) = 3 C_2(G)`, and that the one-loop
    conditions "automatically ensure also two-loop finiteness".
  - Their model with the adjoint Higgs: "three (5bar + 10)", "four (5 + 5bar), and one 24".
- Jones and Raby, "A Two Loop Finite Supersymmetric SU(5) Theory: Towards a Theory of Fermion Masses", Phys. Lett.
  B 143, 137 (1984), from its INSPIRE abstract.
- Heinemeyer, Mondragon, Tracas and Zoupanos, "Reduction of Couplings and its application in Particle Physics",
  arXiv:1904.00410: theories with "beta-functions vanishing to all orders of perturbation theory".
- What the frame adds is the reason, holonomics on the complete sixteen. The finite-unification programme imposes the
  condition on the content; here the whole asks it.
