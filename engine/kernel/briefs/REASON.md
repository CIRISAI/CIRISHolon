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

- **The capability.** The kernel runs the reasoning tier's own process: a chart of `k` numbers stepped one byte at a
  time by its rate, with a read-out to the next byte. It is the fluid element's place in this tower: a coarse law
  that runs with no model under it, and takes the model's state through the chart only at a frame. The model itself
  is the reference, as the molecules were: it runs in Rust, off the kernel, and is accepted on its score, not on its
  bits. The research lead's word of 2026-12-23: "not to the bit, existing LLMs are bad at what they do,
  theoretically a kernel driven process would be good at it, so deltas are expected".
- **The demo.** A page takes typed text. The kernel's process predicts each next byte from its chart; beside it
  stand the model's own prediction and the difference in bits, with the process run alone and framed.
- **Exports** (part 4.2): `r_law`, `r_reset`, `r_step`, `r_set`, `r_logits`, `r_digest`, `r_why`.

Not in this capability: the model's forward in the kernel; Qwen 0.6 (a brief of its own, after
this one's part 6 is read); speed (GW-INFER-1's subject); the eleven kinds; any claim about a network other than
this one.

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

**What is not on the record.** Which chart is the carrier; whether any chart of v6 is both closed and carried with a
window; whether the carried chart's rate has the beat's period. Each is a first measurement in part 6, with its bar
written here before any run on v6's weights. No number of v6's states has been read by this work.

## 3. Choices made here

1. **The process is the chart, its rate and a read-out, all affine**, with `k ≤ 32`. It is the smallest thing that
   is a tier's coarse law. A process that needs more is a finding of part 6.
2. **The model is the reference and is not equalled.** GoldWorm v6 dense runs in Rust in f32 and is accepted when
   its score on CAL-1's protocol is within 1e-3 of the record's. Its bits are not pinned to RATCHET's engine, and
   it has no hand-written kernel fragment.
3. **The kernel equals its own referee by bits** (`BUILD_MODE.md` rule 1). That is the process against its Rust
   twin, and it is the only equality by bits in this build.
4. **The fine step is one byte and the chart is read at a stage.** A chart is tried at each of the 13 stages.
5. **The rate is one map a residue of position**: `P` maps, used in turn, `1 ≤ P ≤ 32`. `P = 1` is one law at every
   position; `P = 15` is the beat's schedule. Which `P` is built is line M4's reading.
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
stage (805,306,368 bytes at 4,096 windows). It runs with a chart removed at a stage (choice 7). It writes its
log-probabilities for each position. The windows are draft 5's: `s_j = 17,764,697 + 410 j`, 4,096 of them, 256
bytes each; the first 2,048 are the fit's and the rest are the read's.

### 4.2 The kernel: the process

`engine/kernel/src_rsn/9r_reason.wat` on the unchanged lanes, built by `build_rsn.sh` into `kernel_rsn.wasm` on pages
of its own; `kernel.wasm`, `gw.wasm` and every earlier pin stay byte for byte. All arithmetic is f64, one operation
at a time, no fused multiply-add, every sum in the order written.

**R1. Memory**, from `$RSN`, little-endian, 8 bytes a number unless said:

| offset | words | what |
|---|---|---|
| 0 | 4 × i32 | `law` (0 or 1), `k`, `P`, `why` |
| 16 | i64 | `t`, the count of bytes taken |
| 64 | 32 | `c`, the chart |
| 320 | 32 | `c0`, the chart at reset |
| 576 | 32 × 32 | `b[j][i]`, the offset for residue `j` |
| 8,768 | 256 × 32 | `E[v][i]`, the row byte `v` adds |
| 74,304 | 32 × 32 × 32 | `A[j][i][m]`, the rate for residue `j` |
| 336,448 | 256 × 32 | `W[v][m]`, the read-out |
| 401,984 | 256 | `w0[v]` |
| 404,032 | 256 | `lg[v]`, the logits last read |

404,032 + 2,048 = 406,080 bytes, 7 pages. The host writes `c0`, `b`, `E`, `A`, `W` and `w0`, then calls `r_law`.

