GW-INFER-1, independent read of mend 3 (draft 4), a reader on model family sonnet

Read in full: `conformance/omega/GW_INFER1_STAKE.md` (draft 4, commit `3ff880a34`, 1,404 lines, the working tree equal to it; the stake block, sections 1 to 20 with the Mend 1, Mend 2 and Mend 3 tables, and the appendix), `conformance/omega/GW_INFER1_SHEET.md` (unchanged since draft 3; its sections 9 and 10 on voids, pairs and output fields re-read), `READ_OF_MEND_2_A.md` and `READ_OF_MEND_2_B.md` (every hole and missing item), `SESSION_NOTE_D2.md` as corrected, and the diff of the stake from draft 3 (`b792ca0cb`) to draft 4. Records opened where a point turned on one: the fork's `Makefile` and `tools/optimize-wasm.sh` in the Read step's checkout at `753d1fdb` (scratch `study-fwd/kernel.gw.infer1/dl/rten-src`, existence and wording only). No engine was run, nothing was timed, no two outputs were compared, no dataset was fetched. Arithmetic checked on the stake's own definitions, off every staked logit and time: the false-separation figures (`6/((M+1)(M+2)(M+3))` at M = 42, 36, 24, 6 gives `7.05e-5`, `1.09e-4`, `3.42e-4`, `1.19e-2`), `C(12,6)/C(36,6) = 924/1,947,792 = 4.74e-4` (and that the median condition is necessary, so it is an upper bound), the work count (6 x 256 + 200 = 1,736 steps, 444,416 logits, 11,554,816 over 26 cores; HOT 5 x 131 + 200 + 214 = 1,069), the group sizes, `P10b`'s 3.1 %, part H's 288 trials x 4 s = 1,152 s, the session sum (208 to 249 min) and the total (11.5 to 15.5 h).

## (4) The audit

