# BELL-1 stake V1: adversarial review

Reviewer: fresh, one round. Scratch programs in `scratchpad/r-bell/` (`c1.py` to `c4.py`, python3 + numpy, each under a few seconds). No run at the coin `a = 0.9`. Points touched are listed in section 8.

## 0. Verdict

Not ready to freeze. Section 2's reading of the code is right and arm A's algebra (A3, A12) is right. Four things are wrong enough to turn gates red on correct code or to make a prediction miss for a reason that is an arithmetic slip, not the walk:

1. **A7's closed form drops the other sector's tail.** The true far change is smaller by 1.4% at `n = 1` and 58% at `n = 20`; G-TAIL's bar is `1e-13`.
2. **A8's walker never sits on `x_B` at a beat boundary.** With `g_A = g_B = 16` the single site is at half-cell 268 at beat 30 and 274 at beat 31; `x_B` is 272.
3. **PC-5 uses the wrong spinor.** `sigma_n psi` is `(0.5, 0.866)`, real, not `(0.5, 0.866 i)`. The limit is `0.385`, not `0.5345`; the window `[0.45, 0.60]` sits above it.
4. **Protocol B's "zero outside the cone" is vacuous as defined.** With the read at the origin at frame 0, cells outside the cone hold no walker in either run.

Plus one finding that changes the headline table: with the read axis fixed and the settings free, a maximally entangled pair gives `S = 2 sqrt(1 + e^4)`, above 2 at every finite read strength. The threshold `h < ln 2 / 4` belongs to family F1 only.

## 1. Section 2, the modelling choices

**The 60 are two times, not two cells: CONFIRMED.** `held_reads.rs:380-386` (`free_along_n`) tests `sin_theta(beat_from_n(subs, k, p), n) < 1e-9` over a list of `places`, and `beat_from(k, place)` takes a momentum mode and a sub-step index. `HELD_READS1B_RESULTS.md` (origin/main) says "The 36 one-place patterns sit at the second, third and fourth places of each frame" and "36 of them at places in two different frames (for example places 2 and 12)". A place is a sub-step of the 15; a pattern is one mode `k`. The draft's finding stands.

**A(i) cannot violate: TRUE, and stronger than stated.** Every operation the engine has at a cell is block diagonal in "walker here / not here". So the statistics of any two parties holding disjoint cell sets equal those of the position-dephased state, a mixture of "walker in A's cells, B empty", "walker in B's cells, A empty", "elsewhere". That mixture has a local model with the walker's position as the shared variable. This holds for any outcome label given to no-click (not only `0`), any regions, any local read. No engine read mixes occupied with empty: `walk.rs` has `step`, `density`, and nothing that changes the walker count. Replacement text for A5's last sentence: "For any labelling of no-click and any disjoint cell sets, the walker's position is a local hidden variable for all reads the engine has, so every Bell expression is within its local bound."

**A(ii) is a fair test of one thing only.** The source puts in a maximally entangled pair by hand (`C = 1`, `S = 2 sqrt 2` at frame 0). The walk is `U x U`, which cannot raise or lower entanglement. So arm A cannot show that the walk makes non-local correlation. What it shows: (a) how much of the input the click at two chosen cells leaves (`C_xy <= 1`, a local filter), and (b) how much the banked read leaves. The conditional test is legitimate because the click does not depend on the setting: a local model with setting-independent clicks stays local on the both-click sub-ensemble. The wording claims more than this in three places; see F9.

## 2. Part A verdicts

