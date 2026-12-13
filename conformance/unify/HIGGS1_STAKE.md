# HIGGS-1: the light Higgs at the frame's one point, and the stop mixing the measured value asks for

**DRAFT 2026-12-13, committed alone, for one adversarial review before the freeze.** No code for this stake exists. The
engine has not been run at any point named here, and no Higgs mass has been computed for it beyond the leading-log
arithmetic in "Seen when this was written". Campaign 88, with 136. Records will be `conformance/unify/higgs1_runs/`.

witness: `CIRISHolon.ThirdShare.third_coupling`

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-SOLVED-THEN-PREDICTED, M-REGIME, M-OWED, M-LOOP-BLIND,
M-HOMOG, M-IDLE-CALIBRATED-TIMEOUT. The sector each
plant acts on is named beside it in section 4, and each plant is nonzero in the quantity its gate reads. M-BAR-FROM-THE-READ:
every edge is the record's or the formula's own (the measured `125.25`, the leading-log scheme spread the instrument
prints at each point, `0` and `sqrt 6`); none was placed from the arithmetic below. M-SOLVED-THEN-PREDICTED: the
partner scale and tan beta are read off frozen records (HALF-1, THIRD-JOIN-1), not solved here against the Higgs.
M-REGIME: every number carries its regime (section 2). M-OWED: the stop mixing is owed and is read here only as the
value the measured Higgs asks for (line X), not as a derivation. M-LOOP-BLIND: "loop" here is the order of the
Higgs formula's perturbation series (one and two loops), and no fixed-point loop is read. M-HOMOG: the only such word
is the scheduler's path, `~/.local/bin`. M-IDLE-CALIBRATED-TIMEOUT: the scheduler's `--timeout` is a bound that kills a
stuck job; no branch reads a time.

## Seen when this was written

- **The bracket** (`TABLE_ROWS1_NOTE.md` section 3; `table_rows1/rows.mjs`, output `table_rows1/rows.txt` lines 9 to
  14): leading logarithm, no stop mixing, tan beta 50, `v = 246.22` GeV:
  `m_h = 118.9`, `127.4`, `135.8` GeV at `M_S = 833`, `1500`, `2764` with the running top `163.5`; `123.7`, `133.9`,
  `143.7` with the pole top `172.6`. Measured `125.25`.
- **The partner scale** (`HALF1_RESULTS.md`, `half1_runs/READ.txt` lines 7, 49, 50): `m_E = 7.9662127327235203e2` GeV
  at `1/alpha_U = 8 pi` (ME-BELOW); `9.9794787881573802e2` at `101/4`; `1.1714126273088978e3` at `76/3`.
- **tan beta** (`THIRD_JOIN1_RESULTS.md`, `third_join1_runs/READ_T.txt` lines 2 to 4): at `y_U = 1/sqrt 3` the tau
  fixes `49.199529279754373`, `49.258843748787896`, `49.561071682165093` at `m_S = 833`, `1000`, `2764`, with the
  engine's top pole `173.363`, `173.266`, `172.651` GeV.
- **The drafter's arithmetic (arith)**, `rows.mjs`'s own formula (leading log, tan beta 50, `v = 246.22`) moved to
  HALF-1's three partner scales. It counts zero and is disclosed so the review can weigh the forecast:

  | `M_S` (GeV) | `m_h`, running top `163.5` | `m_h`, pole top `172.6` | `|X_t / M_S|` the measured value asks, running top, leading log |
  |---|---|---|---|
  | `796.62` | `118.22` | `122.91` | `1.023` |
  | `997.95` | `121.59` | `126.92` | `0.727` |
  | `1171.41` | `123.92` | `129.70` | `0.433` |

  The staked formula (section 2) carries the two-loop terms, whose QCD part lowers `m_h` at fixed `M_S`; its values
  at these points were not computed.

**Forecast, from the arithmetic above:** line Z fires Z-BELOW at `m_E`'s half reading on both top columns' two-loop
values, and line X fires X-ROOT at every reading.

## 0. The spine and the record, read first

