# JOIN-RATE-1, read: the record's reader damps flavour twice as fast as the paper's equation, and the paper's rate at the join's couplings is 1.534 times the record's coefficient

Stake `JOIN_RATE1_STAKE.md`, frozen at `c41d2a36`; amendment 1 (`JOIN_RATE1_AMEND1.md`). The instrument is on
`unify/join-rate1-run`, committed before any gate run (`f4db7b95`, with `cad7f4cf` and `4db2835b`). The gate records were
committed before any read (`f07497f9`). Lane W's certified kernel is `488faa8a`. Every read was made twice, in order, and the
bytes compared equal (`join_rate1_runs/READ_H.sha256`, `READ_C.sha256`).

**Line H: H-HALF.**
- `F_half = 0.50000000000000011`, which is `1.1e-16` from `1/2`, against `tol_H = 2^-50 = 8.9e-16`.
- At the same `c y^2`, the paper's Eq. (21) damps the tau's off-diagonal flavour element at half the rate the record's
  reader `kappa` applies.

**Line C: C-NONE**, by the paper's leading-order formula carried to the join's couplings.
- The rate of Eq. (97) at the unified coupling held flat is `gamma^fl / T = 7.4115e-3`, so `F_coup = 1.53446`.
- With the half, the product the three owed factors are asked for at a cell of one Planck length is

  ```
  X_1 = 1.34026 / (F_half F_coup) = F_y F_susy F_U = 1.7469 +- 1.0771   (lo 0.6698, hi 2.8240)
  ```

- The band holds `1`, so the product asked for is `1` within the band.

## The two lines, smallest piece first

1. **The reader is an operator with a rate.**
   - The walk's reader damps the part of the flavour state that mixes the tau with the other leptons, at the rate
     `kappa`. The record gives that rate as `c y^2 T` with `c = 4.83e-3`, the coefficient of Garbrecht, Glowna and
     Schwaller (`FRAME_JOIN1_STAKE.md` R3).
   - The operator is the one of Blanchet, Di Bari and Raffelt (`conformance/baryo/t5/lepto.py`). In that convention the
     mixing part damps at the full rate.
   - In the paper's own equation (21), the same coefficient damps the mixing part at half that rate.
   - Line H reads that transcription. The engine's read, the kernel and the integrator all carry their two forms exactly
     (gates below), and the ratio is `1/2`.
2. **The coefficient is a price in a regime.**
   - `4.83e-3` is the paper's Standard Model rate at `1e13` GeV.
   - At the join the couplings are the unified ones: `1/alpha_U = 25.179`, `g_U^2 = 0.49908`, and the top coupling
     `y_H = 0.57735`.
   - The paper's formula there gives `7.4115e-3`, which is `1.534` times larger.
3. **What is left.**
   - Together the half and the couplings give `0.5 x 1.534 = 0.767` of the record's coefficient.
   - A cell of one asks for `1.34026`. So the remaining factors, the tau Yukawa's own terms, the supersymmetric fields and
     the unified theory's states, are asked for `1.747`.
   - The paper's own next-order estimate, carried from its `G ~ 0.3` to the join's `G_l = 0.898`, sets a band of
     `+- 1.077` on that number.

## Line H

| quantity | value |
|---|---|
| `F_half = ((c/2)(y^2 + h_o^2)) / (c y^2)`, `h_o = 0` | `0.50000000000000011` (bits `3fe0000000000001`) |
| `|F_half - 1/2|` against `tol_H = 2^-50` | `1.110e-16` against `8.882e-16` |
| **branch** | **H-HALF** |

Printed beside, deciding nothing (`join_rate1_runs/READ_H.txt`):
- G-INT's fitted rate is `0.49999999998437650`, against the closed form `0.5` at `gamma h_tau^2 = 1`.
- The secondary uses amendment 1's PDG 2024 masses, `m_mu = 105.6583755` MeV and `m_tau = 1776.93` MeV.
  - `h_o / h_tau = 0.0594612`.
  - `(h_tau^2 + h_o^2) / h_tau^2 = 1.0035356`, so `F_half` there is `0.50176782`.
  - The held feedback's coefficient is `2 m_mu / m_tau = 0.11892`.
