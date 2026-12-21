# GW-INFER-1 stake: the kernel's GoldWorm lane beside other ways of running the same function, on weights it was never pinned on, in Node and in a browser page

DRAFT 1, not frozen. Written 2026-12-21 on branch `forward/gw-infer1` (worktree from `main` at `b0759443`), as step 3
(Stake) of a forward study run by `PROCESS.md`. Draft history: draft 1 is this file's first commit (its hash is given in
the return of the step that wrote it and goes here at the first mend). What follows before any freeze: three adversarial
reviews by readers who have not seen the plan, a mend, an independent read of the mend on a different model, the audit,
then a freeze commit that changes only the status lines. **Nothing in this file has been written, built, timed or run.**
No engine was run on any weights for it, no time was taken, no two engines' outputs were compared, and no dataset was
downloaded. No sealed record was opened.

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
  new cores written here by rule (section 4). Nothing is fitted; dense GoldWorm v6 has no slot in the layout.
- "Other inference options" is read as other programs that compute the same function on the same core: in bits, RATCHET's
  trace engine (native, and its WebAssembly build in Node and in a page) and the Rust referee; to a tolerance, ONNX Runtime
  Web and rten given the function as an ONNX graph, and RATCHET's page engine (kindscope-engine) on the dense form of an
  ungated core.
- "A repo for evaluating another in browser option" is read as RATCHET (its trace engine with its wasm-against-native
  test, and its page engine). The lead's fork emooreatx/rten is the second candidate; the RT arm covers it.
- "The study repo approach enhanced with the holon repo forward tooling" is read as CIRISStudy's eleven steps with
  ciris/study/0 records, run by CIRISHolon's `PROCESS.md`, forward store and tools.

## The stake block

```
task: none on GANTT.md (no row holds lane GW; the nearest is F8, "Prove implementation equivalence", as background or limit only; open for the research lead)
experiment: kernel.gw.infer1
registration: GW-INFER-1
status: DRAFT 1, not frozen
kind: ENGINE (equality of outputs in bits within one class of arithmetic; time and size reported beside other engines; no quality)
kernel tier: lane GW, hand-written WebAssembly: engine/kernel/gw.wasm (sha256 319939cf...a9c6) and engine/kernel/kernel.wasm (sha256 ce5ead1d...57d8); no device tier
regime: one cloud container (x86-64, Xeon 2.10 GHz, 4 processor threads, 15 GiB, no GPU), Node v22.23.5, headless Chromium 158.0.8127.88 through Playwright 1.63.0, rustc 1.95.0, wasm-tools 1.263.0, every page cross-origin isolated, one thread per arm, every byte run named by sha256
rule.EQ-NEW.answers: EQ-NEW-NOT-READ | EQ-NEW-DIFFERS | EQ-NEW-ALL-EQUAL
rule.EQ-PAGE.answers: EQ-PAGE-NOT-READ | EQ-PAGE-DIFFERS | EQ-PAGE-ALL-EQUAL
rule.SPEED-TRACE.answers: SPEED-TRACE-NOT-READ | SPEED-TRACE-KERNEL-SLOWER | SPEED-TRACE-KERNEL-FASTER | SPEED-TRACE-NOT-SEPARATED | SPEED-TRACE-MIXED
rule.SPEED-KS.answers: SPEED-KS-NOT-READ | SPEED-KS-KERNEL-SLOWER | SPEED-KS-KERNEL-FASTER | SPEED-KS-NOT-SEPARATED | SPEED-KS-MIXED
rule.SPEED-ORT.answers: SPEED-ORT-NOT-READ | SPEED-ORT-KERNEL-SLOWER | SPEED-ORT-KERNEL-FASTER | SPEED-ORT-NOT-SEPARATED | SPEED-ORT-MIXED
rule.SPEED-RT.answers: SPEED-RT-NOT-READ | SPEED-RT-KERNEL-SLOWER | SPEED-RT-KERNEL-FASTER | SPEED-RT-NOT-SEPARATED | SPEED-RT-MIXED
rule.COLD.answers: COLD-NOT-READ | COLD-KERNEL-NOT-LEAST | COLD-KERNEL-LEAST | COLD-NOT-SEPARATED
expected: EQ-NEW-ALL-EQUAL; EQ-PAGE-ALL-EQUAL; SPEED-TRACE-KERNEL-SLOWER; SPEED-KS-KERNEL-SLOWER; SPEED-ORT none favoured; SPEED-RT none favoured; COLD-KERNEL-LEAST
chance.EQ-NEW-*: missing: no chance was set for this lane; the research lead's practice since HAND-CARRIER-1 is to name the expected answer and find out
chance.EQ-PAGE-*: missing: as EQ-NEW
chance.SPEED-TRACE-*: missing: as EQ-NEW
chance.SPEED-KS-*: missing: as EQ-NEW
chance.SPEED-ORT-*: missing: as EQ-NEW
chance.SPEED-RT-*: missing: as EQ-NEW
chance.COLD-*: missing: as EQ-NEW
false separation (derived, section 7): a cell with no true difference reads separated with chance at most 6 / ((M+1)(M+2)(M+3)) under exchangeability of its draws with the M null draws; M = 168 for rules 3 to 6 (at most 1.2e-6 a cell), M = 18 for rule 7 (at most 7.5e-4 a cell)
cores: 27, written by rule (section 4), digests committed alone after the freeze and before any engine reads a core
sequences: 7 (T1 to T4 the lane's; T5, T6, T7 new, section 5), at most 256 steps between resets
runs: 3 sessions (section 10). Session 1: fresh processes and a fresh browser, arms in A B B A order, timed sequence T2. Session 2: fresh again, arms in B A A B order, equality producers in reverse order, timed sequence T2. Session 3: fresh again, A B B A, timed sequence T5, the equality read on the cores written by the blind author's generator. The equality read is taken in every session and the three sessions' logits files are compared byte for byte
second instrument: B-JS and the blind author's generator and comparer, written in a separate session started outside the repository from conformance/omega/GW_INFER1_SHEET.md alone (section 9)
rerun: bash engine/kernel/gw_infer1/run.sh --session <1|2|3> --out conformance/omega/gw_infer1_runs/s<n> (written after the freeze, before any read; it runs the gates first and stops on a red gate)
cost: about 1.0 h of builds and gates, then each session about 20 min of equality reads and at most 56 min of timing in four parts, each part in its own process or browser; no single part over one hour (section 10)
frozen at: at freeze
```

## 1. The question, and its edges

**The question.** On weights the lane was never pinned on, in Node and in a browser page, does the kernel's GoldWorm
lane give the same logits as the other ways of running the same function, and how do its time per byte and its cold
start stand beside theirs?

**The thing studied** is lane GW's two modules (`gw.wasm`, `kernel.wasm`) as committed, computing the traced forward pass
of `engine/kernel/SPEC_GOLDWORM.md` section 4 on a core and a byte sequence, set beside other programs that compute the
same function. **Its edges.** In: the 256 logits after every byte; the refusal step on a core that overflows; the time of
a pass of 256 bytes warm on one thread; the time from the first fetch to the first logits in a fresh page; the bytes of
each engine, its glue and each weights file, counted by code. Out: quality of any kind (no text is scored; the cores are
synthetic or carry a drawn object); the lane's other views (`gw_state` is read only by the blind evaluator's diagnosis
protocol, `gw_code`, `gw_read`, the leaves); the device tier (no GPU here); WebGPU (no adapter in this Chromium);
browsers other than this Chromium; machines other than this container. The thing measured is the logits files and the
timing files of named bytes run in the stated regime; the thing named is the lane's modules beside named programs in that
regime. They agree because every module, glue file, core and sequence is named by the sha256 of the bytes as run (G1),
and every timed pass is tied to its own logits digest (G10).

