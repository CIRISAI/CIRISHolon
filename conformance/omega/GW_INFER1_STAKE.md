# GW-INFER-1 stake: the kernel's GoldWorm lane beside other ways of running the same function, on weights it was never pinned on, in Node and in a browser page. FROZEN 2026-12-21 under the research lead's standing approval (the text is draft 5)

DRAFT 5, not frozen. Written 2026-12-21 on branch `forward/gw-infer1` (worktree from `main` at `b0759443`), as step 3
(Stake) and step 4 (Mend) of a forward study run by `PROCESS.md`. Draft history, by commit: draft 1 is
`165954b0ba38dcb9d066cc458525c4e7e6474e59`; the four readings of draft 1 (holes, relational, bars, feasibility) and the
session's own note are `8a84941917765b041fd41ecb5b3b8ac9d697ea8b` (`conformance/omega/gw_infer1_prefreeze/`); draft 2
is `cfa807c401b63118540bc90f108dbc0f90e1feee`; the two independent reads of draft 2 (`READ_OF_MEND_1_A.md`,
`READ_OF_MEND_1_B.md`, both "fix first") are `cb62e1be31cd66506852592b3b849a2e3476fc66`, and the note on draft 2 from the
session that wrote the design (`SESSION_NOTE_D2.md`) is `d2f423aca885ec467151dc9c85129318b8854115`; draft 3 is
`b792ca0cbc5060cf055bc571435acd2e889a52c5`; the correction of that note made after draft 3 (`wasm-opt` can be fetched;
the RT arm is the fork's optimised build) is `b582fa78837a4155dc36bb7ed8c659bb41a79c76`; the two independent reads of
draft 3 (`READ_OF_MEND_2_A.md`, `READ_OF_MEND_2_B.md`, both "fix first") are
`2c5a9a9edce390add8bfee0f502bd4a38e51dcb1`; draft 4 is `3ff880a34ee13be1f8af5d9905a41eff303caec3`; the two independent
reads of draft 4 (`READ_OF_MEND_3_A.md`, "freeze", and `READ_OF_MEND_3_B.md`, "fix first") are
`028bb305ff785afff90592a115abb2f12f8d6cae`; draft 5 is the commit that carries this line. Draft 2 answers the readers of
draft 1 row by row in section 20 ("Mend 1"); draft 3 answers the two reads of draft 2 and the session's note ("Mend 2");
draft 4 answers every hole and every missing item of the two reads of draft 3 and the note's correction, row by row, in
section 20 ("Mend 3: every hole and its fix"); draft 5 answers every hole and every missing item of the two reads of
draft 4, row by row, in section 20 ("Mend 4: every hole and its fix"). What follows before any freeze: an independent read of this mend on a
different model, the audit, then a freeze commit that changes only the status lines. **Nothing in this file has been written, built, timed or run.** No engine was run on any
weights for it, no time was taken, no two engines' outputs were compared, and no dataset was downloaded. No sealed record
was opened. The mends' own arithmetic (counts of steps, the chance bounds, the cost, the sensitivity of the EXP
polynomial to one constant) is arithmetic on the stake's own definitions, off every staked logit and time.

Audit dating: the repository's audit reads the first dated freeze mark in a file as its freeze date. This draft is
audited as Frozen 2026-12-21, the date it was written, so that every check and every misfit registered on or before that
day applies to it. The freeze commit writes its own date into `status:` and `frozen at:`.

## WHY THIS WORK

Study's meta-goal (numbered M−1 there), "Promote sustainable adaptive coherence enabling diverse sentient beings to pursue
flourishing", is served by CIRISHolon's kernel, which hosts a model's forward pass as a trace: "Tracing it is inference"
(`engine/kernel/SPEC_GOLDWORM.md`, the paragraph "What it is"). This experiment serves that by asking how the hosted
inference stands beside other ways of running the same model on the same weights. The arrows mean serves, not
scientifically depends on. The question, in the research lead's words (2026-12-21): "I want to test the goldworm kernel
adapter with different sets of weights against other inference options. There is a repo for evaluating another in
browser option we can use. Use the study repo approach enhanced with the holon repo forward tooling". It is the Ask
(step 1) of a forward study.

## The reading taken of the research lead's words (the lead has not confirmed it; the lead can overrule any line)

- "The goldworm kernel adapter" is read as the kernel's lane GW: the standalone module `engine/kernel/gw.wasm` (5,518
  bytes, sha256 `319939cf24901a455ad4d87ce4cda6444ae80c9194be1417806e786475e2a9c6`, 126 pages) and the joined
  `engine/kernel/kernel.wasm` (279,697 bytes, sha256 `ce5ead1d0b121d3c5351a825c99e1a3970541ad2377969e153b81969bdf657d8`,
  1786 pages), with the host `engine/kernel/gategw.mjs`. No file in CIRISHolon, RATCHET, CIRISKernel or CIRISHarness puts
  "adapter" with GoldWorm (searched by content on 2026-12-21).
- "Different sets of weights" is read as traced cores, the only form `gw_core` loads: the four pinned synthetic cores and
  new cores written here by rule (section 4). Nothing is fitted; dense GoldWorm v6 has no slot in the layout. The weights'
  values are an axis of their own for time (rule 8), not only for equality.
- "Other inference options" is read as other programs that compute the same function on the same core: in bits, RATCHET's
  trace engine (native, and its WebAssembly build in Node and in a page) and the Rust referee; to a tolerance, ONNX Runtime
  Web and rten given the function as an ONNX graph, and RATCHET's page engine (kindscope-engine) on the dense form of an
  ungated core.
- "A repo for evaluating another in browser option" is read as RATCHET (its trace engine with its wasm-against-native
  test, and its page engine; RATCHET's HOLD.md row "kindscope page engine swap" is open on the lead's answer, section 17).
  The lead's fork emooreatx/rten is the second candidate; the RT arm covers it.
- "The study repo approach enhanced with the holon repo forward tooling" is read as CIRISStudy's eleven steps with
  ciris/study/0 records, run by CIRISHolon's `PROCESS.md`, forward store and tools.

## The stake block

```
task: none on GANTT.md (no row holds lane GW; the nearest is F8, "Prove implementation equivalence", as background or limit only; open for the research lead)
experiment: kernel.gw.infer1
registration: GW-INFER-1
status: FROZEN 2026-12-21 under the research lead's standing approval of 2026-12-19 ("You have the approval to autonomously freeze and run the program from here"); the text is draft 5 (8f12a942c372ff11fdc86d20889eac0b64f39494), read "freeze" by both independent readers of mend 4 (`conformance/omega/gw_infer1_prefreeze/READ_OF_MEND_4_A.md`, model family sonnet, and `READ_OF_MEND_4_B.md`, model family opus; commit 5e879f3f82f9030e9a01b7e34f0e8900b5d64de3); the audit admits it and the pre-review check passes; unreviewed by a person; no rule, answer, bar, region, plant or gate changed at the freeze
kind: ENGINE (equality of outputs in bits within one class of arithmetic; time and size reported beside other engines; no quality)
kernel tier: lane GW, hand-written WebAssembly: engine/kernel/gw.wasm (sha256 319939cf...a9c6) and engine/kernel/kernel.wasm (sha256 ce5ead1d...57d8); no device tier
regime: one cloud container, a virtual machine (x86-64, Xeon 2.10 GHz, 4 processor threads each listing only itself as a sibling, no cpufreq, nonzero steal; 15 GiB, no GPU), Node v22.23.5, headless Chromium 158.0.8127.88 through Playwright 1.63.0, rustc 1.95.0, wasm-tools 1.263.0, wasm-bindgen 0.2.105 and wasm-opt version 132 (npm binaryen 132.0.0) for the RT arm's build, every page cross-origin isolated, one thread per arm, timed processes on processors 2 and 3, server and driver on 0 and 1, wall time by performance.now() on both hosts, every byte run named by sha256; the clock's frequency cannot be read in this guest
rule.EQ-NEW.answers: EQ-NEW-NOT-READ | EQ-NEW-DIFFERS | EQ-NEW-ALL-EQUAL
rule.EQ-PAGE.answers: EQ-PAGE-NOT-READ | EQ-PAGE-DIFFERS | EQ-PAGE-ALL-EQUAL
rule.SPEED-TRACE.answers: SPEED-TRACE-NOT-READ | SPEED-TRACE-KERNEL-SLOWER | SPEED-TRACE-KERNEL-FASTER | SPEED-TRACE-NOT-SEPARATED | SPEED-TRACE-MIXED
rule.SPEED-KS.answers: SPEED-KS-NOT-READ | SPEED-KS-KERNEL-SLOWER | SPEED-KS-KERNEL-FASTER | SPEED-KS-NOT-SEPARATED | SPEED-KS-MIXED
rule.SPEED-ORT.answers: SPEED-ORT-NOT-READ | SPEED-ORT-KERNEL-SLOWER | SPEED-ORT-KERNEL-FASTER | SPEED-ORT-NOT-SEPARATED | SPEED-ORT-MIXED
rule.SPEED-RT.answers: SPEED-RT-NOT-READ | SPEED-RT-KERNEL-SLOWER | SPEED-RT-KERNEL-FASTER | SPEED-RT-NOT-SEPARATED | SPEED-RT-MIXED
rule.COLD.answers: COLD-NOT-READ | COLD-KERNEL-NOT-LEAST | COLD-KERNEL-LEAST | COLD-NOT-SEPARATED
rule.VALUES.answers: VALUES-NOT-READ | VALUES-MOVE | VALUES-FREE
expected: EQ-NEW-ALL-EQUAL; EQ-PAGE-ALL-EQUAL; SPEED-TRACE-KERNEL-SLOWER; SPEED-KS-KERNEL-SLOWER; SPEED-ORT-MIXED; SPEED-RT-MIXED; COLD-KERNEL-LEAST; VALUES-MOVE
chance.EQ-NEW-NOT-READ: missing: no chance is set for this lane; the research lead removed the chances from HAND-CARRIER-1 at the freeze (conformance/unify/HAND_CARRIER1_STAKE.md:3), and the practice since is to name the expected answer and find out
chance.EQ-NEW-DIFFERS: missing: as chance.EQ-NEW-NOT-READ
chance.EQ-NEW-ALL-EQUAL: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.EQ-PAGE-NOT-READ: missing: as chance.EQ-NEW-NOT-READ
chance.EQ-PAGE-DIFFERS: missing: as chance.EQ-NEW-NOT-READ
chance.EQ-PAGE-ALL-EQUAL: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.SPEED-TRACE-NOT-READ: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-TRACE-KERNEL-SLOWER: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.SPEED-TRACE-KERNEL-FASTER: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-TRACE-NOT-SEPARATED: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-TRACE-MIXED: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-KS-NOT-READ: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-KS-KERNEL-SLOWER: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.SPEED-KS-KERNEL-FASTER: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-KS-NOT-SEPARATED: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-KS-MIXED: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-ORT-NOT-READ: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-ORT-KERNEL-SLOWER: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-ORT-KERNEL-FASTER: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-ORT-NOT-SEPARATED: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-ORT-MIXED: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.SPEED-RT-NOT-READ: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-RT-KERNEL-SLOWER: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-RT-KERNEL-FASTER: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-RT-NOT-SEPARATED: missing: as chance.EQ-NEW-NOT-READ
chance.SPEED-RT-MIXED: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.COLD-NOT-READ: missing: as chance.EQ-NEW-NOT-READ
chance.COLD-KERNEL-NOT-LEAST: missing: as chance.EQ-NEW-NOT-READ
chance.COLD-KERNEL-LEAST: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.COLD-NOT-SEPARATED: missing: as chance.EQ-NEW-NOT-READ
chance.VALUES-NOT-READ: missing: as chance.EQ-NEW-NOT-READ
chance.VALUES-MOVE: missing: as chance.EQ-NEW-NOT-READ (the expected answer)
chance.VALUES-FREE: missing: as chance.EQ-NEW-NOT-READ
false separation (derived, section 7): a cell with no true difference reads separated with chance at most 6 / ((M+1)(M+2)(M+3)) WHEN its three real draws are exchangeable with its group's M null draws and the three sessions are independent; neither holds by construction on one container, so the figure is conditional on both, and each cell's own-null figure (M = 6: at most 1.19e-2 a cell) is printed beside it. Groups and M (cells read x 2 nulls x 3 sessions, at full read): TRACE/Node 7 cells, M = 42, 7.05e-5 a cell; TRACE/Chromium 7, M = 42, 7.05e-5; KS 4, M = 24, 3.42e-4; ORT/score, ORT/step, RT/score, RT/step 6 each, M = 36, 1.09e-4; COLD 4, M = 24, 3.42e-4; VALUES 6, M = 36, 1.09e-4. M is recomputed from the cells actually read and printed with every answer
cores: 27, written by rule (section 4), digests committed alone after the freeze and before any engine reads a core outside the four pinned
sequences: 7 (T1 to T4 the lane's; T5, T6, T7 new, section 5), at most 256 steps between resets
work count: 1,736 written steps on each core other than HOT for every producer (444,416 logits a core, 11,554,816 over the 26 cores), no refused step; HOT's count printed against the stake's expected 1,069 written steps (section 6, rule 1)
runs: 3 sessions (section 10). Session 1: fresh processes and fresh browsers, arms in A B B A order, timed blocks alternating T2 then T5. Session 2: fresh again, B A A B order, equality producers in reverse order, alternating T2 then T5. Session 3: fresh again, A B B A, alternating T5 then T2, and the blind evaluator B-JS as a sixth producer of rule 1 on all 27 x 7 runs. The equality read is taken in every session and the three sessions' normalised logits files are compared byte for byte
second instrument: B-JS and the blind author's generator and comparer, written in a separate session started outside the repository from conformance/omega/GW_INFER1_SHEET.md alone (section 9); the blind comparer runs on every real pair beside the instrument's (G4)
sealed until the research lead rules (section 7, "The seal"): every time of rule 4's cells and of rule 7's KS and R-W cells in any form (raw timing lines, warm-up and hour-bound prints, both comparers' group outputs, medians, ratios, signs); they are written only under a folder sealed/ in the run's scratch, packed by one command that prints only the pack's sha256 and byte count, the pack kept in the bank ref refs/bank/<date>/kernel.gw.infer1/seal-s<n> and its sha256 committed; rule 4's and rule 7's answers are computed by a separate scoring command that the run does not call, run on the research lead's word; until then the results give each of those two rules that was read the one line "read and sealed" with the packs' sha256 (rule 7 also prints its ORT and RT cells whole; groups KS's and COLD's M, L, exp(L) and bound stay in the seal). "read and sealed" is a status of the read, not an answer: exactly one listed answer follows from score_sealed.mjs. A rule 4 or rule 7 whose NOT-READ condition holds without any sealed time (a red gate, a failed precondition, no cell read) prints that NOT-READ at once with its reason
rerun: bash engine/kernel/gw_infer1/run.sh --session <1|2|3> --out conformance/omega/gw_infer1_runs/s<n> (written after the freeze, before any read; it runs the gates first and stops on a red gate)
cost: estimated by arithmetic in section 10, nothing timed for it: builds and first gate runs about 1 h; each session about 3.5 to 4.2 h in twelve parts, none over one hour; session 3 adds B-JS's 189 runs (unseen, 8 to 117 min by arithmetic with its code hashing carried, split by cores into three parts of at most about 40 min); in all about 11.5 to 15.5 h. A part whose recomputed estimate passes one hour stops before its read (section 7)
frozen at: 2026-12-21, by the commit that carries this line (its parent is dca9d66bfcdc7b35788c896c5e89a7e3f148e1a5); the text frozen is draft 5's (8f12a942c372ff11fdc86d20889eac0b64f39494) and the sheet's sha256 is d9a81a94949353bf08878d42426240d43901ba3c8a2ab7a56be854dd4d99e2bb
```

## 1. The question, and its edges

**The question.** On weights the lane was never pinned on, in Node and in a browser page, does the kernel's GoldWorm
lane give the same logits as the other ways of running the same function, and how do its time per byte and its cold
start stand beside theirs, and does its time depend on the weights' values at a fixed shape?

**The thing studied** is lane GW's two modules (`gw.wasm`, `kernel.wasm`) as committed, computing the traced forward pass
of `engine/kernel/SPEC_GOLDWORM.md` section 4 on a core and a byte sequence, set beside other programs that compute the
same function. **Its edges.** In: the 256 logits after every byte; the refusal step on a core that overflows; the time of
a pass of 256 bytes warm on one thread; the time from the first fetch to the first logits in a fresh browser; the bytes
of each engine, its glue and each weights file, counted by code. Out: quality of any kind (no text is scored; the cores
are synthetic or carry a drawn object); the lane's other views (`gw_state` is read only by the blind evaluator's
diagnosis protocol, `gw_code`, `gw_read`, the leaves); the device tier (no GPU here); WebGPU (no adapter in this
Chromium); browsers other than this Chromium; machines other than this container. The thing measured is the logits files
and the timing files of named bytes run in the stated regime; the thing named is the lane's modules beside named programs
in that regime. They agree because every module, glue file, core, graph and sequence is named by the sha256 of the bytes
as run (G1), and every timed pass is tied to its own logits digest (G10).

**The certificate is of equality, not quality** (`engine/kernel/SPEC_GOLDWORM.md` section 0's paragraph "What it is").
The research lead's ruling of 2026-12-07 makes speed "reported, decides nothing" for a certificate
(`engine/kernel/SPEC_GOLDWORM.md:574-575`). Here speed is what is asked: its rules (3 to 8) are read and answered, they
certify nothing, and they give the lane no letter.

**The two classes.** The bit class is the set of producers that run the same f32 operations in the same order (core
f32 instructions, no fused multiply-add, no relaxed SIMD, no flush of subnormals, sums in the bound order). Equality is
staked only inside this class (M-DEVICE-CLASS). The tolerance class is the set of programs that compute the same function
in real arithmetic in another order of f32 operations; they are never compared in bits, and their logits enter only the
function gates (G8) that make their times readable.

## 2. The spine

witness: none (no Lean statement models f32 arithmetic, a program's bytes, its speed or its size: `lean/CIRISHolon/Paid2.lean:15-17` says the rounding bounds enter as named hypotheses and "these theorems do not bind the kernel's bytes")

The spine's step for the lane's read is `Read.lean`'s `read` at width 3 and `ReadAny.lean` at every width, cited by
`engine/kernel/SPEC_GOLDWORM.md` (its witness paragraph); the layer norm's mean is the read about the unit axis, exactly,
in bits (SPEC_GOLDWORM section 3, "The read, item 3, and its bits"). This stake reads no property the spine proves and
re-tests no statement of it: equality of two programs' bits, time and size are quantities no proof here speaks about,
and the stake says so plainly. No hypothesis of a proved statement is constructed or needed by any rule.

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH,
M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-FIRST-VIOLATION-ONLY, M-FLOOR-UNSTAKED, M-IDLE-CALIBRATED-TIMEOUT,
M-PLACEMENT-LOTTERY, M-CACHE-KIND, M-PROBE-THE-RESOURCE, M-BIN-OVER-TOLERANCE, M-PINNED-AT-A-CLAMP, M-BASELINE-STARVED,
M-CHEAPER-THAN-ITS-PRICE, M-VACUOUS-SUCCESS, M-TRUNCATION-AS-ERRORBAR, M-LEGS-SHARE-A-FOOT, M-NAMED-POINT-SHIFTED,
M-BAR-FROM-THE-READ, M-REGIME, M-NO-HEAD-TO-HEAD, M-STALE-INSTRUMENT, M-STALE-STANDING-VIEW, M-VERDICT-DROPS-A-STAKE,
M-INSTRUMENT-NOT-THE-STATEMENT, M-SPINE-UNREAD, M-SCREEN-SCOPE-UNSTATED, M-REVIEW-AFTER-THE-MERGE, M-FORMAT-FLOOR,
M-EMPTY-SECTOR, M-PARITY-PROTECT, M-LOOP-BLIND, M-HOMOG, M-COND-PROBE, M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION,
M-RESERVE-BREACHED.

Contacts by wording only (cited so the audit can see them, each answered here): **M-PARITY-PROTECT**, by the name of
RATCHET's file parity_result.txt (seen numbers; no parity is read). **M-LOOP-BLIND**, by "loop" (program loops over
bytes, steps and passes, and ONNX `Scan` loops; no holonomy is read). **M-HOMOG**, by "local server" and "local" (the page
host serves files from this container; no claim is about a homogeneous carrier). **M-COND-PROBE**, by phrases that begin
"inside t" (inside this class, inside the band; no operator is applied inside a dynamics). **M-DEVICE-CLASS**, by
"WebGPU", "GPU" and "bitwise": answered by the two classes of section 1. **M-PROVENANCE-OVERREACH**, by "sha256": every
digest names the bytes it was taken of and nothing inferred beside them (G1). **M-IDLE-CALIBRATED-TIMEOUT**, by
"timeout" and "loadavg": no plant or gate stops on a timeout (section 8), and each noise band is taken in the same
sessions and the same group as the reads it grades (section 7). **M-PLACEMENT-LOTTERY**, by "taskset" and "wall clock":
section 7.

## 3. The producers and arms

**Bit class** (the same f32 operations in the same order):

| arm | what runs | where |
|---|---|---|
| K-S | `engine/kernel/gw.wasm` through a new host `engine/kernel/gw_infer1/kernel_host.mjs` (the exports `gw_core_base`, `gw_core`, `gw_reset`, `gw_step`, `gw_why`, `gw_pos`) | Node |
| K-J | `engine/kernel/kernel.wasm`, the same exports | Node |
| K-S/C, K-J/C | the same bytes in a Chromium page (a new page host; neither module has run in a page) | Chromium |
| H-R | the Rust referee: a new example `engine/crates/holon-kernel-ref/examples/gwrun.rs` (arguments: core file, `q`, atoms, sequence file, optional reset file, output prefix; it writes the logits of every step the referee's `Gw` does not refuse, and a `.json` with every refused step and its `why`), built from the referee's existing `Gw`, which imports RATCHET's `lib.rs` unchanged; `pingw` and `gategw_ref` serve G2 only | native |
| R-N | RATCHET's trace engine native (`trace` binary, 518,736 bytes, sha256 `91bb0658...9374` as rebuilt here with rustc 1.95.0 from a `git archive` of RATCHET's trace engine, equal to the lane's step-2 record) | native |
| R-W | RATCHET's WebAssembly build (`trace_engine.wasm`, 43,659 bytes, sha256 `8ef7581e...0e4f` as rebuilt here, equal to the lane's step-2 record) through RATCHET's exports | Node |
| R-W/C | the same bytes in a Chromium page | Chromium |
| B-JS | the blind author's evaluator (section 9), Node with no packages, rounding to f32 after each operation; a producer of rule 1 in session 3 on all 27 x 7 runs, and the evaluator of G7 in every session | Node |

"Rust is the referee, not the instrument" (CLAUDE.md, "How a campaign runs", step 3): H-R is a producer for equality and
is not timed. `gwrun` is a referee example, not an instrument; its own gate is G2 (it reproduces the 16 pins).

**Tolerance class** (the same function in real arithmetic, another order of f32 operations; never compared in bits):

| arm | what runs | on |
|---|---|---|
| KS | RATCHET's page engine as committed (docs/kindscope/workbench/engine.wasm in RATCHET, 77,911 bytes, sha256 `84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d`, rebuilt here equal), through its own `engine.js` calls (`createEngine`, `setBytes`, `forward`, `logits`), with no change to either file | the dense form of an ungated core (below) |
| ORT | onnxruntime-web 1.31.1, wasm backend, `ort-wasm-simd-threaded.wasm` (14,848,852 bytes, sha256 `4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d`), SIMD on, `numThreads = 1`, `proxy = false`, served from the page's own origin | two ONNX graphs of the traced function per core, written by a Node generator: a batch graph (a window of any length up to 256 in one run) and a with-past graph (keys and values kept as inputs and outputs, so the runtime has its cache) |
| RT | rten (the lead's fork emooreatx/rten at `753d1fdbd810983fb86d2283fee50eb009a8ae43`, the 0.25.0 line), fetched with `git clone` into scratch and checked out at that commit (the tarball endpoint refuses here), built by its Makefile's `wasm` target followed whole: `cargo` for `wasm32-unknown-unknown` with `+simd128` and feature `wasm_api`; `wasm-bindgen` 0.2.105 (the version the fork's `Cargo.lock` pins) with `--target web --weak-refs`; then the fork's tools/optimize-wasm.sh with `wasm-opt` version 132 on the path, from npm `binaryen` 132.0.0 fetched into the run's scratch (the script's own flags, `--enable-simd --enable-reference-types -O2`, as the session's note read them, taken as generated). The arm is the optimised `rten_bg.wasm` that script writes, named by sha256 at the build (G1), the fork's release build (M-BASELINE-STARVED). The script overwrites its input in place and exits 0 when it skips (no `wasm-opt` on the path, or `SKIP_WASM_OPT` set), so the build copies the `wasm-bindgen` output aside before the script runs, runs it with `SKIP_WASM_OPT` unset, and prints both files' sha256 and the script's output; RT is NOT-READ, with the reason, when the two digests are equal or the script printed a "Skipping" line. G1's list names both files (the `wasm-bindgen` output and the optimised file), each tool's version and the script's command line as run. The unoptimised file is not timed: G8 runs its TRUE batch graph once on S32 and prints its largest logit distance from the optimised build, deciding nothing. A tool that cannot be fetched here (cargo's target, `wasm-bindgen` 0.2.105 or `binaryen` 132.0.0) leaves RT NOT-READ with the reason; the arm is never the unoptimised file. The host is JavaScript (a page and a Node `.mjs`), loading the same `.onnx` files through the build's `Model` class; the Rust project is only the fork's own build, outside the workspace | the same graphs |

**The dense form for KS (the bridge).** With `s` and `s2` all `+0.0`, each block's MLP is exactly
`x += P GELU(F xh)` with `F = Zc Ut` (768 by 192) and `P = V Yc^T` (192 by 768), `Zc` and `Yc` the 768 by `q` matrices
of unit codes. The gap reader confirmed this in reals and in floats (when every `s` and `s2` entry is `+0.0` and `xh` is
finite, every product of `DOT(s_j, xh)` is a signed zero, the sum from `+0.0` is `+0.0`, `1.0 + 0` is `1.0` and the
multiply by it is exact). The page engine computes the same real function when given a v6-shaped safetensors file with the
core's `wte`, `wpe`, norms, `qkv` and `proj`, `F` in `blocks.l.mlp.fc.weight` [768, 192], `P` in `blocks.l.mlp.proj.weight`
[192, 768] and `head.weight` equal to the core's `wte`. A Node writer makes that file; `F` and `P` are computed in f64 from
the f32 core and rounded once to f32 each, a stated rule; the unit codes are computed by the writer's hash in Node (with
BigInt), never in the page. The writer is `engine/kernel/gw_infer1/ks_write.mjs`; its plant flags for G8 are
`--plant a|b|c` with `--block`, `--side`, `--unit`, `--term` (defaults 0) and `--units <n>` for the printed ladder: (a)
flips the sign of unit `n`'s code on the side named before `F` or `P` is formed, (b) moves term `j`'s atom index of unit
`n` to `idx + 1` modulo atoms, (c) swaps rows 0 and 1 of `wpe` in the written file; there is no plant (d) for KS, whose
cores are ungated. The real functions differ only by the kernel EXP's polynomial, relative error at most
`7.3e-9` (gap reader, arithmetic off every staked point). In bits they differ in the attention `q.k` sum (eight
accumulators), the softmax's `expf`, GELU's `tanhf` and the MLP's factoring and order: KS stays in the tolerance class.

**The ONNX graphs** are written from SPEC_GOLDWORM section 4 with standard operators by a Node generator
`engine/kernel/gw_infer1/onnx_gen.mjs` that encodes the protobuf itself (no package) and decodes every file it wrote with
its own decoder, the round trip equal by sha256 before any runtime loads it: `Gather` and `Add` for the embedding; the
layer norm decomposed (`ReduceMean`, `Sub`, `Mul`, `Add`, `Sqrt`, `Div`) with divisor 192 and eps the f32 `0x3727C5AC`;
`MatMul`, `Split`, `Reshape`, `Transpose`, the scale `0x3E13CD3A`, a `-inf` causal mask by `Where` and `Softmax` for
attention; the unit codes as constant `Zc` and `Yc` matrices per block computed by the generator's hash in Node from the
core and baked into the `.onnx` file (ONNX leaves u64 overflow undefined; the page does no hashing; G1 names those files),
then `MatMul`, `Mul` with the gates `(1 + S xh)` and `(1 + S' xh)`, and `Gelu` with `approximate = "tanh"` (opset 20);
the final norm and `MatMul` with `wte^T`. The generator's plant flags for G8 are `--plant a|b|c|d` with `--block`,
`--side`, `--unit`, `--term` (defaults 0) and `--units <n>` for the printed ladder. Graph optimisations stay at each
runtime's default; the function gate (G8) runs on the same session settings as the timing. A bit-exact ONNX form (`Scan`
loops, a table-driven EXP) is not built: ORT and RT are timed as a user runs them, in the tolerance class.

