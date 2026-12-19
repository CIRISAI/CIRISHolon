# RIPPLES-3 stake: the one blind review

Reviewed: `.claude/wt-ripples2/conformance/omega/RIPPLES3_STAKE.md` (535 lines) and `RIPPLES3_FIG28_COLUMNS.tsv`
(743 lines), branch `stake/ripples3`, uncommitted. Nothing was edited. Read against origin/main's RIPPLES1_STAKE.md,
RIPPLES1_AMEND1.md, RIPPLES2_STAKE.md, StraightLine.lean, Drive.lean, Ripples.lean and OffsetWalk.lean.

The rule on numbers was kept. The doubling walk's kernel was never computed, and no moment, leak or amplitude was
computed at any `f`. The window closed forms were evaluated only at other frequencies:
- AMEND1's frequencies;
- the powers of 2 from 4 to 512;
- brackets at `8.9` and `9.25` around the staked `9.0647`;
- `+-1 %` brackets around the tone frequencies.

The fixed-point argument was checked on an off-point model: a 1D spin-1/2 doubling walk with Haar-random coins, which
is not the staked kernel. Its scripts are in this directory: `chk1.py`, `chk2.py`, `toy.py`, `const.py`,
`straddle.py` and `cm.py`.

## What holds (checked)

- **Closing frames (item 1).** `ceil(log2(3^j + 1)) = ceil(j log2 3)`, because no power of 2 lies in
  `(3^j, 3^j + 1]` except at `j = 1`, where both sides give `2`. So `f_j = ceil(j log2 3) - 1` is exact, and the
  table's `f_j`, `phi_j` and `s_j` are right for `j = 1 .. 7, 56, 57`. The closing condition gives
  `2^f <= b^j`, so `|D_i| <= 2^f - 1 < b^j`, and `|X| < 1` holds for every `b`. Nothing clips. Factor 2 closes
  at `f = j` with `s = 1`.
- **The cubic (item 2).** The read is exact. On a lattice block of side `L`, a uniform start stays inside on
  axis `i` with probability `(L - |D_i|)/L`. Then `1 - prod(1 - s a_i) = s E1 - s^2 E2 + s^3 E3`. `P_f(D)` is a
  probability law however it is summed, so the coherent sum and the overlapping digits change the moments, not the
  form.
- **The fixed point (item 3).** The rate is derived. Two fixes are below (S1, S2). The off-point model agrees:
  `E|Y|` converges, with `|dE| / (f 2^-f) <= 0.004` for `f = 5 .. 15` on four coins.
- **The tone family (item 4).** The Poisson summation is right. With `Q_j = sum_m c_m e^(2 pi i m j log2 3)` and
  tiers at `-j ln 3`, the frequencies are `(2 pi n - 2 pi m log2 3)/ln 3 = 2 pi n/ln 3 - 2 pi m/ln 2`. The relative
  amplitude is `(|c_m|/c_0) A_W(|Omega|)`, with the conjugate pair giving the factor 2 inside `A_W`. All seven
  printed `Omega` are right.
- **The bars and windows (item 6).**
  - AMEND1's columns are reproduced: `0.1839`, `0.02645` and `5.302e-4` at `5.719`, and its factor-6, factor-9
    and factor-7 values.
  - The TSV gives the three frozen bars: `0.00337` and `0.00343` at `0.757`; `0.00368` at `0.456`; `0.00292` at
    `0.545`. It also gives RIPPLES-2's `0.00279` at `0.509`.
  - The R2 bar is `0.01327` and `0.01333` (columns 627 and 628).
  - The brackets hold the staked R2 values: W-GAUSS `0.0233` and `0.0184`; W-POISSON `5.18e-4` and `3.29e-4`;
    W-ROOT `2.5e-7` and `1.0e-7`.
  - Every power of 2 from 4 to 256 is excluded for every Gamma window. Factor 4 has bar `0.00152`, W-ROOT
    `0.00683` and W-POISSON `0.0993`.
  - W-ROOT's threshold bars are `0.00394`, `0.00559`, `0.00673`, `0.01435` and `0.00337`.
  - The maximum of `A_W / bar` under the stake's bracket rule is: W-ROOT `115` at `log10 0.246`; W-POISSON `204`
    at `0.368`; W-GAUSS `462` at `0.667` (the stake prints `456`).