**The certificate is of equality, not quality** (`engine/kernel/SPEC_GOLDWORM.md` section 0's paragraph "What it is").
The research lead's ruling of 2026-12-07 makes speed "reported, decides nothing" for a certificate
(`engine/kernel/SPEC_GOLDWORM.md:574-575`). Here speed is what is asked: its rules (3 to 7) are read and answered, they
certify nothing, and they give the lane no letter.

**The two classes.** The bit class is the set of producers that run the same f32 operations in the same order (core
f32 instructions, no fused multiply-add, no relaxed SIMD, sums in the bound order). Equality is staked only inside this
class (M-DEVICE-CLASS). The tolerance class is the set of programs that compute the same function in real arithmetic
in another order of f32 operations; they are never compared in bits, and their logits enter only the function gates
(G8) that make their times readable.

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
M-EMPTY-SECTOR, M-PARITY-PROTECT, M-LOOP-BLIND, M-HOMOG, M-COND-PROBE, M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION.

Contacts by wording only (cited so the audit can see them, each answered here): **M-PARITY-PROTECT**, by the name of
RATCHET's file parity_result.txt (seen numbers; no parity is read). **M-LOOP-BLIND**, by "loop" (program loops over
bytes, steps and passes, and ONNX `Scan` loops; no holonomy is read). **M-HOMOG**, by "local server" and "local" (the page
host serves files from this container; no claim is about a homogeneous carrier). **M-COND-PROBE**, by phrases that begin
"inside t" (inside this class, inside the band; no operator is applied inside a dynamics). **M-DEVICE-CLASS**, by
"WebGPU", "GPU" and "bitwise": answered by the two classes of section 1. **M-PROVENANCE-OVERREACH**, by "sha256": every
digest names the bytes it was taken of and nothing inferred beside them (G1). **M-IDLE-CALIBRATED-TIMEOUT**, by
"timeout" and "loadavg": no plant or gate stops on a timeout (section 8), and the noise band is taken in the same
sessions as the reads it grades (section 7). **M-PLACEMENT-LOTTERY**, by "taskset" and "wall clock": section 7.

## 3. The producers and arms

**Bit class** (the same f32 operations in the same order):

| arm | what runs | where |
|---|---|---|
| K-S | `engine/kernel/gw.wasm` through a new host `engine/kernel/gw_infer1/kernel_host.mjs` (the exports `gw_core_base`, `gw_core`, `gw_reset`, `gw_step`, `gw_why`, `gw_pos`) | Node |
| K-J | `engine/kernel/kernel.wasm`, the same exports | Node |
| K-S/C, K-J/C | the same bytes in a Chromium page (a new page host; neither module has run in a page) | Chromium |
| H-R | the Rust referee, `engine/crates/holon-kernel-ref` example `gategw_ref` (and `pingw` for the pins), which imports RATCHET's `lib.rs` unchanged | native |
| R-N | RATCHET's trace engine native (`trace` binary, 518,736 bytes, sha256 `91bb0658...9374` as rebuilt here with rustc 1.95.0 from a `git archive` of RATCHET's trace engine, equal to the lane's step-2 record) | native |
| R-W | RATCHET's WebAssembly build (`trace_engine.wasm`, 43,659 bytes, sha256 `8ef7581e...0e4f` as rebuilt here, equal to the lane's step-2 record) through RATCHET's exports | Node |
| R-W/C | the same bytes in a Chromium page | Chromium |
| B-JS | the blind author's evaluator (section 9), Node with no packages, rounding to f32 after each operation | Node |

"Rust is the referee, not the instrument" (CLAUDE.md, "How a campaign runs", step 3): H-R is a producer for equality and
is not timed.

**Tolerance class** (the same function in real arithmetic, another order of f32 operations; never compared in bits):

| arm | what runs | on |
|---|---|---|
| KS | RATCHET's page engine as committed (docs/kindscope/workbench/engine.wasm in RATCHET, 77,911 bytes, sha256 `84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d`, rebuilt here equal), through its own `engine.js` calls (`createEngine`, `setBytes`, `forward`, `logits`), with no change to either file | the dense form of an ungated core (below) |
| ORT | onnxruntime-web 1.31.1, wasm backend, `ort-wasm-simd-threaded.wasm` (14,848,852 bytes, sha256 `4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d`), SIMD on, `numThreads = 1`, `proxy = false`, served from the page's own origin | two ONNX graphs of the traced function per core, written by a Node generator: a batch graph (a whole window in one run) and a with-past graph (keys and values kept as inputs and outputs, so the runtime has its cache) |
| RT | rten (the lead's fork emooreatx/rten at `753d1fdb`, the 0.25.0 line), built with `make wasm` (`+simd128`, `wasm_api`, wasm-bindgen 0.2.105) as its own small project outside the workspace, loading the same `.onnx` files through `new Model(bytes)` | the same graphs |

**The dense form for KS (the bridge).** With `s` and `s2` all `+0.0`, each block's MLP is exactly
`x += P GELU(F xh)` with `F = Zc Ut` (768 by 192) and `P = V Yc^T` (192 by 768), `Zc` and `Yc` the 768 by `q` matrices
of unit codes. The gap reader confirmed this in reals and in floats (when every `s` and `s2` entry is `+0.0` and `xh` is
finite, every product of `DOT(s_j, xh)` is a signed zero, the sum from `+0.0` is `+0.0`, `1.0 + 0` is `1.0` and the
multiply by it is exact). The page engine computes the same real function when given a v6-shaped safetensors file with the
core's `wte`, `wpe`, norms, `qkv` and `proj`, `F` in `blocks.l.mlp.fc.weight` [768, 192], `P` in `blocks.l.mlp.proj.weight`
[192, 768] and `head.weight` equal to the core's `wte`. A Node writer makes that file; `F` and `P` are computed in f64 from
the f32 core and rounded once to f32 each, a stated rule. The real functions differ only by the kernel EXP's polynomial,
relative error at most `7.3e-9` (gap reader, arithmetic off every staked point). In bits they differ in the attention
`q.k` sum (eight accumulators), the softmax's `expf`, GELU's `tanhf` and the MLP's factoring and order: KS stays in the
tolerance class. The gap reader found the identity holds, so the KS arm and its rules are kept.

**The ONNX graphs** are written from SPEC_GOLDWORM section 4 with standard operators: `Gather` and `Add` for the
embedding; the layer norm decomposed (`ReduceMean`, `Sub`, `Mul`, `Add`, `Sqrt`, `Div`) with divisor 192 and eps the f32
`0x3727C5AC`; `MatMul`, `Split`, `Reshape`, `Transpose`, the scale `0x3E13CD3A`, a `-inf` causal mask by `Where` and
`Softmax` for attention; the unit codes as constant `Zc` and `Yc` matrices per block computed by the host's hash from the
core (ONNX leaves u64 overflow undefined), then `MatMul`, `Mul` with the gates `(1 + S xh)` and `(1 + S' xh)`, and
`Gelu` with `approximate = "tanh"` (opset 20); the final norm and `MatMul` with `wte^T`. Graph optimisations stay at each
runtime's default; the function gate (G8) runs on the same session settings as the timing. A bit-exact ONNX form (`Scan`
loops, a table-driven EXP) is not built: ORT and RT are timed as a user runs them, in the tolerance class.