**Reported beside them, deciding nothing:** onnxruntime-node 1.31.1 (native, installed with
`ONNXRUNTIME_NODE_INSTALL=skip`); R-N's time; ORT with more than one thread on the isolated page; each module's memory in
pages; the bytes of each engine with its glue and of each weights file, counted by code, as KBENCH-1's M1 counts "the
wasm and its glue script" (`engine/kernel/KBENCH1_STAKE.md`, its table row M1); the three pairwise distances among K-S,
ORT and RT on each core; process.cpuUsage() in Node beside the wall time.

**The history each arm is given** (M-BASELINE-STARVED). K-S, K-J, R-W and B-JS step one byte at a time and keep their
key/value cache across the previous steps of a sequence. ORT and RT are given the with-past graph for the "step" regime,
so they keep the same history; for the "score" regime every arm gets the whole window at once (the kernel steps through
it). KS has no cache across calls (`ks_forward(t)` rescores the window): it is timed only on a whole window (rule 4), the
regime it is built for, against the kernel's 256 steps over the same window.

**Arm A.** In every timing cell of rules 3 to 7, arm A is the kernel's arm (K-S or K-S/C) and arm B the other arm; the
sign "kernel slower" is `ln r > 0` with `r = med(A) / med(B)`. In rule 8, A is the arm on S32 and B the same arm on the
value core.

## 4. The sets of weights (cores)

Every core is written by rule by a Node generator `engine/kernel/gw_infer1/cores.mjs`, f32 little-endian in the layout
order of SPEC_GOLDWORM section 4 (76 tensors), no header. The digests are committed alone after the freeze and before any
engine reads a core outside the four pinned. This experiment pins nothing in the lane: "each new core is a new pin" and
a pin is the lane's own amendment, the research lead's.