- The two literatures' off-diagonal coefficients in units of `c`:
  - `lepto.py`'s `Im Lambda_tau ~ 8e-3` gives `1.65631`;
  - Eq. (21) at `h_o = 0` gives `0.5`.

**What H-HALF states** (stake, section 5): the record's reader damps the tau's flavour coherence at twice the rate the
paper's Eq. (21) gives for the same `c y^2`. The physical reader is `F_half = 1/2` of the record's at fixed coefficient. That
is a statement about R3's substitution of `gamma^fl` into the operator of `lepto.py`.

## Line C

**The primary row.** It is the regime "the Standard Model's diagrams at the unified coupling held flat": `1/alpha_U =
25.179` at `M_U = 1.4938e16` GeV (RUNNING1, the row at tan beta 50), with `g1^2 = (3/5) g_U^2` and `h_t = y_H`.

| quantity | value |
|---|---|
| `g_U^2`, `g1^2` | `0.499081`, `0.299449` |
| `G_l`, `G_R` (fit (60) holds for `G` in `[0.01, 0.6]`) | `0.898347`, `0.598898` |
| Fig. 7's ratio `(g1^2 + 3 g2^2)` against Table 1 at `1e9` GeV (axis ticked `0.5` to `4.0`) | `1.55690` |
| `gamma^fl / T`, Eq. (97) | `7.41145e-3` |
| the same with (58) for the two t-channel terms | `8.47072e-3` |
| `F_coup` | `1.53446` |
| `d58`, `dNLO`, `d12`, `dmu` | `0.142923`, `0.598898`, `0.030909`, `0.010862` |
| `e_C` | `0.616586` |
| `X_1 = 1.34026 / (F_half F_coup)` | `1.74688` |
| `e`, `lo`, `hi` | `1.07710`, `0.66978`, `2.82398` |
| **branch** | **C-NONE** |

The branch test: C-UNDER (`hi < 1`) does not hold, nor C-OVER (`lo > 3`), C-SPAN (`hi > 3`) or C-RANGE (`lo > 1`). So
`lo <= 1 <= hi`, and C-NONE fires.

**What C-NONE states** (stake, section 3), by the paper's leading-order formula carried to the join's couplings: the
product `F_y F_susy F_U` that a cell of one Planck length asks for is `1` within the band. It is `1.747`, and its band is
`0.670` to `2.824`.

**The band is the paper's next order.**
- `dNLO = 0.20 x (G_l / 0.3) = 0.599` is the term from the paper's sentence: "for values of `G ~ 0.3`, one should expect to
  yield an accuracy of about 20%". It is carried to `G_l = 0.898` by its own scaling.
- The other three terms together come to `0.147`.
- Line C evaluates the leading-order result at `G ~ 0.9`, past the paper's condition `|p| >> sqrt(G) T` (page 17), and
  the band says so in its size.

**Printed beside, deciding no branch** (`join_rate1_runs/READ_C.txt`).