| | verdict | note |
|---|---|---|
| A1 | TRUE | Proves the bound for `S_tern`. For `S_cond` add one line: the both-click state is a normalised two-qubit state and the readouts are `sigma_{m'}`, `|m'| <= 1`. |
| A2 | TRUE | But G-CTRL-P misreads it, see B5. |
| A3 | TRUE | `M_xy = A_x eps A_y^T / sqrt 2` equals the explicit joint evolution to `1.1e-16` (`a = 0.8`, `t = 6`). `C` from `K` equals `C` from `M` to `1.8e-15` over 978 pairs. `C = 2/(c + 1/c)`, `c` the condition number of `K`. Undefined where `A_y` is singular, see F3. |
| A4 (a) | NARROWER | The upper bound holds. The lower bound `2 sqrt 2 C e^2 <= S_e` is FALSE: the two parties' singular frames differ, and the plane block can be as small as `(C, 0)`. Counterexample: `a = 0.95`, `t = 20`, cells `(10, 0)`, `chi_axis`: `C = 0.5671`, `S_plane = 1.1343 = 2.000 C`, against `2 sqrt 2 C = 1.604`. Correct bound: `2 C e^2 <= S_e <= 2 e^2 sqrt(1 + C^2)`. |
| A4 (b) | TRUE | |
| A4 (c) | TRUE, trivial | The read axis follows the setting, so it is the same measurement made twice. |
| A4 threshold | NARROWER | `h < ln 2 / 4` is the threshold for settings confined to the plane perpendicular to `n0`. See B6. |
| A5 | TRUE | Stronger form above. The Clauser-Horne expression's marginals are those of setting 0 of each party, not "any `j`, `k`". |
| A6 | TRUE | And vacuous at the staked protocol, see B4. |
| A6b | TRUE | |
| A7 | FALSE as a closed form for `Delta` | The weights `w_n` and the trigamma sums are right. `Delta` omits the `-` sector. See B1. |
| A8 | FALSE at the staked geometry | See B2. |
| A9 | TRUE | The seven Lean names exist in `CIRISOntology/Core/Third.lean` and `ThirdCap.lean`. |
| A10 | TRUE | Given the table is the 16 even-parity words (not checked against `frame_sixteen.rs`). |
| A11 | TRUE by construction | Three copies of one fair bit. It is not GHZ content; see N4. |
| A12 | TRUE | `A_(-x) = (-1)^t J A_x J^(-1)` to `1.1e-16` at `a = 0.8`, `t = 5, 6`. |

## 3. BLOCKING

**B1. A7, G-TAIL, section 5 rows, PC-6: the `-` sector's tail.** The extra operator is `diag(m, conj m)` in the `sigma_a` basis (DRIFT2_STAKE section 2). The `-` sector is a translation by `-(3 t_b + beta_t)` cells with the mirrored sinc weights, and its tail reaches the right-hand far cells. Branch 1 of the read puts weight `0.75` in it. So

`Delta(+-(3 t_b + n)) = -+ 0.0074255 [ w_n(beta_t)^2 - sin^2(pi beta_t) / (pi^2 (6 t_b + n + beta_t)^2) ]`.

Checked on a 256-cell ring, `lambda = 0.04`, `t_b = 2`, `beta_t = 0.24`:

| `n` | run | draft's form | corrected form | draft's miss |
|---|---|---|---|---|
| 1 | `-6.08376e-4` | `-6.10387e-4` | `-6.08376e-4` | 0.33% |
| 5 | `-1.43740e-5` | `-1.55603e-5` | `-1.43741e-5` | 8.3% |
| 10 | `-2.98811e-6` | `-3.70112e-6` | `-2.98833e-6` | 24% |
| 20 | `-5.6339e-7` | `-9.0294e-7` | `-5.6375e-7` | 60% |

