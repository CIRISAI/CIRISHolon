# KEY-BEAT-1 stake: does Plato's Key, fitted inside GoldWorm v6, carry the beat's fifteen-step schedule? Dense v6 on the kernel's GoldWorm lane, its keys between bytes and between writes, read against the spine's beat. DRAFT 1, not frozen

DRAFT 1, not frozen. Written 2026-12-21 in the worktree `forward/key-beat1` (from `main` at `5c405b3f0`), as step 3 (Stake)
of a forward study run by `PROCESS.md`. This draft is written from the instrument's side: the dense slot, its referee, the
gates, the storage of states and the analysis program. **Nothing in this file has been written, built or run.** No weight
of GoldWorm v6 has been loaded into running code, no state of any model has been computed, and no position table has been
read beyond the weight file's JSON header. What follows before any freeze: three reviews, a mend, an independent read of the
mend on a different model, the audit, then a freeze commit that changes only the status lines.

Audit dating: the repository's audit reads the first dated freeze mark in a file as its freeze date. This draft is audited
as Frozen 2026-12-21, the date it was written, so that every check and every misfit registered on or before that day
applies to it. The freeze commit writes its own date into `status:` and `frozen at:`.

## WHY THIS WORK

Study's meta-goal M−1, "Promote sustainable adaptive coherence enabling diverse sentient beings to pursue flourishing", is
served by CIRISHolon's kernel, which hosts a model's forward pass as a trace (`engine/kernel/SPEC_GOLDWORM.md`, "What it
is"). This campaign asks whether the map that carries one model's states into another's, read inside one model, has the
period the walk's beat has. The research lead's question (2026-12-21), verbatim: "the question is if the platos key has a
15 step rotational period that mirrors the holon kernel. Goldworm is the toy model, qwen 0.6 allows testing with a larger
set of weights if appropriate, may require a bespoke training tun" (cut off; read "run"). It serves the lead's earlier
request: "test the goldworm kernel adapter with different sets of weights against other inference options ... Use the
study repo approach enhanced with the holon repo forward tooling".

KEY-BEAT-1 is the first of three campaigns. The runs that follow are KEY-BEAT-2 (Qwen3-0.6B, 28 layers) and KEY-BEAT-3
(the bespoke training run: GoldWorms from new seeds, the key between two models). Neither is staked here.

## The reading taken of the research lead's words (the lead can overrule any line)

- "Plato's Key" is the closed-form map of Cheng, Liu, Sul, Baig, Yau and Ré (Hazy Research, 2026-11-25):
  `z_B = mu_B + s R (z_A - mu_A)`, `R = U V^T` from the SVD of the centred cross-covariance, reflections allowed, `s` the
  ratio of centred Frobenius norms. Its one-model form fits both ends on states of GoldWorm v6, so `R` turns one
  192-dimensional space into itself and its spectrum is basis-free.
- "A 15 step rotational period that mirrors the holon kernel" is read as the spine's beat (section 2): least period 15 as a
  set of steps, made of a five-step frame and an order-3 turn, with one frame not carried to itself. A key equal to the
  identity after 15 steps is one reading (ORDER, RETURN); the schedule of keys that repeats every 15 steps with frames that
  are turned copies is the reading that mirrors the beat (SCHEDULE, CHAIN, JOINT).
- "The goldworm kernel adapter" is lane GW (`engine/kernel/SPEC_GOLDWORM.md`). "Different sets of weights" are dense v6
  (trained), S32 (all drawn: the architecture alone) and V6Q32Z (v6's trained skeleton with a drawn object). "Other
  inference options" are the Rust referee (bits), RATCHET's page engine and an f64 composition (to a derived tolerance).

## The stake block

```
task: none on GANTT.md (no row holds a learned model read against the beat; open for the research lead)
experiment: study/forward/kernel.key.beat1
registration: KEY-BEAT-1
status: DRAFT 1, not frozen
kind: READ (a key's period and a schedule of keys, on states of one trained model computed on the kernel; gates in bits and to derived tolerances)
kernel tier: lane GW, hand-written WebAssembly; a dense MLP slot on the lane's own leaves, built as engine/kernel/gwd.wasm (207 pages); the traced controls on engine/kernel/gw.wasm (126 pages); no device tier
regime: one cloud container (x86-64, 4 threads, 15 GiB, no graphics device), Node v22.23.5, rustc 1.97.0, wasm-tools named by version at the build; f32 states, f64 analysis; nice -n 19, at most 4 worker threads; nothing timed
witness: StraightLine.step2_three_frames_one_beat
rule.POSITION.answers: GATE-RED | POSITION-TOP(p) | POSITION-FLAT
rule.ORDER.answers: GATE-RED | UNRESOLVED | ARCHITECTURE-15 | CONFOUNDED | PERIOD-15 | PERIOD-OTHER(p) | NO-PERIOD
rule.RETURN.answers: GATE-RED | UNRESOLVED | ARCHITECTURE-15 | CONFOUNDED | RETURN-15 | RETURN-OTHER(k) | NO-RETURN
rule.SCHEDULE.answers: GATE-RED | UNRESOLVED | ARCHITECTURE-15 | CONFOUNDED | MIRROR-15 | PERIOD-15 | PERIOD-OTHER(p) | NO-PERIOD
rule.CHAIN.answers: GATE-RED | UNRESOLVED | CHAIN-CLOSES | CHAIN-OPEN
rule.JOINT.answers: GATE-RED | CONFOUNDED | ARCHITECTURE-15 | UNRESOLVED | BEAT-HELD | BEAT-SPLIT | NO-BEAT
expected: POSITION-TOP(32); ORDER NO-PERIOD; RETURN NO-RETURN; SCHEDULE NO-PERIOD; CHAIN CHAIN-OPEN; JOINT NO-BEAT
chance: none set; the practice since HAND-CARRIER-1's freeze is to name the expected answer and find out
weights: dense v6 (model.safetensors, 11,231,288 bytes, sha256 31729a9d...3521, RATCHET's vendored copy, read only); controls S32 (lane pin) and V6Q32Z (section 4) on lane GW
text: TinyStories-valid.txt, 19,447,282 bytes, sha256 94e43181...cb38b4; states from outer_val [17,764,697, 19,447,282) only; CAL-1's 129,429 positions for the score gate
windows: 2,048 windows of 256 bytes, start s_k = 17,764,697 + 821 k, k = 0..2047; 2,048 pairs per position-resolved fit (10.7 D), 1,024 per half
states: 13 writes x 256 positions x 192 f32 per window; 5,234,491,392 bytes per weight set, 15,703,474,176 bytes for three
runs: run 0 (POSITION, no forward pass), then gates, then states, then reads (section 10)
second instrument: the analysis quantities, written by a blind author from conformance/omega/KEY_BEAT1_SHEET.md alone (section 9)
rerun: bash engine/kernel/key_beat1/run.sh --part <0|gates|states|reads> --out <run dir> (written after the freeze, before any read; gates first, stops on a red gate)
cost: counted, not timed (section 10)
frozen at: not frozen
```

## 1. The question, and its edges

**The question.** On GoldWorm v6's own states, computed on the kernel, does Plato's Key fitted within the model have a
fifteen-step period, and does the schedule of its keys along the bytes repeat every fifteen steps with five-step frames
that are turned copies of one another, as the beat does?

**The thing studied** is the set of keys of one trained model: byte keys `x_(w,t) -> x_(w,t+k)` at a fixed write `w`, and
depth keys `x_(w,t) -> x_(w+1,t)` at a fixed byte. Depth has 12 steps in v6, so depth enters only ORDER and the positive
control of SCHEDULE (section 8, G12). **Its edges.** In: the 13 residual states of every byte of 2,048 outer_val windows
for three sets of weights; the keys fitted on them in f64; the position table `wpe` read from the weight file. Out: any
other model; TinyStories-train; any key between two models (KEY-BEAT-3); quality of any kind beyond the score gate. The
thing measured is the state files of named bytes; the thing named is GoldWorm v6's dense forward pass. They agree because
the dense slot equals its referee in bits (G4), its score equals CAL-1's on CAL-1's protocol (G6), and its logits sit
nearer RATCHET's page engine than any planted fault (G7).

**Two classes.** The bit class: the dense slot in `gwd.wasm` and its Rust referee, the same f32 operations in the same
order; equality is staked only there (M-DEVICE-CLASS). The tolerance class: RATCHET's page engine and the referee's f64
composition; they enter only G6 and G7.

## 2. The spine

witness: `StraightLine.step2_three_frames_one_beat`

`lean/CIRISHolon/StraightLine.lean` lines 142 to 180 and 419 to 476. `Step2` is: `beat.length = 15`; every frame has
length 5; turning the axes one place carries frame `r` to frame `r + 1` (`frame_turn`); turning carries the beat to itself
with its first frame moved to the end (`beat_turn`); `(frame 0).map turn != frame 0` (`frame_not_turned`); on one frame
the axes get hops `[1, 1]`, `[1, 1]`, `[2]`; on the beat each axis gets four unit hops and one double hop. A frame is five
sub-steps `a b c b a` of 1, 1, 2, 1, 1 half-cells; `turn` sends axis `a` to `a + 1` mod 3 and has order 3. The beat
operator is not the identity: it is plus or minus 1 only at 36 nodes (`papers/II.md` lines 21 to 31). So the kernel's 15
is a schedule: least period 15, a five-step frame times an order-3 turn, with one frame not carried to itself.

What this campaign measures that the spine does not prove: whether a trained model's keys hold that schedule. It reads the
object the spine names, the beat as a set of 15 steps whose frames are turned copies (SCHEDULE, CHAIN, JOINT), never one
step's key by itself. ORDER reads one key's own period; it is printed as the key's own order, and it does not answer the
mirror. `Step2` carries no hypothesis; the synthetic beat of G12 constructs its objects exactly as Lean defines `frame`,
`turn` and `beat`. The analytic Haar reference (Diaconis and Shahshahani 1994) is a theorem whose hypothesis `2p <= D - 1`
the reads construct: `p <= 32` and `D = 192`. A beat key that is not the identity is the kernel's own case; it does not
count against MIRROR-15.

misfits: M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-BAR-FROM-THE-READ, M-SPINE-UNREAD,
M-BOUND-HYPOTHESIS-UNMET, M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-GAUGE-LAUNDER, M-NULL-MISSTAKE,
M-CONTROL-CANNOT-FAIL, M-BASELINE-STARVED, M-SPREAD-OF-A-DETERMINISTIC-SERIES, M-FLOOR-UNSTAKED, M-DEVICE-CLASS,
M-TRUNCATION-AS-ERRORBAR, M-LEGS-SHARE-A-FOOT, M-STALE-INSTRUMENT, M-VERDICT-DROPS-A-STAKE, M-FIRST-VIOLATION-ONLY,
M-VACUOUS-SUCCESS, M-EXIT-DISCRIMINATOR, M-REGIME, M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION,
M-INSTRUMENT-NOT-THE-STATEMENT, M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-WORD-NAMES-THE-WRONG-QUANTITY, M-SCREEN-SCOPE-UNSTATED,
M-PROBE-THE-RESOURCE, M-RESERVE-BREACHED.

Contacts by wording: **M-PLANT-OBS** and **M-PLANT-SECTOR** by "plant" and "sector" (section 8 answers both).
**M-PROVENANCE-OVERREACH** by "sha256": every digest names the bytes it was taken of, read back from the file opened (G1,
G2, G3). **M-GAUGE-LAUNDER** by shape, not by word: the spectral read is basis-free and cannot see orientation, so
SCHEDULE reads the matrices beside the spectra (section 6).

**The three relational rows.** *One thing or the set:* the set. SCHEDULE reads 15 consecutive position keys together and
their three frames as turned copies; CHAIN composes the 15 and holds them against one key over the same 15 bytes; JOINT
reads SCHEDULE and CHAIN at one write. ORDER and RETURN each read one key and are named as such. *Which reader, kept or
fresh:* the model's reader is its attention with the key/value cache, kept across the 256 bytes of a window and fresh at
each window (`gw_reset`); the key's reader is the Procrustes fit, fresh per (write, position, half), reading 2,048 windows
at once; the chain's reader composes 15 fresh fits and is compared with the fit kept across the same 15 bytes. What a
fresh fit drops is the order of windows; the shuffled-pair null (section 7) reads exactly that. *The joint measured or
not:* measured for SCHEDULE with CHAIN at one write (JOINT), and for the three readers full, half A and half B, whose
answers must agree (section 6). Across the 13 writes and the three sets of weights the results are a table; nobody measures
that joint as one quantity, said in section 16.

## 3. The producers and arms

**The dense slot (new, bit class).** Dense v6's `mlp.fc` [768, 192] and `mlp.proj` [192, 768] have no slot in lane GW's
traced layout. The slot is a new fragment `engine/kernel/src/g1_goldworm_dense.wat`, built with the lane's
`01_splitmix.wat` and `g0_goldworm.wat` and a new memory fragment `engine/kernel/src/00_memory_gwd.wat` into a standalone
`engine/kernel/gwd.wasm` by a new `engine/kernel/build_gwd.sh` (the form of `engine/kernel/build_gw.sh`). `gw.wasm` and
`kernel.wasm` stay byte-identical. It is the separate instance that `engine/kernel/SPEC_GOLDWORM.md` section 5 recommends
for a core that does not fit the lane's 88 core pages.

*Memory* (offsets from `$HEADGW = 0x10000`): the lane's map unchanged from `0x0` to `0x250000` (header, `OFFS`, `LOGITS`,
`SCRATCH`, `PROBE`, `STATES`, `RD`, `ONES`, `KC`, `VC`); `DH`, the 768 f32 of the dense hidden layer, at `0xAB00` in the
lane's spare `0x5500` bytes; `CORE` at `0x250000`, `0xA90000` bytes (11,075,584), holding the dense core of 2,757,504 f32
(11,030,016 bytes) in layout order. End of memory `0x10000 + 0xCE0000 = 0xCF0000`: `(memory (export "memory") 207 207)`.
No import, no `memory.grow`.

*Layout* (52 tensors, f32 little-endian, written by the host from the safetensors file by name, never by file order):
`wte` [256, 192], `wpe` [256, 192], `ln_f.weight`, `ln_f.bias`, then per block `l = 0..5` at index `bi = 4 + 8 l`:
`ln1.weight`, `ln1.bias`, `attn.qkv.weight` [576, 192], `attn.proj.weight` [192, 192], `ln2.weight`, `ln2.bias`,
`mlp.fc.weight` [768, 192], `mlp.proj.weight` [192, 768]. The file's 53rd tensor, `head.weight`, is not written: the host
checks its bytes equal `wte.weight`'s, EXACT (G2), and the output table is `wte`, as GoldWorm ties it.

*The step* (`$gwd_step`, exports `gwd_core_base`, `gwd_core`, `gwd_reset`, `gwd_step`, `gwd_state`, `gwd_why`, `gwd_pos`,
with the lane's refusals): section 4 of `engine/kernel/SPEC_GOLDWORM.md`, items 1, 2.1 to 2.6, 3 and 4 unchanged
(embedding, `LN` through the read, `qkv`, the cache, attention with `EXP` and the ordered sums, `proj`, the second norm,
the readout), with the dense block's tensors through its own `OFFS` table; items 2.7 to 2.10 replaced by the dense MLP:
`DH[u] = DOT(fc[u * 192 ..], xh, 192)` for `u = 0 .. 767`; `DH[u] = GELU(DH[u])`;
`x[i] = x[i] + DOT(fproj[i * 768 ..], DH, 768)` for `i = 0 .. 191`; `STATES[2 l + 2] = x`. Every `DOT` is
`$osum_dot_f32`, left to right from `+0.0`; `GELU` is `$gelu_f32` on `$tanh_f32` and `$exp_f32`; the norms are `$gw_ln`
on `$read_axis_f32`. No new leaf and no new instruction: the admitted list of section 6 there, checked on the printed
module (G5). The traced exports stay in `gwd.wasm` and are not used by this campaign.

**The referee H-D (bit class).** A new `engine/crates/holon-kernel-ref/src/goldworm_dense.rs`, std only, beside
`engine/crates/holon-kernel-ref/src/goldworm.rs`: `GwDense::step_states` composes the public leaves of the vendored
`engine/vendor/trace_engine/src/lib.rs` (`sum_dot`, `ln`, `exp_`, `tanh_`, `gelu`), imported, none transcribed, in the
dense order above, with its own key/value cache and the lane's refusals. The example
`engine/crates/holon-kernel-ref/examples/gwdense.rs` writes logits and the 13 states per step for a core file and a
sequence file. Rust is the referee, not the instrument.

**The f64 composition R64 (tolerance class).** `engine/crates/holon-kernel-ref/examples/gwdense64.rs`: the same
composition in f64 with `f64::exp`, `f64::tanh`, `f64::sqrt` and the same GELU form, from the same f32 core widened
exactly. It is the real function's reference for G6 and G7 and is never compared in bits.

**RATCHET's page engine PE (tolerance class).** RATCHET's committed docs/kindscope/workbench/engine.wasm (sha256
`84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d`) with its `engine.js`, copied into the run's scratch and
run in Node on the v6 file as committed. Nothing is written in RATCHET. RATCHET's HOLD.md (2026-12-08) reads "hold here on
any goldworm/object work, freeze/save to main, let's hold for market 4"; this campaign reads v6's weights from Holon's side,
read only, and writes nothing in RATCHET.

**Lane GW for the controls (bit class).** S32 and V6Q32Z run on `engine/kernel/gw.wasm` as committed through
`gw_core`, `gw_reset`, `gw_step` and `gw_state(w)`; its 16 pins are rerun first (G3).

**The hosts** (Node `.mjs`, under `engine/kernel/key_beat1/`): `host_states.mjs` instantiates `gwd.wasm` or `gw.wasm`,
writes the core, and for each window resets, steps the 256 bytes and copies `STATES` after each step into the 13 write
buffers; `cal_score.mjs` runs CAL-1's protocol (G6); `pe_cross.mjs` runs the page engine (G7). The hosts do no arithmetic
on a state or a logit, except `cal_score.mjs`'s score: `-log2 softmax` in f64 from the f32 logits, the maximum subtracted
first, the sum in index order.

## 4. The sets of weights (cores)

| core | engine | what | why |
|---|---|---|---|
| V6D | `gwd.wasm` | dense v6, the 52 tensors of section 3 from model.safetensors as stored | the trained model; every answer is v6's |
| DS | `gwd.wasm` | the dense layout drawn by the lane's draw rule with `SEED_GW` at the dense tensor index: `wte`, `wpe` at `2^-2`; `qkv`, `proj`, `fc`, `fproj` at `2^-3`; norm biases at `2^-5`; norm weights `1 + u 2^-3` | the dense pins of G4, off every trained value |
| S32 | `gw.wasm` | the lane's pin (`engine/kernel/pinsgw.json`), all drawn | the architecture alone (control) |
| V6Q32Z | `gw.wasm` | v6's `wte`, `wpe`, `ln_f`, `ln1`, `qkv`, `proj`, `ln2` as stored; `ut`, `v`, `az`, `ay` drawn by the lane's rule with `SEED_GI = 0x4757494E46455231` at their own tensor index, `q = 32`, atoms 192; `s` and `s2` all `+0.0` (GW-INFER-1's rule, branch `forward/gw-infer1`) | v6's trained skeleton with a drawn object (control) |

The digests of DS, V6D's written core file and V6Q32Z are committed alone after the freeze and before any state is
computed. Nothing is fitted. FIT32 is not used.

## 5. Text and windows

TinyStories-valid.txt, downloaded 2026-12-21 into the run's scratch, 19,447,282 bytes, sha256
`94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4`, equal to RATCHET's recorded hash. GoldWorm v6 was
trained on bytes `[0, 17,502,553)` (train_core); inner_val is `[17,502,553, 17,764,697)`; outer_val
`[17,764,697, 19,447,282)` (1,682,585 bytes) is held out. **Only outer_val is read for states.** TinyStories-train is not
used, and its bytes 84,000,000 to 89,999,999 (sealed for RATCHET) are not touched.

**The windows.** Window `k = 0 .. 2047` is the 256 bytes `[s_k, s_k + 256)` with `s_k = 17,764,697 + 821 k`. The last
starts at 19,445,284 and ends at 19,445,540, inside outer_val; windows do not overlap (821 > 256). Each window is one
fresh context: `gw_reset`, then positions 0 to 255. **Samples per fit:** a position-resolved key at `(w, t)` is fitted on
the 2,048 pairs `(x_(w,t), x_(w,t+1))` of the 2,048 windows, `10.7 D` (at least `4 D = 768`); half A is the even windows
and half B the odd, 1,024 pairs each (`5.3 D`). A pooled byte key at lag `k` uses `2,048 (256 - k)` pairs; a depth key
`2,048 x 256 = 524,288`.

**CAL-1's protocol (the score gate only).** As RATCHET's PREREG_CAL1.md and the model's eval_results.json state it:
positions `p_j = 17,764,705 + 13 j`, 129,429 of them (last 19,447,269); one causal window per block of 16 consecutive
positions, reading `[max(17,764,697, last + 1 - 256), last + 1)`; target `p` scored from the logits at input offset
`p - w_start - 1`; metric the mean of `-log2 p(true byte)`.

## 6. Rules (exactly one answer per rule: the first that applies, in the order written)

Definitions, all in f64. A **key** `(R, s, mu_a, mu_b)` is fitted on pairs `(x_i, y_i)`:
`M = sum_i (y_i - mu_b)(x_i - mu_a)^T`, `R = U V^T` (section 7), `det R` printed for every key, `s` the ratio of centred
Frobenius norms. `t_p = tr(R^p) - eta_p` with `eta_p = 1` for even `p` and `0` for odd. The **Haar excess** at `p` is
`e(p) = min over q in {p - 1, p + 1} of (t_p - t_q) / sqrt(p + q)` (under Haar on O(192), `tr R^p` has mean `eta_p` and
variance `p`, the traces of different powers independent in the limit; exact moments for `2p <= D - 1`). The weighted
form uses `tr(R^p Sigma_a) / tr(Sigma_a) * D`: its Haar mean is `eta_p` (by invariance `E R^p = (eta_p / D) I`) and its
variance `v_p` comes from 4,000 sampled Haar draws on the key's own `Sigma_a`; its excess uses `sqrt(v_p + v_q)`. For two
matrices, `m(A, B) = 1 - tr(A^T B) / D`; for two keys' sorted eigenphase lists `theta` (section 7),
`d(A, B) = mean_j (theta_A,j - theta_B,j)^2`. These are basis-free in `d`, not in `m`; both are read.

**The Haar excess is a reference scale, not noise** (M-SPREAD-OF-A-DETERMINISTIC-SERIES). A key's comb is deterministic
given its fit. Noise enters by replication: every key is fitted three times (full, half A, half B), and an answer stands
only if the full fit and both halves give it; otherwise the key reads UNRESOLVED. **The shuffled-pair null:** each key has
a twin fitted on pairs whose `y` comes from window `k + 1,024 mod 2,048` (same positions, another window); a key's
15-answer stands only if its twin reads NO-PERIOD (or NO-RETURN); otherwise UNRESOLVED (M-NULL-MISSTAKE: the null is
staked on the quantity read, the same key on the same positions).

**Bars from counts** (M-BAR-FROM-THE-READ). ORDER: 25 keys (13 pooled byte keys at lag 1, 12 adjacent depth keys) x 2
forms x 30 values of `p` (2 to 31) = 1,500 tests at family level 0.01, one-sided: `Z_O = 4.3546`. RETURN: 13 writes x
30 values of `k` = 390 tests: `Z_R = 4.0497`. SCHEDULE and CHAIN read a ratio to the split-half floor; their bars come
from the variance count: a full fit has half the variance of a half fit, so two full fits of one matrix sit at `0.5` of
the floor in expectation (paper checks 0.46 and 0.42, section 12); **EQUAL** is a ratio at or below 1.0 (twice that),
**UNEQUAL** at or above 2.0 (twice the equal bar), **BETWEEN** in between. Multiplicity for SCHEDULE: 13 writes x 32
lags x 2 distances, held by the halves' replication and the twin, not by a level.

**Rule POSITION (run 0, no forward pass).** On `wpe` [256, 192] read from the weight file: centre the rows; the power
`P(p) = sum_c |sum_t w_(t,c) exp(-2 pi i t / p)|^2 / (256 sum |w|^2)` for `p = 2..32` (whole periods, not only divisors
of 256), and the lag autocorrelation for lags 1 to 32, printed. The null: 999 row permutations seeded by SplitMix64 from
`0x4B42504F53495431`; the top `p*` is significant when `P(p*)` exceeds the 10th largest of the 999 permutation maxima.
1. GATE-RED: G0, G1 or G13 red. 2. POSITION-TOP(p*): significant. 3. POSITION-FLAT.

**Rule ORDER.** For each of the 25 keys of V6D and of S32, in both forms, the returning set `P = {p in 2..31 : e(p) >= Z_O}`.
A key reads PERIOD-15 when 15 is in `P`, every member of `P` is a multiple of 3 or of 5, and `t_15` is greater than `t_p`
for every member `p` of `P` that is not a multiple of 15 (a key of period 3 or 5 ties at 15 and reads its own period);
PERIOD-OTHER(p) when `P` is not empty otherwise, `p` the member with the largest `t_p`, ties to the least; NO-PERIOD when
`P` is empty. A key's answer needs both forms; one form only reads UNRESOLVED. The line takes, in this order:
1. GATE-RED: a gate of section 8 red. 2. UNRESOLVED: a V6D key reads UNRESOLVED and no V6D key reads a 15-answer.
3. ARCHITECTURE-15: a V6D key reads PERIOD-15 and S32's key of the same kind reads PERIOD-15. 4. CONFOUNDED: every V6D key
that reads PERIOD-15 or PERIOD-OTHER(p) is a byte key and POSITION-TOP is at that period. 5. PERIOD-15 (with the keys
named, and `e(3)`, `e(5)` printed beside `e(15)`). 6. PERIOD-OTHER(p). 7. NO-PERIOD.

**Rule RETURN (the state comes back).** At each write, the direct lag keys `R_k`, `k = 1..32`, pooled over positions;
`t_k = tr(R_k)` with the same excess `e(k)` and the returning set at `Z_R`; per write RETURN-15, RETURN-OTHER(k) or
NO-RETURN by ORDER's rule with `k` for `p`. The line takes ORDER's order of answers with RETURN-15, RETURN-OTHER(k) and
NO-RETURN in place of the period words.

**Rule SCHEDULE (the mirror of Step 2).** At each write, the position keys `R_t`, `t = 0..254`. Ratios to the floor
`F_m = median_t m(R_t^A, R_t^B)` and `F_d = median_t d(R_t^A, R_t^B)`: `r_m(p) = median_t m(R_t, R_(t+p)) / F_m`,
`r_d(p) = median_t d(R_t, R_(t+p)) / F_d`, `p = 1..32`. The matrix period `p_m` is the least `p` with `r_m(p)` EQUAL. Per
write: UNRESOLVED if some `r_m(p)` below `p_m` (every `p` when none is EQUAL) is BETWEEN, or `p_m = 15` and `r_m(5)` or
`r_d(5)` is BETWEEN;
MIRROR-15 if `p_m = 15`, `r_d(5)` EQUAL (frame_turn: the frames are turned copies) and `r_m(5)` UNEQUAL
(frame_not_turned); PERIOD-15 if `p_m = 15` otherwise; PERIOD-OTHER(p_m) if `p_m` is not 15; NO-PERIOD if no `p` is EQUAL
and every `r_m(p)` is UNEQUAL. The composed beat key's distance from the identity, `1 - tr(C_t) / D`, is printed per
write and decides nothing: the beat operator is not the identity. The line takes ORDER's order of answers (CONFOUNDED when
POSITION-TOP is at the answer's period), with MIRROR-15 before PERIOD-15.

**Rule CHAIN (the joint, measured; the paper's chaining test inside one model).** At each write, for `t = 0..240`:
`C_t = R_(t+14) ... R_t` and the direct key `K_t` fitted on `(x_(w,t), x_(w,t+15))`. Floor `F_c = median_t m(C_t^A,
C_t^B)`; `r_c = median_t m(C_t, K_t) / F_c`. Per write CHAIN-CLOSES (EQUAL), CHAIN-OPEN (UNEQUAL), UNRESOLVED (BETWEEN).
The line reads the writes `W` where SCHEDULE reads MIRROR-15 or PERIOD-15, or all 13 when there are none: 1. GATE-RED.
2. CHAIN-CLOSES when some write of `W` reads EQUAL (named). 3. UNRESOLVED when some write of `W` reads BETWEEN.
4. CHAIN-OPEN.

**Rule JOINT (the beat as a set).** 1. GATE-RED. 2. CONFOUNDED or ARCHITECTURE-15 when SCHEDULE's line reads it.
3. NO-BEAT when no write reads MIRROR-15. 4. UNRESOLVED when every MIRROR-15 write reads CHAIN UNRESOLVED. 5. BEAT-HELD
when some write reads MIRROR-15 and CHAIN-CLOSES. 6. BEAT-SPLIT.

The controls' answers (S32 and V6Q32Z, all six rules) are printed beside V6D's; only S32 enters a rule (ARCHITECTURE-15).
An answer of NO-PERIOD, NO-RETURN or NO-BEAT is an absence read on this protocol (M-ABSENCE-CLAIMED-OF-A-STRUCTURE): it
lists the window rule, the centring, the lags 1 to 32, the forms and the writes it was read on.

## 7. The analysis program (Node `.mjs`, f64)

`engine/kernel/key_beat1/`: `kb_io.mjs` (safetensors JSON header, tensors by offset; state files as `Float32Array`
views; `node:crypto` digests), `kb_linalg.mjs`, `kb_keys.mjs`, `kb_reads.mjs`, `kb_haar.mjs`, `kb_synth.mjs`,
`kb_gates.mjs`, and `run.sh`. Up to 4 `worker_threads`, one per write. No package.

- **Products.** Row-major `Float64Array`, `C[i][j] = sum_k A[i][k] B[k][j]` summed in `k` order from `+0.0`.
- **Accumulation.** Two passes per key: the means, then `M` and `Sigma_a` summed over windows in `k` order, then
  positions in `t` order. Every state is read once from its file per pass and widened exactly to f64.
- **Procrustes through a symmetric eigen solver.** `S = M^T M`; cyclic Jacobi on `S` (row pairs in order, the rotation
  of Rutishauser's form, the exit test off-diagonal Frobenius norm `<= 2^-52 ||S||_F`; after 64 sweeps without meeting
  it the solver throws, an error and never a result, M-EXIT-DISCRIMINATOR); `R = M V diag(lambda^-1/2) V^T`. A key whose
  `lambda_min / lambda_max < 2^-40` is refused. `det R` by LU with partial pivoting, its sign printed.
- **The comb from matrix powers.** `P_1 = R`, `P_(p+1) = P_p R`, `p` to 32; `tr P_p` and `tr(P_p Sigma_a)`.
- **Eigenphases from the symmetric part.** For orthogonal `R`, `(R + R^T) / 2` has eigenvalues `cos theta_j`, each
  complex pair twice and the real eigenvalues `+1`, `-1` once. Jacobi on it, clip to `[-1, 1]`, `theta = acos`, sort.
  Then `sum_j cos(p theta_j) = tr R^p` for every `p`: G11 holds the two combs together.
- **Haar draws.** Gaussian entries by Box-Muller from SplitMix64 (`0x4B45594841415231`), Householder QR, then
  `Q diag(sign diag R)` (Mezzadri's fix). 4,000 draws at `D = 192`, shared: per draw the powers to 32 are formed once and
  `tr(R^p Sigma_a)` is taken for every key's `Sigma_a`.
- **Output.** One JSON line per key and per read, every number printed in hex beside decimal to 17 digits; the answer
  words are applied by `kb_reads.mjs` to the printed quantities only.

## 8. Gates, each with a planted fault it must convict

Every gate prints every row and every red row (M-FIRST-VIOLATION-ONLY). A red gate means no rule it serves is read. Every
plant is a change to a copy, never to a committed file, and fails by an error in what it breaks. A plant FAILS (the gate is
red and the step stops) if the gate does not convict it. Each plant names where it is nonzero in: the sector the plant acts
on, with its count printed before the gate that reads it first runs; a plant whose count is zero is replaced before that
gate runs (M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL). Each gate prints its count of items compared (M-VACUOUS-SUCCESS).

- **G0 instrument.** Every host, fragment, generator, comparer and `run.sh` equals by sha256 the instrument commit's list;
  EXACT. Plant P0: one byte appended to a copy of `run.sh`; G0 fails if it does not refuse. Nonzero in: that file.
- **G1 weights.** model.safetensors is 11,231,288 bytes with sha256 `31729a9d...3521`; its header is 4,656 bytes and
  lists 53 F32 tensors with the shapes of section 3; `head.weight` equals `wte.weight` byte for byte; the written V6D core
  is 11,030,016 bytes in layout order and its sha256 equals the committed one; EXACT. Plant P1: one flipped bit in a copy
  of the V6D core; G1 fails if it does not refuse the copy. Nonzero in: 1 bit of the core.
- **G2 text.** The text's size and sha256 as section 5; the 2,048 windows' starts by rule, each inside outer_val; the
  sha256 of each window's 256 bytes listed; the host's read log holds no byte below 17,764,697; EXACT. Plant P2: every
  start moved by one byte; G2 fails if the window list still equals. Nonzero in: every window whose shifted bytes differ
  (the count is printed; the plant stands only if it is at least 2,000 of 2,048).
- **G3 the lane.** `gw.wasm` reruns the lane's 16 pins on S16, S32, S64, S32P by T1 to T4, each file equal to
  `engine/kernel/pinsgw.json`; S32's and V6Q32Z's core digests equal the committed ones; EXACT. Plant P3: the lane's GWP2
  (one atom index off by one) in a copy of `g0_goldworm.wat`; G3 fails if fewer than 1 pin differs. Nonzero in: every
  code term.
- **G4 dense slot against its referee.** `gwd.wasm` and H-D write equal logits and 13 states, bit for bit, on V6D and DS
  by T1 to T4 (8 pins, `engine/kernel/pinsgwd.json`) and on V6D's 32 windows `k = 0, 64, ..., 1984`; EXACT. Plant P4a:
  `$gwd_mlp`'s `fc` sum run from index 191 down to 0 in a copy; G4 fails if no logit differs. Nonzero in: the logits whose
  sums depend on association; H-D prints the count on DS/T1 before G4 runs. Plant P4b: `fproj` read with stride 192 in
  place of 768; G4 fails if no state after write 2 differs. Nonzero in: every MLP write.
- **G5 regime.** `gwd.wasm` has no import, no `memory.grow`, `(memory 207 207)`, and its functions use only the admitted
  instruction list; `gw.wasm` and `kernel.wasm` rebuild byte-identical; EXACT. Plant P5: a `memory.grow` in a dead function
  of a copy; G5 fails if it passes. Nonzero in: the module.
- **G6 the score on CAL-1's protocol.** The positions are 129,429, first 17,764,705, last 19,447,269, EXACT. V6D's score
  on the kernel is within `tau_CAL = 4 Delta / ln 2` of the model card's `1.007349040026128`, where `Delta` is the largest
  `|logit_K - logit_R64|` over the scored rows. Derivation: a change of every logit by at most `Delta` moves
  `-log2 softmax` by at most `2 Delta / ln 2`; once for the kernel against the reals and once for the record's f32 engine,
  taken at the kernel's `Delta` (both f32, the same shapes; a record engine farther than that turns G6 red and an
  amendment answers it). `Delta` above `2^-10` is itself red. The score of R64 is printed beside. Plant P6a: the output
  table zeroed in a copy of the core: every logit `+0.0`, the score exactly 8 bits, G6 fails if it does not go red.
  Nonzero in: every scored row. Plant P6b: the target scored at offset `p - w_start`; G6 fails if it passes. Nonzero in:
  every scored row.
- **G7 RATCHET's page engine.** On the 32 windows, `d(K, PE)`, the largest logit distance between the kernel and the page
  engine, is at most one tenth of the least of three planted distances (M-FLOOR-UNSTAKED's factor of ten): (a) R64 with the
  erf GELU against R64; (b) the kernel on a copy with block 5's `fc` row 0 negated; (c) the kernel on a copy with `wpe` rows
  0 and 1 swapped. `d(K, R64)` is printed beside. G7 fails when `d(K, PE)` exceeds that tenth. Plant P7: the page engine
  given copy (c); G7 fails if it passes. Nonzero in: every logit of positions 0 and 1 and after.
- **G8 Haar sampler.** On 4,000 draws, for `p = 1..8` the mean of `tr R^p` within `3.4205 sqrt(p / 4000)` of `eta_p` and
  the variance within `3.4205 p sqrt(2 / 3999)` of `p` (16 tests at family level 0.01, two-sided). Plant P8: the QR without
  the sign fix: the mean trace sits near `-7.8` (paper check, section 12), `z` near `-490`; G8 fails if it passes. Nonzero
  in: every draw whose `R` has a negative diagonal entry.
- **G9 Procrustes recovery.** A Haar rotation `R0` and 2,048 Gaussian `x` with `y = R0 x`: `max |R - R0| <= D^2 eps_64 =
  8.2e-12`; with noise `2^-8`, `m(R, R0)` printed. Plant P9: the solver returns `V U^T`; it lands near `max |R0^T - R0|`,
  about 0.4; G9 fails if it passes. Nonzero in: every entry off the diagonal.
- **G10 eigen solver.** For every decomposition, `max |V Lambda V^T - S| <= 2^-40 max |S|` and `max |V^T V - I| <=
  2^-40`; EXACT in its count of refusals (0). Plant P10: the Jacobi rotation's sine sign flipped in a copy; G10 fails if no
  reconstruction is refused. Nonzero in: every rotation.
- **G11 two combs.** On every key, `|tr R^p (powers) - sum_j cos(p theta_j)| <= 1e-8` for `p = 1..32` (`p^2 D^2 eps_64 =
  8.4e-9` at `p = 32`). Plant P11: phases doubled (`cos(2 p theta)`); G11 fails if it passes. Nonzero in: every `p`.
- **G12 recovery on the spine's beat (positive controls with plants).** `kb_synth.mjs` builds states from schedules, 2,048
  windows, `x_0` Gaussian, `x_(t+1) = R_t x_t + 2^-8 e_t`, `D = 192` as 64 blocks of three axes, block `b` turning by
  `n phi_b` about its axis with `phi_b` drawn in `[pi/8, 3 pi/8)` (`0x4B45594245415431`), `Q` the order-3 turn of the axes
  in every block. (i) BEAT: sub-step `s = t mod 15`, frame `r = s div 5`, `(a, n)` the `s mod 5`-th of
  `(0,1) (1,1) (2,2) (1,1) (0,1)`, axis `a + r mod 3`: Lean's `frame r` as `turn^r` of `frame 0`. It must read SCHEDULE
  MIRROR-15, CHAIN CHAIN-CLOSES and JOINT BEAT-HELD. (ii) P12a, period 13: 13 Haar draws in turn; it must read
  PERIOD-OTHER(13) and NO-BEAT. (iii) P12b, unturned: frame 0 at every frame; it must read PERIOD-OTHER(5) and NO-BEAT.
  (iv) stationary keys for ORDER and RETURN: a period-15 key (96 planes at `2 pi k / 15`, `k = 1..7` in turn) must read
  PERIOD-15 and RETURN-15; a period-13 key (`k = 1..6` over 13) PERIOD-OTHER(13); a Haar key and a slow key (96 planes at
  0.05) NO-PERIOD; a period-3 key PERIOD-OTHER(3). (v) The real-data positive control, after V6D's states and before any
  read: V6D's 12 adjacent depth keys `D_w`, fitted pooled with their halves, read as a schedule of 12 must give `r_m(1)`
  UNEQUAL (the keys of different blocks differ); it fails if it reads EQUAL or BETWEEN. Each case fails if its read differs
  from the word stated. Nonzero in: every position key of each schedule (the paper values of section 19); for (v), every
  pair of adjacent writes.
- **G13 position read.** A table of 256 rows `w_t = cos(2 pi t / 15) u + g_t` (`u` a unit vector, `g_t` Gaussian at
  `0.1`) must read POSITION-TOP(15); a table of Gaussian rows must read POSITION-FLAT. Plant P13: the DFT's frequency taken
  as `1 / (p + 1)`; G13 fails if the first table still reads 15. Nonzero in: every `p`.
- **G14 state files.** Each of the 13 files per weight set is 402,653,184 bytes; its sha256 and its 2,048 per-window
  digests at reading equal those at writing; it holds no non-finite value; EXACT. Plant P14a: one flipped bit in a copy;
  P14b: windows 1 and 2 swapped in a copy; G14 fails if either passes. Nonzero in: that bit; those two windows.
- **G15 the second instrument.** On V6D's keys at writes 0, 6 and 12 and on the synthetic sets of G12, the blind author's
  quantities equal the instrument's: key entries within `2^-30`, combs within `1e-8`, ratios within `1e-6` relative; the
  answer words applied to either set of quantities are equal, EXACT. Plant P15: the instrument's `m` with `tr(A B)` in
  place of `tr(A^T B)`; G15 fails if the comparison passes. Nonzero in: every non-symmetric pair.

## 9. The second instrument, by a blind author

`PROCESS.md` rules 2 and 3. A separate session started outside the repository, given the sheet
`conformance/omega/KEY_BEAT1_SHEET.md` alone, logging what its harness loaded and every file it opened. **The sheet's
box:** inputs, a state file (`[N][256][192]` f32 little-endian), a schedule file (per step a list of 64 block rotations
given as axis and angle) and seeds in hexadecimal; quantities, the centred cross-covariance, the orthogonal factor of its
polar decomposition, `det`, the scale, `tr R^p` and `tr(R^p Sigma) / tr(Sigma)` for `p = 1..32`, the sorted eigenphases in
`[0, pi]`, `m` and `d` of two matrices, the medians over positions, the ratios to a named floor, the split by even and odd
windows, the window shift for the shuffled pairs, Haar draws and their moments, the power of a table at whole periods
2 to 32 and its row permutations; parameters, `D`, `N`, lags, seeds; outputs, JSON lines named `key`, `comb`, `phases`,
`dist`, `ratio`, `haar`, `power`, each number in hex and decimal. It gives no value, names no model, does not say which
periods or lags matter, states no bar and no answer word, and does not mention a beat, a frame or the number fifteen beside
any rule. The schedule files are named neutrally (A to G); the instrument holds the map to G12's cases. The author chooses
any algorithm for the polar factor and the eigenvalues. Its gate is G15. It shares with the instrument only the sheet and
the state files (M-LEGS-SHARE-A-FOOT).

## 10. Runs, order and budget

**Order.** 0. The freeze commit; the instrument commit (fragments, referee, hosts, analysis, sheet); the digests of DS, V6D's
core file and V6Q32Z committed alone. 1. Run 0: G0, G1, G13, then POSITION on `wpe` (no forward pass). 2. Gates: G2, G3,
G5, G4, G6, G7, G8, G9, G10, G11, G12 (i) to (iv). 3. States: V6D on `gwd.wasm`, then S32 and V6Q32Z on `gw.wasm`, each
with G14 at writing. 4. G14 at reading, G12 (v), G15. 5. Reads ORDER, RETURN, SCHEDULE, CHAIN, JOINT on the three sets. 6. The results, every
answer of every rule with its evidence path, then an independent read on a different model before any headline.

**Work, counted.** The forward pass is about 3.0e6 multiply-adds a byte. States: 524,288 bytes per weight set, 1.6e12
multiply-adds, three sets. The score gate: about 2.07e6 bytes on the kernel and the same on R64. G4: 8 pins and 32
windows on the referee. Analysis per weight set: 13 writes x 255 positions x 3 fits, each `2,048 x 192^2` multiply-adds
to accumulate and two Jacobi decompositions of order 192, plus 241 chains of 14 products. Haar: 4,000 draws.

**Resources.** `nice -n 19`, at most 4 threads, at most 15 GB of memory (one state file of 402,653,184 bytes and 255 f64
accumulators of 294,912 bytes per worker). **Disk:** 54 GB free now; the floor is 30 GB. States take 15,703,474,176
bytes; the synthetic sets are generated in memory from their seeds and never written (their digests are printed); the
score gate's logits take about 400 MB. A disk probe runs before every part that writes, and a part whose size would take
free disk below 30 GB stops before it writes (M-PROBE-THE-RESOURCE). No time is taken or recorded; GW-INFER-1's sealed
times stay sealed.

## 11. Kills

- **K1.** G4 red after one amendment: the dense slot is not built; nothing is read on V6D, every rule GATE-RED.
- **K2.** G6 or G7 red: the kernel's dense v6 is not the model; every rule GATE-RED.
- **K3.** G12 red: the analysis does not see the spine's beat on states built from it; every rule GATE-RED.
- **K4.** Free disk below 30 GB with states unwritten: the run stops; it resumes by part, never by a smaller window count.
- **K5.** Gates green and JOINT NO-BEAT with ORDER NO-PERIOD and RETURN NO-RETURN: the fifteen-step key is killed for
  GoldWorm v6 on this protocol. KEY-BEAT-2 and KEY-BEAT-3 read their own models.

## 12. Seen before this was written (all of it)

None of it sets a bar. Nothing of v6's weights or states has been seen.

1. **The record** (the scout's file scout_result.json in the session's scratch, four readers with file and line sources):
   Plato's Key's form and its paper (no spectrum, power, eigen-angle or period of `R`; no map inside one model; no chain
   back to the first model); RATCHET's READ-1 (the same map between depths 1 to 12 at position 127, T1 and T2 not held, T3
   held, its key-transfer measure defective); CAL-1 (1.007349038 with tanh GELU against the card's 1.007349040; the page
   engine 1.007349096130); no Holon record linking a learned model to the beat; RATCHET's HOLD.md of 2026-12-08.
2. **The Haar simulation** (the session's, `n = 48`, 1,500 draws, modified Gram-Schmidt): means 0.026, 1.040, 0.052,
   0.915, 0.047, 0.885, -0.150, 0.956 and variances 0.968, 2.115, 3.018, 3.947, 5.049, 5.797, 6.907, 7.841 for
   `p = 1..8`.
3. **The text's hash** above, and **v6's config** (6 blocks, width 192, 4 heads, context 256, tied output). **The weight
   file's JSON header**, read with no tensor loaded: 4,656 bytes, 53 F32 tensors, `head.weight` stored beside `wte.weight`,
   2,806,656 values.
4. **The Qwen RoPE ladder** (KEY-BEAT-2's confound): rope_theta 1e6, pair 4 at a period of 14.90 positions.
5. **This draft's paper arithmetic**, in scratch, on synthetic matrices and random draws only, off every model: the
   BEAT schedule's matrix distances (median `m(p)` 0 at `p = 15, 30` and at least 0.1897 elsewhere for `p <= 32`; 0.3451 at
   `p = 5`; spectra equal at every lag), its beat key at `1 - tr / D = 0.716`; the unturned schedule's `m(5) = 0`; the
   period-13 schedule's `m(15)` from 0.993 to 1.007; split-half floors near `1.6e-6` (`m`) and `1.6e-8` (`d`) at noise
   `2^-8`, the ratio of two full fits to the floor 0.46 and 0.42; a Haar pair's `d` near `6.7e-4`; the stationary keys'
   excesses (section 19); the mean trace of the QR without the sign fix, `-7.79` over 400 draws; noise-free recovery
   `6.8e-16`.

## 13. Taken as generated, for the strengthening pass

CAL-1's numbers, RATCHET's READ-1 lines, the scout's facts and the lane's gate records (`engine/kernel/GOLDWORM_LANE_LOG.md`,
`engine/kernel/gate_gw/STEP3_RECORD.md`) are taken as true when they were written. `kernel.wasm` `ce5ead1d` is not in
`engine/kernel/certified/`; nothing here stands on its letter, and G3 and G5 rerun what this campaign uses.

## 14. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what in this stake stops it |
|---|---|---|---|
| M-SPINE-UNREAD | read the object the spine names | staking a lone step key's period as the beat | section 2: Step 2 read and named; SCHEDULE, CHAIN and JOINT read the beat as a set |
| M-LONE-READ-FOR-A-JOINT | read the set | answering the question from ORDER | ORDER is named one key's order; the mirror is SCHEDULE's and JOINT's |
| M-JOINT-NOT-MEASURED | measure what the readers hold together | SCHEDULE and CHAIN read apart | JOINT reads them at one write; full and both halves must agree |
| M-READER-LEFT-OUT | name the reader, kept or fresh | the cache and the fit treated as outside | section 2's second row; the shuffled-pair twin reads what a fresh fit drops |
| M-BAR-FROM-THE-READ | no bar from the read | ratio bars set after seeing ratios | bars from counts (1,500 and 390 tests; the variance count of halves), section 6 |
| M-BOUND-HYPOTHESIS-UNMET | construct the theorem's hypotheses | the Haar moments used past their range | `2p <= D - 1` holds for `p <= 32`, `D = 192` |
| M-NULL-MISSTAKE | stake the null on the quantity read | a null from a different quantity | the twin is the same key on the same positions, other windows |
| M-SPREAD-OF-A-DETERMINISTIC-SERIES | a deterministic comb has no noise | the Haar `z` read as significance | the Haar scale is a reference; noise is read by halves |
| M-GAUGE-LAUNDER | a basis-free observable cannot see orientation | spectra alone read as the mirror | `r_m(5)` UNEQUAL is read beside `r_d(5)` EQUAL |
| M-PLANT-OBS, M-PLANT-SECTOR | a plant fires on the carrier of record, nonzero where it acts | plants on states no rule reads | G4's plants on V6D's windows; G12 on states built from the spine; counts printed first |
| M-CONTROL-CANNOT-FAIL | a control states its failing outcome | G12's cases with no word to miss | each case names the word it must read and fails otherwise |
| M-BASELINE-STARVED | give the compared arm the method's history | a null with fewer lags or positions | the twin keeps every position and lag; only the window changes |
| M-FLOOR-UNSTAKED | a read below ten times its floor is void | G7 with no floor | G7's tenth of the least planted distance; `d(K, R64)` printed |
| M-DEVICE-CLASS, M-TRUNCATION-AS-ERRORBAR | two classes; no tolerance from a record | the page engine held in bits | G4 in bits; G6 and G7 to derived tolerances |
| M-LEGS-SHARE-A-FOOT | name what two legs share | the blind author reusing the instrument's code | the sheet and the state files only (section 9) |
| M-EXIT-DISCRIMINATOR | an exit by count is not a result | Jacobi stopping at its sweep count | it throws (section 7) |
| M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT | a digest names its bytes; results stand on committed files | naming a file by role | G0, G1, G2, G14; results under `conformance/omega/` with digests |
| M-VERDICT-DROPS-A-STAKE, M-FIRST-VIOLATION-ONLY, M-VACUOUS-SUCCESS | every rule answered; every red row; counts | a quiet line | six answers, every gate row, every count |
| M-INSTRUMENT-NOT-THE-STATEMENT | measure the object named | v6's question answered on traced cores | the statement is V6D's; S32 and V6Q32Z are controls |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-WORD-NAMES-THE-WRONG-QUANTITY | an absence lists its protocol; a word names its quantity | "no period" said bare; "step" for bytes and writes alike | section 6's last paragraph; bytes, writes and sub-steps named apart |
| M-REGIME, M-PROBE-THE-RESOURCE | a number carries its regime; probe what the run needs | a full disk mid-write | the stake block's regime; the disk probe (section 10) |
| M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION | a quantity separates; every region a branch | a bar beside a cell | section 19 |
| M-SCREEN-SCOPE-UNSTATED, M-RESERVE-BREACHED | state a search's scope; keep off a held line | TinyStories-train read | section 15's scope; train bytes 84,000,000 to 89,999,999 untouched |

Considered and judged not to apply: M-VOLUME-SCALE (no grid), M-BARE-CHARGE (no charge), M-RETRODICTION-AS-PREDICTION
(nothing about nature is predicted), M-REFEREE-FIT-FORM (nothing is fitted to a limit).

## 15. Credits and prior art

Searched in `PRIOR_ART.md` (2026-12-21, by content: Procrustes, Plato, Haar, Diaconis, eigenphase, Floquet, transformer,
GoldWorm): no row. Credited by name: Plato's Key, Cheng, Liu, Sul, Baig, Yau and Ré (Hazy Research and Stanford,
2026-11-25); orthogonal Procrustes, Schönemann (1966); the moments of traces of Haar orthogonal powers, Diaconis and
Shahshahani (1994); Haar sampling with the sign fix, Mezzadri (2007); the Jacobi method in Rutishauser's form; GoldWorm v6,
Gold Lab (MIT); RATCHET (AGPL-3.0) for READ-1, CAL-1 and the page engine; TinyStories, Eldan and Li (arXiv:2305.07759);
SplitMix64, Steele, Lea and Flood (2014). Proposing rows is a root-document change and the research lead's.

## 16. What it does not claim

Any key between two models; any model but GoldWorm v6; quality beyond the score gate; anything about TinyStories-train;
a pin, a letter or a certificate for the dense slot beyond G4's equality; the joint of the 13 writes and three sets of
weights as one quantity (reported as a table, measured by nobody as one); that a period read on outer_val windows of 256
bytes holds on other text or longer context. Nothing is written in RATCHET.

## 17. Open for the research lead

- The reading of the lead's words above, and whether RATCHET's hold of 2026-12-08 covers reading v6's weights from Holon.
- The family level 0.01 behind `Z_O` and `Z_R` (the one chosen number in the bars).
- No row of `GANTT.md` holds this work.

## 18. After the freeze, in this order

The instrument commit; the digests commit; G0 to G15 with their plants, every red row recorded; run 0; the states; the
reads; the results under `conformance/omega/` with every answer and evidence path; the independent read; Study records in
`study/forward/kernel.key.beat1/`; `CAMPAIGNS.md` changed in the same batch.

## 19. The pre-review block

Paper values: the stationary keys' excesses are arithmetic on their eigen-angles (`e(15)` 36.54 for the period-15 key,
0.18 for the period-13 key, -1.00 for the slow key; 51.9 for the period-3 key, which ties at 15 and reads PERIOD-OTHER(3)
by the rule's tie); a Haar key's `e(15)` sits in `[-3, 3]` (three standard deviations). Ratios under equality sit near 0.5
by the variance count (paper checks 0.46 and 0.42); unequal cells use the floors of section 12.

```prereview
[
{"kind": "stake", "id": "S-ORD", "quantity": "Haar excess e(15) of one key", "margin": 0.5, "margin_reason": "the normal approximation of a Haar trace and the rounding of the paper values", "regions": [{"name": "RETURNS", "lo": 4.3546}, {"name": "NONE", "hi": 4.3546}], "separates": [["period-15", "period-13"], ["period-15", "haar"], ["period-15", "slow"]], "table": [{"hypothesis": "period-15", "label": "planes at 2 pi k/15", "reads": 36.54, "expect": "RETURNS"}, {"hypothesis": "period-13", "label": "planes at 2 pi k/13", "reads": 0.18, "expect": "NONE"}, {"hypothesis": "haar", "label": "a Haar draw", "reads": [-3.0, 3.0], "expect": "NONE"}, {"hypothesis": "slow", "label": "planes at 0.05", "reads": -1.0, "expect": "NONE"}, {"hypothesis": "period-3", "label": "planes at 2 pi/3", "reads": 51.9, "expect": "RETURNS"}]},
{"kind": "plant", "id": "P12-key15", "stake": "S-ORD", "lands": 36.54, "must": "RETURNS"},
{"kind": "plant", "id": "P12-key13", "stake": "S-ORD", "lands": 0.18, "must": "NONE"},
{"kind": "stake", "id": "S-RET", "quantity": "Haar excess e(15) of the lag keys", "margin": 0.5, "margin_reason": "as S-ORD; the lag keys of a stationary key are its powers", "regions": [{"name": "RETURNS", "lo": 4.0497}, {"name": "NONE", "hi": 4.0497}], "separates": [["period-15", "haar"], ["period-15", "slow"]], "table": [{"hypothesis": "period-15", "label": "stationary period-15 key", "reads": 36.54, "expect": "RETURNS"}, {"hypothesis": "haar", "label": "stationary Haar key", "reads": [-3.0, 3.0], "expect": "NONE"}, {"hypothesis": "slow", "label": "stationary slow key", "reads": -1.0, "expect": "NONE"}]},
{"kind": "plant", "id": "P12-ret15", "stake": "S-RET", "lands": 36.54, "must": "RETURNS"},
{"kind": "stake", "id": "S-SCH15", "quantity": "r_m(15), matrix distance at lag 15 over the split-half floor", "margin": 0.2, "margin_reason": "the spread of the ratio of two full fits to the floor (0.46 and 0.42 in the paper checks)", "regions": [{"name": "EQUAL", "hi": 1.0}, {"name": "UNEQUAL", "lo": 2.0}], "separates": [["beat", "period-13"]], "table": [{"hypothesis": "beat", "label": "BEAT schedule", "reads": [0.25, 0.75], "expect": "EQUAL"}, {"hypothesis": "unturned", "label": "frame 0 repeated", "reads": [0.25, 0.75], "expect": "EQUAL"}, {"hypothesis": "period-13", "label": "13 Haar draws in turn", "reads": [100000, 1000000], "expect": "UNEQUAL"}]},
{"kind": "plant", "id": "P12-beat15", "stake": "S-SCH15", "lands": 0.5, "must": "EQUAL"},
{"kind": "plant", "id": "P12a", "stake": "S-SCH15", "lands": 600000, "must": "UNEQUAL"},
{"kind": "stake", "id": "S-SCH5M", "quantity": "r_m(5), matrix distance at lag 5 over the floor", "margin": 0.2, "margin_reason": "as S-SCH15", "regions": [{"name": "EQUAL", "hi": 1.0}, {"name": "UNEQUAL", "lo": 2.0}], "separates": [["beat", "unturned"]], "table": [{"hypothesis": "beat", "label": "BEAT: frames turned (m = 0.3451)", "reads": [10000, 1000000], "expect": "UNEQUAL"}, {"hypothesis": "unturned", "label": "frame 0 repeated (m = 0)", "reads": [0.25, 0.75], "expect": "EQUAL"}]},
{"kind": "plant", "id": "P12b", "stake": "S-SCH5M", "lands": 0.5, "must": "EQUAL"},
{"kind": "plant", "id": "P12-beat5m", "stake": "S-SCH5M", "lands": 200000, "must": "UNEQUAL"},
{"kind": "stake", "id": "S-SCH5S", "quantity": "r_d(5), eigenphase distance at lag 5 over the floor", "margin": 0.2, "margin_reason": "as S-SCH15", "regions": [{"name": "EQUAL", "hi": 1.0}, {"name": "UNEQUAL", "lo": 2.0}], "separates": [["beat", "period-13"]], "table": [{"hypothesis": "beat", "label": "BEAT: equal angles at lag 5", "reads": [0.25, 0.75], "expect": "EQUAL"}, {"hypothesis": "period-13", "label": "two Haar draws (d near 6.7e-4)", "reads": [10000, 100000], "expect": "UNEQUAL"}]},
{"kind": "plant", "id": "P12-beat5s", "stake": "S-SCH5S", "lands": 0.5, "must": "EQUAL"},
{"kind": "stake", "id": "S-CHAIN", "quantity": "r_c, composed 15 keys against the direct lag-15 key, over the chain floor", "margin": 0.2, "margin_reason": "the composed chain carries 15 fits' noise; the ratio sits near 0.27 by the variance count", "regions": [{"name": "EQUAL", "hi": 1.0}, {"name": "UNEQUAL", "lo": 2.0}], "separates": [["beat", "shuffled"]], "table": [{"hypothesis": "beat", "label": "BEAT schedule", "reads": [0.1, 0.6], "expect": "EQUAL"}, {"hypothesis": "shuffled", "label": "direct key on shuffled pairs", "reads": [1000, 1000000], "expect": "UNEQUAL"}]},
{"kind": "plant", "id": "P12-chain", "stake": "S-CHAIN", "lands": 0.3, "must": "EQUAL"},
{"kind": "plant", "id": "P12-chain-shuf", "stake": "S-CHAIN", "lands": 40000, "must": "UNEQUAL"},
{"kind": "stake", "id": "S-CAL", "quantity": "V6D's score on CAL-1's protocol, bits per byte", "margin": 0.001, "margin_reason": "tau_CAL is at most 4 x 2^-10 / ln 2 = 0.0056, G6's cap on Delta", "regions": [{"name": "WITHIN-CAP", "lo": 1.001749, "hi": 1.012949}, {"name": "FAR", "lo": 1.5}], "separates": [["mapped", "head-zeroed"]], "table": [{"hypothesis": "mapped", "label": "the dense slot as specified", "reads": [1.007349, 1.00735], "expect": "WITHIN-CAP"}, {"hypothesis": "head-zeroed", "label": "output table zeroed", "reads": 8.0, "expect": "FAR"}]},
{"kind": "plant", "id": "P6a", "stake": "S-CAL", "lands": 8.0, "must": "FAR"},
{"kind": "stake", "id": "S-HAAR", "quantity": "z of the mean of tr R over 4,000 draws", "margin": 0.5, "margin_reason": "a normal z over 4,000 draws", "regions": [{"name": "PASS", "lo": -3.4205, "hi": 3.4205}, {"name": "FAIL-LOW", "hi": -3.4205}], "separates": [["haar", "no-sign-fix"]], "table": [{"hypothesis": "haar", "label": "sign fix", "reads": [-2.5, 2.5], "expect": "PASS"}, {"hypothesis": "no-sign-fix", "label": "no sign fix (mean -7.79)", "reads": [-560, -420], "expect": "FAIL-LOW"}]},
{"kind": "plant", "id": "P8", "stake": "S-HAAR", "lands": -490, "must": "FAIL-LOW"},
{"kind": "stake", "id": "S-PROC", "quantity": "max |R - R0| on noise-free pairs", "margin": 1e-12, "margin_reason": "the noise-free recovery measured 6.8e-16 in the paper check", "regions": [{"name": "PASS", "hi": 8.2e-12}, {"name": "FAIL", "lo": 1e-06}], "separates": [["correct", "transposed"]], "table": [{"hypothesis": "correct", "label": "U V^T", "reads": [0, 1e-14], "expect": "PASS"}, {"hypothesis": "transposed", "label": "V U^T", "reads": [0.2, 1.0], "expect": "FAIL"}]},
{"kind": "plant", "id": "P9", "stake": "S-PROC", "lands": 0.4, "must": "FAIL"},
{"kind": "stake", "id": "S-COMB", "quantity": "max over p of |tr R^p by powers - sum cos(p theta)|", "margin": 1e-09, "margin_reason": "p^2 D^2 eps_64 = 8.4e-9 at p = 32", "regions": [{"name": "PASS", "hi": 1e-08}, {"name": "FAIL", "lo": 0.01}], "separates": [["correct", "doubled"]], "table": [{"hypothesis": "correct", "label": "phases as computed", "reads": [0, 1e-10], "expect": "PASS"}, {"hypothesis": "doubled", "label": "cos(2 p theta)", "reads": [1, 60], "expect": "FAIL"}]},
{"kind": "plant", "id": "P11", "stake": "S-COMB", "lands": 10, "must": "FAIL"},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "POS": ["TOP", "FLAT"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "POSITION-TOP", "when": {"POS": ["TOP"]}}, {"id": "POSITION-FLAT", "when": {"POS": ["FLAT"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "KEY": ["P15", "POTHER", "NONE", "SPLIT"], "S32": ["same15", "other"], "POS": ["at-answer", "elsewhere"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "UNRESOLVED", "when": {"KEY": ["SPLIT"]}}, {"id": "ARCHITECTURE-15", "when": {"KEY": ["P15"], "S32": ["same15"]}}, {"id": "CONFOUNDED", "when": {"KEY": ["P15", "POTHER"], "POS": ["at-answer"]}}, {"id": "PERIOD-15 or RETURN-15", "when": {"KEY": ["P15"]}}, {"id": "PERIOD-OTHER or RETURN-OTHER", "when": {"KEY": ["POTHER"]}}, {"id": "NO-PERIOD or NO-RETURN", "when": {"KEY": ["NONE"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "SCH": ["MIRROR", "P15", "POTHER", "NONE", "SPLIT"], "S32": ["same15", "other"], "POS": ["at-answer", "elsewhere"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "UNRESOLVED", "when": {"SCH": ["SPLIT"]}}, {"id": "ARCHITECTURE-15", "when": {"SCH": ["MIRROR", "P15"], "S32": ["same15"]}}, {"id": "CONFOUNDED", "when": {"SCH": ["MIRROR", "P15", "POTHER"], "POS": ["at-answer"]}}, {"id": "MIRROR-15", "when": {"SCH": ["MIRROR"]}}, {"id": "PERIOD-15", "when": {"SCH": ["P15"]}}, {"id": "PERIOD-OTHER", "when": {"SCH": ["POTHER"]}}, {"id": "NO-PERIOD", "when": {"SCH": ["NONE"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "CH": ["EQUAL", "UNEQUAL", "BETWEEN"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "CHAIN-CLOSES", "when": {"CH": ["EQUAL"]}}, {"id": "CHAIN-OPEN", "when": {"CH": ["UNEQUAL"]}}, {"id": "UNRESOLVED", "when": {"CH": ["BETWEEN"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "SCHLINE": ["MIRROR-15", "CONFOUNDED", "ARCHITECTURE-15", "OTHER"], "CHW": ["EQUAL", "UNEQUAL", "BETWEEN"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "CONFOUNDED", "when": {"SCHLINE": ["CONFOUNDED"]}}, {"id": "ARCHITECTURE-15", "when": {"SCHLINE": ["ARCHITECTURE-15"]}}, {"id": "NO-BEAT", "when": {"SCHLINE": ["OTHER"]}}, {"id": "UNRESOLVED", "when": {"CHW": ["BETWEEN"]}}, {"id": "BEAT-HELD", "when": {"CHW": ["EQUAL"]}}, {"id": "BEAT-SPLIT", "when": {"CHW": ["UNEQUAL"]}}]},
{"kind": "numbers", "cited": [{"value": "step2_three_frames_one_beat", "source": "lean/CIRISHolon/StraightLine.lean"}, {"value": "0x250000", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "0x5500", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "126 126", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "0x4757494E46455231", "source": "literature: GW-INFER-1's stake, branch forward/gw-infer1, section 4"}, {"value": "1.007349040026128", "source": "literature: RATCHET experiments/kindscope/vendor/goldworm-v6/upstream/eval_results.json:105"}, {"value": "129,429", "source": "literature: RATCHET experiments/kindscope/PREREG_CAL1.md:17"}, {"value": "1.007349096130", "source": "literature: RATCHET experiments/kindscope/CAL1_RESULTS.md and wasm/cal_result.json, via the scout's record"}, {"value": "11,231,288", "source": "literature: RATCHET experiments/kindscope/vendor/goldworm-v6/README.md:21 and the scout's sha256sum"}, {"value": "4,656", "source": "derived: the weight file's 8-byte header length, read 2026-12-21 with no tensor loaded"}, {"value": "2,757,504", "source": "derived: 2 x 49,152 + 384 + 6 x 443,136"}, {"value": "0xCF0000", "source": "derived: 0x10000 + 0x250000 + 0xA90000 = 207 x 65,536"}, {"value": "5,234,491,392", "source": "derived: 2,048 x 13 x 256 x 192 x 4"}, {"value": "15,703,474,176", "source": "derived: 3 x 5,234,491,392"}, {"value": "4.3546", "source": "derived: the normal quantile at 1 - 0.01 / 1,500"}, {"value": "4.0497", "source": "derived: the normal quantile at 1 - 0.01 / 390"}, {"value": "3.4205", "source": "derived: the normal quantile at 1 - 0.01 / 32"}, {"value": "36.54", "source": "derived: (192 + 10.43) / sqrt(29) for 96 planes at 2 pi k / 15, k = 1..7 in turn"}, {"value": "0.3451", "source": "derived: the BEAT schedule in scratch, section 12 item 5"}, {"value": "-7.79", "source": "derived: 400 QR draws without the sign fix, section 12 item 5"}, {"value": "54 GB", "source": "literature: the scout's resources reader, df -h, 2026-12-21"}]},
{"kind": "new_files", "paths": ["conformance/omega/KEY_BEAT1_STAKE.md", "conformance/omega/KEY_BEAT1_SHEET.md", "engine/kernel/build_gwd.sh", "engine/kernel/key_beat1/run.sh", "engine/kernel/pinsgwd.json", "engine/crates/holon-kernel-ref/src/goldworm_dense.rs", "engine/crates/holon-kernel-ref/examples/gwdense.rs", "engine/crates/holon-kernel-ref/examples/gwdense64.rs", "run.sh"]}
]
```
