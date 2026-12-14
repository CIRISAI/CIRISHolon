# HIGGS-1: response to the pre-freeze review

The review is `REVIEW.md` in this directory, of revision 2 (`263d49b7`). The research lead accepted every finding on
2026-12-13 and ruled on B1, B2, B3 and M1 to M6. Each item is applied in one pass in revision 3 of `HIGGS1_STAKE.md`,
committed with the review and this response. No code exists; nothing was run. Section numbers are revision 3's.

## The lead's two questions

| item | response | where the fix landed |
|---|---|---|
| Q1, a published `m_h` at a published point | Accepted: none in the four sources. The substitute is applied as the review gives it: the transcription certified against the rendered equations (named as arXiv's HTML v2), a second implementation (G-NODE), a plant on each term, and Eq. (9) at hep-ph/9504316's Fig. 1 point printed beside | "Seen"; section 2, "Printed beside" (ii); section 4, G-NODE |
| Q2, `N_f = 5` | Accepted: it is the paper's. Its sentence is quoted, and the stake no longer calls it a choice | "Seen"; section 2, the formula |

## B: blocking

| item | response | where the fix landed |
|---|---|---|
| B1, two boundaries | Accepted, per the lead's ruling: one boundary. The staked cell takes the partner scale, tan beta, the top and `alpha_s` all from HALF-1's boundary, solved jointly (the inner root in `m_S` for `alpha_em`, the outer root in tan beta for `y_U = 1/sqrt 3`). The masses engine's boundary is column E, printed beside, with the gaps H minus E in tan beta, `M_t`, `alpha_s`, `M_U` and `m_h` at every cell. "The frame's one point" is removed. `top_mass` becomes `pub` so the top is taken on HALF-1's boundary. G-PIN-H pins HALF-1's own root | title; sections 0, 1, 2 ("HALF-1's boundary", "the joint root", "column E"), 5 ("the one library change"), 6; section 4, G-PIN-H |
| B2, the stops at a gauge threshold | Accepted, per the ruling: the regime is the degenerate spectrum, every partner at one mass. Section 0 states that SPECTRUM-1's survivors are not degenerate. Eq. (9) at their stop scale and `A_t` is printed beside, percentile by percentile from `SPECTRUM1_RUN.txt`, deciding nothing. The sbottom and stau terms at their `mu` and tan beta 49 are named as owed, campaign 88 | sections 0, 2 ("Printed beside" (i), "The regime"), 6 |
| B3, no gate on the two-loop terms | Accepted. G-NODE: a Node host evaluates Eqs. (8) to (11) and (9) from the Rust's printed values at all 58 cells and the gate points, to a bound derived from the operation count, `64 eps m_h^2`; plants P-SIGN, P-TREE, P-T2, P-POLE, each in the Rust only. G-TOP pins the value written in the stake at `M_t = 175`, `alpha_3(M_Z) = 0.118`: `0.10787513795956376` and `167.33862999355154`, with P-TOP at `N_f = 6` | section 4, G-NODE and G-TOP; section 5 |

## M: major

| item | response | where the fix landed |
|---|---|---|
| M1, the bar | Accepted: line Z's bar is `3` GeV, quoted from hep-ph/9504316's abstract, on `|d| = 3`; cells above `1.5` TeV are printed with the range named; the leading log's pole-against-running difference is printed beside | section 3, line Z |
| M2, the top's two conversions | Accepted: section 2 names the convention (the engine's two-loop pole, converted back by Eq. (8) at one loop) and the engine's own `m_t(m_t)` is printed beside each cell | section 2, the formula |
| M3, line X is solved | Accepted: X-ROOT states "the stop mixing the measured Higgs asks at this `M_S`, in Eq. (9)'s regime and scheme, a solved value"; the convergence clause is removed from section 7, which now says no comparison is staked or claimed; both maxima are named and `m_h(2)` printed | sections 2 (x), 3, 6, 7 |
| M4, the readings | Accepted: all four of HALF-1's readings (`25` at `617.4` GeV added), the half staked; "HALF-1's next reading is the one read" deleted; the count printed: 58 cells, 116 branch reads, 2 staked (column H at the half, lines Z and X). The count is 58, not 56: column E is read at the four readings' `m_S` as well as on the grid | section 2, "The cells"; section 6 |
| M5, outcomes | Accepted: each outcome states the cell's number in its regime; "no branch moves a row of the fair table; a change to the Higgs row goes to the research lead"; column H carries the finding and column E is its comparison, stated before the read, with the gaps printed when they fire different branches | section 6 |
| M6, "Seen" | Accepted: added HALF-1's `y_U = 0.5997` and `alpha_s = 0.11739` at `m_E`, its fourth reading `617.4` GeV, SPECTRUM-1's survivors (`|mu|`, stops, `A_t`, `Q`, line 80), ONE-CONTENT-1's one-content window `833` to `3095`, the sources' accuracy statements and the diagrammatic maximum as the review quotes them, and the review's own arithmetic | "Seen when this was written" |