(The residue of the corrected form is the ring's aliasing.) At the staked geometry (`beta_t = 0.15`, `t_b = 1`) the correction factor `((n - 0.15)/(6 + n + 0.15))^2` is `0.0141, 0.0515, 0.189, 0.372, 0.576` at `n = 1, 2, 5, 10, 20`. Section 5's `-2.146e-4` at `n = 1` becomes `-2.116e-4`. The left side is the exact mirror with the opposite sign.

Consequences. (i) G-TAIL is red on correct code. (ii) The far change falls as `12 t_b / d^3` at large `d`, not `1/d^2`. PC-6 (a)'s arithmetic `psi'(9.85)/psi'(19.85) = 2.068` is one sector only. At zero transverse momentum the per-cell ratio `d = 10` to `d = 20` is `6.0` and the cumulative ratio is `3.39`; the window `[1.9, 2.2]` misses under either reading. PC-6 (b) is `3.90` per cell, inside `[3.5, 4.1]`. (iii) "Far weight change at `d`" must be defined: per cell or beyond `d`.

Also fix in section 3: the factor `0.25` is `n_a^2` and holds only if the drive axis is axis 3. For axis 1 it is `0.75` (`Delta` constant `-0.0024752`), for axis 2 it is `0` (`-0.0099007`). State the axis in Protocol C. State the beats `t_b` staked for line C-SIG (only PC-6 names one).

**B2. A8, G-ARRIVE, PC-7, line C-SLAB: the walker steps over `x_B`.** At zero transverse momentum the `+` sector is one site. Traced in integers with the PLAIN rule, slab `[0, 240)` half-cells, start at `-32`, for all three in-beat orders of the sizes (`1,1,2,1,1`, `2,1,1,1,1`, `1,1,1,1,2`): the site is at `8` after beat 6, `236` after beat 25, `244` after beat 26 (it clears the exit trap `[x1 - z, x1)`), then `250, 256, 262, 268, 274`. `x_B = 240 + 32 = 272` is crossed inside beat 31 and never held at a beat boundary. So for this row `Delta(x_B) = 0` at every beat until the ring wraps, the two transverse rows disagree, and the line reads SLAB-OTHER by geometry. G-ARRIVE is also red on correct code for this row: reachability by permutations says 31, the amplitude is exactly zero, because at zero transverse momentum the on-site rotations are the identity and do not spread the site. "Non-zero amplitude is exactly reachability" is false whenever a rotation is the identity.

Replacement: `g_A = 16`, `g_B = 17` cells (`x_B` at half-cell 274). Then `(g_A + g_B)/3 + W/6 = 11 + 20 = 31` with no ceiling, and the site is on `x_B` at beat 31 exactly. Restate G-ARRIVE: "for the non-zero transverse row, first non-zero amplitude equals reachability; for the zero transverse row, the site's position equals the integer trace at every beat". State whether a cell's statistic is one half-cell or the pair.

**B3. PC-5: wrong spinor, undefined norm.** `chi_axis = (sin 60, 0, cos 60)` has no `y` part, so `sigma_n (1, 0) = (0.5, 0.866025)`, real. Section 5 already uses the real one (`0.684742 = (0.45 + 0.377492)^2`); PC-5 uses `(0.5, 0.866 i)`. With the real spinor `Re(alpha beta^*) = 0.4330`, the bracket coefficient is `-0.5 + 2 (b/a)(0.4330) = -0.0806`, the difference of the two densities is `1.0806 |v| f_0`, and the limit is `1.0806 x 0.71287 / 2 = 0.3852`. (The integral is `(2/pi) arctan(a/b) = 0.71287`; the draft's `1.1193` should be `1.11977`. Konno's constant `b / (pi (1 - v^2) sqrt(a^2 - v^2))` is right. His walk moves the upper component left; this one moves it right, so the bracket is `1 + (...) v`. The mean of `v` for `(1, 0)` at `a = 0.8`, `t = 40` is `+0.393` against `1 - b = 0.4`. The sign does not change the L1 norm.)

Off-point runs, `||Delta||_1 / (1 - e)` over cells of the total density, real spinor:

| `a` | smooth limit | `t = 12, 20, 24, 40, 41, 60` |
|---|---|---|
| 0.80 | 0.251 | 0.263, 0.295, 0.276, 0.264, 0.262, 0.279 |
| 0.85 | 0.312 | 0.310, 0.313, 0.317, 0.338, 0.332, 0.354 |
| 0.95 | 0.485 | 0.468, 0.495, 0.472, 0.486, 0.485, 0.490 |

The finite-frame value sits from `-0.02` to `+0.045` of the smooth limit and does not converge to it (the oscillating parts of the two densities differ and do not cancel in L1). With the draft's imaginary spinor the same runs give `0.44, 0.49, 0.60`, which is where `0.5345` came from. Summed over cells and both chiralities the values are higher again (`0.39` to `0.47` at `a = 0.85`, `0.51` to `0.555` at `a = 0.95`), which at `a = 0.9` straddles the lower edge `0.45`.

Replacement: define the norm (recommended: over cells, of the total density). Limit `0.3852`. Window `[0.36, 0.44]`. As written, IN-LOW fires.

**B4. Protocol B, A6, G-B1ZERO, line B-OUT: passes on nothing.** The walker starts at the origin and the read is at the origin at frame 0. Every cell with `|x| > t'` has zero amplitude in both runs whatever the read does. The gate compares zero with zero. Replacement: let the walker spread first. "Read at frame `t_r` in `{4, 8, 16}` at a cell `x_A` with `p(x_A) > 0`; `Delta` is bit-zero at every cell with `|x_B - x_A| > t' - t_r`, and the gate counts the cells among them with `p_noread > 0` and is red if the count is 0." Checked at `a = 0.8`, `t_r = 5`, `x_A = 1`, `t' = 11`: five occupied cells outside the read's cone, `Delta = 0.0` exactly at each; inside, `max |Delta| = 3.2e-4`, sum `3e-17`. Keep the origin read for B-IN and PC-5.

**B5. Gates red on correct code.**
- G-B1IN: bar `5e-16` against the five-figure literal `-1.2402e-3`. The value is `-1.2401318e-3` (formula: `0.00990066335 x (0.68474255 - 0.81)`), so the literal is also wrong in its last figure. Replace by: the gate compares against the formula evaluated in `f64`; the printed figure is `-1.2401e-3`. The same holds for G-CLOSED (`0.351595`, `0.66816`, `2.40536`, `0.035448` at `1e-9`). READ-1 ruling 1 item 4 is the same fault.
- G-CTRL-P: "`S_cond = 2` for every pair" is true only of `S_free`. In the plane perpendicular to `n0` a product state gives `2 |P a| |P b| <= 2`, with equality only when both Bloch vectors lie in the plane. Replace: "`C = 0` and `S_free = 2` to `1e-9`; `S_plane <= 2`; `n_cases` printed".
- G-DET: the `K` route divides by `det A_y`, which is exactly 0 at the cone edge. Edge pairs pass `p_min`: 6 of 539 at `a = 0.8`, `t = 24`; 40 of 439 at `a = 0.95`, `t = 20`. Replace: "`K` route for pairs with `|y| < t`; edge pairs by the `M` route, `C = 0`". No pair with `p >= 1e-6` had a condition number of `A_y` above `1e3` at either point, so the `1e-9` bar is safe off the edge.
- G-HB and G-WORD: `1e-15` on `4 ln 2` and on multi-informations is under two units in the last place of `2.77`. Use `1e-12`.
- G-TAIL: the bar's own model gives `2 |w| x 4.5e-13 = 1.5e-13` at `n = 1` (`w = 0.17`), above the `1e-13` bar. Restrict to `n >= 2` or use `2e-13 |w| + 1e-14`.
- G-SINGLE: the bar column says `1e-15`, the derivation says `1e-13` on `J_CH` and bit equality on `S_tern`. Keep the derivation's.
- G-ARRIVE: see B2. G-TAIL: see B1.

**B6. The read strength ladder answers the wrong question for a fixed read axis.** For the read `E(e; n0)` at both parties and settings free in direction, the effective tensor is `D T D` with `D = e P_perp + n0 n0^T`. For `C = 1` its singular values are `(1, e^2, e^2)` and `S = 2 sqrt(1 + e^4)`: one setting along `n0`, one across it. This is above 2 for every `e > 0`. Checked: `h = 0.03, 0.07, 0.3, 1.5` give `2.74730, 2.65012, 2.28140, 2.00248`, equal to the closed form to `1e-15`, against F1's `2.66371, 2.45892, 1.55227, 0.14082`. The answer to the brief's question: `2 sqrt 2 e^2` is the ceiling only for both parties reading with both settings in the crossed plane; `2 sqrt 2 e` with one party reading; `2 sqrt(1 + e^4)` with the read axis fixed and settings free; `2 sqrt 2` with the read axis following the setting.

Replacement: add family **F3 (fixed axis, free settings)**, `S_F3 = 2 sqrt(s_1^2 + s_2^2)` of `D T D`, with section 5 rows `2 sqrt(1 + e^4)`: `h = 0.02`: `2.77353`; `0.1`: `2.58482`; `0.173287`: `2.44949`; `0.5`: `2.13104`; `2.001953`: `2.00033`; projective: `2`. Reword A4: "the threshold `ln 2 / 4` is F1's; under F3 a banked read of any finite width leaves a violation". G-TSIR's clause `S_e <= 2 e^2 sqrt(1 + C^2)` is F1 only; say so. Line A-CROSS stays an F1 line and should be named as such.

## 4. FIX

**F1. Section 5 arithmetic.** `2/e^2 = 2 e^0.04 = 2.08162` (draft `2.08168`). `C > 0.2886` (draft `0.2890`). `C > 0.7360` (draft `0.7359`). `h = (1/2) ln(2.40536/2) = 0.0923` (draft `0.0925`). `Delta(t' = 1) = -+1.2401e-3` (draft `1.2402`). The thresholds "`C > 0.289` if the block holds `(1, C)`, `C > 0.736` if `(C, C)`" need a third case: the block can hold as little as `(C, 0)`, `S_plane = 2 C`, no violation at any `C < 1` (A4 (a) verdict). All other rows recomputed and right: the four amplitude matrices and determinants (formulas confirmed against the walk at `a = 0.8`), `0.66816`, `2.40536`, `0.035448`, `0.070897`, `W(2, 3, 4)`, the `2 sqrt 2 e^2` ladder, `2.77242`, `2.44281`, `0.7014`, `0.0099006635`, `0.0208827`, `0.106851`, `2.231e-3`, `w_1 = 0.170011`.

**F2. Pair counts.** At `t = 32` there are 33 cells. Unordered pairs at separation `d`: `33 - d/2`, so 32 at `d = 2` and 17 at `d = 32`. Ordered: 64 and 34. The draft's "63" and "33" match neither, and its formula `t - d/2 + 1` gives 32 and 17. Say which is announced (ordered, since walker 1 is A's).

