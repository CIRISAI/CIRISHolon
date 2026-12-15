# SPLIT-SPECTRUM-2 results: with `B = -M` held, electroweak breaking fixes the finite boundary's scale at `M = 4811` GeV (ROOT-IN), where the Higgs is `125.13 +- 2.19` GeV (H-MET) and the coloured cut passes (C-PASS), while the three couplings and the top miss (E, W, S, T-MISS); line E's replay fires NO-ROOT at both matching constants

Stake `SPLIT2_SPECTRUM_STAKE.md` (frozen `51b49c9c`, two reviews, every item answered). Instrument `10299cd1`
(`examples/split_spectrum2.rs`, `spectrum::spectrum_at`), target `/home/emoore/CIRISHolon/.claude/target-higgs`. Gates
`split_spectrum2_runs/GATES.txt` (all eleven green), plants `PLANT_*.txt` (all eleven convict), the raw read made twice in
order, bytes equal (sha256 `48312100...0a02c33e5` both), the read `READ.txt`. Regime: the finite boundary at `M_h =
1.353e16` GeV with `1/alpha_U = 8 pi` (`Delta = 0`), `y_U = 1/sqrt 3`, `A_0 = B_0 = -M`, `m^2 = M^2/3`, `mu > 0`; one-loop soft
equations and `B` (Martin 6.5.25, 6.5.32) on the engine's two-loop gauge and Yukawa running; tree-level breaking at `Q_B`;
tan beta from the tau; the outputs as SPLIT-1 and HIGGS-2 read them.

## The finding

