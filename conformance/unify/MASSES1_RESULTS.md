# MASSES1_RESULTS: the particle masses from the measured unification point

Stake: `MASSES1_STAKE.md` (commit `8cff358d`), unchanged. Instrument: `engine/crates/holon-unify/src/masses.rs`; tests and the printed run: `tests/masses.rs`, `MASSES1_RUN.txt` (7 tests pass; `cargo test --release -p holon-unify --test masses -- --nocapture`). Zero dependencies. Primary point `m_S = 1 TeV`, `tan beta = 50` (the middle of the staked grid `m_S in {522, 1000, 1724}` GeV by `tan beta in {45, 50, 55}`); bands are the grid envelope widened by 3 % each side. Tree-level thresholds (`Delta_b = 0`). One measured mass per family: `m_tau`, `m_mu`, `m_e`.

## The table

| quantity | predicted | band | PDG / comparator | primary minus PDG | verdict |
|---|---|---|---|---|---|
| `m_t` pole (from `m_tau`, `tan beta` 45 to 55) | 174.79 GeV | [158.0, 189.9] | 172.57 +- 0.29 | +2.2 GeV (+1.3 %) | HIT |
| `m_b(m_b)`, `y_b = y_tau` at `M_U` | 4.867 GeV | [4.52, 5.22] | 4.183 +- 0.004 | +0.684 (+16.4 %) | MISS; THRESHOLD-ALLOWED, `Delta_req = +0.197` |
| `m_s(2 GeV)`, Georgi-Jarlskog | 139.3 MeV | [129.4, 150.1] | 93.5 +- 0.5 | +45.8 (+48.9 %) | MISS; THRESHOLD-ALLOWED, `Delta_req = +0.489` |
| `m_d(2 GeV)`, Georgi-Jarlskog | 5.94 MeV | [5.52, 6.40] | 4.70 +- 0.04 | +1.24 (+26.4 %) | MISS; THRESHOLD-ALLOWED, `Delta_req = +0.264` |
| `m_s / m_d` (threshold-free) | 23.44 | [22.73, 24.14] | 19.89 +- 0.20 | +3.54 (+17.8 %) | MISS |
| `alpha_s(M_Z)`, no measured `alpha_s` | 0.1196 | [0.1136, 0.1256] | 0.1179 +- 0.0009 (FLAG 0.1183 +- 0.0007) | +0.0017 (+1.4 %) | HIT |
| `Lambda^(3)_MSbar` | 351.8 MeV | [268.8, 445.5] | 338 +- 10 (FLAG 2024) | +13.8 MeV | HIT |
| proton mass `= 2.776 Lambda^(3)` | 0.977 GeV | [0.746, 1.237] | 0.9383 | +0.038 GeV (+4.1 %) | HIT |
| light neutrino, seesaw at `M*` in `[1.25e16, 1.85e16]` | 0.667 meV (at `M* = 1.35e16`) | [0.346, 1.050] | 2.2404 (frame, unit Dirac Yukawa) | -1.57 meV | MISS |
| `tan beta` from `m_tau` and `m_t` (mode B) | 48.93 | | reader `[45, 55]` | | inside the reader's range |
| S4c: `(m_s m_d)/(m_mu m_e)` at `M_U` from PDG masses | 0.531 | `1 +- 3 %` | GJ says 1 | | MISS |
| S4d: `|Delta_req(b) - Delta_req(s)|` | 0.293 | `<= 0.10` | | | FAIL |

## What the derivation gives

The unified Yukawa fixed by `m_tau` alone is `y_U = 0.601` at `M_U = 1.494e16` GeV (`tan beta` 50). With `y_t = y_b = y_tau = y_U` at `M_U` the run gives `m_t = 174.8` GeV: the top mass comes out `1.3 %` above the measurement from the tau mass, the reader's `tan beta` and nothing else. It is a steep function of `tan beta`: `163.8` (45), `174.8` (50), `183.9` (55) GeV at 1 TeV, so the band is wide and the HIT is weak. Run backwards (mode B, `m_t = 172.57` as a second third-family input) it reads `tan beta = 48.93`, inside the reader's `[45, 55]`: the top mass and the engine's tau reader (from the matter excess) give the same large `tan beta`. This is the Ananthanarayan-Lazarides-Shafi / Hall-Rattazzi-Sarid result, reached from the engine's own `M_U`, `alpha_U`, `m_S` range and `tan beta`; credited as a convergent finding.

