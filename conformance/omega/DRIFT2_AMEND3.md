# DRIFT-2 amendment 3: the gate repairs forced by the stake's own text, and the record of one instrument fix

2026-12-07. Frozen once it is committed alone, and that commit is its record. Reruns come after it. The other questions in the rulings draft (Q2 to Q26, apart from Q8, Q18 (delta part) and Q20) are not decided here. They go to a later amendment. On 2026-12-07 the lead ruled per-set reading and declined to rule on the rest one by one; `DRIFT2_RULINGS_2026-12-07.md` records the fixed rule by which the session takes them. Where this text says a choice is "the lead's", read it under that record. This text was reviewed twice by fresh adversarial reviewers; the second removed the G-CONT floor (Q3) and the packet part of Q18 from it as not forced.

**Numbering and branch.** "The stake" is `DRIFT2_STAKE.md` as frozen (422e7575). "Amendment 1" is `DRIFT2_AMEND1.md` (9a986236). "Amendment 2" is `DRIFT2_AMEND2.md`, frozen on `omega/drift2` (eb95c2a2, header 6a4270f5). This text comes after amendment 2 and is committed on a branch that already has amendment 2. Nothing here touches what amendment 2 stakes or moves: SHIFT, W0, BENCH-POS, PB1, PB2, TRAIN, `G-SHIFT` (with plant 28's check, now its clause (d)), `G-W0`, `G-TRAIN`, `G-TRAIN-S2T`, plants 70 to 75.

**Scope.** This amendment repairs a gate only if (i) the gate cannot pass on correct code, (ii) the stake's or amendment 1's own text allows only one repair, and (iii) the repair changes only the part that cannot pass. It changes no staked line, branch, prediction, read bar or read window. It does not depend on any question still open for the lead, and it decides none of them.

## 1. Disclosure: what was seen before this was written

- **Gate and plant output on `omega/drift2-run`, up to cc28420f.** This includes:
  - every gate table;
  - the plant tables, with plant 28's lines left out;
  - the diagnostic values in `DRIFT2_RESULTS.md`;
  - the rulings draft (Q1 to Q26);
  - the mode-arm reads after the G-GP fix (X-NONE, Q-WHOLE, CUT-SAME, and P9 inside both windows; SUP B0 as written).

  For each repair below, these values were seen:
  - **G-CONE:** all 12 K_R weights at `3 R_a`, and plants 5 and 16.
  - **G-ECHO-CONTROL:** the delta lines (bit-for-bit and touch weight), and the packets' largest difference, `2.06e-11`. The slab-site weight that (a) of section 3 gates was never printed, so it has not been seen.
  - **G-ECHO-KICK:** the 7 exceedances at dev size, and plants 52, 61 and 62.
- **Not opened:** `bench_reads.txt`, `ramp_reads.txt`, `modes_table32.txt`, `modes_table16.txt`, `modes_sup.txt` and `amend_sym_reads.txt`.
- **Held lines that were seen by accident:**
  - Under a red gate set, the instrument printed a diagnostic BENCH line and a P14 line. The run's first report to the coordinating session quoted both.
  - An agent saw plant 28's verdict line.

  BENCH, BENCH-POS, TRAIN, P14, PB1, PB2 and plant 28's verdict remain held by the lead's order. This text uses none of their values. None of its repairs touches a bar that those lines use.
- **No threshold here was chosen by looking at values.**
  - G-CONE's new bar is the stake's own definition of an attained front.
  - G-ECHO-KICK's added term is amendment 1's stated rounding model.
  - G-ECHO-CONTROL's new clause gates what the clause's own derivation states, and its value has not been seen.

## 2. Instrument fix, recorded (Q1, G-GP)

This is not an amendment, and the stake is unchanged.

**The defect.** `gp_closed` (`engine/crates/holon-closure/src/drift2/modes.rs`) evaluated rect as `1 ∓ cos((R + 1/2) k)/cos(k/2)` and fej as `sin^2((R + 1)(k + pi)/2)/((R + 1) cos^2(k/2))`. Near `k = ±pi` each is a ratio of two small numbers. On clean code that sent 126 of 4096 points over the `1e-13` bar (worst `4.047e-12`, fej_8, `k = +3.139292`).

**The fix (f7e29fee).** The code now evaluates A5's own forms, `1 - D_R(k + pi)` and `1 - F_R(k + pi)`, at the reduced argument. That reduction is exact by Sterbenz's lemma. G-GP is held to its original `1e-13`, with plants 1 and 2.

**After the fix.** The mode gate sets were rerun green at lattices 32 and 16 (db69d5ae), and the mode arm was read (cc28420f).

## 3. Amendment text

`u = 1.1e-16`. `bar(n)` is amendment 1's, from `60 n` sub-steps at `2u` each: `2e-14, 5e-14, 2e-13, 2e-13, 5e-13` at `n = 1, 3, 8, 14, 21`.

### A3-1 (Q8). G-CONE, the K_R weight at the edge of the cone

**Old (stake section 11).** "... at `N = 3` the weight at radius `3 R_a` is above `1e-12`."

**New.** "For K_R, the weight at radius `3 R_a` at `N = 3` is above `0.0`. For WH-A, WH-B, D_m, S2 outside the slab and every O candidate, the clause is unchanged (above `1e-12`)." The clause "beyond `N R_a` exactly `0.0`" is unchanged for every candidate.

**Why this is forced.**
- A1 says the radius bound "is attained".
- The stake defines attainment of the hard front as weight "above `0.0`" (section 2, Fronts). G-FRONT-READ and F-RANGE use that definition.
- The `1e-12` comes from nothing in the stake.
- The cell at `3 R_a` is fed only by the path of extreme taps. In floating point, a product with an exact zero is an exact zero. So the weight there is nonzero exactly when the taps reach that far.
- Any other positive threshold would be a number with no derivation.
- The other candidates pass their clause, so by the scope rule they are not touched.

**Record (not a gate).** On correct code the 12 K_R weights run from `1.20e-32` (K_8, `lambda = 0.0125`) to `1.79e-17` (K_1, `lambda = 0.05`). Divided by the square of the product of the five extreme taps (`sin(pi beta)/(pi (R - beta))`, four at `beta = lambda/2` and one at `beta = lambda`), each gives `0.035156` to `0.035165`. That range is the same across `R = 1, 2, 4, 8` and `lambda = 0.0125, 0.025, 0.05`. The ratio is not derived in the stake and is not gated.

**Plants.** Plant 5 gives `0e0` at all 12 K_R points, so it is convicted. Plant 16 (O2) gives `0e0` at `3`, and its O2 clause is unchanged, so it is convicted.

### A3-2 (Q18, delta part). G-ECHO-CONTROL's touch clause, and the last sentence of G-ECHO-TOUCH (c)

**Old (amendment 1, G-ECHO-CONTROL).** "... `psi_end` equals the free ring walk `W^{2n} psi_0` bit for bit (difference exactly `0.0`, the slab never reached: ...), the touch weight is exactly `0.0`, and, for the delta start only, `F_ctl(n) <= 1 - w_ext(2n)` ..."

**New (G-ECHO-CONTROL).** "For the outside start (section 6) at every `n`, the following hold.
- (a) `psi_end` equals the free ring walk `W^{2n} psi_0` bit for bit.
- (b) The real state's weight on the slab sites `[x0, x1)` is exactly `0.0` at every sub-step.
- (c) For the delta start only, `F_ctl(n) <= 1 - w_ext(2n)`, as before.

The touch weight is not part of this gate. For the packet starts, the object on which (a) and (b) are run is the lead's ruling (Q18, packet part). Until that ruling is made, (a) and (b) are applied to the packet's `psi_0` as written."

**Old (amendment 1, the last sentence of G-ECHO-TOUCH (c)).** "Exactly `0.0` is required only at the deep starts (margin at least twice `6 (n + 1)` half-cells) and in `G-ECHO-CONTROL`."

**New.** "Exactly `0.0` is required only at the deep starts (margin at least twice `6 (n + 1)` half-cells). In `G-ECHO-CONTROL`, the slab-site weight, not the touch weight, is exactly `0.0`."

**Why this is forced.**
- Amendment 1 section 1 defines a component that lies outside the slab as touched at every slab sub-step. G-ECHO-TOUCH (e) gates exactly that: the touch weight of an outside state equals its norm. Amendment 1 section 6 places the control outside the slab (cell 331).
- So the control's touch weight is its norm summed over the slab sub-steps (`90, 240, 420` at `n = 3, 8, 14`), and the clause "exactly `0.0`" contradicts amendment 1's own definition and gate.
- The clause's own derivation states what it checks: "the slab never reached". (b) gates exactly that.
- Deleting the clause would remove a staked check, not repair it.
- The touch sentence is changed to match. This is not an independent choice: the same contradiction appears in both places.

**Hull check (delta).** The start is half-cell 662 and the slab is `[1600, 2880)` on a ring of 4096 half-cells. The `2n`-beat hull is `12 n` half-cells.
- To the right: `662 + 12 n <= 830 < 1600` at `n = 14`.
- To the left, past the seam: `662 + (4096 - 2880) = 1878` half-cells, well clear.
- So on correct code the slab-site weight is an exact `0.0`.

**Plants.**
- Plant 51 (control inside the slab) has slab-site weight above `0.0` at sub-step 0, and its bit-for-bit difference is 8192 lines. Convicted.
- Plant 55 (one-beat slip) differs on 8192 lines. Convicted.

**Not decided here: Q18, packet part.** The packet's full `psi_0` has nonzero weight at the slab, and its largest difference was `2.06e-11`. So (a) and (b) cannot pass for packets on `psi_0`, and more than one repair is defensible:
- run (a) and (b) on the cut `psi_in` of amendment 1 section 1, with `rho + 12 n` printed and kept left of `x0`;
- keep `psi_0` and give the difference a bar in `eps`, in the form G-ECHO-EXACT uses (the run on `psi_0`, the bar plus `eps_cut`);
- confine the control's bit-for-bit clauses to the delta, as (c) already is.

That choice is the lead's. Until it is made, the packet part of G-ECHO-CONTROL is red, and the echo set's branch stays B0.

### A3-3 (Q20). G-ECHO-KICK at the touched starts

**Old (amendment 1).** "At the touched starts: `|F_K - |a_0 + b|^2| <= 2 B + 3 B^2` with `B = d_hat sqrt(p) 2 |sin(theta/2)|`."

**New.** "At the touched starts: `|F_K - |a_0 + b|^2| <= 2 B + 3 B^2 + bar(n)`, with `B` as before."

**Why this is forced.**
- Amendment 1 section 3 says: "Every bar is the stake's rounding model."
- The gate's other three clauses each carry `bar(n)`.
- Amendment 1's other exact-plus-rounding bounds are additive in the same way: G-ECHO-TOUCH (d) is `d_hat^2 + bar(n)`, and G-ECHO-EXACT is `bar(n) + 4 eps_cut`.
- E5b's `2B + 3B^2` is a bound in exact arithmetic, and it goes to `0` where `p` goes to `0`, so the clause as written gives rounding a bar of zero.
- The kicked run adds one sub-step, and amendment 1 already says the bars are unchanged.

**Record (dev size only, grid 4, off the staked points; the gate was not reached at the staked size).** There were 7 exceedances, all at `n = 8`: `2.22e-16`, and `1.82e-14` to `1.98e-14`. Against `bar(8) = 2e-13` the largest is `0.099`. Plants 52, 61 and 62 are convicted by the exact-region clauses, which are unchanged.

## 4. What changes, and what does not

**Changed.** G-CONE (the K_R clause only), G-ECHO-CONTROL (the touch clause, for every outside start), the last sentence of G-ECHO-TOUCH (c), and G-ECHO-KICK's touched clause.

**Unchanged.** Every other gate and plant, and every staked line, branch, prediction, read bar and read window of the stake and of amendments 1 and 2. No read is made by this text.

**Reruns it allows:**
- the line set with G-CONE, with plants 5 and 16;
- G-ECHO-CONTROL at the staked size, delta starts, with the slab-site weight printed per sub-step, and plants 51 and 55;
- G-ECHO-KICK, once G-M0 has run at the staked size (Q22, the lead's).

Neither the echo set nor the ramp set can go green on this text alone. The echo set waits on Q18's packet part and on Q22. The ramp set waits on G-CONT (Q3) and on the other questions open for the lead.
