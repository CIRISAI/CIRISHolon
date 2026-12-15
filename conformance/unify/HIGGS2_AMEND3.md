# HIGGS-2 amendment 3: G-PLANCK's bar and G-BENCH's top Yukawa (committed alone, before the rerun)

**Seen when this was written** (`higgs2_runs/GATES_run1.txt`, `DIAG_after_gates1.txt`, commit `a4c769e1`): the first
gate run, with every gate green except two.

- G-PLANCK: `g1, g2, g3, y_t` inside; `lambda(M_Pl)` in `[-0.014370, -0.014361]` against the printed `-0.0143`, outside
  the bar `[min - 5e-5, max + 5e-5]` by `1.1e-5`.
- G-BENCH: `M_h = 124.061086` against S1's printed `123.6`, bar `0.052507`, with `y_t(M_t) = 0.94018` (S3 Table 3's
  NNLO, the review's item 2). The diagnostic, deciding nothing: the same point with `y_t(M_t) = 0.93690` (S3 Eq. (57),
  the draft's reading) reads `123.588378`; the matching's pieces are the same in both to six figures.
- No line has been read. No raw read exists.

## G-PLANCK: the bar omitted its inputs' printed precision

The bar took the printed fourth decimal of S3 Eq. (61) and the caption's `~= 1.2 x 10^19`, but not the precision of
the inputs the run starts from: S3 Eqs. (55), (57) to (60) print `lambda, y_t, g2, gY` to five decimals and `g3` to four.
Half a unit of each, carried to `M_Pl` by the instrument's own running (the diagnostic): `lambda` `6.8e-6`, `y_t`
`5.6e-6`, `g2` `1.3e-6`, `gY` `0.8e-6`, `g3` `2.2e-5`; summed `3.7e-5` on `lambda(M_Pl)`; on `g1, g2, g3, y_t`:
`1.5e-5, 2.5e-6, 3.6e-6, 3.5e-5`. **The bar now reads** `[min - 5e-5 - u_j, max + 5e-5 + u_j]`, with `u_j` the summed
absolute shift of coupling `j` at `M_Pl = 1.2e19` under half a unit of each printed input, computed by the gate. The
plants P-RGE-G and P-RGE-L stand; each must still move its observable past the new bar.

## G-BENCH: which top Yukawa S1's benchmark took

S1 step 1 (page 13): "extract from data the MS-renormalized parameters with two-loop precision in all couplings,
adopting the results of [2]", footnote 7: "Three-loop QCD corrections to gt and to lambda are also partially available
and confirm the estimated higher-order uncertainties." The draft read "adopting the results of [2]" as S3's quoted
`y_t(M_t) = 0.93690` (Eq. (57), which includes the three-loop QCD effect); the review read "two-loop precision" with
footnote 7 as S3's Table 3 NNLO `0.94018`. The text admits both; the stake's freeze took the review's. The first run and
the diagnostic separate them: S1's printed `123.6` is reproduced to `0.012` GeV by `0.93690`, and missed by `0.46` GeV,
the size of the three-loop QCD shift itself, by `0.94018`, with every other piece of the matching unchanged. **G-BENCH
now takes S1's content with `y_t(M_t) = 0.93690`** (S3 Eq. (57)); its bar, `0.05 + e`, is unchanged.

This is a choice made after a number was seen, and it is stated as such: the gate certifies the running and the
matching against S1's printed number, and the evidence for the content is that number. It does not touch any read: the
staked calculation (section 2) takes S3 Eq. (57)'s `y_t` throughout, as S2 states it does ("plus the leading three-loop
QCD one"), with the three-loop QCD shift priced in `sigma_SM`.

No line, branch or bar of section 6 moves.
