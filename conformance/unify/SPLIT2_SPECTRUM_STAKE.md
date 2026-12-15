# SPLIT-SPECTRUM-2 stake: the partner scale on the finite boundary, two lines side by side: H (the Higgs bilinear held with the soft terms, the scale from electroweak breaking) and E (the bilinear and `mu` from breaking, the scale from `alpha_em` with the matching constant)

**DRAFT 3 for review, 2026-12-15. Not frozen.** Draft 1 (`b4e94ec4`) was reviewed once
(`split_spectrum2_prefreeze/REVIEW.md`, FIX-THEN-FREEZE) and answered in draft 2 (`9bcd158f`, `3d7fac6c`). The lead session's
instruction of 2026-12-15 restructures it into two lines read side by side and stakes it without waiting for the ruling
on `B` (the ruling question goes to the research lead as one sentence, section 1). This draft goes to one fresh review,
fixes in one pass, then the freeze, committed alone. Campaigns 87, 88, 136, with 73. No code for this stake exists.
**Disclosed: line E's root search was run before this draft** (`matching_carrier_runs/SCALE.txt`, `5942e780`: no root at
either candidate matching constant, at one common scale and on SPLIT-1's grid); line E is staked as its replay on this
stake's instrument, and its forecast is that seen result.

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`, the soft terms at `A = -M` and the
sum rule, ruled 2026-12-14, `EndToEnd.Ruled.soft_hold`); `GaugeCarryPaid.carry_paid` (`1/alpha_U = 8 pi` at the meeting
scale, `b = 0` above); `ThirdShare.third_coupling` and `Whole.lean` (`y_U = 1/sqrt 3`); `EndToEnd.wall_symmetry` (of the
breakings that lift the soft terms, exactly R-charge `2` keeps dimension four forbidden, and it opens `16^4` and `10 10`).

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-SOLVED-THEN-PREDICTED, M-OWED, M-REGIME, M-HOMOG,
M-IDLE-CALIBRATED-TIMEOUT. M-SOLVED-THEN-PREDICTED: line H's `M` is read from breaking alone (`alpha_em` an output); line
E's search was run before the draft and is disclosed above. M-OWED: the gauge carrier's own loop (the matching constant's
number) and the ruling on `B`. M-LOOP-BLIND: "loop" names the order of a running or a threshold; no holonomy is read.
M-BARE-CHARGE: no charge is read. M-REGIME: every number carries its regime. M-HOMOG: the only such word is the
scheduler's path, `~/.local/bin`. M-IDLE-CALIBRATED-TIMEOUT: the scheduler's `--timeout` kills a stuck job; no branch
reads a time.

## Written with these numbers in view (counting zero)

- SPLIT-SPECTRUM-1 (`split_spectrum1_runs/READ.txt` lines 112 to 119): at `M = 690.4957290111222` GeV (fixed by `alpha_em`
  at `Delta = 0`), tan beta `49.057`, `Q = 1293.98`, `mu = 955.70`, `m_A = 212.99`, `B(Q) = 0.967` GeV (breaking's value,
  `1.4e-3 M`); `M_t = 161.1334` at every `M`; `alpha_s +3.29 %`; C-FAIL. HIGGS-2 there: `109.99 +- 2.13` GeV.
- MATCHING-CARRIER (`MATCHING_CARRIER_RESULTS.md`): the gauge carrier's own loop undefined on the walk; `Delta = -4/pi` (the
  word's form) or `-56/(3 pi)` (the selectron's form); with either, no root of `1/alpha_em(M_Z) = 127.951` at one common
  scale on `[300, 5000]` GeV or on SPLIT-1's grid (69 Ok, 28 Err; 60 Ok, 37 Err).
- The first review's off-point checks: the one-loop run moves `B` by `+1.08 M`, `+0.97 M` from `B_0 = -M`, so `B(Q)` lands
  within a few per cent of `M` of zero; a factor 2 in `Q` moves `B` by about `0.067 M`.

**Forecast (counts zero):** line H-ROOT fires NO-ROOT-WITHIN (the outputs NOT-READ); line E-ROOT fires NO-ROOT at both
candidates (the outputs NOT-READ).

## 0. The spine and the record, read first; where `mu` and `B` come from

- The ruling of 2026-12-14 ("Dont hold, rule and proceed, split spectrum is owed", `PARTNER_SCALE_NOTE.md` line 152;
  `link_partner_scale`) holds, above `M*`, the trilinears at `A = -M`, the scalar masses on the sum rule and the gaugino
  mass. **Its words do not cover the Higgs bilinear `B` or `mu`.**
- **`mu` comes from the breaking of `Z_4^R`.** `EndToEnd.wall_symmetry`: the one `Z_4^R` forbids the soft terms and the
  `10 10` term; the breaking of R-charge `2` opens `10 10`, so `mu`, the coefficient of `10 10`'s light doublets, exists
  only at the breaking and its size is the breaking's. The record does not give that size (campaign 87). **`B` belongs to
  `mu`**: `b = B mu` is the soft partner of the same `10 10` term, opened by the same breaking.
- Line H takes `B` held with the other soft terms at `B = -M` (the finite boundary's value; `PRIOR_ART.md` C80 credits
  Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419, for `A = -M`, `m^2 = M^2/3`; the same source gives
  `B = -M`), and `|mu|` from breaking. Line E takes `B` and `mu` both from breaking, as SPLIT-SPECTRUM-1 did.

## 1. The ruling asked (one sentence, to the research lead)

Does holonomics hold the Higgs bilinear at `B = -M` on `[M*, cell]`, as it holds the trilinears? Line H reads under
`B = -M`; its branches are stated as that line's, and no row moves without the ruling.

## 2. The common boundary and conventions

At `M_h = 1.353e16` GeV: `y_t = y_b = y_tau = 1/sqrt 3`; `M_1/2 = M`, `A_0 = -M`, `m_16^2 = M^2/3`, `m_Hu^2 = m_Hd^2 = M^2/3`
(SPLIT-1's staked split); `mu > 0` (staked; `mu < 0` beside); tan beta from the tau jointly with `M` (SPLIT-1's choice A).
**Conventions** (Martin, hep-ph/9709356, the record's definitions; the engine follows them): `-L ⊃ (1/2) M_a lambda lambda
+ (a_t u~ Q~ H_u + ...) + b H_u H_d + c.c.`, `a_t = A_t y_t`, `b = B mu`; the engine's trilinear equation is Martin's
(6.5.29) divided by `y_t` (`spectrum.rs` `d[9]`); the stop off-diagonal `m_t (A_t - mu cot beta)`; breaking (8.1.8) and
(8.1.9) with `b > 0` and the sign of `B` the sign of `mu`; from (6.5.25), (6.5.32): `16 pi^2 dB/dt = 6 y_t^2 A_t + 6 y_b^2
A_b + 2 y_tau^2 A_tau + 6 g_2^2 M_2 + (6/5) g_1^2 M_1`.

## 3. Line H: `B = -M`, the scale from breaking

- `1/alpha_U = 8 pi` (the record's `Delta = 0`; the candidates beside), `B_0 = -M`. Regime: the light doublets' `B` equal to
  the multiplet's `-M` at `M_h`, no threshold; beside, `B_0 = -M (1 +- 0.0253)` (`alpha_U C_A / (4 pi)`, SO(10)).
- **The breaking scale `Q_B`, continuous in `M`**: from `spectrum_from`'s state, `Q_B = sqrt(m_t1(Q_B) m_t2(Q_B))` iterated
  with `spectrum::run_state` and a new `pub fn spectrum_at(state, q, tan beta, sign)` (the engine's private `build` made
  reachable; nothing else changes) to `1e-12` relative, at most 60 passes.
- `B` from `M_h` to `Q_B` along the engine's state: nodes `t_k = ln M_h + k (ln Q_B - ln M_h)/n`, `n = ceil(|ln Q_B - ln
  M_h| / 0.02)`, the state at nodes and half nodes by `run_state` from `M_h`, classical RK4 for `B`.
- At `Q_B`: `r(M) = B_run / M`; the target `tau(M) = b_EW / (mu M)`, `b_EW = (m_Hu^2 + m_Hd^2 + 2 mu^2) sin 2 beta / 2`, `mu`
  by the engine's `mu_squared` (breaking gives `|mu|`, (8.1.8) and (8.1.9) with the tau's tan beta); `d(M) = r - tau`.
  `d = 0` is the same statement as the tan beta breaking gives with `B = -M` equal to the tau's.
- **The band** `delta_r(M) = max over Q' in {Q_B/2, 2 Q_B} of |d(Q') - d(Q_B)|` (both `B_run` and `tau` at `Q'`): the
  missing orders' size by the scale variation, as HIGGS-2 took S2's rule.
