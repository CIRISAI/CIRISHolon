# JOIN-RATE-1, pre-freeze adversarial review

Stake reviewed: `conformance/unify/JOIN_RATE1_STAKE.md` at `1d88086d` (branch `unify/join-rate1`).
Paper opened: arXiv:1303.5498v1, the 43-page PDF fetched from arxiv.org and read in full text (pages 1 to 43).
Record opened: the files the brief names, plus `conformance/baryo/t5/lepto.py` (the vendored model `two_sector.rs` cites)
and `conformance/unify/SPECTRUM1_STAKE.md`.

Arithmetic in this review is at the paper's own points only (its Eq. (104) and (105) running from its Appendix A inputs,
read at `1e7`, `1e9`, `1e12`, `1e13` GeV, and Table 1), marked (arith). Nothing was evaluated at the join's couplings.
The scratch script is outside the repository and is not part of the record.

Count: 3 block the freeze, 4 must be fixed, 8 should be fixed, 3 notes. Seven parts checked and right are listed at the end.

## Block the freeze

**1. G-ENG-N's relative tolerance fails for a correct read.** (Section 2, gate G-ENG-N, line 152; tol_H, line 164.)
- What is wrong: the gate asks for the tau-basis off-diagonal after `n` reads to equal `exp(-kappa n)` times its start
  to relative `16 n 2^-52`, for `n` up to `1024` at `kappa = 7.765403e-2`. At `n = 1024`, `exp(-kappa n) = exp(-79.5)`,
  about `3e-35`. The off-diagonal is not stored. Each read computes it as `c = 0.5 s2 (y0 - y1) + c2 y2` from entries
  that stay of the start's size (`0.1` to `0.3`), because the read keeps the tau-basis diagonal. That subtraction carries
  an absolute rounding error of order `2^-53 x 0.3`, and so does each stored entry after every update. Once the true
  off-diagonal falls below about `1e-4` of its start, that absolute error is larger than the relative bound allows.
  For a start of about `0.15` this happens near `n = 100`, where `exp(-7.8) x 0.15 = 6e-5` and an absolute `1e-16`
  is a relative `2e-12`, against `16 x 100 x 2^-52 = 3.6e-13`.
- Evidence: the read's own form (`two_sector.rs:123`, `walk.rs:230`; the stake's line 55). The stake's derivation
  ("the doubling holds the cancellation in `c`") treats the cancellation as a relative error. The error is absolute.
- Consequence: a correct transcription turns G-ENG-N red, so H-NOT-READ fires and line C is NOT-READ.
- A fix must achieve: a bound derived for the quantity as it is computed. Either use an absolute bound in units of
  `max |y|`, or limit `n` to the range where `exp(-kappa n)` stays far above `2^-52`. Then rederive `tol_H`.

**2. G-TABLE fails for a correct transcription of the paper's own running.** (Section 3, G-TABLE, line 279.)
- (arith) Eq. (104) and Eq. (105), with the printed `17/54`, from Appendix A's inputs. RK4 in `ln mu` with 4,096,
  20,000 and 80,000 steps gives the same seven figures:
  - `h_t(1e9) = 0.6005797`, against Table 1's `0.600`: off by `5.8e-4`.
  - `h_t(1e12) = 0.5265134`, against `0.526`: off by `5.1e-4`.
  - Both exceed the gate's `0.0005`.
  - `g1, g2, g3` pass: `0.3939, 0.5769, 0.6886` and `0.41355, 0.5520, 0.6062`.
- Table 1 rounds, it does not truncate: `g2(1e9) = 0.5769` prints `0.577`. So the `h_t` offset belongs to the paper.
  Possible sources are a different start for the top running, or extra terms. It is not a transcription fault.
- Eq. (105) has to be read as an equation for `h_t^2`, `mu d(h_t^2)/d mu = (9/2)(h_t^2 / 8 pi^2)(h_t^2 - 4 pi (17/54 alpha_1
  + alpha_2/2 + 16/9 alpha_3))`. That is the reading that gives the figures above. The stake says "Eq. (105) for `h_t`",
  and the PDF's text layer puts the square on `h_t`.
