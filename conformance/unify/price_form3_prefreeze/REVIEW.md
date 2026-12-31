# PRICE-FORM-3: the one review before the freeze

The report of the fresh reader who reviewed `PRICE_FORM3_STAKE.md` as committed alone at `5d5612d2`. It is whole and as
returned, except that the path of its scratch folder is replaced by words in brackets. "Line N" counts lines of the stake
at `5d5612d2`. The decisions on its findings are in `REVIEW_RESPONSE.md`.

---

**FREEZE AFTER FIXES**

The integral, the map D(n), the estimator, the branch logic and the arithmetic are sound. Three gates or plants do not do what they claim, and two statements of the record are false. "Line N" means `PRICE_FORM3_STAKE.md`; "PF2" means PRICE-FORM-2.

## Findings

**1. BLOCKER. G3 passes a radius error large enough to change the answer (lines 147-149).**
- G3 says its check "resolves a radius to 1e-8". That is correct: multiplying the axis radius by (1 ± 5e-9) or (1 ± 1e-8) gives a photon 9.93e-9 from pi/3, and below about 5e-9 the formula reads exactly pi/3.
- `I` is very sensitive to the radius. I scaled every radius by (1 + 1e-8) on this rule at fac 1/4, using one face with sign +1 and two quadrants, times 12. The shift in `I` is -7.9e-6, -2.40e-5, -3.25e-5, -3.61e-5 at n = 4, 6, 8, 10.
- The whole gap under test, `I_hat - I*`, is 3.42e-5. A uniform radius error of half G3's resolution, about 5e-9 relative, stays unseen and moves `I` by about 1.8e-5, some 900 times `nu`.
- The growth with n is slowing, so M2 is no safe backstop.
- The referee's present `fold` is good: the largest half-trace over 4,000 random directions was 7.1e-15. The gate must say so directly.
- Replace G3 with:
> **G3 FOLD.** No radius is NaN, and for every point's direction the half-trace `s` of the walk at `R n / 2` (the referee's `vs_of(walk_matrix(..)).1`, the function its bisection brackets) is at most `1e-13` in absolute value. `|ds/dR|` is `1.5` on an axis, so this holds a radius there to `7e-14`. The photon at the fold point reads through `1 - s s` and resolves a radius to `1e-8` only; it is printed and gates nothing. The bar is this tight because `I` moves by `3.6e-5` when every radius moves by one part in `1e8` (the review, at `n = 10`), so `1e-13` is worth under `1e-9` in `I`.
- Q2 becomes: "G3 red at that direction: `|s|` above `1e-6` against `1e-13`". The value is about 1.6e-6.
- In line 236, replace "G3's `1e-12` is f64's" with "G3's `1e-13` is ten times the bisection's bracket".
- In line 201, after "bisection to `1e-14`", add: "worth under `1e-10` in `I`".

**2. BLOCKER. The CAMPAIGNS quotation is cut so that it says something else (lines 4-5).**
- The stake says this is "the design that `CAMPAIGNS.md` entry 128 names as owed".
- The entry reads: "deciding `32/9` at `1e-6` takes a new staked design: **the split cells first, then the leading term subtracted at the face points**." That is the spike's design 1 followed by design 3.
- Spike section 8, task 7 says "the split read first, then the face-point subtraction **or adapted rule**". The split cells are not read; PF2's amendment 3 lists them as owed.
- Replace with:
> `CAMPAIGNS.md` entry 128 says that deciding `32/9` at `1e-6` "takes a new staked design: the split cells first, then the leading term subtracted at the face points". This stake takes the other route that `conformance/kernel_spike/SPIKE_PRICE_FORM2.md` lists, design 2 of its section 4 ("adapted rule" in task 7 of its section 8), and takes it before the split cells are read: the split names which depth carries the slow term, and this rule has no depth.
- The departure from the recorded order is not among the five rulings. It needs the research lead's word before the freeze, recorded as a sixth ruling.

