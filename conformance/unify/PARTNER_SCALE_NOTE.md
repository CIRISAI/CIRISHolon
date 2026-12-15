# PARTNER-SCALE note: the partners' soft terms where nothing runs, the stop mixing they give, and the partner scale

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`: 4 definitions, 6 theorems,
zero errors, no `sorry`, no `axiom`; the planted `A = M` refused, exit 1). Spine: `GaugeCarryPaid.carry_paid` and
`b_zero_paid` (branch `unify/gauge-carry-paid`), `ForceWholeCarry.no_run_on`, `Whole.lean` (the family's third).
Arithmetic: `conformance/unify/partner_scale/partner_scale.mjs` (`e094c586`, committed before it ran) and
`partner_scale_reach.mjs` (`46c1a8b8`). Campaigns 88 and 136. A derivation: no stake, no read; the one run owed is
`PARTNER_READ1_STAKE.md` (`2b1bc3e5`, draft, committed alone, not run).

## The finding

**The stop mixing is derived: above the meeting scale nothing runs, so the partners' soft terms sit where their own
running vanishes, `A_t = A_b = A_tau = -M` and `m_Q3^2 + m_U3^2 + m_Hu^2 = M^2` (`finite_trilinear`, `sum_rule`,
`finite_boundary`). Run down to the frame's partner scale `808.31` GeV it gives `x = X_t / M_SUSY = 1.027` (`1.006` to
`1.073` over every split the sum rule allows), against the maximal `sqrt 6 = 2.449`, and HIGGS-1's Eq. (9) then reads
`m_h = 114.69` GeV (`114.51` to `115.08`) against the measured `125.25`: `10.56` GeV under it, outside the formula's
own `3` GeV.**

**The partner scale is not derived. The one statement that fails: no object of the walk, the wall or the read on the
record gives a partner a mass apart from its word's. LORENTZ2's identity makes the walk's free selectron and photino
degenerate with the electron and the photon mode by mode, and no theorem, read or run splits them; the soft terms
above fix every partner mass as a number times one scale `M`, and that scale is the measured `alpha_em`'s.** At one
common scale it is HALF-1's `796.62` GeV; with the partners at the boundary's own masses `alpha_em` fixes `M = 652.07`
GeV (gluino `1518`, stops `1152` and `1338`, bino `289` lightest, `m_A = 206` GeV), where `sin^2 theta_W = 0.231941`
(`+0.31 %`) and `alpha_s = 0.122709` (`+4.08 %`, outside the `1 %` rule) and Eq. (9) reads `116.78` GeV (section 5).
The runs owed are PARTNER-READ-1 (the read on the walk's partner against its word) and SPLIT-SPECTRUM-1 (the engine's
read of section 5).

## 1. What a partner is in the frame, and what gives it its mass

| statement | record |
|---|---|
| A partner of a word is the walk's spin-traced field: the selectron's frame is `K = (1/2)(T + T^dagger)`, `T = tr_spin` of the electron's frame; the photino is `U(l/2)^2` | `LORENTZ2_STAKE.md`, section 1 (the identity `det(zeta - U) = zeta (zeta + 1/zeta - 2 cos omega)`, checked on 20,000 points) |
| On the free walk a partner and its word have the same dispersion mode by mode | the same identity: the free multiplet's determinants agree band by band |
| A mass is what the read takes | `StrongCP.lean` (a Hermitian non-negative form for every read); `CompoundKeep.lean` (the carrier's mass is the read's compounded leak, `K_b = 1 - prod_s (1 - lambda p_s)`) |
| The partners' loop on the beat adds `0.0103790` to the electron's slowing, alike on three axes | `LORENTZ3C_ROUTE_R.md`, `LORENTZ3D_PROGRESS.md` (the partners are in the walk; their masses are not read there) |
| Above the meeting scale `M* = 1.3529e16` GeV the sixteen are one multiplet and the unified coupling does not run, `b = 0` | `GaugeCarryPaid.carry_paid`, `b_zero_paid` (holonomics at every scale, ruled 2026-12-13) |
| The family's coupling squared is a third at the meeting: `y_U = 1/sqrt 3` | `Whole.lean`; THIRD-JOIN-1, T-MET (the top `173.266` GeV) |

So a partner's mass splits from its word's only by what the read takes from the traced field against the word, and
that read is not on the record. The soft terms, by contrast, follow from the carry by algebra (section 2).

## 2. The soft terms where nothing runs (the Lean file)

Smallest piece first. On one trilinear vertex with three legs (the unified `16 16 10` of `y_t = y_b = y_tau`), in
Martin's convention (the MSSM equations of `SPECTRUM1_STAKE.md`, E2, are this form):

1. The gaugino runs as `2 b g^2 M`. With `b = 0` it does not run (`gaugino_holds`).
2. Holonomics at every scale holds the family's third on `[M*, cell]` as it holds the force's half, so the Yukawa does
   not run: on each leg the one-loop anomalous dimension is zero, `S_p = 4 g^2 C_p` (`NoRun`).
3. The trilinear runs as `(sum S_p) A + 4 (sum g^2 C_p) M = 4 (sum g^2 C_p)(A + M)`. It does not run exactly when
   `A = -M` (`finite_trilinear`).
4. A leg's scalar mass runs as `S_p (sigma + A^2) - 8 g^2 C_p M^2`, `sigma` the sum over the three legs. With `A = -M`
   it is `4 g^2 C_p (sigma - M^2)`: it does not run exactly when `sigma = M^2` (`sum_rule`).
5. So the boundary at `M*` is `A = -M`, `sigma = M^2`, and every soft term holds on the interval (`finite_boundary`).
   The sum rule fixes the sum only: every split `m_16^2 = s M^2`, `m_10^2 = (1 - 2 s) M^2` meets it (`split_free`).

## 3. The stop mixing at the partner scale (the arithmetic)

From `M*` with `g_a^2 = 1/2`, `y = 1/sqrt 3` and the boundary of section 2, one loop of the MSSM down to `Q = 808.31`
GeV (HIGGS-1's joint root, tan beta `49.29`); the unit `M` is fixed by `sqrt(m_Q3 m_U3) = Q`, so the stops sit at
HIGGS-1's `m_S`; `mu` from tree-level symmetry breaking, `mu > 0`; `x = |A_t - mu cot beta| / sqrt(m_S^2 + m_t^2)`,
`m_t = 164.197` GeV (Eq. 8). Eq. (9) is HIGGS-1's (its control reproduces `109.8255` and `124.3610` GeV).

| `s = m_16^2 / M^2` | `M` (GeV) | `M_3(Q)` | `A_t(Q)` | `mu` | `x` | `m_h` (GeV) |
|---|---|---|---|---|---|---|
| `0` | `437.17` | `1037.07` | `-874.66` | `517.60` | `1.073148` | `115.0781` |
| `1/3` (each leg a third) | `417.27` | `989.85` | `-834.83` | `599.81` | `1.026889` | `114.6866` |
| `1/2` | `408.28` | `968.54` | `-816.86` | `632.33` | `1.005902` | `114.5117` |

The mixing does not depend on the split: `x` moves by `0.067` across all of it, because below `M*` the gluino drives
`A_t` to `-0.84 M_3` whatever the boundary's scalars. Measured `125.25` asks `x` near `2` at `808` GeV (HIGGS-1 prints
`122.83` GeV at `x = 2`); the carry gives half that.

**Printed beside** (`partner_scale_reach.mjs`, at `s = 1/3`, tan beta, `M_t` and `alpha_s` held at HIGGS-1's cell):

| stop scale (GeV) | `x` | `m_h` (GeV) | `m_A` tree (GeV) | `M_3(Q)` (GeV) |
|---|---|---|---|---|
| `808.31` | `1.0269` | `114.69` | `118.51` | `989.85` |
| `1500` | `1.0497` | `117.49` | `254.50` | `1841.59` |
| `3000` | `1.0638` | `118.83` | `514.46` | `3693.98` |
| `8000` | `1.0791` | `117.59` | `1309.68` | `9892.54` |

Eq. (9) on this boundary peaks at `118.83` GeV near a `3` TeV stop scale and does not reach `122.25` anywhere (above
`1.5` TeV it is outside the sources' range). At `808` GeV the boundary puts the gluino at `990` GeV and the CP-odd
Higgs at `119` GeV, against the colliders' gluino `> 2.30` TeV (SPECTRUM-1's cut) and the heavy-Higgs searches at
tan beta `49` (campaign 73).

## 4. The partner scale

| asked | value | the frame |
|---|---|---|
| the couplings with `8 pi`, `alpha_em` measured (HALF-1) | `796.62` GeV | the scale the soft terms leave open; measured through `alpha_em` |
| HIGGS-1's joint root | `808.31` GeV | the same, with the top on the boundary |
| ONE-CONTENT-1's window | `833` to `2764` GeV | |
| HALF-1's three lines inside `1 %` with no coupling measured | `833` to `1017` GeV on its grid; `796.62` meets W and S | the band a walk-given scale must land in |

The walk gives no number for this row. The soft terms make the whole spectrum one scale `M` times derived numbers
(section 3's table: gluino `2.37 M`, stops `1.94 M`, `mu` `1.4 M` at the thirds); `M` itself is `alpha_em`'s.

## 5. The scale `alpha_em` fixes with the partners at their own masses

HALF-1's `796.62` GeV is one common scale. With the boundary's shape the couplings feel each partner at its own mass.
Arithmetic (`partner_scale/partner_split.mjs`, `2214ee32`, committed before it ran; output `partner_scale/SPLIT.txt`):
the record's species thresholds (`TRIPLET1_STAKE.md`, line 27: each species `delta_i = (1/2 pi) Db_{i,s} ln(m_s / m_S)`,
gluino at `M_3(Q)`, wino at `|M_2(Q)|`, higgsino at `|mu|`, heavy Higgs at `m_A`, sfermions at their soft masses)
taken at one loop relative to HALF-1's common point (`half1_runs/READ.txt`, line M: `m_S = 796.62127` GeV,
`sin^2 theta_W = 0.2319615`, `alpha_s = 0.1173922`); `alpha_em` held measured fixes `sum_s (Db_2 + (5/3) Db_1) ln(m_s /
m_S) = 0`, solved for `M` with a full run of the boundary at each step; physical stops and stau from their mass
matrices; tan beta, `M_t`, `alpha_s(M_Z)` for Eq. (9) at HIGGS-1's cell.

| | `s = 1/3` (each leg a third) | `s = 1/2` |
|---|---|---|
| `M` that `alpha_em` fixes | **`652.07` GeV** | `618.71` GeV |
| stop scale `Q = sqrt(m_Q3 m_U3)` | `1237.2` | `1202.4` |
| gluino `M_3(Q)` | `1517.75` | `1441.91` |
| stops (physical) | `1151.63`, `1338.01` | `1119.85`, `1300.73` |
| lightest partner | bino `289.19` (stau `330.27`) | bino `274.25` (stau `393.77`) |
| CP-odd Higgs `m_A` (tree) | `205.58` | `193.54` |
| first-family squark (soft) | `1414.43` | `1367.37` |
| `X_t / M_SUSY` | `1.0409` | `1.0175` |
| Eq. (9) `m_h`, stop scale inside its `1.5` TeV range | `116.78` GeV | `116.50` GeV |
| `sin^2 theta_W(M_Z)` | `0.231941` (`+0.31 %`) | `0.232052` (`+0.36 %`) |
| `alpha_s(M_Z)` | `0.122709` (`+4.08 %`) | `0.122314` (`+3.74 %`) |

At `s = 0` the stau and the CP-odd Higgs are tachyonic and no `M` solves. **The statement that fails, with its number:
with the partners split as the boundary splits them, `alpha_s` comes out `4.08 %` above the measured `0.1179`, outside
the `1 %` rule; the heavy gluino (`2.33 M`) against light electroweak partners carries it.** `sin^2 theta_W` stays inside.
Beside it, finite SU(5) (Heinemeyer, Mondragon and Zoupanos, arXiv:1201.5171) gives `121` to `126` GeV with coloured
partners above `1.5` TeV. The engine's two-loop read of this table is SPLIT-SPECTRUM-1 (`SPLIT1_SPECTRUM_STAKE.md`,
draft, committed alone at `0c5e0710`, prereg audit ADMITTED at `3574fbd8`; forecast W-MET, S-MISS, H-BELOW, C-FAIL).

## 6. Against the limits the record holds

| limit, as the record holds it | source on the record | common `808` GeV (section 3) | split, `M = 652` GeV (section 5) |
|---|---|---|---|
| gluino `>= 2300` GeV | SPECTRUM-1 E8 and S6 (`SPECTRUM1_STAKE.md`; ATLAS arXiv:2010.14293), the coloured cut `3440` of `3851` pass (campaign 66) | `990`: fails | `1518`: fails |
| first and second family squarks `>= 1850` GeV | the same (ATLAS arXiv:2010.14293) | not printed in section 3 | `1414` (soft): fails |
| lightest stop `>= 1250` GeV | the same (ATLAS arXiv:2004.14060) | `808` (soft scale): fails | `1152`: fails |
| heavy-Higgs searches at tan beta 45 to 55 | none: campaign 73 lists them as not yet computed (`CAMPAIGNS.md`, 73) | `m_A = 119` GeV, no limit on the record | `206` GeV, no limit on the record |
| rare-B limits | none: campaign 73, the same line | | |

Both spectra fail the coloured cut on every one of its three parts. The record holds no heavy-Higgs or rare-B limit
to set `m_A` beside; that comparison is campaign 73's.

## The ledger

| premise | kind | record |
|---|---|---|
| `b = 0` on `[M*, cell]` | theorem | `GaugeCarryPaid.b_zero_paid` (`unify/gauge-carry-paid`) |
| holonomics at every scale | ruled principle, 2026-12-13 | `FORCE_WHOLE.md`; `EndToEnd.Ruled.act_fills` |
| the Yukawa holds on `[M*, cell]` (`NoRun`) and the soft terms hold there | **ruled principle**, 2026-12-14 | ruling 1 below, given by the research lead: "Dont hold, rule and proceed, split spectrum is owed" |
| `y_U = 1/sqrt 3` at `M*` | theorem and read | `Whole.lean`; THIRD-JOIN-1 T-MET |
| `M* = 1.3529e16` GeV | derived from measured `v_u = 174.10` GeV and `m1 = 2.2404` meV | `TABLE_ROWS1_NOTE.md`, section 1 |
| tan beta `49.29`, `M_t = 171.70` GeV, `alpha_s(M_Z) = 0.11746` at the cell | read | HIGGS-1, `higgs1_runs/READ_raw_1.txt` |
| one-loop MSSM equations | definitions (Martin, hep-ph/9709356) | `SPECTRUM1_STAKE.md`, E2, gated by SPECTRUM-1's plants |
| Eq. (9) | definition (Carena, Espinosa, Quiros, Wagner 1995) | HIGGS-1's instrument |
| `alpha_em(M_Z)` | measured | fixes `M`: `796.62` GeV at one common scale, `652.07` GeV with the partners split (section 5) |
| the species thresholds | method on the record | `TRIPLET1_STAKE.md`, line 27 |
| the coloured cut | limits on the record | SPECTRUM-1 E8 (ATLAS arXiv:2010.14293, 2004.14060; CMS arXiv:1908.04722) |
| `125.25` GeV, `M_Z` | measured | the comparison |

**The two rulings asked, each one sentence with the number it gives.** Ruling 1 is given (the research lead, 2026-12-14, verbatim: "Dont hold, rule and proceed, split spectrum is owed"); ruling 2 is not given.

1. Holonomics at every scale holds the family's coupling and the partners' soft terms on `[M*, cell]` unchanged, as
   `GaugeCarryPaid` holds the force's: it gives the stop mixing `X_t / M_SUSY = 1.027` at `808` GeV (`1.041` with the
   partners split at `M = 652` GeV), and Eq. (9) `114.69` GeV (`116.78` split).
2. A partner's mass is its word's mass times the square root of the read's ratio `R` (PARTNER-READ-1): it gives the
   stop scale `sqrt(R) 162.57` GeV, which lands in HALF-1's all-three band (`833` to `1017` GeV) for `R` from `26.2`
   to `39.1`.

## Prior art and convergent findings

`PRIOR_ART.md` on main read line by line: C23 (two-loop supersymmetric running), the SPECTRUM-1 row (third-family
Yukawa unification, Hall-Rattazzi-Sarid, Elor-Hall-Pinner-Ruderman) and the LORENTZ2 row are the nearest; no row holds
soft terms fixed by a condition above the unification scale, the sum rule, or the stop mixing such a boundary gives.
Searched with generic terms: soft supersymmetry breaking in finite unified theories, the trilinear equal to minus the
gaugino mass, the soft scalar mass sum rule, the light Higgs in finite SU(5), the infrared quasi-fixed point of the
top trilinear. Opened (arXiv abstract pages):

| result here | match | what they showed | relation |
|---|---|---|---|
| `A = -M` and `m^2 = M^2/3` on each leg at the unification scale (`finite_trilinear`, `sum_rule`, `s = 1/3`) | Kazakov, Kalmykov, Kondrashuk and Gladyshev, "Softly Broken Finite Supersymmetric Grand Unified Theory", hep-ph/9511419, Nucl. Phys. B 471, 389 (1996) | finiteness of the soft terms in a finite SU(5) gives `A_t = A_b = A_tau = -m_1/2`, `B = -m_1/2`, `m_0^2 = m_1/2^2 / 3` | **Convergent finding**, the same boundary: a hit, credited by name |
| the sum rule `sigma = M^2` (`sum_rule`, `split_free`) | Kobayashi, Kubo, Mondragon and Zoupanos, "Constraints on Finite Soft Supersymmetry-Breaking Terms", hep-ph/9707425, Nucl. Phys. B 511, 45 (1998); Kobayashi, Kubo and Zoupanos, "Further all-loop results in softly-broken supersymmetric gauge theories", hep-ph/9802267, Phys. Lett. B 427, 291 (1998) | the two-loop sum rule relaxing universality in finite gauge-Yukawa theories; its all-loop proof, which makes the soft sector all-loop finite | **Convergent finding**, credited |
| one-loop finiteness of the soft terms | Jack and Jones, "Soft supersymmetry breaking and finiteness", hep-ph/9405233, Phys. Lett. B 333, 372 (1994) | conditions for one-loop finiteness of the soft terms give two-loop finiteness | **Convergent finding** (the programme's start), credited |
| the light Higgs and the spectrum on a finite boundary | Heinemeyer, Mondragon and Zoupanos, "Finite Unified Theories and the Higgs boson", arXiv:1201.5171 (2012); Heinemeyer, Mondragon, Patellis, Tracas and Zoupanos, arXiv:1802.04666 (2018); Heinemeyer, Mondragon and Zoupanos, arXiv:0712.3630, JHEP 0807, 135 (2008) | finite SU(5) predicts `M_h ~ 121` to `126` GeV with coloured partners above `1.5` TeV (above `2.7` TeV in 2018) | **Close relative**: their `125` comes with multi-TeV coloured partners and a full Higgs calculation; ours at an `808` GeV stop scale in Eq. (9) is `114.7`, the same tension that sends their coloured partners above `1.5` TeV |
| `A_t(Q) = -0.84 M_3` whatever the boundary's scalars | Abel and Allanach, hep-ph/9707436 (`A_t = -0.59 m_gluino` at the quasi-fixed point); Yeghiyan, hep-ph/9807411; Jurcisin and Kazakov, hep-ph/9902290 | the top trilinear is attracted to a value set by the gluino | **Close relative**; search excerpts only, not opened |

**What the searches leave as ours:** the boundary reached from holonomics at every scale on the frame's own meeting
scale and unified couplings. The boundary itself converges with Kazakov and coauthors.

### Proposed `PRIOR_ART.md` rows (not entered)

| C | ours | theirs | relation |
|---|---|---|---|
| next free | `A = -M`, `m^2 = M^2/3` at the meeting scale from the soft terms held where nothing runs (`PartnerScale.lean`) | Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419, NPB 471, 389 (1996) | CONVERGENT FINDING |
| next free + 1 | the sum rule `sigma = M^2` (`sum_rule`, `split_free`) | Jack and Jones, hep-ph/9405233; Kobayashi, Kubo, Mondragon and Zoupanos, hep-ph/9707425; Kobayashi, Kubo and Zoupanos, hep-ph/9802267 | CONVERGENT FINDING |
| next free + 2 | the light Higgs on that boundary at the frame's partner scale, `114.69` GeV in Eq. (9) | Heinemeyer, Mondragon and Zoupanos, arXiv:0712.3630, 1201.5171; with Patellis and Tracas, 1802.04666 | CLOSE RELATIVE |

## Proposed row text (the research lead's to rule)

- **gauge couplings** (frame column): partly: 1 measured, two derived; `1 / alpha_U = 8 pi` derived at the cell and
  carried without running to the meeting scale `1.353e16` GeV (`GaugeCarryPaid.lean`); the partners' soft terms held
  there at `A = -M` and `m_1^2 + m_2^2 + m_3^2 = M^2` (`PartnerScale.lean`), so the spectrum is one scale times derived
  numbers; the measured `alpha_em` fixes that scale, `796.62` GeV at one common scale, where HALF-1 reads
  `sin^2 theta_W = 0.2320` and `alpha_s = 0.1174`, both inside `1 %`; with the partners at the boundary's own masses
  it is `652.07` GeV and `alpha_s` reads `+4.08 %` (arithmetic; the engine's read SPLIT-SPECTRUM-1 owed); the partner
  scale from the walk owed (PARTNER-READ-1, 88, 136).
- **other fermion masses, quark mixing, Higgs** (frame column): partly: the Higgs bracketed, `118.9` to `135.8` GeV
  over the partner window by hand, and `109.8` to `124.4` GeV across the stop mixing at the frame's partner scale on
  the engine (HIGGS-1); the stop mixing derived from the soft terms held above the meeting scale, `X_t / M_SUSY =
  1.03`, which gives `114.7` GeV in Eq. (9) at `808` GeV; the partner scale from the walk owed (PARTNER-READ-1,
  campaign 88); the light families and the mixing owed as derivations (campaigns 88, 131, 135).

Concern, once: with the stop mixing derived, Eq. (9) reads `114.69` GeV at the frame's partner scale, `10.56` GeV under
the measured value and outside the bar the row reads; whether the row stays partly is the research lead's ruling.

## Proposed `CAMPAIGNS.md` lines

- **88.** The stop mixing derived (2026-12-14, `lean/CIRISHolon/PartnerScale.lean`, `conformance/unify/PARTNER_SCALE_NOTE.md`,
  branch `unify/partner-scale`): with nothing running above the meeting scale the soft terms sit at `A = -M` and the
  sum rule (`finite_boundary`), a convergent finding with Kazakov, Kalmykov, Kondrashuk and Gladyshev; run to `808.31`
  GeV it gives `x = 1.027` (`1.006` to `1.073` over every split), and Eq. (9) reads `m_h = 114.69` GeV against
  `125.25`. Owed: the partner scale from the walk, PARTNER-READ-1 (`PARTNER_READ1_STAKE.md`, draft); the full spectrum
  on the boundary against the gluino and heavy-Higgs limits (73).
- **136.** The gauge-couplings row: the soft terms held above `M*` make the partner spectrum one scale `M` times
  derived numbers; `M` is fixed by the measured `alpha_em`: `796.62` GeV at one common scale (HALF-1), `652.07` GeV
  with the partners split, where `alpha_s` reads `0.1227` (`+4.08 %`) and the spectrum fails the record's coloured cut
  (gluino `1518` against `2300` GeV); SPLIT-SPECTRUM-1 (`SPLIT1_SPECTRUM_STAKE.md`, draft) is the engine's read. The walk gives no partner a mass
  apart from its word's on the record (LORENTZ2's identity); PARTNER-READ-1 reads whether the read does. Ruling asked:
  holonomics at every scale holds the family's coupling and the soft terms on `[M*, cell]`.