- G-SM-PIN, from the same running, is green:
  - (arith) `gamma^fl / T = 5.1933e-3` at `T = 1e7` and `4.8322e-3` at `T = 1e13`, at `mu = 2 pi T`, both inside `0.005e-3`.
  - With the textbook `17/90` in place of `17/54`, the value at `1e7` is `5.2081e-3`, which is red. So the abstract's
    numbers were made with the printed `17/54`. Transcribing "as printed" is right.
  - Using `1.662e-3` in place of the printed `1.67e-3` moves the `1e7` value by about `-0.0023e-3`. It stays inside.
  - `mu = T` (P-MU) gives `5.2793e-3` at `1e7`. G-SM-PIN convicts it.
- What a fix must achieve: the stake rules in advance what G-TABLE's `h_t` comparison is. For example, `h_t` is
  printed beside and not gated, or it is gated at a tolerance derived from a stated source of the offset. That ruling
  discloses that this review saw the two offsets above. As written, line C goes NOT-READ for a reason that is the paper's.

**3. The band `e_C` leaves out the paper's own estimate of higher orders and the condition under which its result holds.**
(Section 3, "The fit's range, and the band `e_C`", lines 233 to 272.)
- The paper, page 19 to 20, after Eq. (59): "The next-to leading expressions are of order `G^2 log G`, such that for
  values of `G ~ 0.3`, one should expect to yield an accuracy of about 20%".
  - The stake quotes the first half of this sentence and drops the 20 % and its scaling.
  - The relative size of the next order grows like `G`. The stake's own drafting arithmetic (line 26) puts
    `G_l ~ 0.97`, about three times the paper's `0.3`.
- Page 17: "the result should only be valid when `|p| >> sqrt(G) T`".
  - At `G ~ 1`, `sqrt(G) T ~ T`, which is the typical `|p|`.
  - The splits `sqrt(G) T << |k| << |p|` (Eqs. 50 to 57) that define the `G` and `G log G` terms have no separation of
    scales there. At `G ~ 1` the expansion has no small parameter, and `log G ~ 0`.
- `d58`, the gap between (58) and (60), estimates only the part of the higher orders that the numerical integral
  partly resums. The paper's 15 % (page 32) is quoted at the Standard Model's `G ~ 0.3` to `0.6`. It does not bound an
  evaluation at `G ~ 1`, outside the fit's range.
- Consequence: C-NONE against C-RANGE turns on `e`, so an underived band decides the branch.
- What a fix must achieve:
  - a term of the band for the next order that is derived from the paper's stated scaling, carried to the join's `G`;
  - a stated regime that names the evaluation at `G ~ 1` as an extrapolation of a leading-order result past its
    validity condition, with what each branch then licenses.

## Must be fixed

**4. C's branches overlap when `e > 2`.** (Section 3, branches of line C, lines 298 to 306.)
- If `e > 2` and `3 < X_1 <= 1 + e`, both C-NONE (`|X_1 - 1| <= e`) and C-OVER (`X_1 > 3`) fire. Example:
  `X_1 = 3.2`, `e = 2.5`.
- Once finding 3 adds a next-order term, `e = X_1 e_C` near `X_1 ~ 3` can pass 2.
- C-UNDER takes the band into account (`X_1 + e < 1`) and C-OVER does not, so the two are not symmetric.
- A fix must achieve: exactly one branch for every finite pair `(X_1, e)`. For example, give a precedence order, or
  make C-OVER read `X_1 - e > 3` and add a branch for a band that spans the range.

**5. The rate is not linear in `y_tau^2` at the join, so `Gamma = (c F...) y^2 T` with constant factors is not well defined.**
(Section 1, line 78; "What this line does not do", lines 229 to 231; section 5, line 351.)
- The paper's result is leading order in the charged-lepton Yukawa: "contributions that are at least of order `h^2`"
  (page 7), with the propagators of `l`, `R` and `phi` resummed with gauge and top loops only (Eqs. 32 to 34, page 8).
- At `y_H = 0.577`, the tau Yukawa's own contributions are comparable to `G`. In the Standard Model these are the tau
  loop in the Higgs self-energy and the Yukawa part of the `l` and `R` widths, which regulate the t-channel exchange.
  They are not supersymmetric content. They make the rate `c(G, y^2) y^2` with `y^4` and `y^2 log` terms.
- The stake puts "the bottom and tau terms of `H_d`" in `F_cont` and says (line 351) that they are not small. It still
  writes the decomposition as a product of factors that do not depend on `y`.
- The record's `m` multiplies `c y^2` (`third_join1.mjs:54`), so `m_1` is the effective coefficient at `y = y_H`. A split
  of it is a definition at that point, not a factorisation.