**F3. Gate count.** Section 8 has 26 rows; section 13 says 25.

**F4. Plants and their named gates.**
- Plant 10 (coin after shift): only G-CLOSED's entries convict it. The planted propagators are `C A_x C`. The cone is unchanged, so G-CONE cannot convict. `J C = -C J`, so the mirror relation still holds and G-MIRROR cannot convict. `K` becomes `C K C`, so every `C_xy`, `p_xy`, `S` is unchanged (checked: differences `7e-16`, `3e-16` at `a = 0.8`, `t = 5`). Name G-CLOSED (entries) alone.
- Plant 17 in B2: G-B2 cannot convict a read at the wrong frame, because no signal crosses at any frame. Add a gate: "walker 2's reduced distribution at frame `t'` equals the single walk's density from the maximally mixed spin at frame `t'`, to `3e-13`" and name it.
- Plant 03: once B4 is applied, name the occupied-cell count clause.
- Plant 09: convicted (checked at `a = 0.8`, `t = 5`: mirror pair `p` `0.00768` against `0.00688`, `C` `0.788` against `0.880`; same-cell pair `C = 1` against `0.882`). The row's "third figure" is the second.

**F5. PC-1's lower edge sits on the expected value.** Off-point `W(t)` for `t` from 20 to 60: `a = 0.7`: `0.411` to `0.417`; `0.8`: `0.369` to `0.375`; `0.85`: `0.342` to `0.349`; `0.95`: `0.233` to `0.239`. `W` converges and wobbles by about `0.005`. Interpolating to `a = 0.9` gives about `0.29` to `0.30`, on the window's lower edge `0.30`. BULK-MID or BULK-LOW would be decided by the wobble. Either move the lower edge to `0.25` or stake the window as it is and say the reviewer's interpolation puts the value at the edge. The draft's reason for `0.30` ("the `t = 3` value less `0.0078`") is not a derivation.

