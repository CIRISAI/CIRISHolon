# HIGGS-1: the light Higgs at the frame's one point, and the stop mixing the measured value asks for

**DRAFT 2026-12-13, revision 2, committed alone, for one adversarial review before the freeze.** Revision 1 is
`04cb6024`; this revision follows the lead's brief of the same day (the formula as opened in its source, the window read
beside the three readings, the drafter's arithmetic word for word). No code for this stake exists. The engine has not
been run at any point named here, and no Higgs mass has been computed for it beyond the leading-log arithmetic in "Seen
when this was written". Campaign 88, with 136. Records will be `conformance/unify/higgs1_runs/`.

witness: `CIRISHolon.ThirdShare.third_coupling`

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-SOLVED-THEN-PREDICTED, M-REGIME, M-OWED, M-LOOP-BLIND,
M-HOMOG, M-IDLE-CALIBRATED-TIMEOUT. The sector each plant acts on is named beside it in section 4, and each plant is
nonzero in the quantity its gate reads. M-BAR-FROM-THE-READ: every edge is the record's or the formula's own (the
measured `125.25`, the leading-log scheme spread the instrument prints at each cell, `0` and `sqrt 6`); none was placed
from the arithmetic below. M-SOLVED-THEN-PREDICTED: the partner scale and tan beta are read off frozen records (HALF-1,
THIRD-JOIN-1), not solved here against the Higgs. M-REGIME: every number carries its regime (section 2). M-OWED: the
stop mixing is owed and is read here only as the value the measured Higgs asks for (line X), not as a derivation.
M-LOOP-BLIND: "loop" here is the order of the Higgs formula's perturbation series (one and two loops), and no fixed-point
loop is read. M-HOMOG: the only such word is the scheduler's path, `~/.local/bin`. M-IDLE-CALIBRATED-TIMEOUT: the
scheduler's `--timeout` is a bound that kills a stuck job; no branch reads a time.

## Seen when this was written

- **The bracket** (`TABLE_ROWS1_NOTE.md` section 3; `table_rows1/rows.mjs` line 28, output `table_rows1/rows.txt` lines
  9 to 14): leading logarithm, no stop mixing, tan beta 50, `v = 246.22` GeV, `m_h = 118.9`, `127.4`, `135.8` GeV at
  `M_S = 833`, `1500`, `2764` with the top at `163.5`; `123.7`, `133.9`, `143.7` with the top at `172.6`. Measured
  `125.25`.
- **The partner scale** (`HALF1_RESULTS.md`; `half1_runs/READ.txt` lines 7, 49 and 50): `m_E = 7.9662127327235203e2`
  GeV at `1/alpha_U = 8 pi` (ME-BELOW); `9.9794787881573802e2` at `101/4`; `1.1714126273088978e3` at `76/3`.
- **tan beta** (`THIRD_JOIN1_RESULTS.md`; `third_join1_runs/READ_T.txt` lines 2 to 4): at `y_U = 1/sqrt 3` the tau fixes
  `4.9199529279754373e1`, `4.9258843748787896e1`, `4.9561071682165093e1` at `m_S = 833`, `1000`, `2764`, with the
  engine's top pole `1.7336343560199180e2`, `1.7326612441855113e2`, `1.7265138219230593e2` GeV and `alpha_s` `0.12025`,
  `0.11963`, `0.11631`.
- **The source of the formula, opened on 2026-12-13** through the arXiv HTML renderings of hep-ph/9504316 (Carena,
  Espinosa, Quiros and Wagner, Phys. Lett. B 355, 209 (1995)) and hep-ph/9508343 (Carena, Quiros and Wagner, Nucl. Phys.
  B 461, 407 (1996)), read by a fetching agent of this session: Eq. (9) of the first, its Eqs. (3), (8), (10), (11), and
  `v = 174.1` GeV; the second's Eq. (2.32) states it is equivalent to that Eq. (9) at large tan beta. **Neither paper
  prints a value of `m_h` at a fully stated point** in the parts read verbatim (the first through its Section 3, the
  second from Section 2.2 through its discussion of Figs. 3 and 4); the curves of their figures carry no printed values.
  So no gate here reproduces a published `m_h` at a published point: the reproduction gate is the record's own printed
  bracket by the same code (G-PIN-LL), and a published-point gate is added in the freeze if the review names a source
  that prints one for this formula.
