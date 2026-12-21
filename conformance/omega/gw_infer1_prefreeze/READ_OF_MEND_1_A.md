GW-INFER-1, independent read of mend 1 (draft 2), a reader on model family sonnet

Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 2, 1,189 lines), `conformance/omega/GW_INFER1_SHEET.md` (307 lines), the four reviews of draft 1 (holes, relational, bars, feasibility), `SESSION_NOTE_D1.md`, section 20's "Mend 1" table (54 rows). Records opened where a point turned on one: `engine/kernel/SPEC_GOLDWORM.md` (the plant table, section 9's sequences, the EXP definition at 223 and 246), `PROCESS.md` sections 3 to 5. Tools run: `python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md` (with its note that 78 of 110 misfits have no contact keyword); `Audit/prereview_check.py` prints `PASSED` (its own arithmetic only). No engine was run on any weights, nothing was timed, no two engines' outputs were compared, no dataset was fetched. The one computation made is arithmetic on the sheet's EXP polynomial alone (hole 1 below), off every staked logit and time: 200,000,000 random reduced arguments in [-0.3466, 0.3466] through the sheet's Horner chain in Node, scratch scripts at `/tmp/claude-0/s/198441886345/scratchpad/study-fwd/kernel.gw.infer1/mendread/c7.mjs` and `cn.mjs`. A second reader's file `READ_OF_MEND_1_B.md` sits untracked beside this one; it was not opened.

## (1) Is every hole answered in the text itself

Opened row by row against the text: yes for 53 of 54 rows. The text itself (not only the table) carries: G10a/G10b with P2, P14, P10b (section 8) for the P10a hole; COLD rescaled with four counts and P7b (sections 4, 8, 11); the refusing-run reading (section 6); per-core G8 with the three-term floor and the ten-times VOID (sections 6, 8); P8 on KS as plant (c) on S32Z; groups frozen per rule, host and regime (section 7); R-W as rule 7's fourth cell and each arm's first logits named; P9 and P9b with process ids; the cap of three exchanges and "not an independent foot" (G7); the hour stop on every part and "stopped by the hour bound" in every NOT-READ; interleaved real and null blocks; G5's R-N rows stated as a split check and indices read as steps; G4's fifth pair; `gwrun` (section 3); the underived table (section 10); one `chance.ANSWER: missing:` line per answer; one expected answer for rules 5 and 6 (MIXED); G5, G11, G12 in the NOT-READ lists; M recomputed from cells read; the disk probe; the commit policy for logits; the timer, placement and steal; rule 8 for the weights' values; the instrument-development rule (section 18, with G0); ABG-1's region named (sections 14, 16, 17). I recomputed the stake's own arithmetic and it holds: 1,736 steps and 444,416 logits a core, 11,554,816 over 26 cores; HOT's 1,069 (5 x 131 + 200 + 131 + 83); 189 runs; 11,828,480 logits and 47.3 MB; the chance 6/((M+1)(M+2)(M+3)) at M = 42, 36, 24, 6 (7.05e-5, 1.09e-4, 3.42e-4, 1.19e-2); C(12,6)/C(36,6) = 924/1,947,792 = 4.74e-4; the cell counts of rules 3 to 8; the seeds' ASCII; the cost sum (about 3.15 h a session by the parts listed, stake says 3.3).