- A fix must achieve:
  - define `F_coup` and `F_cont` as ratios at `y = y_H`, with the order in `h` that line C keeps stated;
  - put the Standard Model's own `y_tau` nonlinearity in a named factor, or name it as left out, so that "content"
    means only the supersymmetric fields.

**6. `F_cont` leaves out the content above `M_U`, where every scale of the read lies.** (Section 3, "The content above
`M_U`", lines 214 to 227; section 1, line 84; section 5, lines 346 to 352.)
- The stake states that every `mu` lies above `M_U = 1.4938e16`. The located `T*` at a cell of one also lies above it.
- Above `M_U` the plasma is the unified theory's. There are heavy vector bosons, `l` and `R` sit in multiplets with
  quarks, and there are colour-triplet Higgs states.
  - These add flavour-blind gauge channels, and therefore `t`-channel exchanges of the kind that dominate the rate.
  - They are neither the Standard Model's diagrams nor the MSSM's.
- The primary row holds `g1 = sqrt(3/5) g_U` and `g2 = g_U` in the Standard Model's gauge structure. The secondary row
  continues MSSM running above `M_U`. Neither is the plasma at `T*`.
- `F_cont` (line 84; owed, line 346) lists the second doublet, the superpartners and the `H_d` Yukawa terms only.
- A fix must achieve: `F_cont` names the unified-theory content above `M_U` as part of what is owed. The primary row is
  stated as a regime ("Standard Model diagrams at the unified coupling, held flat") and not as the join's plasma.

**7. G-INT cannot be written from the stake: `q_R` has no equation.** (Section 2, G-INT, line 150; the secondary, lines 138 to 140.)
- G-INT integrates "`q_l` and `q_R` as real symmetric 2 by 2 matrices". The stake itself says the paper gives
  `Gamma^fl_R` only as the left side of Eq. (16b), with no form for it.
- The secondary "holds `(q_R)_{tau o}` at zero", which contradicts integrating `q_R`.
- At `h_o = 0` the result does not depend on `q_R`'s equation, but the instrument still needs one. At `h_o != 0` it
  needs one or the hold.
- The paper does relate the two rates: Eq. (92), `gamma^fl = (1/2) gamma^fl_R`, "the factor 1/2 is due to the
  multiplicity of left-handed leptons and Higgs bosons" (page 30). The stake does not use it.
- A fix must achieve: one stated evolution for `q_R` in G-INT, either held at zero in both rows or a form with its
  source, consistent between the primary and the secondary.

## Should be fixed

**8. The object sentence of line H does not follow as written.** (Section 2, lines 117 to 120.)
- "Eq. (21) is linear in `q_l`, so each sector's off-diagonal element relaxes at the rate of `q_l`'s."
- The paper's Eq. (21) holds for `q_l = delta n^+ - delta n^-` only under `delta n^+ = -delta n^-`, which "fast gauge
  interactions ensure" (page 10). "Otherwise the collision terms for particles and anti-particles would have to be
  evaluated separately" (page 10). The paper gives no rate for one sector alone, and the symmetric part relaxes at
  gauge rates.
- The comparison still holds, but on the difference of the sectors. The engine's read is the same linear map on each
  sector, so `N_l - N_lbar` has the same off-diagonal damping. That difference is the single matrix of the vendored
  model (`two_sector.rs:9` to `:21`, `lepto.py:8`).
- A fix must achieve: line H compares on `N_l - N_lbar` against `q_l`, and states `delta n^+ = -delta n^-` as the
  paper's regime. `F_half` does not change.

**9. The reader's `kappa` started as a different object, and the stake does not say so.** (Sections 0 and 5, lines 42 to
46 and 354 to 356.)
- `conformance/baryo/t5/lepto.py:3-13` takes the Lindblad term from Blanchet, Di Bari and Raffelt (hep-ph/0611337) and
  from Blanchet, Di Bari, Jones and Marzola (arXiv:1112.4528, Eqs. 52 to 55). It defines
  `kappa = Im(Lambda_tau) / (H z)`, with `Im Lambda_tau ~ 8e-3 f_tau^2 T`.
- FRAME-JOIN-1 R3 kept the operator, put the paper's `gamma^fl` in the place of `Im Lambda_tau`, and called it
  `Gamma_tau`.
- H-HALF is therefore a statement about that substitution. The two literatures' off-diagonal coefficients are
  `8e-3` and `(4.83e-3)/2`.
- A fix must achieve: section 0 states where `kappa`'s convention comes from. The list owed beside H-HALF (line 354)
  includes `lepto.py` and the records built on it, and the stake states which literature's object the reader is.