- The grid: SPLIT-1's 97 points log-spaced on `[200, 5000]` GeV, Ok or Err (as there, or a failed `Q_B` iteration); a sign
  change of `d` counts only between grid neighbours both Ok; 60 halvings in `M`; a midpoint that is Err ends the cell as a
  named non-root.

## 4. Line E: `B` and `mu` from breaking, the scale from `alpha_em` with the matching constant

`1/alpha_U = 8 pi + Delta` with each of MATCHING-CARRIER's candidates, `Delta_a = -4/pi` and `Delta_b = -56/(3 pi)` (no
other value is staked: the record defines no third), and SPLIT-1's line M exactly as SPLIT-1 reads it (the root of
`1/alpha_em(M_Z) = 127.951` on its grid, 60 halvings). `Delta = 0` printed beside (SPLIT-1's root).

## 5. The outputs, at every root of either line

`1/alpha_em(M_Z)`, `sin^2 theta_W(M_Z)`, `alpha_s(M_Z)` and the run's top `M_t` (SCAN-8PI-1's `flow_off`, `top_mass_off`
with the species thresholds at the spectrum's masses); the Higgs by HIGGS-2's instrument (`examples/higgs2.rs`'s `assess`,
copied, with its `sigma` and range); E8. Kernel tier: none (the masses engine; `HIGGS1_STAKE.md` section 5).

## 6. Gates (green before any line is read; each with its plant)

| gate | reads | plant, nonzero in the gate's observable |
|---|---|---|
| G-SPLIT1 | SPLIT-1's root recomputed (`M = 690.4957290111222`, `mu > 0`): `M`, tan beta, `Q`, `M_t`, `alpha_s`, `m_A` equal as strings to `split_spectrum1_runs/READ.txt` lines 113, 115 | P-SPLIT1: `M = 690.0` |
| G-E0 | line E's search at `Delta = 0` returns exactly SPLIT-1's root string `690.4957290111222` | P-E0: `Delta = 1e-3` |
| G-BEW | at G-SPLIT1's point and `q`, `b_EW / mu` prints `0.967` (READ.txt line 115), a regression of `b_EW/mu = m_A^2 sin 2beta / (2 mu)` | P-BEW: `sin beta` for `sin 2 beta` |
| G-BTWIN | Yukawas off, one-loop gauge, `M = 1000`, `M_h` to `Q = 1000`: `B(Q) - B_0` against `sum_a c_a M (g_a^2(Q)/g_U^2 - 1) / (2 b_a)`, `c = (6/5, 6)`, `b = (33/5, 1)`, within `1e-6` relative | P-BTWIN: `c_2 = 3` |
| G-BMU | Yukawas on, at G-SPLIT1's boundary: `mu` by (6.5.25) and `b` by (6.5.32) coded literally from `mu_0 = 1000` GeV, `b_0 = -M mu_0` at `M_h` to `Q_B` on the same nodes; `b / mu` against `B_run` within `1e-6 M` | P-BMU: `6 y_t^2 A_t` as `3 y_t^2 A_t` in `B`'s equation |
| G-SIGN | at G-SPLIT1's point the stop matrix's off-diagonal from `spectrum_at` equals `m_t (A_t - mu / tan beta)`, to `1e-12` relative | P-SIGN: `+mu / tan beta` |
| G-QB | at G-SPLIT1's point and `M = 400, 1000, 2500`: the `Q_B` iteration closes (`< 1e-12`) and `|d(M (1 + 1e-9)) - d(M)| <= 10^3 x 1e-9 |M d'(M)| + 1e-13`, `d'` by the difference at `+-1e-4` | P-QB: `Q_B` stopped at the engine's `1e-3` |
| G-BSTEP | at G-SPLIT1's point `B_run(Q_B)` with node step `0.02` and `0.01` differ by at most `1e-6 M` | P-BSTEP: one node for the whole run |
| G-H2 | HIGGS-2's G-EQ9 and G-BENCH strings (`109.8255`, `124.3610`; `123.588378`) on this build | P-H2: HIGGS-2's P-BENCH |
| G-CUT | E8 passes `3440` of `3851` | P-CUT: the gluino edge at `2000` |
| G-ROOT | at each root the bracket's values have opposite signs and its width is at most `1e-12 M` | P-ROOT: the bracket read at `1.01 M` |

## 7. Lines (exactly one branch per line, in the order written)

| line | read | branches |
|---|---|---|
| H-ROOT | `d`, `delta_r` on the grid | ROOT-IN (exactly one sign change; the root bisected); ROOT-MANY (more than one; the outputs read at each); NO-ROOT-WITHIN (no sign change, `|d| <= delta_r` at one or more Ok grid points, each printed); NO-ROOT-FAR (no sign change, `|d| > delta_r` at every Ok point, including all Err) |
| E-ROOT (a), E-ROOT (b) | the roots of `1/alpha_em(M_Z) = 127.951` on the grid at `Delta_a`, `Delta_b` | ROOT-IN; ROOT-MANY; NO-ROOT (no sign change among grid neighbours both Ok, including all Err) |
| at each root of each line: E | `1/alpha_em(M_Z)` against `127.951 +- 0.009` (line H only; line E solves it) | E-MET (HALF-1's `in_bar`, the record's 1 % rule, `SCAN_EIGHT_PI1_STAKE.md` line 44); E-MISS; NOT-READ without a root |
| W | `sin^2 theta_W(M_Z)` against `0.23122 +- 0.00004` | W-MET (`in_bar`); W-MISS; NOT-READ |
| S | `alpha_s(M_Z)` against `0.1179 +- 0.0009` | S-MET (`in_bar`); S-MISS; NOT-READ |
| T | the run's top `M_t` against `172.57 +- 0.29` (PDG 2024) | T-MET (`in_bar`, the record's 1 % rule); T-MISS; NOT-READ (the top is set by `y_U` and tan beta, moving with `M` only through the thresholds) |
| H | the Higgs by HIGGS-2, `d_h = M_h - 125.25` against `sigma + 0.17` | H-OUT; H-TACH; H-MET; H-BELOW; H-ABOVE; NOT-READ |
| C | E8 | C-PASS; C-FAIL (parts named); NOT-READ |

