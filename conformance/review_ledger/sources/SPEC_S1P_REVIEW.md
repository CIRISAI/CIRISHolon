<!-- Recovered 2026-12-09 from the transcript of subagent a135da10babad1762 (session 4066a70d): its final report at 2026-12-02T20:16:09Z; the reviewer wrote no file. Text verbatim. -->
Nothing in the draft is fatal. I found three blocking points, all in the stake text; the walk, the header field, exactness and the byte contract hold.

My throwaway checks are in `/tmp/rv_s1p`. I computed VP only at N ≤ 64 (about 0.0660, so VP/V is about 0.42), not at 96 or 192. I also ran S1's own walk and did not run the cycled walk.

1. **Header @176: fine.** Free: S1 stops at 172, S2 starts at 192, and no SPEC or fragment mentions 176. The only header zeroing I found (S4's `a_zero(320, 272)` and `w3_init`'s own field stores) misses it, and no digest covers the header. With `cycle3` at 0, S1's pins are undisturbed. **MINOR:** `pins3.sha256` lists `kernel.wasm`, whose hash will change when the tier joins. Q2 should say `pins3.json` and `61_table3.wat` stay byte-identical and that `pins3.sha256`'s wasm line is regenerated.

2. **`$w3_sub` and the box: fine.** `$w3_sub` takes any n, and `$w3_addr` wraps with `& 63`, so n = 2 on axes 1 and 2 and n = 1 on axis 3 all work. The box uses `2*t3 + 2` taken at frame start, which is order-independent and covers the partial extent inside a frame. Every axis moves exactly 2 half-cells per frame in all three orders (r=1: axis 2 twice by 1, axis 3 twice by 1, axis 1 by 2; r=2 likewise). So reach ≤ 2 t3 and the 13-frame cap are right. At t3 = 12 the box is ±26 on a lattice of 64, so no aliasing. The referee's `sub(axis, n)` is generic too.

3. **Exactness: fine.** Halvings are 4 for r=0 and 3 for r=1 and r=2. Frames 1, 4, 7, 10 and 13 are r=0, so frame 13 has 5·4 + 8·3 = 44, and frame 12 has 40. All amplitudes are integers over 2^44 and at most 1, so f64 is exact; the claim is right. It is also tighter than S1's 2^52.

4. **The coarse law: mostly sound, three problems.**
   - **Definition: fine.**
     - The three-frame product `F(3,1,2) F(2,3,1) F(1,2,3)` is in SU(2), and `ω_P = arccos(s_P)` is in [0, π].
     - The 1/9 and the factor 4 are right.
     - Midpoint nodes sit at k/π = (2j+1)/N, which never lands on the nodes at 1/3, 1/2, 2/3 or 1 for even N.
     - A cyclic axis shift conjugates P by `F(1,2,3)`, so ω_P is cyclically symmetric. The three-axis agreement I measured was about 1e-13 at N = 12 to 64, so "1e-9" is safe.
     - The asymptotics hold: a point start has uniform |ψ(k)|², and both bands carry v².
   - **MINOR, Richardson is unjustified.** The midpoint error here is not smooth in h². VP at N = 16, 20, 28, 32, 40, 48, 56, 64 reads 0.06588, 0.06636, 0.06584, 0.06615, 0.06589, 0.06605, 0.06603, 0.06595. It scatters by about 0.5 %, and the 3D cone-point errors (decaying like N^-3 at best) are not an h² series. (4a − b)/3 therefore adds nothing and can add error of order 1e-3 relative. Fix: use VP_192 alone, state its accuracy as about 1e-3, and drop the extrapolation. The 1 % check between N = 96 and 192 is safe.
   - **MINOR, Q4 is weaker than S1's J3.** S1 required two orders to agree to 1e-9. S1P drops that to 1 %, which is honest for this quadrature but should be said, not left implicit. Alternatively, move to the pyramid Gauss–Legendre scheme S1 used.
   - **MINOR, risk in Q5's [0.90, 1.10].** S1's ratios at frame 12 were 1.006, 1.012 and 1.022 (at frame 13, 1.005, 1.011, 1.023). The beat has only 4 steps and a V about 2.4 times smaller, so the O(t) term is relatively larger. I expect a few per cent, so it is plausible, but it is less safe than S1 and the sign is not fixed. Keep the band.

5. **Q2: fine.** `pin3` writes only `61_table3.wat` and `pins3.json`, from the referee, with no time or wasm dependence. It is byte-identical as long as `Kernel3::new()` defaults `cycle` to false and `v_limit` is untouched.
   - `late` is `w3_init`, frame, refused cycle, then 12 frames. That is 13 S1 frames, so it ends on `straight3[12].cells`.
   - `back` ends the same way, provided `w3_init` resets `cycle3`.
   - **MINOR:** add `cold` (`w3_init`; `w3_set_view(4)`; `w3_frame(0)`; `w3_cycle(1)` must return 0), which tests the `state3 = 0` clause at t3 = 0. Also test `w3_cycle(2)` returns 0.

6. **Refine replay: fine.** `$w3_refine` sets `t3 = bank_t3` and then calls `$w3_step`, which reads `t3`, so each replayed frame runs its original order. The "frames replayed so far" plant is distinguishable: with bank_t3 = 4 the orders are r = 1, 2, 0, 1 originally against 0, 1, 2, 0 in the plant. The ledger rows land at t = 4 and t = 8 as stated, and the scripts total 12 frames.

7. **Plants: BLOCKING, the allowed red sets are incomplete.** S1's rule is that each plant turns its first-named gate red and no gate outside its list. S1P drops that rule and its lists are too short. Q1 includes zoom3p's pins and marks digests, so Q1 and Q6 overlap, and the harness would report WRONG on the current lists.
   - "Replay by frames so far": Q6 turns red and Q1 also turns red (the zoom3p end digest is pinned), so Q1 must be allowed.
   - "`$V3P_BITS` off by one bit": Q4 turns red, and Q1 also turns red (the coarse12p pins, and the holon sphere in the zoom3p marks). Allow Q1.
   - "Third frame's order left as the first's": Q1 is first. Q6 cannot turn red through the "equals straight3p" clause, because both runs use the plant kernel. Q6 can only turn red against the pin, so say so or drop it. Q5 may also turn red, so allow it. Q3 stays green.
   - "S_1(1) in place of S_1(2) in frame r = 1": Q1 first, Q3 green, Q5 may. Fine.
   - "`w3_cycle` accepted after the first frame": Q2 turns red via `late`. "`w3_init` leaving `cycle3`": Q2 turns red via `back`, because the second half runs 13 cycled frames. Both are fine.
   - Add one plant for coarse using `$V3_BITS` when cycling (Q1 red).

8. **Branches and dropped S1 clauses: BLOCKING.**
   - **Branches are not exhaustive.** Q3, Q4, Q6 or Q7 red, or Q5 red together with another gate, matches none of (a) to (c). Add (d): any other red is a kernel or referee fault, fixed and rerun, with the fix recorded as an amendment after the run.
   - **Branch (b) contradicts the code.** The kernel carries the coarse law whether or not Q5 passes. S1's (b) said the coarse law "gains the 1/t term before S2". Restate (b) that way.
   - **S1's J6 is dropped silently.** Q6 should keep "one tagged mark, last and alone, fine and coarse; while coarse the cells are all zero".
   - **The 1e-9 agreement between two quadrature orders** was weakened to 1 % (see item 4).
   - **J8 is not carried over.** Add "bytes added and µs per fine frame, reported".
   - **The dropped exact arm, `tie` and Y3 are acknowledged** in "What this tier is not". Fine.
