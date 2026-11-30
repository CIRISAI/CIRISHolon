# RUNNING1_RESULTS: the three couplings at two loops, against the frame's epoch

Stake: `conformance/unify/RUNNING1_STAKE.md` (commit `da126756`), committed before any code. Instrument: `engine/crates/holon-unify/src/running.rs`; tests and the printed run: `tests/running.rs` (`cargo test -p holon-unify --test running -- --nocapture`, 13 tests pass, plus the 8 built tests).

## The result

At the staked point (superpartners at 3 TeV, tan beta 50, PDG 2024 inputs) the electroweak pair meets at `M_U = 1.0437e16` GeV, with common `1/alpha_U = 26.025`, and `alpha_3` is on the meeting point: `1/alpha_3 = 25.899`, `D = 1/alpha_3 - 1/alpha_U = -0.127` (`-0.49 %`), against the staked band `|D| <= 0.69`. The mismatch stake is met by a factor 5.4. The scale is `1.0437e16`, `0.84` of the epoch's lower edge `1.25e16`: the verdict is **MISS-SCALE-LOW**, and the whole of the miss is the position along the energy axis, not the three couplings' agreement.

The proton lifetime at `M_U` with the bare formula (`k = 1`, `alpha_inv = 26.025`): `2.31e35` years, `9.6` times the Super-Kamiokande `e+ pi0` limit `2.4e34`.

The scale moves with the superpartner scale and passes through the epoch: the meeting is inside `[1.25e16, 1.85e16]` for `m_S` between `522 GeV` and `1724 GeV` (bisected: `M_U = 1.85e16` at `m_S = 5.22e2`, `1.25e16` at `1.724e3`). Across that interval `D` runs from `+0.28` to `-0.04`: the mismatch is inside the band at every point of it.

## Table (tan beta 50, DR-bar at m_S, two loops, Yukawa terms)

| `m_S` | `M_U` (GeV) | `1/alpha_U` | `1/alpha_3` | `D` | `D / (1/alpha_U)` | against the stake | `tau_p(M_U)`, k = 1 |
|---|---|---|---|---|---|---|---|
| 1 TeV | 1.4938e16 | 25.179 | 25.301 | +0.122 | +0.48 % | inside the epoch, `D` inside | 9.05e35 yr |
| **3 TeV (staked)** | **1.0437e16** | **26.025** | **25.899** | **-0.127** | **-0.49 %** | **MISS-SCALE-LOW**, `D` inside | **2.31e35 yr** |
| 10 TeV | 7.0727e15 | 26.944 | 26.547 | -0.397 | -1.47 % | below the epoch, `D` inside | 5.21e34 yr |

The same at `m_S = 3 TeV`, the reader's range of `tan beta`: `45`: `M_U = 1.0583e16`, `D = -0.101` (`tau_p = 2.43e35`); `55`: `M_U = 1.0149e16`, `D = -0.177` (`tau_p = 2.07e35`). The Yukawa couplings at `M_U` (tan beta 50, 3 TeV): `y_t = 0.610`, `y_b = 0.676`, `y_tau = 0.597`.

Scan of `m_S` at tan beta 50 (secondary rows):

| `m_S` (GeV) | `M_U` | `1/alpha_U` | `D` |
|---|---|---|---|
| 91.2 | 3.310e16 | 23.297 | +0.671 |
| 300 | 2.222e16 | 24.240 | +0.397 |
| 500 | 1.877e16 | 24.640 | +0.280 |
| 1000 | 1.494e16 | 25.179 | +0.122 |
| 1500 | 1.308e16 | 25.492 | +0.030 |
| 2000 | 1.191e16 | 25.714 | -0.035 |
| 3000 | 1.044e16 | 26.025 | -0.127 |
| 5000 | 8.84e15 | 26.416 | -0.242 |
| 10000 | 7.07e15 | 26.944 | -0.397 |
| 30000 | 4.97e15 | 27.774 | -0.642 |
| 100000 | 3.39e15 | 28.677 | -0.908 |

`D` crosses zero near `m_S = 1.6` TeV, where `M_U = 1.26e16`: at that superpartner scale the three couplings meet exactly and at the lower edge of the epoch.

## What each term does at 3 TeV

| variant | `M_U` (GeV) | `1/alpha_U` | `D` |
|---|---|---|---|
| staked | 1.0437e16 | 26.025 | -0.127 |
| no DR-bar conversion | 9.812e15 | 26.094 | -0.142 |
| no Yukawa terms in the gauge equations | 1.1031e16 | 25.807 | -0.012 |
| top term halved | 1.0508e16 | | -0.108 |

The Yukawa terms (top, bottom, tau at tan beta 50) lower `M_U` by `5.4 %` and move `D` by `-0.115`; the conversion raises `M_U` by `6.4 %`. The two-loop gauge terms alone take the one-loop `D(3 TeV) = -0.85` to `-0.012`: the `+0.84` of the two-loop gauge shift is the same number as the PDG `Delta_3^(2) = -0.82` read on `alpha_3^-1`.

## Plants (all hold)

- **P-SM** (Standard Model alone, two loops, top term): `alpha_1 = alpha_2` at `1.09e13` GeV (stake: below `1.25e16`); spread of `1/alpha_i` at `1.35e16` is `45.751 - 37.521 = 8.23` (stake: above 6); `D = -4.90` there (stake: `|D| > 0.69`). It does not meet.
- **P-swap** (`b_1 <-> b_2`): no crossing; `1/alpha_2` reaches a pole below `1e16` GeV first (`run_two_loop` refuses at `1e16` with a pole); the run reports NO-MEET, outside the range.
- **P-top** (top term of the gauge equations halved): `1/alpha_3` at `1.35e16` falls by `0.0331` (stake: `[0.02, 0.07]`); `M_U` moves `1.0437e16 -> 1.0508e16`.

## Reproductions of published two-loop numbers (tests)

- PDG 2024 (`Grand Unified Theories`, Eqs. 93.9, 93.10): gauge-only MSSM from `M_Z`, `alpha_s(M_Z)` predicted from exact unification: one loop in `[0.116, 0.118]` (`0.117`), two loops in `[0.127, 0.131]` (`0.129`). Passes.
- Langacker and Polonsky (hep-ph/9210235) Table 5b, `sin^2 theta_W = 0.2324`, `1/alpha = 127.9`: one loop in `[0.111, 0.115]` (`0.113`), two loops in `[0.123, 0.127]` (`0.125`). Passes.
- Coefficients match Martin–Vaughn Eqs. 4.4–4.5 entry by entry and the Langacker–Polonsky Table 3 decimals; the one-loop mode equals `run_one_loop` and `run_with_threshold` to `1e-6`; the integrator is additive across a midpoint to `1e-6`; halving the step moves `M_U` by under `1e-4` relative.

## What the run is and is not

The run fixes tree-level Yukawa matching (no `Delta_b`), one common `m_S` with a step threshold, and no high-scale threshold. The first and the last are where the reported `D` and `M_U` can move: `Delta_b` changes `y_b` and with it the `D` shifts listed (the bottom term at tan beta 50 is a visible part of the `-0.115`); a GUT-scale threshold adds directly to `D`. The staked scale `3 TeV` sits `0.53` e-folds above the `1.724` TeV at which `M_U` leaves the epoch from above.
