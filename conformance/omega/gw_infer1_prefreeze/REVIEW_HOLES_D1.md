GW-INFER-1, review of draft 1, lens holes, a reader on model family opus who had not seen the plan

Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 1, 867 lines) and `conformance/omega/GW_INFER1_SHEET.md` (274 lines). Checked where cited: `engine/kernel/SPEC_GOLDWORM.md` (sections 4, 6, 9, 10: lines 187-188, 265-268, 357-367, 463-487, 565-574), `engine/kernel/pinsgw.json` (cores S16, S32, S64, S32P with S32P at q 32, atoms 61), `engine/vendor/trace_engine/src/lib.rs` (has `reset`, line 103 and export at 188), RATCHET's `tests/wasm_vs_native.mjs` at HEAD. Tools: `Audit/prereg_audit.py` ADMITTED the draft; `Audit/prereview_check.py` PASSED it (its own arithmetic only). No engine was run. The magnitude arithmetic below is on the draw rule's bounds, not on any staked logit or time.

## Holes, in order of weight

### H1. Plant P10a's pass condition contradicts rule 3's expected answer: G10 goes red exactly when the kernel is slower (BLOCKS)

Where: `GW_INFER1_STAKE.md:397-401` (G10, P10a), with `:265-269` (rule 3 expected SLOWER) and `:629-632` (prereview SPEED-CELL).