**Reported beside them, deciding nothing:** onnxruntime-node 1.31.1 (native, installed with
`ONNXRUNTIME_NODE_INSTALL=skip`); R-N's time; ORT with more than one thread on the isolated page; each module's memory in
pages; the bytes of each engine with its glue and of each weights file, counted by code, as KBENCH-1's M1 counts "the
wasm and its glue script" (`engine/kernel/KBENCH1_STAKE.md`, its table row M1); the three pairwise distances among K-S,
ORT and RT on each core.

**The history each arm is given** (M-BASELINE-STARVED). K-S, K-J, R-W and B-JS step one byte at a time and keep their
key/value cache across the previous steps of a sequence. ORT and RT are given the with-past graph for the "step" regime,
so they keep the same history; for the "score" regime every arm gets the whole window at once (the kernel steps through
it). KS has no cache across calls (`ks_forward(t)` rescores the window): it is timed only on a whole window (rule 4), the
regime it is built for, against the kernel's 256 steps over the same window.

## 4. The sets of weights (cores)

Every core is written by rule by a Node generator `engine/kernel/gw_infer1/cores.mjs`, f32 little-endian in the layout
order of SPEC_GOLDWORM section 4 (76 tensors), no header. The digests are committed alone after the freeze and before any
engine reads a core. This experiment pins nothing in the lane: "each new core is a new pin" and a pin is the lane's own
amendment, the research lead's.

