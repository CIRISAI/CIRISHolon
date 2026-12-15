# CROSS-RATE-1: the answer to the pre-freeze review, item by item

The review is `REVIEW.md`, unchanged as sent. It has 22 findings: 2 block, 7 must be fixed, 6 should be fixed and 7 are
notes. The research lead accepted every one, and each is applied in one pass to `CROSS_RATE1_STAKE.md`, which is now
"REVISED after one adversarial review, not frozen". The draft as reviewed is `34d78900`. The lead asked for M1 first,
because it changes what the run is for. The stake now opens with "What is computed and what is run".

| # | finding | where it landed |
|---|---|---|
| M1 | `C` is a finite computation of the form | "What is computed and what is run". The form's crossing is a root found by bisection in the strength. `Gamma_x,form`, `kappa`, `lambda`, `C_form` and the sectors' values are computed first and are the finding. The kernel's crossing holds the form to the walk (G-CROSS-FORM, section 4). Section 2 defines the form's crossing. The script's `cross` mode is named in section 3. |
| B1 | equal angle controls the odd law's variable, not the even law's | Section 0, "The two laws, and the variable of each". The odd level runs through the spin angle (`r_o = a theta^2 Gamma`). The even level runs through the turn's level split `D` (`r_e = b D^2 / Gamma`). So the crossing is `Gamma_x = C chi`, `chi = D / theta`. Equal values of both are not possible with one turn per box, because the ratio is fixed by the box (`0.649`, `1`, `0.521`, from the record). The boxes are compared at equal `chi`, with the turns set by bisection on the referee's own levels before any lane job (section 2). G-VAR computes from the form which variable each law tracks. X-BOX now states only "at equal `chi` the crossing moves with the box". Its owed item names the candidate sources: the form's `1/2L`, the token track, the next order and the read's rate with no box. |
| B2 | `theta_sec` has no guard | Section 2, "The leading order's value for each sector". `theta_sec` is beyond the read past the largest angle read, and `Gamma_sec` past `Gamma_b(7/8, L)`. Such values are printed labelled "extrapolation of the leading-order laws", and no branch or statement rests on them. Section 7's X-ONE states only the values within the read's range. |
| M2 | one power law over a factor 10.7 | Section 2, "The kernel's crossing". It is interpolated between the two strengths where the order flips. The five-point fit is printed as a check, and the gap between the two goes into the width. The form's crossing is by bisection and has no fit. |
| M3 | zero cells from an acceptance criterion | Section 2, "The widths, from the read". Each cell's median interval is `1.58 (Q3 - Q1) / sqrt(n)` over the modes, plus the measured departure between locators. The zero cells come from those widths through the fit's weights. The allowed drift `(27/15)^delta_lambda` is printed with the branch. |
| M4 | `kappa = 1` only at leading order | Section 2, "`C` at a reference". `C_form(chi_0)` is taken at box 21's middle turn. `kappa` is printed as computed, and `Gamma_x = C chi` is stated as the leading order. |
| M5 | P-BRACKET cannot convict | Section 5. P-BRACKET now multiplies the odd rates by `(Gamma_b(1/8)/Gamma_b(7/8))^2`, on the kernel and on the form. That moves the crossing out of the range, and G-BRACKET must go red on both lines. |
| M6 | regime of X-ONE; `a` per line | X-ONE reads "one number of this carrier and read (the regime below)". `a_1` comes from `o_1` and the pair-1 angle, `a_2` from `o_2` and the pair-2 angle. `C_2 / C_1 = 1/2` at leading order, and X1 and X2 are stated as one reading at two offsets (sections 2 and 6). |
| M7 | `e_2` a single point of failure, modes off its law | Section 2, "Modes of `e_2`". Only modes with `3.5 < p < 4.5` whose nearest form level is named pair 2 even enter, and the excluded count is printed. Section 4 states that G-SAME red for `e_2` stops both lines. |
| S1 | G-LAW as a gate | The branch X-LAW now comes ahead of X-BOX (section 6). G-LAW as a gate is removed. |
| S2 | gate scope | Section 4. The gates of the whole read stop both lines. G-BRACKET and G-CROSS-FORM are marked per line. |
| S3 | P-LAW and P-BOX are host checks; their shifts; `sgn(0)`; a carrier plant | Section 5. Both are named "a check of the host", with shifts fixed from the unplanted widths and `sgn(0) = +1`. P-BOX-CARRIER is added: box 27's form crossings at RANK-RATIO-1's turns, with the expected move of `lambda` printed first. |
| S4 | `m_3` and the heavy level | Section 2. `theta_sec` is also printed with `m_3` taken as the form's heavy level. |
| S5 | `C`'s band undefined | Section 2, "`C` at a reference". The band is the least-squares value's width at `(chi_0, 21)` through its weights. |
| S6 | G-ANGLE past the record's range | G-ANGLE is replaced by G-CHI, since the turns are now set by `chi` through the referee's bisection, held to `1e-9`. Section 4 says G-CHI red is a fault of the bisection, not a law of `chi`. |
| N1 | recurrence check | B3's form is answered by B1's fix. M4's reverse form is answered by M3's fix. S4 is answered as above. G-REPLAY takes `canon1_L21.txt`. |
| N2 | witnesses; `worn_of_copy`; the two `c` | `worn_of_copy` is cited for the copy-index square. The first-order-in-the-read part is cited to `SIX_SPIN_FORM.md`. The read's factor is renamed `c_t`. |
| N3 | arithmetic checked | Kept. |
| N4 | drafter's arithmetic | Kept in "Seen", counting zero. |
| N5 | the cost | Section 8: `25,920` requests a read, `51,840` for both, about `2,400` s a read. |
| N6 | wording | "The even-first mass order is built into `Gamma_sec`" (section 2). No hedge words. |
| N7 | instrument | The host's and driver's digests are bound at the run branch's first commit (section 3). |

**What the review saw**, quoted in the stake's "Seen", from its header: "Nothing was built or run. No crossing, `C`,
`kappa` or `lambda` was computed at any staked cell."
