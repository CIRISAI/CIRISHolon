# NEUTRINO-SEESAW-LEAN: neutrinos have mass, in Lean

File: `lean/CIRISHolon/NeutrinoSeesaw.lean` (zero errors, no `sorry`, no `axiom`; imports `Forced` and
`ThirdFamily`). Row: "neutrino masses exist: derived (seesaw)". The file keeps to the seesaw and the word; it does
not use the neutrino rule (`Locks.ruleMass`), whose heavy row and the charge-free word are different objects
(`NuWords.lean`, branch `unify/nu-dose1`).

## The statement

**The word.** The sixteen holds the partner the seesaw needs, and only one:

- `nuc_allowed`, `nuc_forced`: the word `(+,+,+,-,-)` is allowed and is the walk's forced reading at the corner
  `(1,1,1)` with the beat bit off.
- `charge_free_unique`: of the sixteen allowed words exactly one has zero charge, zero weak isospin and zero
  hypercharge (`decide` over all 32 words). `nuc_singlet_and_row`: it is a colour singlet and it is
  `Locks.sixteen`'s row `(1, 0, 1, 0)`.
- `majorana_allowed`: its own mass term `N^c N^c` is neutral in every charge and carries `Z_4^R` charge
  `1 + 1 = 2`, the superpotential's (`RCHARGES1_RESULTS.md`); no other word's own mass term is neutral.
- `dirac_reads_Hu`: the lepton doublet's upper word and `nuc` pair through `H_u` exactly as the up quark and its
  antiquark do (isospin `4 T3 = 2`, hypercharge sum `12 Y = -6`).

**The seesaw.** On the form `[[0, m_D], [m_D, M]]`:

- `seesaw_det`: determinant `-m_D^2`; `no_massless`: with `m_D ≠ 0` no eigenvalue is zero, for every `M`.
- `light_eigen`, `heavy_eigen`: the two states, eigenvalues `-m` and `M'`, `m = (sqrt(M^2 + 4 m_D^2) - M)/2`.
- `light_pos`: `m > 0` whenever `m_D ≠ 0`. `seesaw_exact`: `m M' = m_D^2`, `M' = M + m`: the record's
  `m = v_u^2 y^2 / M`, exact with `M'` in place of `M`. `seesaw_window`: `m_D^2/(M + m_D^2/M) ≤ m ≤ m_D^2/M`.

**The row, `neutrinos_massive`.** For every coupling tensor the horizon wall's Pati-Salam leaves alone, with the
tau's coupling at the family's `1 / sqrt 3` and the measured weak scale: the neutrino's Dirac mass equals the top's
at the join (`ThirdFamily.one_coupling`) and is not zero, and for every heavy mass `M ≥ 0` on the charge-free word
the light state's mass is positive and equals `m_D^2 / M'` with `M' ≥ M`. The heavy mass needs no value for the
row: a finite `M`, or `M = 0`, both give a massive neutrino.

## Premises ledger

| premise | kind | source |
|---|---|---|
| `PatiSalamInvariant T` | the definition of the wall's group | `ThirdFamily.lean`; TRIPLET-C1 |
| `ytau T = 1 / sqrt 3` | ruled principle and theorem | holonomics, ruled 2026-12-13; `ThirdFamily.family_coupling` |
| `Measured.v > 0`, `Measured.sinBeta > 0` | measured | the weak scale `174` GeV; tan beta `49.26` from the tau |
| `M ≥ 0` | quantified, every value | the row holds for all of them |
| the `Z_4^R` charge `1` of the sixteen | definition, from the record | RCHARGES-1, the unique solution `(4, 1, 0)` |

## The plant

A copy in the scratch directory, namespace `PlantNeutrinoSeesaw`, with `nuc` set to `(-,-,-,+,+)`: Lean refuses
`nuc_allowed`, `nuc_forced`, `charge_free_unique`, `nuc_singlet_and_row` and `majorana_allowed` (each `decide`
proves the statement false).

## Prior art and convergent findings

`PRIOR_ART.md` read for it: C8 (`B - L`, Pati and Salam; the sixteen's code), C9 (the 16 of SO(10): Georgi;
Fritzsch and Minkowski), C10 (with a right-handed neutrino the `B - L` direction stays free: Foot, Joshi, Lew and
Volkas; Babu and Mohapatra), and the leptogenesis entries (Fukugita and Yanagida). Searched again:

- Minkowski, Phys. Lett. B 67, 421 (1977), INSPIRE record 4994 (record and scan header opened): heavy
  right-handed states and lepton-number violation, the first form of the seesaw.
- Gell-Mann, Ramond and Slansky, "Complex spinors and unified theories" (1979), arXiv:1306.4669 (abstract
  opened): tiny neutrino masses from SO(10) through the heavy right-handed state.
- Mohapatra and Senjanovic, "Neutrino mass and spontaneous parity nonconservation", Phys. Rev. Lett. 44, 912
  (1980), doi:10.1103/PhysRevLett.44.912 (INSPIRE and secondary sources): the seesaw in left-right models.
- Yanagida (1979) is credited as the record credits him (`MASSES1_RESULTS.md`); his proceedings were not found
  online in this search.

`light_pos`, `seesaw_exact` and `seesaw_window` are their two-by-two algebra, a convergent finding. The walk's
part: the partner is forced by the walk (the sixteen's reading, one charge-free word of sixteen), its own mass
term is allowed by the record's `Z_4^R`, and its Dirac coupling is the top's by the wall's Pati-Salam.

## Proposed text

Row (`STEELMAN.md`, frame column, unchanged word): "derived (seesaw: the sixteen holds one charge-free word, its
own mass allowed by every symmetry and its Dirac coupling the top's; the light state's mass is positive for every
heavy mass, proved in Lean, `NeutrinoSeesaw.neutrinos_massive`)".

`EndToEnd.lean` header line:

```
  neutrino masses exist     | `NeutrinoSeesaw.neutrinos_massive`,           | none
                            | `charge_free_unique`, `majorana_allowed`      |
```

CAMPAIGNS.md line: "NEUTRINO-SEESAW-LEAN: the charge-free word and the seesaw in Lean (`NeutrinoSeesaw.lean`),
branch `lean/three-rows`."