**R2. `r_law(k i32, P i32) → i32`.** Refused with code 2 unless `1 ≤ k ≤ 32` and `1 ≤ P ≤ 32`; with code 4 if any
number in the rows and columns that `k` and `P` use is not finite. Otherwise `k` and `P` are stored, `law ← 1`,
`c ← c0`, `t ← 0`, and 1. A refusal returns 0, stores its code in `why` and changes nothing else.

**R3. `r_reset() → i32`.** Code 1 unless `law = 1`. `c ← c0`, `t ← 0`, returns 1.

**R4. `r_step(v i32) → i64`.** Code 1 unless `law = 1`; code 3 unless `0 ≤ v ≤ 255`; code 5 if `t = 2^62`. With
`j = t mod P`, for `i = 0 .. k - 1` in order: `acc = b[j][i]`; `acc = acc + E[v][i]`; then for `m = 0 .. k - 1` in
order `acc = acc + A[j][i][m] · c[m]`; `n[i] = acc`. Then `c ← n`, `t ← t + 1`. Returns `t`; a refusal returns `-1`.
If any `n[i]` is not finite the step is refused with code 6 and `c` and `t` stand.

**R5. `r_set(i i32, x f64) → i32`.** Code 1 unless `law = 1`; code 7 unless `0 ≤ i < k` and `x` is finite. `c[i] ← x`.
This is the frame's hand-over: the host puts the model's state through the chart and sets each coordinate.

**R6. `r_logits() → i32`.** Code 1 unless `law = 1`. For `v = 0 .. 255`: `acc = w0[v]`, then for `m = 0 .. k - 1` in
order `acc = acc + W[v][m] · c[m]`; `lg[v] = acc`. Returns 256. The bits of a byte are the reader's:
`-log2` of the softmax of `lg` at that byte, in the sheet's order.

**R7. `r_digest() → i64`**: FNV-1a over the bytes of `t` and `c[0 .. k - 1]`. **`r_why() → i32`**: the last code.

**The referee** is the same seven calls in Rust on structures of its own
(`engine/crates/holon-kernel-ref/src/reason.rs`, `tests/kernel_rsn_ref.rs`), and the pins are its digest and its
logits after every call of every script (`engine/kernel/pinsrsn.json`, `PINSRSN_SHAPE.md`, `pinsrsn.sha256`).

### 4.3 The fit, in the reader

`engine/kernel/reason/fit.mjs`, and the blind author's from the sheet. On the fit's windows, for a chart `Q` (`k`
orthonormal rows) at a stage, `c_t = Q (x_t - mean)`:

1. **The rate.** For each residue `j` the rows `[A_j, b_j]` and the one table `E` are the least-squares solution of
   `c_(t+1) = b_j + E[v_(t+1)] + A_j c_t` over every pair in the fit, by the normal equations with a Cholesky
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
| kernel | `engine/kernel/src_rsn/9r_reason.wat`, `build_rsn.sh`, `kernel_rsn.wasm` |
| gate and planted faults | `engine/kernel/gatersn.mjs`, `plantsrsn.mjs` |
| reader | `engine/kernel/reason/fit.mjs`, `tab.mjs`, `haar.mjs`, and the blind author's three |

## 5. Done when

