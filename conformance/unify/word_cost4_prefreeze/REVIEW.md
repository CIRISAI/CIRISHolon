# WORD-COST-4: the one adversarial review before the freeze

Reviewed: `conformance/unify/WORD_COST4_STAKE.md` at `29303e93` (branch `unify/word-cost4`), with
`engine/kernel/wordcost4.mjs`, `engine/kernel/wclib.mjs`, `engine/crates/holon-closure/examples/word_cost4_held.rs`,
`engine/kernel/SPEC_WC.md`, `WORD_COST1..3_STAKE.md`, `WORD_COST_RESULTS.md`, `RENT_CUT1_STAKE.md` and `RENT_CUT1_RESULTS.md`,
`HELD_READS1_STAKE.md` and `HELD_READS1_RUN.txt`, `StraightLine.lean`, and `Forced.lean` (read from `origin/main`).
Nothing was run at the staked point `delta = h = 0.02, a = 0.01`. Every number below was computed off it, and the
point is named each time.

Severity: S1 blocks the freeze. S2 must be fixed in the one pass. S3 is a note.

## Findings

### 1. (S1) The observable is the pump's throughput. `16/3` is the weak-pump limit of how each word is weighted.

**Evidence.**
- SPEC_WC section 2 (lines 89 to 91) says the pump is `f_q <- f_q + a (n_q - f_q)` and the rent is `aft - bef`.
  So in the held state, for every state and exactly, `rent_i = a (1 - rho_i) / (1 - a)`. Check: RENT-CUT-1's
  `0.01 x (1 - 0.113704892949) / 0.99 = 8.95248e-3`, the stake's own `8.9524e-3`. At `delta = h = 0.03`, the
  referee's part rents satisfy it to `1e-13` for all eight parts and every `a` tried (`id` column below).
- Part sizes are equal, so the stake's quantities are identities in the part-mean `rho`:
  - `R4 = (16/3) (1 - rho_all) / (1 - rho_ud)`;
  - `x = (1 - rho_0) / (1 - rho_ud)`.
- Every mode of HALF16 decays (HELD-READS-1 D3: no free mode on the half-offset lattice). So as `a -> 0` every
  `rho -> 0`, and `R4 -> 16/3` and `x -> 1` whatever the walk does.