What: P10a runs the rule 3 cell K-S against R-W (Node, S32) with each kernel pass doubled, and G10 "FAILS unless that cell reads separated with `|ln(r / 2)|` at or below the band L". Here `r / 2` is the undoubled kernel-over-R-W ratio, so the condition demands that K-S and R-W are NOT separated. Made-up outcomes: (a) K-S 1.4 times R-W (the seen 3.3 against 2.3 ms a byte), L = 0.05: doubled r = 2.8, `|ln 1.4| = 0.34 > L`, G10 red, all of rules 3 to 7 NOT-READ. (b) K-S equal to R-W, L = 0.05: r = 2, G10 green. (c) K-S 0.7 of R-W: G10 red. The gate passes only when rule 3 would read NOT-SEPARATED; the expected answer SLOWER is unreachable with a green G10.
Fix: plant the doubled work on a null pair (A doubled against A'), or compare against the same cell's own undoubled ratio: green when `|ln r_doubled| > L` in all three sessions and `|ln(r_doubled / (2 r_undoubled))| <= L`. Update the prereview row "P10a".

### H2. COLD's subnormal sector never reaches a logit: an FTZ producer reads equal on COLD (fix first)

Where: `:212` (COLD), `:449` (section 11 surprise), `:544` (M-EMPTY-SECTOR row); sheet `:110`, `:116-117`.

What: with `ut`, `v`, `az`, `ay` all scaled by `2^-64`, `hq` is near `2^-64`, `zc` entries at most `2^-64`, so `DOT(zc, hq)` sits near `2^-127` (subnormal, as staked). Then GELU of a subnormal `a` returns about `0.5 a` (TANH of a subnormal is exactly 0 by the sheet's EXP: `k = 0`, `p = 1`, `2/2 = 1`, `1 - 1 = 0`), and `a * yc[j]` with `|yc| <= 2^-64` is about `2^-192`, below the least subnormal `2^-149`: it rounds to a signed zero. So `c`, `e` and `DOT(v, e)` are signed zeros and every block's MLP adds `±0` to `x`. COLD's logits equal those of the same core with its MLPs removed, on a producer that keeps subnormals and on one that flushes them to zero alike (the sign of an added zero changes nothing while `x_i != 0`). The printed subnormal-product count is nonzero, so the section 11 surprise does not fire, and the core cannot convict the fault it exists for.
Fix: scale so the subnormal values travel into `x`: for example scale `ut` and `az` by `2^-64` only, leave `ay` as drawn and scale `v` up by `2^+120` (entries stay below `2^128`), so `c` carries subnormal-scale values and `DOT(v, e)` lifts them back to the residual's scale. Add a plant: B-JS with subnormals flushed to zero on COLD, which must change at least one logit (count printed before G7 reads COLD).

### H3. RATCHET's `lib.rs` does not refuse; the stake's refusal reading is written as if every producer refused (fix first)

Where: `:211` ("every producer that follows IEEE f32 refuses at the step at position 131"), `:218-219`, `:231-232`, `:236-242` (rule 1), against `SPEC_GOLDWORM.md:570` ("R-N and R-W (lib.rs does not refuse), the first step whose logits hold a non-finite value").

What: on HOT, R-N and R-W keep stepping after position 131 and write non-finite logits for steps 131 to 255 (the NaN sits in their cache row 131); K-S, K-J, H-R and B-JS write nothing for those steps. The two logits files differ in length and content by design. Rule 1 says "a refusing run compared by its refusal step" but does not say how a refusal step is read on a producer that does not refuse, nor that the non-finite tail of R-N and R-W is excluded. Made-up outcomes: (a) instrument compares files whole: EQ-NEW-DIFFERS fires on every HOT run although every producer meets SPEC GW5; (b) instrument reads the exponent-field test: ALL-EQUAL. The answer depends on an unwritten instrument choice. The sheet's comparer (`GW_INFER1_SHEET.md:238-240`) exits with an error on unequal lengths, so G4-backed comparison of a HOT file pair is an error, not a count.
Fix: copy SPEC GW5's per-producer refusal reading into rule 1; compare HOT runs on steps before the refusal step and after the next reset only (T7, with R-W's `reset` export and R-N's two processes); state that a length mismatch whose refusal steps agree is not a difference and one whose refusal steps disagree is EQ-NEW-DIFFERS, never a comparer error or NOT-READ.

### H4. A red G8 on one core: whole-rule NOT-READ or one cell unread? Two answers can both fire (fix first)

Where: `:254-263` (speed form): NOT-READ fires when "G8 for the arm" is red; the same paragraph lists "a red function gate on one core" as a cell not read with the answer over the cells read. G8 (`:377-391`) is defined per arm over all its cores.
What: made-up outcome: ORT's G8 red on S64 only, other three cores green and separated slower. Reading 1: SPEED-ORT-NOT-READ. Reading 2: SPEED-ORT-KERNEL-SLOWER over 6 cells, S64 listed. Both are licensed by the text.
Fix: define G8 per arm and core; a red core leaves that core's cells unread and listed; NOT-READ only when G1 or G10 is red or no cell is read. Say the same for rule 7 (`:292`).

### H5. G8's VOID floor is measured against the wrong reference: a small plant can turn the gate red by chance, and KS's floor is zero (fix first)

Where: `:377-391`.
What: the floor is "the TRUE graph run twice, and the batch graph against the with-past graph". A deterministic runtime run twice gives 0; KS has no batch or with-past pair, so its floor is 0 and no KS plant is ever VOID. The criterion the plant must beat is the distance TRUE-to-kernel (the tolerance-class gap, order `1e-5` on RATCHET's record), not the run-twice spread. A plant whose own effect δ is far below that gap gives a planted-to-kernel distance of the gap plus or minus δ, and in max-abs terms it can come out below TRUE's, so G8 is red on an arm that computes the right function: the arm is starved (M-BASELINE-STARVED) by its gate. Made-up outcomes: gap 1.2e-5, plant (b) moves logits by 3e-6: G8 red or green by the sign pattern; plant moves by 1e-2: green; plant moves by 0: VOID.
Fix: VOID a plant whose distance from TRUE is at or below the TRUE-to-kernel distance (or a derived multiple of it, stated before the read), and keep the run-twice floor as a printed check of determinism.

### H6. Plant P8 has no sector on KS (fix first)

Where: `:389-391`; KS is timed only on ungated cores (`:271-272`, `:378`) and its dense form exists only where `s` and `s2` are zero (`:162-172`).
What: P8 replaces the TRUE graph with plant (d) (gates dropped) on S32. KS cannot run S32 (gated) and on an ungated core (d) is the identity, so P8 on KS is either impossible or a no-op that cannot convict (M-PLANT-SECTOR).
Fix: for KS, P8 replaces TRUE by plant (c) (`wpe` rows 0 and 1 swapped) on S32Z, with its nonzero sector (steps 0 and 1 onward) counted.

### H7. One pooled band across rules 3 to 6 couples the rules: whether rten loads a graph changes rule 3's answer (fix first)

Where: `:313-317`, `:319-324`, sheet `:257-264`.
What: L is the maximum `|ln n|` over all 168 null draws of rules 3 to 6, so rule 3's Node cells are graded by the noisiest null anywhere, for example an ORT "step" cell in Chromium; a rule 6 cell going void lowers M and can lower L. The exchangeability that the bound rests on is asserted across a Node `gw.wasm` loop and 256 small ORT runs in a page, which are different regimes (the stake's own reason for giving rule 7 its own band). Made-up outcome: rule 3 Node ratio `|ln r| = 0.10` in all sessions; with rten's cells void L = 0.08 and the cell is separated, with them read L = 0.15 and it is not.
Fix: one band per rule and host (rule 3 Node, rule 3 Chromium, rule 4, rule 5, rule 6), groups frozen in the stake and passed to the sheet's `--group`, with each group's M and bound printed; state the bound per group (at 2 nulls x 4 cells x 3 sessions = 24, the bound is `6 / (25 x 26 x 27) = 3.4e-4` a cell).

### H8. Rule 7's cell set leaves out the bit-class competitor, and its unit is unspecified for ORT and RT (fix first)

Where: `:289-298`, `:302-303`.
What: COLD compares K-S against KS, ORT and RT only; R-W, the 43,659-byte engine loading the same 4.8 MB core, is "reported beside". The expected COLD-KERNEL-LEAST rests on module sizes of 14.8 MB and 77,911 B plus a larger dense file; the one arm that could beat or tie the kernel is outside the answer, so the answer is set by the choice of cells. Also "the first logits of the first byte" does not say which graph ORT and RT run (the batch graph at window 1, or the with-past graph at position 0) or what window KS gets.
Fix: add R-W as a fourth cell (band M = 4 x 2 x 3 = 24); name the graph and window for each arm's first logits.

### H9. Plant P9 does not test what G9 checks (fix first)

Where: `:392-395`.
What: G9's EXACT condition is on the server's log (each file fetched once per trial, unique URLs, cache disabled). P9 loads an arm twice in one context with the cache on and asks for a timing separation. A second load in a warm context is faster whether or not G9's log check works; the plant cannot convict a broken log check (M-CONTROL-CANNOT-FAIL).
Fix: P9 reuses one URL across two trials with the cache enabled; the log must then show a missing fetch and G9 must turn red. Keep the timing plant as a printed resolution line.

### H10. The blind evaluator's feedback loop is uncapped and fits the second instrument to the first (fix first)

Where: `:372-376`, `:409-419`, sheet `:272-274`.
What: each failed G7 tells the blind author the step and the first differing state of K-S; there is no cap on rounds and no record of which changes were made in response. After enough rounds B-JS is tuned to K-S's behaviour, and its independence (the stake's answer to M-LEGS-SHARE-A-FOOT, `:531`) is weakened in proportion. A G7 that never goes green makes rule 1 NOT-READ (`:239`) with no bound on cost.
Fix: cap the rounds (stated number), report the count and every diff of B-JS between rounds in the results, and state that a B-JS made green after round 0 counts as a witness "after feedback" in the M-LEGS-SHARE-A-FOOT row.

### H11. The hour stop is a branch with no answer (minor)

Where: `:338-341`, `:441-442`.
What: if part C or D's recomputed time passes one hour, "the run stops before the read and returns to the research lead". Rules 5 and 6 then have no answer that fires (NOT-READ lists gates, no cell, or the precondition).
Fix: name it in NOT-READ ("stopped by the hour bound"), or list it as a stop that the research lead answers by amendment.

### H12. Nulls are taken after the real read: drift between them is not in the band (minor)

Where: `:305-311`.
What: the 6 real blocks A B B A run first, then the A A' A' A blocks, then B B' B' B. A load or frequency change over the part lands in r and not in n (or the reverse). The band then does not grade the real read in its own regime (M-IDLE-CALIBRATED-TIMEOUT in kind).
Fix: interleave real and null blocks (for example A B B A, A A' A' A, B B' B' B repeated six times).

### H13. G5 cannot fail on R-N, and the step index on refused runs is unstated (minor)

Where: `:366-368`, `:231`.
What: R-N runs T4 and T7 as two processes, so its tail starts fresh by construction and P5 (host skips `gw_reset`) has no R-N form. On HOT, T7's logits file omits steps 131 to 172 for refusing producers, so "steps 173 to 255" must be read by step index, not file offset.
Fix: say G5 on R-N checks the split, not a reset; say indices are steps from the run's `.json`.

### H14. G4 has no length-mismatch plant (minor)

Where: `:362-365`, sheet `:238-240`.
What: the sheet's comparer errors on unequal lengths, which is the HOT case (H3); G4's four planted pairs never exercise it.
Fix: add a fifth pair (files of 131 and 256 steps) with the agreed output (error for `cmp.mjs`, refusal-step comparison for the instrument).

## Rules: made-up outcomes and the answer that fires

- Rule 1. (a) All producers equal on 189 runs in 3 sessions, gates green: ALL-EQUAL. (b) K-J differs from K-S in one bit on GI_7_61/T5 session 2: DIFFERS. (c) R-N not built: NOT-READ. (d) HOT, R-N writes NaN tail: DIFFERS or ALL-EQUAL by instrument choice (H3). Exactly one fires except (d).
- Rule 2. (a) all page digests equal: ALL-EQUAL. (b) K-J/C fails to instantiate (1786 pages in a page): NOT-READ. (c) one digest differs: DIFFERS. Exactly one fires.
- Rules 3 to 6. (a) 8 cells, all separated slower: SLOWER (with G10 green only if H1 is fixed; as written G10 is red and NOT-READ fires). (b) 4 cells slower, 4 not separated: MIXED. (c) none separated: NOT-SEPARATED. (d) ORT G8 red on one core: NOT-READ or SLOWER over the rest (H4). Exactly one fires except (d); (a) is unreachable as written.
- Rule 7. (a) KS, ORT, RT all separated above K-S: LEAST. (b) RT not built, KS and ORT above: LEAST over two cells (listing of unread cells not stated for rule 7). (c) KS below: NOT-LEAST. (d) KS above, ORT not separated: NOT-SEPARATED. Exactly one fires.

## What is missing

- No cell times the new weights. Every speed cell is a pinned core or its ungated twin; the GI sweep (q from 1 to 64, atoms from 1 to 192), COLD and ZEROS are never timed, and subnormal arithmetic is where x86 timing can move. The question is "different sets of weights against other inference options".
- G8 is an order, not a bound: it is green for any function nearer the kernel than the smallest non-void plant. A KS or ORT graph with a different eps, attention scale or GELU form can pass it. The printed "smallest non-void plant" should be compared with the batch-against-with-past spread and stated as the resolved fault size before the timing is read.
- Rule 3's NOT-READ precondition names EQ-PAGE; rules 4 to 7 have no equality precondition on the kernel arm in the page beyond G10. Say whether G10's digest match is the precondition there.
- The ORT and RT graphs' own correctness against SPEC section 4 rests only on G8. A test that the batch graph and the with-past graph agree to the measured floor on every timed core is listed as the floor but not as a gate.
- No gate on load: `/proc/loadavg` is recorded but a part under a load near 20 (KBENCH-1 run 1) is read. State a stop or a rerun rule.
- Rule 7 does not say its unread arms are listed (rules 3 to 6 do).
- `chance.*` lines are all "missing"; the audit admits this, the research lead's practice is cited; no hole, recorded.

## Verdict

fix first