**3. BLOCKER. Q12 cannot convict the term it names (line 184).**
- Raising one axis of `S(32)` alone by 2e-6 moves the axis mean by 6.7e-7.
- So `|S(32) - S(28)|` is about 6.7e-7, above `nu`, and M2 is red. The branch is NOT-PINNED even if `s_ax` is deleted from the code.
- Replace the plant with:
> Q12 | Q7 with, at every cell, one axis raised by `1e-6` and another lowered by `1e-6` (every mean unchanged, every model gate green) | `s_ax = 2e-6` alone carries it: `E_A` above `E_dec`, NOT-PINNED; with `s_ax` left out of `E_I` the same cells read IS-32/9

**4. FIX. No gate ties the list's positions `l` to its weights (lines 99-102, 152-154).**
- G6 sums the calibrators over (x, u, v) with flat weights, so it never reads `l`, `R` or `W`. PF2's G-CAL2 summed `T(l)` over the actual points with the actual weights, so G6 is weaker than the gate it is named after.
- G1 (iii) runs both sides on the same list, and G4 sees weights only. A wrong `l` with a right `W` passes every gate.
- I tested the repair at n = 12. C1 formed from the list's own `l` and `W` is exact to 1.1e-12. With the first box's positions planted at `t/2` it is off by 0.909, while the volume and the flat-weight C1 are unchanged.
- In G6, replace "summed by the referee over the list's nodes with the flat weights on the 24 cubes" with:
> summed by the referee over the list as written, `T(l) = K (1 + u^2 + v^2)^(3/2) / (R^3 t^2)` times the point's own weight, with the face, `u`, `v` and `t = |l| / R` formed back from the point's `l`,
- In line 101, replace "Over the same nodes it sums the calibrators with the flat weight `dt du dv`" with "It sums the calibrators over the same list (G6)".
- Add a plant:
> Q18 | the `n = 20` list with the first box's `l` written at `t / 2`, its weights unchanged | G6 red on C1; G2's count and G4 green

**5. FIX. The waivers in M1 and M2 let growing steps through (lines 158-163).**
- M1 waives "a ratio whose smaller step is at or below `nu`". If the first step is 1e-9 and the second 1e-6, the smaller step is the first, so a stencil sequence that grows is waived.
- M2's "a step at or below `nu` counting as met" does not say which side it means. PF2's M-MODE says "waived where its **left side** is below `nu`".
- M1, replace the waiver with: "a ratio being waived only where its numerator, the later step, is at or below `nu`; a ratio whose denominator alone is at or below `nu` is red".
- M2, replace the waiver with: "an inequality whose left side is at or below `nu` counting as met".
- Add a plant: "Q19 | Q7 with arm steps `1e-9`, then `1e-6` | M1 red: NOT-PINNED".

**6. FIX. The synthetic plants are not sized or isolated (lines 179-184).**
- Q9 and Q10 convict only if their steps are above `nu`, and Q7 as written can pass with every model gate waived.
- Add under the table:
> Q7's cells form both M1 ratios and both M2 inequalities with every left side above `nu`. In Q9 to Q12 and Q19 the planted steps are above `nu`, the gate or term named is the only one that turns, and the code prints every model gate for each plant.

**7. FIX. A point that is not a number passes the instrument gates and leaves no branch (lines 131-134, 141-146).**
- G1 compares bits, so NaN equals NaN. G3 tests radii only. With `delta` = NaN, neither `delta <= E_A` nor `delta > 2 E_A` holds.
- Add to G2: "every one of the ten outputs at every point is finite".
- Four workers each hold a kernel. Also change G2 to: "`fac_k` and `fac` read back from the header **of every worker's kernel** after its last point are the cell's; the refusal count **of every worker's kernel** is 0".

