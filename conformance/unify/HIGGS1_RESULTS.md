# HIGGS-1 results: on HALF-1's boundary at the half, Eq. (9) gives the light Higgs at `109.83` GeV with no stop mixing and `124.36` GeV at its maximal mixing. Z-BELOW, the staked forecast; X-NONE-LOW, against the forecast X-ROOT

Stake `HIGGS1_STAKE.md` (frozen `3d92eb7b`, one review, every item answered). Instrument `198a1691`
(`engine/crates/holon-unify/examples/higgs1.rs`, `engine/kernel/higgs1_eq9.mjs`, `masses.rs`'s `top_mass` made `pub`);
gates and gate plants `82bf5564`; the planted reads `a1a5155e`; the read `higgs1_runs/READ_raw_1.txt`, made twice in order,
the bytes equal (sha256 `04f313ce...5415863` both). Regime: the degenerate spectrum, every partner at `m_S`; Eq. (9) of
hep-ph/9504316, the stop sector at two loops; `m_A ~ M_SUSY`; HALF-1's boundary, the meeting at `1.353e16` GeV with
`1/alpha_U = 8 pi`; the engine's two orders of the gauge running with one common threshold and tree-level matching.

## The finding

| line | staked cell: column H at `8 pi` | against | branch |
|---|---|---|---|
| Z, `m_h` at `X_t = 0` | `109.825465` GeV, `d = -15.424535` | `125.25 +- 3` | **Z-BELOW**, as forecast |
| X, the mixing the measured Higgs asks | `m_h(sqrt 6) = 124.3610` GeV, under `125.25` | `x` on `[0, sqrt 6]` | **X-NONE-LOW**, against the forecast X-ROOT |

The joint root: `m_S = 808.31482597` GeV, tan beta `49.290225931`, `y_U = 0.57735026918960641`, `1/alpha_em(M_Z) =
127.9510000000`; the top on that boundary `M_t = 171.70211681` GeV (the engine's own `m_t(m_t) = 162.5749`, Eq. (8)'s
`164.1973`), `alpha_s(M_Z) = 0.11746063585`, `alpha_3(M_t) = 0.107693`, `t = 3.138816`. At `x = 2`, the diagrammatic
maximum, `m_h = 122.8309` GeV.

**Stated plainly:** at the partner scale the half gives, `808` GeV, the stop sector of Eq. (9) in the degenerate spectrum
reaches `124.36` GeV at maximal mixing, `0.89` GeV under the measured `125.25` and inside the sources' stated `3` GeV.
Line X's bar is the measured value itself, so the branch is X-NONE-LOW; the `0.89` GeV is printed beside line Z's `3`
GeV, and which bar the row reads is the research lead's. The measured Higgs asks for stops a little heavier or mixing past the effective maximum: on the
window's grid, column H first reaches `125.25` at `m_S = 967.5` GeV (grid 4), and at every point above it.

## Every cell (`READ_raw_1.txt`, "branches, every cell")

58 cells, 116 branch reads: line Z fires Z-BELOW at all 58; line X fires X-ROOT at 43 and X-NONE-LOW at 15.

| reading | column | `m_S` (GeV) | tan beta | `M_t` | `m_h(0)` | `m_h(sqrt 6)` | Z | X, `x*` |
|---|---|---|---|---|---|---|---|---|
| `25` | H | `627.05` | `49.2555` | `170.991` | `107.594` | `123.449` | Z-BELOW | X-NONE-LOW |
| `8 pi` | **H, staked** | `808.31` | `49.2902` | `171.702` | `109.825` | `124.361` | **Z-BELOW** | **X-NONE-LOW** |
| `8 pi` | E | `808.31` | `49.1896` | `173.379` | `110.324` | `125.155` | Z-BELOW | X-NONE-LOW |
| `101/4` | H | `1011.87` | `49.3191` | `172.326` | `111.655` | `125.003` | Z-BELOW | X-NONE-LOW |
| `101/4` | E | `1011.87` | `49.2626` | `173.260` | `111.953` | `125.431` | Z-BELOW | X-ROOT, `2.2990` |
| `76/3` | H | `1187.17` | `49.3386` | `172.768` | `112.862` | `125.357` | Z-BELOW | X-ROOT, `2.3304` |
| `76/3` | E | `1187.17` | `49.3130` | `173.170` | `112.996` | `125.536` | Z-BELOW | X-ROOT, `2.2519` |

The window's grid, column H: `m_h(0)` from `110.11` GeV at `833` to `119.79` at `2764`; X-NONE-LOW at grid 0 to 3
(`833` to `920` GeV), X-ROOT from grid 4 (`967.5` GeV, `x*` falling to `1.664` at `2764`). Grid cells above `1.5` TeV
are printed with the sources' range named. Column H minus column E at the half: tan beta `+0.1006`, `M_t` `-1.677`
GeV, `alpha_s(M_Z)` `-0.00290`, `M_U` `-2.53e15` GeV, `m_h(0)` `-0.499` GeV; the two columns fire the same branches at
the half.

## Gates and plants (every gate green; every plant convicts its gate)

| gate | read | plant, and its failing number |
|---|---|---|
| G-PIN-LL | the six `rows.txt` strings, each equal | P-LL: all six differ (`105.9` for `118.9` at `833`) |
| G-PIN-M | `READ_T.txt` lines 2 to 4, each equal | P-M: all three differ |
| G-PIN-H | `m_E = 7.9662127327235203e2`, `y_U = 5.9969999023586040e-1` | P-H: `m_E` differs |
| G-TOP | `1.07875137959564e-1`, `1.67338629993552e2` at 15 figures | P-TOP: `1.08686067539189e-1` |
| G-MAX | `X(sqrt 6) - 6 = -8.882e-16` within `3.553e-15` | P-MAX: `X - 6 = -6` |
| G-NODE | 217 EV lines, worst `2.405 eps m_h^2` against `64` | P-SIGN 186, P-TREE 174, P-T2 216, P-POLE 217 lines over the bound |
| G-MONO | the bracket positive at 58 of 58 cells | P-MONO: 0 of 58 |
| G-ROOT | 43 of 43 X-ROOT cells within the bound | P-ROOT: 0 of 43 |
| G-ERR | 58 cells, no refusal, `Err` or missing bracket | P-ERR: grid 0 H refused at `m_S = 100` |

**Disclosed:** the cell gates are taken over the read's own cells, so the planted reads compute the same inputs as the
read. P-ROOT and P-ERR leave the staked cell's formula unplanted, and their records (`a1a5155e`) carry the staked
cell's numbers and branches; they were written before the read and match it exactly. The read is a replay of
deterministic code, made twice with the bytes equal. The instrument sits on `origin/main` at `e6bf01b4`, not the stake's
`9937725f`; `masses.rs` is byte-identical at both.

## Printed beside, deciding nothing

- SPECTRUM-1's percentiles (stop scale `Q`, `X_t = A_t - mu cot beta` at `|mu| = 4402`): `m_h = 120.49` (p10, `x =
  1.645`), `118.06` (median, `x = 0.927`), `117.12` (p90), `115.76` (max); at the minimum `x = 8.12`, outside `[0, sqrt
  6]`, where Eq. (9) gives no real mass.
- hep-ph/9504316's Fig. 1 point (`M_SUSY = 1` TeV, tan beta `15`, `M_t = 175`, `alpha_3(M_Z) = 0.118`): `112.21` GeV at
  `X = 0`, `126.59` GeV at `X = 6`.

## What this states, and what is owed

- In Eq. (9)'s regime, the half's partner scale gives a light Higgs that reaches within `0.89` GeV of the measured
  value only at maximal stop mixing; the measured value is reached for degenerate partners from `967.5` GeV, inside
  HALF-1's window. No branch moves a row of the fair table; the Higgs row is the research lead's.
- Owed (campaign 88, with 131 and 136): the stop mixing at the partner scale from the walk; the non-degenerate spectrum
  with its sbottom and stau terms at tan beta 49.

## Prior art

Eq. (9): Carena, Espinosa, Quiros and Wagner, Phys. Lett. B 355, 209 (1995). That `125` GeV asks for TeV stops with
large mixing: Hall, Pinner and Ruderman (2012); Draper, Meade, Reece and Shih (2012), credited; as the stake rules, no
comparison at their calculation level is staked and none is claimed.