The one row whose fix is answered in the text but whose own stated consequence is not carried through is row 22 (the seal): see hole 2. Row 40 (P2's landing 256) is kept with a stated reason and the plant stands, since a count above 0 convicts.

## (2) Did a mend weaken a rule, move a bar toward a seen number, or open a new hole

No rule was weakened and no bar was moved toward a seen number: every band is measured by rule, the seen figures (3.3 against 2.3 ms a byte, the jitter) set nothing, and the underived table names each choice beside the figure it was set near. Expected answers for rules 5 and 6 (MIXED) and 8 (VALUES-MOVE) are reasoned from the stake's own mechanism, not from a run. The mend opened or left open the following (details in the holes list):

- A plant that cannot convict (hole 1, present since draft 1 and missed by all four reviewers and the mend): P7.
- A seal the commit policy undoes (hole 2, created by row 22).
- A sheet that states the separation rule (hole 3, the mender's chosen option (a) against PROCESS.md rule 2's wording).
- Wording points that change no criterion (holes 4 to 9).

Not found: two answers that can both fire (the answers of each rule are ordered and exclusive; the prereview branch blocks match them, in the same order); an unreachable expected answer (every expected answer has a row that reaches it); a comparator given less than its best (ORT and RT get the with-past graph, one thread each and the kernel one thread, KS is timed on its own window regime; this is stated as a regime and listed as not claimed beyond it).

## (3) Does the stake still ask what the research lead asked; does the sheet give no values and state no rule under test

The stake still asks the lead's question: the kernel's GoldWorm lane (gw.wasm, kernel.wasm) on weights other than its four pins (23 new cores, 3 of them a trained skeleton with a drawn object), against RATCHET's trace engine, RATCHET's in-browser page engine, ONNX Runtime Web and the lead's rten fork, in Node and in a page, with equality in bits inside one class and time, cold start and size beside the others. The reading of the lead's words is listed for the lead to overrule (section 17). One thing the lead may find missing: dense GoldWorm v6 itself cannot run on the kernel (no slot), so "different sets of weights" are traced cores; the stake says so in its reading and edges.

The sheet gives no result value, no expected answer, no cell list, no engine under test, and no registration name in its title; its seeds and constants are inputs the blind author needs. Its section 6 reads in step with SPEC_GOLDWORM on the points checked (EXP, TANH, GELU, LN, CODE, the order of one step). It does state the separation rule: section 9 defines "separated" (`|ln r| > L` in all three sessions with one sign), `L` as the maximum over null ratios, and `bound = 6 / ((M+1)(M+2)(M+3))`. That is the decision rule of rules 3 to 8 and the stake's derived chance, nearly verbatim. The stake's section 9 defends this ("arithmetic on files", the feasibility reviewer's option (a)); PROCESS.md rule 2 says the sheet "does not state the rule under test". Hole 3.

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md`.

## Holes, in order of weight

### 1. Plant P7 cannot convict: one unit in the last place of `C7` changes no EXP result (BLOCKS)

Where: stake section 8, G7, "Plant P7: one constant of B-JS's EXP (`C7`) one unit in the last place off in a copy; G7 FAILS if no logit differs. Nonzero in: every EXP call whose reduced argument is not 0, so every step's softmax"; also section 14's M-PLANT-OBS row and the plant-sector rule of section 8. (In draft 1 too; no reader raised it.)

What: the sheet's EXP evaluates `p = 1 + r*(1 + r*(C2 + r*(C3 + r*(C4 + r*(C5 + r*(C6 + r*C7))))))` with `|r| <= ln2/2`. `C7` enters as `r*C7` (at most about 7e-5), added to `C6` (about 1.4e-3, whose unit in the last place is about 1.2e-10); a change of one unit in `C7` moves `r*C7` by about 5e-12, which the rounding at `C6 + r*C7` absorbs, and what survives is multiplied by `r^5` before the last rounding of `p` (unit 6e-8). Run on the sheet's chain with f32 rounding at each operation, with `C7` and `C7 + 1 ulp`: 0 differing results in 200,000,000 random reduced arguments. Per-constant rate of changed results over 20,000,000 arguments each: C2 3.0e-2, C3 1.9e-3, C4 1.4e-4, C5 1.0e-5, C6 1.5e-7, C7 0. A run has about 7,700 EXP calls a step (4 heads x 6 blocks x the window, plus 768 x 6 TANH calls), so about 2 million calls a sequence and about 40 million over G7's 20 runs; at a rate below 5e-9 the expected number of changed results is under 0.2. The stake's "nonzero in every EXP call" is a count of calls the constant enters, not of results it moves. As staked, P7 is expected not to be convicted by a correct B-JS, and "a plant FAILS (the gate is red and the step stops) if the gate does not convict it" then stops the run at G7 on a green instrument; rule 1 is NOT-READ and every later rule with it.

Fix: name a constant whose one-unit change moves results at a count the gate can read (C3 at 1.9e-3 a call gives about 76,000 changed results over G7's runs; C2 more), state "nonzero in" as the count of EXP calls whose result changes (printed on S32/T1 before G7 reads it, as section 8 already does for other plants), and keep the rule that a plant whose count is zero is replaced before the gate runs. No other plant in section 8 has this fault on the checks made (P1, P3, P5, P6, P11, P12, P2's bit 30 of a `wte` entry, P7b, P8, P9, P9b, P10).

### 2. The seal of rule 4's and rule 7's numbers is undone by the commit policy (BLOCKS)

Where: stake rule 4 and rule 7 ("Sealed ... go only to a sealed file kept in the run's scratch and in a bank ref, its sha256 committed"), section 7 ("the committed record holds ... the raw timing files"), section 18 ("raw timing files and gate outputs in `conformance/omega/gw_infer1_runs/`"), G10b ("the blind author's `cmp.mjs timing` ... same groups, M, L, ratios"), sheet section 9's output (every cell's `median_A`, `median_B`, `ln_r`).

What: the seal exists so that the trace engine over the page engine (warm: R-W over KS at q 16, 32, 64; cold) stays unread until the research lead rules (M-RESERVE-BREACHED; ABG-1's S1, S2). The committed raw timing files of rule 4's cells and of rule 7's KS and R-W cells hold the per-pass milliseconds of the KS and R-W arms; the medians and ratios are computable from them by anyone. Rule 7's group COLD holds the sealed cells and the printed ORT and RT cells in one group, so a group-level `cmp.mjs timing` output prints all four cells' medians. The text seals the numbers and commits the data they come from.

Fix: say that the raw timing files of rule 4's four cells and of rule 7's KS and R-W cells, and every `cmp.mjs timing` and instrument output that prints their medians or ratios, go to the sealed file with them (digests committed); the committed raw timing files hold the other cells; the COLD group's sealed cells are computed in the sealed output only, with the group's `L`, `M` and bound printed. This changes no rule, answer, bar, gate or plant, but it changes what the seal covers, so it is a text change before freeze.

### 3. The sheet states the rule under test (BLOCKS under PROCESS.md rule 2; the lead may rule otherwise)

Where: sheet section 9 (`separated`, `L`, `bound`, the three-session same-sign condition), stake section 9 ("It defines the timing statistics, including 'separated' and the bound, as arithmetic on files"), mend row 44 ("kept"), PROCESS.md section 5 rule 2 ("does not state the rule under test, because ... A5's stated the fix").

What: the separation condition and the bound are rules 3 to 8's decision and the stake's derived chance. The mend chose the first of the two options the feasibility reviewer gave. The sheet then also states the null design (`nullA`, `nullB`, plants not entering `M` or `L`). The blind author learns the stake's statistic, not any expected answer or cell list, so blindness of the evaluator is not affected; the rule's letter is.

Fix: either the lead rules in the freeze record that a statistic computed on raw files is not a rule under test (and the stake's section 9 says so as a ruling), or the sheet asks only for the medians, `ln r`, the group maximum and `M`, and the instrument decides. This is the lead's choice; it changes no rule of the stake.

### 4. G8's clause (ii) cannot fail once a plant is non-void; the gate's content is clause (i) (does not block)

Where: stake section 8, G8: "Green when (i) at least one plant (a) and one plant (b) are non-void ... and (ii) for every non-void plant `d(plant, kernel) > d(TRUE, kernel)`".

What: a plant is non-void when `d(plant, TRUE) > 10 x max(t1, t2, t3)`, and `t3 = d(TRUE, kernel)`. Max-absolute difference is a metric, so `d(plant, kernel) >= d(plant, TRUE) - d(TRUE, kernel) > 9 t3`; (ii) holds by the triangle inequality. G8 can fail only through (i). P8 still convicts (the TRUE graph replaced by plant (d) or (c) makes `t3` large and (a), (b) void, so (i) fails). The sentence "a green G8 says this arm resolves the sign of one unit's code and one atom index at ten times its own distance from the kernel" is exact. Fix (wording): state that (ii) follows from the VOID rule and is printed as a check; no criterion changes.

### 5. G4(b) with an unequal pair (does not block, wording)

Where: section 6 ("unequal refusal steps are a difference ... never a comparer error"), section 8 G4(b) ("the two comparers' counts are equal; EXACT"), sheet section 8 (error on unequal lengths).

What: if two producers refuse at different steps on a core, the instrument reads DIFFERS before it compares; the blind `cmp.mjs` run on the two normalised files of unequal length exits with an error and has no count to equal the instrument's. G4(b) is then not defined on that pair, and a red G4 would make rule 1 EQ-NEW-NOT-READ (listed first) in front of the DIFFERS that the stake wants printed.
Fix (wording): say that for such a pair the two comparers agree when both refuse the pair (error in both) and G4(b) is read on the pairs with equal normalised lengths; rule 1 prints DIFFERS for the pair.

### 6. B-JS's cost arithmetic leaves out the BigInt hashing (does not block)

Where: stake section 10 ("an arithmetic 10 to 50 ms a step (about 3 million rounded operations a step)"), sheet section 2 (BigInt).

What: each step makes 6 blocks x 768 units x 2 pools x 4 terms = 36,864 hashes. At a few microseconds a BigInt `mix` this is of the order of 0.1 s a step, which the estimate does not carry (the codes depend only on layer, side, unit, term and `atoms`, so a cache would remove it, but the sheet does not say to). J1 to J3 hold 63 runs each; the hour stop (section 7) returns the run to the lead if the recomputed estimate passes one hour, and rule 1 would then be NOT-READ for session 3. Fix (wording): carry the hashes in the estimate or say the author may cache codes by key; the stop rule already bounds the cost.

### 7. The GATE group's null pairs have no label in the sheet's format (does not block, wording)

Where: section 8 G10a (instances A, A', A'' and nulls A/A', A/A''), sheet section 9 (nulls only as `nullA` = A against A2 and `nullB` = B against B2; plants as P against A), section 8 G10b ("the blind author's `cmp.mjs timing` gives the same groups, M, L ... EXACT").

What: the second null of each GATE core (A against A'') and the absence of a `real` pair need a mapping into the sheet's arm labels (for example `nullB` with `B` = A and `B2` = A''); the instrument holds the map by section 9's last sentence but this one is not written. Also section 7 says a wrong digest "voids the cell in that session" while the sheet voids the pair (the real pair stays readable when only a null pair is void). Fix (wording): write the mapping and the void scope once, as the sheet has them.

### 8. G10b's pass condition depends on a doubled pass being twice a single pass in time (does not block)

Where: section 8 G10b ("the median over its 12 draws of `|ln r_P2 - ln 2|` at or below the GATE band `L`").

What: the derived chance 4.74e-4 holds for a false red when the 12 deviations are exchangeable with the 24 nulls. A second pass run right after the first is warm in ways the single pass is not; a systematic deviation from `ln 2` of a few hundredths against a band of a few hundredths (the seen warm jitter) turns G10b red and every speed rule NOT-READ, with no fault in the timer. The stake says "if a doubled pass is truly twice the work"; it does not derive that it is. The plant stays a gate that can fail and the failure is a stop with an amendment path, so this is a risk the lead may weigh, not a text defect; the P14 and P10b rows already print the resolution.

### 9. Smaller points (do not block)

- Section 3 gives plant flags for the ONNX generator only; KS's plants (a), (b) and (c) need flags on the safetensors writer, which the stake does not name.
- `COLD-NOT-SEPARATED` is "otherwise" and so also holds mixed readings such as KS above, ORT separated above, RT not separated; the unread and non-separated arms are listed with it, as rule 7 says.
- The sheet's must-not-open list names GoldWorm and kindscope; mend row 44 keeps it and says why.

## What is missing

- The count of EXP results a plant changes, named as the gate's "nonzero in" for P7 (hole 1).
- The scope of the seal over raw timing files and group outputs (hole 2).
- The lead's ruling on whether the sheet's timing statistic is a rule under test (hole 3).

## Verdict

fix first. Holes 1 and 2 change what a plant must do and what the seal covers; hole 3 needs the lead's ruling or a change to the sheet. Everything else in the mend stands as written: no rule weakened, no bar moved toward a seen number, every reviewer's hole answered in the text, the audit admits it. After holes 1 to 3 are applied and re-read, the text can be frozen with a status-lines-only commit; holes 4 to 9 are wording and change no criterion.
