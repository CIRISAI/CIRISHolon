# JOIN-RATE-2: the reader's rate at the join by GGS's own integrals at the join's coupling, and the one tan beta it gives

**FROZEN 2026-12-14, after one adversarial review.** Draft `5513e0cb`; review `join_rate2_prefreeze/REVIEW.md`; fifteen
findings applied in one pass ("What the review changed"). No code for this stake exists. Campaign 136, with 130.
Calculation page `JOIN_RATE2_CALCULATION.md`; route 2 as ruled 2026-12-14. Records: `conformance/unify/join_rate2_runs/`.

## Seen when this was written

- JOIN-PRODUCT-1: Eq. (97)'s fitted forms carried to the join's content give `X_B = 7.823`, `y_J = 0.25559`, P-LOW,
  B-ROBUST; fitted on `G` in `[0.01, 0.6]`, read at `G ~ 6`. The top asks `1.588`; one tan beta for `X_B` in
  `[1.1663, 2.0290]` (`ONE_TAN_BETA_NOTE.md`).
- The error's size, `m_D / (pi T)`, was written by the drafter after JOIN-PRODUCT-1's read and ruled by the research
  lead ("about `0.5` with an unknown coefficient").
- Forecast, printed and deciding nothing: P-LOW-DECIDED. No number of this read has been computed.

## 0. The spine and the record, read first

- Step 5 (`StraightLine.lean`, `step5_no_change_no_matter`): the excess goes with the rate of the read; this stake reads
  the rate's coefficient at the join, using step 5.