- **The other arithmetic.**
  - History table, G-H and `log2 K1`: right.
  - `A_s ln 2 = 1.455e-9`, `A_s ln 3 = 2.306e-9`: right.
  - Cosmos sizes 89.1, 88.2, 90.1 and 89.2: right.
  - All 18 Lean witnesses exist (StraightLine, Drive, Ripples, OffsetWalk).
  - `turn` is the cyclic axis shift (`StraightLine.lean:411`).
- **Writing (item 10).** None of the listed hedge words appears. "Input", "setting" and "fitted" appear only in
  the Lean name `step10_speed_limit_is_a_setting`. The only dashes are in the scheduler command.

## MUST-FIX

- **M1 (lines 252-261, 439). V has no edge.** S3-MEASURED and S3-WANDERING both fire on "`V` exceeds its edge",
  and no edge is staked anywhere. The prediction "`V` is far above its edge" has nothing to stand on.
  *Fix:* stake V's edge on a derived cell, for example `V > 2 e / Q-bar` with `e` the read's error, and print it.
- **M2 (lines 244, 255, 281, 309, 341). The tables do not say which branch wins.** No table says "exactly one
  branch per line, the first that applies". Conditions overlap: S3-MEASURED lies inside S3-WANDERING, and
  R3-EXCLUDED-OWN overlaps R3-EXCLUDED-WANDER.
  *Fix:* head every table with RIPPLES-2's phrase (`RIPPLES2_STAKE.md:570`).
- **M3 (lines 298-299, 388-390). The G-CONV edge and the error `e` are not derived.** The derived object is the
  bound `C f 2^-f`, and `(f+1)/(2f)` is the ratio of that bound. The ratio of the actual differences is not
  derived. On the off-point model:
  - the ratio `|dE(6)| / |dE(5)|` is `2.35` on one Haar coin and `0.816` on another, out of four;
  - one difference of `6e-7` is followed by `7e-6`, a 12-fold rise.

  So G-CONV can turn red on a sound walk, and S2-RED would fire. And `e = 4 |dE_k(7)|` can understate the tail by
  an order of magnitude.
  *Fix:* name the geometric tail as a premise, P-TAIL. Let G-CONV test an envelope: `max(|dE(6)|, |dE(7)|)`
  against `0.79 max(|dE(4)|, |dE(5)|)`. Set `e` from that envelope, and print the derived bound beside it.
- **M4 (the TSV; line 391). The Fig. 28 table is contaminated.**
  - 31 columns have `a95 > a99`. That is impossible for nested regions.
  - Single-column spikes: x=316 reads `0.0254` between `0.0139` and `0.0140`; x=319 reads `0.0286`; x=364-365 read
    `0.0136` and `0.0126` between neighbours at `0.0072` and `0.0074`; many more lie at x=813-1019.
  - The bar rule takes the larger of the two bracketing columns, so a spike sets the bar. Tone `(43, 27)` at
    `Omega = 1.178` reads `0.0254` where the contour gives about `0.014`.
  - G-FIG's EXACT regeneration reproduces the fault.

  *Fix:* add to G-FIG a nesting check (`a95 <= a99`) and a one-column spike check, with a planted spike. Re-read
  or replace the flagged columns, then regenerate.
- **M5 (lines 327-328, 449, 454-456). The ruling on the drafter's flag (item 7).** The ruling: carry it as a
  stated reason, not as a premise, since the branch reads `c_m` directly. It must be rewritten, because the
  statistic is wrong. `Q = P(1 - P)` is not monotone when `P_inf(s)` straddles `1/2` on `s` in `[1/2, 1]`. There,
  the drop `D` goes through zero while `c_1` is held up by the curvature. Two off-point families of leak curves
  show it:

  | family | what happens |
  |---|---|
  | `P = 1 - (1 - a s)^3` | the jump changes sign at `a ~ 0.3`; `|c_1|/c_0` has its minimum `0.0146` there, `1.17` times W-ROOT's `0.0125` |
  | `P = p (1 - (1 - s)^3)`, on the derived edge | `|c_1|/c_0 = 0.0022` at `p = 0.5`, which is ALLOWED |

  The derived range is `P(1/2)` in `[P(1)/2, 7 P(1)/8]`: per realisation the read is concave in `s`, and all three
  axes saturated gives the `1/8`.
  *Fix:*
  - state the reason on `|c_1|/c_0 > 0.0125`, with that derived range;
  - keep R3-EXCLUDED-WANDER(W-ROOT) at `(2, 1)`;
  - drop `(6, 4)` and `(13, 8)` from the prediction, or give them their own sawtooth thresholds, `D/Q-bar > 0.25`
    and `> 0.53`. The 7.8 % reason does not reach them, and in the first family they are excluded only far from
    the straddle.
