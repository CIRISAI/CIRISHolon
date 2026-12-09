<!-- Recovered 2026-12-09 from the transcript of subagent aa6b010ea13c16db2 (session 4066a70d): its final report at 2026-12-02T19:55:48Z; the reviewer wrote no file. Text verbatim. -->
Review of SPEC_S1R.md, off the staked point. I ran PHI = 1.5 and 3.0 with 8 modes per axis, in a throwaway rustc program under `/tmp/rv_s1r`.

1. **BLOCKING, tier number.** "tier 5" collides with S5. The unmerged S5 posts `tier 5` rows (`SPEC_S5.md` §2, `99_water5.wat`), and S1 to S4 already use tiers 1 to 4. Fix: take a free number (6) and state it, then check the other unmerged tiers before freezing.

2. **BLOCKING, memory against the Q0 draft.** The S1R regions do not overlap S5 or S1 to S4. The check:
   - S5 ends at 0x1E90000, which is where HEAD1R starts.
   - FLAV1R ends at 0x1EA9000, and BANK1R ends at 0x1EC1000.
   - MARKS1R is 4097 x 52 = 213,044 bytes and ends at 0x1EF4FB4, below 0x1F00000 (496 pages), so `(memory 496 496)` is enough.

   But `SPEC_Q0.md` in `wt-q0` (memory 727) puts QHDR at 0x1E90000 and QX at 0x1EA0000, so S1R overlaps it. Both drafts also set the memory line. Fix: state S1R's order against Q0 (S1R goes first and Q0 rebases above 0x1EF5000, or the reverse), and say the memory line is the maximum of whatever is joined.

3. **BLOCKING, "refuses".** `r1_init` says `refusals` is unchanged, but there is no such field. Fix: either add `refusals1r` i32 at HEAD1R+48 and pin it, or say "returns with HEAD1R and all regions untouched" and have the gate read `r1_t` and the digest before and after a bad call.

4. **BLOCKING, ledger row and `r1_frame` order.** The spec does not give:
   - Whether `init` clears `ledger_count` (S1 does; R5's "two rows" needs it).
   - The row's `t` (`t1r` at the transition) and `price` (`cpp1r`).
   - That the dir-2 quantity is P after the replay and before the `n` beats.
   - When the transition is evaluated. Fix: S0's order, inside `r1_frame`: (1) transition on `cpp1r`, (2) clamp `n`, (3) step, (4) marks.
   - The mixed types in the clamp. Fix: `n <- min(n, i32(T) - wrap(t1r))`, and `n < 0` becomes 0.
   - Whether `init` zeroes TABLE1R. It must not.
   - The FNV basis and prime. Fix: cite SPEC §7. Also say `r1_marks_digest` covers marks only and not the ledger, unlike S0's digest.

5. **BLOCKING, the plant "sub-step 8's size read as 1".** Counting from 0 as the word text does, index 8 is `(3,1)`, already size 1, so the plant changes nothing. The size-2 steps are indices 2, 7 and 12. Fix: name index 7, `(1,2)`.
   - Index 7 as size 1, run off-point (PHI = 3, 8 modes): ratios 0.3354 and 0.6641, so 0.6 % off. R2 stays green at a 1 % bar, so "(R1; R2)" is over-claimed.
   - Fix: write the plant as R1 only, or tighten R2 to about 0.2 %. Off-point the correct beat gave 0.33323 and 0.66666, about 0.04 % off. KERNEL_READ2 and BEAT_CYCLE1 gave 0.0025 % and 0.06 % at PHI = 2, and 0.93 % at PHI = 6.

6. **MINOR, the other plants.**
   - "third frame's order left as the first's": ratios 0.3197 and 0.6811, so R2 does go red.
   - "delta held still in the shipped build": D(15) is about 1.8e-15, so R2's ratios are garbage and the gate is red only by division by zero. Say R2 reads "D(15) below a floor, red".
   - "e written 1 - h" is R1 only, as written.
   - "read before sub-step place + 1" is R1.

7. **MINOR, the beat list and the thirds argument are fine.**
   - The fifteen entries equal `S_a(1) S_b(1) S_c(2) S_b(1) S_a(1)` for (a,b,c) = (1,2,3), (2,3,1), (3,1,2), checked entry by entry.
   - Places 5, 10 and 15 fall after frames 1, 2 and 3.
   - The Cayley angle 2 atan(u) is a function of that axis's momentum only, the same function on each axis, on symmetric modes. Its cubic error is about 1e-4 relative, far below the bar.
   - Off-point, Richardson at 256 and 512 gives 0.3332/0.6667 at PHI = 3 and 0.3332/0.6666 at PHI = 1.5. Without Richardson, T = 256 is about 1 % off, so Richardson is required.
   - At PHI = 2 and T = 256/512, 1 % is plausible, but it is loose.

8. **MINOR, R3 tests nothing.** P(15) is P(0) plus a final read, and a read leaves P unchanged because n·n = 1 up to about 1e-16. They are bit-identical (observed) for any `e`, so R3 can never be red. At constant delta and h, P(5) - P(0) is about 2e-6, so "no offset" at place 5 is not zero. Fix: R3 compares all four places with the read switched off (e = 1), where all four must agree to 1e-12. Or drop R3's claim of testing "no change".

9. **MINOR, R4 is vacuous.** The read contracts the norm: off-point, max norm - 1 is about -0.9. So "<= 1 + 1e-12" passes even if the turn is broken. Fix: add a read-off run and require |norm - 1| below 1e-10. A bound of 1e-12 is tight, because cc² + ss² rounding can accumulate across 7,680 sub-steps.

10. **MINOR, "still" should be a mode flag.** A second build made by editing one line is a different module from the shipped one, and the "delta held still in the shipped build" plant is then indistinguishable from it. Fix: HEAD1R `flags1r` i32 at @48 (bit 0 hold delta and h at their t = 0 values, bit 1 read off), set by an exported `r1_mode(flags)`, with default 0 pinned. Then the gate runs the shipped binary, and the plant is "flag bit stuck on".

11. **MINOR, byte-exactness gaps (everything else is determined).**
    - Why it is otherwise determined: T is a power of two, so x, delta and h are exact whatever the association. The `e`, `d`, the turn and the sum order are fully written.
    - The table generator: the referee computes `cos` at runtime, while the WAT table is a literal. Fix: fix the formula as `k = (2.0*PI*(m as f64 + 0.5))/16.0`, `G = 1.0 - cos(c as f64 * k)`, and have the referee compare its generated table bytes to the committed `a1_table1r.wat` rather than trusting the platform libm.
    - The mark record: give the S0 §7 fields (`angle`, `detail`, `variant` = 0) and the FLAV1R layout (f_0, f_1, f_2, little-endian). Say that i32.trunc_f64_u is safe after the clamp (no NaN).

12. **MINOR, §4 tier contract.** There is no `price` routine, no `budget_work` or allocate hook, and no work accounting; the ledger price is only `cpp`. Fix: say plainly that S1R is entered by `r1_set_view` only and the allocator is not wired, or add `r1_price`. Also SCAFFOLD §6 asks for:
    - a marks digest equal to `Frame::digest` of the referee's pack;
    - a cost record (step time, module size);
    - R5: the dir-1 and dir-2 quantities, both pinned, and the ledger price column.

13. **MINOR, branches are not exhaustive.** There is no branch for R3, R4, R5 or R6 red with R1 green. Fix: add "(d) R1 and R2 green, any of R3 to R6 red: fix and rerun, recorded as a finding of the tier."
