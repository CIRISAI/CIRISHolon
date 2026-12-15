# JOIN-PRODUCT-1: the reader's product `F_y F_susy F_U` at the join, and the one tan beta it gives

**DRAFT, for one adversarial review; not frozen.** Campaign 136, with 130. No code for this stake exists. Records will
be `conformance/unify/join_product1_runs/`.

## Seen when this was written

- `ONE_TAN_BETA_NOTE.md` (this branch): at the cell `4 sqrt(ln 2) / 3`, with the reader at JOIN-RATE-1's half and
  `F_coup = 1.53446` and the product at one, the join closes at tan beta `53.04`, top `180.60` GeV; the top's own tan
  beta is `48.93`, where the product is asked for `1.588`; under MASSES-1's rule one tan beta serves both exactly when
  the product lies in `[1.1663, 2.0290]`.
- The drafter's forecast, a scratch script outside the repository, with this stake's own forms (section 2):
  `T* = 1.35129e16` GeV, `M_U / T* = 1.1055`, `w = 0.7046`, `F_y = 1.0792`, `F_susy = 1.8900`; `F_U = 3.4009` with
  the 33 heavy vectors of SO(10), `2.0931` with SU(5)'s 12; `X = 6.936` and `4.269`. Forecast: **line P fires P-LOW,
  line B fires B-MEETS.** The forecast's arithmetic reproduces JOIN-RATE-1's `F_coup = 1.53446`.

## 0. The spine and the record, read first

- The spine's step 5 (`StraightLine.lean`, `step5_no_change_no_matter`): the excess is proportional to the rate of
  change of the read and zero without it. This stake reads the rate of the read at the join, the reader's `kappa`,
  through its coefficient; it does not test step 5, which it uses.
- The closed loop and its located point: THIRD-JOIN-1 amendment 4, `m_c = 1.17630 +- 2.53e-4` at the cell
  `4 sqrt(ln 2) / 3` (`ClosedGroup.lean`, `cell_of_sixteen`), on lane W's certified kernel `488faa8a`; the last
  evaluated point of its final bracket has `n' = 3.251362e4` (`third_join1_runs/LOCM4.txt` line 33). G-MY there: the
  loop carries `m` and `y` only as `m y^2`.
- JOIN-RATE-1 (frozen `c41d2a36`, results `JOIN_RATE1_RESULTS.md`): `F_half = 1/2`; `F_coup = 1.53446`, Eq. (97) of
  Garbrecht, Glowna and Schwaller (arXiv:1303.5498) at the unified coupling held flat, `1/alpha_U = 25.179`; section 5
  names the three factors owed and makes G-SM-PIN the first gate of `F_susy`. Its referee `holon_unify::join_rate1`
  (`gamma97`, `ggs_couplings`) is this stake's code for Eq. (97) and the paper's running.
- The join's factor `sqrt 3` (ruled 2026-12-14) is in the instrument's unit Dirac coupling and is not read here.
- The kernel's part is the located `m_c`; this read is closed forms and the masses engine, in Rust (`holon-unify`).
  No walk is read.

## 1. The object

The reader's rate at the join, over `T`, as a sum over channel classes of Eq. (97), each class at its own couplings:

```
Gamma(G_l, G_R, S) = 1.32e-3 S + [3.72e-3 G_l + 8.31e-4 G_l ln(1/G_l)] + [4.74e-3 g + 1.67e-3 g ln(1/g)]_{g = G_R / 2} + 1.7e-3 G_l
```

