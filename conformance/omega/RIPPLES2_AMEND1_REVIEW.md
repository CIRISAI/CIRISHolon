# RIPPLES-2 amendment 1: the one blind review

Reviewer: a fresh agent (model opus), 2026-12-09, given only the draft (`a3aec961`), the frozen RIPPLES-2 and RIPPLES-1, the
lanes' rulings 1 to 4 and `SPEC_S1X_AMEND7.md`. It recomputed the carrier readouts in scratch on the continuum and lattice forms
at the table's constant and planted ladders; it took no walk `p_j`, leak, digit sum or draw. Recorded as returned; the fixes are
applied in one pass in the next commit.

**Verdict: FREEZE AFTER FIXES.** The scratch table reproduces to four figures; item 1's formulas are the right ones.

## MUST-FIX
1. "Reproduce every entry within `2e-3`" is false for three W-ROOT cells, printed to two places: slope `s = 0` `1.17` against
   `1.17325` (continuum) and `1.17384` (lattice); slope `s = 0.5` `1.29` against `1.28705` / `1.28759`; `A_1` `s = 0.5` `0.43`
   against `0.43246` / `0.43262` (gaps up to `3.8e-3`). Read G-LADDER's third clause as its bar is derived ("the lattice block
   against the continuum form"): (a) the referee's continuum readouts, rounded to the printed figures, equal the table; (b) its
   lattice readouts lie within `2e-3` of its continuum readouts (largest scratch gaps `8.3e-4` slope, `2.1e-4` `A_1`). G-LADDER-P
   still convicts (at least `0.026` in `A_1`, `0.08` in the slope).
2. "An isotropic window's one direction stands for all" is false on the lattice form (`|q~|` depends on direction): every window,
   all 1024 directions, on both forms.
3. G-ISO does not name its ladder: W-SHARP's `g_4` is `3.045` at `q_j = 1` and `1.371` at `s_pl = 0.5`. G-ISO is at `q_j = 1`;
   the read's `g_4` is printed, deciding nothing.
4. Item 4 skips A-RED and under-cites SIZED: three of SIZED's conditions fail on the record whatever a run reads (no named size
   `u` stands on A-TILT; P-SURVIVE owed; no turned history on the record gives the pivot tier's read frame). Name what is
   printed (`u` under P-SIZE; `n_r` under P-CLOCK; no `A_s` under P-CLOCK).
5. G-BOUND, G-DRAW, G-CAUSAL and G-CONE's weight clause read the walk's `p_j` and `p^ctl` before item 5 commits them. Order step
   6: the gates that read no walk `p_j`; then `dsum` and `sxd_pctl` raw bits committed alone; then those gates on the committed
   bits; then the remaining read outputs committed alone; then the host once.
6. The disclosure omits that the certified `engine/kernel/pinsd.json` (`6f7aa294...`) holds in hex the `j = 1` `d-sum` record
   (base 3, rule 0, a single block, so `p_1 = 1 - O0`) and the `pctl` exports (`p_1^ctl`, `p_2^ctl`, `p_3^ctl`). Not decoded by
   the reviewer; state that the drafter did not decode them and that no binding depends on them.
7. "One difference voids the call" leaves a re-run open; amendment 7 section 5 reads "voids the run".

## SHOULD-FIX
1. The two-width order is a new tie-break, vacuous with G-BOUND green (`|s_*| <= 5.7e-3`); say so, and bind `j*`'s bits.
2. The draw count is `953,650,368` keys (`64 x 14,900,787`).
3. Note the two `g_4` estimators (RIPPLES-1's ratio of period sums, `2.898`; RIPPLES-2's mean of pointwise ratios, `3.045`).
4. G-ISO's route is `spec`'s continuum form only; `ladpt` serves G-WIN.
5. G-CAUSAL: the lane's control call carries tiers 1 to 5 with `q_3 .. q_5 = 0`; the closed form is `spec` with tiers 1 and 2.
6. `J = 5` "checks the fields": bind it to G-DRAW and G-CONE's key check at `J = 5`.
7. Name the read's forms: lattice for the slope and `A_1`, continuum for `g_4` (or print both).

## NOTES
1. The `1e-10` clause against `spec` in kernel mode is bit identity; the platform-mode `Tx` would make it an independent check.
2. Item 2 is sound: `3.0 - s` rounds to `3.0` for `|s| <= 8.7e-27`.
3. Item 4's OWED is a fair reading once A-RED is restored. Exactly one branch per line holds.
4. Nothing moves a branch, edge, bar, carrier, read set or prediction, apart from MUST-FIX 1's reading of G-LADDER's third
   clause, which fixes a gate the frozen figures cannot pass; name it as a reading.
5. Bind the bits of the directions, the diagonal and `k_i`; W-SHARP's C-7 decides on the `2e4` rule.
6. The detrended `A_1` matches W-GAUSS and W-POISSON within the bar: write "each alternative misses at least one entry".
