# THIRD-FAMILY-LEAN: the top and the bottom from the tau, in Lean

File: `lean/CIRISHolon/ThirdFamily.lean` (zero errors, no `sorry`, no `axiom`; checked alone with
`lake env lean`). Row: "top and bottom masses: derived from tau".

## The statement

On the horizon wall the group is Pati-Salam and the third family's coupling is one term,
`(4,2,1)(4bar,1,2)(1,2,2)` (`TRIPLET_C1_STAKE.md`, "Why SO(10) to Pati-Salam on the wall"). Lean proves:

- `colour_scalar`: a coupling on SU(4)'s pair `4 x 4bar` that SU(4) leaves alone is one number times the
  identity. Six elements of SU(4) force it (three quarter turns `rot 0 q`, three even sign flips `sflip 0 q`,
  each proved orthogonal with determinant one, `rot_SU4`, `sflip_SU4`). The fourth colour is the lepton.
- `right_pair`: SU(2)_R's quarter turn (determinant one) gives the up partner and the down partner one coupling.
- `one_coupling`: **for every coupling tensor Pati-Salam leaves alone, `y_t = y_b = y_tau = y_nu`.**
- `third_family_masses`: with vacuum values `v sin beta`, `v cos beta`: `m_b = m_tau`, `m_t = m_tau tan beta`,
  the tau neutrino's Dirac mass equals the top's, and `m_t^2 + m_tau^2 = y_tau^2 v^2`.
- `tan_beta_from_tau`: **`tan^2 beta = y^2 v^2 / m_tau^2 - 1`**, the relation by which the tau fixes tan beta.
- `family_coupling`: three alike copies whose squared couplings make one whole have `y = 1 / sqrt 3`, and one
  copy of a unit read takes exactly `1/3` (`ThirdShare.copy_holds_third`, `ThirdShare.third_coupling`).
- `tan_beta_at_third`: at `y = 1 / sqrt 3`, `tan^2 beta = v^2 / (3 m_tau^2) - 1` and `m_t^2 + m_tau^2 = v^2 / 3`.
- `top_on_measured`: the engine's top at the third, `173.266` GeV, is `0.696` GeV (`< 0.41 %`) above the
  measured `172.57`, inside MASSES-1's bar `[167.47, 178.56]`; MASSES-1's `174.79` is inside the same bar.

## Where Lean stops and the engine takes over

Lean states everything at the join `M_U`, where the four couplings are one number. The two-loop running from
`M_U` to the weak scale, the tau's pole mass up to `m_tau(M_U)` and the top back down to its pole, is the
engine's (`engine/crates/holon-unify/src/masses.rs`): `MASSES1_RESULTS.md` (`y_U = 0.601`, top `174.79` GeV at
tan beta 50) and `THIRD_JOIN1_RESULTS.md` T-MET (tan beta `49.2588`, top `173.266` GeV at 1 TeV). Those reads
enter as named numbers in `EngineRead`; no theorem depends on them except the arithmetic of `top_on_measured`.

## Premises ledger

| premise | kind | source |
|---|---|---|
| SU(4) and SU(2)_R invariance of the coupling (`PatiSalamInvariant`) | the definition of the wall's group | TRIPLET-C1: `P' = diag(-1 x 6, +1 x 4)` leaves Pati-Salam on the horizon wall; GROUP-1's SO(10) |
| three copies make one whole (`family_coupling`'s `hw`) | ruled principle | holonomics, ruled 2026-12-13 (`EndToEnd.Ruled`); the copy's share is `ThirdShare.copy_holds_third`, a theorem |
| `v`, `beta` | measured (the weak scale) and fixed by the tau through `tan_beta_from_tau` | |
| tan beta `49.2588`, top `173.266`, `174.79` | engine reads | `THIRD_JOIN1_RESULTS.md`, `MASSES1_RESULTS.md` |
| `172.57` GeV | measured | PDG, as `MASSES1_RESULTS.md` cites it |

## The plant

A copy in the scratch directory, namespace `PlantThirdFamily`, with the bottom's coupling defined without its
minus sign (`yb T := T 0 0 1 0`): Lean refuses `one_coupling` (two `linarith` failures, lines 159 and 160).

## Prior art and convergent findings

`PRIOR_ART.md` read for it: C25 (Ananthanarayan, Lazarides and Shafi, Phys. Rev. D 44, 1613 (1991); Hall,
Rattazzi and Sarid, Phys. Rev. D 50, 7048 (1994), hep-ph/9306309: third-family unification at large tan beta),
C9 (the 16 of SO(10)), C8 (`B - L`, Pati and Salam). Searched again in general physics terms:

- Pati and Salam, "Lepton number as the fourth color", Phys. Rev. D 10, 275 (1974), doi:10.1103/PhysRevD.10.275
  (landing-page abstract and secondary sources opened): quarks and leptons in one SU(4) with lepton number the
  fourth colour. `colour_scalar` is the coupling statement of their unification.
- `m_b = m_tau` at unification: Chanowitz, Ellis and Gaillard (1977) and Buras, Ellis, Gaillard and Nanopoulos,
  Nucl. Phys. B 135, 66 (1978), seen as cited in hep-ph/9306205 and in the memoir arXiv:2506.10643 (search
  snippets only). `third_family_masses`' first clause is that relation.
- Ananthanarayan, Lazarides and Shafi; Hall, Rattazzi and Sarid: `m_t = m_tau tan beta` at the join and tan
  beta near 50 from the tau. A convergent finding, as MASSES-1 records it.
- Formal physics in Lean: Tooby-Smith, "HepLean: Digitalising high energy physics", arXiv:2405.08863 (abstract
  opened): CKM matrices, anomaly cancellation and Higgs physics in Lean 4. No Lean statement of Yukawa
  unification under Pati-Salam was found.

The convergent findings are the relations; the walk's own part is the join scale, the wall that leaves Pati-Salam,
and the family's coupling `1 / sqrt 3` from three copies.

## Proposed text

Row (`STEELMAN.md`, frame column, unchanged word): "derived from tau (one coupling on the horizon wall,
`y_t = y_b = y_tau = y_nu`, proved in Lean, `ThirdFamily.one_coupling`; the tau fixes tan beta,
`tan_beta_from_tau`; at the family's `1 / sqrt 3` the engine's top is `173.27` GeV against `172.57`)".

`EndToEnd.lean` header line:

```
  top and bottom masses     | `ThirdFamily.one_coupling`,                    | none (the running to the weak
                            | `third_family_masses`, `tan_beta_from_tau`,    | scale is the engine's: MASSES-1,
                            | `family_coupling`                              | THIRD-JOIN-1)
```

CAMPAIGNS.md line: "THIRD-FAMILY-LEAN: the third family's one coupling and tan beta from the tau in Lean
(`ThirdFamily.lean`), branch `lean/three-rows`."