**The draw rule** (SPEC_GOLDWORM section 9, with a seed as a parameter): for tensor `k` (0 to 75) and element `i`,
`m = at(SEED, (k << 32) | i) >>u 40`; `u = f32(m) * 2^-23 - 1.0`; the entry is `u * 2^-2` for `wte`, `wpe`, `az`, `ay`;
`u * 2^-3` for `qkv`, `proj`, `ut`, `v`; `u * 2^-5` for `s`, `s2` and every norm bias; `1.0 + u * 2^-3` for every norm
weight. `SEED_GW = 0x474F4C44574F524D` ("GOLDWORM", the lane's); `SEED_GI = 0x4757494E46455231` ("GWINFER1", new).

| family | cores | rule | why |
|---|---|---|---|
| pinned | S16, S32, S64, S32P | the lane's (`engine/kernel/pinsgw.json`) | the lane's own pins, rerun on this toolchain (G2) |
| sweep | GI_1_1, GI_1_192, GI_64_1, GI_2_3, GI_7_61, GI_31_127, GI_33_129, GI_48_100, GI_63_191, GI_64_192 (GI_q_atoms) | the draw rule with `SEED_GI` | the edges and the inside of the admitted box `q` in [1, 64], atoms in [1, 192] |
| HOT | HOT | GI at (32, 192) with every entry of `wpe` row 131 set to the bits `0x7F61B1E6` (`3e38`) | the refusal rule: steps before position 131 never read that row; at position 131 the norm's sum overflows to `+inf` after its second add (`3e38 + 3e38 > 3.40e38`), the centring gives `x - inf = -inf`, the rescale `1 / sqrt(inf) = 0`, and `-inf * 0` is NaN, so every producer that follows IEEE f32 refuses at the step at position 131 |
| COLD | COLD | GI at (32, 192), then in every block every entry of `ut` and of `az` multiplied by `2^-64` and every entry of `v` multiplied by `2^120`; `ay`, `s`, `s2` as drawn (each multiply is exact, an exponent shift: every drawn entry is zero or at least `2^-26` in magnitude, so `ut` and `az` stay normal above `2^-90` and `v` stays below `2^117`) | subnormal values that travel to the logits: `hq` sits near `2^-64` and a code entry `zc` near `2^-66`, so the products in `DOT(zc, hq)` sit near `2^-128`, below `2^-126`; `a = GELU(...)` is near half that; `a * yc` (with `ay` as drawn) near `2^-129`, above the smallest subnormal `2^-149`; `c` and `e` sit near `2^-125`, and `v` at `2^117` carries `DOT(v, e)` into `x` near `2^-8`. A producer that flushed subnormals to zero would give `c = 0` and an MLP that adds nothing; plant P7b convicts exactly that. The counts of nonzero subnormal values among the products `zc * hq`, the values `a`, the products `a * yc` and the entries of `e`, in block 0 at step 0 of T1, are printed before any gate reads COLD (these magnitudes are orders from the draw rule's scales, arithmetic off every staked logit) |
| ZEROS | ZEROS | GI at (32, 192), then entry `(k, i)` with `z = at(0x47575A45524F5331, (k << 32) | i)` ("GWZEROS1") set to `+0.0` where `z >>u 60 = 0` and to `-0.0` where `z >>u 60 = 1` | signed zeros through every sum; about one entry in eight; the count of each is printed |
| ungated | S16Z, S32Z, S64Z, S32PZ | the pinned cores with every entry of `s` and `s2` set to `+0.0` | the bridge to dense engines (KS), and the cores of rules 4 and 7 |
| skeleton | V6Q16, V6Q32, V6Q64 | GoldWorm v6's own `wte`, `wpe`, `ln_f`, and per block `ln1`, `attn.qkv` [576, 192], `attn.proj` [192, 192], `ln2`, as stored, from RATCHET's `model.safetensors` (sha256 `31729a9d...3521`, MIT), mapped as RATCHET's abg_export.py lines 58 to 67 map them; the object tensors `ut`, `s`, `s2`, `v`, `az`, `ay` drawn by the draw rule with `SEED_GI` at their own tensor index, atoms 192 | a trained skeleton with a drawn object; nothing is fitted and no quality is read on them |
| skeleton, ungated | V6Q16Z, V6Q32Z, V6Q64Z | the three above with `s` and `s2` set to `+0.0` | their dense twins |

27 cores in all. On HOT the stake expects every producer to refuse at the step at position 131; rule 1 says how each
producer's refusal is read and what is compared.

## 5. Sequences (all written by rule; no dataset)

| name | steps | bytes |
|---|---|---|
| T1 to T3 | 256 each | the lane's (SPEC_GOLDWORM section 9) |
| T4 | 200 | the lane's: T2's first 100 bytes, `gw_reset`, T1's first 100 bytes; steps 100 to 199 equal T1's steps 0 to 99 |
| T5 | 256 | byte `t` is `at(0x4757494E46534535, t) >>u 56` ("GWINFSE5") |
| T6 | 256 | 256 bytes of `0xFF` (one constant byte, the table's last row) |
| T7 | 256 | T5's first 173 bytes, `gw_reset`, then T2's first 83 bytes: steps 173 to 255 equal T2's steps 0 to 82 (a reset at a new position) |

Steps are counted in sequence order from 0, through a reset (T4's step 100 is the first byte after its reset). Every
index this stake reads is a step index from the producer's own record (its `.json`, or for R-N and R-W the steps of its
file counted in order), never a file offset. R-N has no reset: T4 and T7 run on it as two processes (the lane's practice),
the second numbered from the reset step. On HOT, T7's first part refuses at step 131 and stays refused through step 172
on the producers that refuse; the reset clears it.

## 6. Rules (exactly one answer per rule: the first that applies, in the order written)

**What is compared on a refusing run** (SPEC_GOLDWORM GW5's per-producer reading, `engine/kernel/SPEC_GOLDWORM.md:570`).
A producer's refusal step in each segment between resets is read: for R-N and R-W (lib.rs does not refuse), the first
step whose logits hold a non-finite value, by the exponent-field test on its file; for H-R, the step at which `Gw`
refuses with `why` 5, from `gwrun`'s `.json`; for K-S, K-J, K-S/C, K-J/C, the step whose `gw_step` returns `0` with
`gw_why` 5; for B-JS, the `refused` list of its `.json`. The instrument then writes, for every producer, core and
sequence, a normalised logits file: the logits of every step before that segment's refusal step and of every step after
the next reset, in step order; the steps from a refusal step to the next reset are not compared (K-S writes nothing there;
R-N and R-W write non-finite values). Two producers whose refusal steps are equal are compared on their normalised files
byte for byte; unequal refusal steps are a difference (DIFFERS), never a comparer error.

**Work count (G12).** Expected written steps per producer: on each of the 26 cores other than HOT, T1, T2, T3, T5, T6
and T7 256 each and T4 200, so 1,736 steps (444,416 logits) a core, 11,554,816 logits over the 26 cores, with no refused
step; on HOT, with the refusal at the step at position 131, T1, T2, T3, T5, T6 131 written steps each, T4 200 (its
positions stop at 99), T7 131 before its refusal and 83 after its reset, so 1,069 steps. G12 is red when any producer's
count differs on a core other than HOT, or when any producer writes no step on HOT; HOT's counts are printed against
1,069 and a difference there is read through the refusal steps (rule 1), not as a red gate.

**Rule 1, EQ-NEW (Node).** For every core and sequence, the normalised logits of K-S, K-J, H-R, R-N and R-W (and B-JS in
session 3) at every step, compared by sha256 and byte for byte by the instrument's comparer and by the blind author's
`cmp.mjs` (their counts equal, EXACT, G4); the refusal steps compared as above; in each of the three sessions; and the
three sessions' normalised files compared byte for byte.
- EQ-NEW-NOT-READ: a gate of this rule (G0, G1, G2, G3, G4, G5, G7, G11, G12) is red, a producer could not be built or
  run here, or the session stopped by the hour bound before this rule's read.
- EQ-NEW-DIFFERS: any pair of producers differs in any bit of any compared logit, or in a refusal step, on any core,
  sequence or session, or two sessions' files differ. The result prints every differing cell: core, sequence, session,
  step, logit index and the two values in hex, with the counts per core and per producer pair (M-FIRST-VIOLATION-ONLY).
- EQ-NEW-ALL-EQUAL: otherwise. Expected. The result line names the producers (five, six in session 3) and the
  independent feet they stand on: `lib.rs` (R-N, R-W, H-R), the WAT (K-S, K-J), the sheet (B-JS), with the states B-JS
  matched only after an exchange (G7) named. Seen: the lane's 16 pins equal on five producers; the sibling session's
  16 of 16 (section 12).

**Rule 2, EQ-PAGE.** The same module bytes in a Chromium page against Node: K-S/C, K-J/C and R-W/C against K-S, K-J and R-W
on every core and sequence, normalised as in rule 1, digests taken in the page and checked by the host (G6).
- EQ-PAGE-NOT-READ: a gate of this rule (G0, G1, G5, G6, G11, G12) is red, a module does not instantiate in the page,
  EQ-NEW is EQ-NEW-NOT-READ, or the session stopped by the hour bound before this rule's read.
- EQ-PAGE-DIFFERS: any digest taken in the page differs from Node's for the same module, core and sequence, in any
  session; every differing cell printed as in rule 1.
- EQ-PAGE-ALL-EQUAL: otherwise. Expected. Seen: nothing (no module of the lane has run in a page).

**The speed rules (3 to 6) share one form.** A cell is one core, one host and (rules 5 and 6) one regime. Its quantity is
the ratio of medians `r = med(A) / med(B)`, kernel over the other arm, of the time of one pass (section 7). Each rule and
host (and regime) is one group with its own band (section 7). A cell is unread, and listed with the answer with its
reason, when: its arm's function gate (G8) is red on that core and graph; a pass's digest voids it (G10); its part was
voided twice by load; its part stopped by the hour bound; or its arm did not load the graph. Over the cells read:
- NOT-READ: a gate of the rule (G0, G1, G2, G5, G10a, G10b, G11, G12, where G10a and G10b are read on the GATE group of
  each host the rule times: GATE/Node for rule 8, GATE/Chromium for rules 4 to 7, both for rule 3) is red; or the rule's
  equality precondition is not met (rule 3: EQ-NEW-ALL-EQUAL and EQ-PAGE-ALL-EQUAL both, for both hosts' cells, so that
  rule 3 is NOT-READ when either is not met and is never answered over one host's cells alone on account of its
  precondition; a cell unread for another reason (G8, a digest void, load, the hour bound, an arm that did not load) is
  listed and rule 3 is answered over the cells read, as every speed rule is; rule 8:
  EQ-NEW-ALL-EQUAL; rules 4 to 7: EQ-PAGE-ALL-EQUAL, rule 2's answer over every core and sequence, which holds K-S/C to K-S in bits on every
  core it is timed on, among the rest; the same whole answer for rule 7, never its comparisons on S32Z alone); or no
  cell is read (the reason printed: gates, function gates, load, or "stopped by the hour bound").
- KERNEL-SLOWER: every cell read is separated with the kernel slower.
- KERNEL-FASTER: every cell read is separated with the kernel faster.
- NOT-SEPARATED: no cell read is separated.
- MIXED: otherwise; the table of every cell is the result.
Every answer prints, per group, M, the band `L`, `exp(L)` (the smallest ratio the group resolves) and the bound, and each
cell's own null `max |ln n|` beside `L`. The result line names the full set of each cell (arms, host, runtime, core,
regime, session), not the kernel alone.

**Rule 3, SPEED-TRACE.** `gw.wasm` (K-S) against `trace_engine.wasm` (R-W) in one process or page, cores S16, S32, S64,
S32P, COLD, ZEROS, V6Q32, in Node and in Chromium: fourteen cells, two groups (TRACE/Node, TRACE/Chromium). Expected:
SPEED-TRACE-KERNEL-SLOWER. Seen, all S32 on T2, one thread, Node: on the research lead's machine H-W 2.639 ms a byte
against R-W 1.71 (Node v20); in the sibling session's container `gw.wasm` 3.3 ms a byte against 2.3 (Node v22.23.5). Both
are numbers of another session and another regime; no bar is taken from them.

**Rule 4, SPEED-KS.** In Chromium, on the ungated cores S16Z, S32Z, S64Z, S32PZ, a whole window of 256 bytes: the kernel's
256 steps (K-S/C) against the page engine's one forward pass of 256 positions (KS). Four cells, one group. Expected:
SPEED-KS-KERNEL-SLOWER (the page engine is built with SIMD and scores a window at once; the kernel's sums are scalar by its
bit rule). Seen: RATCHET's README, 135 ms for a 256-byte forward pass in Node, and its parity file 124 ms, on dense v6 on
RATCHET's machine. **Sealed** (section 16, M-RESERVE-BREACHED): rule 4's per-cell medians, ratios and signs, with rule
3's open ratios, hold a composite (the trace engine over the page engine, warm, in Chromium) that neighbours ABG-1's
speed lines. Until the research lead rules, those numbers go only to the seal (section 7, "The seal"), and rule 4's answer
is not computed: when rule 4 is read, the results give it the one line "SPEED-KS: read and sealed", with the packs' sha256 and G10b's
EXACT row for group KS; group KS's `M`, `L`, `exp(L)` and bound stay in the seal. "Read and sealed" is a status of the
read, not an answer. When SPEED-KS-NOT-READ's condition holds without any sealed time (a red gate, the precondition not
met, or no cell read), that answer is printed at once with its reason. On the lead's word the scoring command computes exactly one of rule 4's answers from the packs,
with M, `L`, `exp(L)` and the bound, and for MIXED the count of cells each way.

**Rule 5, SPEED-ORT.** In Chromium, cores S16, S32, S64, S32P, COLD, V6Q32, two regimes: "score" (a whole window: the
kernel's 256 steps against one run of the batch graph) and "step" (logits after each byte: the kernel's 256 steps against
256 runs of the with-past graph, the runtime keeping its cache through the graph's inputs and outputs). Twelve cells, two
groups (ORT/score, ORT/step). Expected: SPEED-ORT-MIXED. Reason: on "score" the batch graph does SIMD matrix work over 256
positions in one run, against 256 scalar steps, which points to the kernel slower; on "step" each run copies its inputs
into the wasm heap and its outputs out (at position `T`, `2 x 6 x 2 x T x 192 x 4` bytes of cache each way) and
dispatches each operator, against the kernel's in-place step, which points the other way or to no separation; the two
regimes reading differently is MIXED.

**Rule 6, SPEED-RT.** As rule 5, for rten. Expected: SPEED-RT-MIXED, for rule 5's reason. If rten does not load a graph,
the cells of that graph are unread (listed), and rule 6 is SPEED-RT-NOT-READ when it loads neither; what would be tried is
recorded in the results: the graph rewritten without the operator rten refused, through the function gate again, by
amendment.

**Rule 7, COLD.** In Chromium, each trial a new browser process with a new empty profile (G9), files served by the local
server with the cache disabled and every URL unique per trial: time from the start of the first fetch to the first
logits of the first byte of T2, on S32Z for every arm. The first logits are: K-S/C, one `gw_reset` and one `gw_step`;
R-W/C, one reset and one step; KS, one `forward` over a window of one byte; ORT and RT, one run of the batch graph on a
window of one byte (T = 1). Four cells, one group: K-S/C against KS, ORT, RT and R-W/C. An arm whose G8 on S32Z (for ORT
and RT, the batch graph) is red is unread and listed. **The tie of a one-step trial** (section 7, "What ties a time to its
work"): a K-S/C or R-W/C trial is read only when the sha256 of its 1,024 bytes of logits equals the sha256 of the first
1,024 bytes of the S32Z/T2 equality file (step 0); a KS, ORT or RT trial is read only when its 256 logits lie within that
arm's one-byte twice-run distance of its one-byte TRUE run (G8 makes that run twice on S32Z, a window of T2's first byte,
and prints the distance; at a distance of 0 the bits must be equal).
- COLD-NOT-READ: G0, G1, G2, G5, G9, G10a or G10b on GATE/Chromium, G11 or G12 red; EQ-PAGE not EQ-PAGE-ALL-EQUAL
  (rule 2's whole answer, over every core, as section 6 states for rules 4 to 7); or no cell read (reason printed, including "stopped by the hour bound").
- COLD-KERNEL-NOT-LEAST: some arm read is separated below the kernel.
- COLD-KERNEL-LEAST: every arm read is separated above the kernel.
- COLD-NOT-SEPARATED: otherwise.
The unread arms are listed with the answer. Expected: COLD-KERNEL-LEAST: `gw.wasm` is 5,518 bytes and the S32Z core
4,836,864 bytes, against the page engine's 77,911-byte module with a dense file larger than the core (its MLP tensors are
2 x 6 x 768 x 192 floats), ORT's 14,848,852-byte module, rten's build and the trace engine's 43,659 bytes on the same
core; one step of the kernel against one run of each. **Sealed** as rule 4 (section 7, "The seal"): every time of the KS
and R-W cells (with the kernel's own cold time they hold the trace engine over the page engine, cold). Rule 7's answer
depends on all four cells, so it is not computed until the lead's word either: when rule 7 is read, the results give it
the one line "COLD: read and sealed", with the packs' sha256, G10b's EXACT row for group COLD and the ORT and RT cells
whole (their medians, `ln r` and own bands); group COLD's `M`, `L`, `exp(L)` and bound hold the KS and R-W cells' nulls
and stay in the seal. "Read and sealed" is a status of the read, not an answer; when COLD-NOT-READ's condition holds
without any sealed time, that answer is printed at once with its reason. On the lead's word the scoring command computes
exactly one of rule 7's answers.

**Rule 8, VALUES (time is a function of shape only).** In Node, one arm on S32 (A) against the same arm on a core of the
same shape with other values (B), in one process: K-S and R-W each on COLD, ZEROS and V6Q32. Six cells, one group.
- VALUES-NOT-READ: as the speed rules' NOT-READ, with rule 8's precondition EQ-NEW-ALL-EQUAL.
- VALUES-MOVE: at least one cell read is separated (the result prints which, with its sign and ratio).
- VALUES-FREE: no cell read is separated.
Expected: VALUES-MOVE: COLD's products are subnormal (section 4), and x86 processors handle subnormal operands of scalar
f32 arithmetic on a slower path on many cores; WebAssembly has no flush-to-zero mode.

## 7. Timing (rules 3 to 8)

**The unit** is one pass: `reset`, then 256 bytes of one sequence (for KS and the batch graphs: one call over the whole
window of 256 bytes). For rule 7, one trial: a new browser process, then the first logits.

**The clock.** Every time is wall time by `performance.now()` (Node's `perf_hooks` and the page's), taken by the host
around the pass. Node also prints `process.cpuUsage()` per pass, deciding nothing (it sums every thread, background
compilation and collection included). Each pass also records the steal field of `/proc/stat`'s `cpu` line (field 8)
before and after, and the processor it ran on (field 39 of `/proc/<pid>/stat`; in the page, the renderer's, read by the
driver at each block start). The guest gives no clock frequency; the clock fraction cannot be read here, and the regime
line says so.

**Within a session, per cell.** Both arms are instantiated twice in one process or page: A, A' (two instances of the same
bytes) and B, B'. Warm-up: 3 passes of each instance, discarded, their times kept in the file (the first call is 1.6 to
1.85 times slower on this machine, tier-up, seen). Then six rounds, each of three interleaved blocks: a real block
`A B B A` (session 2: `B A A B`), a null block `A A' A' A` and a null block `B B' B' B`, the order of the three blocks
rotated round by round; 12 timed passes of each instance in each pair. Each block's passes run on one sequence; the
blocks alternate T2 and T5 (session 3: T5 and T2), so each arm's passes are checked against two digests. Per cell and
session: three ratios of medians, `r = med(A) / med(B)`, `n_A = med(A) / med(A')`, `n_B = med(B) / med(B')`. For
rule 7 the same design over trials, with no warm-up (a cold trial has none by its definition; no trial is discarded),
every trial its own browser: 12 timed trials of each arm in each of the pairs
`real`, `nullA` and `nullB` (A's trials of `real` and of `nullA` are separate trials, not shared), so 72 trials a cell. For each arm in a cell, the ratio
of the median of its first three rounds over its last three is printed (the warm-up's settling), deciding nothing.

**Groups, bands and "separated".** No hand-set factor. The groups are frozen here, one per rule and host (and regime):
TRACE/Node (rule 3, the seven Node cells), TRACE/Chromium (rule 3, the seven Chromium cells), KS (rule 4, four),
ORT/score, ORT/step, RT/score, RT/step (rules 5 and 6, six each), COLD (rule 7, four), VALUES (rule 8, six), and two gate
groups, GATE/Node and GATE/Chromium (G10, section 8). In each group the band is `L = max |ln n|` over every non-void null
ratio of every cell of the group in all three sessions; `M` is the count of those ratios (at full read, 2 x cells x 3). A
cell is separated when its real pair is not void in any session and `|ln r| > L` in all three sessions with the same
sign. Each cell's own band (its six nulls) is printed beside `L`. The blind comparer computes the medians, `ln r`, the
voids, `M`, `L` and each cell's own band from the raw files (section 9); the instrument computes them too, and applies
this paragraph's separation rule and the bound to the values both agree on (G10b).

**Void, and its scope.** A pair (real, a null, or a plant) is void in a session when any of its timed passes has no
digest or a wrong one (below), or when one of its two arms has passes and the other none. A cell is void in a session
when any pair of it that has passes is void, or when it has no passes in that session: then every pair of that cell is
void in that session, its real ratio is not read (so the cell is not separated), and its nulls do not enter `M` or `L`. A
pair with no passes for either arm, in a session where its cell has passes, is absent, not void: the GATE cells have no
real pair. The sheet (section 9) defines the same scope for the blind comparer.

**The labels in the raw timing files** (the sheet's vocabulary, section 9). In a cell of rules 3 to 8, pair `real` holds
arms `A` and `B`; pair `nullA` holds `A` and `A2` (A'); pair `nullB` holds `B` and `B2` (B'). In a GATE cell there is no
`real` pair; the null block `A A' A' A` is pair `nullA` (`A`, `A2` = A'); the null block `A A'' A'' A` is pair `nullB`,
whose arm `B` lines are the passes of instance A in that block and whose arm `B2` lines are the passes of A''; each plant
block `A P P A` is pair `plant:P2-doubled`, `plant:P14` or `plant:P10b`, arms `P` and `A`.

**The chance of a false "separated", derived, and what it rests on.** Take a cell whose two arms do the same work, and
take its three `ln r` draws to be exchangeable with the group's `M` null draws (both arms' A-against-A nulls enter, so the
noisier arm sets the band) and the three sessions to be independent. Then the chance that all three of its draws exceed
every one of the `M` nulls in absolute value is at most `3! M! / (M+3)! = 6 / ((M+1)(M+2)(M+3))`: at `M = 42`,
`7.05e-5` a cell; at `M = 36`, `1.09e-4`; at `M = 24`, `3.42e-4`; over a group's cells at most 7 times, 6 times or 4
times these. Neither condition holds by construction: the cells of a group differ in core, and three sessions on one
container share its state. The figure is therefore conditional on both, and stated so with every answer; beside it the
cell's own-null figure (`M = 6`: `6 / (7 x 8 x 9) = 1.19e-2` a cell) is printed, and a cell whose own nulls exceed `L` is
named.

**What ties a time to its work** (M-CHEAPER-THAN-ITS-PRICE, M-VACUOUS-SUCCESS). A pass's time is read only when its own
logits digest and step count equal the equality file's for that core and sequence (bit-class arms), or equal that arm's
TRUE logits for that sequence from G8 (KS, ORT, RT; an arm whose two TRUE runs differ is checked by step count and by
distance from its TRUE run at most the twice-run distance, printed). Because blocks alternate T2 and T5, a memoising arm
that returned its last answer fails the check. A pass with no digest or a wrong one voids its pair, and with it the cell,
in that session (the void scope above). Rule 7's one-step trials are tied as rule 7 states: the bit-class arms to step 0
of the S32Z/T2 equality file, the tolerance arms to their own one-byte TRUE run from G8 at its twice-run distance.

**What ties a plant pass to its work** (G10's plants, which do more steps than a pass by design). Each plant pass is tied
to a record the instrument builds from the equality file `E` of that core and sequence (256 steps, 1,024 bytes of logits a
step) before the part runs, and to nothing else: a **P2-doubled** pass writes 512 steps, its first 256 and its last 256
each equal to `E` byte for byte (two runs, each after its own reset); a **P14** pass writes 358 steps, the first 256
equal to `E` and the last 102 equal to `E`'s steps 0 to 101 (after the reset the position restarts at 0); a **P10b** pass
writes 264 steps, the first 256 equal to `E` and the last 8 equal to `E`'s steps 0 to 7. The record is the step count
(512, 358, 264) and the sha256 of those bytes in that order, computed from `E` alone; a plant pass whose count or digest
differs is `digest_ok` false and voids its plant pair, as any pass. The instances A, A' and A'' of a GATE cell are tied to
`E` as every bit-class pass is.

**Placement and load** (M-PLACEMENT-LOTTERY, M-IDLE-CALIBRATED-TIMEOUT). The page server and the Playwright driver run
under `taskset -c 0,1`. Timed Node processes run under `taskset -c 2,3`; each Chromium process tree is set to 2,3 with
`taskset -a -p` after launch, and every process of the tree is checked at each block start (both hosts the same
placement). Every process runs under `nice -n 19` (the house rule). Each part records `/proc/loadavg` before and after and
the processor model. A part whose one-minute load average before or after exceeds 4.0 (the count of processor threads)
is void and run once more in a fresh process; a second void leaves its cells unread and listed. Each arm's realised
threads, SIMD flag and memory pages are printed beside its time (M-PINNED-AT-A-CLAMP).

**Disk and writes** (M-PROBE-THE-RESOURCE). Before each part the host checks that free space exceeds 30 GB plus the
part's expected output (an equality part about 47.3 MB a producer: 11,828,480 logits of 4 bytes), and writes and reads
back by sha256 a probe file of that size; a red probe stops the part. Logits files stay in the run's scratch and in a bank
ref; the committed record holds their sha256, step counts, refusal steps, every differing cell, the raw timing files and
the gate outputs except what the seal holds (below), and `run.sh` regenerates every logits file.

**The seal** (M-RESERVE-BREACHED; rules 4 and 7, section 16). Sealed: every time of rule 4's four cells and of rule 7's KS
and R-W cells, in every form: their raw timing lines (warm-up and timed, real and null, both arms), the warm-up pass times
part B and part H read for the hour bound, the settling ratios, and every output of either comparer that holds their
medians, `ln r`, signs or separations (the full group outputs of groups KS and COLD, from the instrument and from the
blind `cmp.mjs`). How the operator keeps it: (1) the harness writes every sealed line under one folder `sealed/` in the
run's scratch and to nothing else (not standard output, not a log, not the hour-bound line: for a part with sealed arms
the hour bound prints only "within the bound" or "stopped by the hour bound"); (2) one command packs that folder per
session and prints only the pack's sha256 and byte count; the pack goes to the bank ref
`refs/bank/<date>/kernel.gw.infer1/seal-s<n>` (date of the session, `n` its number; a name outside
`refs/bank/<date>/forward/gw-infer1`, which `tools/bank_worktrees.sh` writes, so the two refs cannot collide) and its
sha256 to the committed record; (3) a gate that reads sealed lines (each pass's digest tie, G10b's comparison of the two comparers on groups KS
and COLD) prints EXACT or the count of rows that differ, never a time, a median or a ratio; (4) rule 4's answer and rule
7's answer are computed by a separate scoring command, `engine/kernel/gw_infer1/score_sealed.mjs`, which `run.sh` does
not call and which is run on the research lead's word; until then the results give each of those rules exactly one line,
"read and sealed" (rule 4 and rule 7 above). Nothing from a pack enters any committed file, log or message before that
word. The ORT and RT cells of rule 7 are not sealed and are printed whole.

**Sessions and parts.** A session is twelve parts, each in a fresh process or browser: E (equality, Node then page, and
G7's 20 runs of B-JS), F1 (G8 on ORT and KS), F2 (G8 on RT), G (G10a on GATE/Node), GC (G10a on GATE/Chromium), A (rules
3 and 8 in Node), B (rules 3 and 4 in Chromium), H (rule 7), C1 (rule 5 score), C2 (rule 5 step), D1 (rule 6 score), D2
(rule 6 step); in session 3 the B-JS runs of rule 1 are parts J1 to J3 of nine cores each. Before every part takes a
read, it prints its arms' measured pass times from its warm-up (or, for E, F and J, from its first run of each kind),
except the sealed arms' times, which go only to the seal (above); if the part's time recomputed from them passes one hour, the part stops before
its read, its cells are unread with the reason "stopped by the hour bound", and the run returns to the research lead (N
is not lowered by hand).

## 8. Gates, each with a planted fault it must convict

Every gate prints every row and every red row. A red gate means no rule it serves is read. Every plant is a change to a
copy, never to a committed file, and fails by an error in what it breaks, never by a timeout. A plant FAILS (the gate is
red and the step stops) if the gate does not convict it. Each plant names where it is nonzero in: the sector the plant
acts on, with its count printed before the gate that reads it first runs; a plant whose count is zero is replaced before
that gate runs (M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL). Order in each session: G0, G11, G1, G2, then (session 1 only,
before any engine reads a new core) G3, then G4, G7, G5, G6, G12 with the equality part, G8, G10a (GATE/Node in part G,
GATE/Chromium in part GC), the timed parts, G9 inside part H, G10b after the last timed part.

- **G0 instrument.** The instrument's files (every host, page, generator, comparer and `run.sh`) at the session's start
  equal by sha256 the instrument commit's list (section 18); EXACT. Plant P0: one byte appended to a copy of `run.sh`
  listed in place of the original; G0 FAILS if it does not refuse. Nonzero in: that file's bytes.
- **G1 provenance.** Every engine, glue file, core, graph and sequence named by the sha256 of the bytes as run, read back
  from the file each producer opened, equal to the committed list (including `gwrun`'s binary, the `.onnx` files with
  their baked codes, the KS safetensors files, and for RT both the `wasm-bindgen` output and the optimised file with
  `wasm-bindgen`'s and `wasm-opt`'s versions and the optimiser script's command line as run); EXACT. Plant P1: one flipped bit in a copy of `gw.wasm` given to K-S;
  G1 FAILS if it does not refuse the copy by its digest. Nonzero in: the module's bytes (1 bit).
- **G2 pins.** The lane's 16 `gw-logits` pins (S16, S32, S64, S32P on T1 to T4) rerun on this toolchain on K-S, K-J, H-R
  (through `pingw` and through `gwrun`), R-N and R-W, each file equal to `engine/kernel/pinsgw.json`; EXACT ("a new
  toolchain reruns GW3", SPEC_GOLDWORM section 16). Plant P2: bit 30 of entry 0 of `wte` row 65 flipped in a copy of S32,
  run on K-S; G2 FAILS if fewer than 1 logit differs. Nonzero in: logit 65 at every step whose final norm's entry 0 is
  not a signed zero (at most 256 per sequence), and every logit of every step from the step that reads byte 65 on; the
  count on S32/T1 is printed before G2 runs.
- **G3 generators.** The instrument's 27 cores and 7 sequences equal the blind author's by sha256; EXACT. It runs before
  G7 and before any engine reads a core outside the four pinned. Plant P3: the instrument's generator run with
  `SEED_GI + 1` for one core; G3 FAILS if that core's digest still matches. Nonzero in: every drawn entry of that core. A
  red G3 stops the run: which generator is right is decided by the sheet's text in an amendment with its own independent
  read, committed alone before any engine reads the cores in question.
- **G4 comparers.** (a) The instrument's comparer and the blind author's agree on five planted pairs: equal files (0
  differing), one bit flipped in one logit (1 differing logit, 1 differing bit), every bit of one file inverted (65,536
  logits, 2,097,152 bits on a 256-step file), a pair of empty files, and a pair of unequal lengths (131 steps against
  256); EXACT, and the empty pair and the unequal pair must be errors in both (non-zero exit, a message), never a count.
  G4 FAILS if either comparer reports a count other than these. (b) On every real pair of rules 1 and 2 whose normalised
  files have equal lengths, the two comparers' counts are equal; EXACT. A pair of unequal normalised lengths (its refusal
  steps differ, section 6) is not counted: both comparers must refuse it as an error, which counts as agreement, and a
  comparer that gives a count on it turns G4 red; rule 1 (or rule 2) prints that pair as DIFFERS from its refusal steps.
  So unequal refusal steps reach DIFFERS, never EQ-NEW-NOT-READ.
- **G5 reset.** On every new core, T4's steps 100 to 199 equal T1's steps 0 to 99 and T7's steps 173 to 255 equal T2's
  steps 0 to 82, bit for bit, on every producer that has a reset (K-S, K-J, H-R, R-W, the page producers, B-JS); EXACT.
  On R-N, which runs T4 and T7 as two processes, G5 checks the split (the second process's steps are the sequence's
  steps from the reset on) and cannot fail by a skipped reset; that is stated with its rows. Plant P5: a copy of the host
  that skips `gw_reset` inside T7; G5 FAILS if the tail still equals. Nonzero in: every logit of steps 173 to 255 (the
  position no longer restarts at 0).
- **G6 page transport.** The digest the page takes of each logits buffer equals the host's digest of the bytes the page
  returns; EXACT. Plant P6: the page host changes one byte of one returned buffer in transit; G6 FAILS if the two digests
  still agree. Nonzero in: that byte.
- **G7 blind evaluator.** B-JS (reading its own generator's files, equal after G3) equals K-S in bits on the gate cores
  (S16, S32P, GI_1_1, GI_7_61, GI_64_192, HOT, COLD, ZEROS, S32Z, V6Q16) on T1 and T7: 20 runs; EXACT. Plant P7: the
  constant `C3` of B-JS's EXP (bits `0x3E2AAAAB`) one unit in the last place up (`0x3E2AAAAC`) in a copy; G7 FAILS if no
  logit differs. Nonzero in: the EXP calls whose output bits change under the plant. That count, over every EXP call
  (softmax and TANH) of S32/T1, is printed before G7 reads the plant; if it is 0 the plant is replaced, before G7 runs, by
  the same change to `C2` (`0x3F000000` to `0x3F000001`), its count printed the same way. (Why not `C7`: one unit of `C7`
  moves `r * C7` by about `5e-12`, under a tenth of an ulp of `C6 + r * C7`, and changes no EXP output in 4,000,000
  arguments drawn uniformly in `[-30, 5)`, while one unit of `C3` changes of the order of `2e-3` of them and of `C2` of
  the order of `3e-2`: mend 2's check gave `2.6e-3` and `2.8e-2` on 4,000,000 draws, reader A of draft 3 `1.9e-3` and
  `3.0e-2` on 1,000,000, both with `C7` at 0; arithmetic on the sheet's EXP, off every staked point. The count printed
  before G7 decides, not these rates.) Plant P7b: a copy of B-JS that flushes
  every subnormal result to a zero of the same sign, run on COLD/T1; G7 FAILS if no logit differs. Nonzero in: the
  subnormal values of COLD's MLP (section 4's counts). **Exchanges.** If B-JS differs, its author is told only the step and
  the first differing state among the thirteen states of that step (`gw_state` 0 to 12), never code or values; at most
  three exchanges; each is logged with the author's change and the diff of B-JS between rounds. Past the third, G7 is red.
  The result names every state B-JS matched only after an exchange, and at those states B-JS is not counted as an
  independent foot (M-LEGS-SHARE-A-FOOT).
- **G8 function (per arm, core and graph: KS on its forward; ORT and RT on the batch graph and on the with-past
  graph).** On every core that arm is timed on (KS: S16Z, S32Z, S64Z, S32PZ; ORT and RT: S16, S32, S64, S32P, COLD,
  V6Q32, S32Z), on T2 and T5, with `d(X, Y)` the largest absolute difference of a logit over all steps of both
  sequences (printed with where it is). For KS, ORT and RT on S32Z, G8 also runs the TRUE graph (ORT and RT: the batch
  graph) twice on a window of T2's first byte (T = 1) and prints the one-byte twice-run distance and the 256 logits'
  sha256: rule 7's tie for those arms. Three terms are printed: `t1` the TRUE graph run twice, `t2` the batch graph
  against the with-past graph (ORT and RT), `t3` the TRUE graph against the kernel; the floor is `max(t1, t2, t3)`.
  Planted graphs: (a) one unit's code sign flipped (block 0, side 0, unit `n`, starting at 0); (b) one atom index off by
  one (block 0, side 0, unit `n`, term 0, `idx + 1` modulo atoms); (c) for the batch graph the causal mask dropped, for the
  with-past graph position 0's cache entry dropped from every later step, for KS `wpe` rows 0 and 1 swapped in the file;
  (d) on gated cores, the gates dropped (`s`, `s2` read as zero). A plant is VOID when `d(plant, TRUE)` is at or below
  ten times the floor (M-FLOOR-UNSTAKED's factor). A VOID plant (a) or (b) is replaced by the same plant at unit `n + 1`,
  up to 8 replacements. Green when (i) at least one plant (a) and one plant (b) are non-void within their nine tries,
  and (ii) for every non-void plant `d(plant, kernel) > d(TRUE, kernel)`. Condition (ii) follows from the VOID rule: `d` is
  a largest absolute difference, a metric, so `d(plant, kernel) >= d(plant, TRUE) - d(TRUE, kernel) > 10 max(t1, t2, t3) -
  t3 >= 9 t3`, which exceeds `t3 = d(TRUE, kernel)` when `t3 > 0` and is above 0 when `t3 = 0`. It is printed as a check
  of the instrument's arithmetic; the gate's content is (i). So a green G8 says: this arm on this core and
  graph resolves the sign of one unit's code and one atom index at ten times its own measured distance from the kernel.
  A red G8 leaves that arm's cells on that core (and regime) unread and listed; it does not make another core's cells
  unread. Printed beside, deciding nothing: the bound of the kernel's own EXP polynomial, relative `7.3e-9` a call; and a
  ladder of plant (a) over units `0 .. 2^k - 1` for `k = 1 .. 8`, with the smallest rung that is non-void; and for RT,
  the TRUE batch graph run once on S32 on the unoptimised `wasm-bindgen` output, with its largest logit distance from the
  optimised build (section 3). Each ONNX graph
  is gated against the kernel on its own (the batch-against-with-past term enters the floor and is not a gate). Plant P8:
  for ORT and RT, the TRUE graph replaced by planted graph (d) on S32; for KS, the TRUE file replaced by plant (c)'s file
  on S32Z; G8 FAILS if that core stays green. Nonzero in: for (d), every logit after the first MLP (the gates' entries
  are drawn at `2^-5`, nonzero but for draws of exactly 0, whose count is printed); for KS's (c), every step at position
  0 or 1 and every later step's attention (the count of entries that differ between `wpe` rows 0 and 1 is printed).
- **G9 cold start.** Each trial launches a new Chromium process with a new empty profile directory, opens one context
  and one page; `Network.setCacheDisabled` is on, the server sends `Cache-Control: no-store`, and every URL carries a
  unique query. EXACT when (i) the server's log shows every file of the arm fetched exactly once in that trial, and (ii)
  the browser's and the renderer's process keys printed for the trial differ from those of every earlier trial of the
  same part in the same session, a process key being the pair (process id, process start time in clock ticks, field 22
  of `/proc/<pid>/stat`), which a new process cannot share with an earlier one even when the id counter wraps (this
  guest's `pid_max` is 32768) (V8's compiled-module cache lives in the process and its code cache in the profile; a new
  process with a new profile drops both, with the HTTP cache). Plant P9 (on ORT and on K-S/C): two trials in one browser process with the HTTP cache on
  and the same URL; the log shows a missing fetch and G9 FAILS if it stays green. Plant P9b (on ORT and on K-S/C): two
  trials as two contexts of one browser process with unique URLs; the process keys repeat and G9 FAILS if it stays green.
  Nonzero in: the fetch of the arm's files (P9) and the process (P9b). The time of a second load in a warm context is
  printed beside, deciding nothing.
- **G10 timing.** Two gate groups, one per host: **GATE/Node** (K-S in Node, part G) and **GATE/Chromium** (K-S/C in a
  cross-origin isolated Chromium page, part GC, the same page host and driver as parts B, H, C and D), each on S16, S32,
  S64, S32P. **G10a, before the host's timed parts.** In each group, instances A, A', A'' and three planted instances in
  the interleaved design of section 7: P2-doubled (each pass run twice, each with its own reset, timed as one: doubled
  work), P14 (256 steps, a reset, then the same sequence's first 102 bytes: 358 steps) and P10b (256 steps, a reset,
  then the same sequence's first 8 bytes: 264 steps, 3.1 % more steps; section 7, "What ties a plant pass to its work"); the raw lines carry section 7's labels (`nullA`, `nullB` with A'' as `B2`, `plant:<name>`). `L_G` is the
  largest `|ln n|` over the session's 8 null ratios of the group (A/A', A/A'' on each core). Green when, on every core,
  `|ln r_P2-doubled| > L_G` and `|ln r_P14| > L_G` with `r_P = med(P) / med(A)` and the plant slower; and every timed
  pass's digest and step count is checked as in section 7; and the regime rows are EXACT: placement (every timed process
  on processors 2 and 3) on both hosts, and on GATE/Chromium `crossOriginIsolated` true and the measured
  `performance.now` tick at or below 0.005 ms (the isolated tick seen on this machine, section 12 item 2). A red G10a in
  GATE/Node stops that session's Node timed part (A); a red G10a in GATE/Chromium stops its Chromium timed parts (B, H,
  C1, C2, D1, D2). Plant P10c (GATE/Chromium only): a copy of the page server that omits the
  `Cross-Origin-Embedder-Policy` header; the page reads `crossOriginIsolated` false and a coarser tick, and G10a FAILS if
  its regime row stays green. **G10b, after the last timed part, before any answer is computed,** for each group over the
  three sessions (`M = 24` each): every timed pass's digest and step count checked; P2-doubled and P14 separated on
  every core; and the median over the group's 12 draws (4 cores x 3 sessions) of `|ln r_P2-doubled - ln 2|` at or below
  the group's band `L`. Derived: if a doubled pass is truly twice the work and its 12 deviations from `ln 2` are
  exchangeable with the 24 nulls, the median of the 12 exceeds the largest null only when the 6 largest of the 36 values
  are all plant draws, chance `C(12,6) / C(36,6) = 924 / 1,947,792 = 4.74e-4` a group; a timer that does not see
  doubled work reads `ln r` near 0, `0.693` from `ln 2`. A doubled pass that is not exactly twice a single pass in time
  (a warm second pass) moves that median with no timer fault; that risk is the lead's to weigh and is not widened here:
  the median of `|ln r_P2-doubled - ln 2|` is printed per core and group with P10b's and P14's separations, so the
  timing's resolution is on the record whatever G10b reads. And the blind author's `cmp.mjs timing` gives the same
  voids, medians, `ln r`, `M`, `L` and own bands as the instrument's for every group, EXACT (groups KS and COLD compared
  inside the sealed file, section 7). A red G10b in GATE/Node leaves rules 3 and 8 NOT-READ; in GATE/Chromium, rules 3 to
  7. Nonzero in: P2-doubled doubles every step; P14 adds 102 steps; P10b adds 8; P10c removes one response header from
  every page response.
- **G11 regime.** Each module's imports, memory pages (`gw.wasm` 126, `kernel.wasm` 1786) and the absence of
  `memory.grow` read from the bytes before and after every part; rustc 1.95.0, Node v22.23.5 and Chromium 158.0.8127.88
  read from the tools and printed; EXACT. Plant P11: a copy of `gw.wasm` with one import added; G11 FAILS if it is not
  refused. Nonzero in: the module's import section.
- **G12 work count.** Section 6's expected counts, EXACT on the 26 cores other than HOT and at least one written step
  per producer on HOT. Plant P12: a copy of the K-S host that stops T3 after 255 steps; G12 FAILS if it stays green.
  Nonzero in: step 255 of T3 on every core.

## 9. The second instrument, by a blind author

`PROCESS.md` rules 2 and 3. A separate session started outside the repository, given the sheet
`conformance/omega/GW_INFER1_SHEET.md` alone, logging what its harness loaded and every file it opened. From the sheet
it writes, in Node with no packages: (1) a generator of the 27 cores and 7 sequences; (2) an evaluator of the function
(B-JS) that reproduces f32 arithmetic by rounding after each operation, independent of RATCHET's source, from which
every other bit-class producer of the lane descends (R-N, R-W and H-R from `lib.rs`; K-S and K-J from the WAT text
written to it); (3) a comparer of logits files and the timing statistics computed from raw timing files. The sheet
also says that a code's index and sign depend only on (block, side, unit, term) and `atoms`, so the author can compute them
once per run (section 10's cost carries the hashing uncached). The sheet fixes
the box of quantities, the parameters, the command lines and the output names and formats; it gives no value and no
expected result. Of the timing it defines only arithmetic on raw files: the void of a pair and a cell, the medians, the
ratios and their logarithms, and over a named group the count `M` of non-void null ratios, their largest absolute
logarithm `L` and each cell's own largest; it does not define "separated", the sign rule over sessions or the bound, which
are the rule under test and are applied by the instrument to the values both comparers agree on (`PROCESS.md` section 5,
rule 2). It does not say which cells are compared, which engines produced the files, or what any rule expects. Its list of what the author must not open names the projects and the model whose source would break
blindness (GoldWorm, kindscope); that list names no engine under test. Its seeds are given in hexadecimal; as ASCII they
spell GOLDWORM, GWINFER1, GW_TEXT3, GWINFSE5 and GWZEROS1, which the sheet does not point out. Its gates are G3
(generator), G4 (comparer, on the planted pairs and on every real pair), G7 (evaluator) and G10b (the timing statistics
computed by both on the same raw files, EXACT). Whether SPEC_GOLDWORM's text is enough for a bit-exact evaluator is the gap
reader's finding (it is, with seven small definitions); the sheet carries them as definitions. The sheet names cores and
sequences neutrally, so that no name points at a rule or an engine; the instrument holds the map: `A16`, `A32`, `A64`,
`A32P` are S16, S32, S64, S32P; `B_q_atoms` is GI_q_atoms; `H`, `C`, `Z` are HOT, COLD, ZEROS; `A16U` to `A32PU` are S16Z
to S32PZ; `K16` to `K64` are V6Q16 to V6Q64 and `K16U` to `K64U` their ungated twins; `S1` to `S7` are T1 to T7.

## 10. Runs and cost

**Three sessions**, each changing something that should not matter: session 2 reverses the order of the arms (B A A B)
and of the equality producers; session 3 starts the alternation with T5 and adds B-JS, written from the sheet by
another author, as a sixth producer of rule 1 on every core and sequence (a change of the set of producers). Each session
starts from fresh processes and fresh browsers. The equality read is deterministic and is taken three times so that the
three files can be compared byte for byte.

**Cost, estimated by arithmetic, nothing timed for it.** Pass times taken from the seen records: K-S on S32 about
0.85 s a pass (3.3 ms a byte, sibling session), R-W about 0.59 s (2.3 ms), S64 about 1.6 times S32 (R-W's S64/S32 ratio
on the lane's record, 1.59) and S16 about 0.8 times; KS about 0.13 s; ORT and RT at an assumed bound of 2 s a pass (no
record; parts C and D print it before reading); COLD at an assumed ten times S32 for the kernel arm (no record); B-JS
unseen. Equality (part E): 189 runs per producer, 0.85 to 1.4 s a run for K-S: K-S, K-J and R-W about 3 min each in Node
and the same in the page, H-R and R-N about 1 min each: about 20 min. G8 (parts F1, F2): per arm 7 cores x 2 sequences x
2 graphs x 6 to 22 runs of at most 2 s, plus the printed ladder: typical about 14 min, at most about 29 min a part. G10a
(part G): per core six instances, five blocks a round (`nullA`, `nullB`, three plant blocks) of four passes in six
rounds and three warm-up passes an instance, with P2-doubled at twice a pass's work, P14 at 1.4 and P10b at 1.03: about
137 single-pass units timed and 22 warm-up a core, about 160; over S16, S32, S64, S32P (0.8 + 1 + 1.6 + 1 = 4.4 times
S32) at 0.85 s: about 10 min; (part GC, the same design in a page): about 10 min. G7 in part E: 20 runs of B-JS, about 4,950
steps (HOT's two runs write 131 and 214), 1 to 12 min at the B-JS step cost below. Part A: rule 3 Node, 84 passes a cell at a mean of 0.72 s, about 6.5 min for six cores and
about 7 min for COLD; rule 8, about 4.5 min and about 11 min for its COLD cells: about 30 min. Part B: rule 3 Chromium
about 14 min, rule 4 about 3 min: about 17 min. Part H: 4 cells x 72 trials (12 of each arm in each of
three pairs, section 7) at up to 4 s (launch time unseen), 1,152 s, and the plants P9 and P9b (8 trials): about 20 min.
Parts C1, C2, D1, D2: 6 cells each at up to 1.43 s a pass, with COLD's cell about 7.4 min: about 18 min each. A session,
the parts summed (E 20, F1 and F2 14 to 29 each, G 10, GC 10, A 30, B 17, H 20, C1 to D2 72, G7 1 to 12; E's 20 min is the equality
producers alone, so G7's runs, which part E also holds, are counted once, here): 208 to 249 min, about 3.5 to 4.2 h. The B-JS step cost, by arithmetic, unseen: 10 to 50 ms for about 3 million
rounded operations, plus the codes' hashing if the author does not keep the codes across steps: 6 blocks x 2 sides x
768 units x 4 terms = 36,864 BigInt hashes a step, at a few microseconds each about 0.1 s (reader A of draft 2's
estimate); so 0.01 to 0.15 s a step. Session 3's parts J1 to J3: 189 runs, 27 x 1,736 = 46,872 steps (HOT fewer), 8 to
117 min in all, each part of nine cores (at most 15,624 steps) at most about 40 min. Builds (the referee examples,
RATCHET's crate native and wasm32, rten's wasm build with `wasm-opt` from `binaryen` 132.0.0, about 40 s for the
optimiser on the session's note, the page hosts) and the gates' first runs: about 1 h. In all, 1 h + 3 x (3.5 to 4.2 h)
+ 8 to 117 min: about 11.5 to 15.5 h; no single part over one hour, and a part whose recomputed estimate passes one hour stops before its read
(section 7).

**Underived numbers, for the research lead** (each is a choice, set beside the seen figure named; none is set from a
staked read):

| number | where | set beside |
|---|---|---|
| 3 warm-up passes of each instance | section 7 | the first call 1.6 to 1.85 times a warm call (the machine reader's neutral loop); the settling ratio is printed, deciding nothing |
| 12 timed passes per instance per pair, in 6 rounds | section 7 | warm IQR over median 0.0036 (Node), 0.0257 (Chromium) on the neutral loop |
| 3 sessions | sections 7, 10 | the false-separation bound's dependence on 3 draws |
| 72 trials a cell in rule 7 (12 of each arm in each of `real`, `nullA`, `nullB`) | section 7 | fresh-process IQR over median 0.0635 |
| the window of 256 bytes | sections 5, 7 | the lane's sequences and SPEC_GOLDWORM's cache of 256 rows |
| ORT and RT pass bound 2 s; COLD at ten times S32 | section 10 | none on record; printed before each part reads |
| 9 tries for a VOID plant | G8 | none |
| ten times the floor | G8 | M-FLOOR-UNSTAKED's registered factor |
| P14's 102 extra steps; P10b's 8 | G10 | none; P14 is near a 1.4 ratio of steps |
| load average 4.0 | section 7 | the 4 processor threads; KBENCH-1 run 1's load near 20 |
| at most 3 exchanges with the blind author | G7 | none |
| one hour a part | sections 7, 10 | the house's bound on a part |
| the timed sequences T2 and T5; G8 on T2 and T5 | sections 7, 8 | the lane's T2 speed figures |
| HOT at row 131; COLD's `2^-64` and `2^120`; ZEROS's one in eight | section 4 | the draw rule's scales |
| the isolated page's tick at or below 0.005 ms | G10a | Chromium's isolated tick on this machine, 0.005 ms (section 12 item 2) |
| P7 on `C3`, falling back to `C2` | G7 | the EXP polynomial's sensitivity by constant (G7), arithmetic off every staked point |

## 11. What would be a surprise large enough to run again

Any bit of difference inside the bit class (EQ-NEW-DIFFERS or EQ-PAGE-DIFFERS): the run is made again in order on the
same bytes and the files compared, and a DIFFERS that repeats is reported cell by cell to the research lead before any
other line is read. HOT refusing at a step other than 131 on any producer, or on one producer and not another. COLD's
subnormal counts at zero, or P7b not convicted. SPEED-TRACE-KERNEL-FASTER, or rule 3 reading differently in Node and in
Chromium. VALUES-FREE with COLD's subnormal counts nonzero. `|ln r_P2-doubled - ln 2|` above its GATE group's band on most cores, in either group. Any G8
distance on an ungated core larger than the smallest non-void plant on a gated core of the same shape.

## 12. Seen before this was written (all of it)

Everything below was seen before any number of this stake was written. None of it sets a bar; none of it earns anything.

1. **The sibling session's table** (RATCHET branch `claude/wizardly-volta-t7aw8t`, commit `37c3fe90`, file
   experiments/trace_engine/HOLON_KERNEL_CHECK.md in RATCHET, read with `git show`): one cloud container, x86-64, 4 cores,
   Node v22.23.5, rustc 1.97.0, against CIRISHolon `c1ad1427`: four cores' digests equal `pinsgw.json`; native logits
   files 16 of 16 equal; `gw.wasm` against RATCHET's native on 4 cores by T1 to T4, 3,817,472 logits, 0 bits differ;
   RATCHET's WebAssembly against native on 12 runs, 0 bits differ; S32/T2 digest `be3b9838...3c41`; a one-bit control,
   51,154 of 65,536 logits differ; speed S32, one thread, "decides nothing": `gw.wasm` 3.3 ms a byte, RATCHET's
   WebAssembly 2.3 ms a byte. Its WebGPU section: the only WebGPU device there was SwiftShader under Dawn; Holon's
   `gate_arith.mjs` 125,641,694 cases over 73 operations, 0 differ, 14 of 14 plants; the kernel's shaders not obtained.
   The same commit changed one row of RATCHET's HOLD.md (the lane's row, adding that run). From the freeze to the score
   no session of this experiment reads that branch again, nor any newer record of a comparison run.
2. **The machine reader's jitter** on a neutral 2e8 add-and-xor wasm loop, this container: Node warm median 141.20 ms,
   IQR over median 0.0036; fresh processes 226.43 ms, 0.0635; Chromium warm 142.71 ms, 0.0257; first call 225.40 ms (Node)
   and 262.61 ms (Chromium). Chromium's `performance.now` tick 0.1 ms non-isolated and 0.005 ms isolated; a 5 MB local fetch
   41.7 ms and 34.4 ms. Each guest processor lists only itself as a thread sibling, there is no cpufreq, and `/proc/stat`
   shows nonzero steal (the relational reader, read 2026-12-21).
3. **The lane's records**: H-W 2.639 ms a byte and H-S 2.679 ms a byte (S32/T2, Node v20.20.2, the research lead's
   machine, `engine/kernel/gate_gw/STEP3_RECORD.md`); R-N 1.11 ms a byte and R-W 1.71 ms a byte
   (`engine/kernel/gate_gw/STEP2_RECORD.md`); GW3 16 of 16 pins equal on R-N, R-W, H-R, H-W, H-S; step-0 plant counts on
   S32/T1 (GWP3 250 of 256, GWP3b 248, GWP10 251, GWP12 253; GWP1 36,782 of 36,864 terms; GWP4 18,374 of 36,864); the
   overflow core refusing at step 65 on every producer; the joined kernel `ce5ead1d` landing run on an Apple M4,
   unreviewed. **A count the records give two ways, taken as generated and flagged for the research lead:**
   `STEP2_RECORD.md:10` and `STEP3_RECORD.md:11` give 3,817,472 logits for the 16 pins ("12 runs of 256 steps" and 4 of
   200), while the sequence table gives 12 x 256 + 4 x 200 = 3,872 steps, 991,232 logits, the figure of GW2 in
   `STEP1_RECORD.md`. Nothing here stands on either count; G2 compares the 16 files by sha256.
4. **RATCHET's page engine and model**: 135 ms for a 256-byte forward pass in Node (its wasm README) and 124 ms (its
   parity file), worst logit 1.5064e-5 against NumPy float64, RATCHET's machine; bits per byte 1.007349096130 against
   the card's 1.007349040026 (native, 12 threads); the engine 77,911 bytes, the model file 11,231,288 bytes, header 4,656
   bytes, 53 F32 tensors, `head.weight` bytes equal to `wte.weight` bytes.
5. **KBENCH-1** (`engine/kernel/KBENCH1_STAKE.md` and its amendments and runs): KG3's hand-set 10 % repeat agreement red
   at a load near 20 (spreads 19.3/11.4, 6.5/12.9, 27.6/11.0 %); run 2 kernel over Rust 0.257, 0.254, 0.264; the stake
   refused by today's audit (9 reasons).
6. **The runtimes' files** read by the gap reader: onnxruntime-web 1.31.1's wasm sizes and digests, its thread clamp
   (one thread on a page that is not isolated, `min(4, ceil(cores/2))` on an isolated page), its shared-memory import at
   every thread count, its per-run copies; onnxruntime-node 1.31.1's library digest; rten's version line, its operator
   coverage, its Int32 mapping of INT64, its one-thread build; `engine/NL_BRIDGE.md`'s rten figures on the lead's i9
   machine, native, never in a browser. The fork's Makefile `wasm` target (read with `git show` in this mend).
7. **RATCHET's ABG-1 text** at HEAD (by `git show`, in this mend): its arms run on one Rust decoder
   (phone_engine/src/gw.rs, runner src/bin/abg.rs); the trace engine is its "second engine", read by its gate G4
   and its line W; S1 and S2 are COLD lines of the decoder's time per byte, native, with 96 MB written before every byte;
   its smoke figures (cold live_32 0.66 and traced_32 1.17 of dense's time per byte). RATCHET's HOLD.md line 14: "kindscope
   page engine swap | not started; asked of Eric whether to wait for ABG-1 | Eric's answer".
8. **Every "seen" list in the Read returns**, gathered by code and printed whole in the appendix below.
9. **The session's note on draft 2** (`SESSION_NOTE_D2.md`), a resource probe of the RT arm's build, no model loaded and
   nothing timed between engines: the fork cloned and checked out at `753d1fdb`; the `wasm32` build with `+simd128` and
   feature `wasm_api` finished in 53 s here, `rten.wasm` 4,136,142 bytes; `wasm-bindgen` 0.2.105 with `--target web
   --weak-refs` wrote `rten_bg.wasm` (3,783,915 bytes, sha256 `f1a6b0f84bd879d9405979bfae3f531faf2702455585f2470d0c74e146b8d594`)
   and `rten.js` (19,771 bytes); the glue's `Model` takes the `.onnx` bytes and runs named inputs and outputs by node id.
   As corrected in `b582fa78837a4155dc36bb7ed8c659bb41a79c76` (after draft 3): `wasm-opt` is not installed here, and
   npm `binaryen` 132.0.0 gives `wasm-opt version 132`; the fork's tools/optimize-wasm.sh with it on the path
   (`--enable-simd --enable-reference-types -O2`, 40 s here) wrote the optimised `rten_bg.wasm`, 2,961,226 bytes, sha256
   `860c955dba0612bfcfcceb15682c8b828ba1f2a88bc51cb79d0d78e1ff1dd1ae`. Both files as seen, taken as generated; the
   arm's digest is the one taken at the build (G1).

## 13. Taken as generated, for the strengthening pass

The research lead's rule of 2026-12-18: a record's statements are taken as true when they were written; that a cited
thing exists where named is checked; nothing is re-derived. Taken that way here, from the soundness table
(`study/forward/kernel.gw.infer1/SOUNDNESS.tsv`, 24 items checked by code, none unsound): the lane's step 1 to 3
records and logs (sound, measured on the lead's machine, not rerun before G2), with the two logit counts of section 12
item 3 taken as generated; GOLDWORM ruling 1 (sound); the joined kernel's landing run (`ce5ead1d`, sound with a limit:
unreviewed); the vendored trace engine (sound); the regenerated pinned cores and texts (sound: 8 of 8 digests equal);
KBENCH-1 and its runs (sound); TRACE-FRAME-1 (taken as generated: a draft); `Read.lean`, `ReadAny.lean`, `Paid2.lean`
(sound with a limit: they do not bind the kernel's bytes); `Object.lean`, `Tier.lean`, `StraightLine.lean`,
`ReadStack.lean` (taken as generated, background); RATCHET's trace engine at HEAD (sound with a limit: the bound commit is
absent from the shallow clone; the bytes at HEAD equal the bound digests); RATCHET's ABG-1, CAL-1, CAL-Q1 records (sound
with a limit); RATCHET's cal_result.json and parity file (taken as generated); the v6 model file (sound); RATCHET's
abg_export.py (taken as generated, never run; this stake reads only its mapping lines 58 to 67); RATCHET's HOLD.md (taken
as generated); `engine/NL_BRIDGE.md` (taken as generated); the gap readers' bridge identity (read and checked in algebra
by that reader) and spec sufficiency (read). The stake stands on none of them for a bar.

## 14. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what in this stake stops it |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | read the set when only a set holds the quantity | treating equality or speed as a property of `gw.wasm` alone | every staked quantity is a set's: equality is held by {producer A, producer B, core, sequence, toolchain}; a time ratio by {kernel arm, other arm, host, runtime, machine, load, the weights' values} (rule 8 reads values as their own axis); the rules name the set in each cell and in each result line (sections 6, 7). RelationalEndToEnd's no-gos (`frame_boundary_schedule_one_class`, `stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det`) concern one-body read schedules and CP; this plan searches no schedule space, so none refuses it |
| M-READER-LEFT-OUT | name the reader, kept or fresh, and what it drops | leaving the host, the comparer and the timer outside the account | the engines' state is kept across the steps of a sequence (the key/value cache) and made fresh by `reset` (G5 reads it: T4, T7); ORT and RT keep it through the with-past graph's inputs (section 3); KS keeps none across calls and rescores the window (rule 4 times it only on a window). The digest reader is fresh per file and does no arithmetic on a logit; the timer is fresh per pass while the JIT and page state it reads are kept across passes (the warm-up, section 7); rule 7's reader is a new browser process with a new profile per trial, which drops the HTTP cache, V8's in-process compiled-module cache and the profile's code cache, shown by G9's fetch log and process keys (id and start time) and convicted by P9 and P9b |
| M-JOINT-NOT-MEASURED | measure what the readers hold together | pairwise closeness taken as a joint | inside the bit class equality is transitive on sha256-equal files, so the producers equal to one file are jointly equal (a proof); two comparers of separate authorship read every pair (G4b); the read is taken three times with the order of producers changed and, in session 3, a producer of another foot added (section 10). In the tolerance class closeness is not transitive: the three distances K-S to ORT, K-S to RT and ORT to RT are read together on each core (section 3). The joint of equality, speed and size across arms is reported as a table; nobody measures it as one quantity, said in section 16 |
| M-DEVICE-CLASS | two runtimes of one function disagree as much as two machines | comparing KS, ORT or RT in bits | equality is staked only inside the bit class; the tolerance class enters only G8 (section 1) |
| M-PROVENANCE-OVERREACH | a digest names what it measured | naming a module by its role, not its bytes | G0 and G1: every byte run named by sha256 read back from the file opened; plants P0, P1 |
| M-PLANT-OBS | a plant must fire on the carrier of record | plants on cores no rule reads | P2 on S32 (a pin rule reads), P5 on T7, P7 and P7b on the gate cores, P8 on S32 and S32Z, the G10 plants on the pinned cores of both GATE groups, so the page's timer (the reader of rules 3 to 7's Chromium cells) has its own planted faults in GATE/Chromium (P2-doubled, P14, P10b) and its isolation and tick their own (P10c) |
| M-PLANT-SECTOR | a plant must be nonzero in the sector it acts on | a code-sign plant on COLD where a unit's products never reach a logit; "gates dropped" on an ungated core; P8 on KS with no gates | COLD rescaled so its subnormal values reach `x` (section 4), with P7b convicting a flush; each plant's sector named and counted before its gate runs (section 8); plant (d) only on gated cores; KS's P8 is plant (c) on S32Z; G8 plants VOID at or below ten times the floor are replaced |
| M-CONTROL-CANNOT-FAIL | a control needs an outcome that counts as failing | gates that cannot turn red; G5 on R-N | each gate's FAILS condition with its number (section 8); G5's rows on R-N stated as a check of the split that cannot fail by a skipped reset |
| M-FIRST-VIOLATION-ONLY | report every violation, not the first | EQ-NEW naming only the first differing cell | rule 1 and rule 2 print every differing cell with counts; every gate prints every red row |
| M-FLOOR-UNSTAKED | a distance needs its floor measured, and a node below ten times it is VOID | G8 reading "nearer" with no floor, or a floor of the wrong quantity | G8's floor is `max(t1, t2, t3)`, with `t3` the TRUE graph's own distance from the kernel, measured in the same session; a plant within ten times it is VOID |
| M-IDLE-CALIBRATED-TIMEOUT | take the noise in the regime of the read | a band from the neutral loop's jitter, or one band pooled across hosts and regimes | one band per rule, host and regime, from the same sessions' nulls interleaved with the real blocks (section 7); loadavg gated at each part's start and end; no plant ends on a timeout |
| M-PLACEMENT-LOTTERY | placement moves a head-to-head | arms on different processors or a minimum taken as a floor | both arms in one process or page, interleaved; both hosts on processors 2 and 3, server and driver on 0 and 1; the processor and steal printed per pass; medians, not minima; P2 must read near 2 |
| M-CACHE-KIND | name which cache a cold read clears | a "cold" trial that hits the HTTP cache or V8's compiled-module cache | G9: a new browser process and profile per trial, cache disabled, unique URLs, the server's fetch log, process keys (id and start time); plants P9 (HTTP cache) and P9b (one process) |
| M-PROBE-THE-RESOURCE | probe what the run needs | ORT's shared-memory import failing on a page that is not isolated; a full disk | every page cross-origin isolated (section 7); `crossOriginIsolated` true and the tick at or below 0.005 ms an EXACT row of G10a in GATE/Chromium, convicted by P10c; G11 prints each module's memory; a disk probe of each part's expected size before it runs |
| M-BIN-OVER-TOLERANCE | a timer tick coarser than the effect | timing at 0.1 ms on a page that is not isolated | isolated pages, measured tick printed; the unit is a whole pass (hundreds of ms), not a step |
| M-PINNED-AT-A-CLAMP | a setting clamped by the runtime | ORT clamping threads | realised threads, SIMD and pages printed beside each time (section 7) |
| M-BASELINE-STARVED | give the compared arm the history the method has, and its release build | ORT or RT recomputing the prefix each byte against a cached kernel; RT timed on its unoptimised build | the with-past graph keeps the history; KS timed only on a window (section 3, "The history each arm is given"); RT is the fork's Makefile target followed whole, `wasm-opt` included (section 3) |
| M-CHEAPER-THAN-ITS-PRICE | a time below the work's price is not a time | a pass that ran no steps, or a memoising engine | G10: each timed pass's digest and step count equal the equality file or the arm's TRUE logits; blocks alternate T2 and T5; rule 7's one-step trials tied to step 0 of the S32Z/T2 equality file or to the arm's one-byte TRUE run from G8 (rule 7) |
| M-VACUOUS-SUCCESS | zero checks under a green banner | a comparer that compared nothing; every producer refusing before its first step | G4's empty and unequal pairs must be errors; every comparer prints its count of bytes compared; G12's work count, EXACT, with 1,736 steps a core |
| M-TRUNCATION-AS-ERRORBAR | self-consistency is not a distance to the answer | taking RATCHET's 1.6e-5 against NumPy as a tolerance | no tolerance is taken from any record; G8 is a nearness order against plants with a measured floor |
| M-LEGS-SHARE-A-FOOT | producers that share a source are not independent | five equal producers read as five witnesses; a blind evaluator steered by feedback | R-N, R-W and H-R descend from `lib.rs`; K-S and K-J from the WAT; B-JS from the sheet, by a blind author, a producer of rule 1 in session 3; its exchanges capped at three and every state matched after one named and not counted independent (G7) |
| M-NAMED-POINT-SHIFTED | a named point moves under a change of form | "ungated equals dense" read as bits | the identity holds in reals, and in floats only while every `xh` is finite; `F = Zc Ut` is a reassociation: KS stays in the tolerance class (section 3) |
| M-BAR-FROM-THE-READ | no bar read off what it grades | a speed bar from the seen 3.3 against 2.3 | no hand-set bar; each band is measured by rule; the seen numbers set nothing (section 12); every choice listed as underived (section 10) |
| M-REGIME | a constant carries its regime | quoting a time without core, sequence, host, thread count and machine | every time printed with its cell, session, host, runtime, processor, steal, load and tick (section 7) |
| M-NO-HEAD-TO-HEAD | compare at equal work | timing the kernel's steps against a recomputing engine | one unit of work per cell (a pass or a window), the same core and bytes for both arms |
| M-STALE-INSTRUMENT | results stand on committed files | citing scratch paths | the results document, the digests, counts, differing cells and raw timing files (except the seal's, whose sha256 is committed) under `conformance/omega/` committed, logits regenerable by `run.sh` (section 18); no scratch path in any committed script |
| M-STALE-STANDING-VIEW | a plan view goes stale | reading SPEC_GOLDWORM's planned evidence line as a result | section 12 lists what is recorded; the lane's GOLDWORM_RESULTS.md is not in the tree and nothing here stands on it |
| M-VERDICT-DROPS-A-STAKE | every rule gets its answer | reporting only the rules that came out | the results give one answer to each of the eight rules, with every cell; rules 4 and 7 give the one line "read and sealed" with the packs' sha256 until the research lead's word, and then exactly one answer from the scoring command (section 7, "The seal") |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument measures the thing named | timing a different function on one arm | G8 holds each tolerance-class arm to the kernel's function on every core and graph it is timed on |
| M-SPINE-UNREAD | read the spine before staking | staking the read's algebra as a finding | section 2: the spine's read is cited, and nothing it proves is staked |
| M-SCREEN-SCOPE-UNSTATED | a search that found nothing states its scope | "no prior art" stated bare | section 15 states the search of `PRIOR_ART.md` exactly |
| M-REVIEW-AFTER-THE-MERGE | review before declaring | writing a comparison into a root document before the reads | nothing goes to a root document; an independent read of the result on a different model before any headline (section 18) |
| M-FORMAT-FLOOR | a printed precision is a floor | rounding a time or a distance in print | times kept in raw files at the timer's resolution; distances printed in hex beside decimal to 9 significant digits |
| M-EMPTY-SECTOR | a sector expected nonzero can be empty | COLD with no subnormal value reaching a logit | COLD's four subnormal counts printed before any gate reads it, and P7b must change a logit; a zero count is a surprise (section 11) and COLD is then reported as a core without travelling subnormal values |
| M-SORTS-NOT-SEPARATES | a quantity must separate the readings it exists to tell apart | a band that the doubled work does not leave; a gate whose plant is the expected answer | P2-doubled and P14 against instance A in both GATE groups must read separated, P2-doubled near 2 by a derived median rule; the prereview table below |
| M-JOINT-PASS-REGION | every region a branch | a speed answer no cell can reach | each answer's region is reached by a row of the prereview table |
| M-RESERVE-BREACHED | a read that neighbours a held registration's line reaches into its region | rules 3 and 4 (and rule 7's KS and R-W cells) holding a traced-over-dense time ratio beside ABG-1's S1 and S2 | the region is named (ABG-1's S1, S2, G4 and W: its decoder's time per byte, cold, native; its trace engine's builds in bits); this stake runs no arm of ABG-1's decoder, reads no scoring text, and answers no ABG-1 line; the composite's numbers are sealed until the research lead rules (rules 4 and 7), in every form, raw lines, warm-up and hour-bound prints and both comparers' group outputs included (section 7, "The seal"); their answers are computed only on the lead's word by a command the run does not call |
| M-PARITY-PROTECT, M-LOOP-BLIND, M-HOMOG, M-COND-PROBE | contacts by wording only | (see section 2) | section 2's contact lines |

Considered and judged not to apply: M-VOLUME-SCALE and M-KINEMATIC-NONLOCAL (no grid); M-BARE-CHARGE (no charge);
M-GAUGE-LAUNDER (no gauge); M-RETRODICTION-AS-PREDICTION and M-SOLVED-THEN-PREDICTED (nothing about nature is
predicted); M-KILL-DISSOLVED (no kill a portion could absorb); M-REFEREE-FIT-FORM (nothing is fitted).

## 15. Credits and prior art

Searched in `PRIOR_ART.md` (2026-12-21, by content): no row on in-browser or WebAssembly model inference, ONNX, rten,
key/value caching, GELU, layer norm, attention, safetensors, TinyStories or GoldWorm. The rows that bear on the design:
`PRIOR_ART.md:422` (ReproBLAS, bit-identical floats, OCCUPIED), `:425`, `:427`, `:429` (floats not reproducible; no
bit-reproducible standard), `:430` ("One engine WASM->cluster", OPEN), `:453-454` (Feltor, QUDA), `:90` (Amdahl),
`:41-50` (Stapleton's engine comparison). Proposing new rows is a root-document change and the research lead's.
Credited by name, from files: GoldWorm v6, Gold Lab (MIT, "Copyright (c) 2026 GoldWorm / Andrew (GoldSnnail) Project",
DOI 10.57967/hf/10547, the DOI not looked up); RATCHET (AGPL-3.0) for the trace engine and the page engine; SplitMix64,
Steele, Lea and Flood, 2014; hashed and low-rank MLPs (HashedNets, SeedLM, QTIP) through RATCHET's object design.
Credited from the gap reader's own knowledge, not read here: TinyStories (Eldan and Li, arXiv:2305.07759), GELU
(Hendrycks and Gimpel, arXiv:1606.08415), layer norm (Ba, Kiros and Hinton, arXiv:1607.06450), attention (Vaswani et al.,
arXiv:1706.03762), the key/value cache (Pope et al., arXiv:2211.05102), ONNX and ONNX Runtime, rten (Robert Knight),
safetensors (Hugging Face), WebAssembly (Haas et al., PLDI 2017), WebAssembly against native (Jangda et al., USENIX ATC
2019), virtual-machine warm-up (Barrett et al., OOPSLA 2017), WebLLM (arXiv:2412.15803).

## 16. What it does not claim

Any quality figure; any entry read; any line of RATCHET's ABG-1 (Q1, Q2, S1, S2, L, W) or of GEN-1: no arm of RATCHET's
phone_engine decoder is run, no object is fitted, no FIT32 digest is published, and no byte of TinyStories-train from
84,000,000 to 89,999,999 (PATH-2, GEN-1 and ABG-1's texts, sealed) is read or downloaded. ABG-1's region, named
(M-RESERVE-BREACHED): its S1 and S2 are cold lines of its decoder's time per byte (native, 96 MB written before every
byte, PREREG_ABG1.md in RATCHET, its Measures and Lines); its G4 and W read the trace engine's builds in bits and
against NumPy. Rules 3, 4 and 7 hold a ratio of the trace engine over the page engine (warm and cold, WebAssembly, in
Chromium, on a synthetic core), which shares neither engine of S2's pair, nor its regime, nor its platform, and is its
neighbour in kind (a traced engine against a dense one at q 16, 32, 64); that composite's numbers are sealed until the
research lead rules, and this stake changes no ABG-1 criterion and answers no ABG-1 line. Rule 1's R-N against R-W pair is
ABG-1's G4's pair, read here on cores written by rule and on no scoring text (the lane's record holds it at 20 of 20
runs). Also not claimed: a pin, a letter or a certificate for the lane; WebGPU and the device tier; browsers other than
this Chromium; machines other than this container; equality between the bit class and the tolerance class; the joint of
equality, speed and size as one quantity (reported as a table, measured by nobody as one); that rten or ORT run as a user
would configure them on another page (one thread, this build). Not stood on: CIRISStudy holds no harvested record of lane
GW (`SOUNDNESS.tsv`, "missing"); this stake cites the lane's own files. Nothing is written in RATCHET.

## 17. Open for the research lead

- The reading of the lead's words above (adapter, sets of weights, options, the repository, the approach).
- ABG-1's neighbour (M-RESERVE-BREACHED, section 16): the composite of rules 3, 4 and 7, the trace engine over the page
  engine at q 16, 32, 64, warm and cold, in Chromium. Three courses: (a) the lead rules that this regime does not touch
  S1 and S2, and the sealed numbers are opened; (b) they stay sealed until ABG-1 is scored (this draft's course, taken
  without waiting); (c) rule 4 and rule 7's KS and R-W cells are dropped. RATCHET's HOLD.md row "kindscope page engine
  swap" is open on the lead's answer whether to wait for ABG-1.
- The task tie: no GANTT row holds the lane; F8 as background or limit is the nearest.
- The Study field: Models or Nature.
- The lane's bank ref `refs/bank/2026-12-18/kernel/goldworm` (step 4, the device read): not fetched, not cited.
- The review ledger's open items S4, N1, N2 on SPEC_GOLDWORM (T4 is 200 steps).
- No copy of `gw.wasm` or of today's `kernel.wasm` is under `engine/kernel/certified/`.
- The reviewers and the blind author are other Claude models and sessions, not another maker's.
- RATCHET's hold of 2026-12-08 on GoldWorm object work: this stake writes nothing in RATCHET and fits nothing; whether the
  V6Q cores (v6's skeleton with a drawn object) fall under the hold is the lead's.
- The gap reader's recommended extra arm, tract 0.23.12 on the same `.onnx`, is not added.
- The file is named `*_STAKE.md`, which CI's audit glob does not see; renaming it `*_PREREG.md` is the lead's.
- A Python `onnx.checker` cross-check kept only in scratch: whether it fits "no Python campaign scripts in the
  repository".
- The two logit counts the lane's records give for the 16 pins (3,817,472 and 991,232; section 12 item 3).
- The underived numbers of section 10.
- A choice made in mend 2, listed and not asked: the sheet defines only voids, medians, `ln r`, `M`, `L` and own bands,
  and the instrument applies the separation rule ("separated", the sign over sessions, the bound), so the sheet does not
  state the rule under test (`PROCESS.md` section 5 rule 2).
- Mend 2: rules 4 to 7 take EQ-PAGE-ALL-EQUAL as their precondition, which holds K-S/C to K-S; whether EQ-NEW-ALL-EQUAL
  (K-S to the referee) is added to it changes a criterion and is the lead's. Rule 3's Chromium cells no longer carry that
  gap: mend 3 makes rule 3 require EQ-NEW-ALL-EQUAL and EQ-PAGE-ALL-EQUAL both for every cell (below).
- A choice made in mend 3, listed and not asked: rule 3 is NOT-READ when either half of its precondition is not met,
  rather than answered over one host's cells; the other course (answer over the host whose half holds, the other host's
  cells listed unread) is the lead's to take by amendment.
- A choice made in mend 4, listed and not asked: a cell of rule 3 unread for a reason other than its precondition (G8, a
  digest void, load, the hour bound) is listed and rule 3 is answered over the cells read, as every speed rule is, even
  when every cell of one host is unread; the other course (rule 3 NOT-READ whenever one host has no cell read) is the
  lead's to take by amendment.
- A choice made in mend 4, listed and not asked: rule 7's equality precondition is EQ-PAGE-ALL-EQUAL whole, over every
  core, as for rules 4 to 6, not EQ-PAGE's comparisons on S32Z alone.
- Mend 3 narrowed G9 (ii) to the trials of the same part and session; reader B of draft 4 notes that the process key
  already answers a wrapped id and that a scope over the whole session costs nothing. Kept as staked; widening it is the
  lead's.
- Mend 3: the seal keeps groups KS's and COLD's `M`, `L`, `exp(L)` and bound (they hold the sealed arms' nulls); reader B
  of draft 3 judged that printing them breaks no seal. Opening them is the lead's.
- Mend 2: G10b's rule that the median of `|ln r_P2-doubled - ln 2|` sits within the group's band assumes a doubled pass
  takes twice a single pass's time; a warm second pass can turn it red with no timer fault and leave the speed rules
  NOT-READ. Kept as staked; the risk is the lead's to weigh.

## 18. After the freeze, in this order

**Before the gates: what the instrument's author can run.** (1) No code is written before the freeze commit. (2) From
the freeze to the instrument commit, an engine runs only the lane's four pinned cores on T1 to T4 for equality (on the
lane's record already, section 12), and the timing harness is exercised only on the Read step's neutral add-and-xor
module and on A against A' of one module; no time of two different engines is taken, printed or logged, and no engine
reads a new core. (3) The instrument commit (every host, page, generator, comparer, the ONNX and KS writers, `gwrun` and
`run.sh`, listed by sha256) precedes the first run of any arm on any core outside the pinned four and the first A
against B time; G0 holds each session to it. (4) A change to the instrument after that commit is committed alone with
what had been seen; one that touches a timed path voids the sessions already taken. (5) The results list under "seen
during development" every staked quantity any development run printed, with its cell.

Then: the instrument (Node `.mjs`, bash, static pages under `engine/kernel/gw_infer1/`, and the referee example `gwrun`;
no Python in the repository; rten's own build outside the workspace, its host in JavaScript); the cores' and sequences'
digests committed alone; the blind author's second instrument; G3, then the gates with their plants; the three sessions;
one answer per rule in the results document `conformance/omega/GW_INFER1_RESULTS.md`, with the digests, counts,
refusal steps, differing cells, raw timing files and gate outputs in `conformance/omega/gw_infer1_runs/` (the seal's
part excepted, section 7), logits and the seal's packs in the run's scratch and a bank ref, the packs' sha256, and for
rules 4 and 7 the line "read and sealed" until the research lead's word runs `score_sealed.mjs`; an independent read of the result on a different model before
any headline; records in `study/forward/kernel.gw.infer1/`. From the freeze to the score no session of this experiment
reads RATCHET's branch `claude/wizardly-volta-t7aw8t` again, nor any newer record of a comparison run.

## 19. The pre-review block

```prereview
[
 {"kind": "stake", "id": "EQ-NEW", "quantity": "logits whose bits differ, over every core, sequence, step, producer pair and session",
  "margin": 0.5, "margin_reason": "the quantity is an integer count; the bar sits on the cell edge between 0 and 1",
  "regions": [{"name": "ALL-EQUAL", "hi": 0.5}, {"name": "DIFFERS", "lo": 0.5}],
  "separates": [["the same operations in the same order", "one stored entry off by one bit"]],
  "table": [{"hypothesis": "the same operations in the same order", "label": "every producer computes the bound pass", "reads": 0, "expect": "ALL-EQUAL"},
            {"hypothesis": "one stored entry off by one bit", "label": "bit 30 of one wte entry flipped in one producer's copy (P2); 256 is the lower bound, logit 65 at each step of T1", "reads": [256, 65536], "expect": "DIFFERS"}]},
 {"kind": "plant", "id": "P2", "stake": "EQ-NEW", "lands": 256, "must": "DIFFERS"},
 {"kind": "stake", "id": "EQ-PAGE", "quantity": "page digests differing from Node's for the same module, core and sequence",
  "margin": 0.5, "margin_reason": "an integer count; the bar sits on the cell edge between 0 and 1",
  "regions": [{"name": "ALL-EQUAL", "hi": 0.5}, {"name": "DIFFERS", "lo": 0.5}],
  "separates": [["the same bytes carried whole", "one byte changed in transit"]],
  "table": [{"hypothesis": "the same bytes carried whole", "label": "page and Node run the same module on the same core", "reads": 0, "expect": "ALL-EQUAL"},
            {"hypothesis": "one byte changed in transit", "label": "P6", "reads": 1, "expect": "DIFFERS"}]},
 {"kind": "plant", "id": "P6", "stake": "EQ-PAGE", "lands": 1, "must": "DIFFERS"},
 {"kind": "stake", "id": "SPEED-CELL", "quantity": "sessions (of 3) in which a cell's |ln r| exceeds its group's band L with the sign of the others",
  "margin": 0.5, "margin_reason": "an integer count of sessions; the bar sits between 2 and 3",
  "regions": [{"name": "NOT-SEPARATED", "hi": 2.5}, {"name": "SEPARATED", "lo": 2.5}],
  "separates": [["the same module twice", "doubled work"]],
  "table": [{"hypothesis": "the same module twice", "label": "a null pair: its own ratio is inside the band by construction", "reads": 0, "expect": "NOT-SEPARATED"},
            {"hypothesis": "doubled work", "label": "P2-doubled: in each GATE group, every pass of one instance doubled, against instance A", "reads": 3, "expect": "SEPARATED"}]},
 {"kind": "plant", "id": "P2-doubled", "stake": "SPEED-CELL", "lands": 3, "must": "SEPARATED"},
 {"kind": "plant", "id": "P14", "stake": "SPEED-CELL", "lands": 3, "must": "SEPARATED"},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "EQ-NEW": ["ALL-EQUAL", "DIFFERS"]},
  "first_match": true,
  "branches": [{"id": "EQ-NEW-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "EQ-NEW-DIFFERS", "when": {"EQ-NEW": ["DIFFERS"]}},
               {"id": "EQ-NEW-ALL-EQUAL", "when": {"EQ-NEW": ["ALL-EQUAL"]}}]},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "EQ-PAGE": ["ALL-EQUAL", "DIFFERS"]},
  "first_match": true,
  "branches": [{"id": "EQ-PAGE-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "EQ-PAGE-DIFFERS", "when": {"EQ-PAGE": ["DIFFERS"]}},
               {"id": "EQ-PAGE-ALL-EQUAL", "when": {"EQ-PAGE": ["ALL-EQUAL"]}}]},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "slower": ["all", "some", "none"], "faster": ["all", "some", "none"]},
  "first_match": true,
  "branches": [{"id": "SPEED-TRACE-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "SPEED-TRACE-KERNEL-SLOWER", "when": {"slower": ["all"]}},
               {"id": "SPEED-TRACE-KERNEL-FASTER", "when": {"faster": ["all"]}},
               {"id": "SPEED-TRACE-NOT-SEPARATED", "when": {"slower": ["none"], "faster": ["none"]}},
               {"id": "SPEED-TRACE-MIXED", "when": {}}]},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "slower": ["all", "some", "none"], "faster": ["all", "some", "none"]},
  "first_match": true,
  "branches": [{"id": "SPEED-KS-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "SPEED-KS-KERNEL-SLOWER", "when": {"slower": ["all"]}},
               {"id": "SPEED-KS-KERNEL-FASTER", "when": {"faster": ["all"]}},
               {"id": "SPEED-KS-NOT-SEPARATED", "when": {"slower": ["none"], "faster": ["none"]}},
               {"id": "SPEED-KS-MIXED", "when": {}}]},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "slower": ["all", "some", "none"], "faster": ["all", "some", "none"]},
  "first_match": true,
  "branches": [{"id": "SPEED-ORT-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "SPEED-ORT-KERNEL-SLOWER", "when": {"slower": ["all"]}},
               {"id": "SPEED-ORT-KERNEL-FASTER", "when": {"faster": ["all"]}},
               {"id": "SPEED-ORT-NOT-SEPARATED", "when": {"slower": ["none"], "faster": ["none"]}},
               {"id": "SPEED-ORT-MIXED", "when": {}}]},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "slower": ["all", "some", "none"], "faster": ["all", "some", "none"]},
  "first_match": true,
  "branches": [{"id": "SPEED-RT-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "SPEED-RT-KERNEL-SLOWER", "when": {"slower": ["all"]}},
               {"id": "SPEED-RT-KERNEL-FASTER", "when": {"faster": ["all"]}},
               {"id": "SPEED-RT-NOT-SEPARATED", "when": {"slower": ["none"], "faster": ["none"]}},
               {"id": "SPEED-RT-MIXED", "when": {}}]},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "some_arm_below_kernel": ["yes", "no"], "kernel_below_every_arm": ["yes", "no"]},
  "first_match": true,
  "branches": [{"id": "COLD-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "COLD-KERNEL-NOT-LEAST", "when": {"some_arm_below_kernel": ["yes"]}},
               {"id": "COLD-KERNEL-LEAST", "when": {"kernel_below_every_arm": ["yes"]}},
               {"id": "COLD-NOT-SEPARATED", "when": {}}]},
 {"kind": "branches",
  "outcomes": {"readable": ["no", "yes"], "separated_cells": ["some", "none"]},
  "first_match": true,
  "branches": [{"id": "VALUES-NOT-READ", "when": {"readable": ["no"]}},
               {"id": "VALUES-MOVE", "when": {"separated_cells": ["some"]}},
               {"id": "VALUES-FREE", "when": {"separated_cells": ["none"]}}]},
 {"kind": "new_files", "paths": ["conformance/omega/GW_INFER1_RESULTS.md", "engine/kernel/gw_infer1/run.sh", "engine/crates/holon-kernel-ref/examples/gwrun.rs"]}
]
```

## 20. Reviews and mends

Draft 1 (`165954b0ba38dcb9d066cc458525c4e7e6474e59`) was read by four readers who had not seen the plan, each through one
lens (holes, relational, bars, feasibility), and by a note from the session that wrote the design; their files are
`conformance/omega/gw_infer1_prefreeze/REVIEW_HOLES_D1.md`, `REVIEW_RELATIONAL_D1.md`, `REVIEW_BARS_D1.md`,
`REVIEW_FEASIBLE_D1.md` and `SESSION_NOTE_D1.md` (committed `8a84941917765b041fd41ecb5b3b8ac9d697ea8b`). All four
verdicts were "fix first"; none said "do not run" or "redraft". Every claim was checked against the files before it was
applied (`PROCESS.md` rule 6). An independent read of this mend on a different model comes next. Earlier drafts stay on
file unchanged.

### Mend 1: every hole and its fix

Lens: HO holes, RE relational, BA bars, FE feasibility, SN the session's note. "Fixed" names the section that answers it.

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| 1 | HO, BA | P10a's `|ln(r/2)| <= L` on a K-S against R-W cell goes red exactly when the kernel is slower, the expected answer | draft 1 `:397-401`; the seen ratio 3.3 / 2.3 = 1.43 gives `|ln(1.43/2)| = 0.34`, far outside a band of a few hundredths | fixed: G10 (P2 on a null pair of the GATE group, A against A doing every pass twice; separated in every session, and a derived median rule for nearness to `ln 2`, chance `4.74e-4` of a false red) |
| 2 | HO | COLD's subnormal products never reach a logit (`a * yc` rounds to zero) | draft 1 COLD rule `:212` with the draw rule: `a` near `2^-129` times `yc` below `2^-64` is near `2^-193`, under the smallest subnormal `2^-149` | fixed: section 4 COLD rescaled (`ut`, `az` by `2^-64`, `v` by `2^120`, `ay` as drawn), four subnormal counts printed; G7 plant P7b (a flush of subnormals in B-JS must change a logit); section 11 |
| 3 | HO | lib.rs does not refuse; on HOT R-N and R-W write a non-finite tail, others write nothing; the sheet's comparer errors on unequal lengths | `engine/kernel/SPEC_GOLDWORM.md:570` (GW5's per-producer reading); sheet draft 1 `:238-240` | fixed: section 6 "What is compared on a refusing run" (GW5's reading copied; normalised files; unequal refusal steps are DIFFERS, never a comparer error) |
| 4 | HO | a red G8 on one core licenses both NOT-READ and an answer over the other cells | draft 1 `:256` and `:262` | fixed: G8 is per arm, core and graph; a red G8 leaves that core's cells unread and listed; NOT-READ only on a rule's gates, its precondition or no cell read (section 6, rule 7) |
| 5 | HO, RE | G8's floor (twice-run, batch against with-past) is the wrong reference, and one times it where the registry says ten | draft 1 `:383-386`; KS has no with-past graph; a deterministic runtime's twice-run is 0; `conformance/gravity/MISFITS.md:53` (M-FLOOR-UNSTAKED: "below ten times that floor is VOID") | fixed: G8's floor is `max(t1, t2, t3)` with `t3` the TRUE graph's distance from the kernel; VOID at ten times it; the three terms printed |
| 6 | HO | plant P8 (gates dropped on S32) has no sector on KS, which runs only ungated cores | draft 1 `:389-391`, `:378` | fixed: for KS, P8 is plant (c) (`wpe` rows 0 and 1 swapped) on S32Z, its count printed (G8) |
| 7 | HO, RE | one band pooled over rules 3 to 6 couples the rules and pools regimes | draft 1 `:313-318`; the band's exchangeability is assumed across hosts | fixed: section 7 groups frozen one per rule, host and regime, each with its own M, L and bound; the sheet's `--group` computes each alone |
| 8 | HO | rule 7 leaves R-W out; the graph and window of each arm's first logits are not named | draft 1 `:289-303` | fixed: rule 7 has four cells (R-W added, sealed with KS) and names each arm's first logits (one step; KS and the batch graph on a window of one byte; T2's first byte) |
| 9 | HO | plant P9 tests timing, not G9's log check | draft 1 `:392-395` | fixed: G9 plant P9 (one URL twice with the cache on: the log shows a missing fetch) and P9b (one process twice: the process ids repeat); the warm second load printed only |
| 10 | HO, RE | the blind evaluator's feedback loop is uncapped and fits B-JS to K-S | draft 1 `:372-376` | fixed: G7 caps exchanges at three, logs each with the diff between rounds, turns red past three, and names every state matched only after an exchange, not counted as an independent foot (section 14, M-LEGS-SHARE-A-FOOT) |
| 11 | HO | the one-hour stop has no answer for rules 5 and 6 | draft 1 `:338-341` | fixed: every part has the stop (section 7); its cells are unread with the reason "stopped by the hour bound", and a rule with no cell read is NOT-READ with that reason (section 6) |
| 12 | HO | null blocks run after the real blocks; drift lands in `r` and not in the band | draft 1 `:305-311` | fixed: section 7 interleaves a real block and two null blocks in each of six rounds, the order rotated |
| 13 | HO | G5 cannot fail on R-N; step indices on refused runs unstated | draft 1 `:366-368`, `:231` | fixed: G5 states its R-N rows as a check of the split that cannot fail by a skipped reset; section 5 reads every index as a step from the producer's record, never a file offset |
| 14 | HO | G4 has no planted pair of unequal lengths | draft 1 `:362-365` | fixed: G4(a)'s fifth pair (131 steps against 256), an error in both comparers |
| 15 | HO, RE | no speed cell on the new weights; values never timed | draft 1 rules 3 to 7 time only pinned and ungated cores | fixed: rule 3 adds COLD, ZEROS, V6Q32; rules 5 and 6 add COLD, V6Q32; a new rule 8, VALUES (VALUES-MOVE / VALUES-FREE), times one arm on S32 against the same arm on COLD, ZEROS and V6Q32. Kept: the GI sweep is read for equality only; it varies shape, which rules 3 to 6 already vary across S16, S32, S64, S32P, and rule 8 holds shape fixed to read values |
| 16 | HO | G8 is an order, not a bound | draft 1 `:377-391` | fixed: a green G8 states what it resolves (one unit's code sign and one atom index, at ten times the arm's own distance from the kernel), with `t1`, `t2`, `t3` and a printed ladder |
| 17 | HO, FE | no equality precondition on the kernel arm for rules 4 to 7 | draft 1 `:256-257` | fixed: EQ-PAGE-ALL-EQUAL is the precondition of rules 4 to 7 (and EQ-NEW / EQ-PAGE of rules 3 and 8) |
| 18 | HO | batch against with-past agreement is used as a floor, not a gate | draft 1 `:383-386` | fixed: each ONNX graph is gated against the kernel on its own (G8); their mutual distance enters the floor only |
| 19 | HO | no load gate (KBENCH-1 run 1 read at a load near 20) | `engine/kernel/KBENCH1_RUN1.md` as seen | fixed: section 7, a part with a one-minute load above 4.0 before or after is void and run once more; a second void leaves its cells unread; 4.0 listed as underived |
| 20 | HO | rule 7 does not say its unread arms are listed | draft 1 `:292` | fixed: rule 7 lists them |
| 21 | HO, BA | the chance lines are wildcards and all "missing"; the HAND-CARRIER-1 ruling has no file | draft 1 `:62-68`; `conformance/unify/HAND_CARRIER1_STAKE.md:3` ("the chances removed", at the lead's word, 2026-12-18) | fixed: one `chance.ANSWER: missing:` line per answer, citing that file. Kept: no chance is set; the lead's practice is to name the expected answer |
| 22 | RE | rules 3 and 4 jointly hold the trace engine over the page engine, a neighbour of ABG-1's unscored S2; M-RESERVE-BREACHED dismissed with the wrong scope | RATCHET experiments/kindscope/PREREG_ABG1.md at HEAD by `git show`: S1 and S2 are cold lines of its Rust decoder (phone_engine/src/gw.rs), native, 96 MB written before every byte; the trace engine is its "second engine", read by its G4 and W (so the reader's "ABG-1's traced arm runs on the trace engine" is not what the file says; row 53) | fixed: M-RESERVE-BREACHED cited with the region named (sections 2, 14, 16); rule 4's per-cell numbers and rule 7's KS and R-W cells sealed until the lead rules (course b, taken without waiting); the three courses put to the lead (section 17) |
| 23 | RE, FE | V8's compiled-module cache is per process; a fresh context does not clear it | draft 1 `:289-299`, `:512` | fixed: G9, a new browser process with a new empty profile per trial, process ids printed and required to differ, plant P9b; M-READER-LEFT-OUT row rewritten |
| 24 | RE | one comparer on every real pair; B-JS on 20 runs only; session 3's generator change changes nothing after G3 | draft 1 `:72`, `:236-244`, `:427-430`: after G3 the two generators' files are byte-identical, so session 3's inputs equal session 1's | fixed: G4(b) runs both comparers on every real pair, EXACT; B-JS is a sixth producer of rule 1 in session 3; session 3's change is the set of producers (section 10); rule 1's result line counts producers and feet |
| 25 | RE | the timer is not named; placement differs between hosts; the guest is a virtual machine | this machine: `/sys/devices/system/cpu/cpu0/topology/thread_siblings_list` reads `0`, no `cpufreq` directory, `/proc/stat` steal 1846 | fixed: section 7 (wall time by `performance.now()` on both hosts, `process.cpuUsage()` printed only, steal and processor per pass, both hosts on 2 and 3, server and driver on 0 and 1) and the regime line (the clock fraction cannot be read here) |
| 26 | RE | rule 1 compares by sha256 and the work count is not gated: all-refused files are equal | draft 1 `:236-244`, `:529` | fixed: G12, 1,736 written steps a core on the 26 cores other than HOT (11,554,816 logits), at least one on HOT, HOT's 1,069 printed (arithmetic in section 6) |
| 27 | RE, FE | no disk or write probe; about 1.15 GB of logits to be committed | draft 1 `:536`, `:603`; `df` here: 56 GB free | fixed: section 7 disk probe before each part (free above 30 GB plus the part's output, a probe file written and read back); logits kept in scratch and a bank ref, digests, counts, differing cells and raw timing files committed (sections 7, 18) |
| 28 | RE | small items: memoising engine; answer tokens name the kernel alone; rule 7's sequence | draft 1 `:326-329`, `:56-60`, `:289-299` | fixed: blocks alternate T2 and T5, each pass checked against its own sequence's digest (section 7); every result line names the full set of its cell (section 6); rule 7 reads T2's first byte. Kept: the answer tokens keep the audit's fixed form `RULE-ANSWER`; the set is named in the line, not the token |
| 29 | BA | the false-separation figure rests on exchangeability and independence that do not hold | draft 1 `:69`, `:319-324` | fixed: stated as conditional on both, with the own-null figure (`1.19e-2` a cell at `M = 6`) and each cell's own band printed beside `L` (stake block, section 7) |
| 30 | BA | no list of underived numbers; no rule for a warm-up that has not settled | draft 1 `:305-316`, `:338-342`, `:427-442` | fixed: section 10's table of underived numbers, each beside the seen figure. Kept: the settling ratio is printed and decides nothing; a cut on it would leave cells unread on noise; it is listed for the lead |
| 31 | BA | NOT-SEPARATED has no stated resolution; only doubled work is planted | draft 1 `:313-317`, `:399-401` | fixed: every answer prints `L` and `exp(L)`; plant P14 (358 steps against 256) must read separated in G10a and G10b |
| 32 | BA, FE | G5, G11, G2 missing from rules' NOT-READ; rule 3's "G8 for the arm" empty | draft 1 `:239`, `:248`, `:257`, `:292` | fixed: section 6 lists G0, G1, G2, G5, G10a, G10b, G11, G12 for every speed rule and G5 for rules 1 and 2; G8 enters only cells of the tolerance arms |
| 33 | BA | rules 5 and 6 name "none favoured", not an answer | draft 1 `:61`, `:279-286` | fixed: SPEED-ORT-MIXED and SPEED-RT-MIXED, from the stake's own reasons (score towards the kernel slower, step the other way or not separated) |
| 34 | BA | M fixed at 168 and 18 though cells can go unread; rule 7's chance over its cells not given | draft 1 `:69`, `:313-316` | fixed: M recomputed from the cells read and printed with each answer; each group's chance over its cells given (section 7) |
| 35 | BA | cost line "under 1.1 s on S64" disagrees with the record | `engine/kernel/gate_gw/logs/wasm_vs_native.log` figures as seen (R-W S64 679 ms against S32 427 ms, 1.59) | fixed: section 10, S64 about 1.6 times S32, 1.4 s for K-S |
| 36 | BA | 3,817,472 logits restated as seen contradicts the sequence table (991,232) | `engine/kernel/gate_gw/STEP2_RECORD.md:10` and `STEP3_RECORD.md:11` both read 3,817,472; 12 x 256 + 4 x 200 = 3,872 steps, 991,232 logits | fixed: section 12 item 3 prints both, taken as generated, flagged in section 17; nothing stands on either |
| 37 | BA | G8 can be red on every core by construction if one unit's effect is at or below the floor | draft 1 `:377-390` | fixed in part: a printed ladder (2 to 256 units) gives the smallest fault resolved, and a red G8 leaves only that core's cells unread. Kept: the gate is not widened; an arm whose distance from the kernel is within a tenth of one unit's effect cannot be said to compute the function those times are of (M-FLOOR-UNSTAKED) |
| 38 | BA | whether ORT and RT unit codes are hashed in the page | draft 1 `:178` | fixed: section 3, codes baked into the `.onnx` by the Node generator, the KS writer hashes in Node, the page does no hashing, G1 names the files |
| 39 | BA | prereview branch ids differ from the answers; one block serves four rules | draft 1 `:646-654` | fixed: one branches block per rule, ids equal to the answer names (section 19) |
| 40 | BA | P2's landing 256 understates its effect | draft 1 `:357-359`, `:617-618` | kept: no engine runs in this stage, and the count on S32/T1 is printed before G2 runs; 256 is the lower bound the plant's own specification gives (logit 65 at every step), labelled so in the block; the sibling's 51,154 is another plant's count |
| 41 | FE | H-R cannot produce rule 1's 27 x 7 runs or HOT's refusal | `engine/crates/holon-kernel-ref/examples/` holds `gategw_ref.rs`, `gwcore.rs`, `pingw.rs` only | fixed: a new referee example `gwrun` (section 3), in G1 and in G2 (it reproduces the pins); `pingw` and `gategw_ref` serve G2 only |
| 42 | FE | G10's plant is graded against a band that exists only after the reads | draft 1 `:396-401` | fixed: G10a before each session's timed parts (its own GATE group, decides whether the parts run); G10b after, before any answer is computed |
| 43 | FE | the sheet leaves its writer to guess (generator command line, digest formats, counts, comparer fields, formulas, void scope, refused cores) | sheet draft 1 `:23-24`, `:116-129`, `:223-274` | fixed in the sheet: sections 0, 4, 7, 8 and 9 (command lines, `sha256sum` format, the four counts and the zero counts defined, every field defined, the median and `ln r` formulas, void scope, sign, missing sessions, refused cores and refused steps, `seconds`) |
| 44 | FE | the sheet states the timing decision procedure, names GoldWorm and kindscope, carries the registration in its title; its seeds spell names | sheet draft 1 `:1`, `:8-12`, `:245-267` | fixed: the title no longer carries the registration; stake section 9 says the sheet defines the timing statistics as arithmetic and names no engine under test, and that its seeds spell words. Kept: the must-not-open list names GoldWorm and kindscope, because the blind author has to know what not to read |
| 45 | FE | gates not tied to rules; no precondition for rules 4 to 7 | draft 1 `:239`, `:257`, `:277-297` | fixed with rows 17 and 32 |
| 46 | FE | order of G3 and G7 unstated; which files B-JS reads; no remedy for a red G3 | draft 1 `:359-360`, `:372-376` | fixed: section 8's order (G3 before G7 and before any new core is read); B-JS reads its own generator's files; a red G3 is an amendment with its own independent read, decided by the sheet's text |
| 47 | FE | rule 7's graph, the ONNX encoder and the plant flags unnamed | draft 1 `:174-181`, `:289-298` | fixed: section 3 (`onnx_gen.mjs`, its own encoder and decoder round trip, the plant flags) and rule 7 |
| 48 | FE | rten's fetch, its build tools, a Rust host | the fork's `Makefile` at `753d1fdb` by `git show`: the `wasm` target runs cargo for wasm32 with feature `wasm_api`, then `wasm-bindgen --target web --weak-refs`, then tools/optimize-wasm.sh | fixed: section 3 (git clone at the full commit, the Makefile's tools recorded at the build, a missing tool leaves RT NOT-READ, the host in JavaScript) |
| 49 | FE | cost: B-JS time unseen, G8 not estimated, S64 too low, the stop covers parts C and D only | draft 1 `:432-442` | fixed: section 10 (B-JS by arithmetic and marked unseen, G8 parts F1 and F2, S64 at 1.6 times), section 7 (the stop on every part) |
| 50 | FE | server and driver placement and the browser's processor mask unstated | draft 1 `:331-336` | fixed: section 7 |
| 51 | FE | which arm is A in each timing cell | draft 1 `:254-263` | fixed: section 3, "Arm A" |
| 52 | SN | no rule for what the instrument's author runs before the gates | a search of draft 1 for development runs finds none | fixed: section 18, "Before the gates", and gate G0 |
| 53 | SN | the relational reader names the wrong instrument for ABG-1's S1 and S2 | RATCHET PREREG_ABG1.md lines 17 to 19 and its Lines; HOLD.md line 14 | fixed: section 16 names the region as the file gives it; the sealing of row 22 stands, as the cautious course while HOLD.md's page-engine row waits on the lead |
| 54 | SN | the sheet names the drawn value and a tensor both `v`; `gen.mjs` has no command line | sheet draft 1 `:83`, `:92-98`, `:20-23` | fixed in the sheet: the drawn value is `u`; `node gen.mjs --out <dir> [--skeleton <file>]` |

### Mend 2: every hole and its fix

Draft 2 (`cfa807c401b63118540bc90f108dbc0f90e1feee`) was read by two readers who had not seen the plan, each reading the
whole mend: `conformance/omega/gw_infer1_prefreeze/READ_OF_MEND_1_A.md` (lens A) and `READ_OF_MEND_1_B.md` (lens B),
committed `cb62e1be31cd66506852592b3b849a2e3476fc66`, and the session that wrote the design left a note on draft 2,
`SESSION_NOTE_D2.md` (lens SN, not an independent read; committed `d2f423aca885ec467151dc9c85129318b8854115`), answered
in rows SN1 to SN3. Both verdicts were "fix first"; neither said "do not run" or
"redraft". Every claim was checked against the files before it was applied (`PROCESS.md` rule 6). The missing items of
both reads are answered by the rows named in the last column of the second table. An independent read of this mend on
a different model comes next.

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| 1 | A, B | plant P7 (one ulp of EXP's `C7`) changes no EXP output, so a correct B-JS leaves it unconvicted and G7 red | the sheet's EXP evaluated in Node on 4,000,000 arguments drawn uniformly in `[-30, 5)`, off every staked point (scratch `mend2/expplant.mjs`): one ulp of `C7` changes 0 outputs, of `C3` 10,555 (`2.6e-3`), of `C2` 112,164 (`2.8e-2`); agrees with A's 0 of 200,000,000 and B's sector arithmetic | fixed: G7, P7 is one ulp of `C3`; its sector is the count of EXP calls whose output bits change, over S32/T1, printed before G7 reads it; a zero count replaces it by the same change to `C2` before G7 runs; section 10's table of underived numbers |
| 2 | A, B | the seal on rule 4 and rule 7's KS and R-W cells is undone by committing raw timing files, the comparers' group outputs and the hour-bound warm-up prints | draft 2 section 7 ("the committed record holds ... the raw timing files"), section 7's parts paragraph ("prints its arms' measured pass times from its warm-up"), G10b's blind output, section 18 | fixed: section 7 "The seal" (every time of those cells in every form written only under `sealed/`, packed per session with only the pack's sha256 and byte count printed, the pack in a bank ref; the hour bound for those arms prints only its verdict; gates over sealed lines print EXACT or a count; rules 4 and 7 answered only by `score_sealed.mjs` on the lead's word, "read and sealed" until then, row SN3); the stake block, rules 4 and 7, sections 14 and 18 |
| 3 | A | the sheet states the rule under test (separated, the sign over sessions, the bound) against `PROCESS.md` section 5 rule 2 | sheet draft 2 section 9; `PROCESS.md:85-86` | fixed: the sheet's section 9 defines only voids, medians, `ln r`, `M`, `L` and own bands; the instrument applies section 7's separation rule and the bound to the values both comparers agree on (section 9, section 7, G10b); the wider course is put to the research lead (section 17) |
| 4 | A, B | G8 condition (ii) cannot fail once a plant is non-void | `d` is a largest absolute difference, a metric; `d(plant, kernel) > 10 max(t1, t2, t3) - t3 >= 9 t3` | fixed: G8 says (ii) follows from the VOID rule by the triangle inequality, is printed as a check, and the gate's content is (i); no criterion changes |
| 5 | A | G4(b) is undefined on a pair whose refusal steps differ, and a red G4 would put EQ-NEW-NOT-READ ahead of DIFFERS | draft 2 G4(b) and section 6; sheet section 8 (an error on unequal lengths) | fixed: G4(b) is read on pairs of equal normalised length; on an unequal pair both comparers must refuse, which counts as agreement; the rule prints that pair as DIFFERS from its refusal steps |
| 6 | A | B-JS's cost leaves out the BigInt hashing of the codes | sheet section 6: CODE takes 4 hashes per (block, side, unit), so 6 x 2 x 768 x 4 = 36,864 a step | fixed: section 10 carries about 0.1 s a step for the hashing (0.01 to 0.15 s a step; J1 to J3 at most about 40 min each; session 3's B-JS 8 to 117 min; in all about 11.5 to 14 h); the sheet says a code's index and sign depend only on (block, side, unit, term) and `atoms` and can be kept across steps |
| 7 | A, B | the GATE group's second null (A against A'') and its missing real pair have no label in the sheet; section 7 voided the cell where the sheet voided the pair | draft 2 G10a and section 7; sheet draft 2 section 9 | fixed: section 7 "The labels" (A'' as `B2` of pair `nullB`, whose `B` lines are A's passes in that block; plant pairs `plant:P2-doubled`, `plant:P14`, `plant:P10b`) and "Void, and its scope" (a void pair voids its cell in that session; a pair with no passes is absent); the sheet's section 9 defines absent, void pair and void cell the same way |
| 8 | A | G10b's median rule assumes a doubled pass takes exactly twice a single pass; a warm second pass can turn it red with no timer fault | draft 2 G10b; the derived chance covers exchangeable noise only | kept: the criterion is neither widened nor removed (the reader says no change is needed for freeze); the per-core `|ln r_P2-doubled - ln 2|`, P14's and P10b's separations are printed as the resolution; the risk is put to the research lead (section 17) |
| 9 | A | the KS writer's plant flags are not named | draft 2 section 3 names only the ONNX generator's flags | fixed: section 3 names `engine/kernel/gw_infer1/ks_write.mjs` and its flags (a), (b), (c), and says KS has no plant (d) |
| 10 | B | rule 7's one-step trials cannot meet the tie rule (a 256-step digest), and a tolerance arm at `T = 1` can differ in bits from its own `T = 256` row 0 | draft 2 section 7's tie paragraph and rule 7; G8 ran only whole T2 and T5 | fixed: rule 7 ties a bit-class trial to step 0 of the S32Z/T2 equality file and a KS, ORT or RT trial to its own one-byte TRUE run within its one-byte twice-run distance; G8 makes that one-byte run twice on S32Z and prints the distance; section 7's tie paragraph points to it |
| 11 | B | the page timer has no planted fault: G10 ran in Node only while rules 3 (Chromium), 4 to 7 are timed by the page's `performance.now`; isolation and tick were printed, not gated | draft 2 G10a ("In Node, K-S ...") and section 14's M-PLANT-OBS row | fixed: G10 runs two groups, GATE/Node (part G) and GATE/Chromium (part GC, K-S/C in an isolated page), each with A, A', A'', P2-doubled, P14, P10b; `crossOriginIsolated` true and the tick at or below 0.005 ms are an EXACT row in GATE/Chromium with plant P10c (the COEP header dropped); G10b per group; each speed rule's NOT-READ names the group of its host (section 6, rule 7); section 10's cost and table; section 14 |
| 12 | B | two plants were named P2; the prereview block named P10-null, which section 8 never defined | draft 2 G2 and G10a; section 19 | fixed: G10's plant is P2-doubled throughout; P10-null is removed from the block, since a null ratio read against a band that contains it cannot exceed that band (M-CONTROL-CANNOT-FAIL); `prereview_check.py` passes without it |
| 13 | B | the reason given for rules 4 to 7's precondition is false when EQ-NEW is DIFFERS: EQ-PAGE holds K-S/C to K-S, not to the bit class | rule 2 compares page producers against their Node twins only | fixed: section 6 reads "which holds K-S/C to K-S in bits on every core it is timed on"; adding EQ-NEW-ALL-EQUAL to the precondition changes a criterion and is put to the research lead (section 17) |

| SN1 | SN (`SESSION_NOTE_D2.md` S1) | take reader A's second course on hole 3 and ask no ruling | `PROCESS.md:85-86`; row 3 | fixed: row 3's course; section 17 lists it as a choice made, not a question |
| SN2 | SN (S2) | the rten arm builds here; `wasm-opt` is absent and the fork's optimiser script skips its step | the note's probe (section 12 item 9), taken as generated; the script read in the note's clone of the fork: lines 13 to 16 print "Skipping post-compilation optimization" and exit when no `wasm-opt` is found | fixed in draft 3 as the note then stood; superseded in mend 3 (row M3-1): the note's correction (`b582fa788`) found `wasm-opt` fetchable, and the arm is now the fork's optimised build |
| SN3 | SN (S3) | the seal must be something the operator can keep: one folder, a pack that prints only its sha256, gates over sealed lines that print only EXACT or a count, and the sealed rules scored by a command the run does not call | draft 3's first seal text printed rule 4's answer and `exp(L)` before the lead's word, which reveals the sealed cells' common sign | fixed: section 7 "The seal" points (1) to (4); rules 4 and 7 give the one line "read and sealed" until the lead's word, then exactly one answer from `score_sealed.mjs`; the stake block; sections 14 and 18 |

| missing item, as the readers listed it | answered by |
|---|---|
| A: the count of EXP results a plant changes, as P7's sector | row 1 |
| A: the scope of the seal over raw timing files and group-level comparer outputs | row 2 |
| A: the research lead's ruling on whether the sheet's timing statistic is a rule under test | row 3 (the narrower course taken; the question in section 17) |
| B: the tie rule for a one-step cold trial, for bit-class and tolerance-class arms | row 10 |
| B: a planted timing fault on the Chromium carrier | row 11 |
| B: which committed files exclude the sealed KS and R-W cold and warm numbers | row 2 |
| B: the encoding of the GATE group's A/A'' null in the sheet's pair vocabulary | row 7 |
| B: a definition of P10-null, or its removal from the prereview block | row 12 |

### Mend 3: every hole and its fix

Draft 3 (`b792ca0cbc5060cf055bc571435acd2e889a52c5`) was read by two readers who had not seen the plan, each reading the
whole mend: `conformance/omega/gw_infer1_prefreeze/READ_OF_MEND_2_A.md` (lens A, model family sonnet) and
`READ_OF_MEND_2_B.md` (lens B, model family opus), committed `2c5a9a9edce390add8bfee0f502bd4a38e51dcb1`. Both verdicts
were "fix first"; neither said "do not run" or "redraft". Both read `SESSION_NOTE_D2.md` as corrected after draft 3
(`b582fa78837a4155dc36bb7ed8c659bb41a79c76`) and raised its correction as a hole (row M3-1). Every claim was checked
against the files before it was applied (`PROCESS.md` rule 6). No criterion was widened and no bar moved toward a seen
number. An independent read of this mend on a different model comes next.

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| M3-1 | A, B (blocks) | RT is staked as the unoptimised `wasm-bindgen` output though `wasm-opt` can be fetched and the fork's release target followed whole (M-BASELINE-STARVED); row SN2 answers the note before its correction | `git show b582fa788:conformance/omega/gw_infer1_prefreeze/SESSION_NOTE_D2.md`, S2: `binaryen` 132.0.0 gives `wasm-opt version 132`, the fork's script wrote 2,961,226 bytes, sha256 `860c955d...1ae`; draft 3's RT row read "`wasm-opt` is not on this machine and is not installed for the run" | fixed: section 3's RT row (Makefile target followed whole: cargo `+simd128` `wasm_api`, `wasm-bindgen` 0.2.105 `--target web --weak-refs`, tools/optimize-wasm.sh with `wasm-opt` 132 from npm `binaryen` 132.0.0; the arm is the optimised file by sha256 at the build; the unoptimised file not timed, one G8 TRUE run on S32 printing its distance, deciding nothing; a tool not fetched leaves RT NOT-READ); G1's list; section 12 item 9 (both files); section 14's M-BASELINE-STARVED row; section 10's builds; row SN2 rewritten; the head's commit list |
| M3-2 | B (blocks) | a plant pass (P2-doubled 512 steps, P14 358, P10b 264) cannot meet the tie to the 256-step equality file, so every GATE cell is void and G10a red by construction | draft 3 section 7 "What ties a time to its work" ("equal the equality file's for that core and sequence") and "Void, and its scope" (a plant pair's void voids its cell); G10a, G10b | fixed: section 7 "What ties a plant pass to its work": each plant pass's record built from the equality file `E` before the part (P2-doubled `E` twice, 512 steps; P14 `E` then `E`'s steps 0 to 101, 358; P10b `E` then steps 0 to 7, 264), the step count and the sha256 of those bytes; a plant pass is tied to that record only. The sheet needs no change: it reads the instrument's `digest_ok` field (sheet section 9) |
| M3-3 | B (blocks); A (no block) | rule 3's precondition is per host; with EQ-NEW-DIFFERS and EQ-PAGE-ALL-EQUAL two answers can fire. A: rule 3's Chromium cells lack K-S to referee equality | draft 3 section 6 ("EQ-NEW-ALL-EQUAL for the Node cells and EQ-PAGE-ALL-EQUAL for the Chromium cells"); rule 2's NOT-READ fires on EQ-NEW-NOT-READ only, so the pair is reachable | fixed: section 6, rule 3 requires EQ-NEW-ALL-EQUAL and EQ-PAGE-ALL-EQUAL both for every cell, NOT-READ when either is not met; this also gives rule 3's Chromium cells the referee equality A asked for. The other course put to the lead (section 17) |
| M3-4 | B (blocks) | G9's process-id comparison has no scope; ids can wrap (`pid_max` 32768) and turn G9 red with no cache fault | `/proc/sys/kernel/pid_max` reads 32768 here; draft 3 G9 (ii) "differ from every earlier trial's" | fixed: G9 (ii) compares process keys (process id, start time in clock ticks, field 22 of `/proc/<pid>/stat`) over the trials of the same part and session; P9b still convicts (two contexts of one browser share both) |
| M3-5 | A | rule 7's design gives 72 trials a cell; sections 10 and the cost said 48 | draft 3 section 7: 12 timed passes of each instance in each pair, three pairs (`real`, `nullA`, `nullB`), so 24 a pair and 72 a cell | fixed: section 7 states 72 trials a cell (A's `real` and `nullA` trials separate); section 10's part H (1,152 s plus plants, about 20 min) and its table row |
| M3-6 | B | the cost lines do not add up; G10a's design is about 10 min a group | draft 3 section 10's parts sum to 198 to 239 min against 3.45 to 3.65 h; G10a by its design: about 160 single-pass units a core (137 timed, 22 warm-up) x 4.4 S32 equivalents x 0.85 s | fixed: section 10 (G and GC about 10 min each; a session 208 to 249 min, about 3.5 to 4.2 h; in all about 11.5 to 15.5 h) and the stake block's cost line. The hour bound already governs every part |
| M3-7 | A, B | "read and sealed" is printed for rules 4 and 7 but is not in their answer lists, and would be false for a rule not read | draft 3 stake block (four or five answers a rule) and rules 4 and 7 | fixed: the stake block and rules 4 and 7 say "read and sealed" is a status of the read, printed only for a rule that was read; exactly one listed answer follows from `score_sealed.mjs`; a NOT-READ whose condition holds without a sealed time is printed at once with its reason |
| M3-8 | B | whether group COLD's `L`, `M` and bound are printed before the lead's word | draft 3 rule 7 and section 7's seal (the full group outputs of groups KS and COLD are sealed) | fixed, the seal kept: groups KS's and COLD's `M`, `L`, `exp(L)` and bound stay in the seal (they hold the sealed arms' nulls), said in the stake block and rules 4 and 7; reader B's view that printing them breaks no seal is put to the lead (section 17) |
| M3-9 | A | G7's quoted EXP sensitivity rates differ from an independent check (C3 1.9e-3 against 2.6e-3) | mend 2's figure on 4,000,000 draws, reader A's on 1,000,000; the orders agree and C7 is 0 in both; neither is a criterion | fixed: G7 states the orders (`2e-3`, `3e-2`) with both checks named and says the count printed before G7 decides. Not reconciled by a new run here: no criterion rests on the rate |
| M3-10 | A | the seal's bank ref is not named | draft 3 section 7 point (2), "the pack goes to a bank ref" | fixed: `refs/bank/<date>/kernel.gw.infer1/seal-s<n>` (section 7, stake block), outside `refs/bank/<date>/forward/gw-infer1`, which `tools/bank_worktrees.sh` writes for this branch, since git cannot hold both a ref and a ref below it |

| missing item, as the readers listed it | answered by |
|---|---|
| A: the RT arm's optimised build named in section 3, section 12 item 9, row SN2, G1's list and the head's commit list | row M3-1 |
| B: the expected digest and step count of a P2-doubled, P14 and P10b pass | row M3-2 |
| B: the optimised rten build as the RT arm, and a mend row for the note's correction | row M3-1 |
| B: rule 3's answer when one host's equality precondition fails and the other's holds | row M3-3 |
| B: the scope and key of G9's process-id comparison | row M3-4 |

### Mend 4: every hole and its fix

Draft 4 (`3ff880a34ee13be1f8af5d9905a41eff303caec3`) was read by two readers who had not seen the plan, each reading the
whole mend: `conformance/omega/gw_infer1_prefreeze/READ_OF_MEND_3_A.md` (lens A, model family sonnet, "freeze", six
holes, none blocking) and `READ_OF_MEND_3_B.md` (lens B, model family opus, "fix first", two holes blocking and four
not), committed `028bb305ff785afff90592a115abb2f12f8d6cae`. Neither said "do not run" or "redraft". Every claim was
checked against the files before it was applied (`PROCESS.md` rule 6); one (B's hole 6) was not a hole. No criterion was
widened and no bar moved toward a seen number. An independent read of this mend on a different model comes next.

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| M4-1 | B (blocks) | rule 3's clause "never answered over one host's cells alone" contradicts the speed rules' unread-cell rule: with part A voided twice by load and part B read, no answer fires | draft 4 section 6, the speed rules' NOT-READ, against the same section's unread-cell list and "Over the cells read"; section 17's mend 3 line shows the clause was meant for the precondition | fixed: section 6, the clause is limited to the precondition; a cell unread for another reason (G8, a digest void, load, the hour bound, an arm that did not load) is listed and rule 3 is answered over the cells read. The stricter course is put to the lead (section 17) |
| M4-2 | B (blocks); A (no block) | rule 7's equality precondition is EQ-PAGE-ALL-EQUAL (every core) in section 6 and "EQ-PAGE not EQ-PAGE-ALL-EQUAL on S32Z" in rule 7: on a difference on S64 alone two answers can fire | draft 4 section 6 ("rules 4 to 7: EQ-PAGE-ALL-EQUAL") and rule 7's COLD-NOT-READ; rule 2's EQ-PAGE-ALL-EQUAL is one answer over every core and sequence | fixed: the wider scope, which weakens nothing: section 6 says rule 2's whole answer, the same for rule 7, never its S32Z comparisons alone; rule 7's COLD-NOT-READ reads "EQ-PAGE not EQ-PAGE-ALL-EQUAL (rule 2's whole answer, over every core)". Listed for the lead (section 17) |
| M4-3 | B | G9 (ii)'s scope narrowed to one part and session without need | the key (process id, start time) answers a wrapped id; no cache fault escapes, since part H launches fresh browsers and G9 (i)'s fetch log stands | kept as staked: no criterion turns on it; widening the scope is the lead's (section 17) |
| M4-4 | B | rule 7's gate list leaves out G2 and G5, which section 6 lists for rules 4 to 7 | draft 4 rule 7's COLD-NOT-READ against section 6; both give the same answer (a red G2 or G5 makes EQ-NEW, then EQ-PAGE, NOT-READ) | fixed: G2 and G5 added to rule 7's list |
| M4-5 | A, B | rule 7's "the same design over trials" reads as including section 7's 3 warm-up passes, which the 72 trials and part H's cost do not count | draft 4 section 7, the within-session paragraph; section 10's part H (4 x 72 x 4 s) | fixed: section 7 says rule 7 has no warm-up and no trial is discarded |
| M4-6 | B | G7's 20 runs counted twice in a session's cost (in part E's 20 min and as "G7 1 to 12") | section 10: part E's 20 min is built as K-S, K-J and R-W about 3 min each in Node and in the page (18) and H-R and R-N about 1 min each (2), with no B-JS run in it | not a hole: G7 is counted once. Section 10's sum now says that E's 20 min is the equality producers alone; the totals (208 to 249 min a session, 11.5 to 15.5 h) stand |
| M4-7 | A | the fork's optimiser script exits 0 and skips when `wasm-opt` is absent or `SKIP_WASM_OPT` is set, so the build could leave the unoptimised file as the arm | the fork's tools/optimize-wasm.sh at `753d1fdb` (scratch checkout): it prints a "Skipping" line and `exit`s 0 in both cases, and on success writes `<file>.optimized` and moves it over its input | fixed: section 3's RT row: the build copies the `wasm-bindgen` output aside before the script, runs it with `SKIP_WASM_OPT` unset, prints both sha256 and the script's output, and leaves RT NOT-READ when the two digests are equal or a "Skipping" line was printed |
| M4-8 | A | the one G8 TRUE run of the unoptimised RT build is stated only in section 3 | draft 4 section 3's RT row against G8's printed-beside list | fixed: G8's printed-beside list carries it |
| M4-9 | A | G10a's plant descriptions do not say the steps after the reset are the same sequence's first 102 (P14) or 8 (P10b) bytes | draft 4 G10a against section 7, "What ties a plant pass to its work" | fixed: G10a names the sequence's first 102 and first 8 bytes and points to section 7 |
| M4-10 | A | the regime line omits `wasm-bindgen` 0.2.105 and `wasm-opt` 132 that G1 names | the stake block's regime line against G1 and section 3 | fixed: the regime line names both, with npm `binaryen` 132.0.0 |

| missing item, as the readers listed it | answered by |
|---|---|
| A: nothing that changes a criterion | rows M4-5, M4-7 to M4-10 |
| B: rule 3's answer when its precondition holds and every cell of one host is unread for another reason | row M4-1 |
| B: one scope for rule 7's equality precondition, shared by section 6 and rule 7 | row M4-2 |

## Appendix: the Read returns' "seen" lists, gathered by code

**gap-bridge.json** (12 items)

- v6 model.safetensors header: 53 keys, all F32, header length 4,656 bytes; per block attn.proj [192,192], attn.qkv [576,192], ln1/ln2 weight and bias [192], mlp.fc [768,192], mlp.proj [192,768]; head.weight [256,192], ln_f [192] x2, wpe [256,192], wte [256,192]; no bias key for any linear (header read by code, experiments/kindscope/vendor/goldworm-v6/model.safetensors)
- sha256 31729a9d...b3753521 for both vendor/goldworm-v6/model.safetensors and docs/kindscope/workbench/model.safetensors (equal files); docs/kindscope/workbench/engine.wasm sha256 84e8f955...6b34d, 77,911 bytes
- engine.wasm: no imports, memory 17 pages (growable), 1,055 v128 lines, 0 relaxed/madd, $expf with 14 call sites, $tanhf with 4 (wasm-tools 1.263.0 print, read as text)
- upstream config.json tie_embeddings true; upstream README.md:51 'model.safetensors stores the tied embedding twice' (taken as generated)
- kindscope wasm README: 1.007349096130 bpb vs model card 1.007349040026, diff 5.6e-8, CAL-1 windowing, 129,429 positions (cal_result.json, native, 12 threads, 110.9 s wall)
- parity_result.txt: page engine vs NumPy float64, worst logit diff 1.5064e-5, writes 3.48e-6, 10 cases (T 53 to 204); forward 256 bytes 124 ms, backward 204 ms, node, RATCHET's machine
- wasm README: 135 ms for a 256-byte forward in node (read once, RATCHET's machine)
- GELU constant: sqrt(2/pi) as f64 0.7978845608028654 rounds to f32 0x3F4C422A, the same as lib.rs's 0.797_884_6_f32 and the kernel's GELU_K; 0.044715 rounds to 0x3D372713 (python struct, constants only)
- kernel EXP truncation bound: degree-7 Taylor on |r| <= ln2/2 gives relative error <= r^8 e^r / 8! = 7.30e-9 against f32 half-ulp 5.96e-8 (arithmetic off every staked point)
- SPEC_GOLDWORM:322-325: core at q=32, atoms=192 is 1,209,216 floats; q=64 is 1,430,400
- SPEC_GOLDWORM:170-173 (taken as generated): RATCHET's wasm vs native trace_engine, 65,536 logits, 0 differing bits
- vendored engine/vendor/trace_engine/src/lib.rs is byte-identical to RATCHET HEAD experiments/trace_engine/src/lib.rs (diff, this read)

**gap-priorart.json** (16 items)

- H-W 2.64 ms per byte, H-S 2.68 ms per byte, R-N 1.11, R-W 1.71 (S32 on T2, one thread, node v20, the lead's machine) (engine/kernel/gate_gw/STEP3_RECORD.md:47-49; STEP2_RECORD.md:45-48: R-N 256 bytes in 0.285 s, R-W 437 ms)
- kindscope-engine: 135 ms for a 256-byte forward pass, 229 ms reverse, in node on RATCHET's machine (ratchet experiments/kindscope/wasm/README.md:46); parity_result.txt: forward 256 bytes 124 ms, backward 204 ms, forward 64 bytes 27 ms; worst logit difference 1.5064e-5 against NumPy float64 over 10 cases, 0 failing (ratchet experiments/kindscope/wasm/parity_result.txt:11-12); README: logits within 1.6e-5, writes within 3.5e-6 (wasm/README.md:22)
- kindscope-engine built with RUSTFLAGS -C target-feature=+simd128, opt-level 3, lto (ratchet experiments/kindscope/wasm/build_site.py:15; Cargo.toml:12-13); 78 KB (wasm/README.md:3)
- KBENCH-1 run 1: KG3 repeat spread Rust 19.3 / kernel 11.4 %, 6.5 / 12.9 %, 27.6 / 11.0 % against a 10 % bar, load near 20 (engine/kernel/KBENCH1_RUN1.md:51-55); run 2: spread at most 8.8 %, kernel/Rust mean 0.257, 0.254, 0.264 (KBENCH1_RUN2.md:89-95)
- KBENCH: Chromium performance.now tick 5 microseconds with COOP/COEP, 100 microseconds without (engine/kernel/kbench/KBENCH_NOTES.md:15-16)
- XG5 ratio 5.30 against a staked 10 (engine/kernel/S1X_RESULTS.md:166)
- G-C7: kernel 9,968 us a frame (runs 9,775 to 10,108), three S1P 5,261 (5,147 to 5,413), referee native 17,290; plant P-C7 33,008 against 2,856 (engine/kernel/COPIES_RESULTS.md:31,91)
- WGSL S0: kernel.wasm V8 one thread 0.0041 ms a frame against GPU one window 5.975 ms (engine/kernel/WGSL_RESULTS.md:89-96)
- L2 native over port 3.00 and 3.11 (engine/kernel/L2GPU_NATIVE_RESULTS.md:30-36)
- M-PLACEMENT-LOTTERY: d=101 verdict 0.822 unpinned, 1.201 P-core, 0.989 E-core; d=221 0.754 / 0.895 / 1.005; pinning cut spread from 15-29 % to 1.1-1.7 % (conformance/gravity/MISFITS.md:50, another machine)
- M-DEVICE-CLASS: GPU and CPU agree to 3.033e-15 relative, differ bitwise on 188,363 of 207,025 entries (conformance/gravity/MISFITS.md:45)
- Audit keyword table: 86 keywords, 32 misfits; 78 of 110 registry ids unarmed (Audit/prereg_audit.py, run 2026-12-21)
- Design text audit: 8 keyword hits (parity, loop, plant, local, inside T, gpu, sha256, timeout), 7 uncited; baseline and plant-sector text checks fire (gap-priorart/scan.out)
- prereview_check on scratch drafts: no reserve block PASSED; the three reserve phrases (quoted in Audit/prereview_check.py's RESERVE_WORDS) REFUSED; reserve block with empty points REFUSED (gap-priorart/t/)
- TinyStories-train ranges named by RATCHET stakes: 0-80M read and scored (FOLD-2, FOLD-2B, READ-1, FRESH-1, FIT), 80-82M ORIGIN-1 scored, 82-84M PATH-1 scored, 84-86M PATH-2 sealed (30 of 120 windows run, nothing scored), 86-88M GEN-1 sealed, 88-90M ABG-1 sealed (ratchet PREREG files and HOLD.md:8-11)
- GoldWorm v6 model.safetensors 11,231,288 bytes sha256 31729a9d...3521, 2,757,504 parameters, MIT (ratchet experiments/kindscope/vendor/goldworm-v6/README.md:7-21)

**gap-runtimes.json** (27 items)

- onnxruntime-web 1.31.1 ort-wasm-simd-threaded.wasm: 14,848,852 B, sha256 4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d (npm tarball, dist/)
- onnxruntime-web 1.31.1 ort-wasm-simd-threaded.jsep.wasm 29,520,971 B sha256 5ab8361783822d02a57d1e97cf2514bceb451a628f2b29ae0d7b6e618201ff8f; .asyncify.wasm 28,747,738 B sha256 ca319e9539cd0f1e291cf56074760121eaf39650f5dbf84b6e52c07f4b2944ec; .jspi.wasm 17,920,659 B sha256 b89a3efceeb6df2ba29a66fef59f48fd7b7c22a62af54c3cfe05e63863a07fd5
- onnxruntime-web 1.31.1 ort-wasm-simd-threaded.mjs 24,738 B sha256 30ed0b5cd1182ede931fea448afb567d4dc705ec957af09f108a2be5f770dac3; ort.wasm.min.mjs 53,725 B sha256 c21d9c326d453a4a61398270c804d5979e118540597cb0c07f7b3d64e6098234
- onnxruntime-web-1.31.1.tgz sha256 bdccdb9fbb9ab537247c0c734e9b1d2b1b338b4f2a09faa58f0dc1cfa27c312c, 34,586,352 B; unpacked 150,622,959 B (npm view)
- ORT-web default threads on an isolated page: min(4, ceil(logicalCores/2)); on a non-isolated page 1 (ort.wasm.mjs:3844-3849). On this 4-thread machine an isolated page would pick 2.
- ORT-web CPU wasm imports shared memory 256..65536 pages (wasm-tools print) even at numThreads=1
- ORT-web per-run copies: inputs HEAPU8.set into _malloc (ort.wasm.mjs:3007-3013), outputs copied from HEAPU8.subarray into new typed arrays (3336-3340)
- onnxruntime-node 1.31.1 linux/x64 libonnxruntime.so.1 47,552,704 B sha256 f19a4da48c4c65e0cdccff82354482f657fa91a3455b66174195b94ca55b0e6f; onnxruntime_binding.node 519,712 B sha256 e3a108803b8bd33c8e9691b52921c37bede7a6886251aa41219f053d268ee231; tarball 115,391,311 B sha256 d7a3de2b1bba92614abc74af909cc0ba4f4dd5347735418794edeb58cfef2d22
- onnxruntime-node linux/x64 postinstall requirement: ['cuda12'] (script/install-metadata.js:13); skip with ONNXRUNTIME_NODE_INSTALL=skip
- onnxruntime-common-1.31.1.tgz sha256 967acac0c2a22122461e526aeda07305da7289d94f276920d8a6919483f07bfc
- rten fork 753d1fdb: version 0.25.0 (Cargo.toml), wasm-bindgen pinned 0.2.105 (Cargo.lock:888-889), requirement 0.2.100 (Cargo.toml:116); crates.io rten max 0.28.0 (2026-11-08); wasm-bindgen crate max 0.2.130
- npm rten: E404, not published (npm view rten, 2026-12-21T04:16Z)
- rten ONNX registry: 30 of 30 listed ops registered, plus Sigmoid (src/op_registry/onnx_registry.rs, 2,929 lines)
- rten INT64 and BOOL mapped to Int32 (src/model/onnx_loader.rs:332-339)
- NL_BRIDGE.md:16 rten 0.25 wasm 1.69 MB, WASM SIMD works (native build record)
- NL_BRIDGE.md:504-507 'browser' backend min 319.6 ms, p50 336.7 ms, max 451.9 ms, measured natively; :530-531 never executed in a browser
- NL_BRIDGE.md:822 rebased GatherBlockQuantized patch: 507/507 tests, 63/63 bit-exact against ONNX Runtime, wasm32 builds (taken as generated)
- onnx-proto 8.0.1: ONNX v1.10.2, IR_VERSION 8, protobufjs ^6.11.2; tarball sha256 b7df80b870fb52a6161c2da4648d34bcf6d133310ce30e0b0db30d3c132d9ee4, 36,715 B
- protobufjs latest 8.8.1 (npm view)
- onnx 1.24.0 wheel sha256 da67a0d13099bcaf833890bc173e1a5b69687259188e8f56f7e497e2a2156c78; IR_VERSION 0x0E (onnx.proto:129); Requires numpy>=1.26, protobuf>=6.31.1, ml_dtypes>=0.5.4; not installed in python3 here (import onnx fails)
- goldworm-v6 model.safetensors: header 4,656 B, data start 4,664, 53 F32 tensors, data 11,226,624 B, file 11,231,288 B; d=192, vocab 256, ctx 256, 6 blocks, mlp 768 (header read only)
- lane GW cores on disk (raw f32, no header): S16 4,394,496 B; S32P 4,635,648 B; S32 and S32_OVERFLOW 4,836,864 B each; S64 5,721,600 B (data/cores, ls)
- @huggingface/transformers 4.3.2, unpacked 9,990,867 B, depends on onnxruntime-web 1.31.0-dev.20260914-8d85527a0
- @wllama/wllama 4.1.0, unpacked 11,655,032 B
- @mlc-ai/web-llm 0.2.89, unpacked 14,423,473 B, WebGPU
- tractjs 0.4.0 (2022-05-22), unpacked 32,643,839 B; tract-onnx 0.23.12 (2026-12-18); tract-linalg-0.23.12 crate sha256 4a005c6646c170ecee8dd1669f8e4ebddffd0d4f13dc9f0a7109a8a89b331bc8 with src/wasm/ simd128 kernels
- candle-core 0.11.1 (2026-10-31); burn 0.23.0-pre.3, burn-onnx 0.23.0-pre.3, burn-import 0.22.0 (crates.io)

**read-lane.json** (20 items)

- R-N (RATCHET trace binary, native, rustc 1.95.0, lead's machine, 2026-12-09): S32/T2 256 bytes in 0.285 s, 1.11 ms per byte; S32/T1 0.288 s; S16 T1/T2/T3 0.274/0.256/0.265 s; S64 0.363/0.351/0.352 s; S32P 0.287/0.278/0.283 s per 256 bytes (engine/kernel/gate_gw/logs/rn.log:1-32; STEP2_RECORD.md speed section)
- R-W (RATCHET trace_engine wasm32 via wasm_vs_native.mjs, node v20.20.2): wasm_ms per 256 bytes S32 T1/T2/T3 426.9/437.2/430.3, S16 330.4/335.9/329.3, S64 679.4/676.8/667.3, S32P 430.5/418.0/422.6; per 100 bytes S32 159.0/161.0, S16 119.7/119.7, S64 249.7/252.4, S32P 158.1/156.2; S32/T2 1.71 ms per byte (gate_gw/logs/wasm_vs_native.log:1-20; step2.out:79)
- H-W (joined kernel.wasm 56f255de, 233,201 B, 1206 pages, node v20.20.2, one thread): S32 on T2 2.639 ms per byte (2,639,343 ns) (gate_gw/logs/gategw_hw.log:63; step3_gates.log:11)
- H-S (gw.wasm 319939cf, 5,518 B, 126 pages, node v20.20.2): S32 on T2 2.679 ms per byte (2,679,096 ns) (gate_gw/logs/gategw_hs.log:63; step3_gates.log:19)
- Speed decides nothing: SPEC_GOLDWORM.md:574-575; HSL not_claimed "Any claim about speed." (:879); STEP2/STEP3 records label speed '(decides nothing)'
- H-R pingw (referee, native): 10.08 s, 77,296 KB for all pins (gate_gw/logs/pingw.log:33); step 2 job 48 s, memory.peak 1.07 GB (step2.out:83); step 3 gates job 77 s, memory.peak 0.26 GB (step3_gates.log:49); step 1 job 114 s, peak 1.88 GB (STEP1_RECORD.md:3)
- Equality: GW3 16 of 16 gw-logits pins sha256-equal across R-N, R-W, H-R, H-W, H-S, 3,817,472 logits (STEP3_RECORD.md, STEP2_RECORD.md); wasm_vs_native bit_differences 0 and max_abs_difference 0 on 20 of 20 runs (wasm_vs_native.log:1-20); GW2 0 of 991,232 logits differ (STEP1_RECORD.md); RATCHET's posted S32/T2 digest be3b9838...3c41 equals (RATCHET_NATIVE_S32_T2.md)
- Joined kernel ce5ead1d (Apple M4, 2026-12-18): gategw_hw rc 0 7 s 'GW EXACT', gategw_hs rc 0 8 s, GW3 16 of 16 logits files equal pinsgw.sha256 on hw2 and hs2, plantsgw rc 0 39 s (study/forward/land.all_2026_12_18.join/evidence/landing_gates_summary.txt:20-26); unreviewed
- Sizes: core S32 4,836,864 B, S16 4,394,496 B, S64 5,721,600 B, S32P 4,635,648 B (gate_gw/logs/gwcore.log:1-4); largest admitted core q=64, atoms=192: 1,430,400 floats, 5,721,600 B, 87.3 pages; S32 split attention 884,736, tables 98,304, norms 4,992, rank-32 matrices 147,456, pools 73,728 floats (SPEC_GOLDWORM.md:322-325)
- Per-sequence state: KV cache 2,359,296 B (36 pages) at 256 bytes of context, plus one page; 125 of 128 pages used (SPEC_GOLDWORM.md:325-326); KC and VC 0x120000 each (:317-318)
- Module memory: standalone gw.wasm (memory 126 126), 8.26 MB (SPEC_GOLDWORM.md:334-336); joined declared 1206 pages, 75.4 MiB at freeze (:328); joined now 1786 pages (gategw.mjs:23; commit 53e4facad)
- Device tier (not built on record): 1,024 sequences take 2.3 GiB of slots (SPEC_GOLDWORM.md:542)
- Qwen-sized instance line (printed, not designed, f32): stored core 3,009.2 MB = 45,917 pages; total 47,763 pages, 48,969 beside the kernel; traced at q=32: stored core 1,966.2 MB, 30,002 pages (SPEC_GOLDWORM.md:133-138); review N1 open: the line counts 18 layers where phone_engine allocates 24 (OMEGA.md:151)
- Dense GoldWorm v6: 2.76 M parameters, byte level (conformance/reasoning/FOLD_THEORY.md:6; PROBE_HOLON1_PREDICTIONS.md:294); dense MLP 1.77 M parameters against the traced 221,184 floats at q=32, factor 8.0 (TRACE_FRAME1_STAKE.md:282-284, citing RATCHET OBJECT_DESIGN.md section 2)
- RATCHET OBJECT_DESIGN.md section 3 as cited: 2-bit computed codes take int4 Qwen from 423.2 MB to 211 MB, factor 2.006 (TRACE_FRAME1_STAKE.md:277-279)
- PATH-1 on GoldWorm v6, processor only: oracle path median width 0.2 of units, random 1.0, predicted path reads 0.81 of full bytes against bar 0.6; heads 13 of 24 (SPEC_GOLDWORM.md:626-631; cirisstudy kindscope.path1.s0_2, s0_5)
- Step-0 plant counts S32/T1: GWP3 250 of 256, GWP3b 248, GWP10 251, GWP12 253 logits changed; GWP1 36,782 of 36,864 terms; GWP4 18,374 of 36,864 (STEP1_RECORD.md)
- GW4: 38 GW functions, 1,866 instructions, 0 outside section 6's list; 0 imports, 0 memory.grow (gate_gw/logs/gw4_gw.log, gw4_kernel.log)
- Overflow core refuses at step 65 with why 5 on every producer (STEP2_RECORD.md, STEP3_RECORD.md GW5)
- RATCHET CAL-1 (other lane, seen in passing): GoldWorm v6 outer-val bpb 1.007349038 against published 1.007349040, torch 2.15.0+cpu, 129,429 positions (cirisstudy fields/models/ratchet/store/records/kindscope.cal1.s0.json)

**read-lessons+forms.json** (16 items)

- KBENCH1 run 2 (2026-12-04, kernel fb9b25a2, scene 1, headless Chrome, three windows): kernel/Rust mean frame 0.257, 0.254, 0.264 (bar at most 0.5), branch Clears -- engine/kernel/KBENCH1_RUN2.md:53-63
- KBENCH1 run 1 (2026-12-04, kernel 49c85c45, load near 20): KG3 RED on all three windows (Rust 19.3/6.5/27.6 %, kernel 11.4/12.9/11.0 %), no branch taken; kernel/Rust mean 1.01, 1.12, 0.87 -- engine/kernel/KBENCH1_RUN1.md:10-26
- Lane GW step 2 speed, decides nothing: S32 on T2, one thread, R-N 0.285 s for 256 bytes (1.11 ms per byte), R-W 437 ms (1.71 ms per byte, node v20); the printed line had taken S32/T1's 0.288 s under the S32/T2 label -- engine/kernel/gate_gw/STEP2_RECORD.md:45-48
- Lane GW step 3 speed, decides nothing: S32 on T2, one thread, node v20: H-W 2.64 ms per byte, H-S 2.68 ms per byte -- engine/kernel/gate_gw/STEP3_RECORD.md:47-49
- Lane GW step 2 equality: GW3 on R-N, R-W, H-R EXACT, 16 of 16 gw-logits pins equal by sha256 (3,817,472 logits); RATCHET wasm_vs_native bit_differences 0 on 20 of 20 runs; RATCHET's posted S32/T2 digest be3b9838...3c41 equal -- engine/kernel/GOLDWORM_LANE_LOG.md (2026-12-09 step 2 entry) and gate_gw/RATCHET_NATIVE_S32_T2.md:7
- Lane GW step 3 (65953260): GW1 EXACT on H-W and H-S (61 rows each, 0 red); GW3 on H-W, H-S 16 of 16 pins equal; GW5 34 of 34 refuse rows; plants GWP1, GWP2, GWP3, GWP3b, GWP4, GWP7a, GWP7b, GWP9, GWP12 caught -- engine/kernel/GOLDWORM_LANE_LOG.md tail; regime: synthetic cores S32/S16/S64/S32P, sequences T1-T4, rustc 1.95.0, node v20
- SPEC_GOLDWORM's planned HSL evidence line 'GW: 10 gates EXACT; 17 of 17 plants caught; letter (a)' is a template printed line for step 6, not a recorded result (GOLDWORM_RESULTS.md not in the tree) -- engine/kernel/SPEC_GOLDWORM.md:858
- L2 tier speed, single thread on L2G2(b)'s points: instrument 172 us, literal port 305 us, build 190 us, with V8 wasm inlining 140 us -- engine/kernel/L2_LESSONS.md:41-44
- S1X XG5 under thermal flag: 5.30 (device 1.067e8 vs instrument 2.014e7 beats/s, 16 threads); one wasm thread vs one instrument thread 0.99 -- engine/kernel/SPEC_S1X_AMEND1.md:34-43
- RATCHET PATH-1 on GoldWorm v6, processor only: oracle path width median 0.2 (bar 0.25), random 1.0; predicted path reads 0.81 of full bytes (bar 0.6); 'It does not pay on GoldWorm' -- quoted in engine/kernel/SPEC_GOLDWORM.md:624-633 (RATCHET's PATH1_RESULTS.md, not read here)
- KS-PRICE-NOT-COST on GoldWorm (PARALLAX-H): removing the probe at mlp0 costs +0.0001 nats; removing the writing direction +0.006 to +0.058 nats; price-cost rank correlation 0.14-0.61 per layer -- ratchet experiments/kindscope/MISFITS.md:30 and LESSONS.md:154-170
- KS-PARTIAL-WORSE-THAN-COLLAPSE on GoldWorm: collapsing the stream after attn2 to its mean +2.99 nats vs keeping 8 directions +3.02 / +3.37 -- ratchet experiments/kindscope/MISFITS.md:31
- M-DEVICE-CLASS: GPU vs CPU agree to 3.033e-15 relative, differ bitwise on 188,363 of 207,025 entries (91.0%) -- conformance/gravity/MISFITS.md:45
- Synthetic core sizes (floats): S32 1,209,216; S16 1,098,624; S64 1,430,400; S32P 1,158,912; FIT32 pending -- engine/kernel/SPEC_GOLDWORM.md:451-457
- prereg_audit.py here: SPEC_GOLDWORM.md, GOLDWORM_RULING1.md, DE_NU1_STAKE.md, A9A_LOCAL_STATE_STAKE_2.md, TRACE_FRAME1_STAKE.md ADMITTED; KBENCH1_STAKE.md REFUSED (9 reasons) -- run 2026-12-21 in this stage
- TRACE-FRAME-1 is a DRAFT (revision 2, 2026-12-09), not frozen, 'Nothing in this file has been written, built or run'; its quantities are counted by the kernel, never timed -- conformance/omega/TRACE_FRAME1_STAKE.md:3-6, 21-22

**read-machine.json** (14 items)

- pinsgw.json cores, regime: referee gwcore built with rustc 1.95.0 here, x86_64: 4 of 4 core sha256 equal (engine/kernel/pinsgw.json:3); plus S32_OVERFLOW, T1, T2, T3 equal engine/kernel/gate_gw/logs/gwcore.log:5-8 (8 of 8)
- R-N trace binary 518,736 B sha256 91bb0658...9374 and R-W trace_engine.wasm 43,659 B sha256 8ef7581e...e4f rebuilt with cargo +1.95.0 from RATCHET HEAD 8e3ae80 archive: equal to engine/kernel/gate_gw/logs/step2.out:28 and STEP2_RECORD.md:30
- RATCHET HEAD 8e3ae80 trace_engine lib.rs, Cargo.toml, trace.rs, wasm_vs_native.mjs, phone_engine lib.rs sha256 equal to SPEC_GOLDWORM.md:159-162,166 (d60123e7 pins); vendored engine/vendor/trace_engine lib.rs and Cargo.toml equal
- gw.wasm 5,518 B and kernel.wasm 279,697 B rebuilt with wasm-tools 1.263.0 (upstream x86_64-linux release) from engine/kernel/src: byte-equal to committed 319939cf... and ce5ead1d...; build.sh:31-36 uses wasm-tools parse/validate (features -simd,-relaxed-simd,-bulk-memory,-threads,-reference-types), imports 0
- kindscope_engine.wasm: plain build 70,205 B cac50e41... not equal; with RUSTFLAGS=-C target-feature=+simd128 (ratchet experiments/kindscope/wasm/build_site.py:15) 77,911 B 84e8f955... equal to committed docs/kindscope/workbench/engine.wasm (rustc 1.95.0)
- GoldWorm v6 model.safetensors sha256 31729a9d...3521 at both RATCHET paths, equal to build_site.py:11 MODEL_SHA
- engine/kernel/gate_gw/STEP2_RECORD.md:4: step 2 ran on rustc 1.95.0, node v20.20.2 (this machine node v22.23.5)
- engine/kernel/SPEC_GOLDWORM.md:568 GW3x: RATCHET's posted native S32/T2 digest; step2_producers.sh constant RATCHET_S32_T2=be3b9838cefe0f21565f5bb796a945d22c75852e61275a9c3f80f7b895cb3c41 (read in the script, not recomputed)
- engine/kernel/gate_gw/STEP3_RECORD.md:11 (read in passing, unreviewed here): logits files sha256-equal across R-N, R-W, H-R, H-W, H-S (3,817,472 logits each)
- SPEC_GOLDWORM.md:171-173 (read in passing): RATCHET checked native logits on its smoke core byte-identical before/after d60123e7, and wasm vs native on 65,536 logits 0 differing bits
- step2_producers.sh prints a line 'speed (decides nothing): R-N S32/T2 ... R-W S32/T2 wasm_ms ...' into gate_gw/logs/step2.out; I did not read that value
- Chromium 158 on this machine: performance.now resolution 0.1 ms non-isolated, 0.005 ms with COOP/COEP; 5 MB local fetch 41.7 ms / 34.4 ms (browser/probe.out)
- Jitter, neutral 2e8 add+xor wasm loop, Xeon 2.1 GHz 4 threads: node warm median 141.20 ms IQR/median 0.0036; node fresh-process median 226.43 ms IQR/median 0.0635; Chromium warm median 142.71 ms IQR/median 0.0257; first call 225.40 ms (node) and 262.61 ms (Chromium) (jitter/stats.txt)
- npm latest versions 2026-12-21: onnxruntime-web 1.31.1, @huggingface/transformers 4.3.2, @mlc-ai/web-llm 0.2.89, wabt 1.0.39; crates rten 0.28.0, wasm-tools 1.264.0; pypi onnx 1.24.0, torch 2.16.0

**read-options.json** (15 items)

- H-W 2.64 ms/byte, H-S 2.68 ms/byte, S32 on T2, one thread, node v20 (engine/kernel/gate_gw/STEP3_RECORD.md:49)
- R-N 1.11 ms/byte (0.285 s for 256 bytes), R-W 1.71 ms/byte (437 ms), S32 on T2, one thread, node v20 (engine/kernel/gate_gw/STEP2_RECORD.md:47)
- All six producers equal sha256 on every gw-logits pin, synthetic cores (SPEC_GOLDWORM.md:566)
- Kindscope dense GoldWorm v6 wasm: 135 ms per 256-byte forward, 229 ms reverse, node, RATCHET's machine (ratchet experiments/kindscope/wasm/README.md:46); parity run 124 ms forward 256 bytes, 204 ms backward, 27 ms forward 64 bytes (parity_result.txt:12)
- Kindscope: 1.007349096130 bits per byte vs card 1.007349040026 on 129,429 positions of TinyStories-valid (README.md:23); logits within 1.6e-5 of NumPy f64 (README.md:24; parity_result.txt:11)
- ABG-1 smoke: cold live_32 0.66 of dense's time per byte, traced_32 1.17; trace engine vs NumPy 1.7e-5; two builds bit-equal on 65,536 logits; plant 6.66 vs 1.08 bits per byte (PREREG_ABG1.md:80-84)
- Kernel S0 V8 1 thread 0.0041 ms/frame (243,383 fps); GPU 1 window 5.975 ms; 4,096 windows 151,020 fps; Apple M4 (WGSL_RESULTS.md:91-98)
- WGSL leaves: GPU/1 thread 1.91-4.79, GPU/8 threads 0.76-3.49, Apple M4 (WGSL_RESULTS.md:35-44)
- KBENCH-1 run 2: kernel/Rust mean frame 0.257/0.254/0.264; walk-step 0.109-0.121; first frame 0.86-0.94 (KBENCH1_RUN2.md:10-18); run 1 not read, kernel/Rust 1.01/1.12/0.87 (KBENCH1_RUN1.md:23-26)
- rten (native x86, i9-13900HX): Qwen3 q4f16 bridge min 319.6, p50 336.7, max 451.9 ms (NL_BRIDGE.md:507); loads 192 ms SmolLM2 q4, 831 ms Qwen3 q4, 594 ms q4f16 (NL_BRIDGE.md:287-292); prefill 250 ms vs llama.cpp 364, decode 33.7 vs 7.8 ms/tok (NL_BRIDGE.md:194-195); provisional 2.1x fp32 and 4.5x int8 gaps (NL_BRIDGE.md:191-192); with prefix reuse 94 vs 111 ms (NL_BRIDGE.md:361)
- llama.cpp native: cold 0.5-0.9 s, 602/690 ms p50/p95 SmolLM2, 742/842 Qwen3, decode 7.8 and 13.3 ms/tok, prefix reuse 1.56-2.17x, native bridge min 83.4, p50 ~102-110, p95 167 ms (NL_BRIDGE.md:155-158, 506); prefill 1.83 ms/token marginal (NL_BRIDGE.md:521)
- Quality: ONNX fp32 0.772, q4f16 0.576 agreement 0.717, torch bf16 0.696; F16 GGUF 0.783, Q4_K_M 0.641 agreement 0.793; V1 0.717/0.837; seed mean 0.763 sd 0.078; torch fp32 vs ONNX fp32 agreement 0.761 (NL_BRIDGE.md:537-545, 613-622, 920-923, 720, 951)
- Portability (ciris-sim-core, not inference): native 175.5 ns vs wasm 365.8 ns harmonic; 349.7 vs 2750.8 ns nonlinear, V8 (PORTABILITY.md:186-189)
- CAL-Q1 Qwen3.5-0.8B referee: 215/215 top-1, max logit diff 5.9e-5, 154 s for both runs on one x86 machine (CALQ1_RESULTS.md:5, 9-24)
- Files: engine.wasm 77,911 bytes sha256 84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d; model.safetensors 11,231,288 bytes sha256 31729a9d...3521 at both RATCHET paths (sha256sum run here)

**read-proofs.json** (15 items)

- Paid2.read_tier_error bound: one read entry within |a_i| eps_d + 3 eta of the spec, exact reals with named rounding hypotheses; lean/CIRISHolon/Paid2.lean:143-149
- Paid2.light_read_error: 65,536 points, bound 65536 (eps + eta); lean/CIRISHolon/Paid2.lean:254-257 (hypothesised rounding, values not derived)
- Paid2.ordered_sum_error: n (eps + eta) after n points; lean/CIRISHolon/Paid2.lean:215-218
- Object.sum_perturb_le: |perturbed sum - sum| <= eps sum |a_i|; lean/CIRISHolon/Object.lean:112-114, exact reals
- HARDEN_LOG 2026-12-09 at 1589a890: 52 of 52 files, 0 errors, 95 linter warnings, 0 sorry; Read 22 theorems, ReadAny 38, Object 23, Tier 3, StraightLine 221, all 0 errors; lean/HARDEN_LOG_2026-12-09.md:7,24,26,29,40,52
- AxiomAudit at 1589a890: 2,676 declarations sorry-free on the three standard axioms; after step 4: 2,802 declarations; lean/HARDEN_LOG_2026-12-09.md:63,67
- ReadAny commits: f26944b5 2026-12-08, 52ee78ad 2026-12-09 12:28 -0600 '[skip ci]' 'file checks, 0 errors, 0 warnings'; git log on lean/CIRISHolon/ReadAny.lean
- lean/CIRISHolon.lean imports 192 CIRISHolon modules; lean/CIRISHolon holds 202 entries (some files are not in the root import); Read :46, ReadAny :47, Object :1, Tier :5, StraightLine :40, ReadWidth :84, ReadStack :143, Paid2 :163
- SPEC_GOLDWORM regime: f32, width 192 for the hosted model; walk at f64, width 3; SPEC_GOLDWORM.md:614-616
- SPEC_GOLDWORM: with a = ONES at n = 192, aa = 192.0 exactly and the layer norm's mean is R_u(0) about u = ONES/sqrt(192), bit for bit with lib.rs (spec claim, kernel f32); SPEC_GOLDWORM.md:210-213
- SPEC_GOLDWORM gw-read pins: n in {1, 3, 48, 192, 768}, e in {0, 0.25, 0.5, 1} and 64 drawn; SPEC_GOLDWORM.md:484
- SPEC_GOLDWORM PATH-1 (RATCHET, GoldWorm v6, processor only, 400 windows): oracle width median 0.2 (bar 0.25), random 1.0, predicted path reads 0.81 of full bytes (bar 0.6), heads narrow 13 of 24, 80th-percentile width 0.6 at 0.01 nats; SPEC_GOLDWORM.md:626-632 (RATCHET's numbers, quoted in the spec)
- StraightLine Step4 measured: antimatter frame equals adjoint of matter frame to 1.1e-19, two-sector walk reproduces record to 1.6e-9 (walk regime); lean/CIRISHolon/StraightLine.lean:865-872
- StraightLine Step9 measured: 2,450 reads per view, worst error 6.1e-6 (walk regime); lean/CIRISHolon/StraightLine.lean:1881-1884
- SPEC_B2X.md:37-47, SPEC_HAND9_MASS.md:145 name Lean witnesses; SPEC_S1X_AMEND5.md:29, SPEC_S1X_AMEND10.md:30, SPEC_WC_AMEND1.md:319, SPEC_S1X_AMEND2.md:23 use 'witness: none (a kernel contract; its gates compare bits ...)' (precedent lines)

**read-ratchet.json** (24 items)

- GoldWorm v6 published full bpc 1.007349040026128, 129,429 positions, two passes 129.35 s and 135.66 s, threads 4, upstream machine (upstream/eval_results.json:105-127,49)
- upstream inner-val selection bpc 1.0511870494423836 (eval_results.json:67); unigram 4.437245907592765, bigram 3.3168704976747163 bpc (eval_results.json:51-52)
- upstream plumbing self-check: exact-context bpc 1.0002055, windowed 1.0342079 over 512 compared positions (eval_results.json:147-154)
- upstream card: GPT-2 124M BYTE_BPC 1.142985 on the same windowed metric, and 1.1203 on a 256 KB slice, self-reported, not reproduced (upstream/README.md:85)
- GoldWorm 2,757,504 unique parameters; safetensors tensors sum 2,806,656 (upstream/README.md:51); file 11,231,288 bytes (vendor README.md:21)
- GoldWorm on ciris-website stories 3.70 bits per byte against 0.93 on its own kind (vendor README.md:56-57; regime not stated)
- CAL-1: 1.007349038 bpb tanh GELU (diff 1.7e-9), erf 1.007342959 (diff 6.1e-6); C4 2.3e-5 (CAL1_RESULTS.md:9-12; torch 2.15.0+cpu)
- kindscope-engine native: bpb 1.007349096130, abs diff 5.61e-8, 129,429 positions, 12 threads, wall 110.9 s (wasm/cal_result.json:1)
- kindscope-engine WASM vs NumPy float64: worst logit 1.506e-5, write 3.48e-6, objective 6.14e-6, grad(write) 3.81e-3, grad(weight) 2.34e-4, 10 cases, 1516 ms (wasm/parity_result.txt:1-11, node)
- kindscope-engine WASM in node: forward 256 bytes 124 ms, backward 204 ms, forward 64 bytes 27 ms (wasm/parity_result.txt:12); README says 135 ms forward, 229 ms reverse, read once (wasm/README.md:46)
- kindscope engine.wasm 77,911 bytes, sha256 84e8f955...b34d ('78 KB', wasm/README.md:4; docs/kindscope/index.html:194)
- ABG-1 smoke (under-fitted, validation file): object/traced arms vs NumPy within 2.4e-5, router arms within 0.25; plant 6.66 bpb vs dense 1.08; object arms 0.1-5 bpb worse than dense; cold live_32 0.66 and traced_32 1.17 of dense time per byte; trace engine vs NumPy 1.7e-5; 65,536 logits bit-identical wasm vs native (PREREG_ABG1.md:80-84)
- ABG-1: dense distinct entries read per byte 2.70 M (PREREG_ABG1.md:43); by abg_report.py's formula (abg_report.py:10-19), computed here as arithmetic, not measured: distinct-read share of dense for traced_16 0.386, traced_32 0.427, traced_64 0.509 (so only traced_16 is under Q2's 0.4 bar)
- ABG-1 odds Q1 0.25, Q2 0.10, S1 0.45, S2 0.30, L 0.35, W 0.95 (PREREG_ABG1.md:74-76)
- ABG1 amendment: smoke core native logits over 256 bytes byte-identical before and after; wasm vs native 65,536 logits, 0 bit differences (ABG1_AMENDMENT_1.md:7-9)
- GEN-1 exploring run (train FIT, validation score, --n 100 --fitwin 200 --steps 3000): per-block fit relative error live16 [0.4142,0.4834,0.6611,0.6684,0.6183,0.2887], static16 [0.3724,0.4462,0.6169,0.6357,0.5824,0.263], traced16 [0.425,0.5121,0.6919,0.7096,0.6646,0.3168], live32 [0.2454,0.2812,0.4629,0.4682,0.4139,0.1401], static32 [0.2021,0.2308,0.4035,0.4107,0.3655,0.122], traced32 [0.2552,0.3223,0.5257,0.5426,0.5036,0.1972], live64 [0.0898,0.1027,0.227,0.2303,0.192,0.0463], static64 [0.0599,0.07,0.1696,0.1726,0.1413,0.0328]; stopped rc -15 after 10,869 s, memory peak 2.42 GB (git show HEAD:experiments/kindscope/gen1_exploring_partial.txt:11-19; exploration)
- PATH-1: oracle width median 0.2, random 1.0, q75 0.3 vs q25 0.02, heads 13 of 24, predicted 0.3, recall 0.578, bytes read 0.81; forward vs engine 1.4e-5 (PATH1_RESULTS.md:5-18; train bytes 82-84M, 400 windows)
- PATH-2 progress lines seen before stop: oracle KL at fractions 0.05 and 0.2 of windows 29 and 30: 0.763, 0.138; 0.447, 0.092 (PATH2_AMENDMENT_1.md:5-6; Qwen, sealed slice 84-86M)
- CAL-Q1: top-1 215/215, logit diff max 5.9e-5, KL max 3.7e-11, layer state 1.7e-6, cached decode 2.3e-5; plant moved logits 4.08, top-1 changed 1 of 36, layer states 13%; reference self-agreement 3.5e-5; 154 s for both runs (CALQ1_RESULTS.md:5-28; x86 processor); calq1_plant.json: logit_maxabs 4.0798, kl_max 0.0315, top1 35/36 (calq1_plant.json)
- Qwen referee lane about 0.36 s per token, computed from 154 s / two runs of 215 positions (OBJECT_DESIGN.md:324-325)
- OBJECT_DESIGN computed figures: Qwen 752.3 M weights read per token, 423.2 MB at int4; attention plus table 274.6 MB; dense int4 decode 26 tokens/s at a given 11 GB/s (OBJECT_DESIGN.md:60-72); GoldWorm attention 0.885 M (0.33), MLP 1.77 M (0.66), table 0.05 M (0.02) (OBJECT_DESIGN.md:77-81); 6.2 object 0.54 of full, ~0.65 M multiply-adds vs 3.5 M dense MLP (OBJECT_DESIGN.md:263-265)
- CAL-G: Gemma NLL 4.2518 nats on 64 stories; closure 1.4e-7; 0.5 s per item at ~21.7k tokens, peak GPU 12.0 GB (CALG_RESULTS.md:14-25,54; RTX 4090 Laptop, float32)
- Holon side (read while checking existence, not RATCHET's record): S32 on T2 one thread, R-N 0.285 s for 256 bytes (1.11 ms per byte), R-W 437 ms (1.71 ms per byte, node v20) (engine/kernel/gate_gw/STEP2_RECORD.md:47); H-W 2.64 and H-S 2.68 ms per byte (engine/kernel/gate_gw/STEP3_RECORD.md:49); S32/T2 logits sha256 be3b9838...3c41 equal across producers (STEP2_RECORD.md:14)
- weight check run here: GoldWorm v6 head.weight bytes equal wte.weight bytes (True) - tensor comparison only, no inference

**validate.json** (5 items)

- KBENCH1_RUN2.md:13 kernel/Rust mean frame 0.257, 0.254, 0.264 (drawing scene 1, headless Chrome, kernel fb9b25a2, 2026-12-04)
- KBENCH1_RUN1.md:16 KG3 red, no branch
- landing_gates_summary.txt:20-26 GW4 EXACT, gategw EXACT, 16 of 16 logits equal (Apple M4, kernel ce5ead1d, 2026-12-18)
- wasm/cal_result.json:1 bpb 1.007349096130 vs 1.007349040026, 129,429 positions, 12 threads, wall 110.9 s
- eval_results.json:150-153 max_abs_diff 3.1407546997070312, exact_context_bpc 1.0002055049144758, windowed_bpc 1.034207898785752, wall_sec 13.409 (upstream, self-reported)