**10. How `F_half` is computed is not defined, and no gate can fail on the identification that decides line H.**
(Section 2, lines 143 to 175.)
- `r_paper` comes from G-INT's closed form and `r_eng = c y^2 T` from the reader's definition. The stake does not say
  whether `F_half` is the ratio of the two closed forms or of the two fitted numbers (G-INT's fit and G-ENG-N's).
- In either case the branch is set by the transcription of Eq. (21) and R3. G-INT checks the integrator against the
  stake's own closed form, which the same hand wrote.
- A fix must achieve: the formula for `F_half` from named numbers, and a statement that line H reads a transcription,
  so that the plants test code and the identification rests on the quoted text (finding 8, finding 9 and the checked
  items at the end).

**11. In the secondary, `h_o = h_tau m_e / m_tau` is the wrong Yukawa.** (Section 2, line 136.)
- In the two-flavour walk, the not-tau flavour is the combination of `e` and `mu` orthogonal to the tau. The `h^dagger h`
  restricted to it is dominated by `h_mu`. The ratio is `m_mu / m_tau = 0.0595`, not `m_e / m_tau = 2.9e-4`.
- The printed feedback coefficient `2 h_o / h_tau` is then understated by a factor of about 200.
- A fix must achieve: `h_o` from the walk's own not-tau direction, or the bound `h_mu`, with the source stated.

**12. The "three `T*` of THIRD-JOIN-1" belong to coefficient-one runs, not to the located points.** (Section 3, line 210;
"printed beside", lines 311 to 312.)
- `1.77904e16`, `1.60671e16` and `1.38755e16` are `THIRD_JOIN1_RESULTS.md` lines 30 to 32, at the reader's
  coefficient `1`.
- `X_a = m_a / (F_half F_coup)` at `a = 1.08333` and `1.23667` divides `m_a` by an `F_coup` taken at a `T*` from a
  different coefficient.
- `T*_1` comes from the bracket's last point (`m = 1.340352744`), not from its midpoint `m_1 = 1.34026`.
- A fix must achieve: each `X_a` uses the `T*` of its own located point. The differences are small in the secondary
  row and zero in the flat primary, but the regime has to match.

**13. `e_C` is said to have "nothing set by hand", but its form is a choice.** (Lines 262 to 265.)
- The quadrature sum assumes the terms are independent.
- `dmu` uses the factor-2 band `pi T` to `4 pi T`, which is a convention.
- `d12` takes the paper's 15 % for the hypercharge neglect in (93) (page 30). It does not cover the further
  approximation (94), `tr[p Sigma_l] ~ (1/4) tr[p Sigma_N]`, or the gauge radiation from external lines that the paper
  leaves out (page 30), which the paper calls small but does not bound.
- A fix must achieve: each choice is named as a ruling, with its source, or the sentence goes.

**14. C-NONE's wording overstates.** (Section 3, line 302.)
- "The half and the couplings alone close a cell of one" holds only if `F_cont = 1`, and `F_cont` is not read.
- What C-NONE reads is that the content factor a cell of one asks for is `1` within the band.
- A fix must achieve: the branch states what is asked, as section 5 does.

**15. `F_coup` keeps a diagram the theory does not have, so `X_1` is measured against a reference with no physical
meaning of its own.** (Lines 229 to 231, 346 to 351.)
- The tau couples to `H_d`. The `H_d` self-energy has no top loop: the `1.32e-3 h_t^2` term (Eq. 43) is the Standard
  Model Higgs's.
- The collinear term's fit (96) also rests on the Standard Model Higgs's thermal mass, Eq. (82), with `4 h_t^2` and
  `8 lambda`.
- The stake says this belongs to `F_cont`. Then "the content factor" includes taking out the top terms and putting in
  `3 y_b^2 + y_tau^2`.
- A fix must achieve: `F_cont` is defined explicitly as `gamma^MSSM(T*) / gamma^(SM diagrams)(join's couplings)`, with
  these terms named inside it, so that a reader does not take `X_1` for a supersymmetric enhancement on top of the
  join's own Higgs.

## Notes

**16.** `1/alpha_U = 25.179` and `M_U` are the 1 TeV row of RUNNING1, computed at tan beta `50`
(`RUNNING1_RESULTS.md` line 21 states the tan beta of that table). The stake's regime is tan beta `49.26`. State it, or
take the row at `49.26`.

