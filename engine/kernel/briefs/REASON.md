# Brief: the reasoning tier on the kernel's GoldWorm lane

Build mode (`BUILD_MODE.md`; the research lead's word of 2026-12-23 for this work: "the next step is converting to
build mode with the new tooling building on the fluid tier approach - the theory is that reasoning is a tier just
like fluid, we dont need bio for it, LLMs use it directly, and we just need to find the carrier like we did for
water"). This file is the capability's basis, its build and its tests. It is edited in place as the build learns.
Nothing of it is built when it is first written. It takes over from the stake KEY-BEAT-1 (branch `forward/key-beat1`
at `4ebff4119`, draft 5, never frozen): that text stays on its branch as the record of five rounds of review, and
what it fixed is carried here as part 4's contract and part 6's bars.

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
| carried | a price at the removability gate | a realised cost: the chart taken out of the stream at its stage, the forward run on, the bits a character read |

No tier of biology stands between: the tier below is arithmetic the kernel already runs.

- **The capability.** The kernel runs GoldWorm v6's own dense forward, equal to its Rust referee by bits. Three
  things are added to the lane: a read of the state at every stage; a chart, declared as `k` vectors, read at a
  stage; and a removal, which replaces the chart's coordinates at a stage by their mean and lets the forward run on.
  A reader in Node fits each chart's rate and prints its defect and its cost.
- **The demo.** A page takes typed text. It draws the carried chart moving a byte at a time beside the chart its own
  rate predicts, and the model's next-byte bits with the chart in and with it out.
- **Exports** (names fixed in part 4): `gwd_reset`, `gwd_step`, `gwd_state`, `gwd_chart_set`, `gwd_chart`,
  `gwd_remove`, `gwd_logits`, `gwd_why`.

Not in this capability: training a network; Qwen 0.6 (a brief of its own, after this one's part 6 is read); speed
(GW-INFER-1's subject); the eleven kinds; any claim about a network other than this one.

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

1. **The model is GoldWorm v6, dense.** It is the one the kernel's lane and RATCHET's records are about.
2. **The fine step is one byte and the chart is read at a stage.** A chart is tried at each of the 13 stages.
3. **Charts are linear**, `k` orthonormal vectors with `k ≤ 32`, and a rate is affine. A chart that needs more is a
   finding for part 6, line M1.
4. **Removal puts the chart's mean at that position**, taken over the fit's windows, and leaves the other
   `192 - k` directions as they are. Its control is a random chart of the same `k` and the same share of variance.
5. **The candidates are named before the run**: the two widest planes at each stage (the ring); the place-in-word
   directions at stages 11 to 13; the leading `k` directions of the fitted key's turn; and the leading `k` of the
   state's spread, for `k` in 2, 4, 8, 16, 32. Draft 5's control model DS (v6's shape, every weight drawn) is read
   through the same lines.
6. **KEY-BEAT-1 is not frozen and not run as a stake.** Its question is line M4 of part 6 with draft 5's bars.
7. **The analysis is in f64 in Node, from a sheet**, written twice by authors who do not speak, and gated on equal
   bits (draft 5's G15). The kernel's forward is f32 in the lane's fixed order.
8. **The register's statement is `reasoning.goldworm`**, with `kernel.goldworm`'s lane under it and no stake.

## 4. Build, precisely

Written before any code, as task 1: the dense forward's contract, to the bit (memory `00_memory_gwd.wat`, the stage
order, every rounding, each export's refusals and codes), from `SPEC_GOLDWORM.md` and draft 5's sections 3 and 4. The
reads' contract is the sheet as it stands on `forward/key-beat1`, with three additions: the chart read, the removal,
and the rate's fit (one-sided cross-covariance, Newton polar factor, the sheet's sum orders).

| piece | file | what it is |
|---|---|---|
| referee | `engine/crates/holon-kernel-ref/src/goldworm_dense.rs`, `tests/kernel_gwd_ref.rs` | the dense forward, the chart and the removal in Rust; checked against RATCHET's own bits a character and against the traced lane on shared tensors |
| pins | `engine/kernel/pinsgwd.json`, `PINSGWD_SHAPE.md`, `pinsgwd.sha256` | the referee's values after every call of every script |
| kernel | `engine/kernel/src/g1_goldworm_dense.wat`, `src/00_memory_gwd.wat`, `build_gwd.sh` | hand-written; `build.sh`'s exclusion list gains the two files so `kernel.wasm` and `gw.wasm` stay byte for byte |
| gate | `engine/kernel/gategwd.mjs` | one line a test, a last line with the count |
| planted faults | `engine/kernel/plantsgwd.mjs` | each an edit that matches once, read by the whole gate |
| reader | `engine/kernel/reason/fit.mjs`, `tab.mjs`, `haar.mjs`, and the blind author's three | defect, cost, window and the key's reads, from the sheet |

## 5. Done when

| test | green when |
|---|---|
| T0 files | every input equals its listed digest; the Node binary is the one named (v22.23.5 by sha256) |
| T1 bits | the kernel equals the referee after every call of every script; the earlier lanes' pins are byte-unchanged |
| T2 quality | the dense forward reads 1.007349040 bits a character on CAL-1's windows within 1e-3 |
| T3 chart | the chart read equals the referee's; a chart of all 192 directions returns the state |
| T4 removal | removing a chart of 0 directions changes no bit; removing all 192 gives the mean's logits; a removal at a stage leaves every earlier stage's bits |
| T5 reader | the two authors' outputs are equal by bits on every synthetic set (draft 5's G15) |
| T6 the reader finds a planted carrier | on a synthetic stream with a planted closed chart that drives the read-out, the reader names that chart and no random one; with the plant's rate given the beat's schedule it reads period 15, and with a 13-step schedule it reads 13 |
| T7 the reader refuses | on a stream with no closed chart it names none; draft 5's nulls (PERM, the score-series null) list nothing on their null tables at the stated counts |
| T8 cost | the whole program's multiply-adds are under 1.0e14, counted by the parts themselves |

Planted faults: one for each test, among them a forward with one stage's order swapped, a removal that writes zero
and not the mean, a chart read one stage late, a reader that fits on the held-out windows, and draft 5's plants for
the key's reads. A fault is caught when any test is red.

## 6. First measurements

Each number is read once, on held-out windows of TinyStories-valid, after part 5 is green. The fit is on windows
the read does not use. V6D is v6 dense; DS is its control.

| line | what is read | the bar, written now | if the bar is missed |
|---|---|---|---|
| M1 closed | the defect `D` of each named chart under its fitted rate, at each stage: the share of the chart's next value its rate does not give | a chart is closed when its `D` is under the least `D` of 200 random charts of its `k` at its stage, on V6D, and the same chart's on DS is not | no named chart is closed: the carrier is not linear at `k ≤ 32` in this model; the build stops at the reader and the finding goes to the research lead |
| M2 carried | the rise in bits a character when the chart is removed at its stage | a chart is carried when its rise is over the largest rise of 200 random charts of its `k` and its share of variance | closed and not carried: an organised sector, recorded as one (`TIERS.md`, "Not tiers") |
| M3 window | the range of the budget over which the set of closed and carried charts does not change | a tier when the window's edges differ by a factor of 3 or more (water's is a decade) | narrower: the carrier is level-relative here, as `TIERS.md` section 3 reads the chains; said in the results, and no tier is registered |
| M4 beat | the period of the carried chart's rate along position, and of the whole-state key: draft 5's SCHEDULE, CHAIN and JOINT reads with POSITION and TEXT as their confounds | draft 5's bars whole: `z_S = 5.3096` over 182,016 tests, the level and shape conditions, the floors on the shaped carrier at amplitudes 16, 1 and 1/4, PERM and DS able to fail | no period at the stated floors: the rate is one law at every position, and the tier is built with it |
| M5 the ring | whether the chart M1 to M3 name is the position ring of `FOLD_THEORY.md` | named before the run as the expected carrier at stages 2 to 10 | another chart is named: `FOLD_THEORY.md`'s F1 is read against it in the results |

A chart that passes M1 to M3 is the carrier, and the page and the register's statement are built on it. A period of
15 at M4 at a stage DS does not share is a finding for the research lead before anything is built on it.

## 7. Tasks

1. Write part 4 to the bit and show it.
2. The referee, its tests, the pins.
3. The kernel's dense fragment and its build; T0 to T4 green.
4. The reader from the sheet, and the blind author's; T5 to T8 green; every planted fault caught.
5. The states of V6D and DS; M1 to M5 read once; the results file.
6. The page, the register's statement, the CI block and `CAMPAIGNS.md` in one batch.
7. Study's forward records for the work (`study/forward/reasoning.goldworm/`), and the comment on RATCHET's issue 43,
   its text shown first.