- **M6 (lines 154, 160-166, 295-296, 451-456). Factor 2 against AMEND1 (item 5).** It is consistent, but the scope
  must be written.
  - AMEND1's factor 3 is for C6's tier step `U^(f^j)`, read at a momentum. RIPPLES-2, frozen after AMEND1, already
    ruled that P-READ is per frame, not per beat (`RIPPLES2_STAKE.md:319-328`). So RIPPLES-3 contradicts no frozen
    derivation.
  - As drafted, though, the record would carry two headlines: "the sky allows only 3" (AMEND1, C6) and "the sky
    allows only 2" (RIPPLES-3, P-READ under P-SPREAD). RIPPLES-2's "factor 3, forced by the frame" holds under
    P-TRIPLE, which this stake drops.

  *Fix:* scope every "forces" and "allows only" sentence to its carrier (P-SPREAD, P-READ). Add one sentence that
  places AMEND1 (C6's tier step, 3), RIPPLES-2 (P-TRIPLE, 3) and RIPPLES-3 (P-SPREAD, 2) side by side, so no
  reversal is read into the record without the research lead's word.

## SHOULD-FIX

- **S1 (lines 196-203). Step 2 does not name why the lower frames drop out.** They drop out because
  `Tr[(I/2) U_low^dagger M U_low] = Tr[(I/2) M]`. With a polarised spin step 2 fails.
  *Fix:* name the cancellation with P-READ's unpolarised spin.
- **S2 (lines 204-210). The cutoff in step 5 is the wrong one.**
  - With the lattice cutoff `|t| <= pi 2^(f')`, the bound is `O(f' 2^-f)`, which is not uniform in `f'`. The cutoff
    that gives `O(f 2^-f)` is where the bound saturates, `|t|_1 2^-f = 2`.
  - The constant is not printed. `7e-26` is `90 x 2^-90` with constant one. The triangle-wave expansion of `|y|`
    gives `2 ln 2 / pi = 0.44` per axis (`0.50` at `f = 20`), so about `1.5` for `E1` and `3.3` for `E2`.

  *Fix:* use the saturation cutoff, print the constant, and print the pivot bound as below `5e-25`.
- **S3 (line 201). Step 3's shifts carry the wrong index.** The lower frames are `f'`'s, with shifts
  `2^(n-1-f') t`, and their sum is below `|t|_1 2^-f`.
  *Fix:* re-index.
- **S4 (lines 160-166). The blindness argument (item 5) leaves out the clause that carries it.**
  - What is derived: `frame_turn` (a statement on the hop lists) and G-KERNEL's `V` make `Q_j` independent of the
    orientation of the closing frame. That is what the fixed point needs.
  - What carries the blindness is RIPPLES-2's clause: "the mid-beat anisotropy is in where a leaked walker goes,
    and P-SIZE lays nothing there".
  - The factor-2 walker's law does *not* treat the axes alike at any `j`. The top frame's double-hop axis has
    `|d| = 1` forced. The read is symmetric, and the ladder carries only `Q_j`.

  *Fix:* cite RIPPLES-2 and restore that clause. Say that `V` is an instrument check (G-KERNEL), not a spine
  theorem.
- **S5 (lines 287-296). Factor 8 should be a printed row.** Factor 8 is the smallest power of 2 that closes every
  tier on a whole beat (`f_j = 3j`). RIPPLES-2 printed its per-beat factors 6 and 7 the same way. At factor 8:
  `omega = 3.0216`, `log10 0.480`, bar `0.00387`, W-ROOT `0.116` (30 times over) and W-POISSON `0.436`.
  *Fix:* print the row, so the beat's reach is a read, not only an argument.
- **S6 (lines 229, 236-237). The fit range does not match its own definition.** `l = 2` at `chi_* = 13,873` gives
  `ln(k/k*) = -5.849`, not `-5.878`. `l = 2500` gives `+1.282`. The lever arm is `ln 1250 = 7.131`, not `7.16`.
  G-SLOPE reproduces the printed slopes to `1e-6`, so a mismatch turns it red.
  *Fix:* change the number, or the definition.
- **S7 (line 390). The G-CONV plant can fail to convict.** Adding `0.01 f` convicts only if the differences are
  below about `0.01` and of one sign.
  *Fix:* set `E_k(7) = E_k(6) + (E_k(6) - E_k(5))` instead. That fails `0.79` for every value.
- **S8 (lines 266-267, 291). Some tones have no bar.** Columns 290-292 and 1027-1028 are NA, so tones at `Omega`
  in `[1, 1.0099]` have none under the bracket rule. Factor 512 falls there too.
  *Fix:* stake the rule, for example the panel top `0.035`, or R3-UNRESOLVED.
- **S9 (line 293). "`A_W` falls strictly" is derived for the Gamma windows only.** W-SHARP is checked on
  `[1, 5.72]` only (AMEND1; `RIPPLES2_STAKE.md:118`).
  *Fix:* restrict the sentence, or extend the quadrature check to `125.9`.
- **S10 (lines 226-228). The tones "in Planck's prior" are more than three.** For `m <= 512`, 22,363 tones lie in
  the prior. The lowest include `(22, 14)` at `1.084`, `(43, 27)` at `1.178`, `(41, 26)` at `1.195`, `(24, 15)` at
  `1.290` and `(14, 9)` at `1.514`.
  *Fix:* write "among them", and give the count.
- **S11 (lines 391-392). The raster is not committed.** G-FIG's EXACT regeneration cannot be rerun.
  *Fix:* commit the raster's SHA256, the source PDF's SHA256 and the extraction tool's path.
- **S12 (lines 458-488). Prior art (item 9).** All four listed citations were checked by search:
  - Derrida, Itzykson and Luck, CMP 94, 115-132 (1984): confirmed.
  - Luck, Physica A 643, 129821 (2024), arXiv:2403.00432: confirmed.
  - Weyl, Math. Ann. 77, 313-352 (1916): confirmed.

  No quantum walk with step lengths doubling each frame was found. Add these as convergent:
  - **The classical limit law of the scale fixed point.** Random walks on `Z` with exponentially growing steps are
    tied to Bernoulli convolutions (Rocky Mountain J. Math. 49(6), 1993 (2019)). `Y = sum d_n 2^-n`, with digits
    `{-1, 0, 1}`, is a self-similar measure with overlaps (Hutchinson, already credited in RIPPLES-2).
  - **The tone module.** Lapidus and van Frankenhuijsen's nonlattice self-similar strings have complex dimensions
    in a quasiperiodic pattern, approximated through lattice strings by Diophantine approximation. With Voskanian
    (arXiv:2009.03493) they read it by LLL. The slow tones `(2,1)`, `(3,2)`, `(8,5)` and `(19,12)` are the
    continued-fraction convergents of `log2 3`.

  Widen the screen's scope to cover classical walks.

## NOTE

- **N1 (line 141 against line 214). The scale's direction.** As `j log2 3` rises through an integer, the scale
  jumps up from `1/2` to `1`. "Halves" reads the other way.
- **N2 (lines 152-153).** For an integer `b`, `log2 b` is rational only when `b` is a power of 2. The clause
  "periodically if rational" is empty.
- **N3.** S2 and R2 are fixed by window arithmetic once the fixed point holds. Their only live outcome is RED.
  Say so.
- **N4 (line 302).** The `m = 0` group reads only `n = 1`. The harmonics `(n, 0)` are in the prior too; they are
  negligible for W-ROOT.
- **N5.** Tones are compared one at a time against a bound read off Fig. 28, a two-dimensional joint-posterior
  contour. This is inherited from RIPPLES-1.
- **N6 (line 419).** "Is being drafted now" will be stale at freeze.
- **N7 (lines 277, 439, 456).** "Far under", "far above" and "far more" carry no number. Give one.
- **N8 (item 8, the tail).** The `m > 512` tail bound `|c_m| <= V_tot/(2 pi m)` is right for `Q` of bounded
  variation. The planted gates all have failing outcomes, except G-CONV's (S7).

## Verdict

**FREEZE AFTER FIXES.** The carrier's derivations hold: the closing frames, `|X| < 1`, the exact cubic, the fixed
point in the scale (with its I/2 step and constant written out), and the tone family by Poisson summation. Every
fault is a one-pass edit:
- an unstaked edge (M1);
- unordered branches (M2);
- an error model that needs a name and an envelope (M3);
- a bar table that needs a nesting and spike gate (M4);
- one prediction's reason, put on `c_1` (M5);
- one scope sentence against AMEND1 (M6).

None of these needs the carrier reworked.