**17.**
- Eq. (21) is printed in the paper as `-dq_l/dt = Gamma^fl_l = (gamma^{fl delta l}/2)(...) + (gamma^{fl delta R}/2)(...)`.
  The stake's form is equivalent but rearranged, so do not call it "verbatim".
- Eq. (60) and its range sentence are on page 20, not page 19.
- The pilot quote's "the thresholds above" stands before the thresholds in this text.

**18.** The argument for the natural logarithm from Eq. (59) is not a proof. A coefficient's value does not fix the base
of the logarithm it multiplies. The base is fixed by where the logarithm comes from: `log(beta k*)` from `integral dk/k`
in Eq. (52b), and `log(G/G' beta^2 k*^2)` in Eq. (57), both natural. The conclusion is right.

## Checked and right

- **`c` is the reduced rate with no `1/2` absorbed.** Eq. (97), page 31, opens with
  `gamma^fl = gamma^{fl(phi) delta l} + gamma^{fl(l) delta l} + gamma^{fl(R) delta l} + gamma^fl_vertex`, so
  `gamma^fl` is Eq. (21)'s `gamma^{fl delta l}`. The abstract's `4.83e-3 T at T = 1e13 GeV` is that `gamma^fl` (page 32).
  The record's `c` is the paper's reduced rate. The `1/2` of Eq. (21) is not absorbed into it, and Eq. (17)'s `1/2` is
  inside the definition of `Gamma^fl`, not of `gamma`.
- **The off-diagonal algebra.** `dx/dt = -(gamma/2)(h_tau^2 + h_o^2) x + gamma h_tau h_o (q_R)_{tau o}` is right,
  including the `+ h.c.`, the sign from `gamma^{fl delta R} = -gamma`, and the doubling for hermitian `q_R`. At
  `h_o = 0` the off-diagonal decays at `(gamma/2) h_tau^2`, while the engine's `-kappa [I_tau,[I_tau,N]]` damps it at
  `kappa`. H-HALF is the reading the paper's text gives.
- **No other factor of two.** The paper's `h` is defined by Lagrangian (1), `-h phi^dagger psi_R P_L psi_l`, with
  `v = 174` GeV (Appendix A). The record's Yukawas use `m = y v cos beta / sqrt 2` at `v = 246` (`SPECTRUM1_STAKE.md`
  line 7), which is the same normalisation. The trace in Eq. (17) is the Dirac trace. The normalisation of `q`
  (Eq. 19) and the conversion `kappa = Gamma / (H z)` drop out of the ratio.
- **The transcription of Eq. (97).** It matches the paper: natural logarithms written as `log G^-1` and `log g1^-2`,
  `G = (1/2)(3 g2^2 + g1^2)`, and `g1` in the Standard Model normalisation (Appendix A: `alpha_1 = (5/3) g1^2 / (4 pi)`;
  the caption of Fig. 11: `g1 = sqrt(3/5) g1,GUT`). P-G1's `0.51` is right (arith: `sqrt(5/3) 0.394 = 0.509`).
- **The components of the `g1^2` coefficients.** `7.44e-3 - 1.662e-3 ln 2 - 1.544e-3 = 4.744e-3`, and the logarithm's
  coefficient is `1.662e-3`. Eq. (97)'s `3.72e-3 G` is fit (60)'s `l` exchange plus Eq. (43)'s `7.71e-4 G` and Eq. (80)'s
  `-7.72e-4 G`, which cancel to `1e-6`. The stake's `gamma58` moves only the two t-channel terms, which is the right
  construction.
- **The hypercharges in the two-doublet theory.** `H_d` carries the quantum numbers of `phi~`. The combination in
  Eq. (79), `G_l` and `G_R` are the same for the tau's own diagrams, so there is no objection there. The objections are
  findings 5 and 15.
- **The rest.**
  - The quotes of Fig. 9's caption, Fig. 7's axis (`0.5` to `4.0`), Eqs. (58), (59) and (95), and the page-32 15 % are
    accurate.
  - The record's numbers are quoted from the right lines: `RUNNING1_RESULTS.md` 17, 18, 21 and 27; `LOCM.txt` 32 and 36;
    `THIRD_JOIN1_AMEND_RESULTS.md` 17 to 21; `third_join1.mjs` 26, 29 and 54.
  - `T*` moving with the coefficient is handled, because `X_1` is defined at the located root of `a = 1`.
  - G-INT's truncation bound (`z^4 / 120`) and `tol_H`'s arithmetic are right.