- The count `16/3` enters through the weighting: each word is one part pumped at `a` (section 2: "the mean makes a
  word's pump `a` in all"). The walk enters only through how much `rho` the pump keeps, and that is a regime effect.
- Off the staked point (referee, `l = 16`, `delta = h = 0.03`):

| `a` | `R4` | `16/3 - R4` | `(16/3 - R4) / a^0.75` | `x` | spread `s` |
|---|---|---|---|---|---|
| 0.001 | 5.3246 | 0.0087 | 1.55 | 0.9884 | 1.19 % |
| 0.003 | 5.3127 | 0.0206 | 1.61 | 0.9736 | 2.71 % |
| 0.006 | 5.2983 | 0.0350 | 1.63 | 0.9567 | 4.48 % |
| 0.012 | 5.2730 | 0.0603 | 1.66 | 0.9286 | 7.47 % |
| 0.024 | 5.2270 | 0.1063 | 1.74 | 0.8813 | 12.66 % |
| 0.048 | 5.1400 | 0.1933 | 1.89 | 0.8011 | 21.95 % |

  The shortfall grows close to `a^(3/4)`. That fits a loss rate `~ k^4` near the origin (the turn `~ 4k^2` per
  axis, from `StraightLine.Phi_eq` on main, and the stake's own loss `~ 10.7 x turn^2`). The shortfall also follows
  `a / delta`: `(delta, a) = (0.015, 0.012)` gives `5.2275` and `(0.03, 0.024)` gives `5.2270`.
- Within the range swept, all three lines change branch:
  - line A goes A1 to A2 near `a = 0.001`;
  - line C goes C1 to C2 between `a / delta = 0.4` (`5.2730`, C1) and `0.8`;
  - line B goes B1 to B2 near `a / delta = 0.75` (B's edge is `5.364 - 2 x 0.065 = 5.234`).
- The record already shows how little the rent sees of the walk's turn. `Forced.Phi_corner` gives turns `8`, `16`
  and `24` at the one-, two- and three-`pi` corners. WORD-COST-1's run A rents differ by only `1.3 %`
  (`8.9165e-3` against `9.0285e-3`).
- Section 7 says so ("every number here is a price at this `a`"), but only as a report. The lines and section 9
  read the result as a property of the walk ("the walk's own number", "one observable ... carries the dark ratio").
  That is the programme's named recurring fault: a constant is a price in a regime.

**Proposed change.**
- In section 3, add: "Held, `RENT_i = a (1 - rho_i) / (1 - a)` exactly (SPEC_WC section 2). So
  `R4 = (16/3) (1 - rho_all) / (1 - rho_ud)` and `x = (1 - rho_0) / (1 - rho_ud)`. `R4 -> 16/3` and `x -> 1` as
  `a -> 0` on HALF16, by the weighting, for any walk with no free mode."
- Promote section 7's regime to a staked **line D, the pump's regime**, read on the same carrier and parts at
  `a in {0.0025, 0.005, 0.01, 0.02}` with `delta = h = 0.02`:
  - D1: `R4` moves by less than the line C bar across the ladder, so lines A to C read the walk at this resolution;
  - D2: otherwise, so lines A to C are prices at `a = 0.01, delta = h = 0.02`, and section 9's sentences are scoped
    to that point.
  - Report the fitted exponent of `16/3 - R4` in `a`, and the same ladder in `a / delta`.
  - Off-point data say D2 fires. State that in section 8.
- Rewrite section 9 so that no outcome is read as "the walk's own number" unless D1 fires.

### 2. (S1) "A word held at a place" is the drafter's choice, and the bold sentence in section 1 is false for run P.

**Evidence.**
- No record defines a word as a uniform mixture over its corner's nearest-corner part. A search of
  `conformance/**/*.md` finds no "part of the zone", "nearest", or "held at a place" in that sense.
- On this carrier the modes do not couple:
  - `WORD_COST_RESULTS.md` "Scope": "no operator in the record mixes momentum corners";
  - HELD-READS-1 D4.
  An equal-weight mixture of 512 independently held modes is a Brillouin-zone average of a per-mode function. It
  has no position content, so "a closed set is at a place, so it holds every mode of its part" does not follow.
- The stake's section 10 admits the width is free and moves the result: "the origin's share falls toward the
  sharp mode's zero". A width that runs from the sharp corner (WORD-COST-1, `R = 4.6192`) to one cell (this stake,
  about `5.26`) is a second setting next to `a`.
- The cut at `4 <= m_j <= 11` is unique only once "nearest corner, equal weight, per-axis distance" is chosen. A
  localised envelope of any width, or parts by nearest `Phi`, are equally record-compatible and give other `R4`.
- Section 1, in bold: "the complete sixteen held at one place is RENT-CUT-1's held state". RENT-CUT-1 reads mask
  `{0}`. Run P reads `{0, 5, 10}`, so its whole carrier is HELD-READS-1's comb `m = 3` (`rho_ss 0.070255828`,
  `HELD_READS1_RUN.txt` line 188). Section 8 itself uses that comb value, not RENT-CUT-1's.
- "The origin's part of the zone turns at every mode but its tip" is wrong on HALF16. There is no tip mode there
  (HELD-READS-1 D3: "The half-offset lattice has none"), so every mode turns.

**Proposed change.**
- Retitle section 1's "The object is the record's" as "The object, as chosen here".
- State the uniform nearest-corner part and its width (one cell) as the stake's construction. Name the width next
  to `a`, `delta` and `h` as the regime.
- Replace the bold sentence with: "The union of the eight parts is RENT-CUT-1's carrier. Under run P's read
  `{0, 5, 10}` its held state is HELD-READS-1's comb `m = 3`."
- Replace "turns at every mode but its tip" with "turns at every mode of HALF16; `Phi = 0` only at `k = 0`, which
  HALF16 does not hold".

### 3. (S2) Off-point numbers already decide the outcome, and the prediction disagrees with a number the drafter saw.

**Evidence.**
- The drafter saw the origin's part at `0.93` of the mean part, at `delta = h = 0.025, a = 0.012`
  (`a / delta = 0.48`). My `delta = h = 0.03, a = 0.012` (`a / delta = 0.4`) gives `r_0 / mean = 0.939` and
  `x = 0.929`. Both match the `a / delta` scaling.
- Extrapolating the scaling to `a / delta = 0.5` (my inference, not a run) gives `x` near `0.92` and `R4` near
  `5.26`, `z` near `-1.6`. That is A2, B1, and C2 by about `0.007`.
- Section 8's line-A range "`x` between `0.93` and `0.99`" is therefore already contradicted by the drafter's own
  disclosed number.
- Forced or unreachable branches beyond the `N4 = 1` the stake names:
  - **A3 cannot fire.** HALF16 has no free mode (D3), and `rent > 0` for every state because `rho < 1`. The stake
    also writes A3's outcome sentence in section 9.
  - **B3 cannot fire** (stated).
  - **The neutron half of B cannot fail.** Line B reduces to the `z` test alone. B1's sentence "one observable ...
    carries the dark ratio and the neutron together" is then a z-test at one `(delta, h, a)` plus a constant.
- How much of `R4` the record already fixes: the numerator `C_16 = 16 x` (whole-carrier mean rent under
  `{0, 5, 10}`). That is HELD-READS-1's comb `m = 3`, `9.39136e-3`, fully on the record. Only `r_ud`, the mean of
  the two-`pi` parts, is new.

**Proposed change.**
- Mark A3 as unreachable on HALF16 (as N4 is marked) and remove its sentence from section 9.
- Say in line B that the neutron half is forced, so B1 versus B2 is the `z` test alone.
- Update section 8 with the disclosed `0.93` and this review's off-point table. Re-predict A2 with `x` near
  `0.92`, B1, and C2 near the edge, and say the prediction comes from off-point scaling.
- State in section 3 that the numerator is the record's comb `m = 3`.

### 4. (S2) The frozen COMPARE is reopened after its result was read.

**Evidence.**
- The COMPARE section is frozen, "fixed before any of them runs, word for word the same in all three", and read
  CMP-SPLIT.
- WORD-COST-4 adds a sixth reading, U4, after three upkeep readings (U1, U3, F3) failed the ratio at `z = -11.46`.
  It then says "with B1 the six readings read CMP-FULL".
- U4 is a fourth try at the same quantity, chosen after the failures were seen, with a tuning knob (finding 1).

**Proposed change.**
- Keep the frozen COMPARE as read (CMP-SPLIT, unchanged).
- Write a new, separately named outcome, COMPARE-4, with its own rule. Disclose in it that U4 is the fourth upkeep
  reading and was drafted after U1, U3 and F3 were read.
- Do not write that the frozen COMPARE "reads CMP-FULL".

### 5. (S2) Line C's bar is not derived, and the hand prediction is mis-rounded onto its edge.

**Evidence.**
- C1's bar is `0.012 x 16/3`, the measured ratio's 1-sigma relative error. It is applied to a question ("is `R4`
  the count `16/3`?") that has nothing to do with the measurement. The instrument error `u` is about `1e-4`.
- The rounding moves the edge. `0.065 / 5.364 = 0.012118`, so the unrounded bar is `0.06463`, not `0.064`.
- Section 8 rounds `R4` to `5.27` before taking the distance, then says "on the edge, `0.063` against `0.064`".
  Unrounded, the hand value is `16 x 9.3914 / (3 x 9.5087) = 5.26754`, and `|R4 - 16/3| = 0.06579`. That exceeds
  both `0.064` and `0.06463`. The hand prediction is C2, not "undecided".
- The bar is not independent of the prediction: both come from the same quoted numbers, and the bar was rounded
  in the direction that sits on the prediction's rounded value.
- Line A's `0.012` bar ("paid alike") has the same fault.

**Proposed change.** Either:
- (a) derive C1 and A1 from the instrument and the regime: C1 when `|R4 - 16/3| <= 2 u` with `u` including the
  regime spread of line D; or
- (b) keep the measured-error bar, call it a tolerance borrowed from WORD-COST-1, write it as `0.0646` (from
  `0.065 / 5.364` unrounded), and correct section 8's table to "C2, by `0.0012` on the hand numbers".

### 6. (S2) Missing gates, and gates that cannot fail.

**Evidence and proposed changes.**
- **Missing G10, the record's comb.** Run P's whole-carrier `rho_ss` (and `rent / rho_ss`) must equal HELD-READS-1's
  comb `m = 3`, `0.070255828` (`13.3674 %`), to print precision (`5e-10`). This ties the staked run's read to the
  record; nothing else does. G3 and G5 are self-consistent under any mask, and G9's referee is hard-coded to
  `Comb { m: 3 }`. Plant: run P with mask `{0}`, which gives `0.1137` and turns G10 red.
- **Missing: the read masks as installed.** Read back META `rmask` for all 4,096 states in runs P and PA and compare
  it with the staked masks (EXACT). Plant: one state of `Z_3` left at `{0}`.
- **G8's "`RENT > 0` for every state" cannot fail.** HALF16 has no free mode. State it as forced, or drop it.
- **G9's bar `1e-9` is not derived.** It was observed at `1.1e-14` and `1.2e-14`. Derive it from the summation (on
  the order of `4096 x 2^-53` times a small factor, about `1e-12`).
- **G3 can fail only through the partition,** which G3's own EXACT clause and G4 already check. Plant (ii)
  (dropping a part but still dividing by 8) is trivially red. That is acceptable, but say so.
- **The beat sector on carrier 0 is not run** (carrier 0 is `b = 0` only). "Each part counts for its two words"
  rests on CORNERS' WCG4 and on `h(t+1) = h` when stationary. State that as the derivation, since no gate on this
  carrier checks it.
- **The axis order between kernel and referee** is held only implicitly by G9. The colour-orbit members differ by
  `1.6e-5` relative at my point, so a swap would be caught. Note it.
- **No A0, B0 or C0 branch** for a red gate. WORD-COST-3 has them. Add them, so that exactly one branch fires per
  line in every case.

### 7. (S2) Where `wordcost4.mjs` does not match the stake's text.

- **Line 59 hard-codes `N: 1`** and computes `Cn` as the same sum as `Cp`. The stake defines `N4 = C_n / C_p`.
  Compute it, even though it is `1`, so the line reads a computed number.
- **Plants run only with `--plants`.** Plants (i) and (vi) run only at the staked point. The stake does not say the
  staked read must include `--plants`. Fix one invocation (`--plants`) for the staked read and say so in the
  stake.
- **Plant (iv)** is staked as "`a = 0.011`". The code uses `PT.a * 1.1`, which matches at the staked point only.
  Plant (viii) is staked as "`h = 0.021`" and coded as `PT.h * 1.05`; same. Write the stake as a factor, or the code
  as the literal.
- **Plant (vii)** was restated after a first run (the disclosure says so), and the new text matches the code. Good.
- **`u_g`** is named "the place's own resolution", but it measures lattice convergence at a fixed partition, and
  at my point it is `1e-4` to `4e-4`. The width of the place (section 10), the systematic that matters, is not in
  `u`. Rename it "the lattice's resolution".
- **The header** says "No code of this campaign exists, and no number below has been computed by machine for it",
  which the "Seen since" paragraph contradicts. Fix the header.
- **The witness cites `Forced.lean`** (`origin_no_turn`, `corner_turns`, `Phi_corner`). That file is not on this
  branch: its commits are not ancestors of `29303e93`, and it exists on `origin/main`. Cite it as `origin/main`'s, or
  rebase.

### 8. (S3) Section 8's arithmetic is right, but what it combines does not match.

- Bullet 1: `8 x 8.9524e-3 - 6.2810e-2 = 8.81e-3` and `0.98` check.
  - It mixes RENT-CUT-1's read at `{0}` with run A's own-place reads (places 5 and 10). From HELD-READS-1 RESULT A,
    the whole-zone mean moves by about `4e-4` relative between those places, which is small.
  - The real gap is the assumption "each turning part's mean is its corner's value". The corner sits at
    `k = pi`, which HALF16 does not hold. A part's mean also averages over modes out to `|k_j - pi| = pi/2`.
- Bullet 4 uses the same assumption for `r_ud`.
- "Good to about `0.04`" is not derived.
- `0.070255828 x 0.133674 = 9.3914e-3` checks (by the identity, `9.39136e-3`). It was measured at the same
  `delta, h, a` and on the same half-offset carrier, unmasked.

**Proposed change.** State the assumption, drop the `0.04`, and use the off-point data (finding 3).

### 9. (S3) Section 9 claims more than the run can show.

- "With C2 it is the walk's own number, below `16/3` by what the origin's tip keeps" is wrong on two counts.
  - By the identity in finding 1, the shortfall is `rho_ud` against `rho_all`. All parts contribute: the
    one-`pi` parts `{1, 2, 4}` and corner 7 differ from the two-`pi` parts under `{0, 5, 10}`.
  - The size of the shortfall is set by the pump (finding 1).
- "That is campaign 139's deliverable" (for B1) is too strong while line D can read D2.

**Proposed change.** "With C2, `R4` is `(16/3) (1 - rho_all) / (1 - rho_ud)` at this `(delta, h, a)`, and line D
gives its regime."

## Off-point values seen

Referee `word_cost4_held`, `l = 16` (and `32` where marked); all off the staked point.

| point `(delta = h, a)` | `R4` (l=16 / l=32) | `x` (l=16 / l=32) | spread `s` | `rho_0` | `rho_ud` |
|---|---|---|---|---|---|
| 0.03, 0.001 | 5.3246 / 5.3245 | 0.9884 / 0.9883 | 1.19 % | 0.0162 | 0.0046 |
| 0.03, 0.003 | 5.3127 / 5.3130 | 0.9736 / 0.9740 | 2.71 % | 0.0396 | 0.0135 |
| 0.03, 0.006 | 5.2983 / 5.2985 | 0.9567 / 0.9570 | 4.48 % | 0.0683 | 0.0261 |
| 0.03, 0.012 | 5.2730 / 5.2731 | 0.9286 / 0.9288 | 7.47 % | 0.1172 | 0.0493 |
| 0.03, 0.024 | 5.2270 / 5.2272 | 0.8813 / 0.8816 | 12.66 % | 0.1973 | 0.0892 |
| 0.03, 0.048 | 5.1400 / 5.1404 | 0.8011 / 0.8018 | 21.95 % | 0.3214 | 0.1528 |
| 0.04, 0.012 | 5.2853 / 5.2854 | 0.9420 / 0.9422 | 6.04 % | 0.0953 | 0.0395 |
| 0.015, 0.012 | 5.2275 / 5.2277 | 0.8818 / 0.8821 | 12.61 % | 0.1916 | 0.0833 |

- The spread within a colour orbit, `{1, 2, 4}` and `{3, 5, 6}`, is `1.3e-6` to `1.3e-4` relative. It grows with `a`.
- The identity `r_c = a (1 - rho_c) / (1 - a)` holds to `<= 3.5e-13` at every point above.
- `u_g = |R(32) - R(16)|` is `1e-4` to `4e-4`.
- At `0.03, 0.012`, `r_0 / mean part = 0.939`.

Driver `wordcost4.mjs --point 0.03 0.03 0.012 --plants`:
- whole carrier at mask `{0}`: `rho_ss 0.09995474`, `rent / rho_ss 0.10936674`, half at beat 27;
- G3 `1.06e-15` (run P) and `5.55e-15` (run PA);
- G4, G5, G6 and G8 PASS;
- G9 `1.20e-14`;
- plants:
  - (ii) caught at `1.17e-1`: the origin's part is `0.117` of the eight parts' sum;
  - (iii) caught, 1,352 states differ;
  - (iv) caught, H3 `1.08e-2`;
  - (v) caught;
  - (vii) caught;
  - (viii) caught, G9 `1.45e-3`;
- G7 off-point, not judged: 28 of 32 differ.

Inferred, not run: by `a / delta` scaling, at `a / delta = 0.5`, `x` is near `0.92` and `R4` near `5.26`.

## Verdict

Do not freeze as drafted.
- The instrument is sound. Gates green and plants caught off the point. The kernel matches the referee to `1e-14`.
- The stake measures something other than what it says. The rent is identically the pump's input
  `a (1 - rho) / (1 - a)`, so `R4` is `16/3` times a ratio of retained fractions. It tends to `16/3` by how the
  words are weighted, as the pump weakens, and its distance from `16/3` scales close to `a^(3/4)` and with
  `a / delta`.
- Lines A, B and C are therefore decided by the pump's strength and by the chosen width of "a place". Off-point
  data already place the staked read near A2, B1 and C2.
- Freeze after one pass that makes these changes:
  - states the identity;
  - makes the regime a staked line (D) and scopes section 9 to it;
  - names the place's construction and width as chosen;
  - corrects the RENT-CUT-1 sentence to the comb `m = 3`;
  - puts U4 in a new COMPARE-4 rather than reopening the frozen COMPARE;
  - derives or relabels the bars, and corrects the rounded C-edge prediction;
  - adds the comb `m = 3` and read-mask gates;
  - aligns the driver (computed `N4`, plants in the staked invocation).
- Without the identity and line D, a B1 result would be scored as a finding about the walk when it is a choice of
  `a` and `delta`.