- **The drafter's arithmetic (arith), word for word.** The command, run in a scratch shell on 2026-12-13, with
  `rows.mjs`'s formula and constants at HALF-1's three partner scales:

  ```
  node -e '
  const MZ=91.1876,v=246.22,c2b=(1-2500)/(1+2500),pi=Math.PI;
  for(const MS of [796.62,997.9,1171.4]){let o=[];for(const mt of [163.5,172.6]){const m2=MZ*MZ*c2b*c2b+3*mt**4/(2*pi*pi*v*v)*Math.log(MS*MS/(mt*mt));o.push(Math.sqrt(m2).toFixed(2))}
   // asked x=Xt^2/MS^2 at LL running top: extra = 3mt^4/(2pi^2v^2)*x(1-x/12)
   const mt=163.5,k=3*mt**4/(2*pi*pi*v*v);const base=MZ*MZ*c2b*c2b+k*Math.log(MS*MS/(mt*mt));const need=(125.25**2-base)/k; const x=6-Math.sqrt(36-12*need);
   console.log(MS,o.join(" "),"asked Xt/MS",Math.sqrt(x).toFixed(3))}'
  ```

  and its output, as printed:

  ```
  796.62 118.22 122.91 asked Xt/MS 1.023
  997.9 121.59 126.92 asked Xt/MS 0.727
  1171.4 123.92 129.70 asked Xt/MS 0.433
  ```

  The columns are: the partner scale; `m_h` with the top at `163.5`; `m_h` with the top at `172.6`; the `|X_t| / M_S` at
  which the leading log with the top at `163.5` gives `125.25`. It counts zero. The staked formula carries the two-loop
  terms, whose QCD part lowers `m_h` at fixed `M_S`, and the paper's own top (section 2); its values at these points were
  not computed.

**Forecast, from the arithmetic above:** line Z fires Z-BELOW at the half's reading in both columns, and line X fires
X-ROOT at all three readings.

## 0. The spine and the record, read first

- **The spine.** `ThirdShare.third_coupling` (`lean/CIRISHolon/ThirdShare.lean`): one read on three copies gives each
  copy a third of the whole rate, so one copy's coupling is the whole's over `sqrt 3`. Its hypotheses are about the
  keystone's rate matrix (`Locks.rate`): rank one, the class vector. This stake constructs none of them. It reads the
  observable at the coupling the theorem names: with `y_U = 1/sqrt 3` the tau fixes tan beta (THIRD-JOIN-1, T-MET), and
  that tan beta is the one the Higgs's tree-level term `M_Z^2 cos^2 2 beta` takes here.
- **The partner scale.** HALF-1 (frozen `8ef7044b`, read `bffa5f71`): with one gauge coupling measured, `alpha_em` fixes
  the common partner scale. The read did not pick the half out from its neighbours; all three readings are read side by
  side, and the window across. No line waits on a ruling among them.
- **What the record does not carry.** The stop mixing `X_t = A_t - mu cot beta` at the partner scale. SPECTRUM-1's
  survivors take `A_0` from a grid (`SPECTRUM1_STAKE.md`); no record derives it. Line X reads the value the measured
  Higgs asks for.
- **The engine's Higgs.** `holon-unify`'s `spectrum.rs` (line 437) carries `m_h` at tree level only; `SPLIT1_RESULTS.md`
  line 32 prints `91.1` GeV everywhere. The loop terms are new in this stake's instrument.

## 1. The question

At the frame's one point, the partner scale `alpha_em` fixes and the tan beta the tau fixes at the third, what is the
light Higgs mass at two loops in the stop sector with no stop mixing, and what stop mixing does the measured `125.25`
GeV ask for there?

