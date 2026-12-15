# JOIN-PRODUCT-1 results: the reader's product at the join is `7.82` against the `1.588` the top asks; line P fires P-LOW, line B fires B-ROBUST

Stake `JOIN_PRODUCT1_STAKE.md`, frozen `fd1ac524` (audit form `fef8e96c`), one review (`join_product1_prefreeze/REVIEW.md`,
twelve findings applied). Instrument `271b3038` (`holon-unify` `join_product1`, example `join_product1_ref`), with the
fix `c4c09d99`, each committed before its run. Gates and plants `join_product1_runs/GATES.txt`, `PLANTS.txt`; the read
`READ_1.txt` and `READ_2.txt`, made twice in order, bytes equal (`READ.sha256`, `ed150e80...`). Regime: Eq. (97) of
Garbrecht, Glowna and Schwaller split into its channel classes and carried to the join's content under R-MIRROR,
R-MSSM-G, R-CHI, R-HEAVY, R-W, R-T and R-HC; the unified coupling held flat at `1/alpha_U = 25.179`; `T* = 1.351293e16`
GeV; the closure at the cell `4 sqrt(ln 2) / 3` through `m_c = 1.17630`; the masses engine at 1 TeV.

## The finding

**Line P: P-LOW.** With the join's content in the reader's rate, the product is `X_B = 7.823` at the join's own coupling
(`8.866` at `y_H`): `F_y = 1.087`, `F_susy = 3.363`, `F_U = 2.247` at `y_J`. The loop then closes at `y_J = 0.2556`,
below the unified coupling at tan beta 40 (`0.3718`), where the top is already far below `172.57`. Under MASSES-1's rule
one tan beta does not serve the join and the top at this order: the product asked at the top's own tan beta is `1.588`,
and the interval of one tan beta is `[1.1663, 2.0290]`; the computed product stands `3.9` times above its upper edge.

**Line B: B-ROBUST.** Every one of the eight alternatives fires P-LOW:

| alternative | `y_J` | `X_B` | `F_y` | `F_susy` | `F_U` | where |
|---|---|---|---|---|---|---|
| **the frozen rulings** | **`0.25559`** | **`7.823`** | `1.0871` | `3.3633` | `2.2469` | below tan beta 40 |
| (a) the draft's mirror | `0.31581` | `5.124` | `1.1308` | `2.0109` | `2.3513` | below tan beta 40 |
| (b) R-MSSM-G off | `0.31334` | `5.205` | `1.1288` | `2.1072` | `2.2839` | below tan beta 40 |
| (c) R-CHI's alternative, over 3 | `0.42998` | `2.764` | `1.2331` | `1.0960` | `2.1010` | tan beta `43.229`, top `159.514` GeV (`-13.06`) |
| (d) SU(5)'s 12 vectors | `0.30131` | `5.629` | `1.1195` | `3.3448` | `1.5712` | below tan beta 40 |
| (e) `w_n` for the heavy vectors | `0.23402` | `9.331` | `1.0734` | `3.3714` | `2.7132` | below tan beta 40 |
| (f) R-HC off | `0.25706` | `7.734` | `1.0881` | `3.3627` | `2.2194` | below tan beta 40 |
| (g) `M_HC = 6.33e15` | `0.25553` | `7.827` | `1.0871` | `3.3633` | `2.2481` | below tan beta 40 |
| (h) `M_HC = 1.61e16` | `0.25592` | `7.803` | `1.0873` | `3.3631` | `2.2408` | below tan beta 40 |

