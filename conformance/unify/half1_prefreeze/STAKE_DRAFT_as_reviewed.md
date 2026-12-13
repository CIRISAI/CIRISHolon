# HALF-1: the unified gauge coupling as the half, read at the three couplings with none measured

DRAFT 2026-12-13, for one adversarial review before the freeze. No code for this stake exists and the engine has not
been run at the staked coupling. Campaign 136 (the gauge couplings' row), with 130. Records will be
`conformance/unify/half1_runs/`.

**Written with these numbers in view** (all on the record, none made for this stake): the one-coupling run of
TABLE-ROWS-2 (`conformance/unify/table_rows2/one_coupling.txt`): at the horizon's meeting scale `1.3530e16` GeV the
coupling that reproduces `1/alpha_em(M_Z) = 127.951` is `1/alpha_U = 25.2511`, giving `sin^2 theta_W = 0.23165` and
`alpha_s = 0.11793`; the same at `1.4938e16`, `1.08e16` and `1.86e16`; RUNNING-1's `1/alpha_U = 25.179` at 1 TeV and
`26.025` at 3 TeV (`RUNNING1_RESULTS.md`). **`8 pi = 25.1327` was in view beside those `25.18` and `25.25` when H2 was
formed.** The drafter's one-loop arithmetic from those rows is in section 5. Every comparison with a number already on
the record is arithmetic and counts zero. What this stake reads is new: the engine's run at a coupling fixed in advance,
with no gauge coupling measured.

**Prior art, credited.** The meeting of the gauge couplings at two orders with a common partner threshold is
`PRIOR_ART.md` C23, a convergent finding (Langacker and Polonsky, 1993; PDG 2024, "Grand Unified Theories"). From
memory, to be opened at their sources before any page cites them: Dimopoulos, Raby and Wilczek, and Amaldi, de Boer and
Furstenau, for the meeting itself; a unified coupling fixed by a rule and not by a measurement in string unification
(Kaplunovsky; Dienes), and in the reduction of couplings (Kubo, Mondragon and Zoupanos). The drafter
knows no prior statement that the unified coupling is `g^2 = 1/2`; `PRIOR_ART.md` is searched again before any page
calls it new.

## 0. The spine and the record, read first (each with only what it proves)

- `CIRISHolon.SixCopies.six_is_three_and_two`: keeping a place's sum modulo six is keeping its class of three and its
  parity. `class_has_two`, `class_half`: each class holds two sectors, and a vector spread evenly over a class has
  exactly half its weight on each. `unread_half_untouched`: a read placed on one sector leaves alone every state that
  vanishes there.
- `CIRISHolon.ThirdShare.copy_holds_third`: one read on three copies gives each copy a third of its rate.
- `RUNNING1_RESULTS.md`: the three gauge couplings meet at two orders of the running inside the frame's epoch.
- `TABLE_ROWS2_RESULTS.md`, (b): started from the meeting scale the horizon gives, `1.353e16` GeV, and fixed by
  `alpha_em(M_Z)` alone, the engine gives `sin^2 theta_W = 0.2317` and `alpha_s = 0.1179`: one coupling measured.
- `TABLE_ROWS1_NOTE.md`, item 2, and `DERIVE_N_NOTE.md` chain 2: that meeting scale is `M = v_u^2 / rho_Lambda^(1/4)`,
  the horizon's, with a unit Dirac coupling.

This stake tests none of these. It reads the engine at the coupling H2 names.

## 1. The question

**H2, the half.** At the meeting scale the horizon gives, `M_h = 1.353e16` GeV, the unified gauge coupling is

```
g_U^2 = 1/2,   1/alpha_U = 4 pi / g_U^2 = 8 pi = 25.132741228718345   (bits 0x403921FB54442D18)
```

H2 is a statement about one number. Its reading in the frame, that a gauge coupling squared is the half a class
vector holds on one of its two sectors (`SixCopies.class_half`), is not part of what this stake reads and is owed as a
derivation (section 7).

With H2 no gauge coupling is measured: the meeting scale comes from the horizon, the coupling from H2, and the tau
fixes the one Yukawa. Three reads follow, one for each coupling at `M_Z`.

- **Line E.** `1/alpha_em(M_Z)`.
- **Line W.** `sin^2 theta_W(M_Z)`.
- **Line S.** `alpha_s(M_Z)`.

## 2. Definitions

- **The engine**, as `engine/crates/holon-unify/examples/one_coupling.rs` calls it: for a point
  `p = Point::new(m_S, 50.0)` and `g = Gut { m_u: 1.353e16, inv_u: 8 pi }`, `y = solve_yu(p, g)` and
  `s = flow(p, g, [y; 3], 91.1876)`; `1/alpha_em = (5/3) s[0] + s[1]`, `sin^2 theta_W = s[1] / (1/alpha_em)`,
  `alpha_s = 1 / s[2]`. Its regime is RUNNING-1's and MASSES-1's: two orders in the running, one common partner scale
  `m_S` with tree-level matching, the scheme change at `m_S`, no threshold at the meeting scale.
- **The window** is `m_S` in `{833, 1000, 2764}` GeV: the record's point `1000` and the two edges of ONE-CONTENT-1's
  partner window with supersymmetric dilution, stated there at tan beta 50 (`ONE_CONTENT1_RESULTS.md`, line 20).
  **The grid** is the 25 points `833 (2764 / 833)^(i / 24)`, `i = 0..24`.
- **tan beta is 50**, the record's reader, as in `one_coupling.rs`. The gauge couplings feel it at the second order
  only; the values at the tan beta THIRD-JOIN-1 fixes are printed beside if that stake's line T is read.
- **The measured values** are RUNNING-1's inputs I1 (`RUNNING1_STAKE.md`, PDG 2024): `1/alpha_em(M_Z) = 127.951 +- 0.009`,
  `sin^2 theta_W(M_Z) = 0.23122 +- 0.00004`, `alpha_s(M_Z) = 0.1179 +- 0.0009`.
- **The bar is RUNNING-1's band, by its own two sources** (`RUNNING1_STAKE.md`, "Deriving the band on `D`"): three
  sigma of the measured value, and the spread over the partner scale. Here the partner scale's range is the frame's own
  window, not 1 to 10 TeV. For a coupling `X` with measured `c +- s`: `lo_X` and `hi_X` are the least and the greatest of
  `X(m_S)` over the grid, and `X` meets when `hi_X >= c - 3 s` and `lo_X <= c + 3 s`.
- `m_E`, printed beside and deciding nothing: the root in `m_S` of `1/alpha_em(M_Z) - 127.951` on `[300, 5000]` GeV by
  bisection (45 halvings), or "no root", with `sin^2 theta_W` and `alpha_s` there and whether `m_E` lies in the window.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** None: the read is `holon-unify`'s running, with no kernel tier, read as RUNNING-1, MASSES-1 and
TABLE-ROWS-2 read it, through a new example `half1.rs` that only calls `solve_yu` and `flow`.

| gate | what it reads | green when |
|---|---|---|
| G-PIN | `one_coupling.rs`'s own five lines, reproduced by `half1.rs` with its `at` | each line equal as a string to `table_rows2/one_coupling.txt` |
| G-BITS | the coupling the read is run at | its bits are `0x403921FB54442D18` |
| G-ERR | every call of the read on the grid | no `Err` |
| G-MONO | each of the three couplings on the grid | strictly monotone in `m_S`, so the grid's least and greatest are the window's edges' |

## 4. Plants (each must turn its gate red, and is nonzero in the sector the plant acts on)

| plant | fault | gate | failing number |
|---|---|---|---|
| P-PIN | the meeting scale `1.08e16` in the pin's second line | G-PIN | `25.4216`, `0.23261`, `0.11423` against `25.2511`, `0.23165`, `0.11793` |
| P-BITS | the coupling `25.13` in place of `8 pi` | G-BITS | the bits differ |
| P-ERR | one grid point at `m_S = -1` | G-ERR | an `Err`, or a value that is not a number, printed |
| P-MONO | `alpha_s` negated at the grid's last point | G-MONO | the last step changes sign |

## 5. Staked, before the read

The drafter's one-loop arithmetic from the record's rows and the one-loop coefficients, nothing else: at `m_S = 1000`,
`1/alpha_em` near `127.64`, `sin^2 theta_W` near `0.2313`, `alpha_s` near `0.1196`; at `833`, near `127.89`, `0.2318`,
`0.1180`; at `2764`, near `126.29`, `0.2284`, `0.1297`. So `sin^2 theta_W` and `alpha_s` span their measured values
inside the window, and `1/alpha_em`'s greatest value, at the window's lower edge, stands `0.04` under its bar's lower
edge, `127.924`, which is inside the arithmetic's own error. `m_E` near `790` GeV.

**Forecast: W-MET, S-MET, E-LOW**, with `hi_E` within `0.1` of `127.924`.

## 6. Outcomes: one branch for each line

For each of E, W and S, with its measured `c +- s`:

| branch | condition |
|---|---|
| X-NOT-READ | a gate red |
| X-MET | `hi_X >= c - 3 s` and `lo_X <= c + 3 s` |
| X-HIGH | `lo_X > c + 3 s` |
| X-LOW | `hi_X < c - 3 s` |

Printed beside each line and deciding no branch: the three couplings at each of the three window points with 17
figures; each coupling's difference from its measured value at `m_S = 1000`, in its own units and per cent; `m_E` and
the two couplings there; the unified Yukawa `y` at each window point.

## 7. What each outcome states, and what is owed beside it

- **X-MET:** with the meeting scale from the horizon and the unified coupling at the half, the engine's `X(M_Z)` spans
  the measured value inside the frame's own partner window, with no gauge coupling measured.
- **X-HIGH or X-LOW:** it does not, inside the window; the printed values say by how much at its edges, and `m_E` says at
  which partner scale `alpha_em` would be met.
- **Owed beside every outcome, as a derivation:** why a gauge coupling squared is the half. `SixCopies` proves that a
  class of sites holds two sectors of opposite parity and that a class vector has half its weight on each. H2 reads the
  unified gauge coupling squared as that half. The derivation has to say what in the walk makes a force's strength the
  share of one sector. This stake reads H2's number and proves no part of that.

misfits: M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR,
M-OPTIMUM-AS-VALUE, M-LOOP-BLIND, M-PARITY-PROTECT, M-COND-PROBE

- M-SOLVED-THEN-PREDICTED: `8 pi` is fixed here before the engine is run at it, and nothing is solved from a measured
  gauge coupling; the tau fixes the Yukawa as in every run of this engine. The record's figures in view, `8 pi` beside
  them, are listed at the top.
- M-BAR-FROM-THE-READ: the bar's two sources are RUNNING-1's, on the record before this stake: three sigma of the
  measured value, and the partner window of ONE-CONTENT-1. Neither takes a term from this run.
- M-CONTROL-CANNOT-FAIL, M-PLANT-OBS: each gate has a plant with its failing number (section 4). Each line's bar fails
  for a coupling far from the half: at the record's own `25.4216` the engine's `alpha_s` at `m_S = 1000` is `0.11423`.
- M-PLANT-SECTOR: the carrier is one engine, and each plant acts in the sector its gate reads: P-PIN and P-BITS in the
  run's starting point, P-ERR and P-MONO on the grid's values. Each is nonzero there by the failing number of section 4.
- M-OPTIMUM-AS-VALUE: no fit is made. `m_E` is a root printed beside; the branches read the grid's least and greatest.
- M-LOOP-BLIND: "two orders of the running" names the engine's renormalisation equations; no loop marginal of a circuit
  or a diagram is read.
- M-PARITY-PROTECT: "parity" names the two sectors of a class of sites in `SixCopies`; no parity of a state is read
  and no protection by a parity is claimed.
- M-COND-PROBE: no read is conditioned on another's outcome; each of the three lines takes its branch from its own
  least and greatest values.
- The regime: every number is at tan beta 50, the supersymmetric content, the partner scale stated with it, the meeting
  scale `1.353e16` GeV, and the engine's regime as section 2 states it.

witness: `CIRISHolon.SixCopies.class_half`