**The draw rule** (SPEC_GOLDWORM section 9, with a seed as a parameter): for tensor `k` (0 to 75) and element `i`,
`m = at(SEED, (k << 32) | i) >>u 40`; `v = f32(m) * 2^-23 - 1.0`; the entry is `v * 2^-2` for `wte`, `wpe`, `az`, `ay`;
`v * 2^-3` for `qkv`, `proj`, `ut`, `v`; `v * 2^-5` for `s`, `s2` and every norm bias; `1.0 + v * 2^-3` for every norm
weight. `SEED_GW = 0x474F4C44574F524D` ("GOLDWORM", the lane's); `SEED_GI = 0x4757494E46455231` ("GWINFER1", new).

| family | cores | rule | why |
|---|---|---|---|
| pinned | S16, S32, S64, S32P | the lane's (`engine/kernel/pinsgw.json`) | the lane's own pins, rerun on this toolchain (G2) |
| sweep | GI_1_1, GI_1_192, GI_64_1, GI_2_3, GI_7_61, GI_31_127, GI_33_129, GI_48_100, GI_63_191, GI_64_192 (GI_q_atoms) | the draw rule with `SEED_GI` | the edges and the inside of the admitted box `q` in [1, 64], atoms in [1, 192] |
| HOT | HOT | GI at (32, 192) with every entry of `wpe` row 131 set to the bits `0x7F61B1E6` (`3e38`) | the refusal rule: steps before position 131 never read that row; at position 131 the norm's sum overflows to `+inf` after its second add (`3e38 + 3e38 > 3.40e38`), the centring gives `x - inf = -inf`, the rescale `1 / sqrt(inf) = 0`, and `-inf * 0` is NaN, so every producer that follows IEEE f32 refuses at the step at position 131 |
| COLD | COLD | GI at (32, 192) with every entry of `ut`, `v`, `az`, `ay` in every block multiplied by `2^-64` (exact, an exponent shift; every entry stays a normal f32 above `2^-126`) | subnormal products: a code entry is at most `4 x 2^-66` and `hq` near `2^-63`, so the products in `DOT(zc, hq)` sit near `2^-129`, below `2^-126`; the count of subnormal products on T1 step 0 is printed before any gate reads COLD |
| ZEROS | ZEROS | GI at (32, 192), then entry `(k, i)` with `z = at(0x47575A45524F5331, (k << 32) | i)` ("GWZEROS1") set to `+0.0` where `z >>u 60 = 0` and to `-0.0` where `z >>u 60 = 1` | signed zeros through every sum; about one entry in eight; the count of each is printed |
| ungated | S16Z, S32Z, S64Z, S32PZ | the pinned cores with every entry of `s` and `s2` set to `+0.0` | the bridge to dense engines (KS), and the cores of rules 4 and 7 |
| skeleton | V6Q16, V6Q32, V6Q64 | GoldWorm v6's own `wte`, `wpe`, `ln_f`, and per block `ln1`, `attn.qkv` [576, 192], `attn.proj` [192, 192], `ln2`, as stored, from RATCHET's `model.safetensors` (sha256 `31729a9d...3521`, MIT), mapped as RATCHET's abg_export.py lines 58 to 67 map them; the object tensors `ut`, `s`, `s2`, `v`, `az`, `ay` drawn by the draw rule with `SEED_GI` at their own tensor index, atoms 192 | a trained skeleton with a drawn object; nothing is fitted and no quality is read on them |
| skeleton, ungated | V6Q16Z, V6Q32Z, V6Q64Z | the three above with `s` and `s2` set to `+0.0` | their dense twins |

27 cores in all. On HOT the stake expects every producer to refuse at the step at position 131, and the comparison is of
the refusal step and of every logit before it and after the next reset.

## 5. Sequences (all written by rule; no dataset)

| name | steps | bytes |
|---|---|---|
| T1 to T3 | 256 each | the lane's (SPEC_GOLDWORM section 9) |
| T4 | 200 | the lane's: T2's first 100 bytes, `gw_reset`, T1's first 100 bytes; steps 100 to 199 equal T1's steps 0 to 99 |
| T5 | 256 | byte `t` is `at(0x4757494E46534535, t) >>u 56` ("GWINFSE5") |
| T6 | 256 | 256 bytes of `0xFF` (one constant byte, the table's last row) |
| T7 | 256 | T5's first 173 bytes, `gw_reset`, then T2's first 83 bytes: steps 173 to 255 equal T2's steps 0 to 82 (a reset at a new position) |

R-N has no reset: T4 and T7 run on it as two processes (the lane's practice). On HOT, T7's first part refuses at step
131 and stays refused through step 172; the reset clears it.

## 6. Rules (exactly one answer per rule: the first that applies, in the order written)

**Rule 1, EQ-NEW (Node).** For every core and sequence, the logits of K-S, K-J, H-R, R-N and R-W at every step, compared by
sha256 and byte for byte; a refusing run compared by its refusal step and by every logit before it and after the next
reset; in each of the three sessions; and the three sessions' files compared byte for byte.
- EQ-NEW-NOT-READ: a gate of this rule (G1, G2, G3, G4, G7, G11) is red, or a producer could not be built or run here.
- EQ-NEW-DIFFERS: any pair of producers differs in any bit of any logit, or in a refusal step, on any core, sequence or
  session, or two sessions' files differ. The result prints every differing cell: core, sequence, session, step, logit
  index and the two values in hex, with the counts per core and per producer pair (M-FIRST-VIOLATION-ONLY).
- EQ-NEW-ALL-EQUAL: otherwise. Expected. Seen: the lane's 16 pins equal on five producers (3,817,472 logits); the sibling
  session's 16 of 16 (section 12).

**Rule 2, EQ-PAGE.** The same module bytes in a Chromium page against Node: K-S/C, K-J/C and R-W/C against K-S, K-J and R-W
on every core and sequence, digests taken in the page and checked by the host (G6).
- EQ-PAGE-NOT-READ: a gate of this rule (G1, G6, G11) is red, a module does not instantiate in the page, or EQ-NEW is
  EQ-NEW-NOT-READ.
- EQ-PAGE-DIFFERS: any digest taken in the page differs from Node's for the same module, core and sequence, in any
  session; every differing cell printed as in rule 1.
- EQ-PAGE-ALL-EQUAL: otherwise. Expected. Seen: nothing (no module of the lane has run in a page).

**The four speed rules (3 to 6) share one form.** A cell is one core and one host (and, in rule 5 and 6, one regime).
Its quantity is the ratio of medians, kernel over the other arm, of the time of one pass (section 7). Over the cells read:
- NOT-READ: a gate of the rule (G1, G8 for the arm, G10) is red, no cell could be read, or the rule's equality
  precondition is not met (rule 3: EQ-NEW and EQ-PAGE not ALL-EQUAL on the cores timed).
- KERNEL-SLOWER: every cell read is separated with the kernel slower.
- KERNEL-FASTER: every cell read is separated with the kernel faster.
- NOT-SEPARATED: no cell read is separated.
- MIXED: otherwise; the table of every cell is the result.
The cells not read (an arm that failed to load a graph, a red function gate on one core) are listed with the answer, and
the answer is over the cells read; NOT-READ fires when none is.

**Rule 3, SPEED-TRACE.** `gw.wasm` (K-S) against `trace_engine.wasm` (R-W) in one process or page, cores S16, S32, S64,
S32P, in Node and in Chromium: eight cells. Expected: SPEED-TRACE-KERNEL-SLOWER. Seen, all S32 on T2, one thread, Node:
on the research lead's machine H-W 2.639 ms a byte against R-W 1.71 (Node v20); in the sibling session's container
`gw.wasm` 3.3 ms a byte against 2.3 (Node v22.23.5). Both are numbers of another session and another regime; no bar is
taken from them.

**Rule 4, SPEED-KS.** In Chromium, on the ungated cores S16Z, S32Z, S64Z, S32PZ, a whole window of 256 bytes: the kernel's
256 steps (K-S/C) against the page engine's one forward pass of 256 positions (KS). Four cells. Expected:
SPEED-KS-KERNEL-SLOWER (the page engine is built with SIMD and scores a window at once; the kernel's sums are scalar by its
bit rule). Seen: RATCHET's README, 135 ms for a 256-byte forward pass in Node, and its parity file 124 ms, on dense v6 on
RATCHET's machine.

**Rule 5, SPEED-ORT.** In Chromium, cores S16, S32, S64, S32P, two regimes: "score" (a whole window: the kernel's 256 steps
against one run of the batch graph) and "step" (logits after each byte: the kernel's 256 steps against 256 runs of the
with-past graph, the runtime keeping its cache through the graph's inputs and outputs). Eight cells. Expected: none
favoured. Reason: on "score" the batch graph does SIMD matrix work over 256 positions in one run, against 256 scalar
steps, which points to the kernel slower; on "step" each run copies its inputs into the wasm heap and its outputs out
(at position `T`, `2 x 6 x 2 x T x 192 x 4` bytes of cache each way) and dispatches each operator, against the kernel's
in-place step; no reading of either cost is on the record, so no answer over the eight cells is favoured.

**Rule 6, SPEED-RT.** As rule 5, for rten. Expected: none favoured, for rule 5's reason. If rten does not load a graph, the
cells of that graph are not read (listed), and rule 6 is RT-NOT-READ when it loads neither; what would be tried is
recorded in the results: the graph rewritten without the operator rten refused, through the function gate again.

**Rule 7, COLD.** In Chromium, a fresh browser context for each trial, files served by a local server, the HTTP cache
disabled and every URL unique per trial (G9): time from the start of the first fetch to the first logits of the first
byte, on S32Z for every arm, K-S against KS, ORT and RT (three cells). R-W is reported beside it.
- COLD-NOT-READ: G1, G9 or G10 red, or no arm's function gate (G8) green.
- COLD-KERNEL-NOT-LEAST: some arm read is separated below the kernel.
- COLD-KERNEL-LEAST: every arm read is separated above the kernel.
- COLD-NOT-SEPARATED: otherwise.
Expected: COLD-KERNEL-LEAST: `gw.wasm` is 5,518 bytes and the S32Z core 4,836,864 bytes, against the page engine's
77,911-byte module with a dense file larger than the core (its MLP tensors are 2 x 6 x 768 x 192 floats), ORT's
14,848,852-byte module and rten's build; one step of the kernel against one run of each.

## 7. Timing (rules 3 to 7)

**The unit** is one pass: `reset`, then 256 bytes of one sequence (for KS and the batch graphs: one call over the whole
window of 256 bytes). For rule 7, one trial: a fresh context, then the first logits.

**Within a session, per cell.** Both arms are instantiated twice in one process or page: A, A' (two instances of the same
bytes) and B, B'. Warm-up: 3 passes of each instance, discarded, their times kept in the file (the first call is 1.6 to
1.85 times slower on this machine, tier-up, seen). Then 6 blocks of A B B A (session 2: B A A B): 12 passes of each arm,
the real read. Then 6 blocks of A A' A' A and 6 blocks of B B' B' B: the two null reads, A against A and B against B, in
the same process and page and the same session. Per cell and session: three ratios of medians, `r = med(A) / med(B)`,
`n_A = med(A) / med(A')`, `n_B = med(B) / med(B')`. For rule 7 the same design over trials (12 of each arm, 12 of each
null), every trial in its own fresh context.

**The band and "separated".** No hand-set factor. For rules 3 to 6 the band is `L = max |ln n|` over every null ratio of
every cell of rules 3 to 6 in all three sessions (`M = 28 cells x 2 nulls x 3 sessions = 168` null draws). A cell is
separated when `|ln r| > L` in all three sessions with the same sign. Rule 7 has its own band from its own nulls
(`M = 3 x 2 x 3 = 18`), because a fresh context's spread is another regime (seen: the neutral loop's fresh-process
IQR over median `0.0635` against `0.0036` warm).

**The chance of a false "separated", derived.** Take a cell whose two arms do the same work, and take its three
`ln r` draws to be exchangeable with the `M` null draws (the assumption, stated; it is why both arms' own A-against-A
nulls enter the band, so that the noisier arm sets it). The chance that all three of its draws exceed every one of the
`M` nulls in absolute value is at most `3! M! / (M+3)! = 6 / ((M+1)(M+2)(M+3))`: at `M = 168`, `6 / (169 x 170 x 171) =
1.22e-6` a cell, at most `3.4e-5` over the 28 cells; at `M = 18`, `6 / (19 x 20 x 21) = 7.5e-4` a cell. The same sign in
all three sessions only lowers it.

**What ties a time to its work** (M-CHEAPER-THAN-ITS-PRICE, M-VACUOUS-SUCCESS). A pass's time is read only when its own
logits digest and step count equal the equality file's for that core and sequence (G10); for KS, ORT and RT, when its
logits digest equals that arm's own first pass of the session (its function was gated by G8). A pass with no digest or
a wrong one voids the cell.

**Placement and load** (M-PLACEMENT-LOTTERY, M-IDLE-CALIBRATED-TIMEOUT). Node runs under `taskset -c 3`; Chromium is
launched under `taskset -c 2,3`, and the renderer's processor (field 39 of `/proc/<pid>/stat`) is printed at each block
start. Every process runs under `nice -n 19` (the house rule). Each part records `/proc/loadavg` before and after, the
processor model, and the processor time beside the wall clock time of each pass (`process.cpuUsage()` in Node;
`performance.now()` only in the page, with `crossOriginIsolated` and the measured tick printed). Each arm's realised
threads, SIMD flag and memory pages are printed beside its time (M-PINNED-AT-A-CLAMP).

**Sessions and parts.** A session is five parts, each in a fresh process or browser: E (the equality reads, Node then
page), A (rule 3 in Node), B (rule 3 in Chromium, rule 4, rule 7), C (rule 5), D (rule 6). Before part C and part D
take a read, each prints its arm's measured pass time from its warm-up; if the session's time recomputed from them passes
one hour of timing, the run stops before the read and returns to the research lead (N is not lowered by hand).

## 8. Gates, each with a planted fault it must convict

Every gate prints every row and every red row. A red gate means no rule it serves is read. Every plant is a change to a
copy, never to a committed file, and fails by an error in what it breaks, never by a timeout. A plant FAILS (the gate is
red and the step stops) if the gate does not convict it. Each plant names where it is nonzero in: the sector the plant
acts on, with its count printed before the gate that reads it first runs; a plant whose count is zero is replaced before
that gate runs (M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL).

- **G1 provenance.** Every engine, glue file, core, graph and sequence named by the sha256 of the bytes as run, read back
  from the file each producer opened, equal to the committed list; EXACT. Plant P1: one flipped bit in a copy of
  `gw.wasm` given to K-S; G1 FAILS if it does not refuse the copy by its digest. Nonzero in: the module's bytes (1 bit).
- **G2 pins.** The lane's 16 `gw-logits` pins (S16, S32, S64, S32P on T1 to T4) rerun on this toolchain on K-S, K-J, H-R,
  R-N and R-W, each file equal to `engine/kernel/pinsgw.json`; EXACT ("a new toolchain reruns GW3", SPEC_GOLDWORM section
  16). Plant P2: bit 30 of entry 0 of `wte` row 65 flipped in a copy of S32, run on K-S; G2 FAILS if fewer than 1 logit
  differs. Nonzero in: logit 65 at every step whose final norm's entry 0 is not a signed zero (at most 256 per sequence),
  and every step after byte 65 is read; the count on S32/T1 is printed before G2 runs.
- **G3 generators.** The instrument's 27 cores and 7 sequences equal the blind author's by sha256; EXACT. Plant P3: the
  instrument's generator run with `SEED_GI + 1` for one core; G3 FAILS if that core's digest still matches. Nonzero in:
  every drawn entry of that core.
- **G4 comparers.** The instrument's comparer and the blind author's agree on four planted pairs: equal files (0
  differing), one bit flipped in one logit (1 differing logit, 1 differing bit), every bit of one file inverted (65,536
  logits, 2,097,152 bits on a 256-step file), and a pair of empty files; EXACT, and the empty pair must be red in both
  (a comparison over 0 bytes is an error). G4 FAILS if either comparer reports a count other than these.
- **G5 reset.** On every new core, T4's steps 100 to 199 equal T1's steps 0 to 99 and T7's steps 173 to 255 equal T2's
  steps 0 to 82, bit for bit, on every producer; EXACT. Plant P5: a copy of the host that skips `gw_reset` inside T7;
  G5 FAILS if the tail still equals. Nonzero in: every logit of steps 173 to 255 (the position no longer restarts at 0).
- **G6 page transport.** The digest the page takes of each logits buffer equals the host's digest of the bytes the page
  returns; EXACT. Plant P6: the page host changes one byte of one returned buffer in transit; G6 FAILS if the two digests
  still agree. Nonzero in: that byte.
- **G7 blind evaluator.** B-JS equals K-S in bits on the gate cores (S16, S32P, GI_1_1, GI_7_61, GI_64_192, HOT, COLD,
  ZEROS, S32Z, V6Q16) on T1 and T7: 20 runs; EXACT. Plant P7: one constant of B-JS's EXP (`C7`) one unit in the last
  place off in a copy; G7 FAILS if no logit differs. Nonzero in: every EXP call whose reduced argument is not 0, so every
  step's softmax; count printed. If B-JS differs, the blind author is told only the first differing state among the
  thirteen states of that step (`gw_state` 0 to 12) and the step, never code; each such exchange is logged and counted.
- **G8 function (one each for KS, ORT and RT).** On every core that arm is timed on (KS: S16Z, S32Z, S64Z, S32PZ; ORT and
  RT: S16, S32, S64, S32P, S32Z), on T2 and T5, the arm's logits on the TRUE graph are nearer the kernel's than its logits
  on each planted graph, the distance being the largest absolute difference of a logit over all steps and logits (printed
  with where it is). Planted graphs: (a) one unit's code sign flipped (block 0, side 0, unit 0); (b) one atom index off by
  one (block 0, side 0, unit 0, term 0, `idx + 1` modulo atoms); (c) for the batch graph the causal mask dropped, for the
  with-past graph position 0's cache entry dropped from every later step, and for KS (whose engine is not changed) `wpe`
  rows 0 and 1 swapped in the file; (d) on gated cores, the gates dropped (`s`, `s2` read as zero). The floor is measured
  in the same session: the TRUE graph run twice, and the batch graph against the with-past graph; a plant whose distance
  from the TRUE graph's logits is at or below the floor is VOID and replaced by the same plant at the next unit (up to 8
  times; a ninth VOID turns the gate red). G8 FAILS if, for any non-void plant, the planted graph is at least as near the
  kernel as the TRUE graph. The gate resolves a fault as small as its smallest non-void plant and prints that size. With
  each measured distance it prints the bound of the kernel's own EXP polynomial, relative `7.3e-9` a call, beside it.
  Plant P8: the arm's TRUE graph replaced by planted graph (d) on S32; G8 FAILS if it stays green. Nonzero in: every logit
  after the first MLP on a gated core (the gates' entries are drawn at `2^-5` and are nonzero but for draws of exactly 0,
  whose count is printed).
