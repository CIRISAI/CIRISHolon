<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-07T03:22:18.456Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/price_review/PRICE_FORM2_REVIEW.md -->

---

# Last check (2026-12-06; stake sha256 e2ab5ae3…, amendment bf761a19…, both verified)

**Verdict: FREEZE, after one wording fix (in D7).** All 4 blockers and 8 fixables are fixed as asked. The author's own calls are sound.

## Item by item
- **B1 core correction:** fixed.
  - The CORE arm now runs at inner rules `(0.125, 10)` and `(0.25, 16)`. `K` is taken from the first; `K'` from the second must agree with it (M-CORE).
  - Plant P16 convicts the old design.
  - `core_AB`'s panel-width part is reported and enters only M-ADD's screen.
- **B2 row C under the ratio gate:** fixed.
  - Cell C,12 is added. M-ORDER, M-MODE and M-TRIPLE now read row C. Plant P18 checks it.
  - The author calls `0.0125` and `5e-7` screens, with `E_T` as the bound. I accept that, and both stated implications check:
    - At the edge of the window, Aitken and the 1/8 Richardson differ by `(64/49) x 0.0125 = 1.6 %` of the last step. That step is about `2.1e-6`, so the difference is `3.5e-8` in `I`, 2 % of `E_dec`.
    - `5e-7 = 0.29 E_dec` in `I`.
- **B3 NOT-32/9 at twice the bound:** fixed. NOT needs `delta > 2 E_A`; the band between E and 2E reads NOT-PINNED. Plant P15 checks both sides.
- **B4 the shared run:** fixed. G-ORDER has five steps, and the last reads "computed or read", which is stricter than I asked; I accept it. Plant P17 checks the gate, and the lane refuses a depth-18 or depth-21 cell whose job does not name PRICE-FORM-1's L2 amendment commit.
- **5 fixed-part evidence:** fixed. `fac^4` is now a hypothesis tested by M-ST, and `s_ax` stays in E whole. Reporting D6 rather than gating it was one of the two options I offered; I accept it.
- **6 `ln rmin` artifact:** fixed, with `E_ln = |K_1 - K|/255`.
- **7 calibration class:** fixed. The stake now says "of the model's class, not the model's fit to the band", and states that D1 is read on rows A, B and C.
- **8 look-elsewhere:** fixed. The odds now read one in forty to one in ninety, given the projection. `A_proj = 3.55553` is printed with every branch. The non-rational closed-form line is added.
- **9 kernel amendment:** fixed.
  - (a) LJ7 checks exact values at certification; JP8 and JP9 are now convicted by LJ7.
  - (b) Bit equality is per direction, and totals are formed by one named host rule. JP15 and the totals check enforce it.
  - (c) JP14 is added.
- **10 wording:** fixed in the title, the list of parts not refined, and "the model's class".
- **11 small items:** fixed. Hours are dropped, P4 names G-AUDIT, and M-ADD is called a screen.
- **12 controls:** fixed. The cost of the three controls (`1.27e10`) is stated, and they run last.

## The new totals: confirmed
- **Row C:** `429,936,000 + 669,696,000 + 970,368,000 + 1,335,840,000 = 3,405,840,000`.
- **Arms:** the old arms (`2,867,999,616`), minus the old CORE cells (`159,449,472`), plus the new CORE cells (`212,599,296 + 359,783,424 + 295,828,416`), give `3,576,761,280`.
  - Each new CORE cell checks: `146,016 x (638, 818, 1008)` at `(0.125, 10)` and `146,016 x (526, 670, 830)` at `(0.25, 16)`.
- **Whole grid on P:** `526,279,680 + 1,491,578,880 + 3,405,840,000 + 3,576,761,280 =` **`9,000,459,840`**. Confirmed.
- **Each control:** `3,947,910,336 - 79,724,736 + 359,783,424 =` **`4,227,969,024`**. Confirmed.

## The one fix before freezing
- D7 says the high-order inner rules move the error by less than `1e-12` between cutoffs. By the same model as blocker 1, the movement is about `2.2e-11` at `(0.125, 10)` and `1.1e-12` at `(0.25, 16)`.
- **Exact fix:** replace "where that movement is below `1e-12`" with "where that movement is about `2e-11` at `(0.125, 10)` and `1e-12` at `(0.25, 16)`, far below `nu = 2e-8`".
- This changes no gate or branch.