## S: should fix

| item | response | where the fix landed |
|---|---|---|
| S1, `READ.txt` line | Accepted: `m_E` at `8 pi` cited at line 5 | "Seen"; section 4, G-PIN-H |
| S2, G-MAX's bound | Accepted: four spacings of `6`, derived (two from `fl(sqrt 6)^2`, one each from the product and the difference) | section 4, G-MAX |
| S3, G-ROOT's bound | Accepted: `S u(x*) + 8 u(125.25^2)`, the slope times one spacing in `x` after 60 halvings plus `m_h^2`'s rounding | section 4, G-ROOT |
| S4, P-ERR | Accepted: the instrument's domain check (`m_S > M_t`, `x` in `[0, sqrt 6]`) is named, and P-ERR sets one cell's `m_S` to `100` GeV against it | section 4, G-ERR |
| S5, line X's overlap | Accepted, both: G-MONO with plant P-MONO, and the branches taken in order, X-NONE-HIGH first | sections 3 and 4 |
| S6, Z-ABOVE | Accepted: "in Eq. (9)'s regime the stop-only Higgs then bounds the degenerate partner scale from above" | section 6 |
| S7, G-TOP's plant | Accepted: the value is written in the stake (B3) | section 4, G-TOP |
| S8, provenance | Accepted: the base is `origin/main` at `9937725f`; `masses.rs` byte-identical there, at `adbde255` and at `5cd181af` (digest printed); `third_top.rs`'s root and `half1.rs`'s bisection copied from those commits. `MT_POLE_PDG` is no longer used: the measured column is dropped under B1's ruling, and G-TOP's point is the paper's `M_t = 175` | section 5 |
| S9, the tan beta bracket | Accepted: `[40, 57]` named for both roots; G-ERR reports a missing bracket by its point | sections 2 and 4 |

## N: notes

| item | response | where the fix landed |
|---|---|---|
| N1, the witness | Accepted: section 0 says the Higgs has no step of its own and the witnessed step moves the read through the top | section 0 |
| N2, `M_SUSY` | Accepted: `M_SUSY^2 = m_S^2 + m_t^2`, CEQW's mean of the stop diagonal entries with D-terms omitted; Eq. (9) with `M_SUSY = m_S` printed beside | section 2 |
| N3, bibliography | Accepted: the titles and journal records as the review checked them; Haber, Hempfling and Hoang described as another form, and "the same at this order" dropped | section 7 |
| N4, X-NONE-HIGH and line Z | Accepted: stated in section 6 | section 6 |
| N5, tan beta solved anew | Accepted: the misfit line now says the partner scale and tan beta are solved anew by HALF-1's and THIRD-JOIN-1's roots, never against the Higgs | misfits line |
| N6, the spread | Accepted: printed beside under M1 | section 3 |
| N7 | No change needed | none |
