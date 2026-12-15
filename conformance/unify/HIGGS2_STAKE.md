# HIGGS-2 stake: the light Higgs with multi-TeV stops, and the heavy-Higgs and rare-B limits, at the split spectrum's root and at SPECTRUM-1's 3,851 survivors

**DRAFT for review, 2026-12-14. Not frozen.** Campaigns 73 and 88 (with 66 and 136). No code for this stake exists. No
Higgs mass, limit or ratio named here has been computed by any instrument; the only numbers in view are the record's and
the hand arithmetic in "Written with these numbers in view". Every formula and limit is from the sources transcribed in
`higgs2_sources/SOURCES.txt` (S1 to S11), opened on 2026-12-14; none is supplied from memory. Records will be
`conformance/unify/higgs2_runs/`; results `HIGGS2_RESULTS.md`.

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`, the soft terms at `A = -M` and
the sum rule, ruled 2026-12-14) for the split spectrum's root; `CIRISHolon.ThirdShare.third_coupling` (`y_U = 1/sqrt 3`,
which with the tau fixes tan beta and, run down, the top whose fourth power carries the Higgs) for both point sets.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-SOLVED-THEN-PREDICTED, M-REGIME, M-OWED, M-LOOP-BLIND,
M-HOMOG, M-IDLE-CALIBRATED-TIMEOUT, M-BARE-CHARGE. Each plant names its sector and is nonzero in the quantity its gate
reads. M-BAR-FROM-THE-READ: every edge is a source's (the measured `125.25 +- 0.17`, the measured `B_s -> mu mu` values
and their errors, the SM prediction's error, ATLAS's observed curve) or the calculation's own per-point error computed by
the sources' rule (section 3); none was placed from any number computed here. M-SOLVED-THEN-PREDICTED: no point is solved
against the Higgs or a limit; the split root is SPLIT-SPECTRUM-1's (solved by `alpha_em`), the survivors are SPECTRUM-1's.
M-REGIME: every number carries its regime (section 2). M-OWED: `b -> s gamma` and the full `O(alpha_t alpha_s)` with a
split gluino are named owed in section 8. M-LOOP-BLIND: "loop" is the order of a perturbation series or of a running; no
holonomy is read. M-HOMOG: the scheduler path only. M-IDLE-CALIBRATED-TIMEOUT: the scheduler's `--timeout` kills a stuck
job; no branch reads a time. M-BARE-CHARGE: "charge" appears only as the electric charge `Q_phi` of a sfermion in S2
Eq. (11); no charge is read.

## Written with these numbers in view (all from the record or by hand; counting zero)

- HIGGS-1 (`HIGGS1_RESULTS.md`): Eq. (9) of S4 at its cell, `109.8255` and `124.3610` GeV at `x = 0` and `sqrt 6`.
- SPLIT-SPECTRUM-1 (`split_spectrum1_runs/READ.txt` lines 112 to 119): root `M = 690.4957290111222` GeV, tan beta
  `49.057201005`, `Q = 1293.9768`, `M_t = 161.1334`, `alpha_s = 0.121783`; stops `1210.99`, `1384.30`; gluino `1587.19`;
  `m_A = 212.99`; `mu = 955.70`; `X_t / M_SUSY = 1.044338`; Eq. (9) `110.5089` GeV (H-BELOW).
- SCAN-8PI-1 (`SCAN_EIGHT_PI1_RESULTS.md` line 31): over the 3,851 survivors Eq. (9), outside its range, `111.62` to
  `120.60` GeV, with each survivor's `M_t` and `alpha_s` from the `8 pi` reading; `alpha_s` `0.1219` to `0.1471`.
- SPECTRUM-1 (`SPECTRUM1_RUN.txt`): tan beta `48.9`; stop_1 `2259` to `13516`; `m_A` `156` to `17707`, median `1611`;
  `|mu|` `2596` to `19253`; `A_t(Q)` `-19146` to `+2943`; gluino `528` to `8797`; `3440` pass E8.
- Hand arithmetic for the B_s line, on no point of this stake: S5 Eq. (12)'s prefactor with `sin^2 theta_w = 0.231`,
  `M_Bs = 5.37` GeV, `alpha_em = 1/128`, `C10A = 1` is about `2.7e3 / M_A^2` (GeV); with `epsY ~ -2e-3`, `lambda_t^2 ~ 0.7`,
  tan beta `49`, denominators `~1.4`: `dS ~ -0.07` at `M_A = 2000` GeV and `~ -0.29` at `1000` GeV, `R ~ 0.87` and `0.59`.
- The ATLAS curve as read (SOURCES.txt S9): tan beta `49` -> `1926.7` GeV.

**Forecast (counts zero):** H-R fires H-BELOW; H-S fires N-NONE; A-R fires A-FAIL; A-S fires A-SOME; B-R fires B-FAIL;
B-S fires B-SOME; J-S fires J-NONE.

## 0. The spine and the record, read first

`PartnerScale.finite_boundary`: above the meeting scale the soft terms hold at `A = -M` and `m_1^2 + m_2^2 + m_3^2 = M^2`;
the split root is that boundary's spectrum where `alpha_em` fixes `M`. `ThirdShare.third_coupling`: one copy's coupling
is the whole's over `sqrt 3`, so `y_U = 1/sqrt 3`; the tau fixes tan beta from it; run down it gives the top. This stake
constructs none of their hypotheses; it reads the spectra they and the record name, with a Higgs calculation and limits
the record did not hold (`SCAN_EIGHT_PI1_STAKE.md` lines 68 to 76; `PARTNER_SCALE_NOTE.md` line 141; campaign 73's "Not
yet computed: Higgs mass, heavy-Higgs and rare-B limits").

## 1. The rule that picks the Higgs calculation (written before any number is computed)

Candidates, each with its stated range and error from its source:

| calculation | stated range | stated error |
|---|---|---|
| S4 Eq. (9) (fixed order, two loops, leading and next-to-leading logs) | `M_SUSY` up to about `1.5` TeV, `m_A ~ M_SUSY` | "less than 3 GeV"; "less than 2 GeV" at `m_A ~ M_SUSY` |
| S1 (EFT: one-loop thresholds in full, two-loop `O(g3^2 gt^4)`, SM at three loops) | all sfermions and the heavy doublet integrated out at `m~`; `m~ >> M_Z` | at `m~ = 10` TeV, `X_t = 0`: "should not be larger than +-1 GeV" |
| S2 (S1 plus the `b`, `tau` thresholds and `O(alpha_t^2)`; per-point error by a stated rule) | "for stops above 1 TeV" the power corrections are below 1 GeV; the heavy-Higgs mixing matters "only when `m_A` is particularly light (`m_A <~ 200` GeV)" | "within 1 GeV in most of the relevant parameter space", per point by its section 2.2 |

**The rule.** At each point the calculation is S2's procedure (section 2) whenever its stated range holds: the lighter
physical stop at or above `1000` GeV and `m_A` at or above `200` GeV. A point outside it is computed, printed, and fires
H-OUT. Eq. (9) is computed beside at every point and decides no branch; it is labelled outside its range where `Q > 1500`
GeV. Reason, stated before any number: S2 is the one source that covers both point sets (stops from `1.2` to `13.8` TeV,
tan beta near `49` with `|mu|` up to `19` TeV, where the sbottom and stau thresholds S2 adds are the ones that grow) and
the one that gives an error at each point by a written rule.

## 2. The calculation (S1, S2, S3), and its regime

Inputs at each point: the spectrum's DR-bar soft parameters at the spectrum's scale `Q` (`spectrum.q`, the engine's
`sqrt(m_t1 m_t2)` fixed point): `m_Q3^2 .. m_E3^2`, `m_Q1^2 .. m_E1^2` (families 1 and 2 equal), `A_t`, `A_b`, `A_tau`,
`M_1`, `M_2`, `M_3`, `mu`, tan beta, `m_A` (tree level), the MSSM `y^_b`, `y^_tau` at `Q` (`state.y[1]`, `state.y[2]`);
and the run's top pole mass `M_t` and `alpha_s(M_Z)`.

1. **SM couplings at `mu = M_t`** (S3 Eqs. (57) to (60), (55)): `y_t`, `g3` from `M_t` and `alpha_s(M_Z)`; `g2`, `gY` at
   the fits' reference `M_W = 80.384` (the measured electroweak couplings, as HIGGS-1 takes `M_Z` and `v` measured);
   `g1 = sqrt(5/3) gY`; `lambda` from a trial `M_h` (start `125.15`); `y_b = 0.0156`, `y_tau = 0.0100` (S2 appendix A).
2. **Up**: S3's RGEs (96) to (103), three loops for `g1, g2, g3, y_t, lambda`, two loops for `y_b, y_tau`, in
   `t = ln mu^2`, classical fourth-order Runge-Kutta with `N = ceil(|Delta t| / 0.01)` equal steps, from `M_t` to `Q`.
3. **Matching at `Q`** (S1's `lambda`, `= 2 lambda_S3`), with `m~ = Q` in every logarithm `L(m^2) = ln(m^2 / Q^2)`:
   `lambda_S1 = (1/4)(g2^2 + (3/5) g1^2) c2b^2 + Dl_reg (S1 Eq. 9) + Dl_phi (S2 Eq. 11, phi = t, b, tau) + Dl_chi1 (S1
   Eq. 11 with Eqs. 3, 5, 12) + Dl_chi2 (S1 Eq. 13) + Dl_2l (S1 Eq. 36) + Dl_at2 (S2 Eq. 21)`; the couplings are the SM
   MS-bar ones at `Q` (`gt = y_t`); `beta = atan(tan beta)`. In Eq. (11) of S2, `y_phi r_phi = y^_phi cos beta` for
   `b` and `tau`; `X_b = A_b - mu tan beta`, `X_tau = A_tau - mu tan beta`; `T3 = +1/2, -1/2, -1/2`; `Q_phi = 2/3, -1/3,
   -1`. In S1 Eq. (36) and S2 Eq. (21), `m~` and `mt~` are `sqrt(m_Q3 m_U3)` (the sources' degenerate forms; Eq. (36) has
   the gluino at `m~`, and `M_3 / m~` is printed at every point); Eq. (21)'s `mu^ = mu / mt~`, `X^t = X_t / mt~`,
   `Y^t = (A_t + mu cot beta) / mt~`. `M_3 > 0` is required at every point (Eq. (36) is written for `M3 = +m~`).
4. **Down**: the same RGEs from `Q` to `M_t` with `lambda_S3(Q) = lambda_S1 / 2`.
5. **The Higgs**: `M_h = 125.15 + [lambda_S3(M_t) - 0.12604 + 0.00004 (M_t - 173.34)] / 0.00206` (S3 Eq. (55) inverted).
   Steps 1 to 5 repeat with the new `M_h` until `M_h` moves by less than `1e-9` GeV, at most 50 passes.

Numerical rules (no physics): a loop function of one ratio within `1e-3` of a removable singularity (`x = 1`,
`r = 1`, `mu^ = 1`) is the mean of its values at the ratio displaced by `-1e-3` and `+1e-3`; a two-ratio function of
S1 Eq. (71) within `1e-3` of `r1 = r2` or of `r_i = 1` is the mean over the two displacements of `r1` by `+-1e-3`
(and of `r2` by `+-1e-3` when it is the one near `1`). For `mu^ > 1`, S2 Eq. (16)'s `ln(1 - mu^2)` and `Li2(mu^2)` are
taken by their real parts, `ln(mu^2 - 1)` and `pi^2/3 - (1/2) ln^2(mu^2) - Li2(1/mu^2)`: their imaginary parts are
`+i pi ln mu^2` (from `ln mu^2 ln(1 - mu^2)`) and `-i pi ln mu^2` (from `Li2`) and cancel. `Li2(z)` for `z <= 1` by its
series about `0` for `z <= 1/2` and by `pi^2/6 - ln z ln(1 - z) - Li2(1 - z)` above; `K` by S2's printed value
`-0.1953256`, which G-K checks.

**Regime of every Higgs number:** the EFT with the SM below `Q`; S1's one-loop thresholds in full, S2's bottom and tau
thresholds with the MSSM `y^_b`, `y^_tau` at `Q`; two-loop `O(g3^2 gt^4)` in S1's degenerate form with the gluino at
`m~`; `O(alpha_t^2)` in S2's degenerate form; SM couplings from S3's fits at the run's `M_t` and `alpha_s(M_Z)` and the
reference `M_W`; three-loop SM running; S3's two-loop pole relation.

## 3. The calculation's own error at each point (S2 section 2.2's rule)

`sigma = sigma_SM + sigma_SUSY + sigma_EFT`, the linear sum (S2 page 10):

- **sigma_SM** = `|M_h(y_t(M_t) + 0.00328) - M_h| + 0.15 GeV + (M_h - 125.15)^2 / 249.76 GeV`. The first term is S2's
  "O(alpha_s^3) corrections to the top mass": `0.00328 = 0.94018 - 0.93690`, S3's Table 3 NNLO value without and Eq. (57)
  with the three-loop QCD effect. The second is S2's "~0.15 GeV estimate [30] of the 3 loop corrections". The third is
  the error of inverting S3's Eq. (55), linear in `M_h`, where the tree relation is quadratic: `(M_h - 125.15)^2 /
  (2 V^2 x 0.00206)`, `V = 246.21971` (S3 Table 2).
- **sigma_SUSY** = `max(|M_h(Q/2) - M_h(Q)|, |M_h(2Q) - M_h(Q)|)`: steps 1 to 5 with the matching at `Q/2` and `2Q`, the
  soft parameters held at their values at `Q`, the SM couplings run to the new scale, every `L` and S2 Eq. (21)'s `l` at
  the new scale (S1 Eq. (36) carries no scale).
- **sigma_EFT** = `|M_h(lambda(Q) + d) - M_h|` with `d = (1/2) sum_k |Dl_k| v^2 / m_k^2` (S2 page 9: each SUSY
  particle's contribution to `Dl` times `v^2 / m_i^2`, `v = 246.22`), the sum over: the stop terms of Eq. (11) with
  `m_k^2 = m_Q3 m_U3`; the sbottom terms with `m_Q3 m_D3`; the stau terms with `m_L3 m_E3`; each sfermion logarithm of
  Eq. (11)'s first three lines with its own `m^2`; the heavy-Higgs terms with `m_A^2`; `Dl_chi1` with `mu^2`; `Dl_chi2`'s
  two terms with `M_2^2` and `mu^2`; `Dl_2l` and `Dl_at2` with `m_Q3 m_U3`; plus S2 Eq. (7), `|lambda_tree (M_Z^2 /
  m_A^2) sin^2 2 beta|`. The factor `1/2` converts S1's `lambda` to S3's.

Printed beside at every point, deciding nothing: each of the three parts; `|M_h(Dl_2l by S1 Eq. 35) - M_h|` (the gluino
taken to zero against at `m~`), with `M_3 / m~`.

## 4. The limits (S5 to S9), and the record's E8

- **E8, the coloured cut**, SPECTRUM-1's `lhc_ok` unchanged: gluino `>= 2300`, first and second family squarks `>= 1850`,
  lightest stop `>= 1250` GeV.
- **A, the heavy neutral Higgs (S9)**: the point passes when `m_A` (tree level) exceeds ATLAS's observed `M_h^125`
  edge at its tan beta, linear in tan beta between the read rows `40` to `59` of SOURCES.txt S9. A tan beta outside
  `[40, 59]` is an Err (none is expected: the points sit at `48.9` and `49.06`). The reading error, `7` GeV, is printed:
  the count of points within `7` GeV of the edge.
- **B, `B_s -> mu+ mu-` (S5, S6, S7, S8)**: `R = (1 + dS)^2 + (1 - 4 m_mu^2 / M_Bs^2) dS^2` (S5 Eq. 11) with Eq. (12):
  `sin^2 theta_w = 0.23122` (the record's measured value, `SCAN_EIGHT_PI1_STAKE.md` line 45), `M_Bs = 5.36689` GeV,
  `m_mu = 0.105658` GeV, `alpha_em = 1/127.955` (S6 Table 3), `C10A = 1` and `lambda_t = y^_t(Q)` (the engine's MSSM top
  Yukawa; S5 prints `lambda_t ~= 1`, `C10A ~= 1`), `M_A = m_A`, `eps0` and `epsY` by S5 Eqs. (9) and (10) with
  `M_qL^2 = m_Q3^2`, `M_dR^2 = m_D3^2`, `M_uR^2 = m_U3^2`, `M_g~ = M_3`, `A_U = A_t`, `mu`, `alpha_s = 1 / state.inv[2]`
  at `Q`. Predicted `B = 3.660e-9 R` with error `0.176e-9 R` (S6). Against each measurement `m` (S7 CMS `3.83 +0.447
  -0.415`, S8 LHCb `3.09 +0.484 -0.444`, x `1e-9`): `z = (B - m) / sqrt(s_m^2 + (0.176e-9 R)^2)`, `s_m` the measurement's
  upper error when `B > m` and its lower error otherwise. The point passes when `|z| <= 2` against both.
- Printed beside, deciding nothing: S5 Eq. (3)'s `B_u -> tau nu` ratio; CMS's `m_A > 350` GeV (S10).

## 5. The points

- **The split root**: SPLIT-SPECTRUM-1's `evaluate(1/3, 690.4957290111222, +1, 1.353e16, choice A, 30 passes, start
  49.290225931, bracket (30, 70))`, its spectrum, `M_t` and `alpha_s(M_Z)`, copied from `examples/split_spectrum1.rs`
  (`4bde84ef`) and pinned by G-ROOTPIN.
- **The survivors**: `triplet::survivors()` (3,851), each with its `Spectrum` at tan beta `48.9`, and `M_t`, `alpha_s(M_Z)`
  from SCAN-8PI-1's `read_one(T_SUSY, 48.9, 1.353e16, species offsets)` (`examples/scan_8pi1.rs`, `135d1e14`), pinned by
  G-SCANPIN.
- **Printed beside, deciding nothing**: at every point the Higgs with the measured `M_t = 172.57` (S11) and `alpha_s =
  0.1179`; Eq. (9) as HIGGS-1 implements it at `ms = Q`, `x = |X_t| / sqrt(Q^2 + m_t^2)`.

## 6. Lines and branches (exactly one branch fires per line)

| line | read | branches |
|---|---|---|
| H-R | the Higgs at the split root, `d = M_h - 125.25`, against `sigma + 0.17` | H-OUT (outside section 1's range); else H-MET `|d| <= sigma + 0.17`; H-BELOW `d < -(sigma + 0.17)`; H-ABOVE `d > sigma + 0.17` |
| H-S | the survivors inside section 1's range whose Higgs meets H-R's bar | N-NONE `0`; N-SOME `>= 1` (count printed with the counts below, above and outside, and the distribution: minimum, median, maximum of `M_h` and of `sigma`) |
| A-R | the split root against A | A-PASS; A-FAIL |
| A-S | survivors passing A | A-NONE `0`; A-SOME `1` to `3850`; A-ALL `3851` |
| B-R | the split root against B | B-PASS; B-FAIL |
| B-S | survivors passing B | B-NONE `0`; B-SOME `1` to `3850`; B-ALL `3851` |
| J-S | survivors meeting H-S's bar (within section 1's range), E8, A and B together | J-NONE `0`; J-SOME `>= 1` (each printed) |

Printed beside: every pairwise count (H with E8, A with E8, B with E8, A with B), and the same lines with the measured
`M_t` and `alpha_s`.

## 7. Gates and plants (green before any line is read; each plant must convict its gate)

| gate | reads | plant (sector), nonzero in the gate's observable |
|---|---|---|
| G-EQ9 | Eq. (9) at HIGGS-1's cell (`m_S = 808.31482597`, tan beta `49.290225931`, `M_t = 171.70211681`, `alpha_s = 0.11746063585`): `109.8255`, `124.3610` at four decimals | P-EQ9: `1/6` for `1/12` in `X` (the mixing term) |
| G-PLANCK | S3's central inputs (Eqs. 55, 57 to 60 at `M_h = 125.15`, `M_t = 173.34`, `alpha_s = 0.1184`, `M_W = 80.384`; `y_b, y_tau` of S2) run by step 2 to `M_Pl`: each of `g1, g2, g3, y_t, lambda` printed in S3 Eq. (61) lies in `[min - 5e-5, max + 5e-5]` of the runs to `1.2e19` and `1.22e19` GeV (the printed fourth decimal and the caption's `~= 1.2 x 10^19`) | P-RGE-G: the two-loop `-26 g3^2` of (98) as `-2.6 g3^2` (gauge running); P-RGE-L: the two-loop `yt^4 (15 yt^2 ...)` of (99) as `1.5 yt^2` (quartic running) |
| G-BENCH | S1's benchmark in S1's own content (`Dl_phi` top only, no `Dl_at2`): every SUSY mass parameter (all soft masses, `M_1, M_2, M_3, mu, m_A`) at `10` TeV, `X_t = 0`, tan beta `20`, `Q = 10` TeV, S3's central inputs: `|M_h - 123.6| <= 0.05` (S1's printed `123.6`) | P-BENCH: `Dl_reg` dropped (matching) |
| G-RK | at G-BENCH's point `M_h` with `N` and `2N` steps differ by at most `1e-6` GeV | P-RK: `N = 3` |
| G-FN | `F1 .. F5`, `F7`, `f1 .. f4` at `1`, `f5 .. f8` at `(1, 1)`, each within `1e-6` of `1` (S1 page 34); S2's `f1, f2, f3` finite at `mu^ = 1` | P-FN: `6` written `5` in `F2` (`F2(1) = 5/6`) |
| G-K | `K` by Simpson's rule on `[0, pi/6]` with `10^4` intervals equals `-0.1953256` at seven figures | P-K: the upper limit `pi/3` |
| G-EPS | at the split root and at survivor `0`: S5's `eps0 tan beta` with the engine's physical sbottom masses squared and `alpha_s(Q)` equals the engine's `gl_term`, and `epsY lambda_t^2 tan beta` with the physical stop masses squared equals its `top_term`, each within `1e-12` relative (`H2(x, y) = -I(x, y, 1)`, SOURCES.txt S5) | P-EPS: the sign of `mu` in `eps0` flipped (the ratio reads `-1`) |
| G-CUT | E8 passes `3440` of `3851` (SPECTRUM-1); A at tan beta `49`: `m_A = 1926.6` fails and `1926.8` passes | P-CUT: A's comparison reversed |
| G-ROOTPIN | the split root recomputed prints `M`, tan beta, `Q`, `M_t`, `alpha_s`, `m_A` equal as strings to `split_spectrum1_runs/READ.txt` line 113 and 115 (`690.495729`, `49.057201005`, `1293.9768`, `161.1334`, `0.121783`, `212.99`) | P-ROOTPIN: `M = 690.0` |
| G-SCANPIN | every survivor's `alpha_s` and `M_t` equal as 17-figure strings to `scan_8pi1_runs/READ_raw.txt` | P-SCANPIN: survivor `0`'s `T_SUSY` times `1.001` |
| G-ITER | at every point the `M_h` fixed point closes (`< 1e-9` GeV within 50 passes) for the central value and for each of the error runs | P-ITER: the cap set to 1 pass |
| G-ERR | at every point: `M_3 > 0`, `Q > M_t`, every value finite, no `Err` | P-ERR: survivor `0`'s `Q` set to `100` GeV (below `M_t`: refused) |

A gate's fault is fixed by an amendment committed alone before the rerun, saying what was seen; no bar moves.

## 8. Instrument, named here and built after the freeze

- **Kernel tier: none.** As HIGGS-1 states (`HIGGS1_STAKE.md` section 5), the masses engine has no kernel tier; this is
  `holon-unify`'s Rust. A new module `src/higgs2.rs` (S3's RGEs, the matching of S1 and S2, the error, S5's ratio, the
  ATLAS table) and an example `examples/higgs2.rs` with modes `gates [--plant P-...]`, `raw`, `read`; the split root and
  SCAN-8PI-1's `read_one` are copied from their examples. No library change beyond the new module. No Python.
- Builds and runs through the scheduler, one at a time, target directory `/home/emoore/CIRISHolon/.claude/target-higgs`:
  `~/.local/bin/grace-sched run --owner holon --kind "higgs2 <what>" --peak 4 --priority low --wait 86400 --timeout 7200
  -- nice -n 19 <cmd>`.
- The read is made twice in order and the bytes compared.
- **Owed, named once**: `b -> s gamma` at these points (a charged-Higgs and chargino calculation with its own sources);
  the `O(alpha_t alpha_s)` threshold with the gluino apart from the stops (S2's general expression is in its code only);
  the soft terms' and `mu`'s derivation from the walk (campaigns 88, 131, 136).

## 9. What each outcome states

- **H-R**: the Higgs mass on the finite boundary at the scale `alpha_em` fixes, by S2's procedure at the run's own top
  and `alpha_s`, against the measured value within the calculation's own error and the measurement's. **H-S**: the count
  of the record's survivors whose Higgs meets the same bar.
- **A, B**: whether the point's heavy Higgs and its `B_s -> mu mu` stand against the searches and measurements named.
- **J-S**: the count of survivors meeting every requirement read here at once: campaign 73's table row.
- No branch moves a row of the fair table; a proposal goes to the research lead.

## 10. Prior art

S1 to S3 and S5 are the methods. Searched again before the results are written: the EFT Higgs at large tan beta with
sbottom thresholds (S2 section 3.3); the low-`m_A` two-doublet EFT (Lee and Wagner, arXiv:1508.00576, page 20: at tan
beta `20`, `m_A = 200` against `500` GeV moves `M_h` by less than `0.5` GeV); the Higgs in finite unified theories
(Heinemeyer, Mondragon and Zoupanos, arXiv:1201.5171; with Patellis and Tracas, arXiv:1802.04666); `t-b-tau` unification
with a 125 GeV Higgs and the `B_s` and heavy-Higgs constraints (`conformance/omega/recovered/SUSY_2026-11-30.md` row 3a).
`PRIOR_ART.md` is read line by line before the results.