- **The spine.** `ThirdShare.third_coupling` (`lean/CIRISHolon/ThirdShare.lean`): one read on three copies gives each
  copy a third of the whole rate, so one copy's coupling is the whole's over `sqrt 3`. Its hypotheses are about the
  keystone's rate matrix (`Locks.rate`): rank one, the class vector. This stake constructs none of them. It reads the
  observable that THIRD-JOIN-1 read at the coupling the theorem names: with `y_U = 1/sqrt 3` the tau fixes tan beta, and
  that tan beta is the one the Higgs's tree-level term `M_Z^2 cos^2 2 beta` takes here.
- **The partner scale.** HALF-1 (frozen `8ef7044b`, read `bffa5f71`): with one gauge coupling measured, `alpha_em` fixes
  the common partner scale. The read did not pick the half out from its neighbours; all three readings are read side by
  side here, and no ruling among them is needed for any line.
- **What the record does not carry.** The stop mixing `X_t = A_t - mu cot beta` at the partner scale. SPECTRUM-1's
  survivors take `A_0` from a grid (`SPECTRUM1_STAKE.md`); no record derives it. Line X reads the value the measured
  Higgs asks for.
- **The engine's Higgs.** `holon-unify`'s `spectrum.rs` (line 437) carries `m_h` at tree level only; `SPLIT1_RESULTS.md`
  line 32 prints `91.1` GeV everywhere. The loop terms are new in this stake's instrument.

## 1. The question

At the frame's one point, the partner scale `alpha_em` fixes and the tan beta the tau fixes at the third, what is the
light Higgs mass at two loops in the stop sector with no stop mixing, and what stop mixing does the measured `125.25`
GeV ask for there?

- **Line Z.** `m_h` at `X_t = 0`, against the measured `125.25`, at each reading.
- **Line X.** The `|X_t| / M_S` at which `m_h = 125.25`, on the formula's branch below maximal mixing, at each reading.

## 2. Definitions

- **The formula** (Carena, Espinosa, Quiros and Wagner, Phys. Lett. B 355, 209 (1995), hep-ph/9504316; in the form of
  Carena, Quiros and Wagner, Nucl. Phys. B 461, 407 (1996), hep-ph/9508343; the same as Haber, Hempfling and Hoang, Z.
  Phys. C 75, 539 (1997), at this order), with one common stop mass `M_S` and `v = 246.22 / sqrt 2` GeV
  (`masses.rs` `V_EW / SQRT2`):

  ```
  m_h^2 = M_Z^2 cos^2(2 beta) (1 - (3 / 8 pi^2) (m_t^2 / v^2) t)
        + (3 / 4 pi^2) (m_t^4 / v^2) [ X/2 + t + (1 / 16 pi^2) ((3/2) (m_t^2 / v^2) - 32 pi alpha_3) (X t + t^2) ]
  t = ln(M_S^2 / m_t^2),   X = (2 X_t^2 / M_S^2) (1 - X_t^2 / (12 M_S^2))
  ```

  `m_t` is the running top `m_t(m_t)` and `alpha_3` the strong coupling at `m_t`. `M_Z = 91.1876` (`units.rs`). The
  review checks this transcription against the paper's own equation before the freeze; a difference is fixed in the
  freeze, not after a read.
- **The leading log**, for G-PIN and the spread only: the same formula with the `1 / 16 pi^2` bracket and the
  `(3 / 8 pi^2)` correction to the tree term set to zero. At `X_t = 0` and tan beta 50 it is `rows.mjs` line 28
  exactly (`3 / (4 pi^2 v^2)` with `v = 246.22 / sqrt 2` equals `3 / (2 pi^2 246.22^2)`).
- **The spread** at a point: `s = m_h^LL(pole top) - m_h^LL(running top)` at `X_t = 0`, with the column's pole and
  running tops, the record's own measure of the formula's scheme dependence at leading order (`TABLE_ROWS1_NOTE.md`
  section 3: "With the pole mass the formula overshoots"). The instrument prints it at each cell.
- **The three readings of the partner scale**: `M_S = m_E` at `1/alpha_U = 8 pi`, `101/4`, `76/3`, the strings of
  `half1_runs/READ.txt` lines 7, 49 and 50, read as `f64`. The window's edges `832.7867929490566` and
  `2764.3937694694214` GeV are printed beside.
