# DRIFT-2 results: the gates and the one arm they let through

Stake `DRIFT2_STAKE.md` (frozen at 422e7575). Amendment `DRIFT2_AMEND1.md` (frozen at 9a986236). Instrument on `omega/drift2-run`, ending at f3adb943; every gate and plant run is at the staked sizes. Tables are in `drift2/`. Open questions are in `DRIFT2_RULINGS_DRAFT.md`, Q1 to Q26.

**Outcome.** Of the six gate sets, five have at least one red gate, so their arms are **B0: NOT READ**. The sixth, the symmetry set of amendment section 10, is green, and its lines are read below. Q23 asks whether section 10 may be read while section 3's echo gates are red.

Every red gate is red on code that is otherwise correct. Each one sits where the gate, as written, cannot pass, and each is a question for the lead, not a fix. Where a gate set is red, the numbers in the tables are labelled DIAGNOSTIC and are not reads.

## Gate sets

| set | gates green | red | plants |
|---|---|---|---|
| modes (lattices 32 and 16) | 13 of 14 | G-GP (Q1): closed form against the sum is `4.0e-12` at `|k| > 3.13` for rect and fej, bar `1e-13` | 1–4, 15, 17–19, 40, 41 convicted |
| ramp | G-HAND, G-WEYL, G-SHAPE, G-T1, G-ORB | G-RAMP1 (Q2), G-CONT (Q3), G-TEXT (Q4), G-RES (Q6) | 21–28 convicted; 28 only by an unstaked clause (Q5) |
| line | 12 of 13 | G-CONE (Q8): the K_R weight at `3 R_a` is `1.8e-17` to `1.2e-32`, bar `> 1e-12` | 5–14, 16, 20, 37, 39, 42, 43 convicted |
| slab | 7 of 8 | G-COMB (Q10): one pair at `0.36`, bar `1 ± 1e-6` | 29–36, 38 convicted |
| amend | 6 green at staked size | G-ECHO-CONTROL (Q18); G-M0 not finished in 9 h (Q22); G-CORE-CLOSED, G-REV-BAND (Q19) and G-ECHO-KICK (Q20) not reached | 44–62, 64–69 convicted; 63 undecided |
| sym | 6 of 6 | none | 64–69 convicted |

## Staked lines (exactly one branch each)

**Stake, mode arm.** All B0, because G-GP is red. The same branch holds for:
- X: diagnostic X-NONE.
- Q: diagnostic Q-WHOLE.
- CUT: diagnostic CUT-SAME.
- N: diagnostic N-AS-DERIVED.
- L: diagnostic L-KEEPS, with `max |c1^G - c1^N| = 0.0109` against a bar of 0.03.
- SUP: diagnostic B0 even if G-GP were green, because the whole-hop sup sits above the range by `1e-11` relative (Q25).
- P9 (a number, not a branch): 0.092932 at lattice 32 in `[0.088, 0.096]`; 0.088289 at lattice 16 in `[0.083, 0.092]`. Diagnostic.

**Stake, line arm.** All B0, because G-CONE is red: F, O, WH, T, SC, W, R, RT, M and E.

**Stake, slab arm.** All B0, because G-COMB is red: S-FRONT, SM, WR and WALL. The diagnostic reads were S-EXACT, SM-OFF and WR-OUTSIDE. WALL: the family-(i) search found no clean member, and the (ii)+(iii) search was not run (12.5 h, Q14).

**Stake, ramp arm.** All B0, because four ramp gates are red: COLLAPSE, SHAPE, SPEED, HAND and **BENCH**. Diagnostic values:
- COLLAPSE-NO. The LIN and SIN2 zeros are off by up to 2×, and the ERF tail is dominated by the second order.
- SHAPE-OTHER.
- SPEED-WEYL. Pearson with `1 − |v|^2` is `+0.020` (Spearman `+0.035`). Against the dressing overlap it is `0.99984`.
- HAND-SAME.
- **BENCH: diagnostic BENCH-DIFFERS.** 2770 differences above `bar_B` inside `x ∈ [0.2, 2.5]`.
- **P14: diagnostic NOT MET.**
  - (i) false: at `|eps| = 0.1` the walk and the textbook already differ beyond `bar_B`.
  - (ii) false: the ratio of the first LIN minimum, walk over textbook, runs from 0.27 to 8.8 across the patterns, against the window `[2, 5.5]`. Examples: 4.7 at `v_a = 0.8` and 0.27 at `v_a = 0.2`, both at `eps = −0.1` and `kappa = 0.02`.
  - (iii) true.
- None of the BENCH or P14 values is a read. The bench section uses only the figures already in the stake.

**Amendment, echo, frozen region, entry.** All B0, because G-ECHO-CONTROL is red and G-M0 did not finish: FALL (PE1), ENTER (PE2), KICK (PE3), FROZEN-MIRROR, FROZEN-DWELL, FROZEN-CORE and R-OPP.

**Amendment, section 10.** The gates are green; the reads stand subject to Q23.

| line | branch | deciding numbers |
|---|---|---|
| SYM-CHECK | CHECK-AS-A | PC_adj `D_comm` 0; TP and TC_adj `D_anti` 0; T, P, C_adj and TPC_adj at 2.0 = 2 max abs Δ3 |
| SYM-A | SYM-24 | 24 of 48 signed permutations at `1e-13` (worst 8.9e-16): G12 plus the 12 named mirrors; inversion misses by 2.0 |
| SYM-C | C-SPLIT | `D_unit(C_s)` 2.0 (above 1e-13); `D_spec24(C_s)` 5.6e-16; max abs(`C_s(U) − U(−k)`) 2.0, at least 2 max abs Δ3 = 2.0 |
| SYM-RV | RV-FIXED-V (against the prediction) | the frame statement holds to 5.0e-16; no V gives U^−1; 12 mirror-with-re-cut members of Vset carry `C_s(U)` to `T(U)` (the re-cut is S8's `F_0` conjugation, Q26) |
| T-CHECK | T-CHECK-MET | 1728 pattern-place reads, largest 2.2e-16; the lattice-wide part is not read (Q24) |

Section 10.5's table:
- 84 of 108 patterns have `omega(−k) ≠ omega(k)`.
- 48 of 300 pairs have Δ3 = 0.
- The reversed beat's band price equals the forward one to 8.9e-16.
- The root table's retrace fraction is 0.42 to 0.43 per axis.

## Not read, and why

Every staked line outside section 10 is B0 because of the red gates above, which are questions Q1 to Q4, Q6, Q8, Q10, Q18 and Q22. Section 10 waits on Q23.

Not run:
- the slab family (ii)+(iii) search (12.5 h);
- the staked line fronts (6.5 h);
- the 243 wall runs;
- the G-M0 long run.