- **Line Z.** `m_h` at `X_t = 0`, against the measured `125.25`.
- **Line X.** The `|X_t| / M_S` at which `m_h = 125.25`, on the formula's branch below maximal mixing.

## 2. Definitions

- **The formula**, Eq. (9) of hep-ph/9504316 as opened (section "Seen"), with `M_SUSY = M_S`, one common stop mass:

  ```
  m_h^2 = M_Z^2 cos^2(2 beta) (1 - (3 / 8 pi^2) (m_t^2 / v^2) t)
        + (3 / 4 pi^2) (m_t^4 / v^2) [ X/2 + t + (1 / 16 pi^2) ((3/2) (m_t^2 / v^2) - 32 pi alpha_3) (X t + t^2) ]
  t = ln(M_S^2 / M_t^2)                                      (Eq. 10: the pole mass M_t)
  X = (2 X_t^2 / M_S^2) (1 - X_t^2 / (12 M_S^2)),  X_t = A_t - mu cot beta      (Eq. 3)
  m_t = M_t / (1 + (4 / 3 pi) alpha_3(M_t))                  (Eq. 8)
  alpha_3(M_t) = alpha_3(M_Z) / (1 + (b_3 / 4 pi) alpha_3(M_Z) ln(M_t^2 / M_Z^2)),  b_3 = 11 - 2 N_f / 3, N_f = 5   (Eq. 11)
  v = 174.1 GeV,  M_Z = 91.1876 GeV (units.rs)
  ```

  `beta` is taken at `M_S`, as the paper defines it. The review checks this transcription against the paper's typeset
  equations before the freeze; a difference is fixed in the freeze, not after a read.
- **The leading log**, for G-PIN-LL and the spread: the same formula with the `1 / 16 pi^2` bracket and the
  `(3 / 8 pi^2)` correction to the tree term set to zero.
