# PARTNER-BREAK: the three places the record points to for supersymmetry breaking, and what each gives

witness: `CIRISHolon.PartnerBreak.boundary_unbroken` (`lean/CIRISHolon/PartnerBreak.lean`: 5 definitions, 6
theorems, zero errors, no `sorry`; axioms `propext`, `Classical.choice`, `Quot.sound`; the plant "the gaugino mass
carries R-charge 0" refused by `decide`, exit 1). Beside it `PartnerTraceWord.partner_eq_word` and
`PartnerTrace.partner_degenerate` (tree level), `PartnerLoop.partner_loop_zero` and PARTNER-READ-1's D-ZERO on tier PL
(one loop). Campaigns 87, 88 and 136. A derivation; no stake.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-PARITY-PROTECT, M-HOMOG, M-VOLUME-SCALE, M-SCREEN-SCOPE-UNSTATED. M-LOOP-BLIND: the one-loop value cited is the other lane's read,
`delta(1) = 0` (`PARTNER_READ1_RESULTS.md`), reported as read. M-PLANT-OBS and M-PLANT-SECTOR: the one Lean plant is
nonzero in the sector `gaugino_mass_charge` states, the gaugino mass's R-charge. M-PARITY-PROTECT: matter parity is named only as what `Z_4^R`
breaks to in the cited source; no observable is read inside it. M-HOMOG and M-VOLUME-SCALE: "local" and "lattice"
appear only in the cited titles and results; no local average or lattice size enters. M-SCREEN-SCOPE-UNSTATED: "on
the record" here means the trees searched: this branch with `unify/partner-scale` merged, `origin/main`'s
`conformance/`, `lean/`, `STEELMAN.md`, `OBJECT.md`, `CAMPAIGNS.md`, and the recovered note.

## The statement that fails

**None of the three gives a breaking scale.** The selectron at its node gives zero splitting at tree level and at one
loop; the record's `Z_4^R` forbids every soft term of the partners on the record's boundary until it breaks, and the
record sets no scale for its breaking; the wall supplies one scale, `M_c = 7.83e15` GeV, and its boundary conditions
on the record keep `Z_4^R` and break nothing. The number: the partners' scale the measured `alpha_em` fixes,
`796.62` GeV, is `1.017e-13` of the only scale the wall supplies (`wall_twist`), and no object of the walk, the read
or the wall on the record gives that ratio. So the gauge row's last debt stands as one object owed: the breaking of
`Z_4^R`, with its scale (87, 88, 136).

## The three, against the asked numbers

Asked: `796.62` GeV (one common partner scale, HALF-1); the collider cut E8: gluino `2300`, first and second family
squarks `1850`, lightest stop `1250` GeV (`SPECTRUM1_STAKE.md`); the Higgs at `125.25` GeV.

| place | the object on the record | theorem or read | scale it sets |
|---|---|---|---|
| the selectron's own mass relation at its node (LORENTZ2, owed there) | the partner as the spin trace of its word's frame, on the carrier with the read | tree: `PartnerTraceWord.partner_eq_word`, `PartnerTrace.partner_degenerate`, `R = 1` at every mode and strength; one loop: `PartnerLoop.partner_loop_zero`, PARTNER-READ-1 read on tier PL, `delta(1) = 0` exactly (loop `+0.05693574`, contact `-0.05693574` per `e^2`) | none: the partner has its word's mass, so the selectron sits at the electron's |
| the scale where `Z_4^R` breaks (RCHARGES-1) | `Z_4^R`, 16 at 1, 10 at 0, superpotential 2; unbroken in the bulk and on the horizon wall (TRIPLET-C1 C5, C6) | `gaugino_mass_charge`, `trilinear_charge`, `mu_charge`, `gravitino_charge`: each carries R-charge 2 (or misses 2), forbidden; `boundary_unbroken`: on the record's boundary (`A = -M`, `σ = M^2`) every soft term vanishes with `M` | none on the record: TRIPLET-C1 owes the coefficient in `mu = c m_3/2`; `m_3/2` itself is not on the record |
| the wall across the fifth direction | the interval with the horizon wall: Pati-Salam on the wall, the triplet with no zero level, `Z_4^R` unbroken; `M_c = 7.83e15` GeV, `M_s = 9.99e15` GeV at the median survivor | TRIPLET-C1, 3,649 of 3,851 survivors solve | `M_c`; its boundary conditions on the record keep supersymmetry and `Z_4^R`, so no partner mass. A twist of order one would put the partners near `M_c`, `1e13` above the asked `796.62` GeV; the twist that gives `796.62` is `1.017e-13` (`wall_twist`) |

Against the cut and the Higgs: with no breaking scale no spectrum follows, so nothing is set beside E8 or `125.25`
GeV, and no SPLIT-SPECTRUM read is drafted (task 3 of the assignment does not arise).

## The derivation, in plain steps

1. An R symmetry gives the superspace coordinate charge 1, so a gaugino carries 1 and its mass `λ λ` carries 2.
   Under `Z_4^R` that is not 0: forbidden (`gaugino_mass_charge`).
2. The soft trilinear sits on the `16 16 10` vertex's scalars, `1 + 1 + 0 = 2`: forbidden (`trilinear_charge`). The
   Higgsino mass `10 10` carries 0 against the superpotential's 2: forbidden (`mu_charge`, RCHARGES-1 R4). The
   gravitino mass is the superpotential's value, charge 2: forbidden (`gravitino_charge`).
3. The record's boundary ties the rest to the gaugino: `A = -M`, `σ = M^2` (`PartnerScale.finite_boundary`). With
   `M = 0`, `A = 0` and `σ = 0` (`boundary_unbroken`): the scalar masses, which `Z_4^R` alone would allow, vanish too
   through the sum rule.
4. So every partner mass on the record's boundary is proportional to one R-breaking scale `M`, and the record's
   walk, read and wall supply none: the partners stay degenerate with their words at tree level and one loop
   (step 1's table), and the wall keeps `Z_4^R`.

**The one step that reads a ruled principle onto a new object, checked against the record first.** A twist of the
wall's boundary conditions (Scherk and Schwarz's breaking) would ask: *the wall across the fifth direction twists the
R symmetry by a fixed angle.* The record decides it: TRIPLET-C1's boundary keeps `Z_4^R` unbroken in the bulk and on
the horizon wall (C6, counts 0 and 1), and that symmetry is what keeps the kaon channel at zero (C5); a twist that
breaks it is not the record's wall. No ruling is asked.

## The ledger

| premise | kind | record |
|---|---|---|
| `Z_4^R`, 16 at 1, 10 at 0, superpotential 2 | read | RCHARGES-1 R1, R2 (`RCHARGES1_RESULTS.md`) |
| `θ` at R-charge 1, so a gaugino at 1 | definition of an R symmetry | Lee, Raby, Ratz and coauthors, arXiv:1009.0905 (opened) |
| `Z_4^R` unbroken in the bulk and on the wall | read | TRIPLET-C1 C5, C6 (`TRIPLET_C1_RESULTS.md`) |
| `A = -M`, `σ = M^2` | theorem, under the ruling asked in `PARTNER_SCALE_NOTE.md` | `PartnerScale.finite_boundary` |
| the partner degenerate with its word at tree level | theorem | `PartnerTraceWord.partner_eq_word`, `PartnerTrace.partner_degenerate` |
| the partner's one-loop shift zero | theorem and read | `PartnerLoop.partner_loop_zero`; PARTNER-READ-1 D-ZERO (3a569197) |
| `M_c = 7.83e15` GeV, `M_s = 9.99e15` GeV | read | TRIPLET-C1, median survivor |
| `796.62` GeV | read with `alpha_em` measured | HALF-1 (`PARTNER_SCALE_NOTE.md`, section 4) |
| `2300`, `1850`, `1250` GeV; `125.25` GeV | measured limits and mass | SPECTRUM-1 E8; the comparison |

## Prior art and convergent findings

`PRIOR_ART.md` on main read for the subject: C65 and the LORENTZ2 row are the nearest; no row covers the R-charge of
soft terms, breaking by boundary conditions, or the non-renormalisation result. Searched and opened (arXiv abstract
pages and INSPIRE records with abstracts; no full text read):

| result here | source opened | what it shows | relation |
|---|---|---|---|
| every partner mass needs `Z_4^R` broken; the Higgsino mass with it | Lee, Raby, Ratz, Ross, Schieren, Schmidt-Hoberg and Vaudrevange, "A unique Z_4^R symmetry for the MSSM", arXiv:1009.0905, Phys. Lett. B 694 (2011) 491 | the unique `Z_4^R` commuting with SO(10) forbids the mu-term perturbatively; non-perturbative effects generate a mu-term of electroweak order and break `Z_4^R` to matter parity | **Convergent finding** (already credited by RCHARGES-1); they place the breaking in non-perturbative effects, which the record does not hold |
| breaking by the wall's boundary conditions, not taken | Scherk and Schwarz, "Spontaneous Breaking of Supersymmetry Through Dimensional Reduction", Phys. Lett. B 82 (1979) 60, doi:10.1016/0370-2693(79)90425-8 | broken supersymmetry with massive gravitinos from dimensional reduction with a twist | **Close relative**: the mechanism the wall would need; the record's wall keeps `Z_4^R`, so it is not the record's |
| the same, on an orbifold with the triplet removed | Barbieri, Hall and Nomura, "A Constrained Standard Model from a Compact Extra Dimension", hep-ph/0011311, Phys. Rev. D 63 (2001) 105007 | on `S^1/(Z_2 x Z_2')` the compactification breaks supersymmetry at a TeV-sized compactification scale, with superpartner masses predicted from that one scale | **Close relative**: their wall breaks supersymmetry at `1/R` of a TeV; the frame's wall sits at `7.83e15` GeV and keeps it |
| the partner's one-loop shift is zero (the other lane's read) | Grisaru, Rocek and Siegel, "Improved Methods for Supergraphs", Nucl. Phys. B 159 (1979) 429, doi:10.1016/0550-3213(79)90344-4 | every contribution to the effective action is an integral over a single `d^4 θ` (the basis of the non-renormalisation of the superpotential); in N = 4 gauge theory all one-loop propagator corrections cancel | **Convergent finding**, credit corrected to what the abstract shows: the loop corrections are full-superspace terms and so keep an unbroken multiplet's degeneracy; `PARTNER_READ1_RESULTS.md` cited it from memory |