| test | green when |
|---|---|
| T0 files | every input equals its listed digest; the Node binary is the one named (v22.23.5 by sha256) |
| T1 bits | the kernel equals the referee, digest and logits, after every call of every script; every earlier lane's pins and modules are byte-unchanged |
| T2 the reference | the model in Rust reads CAL-1's score within 1e-3 of 1.007349040; with a chart of 0 directions removed its log-probabilities do not change by a bit; a removal at a stage leaves every earlier stage's state |
| T3 the counter | with `k = 1`, `P = 1`, `A = 1`, `E = 0`, `b = 1`, `c0 = 0` the chart reads `t` after every one of 4,096 steps, formed again by the gate in whole numbers |
| T4 the schedule | with `P = 15` and fifteen different maps, 30 steps equal the gate's own product of the maps in order; with the maps given in the beat's order, a shift of the start by 5 and by 15 reads as the spine says |
| T5 refusals | each code of R2 to R6 is returned on its script and changes no bit of `c` and `t` |
| T6 the fit recovers a planted process | on a stream made by a known chart, rate and read-out with noise, the fit returns the tables within the bound derived from the noise and the count of pairs, and the kernel run on the fitted tables predicts the stream's bytes at the planted process's own bits |
| T7 the two authors | their fits, defects and key reads are equal by bits on every synthetic set (draft 5's G15) |
| T8 the reader refuses | on a stream with no closed chart it names none; draft 5's nulls list nothing on their null tables at the stated counts |
| T9 cost | the whole program's multiply-adds are under 1.0e14, counted by the parts themselves; one `r_step` at `k = 32` is 1,024 multiply-adds |

Planted faults: one for each test. Among them: a step that reads `A[j]` for `j = (t + 1) mod P`; a sum taken from
`m = k - 1` down; `E` added after the products; a refusal that still advances `t`; a fit on the read's windows; a
removal that writes zero and not the mean; and draft 5's plants for the key's reads. A fault is caught when any
test is red.

## 6. First measurements

Each number is read once, on the read's windows, after part 5 is green. V6D is the model; DS is its control.

| line | what is read | the bar, written now | if the bar is missed |
|---|---|---|---|
| M1 closed | the defect `D` of each named chart under its fitted rate, at each stage | a chart is closed when its `D` is under the least `D` of 200 random charts of its `k` at its stage, on V6D, and the same chart's on DS is not | no named chart is closed: the carrier is not linear at `k ≤ 32` in this model; the build stops at the reader and the finding goes to the research lead |
| M2 carried | the rise in the model's bits a character when the chart is removed at its stage | a chart is carried when its rise is over the largest rise of 200 random charts of its `k` and its share of variance | closed and not carried: an organised sector, recorded as one (`TIERS.md`, "Not tiers") |
| M3 window | the range of the budget over which the set of closed and carried charts does not change | a tier when the window's edges differ by a factor of 3 or more (water's is a decade) | narrower: the carrier is level-relative here, as `TIERS.md` section 3 reads the chains; said in the results, and no tier is registered |
| M4 beat | the period of the carried chart's rate along position, and of the whole-state key: draft 5's SCHEDULE, CHAIN and JOINT reads with POSITION and TEXT as their confounds | draft 5's bars whole: `z_S = 5.3096` over 182,016 tests, the level and shape conditions, the floors on the shaped carrier at amplitudes 16, 1 and 1/4, PERM and DS able to fail | no period at the stated floors: `P = 1` is built |
| M5 the ring | whether the chart M1 to M3 name is the position ring of `FOLD_THEORY.md` | named before the run as the expected carrier at stages 2 to 10 | another chart is named: `FOLD_THEORY.md`'s F1 is read against it in the results |
| M6 the delta | the kernel process's bits a character on the read's windows, alone from `c0` and framed with the model's chart handed over every 255, 15, 5 and 1 bytes; beside each, the model's own bits and the difference with its sign | alone, the process is under a byte-pair table's bits (the next byte from the last, counted on the fit's windows). No bar is set on the difference from the model: a difference is expected, in either direction | over the byte-pair table alone: the chart does not carry the text by itself; the framed readings say how often the model is needed, and that is the finding |

A chart that passes M1 to M3 is the carrier, and the process is fitted on it and shipped. A period of 15 at M4 at a
stage DS does not share, or a process under the model's own bits at M6, is a finding for the research lead before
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
| F1 the script stands here | GoldWorm's architecture by the copied script, recipe unchanged, three seeds | each seed's bits a character at step 1,500 are inside the range ORIGIN-1's own base models reached, read from RATCHET's record before the run |
| F2 with the kernel | the same recipe, with the kernel's process running beside the model: the carried chart is stepped by the process and given to each looking-back stage, and is kept out of the stream (`FOLD_THEORY.md`, F1) | bits a character at step 1,500 at or under F1's on the same seeds; and at M1 to M3 the chart the process supplies is closed and carried with a wider window than on the published weights |

F2 is built when M6 is read and the research lead gives the word. F2 missed on its first bar means the chart costs
the model more than it saves at this size, and that is the finding.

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
