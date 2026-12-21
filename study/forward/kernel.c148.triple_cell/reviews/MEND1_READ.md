FIX-FIRST

# TRIPLE-CELL-1 draft 2 (mend 1, 2d4233ff): independent read of the mend

Reader of the mend, on a different model from the mender. Text read whole (436 lines), PROCESS.md sections 3 to 5 and 7, R1, R2, R3 of draft 1 (R1 and R3 said REDRAFT, R2 REDRAFT). Counts: 2 must-fix (M1, M2), 3 should-fix (S1 to S3).

## What I ran (no staked point, no kernel run)

- `python3 -B Audit/prereg_audit.py conformance/unify/TRIPLE_CELL1_STAKE.md`: ADMITTED. `python3 -B Audit/prereview_check.py ...`: PASSED. Neither reaches M1 or M2.
- Re-derived by hand and by script: the cells of `r` to `m` (`m = (r-1)/(r+1)`; MIRROR is -1 < r < 1/3, MIXED 1/3 <= r < 3, SAME r >= 3 or r < -1: correct, including r < -1); the quadratic interpolant through t = -1, 0, 2 (a = -2.3408e-4, b = 4.30e-5, F(+1) = -1.911e-4, m = -0.690); the chord -1.4805e-4 (m = -0.534, W3 2.2062e-3); the MIXED threshold -1.3855e-4 and its distance 9.5e-6 from the chord; CELL's edge sqrt(2.3542e-3) = 0.0485; the bar bound 2 eps (1+|m|)/D = 1.8e-7; the pulse phase `exp(-i theta q (9-3)/2)` = `exp(+i pi/24)` at q = -1/3 and six of them `exp(i pi/4)`; G-TC7 (a)'s plant `sqrt 2 cos^3(beta/2)` = 0.9905; G-TC3's plant gap 5.554261e-5 - 3.439304e-5 = 2.1150e-5; G-TC7 (b)'s 1.5e-8 and 1.780e-4 (a 3,560-fold ratio to the 5e-8 bar, above the 3,000 the text claims for every plant). The explorer's 4.9063e-3 and 6.1982e-4 give F(-6) = +2.5521e-3 and F(-24) = -1.7344e-3 as printed.
- The mirror identity re-derived: `P Theta` fixes every hop, sends C(theta) to C(-theta); in the fully symmetric sectors the singlet is silent (Lean `contact_phase` has its first term `(n-J)(n+J+2)/8` zero at J = n; M = +3 and -3 give the same `M^2`), so W3 depends on theta q only; hence `W3(d32; theta, q) = W3(q32; theta, -q)`. Correct, and consistent with the explorer's eigenphases (+1, -0.333, -1.833, -1.833 times pi/24).
- Lean names resolve (`LocalStateDraft.site_pairs_blind_triple_sees`, `triple_invisible`, `cpt_travel`, `sector_rank_words3`, `contact_phase`, `collective_contact`, `cyclic_reversible`, `six_pulse_geometry`, `step2_three_frames_one_beat`).
- Reserve blocks against points blocks: every gate, plant and line plant point lies outside every reserve (travel 0 points miss every `travel = 1` block; G-TC3's negative-angle point has M2 = -1, excluded from TC-mirror; the L = 12 and beat-4 points miss the L = 16 blocks).
- Section 15 maps 29 holes (R1 7, R2 12, R3 10); each fix is where it says. Taking R1's second option (declare both lines repeats of the q32 curve) answers the three REDRAFT verdicts; the text carries it through sections 1, 5, 7, 8, 10, 11 and the pre-review rows consistently.
- GANTT: campaign 148 lists G5 to G9 only; no row holds this read (grep of GANTT.md).

## Must-fix

### M1. The freeze cannot be a status-only commit: the task is not named and the text says so in four places.

Words at fault: the stake block `task: proposed, not yet named: ... the research lead names the task, and the freeze waits on that word`; line 3 ("... and on the research lead's word naming the task (the stake block's `task:`)"); the header's "Campaign: none named yet"; and `frozen at:` depends on it.

Why: PROCESS section 4 step 6: the freeze commit changes only the title's FROZEN mark, `status:` and `frozen at:`. When the lead names the task the `task:` line, the Campaign bullet and line 3 must change, and none of those is a status line. Freezing with "not yet named" in the frozen text records a stake with no task in GANTT, which the audit admits but the process does not (step 3: each registered question is tied to a task in GANTT.md). R2's H3 asked for exactly the lead's word; the mend defers it and so leaves a text that cannot freeze as it stands. It is also outside the standing approval (section 7 of PROCESS: a new task is not covered).

Fix: obtain the lead's word and put the task id into `task:`, the Campaign bullet and line 3 in a commit before the freeze (a one-line change to those three places; the reader of this mend can confirm by diff that nothing else moved), or move the stake to a named existing task (G7 to G9 do not hold it). Until then the verdict stands.

### M2. Section 12 and G-TC6, "The second instrument runs G-TC2, G-TC4, G-TC5 and G-TC7 on itself", contradicts the sheet's rule (PROCESS section 5, rule 2).

Words at fault: section 4's preamble and section 12 ("The second instrument runs G-TC2, G-TC4, G-TC5 and G-TC7 on itself") against section 12 ("It gives no value, no cell, no edge, no line and no expectation").

Why: G-TC4 compares to 2.63128894699568e-3 and 2.35421489924192e-3; G-TC7 (a) to `exp(i pi/4)` and W3 = 1; G-TC7 (b) to 2.3542e-3 within 5e-8; G-TC2 to a 1e-13 bar. A program cannot be green on these without the values and bars, which is a sheet that gives values and expectations; if it is not given them it cannot be green. If it is given them it can tune to the replay values, and G-TC6's agreement then no longer checks the sheet's transcription (section 12's own "shared foot" paragraph relies on G-TC4 and G-TC7 doing that). The model sheet (`a9b_encounter/SECOND_SPEC.md`) gives no value and no bar.

Fix: the second program prints named rows only (round-trip error, W3 on and off in q32 and d32, the swap expectations, the six pulses alone, the L = 12 off read); the harness applies G-TC2, G-TC4, G-TC5 and G-TC7's bars and targets to the printed rows after delivery. Reword section 4's preamble, G-TC6 and section 12 so no gate is "run by" the blind author. The staked order stays.

## Should-fix

S1. No gate holds the staked start and the staked sector's free read together. W3(d32, off) = W3(q32, off) exactly (the identity at theta = 0) is what the staked MIRROR numerator's second term rests on, and the stake states it ("d32 off equals q32 off, seen") but gates it nowhere (G-TC3 is at L = 12 in q12a; G-TC5 reads swaps; G-TC7 (a) builds d32 from the same code that builds the start). A wrong d32 start would still read as a branch (MIRROR would fire SAME), which the text says convicts the instrument, so this is not a must; add the one comparison to G-TC5 or G-TC6: d32 off against q32 off within 1e-11 at L = 16, with its plant (d32 start built along +n), landing near 2.771e-4-scale differences or a byte count printed from a run off the staked points.

S2. G-TC6 compares W3 rows only. The alike pair's coincidence and the two swaps are printed on both instruments and cost nothing to compare; compare them within 1e-11 so a fault that leaves W3 alone and moves the symmetry shows.

S3. Section 15's paragraph that declines the J = 1/2 images claims "every one puts the images' m between -0.332 and -0.365", from q12a's shift taken as a function of theta q alone, a premise the stake itself measures to 1.4e-3 of the shift and which fails in principle where the singlet acts. The decision stands (the lead's to revisit); reword to "this mend's interpolation, whose premise is approximate" and note that the stake, once frozen, is a replay of the q32 curve at an unread charge, whose value to the programme is the lead's to weigh (R1, R2 and R3 each called draft 1 a REDRAFT for that reason).

## Verdict

FIX-FIRST. M1 needs the research lead's word; M2 is one rewrite. Neither changes a value, a region, a plant or the staked point.
