# HALF-1 results: with the unified coupling at the half, `alpha_em` puts the partners at `796.6` GeV, and the other two couplings there meet their bars. ME-BELOW, W-MET, S-MET, the staked forecast. The read does not pick the half out from its neighbours

Stake `HALF1_STAKE.md` (frozen `8ef7044b`, one review, every item answered). Instrument `5cd181af`
(`engine/crates/holon-unify/examples/half1.rs`); gates and plants `1092d664` (`half1_runs/GATES.txt`); the raw read
`ed344f11`, committed alone (`half1_runs/READ_raw.txt`); the read `bffa5f71` (`half1_runs/READ.txt`). Regime: the
engine's DR-bar coupling above the partner scale, `1/alpha_U = 8 pi`, at the meeting scale `1.353e16` GeV (the horizon's,
with a unit Dirac coupling and `v_u = 174.10` GeV); tan beta 50; two orders of the running; one common partner scale with
tree-level matching; no threshold at the meeting scale.

## The finding

**One coupling is measured, `alpha_em`, and it fixes the partner scale. The three lines read as forecast.**

| line | read | against | branch |
|---|---|---|---|
| M, the partner scale `alpha_em` fixes | `m_E = 796.62` GeV | the frame's window, `832.79` to `2764.39` GeV | **ME-BELOW**, by `36.17` GeV, `4.34 %` of the lower edge |
| W, `sin^2 theta_W(M_Z)` at `m_E` | `0.231962` | measured `0.23122 +- 0.00004`; MASSES-1's `1 %` rule | **W-MET**; `+0.32 %` (`+18.5` of the measurement's sigma) |
| S, `alpha_s(M_Z)` at `m_E` | `0.117392` | measured `0.1179 +- 0.0009`; the same rule | **S-MET**; `-0.43 %` (`-0.56` sigma) |

**The same three lines at the other simple values of `1/alpha_U` in the range** (the look-elsewhere lines the stake
prints, unstaked):

| `1/alpha_U` | `m_E` (GeV) | line M | `sin^2 theta_W` | `alpha_s` | W, S |
|---|---|---|---|---|---|
| `25` | `617.4` | below | `+0.47 %` | `-0.94 %` | met, met |
| **`8 pi = 25.1327`** | **`796.6`** | **below** | **`+0.32 %`** | **`-0.43 %`** | **met, met** |
| `101/4 = 25.25` | `997.9` | in | `+0.19 %` | `+0.02 %` | met, met |
| `76/3 = 25.3333` | `1171.4` | in | `+0.09 %` | `+0.34 %` | met, met |

The half is not picked out: its two neighbours above put the partner scale inside the window and the two couplings as
close or closer.

## Printed beside, deciding nothing

- **With no gauge coupling measured** (the review's option (a)): on the window's grid, five points, `833` to `1017`
  GeV, hold all three couplings inside the `1 %` rule at once. At the window's lower edge, `832.79` GeV: `1/alpha_em =
  127.891` (`-0.047 %`), `sin^2 theta_W = 0.231836` (`+0.27 %`), `alpha_s = 0.117813` (`-0.07 %`).
- **The scheme.** The stake reads the half as the engine's DR-bar coupling. Read in MS-bar it is `25.2654` for SU(5)
  and `25.3449` for SO(10) (one-loop shifts `0.133` and `0.212`), beside the look-elsewhere lines at `25.25` and
  `25.3333`. The shift is as large as the spacing of the simple values, so which scheme the half is a statement in
  decides line M.
- **The instrument's own terms** (from the record): the top-down against bottom-up closure, `0.0073` in `1/alpha_em`;
  the DR-bar step at the partner scale, `0.069` in `1/alpha_U`; the top's threshold, absent from the Standard Model
  stage, `0.18` in `1/alpha_em` at one loop. The meeting scale moved by its measured error moves `1/alpha_em` by
  `0.0076`.
- The unified Yukawa at `m_E`: `0.59970`. Every coupling is monotone in the partner scale on the grid.
- The values at the tan beta THIRD-JOIN-1 fixes were not printed by this run; the gauge couplings feel tan beta at
  the second order only.

## Gates and plants (`half1_runs/GATES.txt`; every gate green, every plant convicts)

| gate | read | plant |
|---|---|---|
| G-PIN | lines 3 to 6 of `table_rows2/one_coupling.txt`, each string equal | P-PIN: the fourth line differs |
| G-BITS | the coupling's bits `0x403921FB54442D18` | P-BITS: `0x40392147AE147AE1` |
| G-TAU | 217 calls of `solve_yu`, each root bracketed, the largest residual `4.4e-16` GeV | P-TAU: 217 of 217 unbracketed, `y = 0.1`, `f = -1.2506` GeV |
| G-ERR | no `Err`, every value finite | P-ERR: an `Err` at `m_S = -1` |
| C-MONO (a check) | all three couplings monotone | P-MONO: `alpha_s` not monotone |

One rebuild of the example, made to look for compiler warnings, ran outside the scheduler under `nice`; no gate and no
read depends on it.

## The stake's forecast beside the outcome

Forecast: **ME-BELOW, W-MET, S-MET**, from one-loop arithmetic: `m_E` near `796` GeV (read `796.62`), `sin^2 theta_W`
near `0.2319` (`0.231962`), `alpha_s` near `0.1176` (`0.117392`).

## What the read states

- **ME-BELOW:** with the meeting scale from the horizon and the unified coupling at the half in the engine's scheme, the
  partner scale `alpha_em` fixes lies `4.34 %` under the frame's partner window. The window is ONE-CONTENT-1's and
  carries the measured `alpha_em` and `sin^2 theta_W` through the engine's own meeting scale.
- **W-MET and S-MET:** at that partner scale the other two couplings meet their measured values under MASSES-1's
  `1 %` rule. Both were forecast by one-loop arithmetic before the read.
- **The weight of the met lines:** small. The stake's own look-elsewhere lines show three other simple values of
  `1/alpha_U` meeting W and S, two of them with the partner scale inside the window.

## Owed

- **Which scheme the half is a statement in, and the walk's own constant between its coupling and the engine's**
  (campaigns 136 and 130): at this engine's precision that constant decides whether the half stands at `25.13`,
  `25.27` or `25.34`.
- **That a coupling is a share** (`Whole.lean`'s hypothesis), as a derivation.
- **A partner spectrum** in place of one common scale: the three couplings, the top (THIRD-JOIN-1) and the Higgs each
  ask a different common scale between `0.8` and `3` TeV.

## Prior art

The meeting of the couplings at two orders with a common partner threshold: `PRIOR_ART.md` C23 (Langacker and
Polonsky; PDG), a convergent finding. `sin^2 theta_W = 3/8` at the meeting and the sixteen: C9. A unified coupling of
`g^2 = 1/2` is searched for again before any page calls it new; the precedent for a simple closed form of a coupling
is the numerology of `1/alpha = 137`, and the look-elsewhere table above is this record's answer to it.