The smallest product among them, `2.764` (the slepton's coherence left undamped), still lies above `2.0290`.

## Smallest piece first

1. **The record's rate is the Standard Model's.** Eq. (97) at the unified coupling is `7.411e-3`, `1.534` times the
   record's `4.83e-3`. Split into its classes it is Eq. (97) to the last bit (G-COUP, relative `0`).
2. **The tau's own Yukawa thickens the lines it exchanges** (`F_y`): at `y = 0.256` the exchanged lepton's mass gains
   `y^2 T^2 / 16`; the rate rises `8.7 %`.
3. **Supersymmetry adds the mirror and doubles every line's mass** (`F_susy`): `H_d` takes the bottom and tau and drops
   the top; the higgsino-slepton mirror adds two lepton-charged exchanges; the gaugino-sfermion loop doubles each
   asymptotic mass. The rate rises `3.36` times.
4. **The unified plasma adds the heavy vectors** (`F_U`): at `T* = 0.905 M_U` the 33 heavy vectors of SO(10) and their
   gauginos are present with weight `w_m = 0.4614`, and add `dG = 189/20` and `201/20` units of `g_U^2` to the exchanged
   lines; the colour triplets at `8.13e15` GeV add their channels. The rate rises `2.25` times.
5. **The closure.** The reader runs `7.8` times the record's rate at the join's coupling. The loop holds the product
   `m y^2` fixed, so the coupling falls to `0.256`, below any tan beta of the engine's range.

## Gates and plants

First gate run (`GATES_run1.txt`): G-CAS RED. The instrument wrote `C2_SM(L)` as `3*20 + 3*5` over `100 = 3/4`; it is
`9/10`. Fixed in `c4c09d99`, committed alone; no gate, bar or plant changed; no read had been taken.

| gate | read (`GATES.txt`) | plant (`PLANTS.txt`) |
|---|---|---|
| G-SM-PIN | `5.19329e-3` at `1e7`, `4.83225e-3` at `1e13`: GREEN | P-MIRROR `9.66450e-3`: convicts |
| G-COUP | `1.534463`; relative to `gamma97` `0`: GREEN | P-YB `1.625560`: convicts |
| G-REDUCE | both differences `0`, EXACT: GREEN | P-W1 `5.0957e-2`: convicts |
| G-CAS | `45/8`, `12/5`, `18/5`, `9/10`, `189/20`, `201/20`, `3`, `6`: GREEN | P-CAS `45/16`: convicts |
| G-W | `w_m(0) = 1 - 4.5e-14`, `w_n(0) = 1 - 5.0e-14`; `pi^2/4`, `2 zeta(3)` to `1e-12`; `2^15` against `2^16` differ by `1.1e-14`: GREEN | P-FERMI `1.803085` against `2.404114`: convicts |
| G-MONO | `0.371770` to `0.935164`, 35 points, rising: GREEN | P-MONO: convicts |
| G-END | `X_c = 1.533175`: `y_J = y_H`, tan beta `49.2588`, top `173.266`: GREEN | P-CLOSE `y_J = 0.34649`: convicts |

P-CLOSE convicts at `0.34649`, not the stake's `1/3`: with `Gamma_0(y)` in the closure the plant's root moves off
`y_H^2`; the plant convicts either way.

## The forecast beside the outcome

Forecast: P-LOW and B-ROBUST, with `F_y = 1.3945`, `F_susy = 3.2230`, `F_U = 1.9728`, `X = 8.866` at `y_H`. Read at
`y_H`: `1.394505`, `3.222953`, `1.972761`, `8.866427`. Both branches as forecast.

## Printed beside

- `g*` with the 33 vector multiplets added massless: `352.5` against the loop's `228.75`.
- The band at `Gamma_3`'s `G_l' = 6.28`: `dNLO = 4.19`, `d58 = 0.21`, `d12 = 0.008`; `X_B = 7.82 +- 32.8`. The forms of
  Eq. (97) are carried to `G = 6.3`, ten times the paper's fit range.

## Owed (campaign 136)

The rate at the join's `G` beyond the fit and beyond leading order: the flavour relaxation rate in the supersymmetric
unified plasma at `G ~ 6`, from its own diagrams, against the `1.588` the top asks.

## Prior art

`ONE_TAN_BETA_NOTE.md`, "Prior art and convergent findings".