Printed beside, deciding nothing: `r`, `tau`, `d`, `delta_r` at every Ok grid point of line H, and `d` at `Q_B/2`, `2 Q_B`;
line H at `mu < 0`, at `s = 1/2`, with `B_0 = -M (1 +- 0.0253)` and with `Delta_a`, `Delta_b`; under NO-ROOT-WITHIN the
outputs at the grid point of least `|d| / delta_r`, labelled as no root; line E's `1/alpha_em(M_Z) - 127.951` at every Ok
grid point; line E at `Delta = 0`.

## 8. What each outcome states

- **H-ROOT ROOT-IN** (`1` sign change): with `B = -M` held, breaking at the measured `v` fixes one scale and tan beta agrees
  with the tau's there; the couplings, the top, the Higgs and E8 are its outputs. **NO-ROOT-WITHIN** (`0` sign changes, the
  target within the band at `>= 1` grid point): the run carries `B` to within its own missing orders of what breaking asks;
  the order that decides it (two-loop soft terms, the one-loop potential at `Q_B`) is the run owed (88, 136).
  **NO-ROOT-FAR** (`0` sign changes, outside the band at every point): breaking is not met at any `M` with `B = -M`; what
  sets `B` and `mu` at `Q` is the breaking of `Z_4^R` (87).