- **G9 cold start.** Each trial's context is new, `Network.setCacheDisabled` is on, every URL carries a unique query, and
  the server's log shows every file fetched once per trial; EXACT on the log. Plant P9: one arm loaded twice in one context
  with the cache on; G9 FAILS if that second load is not separated below the cold trials of the same arm by section 7's
  rule over 12 such loads (`M = 18` band). Nonzero in: the fetch and compile of that arm's files.
- **G10 timing.** Every timed pass's logits digest and step count equal the equality file (section 7); the band is taken;
  printed per cell: n, median, IQR, processor and load. Plant P10a (doubled work): one cell of rule 3 (K-S in Node, S32)
  run with each pass doubled (two passes, each with its own reset, timed as one); G10 FAILS unless that cell reads
  separated with `|ln(r / 2)|` at or below the band `L`. Plant P10b (small work): a pass with 8 more steps after a reset
  (264 steps against 256, 3.1 % more work); its separation or not is printed as the timing's resolution and decides
  nothing. Nonzero in: P10a doubles every step; P10b adds 8 steps.
- **G11 regime.** Each module's imports, memory pages (`gw.wasm` 126, `kernel.wasm` 1786) and the absence of
  `memory.grow` read from the bytes before and after every part; rustc 1.95.0, Node v22.23.5 and Chromium 158.0.8127.88
  read from the tools and printed; EXACT. Plant P11: a copy of `gw.wasm` with one import added; G11 FAILS if it is not
  refused. Nonzero in: the module's import section.

## 9. The second instrument, by a blind author

