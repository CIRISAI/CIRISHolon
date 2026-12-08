# PRICE-FORM-1: questions for a ruling (draft, 2026-12-06)

Questions found while writing the owed code, before any level-5, FP or FP-dir value was read. The run did not decide them. Each one
quotes the frozen text, shows the arithmetic and lists the readings it allows.

**Ruled.** Q1 and Q2 are settled by amendment 2 (`PRICE_FORM1_AMEND2.md`, merged at `1cc3f3c3`). Amendment 1 2(a) is withdrawn and the
extrapolation term is again Aitken's own correction `|d45| q/(1-q)`. Level 6 is unconditional. Gate G-MODE and plant M11 are added. The code
follows amendment 2 (commit after `5fc54e67`). The text below is kept as the record of the finding.

## Q1. Amendment 1 (a) makes CONVERGES-TO-32/9 impossible, and plant M7 cannot pass

**Text.** Stake (ii): `I_inf = I5 + d45 q/(1-q)`; `delta4 = |I_inf - I4|`. Stake (iii): CONVERGES-TO-32/9 needs `delta <= E` and
`delta4 > E`; NOT-PINNED takes `delta <= E and delta4 <= E`. Amendment 1 (a): "The extrapolation term of `E` becomes
`2 max(|d45|, |d45| q/(1-q))`". Amendment 1, section 3: "**M7** exact geometric triple, `q = 0.54`, `D_FP = 0`: must read
CONVERGES-TO-32/9 with `I_inf = I*` to `1e-12`."

**Arithmetic.** `I_inf - I4 = d45 + d45 q/(1-q) = d45/(1-q)`, so `delta4 = |d45| (1 + q/(1-q))`. For every `q` in `(0, 1)`,
`2 max(1, q/(1-q)) >= 1 + q/(1-q)`, with equality only at `q = 1/2`. So the extrapolation term alone is at least `delta4`, and the
other four terms of `E` are not negative. **`delta4 <= E` always holds.** Whenever `delta <= E`, the read is NOT-PINNED. Only NOT-PINNED,
CONVERGES-ELSEWHERE and NOT READ can fire. Under the frozen term `|d45 q/(1-q)|`, `delta4` exceeds that term by `|d45|`, and
CONVERGES-TO-32/9 can fire.

**What the code does.** `holon_unify::price_form1::read_main` uses amendment 1's term exactly as written. The unit test for M7
(`m7_geometric_to_32_9`) fails: `delta = 1.8e-15`, `delta4 = 1.599e-4`, `E = 1.727e-4`, read NOT-PINNED (ratio
`delta4/E = 1/(2 x 0.54) = 0.926`). M8, M9 and M10 pass.

**Readings a ruling could choose** (the run chooses none of them):
- (a) The amendment stands as written. The main test can only read NOT-PINNED or CONVERGES-ELSEWHERE, M7 is withdrawn or restated,
  and amendment 1 section 4's CONVERGES-TO wording goes unused.
- (b) The bounded term is for the claim "excludes 32/9" only. Use amendment 1's `E` for `delta` (the CONVERGES-ELSEWHERE test) and
  the frozen `|d45 q/(1-q)|` for `delta4`, or the reverse.
- (c) `delta4` is measured from the run's own last level (`|I_inf - I5|`), not from `I4`. This has the same problem: `|I_inf - I5| = |d45| q/(1-q)`,
  which is below amendment 1's term.
- (d) Another separation for "the run has moved off level 4", for example `|I5 - I4| > s5 + |c5|` (the step is real).

## Q2. Level 6's condition (amendment 1 (b)), noted only

"it runs if level 5 reads CONVERGES-TO-32/9 or CONVERGES-ELSEWHERE with `delta` or `delta4` within `2E` of an edge". The code reads this as
"CONVERGES-TO-32/9, or CONVERGES-ELSEWHERE with `|delta - E| <= 2E` or `|delta4 - E| <= 2E`". The edge of each inequality is `E`. Under Q1 (a),
`|delta4 - E| <= 2E` always holds, so level 6 is owed on any CONVERGES-ELSEWHERE read. A ruling should say whether that is intended.

## Q3. Plant numbering, noted only

The stake's table has M7 as "the census's plant 11, G-AX5". Amendment 1 section 3 reuses M7 to M10 for the branch plants and says "G-AX5 reuses
the census's plant 11". The code follows the amendment. Plant 11 is the switch `P11`, and the branch plants are unit tests.
