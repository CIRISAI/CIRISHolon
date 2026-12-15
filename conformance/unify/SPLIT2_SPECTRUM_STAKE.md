# SPLIT-SPECTRUM-2 stake: the finite boundary's scale `M` from electroweak breaking, with every coupling, the top, the Higgs and the coloured cut as outputs

**Revised after one adversarial review, 2026-12-15; freezes with the ruling on `B` (section 1).** The draft as reviewed is
`b4e94ec4` (`split_spectrum2_prefreeze/STAKE_DRAFT_as_reviewed.md`); the review is `split_spectrum2_prefreeze/REVIEW.md`
(B 2, M 5, S 3, N 2, FIX-THEN-FREEZE); every item is answered in one pass ("What the review changed", at the end).
Campaigns 87, 88, 136, with 73. No code for this stake exists; no spectrum has been run for it.

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`): above the meeting scale the
soft terms hold at `A = -M` and `m_1^2 + m_2^2 + m_3^2 = M^2` (`EndToEnd.Ruled.soft_hold`, `link_partner_scale`, ruled
2026-12-14); `GaugeCarryPaid.carry_paid` (`1/alpha_U = 8 pi` at the meeting scale, `b = 0` above); `ThirdShare.third_coupling`
and `Whole.lean` (`y_U = 1/sqrt 3`); `EndToEnd.wall_symmetry` (a breaking that gives the partners their masses carries
R-charge 2).

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-SOLVED-THEN-PREDICTED, M-OWED, M-REGIME, M-HOMOG,
M-IDLE-CALIBRATED-TIMEOUT. M-SOLVED-THEN-PREDICTED: `M` is read from electroweak breaking alone; `alpha_em`, which fixed `M`
in SPLIT-SPECTRUM-1, is an output here. M-OWED: the matching constant's number (section 2) and the ruling on `B`. M-LOOP-BLIND:
"loop" names the order of a running or a threshold; no holonomy is read. M-BARE-CHARGE: no charge is read. M-REGIME: every
number carries its regime (section 3). M-HOMOG: the only such word is the scheduler's path, `~/.local/bin`.
M-IDLE-CALIBRATED-TIMEOUT: the scheduler's `--timeout` kills a stuck job; no branch reads a time.

## Written with these numbers in view (all from the record, by hand, or the review's off-point checks; counting zero)

- SPLIT-SPECTRUM-1 (`split_spectrum1_runs/READ.txt` lines 112 to 119): at `M = 690.4957290111222` GeV (fixed by
  `alpha_em`), tan beta `49.057`, `Q = 1293.98`, `mu = 955.70`, `m_A = 212.99`, `B(Q) = 0.967` GeV (the value tree-level
  breaking asks there, `1.4e-3 M`); `M_t = 161.1334` at every `M` it read; `alpha_s +3.29 %`; C-FAIL. HIGGS-2 at that root:
  `109.99 +- 2.13` GeV (H-BELOW).
- `MATCHING_AT_THE_CELL.md` (`f363ef07`): `Delta = (C_A / 2 pi)[(8/3)(kappa_f - kappa_V) + (kappa_s - kappa_V)]`; its number
  waits on the gauge carrier's walk constant; the record holds `Delta = 0`.
- The review's off-point checks (`y_U = 0.5`, `0.45`, `1/alpha_U = 25`, `M_U = 2e16`, `Q = 1300`): the one-loop run moves
  `B` by `+1.08 M` and `+0.97 M` from `B_0 = -M`, so `B(Q)` lands within a few per cent of `M` of zero; `dB/d ln q ~ -0.097 M`
  per e-fold at the low end, so a factor 2 in `Q` moves `B` by about `0.067 M`.

**Forecast (counts zero):** line M fires ROOT-NONE-WITHIN (no sign change of `d` on the grid, the target inside the band
at some grid point); every output line then fires NOT-READ.

## 0. The spine and the record, read first

The ruling of 2026-12-14 ("Dont hold, rule and proceed, split spectrum is owed", `PARTNER_SCALE_NOTE.md` line 152;
`EndToEnd.Ruled.soft_hold`; `link_partner_scale`) holds, above `M*`, the trilinears at `A = -M` (`finite_trilinear`), each
leg's scalar masses on the sum rule (`sum_rule`, the split free: `split_free`) and the gaugino mass (`b = 0`). **Its words
do not cover the Higgs bilinear `B` or `mu`**: `PartnerScale.lean` carries neither, and SPLIT-SPECTRUM-1 says "Finiteness
also gives `B = -M` (the same source); `PartnerScale.lean` does not carry `B`, it is not used". With `B` free the two
breaking conditions fix `mu` and `B` at every `M`, and `M` is not fixed by them.

## 1. The ruling this stake waits on (one sentence, carried by the lead session)

Holonomics holds the Higgs bilinear at `B = -M` on `[M*, cell]`, as it holds the trilinears (the finite boundary's own
value, Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419, credited on the record). The stake freezes with it.

## 2. The boundary, the matching, and the conventions

At `M_h = 1.353e16` GeV: `1/alpha_U = 8 pi + Delta`, `Delta = 0` (the record's; `MATCHING_AT_THE_CELL.md` gives no number);
`y_t = y_b = y_tau = 1/sqrt 3`; `M_1/2 = M`, `A_0 = -M`, `m_16^2 = M^2/3`, `m_Hu^2 = m_Hd^2 = M^2/3` (SPLIT-SPECTRUM-1's staked
split); `B_0 = -M`; `mu > 0` (staked; `mu < 0` printed beside). **Regime of the boundary:** the light doublets' `B` equal to
the multiplet's `-M` at `M_h`, no threshold there, `Delta = 0`; beside, the read with `B_0 = -M (1 +- delta)`,
`delta = alpha_U C_A / (4 pi) = 1/(4 pi^2) = 0.0253` (SO(10), `C_A = 8`, the one-loop threshold's natural size), and with
`Delta = +-0.1, +-0.2`.

**Conventions (Martin, hep-ph/9709356, the record's definitions; the engine follows them):** soft Lagrangian
`-L ⊃ (1/2) M_a lambda lambda + (a_t u~ Q~ H_u + ...) + b H_u H_d + c.c.`, `a_t = A_t y_t`, `b = B mu`; the engine's
trilinear equation is Martin's (6.5.29) divided by `y_t`, term for term (`spectrum.rs` `d[9]`); the stop off-diagonal is
`m_t (A_t - mu cot beta)` (`build`); breaking (8.1.8), (8.1.9) with `-b cot beta`, `-b tan beta`, so `b > 0` and the sign of
`B` is the sign of `mu`. From (6.5.25) and (6.5.32): `16 pi^2 dB/dt = 6 y_t^2 A_t + 6 y_b^2 A_b + 2 y_tau^2 A_tau
+ 6 g_2^2 M_2 + (6/5) g_1^2 M_1`, `g_1` GUT-normalised.

## 3. Instrument and regime

- The spectrum and the couplings: SPLIT-SPECTRUM-1's `evaluate(s, M, sign, M_h, choice A, ...)` unchanged, except that the
  partner scale is settled further (below). One-loop soft equations on the engine's two-loop gauge and Yukawa running; tan
  beta from the tau jointly with `M`; the couplings at `M_Z` by SCAN-8PI-1's `flow_off`, `top_mass_off` with the species
  thresholds at the spectrum's masses, `m_S = T_SUSY`.
- **The breaking scale `Q_B`, continuous in `M`.** From `spectrum_from`'s state at its `q`, the fixed point
  `Q_B = sqrt(m_t1(Q_B) m_t2(Q_B))` is iterated with `spectrum::run_state` and a new `pub fn spectrum_at(state, q, tan beta,
  sign)` (the engine's private `build`, made reachable; nothing else changes) until `Q_B` moves by less than `1e-12`
  relative, at most 60 passes. Every quantity of line M is taken at `Q_B`.
- `B` from `B_0 = -M` at `M_h` to `Q_B` along the engine's own state: the nodes `t_k = ln M_h + k (ln Q_B - ln M_h)/n`,
  `n = ceil(|ln Q_B - ln M_h| / 0.02)`, the state at each node and half node by `run_state` from `M_h`, classical RK4 for
  `B` on those nodes. `B` feeds nothing back at one loop.
- Breaking at tree level at `Q_B`: `mu^2` the engine's `mu_squared`, `b_EW = (m_Hu^2 + m_Hd^2 + 2 mu^2) sin 2 beta / 2`.
- **Line M's quantities**, at each `M`: `r(M) = B_run(Q_B) / M`; the target `tau(M) = b_EW / (mu M)` (`mu > 0`); `d(M) =
  r - tau`; and the **band** `delta_r(M) = max over Q' in {Q_B/2, 2 Q_B} of |d(Q') - d(Q_B)|`, the spread of `d` when the
  breaking scale moves by two (both `B_run` and `tau` taken at `Q'`, the state run there by `run_state`): the missing
  orders' size by the scale variation, as HIGGS-2 took S2's rule; the two-loop soft terms, the one-loop tadpoles and
  `Delta_b` in the running are of that order and are not added.
