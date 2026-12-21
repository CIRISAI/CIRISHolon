GW-INFER-1, review of draft 1, lens bars, a reader on model family sonnet who had not seen the plan

Stake read: conformance/omega/GW_INFER1_STAKE.md (867 lines) and the sheet's opening. Tools run: `python3 -B Audit/prereg_audit.py` prints `ADMITTED GW_INFER1_STAKE.md` (plus its note that 78 of 110 misfits have no contact keyword); `Audit/prereview_check.py` prints `PASSED` ("its own arithmetic is consistent; this is not a review") and a note that 32 numbers with a unit sit outside a numbers block. No engine run, nothing timed. All arithmetic below is off the staked points.

## Holes, in order of weight

### 1. The P10a pass condition cannot be met if the kernel is slower than R-W, which the stake expects. BLOCKS
Where: GW_INFER1_STAKE.md:399-401 (G10, plant P10a), with :265-270 (rule 3 expected KERNEL-SLOWER, seen ratio 3.3/2.3 = 1.43) and :632.
What: P10a doubles K-S's pass on the rule 3 cell (K-S, Node, S32) and "G10 FAILS unless that cell reads separated with |ln(r / 2)| at or below the band L". The undoubled ratio r/2 is the kernel's true ratio to R-W, expected 1.43 (|ln| = 0.36 on the seen numbers). L is the largest of 168 null |ln n| values; the seen warm jitter (IQR over median 0.0036 in Node, 0.0257 in Chromium) puts L at a few hundredths. So |ln(r/2)| <= L fails for the reason the stake expects (the kernel is slower), and G10 goes red on a working instrument. G10 red makes all four speed rules NOT-READ (:257).
Fix: compare the doubled cell with the same cell's own undoubled ratio in the same session: pass when |ln(r_doubled / r_undoubled) - ln 2| <= L, and the doubled cell reads separated. State that the plant is a change to a copy and which session's r_undoubled it uses.

### 2. The derived false-separation chance does not follow from its premise. BLOCKS (as a text fix)
Where: :69 and :319-324 (section 7, "The chance of a false separated, derived").
What: the formula 6/((M+1)(M+2)(M+3)) is right for 3 draws exchangeable with M nulls (recomputed: 1.2213e-6 at M=168, 3.42e-5 over 28 cells, 7.52e-4 at M=18). The premise is not: (a) the 168 nulls come from 28 cells of two runtimes, two hosts and two regimes with different spread (seen 0.0036 warm Node, 0.0257 warm Chromium, 0.0635 fresh), so a cell's draws are not exchangeable with the pool. For a cell as noisy as the pool's worst, only its own 6 nulls (2 per session x 3) bound it: 6/(7 x 8 x 9) = 1.2e-2 a cell, 0.33 over 28 cells. (b) The three sessions share one container, one build, one placement and one thermal history, so a cell's three draws are positively correlated, and the same-sign condition does not repair that. (c) ln r mixes two arms' noise and each null one arm's; this is conservative, but the stake presents the figure as derived, not as an assumption.
Fix: state the figure as conditional on exchangeability and independence across sessions, say that neither is measured, and give the own-null figure 1.2e-2 a cell beside it. Or add a measured check: print each cell's own |ln n| beside the pooled L and list any cell whose own nulls exceed L.

### 3. No list of underived numbers, and several counts were chosen with seen jitter in view. BLOCKS (the stake form requires the list)
Where: :305-316 (design), :338-342, :427-442, :72.
What: the form asks every bar either derived with file:line, measured by a rule fixed in the stake, or listed as underived for the research lead. The stake derives the band (measured by rule) and the false-separation formula, and lists nothing as underived. Chosen counts with no derivation: 3 warm-up passes, 12 timed passes a block-set, 6 blocks, 3 sessions, 12 trials, a window of 256 bytes, an assumed 2 s ORT/RT pass bound (:437, "not on the record"), 8 VOID replacements, nice 19, `taskset -c 3` and `2,3`. The warm-up of 3 and the pass counts follow the seen first-call slowdown (225.40 against 141.20 ms, 262.61 against 142.71 ms: 1.60 and 1.84) and the seen IQR; the stake says "seen" for the slowdown (:311) but not that the counts were chosen with it in view.
Fix: add a table "Underived, for the research lead" with each number, its source in the stake, and the seen figure it was set beside; say that no tolerance or bar was read off a seen result (true of the band) and that counts are cost-bounded choices. Add that the 3-pass warm-up is checked by the printed warm-up times, and say what is done if the third warm-up pass is still more than the band above the median (the stake has no rule).

