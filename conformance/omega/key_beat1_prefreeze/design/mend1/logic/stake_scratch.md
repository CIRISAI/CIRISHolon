# KEY-BEAT-1 stake: does Plato's Key, fitted within GoldWorm v6, carry the beat's fifteen-step schedule? DRAFT 1, not frozen

DRAFT 1, not frozen. Written 2026-12-21 in the worktree `forward/key-beat1`, step 3 (Stake) of a forward study run by
`PROCESS.md`, from `conformance/omega/KEY_BEAT1_READ.md`. Nothing here has been built or run. No weight of v6 has been
loaded into running code and no state of any model computed. Before any freeze: reviews, a mend, an independent read,
the audit, then a freeze commit that changes only the status lines.

Audit dating: the repository's audit reads the first dated freeze mark in a file as its freeze date. This draft is
audited as Frozen 2026-12-21, the date it was written, so every check and every misfit registered on or before that day
applies to it. The freeze commit writes its own date into `status:` and `frozen at:`.

## WHY THIS WORK

Study's meta-goal M−1, "Promote sustainable adaptive coherence enabling diverse sentient beings to pursue flourishing",
is served by CIRISHolon's kernel, which hosts a model's forward pass as a trace (`engine/kernel/SPEC_GOLDWORM.md`). This
campaign asks whether the map that carries one model's states into another's, read within one model, has the period of
the walk's beat. The research lead's question (2026-12-21), verbatim: "the question is if the platos key has a 15 step
rotational period that mirrors the holon kernel. Goldworm is the toy model, qwen 0.6 allows testing with a larger set
of weights if appropriate, may require a bespoke training tun" (cut off; read "run"). It serves the lead's earlier
request: "test the goldworm kernel adapter with different sets of weights against other inference options ... Use the
study repo approach enhanced with the holon repo forward tooling".

KEY-BEAT-1 is the first of three campaigns. KEY-BEAT-2 reads Qwen3-0.6B (28 layers; RoPE pair 4 turns once in 14.90
positions). KEY-BEAT-3 is the bespoke training run: GoldWorms from new seeds, and the key between two models. Neither
is staked here. RATCHET's HOLD.md (2026-12-08) reads: "hold here on any goldworm/object work, freeze/save to main,
let's hold for market 4". This campaign reads v6's weights from Holon's side, read only, and writes nothing in RATCHET.

## The reading taken of the research lead's words (the lead can overrule any line)

- "Plato's Key" is the closed-form map of Cheng, Liu, Sul, Baig, Yau and Ré (Hazy Research, 2026-11-25), fitted in
  float64: `M = sum_i (y_i - mu_b)(x_i - mu_a)^T`, `R = U V^T` from the SVD of `M`, reflections allowed, `det R`
  printed for every fit, `s` the ratio of centred Frobenius norms. In the one-model form both ends are states of
  GoldWorm v6, so `R` maps one 192-dimensional space into itself and its spectrum is basis-free.
- "A 15 step rotational period that mirrors the holon kernel" is the spine's beat (section 2): a schedule of least
  period 15, made of a five-step frame and an order-3 turn, with no frame carried to itself. One key equal to the
  identity after 15 steps is one reading (ORDER, RETURN). A schedule of keys that repeats every 15 steps, with frames
  that are turned copies, is the reading that mirrors the beat (SCHEDULE, CHAIN, JOINT).
