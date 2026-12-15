# JOIN-RATE-2: the reader's rate at the join at complete leading order with no expansion in `G`, and the one tan beta it gives

**DRAFT, for one adversarial review; not frozen.** Campaign 136, with 130. Calculation page `JOIN_RATE2_CALCULATION.md`
(`8f7c77e0`, ruling `330d9cf6`). No code for this stake exists. Records will be `conformance/unify/join_rate2_runs/`.

## Seen when this was written

- JOIN-PRODUCT-1 (`JOIN_PRODUCT1_RESULTS.md`): the forms of Eq. (97) carried to the join's content give `X_B = 7.823`,
  `y_J = 0.25559`, P-LOW, B-ROBUST. The forms were fitted on `G` in `[0.01, 0.6]` and read at `G ~ 6`.
- `ONE_TAN_BETA_NOTE.md`: the top asks `1.588`; one tan beta under MASSES-1's rule for `X_B` in `[1.1663, 2.0290]`.
- The calculation page: `m_D / (pi T) = 0.477` at the join; no controlled expansion; this route's error is that ratio.
- Forecast, printed and deciding nothing: line P fires P-LOW-DECIDED. No number of this stake's read has been computed.

## 0. The spine and the record, read first

- Step 5 (`StraightLine.lean`, `step5_no_change_no_matter`): the excess goes with the rate of the read. This stake reads
  that rate's coefficient at the join; it uses step 5 and does not test it.
- THIRD-JOIN-1 amendment 4: `m_c = 1.17630 +- 2.53e-4` at the cell `4 sqrt(ln 2) / 3`, `n' = 3.251362e4`; G-MY: the loop
  carries the reader only as `m y^2`. JOIN-RATE-1: `F_half = 1/2`, `F_coup = 1.53446`. JOIN-PRODUCT-1's content rulings
  (R-MIRROR, R-MSSM-G, R-CHI, R-HEAVY, R-W, R-T, R-HC), frozen at `fd1ac524`, are this stake's content.
- The kernel's part is `m_c`; this read is closed forms, integrals and an ODE, in Rust (`holon-unify`).

## 1. The object: Eq. (97)'s pieces at complete leading order

Garbrecht, Glowna and Schwaller (GGS, arXiv:1303.5498; equations as printed, read at the PDF) write the rate as the sum
`gamma = gamma^(phi) + gamma^(l) + gamma^(R) + gamma_vertex + gamma_(1<->2)` (their Eq. 97). Each piece is computed here
without expanding in `G`:

1. **Fermion exchange, `fe_full(G)`.** GGS Eq. (44) with the resummed spectral function Eq. (30) of the exchanged
   fermion, its spectral self-energy Eq. (32) with `I0`, `I1` of Eq. (33) (massless loop, no HTL truncation), its
   hermitian self-energy the HTL Eq. (53), and the `delta l` part of Eq. (45). With `k = p + q`, `p`, `q` light-like,
   the angle fixed by `q^2 = 0`, and `T = 1`:

   ```
   fe_full(G) = sum_{s = +-1} s / (32 pi^4) int_0^inf dp w(s p) int_0^inf K dK int dk0 sign(k0 - s p)
                  4 N(k).p / D(k) [ n_F(k0) + n_B(k0 - s p) ]
   ```

   over `k0` in `[s p - K - p, s p - |K - p|]` and `[s p + |K - p|, s p + K + p]`; `w(x) = 6 e^x / (e^x + 1)^2`;
   `N = 2 (k - Sigma^H)[Sigma^A.(k - Sigma^H)] - Sigma^A [(k - Sigma^H)^2 - (Sigma^A)^2]`,
   `D = [(k - Sigma^H)^2 - (Sigma^A)^2]^2 + 4 [Sigma^A.(k - Sigma^H)]^2`; `N.p = N^0 s p - N_s p c`,
   `c = (2 k0 s p - k^2) / (2 K p)`. This replaces fit (60) wherever JOIN-PRODUCT-1 has `fe(G)`, at the same `G`.