### 4. NOT-SEPARATED has no stated resolution; the band is never shown to separate the expected effect. BLOCKS
Where: :313-317, :399-401, :632-633 (prereview SPEED-CELL), M-SORTS-NOT-SEPARATES row at :545.
What: the table separates "the same module twice" (0) from doubled work (ln 2 = 0.69). The expected effects are smaller (kernel over R-W 1.43, ln 0.36; rules 5 and 6 unknown). P10b (3.1 % more work) "decides nothing". So SPEED-*-NOT-SEPARATED reads as "no difference" with no statement of the smallest ratio the band could have separated. If L exceeds 0.36 the expected answer is unreachable and nothing in the gates says so.
Fix: print, with every speed answer, L and exp(L), the smallest ratio that the cell could separate. Add a plant of about 1.4 times the work (two resets inside the 256-step window, or 100 steps repeated) that must separate in all three sessions; or rule that an answer is SPEED-*-NOT-SEPARATED only when exp(L) is below a bar the stake names.

### 5. G5 (and G11 on the speed rules, G2 on rule 3) is in no NOT-READ list. BLOCKS
Where: :239 (EQ-NEW-NOT-READ lists G1, G2, G3, G4, G7, G11), :248 (EQ-PAGE: G1, G6, G11), :257 (speed: G1, G8, G10), :292 (COLD: G1, G9, G10, G8).
What: section 8 says a red gate means no rule it serves is read, but G5 (reset) is served by no rule's answer text, and G11 (regime) is absent from the speed rules and COLD. A red G5 reaches no branch of the answer lists, though the prereview block's generic "gates red" would catch it.
Fix: add G5 to rule 1 and rule 2 (and rule 3 to 7 since each timed pass uses reset), G11 to rules 3 to 7, G2 to rule 3.