- **tan beta at each reading**: the root of `y_u(M_S, tan beta) = 1/sqrt 3 = 0.5773502691896258` by THIRD-JOIN-1's
  bisection (`third_top.rs` on branch `unify/third-join1`, `adbde255`: bracket, 45 halvings), with the masses engine's
  `predict` at `Point::new(M_S, tan beta)`.
- **Two top columns**, read side by side:
  - **frame**: `m_t` is the masses engine's own running top `m_t(m_t)` at `(M_S, tan beta)`, the second value of
    `masses.rs` `top_mass`, and `alpha_3 = 4 pi / s[2] / (4 pi)` at that scale, the coupling `top_mass` already
    computes (line 426). A new public function `top_running(p: &Point) -> R<(f64, f64)>` returns the pair; no existing
    output changes (G-PIN-M). The pole top for the spread is `predict`'s `m_t_pole` there.
  - **measured**: `m_t = 163.5` and pole `172.6` (`rows.mjs`), `alpha_3` from `alpha_s(M_Z) = 0.1179` (`units.rs`
    `PDG24_ALPHA_S_MZ`) run at one loop with five flavours, `alpha_3 = a / (1 + (23 / 12 pi) a ln(m_t^2 / M_Z^2))`.
- **The regime**, of every number this stake reads: one common stop mass `M_S` equal to the partner scale; the stop
  sector at two loops in the leading and next-to-leading logarithm; no sbottom, stau, chargino or neutralino terms; `mu`
  enters only through `X_t` (at `cot beta = 0.0203` its share of `X_t` is that fraction of `mu`); the light Higgs's
  `m_A >> M_Z` limit; tan beta from the tau at the third in the masses engine's tree-level matching at one partner
  scale (THIRD-JOIN-1's regime).

## 3. Lines and branches (exactly one branch fires per cell; six cells per line: three readings by two columns)

**Line Z** at `X_t = 0`, with `d = m_h - 125.25` and the cell's spread `s`:

- **Z-MET**: `|d| <= s`.
- **Z-BELOW**: `d < -s`.
- **Z-ABOVE**: `d > s`.

**Line X**, on `x = |X_t| / M_S` in `[0, sqrt 6]`, where `X` rises from `0` to its greatest value `6` (maximal
mixing):

- **X-ROOT**: `m_h(0) < 125.25 <= m_h(sqrt 6)`; the root `x*` by bisection, 60 halvings, is printed.
- **X-NONE-HIGH**: `m_h(0) >= 125.25`: no mixing is asked for.
- **X-NONE-LOW**: `m_h(sqrt 6) < 125.25`: maximal mixing does not reach the measured value.

The staked cell for the forecast is the half's reading in the frame column; the other five cells are read under the same
branches and printed in the same table.

## 4. Gates and plants (a red gate means no staked read is taken; each plant must convict its gate)

- **G-PIN-LL**: the instrument's leading log at `X_t = 0`, tan beta 50, `v = 246.22`, prints the six strings of
  `table_rows1/rows.txt` lines 9 to 14 (`118.9`, `127.4`, `135.8`, `123.7`, `133.9`, `143.7`) at one decimal, each
  string equal. Plant P-LL: `v = 174.10` written for `v / sqrt 2` in the leading log (the factor-two fault); the sector
  it acts on is the loop coefficient, nonzero in every one of the six strings, and the gate FAILS when any string differs.
- **G-PIN-M**: the masses engine at THIRD-JOIN-1's three window points prints `tan_beta_H` and `m_t` pole equal, as
  strings at 17 figures, to `third_join1_runs/READ_T.txt` lines 2 to 4. Plant P-M: `y_U = 0.5774` for `1/sqrt 3`; the
  sector is tan beta's root, nonzero in all three strings, and the gate FAILS when any string differs.
- **G-TWO**: the two-loop formula with its `1 / 16 pi^2` bracket and the tree term's correction set to zero equals the
  leading log bit for bit at 25 points (`M_S` on the window's grid, `X_t / M_S` at `0`, `1`, `sqrt 6`, tan beta 50).
  Plant P-TWO: the bracket left on in the reduced form; nonzero at every point (`t > 0`), and the gate FAILS when one of
  the 25 differs in any bit.
- **G-MAX**: `X` at `x = sqrt 6` exceeds `X` at `sqrt 6 - 1e-3` and at `sqrt 6 + 1e-3`, and equals `6` to `1e-15`.
  Plant P-MAX: `1 / 6` written for `1 / 12` in `X` (its maximum moves to `x = sqrt 3`); nonzero in `X(sqrt 6) - 6`, and the
  gate FAILS when either inequality or the equality is broken.
- **G-ROOT**: at every X-ROOT cell, `|m_h(x*)^2 - 125.25^2| <= 1e-6` GeV^2 and the bracket's two ends have opposite
  signs. Plant P-ROOT: the residual read at `x* + 1e-3`; nonzero, and the gate FAILS when the residual exceeds the bound.
- **G-ERR**: no `Err` and every value finite over all six cells and the printed edges. Plant P-ERR: `M_S = -1`; the gate
  FAILS on the `Err` it returns.

## 5. Instrument, named here and built only after the freeze

- **Kernel tier: none.** As THIRD-JOIN-1 states for line T (`THIRD_JOIN1_STAKE.md` line 138), the masses engine has no
  kernel tier: it is `holon-unify`'s two-loop running, read as MASSES-1 and TABLE-ROWS-2 read it. The Higgs formula is a
  closed form evaluated in the same Rust example. The read takes no walk and no device.
- **The example** `engine/crates/holon-unify/examples/higgs1.rs`, forking `third_top.rs`'s root (branch
  `unify/third-join1`), with subcommands `gates [--plant P-...]` and `read`. **The library change**: `masses.rs` gains
  `pub fn top_running`, returning `top_mass`'s second value and its `alpha_3`; nothing else in the crate changes.
- **The processor cost, from the record**: THIRD-JOIN-1's line T took three tan beta roots of 45 halvings of `predict`
  each; this read takes three, plus G-PIN-M's three, plus closed forms. Builds and runs go through the scheduler:
  `~/.local/bin/grace-sched run --owner holon --kind "higgs1 <what>" --peak 4 --priority low --wait 86400 --timeout 3600 -- nice -n 19 <cmd>`,
  with `CARGO_BUILD_JOBS=2`, one job at a time. The read is made twice, in order, and the bytes compared.
- No Python enters the repository.

## 6. What each outcome states, and what is owed beside it

- **Z-MET** at the half's reading: the frame's one point gives the measured Higgs within the formula's own scheme spread
  with no stop mixing. **Z-BELOW**: at that point the measured Higgs needs stop mixing, and line X gives how much.
  **Z-ABOVE**: the point overshoots with no mixing, and the light Higgs is a bound on the partner scale from above.
- **X-ROOT**: the measured Higgs asks for `x*`, one number, at the frame's point; the Higgs row's bracket of `16.9` GeV
  becomes that one owed number. **X-NONE-LOW**: the stop sector at that point cannot reach `125.25`, and the partner scale
  reading moves to the next one in HALF-1's table. **X-NONE-HIGH**: no mixing is asked for.
- **Owed beside every branch, as a derivation (campaign 88, with 131 and 136):** the stop mixing at the partner scale
  from the walk, `A_t` and `mu` from what breaks rank one in the heavy family. With it, line X's `x*` becomes a test.
- **Owed as a read:** the full partner spectrum's threshold terms (sbottom and stau at tan beta 49, `m_A` finite), on
  SPECTRUM-1's survivors at the frame's point.

## 7. Prior art

The two-loop formula is Carena, Espinosa, Quiros and Wagner's, and Haber, Hempfling and Hoang's (section 2). That a
light Higgs of `125` GeV in the minimal supersymmetric model asks for TeV stops with sizeable mixing is the known result
(Hall, Pinner and Ruderman, JHEP 04 (2012) 131, arXiv:1112.2703; Draper, Meade, Reece and Shih, Phys. Rev. D 85, 095007
(2012), arXiv:1112.3068), credited; reaching it from the frame's own partner scale and tan beta is a convergent finding
when line X fires X-ROOT. Large tan beta from the tau with Yukawa unification: `PRIOR_ART.md` C25. Bibliographic records
written from memory on 2026-12-13, not read; `PRIOR_ART.md` is searched again before any page states a result of this
stake.