- The grid: SPLIT-SPECTRUM-1's 97 points log-spaced on `[200, 5000]` GeV, each Ok or Err (Err as there, and any failure of
  the `Q_B` iteration). A sign change of `d` counts only between grid neighbours that are both Ok; it is bisected 60 times
  in `M`; a bisection midpoint that is Err ends that cell as a named non-root, printed.
- At a root: `1/alpha_em(M_Z)`, `sin^2 theta_W(M_Z)`, `alpha_s(M_Z)`, the run's top `M_t`; the Higgs by HIGGS-2's instrument
  (`examples/higgs2.rs`'s `assess`, copied, with its `sigma` and range); E8.
- Kernel tier: none (the masses engine; `HIGGS1_STAKE.md` section 5). The Rust in `holon-unify` is the instrument.

## 4. Gates (green before any line is read; each with its plant)

| gate | reads | plant, nonzero in the gate's observable |
|---|---|---|
| G-SPLIT1 | the split root recomputed (`M = 690.4957290111222`, `mu > 0`) by SPLIT-1's `evaluate`: `M`, tan beta, `Q`, `M_t`, `alpha_s`, `m_A` equal as strings to `split_spectrum1_runs/READ.txt` lines 113, 115 | P-SPLIT1: `M = 690.0` |
| G-BEW | at G-SPLIT1's point and its `q`, `b_EW / mu` prints `0.967` (READ.txt line 115), a regression of the identity `b_EW/mu = m_A^2 sin 2beta / (2 mu)` | P-BEW: `sin beta` for `sin 2 beta` |
| G-BTWIN | Yukawas off, one-loop gauge, `M = 1000`, `M_h` to `Q = 1000`: `B(Q) - B_0` against `sum_a c_a M (g_a^2(Q)/g_U^2 - 1) / (2 b_a)`, `c = (6/5, 6)`, `b = (33/5, 1)`, within `1e-6` relative | P-BTWIN: `c_2 = 3` |
| G-BMU | Yukawas on, at G-SPLIT1's boundary: `mu` by Martin (6.5.25) and `b` by (6.5.32) coded literally as two quantities from `mu_0 = 1000` GeV, `b_0 = -M mu_0` at `M_h` to `Q_B` on the same nodes; `b / mu` against `B_run` within `1e-6 M` (RK4 on one node grid: the two forms differ by the method's error, `h^4` with `h = 0.02` over 30 e-folds) | P-BMU: `6 y_t^2 A_t` written `3 y_t^2 A_t` in `B`'s equation |
| G-SIGN | at G-SPLIT1's point, the stop mass matrix's off-diagonal from `spectrum_at` equals `m_t (A_t - mu / tan beta)` from the state, to `1e-12` relative | P-SIGN: `+mu / tan beta` |
| G-QB | at G-SPLIT1's point and at the grid points `M = 400, 1000, 2500`: the `Q_B` iteration closes (`< 1e-12`) and `|d(M (1 + 1e-9)) - d(M)| <= 10^3 x 1e-9 |M d'(M)| + 1e-13` with `d'` by the difference at `+-1e-4` (continuity at the iteration's own scale) | P-QB: `Q_B` stopped at the engine's `1e-3` tolerance |
| G-BSTEP | at G-SPLIT1's point `B_run(Q_B)` with node step `0.02` and `0.01` differ by at most `1e-6 M` (three orders under the target `1.4e-3 M`) | P-BSTEP: one node for the whole run |
| G-H2 | HIGGS-2's G-EQ9 and G-BENCH strings (`109.8255`, `124.3610`; `123.588378`) on this build | P-H2: HIGGS-2's P-BENCH |
| G-CUT | E8 passes `3440` of `3851` | P-CUT: the gluino edge at `2000` |
| G-ROOT | at each root the bracket's `d` values have opposite signs and its width is at most `1e-12 M` after 60 halvings | P-ROOT: the bracket read at `1.01 M` |

