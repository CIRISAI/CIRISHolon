# FIRST-FILL-1: the response to the pre-freeze review

The review is `REVIEW.md` beside this file, of the draft at `0fa5211f`. The research lead's ruling: every finding is accepted.
Each is applied in one pass to `../FIRST_FILL1_STAKE.md`; below, item by item, the ruling and where the fix landed. Nothing was
built or run.

| # | finding | ruling | where the fix landed |
|---|---|---|---|
| B1 | the fast limit is not A2 | accepted; the lead's ruling: the reference is `A2_X(G)`, the filled start under the same `D_X`, and `A2_X / A2` gets its own printed view | section 3 ("The reference is the filled start under the same rates", the printed view `A2_X(G) / A2`); G-FAST restated with its exponential derivation and `b_F`; lines Y and G read `R_fill = A_X / A2_X` |
| B2 | G-RICH at any `G_k` makes line G unreadable | accepted; the lead's ruling: read G-RICH away from the sign change, the rule near the crossing stated before the run, absolute error there, derived | section 3 (`tol_R` absolute, from `delta = |r_top - r_mid|`); G-RICH applies to the deciding cells only, the order test where `e <= 0.1`, `tol_R` alone where `e > 0.1`; the other cells printed |
| B3 | `G*` set by the Richardson error | accepted | section 6: "inside" is `|R_fill - 1| + tol_R <= 0.01`, the record's `G6_RICH` edge fixed before the run; the exponential approach of B1 puts `tol` in a logarithm; `G*` at the measured `tol_R` printed beside |
| B4 | two plants cannot convict | accepted; the lead's ruling: replace both with plants that act where the gate reads, each shown to convict by arithmetic | P-ZERO-ON now acts in G-ZERO's new row (ii), the empty start at `Z0`, below `z_Y` (`D_X = 1.46e-3` against `D(Z0) = 1.4e-4`); P-A2-STEP replaced by P-A2-FILL (`x0 = +N_eq`; by the record's linearity `+5.46e-3` against `+1.2539937e-3`); section 2 states the start at the first grid point at or above `z_first` with each width's `z_s` and index |
| B5 | "no equilibrium assumed" is false as staked | accepted; the lead's ruling: say exactly what is read, in the title, the question and every outcome | title, section 0 ("What the stake reads, exactly"), section 1, ruling R-BATH in section 2, every branch's wording ("in a bath held thermal"), section 8: the bath's own thermalisation is campaign 119's second read, owed, with its `G` printed |
| M1 | the inverse decays counted twice | accepted; the lead's ruling: count them once, choose, derive, say which | ruling R-ID: the primary takes `D_X` from Eq. (29) alone and keeps the record's `D` for the 1 to 2 part, with its direction of bias; row 12 (Table 2 in place of `D` for `z <= z_Y`) beside |
| M2 | where the scatterings enter the source | accepted; the lead's ruling: a named ruling with both choices printed | ruling R-SRC with its source and its direction of bias; row S printed at every cell with the branch it would fire |
| M3 | the derived cell neither read nor named | accepted; the lead's ruling: the cell's own length is the primary width, `1` and `3.53` beside | section 2 ("The widths": what `a` is, the primary row at `a = 1.1100728148769303` from FIRST-HEAT-3 amendment 5 at `a231b57c`, the two beside that bracket it); "Seen" carries the amendment-5 numbers |
| M4 | the new equation runs only in the referee | accepted; the lead's ruling: a second implementation as a gate | G-X (the host's port of `bessel_k_scaled` and the integrator, its derived bound, plant P-X-DM); section 7 quotes lane W's section 0 for the table's platform mode and gives the reason for staying off the device |
| M5 | line G's edge `1` fires by construction | accepted | section 6: the edge is `G* / G_Y` (G-ENOUGH, G-MORE); `G*` against `1` printed beside |
| M6 | line Y mixes two regimes | accepted | with R-ID the primary carries Eq. (29) alone at the unified coupling held flat; the regime and its negative logarithm stated; Table 2's rate only in row 12 |
| S1 | the tolerance's definition | accepted | section 3 quotes `rich_on`'s form with its lines |
| S2 | the band is on `d` | accepted | Y-BAND states the derivation: a shift smaller than the record's uncertainty on `d`, carried into the root, not absorbed; every branch prints its distance to the nearest edge in units of `tol_R` |
| S3 | G-REC names no file and line | accepted | G-REC lists each string with its file and line; computed numbers moved to G-ARITH |
| S4 | `z_Y` in G-INT and G-FAST | accepted | G-INT at `z_Y = infinity`; G-FAST at `z_Y = 1` |
| S5 | the two widths, the look-elsewhere count | accepted | section 6, "The count of what is read and shown": 2 lines read at the primary width, 30 branch rows shown |
| S6 | the partner | accepted | section 2: one `N` equation stands for the pair, as `K` and `d` count it; the partner's own filling in `F_susy` |
| N1 | the transcription checks out; name v2 | accepted | G-REC: `SOURCE.txt` from the v2 PDF |
| N2 | what `n'` counts | accepted | section 0: `n'` counts Planck times per Hubble time at `T = M`; `a` is the frame's duration in Planck times |
| N3 | M-HUGE-TIMES-TINY's number | accepted | `dm h` about `6.5e3` near `z = 1`, `exp` underflows to `0`, `x = fm / dm` |
| N4 | the spine reading is right | no change | |
| N5 | the wording is clean | no change | |
| N6 | section 8 moves no row by itself | no change; with B5 and M1, M2 the outcomes name their rulings | section 8 |