**F6. PC-3.** The window `[0.0204, 0.1733]` is decided by PC-2 and A4: label it a check. The branch CROSS-LOW is a real bet and would miss at every off-point tried: the best pair with `d >= 8` has `S_plane` `2.78` to `2.82` (`h` at crossing `0.164` to `0.172`), above `2.44281`. That reads CROSS-MID.

**F7. PC-4.** A real bet, and SEP-HOLD holds in 1 of 10 off-point rows. `E(32)/E(2)` at `(a, t, n0)`: `(0.85, 24)`: 0, 0; `(0.85, 40)`: 0, 0.17; `(0.95, 24)`: 0, 0; `(0.95, 40)`: 0.61, 0.11; `(0.8, 40)`: 0, 0.23. The two read axes disagree at the same pair set. The "33 draws from the same distribution" argument fails because the best `S_plane` falls with `d/t`: about `2.82` at `d = 2`, `2.0` to `2.5` at `d = 0.8 t`, below 2 near the cone edge. The violation at the banked strength reached `d = 1.2 t` to `1.5 t` in every row. PC-2 (VIOL-FAR) would hit at every off-point.

**F8. Section 11's "`S_tern` never exceeds 2 (`p_xy <= 1/2`)".** False at the control row `t = 0` (`p = 1`, `S_tern = 2 sqrt 2`). For `t >= 1` the largest `p_xy` found was `0.5` at `t = 1` and at most `0.21` after. Write "for `t >= 1`".

