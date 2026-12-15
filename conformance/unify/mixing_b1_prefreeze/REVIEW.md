The stake is not ready to freeze. Four findings are blocking. On the cyclic modes I compared (below), the control gate G-WORDBLIND fails before any line is read, the stake's identification of up and down words goes against the record, the record already says channel (b) cannot give mixing, and the matrix V changes with an arbitrary phase choice.

What checks out: `Z = 1 - 2Q = P_off + P_on s_n` matches MOVING-READ-1's C1 (`MOVING_READ1_STAKE.md:83`). `p = (1 - e^-h)/2` matches the referee's `Global` weights (`walkr/mod.rs:334-342`). The Kraus pair `{1 - 2pQ, sqrt(4p - 4p^2) Q}` is algebraically right. `H_b`, including `R_reg` projected on `|-n>`, follows from `SixSpin.secular_det` and `cluster_form` with rank one and matches `sixspin_axes.mjs:145-152`. The G-B-HEAVY closed form is right when the heavy start is a walk eigenvector, which it is at no turn.

**Numbers I computed**, all off the staked point. I used TURN-SPREAD-1's level files at rungs T1 and T2, turn alike on the three axes, strengths 3/4 and 1/4, from `/home/emoore/CIRISHolon/.claude/data-tspread`. Scripts are in `/tmp/claude-1000/s/315028387226/scratchpad`, run through grace-sched.
- **Rates at a mode against its turned image.** I compared channel (a)'s form rates at mode `k` with those at the turned mode `k' = (n2, n3, n1)`, on the 12, 18 and 18 modes whose image is in the box's mode set. None agree to `1e-13`. The light levels differ by up to `5.4e-2` relative on the box of 15, `1.08e-1` on 21, and `1.6e-2` and `6.0e-3` on two cells of the box of 27.
- **Pair splits.** The splits inside the light pairs are `0.15 %` to `1.1 %` of the light levels.

## Findings

1. **Blocking. §1 and §2 "The words": the up/down identification is not the record's.** The stake reads the up word at `s + 5`, one frame later.
   - In `frame_sixteen.rs:10-31`, `b` is the read's width taken from `3b` ticks ahead. The read's place `j` is shared and does not move.
   - FRAME-SIXTEEN-1's offset is `b + (3 - j)/3` (line 60). One step of `j` is a third, so `b = 1` is three steps, a whole beat. CLAUDE.md step 6 agrees: "two say which beat".
   - On the walk that puts up and down at `s + 15 ≡ s`, the same place. At constant strength the two reads are then identical.
   - **Fix:** derive the up/down difference from the record (FRAME-SIXTEEN-1, or KEYSTONE's T3' spin angle `cos^2 theta`), or bring the `s + 5` identification to the research lead as a ruling before freezing.

2. **Blocking. "Seen" bullet 2, §1 and G-WORDBLIND misread G-PLACE.**
   - G-PLACE (`TURN_SPREAD1_STAKE.md:220-223`) does not say the form is the same at a fixed mode. It says place `p` at mode `k` equals place 0 at the turned mode `k'`, with the spin components turned cyclically.
   - So at a fixed mode, places `s` and `s + 5` give different channel (a) forms. My numbers above show rates differing by up to 11 %, against a bar near `1e-8`. G-WORDBLIND will go red and every line will be NOT-READ.
   - The light-families note (lines 30-32) makes the same misreading.
   - The cyclic turn also fixes `n = (1,1,1)/sqrt 3`, so `n·v` is carried exactly. Channel (b) therefore adds no spin-axis dependence on the word beyond the turned mode, which channel (a) shares. The §1 mechanism ("a frame's shift turns the copies' spin vectors against that axis") is wrong.
   - **Fix:** restate "Seen" and §1 as G-PLACE actually reads, and rebuild the control and the question on that.

3. **Blocking. §0 and §1: KEYSTONE-1's own statement is not cited.**
   - KEYSTONE-1's table lists B9, channel (b), under "what it cannot give: mixing (K-T)". It adds: "Doses (B1, B7, B8, B9) give masses and no quark mixing. Only a breaking of `F_d` … gives quark mixing" (`KEYSTONE1_STAKE.md` on main, lines 403-408).
   - **Fix:** cite K-T in §0 with a witness line. State that any mixing read here is the turn's breaking of `F_d` seen through channel (b)'s word dependence. Reword §1 and the ZERO outcome to match.

4. **Blocking. §2 "The level vectors": V changes with the arbitrary phase choice.**
   - `x_k` are coordinates in each word's own copy basis `u_J`. Their phases come from the `up()` convention (`sixspin_axes.mjs:135`), which depends on the spin vector.
   - Changing `u_J` by `e^{i a_J}` sends `G` to `D^† G D` and `x` to `D^† x`. Then `V = X_up^† D_up D_down^† X_down`, so `|V|` moves whenever the up and down phases differ, which they do.
   - **Fix:** define `V` on the physical block vectors `sum_J x_J |m_J> ⊗ u_J`, carried to one time by the partial frame. Or derive a fixed phase rule (for example `<-n|u_J>` real and positive) and add a gate on it.