`PROCESS.md` rules 2 and 3. A separate session started outside the repository, given the sheet
`conformance/omega/GW_INFER1_SHEET.md` alone, logging what its harness loaded and every file it opened. From the sheet
it writes, in Node with no packages: (1) a generator of the 27 cores and 7 sequences; (2) an evaluator of the function
(B-JS) that reproduces f32 arithmetic by rounding after each operation, independent of RATCHET's source, from which
every other bit-class producer of the lane descends (R-N, R-W and H-R from `lib.rs`; K-S and K-J from the WAT text
written to it); (3) a comparer of logits files and the timing statistics computed from raw timing files. The sheet fixes
the box of quantities, the parameters and the output names and formats; it gives no value and no expected result; it does
not state any rule under test or name any engine being checked; it lists what its author must not open. Its gates are G3
(generator), G4 (comparer), G7 (evaluator), and the timing statistics computed by both on the same raw files (the band,
each ratio and each cell's separation equal, EXACT, in G10). Whether SPEC_GOLDWORM's text is enough for a bit-exact
evaluator is the gap reader's finding (it is, with seven small definitions); the sheet carries them as definitions.
The sheet names cores and sequences neutrally, so that no name points at a rule or an engine; the instrument holds the
map: `A16`, `A32`, `A64`, `A32P` are S16, S32, S64, S32P; `B_q_atoms` is GI_q_atoms; `H`, `C`, `Z` are HOT, COLD, ZEROS;
`A16U` to `A32PU` are S16Z to S32PZ; `K16` to `K64` are V6Q16 to V6Q64 and `K16U` to `K64U` their ungated twins; `S1` to
`S7` are T1 to T7.

## 10. Runs and cost

**Three sessions**, each changing something that should not matter: session 2 reverses the order of the arms (B A A B)
and of the equality producers; session 3 times T5 in place of T2 and takes its equality read on the cores the blind
author's generator wrote. Each session starts from fresh processes and a fresh browser. The equality read is
deterministic and is taken three times so that the three files can be compared byte for byte.

**Cost, estimated by arithmetic, nothing timed for it.** Equality: 27 cores x 7 sequences = 189 runs per producer, at
most 256 steps each; at the seen 3.3 ms a byte (`gw.wasm`, sibling session) a run is under 1.1 s on S64, so K-S, K-J and
R-W take about 3 min each in Node and about the same in the page, H-R and R-N about 1 min each, B-JS on its 20 gate runs
under 5 min: part E about 20 min. Timing, per cell: 3 warm-up passes of each of four instances and 36 timed passes of each
arm, about 84 passes. Rule 3: 8 cells at about 1.55 s a pass pair, about 65 s a cell, 9 min. Rule 4: 4 cells, about 44 s
each, 3 min. Rules 5 and 6: 16 cells at most 122 s each with the ORT and RT pass time taken at its assumed bound of 2 s
(not on the record; part C and D print it before reading, section 7), at most 33 min. Rule 7 with G9's plant: 3 cells of
72 trials at most 2.5 s each, 9 min. Plants P10a and P10b, 2 min. Timing per session at most about 56 min, in four parts,
none over an hour. Builds (the referee examples, RATCHET's crate native and wasm32, rten's wasm build, the page hosts)
and the gates' first runs: about 1 h. In all about 5 h; no single part over one hour. If any part's recomputed estimate
passes one hour, it returns to the research lead before its read.

## 11. What would be a surprise large enough to run again

Any bit of difference inside the bit class (EQ-NEW-DIFFERS or EQ-PAGE-DIFFERS): the run is made again in order on the
same bytes and the files compared, and a DIFFERS that repeats is reported cell by cell to the research lead before any
other line is read. HOT refusing at a step other than 131 on any producer, or on one producer and not another. COLD's
subnormal count at zero. SPEED-TRACE-KERNEL-FASTER, or rule 3 reading differently in Node and in Chromium. Any G8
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
   41.7 ms and 34.4 ms.
3. **The lane's records**: H-W 2.639 ms a byte and H-S 2.679 ms a byte (S32/T2, Node v20.20.2, the research lead's
   machine, `engine/kernel/gate_gw/STEP3_RECORD.md`); R-N 1.11 ms a byte and R-W 1.71 ms a byte
   (`engine/kernel/gate_gw/STEP2_RECORD.md`); GW3 16 of 16 pins equal on R-N, R-W, H-R, H-W, H-S; step-0 plant counts on
   S32/T1 (GWP3 250 of 256, GWP3b 248, GWP10 251, GWP12 253; GWP1 36,782 of 36,864 terms; GWP4 18,374 of 36,864); the
   overflow core refusing at step 65 on every producer; the joined kernel `ce5ead1d` landing run on an Apple M4,
   unreviewed.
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
   machine, native, never in a browser.
7. **Every "seen" list in the Read returns**, gathered by code and printed whole in the appendix below.

## 13. Taken as generated, for the strengthening pass