**F9. Wording that claims more than the arm can show.**
- Section 1: "Arm A: the CHSH value `S` of the walk's own states under the walk's own reads". Replace: "of a singlet placed by hand at one cell, after the walk has carried the two walkers apart, under the engine's reads". Add to section 11: "That the walk produces the correlation. The source puts it in; `U x U` cannot add to it. Arm A reads how much the click at two cells and the banked read leave."
- Section 1: "The world is strongly non-local in this sense: Bell tests reach the quantum bound `2 sqrt 2`" and "The world has never shown this." Two sentences about the world and laboratory Bell tests in a stake whose scope excludes both. Experiments also do not reach the bound. Replace: "Sense 1 is what a CHSH value above 2 names; sense 2 is signalling. The stake asks which the walk has."
- Section 7, "What each branch opens": "SIG-ALL: the drive's reach is a signal at the closed-form size". Replace: "a read changes far statistics in the driven walk N of DRIFT-1; the other candidates of DRIFT-2 (`K_R`, the local generators, the whole hops) are not read here." "SLAB-EXACT: the slab signals at its front": add "inside the slab's own hard cone of two cells per frame; nothing crosses that cone".
- Line C-SIG's "outside the cone" should say "outside the undriven walk's cone" each time.

**F10. Protocol B's statistic.** `Delta` is a pair `[|r|^2, |l|^2]` per cell. Section 5's `-1.2402e-3` treats it as the cell total. Define once (B3).

## 5. NOTE

- N1. G-TSIR's attaining row: same-cell pairs have `C = 1` at every `t` with `det != 0`, odd `t` included. "At even `t`" is not needed.
- N2. G-SLAB's bar column gives three different bars. Keep `1e-12` at 31 beats.
- N3. Item 13's "assumes the semigroup": for reads on one axis `E(e_1; n) E(e_2; n) = E(e_1 e_2; n)` is an identity of the formula, so the `2 + 1/512` row is exact, not an assumption.
- N4. A11 and line D-PAT: three copies of one bit is redundancy, not GHZ content (GHZ names a quantum state whose correlations no local model gives). Call it "copy content". PAT-THIRD cannot fire under the D2 carrier, so the line is a gate.
- N5. The best pairs at `d >= 8` have `p_xy` of `3e-5` to `3e-4`. Print the best pair's `p` beside every maximum, and a second table restricted to `p >= 1e-3`.
- N6. A spin-and-position test on one walker (one party reads chirality, the other position) is a contextuality test on one object, not two places. Worth one sentence in section 11 so it is not proposed later as A(i).

## 6. Predictions: check or bet, and what the off-point runs say

| | kind | off-point outcome |
|---|---|---|
| PC-1 | bet | on the window's lower edge (F5) |
| PC-2 | bet | hits in all 10 rows |
| PC-3 window | check (PC-2 plus A4) | holds |
| PC-3 branch CROSS-LOW | bet | misses in all 10 rows; CROSS-MID |
| PC-4 | bet | misses in 9 of 10 rows |
| PC-5 | bet, arithmetic wrong | misses low as written (B3) |
| PC-6 (a) | bet at the packet patterns; its arithmetic is wrong | misses at zero transverse momentum under either reading (B1) |
| PC-6 (b) | bet | `3.90` at zero transverse momentum, inside |
| PC-7 zero row | decided by the integer trace | SLAB-OTHER at `g_B = 16`; exact at `g_B = 17` (B2) |
| PC-7 packet row | bet | not run |
| PC-8 | check | by construction |

## 7. The 14 undecided items: recommended rulings