**Credits corrected on `PARTNER_TRACE.md`** (its sources opened since): Catterall and Karamov, hep-lat/0108024
read as "Exact Lattice Supersymmetry: the Two-Dimensional N=2 Wess-Zumino Model", Phys. Rev. D 65 (2002) 094501: one
supersymmetry kept exactly at finite spacing, and simulations check that the boson and fermion mass gaps are equal; it
does not speak of a Wilson term. Catterall and Karamov, hep-lat/0305002: the Golterman and Petcher model of the
N = 1 Wess-Zumino model, where solitons break supersymmetry partly in finite volumes. Golterman and Petcher, Nucl.
Phys. B 319 (1989) 307 (INSPIRE record): a local lattice Wess-Zumino model supersymmetric in the continuum limit to
all orders in perturbation theory. The relation stays CLOSE RELATIVE: on a lattice that keeps a supersymmetry the
boson and fermion mass gaps stay equal; the row's earlier wording, a shared Wilson term carrying it, is corrected as
not what the opened sources show.

### Proposed `PRIOR_ART.md` rows (not entered; numbering after C72 of `PARTNER_TRACE.md`)

| C | ours | theirs | relation |
|---|---|---|---|
| C73 | every partner mass on the record's boundary needs `Z_4^R` broken (`PartnerBreak.lean`) | Lee and coauthors, arXiv:1009.0905 | CONVERGENT FINDING |
| C74 | the wall's boundary conditions keep `Z_4^R`, so the frame's wall does not break supersymmetry; the twist that would give the measured partner scale is `1.017e-13` | Scherk and Schwarz, PLB 82 (1979) 60; Barbieri, Hall and Nomura, hep-ph/0011311 | CLOSE RELATIVE |
| C75 | the partner's one-loop pole shift on the read's carrier is zero (PARTNER-READ-1, `PartnerLoop.lean`) | Grisaru, Rocek and Siegel, NPB 159 (1979) 429 | CONVERGENT FINDING |

## Proposed row text and campaign lines (the research lead's to rule)

- **gauge couplings** (frame column): partly: 1 measured, two derived; `1/alpha_U = 8 pi` carried to the meeting
  scale; the partners' soft terms held at `A = -M` and the sum rule; a partner has its word's mass at tree level and
  one loop; every soft term needs `Z_4^R` broken, and the measured `alpha_em` fixes that scale at `796.62` GeV; owed:
  the breaking of `Z_4^R` (87, 88, 136).
- **CAMPAIGNS.md, 136:** "The source of supersymmetry breaking, worked (2026-12-14, `PartnerBreak.lean`,
  `conformance/unify/PARTNER_BREAK.md`, branch `unify/partner-read1`): the selectron's node gives no splitting (tree
  and one loop), the record's `Z_4^R` forbids every soft term on the record's boundary, the wall keeps it; the scale
  `alpha_em` fixes is `1.017e-13` of the wall's `M_c`. Owed: the breaking of `Z_4^R` and its scale."
- **CAMPAIGNS.md, 87:** add "the partner's one-loop shift on the walk is zero (PARTNER-READ-1, D-ZERO), a convergent
  finding with Grisaru, Rocek and Siegel."
