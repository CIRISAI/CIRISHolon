# SOURCES-1: inputs and limits opened at their primary sources

Read on 2026-12-02 by a Sonnet research agent, each from the paper, the collaboration's table or
the official listing named in the row, in full unless marked. Campaigns 62, 64 and 65.

## Proton decay (campaign 62)

| quantity | value | CL | source |
|---|---|---|---|
| Super-Kamiokande, `p -> e+ pi0` | `> 2.4e34` yr, 450 kton yr | 90 % | arXiv:2010.16098 (PRD 102, 112011), abstract and conclusion |
| Super-Kamiokande, `p -> mu+ pi0` | `> 1.6e34` yr | 90 % | the same |
| Super-Kamiokande, `p -> nu-bar K+` | `> 5.9e33` yr, 260 kton yr | 90 % | arXiv:1408.1195 (PRD 90, 072005), abstract and Sec. V |
| PDG 2026, the three modes | `2.4e34`, `1.6e34`, `5.9e33` yr | 90 % | `pdg.lbl.gov/2026/tables/rpp2026-sum-baryons.pdf` |
| Hyper-Kamiokande reach, `e+ pi0` | `7.8e34` yr (limit), `6.3e34` yr (3 sigma), 1.9 Mton yr | 90 % | arXiv:1805.04163, Table XLVIII |
| Hyper-Kamiokande reach, `nu-bar K+` | `3.2e34` yr (limit), `2.0e34` yr (3 sigma) | 90 % | the same |

The `e+ pi0` limit in force is `2.4e34` yr. The figure `3.4e34` yr is Super-Kamiokande's limit on
`p -> e+ e+ e-` (PRD 101, 052011), a different channel. A Super-Kamiokande talk of 2025-08-28
(Lepton Photon, slide 19) lists `8.2e33` yr for `nu-bar K+` beside the citation of the paper that
gives `5.9e33`; the paper and PDG 2026 are followed here.

## Inputs (campaign 64)

CODATA 2022 (`physics.nist.gov/cuu/Constants/Table/allascii.txt`):

| quantity | value |
|---|---|
| `G` | `6.67430e-11 ± 0.00015e-11` m^3 kg^-1 s^-2 |
| Planck mass | `1.220890e19 ± 0.000014e19` GeV |
| Planck length | `1.616255e-35 ± 0.000018e-35` m |
| Planck time | `5.391247e-44 ± 0.000060e-44` s |
| `1/alpha` | `137.035999177 ± 0.000000021` |
| electron, proton mass | `0.51099895069` MeV, `938.27208943` MeV |
| tau mass | `1776.86 ± 0.12` MeV |
| `G_F` | `1.1663787e-5 ± 0.0000006e-5` GeV^-2, so `v = 246.2197` GeV |

PDG 2026 (`pdg.lbl.gov/2026/`): top mass `172.60 ± 0.27` GeV (direct), `172.1 ± 0.6` GeV (pole, from
cross-sections); `m_b(m_b) = 4.186 ± 0.006` GeV; `alpha_s(M_Z) = 0.1180 ± 0.0009`;
`sin^2 theta_W = 0.23122 ± 0.00006` (MS-bar at `M_Z`); `M_Z = 91.1879 ± 0.0020` GeV; tau mass
`1776.93 ± 0.09` MeV.

NuFIT, normal ordering, with the Super-Kamiokande atmospheric data, best fit and 1 sigma:

| quantity | NuFIT 6.0 (arXiv:2410.05380 v2, Table 1) | NuFIT 6.1 (November 2025, `nu-fit.org` table) |
|---|---|---|
| `Dm^2_21` (1e-5 eV^2) | `7.49 ± 0.19` | `7.537 +0.094/-0.10` |
| `Dm^2_31` (1e-3 eV^2) | `2.513 +0.021/-0.019` | `2.511 +0.021/-0.020` |
| `sin^2 theta_12` | `0.308 +0.012/-0.011` | `0.3088 ± 0.0067` |
| `sin^2 theta_23` | `0.470 +0.017/-0.013` | `0.470 +0.017/-0.014` |
| `sin^2 theta_13` | `0.02215 +0.00056/-0.00058` | `0.02248 +0.00055/-0.00059` |
| `delta_CP` (deg) | `212 +26/-41` | `212 +26/-36` |
| inverted, `Dm^2_32` (1e-3 eV^2) | `-2.484 ± 0.020` | `-2.483 ± 0.020` |

The record's splittings are NuFIT 6.0's. NuFIT 6.1 moves `Dm^2_21` to `7.537e-5` and `Dm^2_31` to
`2.511e-3`.

Planck 2018 (arXiv:1807.06209, Table 2, TT,TE,EE+lowE+lensing, 68 %): `H0 = 67.36 ± 0.54`,
`Omega_Lambda = 0.6847 ± 0.0073`, `Omega_m = 0.3153 ± 0.0073`, `Omega_b h^2 = 0.02237 ± 0.00015`. The
sum of neutrino masses is below `0.12` eV at 95 % with BAO (eq. 63b).

The bound `64.2` meV is DESI DR2 BAO with the CMB (CamSpec), `Lambda`CDM plus the mass sum, 95 %
(arXiv:2503.14738, Table VII); the other likelihoods there give `77.4` and `69.1` meV. The later
paper arXiv:2607.27410 (Table III) gives `59.2` meV for DESI with the CMB and `65.4` meV with
DES-Dovekie added.

## Dark energy (campaign 65)

Preference for a changing dark energy over `w = -1`, from the change in `chi^2`:

| data | DESI DR2 Results II, arXiv:2503.14738 | DESI DR2 Results IV, arXiv:2607.27410 |
|---|---|---|
| DESI alone | `1.7` sigma | `1.9` sigma |
| with the CMB | `3.1` sigma | `2.7` sigma |
| with the CMB and Pantheon+ | `2.8` sigma | `3.0` sigma |
| with the CMB and Union3 (3.1 in IV) | `3.8` sigma | `3.5` sigma |
| with the CMB and DESY5 (DES-Dovekie in IV) | `4.2` sigma | `3.2` sigma |

Results IV adds the Lyman-alpha forest's shape and gives, with the CMB, `w0 = -0.54 +0.19/-0.21` and
`wa = -1.39 +0.61/-0.50`.

## What moves in the record

- The proton limit stays `2.4e34` yr; nothing is re-read.
- The lightest neutrino and the mass sum are to be recomputed on NuFIT 6.1's splittings
  (campaign 64).
- The frame's sum, `60.6` to `62.1` meV, sits above the `59.2` meV bound of arXiv:2607.27410 for
  DESI with the CMB and below its `65.4` meV with DES-Dovekie added, and below the `64.2` meV the
  record uses. Which bound the prediction is read against is campaign 58.
