# JOIN-RATE-2, the calculation: the flavour relaxation rate at the join's own coupling

Campaign 136; the lane assigned 2026-12-14 ("Assign the lane"). This page says what the calculation is before any stake.
It is committed alone. No code exists for it.

## The finding of this page

**At the join the rate cannot be computed by a controlled expansion.** In the supersymmetric plasma at the unified coupling,
the soft scale is half the hard scale. Every published method for this class of rate expands in the ratio of the two.

| quantity | value at the join | how it is computed |
|---|---|---|
| `g_U^2` | `0.4991` | `4 pi / 25.179` |
| Debye mass, SU(2) and SU(3) of the MSSM | `m_D = 1.499 T` | `m_D^2 = 4.5 g^2 T^2` (below) |
| soft over hard, `m_D / (pi T)` | `0.477` | from the line above |
| the lepton's masses, JOIN-PRODUCT-1's `Gamma_3` | HTL mass `m_f = 0.63 T`, asymptotic mass `m_inf = 0.89 T` | `m_f^2 = G_l' T^2 / 16` (GGS Eq. 53), `m_inf^2 = G_l' T^2 / 8` (GGS Eq. 81), with `G_l' = 6.28` at `y_J` and `6.82` at `y_H` |
| the paper's validity condition `|p| >> sqrt(G) T`, for typical `|p| ~ 3 T` | `sqrt(G_l') T = 2.5 T` against `3 T` | from the line above |

**How `m_D^2 = 4.5 g^2 T^2` is counted.** Per unit `g^2 T^2`, an adjoint gauge field gives `C_A / 3`, a Weyl fermion gives
`T(R) / 6`, and a complex scalar gives `T(R) / 3`.
- SU(2), MSSM:
  - the gauge field: `2/3`;
  - the wino: `2/6`;
  - 14 Weyl doublets, at `(1/2) / 6` each: `7/6`;
  - 14 complex doublets, at `(1/2) / 3` each: `7/3`;
  - total `4.5`. The Standard Model's count, `11/6`, comes out of the same rule.
- SU(3), MSSM: `1 + 1/2 + 1 + 2 = 4.5`.
- SO(10)'s heavy states at `T* = 0.905 M_U` raise both numbers.

## What the literature gives (searched 2026-12-14, generic physics terms; each opened at its arXiv record, abstract read)

- **The leading-order rates are expansions in `g` with the soft scale `g T << T`.** Garbrecht, Glowna and Schwaller,
  arXiv:1303.5498, give the Standard Model's flavour relaxation rate at leading order. Bödeker and Schröder, arXiv:1902.07220,
  give the right-handed electron's equilibration rate at leading order, with LPM-resummed decays. Besak and Bödeker,
  arXiv:1202.1288, give the complete leading order for producing right-handed neutrinos (2 to 2 scattering, and 1 to 2
  with multiple soft scattering), along with a sum rule for the HTL-resummed fermion propagator.
- **The next order is suppressed by one power of `g` only, and it is of order one where the scales meet.** Bödeker and
  Laine, arXiv:1403.2755, give Kubo relations for washout "to all orders in Standard Model couplings". They find "the
  parametrically dominant radiative corrections are only suppressed by a single power of g", and that these corrections
  are "of order unity around the weak scale and in the relativistic regime". Caron-Huot, arXiv:0811.1603, finds that the
  O(g) plasma corrections are "large even at relatively weak couplings `alpha_s ~ 0.1` ... signaling difficulties with
  the perturbative expansion".
- **The finite parts at next order.** Garbrecht, Glowna and Herranen, arXiv:1302.0743, show that the inclusive rate
  comes out finite at next order. Laine and Schröder, arXiv:1112.1205, give the next order in the non-relativistic
  regime. Jackson and Laine, arXiv:2312.07015, give HTL-resummed QED corrections at the percent level, at QED coupling.
- **A definition beyond perturbation theory exists:** Bödeker and Laine's Kubo relations (arXiv:1403.2755) and a
  transport-coefficient definition (arXiv:1205.4987). Caron-Huot's "Euclideanization" (arXiv:0811.1603) maps the soft
  classical part to a three-dimensional Euclidean effective theory that a lattice can study.
- **Searched and not found:** a lepton-flavour or Yukawa relaxation rate at strong coupling, or with full HTL resummation
  at `m_D ~ T`, in the Standard Model, the MSSM or a unified plasma.

## What can be computed, and what sets its error

1. **The controlled route.** Evaluate the Kubo correlator of the tau's Yukawa operator in the supersymmetric unified
   plasma.
   - The hard part is computed perturbatively.
   - The soft part is computed non-perturbatively, on a lattice of the three-dimensional effective theory of the
     unified supersymmetric plasma, after Caron-Huot's map.
   - The error is the lattice's own (statistics, continuum limit) plus the hard part's next order, relative
     `O(g_U^2 / pi^2) ~ 0.05`.
   - **What it needs:**
     - the dimensionally reduced theory of the MSSM with SO(10)'s heavy states at `T*`, derived;
     - a lattice code for it on the processor;
     - its light-cone correlator.
   - This is a campaign of its own, and it is the run that gives the product with an error that is the calculation's own.
2. **A bracket.** No upper or lower bound on the product can be proved from first principles at this coupling.
   - The rate is not a sum of positive Born terms once LPM suppression and interference are of order one, so dropping
     channels gives no lower bound.
   - No sum rule bounds the Yukawa correlator's zero-frequency limit from above.
   - The one statement that can be proved is that the product is positive.
3. **The best computable estimate on the processor.** This is the complete leading order with no small-`G` expansion:
   - the 2 to 2 rates with the full HTL-resummed propagators (Besak and Bödeker's method), and the 1 to 2 rates with the
     LPM integral equation solved at the join's masses, for every channel JOIN-PRODUCT-1 counts;
   - its error is the next order, estimated by `m_D / (pi T) = 0.48`, with a coefficient that is not known at this
     coupling.

## For the research lead

The debt is one tan beta for the join and the top. The run that pays it with the calculation's own error is route 1, the
lattice of the reduced theory. Route 3 is the computation the processor can make next, as an estimate with a parametric
error of about `0.5`. Its read against `[1.1663, 2.0290]` is decisive only when the estimate and its error both fall on
one side of an edge. No provable bracket exists to stake in place of either.

misfits: M-OWED

## Ruled 2026-12-14

The research lead's decision, through the lead: route 2 now, as JOIN-RATE-2 (`JOIN_RATE2_STAKE.md`); route 1 recorded
as the campaign owed. Proposed `CAMPAIGNS.md` line for route 1:

> **JOIN-LATTICE-1 (campaign 136, owed).** The tau's flavour relaxation rate at the join from its Kubo correlator: the
> soft part on a lattice of the three-dimensional theory reduced from the MSSM with SO(10)'s heavy states at
> `T* = 1.351e16` GeV, the hard part by perturbation theory to next order. Reads the product `F_y F_susy F_U` with the
> calculation's own error against `1.588` and `[1.1663, 2.0290]`. Needs: the reduced theory derived; a lattice code on
> the processor; its light-cone correlator (`JOIN_RATE2_CALCULATION.md`, route 1).
