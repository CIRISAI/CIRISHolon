# WORD-COST-1, -2 and -3: results, and the COMPARE

Stakes `WORD_COST1_STAKE.md` (c4e9643c), `WORD_COST2_STAKE.md` (a70bc459) and `WORD_COST3_STAKE.md` (522c365f).
All three were frozen and committed alone before any code. The COMPARE section is identical in all three, md5
`28e4c3f1`. Tier: `engine/kernel/SPEC_WC.md`, outcome (a), certified with the lane (`engine/kernel/WC_RESULTS.md`).
Driver: `engine/kernel/wordcost.mjs` on `kernel.wasm` `b442687a…`. Outputs: `word_cost/run.txt`, `run.json`,
`held_values.json` (held_reads.rs at the same schedules) and `lane_stake.txt`. Run 2026-12-07.

## The result

**The upkeep, the walk's own rent, carries the neutron and not the dark ratio. The squared charge read on each
closed set as one group carries the dark ratio and not the neutron. No single observable gives both. The COMPARE
outcome is CMP-SPLIT.**

| reading | `R` (sixteen over proton) | pull against `5.364 +- 0.065` | `N` (neutron over proton) |
|---|---|---|---|
| U1 upkeep, word by word under the shared read | `4.6192` | `-11.46` | `1` |
| Q2 squared charge, each word's own share | `5.5200` | `+2.40` | `0.6800` |
| Q3 squared charge, each closed set read as a group | `5.3333` | `-0.47` | `0.6667` |
| U3 upkeep, each set held as a group | `4.6192` (equal to U1) | `-11.46` | `1` |
| F3 upkeep counted per word | `4.6192` (equal to U3, line C reads C2) | `-11.46` | `1` |

On this carrier the electron and the neutrino cost nothing to hold. Every other word costs about the same: the
fourteen paid words lie within `3.05 %` of one another. So the upkeep ratio is a little under `14/3`, at
`4.6192`. Read as one group, the closed sets hold exact thirds (`F_O = 0.333334` and `0.666667`), and the summed
squared charge is `16/3`, the hand derivation's second route, now read from the walk's own shares.

## WORD-COST-1: upkeep. **Branch B3, free leptons.**

Gates:
- **G1** PASS: tier outcome (a).
- **G2** PASS: `rho_ss 0.1137048929493`, `rent/rho_ss 0.078734306`, H1 to H4 `1.4e-17`, `5.7e-17`, `1.1e-12`,
  `1.4e-17`, half `41`.
- **G3** PASS: per paid state, H2 at most `1.9e-17` and H3 at most `2.0e-13`.
- **G4** PASS: the `b = 0` and `b = 1` rents are equal bit for bit.
- **G5** PASS: states 0 and 1 hold rent `0` and `rho = 1`.
- **G6** PASS: in ninths, `sum Q = 0`, `sum Q^2 = 432/81`; proton `9/9` and `81/81`; neutron `0/9` and `54/81`.
- **G7** PASS.
- **G8** PASS.

Plants, all caught:
- (i) the complement map turns G6 red;
- (ii) WP4 turns G4 red;
- (iii) `a_pred = 0.011` turns G3 red (H3 `7.4e-3`);
- (iv) the mean turns G7 red;
- (v) state 12 left at `{0}` turns G8 red;
- (vi) WP5 turns G5 red (`r_0 = 9.5e-3`).

| corner | words | `r^A`, own place | `r^S`, shared read `{0,5,10}` | `rho_ss^S` |
|---|---|---|---|---|
| 0 | `e`, `nu` | `0` | `0` | `1` |
| 1, 2, 4 | anti-up, anti-down | `8.9165e-3`, `8.9160e-3`, `8.9160e-3` | `9.2675e-3`, `9.2679e-3`, `9.2679e-3` | `0.0825` |
| 3, 5, 6 | `d`, `u` | `9.0105e-3`, `9.0105e-3`, `9.0108e-3` | `9.5087e-3`, `9.5087e-3`, `9.5088e-3` | `0.0586` |
| 7 | `Q = 0`, `Q = +1` | `9.0285e-3` | `9.5547e-3` | `0.0541` |

- **The sets.** `C_p = C_n = 2.85261e-2` and `C_16 = 1.31768e-1`.
- **The ratios.** `R1 = 4.6192` (`4.6470` in run A); `|R1 - 14/3| = 0.0475`; `N1 = 1`.
- **The free words** are exactly states 0 and 1. The 14 paid words spread `3.051 %`.
- **Cross terms**, the shared read's: `X_p = X_n = 1.494e-3` (`5.53 %` of the words alone) and
  `X_16 = 6.151e-3`. All three are positive, as staked: closing a set raises its cost per word.
- **Beside it:** `held_reads.rs` at the same schedules gives the same rents, bit for bit, at every corner. The
  lane gives the same RENT bits in runs A and S.

## WORD-COST-2: each word's own squared charge. **Branch B3, squared charge, not `16/3`.**

Gates:
- **G1** PASS.
- **G2** PASS.
- **G3** PASS: three-point `F(5) = 0.333333525`, `F(10) = 0.666666250`.
- **G4** PASS: every corner and place within `bar_F`; the largest difference is `8.3e-6`.
- **G5** PASS: `|D_c(15)|` runs from `9.0e-2` to `1.96e-1`; the origin's `D` is exactly `0`.
- **G6** PASS.
- **G7** PASS: the group means are `0.333334223` and `0.666666779`.

Plants, all caught:
- (i) read at `p + 1` turns G3 red (`F = 0.3994`);
- (ii) a history held still turns G3 and G5 red (`F(5) = 2.0e6`);
- (iii) two-point as three-point turns G3 red;
- (iv) `Phi` over the first frame turns G4 red;
- (v) the complement map turns G6 red;
- (vi) WP10 turns G4 red.

