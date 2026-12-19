<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-06T23:30:41.272Z /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/price_review/PRICE_FORM1_REVIEW.md -->
# PRICE-FORM-1 stake: adversarial review (2026-12-06)

**Verdict: NOT READY TO FREEZE. 4 blockers, 10 fixables.** The arithmetic is right throughout: the identity, every count-table entry and window, the cut counts and the coefficient sums. The test design has two structural problems. First, S-PAIR is an exact identity of the evaluator, so it tests the instrument and not the physics. Second, S-ADD is false in exact arithmetic, so its SURVIVES branch only says the pair terms are smaller than a bar that is set wide. With both fixes, what is left is a measurement of 34 pair terms and a null (E1) that the lead's level-1 view has probably already decided.

## Checks that PASS

- **Item 1, the identity.** `X = -[(2pi)^-3 PV + c0]`, `c0 = (2/3)/(16pi^2)` (the code's `c0_p() = 1/(24pi^2)`, the same to 0.0), gives `16pi^2 X + 2/3 = -2 PV/pi`, so `A = -2PV/(pi ln 3)`. Numerically, `A(X(PV)) - A(PV)` is at most `4.4e-16` on the four banked PVs, and A is `3.549110, 3.283041, 3.252020, 3.219332`. It matches BEAT-SURVEY-2's `PV_r = -(pi/2) K ln f` with `K = A`. PASS.
- **Item 1, the count table.** Every entry reproduces (`check.py`). a1/b1/c1 are at `+21.1, +23.5, +26.1` windows. a2 at `+302.2, +866.8, +4242.5`. a3 at `-61.2, -80.5, -166.4`. a4 at `-25.8, -56.8, -98.8`. b2 at `+295.9, +653.2, +1603.7`. The family `2^n/d^2` with `d in {f, m, 3m}` gives `256/81` at `-10.2` (d6), `32/9` at `+23.5` (d7), `256/81` at `-5.1` (d9). The family `2C_F^2` gives 32/9 everywhere. P is `0.0073` windows from 32/9 at level 4 and `0.510` at level 2. The level-2 and level-3 A values in the disclosure table are right, and so is the d9 brief correction.
- **Item 2, the counts.** 99 cuts with `m <= 9`, by m `1, 7, 21, 35, 35`, by k `1, 11, 34, 40, 13`. The 11 single-step masks match the list. The restrictions `c|_R` are well defined: no grid point lies on a P boundary, and every restriction of a cut with `m <= 9` is itself an offset-0 census world with `m <= 9`. d6 and d7 are single-step on step 2, and `T(d9) = {0,2,4}`. The two d9 formulas are right.
- **Item 2, inclusion–exclusion.** Möbius inversion with `g_R = 0` for `|R| >= 3` gives pair coefficient 1, single coefficient `1 - (k-1) = -(k-2)` and empty-set coefficient `1 - k + C(k,2) = C(k-1,2)`. The formula is right.
- **Item 3, the coefficient sums.** `sum|c|` is `2k` for S-ADD (4, 6, 8) and 8, 18 for S-PAIR. The bars `1.76e-4, 2.64e-4, 3.52e-4` / `3.52e-4, 7.92e-4` and the 5b values are right. `e = 4.3649e-5`, and the fine window `8.8e-5` and `0.109 = 5 x 2.18e-2` are the census's own. Plant 1's `|X(d6) - X(P)| = 1.8511e-3` is right.
- **Item 4, G-IE's internal plant.** A three-step term on `{0,2,4}` gives a residual exactly on the cuts with `T ⊇ {0,2,4}`. **Plant 6** turns G-SET red, because counting by grid points gives the by-k counts `1, 7, 21, 35, 35`.
- **Item 5, blindness to level 2.** PASS, with the reservation on level 1 in B4 and F9.

## Blockers

**B1. S-PAIR is an exact identity of the evaluator, not a test of physics.** I read the integrand on `origin/main`:
- `lorentz3.rs` `loop_impl_w`: `-phi_out M phi_in + sum_a sp_out[bo][a] M sp_in[bi][a]` over block pairs.
- `contact_w`: `U(p)(N/2 - a2/2)` with `a2 = sum alpha^2`, plus same-axis pairs inside one block.
- `lorentz3c_formula.rs` `derivative`: 5-point stencils with steps `hz, hp` taken from U and the photon band only.

Each piece depends on the cut in a fixed way:
- The scalar vertices sit at block edges, which are P boundaries, so they are the same in every cut.
- `M` comes from `band_l(U)`, which is the same in every cut.
- `sp[b][a]` is linear in the per-step sums `D_s = sum over the pieces of step s`, framed by products of whole steps.
- The cut enters `a2` additively over steps.
- A contact cross pair inside a block factorises into a step-s factor times a step-t factor.

So at every loop momentum, every term of the integrand depends on the cut of at most two P-steps. The point set depends only on `s(k)`. G-F same gives agreement to 1e-13, so the points are the same. The step sizes are the same. Every later operation (stencil, Re/Im, division by J, the point sum, the affine map to X) is linear. The S-PAIR residual is therefore zero up to roundoff at every level, not merely to within the level error. The (e) sketch is correct, and it is in fact a theorem of the instrument.

**Fix:**
- Remove S-PAIR from the rules and R2 from the predictions.
- Add a gate **G-PAIR**. It has two parts:
  - Pointwise: at 1000 random loop momenta, `g_j` of each of the 53 cuts with `k = 3, 4` satisfies the S-PAIR identity to `1e-12` relative to the largest term.
  - Integrated: the level-2 S-PAIR residual is below `1e-10` in X on all 53 cuts. This bar sits far below the axis spreads and far above double roundoff on sums of 1.14e7 points.
- A red G-PAIR is B0, an instrument fault. It is not a finding about physics.
- Plant 5 then runs through G-PAIR.
- "What is not claimed" should say that S-PAIR is an identity of the evaluator's one-loop form. The 99 offset-0 prices are fixed by 46 numbers: P, 11 single-step shifts and 34 pair terms.
- Recount the overall branches with E1 and S-ADD only.
- The NONE-HOLDS text ("the price of each cut is its own number") cannot be true while G-PAIR is green. Rewrite it.

**B2. S-ADD is false in exact arithmetic, so SURVIVES only bounds the pair terms, and its bar is wide.** The spatial loop term pairs vertices on the same axis `a` across every pair of frames `(bo, bi)`. Each P-step takes each axis once over the three frames, because the frames are `F(2,0,1), F(1,2,0), F(0,1,2)`. So every pair of steps `{s,t}` shares an axis in some frame pair. The contact also pairs steps 0 and 4, and steps 1 and 3, inside every block. The pair terms `g_st = X(c|st) - X(c|s) - X(c|t) + X(P)` are integrals of non-zero cross integrands. Nothing makes them vanish.

The size estimate behind R3 (`1e-5`) is not grounded. G-V's vertex difference is 0.10 to 0.15 at generic q. That allows quadratic terms of 0.5 to 1 % of X, about `1e-4`, which is the size of the bar.

Under B1, the S-ADD residual at k = 2 is exactly `g_st`. At k = 3 and 4 it is a sum of those g's. So the 87 "predictions" are 34 independent numbers, and the k = 3, 4 verdicts are redundant and looser.

**Fix:** restate S-ADD as a measurement.
- Report all 34 `g_st`. Give each with its ratio to the larger of the two single-step shifts, `|X(c|s) - X(P)|`.
- Decide on the 34 k = 2 residuals only.
- Branches:
  - **PAIRS-NULL**: every `|g| <= b_c`, the correlated bar of B3.
  - **PAIRS-SMALL**: every `|g| <= b = 1.76e-4`, and some `|g| > b_c`.
  - **PAIRS-PRESENT**: some `|g| > 5b`.
  - **OPEN** otherwise.
- Replace R3 with a prediction of PAIRS-PRESENT or PAIRS-SMALL. This review predicts not PAIRS-NULL.
- State that PAIRS-SMALL means "the pair terms are under `1.76e-4`", not "the steps act alone".

**B3. The bar contradicts its own error model.** The stake says that "the bar does not count on" the common level error cancelling. That is the uncorrelated model. Yet it gives SURVIVES at `<= b` on level-2 data. Under the uncorrelated model, a level-2 residual of b is consistent with a true residual near 2b. The census never decides "conserved" at level 2. It uses `8.8e-5` only at level 3, and at level 2 it decides only "not conserved" (above `0.109`). So "the census's tolerances, no new one" is not what the stake does.

The data favour the correlated model. The four banked level-2-to-3 changes differ by at most **`3.805e-6`**, against `e = 4.365e-5`.

**Fix (choose one, and say so):**
- (a) Keep the uncorrelated `b` as the FAILS ceiling only (`5b`). Make SURVIVES, or B2's PAIRS-NULL, require `<= b_c = 3.805e-6 x sum|c|` (k = 2: `1.52e-5`). State that `b_c` extrapolates from four cuts, three of them single-step on step 2, to cuts with quarter-weight pieces. Add an OPEN worlds list for level 3.
- (b) Keep `b`, and make SURVIVES require level 3 on the k = 2 cuts and their inputs, as the census does.

Option (a) costs no new run.

**B4. E1 is probably already decided by values the lead has seen, and R1 is not blind in spirit.** The disclosed level-1 range includes offset-0 cuts at up to `X = 0.0201`. P is `0.02047` and d6 is `0.01862`, so some cut with `m >= 6` pays about 1.5e-3 more than the m = 6 cut d6. If that cut has m = 6, or if any m class holds both ends of the range, then the E1 spread is at least 3 times its fail bar `4.4e-4` at level 1. R1's reasoning ("a point at .25 splits a half step") points at exactly that cut.

The same level-1 values give S-ADD at d9 (`0x01` and `0x40` are level-1 worlds). The stake rightly asks the lead to state this. The decision rule for that statement is missing.

**Fix:** before freezing, the lead states three things:
1. The level-1 error they use. The level 1 to 2 change on P, or on the four banked cuts, read from the census's level-1 output for those four only.
2. For each of E1 and the S-ADD pair terms: decided at level 1 if `|r_L1| - (sum|c|) x e_1 > 5b`; otherwise not decided.
3. How a rule decided at freeze counts in the overall branch. Proposed: as FAILS, outside `s` and `o`.

R1 must be marked "written after the level-1 range was disclosed". If E1 is decided, it leaves the test and R1 earns nothing.

## Fixables

**F1. One branch per rule.** "Fewer than five predictions → OPEN" overlaps FAILS and SURVIVES. Fix: FAILS takes precedence (any residual above 5b fails the rule however many predictions there are). SURVIVES requires at least five predictions. Otherwise the rule is OPEN.

**F2. Plants 2 to 4 are underspecified.**
- Say that plant 2 is a predictor fed to the verdict code, applied to S-ADD at k = 2 (and to E1 as a comparator equal to the world itself).
- Say that plants 3 and 4 move the **prediction** for that world, not the census datum. Moving the datum under a truth-leak predictor leaves the residual at 0.
- Name the rule and the k of the moved world, so that b is fixed: S-ADD at k = 4 gives `b = 3.52e-4`. If B2 is applied, use a k = 2 world.
- Plant 1 is reading I used as a predictor. It is not "E1's comparator form", because E1 never compares d6 with P. Relabel it.

**F3. Gates without a plant.**
- G-P: feed the level-3 values as level-2. It must go red: P differs by 4.4e-5.
- G-A: use `c0 = 1/(16pi^2)`. G-A goes red: A shifts by 0.30.
- G-SURV: mark `0x01` as a non-survivor. It must list `0x01` and remove every prediction that uses it. Under B2 that is the pair terms `{0,s}` and d9.
- G-IE / G-PAIR: plant 5. On the synthetic price the residual is `C(k-1,2)·X_synth(P) != 0`.

**F4. G-A's `1e-12` is impossible from printed numbers.** X is printed to `1e-10`, which carries `7.2e-9` in A. Fix: compute both forms in code from the same doubles. Or set the bar to `1e-8`, and `1e-5` against the quoted values as written.

**F5.** "3.85e-6" should read **`3.805e-6`** (`4.3649e-5 - 3.9844e-5`).

**F6. Count readings: one is double-counted, three were missed.**
- a1, b1 and c1, and any cut-independent count, are one reading. It is BEAT-SURVEY-2's I/B class, already failed by Part 1's outcome O. Say so, rather than presenting three failures.
- Missing, and to be tested the same way:
  - (i) **`A = (16/9) sum_frame alpha^2`**. This is zero-parameter, and the cut enters the integrand through exactly this sum (`a2` in `contact_w`). P is 32/9. d6 is `2.66667` (`-49.2` windows), d7 `2.44444` (`-64.3`), d9 `2.0` (`-96.8`). It fails.
  - (ii) **`2^(axis runs per frame)/f^2`**. There are 5 runs in every cut, so it is cut-independent and is reading I. It fails, as a1 does.
  - (iii) **`128/36`**: grid cuts over beat nodes. It is cut-independent and fails, as a1 does.
- Add them to the look-elsewhere table: 23 forms.

**F7. Look-elsewhere: how cheap a window-level rational match is.**
- Free rationals `p/q` with `q <= 12` hit every banked cut within one window: d6 `23/7` (`-0.25`), d7 `13/4` (`-0.62`), d9 `29/9` (`-0.22`).
- Free `2^n/d^2` with `d <= 40` hits d6 at `2^11/25^2` (`-0.96`).
- At P's level-4 resolution (`9.3e-5` in A), the 46 rationals with `q <= 12` in `[3, 4)` cover about 0.9 % of the interval. The 28 with `q <= 9` cover about 0.5 %.

State this so that the P match is weighed correctly. It is notable at about the 1 % level, and it is not evidence of derivation.

**F8. "What follows" overstates.** "If S-ADD holds, the price … is P's plus 11 single-step shifts" holds only to within `b x 2k`. Say so. Under B1, the exact statement is "P plus 11 single-step shifts plus 34 pair terms", which is always true.

**F9.** The full mask `0x7f` (form 15) was priced at level 1 in stage 1C. The lead's lower end, `0.0178`, may be that value. A later stake on form 15 at `0x7f` is then not blind at level 1. Record this beside form 15.

**F10.** The floor "never below `8.8e-5`" never binds: E1 equals it exactly, and every other bar is larger. It does no harm. Say "the floor does not bind" or drop it.

## Item 5: every number the stake uses, and whether it is a level-2 census value for another world

| number | source | level-2 census value for another world? |
|---|---|---|
| P/d6/d7/d9 `X_j` at level 2 and level 3, P at level 4, `PV_0` at level 2 | Part 1, route R | no (these are the four allowed worlds) |
| A at levels 2/3/4 for those four | derived from the above | no |
| `0.0178` to `0.0201` (offset-0 cuts), P `0.02047`, P offsets `0.036` to `0.047` | census stage 1C, **level 1**, seen by the lead | no, but these are census values at level 1 for other worlds (B4, F9) |
| fit lead `0.0178` / `0.661` | Part 1 | no |
| `G_delta` (`0.1056760607, 1.2657299735, 1.8032304736`), `G_A` | RESIDUE1 | no |
| `91.5 %`, `35 %`, the volume of F, 36 nodes, the six points | route R, REGION, NODES | no |
| `0.103` to `0.115` (G-V), `1.6e-15` (K1) | Part 1 | no |
| `e = 4.365e-5`, the changes `4.07, 4.04, 3.98e-5`, `8.8e-5`, `2.18e-2`, `0.109` | Part 1, census stake | no |
| `12/13`, `256/81`, the count rationals | arithmetic | no |

The stake is blind to level 2 as it claims. It is not blind to level 1.

## Item 6: what the test can and cannot show about 32/9

No outcome of this test bears on whether 32/9 is derived. Every residual has coefficients that sum to zero: a constant added to every X cancels, and `X(P)` enters only as an input. E1, S-ADD and S-PAIR therefore hold or fail for any value of P's coefficient. Specifically:
- S-PAIR is an identity of the evaluator (B1).
- S-ADD bounds the pair terms (B2).
- E1 is a null that has probably already failed (B4).
- COUNT-NONE shows that the cut-extensions of count readings fail. It cannot exclude a count that applies only at P. The stake rightly calls such a count non-predictive and leaves it untested.

The P match itself stays as banked:
- Level 4 is `9.3e-5` from 32/9 in A (0.007 windows).
- Route R says the last step (`1.4e-4`) is smaller than the remaining distance to the reading (`1.6e-4`), so the coefficient is not pinned to `1e-5`.
- Simple rationals cover about 1 % of the interval at that resolution (F7).

32/9 at P remains a measured coefficient matched by a closed form. It is not derived, and this stake cannot change that. The stake's own "What is not claimed" nearly says this. It should say it in one sentence near the top. It should also drop the hint that S-ADD holding would turn a closed form for the single-step shifts into one for 32/9.

## Sources read

- The stake draft and `open2/price/{counts,rules,freeze_table,targets,win}.py`.
- On `origin/main`:
  - `conformance/unify/WORLDS_CENSUS1_STAKE.md` and `WORLDS_CENSUS1_RULINGS.md`
  - `BEAT_SURVEY2_STAKE.md` (readings, reason 7, the PV form)
  - `BEAT_SURVEY2_PART1_RESULTS.md`
  - `LORENTZ3C_ROUTE_R.md` (including "The price as counts" and level 4)
  - `STEELMAN.md` floor 4
  - grep extracts of `geometry/RESIDUE1.md`, `RESIDUE2.md`, `REGION.md` and `NODES.md`
  - `engine/crates/holon-unify/src/lorentz3.rs` (`sub_terms`, `loop_impl_w`, `contact_w`, `frame_blocks`, `photon_w_band`, `sigma_total_band`)
  - `engine/crates/holon-unify/examples/lorentz3c_formula.rs` (`sig`, `steps`, `derivative`, `c0_p`)
- No census output file was opened.

## Off-point values used

None of the census's parameters were varied. The only numbers I added are:
- the rational and free-family density checks (F7);
- the zero-parameter forms in F6;
- the print-rounding error (`7.2e-9` in A from 10-decimal X).

All of them were computed in `open2/price_review/check.py` with `python3 -P`, in seconds.