- "The goldworm kernel adapter" is lane GW. "Different sets of weights" are dense v6 (trained), S32 (all drawn: the
  architecture alone) and V6Q32Z (v6's trained skeleton with a drawn object). "Other inference options" are the Rust
  referee (bits), RATCHET's page engine and an f64 composition (to derived tolerances).

## The stake block

```
task: none on GANTT.md (no row holds a learned model read against the beat; open for the research lead)
experiment: study/forward/kernel.key.beat1
registration: KEY-BEAT-1
status: DRAFT 1, not frozen
kind: READ (keys and schedules of keys on states of one trained model computed on the kernel; gates in bits and to derived tolerances)
kernel tier: lane GW, hand-written WebAssembly; a dense MLP slot built as engine/kernel/gwd.wasm (207 pages); the controls on engine/kernel/gw.wasm (126 pages); no device tier
regime: one cloud container (x86-64, 4 threads, 15 GB, no graphics device), Node v22.23.5, rustc, wasm-tools named by version at the build; f32 states, f64 analysis; nice -n 19; nothing timed
witness: StraightLine.step2_three_frames_one_beat
rule.POSITION.answers: GATE-RED | WPE-PERIOD(list) | WPE-NO-PERIOD
rule.TEXT.answers: GATE-RED | TEXT-PERIOD(list) | TEXT-NO-PERIOD
rule.ORDER.answers: GATE-RED | ARCHITECTURE-15 | PERIOD-15 | UNRESOLVED | PERIOD-OTHER(p) | CONFOUNDED(p) | NO-PERIOD
rule.RETURN.answers: GATE-RED | ARCHITECTURE-15 | RETURN-15 | UNRESOLVED | RETURN-OTHER(k) | CONFOUNDED(k) | NO-RETURN
rule.DEPTH.answers: GATE-RED | DEPTH-2 | DEPTH-NOT-2(p)
rule.SCHEDULE.answers: GATE-RED | ARCHITECTURE-15 | MIRROR-15 | PERIOD-15 | UNRESOLVED | PERIOD-OTHER(p) | CONFOUNDED(p) | BLIND | NO-PERIOD
rule.CHAIN.answers: GATE-RED | CHAIN-HOLDS | CHAIN-BREAKS
rule.JOINT.answers: GATE-RED | ARCHITECTURE-15 | BEAT-HELD | BEAT-SPLIT | CONFOUNDED | UNRESOLVED | NO-BEAT
expected: POSITION WPE-NO-PERIOD; TEXT TEXT-PERIOD(list); ORDER NO-PERIOD; RETURN NO-RETURN; DEPTH DEPTH-2; SCHEDULE NO-PERIOD; CHAIN CHAIN-BREAKS; JOINT NO-BEAT
chance: none set; the expected answer is named and the run finds out
weights: dense v6 (model.safetensors, 11,231,288 bytes, RATCHET's vendored copy, read only); controls S32 and V6Q32Z on lane GW (section 4)
text: TinyStories-valid.txt, 19,447,282 bytes; states from outer_val [17,764,697, 19,447,282) only; CAL-1's 129,429 positions for the score gate
windows: 4,096 windows of 256 bytes, start s_j = 17,764,697 + 410 j, j = 0..4095; 16 groups of 256 windows; 4 quarters of 1,024
states: 13 writes x 256 positions x 192 f32 per window; 10,468,982,784 bytes per weight set; one set on disk at a time
runs: run 0 (POSITION and TEXT, no forward pass), then gates, then states, then reads (section 10)
second instrument: the analysis quantities, by a blind author from conformance/omega/KEY_BEAT1_SHEET.md alone (section 9)
rerun: bash engine/kernel/key_beat1/run.sh --part <0|gates|states|reads> --out <run dir> (gates first; stops on a red gate)
cost: counted, not timed (section 10)
frozen at: not frozen
```

## 1. The question, and its edges

**The question.** On GoldWorm v6's own states, computed on the kernel, does Plato's Key fitted within the model have a
fifteen-step period? Does the schedule of its keys along the bytes repeat every fifteen steps, with five-step frames
that are turned copies of one another, as the beat does?

**The thing studied** is the set of keys of one trained model. There are two kinds of step. A byte step is
`x_(w,t) -> x_(w,t+k)` within a 256-byte window at a fixed write `w`. A write step is `x_(w,t) -> x_(w+1,t)` at a fixed
byte. Depth has 12 steps in v6, so depth enters only ORDER and DEPTH, the real-data positive control of SCHEDULE.
**Edges.** In: the 13 residual writes of every byte of 4,096 outer_val windows for three sets of weights; the keys
fitted on them in f64; the position table `wpe` read from the weight file. Out: any other model; TinyStories-train; any
key between two models (KEY-BEAT-3); quality of any kind beyond the score gate.

**Measured and named.** Measured: the state files of named bytes. Named: v6's dense forward pass. They agree because
the dense slot equals its referee in bits (G4), its score sits on CAL-1's bar (G6), and its logits sit nearer RATCHET's
page engine than any planted fault (G7). **Two classes** (M-DEVICE-CLASS): bits for the slot and its Rust referee, the
same f32 operations in the same order; derived tolerances for the page engine and the f64 composition (G6, G7 only).

**What each answer would mean** (the hypotheses the lines separate):

| hypothesis | ORDER | RETURN | SCHEDULE | CHAIN | JOINT |
|---|---|---|---|---|---|
| H0: no beat in v6 (expected) | NO-PERIOD | NO-RETURN | NO-PERIOD | CHAIN-BREAKS | NO-BEAT |
| HM: v6's keys hold the beat | any | any | MIRROR-15 | CHAIN-HOLDS | BEAT-HELD |
| HS: a 15 schedule, frames not turned copies | any | any | PERIOD-15 | any | NO-BEAT |
| HK: one key of order 15 | PERIOD-15 | RETURN-15 | any | any | any |
| HA: the drawn architecture carries it | ARCHITECTURE-15 | ARCHITECTURE-15 | ARCHITECTURE-15 | any | ARCHITECTURE-15 |
| HP: the position table or the text carries it | CONFOUNDED(15) | CONFOUNDED(15) | CONFOUNDED(15) | any | CONFOUNDED |
| HO: another period | PERIOD-OTHER(p) | RETURN-OTHER(k) | PERIOD-OTHER(p) | any | NO-BEAT |
| HB: the schedule read is blind on real data | any | any | BLIND | any | NO-BEAT |

## 2. The spine

witness: `StraightLine.step2_three_frames_one_beat`

`lean/CIRISHolon/StraightLine.lean` lines 142 to 182 and 419 to 476. `Step2` has seven conjuncts. Frame 0 is
`[(0,1), (1,1), (2,2), (1,1), (0,1)]`: five sub-steps `a b c b a` of 1, 1, 2, 1, 1 half-cells. Frame `r` has its axes
turned by `r`. `turn` adds 1 to the axis mod 3 and has order 3. The beat operator is not the identity: it is `+1` or
`-1` at exactly 36 nodes in the zone, `+1` at 14 and `-1` at 22 (`papers/II.md`, line 31). So the kernel's 15 is a
schedule: least period 15, a five-step frame times an order-3 turn, with no frame carried to itself.

| conjunct | Lean | the read on a schedule of keys | where |
|---|---|---|---|
| beat_length | `beat.length = 15` | least repeat period `P_w = 15` | SCHEDULE |
| frame_length | every frame has length 5 | the spectra of `R_t` and `R_(t+5)` equal: `V_w(5) = 0` | SCHEDULE |
| frame_turn | the turn carries frame `r` to frame `r + 1` | equal spectra at lag 5 with unequal matrices at lag 5 | SCHEDULE |
| beat_turn | the turn carries the beat to itself, first frame moved to the end | `V_w(10)` printed | printed |
| frame_not_turned | `(frame 0).map turn != frame 0` | lag 5 is no repeat (implied by `P_w = 15`); `U_w(5)` printed | SCHEDULE |
| frame_axes_differ | on one frame the axes get hops `[1,1]`, `[1,1]`, `[2]` | a key carries no axis label: not read | none |
| beat_axes_alike | on the beat each axis gets four unit hops and one double hop | the composed beat key's spectrum printed | printed |

What this campaign measures that the spine does not prove: whether a trained model's keys hold that schedule. It reads
the object the spine names, the beat as a set of 15 steps whose frames are turned copies, never one step's key as the
beat; ORDER reads one key's own period and is named so. `Step2` carries no hypothesis. G12 constructs its objects as Lean
defines `frame`, `turn` and `beat`, parsed from the Lean file. The Haar reference (Diaconis and Shahshahani 1994) is a
theorem whose hypothesis the reads construct: moments of total order at most `D - 1 = 191` for `p <= 32`. A beat key
that is not the identity is the kernel's own case and does not count against MIRROR-15.

misfits: M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-BAR-FROM-THE-READ, M-SPINE-UNREAD,
M-BOUND-HYPOTHESIS-UNMET, M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-GAUGE-LAUNDER, M-NULL-MISSTAKE,
M-CONTROL-CANNOT-FAIL, M-BASELINE-STARVED, M-SPREAD-OF-A-DETERMINISTIC-SERIES, M-FLOOR-UNSTAKED, M-DEVICE-CLASS,
M-TRUNCATION-AS-ERRORBAR, M-LEGS-SHARE-A-FOOT, M-STALE-INSTRUMENT, M-VERDICT-DROPS-A-STAKE, M-FIRST-VIOLATION-ONLY,
M-VACUOUS-SUCCESS, M-EXIT-DISCRIMINATOR, M-REGIME, M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION,
M-INSTRUMENT-NOT-THE-STATEMENT, M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-WORD-NAMES-THE-WRONG-QUANTITY,
M-SCREEN-SCOPE-UNSTATED, M-PROBE-THE-RESOURCE, M-RESERVE-BREACHED.

Contacts by wording: **M-PLANT-OBS**, **M-PLANT-SECTOR** ("plant", "sector"; section 8). **M-PROVENANCE-OVERREACH**
("sha256"): every digest names the bytes it was taken of (G1, G2, G14). **M-GAUGE-LAUNDER** by shape: a spectrum cannot
see orientation, so SCHEDULE reads the matrices beside the spectra.

**The three relational rows.** *One thing or the set:* the set. SCHEDULE reads the position keys together and their
frames as turned copies; CHAIN holds 15 composed keys against one key over the same 15 bytes; JOINT reads both at one
write. ORDER and RETURN read one key per kind and are named so. *Which reader, kept or fresh:* the model's reader is its
attention with the key/value cache, kept across a window's 256 bytes, fresh at each window (`gw_reset`). The key's
reader is the Procrustes fit, fresh per (write, position, quarter), reading 1,024 windows at once; the chain composes
15 fresh fits against the fit kept across the same 15 bytes. A fresh fit drops the pairing of windows; the twin reads
exactly that. *The joint measured or not:* SCHEDULE with CHAIN at one write (JOINT); the full fit with its 16 group
fits (ORDER, RETURN). The 13 writes and three sets of weights are a table, one quantity to nobody (section 16).

## 3. The producers and arms

**The dense slot (new, bit class).** Dense v6's `mlp.fc` [768, 192] and `mlp.proj` [192, 768] have no slot in lane
GW's traced layout. The slot is a new fragment `engine/kernel/src/g1_goldworm_dense.wat`, built with the lane's
`01_splitmix.wat` and `g0_goldworm.wat` and a new memory fragment `engine/kernel/src/00_memory_gwd.wat` into a
standalone `engine/kernel/gwd.wasm` by a new `engine/kernel/build_gwd.sh` (the form of `engine/kernel/build_gw.sh`).
`gw.wasm` and `kernel.wasm` stay byte-identical. It is the separate instance that section 5 of the lane's spec
recommends for a core that does not fit. Its spec, `engine/kernel/SPEC_GOLDWORM_DENSE.md`, is written from this
section after the freeze and before any read.

*Memory* (from `$HEADGW = 0x10000`): the lane's map unchanged to `0x250000`; `DH`, 768 f32, at `0xAB00` in the spare
`0x5500` bytes; `CORE` at `0x250000`, `0xA90000` bytes, holding 2,757,504 f32 (11,030,016 bytes) in layout order; end
`0xCF0000`, `(memory (export "memory") 207 207)`. No import, no `memory.grow`.

*Layout* (52 tensors, f32, by name): `wte`, `wpe` [256, 192], `ln_f`, then per block `l = 0..5`: `ln1`, `attn.qkv`
[576, 192], `attn.proj` [192, 192], `ln2`, `mlp.fc` [768, 192], `mlp.proj` [192, 768] (443,136 values a block). The
file's 53rd tensor, `head.weight`, is not written: its bytes equal `wte.weight`'s, EXACT (G1), and the output is `wte`.

*The step* (`$gwd_step`, exports named `gwd_*` as the lane's, with its refusals): section 4 of the lane's spec, items
1, 2.1 to 2.6, 3 and 4 unchanged; items 2.7 to 2.10 replaced by the dense MLP:
`DH[u] = DOT(fc[u * 192 ..], xh, 192)` for `u = 0 .. 767`; `DH[u] = GELU(DH[u])`;
`x[i] = x[i] + DOT(fproj[i * 768 ..], DH, 768)` for `i = 0 .. 191`; `STATES[2 l + 2] = x`. Every `DOT` is
`$osum_dot_f32`, left to right from `+0.0`. `GELU` is `$gelu_f32` on `$tanh_f32` and `$exp_f32`. The norms are `$gw_ln`.
No new leaf and no new instruction (G5).

**The referee H-D (bit class).** A new `engine/crates/holon-kernel-ref/src/goldworm_dense.rs`, std only, beside
`engine/crates/holon-kernel-ref/src/goldworm.rs`. `GwDense::step_states` composes the public leaves of
`engine/vendor/trace_engine/src/lib.rs` (`sum_dot`, `ln`, `exp_`, `tanh_`, `gelu`), imported, none transcribed, in the
dense order above. The example `engine/crates/holon-kernel-ref/examples/gwdense.rs` writes logits and the 13 states per
step for a core file and a sequence file. Rust is the referee, not the instrument.

**The f64 composition R64 (tolerance class).** `engine/crates/holon-kernel-ref/examples/gwdense64.rs`: the same
composition in f64 with `f64::exp`, `f64::tanh`, `f64::sqrt` and the same GELU form, from the same f32 core widened
exactly. It is the real function's reference for G6 and G7 and is never compared in bits.

**RATCHET's page engine PE (tolerance class).** RATCHET's committed docs/kindscope/workbench/engine.wasm (digest
`84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d`, read back from the copy) with its `engine.js`,
copied into the run's scratch and run in Node. **Lane GW (bit class)** runs S32 and V6Q32Z on `engine/kernel/gw.wasm`
as committed; its 16 pins are rerun first (G3). **The hosts** (Node, `engine/kernel/key_beat1/`): `host_states.mjs`
resets per window, steps 256 bytes and copies the 13 writes; `cal_score.mjs` scores (G6); `pe_cross.mjs` runs PE (G7).
They do no arithmetic on a state or a logit except the score: `-log2 softmax` in f64, maximum first, index order.

## 4. The sets of weights (cores)

| core | engine | what | why |
|---|---|---|---|
| V6D | `gwd.wasm` | dense v6, the 52 tensors of section 3 as stored | the trained model; every answer is v6's |
| DS | `gwd.wasm` | the dense layout drawn by the lane's draw rule with `SEED_GW` at the dense tensor index | the dense pins of G4, off every trained value |
| S32 | `gw.wasm` | the lane's pin, all drawn | the architecture alone (control; enters ARCHITECTURE-15) |
| V6Q32Z | `gw.wasm` | v6's `wte`, `wpe`, `ln_f`, `ln1`, `qkv`, `proj`, `ln2` as stored; `ut`, `v`, `az`, `ay` drawn; `s`, `s2` zero | v6's trained skeleton with a drawn object (control; printed) |

The draw rule (GW-INFER-1's): `m = at(SEED, (k << 32) | i) >>u 40`, `u = f32(m) * 2^-23 - 1`; `wte`, `wpe`, `az`, `ay`
times `2^-2`; `qkv`, `proj`, `ut`, `v`, `fc`, `fproj` times `2^-3`; `s`, `s2`, norm biases times `2^-5`; norm weights
`1 + u * 2^-3`. `SEED_GW = 0x474F4C44574F524D`, `SEED_GI = 0x4757494E46455231`. V6Q32Z maps v6's tensors as RATCHET's
abg_export.py lines 58 to 67 do, draws with `SEED_GI` at each tensor's own index, `q = 32`, atoms 192, and sets `s`,
`s2` to `+0.0`. The core digests are committed alone after the freeze, before any state is computed. Nothing is fitted.

## 5. Text and windows

TinyStories-valid.txt in the run's scratch, 19,447,282 bytes, sha256
`94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4`, RATCHET's recorded hash. v6 trained on
`[0, 17,502,553)`; inner_val `[17,502,553, 17,764,697)`; outer_val `[17,764,697, 19,447,282)` is held out. **Only
outer_val is read for states.** TinyStories-train is not used; its bytes 84,000,000 to 89,999,999 are not touched.

**The windows.** Window `j = 0 .. 4095` is the 256 bytes `[s_j, s_j + 256)` with `s_j = 17,764,697 + 410 j`. The last
starts at 19,443,647 and ends at 19,443,903, within outer_val. Windows do not overlap: 154 bytes lie between two. Each
window is one fresh context: `gw_reset`, then positions 0 to 255. **Groups** `g = floor(j / 256)`: 16 contiguous groups.
**Quarters** `q = floor(j / 1024)`: 4 contiguous quarters of 1,024 windows (`5.3 D` pairs per position key). **The
twin** of any key takes its `y` from window `j + 2048 mod 4096`: same positions, same writes, another window. It is
the key's shuffled-pair null: only the pairing of windows changes.

**Centring.** Every state is centred by the mean, over the fit's windows, of the states at the same position and the
same write. This removes `wpe`'s mean path and the mean ring of positions (`conformance/reasoning/FOLD_THEORY.md`, line
15: "Stages 2 to 10, a ring, and the ring is a clock").

**CAL-1's protocol (the score gate only).** As RATCHET's PREREG_CAL1.md and the model's eval_results.json state it:
positions `p_k = 17,764,705 + 13 k`, 129,429 of them (last 19,447,269); one causal window per block of 16 consecutive
positions, reading `[max(17,764,697, last + 1 - 256), last + 1)`; target `p` scored from the logits at input offset
`p - w_start - 1`; the metric is the mean of `-log2 p(true byte)`.

## 6. Rules (exactly one answer per line: the first that applies, in the order written)

**Definitions, all in f64.** A key is fitted on centred pairs as in the reading above; `D = 192`; `eta_p` is 1 for even
`p`, 0 for odd. `def(p) = D - tr R^p`; weighted, `def_w(p) = D (1 - tr(R^p Sigma_a) / tr(Sigma_a))`.
`m(A, B) = 1 - tr(A^T B) / D` reads matrices; `d(A, B) = mean_j (theta_A,j - theta_B,j)^2` over sorted eigenphases in
`[0, pi]` reads spectra and is basis-free.

**The half-step rule.** A key returns at `p` when `def(p) <= def(1) / 4` and `def_w(p) <= def_w(1) / 4`. For a key of
one angle `phi`, `1 - cos(phi / 2) >= (1 - cos phi) / 4`, so a return lies within half a step of a whole number of
turns, and `p` is the nearest whole period. **The Haar reference** `z(p) = (tr R^p - eta_p) / sqrt(p)` is printed and
decides nothing (M-SPREAD-OF-A-DETERMINISTIC-SERIES): a key's comb is deterministic given its fit. Any return implies
`tr R^p >= D / 2`, so `z >= 16.8`. Under Haar with `|tr R| <= 12`, a return needs `tr R^p - eta_p >= 140`; the fourth
moment `3 p^2` (exact, total order `4p <= D - 1`) bounds that by `3 * 32^2 / 140^4 = 8.0e-6` per comparison.

**Noise and replication.** Noise enters by the fits. ORDER and RETURN fit every key on the full data and on each of the
16 groups; an answer stands only if all 17 fits give it, else UNRESOLVED. SCHEDULE, CHAIN and DEPTH read differences
across quarters, unbiased when two keys are equal. Every 15-answer needs its twin to read none, else UNRESOLVED
(M-NULL-MISSTAKE). The twin keeps every position, lag and write; only the window changes (M-BASELINE-STARVED).

**Bars from counts** (M-BAR-FROM-THE-READ), one-sided normal quantiles at family level 0.01: SCHEDULE `z_S = 5.3149`
(187,380 tests: 12 writes x (7,821 + 7,316 + 478)); CHAIN `z_C = 4.4954` (12 x 240 = 2,880); write 0's stationarity
`z_0 = 3.9473` (253); DEPTH `z_D = 3.5293` (48); TEXT `3.4119` (31); the Haar sampler `3.4205` (32). ORDER: 25 keys x
31 values of `p` = 775 comparisons, family at most `775 x 8.0e-6 = 0.0062`. RETURN: 13 writes x 31 lags = 403,
family at most 0.0032. The share bar 0.8 sits midway between 1 and 0.6, the beat's largest share below 15 under this
rule (0.599 at lag 11 on paper: equal sub-steps at 6 of 15 places in Lean's list, plus strict returns).

**Confounds.** A byte answer at writes 1 to 12 at period `p` reads CONFOUNDED(p) when `p` is in POSITION's list, in
TEXT's list (ORDER and RETURN), or is write 0's own answer on the same rule. Write 0 is `wte[b] + wpe[t]`: it carries
the text and the position table and nothing the blocks compute.

**Rule POSITION (run 0).** On `wpe`, rows centred: `Pw(p) = sum_c |sum_t w_(t,c) exp(-2 pi i t / p)|^2 / (256 sum
|w|^2)`, `p = 2..33`. `p` in 3..32 is listed when `Pw(p)` exceeds `Pw(p - 1)`, `Pw(p + 1)` and `Pw(p)` of all 3,100
row-permuted tables (SplitMix64, `0x4B42504F53495431`; 30 x 1/3,101 = 0.0097). 1. GATE-RED (G0, G1, G13). 2.
WPE-PERIOD(list). 3. WPE-NO-PERIOD.

**Rule TEXT (run 0).** On the 4,096 windows' bytes: `A(k)`, the share of in-window pairs `(t, t + k)` with equal bytes,
`k = 1..33`. A lag `k` in 2..32 is listed when `A(k) - max(A(k - 1), A(k + 1)) > 3.4119 SE_k`, with
`SE_k = sqrt(2 A(k) (1 - A(k)) / (4096 (256 - k)))`. 1. GATE-RED: G2 or G13 red. 2. TEXT-PERIOD(list). 3. TEXT-NO-PERIOD.

**Rule ORDER (one key's own period).** Keys: pooled byte keys at lag 1 at writes 0 to 12 (positions 1 to 254) and the
12 adjacent depth keys `x_(w,t) -> x_(w+1,t)`, on V6D and S32, both forms. `p*` is the least `p` in 2..32 at which a key
returns, 0 for none. Per key: UNRESOLVED (fits disagree, or the twin returns); CONFOUNDED(p*); PERIOD-15 (`p* = 15`);
PERIOD-OTHER(p*); NO-PERIOD (`p* = 0`). `tr R^3`, `tr R^5`, `tr R^15` printed side by side. Write 0's key enters only as
the confound. The line, over V6D's keys at writes 1 to 12 and the depth keys: 1. GATE-RED: a gate of section 8 red. 2.
ARCHITECTURE-15: a key reads PERIOD-15 and S32's same key reads PERIOD-15. 3. PERIOD-15 (named). 4. UNRESOLVED. 5.
PERIOD-OTHER(p) (the least; all listed). 6. CONFOUNDED(p). 7. NO-PERIOD.

**Rule RETURN (the state comes back).** At each write, the direct lag keys `R_k`, `k = 1..33`, pooled over positions.
`r(k) = tr R_k / D`; `h(k) = r(k) - max(r(k - 1), r(k + 1))`. `k` in 2..32 is in `K` when `h(k) > 0`, `h(k)` exceeds
the twin's `h(k)`, and `def(k) <= def(1) / 4` in both forms (with `R_1`'s deficits), on the full fit and all 16 group
fits. Per write: UNRESOLVED when the fits disagree; CONFOUNDED(k); RETURN-15 when the least member of `K` is 15;
RETURN-OTHER(k); NO-RETURN when `K` is empty. The line takes ORDER's order with these words.

**Rule DEPTH (the real-data positive control).** The 12 depth keys `D_w`, per quarter. The repeat rule of SCHEDULE with
`w` for `t`, lags 1 to 4, shares over `w = 0..7`, unit from `nu` over `w`, bar `z_D`. The least period `P_D` is the
least `p` in 1..3 with share at least 0.8 (7 of 8). 1. GATE-RED. 2. DEPTH-2 when `P_D = 2`. 3. DEPTH-NOT-2(P_D).

**Rule SCHEDULE (the mirror of Step 2).** Writes 1 to 12 (write 0 is G11). Position keys `R_t^q`, byte `t` to `t + 1`,
`t = 1..254`, per quarter, quarters mod 4. Position 0 is left out: its state is a function of one byte.

- **Statistics, 1,024 windows a quarter.** `delta_t(p) = avg_q [ m(R_t^q, R_(t+p)^(q+2)) - (m(R_t^q, R_t^(q+1)) +
  m(R_(t+p)^q, R_(t+p)^(q+1))) / 2 ]`, unbiased under equality. Null `nu_t = avg_q [ m(R_t^q, R_t^(q+2)) -
  m(R_t^q, R_t^(q+1)) ]`; unit `s_w = 1.4826 median_t |nu_t|`. `eps_t(p)`, `nu^e_t` and `s^e_w` the same with `d`.
- **Repeat.** `unequal(t, p)`: `delta_t(p) > z_S s_w`. `repeat(t, p)`: not unequal, or `delta_t(p - 1) - delta_t(p)` and
  `delta_t(p + 1) - delta_t(p)` both exceed `2 z_S s_w`. The share `S_w(p)` is the share of `t` in `1..254-p` with
  `repeat(t, p)`. `P_w` is the least `p` in 1..32 with `S_w(p) >= 0.8`; none gives `P_w = 0`. `U_w(5)`, the count of
  `unequal(t, 5)`, is printed.
- **Spectra.** `V_w(5)` counts `t` in 1..239 with `eps_t(5) - eps_t(15) > 2 z_S s^e_w`; `V_w(10)` likewise, printed.
  The composed beat key's distance from the identity, `1 - tr(C_t) / D`, is printed per write and decides nothing.
- **Per write.** 1. GATE-RED. 2. NO-PERIOD when `P_w` is 0 or 1. 3. CONFOUNDED(P_w) when `P_w` is in POSITION's list or
  is write 0's own `P`. 4. MIRROR-15 when `P_w = 15` and `V_w(5) = 0`. 5. PERIOD-15 when `P_w = 15`. 6.
  PERIOD-OTHER(P_w). A 15 answer needs its twin to read NO-PERIOD, else UNRESOLVED.
- **The line.** 1. GATE-RED. 2. ARCHITECTURE-15: a write reads MIRROR-15 or PERIOD-15 and S32's same write reads the
  same. 3. MIRROR-15 (writes named). 4. PERIOD-15. 5. UNRESOLVED. 6. PERIOD-OTHER(p). 7. CONFOUNDED(p). 8. BLIND: every
  write reads NO-PERIOD and DEPTH reads DEPTH-NOT-2. 9. NO-PERIOD.

**Rule CHAIN (the joint, measured).** At writes 1 to 12, for `t = 1..240`: `C_t^q = R_(t+14)^q ... R_t^q` and the
direct key `K_t^q` fitted on `(x_(w,t), x_(w,t+15))`. `chi_t = avg_q [ m(C_t^q, K_t^(q+2)) - (m(C_t^q, C_t^(q+1)) +
m(K_t^q, K_t^(q+1))) / 2 ]`; null `mu_t = avg_q [ m(K_t^q, K_t^(q+2)) - m(K_t^q, K_t^(q+1)) ]`; unit
`s_C = 1.4826 median_t |mu_t|`. A break at `t` is `chi_t > z_C s_C`; `B_w` counts breaks. `W` is the set of writes
reading MIRROR-15 or PERIOD-15, else writes 1 to 12. 1. GATE-RED. 2. CHAIN-HOLDS when some write of `W` has `B_w = 0`
(named). 3. CHAIN-BREAKS.

**Rule JOINT (the beat as a set).** 1. GATE-RED. 2. ARCHITECTURE-15 when a MIRROR-15 write is shared with S32. 3.
BEAT-HELD when some write reads MIRROR-15 and `B_w = 0`. 4. BEAT-SPLIT when some write reads MIRROR-15. 5. CONFOUNDED
when some write reads CONFOUNDED(15). 6. UNRESOLVED when some write reads UNRESOLVED. 7. NO-BEAT.

The controls' answers (S32 and V6Q32Z, every rule) are printed beside V6D's; only S32 enters a rule. An answer of
NO-PERIOD, NO-RETURN or NO-BEAT is an absence read on this protocol (M-ABSENCE-CLAIMED-OF-A-STRUCTURE): it lists the
window rule, the centring, the lags 1 to 32, the forms and the writes it was read on.

## 7. The analysis program (Node `.mjs`, f64)

`engine/kernel/key_beat1/`: `kb_io.mjs` (header, tensors by offset, state files as `Float32Array` views, `node:crypto`
digests), `kb_linalg.mjs`, `kb_keys.mjs`, `kb_reads.mjs`, `kb_haar.mjs`, `kb_synth.mjs`, `kb_gates.mjs`, and
`engine/kernel/key_beat1/run.sh`. Up to 4 `worker_threads`, one per write. No package.

- **Products and sums.** Row-major `Float64Array`, every sum in index order from `+0.0`. Two passes per key: the
  per-position means, then `M`, `Sigma_a`, `Sigma_b` over windows in `j` order, positions in `t` order.
- **Procrustes through a symmetric eigen solver.** `S = M^T M`; cyclic Jacobi on `S` (row pairs in order, Rutishauser's
  rotation, the exit test off-diagonal Frobenius norm `<= 2^-52 ||S||_F`). After 64 sweeps without meeting it the
  solver throws: an error, never a result (M-EXIT-DISCRIMINATOR). `R = M V diag(lambda^-1/2) V^T`. A key whose
  `lambda_min / lambda_max < 2^-40` is refused. `det R` by LU with partial pivoting; its sign printed.
- **Combs.** `P_1 = R`, `P_(p+1) = P_p R`, `p` to 33; `tr P_p` and `tr(P_p Sigma_a)`.
- **Eigenphases.** For orthogonal `R`, `(R + R^T) / 2` has eigenvalues `cos theta_j`. Jacobi on it, clipped to
  `[-1, 1]`, `theta = acos`, sorted. `sum_j cos(p theta_j) = tr R^p` for every `p` (G10).
- **Haar draws.** Gaussian entries by Box-Muller from SplitMix64 (`0x4B45594841415231`), Householder QR, then
  `Q diag(sign diag R)` (Mezzadri's fix). 4,000 draws at `D = 192`.
- **Output.** JSON lines, every number in hex beside decimal; `kb_reads.mjs` applies the words to printed quantities.

## 8. Gates, each with a planted fault it must convict

Every gate prints every row and every red row (M-FIRST-VIOLATION-ONLY) and its count of items compared
(M-VACUOUS-SUCCESS). A red gate means no rule it serves is read. Every plant is a change to a copy, never to a committed
file. A plant FAILS (the gate is red and the step stops) if the gate does not convict it. Each plant names where it is
nonzero in: the sector it acts on, with its count printed before the gate that reads it first runs. A plant whose count
is zero is replaced before that gate runs (M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS).

- **G0 instrument.** Every host, fragment and comparer equals by sha256 the instrument commit's list; EXACT. Plant P0:
  one byte appended to a copy of `engine/kernel/key_beat1/run.sh`; G0 fails if 0 files differ. Nonzero in: that file.
- **G1 weights.** model.safetensors: 11,231,288 bytes, sha256 as RATCHET records it, a 4,656-byte header listing 53 F32
  tensors, `head.weight` equal to `wte.weight`; the V6D core 11,030,016 bytes with its committed sha256; EXACT. Plant
  P1: one flipped bit in a copy of the core; G1 fails if it does not refuse (1 digest differs). Nonzero in: that bit.
- **G2 text provenance.** The text's size and sha256 as section 5; the 4,096 starts by rule; the host's read log holds
  no byte below 17,764,697 and none at or above 19,447,282; EXACT. Plant P2: the range shifted by one byte (every start
  minus 1); the read log then holds 1 byte below outer_val; G2 fails if it passes. Nonzero in: window 0's first byte.
- **G3 the lane.** `gw.wasm` reruns its 16 pins equal to `engine/kernel/pinsgw.json`; S32's and V6Q32Z's digests equal
  the committed ones; EXACT. Plant P3: an atom index off by one in a copy of `g0_goldworm.wat`; G3 fails if 0 pins
  differ. Nonzero in: every pin that reads that atom.
- **G4 the dense slot against its referee.** `gwd.wasm` and H-D write equal logits and 13 states, bit for bit, on V6D
  and DS by 4 sequences (8 pins, `engine/kernel/pinsgwd.json`) and on V6D's 32 windows `j = 0, 128, ..., 3968`; EXACT.
  Plant P4a: the `fc` sum run from index 191 down to 0; G4 fails if no logit differs; H-D prints the count on DS before
  G4 runs. Plant P4b: `fproj` read with stride 192 in place of 768; G4 fails if fewer than 192 state values differ at
  write 2. Nonzero in: every MLP write.
- **G5 regime.** `gwd.wasm`: no import, no `memory.grow`, `(memory 207 207)`, only admitted instructions; `gw.wasm` and
  `kernel.wasm` rebuild byte-identical; wasm-tools installed by version and recorded; EXACT. Plant P5: a `memory.grow`
  in a dead function of a copy (1 instruction); G5 fails if it passes. Nonzero in: the module.
- **G6 the score on CAL-1's protocol.** Positions 129,429, first 17,764,705, last 19,447,269, EXACT; V6D's score on the
  kernel within `|score - 1.007349040| <= 1e-3`, CAL-1's bar C1; R64's printed beside. Plant P6a: the output table
  zeroed, every logit `+0.0`, the score 8.000 bits. Plant P6b: the clamp at 17,764,697 removed, the first window starts
  at 17,764,645, 52 bytes below outer_val. G6 fails if either passes. Nonzero in: every scored row; the first window.
- **G7 RATCHET's page engine.** On G4's 32 windows the largest logit distance `d(K, PE)` is at most a tenth of the least
  of three planted distances (M-FLOOR-UNSTAKED's factor of ten): (a) R64 with the erf GELU against R64; (b) block 5's
  `fc` row 0 negated; (c) `wpe` rows 0 and 1 swapped. `d(K, R64)` printed. Plant P7: PE given copy (c); G7 fails if it
  passes. Nonzero in: every logit from position 0 on.
- **G8 Haar sampler.** 4,000 draws, `p = 1..8`: mean of `tr R^p` within `3.4205 sqrt(p / 4000)` of `eta_p`, variance
  within `3.4205 p sqrt(2 / 3999)` of `p` (16 two-sided tests). Plant P8: QR without the sign fix, mean trace near -7.8,
  `z` near -493; G8 fails if it passes. Nonzero in: every draw with a negative diagonal entry in `R`.
- **G9 Procrustes recovery.** `R0` = 96 planes turned by 24 degrees; 4,096 Gaussian `x` with `y = R0 x`: `max |R - R0|
  <= D^2 eps_64 = 8.2e-12`. With noise `2^-8`, `m(R, R0)` printed. Plant P9: the solver returns `V U^T`, which gives
  `R0^T`, `max |R0^T - R0| = 2 sin 24 degrees = 0.8135`; G9 fails if it passes. Nonzero in: every plane.
- **G10 eigen solver and two combs.** For every decomposition `max |V Lambda V^T - S| <= 2^-40 max |S|` and
  `max |V^T V - I| <= 2^-40`, 0 refusals; on every key `|tr R^p - sum_j cos(p theta_j)| <= 1e-8` for `p = 1..33`
  (`p^2 D^2 eps_64 = 8.4e-9` at 32). Plant P10a: the Jacobi sine's sign flipped; G10 fails if no reconstruction is
  refused. Plant P10b: phases doubled (`cos(2 p theta)`); G10 fails if it passes. Nonzero in: every rotation; every `p`.
- **G11 write 0 is stationary (real-data null).** V6D's write-0 keys read `U_0(1) = 0`: no `t` in 1..253 with
  `delta_t(1) > z_0 s_0`, `z_0 = 3.9473`. Plant P11: a fixed Haar rotation applied to copies of write 0's states at even
  positions; keys then alternate and `U_0(1) = 253`; G11 fails if it passes. Nonzero in: every position pair.
- **G12 recovery of the spine's beat (positive controls).** G12(0): `kb_synth.mjs` parses `frame 0`, `turn` and `beat`
  from `lean/CIRISHolon/StraightLine.lean` and checks the seven conjuncts on its parsed lists, EXACT. Plant P12-0: the
  parser reads `(2,1)` for `(2,2)`; G12(0) fails if the hop conjuncts still hold. Nonzero in: frame 0's third sub-step.
  Synthetic states: 4,096 windows, `x_0` Gaussian, `x_(t+1) = R_t x_t + 2^-8 e_t`, `D = 192` as 64 blocks of three
  axes, sub-step `(a, n)` turning block `b` by `n phi_b` about axis `a`, `phi_b` drawn in `[pi/8, 3 pi/8)`
  (`0x4B45594245415431`). BEAT (Lean's beat) must read MIRROR-15, CHAIN-HOLDS, BEAT-HELD. SYN-13 (the first 13
  sub-steps in turn) must read PERIOD-OTHER(13), SYN-5 (frame 0 unturned) PERIOD-OTHER(5), both NO-BEAT. SYN-MOVED
  (frame 1's double hop moved to its second place) PERIOD-15. SYN-17 (the beat and two more sub-steps)
  PERIOD-OTHER(17). SYN-ONE (a Haar key per position) and SYN-DRIFT (`R_t = exp(0.01 t A) K0`) NO-PERIOD.
  SYN-BEAT-DRIFT (the beat times that drift) `P_w = 15`. Plant P12-chain: the composition reversed on BEAT must read
  CHAIN-BREAKS. Carriers on copies of V6D's write 0, after G11 is green: `x'_t = G_t x_t`, `G_t = Q^r E_s`,
  `s = t mod 5`, `r = (t div 5) mod 3`, `E_s` frame 0's sub-step `s`, `Q` the axis turn in every block. The beat
  carrier must give `P_w = 15` with `V_w(5) = 0`; the moved carrier `P_w = 15` with `V_w(5) > 0`; the 13 carrier
  `P_w = 13`; the unturned carrier `P_w = 5`. Return carriers on copies of V6D's writes 6 and 12:
  `x' = x + a B_(t mod 15) x0_j`, `B_s` the beat's first `s` sub-steps, `x0_j` Gaussian per window, `a` 1,024 times the
  write's state rms (printed after the states are written, before any read); each must give least member of `K` 15.
  Each case fails if its read differs. Nonzero in: every position key of each schedule; every position carried.
- **G13 the period reads on synthetic inputs.** ORDER and RETURN on stationary keys (96 planes): 24 degrees, 24.5
  degrees, harmonics `2 pi k / 15` and the 120/72-degree mixture must read `p* = 15`; 72 degrees 5; 120 degrees 3; 23
  degrees 16; harmonics over 13 13; 12 degrees 30; a Haar key and a slow key (0.05 rad) 0. DEPTH: two keys alternating
  must read DEPTH-2; a Haar key per step DEPTH-NOT-2(0); a 3-cycle DEPTH-NOT-2(3). POSITION: rows
  `cos(2 pi t / 15) u + 0.1 g_t` must read WPE-PERIOD(15); Gaussian rows WPE-NO-PERIOD. TEXT: a 7-byte word repeated
  with 10 % of bytes redrawn must list 7; drawn bytes TEXT-NO-PERIOD. Plant P13: the DFT's frequency taken as
  `1 / (p + 1)`; G13 fails if the cosine table still reads 15. Nonzero in: every `p`.
- **G14 state files.** Each of 13 files per set is 805,306,368 bytes; its sha256 and 4,096 per-window digests at
  reading equal those at writing; no non-finite value; EXACT. Plants P14a, one flipped bit (1 window differs), and P14b,
  windows 1 and 2 swapped (2 differ); G14 fails if either passes. Nonzero in: that bit; those two windows.
- **G15 the second instrument.** On V6D's keys at writes 0, 6, 12 and G12's sets, the blind author's quantities equal
  the instrument's: key entries within `8 D u kappa` (`u = 2^-53`, `kappa` `M`'s singular value ratio, printed per key),
  traces within `8 p D^2 u kappa`, distances within `16 D u kappa`, answer words EXACT. Plant P15: `m` with `tr(A B)`
  for `tr(A^T B)`; G15 fails if it passes. Nonzero in: every non-symmetric pair.

## 9. The second instrument, by a blind author

`PROCESS.md` rules 2 and 3. A separate session started outside the repository, given
`conformance/omega/KEY_BEAT1_SHEET.md` alone, logging every file it opened. **The sheet's box:** inputs, state files
(`[N][256][192]` f32), schedule files (per step 64 block rotations, axis and angle) and hex seeds; quantities, centring,
the cross-covariance, its polar factor, `det`, the scale, `tr R^p` and `tr(R^p Sigma) / tr(Sigma)` for `p = 1..33`,
sorted eigenphases, `m` and `d`, cross-quarter differences and median-absolute units, shares over positions, the twin's
window shift, Haar draws and moments, the power of a table at whole periods with row permutations, byte agreement at
lags; outputs, JSON lines in hex and decimal. The sheet gives no value, names no model, says no period or lag matters,
states no bar, no answer word and not the rule under test. Schedule files are named A to H; the instrument holds the
map. Its gate is G15. It shares with the instrument only the sheet and the state files (M-LEGS-SHARE-A-FOOT).

## 10. Runs, order and cost

**Order.** 0. The freeze; the instrument commit (with the sheet and the dense spec); the core digests alone. 1. Run 0:
G0, G1, G2, G13, POSITION and TEXT (no forward pass). 2. G3, G5, G4, G6, G7, G8, G9, G10, G12 on synthetic states. 3.
V6D's states with G14 at writing and reading; G11; G12's carriers; DEPTH; G15; every read; the files deleted. 4. The
same for S32, then V6Q32Z. 5. `conformance/omega/KEY_BEAT1_RESULTS.md`, every answer with its evidence path, then an
independent read on a different model before any headline.

**Work, counted.** Per set 1,048,576 bytes stepped, about 3.0e6 multiply-adds a byte; the score gate about 2.07e6 bytes
on the kernel and on R64. Per write: 254 x 4 position keys, 33 x 17 lag keys, both with twins, and 240 x 4 lag-15 keys
and chains of 14 products; each key `192^2` multiply-adds a pair and two Jacobi decompositions of order 192.

**Resources.** `nice -n 19`, at most 4 threads, at most 15 GB of memory: reads run in three passes per write (position
keys with twins, 1.80 GB of accumulators; lag and group keys, 0.50 GB; chain keys, 0.85 GB), so a worker holds at most
1.80 GB and one state file of 0.81 GB, and four workers at most 10.5 GB. **Disk:** 54 GB free now; the floor is 30 GB.
One set of states takes 10,468,982,784 bytes; three are never on disk together. Each set is deleted after its reads,
regenerable bit for bit (G14's digests). Synthetic sets live in memory. A disk probe runs before every part that
writes; a part that would take free disk below 30 GB stops first (M-PROBE-THE-RESOURCE). No time is taken or recorded;
GW-INFER-1's sealed times stay sealed.

## 11. Kills, and what counts as a surprise

- **K1.** G4 red after one amendment: the dense slot is not built; every rule reads GATE-RED.
- **K2.** G6 or G7 red: the kernel's dense v6 is not the model; every rule reads GATE-RED.
- **K3.** G12 or G13 red: the analysis does not see the spine's beat on states built from it; every rule GATE-RED.
- **K4.** Free disk below 30 GB with states unwritten: the run stops and resumes by part, never with fewer windows.
- **K5.** Gates green and JOINT NO-BEAT with ORDER NO-PERIOD and RETURN NO-RETURN: the fifteen-step key is killed for
  GoldWorm v6 on this protocol. KEY-BEAT-2 and KEY-BEAT-3 read their own models. The surprise is MIRROR-15 at a write of
  V6D with S32 reading otherwise; KEY-BEAT-3's new-seed GoldWorms are its replication, staked on their own.

## 12. Seen before this was written (all of it)

None of it sets a bar. Nothing of v6's weights or states has been seen.

1. **The record** (the scout's file, four readers with sources): Plato's Key's paper (no spectrum or period of `R`; no
   map within one model); RATCHET's READ-1 (the map between depths at position 127); CAL-1 (target 1.007349040, tanh
   1.007349038, erf 1.007342959, bar 1e-3, page engine 1.007349096); HOLD.md; `conformance/omega/KEY_BEAT1_READ.md`.
2. **The Haar simulation** (the session's, `n = 48`, 1,500 draws): means 0.026, 1.040, 0.052, 0.915, 0.047, 0.885,
   -0.150, 0.956 and variances 0.968, 2.115, 3.018, 3.947, 5.049, 5.797, 6.907, 7.841 for `p = 1..8`.
3. **The text's hash** above; **v6's config** (6 blocks, width 192, 4 heads, context 256, tied output); **the weight
   file's JSON header**, read with no tensor loaded (4,656 bytes, 53 F32 tensors, 2,806,656 values).
4. **The Qwen RoPE ladder** (KEY-BEAT-2's confound): rope_theta 1e6, pair 4 at a period of 14.90 positions.
5. **The judges' text disclosure** (byte agreement on outer_val, strict peaks at lags 4, 9, 12, a small one at 15; TEXT
   reads it on the staked windows); three drafts and two judges' reports of this stake; FOLD_THEORY's clock.
6. **This synthesis's paper arithmetic**, in scratch, on synthetic matrices and draws only, off every model. Schedules
   noise-free, seeds 1 and 2, 254 keys: BEAT `P = 15`, largest share below 15 0.599 (at lag 11), `V(5) = 0`, median
   `m(5)` 0.375 to 0.387; SYN-13 13; SYN-5 5; SYN-MOVED 15 with `V(5) = 64`; SYN-17 17 (largest share below 0.647);
   SYN-ONE 0 (largest share 0.346 to 0.393; `V(5)` 112 to 118); SYN-DRIFT 0; SYN-BEAT-DRIFT 15 (largest share below
   0.665 at drift 0.01, 0.731 at 0.002). The reversed chain sits at `m` 0.5523 to 0.5865 at every position; the beat
   key at `1 - tr / D` 0.8425 to 0.8635. Carriers: beat 15 with `V(5) = 0`; moved 15 with `V(5) = 95`; 13; 5; write 0
   bare 1. Return carrier `K = {15, 30}`, `h(15)` near 1.0, off-15 `r` from -0.008 to 0.009. The stationary keys' `p*`
   as G13 states. The QR without the sign fix: mean trace -7.79 over 400 draws.

## 13. Taken as generated, for the strengthening pass

CAL-1's numbers, READ-1, the scout's facts, the judges' text disclosure and `engine/kernel/GOLDWORM_LANE_LOG.md` are
taken as true when written. G3 and G5 rerun what this campaign uses from the lane.

## 14. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what in this stake stops it |
|---|---|---|---|
| M-SPINE-UNREAD | read the object the spine names | staking a lone step key's period as the beat | section 2's conjunct table; SCHEDULE, CHAIN, JOINT |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED | read the set; measure the joint | answering from ORDER; SCHEDULE and CHAIN apart | the mirror is SCHEDULE's; JOINT reads it with CHAIN at one write |
| M-READER-LEFT-OUT | name the reader, kept or fresh | the cache and the fit treated as outside | section 2's second row; the twin reads what a fresh fit drops |
| M-BAR-FROM-THE-READ | no bar from the read | bars set after seeing statistics | bars from counts and from Lean's list, section 6 |
| M-BOUND-HYPOTHESIS-UNMET, M-SPREAD-OF-A-DETERMINISTIC-SERIES | construct the hypotheses; a comb has no noise | Haar `z` past its range, read as significance | order at most `D - 1`; `z` printed; noise by groups and quarters |
| M-GAUGE-LAUNDER | a basis-free observable cannot see orientation | spectra alone read as the mirror | `V_w(5)` read beside the matrix repeat rule |
| M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL | plants on the carrier of record, nonzero where they act, able to fail | plants only on synthetic states | G11 and G12's carriers on V6D's writes; counts first; each case names its word |
| M-NULL-MISSTAKE, M-BASELINE-STARVED | stake the null on the quantity read, with the method's history | a null of fewer lags or positions | the twin: the same key, every position, lag and write, other windows |
| M-FLOOR-UNSTAKED | a read below ten times its floor is void | G7 with no floor | G7's tenth of the least planted distance |
| M-DEVICE-CLASS, M-TRUNCATION-AS-ERRORBAR | two classes; no tolerance from a record | the page engine held in bits | G4 in bits; G6 on CAL-1's bar; G7 derived |
| M-LEGS-SHARE-A-FOOT, M-EXIT-DISCRIMINATOR | name what two legs share; an exit by count is no result | shared code; Jacobi at its sweep count | the sheet and the state files only; it throws |
| M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT | a digest names its bytes; results stand on committed files | naming a file by role | G0, G1, G2, G14; results under `conformance/omega/` |
| M-VERDICT-DROPS-A-STAKE, M-FIRST-VIOLATION-ONLY, M-VACUOUS-SUCCESS | every rule answered; every red row; counts | a quiet line | eight answers, every gate row, every count |
| M-INSTRUMENT-NOT-THE-STATEMENT | measure the object named | v6's question answered on traced cores | the statement is V6D's; S32 and V6Q32Z are controls |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-WORD-NAMES-THE-WRONG-QUANTITY | an absence lists its protocol; a word names its quantity | "no period" said bare; "step" for bytes and writes alike | section 6's last paragraph; byte steps, write steps and sub-steps named apart |
| M-REGIME, M-PROBE-THE-RESOURCE | a number carries its regime; probe what the run needs | a full disk mid-write | the stake block's regime; the disk probe |
| M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION | a quantity separates; every region a branch | a bar beside a cell | section 19 |
| M-SCREEN-SCOPE-UNSTATED, M-RESERVE-BREACHED | state a search's scope; keep off a held line | TinyStories-train read | section 15's scope; train bytes 84,000,000 to 89,999,999 untouched |

Considered and judged not to apply: M-VOLUME-SCALE (no grid), M-INEQUALITY-READ-AS-EQUALITY (no prose bound stated as
an equality), M-REFEREE-FIT-FORM (nothing is fitted to a limit).

## 15. Credits and prior art

Searched in `PRIOR_ART.md` (2026-12-21: Procrustes, Plato, Haar, Diaconis, eigenphase, Floquet, GoldWorm): no row; its
one Haar mention is Haar-random states. Credited: Plato's Key, Cheng, Liu, Sul, Baig, Yau and Ré (Hazy Research and
Stanford, 2026-11-25); Procrustes, Schönemann (1966); Haar trace moments, Diaconis and Shahshahani (1994); the sign fix,
Mezzadri (2007); Jacobi in Rutishauser's form; GoldWorm v6, Gold Lab (MIT); RATCHET (AGPL-3.0) for READ-1, CAL-1 and
the page engine; TinyStories, Eldan and Li (arXiv:2305.07759); SplitMix64, Steele, Lea and Flood (2014). Rows are the
research lead's.

## 16. What it does not claim

Any key between two models; any model but v6; quality beyond the score gate; TinyStories-train; a certificate for the
dense slot beyond G4's equality; the 13 writes and three sets of weights as one quantity (a table); that a period read on
outer_val windows of 256 bytes holds on other text or longer context. Nothing is written in RATCHET.

## 17. Open for the research lead

- The reading of the lead's words; whether RATCHET's hold covers reading v6 and running the page engine read only.
- The family level 0.01 behind every quantile, and the share bar 0.8 (the one number set by a midpoint).
- Whether early positions (small `t`, short context) are read with the rest or apart.
- Installing wasm-tools in the container (it is not installed; `engine/kernel/build.sh` uses it).
- Whether V6Q32Z's answers enter a rule or stay printed.
- No row of `GANTT.md` holds this work.

## 18. After the freeze, in this order

The instrument commit; the digests commit; G0 to G15 with plants, every red row recorded; run 0; states; reads; the
results file; the independent read; Study records in `study/forward/kernel.key.beat1/`; `CAMPAIGNS.md` in the batch.

## 19. The pre-review block

Paper values: section 12 item 6 and the stated arithmetic. Whole numbers (`p*`, `P_w`, `P_D`, counts) take half-integer bars.

```prereview
[
{"kind": "stake", "id": "S-ORD", "quantity": "p*, the least p in 2..32 at which a stationary key returns (0 for none)", "margin": 0.4, "margin_reason": "p* is a whole number and the bars sit on half-integers", "regions": [{"name": "NONE", "hi": 1.5}, {"name": "OTHER-LOW", "lo": 1.5, "hi": 14.5}, {"name": "FIFTEEN", "lo": 14.5, "hi": 15.5}, {"name": "OTHER-HIGH", "lo": 15.5}], "separates": [["k24", "k23"], ["k24", "k72"], ["k24", "haar"], ["mix", "k120"], ["k24", "h13"]], "table": [{"hypothesis": "k24", "label": "96 planes at 24 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "k245", "label": "24.5 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "h15", "label": "harmonics 2 pi k / 15", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "mix", "label": "120 and 72 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "k72", "label": "72 degrees", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "k120", "label": "120 degrees", "reads": 3, "expect": "OTHER-LOW"}, {"hypothesis": "h13", "label": "harmonics over 13", "reads": 13, "expect": "OTHER-LOW"}, {"hypothesis": "k23", "label": "23 degrees", "reads": 16, "expect": "OTHER-HIGH"}, {"hypothesis": "k12", "label": "12 degrees", "reads": 30, "expect": "OTHER-HIGH"}, {"hypothesis": "haar", "label": "a Haar key", "reads": 0, "expect": "NONE"}, {"hypothesis": "slow", "label": "0.05 rad", "reads": 0, "expect": "NONE"}]},
{"kind": "plant", "id": "G13-k24", "stake": "S-ORD", "lands": 15, "must": "FIFTEEN"},
{"kind": "plant", "id": "G13-k23", "stake": "S-ORD", "lands": 16, "must": "OTHER-HIGH"},
{"kind": "stake", "id": "S-RET", "quantity": "def(15) / def(1) on a lag key", "margin": 0.05, "margin_reason": "the half-step rule's bar 1/4 against single-angle ratios: 24.5 degrees 0.095, 23 degrees 0.429", "regions": [{"name": "RETURNS", "hi": 0.25}, {"name": "NONE", "lo": 0.25}], "separates": [["carrier", "haar"], ["k245", "k23"]], "table": [{"hypothesis": "carrier", "label": "return carrier B_(t mod 15) x0", "reads": [0.0, 0.01], "expect": "RETURNS"}, {"hypothesis": "k245", "label": "24.5 degrees", "reads": 0.095, "expect": "RETURNS"}, {"hypothesis": "k23", "label": "23 degrees", "reads": 0.429, "expect": "NONE"}, {"hypothesis": "haar", "label": "a Haar lag key", "reads": [0.8, 1.2], "expect": "NONE"}]},
{"kind": "plant", "id": "G12-ret", "stake": "S-RET", "lands": 0.005, "must": "RETURNS"},
{"kind": "stake", "id": "S-SCH", "quantity": "P_w, the least repeat period of a schedule (0 for none)", "margin": 0.4, "margin_reason": "P_w is a whole number and the bars sit on half-integers", "regions": [{"name": "NO-PERIOD", "hi": 1.5}, {"name": "OTHER-LOW", "lo": 1.5, "hi": 14.5}, {"name": "FIFTEEN", "lo": 14.5, "hi": 15.5}, {"name": "OTHER-HIGH", "lo": 15.5}], "separates": [["beat", "syn13"], ["beat", "syn5"], ["beat", "syn17"], ["beat", "one"]], "table": [{"hypothesis": "beat", "label": "BEAT", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "beatdrift", "label": "SYN-BEAT-DRIFT", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "syn13", "label": "SYN-13", "reads": 13, "expect": "OTHER-LOW"}, {"hypothesis": "syn5", "label": "SYN-5, unturned", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "syn17", "label": "SYN-17", "reads": 17, "expect": "OTHER-HIGH"}, {"hypothesis": "one", "label": "SYN-ONE", "reads": 0, "expect": "NO-PERIOD"}, {"hypothesis": "drift", "label": "SYN-DRIFT", "reads": [0, 1], "expect": "NO-PERIOD"}]},
{"kind": "plant", "id": "G12-syn13", "stake": "S-SCH", "lands": 13, "must": "OTHER-LOW"},
{"kind": "plant", "id": "G12-syn5", "stake": "S-SCH", "lands": 5, "must": "OTHER-LOW"},
{"kind": "plant", "id": "G12-beat", "stake": "S-SCH", "lands": 15, "must": "FIFTEEN"},
{"kind": "stake", "id": "S-SHARE", "quantity": "a repeat share S_w(p)", "margin": 0.05, "margin_reason": "the paper shares nearest the bar, 0.731 below and 1.000 above", "regions": [{"name": "REPEAT", "lo": 0.8}, {"name": "NOT", "hi": 0.8}], "separates": [["at-period", "beat-below"], ["at-period", "one"]], "table": [{"hypothesis": "at-period", "label": "BEAT at 15, SYN-13 at 13", "reads": 1.0, "expect": "REPEAT"}, {"hypothesis": "beat-below", "label": "BEAT's largest share below 15", "reads": [0.59, 0.61], "expect": "NOT"}, {"hypothesis": "drift-below", "label": "SYN-BEAT-DRIFT's largest below 15", "reads": [0.66, 0.74], "expect": "NOT"}, {"hypothesis": "syn17-below", "label": "SYN-17's largest below 17", "reads": 0.647, "expect": "NOT"}, {"hypothesis": "one", "label": "SYN-ONE's largest", "reads": [0.34, 0.4], "expect": "NOT"}]},
{"kind": "plant", "id": "G12-beat11", "stake": "S-SHARE", "lands": 0.599, "must": "NOT"},
{"kind": "stake", "id": "S-TURN", "quantity": "V_w(5), positions whose lag-5 spectra differ beyond noise", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "TURNED", "hi": 0.5}, {"name": "NOT-TURNED", "lo": 0.5}], "separates": [["beat", "moved"], ["carrier-beat", "carrier-moved"]], "table": [{"hypothesis": "beat", "label": "BEAT", "reads": 0, "expect": "TURNED"}, {"hypothesis": "carrier-beat", "label": "beat carrier", "reads": 0, "expect": "TURNED"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": 64, "expect": "NOT-TURNED"}, {"hypothesis": "carrier-moved", "label": "moved carrier", "reads": 95, "expect": "NOT-TURNED"}, {"hypothesis": "one", "label": "SYN-ONE", "reads": [112, 118], "expect": "NOT-TURNED"}]},
{"kind": "plant", "id": "G12-moved", "stake": "S-TURN", "lands": 64, "must": "NOT-TURNED"},
{"kind": "stake", "id": "S-CHAIN", "quantity": "B_w, positions where the composed 15 keys break from the direct lag-15 key", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "HOLDS", "hi": 0.5}, {"name": "BREAKS", "lo": 0.5}], "separates": [["beat", "reversed"]], "table": [{"hypothesis": "beat", "label": "BEAT, composed in order", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "reversed", "label": "BEAT, composed reversed (m 0.5523 to 0.5865)", "reads": 240, "expect": "BREAKS"}]},
{"kind": "plant", "id": "P12-chain", "stake": "S-CHAIN", "lands": 240, "must": "BREAKS"},
{"kind": "stake", "id": "S-DEPTH", "quantity": "P_D, the least repeat period of the depth keys (0 for none)", "margin": 0.4, "margin_reason": "a whole number; bars on half-integers", "regions": [{"name": "NOT-2-LOW", "hi": 1.5}, {"name": "DEPTH-2", "lo": 1.5, "hi": 2.5}, {"name": "NOT-2-HIGH", "lo": 2.5}], "separates": [["alt", "haar"], ["alt", "cycle3"]], "table": [{"hypothesis": "alt", "label": "two keys alternating", "reads": 2, "expect": "DEPTH-2"}, {"hypothesis": "haar", "label": "a Haar key per step", "reads": 0, "expect": "NOT-2-LOW"}, {"hypothesis": "cycle3", "label": "a 3-cycle", "reads": 3, "expect": "NOT-2-HIGH"}]},
{"kind": "plant", "id": "G13-alt", "stake": "S-DEPTH", "lands": 2, "must": "DEPTH-2"},
{"kind": "stake", "id": "S-CAL", "quantity": "V6D's score on CAL-1's protocol, bits per byte", "margin": 0.0005, "margin_reason": "CAL-1's tanh-GELU score sits 1.7e-9 from the target; the bar is CAL-1's 1e-3", "regions": [{"name": "PASS", "lo": 1.006349, "hi": 1.008349}, {"name": "FAIL-HIGH", "lo": 1.008349}, {"name": "FAIL-LOW", "hi": 1.006349}], "separates": [["mapped", "zeroed"], ["mapped", "raised"]], "table": [{"hypothesis": "mapped", "label": "the dense slot as specified", "reads": [1.00734, 1.00736], "expect": "PASS"}, {"hypothesis": "zeroed", "label": "output table zeroed", "reads": 8.0, "expect": "FAIL-HIGH"}, {"hypothesis": "raised", "label": "a scorer that adds 64 to the target logit", "reads": [0.0, 0.1], "expect": "FAIL-LOW"}]},
{"kind": "plant", "id": "P6a", "stake": "S-CAL", "lands": 8.0, "must": "FAIL-HIGH"},
{"kind": "stake", "id": "S-RANGE", "quantity": "bytes read below outer_val's start 17,764,697", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "PASS", "hi": 0.5}, {"name": "FAIL", "lo": 0.5}], "separates": [["staked", "shifted"], ["staked", "unclamped"]], "table": [{"hypothesis": "staked", "label": "the staked windows", "reads": 0, "expect": "PASS"}, {"hypothesis": "shifted", "label": "every start minus 1", "reads": 1, "expect": "FAIL"}, {"hypothesis": "unclamped", "label": "CAL-1's clamp removed", "reads": 52, "expect": "FAIL"}]},
{"kind": "plant", "id": "P2", "stake": "S-RANGE", "lands": 1, "must": "FAIL"},
{"kind": "plant", "id": "P6b", "stake": "S-RANGE", "lands": 52, "must": "FAIL"},
{"kind": "stake", "id": "S-SLOT", "quantity": "state values at write 2 where gwd.wasm and H-D differ", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "EXACT", "hi": 0.5}, {"name": "DIFFER", "lo": 0.5}], "separates": [["same", "stride"]], "table": [{"hypothesis": "same", "label": "slot and referee in one order", "reads": 0, "expect": "EXACT"}, {"hypothesis": "stride", "label": "fproj read with stride 192", "reads": [192, 1000000], "expect": "DIFFER"}]},
{"kind": "plant", "id": "P4b", "stake": "S-SLOT", "lands": 192, "must": "DIFFER"},
{"kind": "stake", "id": "S-FILES", "quantity": "per-window digests that differ between writing and reading", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "INTACT", "hi": 0.5}, {"name": "BROKEN", "lo": 0.5}], "separates": [["intact", "swapped"]], "table": [{"hypothesis": "intact", "label": "files as written", "reads": 0, "expect": "INTACT"}, {"hypothesis": "flipped", "label": "one flipped bit", "reads": 1, "expect": "BROKEN"}, {"hypothesis": "swapped", "label": "windows 1 and 2 swapped", "reads": 2, "expect": "BROKEN"}]},
{"kind": "plant", "id": "P14b", "stake": "S-FILES", "lands": 2, "must": "BROKEN"},
{"kind": "stake", "id": "S-HAAR", "quantity": "z of the mean of tr R over 4,000 draws", "margin": 0.5, "margin_reason": "a normal z over 4,000 draws", "regions": [{"name": "PASS", "lo": -3.4205, "hi": 3.4205}, {"name": "FAIL-LOW", "hi": -3.4205}], "separates": [["haar", "no-sign-fix"]], "table": [{"hypothesis": "haar", "label": "sign fix", "reads": [-2.5, 2.5], "expect": "PASS"}, {"hypothesis": "no-sign-fix", "label": "no sign fix (mean -7.79)", "reads": [-560, -420], "expect": "FAIL-LOW"}]},
{"kind": "plant", "id": "P8", "stake": "S-HAAR", "lands": -493, "must": "FAIL-LOW"},
{"kind": "stake", "id": "S-PROC", "quantity": "max |R - R0| on noise-free pairs", "margin": 1e-12, "margin_reason": "noise-free recovery measured 6.8e-16 in the paper check", "regions": [{"name": "PASS", "hi": 8.2e-12}, {"name": "FAIL", "lo": 1e-06}], "separates": [["correct", "transposed"]], "table": [{"hypothesis": "correct", "label": "U V^T", "reads": [0, 1e-14], "expect": "PASS"}, {"hypothesis": "transposed", "label": "V U^T on 24-degree planes", "reads": 0.8135, "expect": "FAIL"}]},
{"kind": "plant", "id": "P9", "stake": "S-PROC", "lands": 0.8135, "must": "FAIL"},
{"kind": "stake", "id": "S-COMB", "quantity": "max over p of |tr R^p by powers - sum cos(p theta)|", "margin": 1e-09, "margin_reason": "p^2 D^2 eps_64 = 8.4e-9 at p = 32", "regions": [{"name": "PASS", "hi": 1e-08}, {"name": "FAIL", "lo": 0.01}], "separates": [["correct", "doubled"]], "table": [{"hypothesis": "correct", "label": "phases as computed", "reads": [0, 1e-10], "expect": "PASS"}, {"hypothesis": "doubled", "label": "cos(2 p theta)", "reads": [1, 384], "expect": "FAIL"}]},
{"kind": "plant", "id": "P10b", "stake": "S-COMB", "lands": 10, "must": "FAIL"},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "POS": ["PEAK", "FLAT"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "WPE-PERIOD", "when": {"POS": ["PEAK"]}}, {"id": "WPE-NO-PERIOD", "when": {"POS": ["FLAT"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "TXT": ["PEAK", "FLAT"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "TEXT-PERIOD", "when": {"TXT": ["PEAK"]}}, {"id": "TEXT-NO-PERIOD", "when": {"TXT": ["FLAT"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "K15": ["none", "all-shared", "some-unshared", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "REST": ["other", "conf", "none"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"K15": ["all-shared"]}}, {"id": "PERIOD-15 or RETURN-15", "when": {"K15": ["some-unshared"]}}, {"id": "CONFOUNDED(15)", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a 15 unpaired)", "when": {"K15": ["unpaired"]}}, {"id": "UNRESOLVED (a key or write)", "when": {"UNR": ["yes"]}}, {"id": "PERIOD-OTHER or RETURN-OTHER", "when": {"REST": ["other"]}}, {"id": "CONFOUNDED(p)", "when": {"REST": ["conf"]}}, {"id": "NO-PERIOD or NO-RETURN", "when": {"REST": ["none"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "KEYS": ["refused", "read"], "PD": ["2", "other"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "UNRESOLVED", "when": {"KEYS": ["refused"]}}, {"id": "DEPTH-2", "when": {"PD": ["2"]}}, {"id": "DEPTH-NOT-2", "when": {"PD": ["other"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "S15": ["none", "all-shared", "mirror-unshared", "period-unshared", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "REST": ["other", "conf", "none"], "FLOOR": ["blind", "seen"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"S15": ["all-shared"]}}, {"id": "MIRROR-15", "when": {"S15": ["mirror-unshared"]}}, {"id": "PERIOD-15", "when": {"S15": ["period-unshared"]}}, {"id": "CONFOUNDED(15)", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a 15 unpaired)", "when": {"S15": ["unpaired"]}}, {"id": "UNRESOLVED (a write)", "when": {"UNR": ["yes"]}}, {"id": "PERIOD-OTHER", "when": {"REST": ["other"]}}, {"id": "CONFOUNDED(p)", "when": {"REST": ["conf"]}}, {"id": "BLIND", "when": {"FLOOR": ["blind"]}}, {"id": "NO-PERIOD", "when": {"FLOOR": ["seen"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "HOLD": ["some", "none"], "UNR": ["yes", "no"], "VOIDW": ["yes", "no"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "CHAIN-HOLDS", "when": {"HOLD": ["some"]}}, {"id": "UNRESOLVED", "when": {"UNR": ["yes"]}}, {"id": "VOID", "when": {"VOIDW": ["yes"]}}, {"id": "CHAIN-BREAKS", "when": {"VOIDW": ["no"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "MW": ["none", "all-shared", "held", "unread", "split", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "FLOOR": ["blind", "seen"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"MW": ["all-shared"]}}, {"id": "BEAT-HELD", "when": {"MW": ["held"]}}, {"id": "VOID", "when": {"MW": ["unread"]}}, {"id": "BEAT-SPLIT", "when": {"MW": ["split"]}}, {"id": "CONFOUNDED", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a mirror write unpaired)", "when": {"MW": ["unpaired"]}}, {"id": "UNRESOLVED (a write)", "when": {"UNR": ["yes"]}}, {"id": "BLIND", "when": {"FLOOR": ["blind"]}}, {"id": "NO-BEAT", "when": {"FLOOR": ["seen"]}}]},
{"kind": "numbers", "cited": [{"value": "step2_three_frames_one_beat", "source": "lean/CIRISHolon/StraightLine.lean"}, {"value": "0x250000", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "0x5500", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "0xAB00", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "126 126", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "Stages 2 to 10, a ring, and the ring is a clock", "source": "conformance/reasoning/FOLD_THEORY.md"}, {"value": "0x4757494E46455231", "source": "literature: GW-INFER-1's stake, branch forward/gw-infer1, section 4"}, {"value": "1.007349040", "source": "literature: RATCHET's model card eval_results.json line 105, full_bpc 1.007349040026128"}, {"value": "129,429", "source": "literature: RATCHET's PREREG_CAL1.md"}, {"value": "1e-3", "source": "literature: RATCHET's PREREG_CAL1.md, bar C1"}, {"value": "11,231,288", "source": "literature: RATCHET's vendored GoldWorm v6 README and the scout's sha256sum"}, {"value": "4,656", "source": "derived: the weight file's 8-byte header length, read 2026-12-21 with no tensor loaded"}, {"value": "2,757,504", "source": "derived: 2 x 49,152 + 384 + 6 x 443,136"}, {"value": "0xCF0000", "source": "derived: 0x10000 + 0x250000 + 0xA90000 = 207 x 65,536"}, {"value": "10,468,982,784", "source": "derived: 4,096 x 13 x 256 x 192 x 4"}, {"value": "805,306,368", "source": "derived: 4,096 x 256 x 192 x 4"}, {"value": "19,443,647", "source": "derived: 17,764,697 + 410 x 4,095"}, {"value": "5.3149", "source": "derived: the normal quantile at 1 - 0.01 / 187,380"}, {"value": "4.4954", "source": "derived: the normal quantile at 1 - 0.01 / 2,880"}, {"value": "3.9473", "source": "derived: the normal quantile at 1 - 0.01 / 253"}, {"value": "3.5293", "source": "derived: the normal quantile at 1 - 0.01 / 48"}, {"value": "3.4119", "source": "derived: the normal quantile at 1 - 0.01 / 31"}, {"value": "3.4205", "source": "derived: the normal quantile at 1 - 0.01 / 32"}, {"value": "8.0e-6", "source": "derived: 3 x 32^2 / 140^4"}, {"value": "0.8135", "source": "derived: 2 sin 24 degrees"}, {"value": "17,764,645", "source": "derived: 17,764,705 + 13 x 15 + 1 - 256"}, {"value": "0.599", "source": "derived: the BEAT schedule in scratch, section 12 item 6"}, {"value": "-7.79", "source": "derived: 400 QR draws without the sign fix, section 12 item 6"}, {"value": "54 GB", "source": "literature: the scout's resources reader, df -h, 2026-12-21"}]},
{"kind": "new_files", "paths": ["conformance/omega/KEY_BEAT1_STAKE.md", "conformance/omega/KEY_BEAT1_SHEET.md", "conformance/omega/KEY_BEAT1_RESULTS.md", "engine/kernel/SPEC_GOLDWORM_DENSE.md", "engine/kernel/build_gwd.sh", "engine/kernel/key_beat1/run.sh", "engine/kernel/pinsgwd.json", "engine/crates/holon-kernel-ref/src/goldworm_dense.rs", "engine/crates/holon-kernel-ref/examples/gwdense.rs", "engine/crates/holon-kernel-ref/examples/gwdense64.rs", "engine/kernel/src/g1_goldworm_dense.wat", "engine/kernel/src/00_memory_gwd.wat", "engine/kernel/key_beat1/host_states.mjs", "engine/kernel/key_beat1/cal_score.mjs", "engine/kernel/key_beat1/pe_cross.mjs"]}
]
```
