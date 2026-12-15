# SPLIT-SPECTRUM-2 stake: the finite boundary's scale `M` from electroweak breaking, with every coupling, the top, the Higgs and the coloured cut as outputs

**DRAFT for review, 2026-12-15. Not frozen.** It freezes only after (i) one adversarial review answered in one pass and
(ii) the research lead's ruling on the Higgs bilinear `B` (section 1), which the lead session carries. Campaigns 87, 88,
136, with 73. No code for this stake exists; no spectrum has been run for it.

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`): above the meeting scale the
soft terms hold at `A = -M` and `m_1^2 + m_2^2 + m_3^2 = M^2` (`EndToEnd.Ruled.soft_hold`, `link_partner_scale`, ruled
2026-12-14); `GaugeCarryPaid.carry_paid` (`1/alpha_U = 8 pi` at the meeting scale, `b = 0` above); `ThirdShare.third_coupling`
and `Whole.lean` (`y_U = 1/sqrt 3`); `EndToEnd.wall_symmetry` (a breaking that gives the partners their masses carries
R-charge 2).

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-SOLVED-THEN-PREDICTED, M-OWED, M-REGIME, M-HOMOG,
M-IDLE-CALIBRATED-TIMEOUT. M-HOMOG: the only such word is the scheduler's path, `~/.local/bin`. M-IDLE-CALIBRATED-TIMEOUT: the
scheduler's `--timeout` kills a stuck job; no branch reads a time.
M-SOLVED-THEN-PREDICTED: `M` is solved by electroweak breaking alone; `alpha_em`, which fixed `M` in SPLIT-SPECTRUM-1, is
an output here and is not used to solve anything. M-OWED: the matching constant's number (section 2) and the ruling on `B`
are named. M-LOOP-BLIND: "loop" names the order of a running or a threshold; no holonomy is read. M-BARE-CHARGE: no charge
is read. M-REGIME: every number carries its regime (section 3).

## Written with these numbers in view (all from the record or by hand; counting zero)

- SPLIT-SPECTRUM-1 (`split_spectrum1_runs/READ.txt` lines 112 to 119): at `M = 690.4957290111222` GeV (fixed by
  `alpha_em`), tan beta `49.057`, `Q = 1293.98`, `mu = 955.70`, `m_A = 212.99`, `B(Q) = 0.967` GeV, the value tree-level
  electroweak breaking asks there; `alpha_s +3.29 %`; Eq. (9) `110.51` GeV; C-FAIL. HIGGS-2 at the root: `109.99 +- 2.13`
  GeV (H-BELOW).
- HALF-1: one common scale `796.62` GeV from `alpha_em` at `8 pi`.
- `MATCHING_AT_THE_CELL.md` (`f363ef07`): `Delta = (C_A / 2 pi)[(8/3)(kappa_f - kappa_V) + (kappa_s - kappa_V)]`; its
  number waits on the gauge carrier's walk constant; the record holds `Delta = 0`.
- Hand arithmetic, on no point of this stake: Martin's Eq. (6.5.32) with Eq. (6.5.25) gives `16 pi^2 dB/dt = 6 y_t^2 A_t
  + 6 y_b^2 A_b + 2 y_tau^2 A_tau + 6 g_2^2 M_2 + (6/5) g_1^2 M_1`. At the meeting scale with `A = -M`, `y^2 = 1/3`,
  `g^2 = 1/2`: `(-4 - 2/3 + 3 + 3/5) M = -1.07 M`, so `dB/dt = -6.8e-3 M`; carried over the `30` e-folds to `Q` it moves
  `B` by about `+0.2 M` at that rate: `B(Q)` near `-0.8 M`, against the `+-1` GeV order that breaking asks at tan beta
  `49` (`sin 2 beta = 0.041`).

**Forecast (counts zero):** line M fires ROOT-NONE; every later line fires NOT-READ.

## 0. The spine and the record, read first

The ruling of 2026-12-14 ("Dont hold, rule and proceed, split spectrum is owed", `PARTNER_SCALE_NOTE.md` line 152;
`EndToEnd.Ruled.soft_hold`; `link_partner_scale`) holds, above `M*`, the trilinears at `A = -M` (`finite_trilinear`),
each leg's scalar masses on the sum rule (`sum_rule`, the split `s` free: `split_free`) and the gaugino mass (`b = 0`).
**Its words do not cover the Higgs bilinear `B` or `mu`**: `PartnerScale.lean` carries neither. SPLIT-SPECTRUM-1 says the
same: "Finiteness also gives `B = -M` (the same source); `PartnerScale.lean` does not carry `B`, it is not used". With
`B` free, the two breaking conditions fix `mu` and `B` at every `M`, and `M` is not fixed by them.

## 1. The ruling this stake waits on (one sentence, carried by the lead session)

Holonomics holds the Higgs bilinear at `B = -M` on `[M*, cell]`, as it holds the trilinears (the finite boundary's own
value, Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419, already credited on the record). The stake freezes
with that ruling given, and does not freeze without it.

## 2. The boundary and the matching

At `M_h = 1.353e16` GeV (HALF-1's; `1.3529e16` printed beside): `1/alpha_U = 8 pi + Delta`, `Delta = 0`, the record's
value, as `MATCHING_AT_THE_CELL.md` gives no number (its closed form printed beside the read, its number owed:
campaigns 136, 130); `y_t = y_b = y_tau = 1/sqrt 3`; `M_1/2 = M`, `A_0 = -M`, `m_16^2 = M^2/3`, `m_Hu^2 = m_Hd^2 = M^2/3`
(SPLIT-SPECTRUM-1's staked split `s = 1/3`; `s = 1/2` printed beside); `B_0 = -M` (section 1).

## 3. Instrument and regime

- The spectrum and the couplings: SPLIT-SPECTRUM-1's `evaluate(s, M, sign, M_h, choice A, ...)` unchanged (one-loop soft
  equations on the engine's two-loop gauge and Yukawa running; `Q = sqrt(m_t1 m_t2)`; tan beta from the tau jointly with
  `M`; tree-level breaking; the couplings at `M_Z` by SCAN-8PI-1's `flow_off`, `top_mass_off` with the species
  thresholds at the spectrum's masses, `m_S = T_SUSY`).
- `B` run from `B_0 = -M` at `M_h` to `Q` by Martin's Eqs. (6.5.25) and (6.5.32) (hep-ph/9709356, the record's
  definitions of the one-loop MSSM equations, `SPECTRUM1_STAKE.md` E2), in the engine's conventions (the engine's
  trilinear equation is Martin's (6.5.29) divided by `y_t`, term for term: `spectrum.rs` `d[9]`), along the engine's own
  state: RK4 in `ln q` with the engine's step `0.02`, the state at each node and half node by `spectrum::run_state`.
  `B` does not feed back into the state at one loop.
- Breaking at tree level, Martin Eqs. (8.1.8) to (8.1.10): `mu^2` the engine's `mu_squared`; `b_EW = Bmu = (m_Hu^2 +
  m_Hd^2 + 2 mu^2) sin 2 beta / 2 > 0`.
- **Line M's function**, for each sign `sigma = +-1` of `mu`: `F_sigma(M) = B_run(Q) sigma |mu| - b_EW`, zero exactly when
  the run's `B` meets the breaking with that sign of `mu`. The scale `M` is a root of `F_+` or `F_-`.
- The grid: SPLIT-SPECTRUM-1's 97 points log-spaced on `[200, 5000]` GeV, each Ok or Err (Err as there); a root is a sign
  change of `F_sigma` between adjacent Ok points, bisected 60 times in `M`.
- At a root: `1/alpha_em(M_Z)`, `sin^2 theta_W(M_Z)`, `alpha_s(M_Z)`, the top `M_t` from the run; the Higgs by HIGGS-2's
  instrument (`examples/higgs2.rs`'s `assess`, copied, with its per-point `sigma` and range); E8.
- Kernel tier: none (the masses engine; `HIGGS1_STAKE.md` section 5). The Rust in `holon-unify` is the instrument.

## 4. Gates (green before any line is read; each with its plant)

| gate | reads | plant, nonzero in the gate's observable |
|---|---|---|
| G-SPLIT1 | the split root recomputed (`M = 690.4957290111222`, `mu > 0`): `M`, tan beta, `Q`, `M_t`, `alpha_s`, `m_A` equal as strings to `split_spectrum1_runs/READ.txt` lines 113, 115 | P-SPLIT1: `M = 690.0` |
| G-BEW | at G-SPLIT1's point, `b_EW / mu` prints `0.967` at three decimals (READ.txt line 115, `B(Q) = 0.967`) | P-BEW: `sin beta` for `sin 2 beta` |
| G-BTWIN | Yukawas off, one-loop gauge (`Opts { two_loop_gauge: false, yukawa: false }`), `M = 1000`, from `M_h` to `Q = 1000`: `B(Q) - B_0` against the analytic `sum_a c_a M (g_a^2(Q)/g_U^2 - 1) / (2 b_a)`, `c = (6/5, 6)`, `b = (33/5, 1)` (each `g_a^4 dt = 8 pi^2 dg_a^2 / b_a`, `M_a / g_a^2` constant), within `1e-6` relative (SPECTRUM-1's P-Y0 bar) | P-BTWIN: `c_2 = 3` |
| G-CONV | at G-SPLIT1's point, `d A_t / d ln q` by the engine (central difference of `run_state` over `+-0.01` in `ln q`) against Martin's (6.5.29) form `(12 y_t^2 A_t + 2 y_b^2 A_b + 32/3 g_3^2 M_3 + 6 g_2^2 M_2 + 26/15 g_1^2 M_1) / 16 pi^2` from the state, within `1e-4` relative (the difference's `h^2` error) | P-CONV: Martin's gaugino terms with their sign flipped |
| G-BSTEP | at G-SPLIT1's point `B(Q)` with the step `0.02` and `0.01` differ by at most `1e-6` relative | P-BSTEP: one step for the whole run |
| G-H2 | HIGGS-2's G-EQ9 and G-BENCH strings (`109.8255`, `124.3610`; `123.588378`) on this build | P-H2: HIGGS-2's P-BENCH |
| G-CUT | E8 passes `3440` of `3851` | P-CUT: the gluino edge at `2000` |
| G-ROOT | at each root `|F_sigma| <= 1e-6 b_EW` | P-ROOT: the residual read at `1.01 M` |

## 5. Lines (exactly one branch per line)

| line | read | branches |
|---|---|---|
| M | the roots of `F_+` and `F_-` on the grid | ROOT-IN (exactly one root over both signs; `M`, its sign and the spectrum printed); ROOT-MANY (more than one: every root printed, lines E to C read at each and each one's branches printed); ROOT-NONE (no sign change of either among the Ok points, including all Err) |
| E | `1/alpha_em(M_Z)` against `127.951 +- 0.009` | E-MET (HALF-1's `in_bar`, `[0.99 v, 1.01 v]` meets `[c - s, c + s]`); E-MISS; E-NOT-READ under ROOT-NONE |
| W | `sin^2 theta_W(M_Z)` against `0.23122 +- 0.00004` | W-MET (`in_bar`); W-MISS; W-NOT-READ |
| S | `alpha_s(M_Z)` against `0.1179 +- 0.0009` | S-MET (`in_bar`); S-MISS; S-NOT-READ |
| T | the run's top `M_t` against `172.57 +- 0.29` (PDG 2024) | T-MET (`in_bar`); T-MISS; T-NOT-READ |
| H | the Higgs by HIGGS-2's instrument, `d = M_h - 125.25` against `sigma + 0.17` | H-OUT; H-TACH; H-MET; H-BELOW; H-ABOVE (HIGGS-2's order); H-NOT-READ |
| C | E8 | C-PASS; C-FAIL (each failing part named); C-NOT-READ |

Printed beside, deciding nothing: `F_+` and `F_-` over the grid, `B_run(Q) / M` at every Ok point; the lines at `s = 1/2`,
at `M_h = 1.3529e16`, and with `Delta = +-0.1, +-0.2`; `MATCHING_AT_THE_CELL.md`'s closed form.

## 6. What each outcome states

- **ROOT-IN** (exactly `1` root): the finite boundary at `8 pi` with `B = -M` gives one scale from electroweak breaking at the measured
  `v`, and the couplings, the top, the Higgs and the coloured cut are its outputs, each read against its bar.
- **ROOT-NONE** (`0` sign changes of `F_+` and of `F_-` on the grid): with `B = -M` held to `M*`, the one-loop run does
  not carry `B` to the value breaking asks at tan beta near `49` at any `M` on the grid; the scale of the partners is then not set by breaking on this boundary, and what sets
  `B` at `Q` (the breaking of `Z_4^R`, R-charge 2, `EndToEnd.wall_symmetry`) is the run owed (87, 88, 136).
- No branch moves a row of the fair table; a proposal goes to the research lead.

## 7. Records

`conformance/unify/split_spectrum2_runs/`: `GATES.txt`, the planted reads, `READ_raw.txt` (twice, bytes compared),
`READ.txt`; results `SPLIT2_SPECTRUM_RESULTS.md`. Builds and runs:
`~/.local/bin/grace-sched run --owner holon --kind "split2 <what>" --peak 4 --priority low --wait 86400 --timeout 7200 -- nice -n 19 <cmd>`,
target `/home/emoore/CIRISHolon/.claude/target-higgs`.

## 8. Prior art

The finite boundary's soft terms including `B = -M`: Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419
(credited in `PARTNER_SCALE_NOTE.md`). Radiative breaking with `B` fixed at the unification scale, and the large-tan-beta
tension it meets: searched with generic terms before the results are written, with `PRIOR_ART.md` read line by line.