- THIRD-JOIN-1 amendment 4: `m_c = 1.17630 +- 2.53e-4` at the cell `4 sqrt(ln 2) / 3`, `n' = 3.251362e4`, lane W's kernel
  `488faa8a`; G-MY: the loop carries the reader as `m y^2` only. JOIN-RATE-1: `F_half = 1/2`, `F_coup = 1.53446` (Eq. 97
  at the unified coupling held flat, `1/alpha_U = 25.179`, over `4.83e-3`, GGS's SM rate at `1e13` GeV, `mu = 2 pi T`).
  JOIN-PRODUCT-1's content rulings (frozen `fd1ac524`) are this stake's content.
- This read is closed forms, integrals and an ODE in Rust (`holon-unify`); the kernel's part is `m_c`.

## 1. The object

**GGS's integrals evaluated at the join's coupling, with no fit:** Eq. (44) with the one-loop Dyson-resummed `Sigma^A`
(Eqs. 32, 33; massless loop, Feynman gauge as GGS section 2.2), the HTL `Sigma^H` (Eq. 53), massless external lines;
Eq. (40) without the replacement (41), with `Pi^A` of Eq. (34) and no `Pi^H` (as Eq. 31); the tree vertex, Eq. (80); and
GGS's Eq. (94) estimate of the collinear rate from the LPM equation of Anisimov, Besak and Bödeker (ABB, arXiv:1012.3784)
at the join's masses. Garbrecht, Glowna and Schwaller (GGS, arXiv:1303.5498) evaluate the same integrals at the Standard
Model's couplings. `T = 1` throughout. `G T^2 / 16` is the HTL mass `m_f^2` (Eq. 53); `m_inf^2 = G T^2 / 8` (Eq. 81).

1. **Fermion exchange, `fe_full(G)`** (Eq. 44 with Eqs. 17, 21, 42, 45):

   ```
   fe_full(G) = sum_{s = +-1} s / (32 pi^4) int_0^30 dp w(s p) int_0^40 K dK int dk0 sign(k0 - s p) 4 N.p / D [n_F(k0) + n_B(k0 - s p)]
   ```

   `k0` over `[s p - K - p, s p - |K - p|]` and `[s p + |K - p|, s p + K + p]`, with breakpoints at `k0 = +-K`;
   `w(x) = 6 e^x / (e^x + 1)^2`; `N = 2 (k - Sigma^H) [Sigma^A.(k - Sigma^H)] - Sigma^A [(k - Sigma^H)^2 - (Sigma^A)^2]`,
   `D = [(k - Sigma^H)^2 - (Sigma^A)^2]^2 + 4 [Sigma^A.(k - Sigma^H)]^2`; `N.p = N^0 s p - N_s p c`,
   `c = (2 k0 s p - k^2) / (2 K p)`. The timelike part of `k` is kept, as GGS keep it at the Standard Model's coupling
   (their fit (60) and Eq. 97 add the collinear rate to it); it is printed beside (review 3).
2. **Higgs exchange.** Eq. (40) in the same variables, with `2 Pi^A k^2 / (k^4 + (Pi^A)^2)`, `Pi^A = a_B Pi_B + a_F Pi_F`
   (Eq. 34's two shapes). With (41) the integral is `c_B a_B + c_F a_F`, which GGS print as `7.71e-4` per unit
   `(3/2 g2^2 + 1/2 g1^2)` and `1.32e-3 h_t^2` at `a_F = 3 h_t^2` (SM, Eq. 43). `kappa_phi = gamma_full / gamma_(41)` at
   the `H_d` channel's content (R-PI): `a_B = G_l`, `a_F = 3 y_b^2 + y_tau^2 + G_l` (the gaugino-higgsino loop at
   `2 g^2 C2 = G_l`, fermionic). `kappa_phi` multiplies the `H_d` channel's S term and its Higgs-exchange gauge part only;
   the mirrors' S terms and the triplets' (`hc`) stay at (41) (review 8).
3. **Vertex.** Eq. (80): `-7.72e-4 G_l - 2 x 7.72e-4 g1^2`, per channel, written explicitly (review 7).
4. **Collinear: GGS's Eq. (94) estimate at the join's masses** (R-COLL). The LPM equation (ABB Eqs. 35, 39, A.4 to A.15),
   massless singlet. With `f(b) = h(b) b`, `g = b^2 h`, `z = g' / (b g)`, `t = ln b`: `dz/dt = Q - b^2 z^2`,
   `Q = M_eff^2 + i K(b) / beta`, `beta = k / (2 p (p - k))`, `M_eff^2 = ((k - p) m_l^2 + p m_phi^2) / k` (ABB A.5),
   `K(b) = C2 g2^2 D(m_D b) + y_l^2 g1^2 D(m'_D b)`, `D(x) = (gamma_E + ln(x / 2) + K0(x)) / (2 pi)`, `C2 = 3/4`,
   `y_l^2 = 1/4`. Start at `b_max = 30`, raised in steps of 30 until `b |sqrt Q| >= 10`, on the decaying branch
   `z = -sqrt(Q) / b`, `Re sqrt Q > 0`; RK4 in `t` with step `1e-3` inward to `b = 1e-5`; then
   `int d^2p/(2 pi)^2 Re p.f = Im z / (pi beta)`. Eq. (39): `dGamma_N/d^3k = -(d(r) / ((2 pi)^3 2k)) int dp / (2 pi)
   n_F(p) n_B(k - p) / (k - p) x (k / (2 p^2)) x Im z / (pi beta)`, `p` over `(-30, 0)`, `(0, k)`, `(k, k + 30)`,
   `n_F`, `n_B` continued to negative arguments, Gauss-Legendre on each segment (no node at an end); `k` over
   `[0.02, 25]`. Then `gamma_(1<->2) = 9.9e-4 x Phi / Phi_SM`, `Phi = int dk k^2 (dGamma_N/d^3k) w(k) / n_F(k)`, with
   `Phi_SM` at GGS Table 1 (`1e9` GeV) and GGS's factors 1/2 and 1/4 (Eqs. 93, 94) inside the `9.9e-4`.
   - The join's masses: `m_l^2 = G_l^(c) / 8` with `G_l^(c)` the lepton's `G` of the rate being formed;
     `m_Hd^2 = (3 g2^2 + g1^2) / 8 + (3 y_b^2 + y_tau^2) / 6 + w_m (36/5) g_U^2 / 4` (MSSM gauge and Yukawa parts doubled;
     the 10 of SO(10), `C2 - C2_SM = 18/5`; in `Gamma_3` only); the Debye masses
     `m_D^2 = (4.5 + 4 w_m) g2^2`, `m'_D^2 = (5.5 + (80/9) w_m) g1^2` (MSSM counts; SO(10)'s heavy vector multiplets,
     vector and gaugino, with weight `w_m`, in `Gamma_3` only).
   - The light gauge bosons alone are exchanged softly in the kernel; the heavy vectors' soft exchange is owed to
     route 1 (review 9).
   - Multiplicity: the SM channel and the mirror, `2`, as JOIN-PRODUCT-1's collinear term.

**The rates, per JOIN-PRODUCT-1's content.** For one channel at `(G_l^e, G_R^e, S, kappa)`:
`kappa 1.32e-3 S + kappa 7.71e-4 G_l + fe_full(G_l^e) + fe_full(G_R^e) - 7.72e-4 G_l - 1.544e-3 g1^2 + gamma_(1<->2)`,
with `G_l`, `g1^2` the light gauge values. `Gamma_0`: SM, `S = y^2`, `G^e` the gauge values, `kappa_phi` at
`a_F = 3 y^2`, collinear at the SM masses (`lambda = 0`). `Gamma_y`: `G_l^e = G_l + y^2`, `G_R^e = G_R + 2 y^2`.
`Gamma_2`: the `H_d` channel at `G_l' = 2 (G_l + y^2)`, `G_R' = 2 (G_R + 2 y^2)`, `S = 4 y^2 / 3`, `kappa_phi` of R-PI,
plus the mirror (`2 x 1.32e-3 S`, `7.71e-4 G_l`, `2 fe_full(G_l')`, its vertex, its collinear). `Gamma_3`: `Gamma_2` with
the heavy terms in `G_l'`, `G_R'` and the masses, and `hc` at (41). R-CHI as frozen (factor `1`).
`m(y) = F_half Gamma_3(y) / 4.83e-3`; the closure `m(y) y^2 = m_c y_H^2` on `[0.05, 1.5]`; `X_B = m(y_J) / (F_half F_coup)`.

## 2. The error, ruled

`e = m_D / (pi T)` with `m_D^2 = (4.5 + 4 w_m) g_U^2 T^2`, the ruled size of the next order (calculation page; ruled
2026-12-14), its coefficient unknown. Printed beside, deciding nothing: line P under `e' = m_D / T` and under GGS's rule
`e_G = 0.20 G_l^(3) / 0.3`.

## 3. The line

**Line P, decided under JOIN-PRODUCT-1's rulings with the ruled error.** The closure and MASSES-1's rule at the three
multipliers `(1 - e) m`, `m`, `(1 + e) m`. Each multiplier reads LOW (the root below `0.05`, or `y_J < y_u(40)`, or
`1.03 m_t < 172.28`), HIGH (a multiplier `<= 0`, the root above `1.5`, `y_J > y_u(57)`, or `0.97 m_t > 172.86`), or MET.
A larger multiplier gives a smaller `y_J` (G-CM) and a lower top (G-MT, G-MONO). Tested in order:

| branch | condition | what it states |
|---|---|---|
| P-NOT-READ | a gate red, or an `Err` from `predict` | no read |
| P-LOW-DECIDED | `(1 - e) m` reads LOW | with the ruled error the top at the join's tan beta reads low: one tan beta does not serve both under these rulings |
| P-HIGH-DECIDED | `(1 + e) m` reads HIGH | it reads high |
| P-MET-DECIDED | all three read MET | one tan beta serves the join and the top, with the ruled error |
| P-NOT-DECIDED | otherwise (including `e >= 1`) | the error spans an edge; route 1, JOIN-LATTICE-1, decides |

Exactly one fires: by monotonicity, `(1 - e) m` LOW makes all three LOW and `(1 + e) m` HIGH makes all three HIGH; the
order and the last row's complement do the rest.

**Printed beside, deciding nothing:** `fe_full` against fit (60) at each `G` met and its timelike part; `kappa_phi`;
`gamma_(1<->2)`; each piece of `Gamma_0` to `Gamma_3`; `F_y`, `F_susy`, `F_U`; `X_B`, tan beta and top at each multiplier;
line P under `e'` and `e_G`; JOIN-PRODUCT-1's eight alternatives at the central multiplier.

## 4. Gates and plants

A red gate means no read. Each plant is nonzero in the sector the plant acts on; a plant that passes its gate counts as
a failure of that gate, answered by an amendment committed alone.

| gate | what it reads | green when |
|---|---|---|
| G-FE | `fe_full(G)` at `G = 0.05, 0.1, 0.3, 0.6` | within `0.5 %` of fit (60) at each, the fit's three printed figures |
| G-PHI | the Higgs-exchange integral with (41), per unit `a_B` and per unit `h_t^2` at `a_F = 3 h_t^2` | `7.71e-4` and `1.32e-3`, each within half a unit of the third figure |
| G-LPM | `Gamma_N^(1<->2) / (h^2 T^4)` at GGS Table 1 (`g1 0.394`, `g2 0.577`, `h_t 0.600`, `lambda -0.049`), SM masses (BB Eqs. 10, 11), SM Debye masses (BB Eq. 16), `d(r) = 2` | in `[5.02e-4, 5.22e-4]`: GGS's Eq. (91) at Table 1 (`8.8e-4 G = 5.08e-4`) and BB Table 2 at `1e9` GeV by log interpolation (`5.16e-4`), each widened by `0.06e-4`, the table's two figures and its interpolation |
| G-JP1 | the instrument in fit mode (JOIN-PRODUCT-1's forms) | `y_J = 0.255593988`, `X_B = 7.822926`, string equal |
| G-MONO | `y_u` at tan beta `40, 40.5, ..., 57`, 1 TeV | each step rises by more than `1e-9` relative (the floor, above the engine's `1e-12`), no `Err` |
| G-MT | `m_t` at the same points | each step rises by more than `1e-9` relative |
| G-CM | `m(y) y^2` at the ruled content on 30 points of `[0.05, 1.5]` | each step rises by more than `1e-4` relative (the floor, ten times the integrals' tolerance `1e-5`) |
| G-END | the closure with `Gamma_3 := X_c Gamma_0^fit(y)` | `y_J = y_H` to `1e-9`; tan beta `49.2588`, top `173.266` |

| plant | fault | gate | failing number |
|---|---|---|---|
| P-FE2 | `2 N.p / D` in place of `4 N.p / D` | G-FE | half of `fe_full`, `50 %` off |
| P-I0 | `I0 := 0` in Eq. (32b) | G-FE | outside `0.5 %` at some `G`, printed |
| P-SH | `Sigma^H := 0` | G-FE | outside `0.5 %` at some `G`, printed |
| P-PHI41 | `a_F = h_t^2` in place of `3 h_t^2` | G-PHI | the fermionic coefficient `0.44e-3` |
| P-LPM | `d(r) = 1` | G-LPM | half the rate, near `2.58e-4` |
| P-JP1 | fit (60)'s `8.31e-4` as `8.13e-4` | G-JP1 | the strings differ |
| P-MONO | the last `y_u` negated | G-MONO | the order falls at `57` |
| P-MT | the last `m_t` negated | G-MT | the order falls at `57` |
| P-CM | the last `m(y) y^2` negated | G-CM | the order falls at `1.5` |
| P-CLOSE | the closure solving `m y = m_c y_H^2` | G-END | `y_J != y_H` |

## 5. Instrument, built only after the freeze

`holon-unify`: module `join_rate2` (real `Li2`, `I0`, `I1`, `Sigma^A`, `Sigma^H`, `fe_full` by adaptive Gauss-Kronrod in
`k0` with the breakpoints and Gauss-Legendre in `K` and `p`; `Pi^A` and the Higgs integral; `K0`, `D`, the Riccati ODE,
Eq. 39, `Phi`); example `join_rate2_ref` (`gates`, `plants`, `read`). Scheduler, `/home/emoore/CIRISHolon/.claude/target-third`,
processor only. The read is made twice in order and the bytes compared.

## 6. What each outcome states, and what is owed beside it

- **P-LOW-DECIDED / P-HIGH-DECIDED / P-MET-DECIDED** (`3` multipliers): by GGS's integrals at the join's coupling, under
  JOIN-PRODUCT-1's content rulings and the ruled error, the top at the join's tan beta reads low / high / on the measured
  one under MASSES-1's rule.
- **P-NOT-DECIDED:** the ruled error spans an edge; JOIN-LATTICE-1 decides.
- **Owed beside every outcome (campaign 136):** JOIN-LATTICE-1; the mirror's and slepton's own coefficients; the heavy
  vectors' soft exchange and channels from their own diagrams; the radiation from external lines (GGS section 5).

## 7. Prior art

GGS (arXiv:1303.5498) for every integral; ABB (arXiv:1012.3784) and Besak and Bödeker (arXiv:1202.1288) for the LPM
equation, its impact-parameter solution and the gate value; Bödeker and Laine (arXiv:1403.2755) and Caron-Huot
(arXiv:0811.1603) for the next order.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE, M-COND-PROBE, M-FLOOR-UNSTAKED

- **M-SOLVED-THEN-PREDICTED.** `m_c`, the interval and JOIN-PRODUCT-1's read precede this stake; the forecast decides
  nothing.
- **M-BAR-FROM-THE-READ.** The bar is MASSES-1's rule and the measured top. The error's size was written after
  JOIN-PRODUCT-1's read and is ruled, not derived; line P is printed under two other sizes beside it.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Each plant states its failing number on its gate's observable;
  G-FE's `0.5 %` catches `I0` and `Sigma^H` faults.
- **M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE.** By word only: "loop" is THIRD-JOIN-1's closed loop; "singlet" is the
  neutrino line of the LPM gate; "lattice" names route 1, not run here.
- **M-FLOOR-UNSTAKED.** Each monotonicity gate reads steps against a staked floor (`1e-9`, `1e-9`, `1e-4`).
- **M-COND-PROBE.** By word only: "inside" names where GGS's factors sit; no operator is applied after a step.

## What the review changed

| # | change |
|---|---|
| 1 | the object named as GGS's integrals at the join's coupling, each choice stated (Feynman gauge, HTL `Sigma^H`, massless external lines, no `Pi^H`, tree vertex); "complete" and "no expansion" dropped |
| 2 | the collinear piece called GGS's Eq. (94) estimate, its factors 1/2 and 1/4 inside the anchor, multiplicity `2` |
| 3 | the timelike part of (44) kept as GGS keep it, printed beside |
| 4 | `e` stated as ruled; line P printed under `m_D / T` and `0.2 G / 0.3`; `e >= 1` falls to P-NOT-DECIDED; heavy states in `m_D` |
| 5 | G-MT and G-CM added with plants; each closure outcome routed to LOW or HIGH |
| 6 | branches say "under JOIN-PRODUCT-1's rulings"; the eight alternatives printed at the central multiplier |
| 7 | the vertex written as Eq. (80) explicitly; `fe` no longer inside `V` |
| 8 | `kappa_phi` on the `H_d` channel only; mirrors and `hc` at (41); `c_B` written as "per unit" |
| 9 | heavy vector multiplets in the Debye masses with `w_m`; their soft exchange owed to route 1 |
| 10 | `z`, the start, the `p` and `k` ranges and the continuation written in; `M_eff^2` from ABB (A.5) |
| 11 | P-LPM is `d(r) = 1`, half the rate |
| 12 | G-FE at `0.5 %` with plants `I0 := 0`, `Sigma^H := 0`; G-LPM's window derived from GGS (91) and BB Table 2 with `0.06e-4`; breakpoints at `k0 = +-K` |
| 13 | the masses' labels: `G T^2 / 16` is `m_f^2`, `G T^2 / 8` is `m_inf^2` (calculation page corrected; JOIN-PRODUCT-1's line 48 stands frozen, its arithmetic uses `G` as GGS do) |
| 14 | no change: the transcription of Eq. (44) checks |
| 15 | regimes stated for `4.83e-3`, `F_coup`, `7.71e-4`, `1.32e-3`, `e`; "decided under the rulings with the ruled error" |

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