The bottom quark does not close at tree level: `m_b(m_b) = 4.867` GeV, `16 %` above `4.183` (the band `[4.52, 5.22]` is above the PDG interval at every grid point; the lowest, `4.661`, is at `m_S = 1724`, `tan beta = 55`). A threshold `Delta_b = +0.14` to `+0.26` over the grid closes it, inside the `0.6` the staked formula allows. `m_b/m_tau = 1` (Georgi-Glashow, Chanowitz-Ellis-Gaillard) holds at `M_U` with a threshold of the size the supersymmetric spectrum can supply; it is not a tree-level hit. RUNNING1's bottom-up `y_b/y_tau` at the same point is `1.04` (`0.601 / 0.576`, one-loop Yukawa betas); the top-down run here uses the two-loop equations and the 3-loop QCD mass anomalous dimension, and that is where the `16 %` comes from.

Georgi-Jarlskog fails on the strange quark. `m_s = 139` MeV against `93.5` and `m_d = 5.94` against `4.70`. The threshold that fixes `m_b` (`+0.20`) is not the one that fixes `m_s` (`+0.49`) or `m_d` (`+0.26`): the stake's universality test S4d fails (`0.293 > 0.10`) at every grid point (differences `0.25` to `0.31`). The threshold-free ratio is `m_s/m_d = (m_mu/m_e)/9 = 23.44` (`22.97` in the stake was the pole-mass ratio; the lepton ratio runs `2 %` under QED from the pole to `M_Z`, and the stake's "scale-independent to `1e-3`" held for the quark side only; the stake's band contains both numbers and the verdict does not change) against the measured `19.9`: `17.8 %` high. The product relation read from the measured masses is `0.531` at `M_U` against `1`. In the reverse reading, the measured `(m_mu/m_e)/(m_s/m_d) = 10.6` at low energy where the relation says `9`. The second family is where the SO(10) one-10 relations stop; the literature's remedy (a 126, or a different Clebsch for the second family) is not in the engine's content.

## Strong coupling, Lambda and the proton

From `(M_U, alpha_U) = (1.494e16 GeV, 1/25.179)` run down with thresholds, with no measured `alpha_s` anywhere: `alpha_s(M_Z) = 0.1196` (`+1.4 %`; `0.1218` at `m_S = 522`, `0.1178` at 1724). The measured `0.1179(9)` and the lattice `0.1183(7)` are inside the staked band; the value at `m_S = 1.7` TeV (`0.1178`) matches. Through the 3-loop chain with thresholds at `m_b` and `m_c`: `Lambda^(3) = 352` MeV (FLAG `338(10)`), and with the lattice ratio `m_p/Lambda^(3) = 0.9383/0.338 = 2.776` the proton is `0.977` GeV, `4 %` above. The proton mass is `exp(-2 pi / (b_0 alpha_s))` times `M_U` in the chain: `alpha_U` and `M_U` alone fix it to within the `Lambda` sensitivity (`delta ln Lambda ~ 7 delta alpha_s/alpha_s`; the band `[0.746, 1.237]` is that). Credited: the lattice ratio is the FLAG number, and its scale setting uses the measured proton in the lattice's own units, so what the engine adds is the exponent, not the ratio.

## The neutrino