- **E-ROOT NO-ROOT** (`0` sign changes): with the matching constant either form gives, `alpha_em` sets no partner scale on
  the grid; the gauge carrier's own loop, defined on the walk, decides `Delta` (136, 130).
- No branch moves a row of the fair table; a proposal goes to the research lead.

## 9. Records

`conformance/unify/split_spectrum2_runs/`: `GATES.txt`, the planted reads, `READ_raw.txt` (twice, bytes compared),
`READ.txt`; results `SPLIT2_SPECTRUM_RESULTS.md`. Builds and runs:
`~/.local/bin/grace-sched run --owner holon --kind "split2 <what>" --peak 4 --priority low --wait 86400 --timeout 7200 -- nice -n 19 <cmd>`,
target `/home/emoore/CIRISHolon/.claude/target-higgs`.

## 10. Prior art

`PRIOR_ART.md` C80 (the finite boundary's soft terms; `B = -M` from the same source). Radiative breaking with `B` fixed at
the unification scale, and its tension at large tan beta: searched with generic terms before the results are written,
with `PRIOR_ART.md` read line by line.

## What the first review changed (kept from draft 2)

Line H's band and its two NO-ROOT branches; `Q_B` settled to `1e-12`, G-QB; G-BMU and G-SIGN with the convention table;
`mu > 0` staked; G-BSTEP bounded against `M`; the draft-1 arithmetic dropped; the boundary's regime stated; the node grid
and the Err rule stated; T's bar named as the record's rule.