The research lead's rule of 2026-12-18: a record's statements are taken as true when they were written; that a cited
thing exists where named is checked; nothing is re-derived. Taken that way here, from the soundness table
(`study/forward/kernel.gw.infer1/SOUNDNESS.tsv`, 24 items checked by code, none unsound): the lane's step 1 to 3
records and logs (sound, measured on the lead's machine, not rerun before G2); GOLDWORM ruling 1 (sound); the joined
kernel's landing run (`ce5ead1d`, sound with a limit: unreviewed); the vendored trace engine (sound); the regenerated
pinned cores and texts (sound: 8 of 8 digests equal); KBENCH-1 and its runs (sound); TRACE-FRAME-1 (taken as generated: a
draft); `Read.lean`, `ReadAny.lean`, `Paid2.lean` (sound with a limit: they do not bind the kernel's bytes); `Object.lean`,
`Tier.lean`, `StraightLine.lean`, `ReadStack.lean` (taken as generated, background); RATCHET's trace engine at HEAD
(sound with a limit: the bound commit is absent from the shallow clone; the bytes at HEAD equal the bound digests);
RATCHET's ABG-1, CAL-1, CAL-Q1 records (sound with a limit); RATCHET's cal_result.json and parity file (taken as
generated); the v6 model file (sound); RATCHET's abg_export.py (taken as generated, never run; this stake reads only its
mapping lines 58 to 67); RATCHET's HOLD.md (taken as generated); `engine/NL_BRIDGE.md` (taken as generated); the gap
readers' bridge identity (read and checked in algebra by that reader) and spec sufficiency (read). The stake stands on
none of them for a bar.

## 14. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what in this stake stops it |
|---|---|---|---|
| M-LONE-READ-FOR-A-JOINT | read the set when only a set holds the quantity | treating equality or speed as a property of `gw.wasm` alone | every staked quantity is a set's: equality is held by {producer A, producer B, core, sequence, toolchain}; a time ratio by {kernel arm, other arm, host, runtime, machine, load}; the rules name the set in each cell (sections 6, 7). RelationalEndToEnd's no-gos (`frame_boundary_schedule_one_class`, `stationary_mixing_requires_distinct_reductions`, `rank_one_no_CP`, `heavyDoublet_comm_det`) concern one-body read schedules and CP; this plan searches no schedule space, so none refuses it |
| M-READER-LEFT-OUT | name the reader, kept or fresh, and what it drops | leaving the host, the comparer and the timer outside the account | the engines' state is kept across the steps of a sequence (the key/value cache) and made fresh by `reset` (G5 reads it: T4, T7); ORT and RT keep it through the with-past graph's inputs (section 3); KS keeps none across calls and rescores the window (rule 4 times it only on a window). The digest reader is fresh per file and does no arithmetic on a logit; the timer is fresh per pass while the JIT and page state it reads are kept across passes (the warm-up, section 7); rule 7's reader is a fresh context per trial and drops the JIT, the HTTP cache and the code cache (G9) |
| M-JOINT-NOT-MEASURED | measure what the readers hold together | pairwise closeness taken as a joint | inside the bit class equality is transitive on sha256-equal files, so five producers equal to one file are jointly equal (a proof); the read is taken three times with the order, the session and the generator changed (section 10) and the three files compared. In the tolerance class closeness is not transitive: the three distances K-S to ORT, K-S to RT and ORT to RT are read together on each core (section 3). The joint of equality, speed and size across arms is reported as a table; nobody measures it as one quantity, said in section 16 |
| M-DEVICE-CLASS | two runtimes of one function disagree as much as two machines | comparing KS, ORT or RT in bits | equality is staked only inside the bit class; the tolerance class enters only G8 (section 1) |
| M-PROVENANCE-OVERREACH | a digest names what it measured | naming a module by its role, not its bytes | G1: every byte run named by sha256 read back from the file opened; plant P1 |
| M-PLANT-OBS | a plant must fire on the carrier of record | plants on cores no rule reads | P2 on S32 (a pin rule reads), P5 on T7, P7 and G7 on the gate cores, P8 on S32, P10a on a rule 3 cell |
| M-PLANT-SECTOR | a plant must be nonzero in the sector it acts on | a code-sign plant on COLD or ZEROS where the unit's entries are zero or underflow; "gates dropped" on an ungated core | each plant's sector named and counted before its gate runs (section 8); plant (d) only on gated cores; G8 plants VOID at or below the floor are replaced |
| M-CONTROL-CANNOT-FAIL | a control needs an outcome that counts as failing | gates that cannot turn red | each gate's FAILS condition with its number (section 8) |
| M-FIRST-VIOLATION-ONLY | report every violation, not the first | EQ-NEW naming only the first differing cell | rule 1 and rule 2 print every differing cell with counts; every gate prints every red row |
| M-FLOOR-UNSTAKED | a distance needs its floor measured | G8 reading "nearer" with no floor | G8's floor measured in the same session (twice-run, batch against with-past); plants at or below it VOID |
| M-IDLE-CALIBRATED-TIMEOUT | take the noise in the regime of the read | a band from the neutral loop's jitter | the band is the same sessions' A-against-A nulls (section 7); loadavg recorded at each part's start and end; no plant ends on a timeout |
| M-PLACEMENT-LOTTERY | placement moves a head-to-head | arms on different processors or a minimum taken as a floor | both arms in one process or page, interleaved; `taskset`; the renderer's processor printed; medians, not minima; P10a must read near 2 |
| M-CACHE-KIND | name which cache a cold read clears | a "cold" trial that hits the HTTP or compiled-code cache | G9: fresh context, cache disabled, unique URLs, the server's fetch log, and plant P9 |
| M-PROBE-THE-RESOURCE | probe what the run needs | ORT's shared-memory import failing on a page that is not isolated | every page cross-origin isolated (section 7); `crossOriginIsolated` printed; G11 prints each module's memory |
| M-BIN-OVER-TOLERANCE | a timer tick coarser than the effect | timing at 0.1 ms on a page that is not isolated | isolated pages, measured tick printed; the unit is a whole pass (hundreds of ms), not a step |
| M-PINNED-AT-A-CLAMP | a setting clamped by the runtime | ORT clamping threads | realised threads, SIMD and pages printed beside each time (section 7) |
| M-BASELINE-STARVED | give the compared arm the history the method has | ORT or RT recomputing the prefix each byte against a cached kernel | the with-past graph keeps the history; KS timed only on a window (section 3, "The history each arm is given") |
| M-CHEAPER-THAN-ITS-PRICE | a time below the work's price is not a time | a pass that ran no steps | G10: each timed pass's digest and step count equal the equality file |
| M-VACUOUS-SUCCESS | zero checks under a green banner | a comparer that compared nothing | G4's empty pair must be red; every comparer prints its count of bytes compared |
| M-TRUNCATION-AS-ERRORBAR | self-consistency is not a distance to the answer | taking RATCHET's 1.6e-5 against NumPy as a tolerance | no tolerance is taken from any record; G8 is a nearness order against plants with a measured floor |
| M-LEGS-SHARE-A-FOOT | producers that share a source are not independent | five equal producers read as five witnesses | R-N, R-W and H-R descend from `lib.rs`; K-S and K-J from the WAT; only B-JS is written from the sheet, by a blind author (section 9) |
| M-NAMED-POINT-SHIFTED | a named point moves under a change of form | "ungated equals dense" read as bits | the identity holds in reals, and in floats only while every `xh` is finite; `F = Zc Ut` is a reassociation: KS stays in the tolerance class (section 3) |
| M-BAR-FROM-THE-READ | no bar read off what it grades | a speed bar from the seen 3.3 against 2.3 | no hand-set bar; the band is measured by rule; the seen numbers set nothing (section 12) |
| M-REGIME | a constant carries its regime | quoting a time without core, sequence, host, thread count and machine | every time printed with its cell, session, host, runtime, processor, load and tick (section 7) |
| M-NO-HEAD-TO-HEAD | compare at equal work | timing the kernel's steps against a recomputing engine | one unit of work per cell (a pass or a window), the same core and bytes for both arms |
| M-STALE-INSTRUMENT | results stand on committed files | citing scratch paths | the results document and every run output under `conformance/omega/` committed (section 18); no scratch path in any committed script |
| M-STALE-STANDING-VIEW | a plan view goes stale | reading SPEC_GOLDWORM's planned evidence line as a result | section 12 lists what is recorded; the lane's GOLDWORM_RESULTS.md is not in the tree and nothing here stands on it |
| M-VERDICT-DROPS-A-STAKE | every rule gets its answer | reporting only the rules that came out | the results give one answer to each of the seven rules, with every cell (section 18) |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument measures the thing named | timing a different function on one arm | G8 holds each tolerance-class arm to the kernel's function on every core it is timed on |
| M-SPINE-UNREAD | read the spine before staking | staking the read's algebra as a finding | section 2: the spine's read is cited, and nothing it proves is staked |
| M-SCREEN-SCOPE-UNSTATED | a search that found nothing states its scope | "no prior art" stated bare | section 15 states the search of `PRIOR_ART.md` exactly |
| M-REVIEW-AFTER-THE-MERGE | review before declaring | writing a comparison into a root document before the reads | nothing goes to a root document; an independent read of the result on a different model before any headline (section 18) |
| M-FORMAT-FLOOR | a printed precision is a floor | rounding a time or a distance in print | times kept in raw files at the timer's resolution; distances printed in hex beside decimal to 9 significant digits |
| M-EMPTY-SECTOR | a sector expected nonzero can be empty | COLD with no subnormal product | COLD's subnormal count printed before any gate reads it; a zero count is a surprise (section 11) and COLD is then reported as a core without subnormal products |
| M-SORTS-NOT-SEPARATES | a quantity must separate the readings it exists to tell apart | a band that the doubled work does not leave | P10a must read separated near 2; the prereview table below |
| M-JOINT-PASS-REGION | every region a branch | a speed answer no cell can reach | each answer's region is reached by a row of the prereview table |
| M-PARITY-PROTECT, M-LOOP-BLIND, M-HOMOG, M-COND-PROBE | contacts by wording only | (see section 2) | section 2's contact lines |

Considered and judged not to apply: M-VOLUME-SCALE and M-KINEMATIC-NONLOCAL (no grid); M-BARE-CHARGE (no charge);
M-GAUGE-LAUNDER (no gauge); M-RETRODICTION-AS-PREDICTION and M-SOLVED-THEN-PREDICTED (nothing about nature is
predicted); M-RESERVE-BREACHED (no text is read; the sealed byte ranges are listed in section 16, and no reserve block
is needed); M-KILL-DISSOLVED (no kill a portion could absorb); M-REFEREE-FIT-FORM (nothing is fitted).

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
84,000,000 to 89,999,999 (PATH-2, GEN-1 and ABG-1's texts, sealed) is read or downloaded; SPEED-KS times two engines on
one synthetic function and is listed for ABG-1's scorer as seen; a pin, a letter or a certificate for the lane; WebGPU and
the device tier; browsers other than this Chromium; machines other than this container; equality between the bit class
and the tolerance class; the joint of equality, speed and size as one quantity (reported as a table, measured by nobody
as one); that rten or ORT run as a user would configure them on another page (one thread, this build). Not stood on:
CIRISStudy holds no harvested record of lane GW (`SOUNDNESS.tsv`, "missing"); this stake cites the lane's own files.
Nothing is written in RATCHET.

## 17. Open for the research lead

- The reading of the lead's words above (adapter, sets of weights, options, the repository, the approach).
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

## 18. After the freeze, in this order

The instrument (Node `.mjs`, bash, static pages under `engine/kernel/gw_infer1/`; no Python in the repository; rten's
host as its own small Rust project outside the workspace); the cores' and sequences' digests committed alone; the gates
with their plants; the blind author's second instrument and its gates; the three sessions; one answer per rule in the
results document `conformance/omega/GW_INFER1_RESULTS.md`, with run outputs in `conformance/omega/gw_infer1_runs/`; an
independent read of the result on a different model before any headline; records in `study/forward/kernel.gw.infer1/`.
From the freeze to the score no session of this experiment reads RATCHET's branch `claude/wizardly-volta-t7aw8t` again,
nor any newer record of a comparison run.

## 19. The pre-review block

```prereview
[
 {"kind": "stake", "id": "EQ-NEW", "quantity": "logits whose bits differ, over every core, sequence, step, producer pair and session",
  "margin": 0.5, "margin_reason": "the quantity is an integer count; the bar sits on the cell edge between 0 and 1",
  "regions": [{"name": "ALL-EQUAL", "hi": 0.5}, {"name": "DIFFERS", "lo": 0.5}],
  "separates": [["the same operations in the same order", "one stored entry off by one bit"]],
  "table": [{"hypothesis": "the same operations in the same order", "label": "every producer computes the bound pass", "reads": 0, "expect": "ALL-EQUAL"},
            {"hypothesis": "one stored entry off by one bit", "label": "bit 30 of one wte entry flipped in one producer's copy (P2)", "reads": [256, 65536], "expect": "DIFFERS"}]},
 {"kind": "plant", "id": "P2", "stake": "EQ-NEW", "lands": 256, "must": "DIFFERS"},
 {"kind": "stake", "id": "EQ-PAGE", "quantity": "page digests differing from Node's for the same module, core and sequence",
  "margin": 0.5, "margin_reason": "an integer count; the bar sits on the cell edge between 0 and 1",
  "regions": [{"name": "ALL-EQUAL", "hi": 0.5}, {"name": "DIFFERS", "lo": 0.5}],
  "separates": [["the same bytes carried whole", "one byte changed in transit"]],
  "table": [{"hypothesis": "the same bytes carried whole", "label": "page and Node run the same module on the same core", "reads": 0, "expect": "ALL-EQUAL"},
            {"hypothesis": "one byte changed in transit", "label": "P6", "reads": 1, "expect": "DIFFERS"}]},
 {"kind": "plant", "id": "P6", "stake": "EQ-PAGE", "lands": 1, "must": "DIFFERS"},
 {"kind": "stake", "id": "SPEED-CELL", "quantity": "sessions (of 3) in which a cell's |ln r| exceeds the band L with the sign of the others",
  "margin": 0.5, "margin_reason": "an integer count of sessions; the bar sits between 2 and 3",
  "regions": [{"name": "NOT-SEPARATED", "hi": 2.5}, {"name": "SEPARATED", "lo": 2.5}],
  "separates": [["the same module twice", "doubled work"]],
  "table": [{"hypothesis": "the same module twice", "label": "a null pair: its own ratio is inside the band by construction", "reads": 0, "expect": "NOT-SEPARATED"},
            {"hypothesis": "doubled work", "label": "P10a: every pass doubled", "reads": 3, "expect": "SEPARATED"}]},
 {"kind": "plant", "id": "P10a", "stake": "SPEED-CELL", "lands": 3, "must": "SEPARATED"},
 {"kind": "plant", "id": "P10-null", "stake": "SPEED-CELL", "lands": 0, "must": "NOT-SEPARATED"},
 {"kind": "branches",
  "outcomes": {"gates": ["green", "red"], "EQ-NEW": ["ALL-EQUAL", "DIFFERS"]},
  "first_match": true,
  "branches": [{"id": "EQ-NEW-NOT-READ", "when": {"gates": ["red"]}},
               {"id": "EQ-NEW-DIFFERS", "when": {"EQ-NEW": ["DIFFERS"]}},
               {"id": "EQ-NEW-ALL-EQUAL", "when": {"EQ-NEW": ["ALL-EQUAL"]}}]},
 {"kind": "branches",
  "outcomes": {"gates": ["green", "red"], "EQ-PAGE": ["ALL-EQUAL", "DIFFERS"]},
  "first_match": true,
  "branches": [{"id": "EQ-PAGE-NOT-READ", "when": {"gates": ["red"]}},
               {"id": "EQ-PAGE-DIFFERS", "when": {"EQ-PAGE": ["DIFFERS"]}},
               {"id": "EQ-PAGE-ALL-EQUAL", "when": {"EQ-PAGE": ["ALL-EQUAL"]}}]},
 {"kind": "branches",
  "outcomes": {"gates": ["green", "red"], "cells_read": ["none", "some"], "slower": ["all", "some", "none"], "faster": ["all", "some", "none"]},
  "first_match": true,
  "branches": [{"id": "SPEED-NOT-READ", "when": {"gates": ["red"]}},
               {"id": "SPEED-NOT-READ-NO-CELL", "when": {"cells_read": ["none"]}},
               {"id": "SPEED-KERNEL-SLOWER", "when": {"slower": ["all"]}},
               {"id": "SPEED-KERNEL-FASTER", "when": {"faster": ["all"]}},
               {"id": "SPEED-NOT-SEPARATED", "when": {"slower": ["none"], "faster": ["none"]}},
               {"id": "SPEED-MIXED", "when": {}}]},
 {"kind": "branches",
  "outcomes": {"gates": ["green", "red"], "arms_read": ["none", "some"], "some_arm_below_kernel": ["yes", "no"], "kernel_below_every_arm": ["yes", "no"]},
  "first_match": true,
  "branches": [{"id": "COLD-NOT-READ", "when": {"gates": ["red"]}},
               {"id": "COLD-NOT-READ-NO-ARM", "when": {"arms_read": ["none"]}},
               {"id": "COLD-KERNEL-NOT-LEAST", "when": {"some_arm_below_kernel": ["yes"]}},
               {"id": "COLD-KERNEL-LEAST", "when": {"kernel_below_every_arm": ["yes"]}},
               {"id": "COLD-NOT-SEPARATED", "when": {}}]},
 {"kind": "new_files", "paths": ["conformance/omega/GW_INFER1_RESULTS.md", "engine/kernel/gw_infer1/run.sh"]}
]
```

## 20. Reviews and mends

None yet. Three adversarial reviews of this draft, a mend that maps every hole to its fix, and an independent read of the
mend on a different model come next (`PROCESS.md` section 4). Earlier drafts stay on file unchanged.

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

