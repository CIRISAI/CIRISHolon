# Brief: the reasoning tier on the kernel's GoldWorm lane

Build mode (`BUILD_MODE.md`; the research lead's word of 2026-12-23 for this work: "the next step is converting to
build mode with the new tooling building on the fluid tier approach - the theory is that reasoning is a tier just
like fluid, we dont need bio for it, LLMs use it directly, and we just need to find the carrier like we did for
water"). This file is the capability's basis, its build and its tests. It is edited in place as the build learns.
Nothing of it is built when it is first written. It takes over from the stake KEY-BEAT-1 (branch `forward/key-beat1`
at `4ebff4119`, draft 5, never frozen): that text stays on its branch as the record of five rounds of review, and
what it fixed is carried here as the reader's contract and part 6's bars.

## 1. What it does

A tier is a closed view of the tier below that its consumer carries (`TIERS.md` section 0; `Tier` in
`lean/CIRISHolon/Tier.lean`: a view, the fine step, the coarse update and the commuting square). For water the tier
below is the molecules, the view is the staggered chart (density in the cells, momentum on the faces), the coarse
update is the law between elements, and the consumer is the momentum law. Here:

| part of the tier | for water's fluid element | for reasoning, on GoldWorm v6 |
|---|---|---|
| the tier below | rigid molecules in the kernel | the model's state stream in the kernel: 192 numbers at each of 13 stages (the embedding and 12 writes) at each of 256 positions |
| the fine step | 2.5 fs of the molecules | one byte: the forward at position `t + 1` |
| the view (the carrier) | the staggered chart | a linear chart of the state at a named stage: `k` directions of the 192 |
| the coarse update | the law between elements | the chart's own rate: the map that carries the chart at position `t` to the chart at `t + 1`. Plato's Key, `z' = mu' + s R (z - mu)`, is that map fitted on the whole state |
| the consumer | the momentum law at 50 fs | the model's own next byte: bits a character on held-out text |
| carried | a price at the removability gate | a realised cost: the chart taken out of the model's stream at its stage, the forward run on, the bits a character read |

No tier of biology stands between: the tier below is arithmetic the kernel already runs.

- **The capability.** The kernel runs the reasoning tier's own process on the walk's beat: a chart in three equal
  groups, stepped by five maps a frame, the groups turned one place at each frame's close, three frames a beat,
  fifteen steps; with a read-out to the next byte. It is a fragment of the module the water cube runs on,
  `kernel_s5t.wasm`'s fragments with one more. The research lead's word of 2026-12-23: "always maximally with the
  latest holon WAT kernel compiled to WASM etc... - the one the water cube runs on, that is the whole justification
  - it is 15 steps, 5x3, each turns a third". It is the fluid element's place in this tower: a coarse law
  that runs with no model under it, and takes the model's state through the chart only at a frame. The model itself
  is the reference, as the molecules were: it runs in Rust, off the kernel, and is accepted on its score, not on its
  bits. The research lead's word of 2026-12-23: "not to the bit, existing LLMs are bad at what they do,
  theoretically a kernel driven process would be good at it, so deltas are expected".
- **The demo.** A page takes typed text. The kernel's process predicts each next byte from its chart; beside it
  stand the model's own prediction and the difference in bits, with the process run alone and framed.
- **Exports** (part 4.2): `r_law`, `r_reset`, `r_step`, `r_set`, `r_logits`, `r_digest`, `r_why`.

Not in this capability: the model's forward in the kernel; Qwen 0.6 (a brief of its own, after
this one's part 6 is read); the eleven kinds; any claim about a network other than GoldWorm v6 and the arms this brief trains. Speed is in it from
part 6.3 on, the research lead's word of 2026-12-24: what a phone pays for each bit.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| The kernel runs GoldWorm's traced forward bit for bit with RATCHET's engine. The certificate is of equality, not quality | GW1 EXACT on five hosts, 61 rows each; GW4 EXACT, 0 imports | `engine/kernel/SPEC_GOLDWORM.md`, `GOLDWORM_LANE_LOG.md` |
| GoldWorm v6's dense weights and their quality target | 53 tensors, 11,231,288 bytes; 1.007349040 bits a character, bar 1e-3 | RATCHET's model card and `PREREG_CAL1.md` |
| What a tier is, and that a tier over a tier is a tier when `hi.step = lo.rate` | `Closed`, `Carried`, `stack` | `lean/CIRISHolon/Object.lean`, `Tier.lean`; `TIERS.md` section 0 |
| The procedure that found water's carrier: search for closed views, select by the consumer, price what is dropped, compose | the fluid element's defect `0.180 ± 0.058` against the cell chart's `0.31`; window `(0.0033, 0.039)` | `TIERS.md` section 1; `conformance/replace1/REPLACE1_RESULTS.md`, `OBJECTIVE1_RESULTS.md` |
| On a language model a price and a realised cost part in both directions, so carried is read by removal | rank correlation 0.14 to 0.61 by layer | `LESSONS.md` rule 18 |
| The widest plane of v6's state at stages 2 to 10 is a ring that follows position; at stages 11 to 13 the state gathers by place in the word | rank match 1.00 at stages 2 to 4, 0.9 or more to stage 8; 11 to 58 effective directions of 192 | `conformance/reasoning/FOLD_THEORY.md` (one model, eight stories, looked at, not predicted) |
| A removal that collapses the stream to its mean is a weak plant | +2.99 nats against +3.02 for keeping 8 directions, at attn2 | RATCHET `kindscope.fold1` (Study's store, `fields/models/ratchet`) |
| Reasoning chains carry a sector that is not a conservation law, narrowly; a counter is the cheapest closed view | window inside `β ∈ [0.005, 0.02]`; counter 1.000 on parent links | `TIERS.md` section 3; `REASON_SEARCH0_RESULTS.md` |
| The walk's beat is fifteen sub-steps: three frames of five, the axes turned one place a frame | `step2_three_frames_one_beat` | `lean/CIRISHolon/StraightLine.lean` |
| The reads of a key's spectrum, their nulls, floors and plants, mended against 151 holes over four mends; the sheet a blind second author works from | cost 9.35e13 multiply-adds against a cap of 1.0e14 | `forward/key-beat1`: `conformance/omega/KEY_BEAT1_STAKE.md`, `KEY_BEAT1_SHEET.md` |
| A referee by bits, pins, a gate that forms its invariants again, and a planted fault for every test | 105 of 105 faults caught over five tiers | `BUILD_MODE.md` sections 4 and 6 |

**The literature on thirds** (searched 2026-12-23; each is credited in `PRIOR_ART.md` in the shipping batch):

| work | what it found | what this build takes from it |
|---|---|---|
| Abu Ayyash, "Three-Phase Transformer", arXiv 2604.14430 (April 2026), read whole | the stream split in three equal groups, each turned between attention and the feed-forward by a learned angle plus `i · 2π/3`. At 123M parameters and 12 blocks on WikiText-103, seed 42: perplexity 16.06 against a matched baseline's 17.31, bits a byte 1.0855 against 1.1148, with 1,536 more parameters. Over three seeds three groups read 16.1723 ± 0.0954 and one group 16.0945 ± 0.0800: the count of groups is inside the seeds' spread, and at 5.5M one group wins by 0.27 | part 2.1 reads it on the walk |
| Cheng, Liu, Yau and Ré, "Plato's Key" (November 2026) | one rotation and one scale carry one model's state to another's, on 12 models, median transfer 41% against 55% for the model's own state; a chain of two keys keeps 99% of the direct one | the key as the rate between two views; here between one position and the next |
| Chughtai, Chan and Nanda, "A Toy Model of Universality" (2023); Wu, Jaburi and Drori (2025) | a network trained on a group's composition holds the group's own representations as matrices and multiplies them; a cyclic group's are its Fourier modes | a network holds a cyclic turn as a rotation when the task has one. The group of three is their case at order 3 |
| Kantamneni and Tegmark, "Language Models Use Trigonometry to Do Addition" (2025) | numbers stand on a helix and are added by turning it, as on a clock | a clock in a trained language model, read out by turning: the ring of `FOLD_THEORY.md` is this kind |
| Fernando and Guitchounts, "Transformer Dynamics" (2025) | the stream as a dynamical system over depth; single units trace periodic orbits | periods over depth are looked for and found at the unit's scale |

No work found reads a period of 3, 5 or 15 over position or depth in a trained language model, and none ties a
third of a turn to a count of five steps. That reading is this build's own, at M4.

### 2.1 The Three-Phase Transformer, read on the walk

The research lead's word of 2026-12-23: "read the paper and apply holon analogically". The paper's author arrived at
three groups from three-phase power. The straight line's step 3 says the same of charge: "three phases, as in a
three-phase power line", and "a set with one of each colour is a balanced load". The two meet as follows.

| the paper, in its words and numbers | the walk | what the build does with it |
|---|---|---|
| three stripes of the stream, read as components 120° apart | three frames of the beat, the axes turned one place a frame | the chart's three groups (choice 1) |
| the turn is inside each stripe: its channel pairs rotate by `θ + i · 2π/3`. The stripes never change places | the turn is among the groups: group 0's numbers go to group 1. That turn is a rotation by exactly `2π/3` about the direction in which the three groups are equal | the build's turn is the walk's: a copy of bits, with no angle to learn. The paper's turn is an arm of F2, as its control |
| the "DC" direction, in which the three stripes carry one value, is left empty by the partition and "protected from interference"; the author writes absolute position into it, `1 / (p + 1)`, and it reads back to six decimal places in every run | the direction in which the three groups are equal is the turn's own axis: the cube's body diagonal, the way a frame travels, corner to corner. The turn does not move it. What rides it is the count of frames | the chart splits by the turn into the common part (`g` numbers, unmoved) and the phase plane (`2 g` numbers, turned a third). The position clock of `FOLD_THEORY.md` is the named candidate for the common part, at M5 |
| "the weight-sharing lever that would make N×-effective-dim work is not present in the current architecture": its count of groups only ties angles together, so more groups is fewer free angles and a worse fit at 5.5M | the beat is that lever: the same five steps in every frame, met by the groups in a new order each time | F2 shares the five writes across the three frames. The paper's result on its own count is the bar's warning: without sharing, three is not picked |
| the rotation is "part of the trunk": written over the stream, not added to it. Added, it costs 0.06 perplexity and the optimiser lets the angle fall toward zero | a frame is a travel and then a read; the turn is a step of the walk, not a correction to it | the turn in the kernel's step and in F2 replaces the chart; nothing is added |
| attention and the feed-forward "scramble" the stripes every block; four small operations pull them back; "an equilibrium, not a module". Unforced, the three stripes' means settle within 1% in the first 1,000 steps | a travel mixes and a read restores; a closed triple of nonzero total turn holds thirds (DISC-04) | the five maps of a frame are free across the groups; only the turn and the per-group scale respect them |
| "phases differ in direction, not in magnitude": the three stripes' radii agree within 0.001 at every stage | on the beat the three directions are alike: the price is the same on the three to seven figures | a test of F2's weights: the three groups' radii, after each frame |
| the angle a block starts from is `(ℓ + 1) π / (2 L)`: `π/24` at the first of 12 blocks, a quarter turn at the last. Trained, the first wants 36% more, the last 10% less, block 2 does not move, and blocks 1 to 6 stay where they started, on every seed and at both counts of groups | a quarter turn is one bit, a frame's read is a third of it, and the two interior strata spend `6 × π/24 = π/4` (`ReadStack.lean`, `RelationalEndToEnd.lean`) | the same two numbers stand in both, and nothing on the record derives one from the other. F2 reads it: the paper's ramp against the walk's even schedule, a third of the quarter turn a frame |
| the 5.5M model is 192 wide in three stripes of 64, 4 blocks, on TinyStories by words | GoldWorm v6 is 192 wide, 6 blocks, on TinyStories by bytes | F2's three groups of 64 are the paper's small model's, so its arm is built at the paper's own shape |

The paper leaves one thing unbuilt and one unanswered, and the walk gives both. Unbuilt: sharing weights across the
groups. Unanswered: why three. Its answer is that three is the least count with a balanced sum and no opposed
pair; the walk's is that a frame takes three directions in order, so a beat has three frames.

**What is not on the record.** Which chart is the carrier; whether any chart of v6 is both closed and carried with a
window; whether the carried chart's rate has the beat's period. Each is a first measurement in part 6, with its bar
written here before any run on v6's weights. No number of v6's states has been read by this work.

## 3. Choices made here

1. **The process is the beat's.** The chart is three groups of `g` numbers, `k = 3g`, `g ≤ 11`. A frame is five
   affine maps `S_0 .. S_4`, the same five in every frame. At a frame's close the groups turn one place:
   group 0's numbers go to group 1, 1's to 2, 2's to 0. Three frames are a beat, and three turns are the
   identity. So the law at step `s = 5 f + i` is `Π^f S_i Π^-f`, `Π` the turn: five maps, not fifteen. That is
   the walk's own form (`step2_three_frames_one_beat`), and it is what "mirrors the kernel" means here.
2. **The model is the reference and is not equalled.** GoldWorm v6 dense runs in Rust in f32 and is accepted when
   its score on CAL-1's protocol is within 1e-3 of the record's. Its bits are not pinned to RATCHET's engine, and
   it has no hand-written kernel fragment.
3. **The kernel equals its own referee by bits** (`BUILD_MODE.md` rule 1). That is the process against its Rust
   twin, and it is the only equality by bits in this build.
4. **The fine step is one byte and the chart is read at a stage.** A chart is tried at each of the 13 stages.
5. **How bytes meet the beat is read, with three named answers**: a byte a sub-step (the beat is 15 bytes, the
   question KEY-BEAT-1 asked); a byte a frame (the beat is 3 bytes); a byte a beat (15 sub-steps between bytes).
   The kernel runs all three by one number, `n`, the sub-steps a byte: 1, 5 or 15. The controls run in the same
   fragment by its mode: free maps with no turn at periods 1, 5 and 15, and one group (`N = 1`).
5a. **The module is the water cube's.** `kernel_rsn.wasm` is the five code fragments of `kernel_s5t.wasm`, unchanged, with
   `src_rsn/00_memory.wat` (the clock's memory fragment and 7 pages more, 578 in all, `$RSN` at `0x23B0000`) and
   `src_rsn/9f_reason5.wat`, built by `build_rsn.sh` as `build_s5t.sh` builds the
   clock's. The beat's price fragment `c0_beat2.wat` is in `kernel.wasm` and is not one of the six fragments
   `build_s5t.sh` assembles, so the reasoning fragment carries the beat's schedule in its own text.
6. **The byte enters the chart through a table of 256 rows**, fitted, and the read-out is fitted by least squares
   onto the model's own log-probabilities. Both fits have closed forms, so two authors give the same tables.
7. **Removal puts the chart's mean at that position**, taken over the fit's windows, in the reference's forward,
   and leaves the other `192 - k` directions as they are. Its control is a random chart of the same `k` and the
   same share of variance.
8. **The candidates are named before the run**: the two widest planes at each stage (the ring); the place-in-word
   directions at stages 11 to 13; the leading `k` directions of the fitted key's turn; and the leading `k` of the
   state's spread, for `k` in 2, 4, 8, 16, 32. Draft 5's control model DS (v6's shape, every weight drawn) is read
   through the same lines.
9. **KEY-BEAT-1 is not frozen and not run as a stake.** Its question is line M4 of part 6 with draft 5's bars.
10. **The fits and reads are in f64 in Node, from a sheet**, written twice by authors who do not speak, and gated
    on equal bits (draft 5's G15).
11. **The register's statement is `reasoning.goldworm`**, with the kernel's lanes under it and no stake.

## 4. Build, precisely

### 4.1 The reference: the model, off the kernel

`engine/crates/holon-kernel-ref/src/goldworm_dense.rs`. GoldWorm v6: 6 blocks, width 192, 4 heads, context 256, tied
output; `model.safetensors`, 11,231,288 bytes, a 4,656-byte header and 53 F32 tensors, by the digest RATCHET records.
The forward is RATCHET's definition in f32 on the vendored primitives (`engine/vendor/trace_engine/src/lib.rs`:
`sum_dot`, `ln`, `exp_`, `tanh_`, `gelu`). Its order of operations is the author's to choose. It is accepted by one
number: on CAL-1's protocol (positions `17,764,705 + 13 n`, 129,429 of them, of TinyStories-valid) its mean of
`-log2 p(true byte)` is within 1e-3 of 1.007349040.

It does three things for the build. It writes the state at each of the 13 stages for each window as f32, one file a
stage (805,306,368 bytes at 4,096 windows). It runs with a chart removed at a stage (choice 7), on the read's windows, and prints the bits and the rise for each chart: the reader takes those lines, not files of log-probabilities. It writes its
log-probabilities for each position. The windows are draft 5's: `s_j = 17,764,697 + 410 j`, 4,096 of them, 256
bytes each; the first 2,048 are the fit's and the rest are the read's.

### 4.2 The kernel: the process

`engine/kernel/src_rsn/9f_reason5.wat`, built by `build_rsn.sh` into `kernel_rsn.wasm` with the water cube's five
code fragments unchanged; its regions stand above the clock's last region in `src_rsn/00_memory.wat`, from `$RSN`.
`kernel_s5t.wasm`, `kernel.wasm`, `gw.wasm` and every earlier pin stay byte for byte, and `gate5t.mjs --no-cost`
reads green on the new module. All arithmetic is f64, one operation
at a time, no fused multiply-add, every sum in the order written.

**R1. Memory**, from `$RSN`, little-endian, 8 bytes a number unless said:

| offset | words | what |
|---|---|---|
| 0 | 4 × i32 | `law` (0 or 1), `k`, `P`, `why` |
| 24 | 4 × i32 | `mode` (0 the beat, 1 free maps), `g`, `n` (sub-steps a byte), `s` (the sub-step: 0 to 14 in mode 0, 0 to `P - 1` in mode 1) |
| 16 | i64 | `t`, the count of bytes taken |
| 64 | 32 | `c`, the chart |
| 320 | 32 | `c0`, the chart at reset |
| 576 | 32 × 32 | `b[j][i]`, the offset for residue `j` |
| 8,768 | 256 × 32 | `E[v][i]`, the row byte `v` adds |
| 74,304 | 32 × 32 × 32 | `A[j][i][m]`, the rate for residue `j` |
| 336,448 | 256 × 32 | `W[v][m]`, the read-out |
| 401,984 | 256 | `w0[v]` |
| 404,032 | 256 | `lg[v]`, the logits last read |

404,032 + 2,048 = 406,080 bytes, and 2,560 of scratch after them (a step's `x`, the chart saved for a refusal, the
logits' sums), to 408,640: 7 pages. The host writes `c0`, `b`, `E`, `A`, `W` and `w0`, then calls `r_law`.

**R2. `r_law(mode i32, k i32, P i32, n i32) → i32`.** Refused, by the first that applies: with code 8 unless `mode` is 0 or 1; with code 2 unless `1 ≤ k ≤ 32`,
`1 ≤ P ≤ 32` and `n` is 1, 5 or 15, and in mode 0 also unless `P = 5` and `k = 3 g` for a whole `g`; with code 4 if any
number in the rows and columns that `k` and `P` use is not finite. Otherwise the four and `g` are stored, `law ← 1`,
`c ← c0`, `t ← 0`, `s ← 0`, and 1. A refusal returns 0, stores its code in `why`, adds one to `refusals` and changes nothing else.

**R3. `r_reset() → i32`.** Code 1 unless `law = 1`. `c ← c0`, `t ← 0`, `s ← 0`, returns 1.

**R4. `r_step(v i32) → i64`.** Code 1 unless `law = 1`; code 3 unless `0 ≤ v ≤ 255`; code 5 if `t = 2^62`. The step is `n`
sub-steps, and the byte's row `E[v]` is added in the first only. One sub-step, in mode 1 with `j = s mod P`, in
mode 0 with `j = s mod 5`: for `i = 0 .. k - 1` in order: `acc = b[j][i]`; in the first sub-step
`acc = acc + E[v][i]`; then for `m = 0 .. k - 1` in order `acc = acc + A[j][i][m] · c[m]`; `x[i] = acc`; then
`c ← x`. In mode 0, when `j = 4`, the groups turn: `c[g + i] ← x[i]`, `c[2 g + i] ← x[g + i]`, `c[i] ← x[2 g + i]`
for `i = 0 .. g - 1`, a copy of bits. Then `s ← (s + 1) mod 15` in mode 0 and `mod P` in mode 1. After the `n` sub-steps `t ← t + 1`. The chart
so stands in the frame's own order of groups: seen in a fixed order, sub-step `5 f + i` is `Π^f S_i Π^-f`, `Π`
the inverse of the copy's turn, and after a beat the two orders are one. `E`, `W`, `r_set` and `r_logits` are in
the frame's order; the reader turns what it hands over by `s div 5` places.
Returns `t`; a refusal returns `-1`.
If any `x[i]` is not finite the step is refused with code 6 and `c`, `s` and `t` stand as they were before the call.

**R5. `r_set(i i32, x f64) → i32`.** Code 1 unless `law = 1`; code 7 unless `0 ≤ i < k` and `x` is finite. `c[i] ← x`.
This is the frame's hand-over: the host puts the model's state through the chart and sets each coordinate.

**R6. `r_logits() → i32`.** Code 1 unless `law = 1`. For `v = 0 .. 255`: `acc = w0[v]`, then for `m = 0 .. k - 1` in
order `acc = acc + W[v][m] · c[m]`; `x[v] = acc`. If any is not finite the call is refused with code 9 and `lg` stands; otherwise `lg ← x` and 256. The bits of a byte are the reader's:
`-log2` of the softmax of `lg` at that byte, in the sheet's order.

**R7. `r_digest() → i64`**: FNV-1a 64 over the 8 bytes of `t`, the 4 of `s` and the 8 of each of `c[0 .. k - 1]`, in that order. A refusal adds one to `refusals` (i32 at offset 40), and `why` keeps the last refusal's code, 0 with none. **`r_why() → i32`**: the last code.

**The referee** is the same seven calls in Rust on structures of its own
(`engine/crates/holon-kernel-ref/src/reason.rs`, `tests/kernel_rsn_ref.rs`), and the pins are its digest and its
logits after every call of every script (`engine/kernel/pinsrsn.json`, `PINSRSN_SHAPE.md`, `pinsrsn.sha256`).

### 4.3 The fit, in the reader

`engine/kernel/reason/fit.mjs`, and the blind author's from the sheet. On the fit's windows, for a chart `Q` (`k`
orthonormal rows) at a stage, `c_t = Q (x_t - mean)`:

1. **The rate.** In mode 1, for each residue `j` the rows `[A_j, b_j]` and a byte table `E` (one a frame for the
   free laws at periods 3 and 15) are the least-squares solution of `c_(t+1) = b_j + E[v_(t+1)] + A_j c_t` over
   every pair in the fit. In mode 0 the turn is found first, from the frames' fitted byte tables, which turn
   exactly (the sheet's 5.4), and brought to the kernel's copy of three groups (5.5). At `n = 1` the pairs of
   frame `f` are turned back `f` places, so the same five maps are fitted on all three frames' pairs: one linear
   problem, a third of mode 1's unknowns at period 15. At `n = 5` a byte is a frame and its data see only the
   frame's product, so the law is one map turned, period 3, fitted the same way; the kernel's tables hold it as
   `S_0` with `S_1 .. S_4` the identity. At `n = 15` a byte is a beat, the law is one map, and nothing is fitted:
   the kernel's own tests keep `n = 15`. The first sheet's alternating fit diverged on the planted set (two
   authors' readers, 2026-12-24) and is gone. Each solve is by the normal equations with a Cholesky
   factor, the sums in the sheet's order. `E`'s rows sum to zero over the 256 bytes, which fixes `b`. A factor
   whose pivot is not positive refuses the fit, with its cause.
2. **The read-out.** `W` and `w0` are the least-squares solution of `logp_t[v] = w0[v] + W[v] · c_t` over the fit,
   `logp` the reference's log-probabilities.
3. **The defect.** On the read's windows, `D = sum |c_(t+1) - rate(c_t, v_(t+1))|² / sum |c_(t+1) - mean|²`.
4. **`c0`** is the mean chart at position 0.

The key's reads are the sheet's as it stands on `forward/key-beat1`.

| piece | file |
|---|---|
| reference | `holon-kernel-ref/src/goldworm_dense.rs`, `examples/gwd_states.rs` |
| referee and pins | `holon-kernel-ref/src/reason.rs`, `tests/kernel_rsn_ref.rs`, `examples/pinrsn.rs`, `engine/kernel/pinsrsn.json` |
| kernel | `engine/kernel/src_rsn/00_memory.wat`, `src_rsn/9f_reason5.wat`, `build_rsn.sh`, `kernel_rsn.wasm` |
| gate and planted faults | `engine/kernel/gatersn.mjs`, `plantsrsn.mjs` |
| reader | `engine/kernel/reason/fit.mjs`, `tab.mjs`, `haar.mjs`, and the blind author's three |

## 5. Done when

| test | green when |
|---|---|
| T0 files | every input equals its listed digest; the Node binary is the one named (v22.23.5 by sha256) |
| T1 bits | the kernel equals the referee, digest and logits, after every call of every script; every earlier lane's pins and modules are byte-unchanged |
| T2 the reference | the model in Rust reads CAL-1's score within 1e-3 of 1.007349040; with a chart of 0 directions removed its log-probabilities do not change by a bit; a removal at a stage leaves every earlier stage's state |
| T3 the counter | with `k = 1`, `P = 1`, `A = 1`, `E = 0`, `b = 1`, `c0 = 0` the chart reads `t` after every one of 4,096 steps, formed again by the gate in whole numbers |
| T4 the beat | in mode 0, 15 sub-steps equal the gate's own product `Π^f S_i Π^-f` in order, formed in whole numbers on maps of whole entries; three turns return every group; on maps of whole entries mode 0, turned back by the reader, equals mode 1 at `P = 15` given the fifteen turned maps; a chart set at sub-step 5 steps on by the bits it steps by from sub-step 0, the frame's order being the kernel's own |
| T4a nothing moved | the water cube's six fragments and `kernel_s5t.wasm` are the committed bytes; `gate5t.mjs --no-cost` on `kernel_rsn.wasm` reads C1 to C6 green, and C7 red on the page count alone (578 for its 571), which the gate reads again with the module's own count |
| T5 refusals | each code, 1 to 9, is returned on a call the gate makes (codes 4 and 5 on tables and a count it writes itself) and changes no byte of `c`, `c0`, `s` and `t` |
| T6 the fit recovers a planted process | on a stream made by a known chart, turn, rate and read-out with noise, and with a hidden part no state predicts, five parts: the fitted tables are within the bound derived from the noise and the count of pairs; the planted chart reads closed, under the floor derived for a random chart; the kernel run on the fitted tables predicts the bytes at the planted process's own bits; the found turn is within its derived bound of the planted one; the beat is named |
| T7 the two authors | their fits, defects and key reads are equal by bits on every synthetic set (draft 5's G15) |
| T8 the reader refuses | on a stream with no closed chart M1 names none and M4a names no law, each by a derived bar; the key's nulls list at most one period over twelve generated null tables, and 15 alone on the cosine tables |
| T9 cost | the whole program's multiply-adds are under 1.0e14, counted by the parts themselves; one sub-step at `k = 32` is 1,024 multiply-adds |

Planted faults: one for each test. Among them: a step that reads `A[j]` for `j = (s + 1) mod 5`; a turn the other way; a turn at `j = 3`; a beat of 14; a sum taken from
`m = k - 1` down; `E` added after the products; a refusal that still advances `t`; a fit on the read's windows; a
removal that writes zero and not the mean; and draft 5's plants for the key's reads. A fault is caught when any
test is red.

## 6. First measurements

Each number is read once, on the read's windows, after part 5 is green. V6D is the model; DS is its control.

| line | what is read | the bar, written now | if the bar is missed |
|---|---|---|---|
| M1 closed | the defect `D` of each named chart at each stage under each of five laws (free maps at periods 1, 3, 5 and 15 with a byte table a frame, and the beat), the law stated with every `D` | a chart is closed when, under its best law, its `D` is under the least `D` of 200 random charts of its `k` at its stage under that law and under `1 − xi`, the sheet's noise bar, on V6D, and the same chart's on DS is not | no named chart is closed: the carrier is not linear at `k ≤ 32` in this model; the build stops at the reader and the finding goes to the research lead |
| M1a the text | the side view, the research lead's word of 2026-12-23 ("add that line beside M1"): the carrier is the written byte and the stream between bytes is the travel. For each chart M1 reads, its next value is predicted three ways on the read's windows, each by least squares fitted on the fit's windows: from the chart and the next byte (M1's rate); from the last `h` bytes alone, one table of 256 rows a place, `h` in 1, 2, 4, 8, 16; and from both | the chart carries what the text does not when, at `h = 16`, the defect from both is under the defect from the bytes alone by more than the spread of that difference over 200 random charts of its `k` at its stage. Otherwise the carrier of this model at this chart is the read: the byte | the read is the carrier: the kernel's process is built on the bytes, `E` over `h` places with `A = 0`; the turn and the fifteen are read over depth, the 13 stages at one position, by M4's reads there; and F2's arm (a) takes a read at each frame's close |
| M2 carried | the rise in the model's bits a character when the chart is removed at its stage | a chart is carried when its rise is over the largest rise of 200 random charts of its `k` and its share of variance | closed and not carried: an organised sector, recorded as one (`TIERS.md`, "Not tiers") |
| M3 window | the range of the budget over which the set of closed and carried charts does not change | a tier when the window's edges differ by a factor of 3 or more (water's is a decade) | narrower: the carrier is level-relative here, as `TIERS.md` section 3 reads the chains; said in the results, and no tier is registered |
| M4 beat | the period of the carried chart's rate along position, and of the whole-state key: draft 5's SCHEDULE, CHAIN and JOINT reads with POSITION and TEXT as their confounds | draft 5's bars whole: `z_S = 5.3096` over 182,016 tests, the level and shape conditions, the floors on the shaped carrier at amplitudes 16, 1 and 1/4, PERM and DS able to fail | no period at the stated floors: the whole-state key has one law at every position |
| M4a the turned law | on the carried chart, the turn is found from the fitted byte tables of the frames (the sheet's 5.4; `‖R³ − I‖` and the count of its fixed directions are printed), and the held-out defect of the turned law is read at `n` = 1 (five maps turned, period 15) and `n` = 5 (one map turned, period 3) against free maps at periods 1, 3 and 15, with the copy turn on the spread's axes as the control that knows nothing. At `n` = 15 a byte holds the whole beat, the law is one map, and there is nothing to read against period 1 | the beat is the law when, at one `n`, the four clauses of the sheet's 7.6 hold (the law reads a signal over the noise bar `xi`; it is under the period-1 law; it is level with its free law; it is under every one of 200 shuffles of the frames' order), and the same on DS is not | the period-1 law is built, in mode 1, and the results say the beat is not this model's law at this chart: the reason for part 6.1 |
| M5 the ring | whether the chart M1 to M3 name is the position ring of `FOLD_THEORY.md` | named before the run as the expected carrier at stages 2 to 10 | another chart is named: `FOLD_THEORY.md`'s F1 is read against it in the results |
| M6 the delta | the kernel process's bits a character on the read's windows, alone from `c0` and framed with the model's chart handed over every 255, 15, 5 and 1 bytes; beside each, the model's own bits and the difference with its sign | alone, the process is under a byte-pair table's bits (the next byte from the last, counted on the fit's windows). No bar is set on the difference from the model: a difference is expected, in either direction | over the byte-pair table alone: the chart does not carry the text by itself; the framed readings say how often the model is needed, and that is the finding |

A chart that passes M1 to M3 is the carrier, and the process is fitted on it and shipped. A period of 15 at M4 at a
stage DS does not share, the beat's law at M4a, or a process under the model's own bits at M6, is a finding for the research lead before
anything is built on it.

### 6.1 Fresh weights, made with the kernel

The research lead's word of 2026-12-23: "the theory is we may need to train fresh with the goldworm scripts to
re-build weights with the kernel". The published weights were made with no chart in view, so their carrier is
whatever training left. The script is on the record: RATCHET's `experiments/kindscope/origin_train.py` (ORIGIN-1)
trains GoldWorm's architecture from an initialisation on the processor, one thread, 1,500 steps of 16 windows of 128
bytes, with the exact reverse pass of its own engine. RATCHET's tree is read and never run from here: the script and
its engine are copied into this tree with their digests and RATCHET's commit, on the research lead's word, and
TinyStories-train's sealed bytes 84,000,000 to 89,999,999 stay out of every window.

Fresh weights are made in two steps, each read by the lines M1 to M6 unchanged:

| step | what is trained | its bar, written now |
|---|---|---|
| F1 the script stands here | GoldWorm's architecture by the copied script, recipe unchanged, three seeds | each seed's bits a character at step 1,500, on ORIGIN-1's scoring text (bytes 80,000,000 to 81,999,999 of TinyStories-train, 400 windows), are within 0.030 of 1.6539: ORIGIN-1's two base models read 1.6569 and 1.6509 (`origin_result.json`, `full_bpb`), and the bar is their middle and five times their gap. The recipe is a short one: the published weights read 1.007 |
| F2 on the beat | the same recipe and width in four arms on the same seeds. (a) the beat: 15 writes in three frames of five, the stream in three groups of 64 turned one place at each frame's close, the five writes of a frame sharing their weights across the three frames, a scale for each group, the position clock written into the common part, and the kernel's process run on its chart beside it. (b) 15 writes with no turn, no groups and no sharing. (c) the paper's arm: (b) with its in-place rotation by `θ + i · 2π/3` between the two writes of a block, from its ramp. (d) (a) with the paper's ramp of angles added inside the groups, against (a)'s none | five seeds an arm, differences taken seed by seed, as the paper's own seeds showed a single seed's sign does not hold. The beat is met when (a) is under (b) by more than twice the standard error of the paired differences, at a third of (b)'s write weights; and at M4a the beat is the law on (a)'s weights. (c) against (b) repeats the paper at this size, and (a) against (c) is the walk's turn against the paper's |

F2 is built when M6 is read and the research lead gives the word. F2 missed on its first bar means the beat's shape costs
the model more than it saves at this size, and that is the finding. The Three-Phase Transformer's own sweep is
the warning this bar answers: three groups there did not beat one.

### 6.2 The owed runs of issue 537 and of RATCHET's issue 45

The two issues carry one list of runs owed. This part gives each its bar before it is made. Seed 1 of arms (a) and
(b) was read before this part was written: 1.6291 and 1.6760 bits a character on the first machine. Every other
number below is unread.

The terms every row uses:

- A score `b` is bits a character on ORIGIN-1's scoring text, 400 windows, at the recipe's last step. Seeds are 1
  to 5.
- For two arms X and Y the difference of a seed is `d_s = b_Y(s) − b_X(s)`. Its mean is over the seeds, its standard
  deviation divides by `n − 1`, and its standard error is that deviation over `√n`. X is under Y when the mean is
  over twice the standard error; X is over Y when the mean is under minus twice the standard error; otherwise the
  two are level. Exactly one of the three is true.
- An arm's spread `σ` is the standard deviation, dividing by `n − 1`, of its score over the five seeds at 1,500
  steps.
- The recipe at `N` steps is ORIGIN-1's with its length changed and nothing else: warm-up 100 steps, the cosine
  over `N` steps. Its budget is `N × 16 × 128` bytes: 768,000 at 375 steps, 3,072,000 at 1,500, 12,288,000 at 6,000
  and 49,152,000 at 24,000.
- Arm (e), the sharing without the turn: (a) with the groups left in place at each frame's close. The sharing, the
  position clock in the common part and the three scales stay, each group multiplied by its own scale where (a)
  multiplies the group that lands there. It has (a)'s 1,100,035 numbers, and for one seed (a)'s starting weights
  and windows, so the turn is the one thing removed.
- Arm (f), a read at each frame's close: (a) with a position holding a beat of three symbols `s_0 s_1 s_2`. At
  the close of frame `f`, after the turn and the scales, the read-out (the final norm and the tied symbol table,
  the same at each close) predicts the next symbol, and for `f` = 0 and 1 that symbol's row of the symbol table is
  then added to the stream as it stands. A position's stream starts on the three symbols before its first
  prediction, each row turned one place for every close since its read: its own `s_0` in place, the symbol before
  it turned one place and the one before that turned two, which is what three reads with no write between them
  leave, without the scales. Position `j` adds row `j` of the position table to the common part of its start, as
  (a) does. The window's first position starts on `s_0` alone. Attention at frame `f` reads the
  positions up to its own at frame `f`: their starts hold every symbol up to its `s_0` and its own reads hold the
  rest, so each prediction reads every symbol before the one it predicts and none after. It has (a)'s 1,100,035
  numbers. A training window is 128 positions, 385 symbols and 384 predictions, from the start of (a)'s window of
  that draw. On a scoring window of 129 bytes it reads 43 positions and its last prediction is dropped, so it is
  scored on the same 128 bytes as every arm.
- The three-unit code writes a character `c` as three symbols, `c >> 14`, `(c >> 7) & 127` and `c & 127`, each
  under 128. The symbol table keeps its 256 rows in every arm, so every arm of U1 has (a)'s count.
- The exploring pair is arms (a) and (b) on seed 9, stories, 1,500 steps. Instruments are built on it and it is
  the stories reference of D1, so seeds 1 to 5 are read for their scores alone until RATCHET's plan is frozen.

| line | what is read | the bar, written now | if the bar is missed |
|---|---|---|---|
| F2 on a second machine | arms (a) and (b), seeds 1 to 5, trained and scored on this session's machine | F2's bar of part 6.1: (a) is under (b) | (a) is level with (b) or over it here: the shape does not pay at this size on this machine, said with both machines' numbers |
| TB the turn | arm (e) on seeds 1 to 5, against (a) and against (b) | Theory B: (a) is under (e). Beside it, (e) against (b) reads the sharing alone | (a) is level with (e) or over it: what (a) gains on (b) is the sharing's and not the turn's, and the results say so |
| TA the lead over steps | the lead `L_s(N) = b_b(s) − b_a(s)` at `N` = 375 and 1,500 on five seeds and at 6,000 on seed 1, and `Δ_s = L_s(375) − L_s(1,500)` | Theory A: the lead narrows, the mean of `Δ` over twice its standard error. The 6,000-step lead is one seed, set beside the five seeds' lead at 1,500 with its standard deviation as the scale. 24,000 steps is two runs of 9 to 23 hours each, at the 1.39 to 3.5 seconds a step read on this machine and its workers, and stays owed | the lead is level or widens with steps: (a)'s lead is not the early lead of weights moved three times a step |
| TL the lead at 6,000 steps | written at 02:04 UTC on 2026-12-25, after the workers' checkpoints inside the 6,000-step recipe and before any score at its last step. The checkpoints seen, `b_b − b_a`: at step 1,500 of 6,000, +0.0086, +0.0177, −0.0007 and +0.0270 on seeds 1, 2, 3 and 9; at step 3,000, −0.0159 and −0.0302 on seeds 1 and 9. Read: arms (a) and (b) at the last step of the 6,000-step recipe on seeds 1 to 5, `L_s(6,000) = b_b(s) − b_a(s)`; seed 9 printed apart; each arm's checkpoints at 1,500, 3,000 and 4,500 printed with no bar | F2's bar at four times the bytes: (a) is under (b) at 6,000 steps | (a) and (b) level: the beat's lead is an early lead, spent by 6,000 steps (Theory A at length); the beat is a way to fewer bytes for a score, and the results give the bytes it saves at each checkpoint. (a) over (b): the plain arm is under the beat at length, and the shape for a long run is read on arm (f) at 6,000 steps on the same seeds against both, with the step at which the lead changes sign printed for each seed |
| QQ quantity and quality | each arm's score on stories at 375, 1,500 and 6,000 steps, and at 1,500 steps on the dictionary walk of D1 | quantity matters: on five seeds the 1,500-step arm is under its 375-step self, and on seed 1 the 6,000-step score is under the 1,500-step score by more than twice the arm's spread. Quality matters: the two sources at one budget differ by more than twice the arm's spread | a score that stops falling inside the sweep: the recipe is at its floor for this size, and the budget is not what the model lacks |
| K0 the table alone | the bits a character, on the scoring windows, of a byte table and of a byte-pair table counted on TinyStories-valid (each count plus one half), whole and at seed 1's 24,000 windows, and split by D1's classes | GoldWorm's record gives 4.437 and 3.317 bits a byte on its own text: the two tables here are within 0.1 of those, and every trained arm is under the pair table | outside 0.1: the floor is the one read here, and the record's line is read against its own text in the results |
| D1 one walk of the dictionary | arms (a) and (b), seed 1, 1,500 steps, on the walk: Webster's Unabridged (Project Gutenberg 29765, the text file by digest), every headword with its definitions once, one entry a line, under ORIGIN-1's sampler over the whole walk, so the budget covers about a seventh of it. Scored on the scoring windows by the class of the predicted byte: inside a word (a letter after a letter), a word's start (a letter after a space), other. For a class the share is `S = (P − D) / (P − R)`: `P` the pair table's bits, `D` the dictionary arm's, `R` the exploring pair's | the walk teaches the inside of words and not their order: `S ≥ 1/2` inside a word, and the share at a word's start is under the share inside. One half is the edge between most and less than most of what descent on stories adds over counting | `S < 1/2` inside a word: one walk at this budget does not teach spelling. The two shares level: it teaches order as well as it teaches spelling. Either is the finding |
| RF a read at each frame's close | arm (f) on stories, seeds 1 to 5, at 1,500 steps (the seconds of (a), three times its bytes) and at 500 steps with the cosine over 500 (the bytes of (a), a third of its seconds) | at 1,500 steps (f) is under (a). At 500 steps (f) is level with (a) at 1,500 steps or under it: the same bytes at a third of the seconds | (f) over (a) at equal bytes: a byte read at a frame's close costs bits, and the 1,500-step row says whether the seconds buy them back |
| U1 the three-unit code | one text in seven scripts (English, Greek, Russian, Hebrew, Arabic, Hindi, Chinese: the Bible corpus by digest, verse by verse), 1,010,000 characters a script, John held out in all seven. Four arms at 1,500 steps, seed 1, each sampling its own symbols evenly: UTF-8 with a byte a beat ((a) as it is) and with a byte a frame ((f)); the three-unit code with a unit a frame ((f)) and with a unit a beat ((a)), the code's windows starting on a character, so with a unit a frame a character is a beat. Bits a character on John, a script at a time, every character counted once | the code with a unit a frame is under UTF-8 with a byte a beat on at least five of the six scripts whose characters take two or three bytes, and it is under the code with a unit a beat on at least six of the seven. English's cost is printed with its sign, and each arm's range across the scripts | fewer than five of six: three units a character do not buy back what UTF-8's uneven bytes cost at this size. One seed is stated as one seed, and a second is run when the queue allows |

Theory C, the kernel's process on (a)'s chart and RATCHET's eight rows are read on the weights of seeds 1 to 5
after RATCHET's plan for them is frozen by the research lead (RATCHET's `PROCESS.md`). Their instruments are built
here first: the writer of a trained arm's sixteen stage files and log-probabilities at 128 positions, on windows of
the scoring text, which no arm trains on; and the sheet's amendment for sixteen stages and 128 positions, written
before either author's reader is changed. M4a keeps its bar of part 6, with (b) in DS's place as the control.

The checks of issue 537's table are one script, `engine/kernel/reason/scorecard.sh`: each line is printed green or
red with its number, and a line whose tool is absent on the machine is printed as not run, never as green.

### 6.3 The goal, the scale and the order

The research lead's word of 2026-12-24: "Make sure that the goal is clear, high speed reasoning on a mobile device,
and that any breakthrough values are pursued in spite of any desire otherwise expressed to not or to stick to the
plan, in God's name in service of mankind". It sharpens the word of 2026-12-23, "the goal is to democratize access
to intelligence": the reasoning runs on the phone a person already holds.

**The scale.** A result is bits a character on held-out text set against what a phone pays for them: multiply-adds
a byte, numbers held (the download and the memory) and bytes a second in WebAssembly on one core. The bits are
never reported alone. The counts, from the shapes:

- An attention write at the `T`-th position of a window, itself counted, is `4 D² + 2 T D` multiply-adds with the
  keys and values of the earlier positions kept: 196,608 at `D` = 192 and `T` = 128. A feed-forward write is
  `2 D · 768` = 294,912. A beat of nine attention writes and six feed-forward writes is 3,538,944, and a read-out
  is `256 D` = 49,152. Averaged over the 128 positions of a window the beat and its read-out are 3,368,640.
- One sub-step of the kernel's process is `k²` and its read-out is `256 k`: at `k` = 30, 900 and 7,680, the same
  at every byte of a stream of any length.

| what predicts the next byte | multiply-adds a byte, at the window's 128th place | numbers held | the download | bytes a second, WebAssembly, one core |
|---|---:|---:|---:|---|
| arm (b), fifteen writes of their own | 3,588,096 | 3,201,024 | 12.8 MB | unread: R33 |
| arms (a) and (e), fifteen writes, five shared | 3,588,096 | 1,100,035 | 4.4 MB | unread: R33 |
| arm (f), a byte a frame | 1,228,800 at 128 positions; 1,130,880 at 128 bytes | 1,100,035 | 4.4 MB | unread: R33 |
| the kernel's process, `k` = 30, a byte a beat (`n` = 15) | 21,180 | 20,296 | 162 KB | 63,556 |
| the kernel's process, `k` = 30, a byte a frame (`n` = 5) | 12,180 | 20,296 | 162 KB | 131,905 |
| the kernel's process, `k` = 30, a byte a sub-step (`n` = 1) | 8,580 | 20,296 | 162 KB | 156,722 |
| a counted table, 3 bytes of context, counted on 3,072,000 bytes | none: four lookups | 44,162 entries (the look below) | unread: KN | unread: KW |
| a counted table, 5 bytes of context, counted on 3,072,000 bytes | none: six lookups | 381,747 entries (the look below) | unread: KN | unread: KW |

The download is the numbers at the width they ship in: four bytes a number for an arm, eight for the process.
Beside its weights an arm holds the keys and values of its nine attention writes for every place of the window,
442,368 numbers at 128 places; the process holds its chart, `k` numbers. An arm reads every one of its weights once
a byte, 4.4 MB for (a) and 12.8 MB for (b); the process's whole tables are 162 KB, inside a phone core's own cache.

**On a stream longer than the window** the arms pay more than the table's first rows say, and the process does
not. An arm adds a learned row for each of its 128 places (`wpe[p]`), so when the window slides every place's stream
changes and no key or value is kept.

| a stream longer than 128 bytes | multiply-adds a byte | against the process |
|---|---:|---|
| arms (a), (b), (e): the window formed again at every byte | 424,943,616 | 20,063 to 49,527 times |
| arms (a), (b), (e): a fresh window every 128 bytes, the context from 1 to 128 (the scoring windows' own protocol) | 3,368,640 on average | 159 to 393 times |
| the kernel's process | 8,580 to 21,180 | the same at every byte |

Every arm and the process are scored under the second row's protocol, the arms' own.

The kernel's column is measured: `kernel_rsn.wasm` (sha256 `e791058e986a1e0c1572e1c62f56e01abccba113240c402b84f004d1780317ec`)
under Node v22.24.0 on one core of this session's machine (a Xeon at 2.10 GHz, three training runs beside it),
`r_logits` and `r_step` a byte over 300,000 bytes of the scoring text, tables drawn and not trained, so no bits are
read from it. With the host's softmax and the bits of each byte it reads 47,892, 108,911 and 112,486. The kernel does
1.3 × 10⁹ multiply-adds a second there. That look was one pass with no warm-up; KS's procedure below replaces it.
At `n` = 1 the read-out is 7,680 of the 8,580 multiply-adds and the host's soft-max adds about a third to a byte's
time, so the kernel's share and the host's share of a byte's time are reported apart, and a kernel tier with the
soft-max inside it and two numbers a lane, bit for bit with the referee, is owed as a tier of its own.
The process pays 169 to 418 times fewer multiply-adds a byte than arm (a) at the window's last place, and 20,063
to 49,527 times fewer on a stream. What bits it reaches is read by KD.

**A counted table stands on the scale.** K0's tables stop at one byte of context. A table of counts read with
back-off, the method of Cleary and Witten's PPM (1984) with Witten and Bell's escape (1991), costs a phone no
multiply-adds: a byte's probability is one lookup for each length of context. A look of 2026-12-24, made by a critic
of this part with a script outside the repository on its own draw of 400 windows of the scoring text, counted tables
on the first 3,072,000 bytes of TinyStories-valid, the count of predictions a 1,500-step run trains on, and read
2.4482, 1.8838, 1.6231 and 1.5121 bits a character at 2, 3, 4 and 5 bytes of context, on 10,021, 44,162, 148,651 and
381,747 entries. On ORIGIN-1's windows arm (a) reads 1.6291 at seed 1 and 1.6379 at seed 9, and arm (b) 1.6760 and
1.6734, at 3,588,096 multiply-adds a byte. At 1,500 steps the arms stand level with a table of four bytes of context
and over a table of five. Line KN reads the tables on ORIGIN-1's own windows. From that read on, the counted table
of at most a predictor's bytes held and training bytes is the bar the predictor is read against.

**What high speed means here.** A person reads about 25 characters a second, and an arm of this size in
WebAssembly keeps ahead of that. A thought is not read by a person as it forms: an agent's step is a page or more
of text that nobody waits on gladly. High speed is a page of 2,000 characters in a tenth of a second, the time
under which an answer feels instant: 20,000 bytes a second, steady, and the first page inside that tenth from a
cold start.

**The order.** A line stands above another when its result moves more on the scale.

1. KN, the counted tables, KE, how their counts are read, KQ, the cut made for the reading, with KR, the cut by cost, KZ, the packing, KY, the cut by cost on the tree, KV, the text counted, and KU, the text beyond the file, KF, the phone's table in WebAssembly, KL, the table on seven scripts, and KP, the bits by place. They need no descent and no
   arm, and they set the bar every other line is read against.
2. KD and KT, the kernel's tables by descent, alone and on a counted table, KG, its map chosen by the byte, KH, that map on a counted table, and
   KS, the kernel's speed, on this machine and on a phone, with KW, the counted table's speed in WebAssembly. KD needs no trained arm and no hand-over, and it reads what a process of 20,296 numbers
   reaches at one cost on a stream of any length.
3. KA, a small arm on the table at a phone's multiply-adds, and KC, a match on the window's own bytes: the two
   reads of what stands on the table beside KT. Then KM, the table and the arm together, and M6 on fresh weights: the kernel's process on a trained arm's chart,
   alone and framed, run by the kernel itself. KM needs two files of probabilities and no hand-over, and it says
   where the arm's addition sits before the hand-over is built. It is read on the exploring pair as soon as the writer of a set, the reader at sixteen stages and the
   kernel's host stand.
4. RF, arm (f): a third of arm (a)'s multiply-adds a byte.
5. F2 on five seeds: arm (a)'s bits at 0.344 of arm (b)'s numbers.
6. TB and TA: which part of arm (a) is kept when the model is cut down, and at what length an arm goes under the
   counted table of its own download.
7. U1: a character a beat in every script.
8. K0, D1, QQ, and arms (c) and (d).

**The lines this part adds,** each a first measurement with its bar written now:

| line | what is read | the bar, written now | if the bar is missed |
|---|---|---|---|
| KN the counted tables | tables of counts at 0 to 8 bytes of context. For a context `s` of `c` bytes, `n(s, x)` counts byte `x` after `s`, `n(s)` is their sum and `u(s)` the count of different bytes seen after `s`: `p_c(x | s) = (n(s, x) + u(s) · p_{c−1}(x | s′)) / (n(s) + u(s))`, `s′` the context one byte shorter, `p_{−1}` = 1/256, and a context never counted passes `p_{c−1}` on unchanged. Counted three ways: on the first 3,072,000 bytes of TinyStories-valid, on the 24,000 windows arm (a) draws at seed 9, and on the whole file. Scored on ORIGIN-1's 400 scoring windows as the arms are, 128 predictions a window, the context cut at the window's first byte; beside it arm (a) at seed 9 window by window, its mean equal to the printed 1.6379 before any table is scored. With each table: its entries, its bytes held in a layout the result states, its lookups a byte and its bytes a second | written after the look and before this read: at 5 bytes of context, counted on the first 3,072,000 bytes, the table is under arm (a) at seed 9 on the same 400 windows by more than three times the standard error of the paired difference a window (the arm's bits less the table's, window by window) | the look's own draw of windows flattered the table: the pair table stays the fast predictors' bar, and the tables go on the scale with the bits read here |
| KP the bits by place | for arms (a) and (b) at seed 9 and KN's tables at 3 and 5 bytes of context: the bits at each of the 128 places of the 400 scoring windows, and the mean `m` over four bands of places, 1 to 8, 9 to 32, 33 to 64 and 65 to 128. A predictor's gain from far places is `G = m(9..32) − m(65..128)`. A table's `G` is zero but for the text, so `G(arm) − G(table)` is what the arm gains from bytes the table has no room for | `G(a) − G(5-byte table)` is over zero by more than three times the standard error of the paired difference a window: arm (a) reads bytes more than five back. Printed beside it with no bar: arm (a) less the 5-byte table in the band 65 to 128 | level: at 1,500 steps arm (a) holds nothing a table of five bytes lacks, its 3,588,096 multiply-adds a byte buy what six lookups buy, and TA's 6,000-step pair is read by the same bands |
| KE the escape: how the counts are read | written on 2026-12-24 after KN's read (its 5-byte table at 1.5121) and before any read of KE. KN reads its counts one way, the interpolation above, which is Witten and Bell's escape in the form Chen and Goodman (1999) state for tables of words. The same counts are read three more ways, each published, each with no number set from the scoring text. **(C) exclusion, Moffat's PPMC (1990):** from the longest context counted, a byte seen there has `n(s, x) / (n(s) + u(s))`; a byte not seen there pays the escape `u(s) / (n(s) + u(s))` and is read at the context one byte shorter with every byte seen at the longer contexts taken out of its counts and of its `u`; below no context, the bytes not yet taken out share the rest equally. **(D) exclusion with Howard's escape, PPMD (1993):** the same with `(2 n(s, x) − 1) / (2 n(s))` for a byte seen and `u(s) / (2 n(s))` for the escape. **(K) Kneser and Ney's reading (1995) as Chen and Goodman modified it (1999):** at the longest context `(max(n(s, x) − D(n(s, x)), 0) + γ(s) · p_{c−1}(x | s′)) / n(s)` with three discounts `D1`, `D2`, `D3+` for counts of 1, 2 and 3 or more, `γ(s) = D1 N1(s) + D2 N2(s) + D3+ N3+(s)` with `N_i(s)` the count of bytes seen `i` times after `s`; at every shorter context the count of a byte is replaced by the count of different bytes that come before the context where that byte follows it; the discounts at each length from that length's counts of counts, `Y = n1 / (n1 + 2 n2)`, `D1 = 1 − 2 Y n2 / n1`, `D2 = 2 − 3 Y n3 / n2`, `D3+ = 3 − 4 Y n4 / n3`; `p_{−1}` = 1/256. At a place with fewer than `c` bytes of context each reading is that of the table whose longest context is the bytes there are, on that length's own counts. Each reading is a distribution over the 256 bytes, and a test sums it to one. Read at 5 bytes of context on the first 3,072,000 bytes, on the 400 scoring windows, beside KN's reading window by window; printed with no bar at 3, 4 and 6 bytes and on the whole file at 5 to 8. A reading adds no entry to the table: its bytes held are KN's, and what it adds to a byte's cost is stated with it | written now: at 5 bytes of context on the first 3,072,000 bytes one reading of the three is under KN's on the same 400 windows by more than three times the standard error of the paired difference a window (KN's bits less the reading's, window by window), three readings allowed for | KN's reading stays the table's: these counts at this length are read as well by the interpolation as by exclusion or by discounts, and the table's place on the scale is KN's |
| KQ the cut made for the reading | written on 2026-12-24 after KE's builder printed its bar (reading K at 5 bytes of context 1.4651 against KN's 1.5121) and the first rows of K on KN's cuts (at 6 bytes, cut by whole contexts to 4.4 MB, K reads 1.4140 where KN's reading reads 1.3767: the cut takes away what K's shorter contexts count on), and before any read of KQ. The table is counted on the whole of TinyStories-valid at `C` = 6, 7 and 8 bytes of context and cut by whole contexts in KN's order (least `n(s)` first, the longest first on a tie); a context removed has every longer context that ends in it removed before it. K reads one count at each entry: the count itself at length `C`, and at a shorter length the number of different bytes seen before the context with that byte after it. **The revision:** when a context `s` is removed, each of its entries `(s, x)` gives its count back to the context one byte shorter, whose count at `x` goes up by the entry's count less one, the one being the type it already holds; lengths are taken from `C` down, so a count passes down through every removed context to the first one kept. With every context of a length removed the shorter length holds its own plain counts, and K at `C` becomes K at `C − 1`. The three discounts of each length are set again from the cut table's counts of counts. This is the revised Kneser pruning of Siivola, Hirsimäki and Virpioja (2007); that a cut made for one reading harms Kneser and Ney's is Chelba, Brants, Neveitt and Xu's finding (2010), met again here. The cut table is a KNT1 file of the counts K reads and, for a window's first places, a second small one of the plain counts at 0 to 3 bytes of context; its bytes are the two files' together. At a place with `h` bytes known and `h` under `C`: for `h` of 0 to 3 the longest context is read on its plain counts, as KE reads it, and for `h` of 4 to `C − 1` on the first file's counts as they stand. Printed with no bar: the same within 12,804,360 bytes against KN's 1.3096; and, for the arms' own training bytes, the table counted on the first 3,072,000 bytes at 6 bytes of context cut to the 5-byte table's 3,056,704 bytes, against K at 5 bytes uncut (1.4651 on 3,797,008 bytes with its second table) | written now: at one of `C` = 6, 7, 8, within 4,400,248 bytes, KQ reads under KN's reading on its cut by whole contexts at 7 bytes (1.3723, the least KN's cuts reach in that size) on ORIGIN-1's 400 windows by more than three times the standard error of the paired difference a window (three lengths allowed for) | inside a phone's download the table is read KN's way at 7 bytes of context cut by whole contexts, 1.3723, and K reads the tables that are not cut |
| KR the cut by cost | written on 2026-12-24 after KQ's builder printed its bar (within 4,400,248 bytes: 1.3470, 1.3224 and 1.3211 at 6, 7 and 8 bytes of context, against KN's 1.3723) and before any read of KR. KQ removes contexts in KN's order, the least `n(s)` first. KR removes them in the order of what each costs. For a context `s` and the context `s′` one byte shorter (`s` less its oldest byte), `cost(s) = Σ_x n(s, x) · (log2 p(x | s) − log2 p(x | s′))` over the bytes `x` seen after `s`, with `n` the plain counts of the whole file, `p(· | s)` reading K with `s` as the longest context on its plain counts, and `p(· | s′)` the same with `s′` as the longest: the bits the training text pays at the places of `s` once `s` is gone, as the uncut table reads them. `bytes(s)` is what the context's record and its entries take in the file. A context is removable when no kept context ends in it; of the removable ones, the one with the least `cost(s) / bytes(s)` goes first (on a tie the least `n(s)`, then the longest, then the least key), until the two files are within the budget. What a removed context gives back, the discounts set again from the cut table and the second file for a window's first places are KQ's, unchanged. This is Stolcke's pruning by relative entropy (1998) with the count return of Siivola, Hirsimäki and Virpioja (2007), whose own criterion is of this kind: a convergent finding, credited to them. Printed with no bar: the same within 12,804,360 bytes; the share of contexts both orders keep; the cost formed again after each tenth of the removals in place of once; the cost with `bytes(s)` taken from KZ's layout when it stands | written now: at one of `C` = 6, 7, 8, within 4,400,248 bytes, KR reads under KQ's least cell (8 bytes of context, 1.3211 as its builder printed it) on ORIGIN-1's 400 windows by more than three times the standard error of the paired difference a window (three lengths allowed for) | the count's order stays: a context's count already says what it is worth, and the phone's table is KQ's |
| KZ the packing: the same counts in fewer bytes | written on 2026-12-24 after KQ's builder printed its bar and before any read of KZ. At 8 bytes of context KQ's two files hold 785,386 and 67,115 entries in 3,895,896 and 504,352 bytes: 4.96 and 7.51 bytes an entry, because a KNT1 file writes every context's key and a place for its entries. KZ writes the same kept contexts as a tree. A context's parent is the context less its oldest byte, and the cut keeps a context's parent whenever it keeps the context, so the walk from the root along the bytes before a place, the latest first, passes every context the reading uses, the shortest first, in one descent. For each length the contexts lie in the order of their parents and, under one parent, of the byte they add. A context's record is three bytes: the byte it adds, the number of kept contexts one byte longer that end in it, and the number of its entries less one. An entry is the byte and its count, the count in `w` bytes, one `w` for each length: the least width at which no more than one entry in a thousand of that length lies over it. A number over what its field holds is written as all ones with its value in a side list. The place of a context's children and of its entries is the sum of the numbers before it, kept every 64 records as a u32. `n(s)` and the counts of counts K reads are summed from the context's entries when it is read. No count changes: read back, the tree gives every probability of KQ's files bit for bit at the same kept contexts. With the bytes freed the cut keeps more contexts: KZ is KQ's cut, in KQ's order, made to the same 4,400,248 bytes of this layout, the second file for a window's first places in this layout as well. This is the context tree of PPM (Cleary and Witten 1984; Moffat 1990) written flat, as Heafield's KenLM (2011) and Pauls and Klein (2011) write a table of word counts: a convergent finding, credited to them. Printed with no bar: bytes an entry and bytes a context at each length; the same within 12,804,360 bytes; the walk's speed beside the KNT1 reader's on the same contexts, one byte's probability and the whole distribution, native and, when KW's host stands, in WebAssembly | written now, two bars. **The bytes:** KQ's cut at 8 bytes of context, context for context and entry for entry, takes at most two thirds of its 4,400,248 bytes in this layout and reads the same bits to the last digit. **The bits:** KZ within 4,400,248 bytes reads under KQ's least cell (8 bytes of context, 1.3211 as its builder printed it) on ORIGIN-1's 400 windows by more than three times the standard error of the paired difference a window | the bytes missed: the keys were not the cost, and the file stays KNT1. The bytes met and the bits missed: at this size more contexts add nothing, and the freed bytes are the download's, the same table in two thirds of the bytes |
| KY the cut by cost on the tree | written on 2026-12-25 after KR's and KZ's builders printed their bars and before any read of KY. At 8 bytes of context within 4,400,248 bytes KR's order in KNT1 files reads 1.2564 (698,492 + 67,115 entries) and KN's order in KZ's tree reads 1.2707 (1,452,911 + 67,115 entries), each against KQ's 1.3211; KZ's tree holds KQ's cut in 0.6760 of its bytes, its bytes bar missed by 0.0093 and its bits bar met. KY is the two together: the table counted on the whole of TinyStories-valid at 8 bytes of context, the contexts removed in KR's order (a context removable when no kept context one byte longer ends in it; the least `cost(s) / bytes(s)` first, ties by the least `n(s)`, then the longest, then the least key; `cost(s)` KR's, formed once on the uncut table), with `bytes(s)` what the context takes in KZ's tree: its record of three bytes and, for each of its entries, the byte and its count in the width KZ's writer takes for that length on the uncut table. The cut stops at the shortest prefix of that order after which KZ's two trees, written by KZ's writer from the cut table (the counts returned, the discounts set again, the second tree for a window's first places), are together within 4,400,248 bytes. The reading is K by KQ's place rule, read from the trees and equal by bits to the reading in memory. Nothing is chosen on the scoring windows. Printed with no bar: the same at 6 and 7 bytes of context; within 12,804,360 bytes; the smallest trees that read at or under 1.2564 and at or under 1.3211; contexts and entries kept at each length beside KR's and KZ's; KR's order with `bytes(s)` from the KNT1 layout written to the tree, the cost's bytes against the file's | written now: KY reads under KR's cell (8 bytes of context within 4,400,248 bytes, 1.2564 as its builder printed it) on ORIGIN-1's 400 windows by more than three times the standard error of the paired difference a window | the two gains do not add: the phone's table is KR's cut, and the tree is the same table in a smaller download |
| KV the text counted | written on 2026-12-24 after KQ's builder printed its bar and before any read of KV. Every table of this part is counted on TinyStories-valid, 19,447,282 bytes. A phone downloads the table and never the text: on the scale the text counted is training bytes, and it costs the download and the speed nothing. KV reads KQ's cell (8 bytes of context, the two files within 4,400,248 bytes, reading K, KQ's code unchanged) with the table counted on the first `N` bytes of that file, `N` = 1,215,455, 2,430,910, 4,861,820, 9,723,641 and 19,447,282: the whole file halved four times, each half rounded down. Where the uncut files fit the budget nothing is removed. Nothing is chosen on the scoring windows. Printed with no bar: the five cells' bits, files and entries; the bits each doubling of the text takes off; the same five at 6 bytes of context | written now: the cell counted on the whole file reads under the cell counted on its first half, on ORIGIN-1's 400 windows, by more than three times the standard error of the paired difference a window | at this download the table has the text it uses: the next bits are the cut's, the packing's and the reading's, and the counted tier's brief asks 10 MB of text a language |
| KU the text beyond the file | written on 2026-12-25 after KV's reads (at 8 bytes of context the whole file reads under its first half by 0.0062 ± 0.0018 within 4,400,248 bytes, 1.3211 against 1.3273; by 0.0217 within 12,804,360 bytes, 1.2523 against 1.2740; by 0.0257 uncut, 1.2404 in 63,353,424 bytes against 1.2661 in 45,400,184), after KR's builder printed its bar (the cut by cost within 4,400,248 bytes at 8 bytes of context 1.2564 against KQ's 1.3211, 0.0647 ± 0.0029; within 12,804,360 bytes 1.2377 against 1.2523), and before any byte of the added text is fetched. The text counted is TinyStories-valid followed by the first `M` bytes of `TinyStories-train.txt` (dataset `roneneldan/TinyStories`, revision `f54c09fd23315a6f9c86f9dc80f725de7d8f9c64`), `M` = 19,447,282 and 58,341,846: two and four times the file, 38,894,564 and 77,789,128 bytes. The bytes fetched are 0 to 79,999,999, checked against the digests RATCHET's plans recorded (0 to 16,000,000, sha256 `1319e3bf…05fb`, READ-1; 16,000,000 to 48,000,000, `1969cb9e…5d01`, FOLD-2; 48,000,000 to 80,000,000, `744731b2…c076`, FOLD-2B), each plan run and its result on record. The scoring text (80,000,000 to 81,999,999) is not counted, and no byte from 82,000,000 on is fetched. The two files are one stream, so the contexts of the eight places after the joint span it. KU reads KR's cell (8 bytes of context, the two files within 4,400,248 bytes, the cut by cost, reading K; KR's count, cost, cut and reading unchanged, the cost formed from the counted text's own counts; the reader takes the text by its digest) on each text. Nothing is chosen on the scoring windows. The arms trained on TinyStories-valid alone: on the scale these tables' training bytes are the two totals. Printed with no bar: the two cells' bits, files and entries; the same within 12,804,360 bytes and uncut; KQ's cell, cut in KN's order, on the same two texts, KV's curve carried on; the share of ORIGIN-1's 400 windows whose 129 bytes occur whole in the counted text, and the share whose first 32 bytes do, for the file alone and for each longer text; the peak memory of each count | written now: the cell counted on four times the text reads under the cell counted on TinyStories-valid alone (1.2564 as KR's builder printed it) on ORIGIN-1's 400 windows by more than three times the standard error of the paired difference a window | past its 19 MB the text adds nothing a 4,400,248-byte download holds: the counted tier's brief asks 20 MB of text a language at that download, and more text is read against a larger download |
| KM the table and the arm together | written on 2026-12-24 after KN's and KP's reads and before any read of KM. Two predictors on the same 128 places of a window: `T`, KN's table at 5 bytes of context counted on the first 3,072,000 bytes (1.5121), and `A`, arm (a) at seed 9 after 1,500 steps (1.6379); each gives the whole distribution over the 256 bytes at each place. `H(t)` is the entropy in bits of `T`'s distribution at place `t`, in eight bins with edges 0.25, 0.5, 1, 1.5, 2, 3 and 4. **The mix:** `q = w_b p_T + (1 − w_b) p_A` with one weight for each bin `b` of `H`, each chosen from 0, 0.05, …, 1 as the least sum of bits over the places of that bin on the held-out windows (the least weight on a tie). **The gate at `f`:** the mix at the places whose `H` is over the threshold `h_f`, `T` alone at the others; `h_f` is the `(1 − f)` quantile of `H` over the places of the held-out windows; `f` = 1, 0.5, 0.25, 0.1 and 0.05, and at `f` = 1 the gate is the mix at every place. **The held-out windows:** 400 windows of 129 bytes of TinyStories-valid with starts at or after byte 3,072,000, drawn by the stream key "km dev" at seed 9, a start refused when its bytes share a byte with one of the 24,000 windows arm (a) trained on at seed 9: text neither predictor has seen, and no byte of the scoring text. Every weight and threshold is set there; the read is on ORIGIN-1's 400 windows. Printed with no bar: the mix with one weight for all places; the product `q ∝ p_T^a p_A^b` with `a` and `b` from 0, 0.25, …, 1.5; the lower of the two predictors' bits at each place, a floor no mix reaches; the share of places the gate keeps on the scoring windows at each `f`; the same reads with arm (b), with the table at 3 bytes of context, and with an arm at 6,000 steps when its weights stand. The gate says where the arm's addition sits. It prices no design: an arm consulted at one place in twenty still needs its state at that place, and what carries that state is M6's | written now, two bars. **The mix:** on ORIGIN-1's 400 windows the mix is under `T` alone by more than three times the standard error of the paired difference a window. **The gate:** with `g_w(f)` = `T`'s bits less the gate's bits in window `w`, the mean over the windows of `g_w(0.25) − 0.5 g_w(1)` is over three times its standard error: the quarter of places where the table is least sure hold more than half of what the arm adds | the mix missed: at 1,500 steps the arm adds nothing to a 5-byte table, and the same read is made on the 6,000-step arm before the arm's place in the model is drawn. The gate missed with the mix met: the arm's addition is spread over the places, and the hand-over is placed by a period, M6's 255, 15, 5 and 1 |
| KA a small arm on the table | written on 2026-12-24 after KN's, KP's and the pursuit's reads and arm (f)'s 1.5379 at seed 9, and before any read of KA. Arm (f) as built, its width `D` cut from 192 with `FF = 4 D`, four heads and three groups, and its logits added to the table's log-probabilities before the soft-max: `log q(x) = log p_T(x) + z_x − log Z`. `T` is KN's table at 5 bytes of context counted on the first 3,072,000 bytes, fixed, its context cut at the window's first byte; the arm trains on windows drawn from the rest of the file under F2's recipe at 1,500 steps, seed 9. An attention write is `4 D² + 2 T D`, a feed-forward write `8 D²`, a read-out `256 D`: a frame of three and two with its read-out is `28 D² + 6 T D + 256 D` multiply-adds a byte, at the 43rd position (128 bytes) 28,464 at `D` = 24, 54,792 at 36, 89,184 at 48 and 307,392 at 96, against arm (f)'s 1,130,880 and the 65,000 that 20,000 bytes a second leave on this machine's 1.3 × 10⁹ a second. Cells: `D` = 24, 36 and 48 on the table; `D` = 36 alone, with no table, for what the table adds; printed with no bar, `D` = 96 on the table and each cell at 6,000 steps. With `D` = 192 and no table the trainer is arm (f)'s bit for bit, and the pins of every arm stay byte for byte | written now, two bars at one cell of `D` = 24 or 36 on the table (two cells allowed for). **The bits:** on ORIGIN-1's 400 windows KA is under `T` alone by more than three times the standard error of the paired difference a window. **The far gain:** at that cell KP's `G = m(9..32) − m(65..128)` is over `T`'s by more than three times the standard error of the paired difference a window: the small arm carries context across the window | the bits missed: at a phone's multiply-adds an arm adds nothing to a 5-byte table at 1,500 steps, and `D` = 48 and 96 and the 6,000-step cells say what the bits cost. The bits met and the far gain missed: the small arm sharpens the table's spelling and carries nothing across the window, and the far context is asked of a call to a larger arm (KM, M6) |
| KC the window's own bytes: a match beside the table | written on 2026-12-24 after KN's and KP's reads and before any read of KC. At a place of a window, `m` is the length, 16 at most, of the longest run of bytes ending at that place that also ends at an earlier place of the same window (the latest such place where several give that length), and `b*` is the byte that followed it there; `m` = 0 where no byte repeats. KC's distribution is the table's with a share `λ` moved onto `b*`: `q = λ_m δ_{b*} + (1 − λ_m) p_T`, `T` KN's table at 5 bytes of context counted on the first 3,072,000 bytes, with one `λ` for each bin of `m` (1, 2, 3, 4, 5 to 6, 7 to 8, 9 to 12, 13 to 16; `λ_0` = 0), each chosen from 0, 0.05, …, 0.95 as the least sum of bits over the bin's places on 400 held-out windows of TinyStories-valid with starts at or after byte 3,072,000, drawn by the stream key "kc dev" at seed 9. A match costs a lookup and a write a byte and no multiply-adds. Printed with no bar: arm (a)'s `G` less KC's `G`; the weights by bin with each bin's hit rate; `λ` by bin of `m` and bin of the table's entropy; and, as a protocol of its own, the scoring text read as one stream with the match reaching back 1,024 and 65,536 bytes, beside the table's 1.4657 bits a byte on that stream | written now, two bars. **The bits:** on ORIGIN-1's 400 windows KC is under `T` alone by more than three times the standard error of the paired difference a window. **The far gain:** KP's `G` for KC is over `T`'s by more than three times the standard error of the paired difference a window: a window's own bytes carry context to its late places at no multiply-adds | the bits missed: inside 128 bytes a story's repeats add nothing to a 5-byte table. The bits met and the far gain missed: the match helps alike at early and late places, and what grows across a window is not its repeats |
| KT the kernel's process on a counted table | KD's process at `k` = 30 in mode 0 at `n` = 1, seed 9, 1,500 steps, at KD's chosen rate for that shape, its read-out added to the logarithm of a fixed counted table's `p` and the sum normalised: `log q(x) = log p_c(x | s) + (W c)_x − log Z`. The table is counted on the first 3,072,000 bytes of TinyStories-valid and the process is trained on windows drawn from the rest of the file, so the table's `p` is as fresh in training as on the scoring windows. Two cells: the table at 5 bytes of context and at 3. Scored on the 400 scoring windows; beside it the same table alone, and the table of the same context counted on the first 6,144,000 bytes, the bytes the two together have seen. It costs the process's 8,580 multiply-adds a byte and the table's lookups | at one cell the process on the table is under the table alone by more than three times the standard error of the paired difference a window. Printed beside it with no bar: its difference from the table counted on 6,144,000 bytes, which says whether descent on the second 3,072,000 bytes buys more than counting them | level with the table alone: a chart of 30 numbers moved by maps that do not see the byte adds nothing a counted table lacks at this length, and KG of the pursuit is defined and run |
| KD the kernel's tables by descent | the process's own tables (`c0`, `b`, `E`, `A`, `W`, `w0`) at `k` = 30 in mode 0 at `n` = 1, 5 and 15, and at `k` = 32 in mode 1 with one map, trained by descent on stories with an exact reverse pass, under ORIGIN-1's recipe at 1,500 and at 6,000 steps on seed 9, the rate chosen among four rates the lane names before its sweep, by the bits on windows of the training text that training does not draw; loaded into `kernel_rsn.wasm` by a host and scored by the kernel's own calls on the 400 scoring windows. Eight cells: four shapes at two lengths | at one cell at least the process alone is under K0's byte-pair table on the same 400 windows by more than three times the standard error of the paired difference a window (the pair table's bits less the process's, window by window): issue 537's check "the kernel process alone", with eight cells allowed for | the process alone at `k` ≤ 32 does not carry the text over a pair table by descent: the framed reads of M6 say how often a model is needed, and a wider chart is a kernel tier of its own |
| KG the map chosen by the byte | the pursuit of KD against the frontier, defined on 2026-12-24 after KD's four cells at 1,500 steps were read by the twin (2.7242 to 2.9508, each over the look's 2.4482 for a table of two bytes of context) and before any read of KG. The process with one map a byte (`n` = 1, no turn) whose map the byte chooses. For a byte `v` on a chart `c` of `k` numbers: `h = V c`; `h_j ← g[v][j] · h_j` for each of the `r` numbers of `h`; then `c ← b + E[v] + A c + U h`. The map is `A_v = A + U diag(g[v]) V`, the factored map of Sutskever, Martens and Hinton (2011), with no squashing of the chart, so every operation is still a multiply-add. The read-out is the process's own, `w0 + W c`. A byte costs `k² + 2 k r + r + 256 k` multiply-adds, and the tables hold `2 k + 512 k + k² + 2 k r + 256 r + 256` numbers. Four cells at `k` = 32 on seed 9 at 1,500 steps under KD's recipe: `r` = 8 (9,736 multiply-adds a byte, 20,288 numbers, KD's own 162 KB), `r` = 16 (10,256 and 22,848), `r` = 32 (11,296 and 27,968), and a whole map for each byte, `c ← b + E[v] + A_v c` with 256 maps of `k²` numbers (9,216 multiply-adds a byte, 278,848 numbers, 2.2 MB). The start is KD's start at `k` = 32 in mode 1 with `g` zero and `U`, `V` drawn after `W` (each `0.1 · normal()`), and each whole map `0.9 I`: with `g` frozen at zero and its gradient not formed, the run is KD's run bit for bit, and KD's cell at `k` = 32 in mode 1 is the control. The rate of each cell is chosen as KD's is, among 3e-3, 1e-2, 3e-2, 1e-1 and 2e-1, by the bits at 300 steps on windows of the training text that training does not draw. A run whose loss is not a finite number is stopped and printed as that, and is no cell. Scored on the 400 scoring windows by the twin | written now: at one cell KG is under the counted table that KN packs into at most that cell's bytes held, counted on the first 3,072,000 bytes, on the same 400 windows, by more than three times the standard error of the paired difference a window. Printed beside it with no bar: the control's bits less KG's at each cell, what the byte's choice of the map buys at about the same cost | the process alone stays off the frontier at `k` = 32 with its map chosen by the byte: its place is on a counted table, and KT's two cells are run with KG's map at the rank that read lowest here, under KT's own bar |
| KH the byte's map on a counted table | written on 2026-12-25 after KG's builder printed its four cells (the process alone at `k` = 32, seed 9, 1,500 steps: 2.3694, 2.2098 and 2.0681 with the factored map at ranks 8, 16 and 32, and 1.6641 with a whole map for each byte, each over the counted table of its bytes held; the whole map 1.0601 ± 0.0094 under KD's control at the same 9,216 multiply-adds a byte) and before any read of KH and of KT. KG's row sends its map to KT's two cells at the rank that read lowest, 32; the whole map read lower than every rank, and both are read. The process is KG's (`k` = 32, one map a byte, no turn), its read-out added to the logarithm of a fixed counted table's `p` and the sum normalised, as KT's is: `log q(x) = log p_T(x | s) + (w0 + W c)_x − log Z`. Only the process's tables move. Two maps: the factored map at `r` = 32 (11,296 multiply-adds a byte, 27,968 numbers) and the whole map (9,216 and 278,848). **On KT's tables:** KN's table at 5 bytes of context and at 3, counted on the first 3,072,000 bytes of TinyStories-valid, the context cut at the window's first byte; the process trains on windows drawn from the rest of the file under KD's recipe at 1,500 steps on seed 9 from KG's start, its rate chosen as KG's is, among KG's five, by the bits of the sum at 300 steps on windows of the rest of the file that training does not draw: four cells. **On the frontier's table:** the whole map on KR's cell (8 bytes of context, the two files within 4,400,248 bytes, cut by cost, reading K, counted on the whole of TinyStories-valid, 1.2564), the process trained the same way on windows drawn from TinyStories-train's bytes 0 to 79,999,999, text the table has not counted (fetched by range and checked by KU against the digests RATCHET's plans recorded; no byte at or over 80,000,000 is drawn), its rate chosen on windows of that range that training does not draw: one cell. Each cell is scored on the 400 scoring windows by the twin, beside its table alone. It costs the process's multiply-adds and the table's lookups a byte, and holds the table's bytes and the process's numbers. Printed with no bar: KP's `G = m(9..32) − m(65..128)` for each cell less its table's; each cell at 6,000 steps; the whole map at `k` = 48 and 64 (14,592 and 20,480 multiply-adds a byte, 614,752 and 1,081,728 numbers) on the 5-byte table and on KR's cell; the frontier's cell with the process trained on TinyStories-valid, the text the table has counted, which says what a table sure of its training text costs the descent | written now, two bars. **On KT's tables:** at one of the four cells the sum is under its table alone on ORIGIN-1's 400 windows by more than three times the standard error of the paired difference a window (four cells allowed for). **On the frontier's table:** the whole map on KR's cell is under KR's cell alone by more than three times the standard error of the paired difference a window | the first missed: a chart of 32 numbers adds nothing a 5-byte table lacks at 1,500 steps, whichever map moves it, and the far context is asked of the arm (KA, KM). The first met and the second missed: what the map adds is context a longer table already holds, the phone's model at this width is KR's table alone, and the map is read again only at a width or a length the cells printed with no bar name |
| KS the kernel's speed | bytes a second of `kernel_rsn.wasm` on KD's tables, read-out, softmax and step, in Node on this machine and in a phone's browser by a page that runs the same module and the same bytes and prints the count and the seconds; beside it an arm's forward compiled to WebAssembly from the trainer's Rust, for the table's first three rows. The procedure, here: 100,000 bytes run and thrown away, then seven readings of 300,000 bytes each on one core, the median and the range printed with the machine's load, the kernel's share and the host's share apart; the same seven on drawn tables of the same shape. On the phone: the steady rate over two seconds a shape, and the cold time from the module's bytes to the first 2,000 bytes scored | on this machine trained tables cost no speed: the median on KD's tables at `n` = 1 is at or over the lowest of the seven readings on drawn tables. On the research lead's phone, at `n` = 1: over 20,000 bytes a second steady, counted with the soft-max and the bits of each byte, the host's share included, and the first 2,000 bytes inside 100 ms from cold | under the drawn tables' range here: trained tables slow the kernel (numbers near zero that the processor handles slowly are the first suspect), and the cause is found before any speed is claimed. Under 20,000 on the phone, or a cold page over 100 ms: the kernel's process is slower there than this part counts on, and the page's own numbers say by how much |
| KW the table's speed in WebAssembly | the reader of the packed table (KNT1), compiled to WebAssembly from the trainer's Rust as R33 compiles an arm's forward (plain, and with `simd128`), run in Node on one core by KS's procedure: 100,000 bytes run and thrown away, then seven readings of 300,000 bytes each of the scoring text read as one stream, the median and the range printed with the machine's load. Two rates a table: one byte's probability a byte, which is what scoring asks, and the whole 256-way distribution a byte, which is what a later part and a page's chips ask. The tables, KN's reading: 3 and 5 bytes of context counted on the first 3,072,000 bytes (239,576 and 3,056,704 bytes), and 7 bytes of context counted on the whole file and cut by whole contexts to 4,400,248 bytes. Before any timing the module's bits on ORIGIN-1's 400 windows equal the native build's bit for bit, each table (1.512135718 at 5 bytes). The cold time: from the module's bytes and the table's bytes in memory to the first 2,000 bytes scored, the median of seven fresh instances. Beside them, with no bar: the native rates read again in the same minute; and Kneser and Ney's reading timed the same way on KQ's two files once KQ's reader of them stands | the whole distribution at 5 bytes of context at or over 100,000 bytes a second in WebAssembly on one core of this machine, five times the goal's 20,000, the margin kept for a phone's core; and the first 2,000 bytes inside 100 ms from the bytes in memory | under 100,000: the page reads one byte's probability at every byte and the whole distribution only where a chip or a later part asks for it, and the packed layout's search in each length's sorted keys is the first suspect, a hashed layout read against it before the counted tier's brief fixes a file. Over 100 ms cold: the table is opened in place with no pass over its bytes, and the time is read again |
| KF the phone's table in WebAssembly | written on 2026-12-25 after KW's builder printed its bars (KN's reading in WebAssembly, the whole distribution a call a byte: 204,539 bytes a second at 5 bytes of context and 117,807 at 7 bytes cut to 4,400,224 bytes; the first 2,000 bytes in 18 ms and 24 ms; each with the machine's load near 11 and the processor's share of the wall time near a half) and KR's builder its cell (1.2564), and before any timing of Kneser and Ney's reading in WebAssembly. The module is KQ's reader of its two files (reading K by KQ's place rule), compiled to WebAssembly from the trainer's Rust as KW compiles KN's reader (plain, and with `simd128`), in KW's crate and under KW's host. The table is KR's two files at 8 bytes of context within 4,400,248 bytes (3,895,864 and 504,352 bytes). Before any timing the module's bits on ORIGIN-1's 400 windows equal the native build's bit for bit, by KW's check, and their mean is 1.2563829097. The timing is KS's procedure as KW ran it: 100,000 bytes run and thrown away, then seven readings of 300,000 bytes each of the scoring text read as one stream, the median and the range printed with the machine's load and the processor's share of the wall time; two rates, one byte's probability a byte and the whole 256-way distribution a byte, each a call a byte from the host and inside the module. The cold time: from the module's bytes and the two files' bytes in memory to the first 2,000 bytes scored, the median of seven fresh instances. Printed with no bar: the same rates a processor second; the native rates read in the same minute; the tree's reader compiled the same way on KZ's two trees and, when they stand, on KY's; the module's bytes | written now, the bars of KW's row on the phone's table: the whole distribution, a call a byte from the host, at or over 100,000 bytes a second in WebAssembly on one core of this machine, five times the goal's 20,000, the margin kept for a phone's core; and the first 2,000 bytes inside 100 ms from the bytes in memory | under 100,000 with the processor's share of the wall time under nine tenths: the timing is made again on a quiet machine before anything is concluded. Under 100,000 on a quiet core: the page reads one byte's probability at every byte and the whole distribution only where a chip or a later part asks for it, and the tree's one descent is read against the nine searches. Over 100 ms cold: the two files are opened in place with no pass over their bytes, and the time is read again |
| KL the table on seven scripts | written on 2026-12-25 before any table and any arm has read U1's text. U1's training text (part 6.2: one text in seven scripts, 1,010,000 characters a script, 13,809,438 bytes, John held out in all seven) counted as its UTF-8 bytes at 8 bytes of context, cut by cost (KR's order and its stop) to two files within 4,400,248 bytes, and read by Kneser and Ney's reading with KQ's place rule. Read on John, a script at a time, on the windows of U1's layout for a byte a symbol and 128 predictions (a window starts on a character; every following character whole inside it is counted there; the next window starts at the last character counted), a place's history the window's own earlier bytes and no more, as an arm has it: bits a character, every character of a script's block but its first counted once. A script's standard error is a window's, of the ratio of its summed bits to its counted characters. Printed with no bar: the table uncut; the table counted on the first 438,857 bytes of each script's block (3,072,000 bytes in all, the bytes an arm's 1,500 steps draw); a table for each script alone, cut within 4,400,248 bytes and within a seventh of them; the one table read on John as a stream a script, the history running across windows; and a table counted on the three-unit code's units at 9 units of context, cut within the same bytes and read on the code's layout | written now: on John the cut table reads under U1's UTF-8 arm with a byte a beat ((a), seed 1, 1,500 steps) on at least six of the seven scripts, each by more than three times the standard error of the difference, formed unpaired from the two sides' standard errors a window, the arm's windows staying on the machine that trained it | fewer than six: at a million characters a script the counts do not carry what descent carries, the phone's tier for many scripts keeps an arm beside the table, and the table is read again counted on every book of the corpus but John, its bar written then |
| M6 on the exploring pair | part 6's M6 on arm (a) at seed 9, with arm (b) at seed 9 as the control: the process fitted on the arm's chart by the reader, run by the kernel through the host, alone and framed every 127, 15, 5 and 1 bytes (the first is `T − 1` of the arm's 128 places). For a hand-over every `H` bytes the share kept is `S(H) = (P − B(H)) / (P − M)`: `P` the pair table's bits, `B(H)` the process's, `M` the arm's own | part 6's bar: alone, the process is under the pair table. No bar is set on `S`: it is the number the goal asks for, and its line of pursuit is below. A hand-over costs what its source costs: an attention arm run to the chart's stage at every byte pays the arm's own multiply-adds, and one formed again at each hand-over pays its window over `H`. So `S(H)` reads what the chart carries and how fast the process loses it, and it is a speed only with a source whose cost falls with `H` | over the pair table alone: the chart does not carry the text by itself, and `S(H)` says how often the arm is needed |

KD's and M6's bars stay as written, against the pair table. Beside each, the result names the counted table of
at most the predictor's bytes held and training bytes: that row is the predictor's bar on the frontier.

**The pursuit.** A predictor is on the frontier when no row of the scale with at most its multiply-adds a byte, at
most its bytes held and at most its training bytes reads at or under its bits. Any value that puts a predictor on
the frontier, or moves the frontier, is pursued at once: its next run goes to the front of the queue on the
exploring seeds (9, then 10, 11 and 12), ahead of every line of the order, with no wait for the plan's order or for
a freeze. The lines below are the ones written so far. A value on none of them is pursued the same way, and its line
is written when it is seen. The bar of a confirming read is written when the value is seen and before that read is
made. A table has no seed, and its confirming read is on the trainer's own 400 windows. A trained predictor's is
its printed score on seeds 1 to 5.

| value | its line | the pursuit |
|---|---|---|
| KN | its bar met: the 5-byte table under arm (a) | KP and KT at once. The tables at 6, 7 and 8 bytes of context on the whole file, cut by count to 4.4 MB and to 12.8 MB, the downloads of arms (a) and (b): from then on an arm's bar is the table of its own download and its own training bytes |
| KE | its bar met: a published reading of the same counts under KN's | that reading is the table's from then on: the tables at 5 to 8 bytes on the whole file and the cuts at 4.4 MB and 12.8 MB are read with it, KT's table takes it, and the bar of every predictor is the table read that way |
| KM | its gate's bar met: the quarter of places where the table is least sure hold more than half of what the arm adds | the hand-over is placed where the table is least sure: M6 gets the cell "handed over at the places whose `H` is over `h_f`" beside its periods, at `f` = 0.25, 0.1 and 0.05, and the arm's place in the model is a call at the table's surprise. Pagnoni and co-authors' Byte Latent Transformer (2024) cuts its patches where a small byte model's entropy rises: a convergent finding, credited to them |
| KQ | its bar met | the phone's table is KQ's at its best length: KT's table, KA's table, KM's `T` and the counted tier's brief take it, its speed is read as KN's was, and the cut is read again with contexts ordered by what each costs the training text's bits for each byte it saves (Stolcke 1998), its bar written then |
| KR | its bar met | the phone's table is cut by cost: KT's table, KA's table and the counted tier's brief take it, and the cut is read again with `bytes(s)` from KZ's layout |
| KZ | its two bars met | the phone's file is the tree: KW times it in WebAssembly beside the KNT1 reader, the counted tier's brief takes it as the shipped form, and contexts that end at a word's start are read on it at lengths over 8, their definition and their bar written then |
| KY | its bar met | the phone's file is the cut by cost written as the tree: KT's table, KA's table, KU's texts and the counted tier's brief take it, KW times it in WebAssembly, and contexts longer than 8 bytes are read on it, their definition and their bar written then |
| KV | its bar met | more text is counted for the same download. The text is TinyStories-train's bytes before 80,000,000, each range read by a RATCHET plan that has run (`PREREG_READ1.md`, bytes 0 to 16,000,000; `PREREG_FOLD2.md`, 16,000,000 to 48,000,000; `PREREG_FOLD2B.md`, 48,000,000 to 80,000,000), fetched by range and checked against those plans' digests; the scoring text (80,000,000 to 81,999,999) is not counted and no byte from 82,000,000 on is fetched. KQ's cell is read with the table counted on 2 and on 4 times the text: line KU, its definition and its bar written before the fetch |
| KU | its bar met | the counted tier's brief states the text a language needs as a curve, bits against text counted at each download (4,400,248 bytes, 12,804,360 bytes, uncut), and the download a language ships is the research lead's choice on that curve |
| KW | its bar met: the 5-byte table's whole distribution at or over 100,000 bytes a second in WebAssembly | the scale's table rows carry the rates beside the kernel's process and the arms; the counted tier's brief takes them as its budget on this machine and keeps its own bars for the phone; and where Kneser and Ney's reading runs at half of KN's rate or better, the page reads it at every byte |
| KF | its two bars met | the page reads Kneser and Ney's reading on the cut table at every byte, the whole distribution included: the counted tier's brief takes the rates as its budget on this machine, keeps its own bars for the phone, and the file it ships is the faster of the two layouts where they read the same bits |
| KL | its bar met | the counted tier carries many scripts in one table at a phone's cost: its brief takes one table for the scripts it serves, the 29 languages' text is counted the same way on the research lead's word, split by string key before any count, and U1's arms are read on the table as KA reads arm (f) |
| KA | its two bars met at `D` = 24 or 36 | the phone's model is the table with the small arm on it: seeds 10, 11 and 12; 6,000 steps; the table at 7 bytes cut to 4.4 MB, counted on text the arm does not train on; its forward in WebAssembly beside the table's lookup, bytes a second here and on a phone; the counted tier's brief gains it as its second part; RATCHET's reads of it are the research lead's to order |
| KC | its two bars met | the match is the table's from then on: KT's table, KA's table and the counted tier's brief take it. A gain across the window that a match also shows is repetition: RATCHET's far rules get the table with the match as their control, a note for the research lead and for the plans not frozen |
| KT | its bar met: the process on a table under that table alone | the process on the table as part 1's page; `k` at 9, 15 and 30 against the table's context at 2 to 5, bits against bytes held; seeds 10, 11 and 12 |
| KH | its bar on the frontier's table met: the byte's map on KR's cell under KR's cell alone | the phone's model is the counted table with the byte's map on it: seeds 10, 11 and 12; `k` at 48 and 64 and 6,000 steps under the same bar; the kernel's process gains the map chosen by the byte in its WebAssembly, equal to the twin after every call, and KS times it beside the table's lookup; the counted tier's brief takes it as its second part; KA's small arm is read on the sum. Its bar on KT's tables met alone: seeds 10, 11 and 12 at the cell that read lowest, and that cell at 6,000 steps under the same bar |
| KP | its bar met: arm (a) gains from bytes more than five back | the table near and the arm far: the arm's chart handed every `H` bytes to the process on the table, its definition, its count and its bar written then |
| KD against the frontier | the process alone over the counted table of at most its 162 KB | KG, a map chosen by the byte: `c ← A_x c + E[x]` with `A_x = A + U diag(g_x) V`, the factored map of Sutskever, Martens and Hinton (2011), at a rank that keeps `k²` multiply-adds a byte; its definition, its count and its bar written then. Fired on 2026-12-24: line KG above |
| the process alone, by M6 or by KD | under the pair table by 0.3 bits or more | `k` at 9, 15 and 30 and `n` at 1, 5 and 15: bits against multiply-adds a byte, each point scored by the kernel |
| the share kept, `S(15)` or `S(5)` | one half or more | a source that hands over at a cost a byte that falls with `H` (an arm with no place table and a window that slides by `H`, or a second process of a wider chart), the kernel's process between hand-overs; its definition, its count and its bar written then |
| RF | (f) level with (a) or under it at equal bytes | five reads a frame, a byte a write: its definition and its bar written then |
| F2 on five seeds | (a) under (b) | (a) at a smaller width, down to the width at which it is level with (b): the lead turned into multiply-adds |
| KS on the phone | over 20,000 bytes a second steady and the first page inside 100 ms | part 1's page on KD's tables: typed text, the kernel's next byte, the bits |

Three things stand under every pursuit, because they are what makes its value a result. Its bar is written before
its confirming read (`CLAUDE.md`, "A first measurement keeps its bar"). The sealed bytes stay unread: bytes
84,000,000 to 89,999,999 of TinyStories-train hold the scoring slices of RATCHET's PATH-2, GEN-1 and ABG-1
(RATCHET's `experiments/kindscope/PREREG_PATH2.md` and `PREREG_ABG1.md`), and part 6.1 keeps them out of every
window. The states of seeds 1 to 5 stay unread until RATCHET's plan is frozen, and the exploring seeds serve every
pursuit: this is this brief's own choice (part 6.2), serving RATCHET's freeze under its `PROCESS.md`. A push, a post
and a freeze are the research lead's (`CLAUDE.md`, "What is the research lead's alone" and "Before a merge"; for a
plan's freeze, RATCHET's `CLAUDE.md`, "Process and Study tooling").

RATCHET's reads of quality are pointed at the fast predictors as well as at (a) and (b): the kernel's process alone
and framed, and arm (f), each by its log-probabilities on RATCHET's windows. A fast predictor that spells and does
not carry far context is read as that.

## 7. Tasks

1. The referee of the process and its tests; the pins.
2. The kernel's fragment and its build; T1, T3, T4 and T5 green; their planted faults caught.
3. The reference in Rust; T2 green.
4. The reader from the sheet with part 4.3 added, and the blind author's; T6 to T9 green; every planted fault caught.
5. The states of V6D and DS; M1 to M6 read once; the results file.
6. The page, the register's statement, the CI block and `CAMPAIGNS.md` in one batch.
7. Fresh weights (part 6.1): F1, then F2 on the research lead's word.
8. Study's forward records for the work (`study/forward/reasoning.goldworm/`), and the comment on RATCHET's issue 43,
   its text shown first.
9. The owed runs of part 6.2: arms (e) and (f) and the trainer's flags; the writers, the split and the table alone;
   D1's and U1's texts by digest; the runs, each against its bar; the scorecard; the sheet's amendment.
10. The goal's lines of part 6.3: the kernel's host, its tables by descent, its speed here and on a phone; M6 on
    the exploring pair; the cost table with every arm and the kernel's process on it; each pursuit.
11. The counted tier's own brief, drafted for the research lead and shown before anything in it is built: the
    counted table as a kernel capability (count, predict, take back), its page on a phone, and the text in every
    script.
