# KEY-BEAT-1 stake: does Plato's Key, fitted within GoldWorm v6, carry the beat's fifteen-step schedule (three frames of five, turned copies), read on the kernel's GoldWorm lane with a dense slot

DRAFT 1, not frozen. Written 2026-12-21 on branch `forward/key-beat1` (worktree from `origin/main` at `5c405b3f0`), as
step 3 (Stake) of a forward study run by `PROCESS.md`. **Nothing in this file has been written, built or run.** No
forward pass was taken for it, GoldWorm v6's weights were not loaded into running code, nothing was computed on its
position table or on any model state, and no sealed record was opened. The arithmetic below (the beat's lag fractions,
the synthetic controls' paper values, the quantiles) is arithmetic on Lean's lists and on the stake's own definitions.
What follows: three adversarial reviews, a mend, an independent read of the mend on a different model, the audit, then a
freeze commit that changes only the status lines.

Audit dating: the repository's audit reads the first dated freeze mark in a file as its freeze date. This draft is
audited as Frozen 2026-12-21, the date it was written, so that every check and every misfit registered on or before that
day applies to it. The freeze commit writes its own date into `status:` and `frozen at:`.

## WHY THIS WORK

Study's meta-goal (numbered M−1 there), "Promote sustainable adaptive coherence enabling diverse sentient beings to pursue
flourishing", is served by CIRISHolon's kernel, which hosts a model's forward pass as a trace
(`engine/kernel/SPEC_GOLDWORM.md`). The research lead asked, 2026-12-21: "the question is if the platos key has a 15
step rotational period that mirrors the holon kernel. Goldworm is the toy model, qwen 0.6 allows testing with a larger
set of weights if appropriate, may require a bespoke training tun" (cut off; read "run"). It serves the lead's earlier
request: "test the goldworm kernel adapter with different sets of weights against other inference options ... Use the
study repo approach enhanced with the holon repo forward tooling". This is the Ask (step 1) of a forward study.

KEY-BEAT-1 is the first of three campaigns. KEY-BEAT-2 reads Qwen3-0.6B (28 layers, so depth holds 15 steps; its RoPE
pair 4 has period 14.90 positions, a confound its own stake handles). KEY-BEAT-3 is the bespoke training run (new-seed
GoldWorms, the key across models). Neither is staked here.

## The reading taken of the research lead's words (the lead can overrule any line)

- "Plato's Key" is read as its own form: `z_B = mu_B + s R (z_A - mu_A)`, `R = U V^T` from the SVD of the centred
  cross-covariance, reflections allowed, `s` the ratio of centred Frobenius norms, fitted in closed form (Cheng, Liu,
  Sul, Baig, Yau and Ré, Hazy Research, 2026-11-25; paper eq. (1)). Here both ends are states of one model, so `R` maps
  one 192-dimensional space into itself and has a spectrum and powers.
- "A 15 step rotational period that mirrors the holon kernel" is read as the object `StraightLine.lean` Step 2 names: the
  beat, fifteen sub-steps as one set, three frames of five that are turned copies of each other, with one frame not
  carried to itself (section 2). The kernel's 15 is a schedule, not an operator that returns to the identity: the beat
  operator is not the identity (`papers/II.md` line 31, Proposition 2.2: it is plus or minus 1 at exactly 36 nodes of the
  zone). So "mirrors" is read as a schedule of keys with least period 15 whose three frames are turned copies, never as
  one key of order 15 alone.
- "Goldworm" is read as GoldWorm v6, dense, as trained, the carrier of every rule.
- "The goldworm kernel adapter with different sets of weights" is read as lane GW of the kernel, given a dense slot for
  v6 (section 4), with two other sets of weights run through the same lane as controls: S32 (all drawn) and V6Q32Z (v6's
  trained skeleton with a drawn object).
- "Other inference options" is read as RATCHET's page engine and the Rust referee beside the kernel (gates G4, G5).

RATCHET's HOLD.md (2026-12-08): "hold here on any goldworm/object work, freeze/save to main, let's hold for market 4".
This campaign reads v6's weights read-only from Holon and writes nothing in RATCHET.

## The stake block

```
task: none on GANTT.md (no row holds a learned model against the beat; open for the research lead)
experiment: study/forward/kernel.key.beat1
registration: KEY-BEAT-1
status: DRAFT 1, not frozen
kind: READ (spectra, powers and lags of keys fitted within one model, beside controls built from the spine)
kernel tier: lane GW, hand-written WebAssembly (engine/kernel/gw.wasm; joined engine/kernel/kernel.wasm ce5ead1d, not in engine/kernel/certified/), with a dense MLP slot GW-D written after the freeze on the lane's own leaves ($gelu_f32, $tanh_f32, $exp_f32, $gw_ln, $osum_dot_f32), bit for bit with a Rust referee; no device tier
regime: one cloud container (x86-64, 4 threads, 15 GiB, no device tier); every run under nice -n 19, at most 4 threads, at most 15 GB of memory, 30 GB of disk kept free; versions printed by G0; no time is taken or recorded
carrier: GoldWorm v6, RATCHET's vendor/goldworm-v6/model.safetensors, 11,231,288 bytes, sha256 31729a9deb9160b045d399e2775c18972ab7ed7465eb8411b05eb801b3753521, read-only
text: TinyStories-valid.txt, 19,447,282 bytes, sha256 94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4; outer_val [17,764,697, 19,447,282) only, its bytes' sha256 d5eaffa222fa33b055007d9ffc6cc1af7e77bc79ccc81a5e531ef8c9fe2c58ac
windows: 4,096 windows of 256 bytes at 17,764,697 + 384 j (j = 0..4095), each run from a reset; their 1,048,576 bytes' sha256 02c0ba004d82f2ac47a6311ae31ad6e6cee51bc753632b9f535e56a2c0654492; quarter q = j mod 4, block b = j mod 16
weight sets: V6 (dense v6 on GW-D, the carrier), V6Q32Z and S32 (lane GW, controls)
rule.ORDER.answers: GATE-RED | ARCHITECTURE-15 | PERIOD-15 | CONFOUNDED(p) | PERIOD-OTHER(p) | NO-PERIOD
rule.RETURN.answers: GATE-RED | ARCHITECTURE-15 | PERIOD-15 | CONFOUNDED(p) | PERIOD-OTHER(p) | NO-PERIOD
rule.SCHEDULE.answers: GATE-RED | ARCHITECTURE-15 | MIRROR-15 | PERIOD-15 | CONFOUNDED(p) | PERIOD-OTHER(p) | BLIND | NO-PERIOD
rule.CHAIN.answers: GATE-RED | CHAIN-BREAKS | CHAIN-HOLDS
rule.POSITION.answers: GATE-RED | WPE-PERIOD(p) | WPE-NO-PERIOD
rule.TEXT.answers: GATE-RED | TEXT-PERIOD(k) | TEXT-NO-PERIOD
rule.DEPTH.answers: GATE-RED | DEPTH-2 | DEPTH-NOT-2
expected: ORDER NO-PERIOD; RETURN CONFOUNDED(k); SCHEDULE NO-PERIOD; CHAIN CHAIN-BREAKS; POSITION WPE-NO-PERIOD; TEXT TEXT-PERIOD(k); DEPTH DEPTH-2
chance: none set (the practice since conformance/unify/HAND_CARRIER1_STAKE.md:3 is to name the expected answer and find out)
work count: per weight set 4,096 windows x 256 steps = 1,048,576 kernel steps and 13,631,488 states of 192 values; CAL-1's protocol 129,429 scored positions in 8,090 windows on GW-D and on the page engine
second instrument: written by a blind author from conformance/omega/KEY_BEAT1_SHEET.md alone (section 9); its gate is G12
rerun: bash engine/kernel/key_beat1/run.sh --set <V6|V6Q32Z|S32|SYN> --out conformance/omega/key_beat1_runs/<set> (written after the freeze, before any read; it runs the gates first and stops on a red gate)
frozen at: not frozen
```

## 1. The question, and its edges

**The question.** Within GoldWorm v6, does a key of Plato's Key's own form, fitted from a state to a later state, carry a
schedule of least period fifteen whose three frames of five are turned copies of one another, as the beat of
`StraightLine.lean` Step 2 is; and does the key's own spectrum, or the state's return, show fifteen?

**The thing studied** is the set of keys fitted on v6's residual states: at a fixed write `w` (13 a byte: `w = 0` the
embedding `wte + wpe`, `w = 2l + 1` after block `l`'s attention, `w = 2l + 2` after its MLP), the keys from byte `t` to
byte `t + k` within a 256-byte window; at a fixed byte, the keys from write `w` to write `w + 1`. **Its edges.** In: the
states of 4,096 windows of outer_val, run from a reset; v6's position table `wpe`; the bytes of outer_val. Out: any
quality figure beyond CAL-1's check; TinyStories-train (its bytes 84,000,000 to 89,999,999 are sealed for RATCHET and
nothing here touches them); any map between two models; Qwen; training. Depth has only 12 steps in v6, so depth enters
only the order read and the schedule read's real-data control (rule R7).