With SO(10)'s Dirac neutrino Yukawa equal to the up-type one at `M_U` (`y_U = 0.601`), the Weinberg-operator running `R_kappa = 0.824` (gauge terms outweigh the top), `v_u = 174 sin beta`, and the heavy neutrino at the epoch, the seesaw gives `0.667` meV at `M* = 1.35e16`, band `[0.35, 1.05]`. FRAME-JOIN-1's `2.2404` meV is outside it. The frame's `2.2404` is `v^2/M*` with Dirac Yukawa `1`; the unified value gives a Dirac Yukawa of `0.60`, and `2.2404` meV at `M* = 1.35e16` needs `1.10` (with `R_kappa`). The unit Dirac Yukawa of the joining relation and the SO(10) top Yukawa differ by a factor `1.8` in Yukawa, `3.4` in mass. Secondary (outside the one-mass rule: it uses measured `m_c`, `m_u`): with a single heavy mass and the up-type hierarchy, `m_3, m_2, m_1 = 0.667, 3.8e-6, 1.5e-11` meV, `m_2/m_3 = 5.7e-6` against the measured `8.94/50.18 = 0.178`: one heavy neutrino with up-type Dirac masses gives a normal ordering by construction and none of the observed splittings; the splittings need two lighter heavy neutrinos the engine has not measured.

## Item 6: the ladder and the ensemble

The holonomy ladder (PT2T, PUNCTURED_TORUS: `D4 -> 2T -> 2O -> 2I` mass spectra as class labels) gives no ratio between generations. The Froggatt-Nielsen ensemble of `coherence-ratchet` is a mixing ensemble (CKM near-aligned at 87 % of the `ln 3` ceiling, PMNS Haar-typical), and that programme's `sm_escalator_map.md` states mass ratios are marginal-native and invisible to the copula ledger. Nothing here uses either.

## Plants and equation checks

| plant | stake | measured |
|---|---|---|
| P-eq (closed forms equal the 19-field contraction) | `1e-12` relative | passes at four couplings; both loop orders, all three Yukawas (the Barger-Berger-Ohmann forms I recalled, and the gauge-Yukawa parts I derived from the Martin-Vaughn bracket, agree with the explicit contraction) |
| P-close (top-down reproduces `1/alpha_1`, `1/alpha_2`) | within `0.3` of `58.97`, `29.58` | `59.022`, `29.589` |
| P-QED/QCD | `m_tau(M_Z)` within `0.3 %` of `1.7462`; `Lambda^(5)` in `[200, 225]` MeV at `alpha_s = 0.1179`; `m_b(M_Z) = 2.86` within 3 % | pass |
| P-Y (Yukawa terms off in the gauge running, 3 TeV) | change of `1/alpha_s(M_Z)` in `[0.086, 0.144]` | `0.126` (RUNNING1: `0.115` on `D`) |
| P-SM (Standard Model alone, `1.35e16` GeV) | `y_t/y_tau`, `y_t/y_b` `>= 10` | `43.9`, `73.4` (and `y_b/y_tau = 0.60`): the three Yukawas span a factor 73 |
| P-lowtb (tan beta 10, 1 TeV) | `y_t/y_tau >= 3` at `M_U` | `7.41` (at tan beta 50: `1.05`) |

## What is approximate here

Tree-level matching (`Delta_b = 0` primary), one common `m_S`, no GUT-scale threshold; the Standard Model stage inherits RUNNING1's top-active convention down to `M_Z`; the Higgs quartic is dropped in `y_t` and `kappa`; `y_t` pole from the 2-loop QCD relation without electroweak terms; light-family Yukawa running omits the Yukawa-fourth two-loop terms (estimated under `0.3 %`); the lepton conversion uses a log-averaged `alpha = 1/133`. The `3 %` budget of the stake covers these, and the misses reported (`16 %`, `49 %`, `26 %`, `18 %`) are far outside it. PDG `m_b`, `m_s`, `m_d` and FLAG `Lambda^(3)` are from search summaries, not the PDF (the stake says so); `m_d`'s quoted `+-0.04` is the secondary source's.

## Credit

Georgi-Glashow and Chanowitz-Ellis-Gaillard (`m_b = m_tau` at `M_U`); Georgi-Jarlskog; Ananthanarayan-Lazarides-Shafi and Hall-Rattazzi-Sarid (t-b-tau unification at large `tan beta`: reached here from the engine's measured `M_U`, `alpha_U`, `tan beta`); Gell-Mann-Ramond-Slansky, Yanagida, Minkowski (seesaw); Martin-Vaughn and Barger-Berger-Ohmann (the equations); the lattice `m_p/Lambda`. Convergent findings: the top mass and `tan beta ~ 49`, `alpha_s(M_Z)` from `alpha_U`, and the proton scale from `alpha_U`.
