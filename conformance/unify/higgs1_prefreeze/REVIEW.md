# HIGGS-1 pre-freeze review (one adversarial review of `HIGGS1_STAKE.md`, revision 2 at `263d49b7`)

Reviewer: a fresh agent, 2026-12-13. The first pass was made on revision 1 (`04cb6024`); this file reviews revision 2 as
it stands, and drops the findings that revision 2 fixed (the two-loop top conversion against Eq. (8); `alpha_3 / pi` at
`masses.rs` line 426, now unused; G-TWO's point count; P-LL's wording; the spread's tan beta).

Read: the stake twice; `CLAUDE.md` (campaign, maximal, writing, building); `TABLE_ROWS1_NOTE.md` section 3,
`table_rows1/rows.mjs`, `rows.txt`; `HALF1_STAKE.md`, `HALF1_RESULTS.md`, `half1_runs/READ.txt`;
`THIRD_JOIN1_RESULTS.md`, `third_join1_runs/READ_T.txt`, `third_top.rs` at `adbde255`; `ONE_CONTENT1_RESULTS.md`;
`SPECTRUM1_STAKE.md`, `SPECTRUM1_RESULTS.md`; `SPLIT1_RESULTS.md`; `masses.rs` (lines 19 to 30, 293 to 470), `spectrum.rs`
near 437, `units.rs`; `ThirdShare.lean`; `PRIOR_ART.md` (no Higgs-mass entry). Outside, by arXiv number only, through
the arXiv abstract and HTML pages: hep-ph/9504316 (v2), hep-ph/9508343, hep-ph/9609331, hep-ph/0001002, and the abstract
pages of arXiv:1112.2703 and 1112.3068 (hep-ph/0208209's HTML returned 404). Every number of mine is at a point off the
staked cells: `M_S = 1500`, the record's points `833`, `1500`, `2764`, or the paper's own `M_t = 175`.

## The lead's two questions

**Q1. A published `m_h` at a published point for this formula.** None found. CEQW (hep-ph/9504316) prints no `m_h`
value in text or captions; its figures are curves (Fig. 1: `M_SUSY = 1` TeV, tan beta `15` and the fixed point, `X_t = 0`
and `6`; Fig. 2: `M_t = 175`; Fig. 3: `M_t = 175`, `M_SUSY = 1` TeV). Haber, Hempfling and Hoang (hep-ph/9609331) print
curves only (Figs. 1, 2 at tan beta 20 and 1.5, `m_A = 1` TeV) and use `v = 246` with the top at `mu_t = sqrt(m_t
M_SUSY)` (their Eqs. 2.5, 2.15, 2.18): another form. Carena, Haber, Heinemeyer, Hollik, Wagner and Weiglein
(hep-ph/0001002) print no table of absolute values. The drafter's statement holds on these four papers. The honest
substitute is three gates and one printed line, all named before the read:
- *Transcription* is certified by this review against the paper's equations (done: section 2 matches Eqs. (3), (8),
  (9), (10), (11) and `v = 174.1` GeV as rendered on arXiv's HTML v2; the PDF was not readable, so the freeze names the
  rendering).
- *Coding* is certified by a second implementation in another language: a Node `.mjs` host (allowed by the house rules)
  that evaluates Eqs. (8) to (11) from the printed `M_t`, `alpha_3(M_Z)`, tan beta, `M_S`, `x`, and agrees with the Rust
  to a derived bound (a few spacings of `m_h^2`) at every one of the 56 cells and the gate points. This is G-NODE below.
- *Each term* is certified by a plant on it (B3).
- *The published curve* is printed beside, deciding nothing: Eq. (9) at CEQW Fig. 2's or Fig. 3's stated point
  (`M_t = 175`, `M_SUSY = 1` TeV), set beside the figure as the paper draws it.

**Q2. `N_f = 5`.** It is the paper's: "where `b_3 = 11 - 2 N_f / 3` is the one-loop QCD beta function and `N_f` is the
number of quark flavours, which is equal to 5 at scales below `M_t`" (hep-ph/9504316, at Eq. (11)). Eq. (11) runs from
`M_Z` up to `M_t`, below `M_t` throughout, so `N_f = 5` is forced by the equation's range. The stake should quote that
sentence and drop the suggestion that it is chosen.

## B: blocking

**B1. "The frame's one point" is two points on two gauge boundaries.** (Unchanged by revision 2.)
Stake: "At the frame's one point, the partner scale `alpha_em` fixes and the tan beta the tau fixes at the third".
`m_E` is HALF-1's root on HALF-1's boundary: `1/alpha_U = 8 pi` at `M_h = 1.353e16`, tan beta 50, where the tau gives
`y_U = 0.5997` (`READ.txt` line 11). The frame column's tan beta, `M_t` and `alpha_3(M_Z)` come from `predict`, whose
boundary is `gut(p)` (`masses.rs` 300 to 304): `M_U` and `1/alpha_U` from the measured `alpha_1`, `alpha_2` meeting, with
`alpha_s` an output (`READ_T.txt`: `M_U = 1.59e16`, `alpha_s = 0.12025` at `833`, against HALF-1's `0.11739` at `m_E`).
`M_S` is read at `y_U = 0.600` and one `M_U`; tan beta and the top at `y_U = 0.577` and another. `m_h^2` goes as `M_t^4`,
and the frame column's `alpha_3(M_Z)` now enters Eq. (11) directly.
Fix: (a) stake the joint root `(m_S, tan beta)` of `1/alpha_em(M_Z) = 127.951` and `y_U = 1/sqrt 3` on one boundary and
read `M_t` and `alpha_s` from that flow; or (b) remove "one point" from sections 0, 1 and 6, state the regime as "HALF-1's
`m_E` with THIRD-JOIN-1's engine at that `m_S`", and print beside every cell `predict`'s `alpha_s(M_Z)` and `M_U` with
HALF-1's at the same `m_S`.

**B2. `M_S = m_E` sets the stops at a gauge threshold that the record's spectrum reads as something else.** (Unchanged.)
Stake, section 2: "one common stop mass `M_S` equal to the partner scale ... `mu` enters only through `X_t`". HALF-1's
`m_S` is the single threshold of the gauge running. SPECTRUM-1 reads that threshold as `T_SUSY` (Carena, Pokorski,
Wagner, eq. 16), `|mu| (M_2 / M_3)^(28/19) (...)`; a `T_SUSY` in the window needs `|mu|` of `2.6` to `19` TeV and
multi-TeV stops (`SPECTRUM1_RESULTS.md` lines 7, 9, 80: "`m_h` is not read: ... the stops are multi-TeV"). CEQW's
`M_SUSY` is the root of the mean of the stop mass matrix's diagonal entries (its Eq. 30). Setting the stop mass to `m_E`
reads the fully degenerate spectrum, which the record's spectrum campaign does not hold; at the record's multi-TeV `mu`
and tan beta 49 the sbottom and stau terms are not small, so "`mu` enters only through `X_t`" fails there.
Fix: name the regime "the degenerate spectrum, every partner at `m_E`" in sections 0, 2 and 6, say in section 0 that
SPECTRUM-1's survivors are not degenerate, and print beside Eq. (9) at SPECTRUM-1's survivors' stop scale (its E3 `Q`)
with their `X_t`, deciding no branch.

**B3. No gate convicts a fault in the terms the staked read uses.**
G-TWO zeroes the bracket and the tree correction and compares with the leading log, so it convicts only the wiring of
the flags. G-PIN-LL pins the leading log. G-TOP pins Eqs. (8) and (11), and its identity, "`M_t / m_t - 1` equal to `(4 /
3 pi) alpha_3(M_t)`", is Eq. (8) read back. A wrong sign on `32 pi alpha_3`, `3 / (4 pi^2)` written for `3 / (8 pi^2)` in
the tree correction, `(X t + t)` for `(X t + t^2)`, or `m_t` in `t` for `M_t` all pass every gate, and line Z reads the
full Eq. (9).
Fix: G-NODE (Q1): the Node host's Eq. (9) agrees with the Rust's at every cell to a derived bound. Plants against G-NODE,
each in the Rust only: P-SIGN (`+32 pi`), P-TREE (`3 / (4 pi^2)`), P-T2 (`t` for `t^2`), P-POLE (`m_t` in `t`). Each
moves `m_h` by more than a GeV at `M_S = 1500` (my arithmetic: the bracket's coefficient there is `c = -0.061` against
`1/2`). G-TOP pins a value written in the stake at an off-cell point: at `M_t = 175`, `alpha_3(M_Z) = 0.118`, `N_f = 5`,
`alpha_3(M_t) = 0.10787513795956376` and `m_t = 167.33862999355154` (my Node; `N_f = 6` gives `0.10868606753918927`),
equal at 15 figures.

## M: major

**M1. Line Z's bar is the leading log's pole-against-running difference.** Stake: "the record's own measure of the
formula's scheme dependence at leading order (`TABLE_ROWS1_NOTE.md` section 3: 'With the pole mass the formula
overshoots')". The cited sentence says the pole choice is wrong ("as it is known to"), not that the difference is a
spread, and the read is at two loops. The sources state the accuracy of their own formula: "reproduces the numerical
results within an error of less than 2 GeV in all cases" (hep-ph/9504316, after Eq. (8), `m_A ~ M_SUSY`); "an error of
less than 3 GeV" for `M_SUSY` up to about `1.5` TeV with arbitrary `m_A`, tan beta and mixing (its abstract);
"typically within about 2 GeV for most parts of the MSSM parameter space" (hep-ph/0001002, section 3). The degenerate
regime of B2 is `m_A ~ M_SUSY`, and all three readings and the grid up to `1.5` TeV lie in the stated range; the grid's
top 7 points (`1.68` to `2.76` TeV) do not.
Fix: the bar is `3` GeV, quoted from the abstract, on `|d| = 3`; the cells above `1.5` TeV are printed with that range
named; `s` is printed beside. A second published measure of the expansion's own ambiguity is the difference between
hep-ph/0001002's Eq. (25) and Eq. (9) (Eq. (25) adds `(4 alpha_s / 3 pi - 5 h_t^2 / 16 pi^2) t`, by that paper's
statement); print it beside if wanted.

**M2. The frame column's top goes round a loop of two conversions.** `M_t` is `predict`'s pole, made from the engine's
running top by `top_mass`'s two-loop relation (`masses.rs` 414 to 428); Eq. (8) converts it back at one loop, so the
frame column's `m_t` is not the engine's own `m_t(m_t)`. At the measured pole the two relations give `164.98` and
`163.44` GeV (my arithmetic), `1.5` GeV apart. That is the paper's convention and fine to stake; name it in section 2 and
print the engine's own `m_t(m_t)` beside each frame cell.

**M3. Line X is a solved value, and fires X-ROOT by construction wherever line Z is below and maximal mixing reaches.**
Section 6, "the Higgs row's bracket of `16.9` GeV becomes that one owed number", and section 7, "a convergent finding
when line X fires X-ROOT", claim more than a root solved against the measured value; the stake's own M-OWED says the
mixing is not derived. Also, `x = sqrt 6` is the effective-theory maximum; the diagrammatic (on-shell) maximum is near
`2` (hep-ph/0001002 section 3: "`(X_t)_max ~ +-sqrt 6 M_S`" against "`(X_t)_max ~ 2 M_S`").
Fix: X-ROOT states "the stop mixing the measured Higgs asks at this `M_S`, in Eq. (9)'s regime and scheme". A
convergence with Hall, Pinner and Ruderman or Draper, Meade, Reece and Shih needs a staked comparison at their
calculation level and scheme, or leaves section 7.

**M4. The readings are three of HALF-1's four, and X-NONE-LOW picks a reading after the read.** HALF-1's look-elsewhere
table has `1/alpha_U = 25` at `m_E = 617.4` GeV (`READ.txt` line 48); the stake drops it without a rule, and it lies below
the grid too, so neither the staked cells nor the printed ones carry it. X-NONE-LOW: "HALF-1's next reading is the one
read" chooses the reading by the outcome. The look-elsewhere count is not printed.
Fix: add the `25` reading as a staked or printed cell, or state the rule that drops it; delete "HALF-1's next reading is
the one read"; print the count: 56 cells by two lines, 112 branch reads, 2 staked (the half's reading in each column).

**M5. Outcomes claim more than the regime, move a row, and leave the two staked cells' disagreement unread.** Z-MET:
"the frame's one point gives the measured Higgs ... with no stop mixing": `X_t = 0` is not derived. X-ROOT's "the
Higgs row's bracket ... becomes" rewrites a root-document line, which is the research lead's ruling. The forecast is now
staked "on the half's reading in each column", but section 6 speaks of one point and one outcome: it does not say what
is stated when the frame and measured columns fire different branches.
Fix: each outcome states the cell's number in its regime; add "no branch moves a row of the fair table; a change to the
Higgs row goes to the research lead"; state that the frame column carries the finding and the measured column is
printed as its comparison, or the reverse, before the read.

**M6. "Seen when this was written" omits record numbers that bear on the read.** Missing: HALF-1's `y_U = 0.5997` at
`m_E`, tan beta 50 (`READ.txt` line 11; B1), with HALF-1's `alpha_s = 0.11739` at `m_E` beside THIRD-JOIN-1's three;
HALF-1's fourth reading, `617.4` GeV (M4); SPECTRUM-1's survivors, `|mu|` `2.6` to `19` TeV, multi-TeV stops, line 80 (B2);
ONE-CONTENT-1's one-content window, `833` to `3095` GeV; the sources' accuracy statements (M1), which the same opening
read.
Fix: add them.

## S: should fix

**S1.** Citation: `m_E` at `8 pi` is on `READ.txt` line 5, not line 7 (line 7 is line W), in "Seen" and section 2.
Lines 49 and 50 are right.

**S2.** G-MAX's `1e-15` is not derived. A correct instrument gives `X(sqrt 6) - 6 = -8.88e-16` in f64 (`sqrt(6)^2 =
5.999999999999999`), a margin of `1.1e-16`; another evaluation order can give two spacings and fail. Bound it by a stated
number of spacings of `6` (`8.88e-16` each).

**S3.** G-ROOT's `1e-6` GeV^2 is not derived. After 60 halvings the bracket is one f64 spacing in `x`; the residual is the
slope `d m_h^2 / dx` (of order `3.6e3` GeV^2 per unit at `M_S = 1500`) times that spacing, plus the rounding of `m_h^2`:
of order `1e-11` GeV^2. Derive the bound from those two terms.

**S4.** P-ERR, `M_S = -1`: Eq. (10) takes `ln(M_S^2 / M_t^2)`, finite at `M_S = -1`, and `predict(Point::new(-1, tb))`
is not shown to refuse. Name the instrument's own domain check (`M_S > M_t`, `0 <= x <= sqrt 6`) and plant against it.

**S5.** Line X's branches overlap if `m_h(x)` is not monotone (`m_h(0) >= 125.25` and `m_h(sqrt 6) < 125.25` both hold).
It is monotone on `[0, sqrt 6]` while `1/2 + c t > 0`, that is `M_S` below about `9.9` TeV (my arithmetic, `c = -0.061`).
Add a gate G-MONO over the 56 cells, or order the branches (X-NONE-HIGH first).

**S6.** Z-ABOVE: "the light Higgs bounds the partner scale from above" holds only in the stop-only regime; the omitted
sbottom and stau terms at tan beta 49 lower `m_h`. Write "in Eq. (9)'s regime".

**S7.** G-TOP's plant: "the gate FAILS when the printed `alpha_3(M_t)` differs from the `N_f = 5` value in any bit"
compares the code with itself unless the value is written in the stake (B3's fix gives it).

**S8.** Instrument provenance: `third_top.rs` lives on `unify/third-join1` at `adbde255`, which is not an ancestor of
`263d49b7`; `half1.rs` is not on this branch. `masses.rs` is the same at both. Name the base commit the example is built
on. `MT_POLE_PDG` is a pair, `(172.57, 0.29)`: write `MT_POLE_PDG.0`.

**S9.** `third_top.rs`'s bracket is `[40, 57]` with a "no bracket" error; it is on the record from `833` to `2764`. The
reading at `796.6` lies below it; name the bracket in section 2 and let G-ERR report a missing bracket by its point.

## N: notes

**N1.** Witness: `third_coupling` is the step behind tan beta (`y_U = 1/sqrt 3`); the Higgs has no step of its own on the
spine. Tan beta enters Eq. (9) through `cos^2 2 beta` (`0.9983` to `0.9984` between `49` and `50`); it enters the frame
column's top through `predict`. Say that the witnessed step moves the read through the top.

**N2.** CEQW's `M_SUSY^2` is the mean of the stop diagonal entries, which include `m_t^2`; with `M_S = m_E` taken as the
soft mass, `t` shifts by `ln(1 + m_t^2 / m_E^2)`, `0.012` at `1500` GeV. Name which is meant.

**N3.** Bibliography, checked on the abstract pages: CEQW, Phys. Lett. B 355, 209 (1995); CQW, Nucl. Phys. B 461, 407
(1996); Haber, Hempfling, Hoang, "Approximating the radiatively corrected Higgs mass in the Minimal Supersymmetric Model",
Z. Phys. C 75, 539 (1997), hep-ph/9609331 (its form uses `mu_t = sqrt(m_t M_SUSY)` and `v = 246`: "the same at this
order" is a statement to cite from hep-ph/0001002 or drop); Hall, Pinner, Ruderman, "A Natural SUSY Higgs Near 125 GeV",
JHEP 04 (2012) 131 (by its DOI); Draper, Meade, Reece, Shih, "Implications of a 125 GeV Higgs for the MSSM and Low-Scale
SUSY Breaking", Phys. Rev. D 85, 095007 (2012) (by its DOI). Replace "not opened" with these.

**N4.** X-NONE-HIGH is `d >= 0` of line Z at the same cell; the two lines are not independent.

**N5.** "M-SOLVED-THEN-PREDICTED: the partner scale and tan beta are read off frozen records": tan beta at the 28 points
is solved anew by THIRD-JOIN-1's root (not against the Higgs); say so.

**N6.** The spread with Eq. (8)'s top in both places is a few GeV at the record points, smaller than revision 1's; under
M1 it is printed beside.

**N7.** No forbidden or hedge words, no durations; the scheduler line is complete.

## Verdict

Restate the point and the regime, then freeze after the listed fixes. B1 and B2 concern the object: the stake reads the
stops at a partner scale from one gauge boundary with a top from another, and sets the stops at a gauge threshold the
record's spectrum campaign reads as multi-TeV stops with multi-TeV `mu`. B3 leaves Eq. (9)'s two-loop terms without a gate
that convicts a fault; with no published point in the four sources, the substitute is a second implementation in Node
with a plant on every term, and the published curve printed beside. M1 replaces the bar with the sources' stated `3` GeV.
Revision 2's adoption of Eq. (9) with its own top and `N_f` is correct against the paper, and `N_f = 5` is the paper's.