**What a model's keys can and cannot show** is the table of section 2: a learned residual stream has no axes, so the
conjuncts of Step 2 that speak of axes reach the keys only through their basis-free shadows.

## 2. The spine

witness: step2_three_frames_one_beat

`lean/CIRISHolon/StraightLine.lean` lines 142 to 180 define the sub-step (an axis and a size in half-cells), the frame
(five sub-steps `a b c b a` of sizes 1, 1, 2, 1, 1, frame `r` with the axes turned `r` places) and the beat (`frame 0 ++
frame 1 ++ frame 2`). Lines 419 to 476 define `turn` (axis + 1 mod 3, order 3), `hopsOn`, and prove `Step2`, the
conjunction of seven statements. The stake reads the object the spine names: the beat as a set of fifteen keys and its
frames as turned copies, never the lone key. Each conjunct, mapped onto a read:

| conjunct | what it states | the read of a model's keys | can keys show it |
|---|---|---|---|
| `beat_length` | the beat is 15 sub-steps | the least lag `P` at which the position-resolved keys repeat (R3: `U(P) = 0`) | yes: `P = 15` |
| `frame_length` | each frame is 5 | lag 5 is where R3 tests the turned copy; `15 = 3 x 5` | only through lag 5: a period-15 schedule with no lag-5 structure is PERIOD-15, not MIRROR-15 |
| `frame_turn` | turning frame `r` gives frame `r + 1` | `R_{t+5}` has the eigenphases of `R_t` at every `t` (`V(5) = 0`) | its basis-free shadow only: one common turn `Q` is not fitted, and equal spectra also admit an inverse (M-GAUGE-LAUNDER) |
| `beat_turn` | turning the beat moves its first frame to the end | `V(5) = 0` over the whole beat with `P = 15`; three lag-5 shifts close at lag 15 | the shadow only: `Q^3 = I` is a statement about `Q`, not read |
| `frame_not_turned` | one frame is not carried to itself | the matrices at lag 5 differ (`U(5) > 0`) | yes |
| `frame_axes_differ` | on one frame the axes get [1, 1], [1, 1], [2] | within a frame the five keys' spectra are not all alike (lags 1 and 2, printed) | no axes in a residual stream: printed, not answered |
| `beat_axes_alike` | over the beat each axis gets four unit hops and one double hop | the multiset of the fifteen keys' spectra repeats frame by frame, implied by `V(5) = 0` | no axes: not separately readable |

The inequality of `frame_not_turned` marks the case the run looks at: at lag 5 the matrices must differ while the spectra
agree. A schedule of one unturned frame repeated (tier S1's, `engine/kernel/SPEC_S1P.md`) has matrix period 5 and is
read PERIOD-OTHER(5), never MIRROR-15 (plant P9b). The composed beat key not being the identity is the kernel's own case
(on the synthetic beat it sits at `d = 1.2368` from the identity) and does not count against a reading.

Hypotheses constructed. `Step2` has no hypotheses; it is decided on Lean's lists. The synthetic controls (section 7)
construct its objects exactly: the generator reads the fifteen sub-steps from the text of `frame` in
`lean/CIRISHolon/StraightLine.lean` (G9a) and builds `turn` as one order-3 rotation `Q`. No hypothesis of Step 2 is
constructed on the model: what the model's keys hold is the read. The theorem of Diaconis and Shahshahani (1994) gives
the Haar moments exactly under the hypothesis `2p <= D - 1`; the run constructs it: `p <= 33` and `D = 192`.

misfits: M-SPINE-UNREAD, M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-GAUGE-LAUNDER,
M-NULL-MISSTAKE, M-BAR-FROM-THE-READ, M-BOUND-HYPOTHESIS-UNMET, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL,
M-PROVENANCE-OVERREACH, M-BASELINE-STARVED, M-CAUSE-WITHOUT-ITS-CONTROL, M-FLOOR-UNSTAKED, M-FORMAT-FLOOR,
M-DEVICE-CLASS, M-INSTRUMENT-NOT-THE-STATEMENT, M-LEGS-SHARE-A-FOOT, M-VACUOUS-SUCCESS, M-STALE-INSTRUMENT,
M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION, M-BIN-OVER-TOLERANCE, M-REGIME, M-SCREEN-SCOPE-UNSTATED,
M-VERDICT-DROPS-A-STAKE, M-RESERVE-BREACHED.

Contacts by wording only: **M-PROVENANCE-OVERREACH**, by "sha256": every digest names the bytes it was taken of (G1).
**M-FORMAT-FLOOR**, by "printed precision": G4's bar is the printed precision of CAL-1's record. **M-STALE-INSTRUMENT**,
by "results document": section 17. **M-SPINE-UNREAD**, by its phrases: this section reads the spine.

## 3. The three relational rows

- **One thing or the set: the set.** The question's object is the beat, fifteen keys held as one schedule with three
  turned frames; it is read only on the set (R3, the position-resolved keys `R_0 .. R_254` at one write) and on their
  joint (R4, fifteen keys composed). R1 reads lone keys, and the stake says so: on the spine's own synthetic beat a lone
  sub-step key has least period 7 (its angle is `2 pi / 7`), never 15, so a lone key cannot hold the beat
  (M-LONE-READ-FOR-A-JOINT). R1 and R2 answer whether a key or a state has a period of its own; they do not answer the
  mirror.
- **Which reader, kept or fresh.** The model's reader of each window is kept across its 256 bytes (the lane's key/value
  cache) and fresh at each window (`gw_reset`): 4,096 fresh readers per weight set. The key is a second reader: one map
  per position, fitted across windows, fresh per quarter. What it drops: each window's own map (a key is a population
  map), and every state of a window not at the paired positions. The kernel keeps nothing across windows; G6 replays one
  window in 16 from a reset and must match bit for bit.
- **The joint measured or not.** Measured where the question needs it. The joint of fifteen keys: R4 composes them and
  sets the product against the direct lag-15 key, the paper's chaining test within one model. The joint of three frames:
  R3 reads all fifteen keys at once (`P`, `U(5)`, `V(5)`). The joint of readers: four quarters of windows, each its own
  fitted reader, are read together in every cross-quarter distance (section 6), so no reading stands on one reader.
  Measured by nobody as one quantity: the joint of the three weight sets (reported as a table) and of R1 to R7 (seven
  answers, side by side).

## 4. The carrier, the text and the weight sets

**V6 (the carrier).** Dense GoldWorm v6 as RATCHET vendors it (its goldworm.py is the reference forward): pre-LN GPT-2
style, bytes in (vocabulary 256), context 256, width `D = 192`, 6 blocks, 4 heads x 48, MLP 768, bias-free linears, tanh
GELU, LayerNorm eps `1e-5`, output table tied to the input embedding, learned absolute positions `wpe` [256, 192], no
rotary embedding. Trained on TinyStories-valid bytes [0, 17,502,553); outer_val is held out. Its weights are read from
RATCHET's file, read-only, digest checked at every load (G1).