### 6. Rules 5 and 6 name no answer as expected, and the chance lines are per rule, not per answer. NON-BLOCKING (fix with the mend)
Where: :61, :279-286, :62-68.
What: "expected: ... SPEED-ORT none favoured; SPEED-RT none favoured" is not one of the rule's listed answers; the form wants exactly one expected answer per rule and a chance or `missing:` for each answer (CHECKLIST.md:13, PROCESS_FORWARD.md:48). The chance lines are wildcards (`chance.EQ-NEW-*`), one for all answers of a rule. The reason given ("the research lead's practice since HAND-CARRIER-1") is in the workflow's own wording (study-forward.js:246) and is acceptable, but the stake names HAND-CARRIER-1 without a file and line.
Fix: name one expected answer for rules 5 and 6 (the stake's own reason for "score" points to KERNEL-SLOWER on four cells and none on the other four, which makes MIXED the expected answer; say so), write one `chance.ANSWER: missing: ...` line per answer, and cite the record for HAND-CARRIER-1's ruling (the string is in study/forward/WEAK_LINKS.md and land-all-NOTES.draft.md; the ruling's own file is not named).

### 7. M is fixed at 168 and 18 though cells can be unread or VOID. NON-BLOCKING
Where: :69, :313-316, :262-263, :384-386.
What: the band and the chance use M = 28 x 2 x 3. The stake lets cells go unread (rten refusals, red G8 on a core), which lowers M and raises the chance; a replaced plant does not change M. The 7.5e-4 for rule 7 is per cell; over three cells it is 2.3e-3 and the stake does not say so.
Fix: define M as 2 x cells read x sessions and print it with each answer; give rule 7's chance over its cells.

### 8. Cost arithmetic: one figure disagrees with the record. NON-BLOCKING
Where: :433-435.
What: "a run is under 1.1 s on S64" at the seen 3.3 ms a byte. The recorded R-W times scale S64/S32 = 679.4/426.9 = 1.59 (read-lane.json, gate_gw/logs/wasm_vs_native.log), so the kernel on S64 is about 3.3 x 256 x 1.59 = 1.34 s. Everything else recomputes: cells 8+4+8+8 = 28; 84 passes a cell (12 warm-up + 24 + 24 + 24); rule 3 about 65 s a cell; rule 5 and 6 16 cells x 122 s = 33 min; rule 7 3 x 72 x 2.5 s = 9 min; timing 9+3+33+9+2 = 56 min; total 60 + 3 x (20 + 56) = 288 min = 4.8 h, "about 5 h". Part E's "about 20 min" is not affected (most cores are q = 32).
Fix: write 1.4 s for S64 and say the equality estimate is 189 runs at 0.85 to 1.4 s.

### 9. The recorded logit count the stake restates contradicts the stake's own sequence table. NON-BLOCKING
Where: :243, :461, :473 (3,817,472 logits); the record is engine/kernel/gate_gw/STEP2_RECORD.md:10 and STEP3_RECORD.md:11.
What: STEP2_RECORD.md:10 says "12 runs of 256 steps and 4 of 200, 256 logits each". That is (12 x 256 + 4 x 200) x 256 = 991,232 logits (the number GW2 in STEP1_RECORD.md also gives), not 3,817,472 (= 58.25 files of 65,536). The stake carries the larger figure through section 12 as a "seen" number and copies the sibling session's. It sets no bar, but a number printed in a stake that its own G4 arithmetic (65,536 logits a 256-step file) contradicts.
Fix: print "16 pins, 3,872 steps, 991,232 logits a producer by this stake's own table; the records print 3,817,472" and flag it for the research lead, or drop the count. Taken as generated, not re-derived: say that.

### 10. G8 can turn red on every ORT, RT and KS core by construction. NON-BLOCKING (a risk the mend can bound)
Where: :377-390.
What: plants are one unit of 192 in block 0. If the effect of one unit on the logits is at or below the measured floor (two TRUE runs, batch against with-past), all nine tries are VOID and G8 is red, so ORT, RT and KS cells and COLD are NOT-READ. Nothing in the stake or the record bounds a unit's effect on a logit against the floor (the record has only step-0 counts of logits changed, e.g. GWP3 250 of 256, no sizes).
Fix: add a ladder after the ninth VOID: the same plant over a whole block's side (192 units), and say which is the smallest fault the gate resolves; the stake already prints that size.

### 11. COLD does not say where the unit codes for ORT and RT are made. NON-BLOCKING
Where: :178 ("computed by the host's hash from the core"), :289-298.
What: if the page computes Zc and Yc at load, its time enters the ORT and RT cold times; if the Node generator writes them into the graph file, it does not, and the file is larger. The expected COLD-KERNEL-LEAST depends on which. Rule 7 times "first fetch to first logits" but the stake does not say that every arm's fetched files are those baked beforehand.
Fix: say the codes are baked into the `.onnx` files by the Node generator, the page does no hashing, and G1 names those files by sha256.

### 12. Prereview branch ids differ from the rule answer names. NON-BLOCKING
Where: :646-654 against :56-59.
What: one speed block is shared by four rules and its ids (SPEED-KERNEL-SLOWER, SPEED-NOT-READ-NO-CELL) are not the stake's answers (SPEED-TRACE-KERNEL-SLOWER and the like). The checker passes it (it did not check the prose).
Fix: one branches block a rule, ids equal to the answer names; one new branch id (NOT-READ-NO-CELL) is not an answer in :56-59, so either add it to the answers or fold it into NOT-READ.

### 13. P2's landing count and the prereview row. NON-BLOCKING
Where: :357-359, :617-618.
What: P2 flips bit 30 of wte row 65 entry 0, so logit 65 changes at about every step and every later step through the embedding of byte 65. On T1 that is far more than 256 logits (the sibling's control, a different entry, changed 51,154 of 65,536). "lands 256" and "reads [256, 65536]" are a lower end, not the landing.
Fix: print the count on S32/T1 before G2 (the stake already says so) and put that count in the block.

## Checked, no hole

- Counts: 27 cores (4 + 10 + 1 + 1 + 1 + 4 + 3 + 3), 189 runs a producer, 20 G7 runs, 28 speed cells, 168 and 18 nulls.
- G4's all-inverted pair: 256 steps x 256 = 65,536 logits x 32 = 2,097,152 bits.
- HOT: `0x7F61B1E6` is 3.0000000054977558e38 in f32; two of them add to 6e38, above the f32 maximum 3.4028e38, so the norm's sum overflows at the second add. COLD's exponent shift keeps every nonzero entry above 2^-126 (smallest nonzero |v| x 2^-3 is 2^-26, times 2^-64 gives 2^-90); the subnormal products are asserted by count printed before use.
- The seen lists: every one of the 164 items in the "seen" arrays of the Read returns (gap-bridge, gap-priorart, gap-runtimes, read-lane, read-lessons+forms, read-machine, read-options, read-proofs, read-ratchet, validate) is present in the stake's appendix (checked by code on the first 60 characters of each). RATCHET commit 37c3fe90: its table (4 of 4 cores, 16 of 16 pins, 3,817,472 logits, 12 wasm runs, 51,154 of 65,536, 3.3 against 2.3 ms a byte, SwiftShader gate_arith 125,641,694 cases over 73 operations, 14 of 14 plants) is in section 12.1; its test file prints ms_per_byte from `performance.now` and its HOLD.md row change is named. The sealed range 84,000,000 to 89,999,999 covers PATH-2's slice that the critic found missing from the brief.
- Cited records that exist where named: SPEC_GOLDWORM.md:574-575 (speed decides nothing), Paid2.lean:15-17, KBENCH1_STAKE.md table row M1, PRIOR_ART.md rows 90 (Amdahl), 422, 425, 427, 429, 430, 453-454 (QUDA, Feltor), 41-50 (Stapleton), pinsgw.json has `gw-logits`.
- Not checked: the soundness of the lane's records (taken as generated, the stake says so), Lean (not installed), the sheet beyond its opening.

## What is missing

- A list of underived numbers (hole 3).
- A stated resolution for every NOT-SEPARATED answer and a plant near the expected effect (hole 4).
- One expected answer for rules 5 and 6 and a `chance.ANSWER` line for each answer (hole 6).
- G5 and G11 in the NOT-READ clauses (hole 5).
- A check that each cell's own nulls sit inside the pooled band (hole 2).
- A decision on the recorded 3,817,472 (hole 9) and on where ORT and RT unit codes are made (hole 11).

## Verdict

fix first