with `G_l = (3/2) g2^2 + (1/2) g1^2`, `G_R = 2 g1^2` (`g1` in the Standard Model's normalisation), and `S` the sum of
the colour-weighted squared Yukawas of the Higgs that couples to the tau, `S = h_t^2` in Eq. (97). At `S = h_t^2` and
the Standard Model's `G_l, G_R` this is Eq. (97) term for term. Four rates, each at the unified coupling held flat
(`g2^2 = g_U^2 = 4 pi / 25.179`, `g1^2 = (3/5) g_U^2`) and the third family unified at `y` (`h_t = h_b = h_tau = y`):

| rate | content | definition |
|---|---|---|
| `Gamma_0` | Eq. (97), JOIN-RATE-1's numerator | `Gamma(G_l, G_R, y^2)` |
| `Gamma_1` | the Standard Model's Higgs with the third family's own Yukawas | `Gamma(G_l, G_R, y^2 + y^2 + y^2 / 3)`: top and bottom with colour three, the tau with one |
| `Gamma_2` | the MSSM: the tau's Higgs is `H_d`, which couples to the bottom and the tau and not the top; each channel joined by its supersymmetric mirror | `2 Gamma(G_l, G_R, y^2 + y^2 / 3)` |
| `Gamma_3` | the unified plasma at `T*`: the heavy vectors of SO(10) at `M_U`, weighted by their occupation | `2 Gamma(G_l + w dG_l g_U^2, G_R + w dG_R g_U^2, y^2 + y^2 / 3)` |

```
F_y = Gamma_1 / Gamma_0,  F_susy = Gamma_2 / Gamma_1,  F_U = Gamma_3 / Gamma_2,  X = F_y F_susy F_U = Gamma_3 / Gamma_0
```

The reader's multiplier is `m = F_half Gamma_3 / 4.83e-3`, and at `y = y_H` it equals `F_half F_coup X`, JOIN-RATE-1's
decomposition.

## 2. The rulings, each named

- **R-MIRROR** (the factor `2`). In the MSSM the tau's Yukawa vertex `H_d L E` comes with `H~_d L E~` and `H~_d L~ E`. For the
  fermion lepton's flavour state each Standard Model channel through `(H_d, L, E)` has its mirror through
  `(H~_d, L, E~)`, at the same coupling and the same gauge charges of the exchanged lines. The ruling takes each mirror
  at its Standard Model channel's coefficient: the factor `2`. Printed beside: the mirror with its exchanged fermion the
  higgsino (`G_R` replaced by `G_l` in the mirror's half), deciding nothing.
- **R-CHI** (the susceptibility `T^2/6` of one fermion). The susceptibility is the fermion lepton's own. At `T*` the lepton and slepton asymmetries do not
  equilibrate (Fong, Gonzalez-Garcia, Nardi and Racker, arXiv:1009.0003: "The lepton number asymmetries in fermions
  and scalars do not equilibrate"); the reader acts on the fermion's flavour state alone. Printed beside: the
  supermultiplet's, fermion plus slepton at `T^2/6 + T^2/3`, which divides `Gamma_2` and `Gamma_3` by `3`.
- **R-HEAVY.** The unified group is SO(10) (the sixteen; `TRIPLET1_STAKE.md`), broken at `M_U = 1.4938e16` GeV
  (`RUNNING1_RESULTS.md` line 17) with its 33 heavy vectors at `M_U`. They add t-channel gauge exchanges to the
  lepton's and the singlet's lines: `dG = 2 (C2(16) - C2_SM)` with `C2(16) = 45/8` in the normalisation where SU(5)'s
  fundamental has index `1/2`, and `C2_SM = 3/4 + (3/5)(1/4) = 9/10` for `L`, `(3/5)(1) = 3/5` for `E`: `dG_l = 189/20`,
  `dG_R = 201/20`. Printed beside: SU(5)'s 12, `C2(5bar) = 12/5` and `C2(10) = 18/5`, `dG_l = 3`, `dG_R = 6`.
- **R-W** (`2^16` intervals). The heavy vectors enter weighted by their thermal number density over a massless boson's at `T*`:
  `w = int p^2 dp / (exp(sqrt(p^2 + M_U^2) / T*) - 1) / int p^2 dp / (exp(p / T*) - 1)`, Simpson's rule on
  `[0, 60 T*]`, `2^16` intervals.
- **R-T.** `T* = M_Pl / sqrt(1.66 sqrt(228.75) n')`, `M_Pl = 1.220890e19` GeV, `n' = 3.251362e4` (`third_join1.mjs`
  line 30).
- **R-HC.** The colour-triplet Higgs states sit at or above `M_U` (`TRIPLET_C1_RESULTS.md` line 29) and are out of
  `Gamma_3`. Printed beside: their channels at `M_HC = M_U` with weight `w`, `+ 2 x 1.32e-3 w (3 y^2)` in `Gamma_3`.
- **R-FIT.** The forms of Eq. (97) are carried to every `G` they meet, past the paper's fit range `0.01` to `0.6`; the
  band (section 3) says so in its size.

## 3. The lines

**The closure.** At the cell the loop closes where `m(y) y^2 = m_c y_H^2`, with `m(y) = F_half Gamma_3(y) / 4.83e-3`.
The instrument solves it for `y_J` by bisection on `[0.3, 0.9]` to `1e-12`, and the masses engine (`holon-unify`
`predict`, `Point::new(1000, tan beta)`, as `third_top.rs` calls it) gives the tan beta at which `y_u = y_J` on
`[40, 57]`, and the top pole mass there.

**Line P, the top at the join's tan beta, under MASSES-1's rule** (`third_top.rs` `band`, `overlaps`, at 1 TeV alone):
the top meets when `1.03 m_t >= 172.28` and `0.97 m_t <= 172.86`. In the product these are the cell edges
`X = 2.0290` and `X = 1.1663` (`ONE_TAN_BETA_NOTE.md`). Tested in order; the first that holds fires.

| branch | condition | what it states |
|---|---|---|
| P-NOT-READ | a gate red | no read |
| P-LOW | `y_J < y_u(40)`, or `1.03 m_t < 172.28` | the product puts the join's tan beta where the top is low: one tan beta does not serve both |
| P-HIGH | `y_J > y_u(57)`, or `0.97 m_t > 172.86` | the join's tan beta puts the top high |
| P-MET | otherwise | one tan beta serves the join and the top under MASSES-1's rule |

**Line B, the band.** `e_X = X sqrt(d58^2 + dNLO^2 + d12^2)`, each term JOIN-RATE-1's form at `Gamma_3`'s `G_l`, `G_R`:
`d58` the (58) against (60) difference over the rate, `dNLO = 0.20 (G_l / 0.3)`, `d12 = 0.15 (1.7e-3 G_l) / Gamma`.
`lo = X - e_X`, `hi = X + e_X`.

| branch | condition | what it states |
|---|---|---|
| B-NOT-READ | a gate red | no read |
| B-ABOVE | `lo > 2.0290` | the band lies above the interval of one tan beta |
| B-BELOW | `hi < 1.1663` | the band lies below it |
| B-MEETS | otherwise | the band meets `[1.1663, 2.0290]` |

Exactly one fires in each line: the conditions are tested in order and the last is the complement of the others.

**Printed beside, deciding nothing:** `F_y`, `F_susy`, `F_U`, `X` at `y_J` and at `y_H`; `T*`, `M_U / T*`, `w`; the
R-MIRROR, R-CHI, R-HEAVY and R-HC alternatives and the product each gives; `X` against `1.588`; the join's tan beta and
top under each alternative; `G_l`, `G_R` of `Gamma_3`.

## 4. Gates and plants

A red gate means no read. Each plant is nonzero in the sector the plant acts on, and a plant that passes its gate
counts as a failure of that gate: the gate is not admitted until an amendment, committed alone, answers it.

| gate | what it reads | green when |
|---|---|---|
| G-SM-PIN | `Gamma` with the superpartners, the heavy vectors and the third family's extra Yukawas removed (`Gamma_0`'s form), at the paper's own running (`join_rate1::ggs_couplings`, `mu = 2 pi T`, `17/54`, `256` steps per decade as JOIN-RATE-1) | within `0.005e-3` of `5.19e-3` at `T = 1e7` GeV and of `4.83e-3` at `1e13` GeV |
| G-COUP | `Gamma_0 / 4.83e-3` at the join's couplings, `y = y_H` | equals JOIN-RATE-1's `1.53446` to six figures, and `gamma97` of `join_rate1` to `64 x 2^-52` relative |
| G-CAS | the Casimirs from `C2 = T(r) dim(G) / dim(r)` with `T(16) = 2`, `T(5bar) = 1/2`, `T(10) = 3/2`, `dim = 45, 24` | `45/8`, `12/5`, `18/5` EXACT in rationals, and `C2_SM` from the hypercharges `9/10`, `3/5` EXACT |
| G-W | `w` at `M = 0` and its integrator at `2^15` against `2^16` intervals at `M_U / T*` | `w(0) = 1` to `1e-12`; the massless integral equals `2 zeta(3)` to `1e-10`; the two interval counts agree to `1e-10` |
| G-MASSES | the masses engine at `y_H` | tan beta `49.2588` and top `173.266` GeV, each string equal to `THIRD_JOIN1_RESULTS.md`'s line T |
| G-CLOSE | the closure with `m` held at `m_c` | `y_J = y_H` to `1e-12` |

| plant | fault | gate | failing number |
|---|---|---|---|
| P-MIRROR | the mirror left on in G-SM-PIN's form | G-SM-PIN | about `9.7e-3` at `1e13` against `4.83e-3 +- 0.005e-3` |
| P-YB | the bottom's term left in G-COUP's form | G-COUP | `F_coup` near `1.6256` against `1.53446` |
| P-CAS | `T(16) = 1` | G-CAS | `C2(16) = 45/16` against `45/8` |
| P-FERMI | `+ 1` in place of `- 1` in R-W's denominator | G-W | the massless integral `1.5 zeta(3)` against `2 zeta(3)`, off by `0.6` |
| P-YH | the masses engine at `0.58` in place of `y_H` | G-MASSES | the strings differ |
| P-CLOSE | the closure solving `m y = m_c y_H^2` in place of `m y^2 = m_c y_H^2` | G-CLOSE | `y_J = 1/3` against `0.57735` |

## 5. Instrument, built only after the freeze

`holon-unify`: module `join_product1` (the rates, the Casimirs, `w`, the closure) and example `join_product1_ref`
(`gates`, `plants`, `read`), calling `join_rate1` for Eq. (97) and the paper's running and `masses::predict` for the
top. Built and run through the scheduler on `/home/emoore/CIRISHolon/.claude/target-third`. The read is made twice in
order and the bytes compared.

## 6. What each outcome states, and what is owed beside it

- **P-MET:** at leading order in channel content, under R-MIRROR, R-CHI, R-HEAVY and R-W, the reader's product puts
  the join and the top at one tan beta under MASSES-1's rule.
- **P-LOW / P-HIGH:** under the same rulings the product puts the join's tan beta where the top reads low / high; the
  difference is printed in tan beta and in the top.
- **B-MEETS / B-ABOVE / B-BELOW** (`1.1663`, `2.0290`): where the band of the leading-order forms carried to the join's `G` stands against
  the interval of one tan beta.
- **Owed beside every outcome (campaign 136):** the rate at the join's `G` beyond the fit and beyond leading order, the
  term that sets the band; the mirror's own coefficient (R-MIRROR); the heavy vectors' channels from their own
  diagrams (R-W).

## 7. Prior art

Garbrecht, Glowna and Schwaller (arXiv:1303.5498) give the Standard Model rate and its "leading linear and logarithmic
dependencies ... on the gauge and top-quark couplings ... such that the results ... can readily be applied to
extensions of the Standard Model"; this stake applies them so. Bödeker and Schröder (arXiv:1902.07220) give the
singlet's equilibration rate at leading order. A supersymmetric or unified value of the flavour coefficient was
searched for and not found (`ONE_TAN_BETA_NOTE.md`, "Prior art and convergent findings").

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE

- **M-SOLVED-THEN-PREDICTED.** `m_c` and the interval `[1.1663, 2.0290]` were solved before this stake; the stake
  predicts nothing from them, it reads a product against them. The forecast is printed at the top.
- **M-BAR-FROM-THE-READ.** The bar is MASSES-1's rule and the measured top, on the record before this stake.
- **M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR.** Each plant states its failing number and acts on its gate's
  own observable.
- **M-LOOP-BLIND.** By word only: "loop" here is the closed loop of THIRD-JOIN-1, read through its located `m_c`; no
  loop-class observable is staked.
- **M-BARE-CHARGE.** By word only: "singlet" names the right-handed lepton's line in Eq. (97); no charged pair is read.

witness: `CIRISHolon.StraightLine.step5_no_change_no_matter`