**8. FIX. `nu` is taken from another regime with no derivation here (lines 116, 125, 234-235).**
- PF2's 2e-8 is a rounding cap argued from cells 2e-8 from the fold at depth 21 (its D1 and `E_T`). This rule has no such cells. The value holds, for a different reason.
- The sum of absolute terms is about 17 (16.8 at n = 6, 17.0 at n = 8). The worst case for a plain sum of 5.5e6 terms is 5.5e6 x 1.1e-16 x 17 = 1.0e-8, under `nu`.
- Add to the `nu` row:
> The plain f64 sum of a cell's 5.5 million terms, whose absolute values add to about 17, is within `1.0e-8` of exact in the worst case; the difference between this integrand and the exact-derivative one is `2.8e-9` (above). `nu` covers both together.
- Cite M-REGIME in the `misfits:` line: "M-REGIME: `nu` is PF2's value; its reason on this rule is stated in the error table."

**9. FIX. M-BAR-FROM-THE-READ overstates (lines 234-236).**
- "all frozen on 2026-12-07 before any reading listed above" is false. PRICE-FORM-1's third and fourth resolutions were in PF2's own "Seen before freezing". G4's constant 4.95968318 is itself a reading, route R's volume.
- Replace with: "all frozen on 2026-12-07, before any cell of PF2's grid and before any reading of this rule. G4's constant is route R's volume, a reading of another observable." End the item with: "No bar on `I` or `A` is taken from a reading."

**10. FIX. The price line (lines 34-35).**
- `0.0205143` appears nowhere else in the record's text. CLAUDE.md and `StraightLine.lean` Step2 give 0.0205139 computed (that is A = 3.5554758) and 0.0205144 closed form. The value matches B21's field `x`, 0.0205143040.
- "Not at stake" is also too strong, since the price is an affine function of `A`.
- Replace with:
> The price is `(A ln 3 - 2/3) / (16 pi^2)`: `0.0205139` at PRICE-FORM-1's sixth resolution, `0.0205143` at PF2's cell B21, `0.0205144` at `32/9`. Its equality on the three axes is not at stake here; this stake reads its closed form.
- In line 200, replace "Neither moves the price, its equality" with "Neither moves the price's equality".

**11. FIX. The Gauss nodes have no named source (lines 93, 212).**
- The referee is "unchanged, in kernel mode". `Beat2::gl(n)` in kernel mode reads `table_gl` for n > 8, which holds only 10, 12 and 16, and panics at 20, 24, 28 and 32 (`beat2.rs`, `gl` and `table_gl`).
- Add to line 93: "with the nodes and weights of `holon_unify::lorentz::gauss_legendre(n)`, called by the list writer, not `Beat2::gl`, whose kernel-mode table stops at 16".

**12. FIX. The list holds `R` for the first box only, while G3 and Q2 need it for every direction (lines 99-101).**
- Add: "and every other box's distinct directions, each with its `n` and `R`; every point names its direction. Q2's plant is made before the points and weights are formed."

**13. FIX. G1 (ii) can compare a file with itself (lines 140-141).**
- `pinl2` writes over the committed `pinsl2.json`, `pinsl2j.json` and `src/c1_table_l2.wat` unless `L2_PINS_DIR` is set.
- Add: "written to a directory of the run (`L2_PINS_DIR`), with digests `450218a7...` and `e3477620...`".

**14. FIX. Q5 needs its source named (line 177).**
- Main's fragments now join into a different kernel (1,786 pages against 499). The certified bytes come from the sources at `676ec4e1`, assembled with `wasm-tools`, which is not on PATH in this session.
- Replace with: "a kernel assembled from the sources at `676ec4e1` with the `0.25` of `$b2_point`'s quadrupole changed in its last place; the same build unplanted gives G1's digest".

**15. NOTE. Q13 (line 185).** State that the twin runs on the unplanted list. `S1Shift` also reaches `fold`, so a planted referee that rewrote the list would change both sides.

**16. NOTE. Attributions.**
- Lines 39-40: the spike has no section "What was seen". The 0.758 is in its section 4; "What was seen" is amendment 2's section, which gives 0.76.
- Lines 47-49: L2G1's point script runs at fac 1 only. The bits at fac 1/2, 1/4 and 1/8 are held by LJ1's `point2` script. Add that, since three of the four staked `fac` values rest on it.

**17. NOTE. `E_st`.** It will be near 1.3e-10, below the 5e-10 agreement the stake reports between pairs of `fac`. `nu` covers it.