1. Place: a cell of the position walk. Say in the title line that this is not the held record's "place". No port to `walk3.rs` in BELL-1.
2. Single excitation: keep A(i) as the null arm with the stronger A5. The reference-mode arm is a two-walker-per-party arm and belongs to BELL-2.
3. Post-selection: `S_cond` is the headline, with the one-line argument that setting-independent clicks keep a local model local. Print `p_xy` and `S_tern` on every row. No efficiency form.
4. Read carrier: state it as this stake's convention. Keep the two banked axes. Add family F3 (B6).
5. Source: the singlet at one cell only. It is the one state with `A eps A^T = det(A) eps`. Other Bell states are a printed table, not staked.
6. Protocol B's spin: keep `(1, 0)` and the origin read for B-IN; add the spread-first read for B-OUT (B4); print the `(1, i)/sqrt 2` row unstaked.
7. D2 carrier: keep as a check, rename (N4), make D-PAT a gate.
8. Slab geometry: `g_A = 16`, `g_B = 17`, no ceiling (B2).
9. Line reduction: accept; arm C inherits DRIFT-2's G-RED. The zero transverse row is closed form only.
10. `p_min = 1e-6`: keep, with the best pair's `p` printed and the `p >= 1e-3` table (N5).
11. Mermin on three walkers: not in BELL-1.
12. Leggett-Garg on the 60: not in BELL-1; its own stake.
13. Reads per party: one read per party; the semigroup is an identity (N3).
14. Frames: staked reads use `t <= 32`; `64` is G-NORM's only. Say so.

## 8. Points touched (for disclosure)

- Position walk: coins `a` in `{0.7, 1/sqrt 2, 0.8, 0.85, 0.95}`; frames `t` in `{1, 2, 3, 4, 5, 6, 11, 12, 13, 20, 24, 40, 41, 60}`. Never `a = 0.9`. The frames 2, 3, 4 at `a = 0.8` confirm the closed-form matrices as formulas.
- Read strengths: `h` in `{0.03, 0.07, 0.3, 1.5}` for F3; `h = 0.02` as the constant `(1 - e)/2` and as the violation threshold on the off-coin tables.
- Read axes: `chi_axis` and the diagonal, on off-coin walks.
- At `a = 0.9`, formula evaluation only, no walk: `p_1(+1) = 0.68474255`, `Delta(t' = 1)`, `2 e^0.04`, the two `C` thresholds, `arctan(a/b)`, the Konno limit `0.3852`, the A7 correction factors at `beta_t = 0.15`.
- Drive: 256-cell ring, `lambda = 0.04`, `t_b = 2`, zero transverse momentum.
- Slab: an integer trace of one site at the staked geometry (`W = 120`, `g_A = 16`), three in-beat orders. This is on the staked point; it is the content of A8.
- The interpolation of `W` to `a = 0.9` in F5 is an estimate of a blind number. The author has now seen it.

## 9. Not checked

- Arm C at non-zero transverse momentum (the three packet patterns), the `drift2` line walker itself, and the slab wall rule in code. The slab trace follows DRIFT2_STAKE's text.
- The ring's aliasing term in G-TAIL and the handling of the edge mode `k = pi`.
- That FRAME-SIXTEEN-1's table is the 16 even-parity words; the IPF; the 12 three-place patterns' sign vectors.
- The Lean proofs (names found, not built).
- G-OPT's search, G-JOINT at `t = 16`, the rounding models beyond the cases named above.
- Nothing was run in Rust; no cargo.

## 10. The three most important fixes

1. B1: add the `-` sector's tail to A7, G-TAIL, section 5 and PC-6.
2. B3 with B4: the real spinor in PC-5 (limit `0.3852`), a defined norm, and a read on a spread walker so that "zero outside the cone" tests something.
3. B6 with F9: add the fixed-axis free-setting family (`2 sqrt(1 + e^4)`), and say in section 1 and section 11 that the singlet is put in by hand.

## 11. What a run of this stake could and could not show

A run can show four things about this walk. First, that an entangled pair placed at one cell is still found entangled when each walker is caught at a chosen cell many cells apart, with a CHSH value near `2.8` at the best pairs, falling as the two cells near the cone's edge, and that the banked read lowers it by a known factor that depends on how the settings sit against the read axis. Second, that no read on one walker changes any statistic of the other, at any distance or time. Third, that a read on a single undriven walker changes statistics only inside the one-cell-per-frame cone, exactly, and by how much inside. Fourth, that under the DRIFT-1 drive the same read changes statistics outside that cone at once, by a closed-form amount that falls as the cube of the distance, and that the doubled-hop slab passes the change at its own faster but still hard front. It cannot show that the walk makes non-local correlation: the correlation is the source's, and the walk can only keep or lose it. It cannot show anything about one walker shared between two cells, because the engine has no read that mixes a walker with no walker, so that arm is local by construction. It says nothing about the 60 two-place patterns, which are two times of one mode. And it is a model computation: it says nothing about a laboratory Bell test or about whether the drive's reach is something a physical system does.