**The read.**
- The ladder resolved at the first rung, `T = 256, 512, 1024`: `delta_F = 8.27e-6`, so `u_2 = 2.27e-4`.
- The measured own shares at the word places are `1/2, 1, 1/2` for `|n| = 1` and `1/2, 1/4, 1/4` for `|n| = 2`,
  each to `8e-6`.
- `S_16 = 23/4` (`19/4` without the origin).
- `S_p` by placement of the `d` is `7/8, 7/8, 11/8`, mean `25/24`. `S_n` is `3/8, 7/8, 7/8`, mean `17/24`.
- `R2 = 138/25 = 5.5200`. By placement it is `6.5714, 6.5714, 4.1818`; the mean of the three ratios is
  `5.7749`; without the origin it is `4.5600`.
- `N2 = 0.6800`.

**Reported, deciding nothing: the beat sector in motion.** `T (P_(2c+1) - P_(2c)) / D_c(15)` reads `-1.0000` at
every turning corner at places 10 and 15. At place 0 it reads between `-0.9963` and `-1.0021`. So the `b = 1`
state's share is offset by one whole unit, with the sign that makes `Q = b - F`. The sign map's `b` is the walk's.

## WORD-COST-3: closed sets read as one group. **Line A: A1. Line B: B3. Line C: C2.**

Gates, all PASS:
- **G1** to **G3** as above.
- **G4**: the orbits are `{0}`, `{1,2,4}`, `{3,5,6}`, `{7}`; `sigma^3 = 1`; `g_s(sigma k) = g_(s-5)(k)` on the
  carried table.
- **G5**: `F_O2(5) = 0.333334223` and `F_O1(10) = 0.666666779`, `delta_O = 8.9e-7`.
- **G6**: the group read equals the summed response to `4.8e-14` relative.
- **G7**.
- **G8**: `F_7(0) = 0`, and the origin's `D` is `0`.
- **G9**.
- **G10**: the proton's and the neutron's start frames are `0, 1, 2`, each once; `Fr(16) = 16`.
- **G11 (i)**: the origin's rent is `0`, its `rho` `1`.
- **G11 (ii)**, reported: on AXIS32 the rent rises with `m` on every axis under both schedules. Under
  `{0,5,10}`, `r(m)/r(1)` is `1, 13.29, 41.27, 65.56`, with `r(1) = 9.92e-5`; the turn per beat is `3.06e-3`,
  `1.19e-2`, `2.58e-2`, `4.34e-2` rad.

Plants, all caught:
- (i) one member alone turns G5 red (`F = 0.250005`);
- (ii) the swap turns G4 red;
- (iii) weights `1, 1, 2` turn G6 red;
- (iv) the mean turns G7 red;
- (v) a history held still turns G3 and G5 red (see the point below);
- (vi) the complement map turns G9 red;
- (vii) a group counted as one frame turns G10 red (`Fr(p)` reads `1`);
- (viii) a lone corner counted as three frames turns G10 red;
- (ix) a turn at the origin turns G11 (i) red (`r_0 = 9.3e-3`);
- (x) AXIS32 with `m` reversed turns G11 (ii) red.

**Line A.** `G_p = 1`, `G_n = 2/3`, `G_16 = 16/3`, so `R_A = 16/3` and `N_A = 2/3`. `u_A = 2.6e-5`.

**Line B.** `H_X = C_X` by G7, so `R_B = 4.6192`, `N_B = 1`, and the free words are exactly `e` and `nu`.

**Line C.**
- Counted per word, the rent is `9.0108e-3` for the one word, `9.5087e-3` for the proton and the neutron, and
  `8.2355e-3` for the sixteen. The spread is `14.044 %`.
- The unpaid words are exactly the origin's two. G11 reads the origin free, and its approach rent falls toward
  `0` on every axis.
- `H_16 / H_p = 4.6192`; `H_n / H_p = 1`.
- Paper 5's frame count, `sum m`, is `2, 6, 6, 24`. Its ratio is `4`.

## COMPARE: **CMP-SPLIT**

Rows that are one observable are counted once: U1, U3 and F3, since line C reads C2.
- **U1 = U3 = F3:** the ratio is not consistent (`z = -11.46`); the neutron is consistent (`|N - 1.0014| = 0.0014`).
- **Q2:** the ratio is not consistent (`z = +2.40`); the neutron is not (`0.3214`).
- **Q3:** the ratio is consistent (`z = -0.47`); the neutron is not (`0.3347`).

The ratio and the neutron are carried by different observables: the group-read squared charge (Q3) and the
upkeep (U1, U3, F3). This is the outcome predicted before the run, and every row's number landed where it was
written.

## One point for the research lead's ruling

WORD-COST-3 plant (v) holds the history still. The share's denominator is then exactly `0` (`D_O(15) = 0` at every
`T`), so `F_O2(5)` is infinite, the ladder disagreement is infinite, and `bar_O = max(2e-6, 10 rem)` is infinite.
The driver reads a share that is not finite as within no bar, so G5 is red and the plant is caught. That is the
failing outcome the stake writes for this plant: "F a meaningless value far off 1/3: red".

Under bare IEEE comparison, `inf <= inf` holds, so G5 would stay green and the plant would not be caught. Then
WORD-COST-3 would read A0, B0 and C0. COMPARE would lose Q3, U3 and F3 and read CMP-NEUTRON. Nothing else in the
three stakes depends on this point.

## Scope

A model computation on the engine's walk, on a carrier built from the record's flavour turns. The upkeep cannot
couple two words: no operator in the record mixes momentum corners. The origin corner never turns, so it is free
under every schedule.