**GW-D, the dense slot.** Lane GW loads only its traced 76-tensor layout; dense v6's `mlp.fc` [768, 192] and `mlp.proj`
[192, 768] have no slot in it. GW-D adds one: the dense MLP `x += proj GELU(fc LN2(x))` in hand-written WebAssembly on the
lane's own leaves, the rest of the block unchanged. Its spec, `engine/kernel/SPEC_GOLDWORM_DENSE.md`, is written after
the freeze and before any read; it fixes the order of every sum. A Rust referee (`gwd_run`, a new example of
`holon-kernel-ref`) computes the same order; G3 holds them equal bit for bit. GW-D is checked against CAL-1's recorded
score on CAL-1's own protocol (G4) and against RATCHET's page engine (G5).

**V6Q32Z (control: v6's skeleton, a drawn object).** v6's `wte`, `wpe`, `ln_f` and per block `ln1`, `attn.qkv`,
`attn.proj`, `ln2`, as stored; the object tensors `ut`, `v`, `az`, `ay` drawn by the lane's draw rule
(`engine/kernel/SPEC_GOLDWORM.md` section 9) with seed `0x4757494E46455231` at their own tensor index, `q = 32`, 192
atoms; every entry of `s` and `s2` set to `+0.0`. It asks what the trained attention and embeddings carry without v6's
MLP.

**S32 (control: the architecture alone).** The lane's pinned core S32 (`engine/kernel/pinsgw.json`, seed
`0x474F4C44574F524D`), all drawn. A reading v6 shares with S32 is the architecture's, not training's
(M-CAUSE-WITHOUT-ITS-CONTROL): its answer word is ARCHITECTURE-15.

Every weight set is given the same windows, the same reset at each window and the same history within it
(M-BASELINE-STARVED).

**The text.** TinyStories-valid.txt as downloaded 2026-12-21, equal by sha256 to RATCHET's record (PREREG_CAL1.md lines
14 and 15; eval_results.json line 8). Only outer_val is read for states and for R6.

## 5. The key and the states

**States.** For window `j`, byte `t = 0..255` and write `w = 0..12`, `x[j,t,w]` is `gw_state(w)` after step `t`, as f32.
Per weight set the states are one file of 10,468,982,784 bytes, written once, named by sha256 (G6), reduced one write at
a time, then deleted; `run.sh` regenerates it bit for bit.

**The key** on pairs `(a_i, b_i)`, in float64: means `mu_a`, `mu_b`; `M = sum (b - mu_b)(a - mu_a)^T`; `M = U S V^T`;
`R = U V^T`; `s = |B - mu_b|_F / |A - mu_a|_F`; `det(R)` printed for every key. `R` is orthogonal, reflections allowed.

**The distances.** For two keys, `d(X, Y) = 1 - tr(X^T Y) / D`, which for orthogonal keys is `|X - Y|_F^2 / (2D)`.
The eigenphases of an orthogonal `R` are `arccos` of the eigenvalues of `(R + R^T) / 2`, a symmetric problem, sorted,
`D` of them; `e(X, Y) = (1 / (pi D)) sum_k |theta_k(X) - theta_k(Y)|`. Neither moves under a change of basis applied to
both keys; `e` does not see orientation (an inverse has the same list).

**The keys read.**
- Position keys: `R_t^w`, from `x[., t, w]` to `x[., t+1, w]` over the windows of a quarter (1,024 pairs), `t = 0..254`;
  and the direct lag-15 keys `D_t^w`, from `t` to `t + 15`, `t = 0..240`.
- Lag keys: `L_k^w`, pairs `(x[j,t,w], x[j,t+k,w])` over all `t` and the windows of a block (about 65,000 pairs) and
  pooled, `k = 1..33`.
- Depth keys: `H_w`, pairs `(x[j,t,w], x[j,t,w+1])` over all `t`, per block, per quarter and pooled, `w = 0..11`.
- Shuffled-pair keys: the same fits with the targets drawn from another window at the same position (20 draws per key,
  seeded); they keep each side's statistics and break the pairing.

## 6. Rules (exactly one answer per rule: the first that applies, in the order written)

Bars come from counts: a family of tests on one weight set holds an error of 0.01, split evenly (Bonferroni) over the
tests named with each rule. A red gate a rule rests on gives GATE-RED and nothing else of that rule is read. Every rule
is answered for V6; V6Q32Z and S32 are answered with the same rules and printed beside it.