## 5. Lines (exactly one branch per line, taken in the order written)

| line | read | branches |
|---|---|---|
| M | `d`, `delta_r` on the grid (`mu > 0`) | ROOT-IN (exactly one sign change of `d`; the root `M` bisected, with `|d| <= delta_r` there printed); ROOT-MANY (more than one: every root printed, the output lines read at each); ROOT-NONE-WITHIN (no sign change, and `|d| <= delta_r` at one or more Ok grid points: the target lies inside the band, each such `M` printed); ROOT-NONE-FAR (no sign change, and `|d| > delta_r` at every Ok grid point, including all Err) |
| E | `1/alpha_em(M_Z)` against `127.951 +- 0.009` | E-MET (HALF-1's `in_bar`, the record's 1 % rule for couplings and masses, `SCAN_EIGHT_PI1_STAKE.md` line 44); E-MISS; E-NOT-READ unless ROOT-IN or ROOT-MANY |
| W | `sin^2 theta_W(M_Z)` against `0.23122 +- 0.00004` | W-MET (`in_bar`); W-MISS; W-NOT-READ |
| S | `alpha_s(M_Z)` against `0.1179 +- 0.0009` | S-MET (`in_bar`); S-MISS; S-NOT-READ |
| T | the run's top `M_t` against `172.57 +- 0.29` (PDG 2024) | T-MET (`in_bar`, the record's 1 % rule); T-MISS; T-NOT-READ. The top is set by `y_U` and tan beta and moves with `M` only through the thresholds (`161.1334` at every `M` SPLIT-1 read) |
| H | the Higgs by HIGGS-2's instrument, `d_h = M_h - 125.25` against `sigma + 0.17` | H-OUT; H-TACH; H-MET; H-BELOW; H-ABOVE (HIGGS-2's order); H-NOT-READ |
| C | E8 | C-PASS; C-FAIL (each failing part named); C-NOT-READ |

