# DRIFT-2: questions for rulings (draft, written at the gates, before any read)

Stake `DRIFT2_STAKE.md` (frozen 422e7575) and amendment `DRIFT2_AMEND1.md` (frozen 9a986236). The instrument was built and gated on
`omega/drift2-run`. The questions below are cases where a gate cannot be built or cannot pass as written on code that is otherwise
correct, or where the text leaves a choice that decides a read. No question has been decided by the instrument. Every arm that has a
red gate is NOT READ until the lead rules. Numbers are from the staked sizes unless marked.

## Mode arm (gate set `modes`)

**Q1. G-GP near the zone edge.**
- The closed forms of A5 for rect and fej divide by `cos(k/2)`. Within 0.007 of `k = +-pi` the closed form loses digits, about `1e-16 x |g'|/cos(k/2)`.
- On a grid of 4096 cell-centred momenta, 126 points miss the `1e-13` bar, by up to `4.0e-12`. All of them are rect or fej points with `|k| > 3.13`.
- The coefficient sums, the end values, the integral and the flat Taylor orders all pass (`2e-15`, `2e-15`, `3e-16`).
- The stake fixes "4096 momenta" but not which. Its rounding derivation (`3.5e-15`) is for the sum, not the closed form.
- Options:
  - (a) keep the bar, which leaves the mode arm B0;
  - (b) a grid that stays a stated distance from `+-pi`;
  - (c) a bar scaled by `1/cos(k/2)`.

## Ramp arm (gate set `ramp`)

**Q2. G-RAMP1, the "kept" 12 eps clause.**
- The M2 clause passes: worst `0.18` of `1.3 M2 eps^2/2`.
- The relative `12 eps` clause on `rho` where `|F|^2 > 0.15^2` fails at 17 points on 5 pairs. The worst is `1.68 x 12 eps`, at m32 [12,4,16], axis 1, SIN2, tau 3, `M2 = 19`.
- The question: is the 12 eps clause an additional requirement, or does it replace the M2 bar where `|F|^2 > 0.15^2`?

**Q3. G-CONT in the deep ERF tail.**
- Every point passes except ERF at `x >= 1.5`. There `rho_cont` is below `4e-24`: `3.4e-24, 2.6e-42, ..., 7e-168`.
- The per-beat sum has a floor near `1e-28`. That floor comes from the shape's own cut at `8 sigma` (`Phi(-8)^2`) plus rounding.
- At `x = 1.5` the relative difference is `3.5e-3`, against `1.6e-3`.
- The question: is a floor allowed, or are points where `rho_cont` lies below the double-precision floor of the ramp excluded?
- Separately, I excluded the two long-wave pairs with `k_a = 0` (zero coupling, `R(0) = 0`, so `rho` is undefined there). Confirm.

**Q4. G-TEXT, the first-order clause.**
- The product of steps against its first-order law at `delta = 1e-3` differs by `1e-3` to `1.4e-2` relative on every shape, against the staked `1e-5`. That is the size of the `O(delta Omega tau)` chirp term.
- At the SIN2 zeros the law is `1e-40` against a ramp value of `4e-14`.
- The clause cannot pass at `delta = 1e-3` on correct code.
- The question: what `delta`, which points (zeros excluded?), and what bar?

**Q5. Plant 28 cannot be convicted by G-TEXT's sudden value.**
- `(1 - rho)^2/(2 (1 + rho^2))` is invariant under `rho -> 1/rho`. The planted index `1 + eps` and the right one `1/(1 + eps)` therefore give the same sudden value at every strength.
- That is a finding under the stake's own rule: a plant that cannot turn its gate red. The instrument's G-TEXT also checks the index ratio against an independent `1/(1 + delta)`, which convicts it; that clause is not staked.
- The question: accept that clause, or record plant 28 as uncaught?

