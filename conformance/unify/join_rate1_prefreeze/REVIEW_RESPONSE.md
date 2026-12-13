# JOIN-RATE-1, the lead's answer to the pre-freeze review

The review (`REVIEW.md`, beside this file, unchanged as it was sent) has 18 findings: 3 block the freeze, 4 must be
fixed, 8 should be fixed, 3 notes. Every one is accepted. The fixes are applied in one pass to
`conformance/unify/JOIN_RATE1_STAKE.md`; the draft as reviewed is commit `1d88086d`.

**What the review saw, to be disclosed in the stake word for word.** Its arithmetic was at the paper's own points only:
Eq. (104) and Eq. (105) as printed (with `17/54`, read as an equation for `h_t^2`), from Appendix A's inputs.
`gamma^fl / T = 5.1933e-3` at `T = 1e7` GeV and `4.8322e-3` at `T = 1e13` GeV at `mu = 2 pi T`; with `17/90` the value at
`1e7` is `5.2081e-3`; with `mu = T` it is `5.2793e-3`; `h_t(1e9) = 0.6005797` and `h_t(1e12) = 0.5265134` against
Table 1's `0.600` and `0.526`; `g1, g2, g3 = 0.3939, 0.5769, 0.6886` and `0.41355, 0.5520, 0.6062`. Nothing was
evaluated at the join's couplings.

| # | finding | ruling |
|---|---|---|
| 1 | G-ENG-N's relative tolerance fails for a correct read: the off-diagonal is a difference of entries of the start's size, so its rounding is absolute | Accepted. The bound is derived for the quantity as it is computed: absolute, in units of `max |y|`, growing with the count of reads; the relative comparison with `exp(-kappa n)` is kept only over the `n` where the true off-diagonal stays above the absolute bound, and the stake prints that `n`. `tol_H` is rederived (finding 10). |
| 2 | G-TABLE fails on `h_t` for a correct transcription of the paper's own running | Accepted. G-TABLE gates the three gauge couplings at half a unit of Table 1's third decimal. `h_t` at Table 1's two points is printed beside with its difference and gates nothing: the form of Eq. (105) is decided by G-SM-PIN, which the review's arithmetic shows convicts `17/90`. Eq. (105) is stated as an equation for `h_t^2`, in the review's form. A plant is added, `17/90` in place of `17/54`, with G-SM-PIN as its gate and the review's `5.2081e-3` as its failing number. No tolerance is widened. |
| 3 | The band `e_C` leaves out the paper's own next-order estimate and its validity condition | Accepted. A term is added from the paper's own sentence, "about 20%" at `G ~ 0.3` with the next order one power of `G` beyond, carried to the join's `G` by that scaling and printed. The stake states the regime: line C evaluates a leading-order result past the condition `|p| >> sqrt(G) T` under which the paper derives it, and each branch says "by the paper's leading-order formula carried to the join's couplings". |
| 4 | C's branches overlap when `e > 2` | Accepted. With `lo = X_1 - e` and `hi = X_1 + e`, in this order: C-UNDER (`hi < 1`); C-OVER (`lo > 3`); C-SPAN (`hi > 3`, the band reaches above R3's range); C-RANGE (`lo > 1`); C-NONE (`lo <= 1 <= hi`). Exactly one fires for every finite pair. |
| 5 | The rate is not linear in `y_tau^2` at the join, so constant factors are a definition at `y_H`, not a factorisation | Accepted. Every factor is defined as a ratio at `y = y_H`, and the order in `h` that line C keeps is stated. The Standard Model's own tau-Yukawa terms beyond leading order are a named factor, `F_y`, owed and not read here. |
| 6 | The remainder leaves out the content above `M_U`, where every scale of the read lies | Accepted. The remainder is three named factors, each owed: `F_y` (finding 5), `F_susy` (the second doublet, the superpartners, the bottom and tau terms of `H_d` in place of the top's), `F_U` (the unified theory's states above `M_U`: its heavy vectors, the multiplets that hold `l` and `R` with quarks, the colour-triplet Higgs states). `X_1` is what their product is asked for. The primary row is stated as a regime, "the Standard Model's diagrams at the unified coupling held flat", not as the join's plasma. |
| 7 | G-INT cannot be written: `q_R` has no equation | Accepted. `q_R` is held at zero in both rows and the stake says so; the paper's Eq. (92) is quoted beside. |
| 8 | The comparison holds on the difference of the sectors, not on one sector | Accepted. Line H compares on `N_l - N_lbar` against `q_l`, with `delta n^+ = -delta n^-` stated as the paper's regime. |
| 9 | The reader's `kappa` started as `Im(Lambda_tau) / (H z)` at about `8e-3 f^2 T`, and the stake does not say so | Accepted. Section 0 states where the convention comes from (`conformance/baryo/t5/lepto.py`, Blanchet, Di Bari and Raffelt; Blanchet, Di Bari, Jones and Marzola) and that R3 kept the operator and substituted the paper's `gamma^fl`. The list owed beside H-HALF names `lepto.py` and the records built on it. Printed beside, deciding nothing: the two literatures' off-diagonal coefficients in units of the record's `c`. |
| 10 | How `F_half` is computed is not defined, and no gate can fail on the identification | Accepted. `F_half` is the ratio of two named closed forms, the paper's off-diagonal rate and the reader's `kappa`, and the stake says that line H reads a transcription: the gates and plants test the code that carries the two forms, and the identification rests on the quoted text. |
| 11 | In the secondary, the not-tau Yukawa is the muon's, not the electron's | Accepted. The bound `h_o = h_tau m_mu / m_tau` from the PDG masses, with the source stated. |
| 12 | The three `T*` belong to coefficient-one runs, not to the located points | Accepted. Each `X_a` uses the `T*` of its own located point, read from `LOCM.txt`; `T*_1` is stated as the bracket's last point with its `m`. |
| 13 | `e_C` is said to have nothing set by hand, but its form is a choice | Accepted. The quadrature sum, the factor-two scale band and the 15 % are each named as a ruling with its source, and the terms the paper calls small and does not bound are named as left out. The sentence goes. |
| 14 | C-NONE's wording overstates | Accepted. Each branch states what the remainder is asked for. |
| 15 | `F_coup` keeps a diagram the theory does not have | Accepted with finding 6: `F_susy` is defined as the rate with the join's own Higgs over the rate with the Standard Model's diagrams, at the join's couplings, with the top terms' removal and `3 y_b^2 + y_tau^2` named inside it. |
| 16 | `1/alpha_U = 25.179` is RUNNING1's row at tan beta 50; the stake's regime is 49.26 | Accepted as a statement of regime: the row is the record's at tan beta 50, and the stake says so. |
| 17 | Eq. (21) is rearranged, not verbatim; Eq. (60) is on page 20; the pilot quote's "above" | Accepted. Eq. (21) is printed as the paper prints it, with the rearranged form beside; the page is corrected; the pilot quote is marked as the brief's words. |
| 18 | The argument for the natural logarithm is not a proof | Accepted. The base is fixed by where the logarithm comes from, Eqs. (52b) and (57). |

**What does not change.** Line H's identification, its algebra and its forecast (the review checked each and found them
right); the transcription of Eq. (97); the primary row's ruling (the join's own staked point, the unified coupling held
flat above `M_U`); the thresholds `1`, `3` and the located `m_a`.

**One thing this answer adds for the record.** With finding 3's term the band on line C is wide: at the join's `G` the
paper's own scaling puts the next order at an appreciable fraction of the leading one. Line C is kept: it states the
regime the record's coefficient was carried in, and what the remainder is asked for, with that band printed. Line H is
exact and does not depend on it.