| line | read | branch | forecast |
|---|---|---|---|
| H-ROOT | `d = B_run/M - b_EW/(mu M)` falls monotonically from `+0.170` at `M = 585` to `-0.0029` at `5000` GeV; one sign change, root `M = 4811.26` GeV (`Q_B = 8273`, tan beta `49.281`, `B(Q_B) = 6.05` GeV); the band `delta_r = 0.056` there; the interval `I` (`|d| <= delta_r`) from `2312` to `5000` GeV (the grid's end) | **ROOT-IN** | met (root forecast near `690`: missed) |
| E | `1/alpha_em(M_Z) = 125.417` (`-1.98 %`) | **E-MISS** | missed (E-MET) |
| W | `sin^2 theta_W = 0.226465` (`-2.06 %`) | **W-MISS** | missed (W-MET) |
| S | `alpha_s = 0.14457` (`+22.6 %`) | **S-MISS** | met |
| T | `M_t = 178.95` GeV against `172.57` (`+3.7 %`) | **T-MISS** | met |
| H | `m_h = 125.133 +- 2.190` GeV against `125.25 +- 0.17` | **H-MET** | missed (H-BELOW forecast) |
| C | gluino `10245`, first-family squarks from `8989`, lightest stop `7992` GeV | **C-PASS** | missed (C-FAIL) |
| E-ROOT (a) | `Delta = -4/pi`: 69 Ok, 28 Err, no sign change, equal to `SCALE.txt` | **NO-ROOT** | met (replay) |
| E-ROOT (b) | `Delta = -56/(3 pi)`: 60 Ok, 37 Err, no sign change, equal to `SCALE.txt` | **NO-ROOT** | met (replay) |

**Stated plainly.** Hold the Higgs bilinear at `B = -M` with the other soft terms, and the one-loop run carries it from
`-M` at the meeting scale to the small positive value electroweak breaking asks at tan beta `49` at one scale on the grid,
`M = 4811` GeV: there the partners are heavy (gluino `10.2` TeV, stops `8.0` and higher, `mu = 5958`, `m_A = 1333` GeV), the
coloured cut passes, and the Higgs comes out `125.13 +- 2.19` GeV, on the measured value. At that scale the run's own
couplings and top do not hold: `alpha_s` is `22.6 %` high (the heavy gluino against the electroweak partners, the mechanism
SCAN-8PI-1 found), `1/alpha_em` and `sin^2 theta_W` are `2 %` low, the top `3.7 %` high. The band fixes the scale only to
`2312` to `5000` GeV: the run's `B/M` changes by `0.17` across the grid against a band of `0.056` from the breaking scale's
factor of two. With either matching constant A gives, `alpha_em` sets no scale (line E).

## Printed beside, deciding nothing

- At `I`'s ends: `M = 2312` GeV, `m_h = 119.34 +- 1.94` (H-BELOW), `M_t = 172.04` (T-MET), `alpha_s +14.5 %`, `1/alpha_em
  -1.24 %`, `sin^2 -1.15 %`, C-PASS; `M = 5000` GeV, `m_h = 125.44 +- 2.21` (H-MET), `M_t = 179.32`, `alpha_s +23.1 %`, C-PASS.
- At the root `b / mu` by Martin's `mu` and `b` coded literally equals the run's `B`, `6.046758` GeV.
- Line H's variations: `mu < 0` ROOT-IN at `4975`; `s = 1/2` ROOT-IN at `4688`; `B_0 = -1.0253 M` ROOT-IN at `3446`; `B_0 =
  -0.9747 M` NO-ROOT-WITHIN (14 grid points); `Delta = -4/pi` and `-56/(3 pi)` NO-ROOT-FAR.
- Line E at `Delta = 0`: SPLIT-1's `690.4957290111222` GeV.
- G-QB's point `M = 400` GeV is Err (no tau root), as the grid's points below `585` GeV are; the gate read the other three.

## What this states

- **The scale from breaking.** With `B = -M` (the finite boundary's value, convergent with hep-ph/9511419) the electroweak
  breaking conditions at the measured `v` and the tau's tan beta have one solution on the grid, at `M = 4811` GeV, fixed to
  `2.3` to `5` TeV by the run's own missing orders. It is the first scale on the record set by breaking, not by `alpha_em`.
- **The Higgs and the colliders hold there; the couplings and the top do not.** `m_h = 125.13` GeV and C-PASS at the root;
  `alpha_s +22.6 %`, `1/alpha_em -1.98 %`, `sin^2 -2.06 %`, `M_t +3.7 %` against their bars. The couplings ask the gluino
  near the electroweak partners (SCAN-8PI-1); at the scale breaking sets the gluino is `10.2` TeV.
- **The matching constant.** At either candidate `Delta` line H has no root within or near its band, and line E none: the
  gauge carrier's own loop on the walk, which decides `Delta`, decides both lines (136, 130).
- **Owed, each a run:** the ruling on `B = -M` (research lead); the size of the R-charge-2 breaking that opens `mu` and the
  bilinear's size (87); the two-loop soft terms and the one-loop potential at `Q_B`, which narrow `I` (88, 136); the gauge
  carrier's own loop (136, 130).

## Amendment 1: line E-D at the derived matching constant (`SPLIT2_AMEND1.md`, `1f407392`)

At `Delta = -8/pi` (`1/alpha_U = 22.58626213924802`, CarrierResponse): 67 Ok, 30 Err, the residual `1/alpha_em(M_Z) -
127.951` between `-6.34` (at `M = 547` GeV) and `-9.22` (at `5000` GeV), never zero: **E-D fires NO-ROOT**, as forecast;
outputs NOT-READ. Beside: HALF-1's common-scale root, none on `[300, 5000]` GeV. Gates re-run on this build, all green; the
read made twice, bytes equal (sha256 `f7c549a3...1cb9f8953` both, `READ_ED_*.txt`). With the derived matching the unified
coupling at the meeting scale is too strong by `1/alpha_em` `6` to `9` units at every partner scale on the grid.

## Prior art and convergent findings

`PRIOR_ART.md` read for C80 (the finite boundary), C23, C25. Searched with generic terms: radiative breaking with the
bilinear fixed at the unification scale at large tan beta.

| result here | match | relation |
|---|---|---|
| `B = -M` with `A = -M`, `m^2 = M^2/3` | Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419 (abstract read: "`B = -m_1/2`") | **Convergent finding**, credited (C80's source) |
| breaking at large tan beta correlates `mu` with `M_1/2` and the bilinear at the unification scale, and fixes the sparticle spectrum | Carena, Olechowski, Pokorski and Wagner, hep-ph/9402253 (abstract read: "strong correlations between the parameters `mu_0` and `M_1/2` appear") | **Convergent finding** on the mechanism, credited by name |
| the Higgs near `125` GeV with coloured partners of several TeV on a Yukawa-unified boundary | Ajaib, Gogoladze, Shafi and Un, arXiv:1303.6964 (abstract read; HIGGS-2's row) | **Convergent finding**, credited |
| a heavy gluino against light electroweak partners raises `alpha_s` | Roszkowski and Shifman, hep-ph/9503358 (SCAN-8PI-1's row) | the mechanism of S-MISS, credited |

Proposed `PRIOR_ART.md` row (not entered): next free: the finite boundary's scale from electroweak breaking with `B = -M`,
`M = 4811` GeV, the Higgs `125.13` GeV there (`SPLIT2_SPECTRUM_RESULTS.md`) | Carena, Olechowski, Pokorski and Wagner,
hep-ph/9402253; Kazakov et al., hep-ph/9511419 | CONVERGENT FINDING.