## Checked and correct
- **Integral:** `g_j - q_j` with `q_j = 0.25 (r^2 - 3 l_j^2) / r^5`; the PV sign and factor; the measure `t^2 R^3 / q^(3/2)`; F bounded by the first zero of `s`. The PV is zero on the axis mean, and on each axis by the cyclic symmetry.
- **`l2_point`:** the ten outputs are as stated. `fac` at offset 112 is the only rule field `$b2_point` and `$b2_steps` read. `fac_k` is at 140.
- **D(n):** the partition, the Jacobian `p^2/8`, the direction counts, 168 n^3 and 30,363,648 are right. The volume at n = 8 is 4.9596831808.
- **Map:** the face-point cone is non-degenerate, with slopes 0.183 to 3.0. No other zero of the gap was found at the n = 8 nodes. The origin term `(g - q) t^2` is bounded.
- **Signs:** replacing the quadrant signs by all-plus leaves `I` unchanged to 1e-13, so a sign fault cannot move the mean.
- **Branches:** exhaustive and exclusive for finite numbers; PF2's words and thresholds. The Richardson formula is right.
- **Gates:** G1, G4, G5 and G6 are satisfiable. G4, G5, M1's window and M2's 1/2 are PF2's.
- **Plants:** Q1, Q3, Q4, Q8, Q11, Q14 to Q17 read as stated. Q6 is 2.97e-4 off at n = 32. Q15's share is 7.8e-3, 3.9e-3 and 3.9e-3 on the three axes. `S1Shift` reaches `point` in kernel mode.
- **Arithmetic:** I*, 0.5794762893, 1.7257e-6, 1.2 %, every A from its I, the ratios 0.0634 and 0.0625, and the 2.8e-9, 1.3e-9 and 0.7e-9 offsets.
- **Record:** the amendment 2 quotation, `R_B(18,21)`, B21, W10_18, `70012d29`, rulings 3, 4 and 7, D1, D4, floor 8, Step2, Step12, `price_coefficient` and `kept_W_one`.
- **Misfits:** the cited ones are answered, apart from finding 9. M-REGIME is in contact and uncited.
- **Cost:** W10_18's rate gives about 22 minutes for the ten cells on the kernel, so under an hour with the twin is plausible.

## Not checked
- The scratch readings, as instructed.
- Any Rust build or run, so `pinl2`, LJ1 and `S1Shift` were judged from source and from amendment 3's record.
- Band sums at n of 12 or more. The radius sensitivity at n = 32 is therefore not known; the last value is n = 10.
- The cause of the 2.8e-9 offset.
- Amendment 3 was read at `70012d29`; the remote-tracking name `origin/claude/price-form2-cpu` does not exist here.

## Numerical checks run (one thread, nice 19, Node, certified kernel `f48c20f7`)
- **Calibrators, no kernel:** n = 20, 24, 28, 32 with flat weights. C1 errors at most 2.4e-13, C2 at most 2.1e-14, C3 at most 5.4e-12 (against an 11-decimal constant), hidden mode -4.70e-4, -3.94e-4, -3.38e-4, -2.97e-4.
- **C1 from `l` and `W`:** n = 12, with and without the `t/2` plant.
- **Band sum on P:** n = 6 and n = 8, fac 1/4: means -5.5193036822 and -6.0498210414, with sign variants, absolute sums and PV shares.
- **Radius sensitivity on P, fac 1/4:** relative steps ±1e-8 at n = 4, 6, 8, 10; ±1e-5 at n = 6, 8; five steps by box at n = 8.
- **Fold:** 4,000 random directions; the axis at relative offsets 5e-9 to 1e-6.
- **Gap and cone:** a scan at the n = 8 nodes, and the cone at distance 1e-4 from a face point.
- **Single `l2_point` calls:** eight points along one ray across the fold, u = v = 0.02.
- No band sum was made at n of 16 or more. The job in process group 28371 was not touched. Scratch files are in [a scratch folder outside the repository]; nothing was written in any repository.