2. **Higgs exchange, `gamma^(phi)`.** GGS Eq. (40) with `2 Pi^A / (k^4 + (Pi^A)^2)` kept, not the replacement (41);
   `Pi^A` of Eq. (34) with a bosonic coefficient `a_B` and a fermionic `a_F`. With (41) the same integral is
   `c_B a_B + c_F a_F`; GGS print `c_B = 7.71e-4 / (3/2 g2^2 + 1/2 g1^2)` per unit, `c_F a_F = 1.32e-3 h_t^2` for
   `a_F = 3 h_t^2`. The factor `kappa_phi = gamma^(phi)_full / gamma^(phi)_(41)` multiplies JOIN-PRODUCT-1's S term and
   adds `(kappa_phi - 1) 7.71e-4 G_l` to each of the SM channel and its mirror (where the Higgs-exchange gauge part and
   the vertex's `-7.72e-4 G_l` cancelled at (41)). The join's `H_d`: `a_B = G_l`, `a_F = 3 y_b^2 + y_tau^2 + G_l` (the
   gaugino-higgsino loop at the gauge weight, fermionic). Ruling R-PI.
3. **Vertex, Eq. (80).** Tree-level and exact at leading order: unchanged (`V` and the `-7.72e-4 G_l` as above).
4. **Collinear, `gamma_(1<->2)`.** The LPM equation of Anisimov, Besak and Bödeker (arXiv:1012.3784, Eqs. 35, 39, A.4
   to A.15; Besak and Bödeker arXiv:1202.1288 Eqs. 12 to 17), solved in impact-parameter space at the join's masses and
   kernel, for a massless singlet: the Riccati form `dz/dt = Q(b) - b^2 z^2`, `t = ln b`, `Q = M_eff^2 + i K(b) / beta`,
   `beta = k / (2 p (p - k))`, `M_eff^2 = ((k - p) m_l^2 + p m_phi^2) / k`, `K(b) = T [C2 g^2 D(m_D b) + y_l^2 g'^2
   D(m'_D b)]`, `D(x) = (gamma_E + ln(x/2) + K0(x)) / (2 pi)`, integrated inward from `b = 30` to `b = 1e-5`; then
   `int d^2p/(2 pi)^2 Re p.f = (2 / (pi beta)) Im lim z / 2`, and Eq. (39) gives `dGamma_N / d^3k`. GGS's conversion
   (Eqs. 92 to 96) gives `gamma_(1<->2) = 9.9e-4 T x Phi / Phi_SM`, `Phi = int dk k^2 (dGamma_N/d^3k) w(k) / n_F(k)`,
   `Phi_SM` at GGS's Table 1 couplings at `1e9` GeV. This replaces `1.7e-3 G_l` (SM channel and mirror).
   - The join's masses: `m_l^2 = G_l' T^2 / 8` (the lepton's `G` of `Gamma_3`); `m_Hd^2 = T^2 [(3 g2^2 + g1^2) / 8 +
     (3 y_b^2 + y_tau^2) / 6] + 2 w_m (36/5) g_U^2 T^2 / 8` (MSSM gauge and Yukawa parts doubled; the 10 of SO(10),
     `C2 = 9/2`); kernel `C2 = 3/4`, `y_l^2 = 1/4`; Debye masses of the MSSM, `m_D^2 = 4.5 g2^2 T^2`,
     `m'_D^2 = 5.5 g1^2 T^2`. Ruling R-COLL.

`Gamma_0`, `Gamma_y`, `Gamma_2`, `Gamma_3` are JOIN-PRODUCT-1's, each piece replaced as above. The reader's multiplier is
`m(y) = F_half Gamma_3(y) / 4.83e-3`; the closure `m(y) y^2 = m_c y_H^2` gives `y_J`; the masses engine gives tan beta and
the top. `X_B = m(y_J) / (F_half F_coup)` is printed against `1.588`.

## 2. The error, derived

The next order is suppressed by one power of the soft-over-hard ratio (Bödeker and Laine, arXiv:1403.2755; Caron-Huot,
arXiv:0811.1603), whose coefficient at this coupling is not known. The stake takes the relative error of the rate as
`e = m_D / (pi T)` at the join, `m_D^2 = 4.5 g_U^2 T^2`: `e = 0.4770`. The rate lies in `[(1 - e) m, (1 + e) m]`.

## 3. The line

**Line P, the top at the join's tan beta under MASSES-1's rule, decided with the error.** The closure and line P's rule
(JOIN-PRODUCT-1, section 3) are evaluated at the three multipliers `(1 - e) m`, `m`, `(1 + e) m`. A larger multiplier
gives a smaller `y_J` and a lower top. Tested in order:

| branch | condition | what it states |
|---|---|---|
| P-NOT-READ | a gate red, or an `Err` from `predict` | no read |
| P-LOW-DECIDED | at `(1 - e) m` the top reads low (`y_J < y_u(40)` or `1.03 m_t < 172.28`) | the estimate and its error lie on the low side: one tan beta does not serve the join and the top at this order |
| P-HIGH-DECIDED | at `(1 + e) m` the top reads high (`y_J > y_u(57)` or `0.97 m_t > 172.86`) | on the high side |
| P-MET-DECIDED | at all three the top meets | one tan beta serves the join and the top, with the error |
| P-NOT-DECIDED | otherwise | the estimate's error spans an edge of `[1.1663, 2.0290]`; route 1, JOIN-LATTICE-1, decides |

Exactly one fires: the top falls monotonically with the multiplier (G-MONO), so if `(1 - e) m` reads low all three do,
and the branches are tested in order with the last the complement.

**Printed beside, deciding nothing:** `fe_full` against fit (60) at each `G` met; `kappa_phi`; `gamma_(1<->2)`; each
piece of `Gamma_0` to `Gamma_3`; `F_y`, `F_susy`, `F_U`; `X_B` at the three multipliers; the join's tan beta and top at
each.

## 4. Gates and plants

A red gate means no read. Each plant is nonzero in the sector the plant acts on; a plant that passes its gate counts as
a failure of that gate, answered by an amendment committed alone.

| gate | what it reads | green when |
|---|---|---|
| G-FE | `fe_full(G)` at `G = 0.05, 0.1, 0.3, 0.6` | within `|fe58(G) - fe60(G)| / 2` of fit (60) at each, the paper's own spread between its two forms |
| G-PHI | the Higgs-exchange integral with (41), per unit `a_B` and per unit `h_t^2` at `a_F = 3 h_t^2` | `7.71e-4` per unit `(3/2 g2^2 + 1/2 g1^2)` and `1.32e-3` per unit `h_t^2`, each within half a unit of the printed third figure |
| G-LPM | `Gamma_N^(1<->2) / (h^2 T^4)` at GGS Table 1 (`1e9` GeV: `g1 0.394`, `g2 0.577`, `h_t 0.600`, `lambda -0.049`), SM masses and kernel, `d(r) = 2` | within `0.3e-4` of `5.16e-4`, Besak and Bödeker Table 2 at `1e9` GeV by log interpolation; `0.3e-4` is the table's step across the decade that holds `1e9` |
| G-JP1 | the instrument in fit mode (fit 60, `kappa_phi = 1`, `1.7e-3 G`) | JOIN-PRODUCT-1's `y_J = 0.255593988` and `X_B = 7.822926`, string equal |
| G-MONO | `y_u` on `[40, 57]` at 1 TeV, 35 points | strictly increasing, no `Err` |
| G-END | the closure with `Gamma_3 := X_c Gamma_0^fit(y)` | `y_J = y_H` to `1e-9`; tan beta `49.2588`, top `173.266` |

| plant | fault | gate | failing number |
|---|---|---|---|
| P-FE2 | the `4 N.p / D` replaced by `2 N.p / D` | G-FE | `fe_full` at half its value, outside the spread at `G = 0.3` (spread `8.5 %`) |
| P-PHI41 | `a_F` counted as `h_t^2` in place of `3 h_t^2` | G-PHI | the fermionic coefficient a third of `1.32e-3` |
| P-LPM | `K(b)` set to zero (tree level) | G-LPM | the rate without soft scattering, a factor near 3 below (Anisimov, Besak and Bödeker, abstract) |
| P-JP1 | fit (60)'s `8.31e-4` as `8.13e-4` | G-JP1 | the strings differ |
| P-MONO | the last `y_u` negated | G-MONO | the order falls at `57` |
| P-CLOSE | the closure solving `m y = m_c y_H^2` | G-END | `y_J != y_H` |

## 5. Instrument, built only after the freeze

`holon-unify`: module `join_rate2` (Li2 on the real line with its real part above `1`, `I0`, `I1`, `Sigma^A`, HTL
`Sigma^H`, `fe_full` by adaptive Gauss-Kronrod in `k0` and Gauss-Legendre in `K`, `p` on mapped intervals; `Pi^A` and the
Higgs integral; `K0`, `D(x)`, the Riccati ODE by RK4 in `t`; the conversion), example `join_rate2_ref` (`gates`, `plants`,
`read`). Built and run through the scheduler on `/home/emoore/CIRISHolon/.claude/target-third`, processor only. The read
is made twice in order and the bytes compared.

## 6. What each outcome states, and what is owed beside it

- **P-LOW-DECIDED / P-HIGH-DECIDED / P-MET-DECIDED** (`3` multipliers): at complete leading order with no expansion in
  `G`, with the error `e = 0.477`, the join's tan beta puts the top low / high / on the measured one under MASSES-1's rule.
- **P-NOT-DECIDED:** the error spans an edge; route 1, JOIN-LATTICE-1, is the run that decides.
- **Owed beside every outcome (campaign 136):** JOIN-LATTICE-1; the mirror's and the slepton's own coefficients; the
  heavy vectors' and triplets' channels from their own diagrams.

## 7. Prior art

GGS (arXiv:1303.5498) for every piece's form; Anisimov, Besak and Bödeker (arXiv:1012.3784) and Besak and Bödeker
(arXiv:1202.1288) for the LPM equation and its solution in impact-parameter space, and the gate value; Bödeker and
Laine (arXiv:1403.2755) and Caron-Huot (arXiv:0811.1603) for the size of the next order.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE

- **M-SOLVED-THEN-PREDICTED.** `m_c`, the interval and JOIN-PRODUCT-1's read precede this stake; it computes the rate
  against them. The forecast is printed and decides nothing.
- **M-BAR-FROM-THE-READ.** The bar is MASSES-1's rule and the measured top; the error is `m_D / (pi T)`, derived before
  any read.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Each plant states its failing number on its gate's observable.
- **M-LOOP-BLIND, M-BARE-CHARGE.** By word only: "loop" is THIRD-JOIN-1's closed loop through `m_c`; "singlet" is the
  neutrino line of the LPM gate.
- **M-VOLUME-SCALE.** By word only: "lattice" names route 1, JOIN-LATTICE-1, which this stake does not run; no grid of
  this stake is a lattice volume.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