**Q6. G-RES, "within the vertex form factor the engine prints".**
- No bar and no formula are given.
- The tau -> 0 clause passes (`5e-13` against the sudden value).
- The instrument's reading compared `R_sub(1)/R(0)` with `|sum_m a_m s^'_LIN(Omega + 2 pi m; 1)|^2` at `12 eps` relative, `m` from -3 to 3. It fails by `1.5e3` relative, so that reading is wrong, or the form factor is something else.
- The question: the form factor's definition and its bar.

**Q7. Section 17 bench gates.** "G-RAMP1 with its bar replaced by the exact-product-against-exact-textbook comparison" is read as the BENCH comparison itself. G-T1 and G-ORB pass.

## Line arm (gate set `line`), from the line fork

**Q8. G-CONE for K_R.**
- On correct code the weight at radius `3 R_a` after 3 frames is the product of five extreme sinc taps: `1.8e-17` (K_1, lambda 0.05) down to `1.2e-32` (K_8, 0.0125). The staked bar asks for above `1e-12`.
- Every clause "beyond `N R_a` exactly `0.0`" passes.
- Proposed: above `0.0`, as A1 says the cone is attained, or a bar set by the computed tap product.

**Q9. Line-fork readings to confirm.**
- `R_x` is the near-side weight minus the free packet's near-side weight at the same read, because the dispersive tail of slow packets left `3.1e-8` there.
- O3 and O4 are applied after each sub-step on the drive axis.
- `R_t` for P3 is DRIFT-1's exact sudden `R_k(0.05)`.

## Slab arm (gate set `slab`), from the slab fork

**Q10. G-COMB at period3 m32 [4,4,24], axis 3, S2.**
- The two comb windows hold `0.36` of the inside weight, against a bar of `1 +- 1e-6`. The other 8 pairs miss by `1e-7` to `3e-7`.
- The inside weight there sits at no root of `omega(2k') = omega(k)`, and its centre barely moves (0.051 against 0.352).
- The question: stand as written, or change the read point or window?

**Q11.** `s2t_roots` finds no same-band root for period3 axes 1 and 2, yet 0.67 of the weight enters and moves at `2 v_out`. P17 and R-OPP cannot be read for S2T there.

**Q12.** S2T's read time t1 uses the first same-band root's speed, which reads before the packet has fully entered: 0.123 of the free packet is still outside. Which root's speed sets t1?

**Q13. Duplicate pattern.** DRIFT-1's packet selection returns m32 [4,4,8] for both the period-6 and the three-place classes. There are 6 distinct pairs, not the 9 the stake counts. Keep the duplicate, or choose the next three-place pattern?

**Q14. The wall search.**
- At `sigma_k = 2 pi/256` the packet is wider than the reduced 160-cell slab, so the fork redefined the objective's read.
- The staked (ii)+(iii) search measured 12.5 hours at 4 threads and has not been run.
- The questions: is the read acceptable, and should the search run?

**Q15.** `R_far` is undefined where `R_near = 1` (S2T on 4 pairs). What should it read?

**Q16. Plant 35 as written.** The reflected state placed at the same site with a flip is a bijection when `z = 2`, and no named gate convicts it. The instrument kept the reading "flipped, placed at the plain target `y + z`", which G-SLAB-BIJ convicts.

**Q17.** The outside slab start is at cell 500, from section 5's wording. That is 300 cells from the wall, not the 500 that section 6 says.

## Amendment 1, from the amendment fork

**Q18. G-ECHO-CONTROL as written cannot be green.**
- Section 1 defines every component outside the slab as touched, and G-ECHO-TOUCH (e) gates exactly that. So the outside control's touch weight equals its norm at every slab sub-step (90, 240, 420 at n = 3, 8, 14), not `0.0`.
- The packets' Gaussian tails reach the slab, so they are not bit for bit equal to `W^{2n} psi_0` (largest difference `2.1e-11`).
- The delta clauses hold: bit for bit, and `F_ctl <= 1 - w_ext`.

**Q19. G-REV-BAND.**
- 2 of the 18 pairs miss the `1e-6` bar:
  - P period3 [4,4,24] axis 3: gap `1e-5`, with `7.6e-6` in band `+sigma_0`.
  - H period6 [28,24,12] axis 2: gap `5e-5`.
- Both are slow packets.
- The question: is `T_e` after "the wall transient has passed"?

**Q20.** G-ECHO-KICK at the touched start (cell 818, n = 8) exceeds `2B + 3B^2` by up to `2e-14` where `p ~ 0`. Should `bar(n)` be added?

**Q21. Unstated choices.**
- The line axis of the delta starts was read on all three axes.
- The random-mode seed, which the stake fixes without naming.
- `y*` is the arg-max of the transverse-mean `p`.
- `F_delta` is the mean over the two spin starts.

**Q22. G-M0 at the staked size** ran longer than 9 hours and was stopped. G-CORE-CLOSED, G-REV-BAND (staked) and G-ECHO-KICK were not reached at the staked size. Plant 63 is undecided. Does the lead want the long run?

**Q23. The symmetry arm (section 10).**
- Its six gates (G-SYM-*) are green at the staked size, and its reads are mode level.
- The amendment's section 3 puts all its gates in one "any red: B0" list.
- The question: are section 10's lines read while section 3's echo gates are red (G-ECHO-CONTROL)?

**Q24.** The lattice-wide part of T-CHECK cannot be read: `held_charge.rs` does not read a reversed beat. The per-pattern part is computed from `cum`.

## Added after the mode reads

**Q25. Line SUP has no rounding allowance.**
- The axis-wave scan of `zone_sup` reads the whole-hop families above their range by rounding at band touching:
  - WH-A: `1.166666666684` against `7/6`;
  - WH-B: `1.666666666679` against `5/3`;
  - D_2: `2.000000000005` against `2`.
- That is relative `1e-11`, and the lattice and random parts sit at the range exactly. Every G candidate is within its bound.
- As the line is written, this is B0.
- The question: allow `(1 + 1e-9)`, or a rounding bar? The undriven walk and N show the same effect: `1 + 7e-12`, and `1.05 + 2.5e-9` for N at 0.05.

**Q26. SYM-RV's prediction against its own candidate set.** S8 writes `T(U)` as `C_s` mirrored and conjugated by `F_0`, and conjugation by `F_0` is the re-cut by one frame. `Vset` includes the 15 re-cuts, so 12 mirror-with-re-cut members carry `C_s(U)` to `T(U)`, and the read is RV-FIXED-V. Is the branch read as written?