5. **Should-fix. US, J6 and how V is ordered.**
   - US is not free of pairing. Rate order inside the near-equal pairs (split `0.15 %` to `1.1 %`) can swap between up and down, because the turned-mode shifts are up to 11 %. A swap pushes US toward 1. Match levels by largest overlap, or use angles between subspaces.
   - J6 takes the largest of 225 quartets of a 6 by 6 matrix. The light block's rotations of order one will dominate it, so it is not comparable with J. Define a three-family quartet once the pairing is ruled.
   - `V` is not unitary. Make "departure from unitarity" a gate with a derived bar, not something printed beside.

6. **Should-fix. G-WORDBLIND's bar, and the order of the branches.**
   - `word_blind_mixing_diagonal` assumes a Hermitian form with distinct levels (`LightFamilies.lean:227-229`). `H_b` is not Hermitian and the pairs are near-equal, so the gate is not that theorem.
   - `16 L 2^-52 / g` leaves out the condition number of the non-normal eigenvectors.
   - ZERO uses "the largest bar at the line's cells", which the most degenerate mode controls. Use the per-mode bar or the median.
   - BOX is tested before ZERO, so values at noise level will fire BOX instead of ZERO. Move ZERO ahead of BOX.

7. **Should-fix. Gaps in what is gated.**
   - G-FORM-B checks only `s = 0` at the rung. Ten of the 15 starts are mid-frame places that no gate covers, and the form host's `place=` is in frames today.
   - There is no G-ONE for channel (b). Under a word-dependent read the sector starts need not be single-rate, and TURN-SPREAD-1 had this gate.
   - The four lines at the hand's `X` have no validity gate. At `X` the heavy rate sits next to the light ones (`TURN_SPREAD1_RESULTS.md:90-99`, for example `1.703e-2` against `1.644e-2`), so "k = 6 the heavy" is not separated.
   - **Fix:** run G-FORM-B at all 15 starts, add G-ONE, and gate the hand's cells or move those lines to "printed beside".

8. **Should-fix. G-B-HEAVY needs the signed spin.** The formula uses `1 - s`. The record's `zero` mode computes `s` as a modulus via `hypot` (`sixspin_axes.mjs:266`), and `3 s^2 = 1` does not fix the sign. Define `s = Re<u|s_n|u>` with its sign and say it is computed fresh.

9. **Should-fix. §3: the kernel fork is underspecified for G-BITS.**
   - Amendment 7's arithmetic must be fixed in this stake, or committed alone before the referee's `Channel::B` is written. That means the order of operations, `two_p` against `exp`, and how `Qρ`, `ρQ` and `QρQ` are formed from `PHI` and `Π-`.
   - Do not route channel (b) through `sxr_kread`. It fixes `e = 2e^-h - 1`, which would double the flip weight, and it refuses `L > 16`.
   - House rule: instruments are GPU-native. The stake says CPU only; state the tier rule or the exception.

10. **Should-fix. Two plants may not convict.**
    - P-WORDBLIND relies on channel (b) giving mixing, which is the unknown being read. Use a fixed known rotation, for example `1e-3` between two light vectors.
    - P-HIT replaces only the line's value, so BOX or ZERO can fire on the box values first. Replace every box's cell value with the target.

11. **Minor. Record and notation.**
    - The branch lacks several files the stake cites; they exist only on origin/main or main: `six_spin/sixspin.txt`, `six_spin/kept_branch.txt` (G-FORM-PIN's pins), `SIX_SPIN_FORM.md`, `MIXING_MIRROR.md`, `KEYSTONE1_STAKE.md`, `SIXTEEN_FORCED1_RESULTS.md`. Bring them onto the branch.
    - State that strength `t = 1 - e^-h = 2p`, and rename the Kraus weight `t_b` so it does not clash with `t`.
    - Justify the Kraus choice. The kept branch depends on which Kraus pair is used: `{sqrt(1-p), sqrt(p) Z}` gives a trivial one. `1 - 2pQ` is the unique choice in span{1, Q} that is the identity off `Q`.
    - Cite `read_keeps_trace` with `S = 1`.
    - Note that `kept_le_fidelity` bounds only one side: the kernel's rate is at most the form's.

12. **Minor. §6 HIT, ORDER, AWAY.** Taken in order, exactly one branch fires on every line. Once ZERO moves ahead of BOX (finding 6), say why a factor `phi` is the right width for values near zero.

Not freeze-ready. Findings 1 to 4 change the question itself, so the stake needs a rewrite and a fresh review, not one pass of fixes.