- **`T*_a`** at the located points, from their own `n'`: all at `1.35135e16` to `1.35149e16` GeV.
- **`X_a`** at the record's other points, each at the `T*` of its own located point (primary, then secondary):

  | `a` | `m_a` | `X_a`, primary | `X_a`, secondary |
  |---|---|---|---|
  | `1.08333` | `1.21224` | `1.58002 +- 0.97422` | `1.54067` |
  | `1.23667` | `1.03155` | `1.34451 +- 0.82901` | `1.31103` |
  | `1.26919` | `1` | `1.30339 +- 0.80365` (the point was run at the coefficient `1`; its located error `2.41e-4` is the cell's) | `1.27093` |
  | `0.9559` | `1.41992` | `1.85071 +- 1.14112` | `1.80462` |

- **The secondary row** is the MSSM's one-loop running continued above `M_U`, at `T*_1`.
  - `F_coup = 1.57365`, `e_C = 0.62997`, `X_1 = 1.70338 +- 1.07308` (lo `0.6303`, hi `2.7765`). It would fire C-NONE.
  - The scale band: `gamma / T = 7.5223e-3`, `7.6007e-3` and `7.6833e-3` at `pi T*`, `2 pi T*` and `4 pi T*`.
- **Three further rows.** Each would fire C-NONE:

  | row | `F_coup` | `X_1` | lo | hi |
  |---|---|---|---|---|
  | `1/alpha_U = 26.025` at `1.0437e16` (partners at 3 TeV) | `1.49579` | `1.79204` | `0.7211` | `2.8629` |
  | `1/alpha_U = 23.297` at `3.310e16` (partners at `M_Z`, the pilot's coupling) | `1.62939` | `1.64510` | `0.5529` | `2.7373` |
  | `h_t = 0.610` at `1/alpha_U = 25.179`, the continuation started from `(0.610, y_H, y_H)` | `1.54506` | `1.73490` | `0.6656` | `2.8042` |

- **The Standard Model's content carried to `T*`.** This is the paper's own running at `2 pi T*`. At every `T*` it gives
  `gamma / T = 4.7909e-3` to `4.7911e-3`, which is `0.992` of `4.83e-3`.
  - So of `F_coup = 1.534`, the Standard Model's own running from `1e13` GeV to the join moves the rate by less than
    `1 %`.
  - The rest is the unified coupling: `g_U^2 = 0.499` against the Standard Model's `g2^2 = 0.27` there.
- **The three line-J `T*`** (`1.77904e16`, `1.60671e16`, `1.38755e16`, at the coefficient `1`) are in the secondary row
  only: `gamma / T` at `2 pi T*` is `7.6330e-3`, `7.6209e-3` and `7.6038e-3`.

## Gates and plants

Every gate of both lines is GREEN (`join_rate1_runs/GATES.txt`), and 9 of 9 plants convict (`PLANTS.txt`).

| gate | read | verdict |
|---|---|---|
| G-INT | fitted `0.4999999999843765` against `0.5`: relative `3.1e-11`, against `1e-9` | GREEN |
| G-ENG-N | `n = 1` to `1024` at `kappa = 7.765403e-2`. Worst `|x_n - x0 e^(-kappa n)|` is `0.0515` of `A_n`; worst diagonal or trace move is `0.208` of `8 n u M`; `n_rel = 270`, and the worst relative error is `1.7e-4` of its bound. The largest `|y_j|` seen is `0.3` | GREEN |
| G-ENG-T | `115,200` kind-0 reads logged by `Ts.reads` on `k4006eaf44fc89530_t32` (`K = 2.8647238`); none differs from `read0` in any bit | GREEN |
| G-ENG-K | kernel `488faa8a`, `sxw_net(0, 0.5, 7.765403e-2)`: net `3f223ed7c97cc074`; the 32 `OUT` words equal the kernel-mode referee's | GREEN |
| G-SM-PIN | `5.19329e-3` at `1e7` GeV and `4.83225e-3` at `1e13` GeV, each within `0.005e-3` | GREEN |
| G-TABLE | `g1, g2, g3 = 0.393904, 0.576918, 0.688550` at `1e9` and `0.413551, 0.552028, 0.606153` at `1e12`, each within `0.0005`. Beside, gating nothing: `h_t = 0.6005797` and `0.5265134` against `0.600` and `0.526` | GREEN |
| G-ARITH | 174 values, host against referee; every one bit-equal (worst `0` of its bound) | GREEN |
| G-REC | 34 record strings, each found on its staked line | GREEN |

| plant | failing number | verdict |
|---|---|---|
| P-INT-HALF | fitted `0.99999999949678` against `0.5`, relative `1.0` | convicts |
| P-ENG-KAP2 | `x_10 = 0.0678229` against `0.0459995`, off by `0.02182` against `A_10 = 2.68e-15` | convicts |
| P-ENG-T | the first logged read differs in its bits | convicts |
| P-ENG-K | one `OUT` word moved to its next `f64` | convicts |
| P-MU | `5.27928e-3` at `1e7` | convicts |
| P-1790 | `5.20812e-3` at `1e7` | convicts |
| P-G1 | `g1 = 0.508528` at `1e9` against `0.394` | convicts |
| P-LOG10 | the host differs from the referee by `4.1e12` times the bound | convicts |
| P-REC | `25.178` not found on `RUNNING1_RESULTS.md` line 17 | convicts |

The stake's arithmetic, against the reads:
- The review's G-SM-PIN figures `5.1933e-3` and `4.8322e-3`, and its P-MU and P-1790 figures `5.2793e-3` and `5.2081e-3`,
  are the reads to their printed digits.
- The drafter's `n_rel = 270` is the read.
- P-ENG-KAP2's staked `0.0678` against `0.0460` is the read.
- The pilot's `7.8e-3` (at `1/alpha = 23.297`, `h_t^2 = 0.30`) sits beside the read's `7.87e-3` for the pilot's coupling
  with `h_t = y_H`, as `F_coup = 1.629` times `4.83e-3`.

## How the instrument was built

- **The referee** is `holon_unify::join_rate1` with the example `join_rate1_ref`, as section 4 names them.
- **G-ENG-T and the referee's side of G-ENG-K** run in `holon-kernel-ref`'s example `join_rate1_eng`. `holon-kernel-ref`
  depends on `holon-unify`, so `holon-unify` cannot call `Ts`. The example replays every logged read with
  `holon_unify::join_rate1::read0`.
- **The host** is `engine/kernel/join_rate1.mjs`. It reads every record number from its file and line, carries the same
  closed forms in the same operation order, and loads lane W's kernel itself.
- The gate record writes only the gates' own values. The reads' values were compared by G-ARITH and first written by
  the reads.
- **Two changes to the host before any read,** each committed alone:
  - the gate record's filter (`cad7f4cf`);
  - the gate run's exit status, which counted its own summary line among the plants (`4db2835b`, after the first gate run,
    which had every gate green and 9 of 9 plants convicting, and exited 1).

  No gate, tolerance or record number changed.

## What is owed beside it

From the stake's section 5, each a run of campaign 136:

- **`F_y`, `F_susy`, `F_U`.** Each is a ratio at `y = y_H`, and the read asks their product for `1.747 +- 1.077`.
  - `F_y` is the tau Yukawa's own terms beyond leading order.
  - `F_susy` is the MSSM's rate with the join's own Higgs `H_d` over the Standard Model's diagrams: the top terms out,
    `3 y_b^2 + y_tau^2` in, the higgsinos, sleptons and gauginos, the F-term quartics, and the supermultiplet
    susceptibility. Its first gate is this stake's G-SM-PIN, made by the same code with the superpartners removed.
  - `F_U` is the unified theory's plasma at `T*` over the MSSM's at the join's couplings held flat.
- **The rate at the join's `G`, past the paper's validity condition, at next order.** This is the term that sets the
  band (`dNLO = 0.599`).
- **The reader's convention, beside H-HALF.** It is carried to the records built on it, each by an amendment of its own
  and never by a quiet change of `c`:
  - the vendored model `conformance/baryo/t5/lepto.py` and its records;
  - the engine that transcribes it (`holon-baryo` `two_sector.rs`, `walk.rs`, `lib.rs`, `tests/eq0.rs`);
  - BARYO-REPRO-0 and OVERSHOOT-1;
  - FRAME-JOIN-1, CELL-WIDTH-1, RANK-JOIN-1 and THIRD-JOIN-1, which use `c`.

## Prior art

- The reader's rate and every coefficient of line C are Garbrecht, Glowna and Schwaller (arXiv:1303.5498). Their two
  Standard Model numbers, `5.19e-3` at `1e7` GeV and `4.83e-3` at `1e13` GeV, are reproduced by the instrument's
  transcription of their Eq. (97), (104) and (105), as `5.19329e-3` and `4.83225e-3`. That is a convergent finding,
  credited to them.
- The operator is Blanchet, Di Bari and Raffelt (hep-ph/0611337) and Blanchet, Di Bari, Jones and Marzola
  (arXiv:1112.4528), as `lepto.py` carries it.
