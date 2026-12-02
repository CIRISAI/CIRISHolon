# SOURCES-2: the Lorentz bound, the suppression, the tau coupling, double-beta decay, and credits

Read on 2026-12-02 by a Sonnet research agent from the arXiv PDFs named, in full unless marked.
Campaigns 69, 87, 89, 97, and the credits of 90 and 94.

## The Lorentz bound, by coefficient (campaign 69)

The walk's `c_e - c_gamma = -1.99e-2` is an isotropic difference of limiting speeds. In the
Standard-Model Extension it is the combination `kappa-tilde_tr - (4/3) c_00^e` (Hohensee et al.,
arXiv:0809.3442, Sec. III; Altschul, arXiv:2104.04587, Eq. 3; Kostelecky and Russell's Data Tables,
arXiv:0801.0287 v19, Table D20). The walk's sign is the negative side: the electron slower than
light, the side bounded by photon decay.

| bound on `kappa-tilde_tr - (4/3) c_00^e` | method | source |
|---|---|---|
| `-5.8e-12 <= ... <= 1.2e-11` | Tevatron photon stability; LEP, no vacuum Cherenkov | arXiv:0809.3442, Eq. 19 |
| magnitude below `5e-15` | LEP synchrotron losses | Altschul, arXiv:0905.4346 |
| above `-9e-16` | HESS TeV photons | Klinkhamer and Schreck, arXiv:0809.3217, Eq. B3b |
| above `-6e-21` | photon decay in Auger air showers | Duenkel, Niechciol, Risse, arXiv:2106.01012, Eq. 8 |
| below `6e-20` (positive side) | a cosmic-ray event, no vacuum Cherenkov | arXiv:0809.3217, Eq. B3a |
| `kappa-tilde_tr < 3e-20` (positive side) | Auger air showers | arXiv:2303.05849 |

The bounds that apply to the walk's sign: `5.8e-12` and `5e-15` in the laboratory, `6e-21` from air
showers. The record's `1.2e-11` and `3e-20` are both positive-side figures.

## The suppression with supersymmetry (campaign 87)

Groot Nibbelink and Pospelov (hep-ph/0404271, Sec. II): with exact supersymmetry and the gauge
invariance of the minimal model, every Lorentz-violating operator has dimension five or higher. With
supersymmetry softly broken the paper says only that forbidden operators "will be suppressed by some
power of msoft/M". It gives no formula for a speed difference and no `(m_soft/M)^2`. Collins, Perez,
Sudarsky, Urrutia and Vucetich (gr-qc/0403053, Eq. A.2): without such protection a cutoff leaves a
speed difference of `0.1 %` to `10 %`, independent of the cutoff.

## The tau coupling at the unification scale (campaign 89)

On one convention, `m_tau = y_tau v cos(beta)` with `v = 174.104` GeV, DR-bar, at `2e16` GeV:

| source | `y_tau` |
|---|---|
| Antusch and Maurer (arXiv:1306.6879, data archive), thresholds off, tan beta `48.75`, `50`, `55` | `0.490`, `0.516`, `0.653` |
| the same, at the point where top, bottom and tau meet, tan beta `48.75` to `50`, partners at 1 to 10 TeV | `0.56` to `0.60` |
| Blazek, Dermisek and Raby (hep-ph/0201081, Table 1), tan beta 50 to 52 | `0.63` to `0.80` |
| the engine (`SPECTRUM1_RESULTS.md`), tan beta `48.9` | `0.5673` |

The engine's value is inside the published range for third-family unification, and `15 %` above the
thresholds-off value at its tan beta. Xing, Zhang and Zhou (arXiv:0712.1419, Table VI) give a running
tau mass of `773.44` MeV at tan beta 50, which is `0.22` on this convention against their own `0.50` at
`M_Z`; no other calculation opened shows that fall, and the paper does not say which step makes it.
The figure `2.5e-5` is the reader's rate the Standard Model's coupling gives, not a coupling.

## Double-beta decay (campaign 97)

`m_bb = |sum U_ei^2 m_i|` (Dolinski, Poon, Rodejohann, arXiv:1902.04097, Eq. 3). At a lightest mass of
`2.2404` meV, normal ordering, NuFIT 6.0 with the atmospheric data (`sin^2 theta_12 = 0.308`,
`sin^2 theta_13 = 0.02215`): `0.065` to `5.32` meV, the agent's own arithmetic; the record's `0.0618`
to `5.3066` used angles typed from memory.

| experiment | stated reach in `m_bb` | source |
|---|---|---|
| LEGEND-1000 | `9` to `21` meV (discovery), `8.5` to `19.4` meV (exclusion) | arXiv:2107.11462 |
| nEXO | `4.7` to `20.3` meV (exclusion, across matrix elements) | arXiv:2106.16243 |
| CUPID | `10` to `17` meV at baseline; `4.4` to `7.3` meV for a larger build | arXiv:1907.09376 |

The band's top, `5.3` meV, is under every baseline reach and inside the most favourable
matrix-element end of nEXO (`4.7`) and of the larger CUPID (`4.4`).

## Credits

- **The five-bit word.** Baez and Huerta (arXiv:0904.1556): one generation with its antiparticles is
  32 states, each a five-bit code answering isospin up, isospin down, red, green, blue; the
  antiparticle is the bit-flip. Wilczek and Zee (Phys. Rev. D 25, 553; a scanned copy read in part):
  spinors of SO(10) as strings of five signs. The frame's word is theirs: a CONVERGENT FINDING.
- **Thirds and three orderings.** Harari (SLAC-PUB-2310): two rishons of charge `1/3` and `0`; the
  three orderings of a mixed triple are the three colours. Shupe (summary only). Bilson-Thompson
  (hep-ph/0503213): the same count from braided ribbons. CONVERGENT FINDING on the count.
- **Thirds from the sameness of the three axes.** Six searches found no prior statement that charge
  in thirds follows from the isotropy of a walk on three axes. Nearest: D'Ariano and Perinotti
  (arXiv:1306.1934), isotropic walks are Weyl walks, with no charge content.
- **The horizon's energy.** Padmanabhan (arXiv:1206.4916, Eqs. 1 to 3): `|E| = (1/2) N_sur k_B T`
  with `E` the Komar energy, which is `E = 2 T S`. Jacobson (gr-qc/9504004) and Cai and Kim
  (hep-th/0501055, Eq. 1.2): `-dE = T dS` at the horizon. The record's `E = T S` is the frame's own
  identity; the factor of two against Padmanabhan's is the Komar energy's.