- **The spread** of a cell: `s = m_h^LL(m = M_t) - m_h^LL(m = m_t)` at `X_t = 0`, the leading log with the pole top in
  both places against the leading log with Eq. (8)'s top in both places, at the cell's `M_S`, tan beta and column. It is
  the record's own measure of the formula's scheme dependence at leading order (`TABLE_ROWS1_NOTE.md` section 3: "With
  the pole mass the formula overshoots"). The instrument prints it at each cell.
- **The readings of the partner scale.** The three staked readings: `M_S = m_E` at `1/alpha_U = 8 pi`, `101/4` and
  `76/3`, the strings of `half1_runs/READ.txt` lines 7, 49 and 50 read as `f64`. **Across the window:** HALF-1's grid,
  the 25 points `832.7867929490566 (2764.3937694694214 / 832.7867929490566)^(i / 24)`, `i = 0..24`
  (`HALF1_STAKE.md` section 2).
- **tan beta at each `M_S`**: the root of `y_u(M_S, tan beta) = 1/sqrt 3 = 0.5773502691896258` by THIRD-JOIN-1's
  bisection (`third_top.rs` on branch `unify/third-join1`, `adbde255`: its bracket, 45 halvings), with the masses
  engine's `predict` at `Point::new(M_S, tan beta)`.
- **Two columns**, read side by side at every `M_S`:
  - **frame**: `M_t` is `predict`'s `m_t_pole` and `alpha_3(M_Z)` is `predict`'s `alpha_s`, at `(M_S, tan beta)`.
  - **measured**: `M_t = 172.57` GeV (`masses.rs` `MT_POLE_PDG`) and `alpha_3(M_Z) = 0.1179` (`units.rs`
    `PDG24_ALPHA_S_MZ`), with the same tan beta.
- **The regime**, of every number this stake reads: one common stop mass `M_S` equal to the partner scale; the stop
  sector at two loops in the leading and next-to-leading logarithm, Eq. (9)'s order; no sbottom, stau, chargino or
  neutralino terms; `mu` enters only through `X_t` (at `cot beta = 0.0203` its share of `X_t` is that fraction of `mu`);
  the light Higgs at `m_A >> M_Z`; tan beta from the tau at the third in the masses engine's tree-level matching at one
  partner scale (THIRD-JOIN-1's regime).

## 3. Lines and branches (exactly one branch fires per cell)

A cell is one `M_S` and one column: six staked cells (three readings by two columns) and fifty printed cells (the 25
grid points by two columns), every one read under the same branches.

**Line Z** at `X_t = 0`, with `d = m_h - 125.25` and the cell's spread `s`:

- **Z-MET**: `|d| <= s`.
- **Z-BELOW**: `d < -s`.
- **Z-ABOVE**: `d > s`.

**Line X**, on `x = |X_t| / M_S` in `[0, sqrt 6]`, where `X` rises from `0` to its greatest value `6` (maximal mixing):

- **X-ROOT**: `m_h(0) < 125.25 <= m_h(sqrt 6)`; the root `x*` by bisection, 60 halvings, is printed.
- **X-NONE-HIGH**: `m_h(0) >= 125.25`: no mixing is asked for.
- **X-NONE-LOW**: `m_h(sqrt 6) < 125.25`: maximal mixing does not reach the measured value.

The forecast is staked on the half's reading in each column. The window's 50 cells are printed under the same branches
and decide no staked line.

## 4. Gates and plants (a red gate means no staked read is taken; each plant must convict its gate)

- **G-PIN-LL**: the instrument's leading log at `X_t = 0`, tan beta 50, with `rows.mjs`'s own constants (`v = 246.22 /
  sqrt 2`, `m` at `163.5` and `172.6` in both places), prints the six strings of `table_rows1/rows.txt` lines 9 to 14
  (`118.9`, `127.4`, `135.8`, `123.7`, `133.9`, `143.7`) at one decimal, each string equal. Plant P-LL: `v = 246.22` for
  `246.22 / sqrt 2` (the factor-two fault); the sector it acts on is the loop coefficient, nonzero in every one of the six
  strings, and the gate FAILS when any string differs.
- **G-PIN-M**: the masses engine at THIRD-JOIN-1's three window points prints `tan_beta_H`, `m_t` pole and `alpha_s`
  equal, as strings, to `third_join1_runs/READ_T.txt` lines 2 to 4. Plant P-M: `y_U = 0.5774` for `1/sqrt 3`; the sector
  is tan beta's root, nonzero in all three strings, and the gate FAILS when any string differs.
- **G-TWO**: Eq. (9) with its `1 / 16 pi^2` bracket and the tree term's correction set to zero equals the leading log bit
  for bit at 75 points (the 25 grid points, `x` at `0`, `1` and `sqrt 6`, tan beta 50, the measured column). Plant P-TWO:
  the bracket left on in the reduced form; nonzero at every point (`t > 0`), and the gate FAILS when one of the 75 differs
  in any bit.
- **G-MAX**: `X` at `x = sqrt 6` exceeds `X` at `sqrt 6 - 1e-3` and at `sqrt 6 + 1e-3`, and equals `6` to `1e-15`. Plant
  P-MAX: `1 / 6` written for `1 / 12` in `X` (its maximum moves to `x = sqrt 3`); nonzero in `X(sqrt 6) - 6`, and the gate
  FAILS when either inequality or the equality is broken.
- **G-TOP**: Eq. (8) and Eq. (11) at `M_t = 172.57`, `alpha_3(M_Z) = 0.1179` give `m_t` with `m_t < M_t` and
  `M_t / m_t - 1` equal to `(4 / 3 pi) alpha_3(M_t)` to `1e-15`. Plant P-TOP: `b_3 = 11 - 2 N_f / 3` at `N_f = 6`; nonzero
  in `alpha_3(M_t)`, and the gate FAILS when the printed `alpha_3(M_t)` differs from the `N_f = 5` value in any bit.
- **G-ROOT**: at every X-ROOT cell, `|m_h(x*)^2 - 125.25^2| <= 1e-6` GeV^2 and the bracket's two ends have opposite signs.
  Plant P-ROOT: the residual read at `x* + 1e-3`; nonzero, and the gate FAILS when the residual exceeds the bound.
- **G-ERR**: no `Err` and every value finite over all 56 cells. Plant P-ERR: `M_S = -1`; the gate FAILS on the `Err` it
  returns.

## 5. Instrument, named here and built only after the freeze

- **Kernel tier: none.** As THIRD-JOIN-1 states for line T (`THIRD_JOIN1_STAKE.md` line 138), the masses engine has no
  kernel tier: it is `holon-unify`'s two-loop running, read as MASSES-1 and TABLE-ROWS-2 read it. The Higgs formula is a
  closed form evaluated in the same Rust example. The read takes no walk and no device.
- **The example** `engine/crates/holon-unify/examples/higgs1.rs`, forking `third_top.rs`'s root (branch
  `unify/third-join1`), with subcommands `gates [--plant P-...]` and `read`. It calls only `predict` and the crate's
  constants; no library file changes.
- **The processor cost, from the record**: THIRD-JOIN-1's line T took three tan beta roots of 45 halvings of `predict`;
  HALF-1's G-TAU made 217 calls of `solve_yu`. This read takes 28 roots (three readings and 25 grid points) of 45
  halvings, plus G-PIN-M's three, plus closed forms. Builds and runs go through the scheduler:
  `~/.local/bin/grace-sched run --owner holon --kind "higgs1 <what>" --peak 4 --priority low --wait 86400 --timeout 3600 -- nice -n 19 <cmd>`,
  with `CARGO_BUILD_JOBS=2`, one job at a time. The read is made twice, in order, and the bytes compared.
- No Python enters the repository.

## 6. What each outcome states, and what is owed beside it

- **Z-MET** at the half's reading: the frame's one point gives the measured Higgs within the formula's own scheme spread
  with no stop mixing. **Z-BELOW**: at that point the measured Higgs needs stop mixing, and line X gives how much.
  **Z-ABOVE**: the point overshoots with no mixing, and the light Higgs bounds the partner scale from above.
- **X-ROOT**: the measured Higgs asks for `x*`, one number, at the frame's point; the Higgs row's bracket of `16.9` GeV
  becomes that one owed number. **X-NONE-LOW**: the stop sector at that point cannot reach `125.25`, and HALF-1's next
  reading is the one read. **X-NONE-HIGH**: no mixing is asked for.
- **Owed beside every branch, as a derivation (campaign 88, with 131 and 136):** the stop mixing at the partner scale
  from the walk, `A_t` and `mu` from what breaks rank one in the heavy family. With it, line X's `x*` becomes a test.
- **Owed as a read:** the full partner spectrum's threshold terms (sbottom and stau at tan beta 49, `m_A` finite), on
  SPECTRUM-1's survivors at the frame's point.

## 7. Prior art

The two-loop formula is Carena, Espinosa, Quiros and Wagner's (hep-ph/9504316, Eq. (9)), equivalent at large tan beta to
Carena, Quiros and Wagner's Eq. (2.32) (hep-ph/9508343) and, at this order, to Haber, Hempfling and Hoang, Z. Phys. C 75,
539 (1997) (not opened). That a light Higgs of `125` GeV in the minimal supersymmetric model asks for TeV stops with
sizeable mixing is the known result (Hall, Pinner and Ruderman, JHEP 04 (2012) 131, arXiv:1112.2703; Draper, Meade,
Reece and Shih, Phys. Rev. D 85, 095007 (2012), arXiv:1112.3068; not opened), credited; reaching it from the frame's own
partner scale and tan beta is a convergent finding when line X fires X-ROOT. Large tan beta from the tau with Yukawa
unification: `PRIOR_ART.md` C25. `PRIOR_ART.md` is searched again before any page states a result of this stake.