`python3 -B Audit/prereg_audit.py conformance/omega/GW_INFER1_STAKE.md` prints `ADMITTED GW_INFER1_STAKE.md` (with its standing note that 78 of 110 misfits have no contact keyword). `Audit/prereview_check.py` passes (branch outcome spaces are the draft's own declaration; 32 numbers with a unit outside a numbers block are reported, not refused). A search of the stake and the sheet for the hedge words of CLAUDE.md ("may", "might", "suggests", "appears", "toy", "indicative", "if correct", "not yet") and for "we", "us", "our" finds none except the research lead's own quoted words (stake line 34). The stake names the two readers of draft 3 by model family only (sonnet, opus); no other model name is written in either file.

## (1) Is every hole answered in the text itself

Each row M3-1 to M3-10 and each missing item was opened at the section it names.

- M3-1 (RT optimised build, reader A hole 1, reader B hole 2): answered in section 3's RT row (the Makefile's `wasm` target followed whole: cargo `+simd128` `wasm_api`, `wasm-bindgen` 0.2.105 `--target web --weak-refs`, then the optimiser script with `wasm-opt` 132 from npm `binaryen` 132.0.0; the arm is the optimised file by sha256 at the build; a tool not fetched leaves RT NOT-READ; the arm is never the unoptimised file), G1's list (both files, both tools' versions, the script's command line), section 12 item 9 (both files with sizes and digests as seen), section 14's M-BASELINE-STARVED row, section 10's builds line, row SN2 rewritten, and the header's commit list (it names `b582fa788`). The fork's `Makefile` lines 55 to 60 and `tools/optimize-wasm.sh` agree with the row (`--enable-simd --enable-reference-types -O2`; the script exits 0 when `wasm-opt` is not on the path, which is the silent-skip case of hole 2 below).
- M3-2 (plant passes against the tie, reader B hole 1): answered in section 7, "What ties a plant pass to its work": a record built from the equality file `E` before the part (P2-doubled `E` twice, 512 steps; P14 `E` then `E`'s steps 0 to 101, 358; P10b `E` then steps 0 to 7, 264), tied to that record and to nothing else, the instances A, A', A'' tied to `E` as every bit-class pass. G10a and G10b point to it. The sheet needs no change: `digest_ok` is the instrument's field and a plant pair is a pair like any other (sheet section 9). Each record is computed from `E` alone, so no expected value is invented after the freeze.
- M3-3 (rule 3's per-host precondition, reader B hole 3; reader A hole 3): answered in section 6, speed-rule NOT-READ ("rule 3: EQ-NEW-ALL-EQUAL and EQ-PAGE-ALL-EQUAL both, for both hosts' cells, so that rule 3 is NOT-READ when either is not met and is never answered over one host's cells alone"), and in section 17 (the choice listed; the other course is the lead's by amendment). The two answers can no longer both fire. This also gives rule 3's Chromium cells the kernel-to-referee equality that reader A asked for.
- M3-4 (G9's process key, reader B hole 4): answered in G9 (ii): the pair (process id, start time in clock ticks, field 22 of `/proc/<pid>/stat`), compared over the trials of the same part and session; P9b still convicts (two contexts of one browser share both).
- M3-5 (72 trials a cell, reader A hole 2): answered in section 7 ("12 timed trials of each arm in each of the pairs `real`, `nullA` and `nullB` ... so 72 trials a cell"), section 10 (part H, 1,152 s, about 20 min) and the table of underived numbers.
- M3-6 (cost lines, reader B hole 5): answered in section 10 and the stake block (parts summed 208 to 249 min, 3.5 to 4.2 h; total 11.5 to 15.5 h). I recomputed both.
- M3-7 ("read and sealed" is a status, reader A hole 4, reader B hole 6): answered in the stake block's sealed line and in rules 4 and 7 (printed only for a rule that was read; a NOT-READ whose condition holds without a sealed time is printed at once; exactly one listed answer follows from `score_sealed.mjs`).
- M3-8 (group COLD's `M`, `L`, bound, reader B hole 7): answered in the stake block, rules 4 and 7 and section 17 (they stay in the seal; opening them is the lead's).
- M3-9 (P7's quoted rates, reader A hole 5): answered in G7 (orders `2e-3` and `3e-2`, both checks named, the printed count decides).
- M3-10 (the bank ref's name, reader A smaller point): answered in section 7 point (2) and the stake block (`refs/bank/<date>/kernel.gw.infer1/seal-s<n>`, outside the path `tools/bank_worktrees.sh` writes).
- Reader A's section 17 point on rule 3's Chromium cells: answered (section 17's mend-2 item now says mend 3 closes that gap for rule 3).
- All five missing items of the two reads are answered by rows M3-1 to M3-4, as the table in section 20 says.

Draft 1's, draft 2's and the earlier mends' holes stay answered as their tables say; spot checks (G8's floor and VOID rule, COLD's rescale and four counts, section 6's refusal reading, G12's counts, the seal's four points, G10's two groups and P10c) hold in the text.

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

No rule was weakened. M3-3 makes rule 3 stricter (both halves for every cell). M3-4 narrows G9's scope to the same part and session but replaces the bare process id by (id, start time), which a new process cannot share with an earlier one, so the gate is no weaker and cannot turn red on a wrapped id counter. M3-2 adds an expected record per plant pass, computed from `E`, and moves no bar. M3-1 gives the comparator its release build (the previous text starved it). No bar moved toward a seen number: every band is measured by rule, and the seen figures set nothing. Answers of each rule stay ordered and exclusive (checked against the branch blocks of section 19: each speed rule's NOT-READ, KERNEL-SLOWER, KERNEL-FASTER, NOT-SEPARATED, MIXED; COLD's four; VALUES' three; rule 3's two-host precondition leaves no pair of answers that can both fire). Each gate has a plant that names its sector and convicts by an error in the thing it breaks; P2-doubled, P14, P10b, P10c, P9, P9b, P7, P7b are each reachable. No comparator is given less than its best on the text as written: RT is the optimised build, ORT is the runtime's default graph optimisation with SIMD on, KS is the page engine unmodified, and each is given its history (section 3). No new number without a derivation: the plant records are computed from `E`; the cost figures are arithmetic on the stake's definitions; `P10b`'s 8 and `P14`'s 102 steps are in the underived table.

Wording points that change no criterion are listed as holes below. None changes a rule, an answer, a bar, a gate or a plant.

## (3) Does the stake still ask what the research lead asked; does the sheet give no values and state no rule under test

The stake asks the lead's question: the kernel's lane GW (`gw.wasm`, `kernel.wasm`) on weights it was never pinned on (23 new cores, three of them a trained v6 skeleton with a drawn object, plus the values as a timing axis in rule 8) beside RATCHET's trace engine (native, Node, page), the Rust referee, RATCHET's page engine, ONNX Runtime Web and the lead's rten fork, in Node and in a browser page, for equality in bits within one class and for time, cold start and size. The reading of the lead's words is put to the lead in section 17 line by line. Rules 4 and 7's page-engine cells stay in and are sealed, not dropped. The sheet is unchanged in mend 3: it gives no result value, no expected answer, no cell list, no engine under test and no registration name; its section 9 defines only absent, void, medians, `ln r`, `M`, `L` and own bands (a search for "separat", "bound", "expected", "GW-INFER", "rten", "onnx" finds only the must-not-open list's words and the sign bit of negation), so the rule under test (separated, the sign over sessions, the bound) is applied by the instrument alone (`PROCESS.md` section 5 rule 2).

## Holes, in order of weight (none blocks)

### 1. The optimiser script skips silently when `wasm-opt` is absent (does not block)

Where: section 3's RT row; the fork's `tools/optimize-wasm.sh` (prints "Skipping post-compilation optimization because `wasm-opt` binary was not found." and exits 0; the same exit with `SKIP_WASM_OPT` set). What: the row says a tool that cannot be fetched leaves RT NOT-READ and the arm is never the unoptimised file, but the build step that would catch it is the script, which succeeds in both skip cases. G1 names both files by sha256 against the committed list, which is written after the build, so nothing in the text says the arm's digest must differ from the `wasm-bindgen` output's. Fix (one sentence, no criterion moved): at the build the instrument prints both digests and stops RT as NOT-READ when they are equal or when `SKIP_WASM_OPT` is set; the criterion ("never the unoptimised file") is already staked.

### 2. The unoptimised-file run is stated in section 3 only (does not block)

Where: section 3's RT row ("G8 runs its TRUE batch graph once on S32 and prints its largest logit distance from the optimised build, deciding nothing") against G8's own text, which lists no such run. What: the run is printed and decides nothing, so no gate depends on it, but an operator reading G8 alone omits it. Fix: one clause in G8's "printed beside" list.

### 3. Rule 7 and warm-up passes (does not block)

Where: section 7, "For rule 7 the same design over trials". What: the design's first element is 3 discarded warm-up passes of each instance; for a cold trial a warm-up is meaningless and the count of 72 trials a cell and part H's 1,152 s assume none. The text says "the same design over trials" and gives 72, which reads as none. Fix: say "rule 7 has no warm-up". Cost and criteria unchanged.

### 4. "EQ-PAGE-ALL-EQUAL ... on every core it is timed on" and COLD's "on S32Z" (does not block)

Where: section 6's speed-rule NOT-READ (rules 4 to 7) and rule 7's COLD-NOT-READ ("EQ-PAGE not EQ-PAGE-ALL-EQUAL on S32Z"). What: EQ-PAGE-ALL-EQUAL is a whole-rule answer; the phrases "on every core it is timed on" and "on S32Z" can be read as naming the cores whose equality counts, or as a gloss on what the whole answer holds. Rule 3 now says plainly it needs the whole answer. Fix: one sentence stating the whole-answer reading for rules 4 to 7 as for rule 3 (the stricter reading the text already gives by naming the answer), or the per-core reading by amendment; the lead's reading choice is already listed in section 17.

### 5. A plant pass's bytes after its reset (does not block)

Where: G10a ("P14 (256 steps, a reset, then 102 more)", "P10b ... 8 more") against section 7's plant record ("the last 102 equal to `E`'s steps 0 to 101"). What: G10a does not say that the steps after the reset feed the first 102 (or 8) bytes of the same sequence; section 7's record implies it, and a pass that fed other bytes fails the record as `digest_ok` false. Fix: "the sequence's first 102 bytes" in G10a.

### 6. The regime line does not list the optimiser's versions (does not block)

Where: the stake block's `regime:` line (names wasm-tools 1.263.0, rustc, Node, Chromium, Playwright) against G1's list (adds `wasm-bindgen`, `wasm-opt`, the script's command line). What: M-REGIME is met by G1; the regime line is a summary. Fix: add `wasm-bindgen` 0.2.105 and `wasm-opt` 132.

## What is missing

Nothing that changes a criterion. The wording points above (silent skip, G8 clause for the unoptimised run, rule 7 warm-up, the whole-answer reading of EQ-PAGE, the plant bytes after a reset, the regime line) are applied with the instrument commit or left to it; none touches a rule, an answer, a bar, a gate or a plant.

## Verdict

freeze. Every hole of the two reads of draft 3 and every missing item is answered in the text itself, not only in the Mend 3 table. No rule was weakened, no bar moved toward a seen number, and the mend opened no new hole that changes a criterion: no two answers of one rule can fire together, every gate has a plant that convicts, no comparator is starved, and every figure has its derivation (recomputed here). The stake still asks the research lead's question, the sheet gives no value and states no rule under test, and the audit admits it. The text can be frozen as it stands with a commit that changes only the status lines.