Printed beside, deciding nothing: `r`, `tau`, `d`, `delta_r` at every Ok grid point; `d` at `Q_B/2` and `2 Q_B`; line M and
the output lines at `mu < 0` (the target `-tau`), at `s = 1/2`, at `M_h = 1.3529e16`, with `B_0 = -M (1 +- 0.0253)` and with
`Delta = +-0.1, +-0.2`; under ROOT-NONE-WITHIN, the outputs at the grid point of least `|d| / delta_r`, labelled as no root.

## 6. What each outcome states

- **ROOT-IN** (exactly `1` sign change): the finite boundary at `8 pi` with `B = -M` gives one scale from electroweak breaking
  at the measured `v`; the couplings, the top, the Higgs and the coloured cut are its outputs, each against its bar.
- **ROOT-NONE-WITHIN** (`0` sign changes, the target inside the band at `>= 1` grid point): the run carries `B` to within its
  own missing orders of what breaking asks; the scale is not fixed at this order, and the order that fixes it (two-loop soft
  terms, the one-loop potential at `Q_B`) is the run owed (88, 136).
- **ROOT-NONE-FAR** (`0` sign changes, the target outside the band at every grid point): with `B = -M` held to `M*`, breaking
  is not met at any `M`; what sets `B` at `Q` (the breaking of `Z_4^R`, R-charge 2, `EndToEnd.wall_symmetry`) is the run owed
  (87, 88, 136).
- No branch moves a row of the fair table; a proposal goes to the research lead.

## 7. Records

`conformance/unify/split_spectrum2_runs/`: `GATES.txt`, the planted reads, `READ_raw.txt` (twice, bytes compared),
`READ.txt`; results `SPLIT2_SPECTRUM_RESULTS.md`. Builds and runs:
`~/.local/bin/grace-sched run --owner holon --kind "split2 <what>" --peak 4 --priority low --wait 86400 --timeout 7200 -- nice -n 19 <cmd>`,
target `/home/emoore/CIRISHolon/.claude/target-higgs`.

## 8. Prior art

The finite boundary's soft terms including `B = -M`: Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419 (credited
in `PARTNER_SCALE_NOTE.md`). Radiative breaking with `B` fixed at the unification scale and the large-tan-beta tension it
meets: searched with generic terms before the results are written, with `PRIOR_ART.md` read line by line.

## What the review changed

1 (B): line M reads `d` against a derived band `delta_r` (the breaking scale moved by two), with ROOT-NONE-WITHIN and
ROOT-NONE-FAR in place of ROOT-NONE. 2 (B): `Q_B` settled to `1e-12` with `spectrum_at`; G-QB gates continuity; G-ROOT is a
bracket-width bar. 3 (M): `mu > 0` staked, `mu < 0` beside. 4 (M): G-BMU (Martin's `mu` and `b` coded literally, Yukawas on)
and G-SIGN with the convention table; G-CONV removed. 5 (M): G-BSTEP bounds `|Delta B| <= 1e-6 M`; G-ROOT and G-QB bars
derived. 6 (M): the draft's arithmetic dropped; the review's off-point numbers stated; forecast restated. 7 (M): the boundary's
regime stated; `B_0 = -M (1 +- 0.0253)` beside. 8 (S): the node grid stated. 9 (S): the Err rule stated. 10 (S): T's bar named
as the record's 1 % rule with its source, and T's weak dependence on `M` stated. 11, 12 (N): kept.