- **R1 ORDER (the key's own period; 25 keys).** Keys: the 13 lag-1 keys `L_1^w` and the 12 depth keys `H_w`. For a key
  `R`, `c(p) = tr(R^p) / D` and `c_w(p) = tr(R^p S_a) / tr(S_a)`, `S_a` the covariance of its source states, `p =
  1..33`. A return at `p` (`p = 2..32`) needs four things: (i) `c_w(p)` is a strict peak of the pooled key (above
  `c_w(p - 1)` and `c_w(p + 1)`); (ii) its height `h(p) = c_w(p) - max(c_w(p - 1), c_w(p + 1))`, taken on the 16 block
  keys, has a Student statistic above `t* = 5.967` (15 degrees of freedom, one-sided `0.01 / 775`; 775 = 25 keys x 31
  lags); (iii) the pooled `h(p)` stands above the same height on every one of its 20 shuffled-pair keys; (iv) the
  standardized excess of `h(p)` against 2,000 Haar draws of `O(192)` with the key's own `S_a` stands above `z* = 4.208`
  (one-sided `0.01 / 775`). `c(p)` is printed with its analytic Haar standardization (`E tr(R^p) = 1` for even `p`, 0 for
  odd; variance `p`). The key's least period is its least return; periods 3, 5 and 15 are printed beside it. A byte key's
  period `p` becomes CONFOUNDED(p) when R5 or R6 reads period `p`. Answer: GATE-RED; ARCHITECTURE-15 if some key of V6
  has least period 15 and the same key of S32 has least period 15; PERIOD-15 if some key has least period 15;
  CONFOUNDED(p) if some key reads CONFOUNDED; PERIOD-OTHER(p) with `p` the least period over keys (every key's printed);
  NO-PERIOD.
- **R2 RETURN (the state comes back; 13 writes).** Keys: `L_k^w`, `k = 1..33`. The return profile is `r_w(k) = tr(L_k^w
  S_a) / tr(S_a)`, the energy-weighted closeness of the lag-`k` key to the identity; the plain lagged correlation
  `sum <x_t, x_{t+k}> / sum |x_t|^2` of centred states is printed beside. A return at `k` (`k = 2..32`) needs (i) a
  strict peak of the pooled `r_w`, (ii) a block Student statistic of the peak height above `t* = 5.611` (one-sided `0.01
  / 403`; 403 = 13 writes x 31 lags), (iii) the pooled height above all 20 shuffled-pair profiles' heights. Least return
  lag `K_w`; CONFOUNDED(k) as in R1. Answers as R1, over writes.
- **R3 SCHEDULE (the mirror of Step 2; 13 writes).** The cross-quarter lag statistic, for write `w`, lag `p = 1..32`
  and position `t`, is `delta_t(p) = avg_q [ d(R_t^q, R_{t+p}^{q+2}) - d(R_t^q, R_t^{q+1}) ]` over the four cyclic
  assignments of quarters `(q, q+1, q+2)`, and its null `nu_t = avg_q [ d(R_t^q, R_t^{q+2}) - d(R_t^q, R_t^{q+1}) ]`,
  which has mean zero by the quarters' exchange. The noise unit is `s_w = 1.4826 median_t |nu_t|`. Position `t` is
  unequal at lag `p` when `delta_t(p) > z_1 s_w`, `z_1 = 5.216` (one-sided `0.01 / 109,395`: 13 writes x 32 lags x 255
  positions, plus 13 x 255 spectral tests). `U_w(p)` counts the unequal positions (`t = 0..254 - p`). The same with `e`
  in place of `d` gives the spectral count `V_w(p)`. The matrix least period `P_w` is the least `p` in 1..32 with
  `U_w(p) = 0`; none is coded 99. A write reads MIRROR-15 when `P_w = 15` and `V_w(5) = 0` (`frame_not_turned` is then
  `U_w(5) > 0`, which `P_w = 15` gives); PERIOD-15 when `P_w = 15` and `V_w(5) > 0`; PERIOD-OTHER(p) when `P_w = p`, `p`
  not 1 or 15; NO-PERIOD when `P_w = 1` (the keys do not change beyond their noise) or 99; a write's period `p` becomes
  CONFOUNDED(p) when R5 reads `p`. Text does not confound R3: the windows start at every phase of the text, so the
  text's statistics are the same at every `t`. The profiles `median_t delta_t(p)` and `median_t` of the spectral analogue
  are printed for every `p`. Answer: GATE-RED (any of G1 to G3, G6, G9, G11, G12 red); ARCHITECTURE-15 if a write of V6
  reads MIRROR-15 or PERIOD-15 and the same write of S32 reads the same; MIRROR-15 (the writes listed); PERIOD-15; CONFOUNDED(p); PERIOD-OTHER(p); BLIND if every write reads NO-PERIOD and R7 is not DEPTH-2
  (the instrument showed no schedule where v6 holds one); NO-PERIOD.
- **R4 CHAIN (the joint of fifteen keys; 13 writes).** `C_t^q = R_{t+14}^q ... R_{t+1}^q R_t^q`, `t = 0..240`, against
  `D_t^q`: `chi_t = avg_q [ d(C_t^q, D_t^{q+2}) - (d(C_t^q, C_t^{q+1}) + d(D_t^q, D_t^{q+1})) / 2 ]`, null `mu_t = avg_q
  [ (d(C_t^q, C_t^{q+2}) - d(C_t^q, C_t^{q+1}) + d(D_t^q, D_t^{q+2}) - d(D_t^q, D_t^{q+1})) / 2 ]`, unit `s_C = 1.4826
  median_t |mu_t|`. The chain breaks at `t` when `chi_t > 4.513 s_C` (one-sided `0.01 / 3,133`; 13 x 241). `B_w` counts
  the breaks. Answer: GATE-RED; CHAIN-BREAKS (the count at each write) if some `B_w > 0`; CHAIN-HOLDS. Printed beside,
  deciding nothing: the same at lags 3 and 5, and `d(C_t, I)` (the beat key's distance from the identity).
- **R5 POSITION (run 0, no forward pass).** For each weight set's `wpe` [256, 192], centred over positions: the lag
  correlation `a(k)`, `k = 1..64`, and the power at each period `P(p) = sum_dims |sum_t w[t] exp(-2 pi i t / p)|^2`,
  `p = 2..33`, at the exact frequency `1/p`, not a transform bin (M-BIN-OVER-TOLERANCE). `wpe` has period `p` (`p =
  3..32`) when `P(p)` is a strict peak and stands above `P(p)` of every one of 3,100 tables with the rows permuted
  (chance at most `1 / 3,101` a period, `0.01` over 31). Answer: GATE-RED; WPE-PERIOD(p) (least `p`, all listed);
  WPE-NO-PERIOD.
- **R6 TEXT (run 0).** The agreement `A(k)`, the share of outer_val positions with `b_t = b_{t+k}`, `k = 1..33`. The text
  has period `k` (`k = 2..32`) when `A(k)` is a strict peak and its height over the larger neighbour exceeds `3.412`
  times its binomial standard error, `sqrt(2) sqrt(A (1 - A) / n)` (one-sided `0.01 / 31`). Answer: GATE-RED;
  TEXT-PERIOD(k) (least `k`, all listed); TEXT-NO-PERIOD.
- **R7 DEPTH (the real-data control of R3).** v6 alternates attention and MLP writes, a schedule of period 2 in depth.
  For each `w = 0..9` the triple holds when `d(H_w, H_{w+2})` is below both `d(H_w, H_{w+1})` and `d(H_{w+1}, H_{w+2})`,
  each distance taken across quarters (`q` against `q + 2`, the four cyclic pairs averaged), and it holds on each of the
  four pairs. `A` counts the triples (of 10). Chance under keys with no alternation: `(1/3)^10 = 1.7e-5`. Answer:
  GATE-RED; DEPTH-2 if `A = 10`; DEPTH-NOT-2.

Multiplicity, in one place: R1 775 tests, R2 403, R3 109,395, R4 3,133, R5 31, R6 31, each family at 0.01 per weight
set; the three weight sets and seven rules are not pooled, and the results print every answer with the families'
sizes. Every write, period, position and key flagged is printed (no rule reports only its first).

## 7. Positive controls built from the spine

The synthetic generator (`engine/kernel/key_beat1/synth.mjs`, Node) writes states in the same file format as the kernel,
read by the same instrument. `D = 192` is 64 blocks of 3; axis `a` of block `b` is basis vector `3b + a`. A sub-step
`(a, m)` is the rotation `G_a(m phi)` about axis `a` in every block (the plane of axes `a + 1`, `a + 2`), `phi = 2 pi /
7`. The turn `Q` sends axis `a` to `a + 1` in every block: `Q G_a Q^T = G_{a+1}`, `Q^3 = I` (checked to `0.0` on the
fifteen keys). The fifteen sub-steps are Lean's `beat`, read from the source text (G9a). States: `y[j,0] ~ N(0, I)`,
`y[j,t+1] = K_{t mod 15} y[j,t] + 0.1 eps`, 4,096 windows of 256, one write, then a fixed Haar basis `B` (seed
`0x4B45594245415431`) applied to every state, so that no read sits on the block basis.

| set | schedule | R3 on paper | R4 on paper |
|---|---|---|---|
| SYN-BEAT | Lean's beat | `P = 15`, `U(15) = 0`, `V(5) = 0`, `U(p) >= 145` for `p < 15` (unequal share at least 0.6 at every lag): MIRROR-15 | `B = 0`: CHAIN-HOLDS |
| SYN-13 (P9a) | the beat's first 13 sub-steps, repeated | `P = 13`, `U(15) = 148`: PERIOD-OTHER(13) | |
| SYN-5 (P9b) | frame 0 repeated, unturned | `P = 5`: PERIOD-OTHER(5) | |
| SYN-MOVED (P9c) | frame 1's double hop moved to its second place | `P = 15`, `V(5) = 68`: PERIOD-15 | |
| SYN-REV (P9d) | SYN-BEAT, the chain composed in reverse order in a copy of the instrument | | `B = 241` (`d >= 0.655` at every `t`): CHAIN-BREAKS |
| SYN-17 | the beat and two sub-steps `(0,1)(1,1)` | `P = 17` | |
| SYN-ONE | a Haar key drawn for every position | `P = 99`: NO-PERIOD | |
| SYN-ALT (P-DEPTH) | 12 depth steps alternating two Haar keys | R7: `A = 10`, DEPTH-2 | |
| SYN-O15, O13, O17, O81 (P10) | one fixed key, a rotation of `2 pi / P` in every block's plane | R1 and R2: least period 15, 13, 17; none for `P = 81` | |

At lag 5 on SYN-BEAT `d = 0.4548` at a unit hop and `1.1318` at a double hop; the noise of a key fitted on 1,024 pairs
at `0.1` is near `d = 5e-4`. On SYN-O15, `c(15) = 1`, `c(14) = c(16) = 0.9424`, peak height 0.0576.

The real-data controls: write 0 of every weight set (G11; the centred embedding at a fixed `t` holds only the byte, and
the bytes' statistics are the same at every `t`, so its keys must read `U_0(1) = 0`); and R7 on v6.

## 8. Gates, each with a planted fault it must convict

Every gate prints every row and every red row. Every plant is a change to a copy, never to a committed file, and fails
by an error in what it breaks. A plant FAILS (its gate is red and the run stops) if the gate does not convict it. Each
plant names where it is nonzero in: the sector it acts on, with its count printed before the gate reads it; a plant
whose count is zero is replaced before its gate runs (M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL).

- **G0 instrument.** Every file of the instrument equals by sha256 the instrument commit's list; EXACT. Plant P0: one
  byte appended to a copy of `run.sh`; G0 FAILS if it does not refuse. Nonzero in: that file's bytes.
- **G1 provenance.** v6's file, the text, the outer_val slice and the 4,096 windows' bytes equal the stake block's four
  sha256 values, read back from the bytes each program opened; EXACT. Plant P1: the slice read one byte late
  ([17,764,698, 19,447,283)); G1 FAILS if its digest (`d5a6f546...` on paper) is not refused. Nonzero in: every byte of
  the slice.
- **G2 lane pins.** The lane's 16 `gw-logits` pins (S16, S32, S64, S32P on T1 to T4) rerun on this toolchain equal
  `engine/kernel/pinsgw.json`; EXACT. Plant P2: bit 30 of entry 0 of `wte` row 65 flipped in a copy of S32; G2 FAILS if
  no logit differs. Nonzero in: logit 65 at every step and every logit from the step that reads byte 65.
- **G3 dense slot.** GW-D equals its Rust referee bit for bit on all 13 states and the 256 logits at every step of the
  first 16 staked windows and of 16 CAL-1 windows; EXACT. Plant P3: bit 30 of `mlp.fc` entry (block 0, unit 0, dim 0)
  flipped in GW-D's copy; G3 FAILS if fewer than 256 state entries differ. Nonzero in: write 2 at every step whose
  normed entry 0 is not zero (counted and printed first).
- **G4 CAL-1.** GW-D's score on CAL-1's protocol (positions `17,764,705 + 13 k`, 129,429 of them, one window per 16
  positions, context 256) satisfies `|score - 1.007349| <= 5e-7`, half a unit of the record's printed precision.
  Plant P4: GW-D's GELU in its erf form in a copy; CAL-1 recorded that form at 1.007342959, `|Delta| = 6.04e-6`; G4
  FAILS if it does not refuse it. Nonzero in: every GELU call with a nonzero argument.
- **G5 another inference option.** GW-D against RATCHET's page engine (its engine.wasm, copied to scratch, sha256
  printed) on the CAL-1 windows: the largest logit distance is below a tenth of the distance plant P5 makes (`wpe` rows
  0 and 1 swapped in the page engine's input copy), both measured in the same run; two arithmetic orders in f32, so the
  bar is a nearness order, never bits (M-DEVICE-CLASS). G5 FAILS if P5's distance is not at least 10 times the real one.
  Nonzero in: the logits at positions 0 and 1 of every window.
- **G6 states.** Each state file's sha256 as written equals the one read back before every reduction, and one window in
  16, rerun from a reset, equals its states bit for bit; the counts of windows, steps and writes equal 4,096, 256 and 13;
  EXACT (M-VACUOUS-SUCCESS). Plant P6: one flipped bit in a copy; G6 FAILS if the copy is not refused. Nonzero in: that
  bit.
- **G7 Haar sampler.** 2,000 draws at `D = 192` by modified Gram-Schmidt on Gaussian matrices (which leaves the
  triangular factor's diagonal positive): the means and variances of `tr(R^p)`, `p = 1..8`, each within `3.42` standard
  errors of 1 or 0 and of `p` (two-sided `0.01` over 16 moments). Plant P7: a Householder QR without the sign fix; its
  mean `tr(R)` is `-7.79` on 2,000 draws (computed for this stake, a synthetic sampler), 348 standard errors from 0; G7
  FAILS if it passes. Nonzero in: the sign of every diagonal entry of every draw.
- **G8 key recovery.** On `n = 1,024` pairs `y = R x + 0.1 eps` with a Haar `R`, the fitted key has `d(R_fit, R) <=
  0.0216`, the geometric middle of the predicted noise `(D - 1) 0.01 / (4 n) = 4.7e-4` and the plant's value. Plant P8:
  the key returned as `V U^T`; `d = 0.997`; G8 FAILS if it passes. Nonzero in: every off-diagonal entry of the key.
- **G9 the spine's beat.** (a) The generator's fifteen sub-steps equal those parsed from the text of `frame` in
  `lean/CIRISHolon/StraightLine.lean`; EXACT; plant: one size changed in a copy of the text. (b) SYN-BEAT reads
  MIRROR-15 on R3 and CHAIN-HOLDS on R4. Plants P9a (SYN-13: must read PERIOD-OTHER(13)), P9b (SYN-5: PERIOD-OTHER(5)),
  P9c (SYN-MOVED: PERIOD-15, `V(5) >= 60`), P9d (SYN-REV: CHAIN-BREAKS, `B >= 200`); G9 FAILS if any plant reads
  MIRROR-15 or CHAIN-HOLDS. Nonzero in: the positions whose sub-step the plant changes (counted from the lists: at least
  0.53 of positions at every lag below the plant's period).
- **G10 order and return.** SYN-O15 reads PERIOD-15 on R1 and R2; plants P10a (O13: PERIOD-OTHER(13)), P10b (O81:
  NO-PERIOD); G10 FAILS if a plant reads PERIOD-15. Nonzero in: every block's rotated plane.
- **G11 write-0 null (real data).** On each weight set, `U_0(1) = 0`. Plant P11: in a copy of the write-0 states, a
  fixed Haar rotation applied at every even `t`; keys alternate and `d` is near 1 on paper (`E d = 1 - tr(R^2) / D^2`),
  so `U_0(1) = 254`; G11 FAILS if it reads 0. Nonzero in: every position.
- **G12 blind instrument.** The blind author's reductions equal the instrument's: every count EXACT; every real
  quantity within `8 D u kappa`, `u = 2^-53` and `kappa = |M|_2 / sigma_D` the key's own conditioning, printed per key;
  a count that differs only where its quantity sits within that bound of its bar is listed, not counted red.
  Plant P12: one instrument's key formed as `V U^T` in a copy; G12 FAILS if it does not refuse (`d` moves near 1).
  Nonzero in: every key of the copy.
- **G13 synthetic depth.** SYN-ALT reads DEPTH-2 (`A = 10`); a Haar key per depth step reads `A` in [0, 8] on paper (at
  least 9 has chance `3.6e-4`); G13 FAILS if SYN-ALT reads fewer than 10.

Order: G0, G1, G7, G8, G9, G10, G13, run 0 (R5, R6), then GW-D's build, G2, G3, G4, G5, then per weight set the states,
G6, G11, G12, then R1 to R4 and R7.

## 9. The second instrument, by a blind author

`PROCESS.md` rules 2 and 3. A separate session started outside the repository, given
`conformance/omega/KEY_BEAT1_SHEET.md` alone, logging what its harness loaded and every file it opened, writes in Node
with no packages a reducer of state files. The sheet fixes the box: the state file's layout (window, byte, write, 192
f32 little-endian); the windows' quarters and blocks; the key's fit in float64; `d`, `e`, `c(p)`, `c_w(p)`, `r_w(k)`,
the cross-quarter statistics `delta_t(p)`, `nu_t`, `chi_t`, `mu_t` and their units `1.4826 median |.|`, the shuffled
pairs' seeds; the ranges of `p`, `k` and `t`; the output names and formats (one JSON line per key and per statistic,
every float in hexadecimal and decimal). It gives no value, no bar, no count of tests, no answer word, and does not
say which lag or what schedule is under test. Its list of what the author must not open: CIRISHolon, RATCHET, CIRISStudy
and the Plato's Key sources. Its gate is G12; the two share the sheet and no code (M-LEGS-SHARE-A-FOOT).

## 10. Runs and work counts

- **Run 0** (no forward pass): R5 on three `wpe` tables, R6 on 1,682,585 bytes of outer_val.
- **Run 1** per weight set (V6, V6Q32Z, S32), one at a time: 1,048,576 kernel steps; 13 x 255 position keys and 13 x
  241 direct lag-15 keys per quarter and pooled (32,240 fits); 17 x 13 x 33 lag keys (7,293); 17 x 12 depth keys and 4
  x 12 quarter depth keys; 20 shuffled-pair keys for each of the 25 order keys and 13 x 33 lag keys; 2,000 Haar draws for
  each of the 25 order keys; eigenphase lists for every position key and every composed key.
- **Run SYN**: the synthetic sets of section 7 through the same instrument.
- **CAL**: 129,429 positions on GW-D and the page engine (G4, G5).

No time is taken or recorded; GW-INFER-1's sealed times stay sealed.

## 11. What would be a surprise large enough to run again

MIRROR-15 at any write of V6; any period-15 answer of S32; G11 red on any weight set (the text not the same at every
`t`, or the instrument blind to its own null); R7 DEPTH-NOT-2 together with R3 NO-PERIOD (BLIND). Each is run again in
order from the states, and a second time from a fresh kernel run, and compared byte for byte.

## 12. Seen before this was written (all of it)

Nothing of v6's weights or states was seen by this session. Seen, and setting no bar:

1. **The record** (`/tmp/claude-0/s/198441886345/scratchpad/design/scout_result.json`, four readers with file and line).
   Plato's Key's map, as above; the paper reports no spectrum, power, eigen-angle or period of `R`, fits no map within
   one model, and closes no chain back to the first model; its chains of 1,320 triples of distinct models keep a median
   97.9% of direct accuracy. RATCHET's READ-1 fitted the same map within v6 between depths (sites 1 to 12) at one fixed
   position, with no eigenphase analysis: T1 did not hold (24% of 132 pairs), T2 did not hold (median -0.04), T3 held
   (0.01); its key-transfer measure was defective. FOLD-2's turn without a scale. No Holon record links a learned model
   to the beat; the nearest are `conformance/omega/TRACE_FRAME1_STAKE.md` (attention as one frame, unfrozen) and
   `conformance/reasoning/FOLD_THEORY.md`, which reports in v6 that the widest plane of the state through stages 2 to 10
   "is a ring, and the ring is a clock" (rank match of angle to position 1.00 at stages 2 to 4), with no period stated.
2. **The Haar simulation** of the session lead at `n = 48`, 1,500 draws, modified Gram-Schmidt: means 0.026, 1.040,
   0.052, 0.915, 0.047, 0.885, -0.150, 0.956 and variances 0.968, 2.115, 3.018, 3.947, 5.049, 5.797, 6.907, 7.841 for
   `p = 1..8`.
3. **The text's hash**, 94e43181...cb38b4, equal to RATCHET's; and, computed for this stake, the outer_val slice's
   (d5eaffa2...58ac), the slice one byte late (d5a6f546...) and the 4,096 windows' bytes (02c0ba00...4492).
4. **v6's config and header**: 52 F32 tensors, 2,806,656 values, `wpe` [256, 192], no rotary embedding; CAL-1's
   1.007349038 (tanh) and 1.007342959 (erf) against the card's 1.007349040; the page engine's 1.007349096.
5. **The Qwen RoPE ladder**: pair 4 at 14.900 positions; no pair at 3 or 5.
6. **Arithmetic for this stake**, off every model: the beat's unequal shares at lags 1 to 32 (least 0.6 below 15, 0 at
   15 and 30), the plants' lists, `d` at lag 5 (0.4548, 1.1318), the composed beat's `d = 1.2368` from the identity,
   the reversed chain's `d >= 0.655`; the unfixed Householder sampler's mean `tr(R) = -7.79` at `D = 192` (2,000 draws);
   one recovery draw at `d = 5.2e-4`; the normal and Student quantiles of section 6.

## 13. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what stops it |
|---|---|---|---|
| M-SPINE-UNREAD | read the object the spine names | asking whether one fitted key has order 15 | section 2: Step 2 read, each conjunct mapped; R3 reads the beat as a set |
| M-LONE-READ-FOR-A-JOINT | stake the set when only a set holds it | taking R1 as the answer | R1 labelled a lone read; the synthetic lone key reads 7 while the set reads MIRROR-15 |
| M-READER-LEFT-OUT | name the reader, kept or fresh | the key treated as outside the account | section 3: model reader kept per window, fresh per window; the key fresh per quarter, a population map |
| M-JOINT-NOT-MEASURED | measure what the readers hold together | pairwise key distances read as the schedule | R4 composes fifteen keys; R3 reads four quarters together |
| M-GAUGE-LAUNDER | a basis-free observable cannot see orientation | reading `V(5) = 0` as the turn itself | section 2: equal spectra admit the inverse; R3's lag-15 matrix read sees it |
| M-NULL-MISSTAKE | stake the null on the quantity the law constrains | a null of equality between weight sets | the null `nu_t` is equality of one key across quarters at the same `t` |
| M-BAR-FROM-THE-READ | no bar from what it grades | bars tuned on v6's keys | every bar from counts (section 6) or from the plants' paper values |
| M-BOUND-HYPOTHESIS-UNMET | construct the theorem's hypotheses | Haar moments used past their range | `2p <= D - 1` holds for `p <= 33` at `D = 192` |
| M-PLANT-OBS, M-PLANT-SECTOR | plants fire on the carrier of record, nonzero in their sector | plants only on synthetic states | P11 on v6's own write-0 states; P3 to P5 on GW-D running v6 |
| M-CONTROL-CANNOT-FAIL | a control needs a failing outcome | G11 and R7 with no consequence | G11 red gives GATE-RED; R7 DEPTH-NOT-2 turns NO-PERIOD into BLIND |
| M-CAUSE-WITHOUT-ITS-CONTROL | run the case with the cause removed | a period credited to training | S32 (no training) and V6Q32Z (no trained MLP); ARCHITECTURE-15 |
| M-BASELINE-STARVED | give controls the same history | controls on other windows | every weight set gets the same windows, resets and lags |
| M-FLOOR-UNSTAKED | a distance needs its floor | `d` read against zero | every lag distance against its cross-quarter null |
| M-FORMAT-FLOOR | a printed number is a floor | G4 at a bar below the record's precision | G4's bar is half the sixth decimal |
| M-DEVICE-CLASS | two arithmetic orders differ in bits | GW-D against the page engine in bits | G5 is a nearness order |
| M-INSTRUMENT-NOT-THE-STATEMENT | measure the thing named | the traced lane standing in for dense v6 | GW-D, held to v6 by G3 to G5 |
| M-LEGS-SHARE-A-FOOT | shared sources are one leg | a second reducer from the instrument's code | the blind author from the sheet alone |
| M-VACUOUS-SUCCESS | assert the work count | a reduction over an empty file | G6's counts, EXACT |
| M-STALE-INSTRUMENT | results stand on committed files | scratch paths in the results document | section 17 |
| M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION | each quantity separates, each region a branch | a count that every schedule passes | the pre-review block |
| M-BIN-OVER-TOLERANCE | resolution finer than the effect | `wpe`'s period read off transform bins | R5 at exact frequencies |
| M-REGIME | a number carries its regime | a period without its write and weight set | every answer printed with write, key, set and family size |
| M-SCREEN-SCOPE-UNSTATED | a search states its scope | "no record links" stated bare | section 14 names what was searched |
| M-VERDICT-DROPS-A-STAKE | every rule answered | reporting only R3 | seven answers per weight set |
| M-RESERVE-BREACHED | stay out of a held region | reading TinyStories-train | only TinyStories-valid's outer_val is read; RATCHET's sealed bytes are not opened |

Considered and not applying: M-VOLUME-SCALE (no grid), M-HOMOG, M-LOOP-BLIND, M-PARITY-PROTECT (none of their
carriers), M-RETRODICTION-AS-PREDICTION (nothing about nature is predicted).

## 14. Credits and prior art

Searched in `PRIOR_ART.md` (2026-12-21, by content, for Procrustes, Plato, Haar, Diaconis, eigenphase, Floquet,
transformer, GoldWorm, TinyStories, representation): no row on any of them. Proposing a row is the research lead's.
Credited by name: Plato's Key (Cheng, Liu, Sul, Baig, Yau and Ré, Hazy Research, 2026-11-25; paper revision dated
2026-12-21; MIT code); orthogonal Procrustes (Schönemann 1966); the Haar moments (Diaconis and Shahshahani 1994); the
sign fix for Haar draws by QR (Mezzadri 2007); the Platonic Representation Hypothesis (Huh, Cheung, Wang and Isola
2024); GoldWorm v6 (MIT); RATCHET's READ-1 and CAL-1 (AGPL-3.0); TinyStories (Eldan and Li 2023).

## 15. What it does not claim

Any map between two models (KEY-BEAT-3's); Qwen (KEY-BEAT-2's); a common turn `Q` fitted across keys; the axes of
Step 2 in a model; any quality figure beyond G4; any time; any number in RATCHET's sealed regions. A MIRROR-15 answer
states that v6's position keys repeat at fifteen with turned frames in their spectra, at the writes listed, in this
regime; a NO-PERIOD answer states that they do not, at this noise, with R7 showing whether the instrument sees a real
schedule.

## 16. Open for the research lead

- Whether R3's windows should exclude the first positions of a window, where attention's context is short and the keys
  change fastest (kept: all `t`).
- Whether R1 should answer on `c` as well as `c_w` (kept: `c_w`, `c` printed).
- Whether V6Q32Z's answers should modify V6's, as S32's do (kept: printed beside).

## 17. After the freeze, in this order

`engine/kernel/SPEC_GOLDWORM_DENSE.md`; GW-D and its referee example; `engine/kernel/key_beat1/run.sh` and the Node
hosts, generator and reducers (no Python in the repository); the sheet; G0 to G13 with their plants; run 0; run 1 per
weight set; the blind author's reductions; one answer per rule in `conformance/omega/KEY_BEAT1_RESULTS.md` with every
count, profile and key digest under `conformance/omega/key_beat1_runs/` (states regenerable by `run.sh`); an independent
read of the results on a different model before any headline; records in `study/forward/kernel.key.beat1/`; the row of
`CAMPAIGNS.md` changed in the same batch.

## 18. The pre-review block

```prereview
[
 {"kind": "stake", "id": "SCHED-P", "quantity": "matrix least period P of the position keys at one write (none in 1..32 coded 99)", "margin": 0.5, "margin_reason": "an integer lag; the bars sit on the half-integers between cells",
  "regions": [{"name": "LOW", "hi": 14.5}, {"name": "P15", "lo": 14.5, "hi": 15.5}, {"name": "HIGH", "lo": 15.5, "hi": 32.5}, {"name": "NONE", "lo": 32.5}], "separates": [["the spine's beat", "a period-13 schedule"], ["the spine's beat", "frame 0 unturned"], ["the spine's beat", "a period-17 schedule"], ["the spine's beat", "no repeat"]],
  "table": [{"hypothesis": "the spine's beat", "label": "SYN-BEAT", "reads": 15, "expect": "P15"},
   {"hypothesis": "a period-13 schedule", "label": "SYN-13 (P9a)", "reads": 13, "expect": "LOW"},
   {"hypothesis": "frame 0 unturned", "label": "SYN-5 (P9b)", "reads": 5, "expect": "LOW"},
   {"hypothesis": "a period-17 schedule", "label": "SYN-17", "reads": 17, "expect": "HIGH"},
   {"hypothesis": "no repeat", "label": "SYN-ONE", "reads": 99, "expect": "NONE"}]},
 {"kind": "plant", "id": "P9-beat-P", "stake": "SCHED-P", "lands": 15, "must": "P15"},
 {"kind": "plant", "id": "P9a", "stake": "SCHED-P", "lands": 13, "must": "LOW"},
 {"kind": "plant", "id": "P9b", "stake": "SCHED-P", "lands": 5, "must": "LOW"},
 {"kind": "stake", "id": "TURN", "quantity": "V(5): positions whose keys at t and t+5 have unequal eigenphase lists", "margin": 0.5, "margin_reason": "an integer count; the bar sits between 0 and 1",
  "regions": [{"name": "TURNED", "hi": 0.5}, {"name": "NOT-TURNED", "lo": 0.5}], "separates": [["frames are turned copies", "a double hop moved in one frame"]],
  "table": [{"hypothesis": "frames are turned copies", "label": "SYN-BEAT", "reads": 0, "expect": "TURNED"},
   {"hypothesis": "a double hop moved in one frame", "label": "SYN-MOVED (P9c): 4 of 15 sub-steps change size at lag 5, of 250 positions", "reads": [60, 70], "expect": "NOT-TURNED"}]},
 {"kind": "plant", "id": "P9-beat-V", "stake": "TURN", "lands": 0, "must": "TURNED"},
 {"kind": "plant", "id": "P9c", "stake": "TURN", "lands": 68, "must": "NOT-TURNED"},
 {"kind": "stake", "id": "NULL0", "quantity": "U_0(1): positions unequal at lag 1 at write 0", "margin": 0.5, "margin_reason": "an integer count; the bar sits between 0 and 1",
  "regions": [{"name": "STEADY", "hi": 0.5}, {"name": "CHANGES", "lo": 0.5}], "separates": [["the same text statistics at every t", "a rotation at even t"]],
  "table": [{"hypothesis": "the same text statistics at every t", "label": "write 0 of any weight set", "reads": 0, "expect": "STEADY"},
   {"hypothesis": "a rotation at even t", "label": "P11: d near 1 at every position", "reads": 254, "expect": "CHANGES"}]},
 {"kind": "plant", "id": "P11", "stake": "NULL0", "lands": 254, "must": "CHANGES"},
 {"kind": "stake", "id": "CHAIN", "quantity": "B: positions whose composed 15-step key differs from the direct lag-15 key", "margin": 0.5, "margin_reason": "an integer count; the bar sits between 0 and 1",
  "regions": [{"name": "HOLDS", "hi": 0.5}, {"name": "BREAKS", "lo": 0.5}], "separates": [["orthogonal steps composed in order", "composed in reverse order"]],
  "table": [{"hypothesis": "orthogonal steps composed in order", "label": "SYN-BEAT", "reads": 0, "expect": "HOLDS"},
   {"hypothesis": "composed in reverse order", "label": "SYN-REV (P9d): d at least 0.655 at each of 241 positions", "reads": 241, "expect": "BREAKS"}]},
 {"kind": "plant", "id": "P9d", "stake": "CHAIN", "lands": 241, "must": "BREAKS"},
 {"kind": "stake", "id": "ORDER", "quantity": "least return period of one key, R1 and R2 (none in 2..32 coded 99)", "margin": 0.5, "margin_reason": "an integer period; the bars sit on the half-integers between cells",
  "regions": [{"name": "LOW", "hi": 14.5}, {"name": "P15", "lo": 14.5, "hi": 15.5}, {"name": "HIGH", "lo": 15.5, "hi": 32.5}, {"name": "NONE", "lo": 32.5}], "separates": [["a key of order 15", "a key of order 13"], ["a key of order 15", "a key of order 17"], ["a key of order 15", "a key of order 81"]],
  "table": [{"hypothesis": "a key of order 15", "label": "SYN-O15", "reads": 15, "expect": "P15"},
   {"hypothesis": "a key of order 13", "label": "SYN-O13 (P10a)", "reads": 13, "expect": "LOW"},
   {"hypothesis": "a key of order 17", "label": "SYN-O17", "reads": 17, "expect": "HIGH"},
   {"hypothesis": "a key of order 81", "label": "SYN-O81 (P10b): c falls at every p from 1 to 33", "reads": 99, "expect": "NONE"}]},
 {"kind": "plant", "id": "P10-o15", "stake": "ORDER", "lands": 15, "must": "P15"},
 {"kind": "plant", "id": "P10a", "stake": "ORDER", "lands": 13, "must": "LOW"},
 {"kind": "plant", "id": "P10b", "stake": "ORDER", "lands": 99, "must": "NONE"},
 {"kind": "stake", "id": "DEPTH", "quantity": "A: depth triples (of 10) with the lag-2 distance below both lag-1 distances", "margin": 0.5, "margin_reason": "an integer count; the bar sits between 9 and 10",
  "regions": [{"name": "NOT-2", "hi": 9.5}, {"name": "DEPTH-2", "lo": 9.5}], "separates": [["alternating keys", "a Haar key per step"]],
  "table": [{"hypothesis": "alternating keys", "label": "SYN-ALT", "reads": 10, "expect": "DEPTH-2"},
   {"hypothesis": "a Haar key per step", "label": "chance 1/3 a triple; at least 9 has chance 3.6e-4", "reads": [0, 8], "expect": "NOT-2"}]},
 {"kind": "plant", "id": "P-DEPTH", "stake": "DEPTH", "lands": 10, "must": "DEPTH-2"},
 {"kind": "stake", "id": "HAAR", "quantity": "largest |Z| of the sampler's 16 moments against the analytic Haar values", "margin": 1.0, "margin_reason": "a standardized departure; one standard error",
  "regions": [{"name": "HAAR", "hi": 3.42}, {"name": "BIASED", "lo": 3.42}], "separates": [["the sign fixed", "no sign fix"]],
  "table": [{"hypothesis": "the sign fixed", "label": "modified Gram-Schmidt", "reads": [0, 2.4], "expect": "HAAR"},
   {"hypothesis": "no sign fix", "label": "P7: mean tr(R) -7.79 on 2,000 draws", "reads": 348, "expect": "BIASED"}]},
 {"kind": "plant", "id": "P7", "stake": "HAAR", "lands": 348, "must": "BIASED"},
 {"kind": "stake", "id": "RECOVER", "quantity": "d(R_fit, R_true) on 1,024 synthetic pairs at noise 0.1", "margin": 0.005, "margin_reason": "ten times the predicted noise of the fit, 4.7e-4",
  "regions": [{"name": "RECOVERED", "hi": 0.0216}, {"name": "WRONG", "lo": 0.0216}], "separates": [["U V^T", "V U^T"]],
  "table": [{"hypothesis": "U V^T", "label": "the key as defined", "reads": [0.0003, 0.0007], "expect": "RECOVERED"},
   {"hypothesis": "V U^T", "label": "P8", "reads": 0.997, "expect": "WRONG"}]},
 {"kind": "plant", "id": "P8", "stake": "RECOVER", "lands": 0.997, "must": "WRONG"},
 {"kind": "stake", "id": "CAL", "quantity": "|score - 1.007349| in bits per byte on CAL-1's protocol", "margin": 2e-07, "margin_reason": "the f32 spread between engines seen on the record (the page engine at 9.6e-8 from 1.007349)",
  "regions": [{"name": "MATCH", "hi": 5e-07}, {"name": "OFF", "lo": 5e-07}], "separates": [["tanh GELU as trained", "erf GELU"]],
  "table": [{"hypothesis": "tanh GELU as trained", "label": "GW-D", "reads": [0, 2e-07], "expect": "MATCH"},
   {"hypothesis": "erf GELU", "label": "P4, CAL-1's erf record", "reads": 6.041e-06, "expect": "OFF"}]},
 {"kind": "plant", "id": "P4", "stake": "CAL", "lands": 6.041e-06, "must": "OFF"},
 {"kind": "stake", "id": "SLOT", "quantity": "state entries differing between GW-D and its referee", "margin": 0.5, "margin_reason": "an integer count; the bar sits between 0 and 1",
  "regions": [{"name": "EQUAL", "hi": 0.5}, {"name": "DIFFERS", "lo": 0.5}], "separates": [["the same operations in the same order", "one stored entry off by one bit"]],
  "table": [{"hypothesis": "the same operations in the same order", "label": "GW-D", "reads": 0, "expect": "EQUAL"},
   {"hypothesis": "one stored entry off by one bit", "label": "P3: write 2 at each of 256 steps at least", "reads": [256, 3500000], "expect": "DIFFERS"}]},
 {"kind": "plant", "id": "P3", "stake": "SLOT", "lands": 256, "must": "DIFFERS"},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["green", "red"], "arch": ["yes", "no"], "p15": ["some", "none"], "conf": ["some", "none"], "other": ["some", "none"]},
  "branches": [{"id": "ORDER-GATE-RED", "when": {"gate": ["red"]}}, {"id": "ORDER-ARCHITECTURE-15", "when": {"arch": ["yes"]}}, {"id": "ORDER-PERIOD-15", "when": {"p15": ["some"]}}, {"id": "ORDER-CONFOUNDED", "when": {"conf": ["some"]}}, {"id": "ORDER-PERIOD-OTHER", "when": {"other": ["some"]}}, {"id": "ORDER-NO-PERIOD", "when": {}}]},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["green", "red"], "arch": ["yes", "no"], "p15": ["some", "none"], "conf": ["some", "none"], "other": ["some", "none"]},
  "branches": [{"id": "RETURN-GATE-RED", "when": {"gate": ["red"]}}, {"id": "RETURN-ARCHITECTURE-15", "when": {"arch": ["yes"]}}, {"id": "RETURN-PERIOD-15", "when": {"p15": ["some"]}}, {"id": "RETURN-CONFOUNDED", "when": {"conf": ["some"]}}, {"id": "RETURN-PERIOD-OTHER", "when": {"other": ["some"]}}, {"id": "RETURN-NO-PERIOD", "when": {}}]},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["green", "red"], "arch": ["yes", "no"], "mirror": ["some", "none"], "p15": ["some", "none"], "conf": ["some", "none"], "other": ["some", "none"], "depth": ["two", "not-two"]},
  "branches": [{"id": "SCHEDULE-GATE-RED", "when": {"gate": ["red"]}}, {"id": "SCHEDULE-ARCHITECTURE-15", "when": {"arch": ["yes"]}}, {"id": "SCHEDULE-MIRROR-15", "when": {"mirror": ["some"]}}, {"id": "SCHEDULE-PERIOD-15", "when": {"p15": ["some"]}}, {"id": "SCHEDULE-CONFOUNDED", "when": {"conf": ["some"]}}, {"id": "SCHEDULE-PERIOD-OTHER", "when": {"other": ["some"]}}, {"id": "SCHEDULE-BLIND", "when": {"depth": ["not-two"]}}, {"id": "SCHEDULE-NO-PERIOD", "when": {}}]},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["green", "red"], "breaks": ["some", "none"]},
  "branches": [{"id": "CHAIN-GATE-RED", "when": {"gate": ["red"]}}, {"id": "CHAIN-BREAKS", "when": {"breaks": ["some"]}}, {"id": "CHAIN-HOLDS", "when": {}}]},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["green", "red"], "peak": ["some", "none"]},
  "branches": [{"id": "POSITION-GATE-RED", "when": {"gate": ["red"]}}, {"id": "WPE-PERIOD", "when": {"peak": ["some"]}}, {"id": "WPE-NO-PERIOD", "when": {}}]},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["green", "red"], "peak": ["some", "none"]},
  "branches": [{"id": "TEXT-GATE-RED", "when": {"gate": ["red"]}}, {"id": "TEXT-PERIOD", "when": {"peak": ["some"]}}, {"id": "TEXT-NO-PERIOD", "when": {}}]},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["green", "red"], "A": ["ten", "fewer"]},
  "branches": [{"id": "DEPTH-GATE-RED", "when": {"gate": ["red"]}}, {"id": "DEPTH-2", "when": {"A": ["ten"]}}, {"id": "DEPTH-NOT-2", "when": {}}]},
 {"kind": "numbers", "cited": [{"value": "0x474F_4C44_574F_524D", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "beat_length", "source": "lean/CIRISHolon/StraightLine.lean"}, {"value": "1.007349038", "source": "literature: RATCHET experiments/kindscope/CAL1_RESULTS.md line 9"}, {"value": "1.007342959", "source": "literature: RATCHET experiments/kindscope/CAL1_RESULTS.md line 9"}]},
 {"kind": "new_files", "paths": ["conformance/omega/KEY_BEAT1_STAKE.md", "conformance/omega/KEY_BEAT1_SHEET.md", "conformance/omega/KEY_BEAT1_RESULTS.md", "engine/kernel/SPEC_GOLDWORM_DENSE.md", "engine/kernel/key_beat1/run.sh"]}
]
```
