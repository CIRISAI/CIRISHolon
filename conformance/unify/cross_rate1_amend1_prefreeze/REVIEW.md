# CROSS-RATE-1 amendment 1: the one review, as returned

Reviewer: one fresh agent (Opus), given the frozen stake and the amendment as committed at `dcdeb76e`, the host and the form for context, and not the results note or the logs. Its numerical checks were kept off the staked cells. Returned verbatim:

I found 9 problems with the amendment. Two are blocking: (1) the new bar is close to zero at clean modes, so it can turn modes red that the stake's own test passes; (2) inside a two-level cell, the rate `G` that the crossing and G-FORM use is no longer one level's rate, and the amendment does not say so.

**1. Blocking. The bar can turn green modes red, so more moves than the one definition.**
Text: "At a two-level cell for start `i`, the start is *one rate at a mode* when … `|h_walk - h_form| <= se(h_walk) + se(h_form)`" … "in place of the stake's test".
- A cell is two-level when no more than half of its modes are one rate. So up to half of its modes are clean single exponentials.
- At a clean mode, `SSR` is only rounding noise, so `se` is about 1e-19. The walk and the form still differ there by the form's own error (the seen medians differ by 1e-4 to 1e-3 relative). Those modes, which pass the stake's test, fail the amended one.
- The same applies to any green cell that the form alone marks two-level.
- This is most likely for `o_1` and `o_2`. They sit at exactly 54 of 108, which looks like one of the two mirror-mode classes. If the form gives 54 too, those cells become two-level, and the 54 clean modes are then judged by the near-zero bar.
- Fix: one rate at a mode = (the stake's test) OR (the amended test). Also keep the condition "`G` above the zero rate" in the amended test; it was dropped.

**2. Blocking. At these cells, `G` is no longer one level's rate.**
Where "one rate" enters `cross_host.mjs`:
- G-ONE, line 125.
- G-SAME names, line 130: the name is taken from the form level nearest to `G` over beats 64 to 512.
- G-FORM, line 134: the ratio of the nearest form level to `G`, bar `[0.875, 1.125]`.
- The lines' entry, line 158: `one` at all five strengths.
- G-SAME's law (line 128) and the `e_2` mode filter (line 154) use only strength 1/2, so the amendment does not reach them.

The amendment's definition does cover every use. What it does not cover is the meaning. In the stake, "one rate" is what makes `G` a level's rate. Here `G` is a window-weighted blend of two levels. It then goes into:
- G-FORM, against a single level;
- the kernel's search for where the order of the two rates flips, which starts at strength 1/8 (`d[0]`);
- the five-point locator, whose gap from the two-point locator is added to the width.

The form's crossing, by contrast, uses the true level rates `-2 ln |z|`. Fix: say explicitly what a two-level cell supplies to G-FORM, G-SAME's names and the crossing. Either `G` is used unchanged, with the blend disclosed as part of the width, or the cell's strength-1/8 point is left out of the kernel's flip search. Then state that "nothing else moves" holds in that sense.

**3. Should fix. The bar is the right size by accident, not by derivation.**
- `se` from residuals measures how curved `ln F` is. It does not measure the form's error, which is what `h_walk - h_form` contains.
- My own estimate, from the seen box-21 C0x18 half-rates (not a computation on a staked cell): `se/h` is about 2e-3, so the bar is about 4e-3 relative. The seen walk-form differences are 1e-4 to 1e-3. So the bar is neither trivially loose nor trivially tight, but the margin is thin at the largest turn, C2x18.
- Where the walk and form disagree by a few percent, the bar fails, which is correct. But it would also fail where the curvature is small and the agreement good, which is wrong (finding 1).
- "It is not chosen" overstates it. It is one natural construction. The analogy to G-CROSS-FORM breaks because those widths are scatter across modes, not fit residuals of a deterministic series.
- Fix: keep the bar, with finding 1's OR. Reword it to say `se` bounds how far the single rate can stand for the curved series, and that the per-mode match to the form's sum of levels is the actual test.

**4. Should fix. P-TWO convicts trivially.**
Taking the form one turn up moves the rates by about 16 for `e_2` and about 4 for the odd starts, while the bar is about 1e-3. That shows the comparison is wired, not that it can tell anything apart. Fix: add a second plant at the hypothesis the amendment rejects. Replace the form's `F_form` by its single dominant level (`|a_k <s|x_k>|^2 |z_k|^{2t}`). It must convict the amended G-ONE at every two-level cell. If it cannot, the test has no power.

**5. Should fix. P-ONE no longer tests the amended part.**
Text: "Under the amendment it must convict G-ONE as it does at the other cells."
P-ONE (line 113 sets `ser[1] = ser[0]`) gives a whole-gate verdict (line 136), and it convicts on the 39 green cells alone. Fix: require that P-ONE's planted `o_1` fails the amended test at every cell that is two-level for `o_1`, counted per cell. If no cell is two-level for `o_1`, say that this sector is empty.

**6. Should fix. The start must be pinned.**
Text: "`o_1 = 2^(-1/2) (|+1> - |-1>)` … as `br3ref mirror` builds it."
`form_core`'s index `J` maps to the copies as J 4/2 = ±1, J 5/1 = ±2, J 3 = middle. A sign or pair mistake changes `F_form` without any gate noticing. Fix: add a pin gate that requires `F_form(1)` to match the walk's `F(1)` within `ln 1.125` (the stake's one-rate width) at every mode, with a plant that swaps `o_1` and `o_2`.

**7. Note. Deciding two-level cells by the form alone is sound, but sits on an edge.**
"No more than half" is the exact complement of G-ONE's "more than half", which is consistent. But `o_1` and `o_2` sit at exactly 54. Also, `form_fid.mjs` line 122 does not apply the zero-rate condition, so the new tool must. Fix: print the form's count beside the walk's for every start and cell, and state that a mode-count tie counts as two-level.

**8. Note. The seen section has two gaps.**
- It does not say what was computed while drafting `a4359453`, the draft with the kernel-locator change. State that nothing beyond the listed numbers was seen, or list what was.
- It lists the form's laws but not what they imply. `|kappa - 1|` is 0.545 against 0.684 and 0.274 against 0.378, and `|lambda|` is inside its cell on both lines. So the form alone already sits in X-ONE. A green G-ONE leaves only G-BRACKET, G-CROSS-FORM and the kernel's added width between the read and X-ONE. Say this in one line. It is why "a hit under the amendment" is the right label.

**9. Note. G-SAME's names may stay red.**
The names at the two-level cells come from the level nearest a blended `G` (finding 2). Box 27, with 36 and 18 one-rate modes, was already `-`. State in advance that a red name there is read under the stake's rule, unchanged, and is not a second fault to amend.
