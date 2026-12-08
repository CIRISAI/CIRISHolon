# Review of WORLDS_CENSUS1_STAKE_V2

Checked by own enumeration (toy arithmetic only, nothing at the staked points): every count in the N table (cuts 1,8,29,64,99,120,127,128; kind C 5,47,194,474,789,999,1076,1088; kind R new 4,39,165,410,690,879,949,960; both kinds; raw 3x; different-per-frame 1,1562,82160,695860,1695222,2069256,2096920,2097152), 294 edges, 16 palindromic, 27 and 23 test worlds, all point and cost products, spreads 5.0e-9/1.1e-9/6.4e-9/2.1e-8, 4.365e-5, 2.18e-2, 0.109, 1.08e-2, 1.05e-7, the PV reference row and its 0.569/26 windows, the 0.00185/0.00207/0.00230 drops, and the 368 = 3x128-3x8+8 union. All are right.

## Blockers

1. **Clock slots (Carrier, Kind C/Kind R, G-SLOTS, W3a, plants 4/14/22).** Kind C has four slots (`0, m, 2m, 3m`), kind R has three (`j, j+m, j+2m`), yet "at `o = 0 mod m` the two kinds are the same list" and W3a reads `f` "from the slot count"; two coders get different W3a, G-SLOTS and word-bit values. Fix: state slots as positions mod `3m` (the slot at `3m` is the slot at `0`, so both kinds have three slots, `f` = number of distinct positions mod `3m`), and rewrite G-SLOTS to that.
2. **Plant 4 (`labels_travel_C`).** "Slots left at the base positions" is `0, m, 2m, 3m`, which is exactly kind C's correct placement, so no check can convict it. Fix: "kind C rotated with slots placed by the kind R rule (`j, j+m, j+2m`)", convicted by G-SLOTS.
3. **Shared mode / Bloch axis (Quantities, Family 3, G-OVERLAP).** `n` is undefined where `U = +-I` (k = 0 is in the Full32 lattice, "corners included", and other modes have `|v|` near 0), so `sin theta` and the counts 94 and 368 are not fixed by the text. Fix: define `sin theta = 0` when either `|v| < 1e-6`, say whether `k = 0` is in the 94 and 368, and give G-OVERLAP the same rule.
4. **W3a cannot fail on any census world (Q2, Q4, Family 7).** Every cut has the same mask in three frames, so `f = 3` and W3a is true by labelling, and "all 789 in `B & W3a`", NOT-ENOUGH are fixed before any read. Fix: mark Q2's W3a clause, Q4 and the Family 7 outcome as derived (decided by G-W3 and the construction), not blind predictions.
5. **W4a-abs (kind R, Families 6R, 7R, 10R, Q10).** F is measured from P's place 0, so `o != 0` fails by definition (`F` strictly increasing) and o = 0 is selected by the choice of origin. Fix: decide `K_b`, `K_a`, `K_e` for kind R on W4a-rel and print the abs version as definitional.
6. **Special-state `u` (Family 4, Q10).** p1 holds at o = 0 by geometry alone and p3 is a restatement of the banked p2 counts, so `u = 4` is mostly given. Fix: take p1 out of `u` (keep it as the Rv test), and either drop p3 or define it independently of p2.
7. **Scans A, B (Family 9, Q13).** The record has input columns constant by construction (`J`, `N`, `R_IN`, `c0`, frame count, slot count, `F(0)`, `F(3m)`), zero-mean columns, and rests with zero spread ("100 times the spread of the rest"), so Scan A flags and Scan B divides by zero; Q13 is forced or undefined. Fix: list the excluded input columns, use absolute spread when the mean is 0, and define Scan B when the rest has spread 0.
8. **G-ABS (index).** `F(o+5) = 0.465541` is `F(7)` (HELD-READS-1B: place 2 is 0.132209 and place 7 is 0.465541), so o = 1 gives `F(6)`, which is not banked; the gate would be red. Fix: use `o = 2` (`F(2+5) = 0.465541`), or drop the number for `o = 1`.
9. **Plant 21 (`w_from_wrong_cut`).** For another cut with the same `m`, `sum w_o = 1` and all `w_o > 0` still hold, so G-W and K3 do not convict. Fix: add to G-W the recomputation `w_o = 3(F(o+1)-F(o))` from the cut's own `F` to `1e-12`.

## Fixables

- Remainder text: "P's own `PV(P,0)` is never in `T*`" is true only of `T*_P`; `T*_{d6}` contains `T_P`. Say "of `T*_P`".
- 8.8e-5 is `2 x 4.365e-5 = 8.73e-5` rounded up; say so (2.18e-2 then follows from 8.8e-5).
- T_S bar: a sum of `m` terms carries `m` times the level error, but the bar is 2.18e-2; scale it by `m` (T_S also differs in term count across cuts).
- SH5 / `I`: level not stated; say level 3.
- K4 says "the cut changes vertices at `O(q)` only" but the gate is below 1e-9 at `q = 1e-6`; state the order the gate relies on.
- `shift_invariant` for unequal-length frames: define the rotation as the length of frame 0.
- Not derived from arithmetic: W4a bar 5e-6 (7.5 x P), G-V floor 1e-3 (Part 1 saw 0.103..0.115 on three cuts only), Rv-SYMMETRIC bar 1e-6, MONOTONE bar 1e-7 (give 5 x 2.1e-8 = 1.05e-7 as the derivation).
- G-REV "without the mirror it does not": give the bar (a number above 5e-9).
- Q12 asks for "above ten times P's" but Family 8's branch uses 1e-6 only; align.
- G-SHARE `|F(p)+F(15-p)-1| < 1e-3`: the banked pairs agree to 1e-6; tighten to `2e-6` or say 1e-3 is a screen.
- Family 1 judges conservation at level 3 with a window taken from P's level 2 to 3 shift only; the cuts with larger `m` may shift more. Print each cut's own level 2 to 3 shift beside the spread.
- W5 sketch: state the angle convention (`exp(-i alpha k sigma)` vs the `2 alpha` bridge), since the bound `J_a` depends on it.
