# KEY-BEAT-1 stake: does Plato's Key, fitted within GoldWorm v6, carry the beat's fifteen-step schedule? DRAFT 5, not frozen

DRAFT 5, not frozen. Written 2026-12-21 in the worktree `forward/key-beat1`, step 3 (Stake) and step 4 (Mend) of a
forward study run by `PROCESS.md`, from `conformance/omega/KEY_BEAT1_READ.md`. Draft history, by commit: draft 1 is
`c139480d9cba5089d44926109757c9b2d8248c3c`; the read of the record is `56f5ecdbdd81b734bc730b934261062079a1c46c`; the
four reviews of draft 1 (holes, bars, relational, feasibility) and the note from the session that wrote the design are
`fb9f899373316ecf5bcf5bf3cbcf1698adbeeed7` (`conformance/omega/key_beat1_prefreeze/`); draft 2 (mend 1) is
`7391eb4ec9022bdbca4a4213eba346aaeab4e926`; the two independent reads of mend 1 (`READ_OF_MEND_1_A.md`,
`READ_OF_MEND_1_B.md`, both "fix first") are `6491c22f030f66c3766cf7e32800a8d4eb42e521`; draft 3 (mend 2) is
`7d2bdebe05a86373ebb25414e469f02fdd839b87`; the two independent reads of mend 2 (`READ_OF_MEND_2_A.md`, 8 holes, 2
blocking; `READ_OF_MEND_2_B.md`, 12 holes, 6 blocking; both "fix first") are
`84eae76acc9d5fe0039fc2efccebf4543898f3a3`; draft 4 (mend 3) is `c6d46992c632c4c090a841a695b21a8a2defcdec`; the two
independent reads of mend 3 (`READ_OF_MEND_3_A.md`, 8 holes, 2 blocking; `READ_OF_MEND_3_B.md`, 9 holes, 1 blocking;
both "fix first") are `cbae9cd31ce81a112c7eabd71c1bddfc51423e5c`; draft 5 (mend 4) is the commit that carries this line.
Section 20 answers every hole of the reviews (Mend 1) and of the reads of mend 1 (Mend 2), of mend 2 (Mend 3) and of
mend 3 (Mend 4) row by row. What follows before any freeze: an independent read of mend 4, the audit, then a freeze commit that changes
only the status lines. Nothing here has been built or run. No weight of v6 has been loaded into running code and no
state of any model computed. The mends' own checks ran on synthetic matrices, synthetic text, synthetic tables and
seeded draws, off every model; they are listed in section 12 items 7, 9, 10 and 11.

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
let's hold for market 4". This campaign reads v6's weights from Holon's side, read only, and writes nothing in RATCHET
(section 17, position a).

## The reading taken of the research lead's words (the lead can overrule any line)

- "Plato's Key" is the closed-form map of Cheng, Liu, Sul, Baig, Yau and Ré (Hazy Research, 2026-11-25), fitted in
  float64: `M = sum_i (y_i - mu_b)(x_i - mu_a)^T`, its orthogonal polar factor, `s` the ratio of centred Frobenius
  norms. Plato's Key allows reflections; this campaign reads the rotation nearest `M` (the polar factor with Kabsch's
  sign, section 7) and prints the reflection: the polar factor's `det` for every key and the count of keys whose polar
  factor has `det = -1`, per write. In the one-model form both ends are states of GoldWorm v6, so a key maps one
  192-dimensional space into itself and its spectrum is basis-free.
- "A 15 step rotational period that mirrors the holon kernel" is the spine's beat (section 2): a schedule of least
  period 15, made of a five-step frame and an order-3 turn, with no frame carried to itself. One key equal to the
  identity after 15 steps is one reading (ORDER, RETURN). A schedule of keys that repeats every 15 steps, with frames
  that one common turn carries into one another, is the reading that mirrors the beat (SCHEDULE, CHAIN, JOINT). The
  read sees two things one common turn gives: the frames' keys have equal spectra five positions apart, and every
  pairwise distance between keys up to 14 positions apart repeats under the shift by 5. The turn itself is not
  fitted.
- "The goldworm kernel adapter" is lane GW. "Different sets of weights" are dense v6 (trained), DS (v6's dense layout
  and reader with every weight drawn: the control that removes the training), S32 (lane GW's architecture, all drawn)
  and V6Q32Z (lane GW's architecture with v6's trained skeleton). "Other inference options" are the Rust referee
  (bits), RATCHET's page engine and an f64 composition (to derived tolerances).

## The stake block

```
task: none on GANTT.md (no row holds a learned model read against the beat); the process is the session's, and the rows of root documents go before the research lead before they are committed
experiment: study/forward/kernel.key.beat1
registration: KEY-BEAT-1
status: DRAFT 5, not frozen
kind: READ (keys and schedules of keys on states of one trained model computed on the kernel; gates in bits and to derived tolerances)
kernel tier: lane GW, hand-written WebAssembly; a dense MLP slot built as engine/kernel/gwd.wasm (207 pages); the control DS on the same module; S32 and V6Q32Z on engine/kernel/gw.wasm (126 pages); no device tier
regime: one cloud container (x86-64, 4 threads, 15 GB, no graphics device), Node v22.23.5 (one binary, its sha256 in G0), rustc 1.97.0, wasm-tools 1.263.0 (installed at step 0, printed by G5); f32 states, f64 analysis; nice -n 19; nothing timed
witness: StraightLine.step2_three_frames_one_beat
rule.POSITION.answers: GATE-RED | UNRESOLVED | WPE-PERIOD(list) | WPE-NO-PERIOD
rule.TEXT.answers: GATE-RED | TEXT-PERIOD(list) | TEXT-NO-PERIOD
rule.ORDER.answers: GATE-RED | ARCHITECTURE-15 | PERIOD-15 | CONFOUNDED(15) | UNRESOLVED | PERIOD-OTHER(p) | CONFOUNDED(p) | NO-PERIOD
rule.RETURN.answers: GATE-RED | ARCHITECTURE-15 | RETURN-15 | CONFOUNDED(15) | UNRESOLVED | RETURN-OTHER(k) | CONFOUNDED(k) | NO-RETURN
rule.DEPTH.answers: GATE-RED | UNRESOLVED | DEPTH-2 | DEPTH-NOT-2(p)
rule.SCHEDULE.answers: GATE-RED | ARCHITECTURE-15 | MIRROR-15 | PERIOD-15 | CONFOUNDED(15) | UNRESOLVED | PERIOD-OTHER(p) | CONFOUNDED(p) | BLIND | NO-PERIOD
rule.CHAIN.answers: GATE-RED | CHAIN-HOLDS | UNRESOLVED | VOID | CHAIN-BREAKS
rule.JOINT.answers: GATE-RED | ARCHITECTURE-15 | BEAT-HELD | VOID | BEAT-SPLIT | CONFOUNDED | UNRESOLVED | BLIND | NO-BEAT
expected: POSITION WPE-NO-PERIOD; TEXT TEXT-PERIOD(list); ORDER NO-PERIOD; RETURN NO-RETURN; DEPTH DEPTH-2; SCHEDULE NO-PERIOD (each write's floor named); CHAIN any (read at W, writes 1 to 12 when no fifteen); JOINT NO-BEAT
chance: none set; the expected answer is named and the run finds out
weights: dense v6 (model.safetensors, 11,231,288 bytes, RATCHET's vendored copy, read only); the control DS drawn on the dense layout; S32 and V6Q32Z on lane GW, printed (section 4)
text: TinyStories-valid.txt of the dataset roneneldan/TinyStories, 19,447,282 bytes, fetched at run 0 (section 5); states from outer_val [17,764,697, 19,447,282) only; CAL-1's 129,429 positions for the score gate
windows: 4,096 windows of 256 bytes, start s_j = 17,764,697 + 410 j, j = 0..4095; 16 groups of 256 windows; 4 quarters of 1,024
states: writes 1 to 12 x 256 positions x 192 f32 per window (write 0 is not written); 9,663,676,416 bytes per set; one set on disk at a time; V6D and DS read through every rule
runs: step 0 (wasm-tools), run 0 (POSITION and TEXT, no forward pass), then gates, then states and reads one set at a time (section 10)
second instrument: the analysis quantities, by a blind author from conformance/omega/KEY_BEAT1_SHEET.md alone (section 9); its sha256 is recorded at the freeze
rerun: bash engine/kernel/key_beat1/run.sh --part <0|gates|states|reads> --set <V6D|DS|S32|V6Q32Z> --out <run dir> (gates first; stops on a red gate)
cost: counted strictly in f64 multiplies, divides, roots and unfused adds, 9.3546e13 for every read, floor and gate with every key at its limit of 10 inversions and every table at its limit of 30 sweeps, under the cap 1.0e14 by 6.45 %; forward passes 3.49e13 apart; nothing timed (section 10)
frozen at: not frozen
```

## 1. The question, and its edges

**The question.** On GoldWorm v6's own states, computed on the kernel, does Plato's Key fitted within the model have a
fifteen-step period? Does the schedule of its keys along the bytes repeat every fifteen steps, with five-step frames
that one common turn carries into one another, as the beat does?

**The thing studied** is the set of keys of one trained model. There are two kinds of step. A byte step is
`x_(w,t) -> x_(w,t+k)` within a 256-byte window at a fixed write `w`. A write step is `x_(w,t) -> x_(w+1,t)` at a fixed
byte. Write 0 enters no key (section 6), so 11 write steps, writes 1 to 12, enter ORDER and DEPTH. **Edges.** In: the
residual writes 1 to 12 of every byte of 4,096 outer_val windows for four sets of weights (V6D and the control DS read
through every rule; S32 and V6Q32Z printed); the keys fitted on them in f64; the position table `wpe` of each set read
from its core; the text's bytes. Out: any other model; TinyStories-train; any key between two models (KEY-BEAT-3);
quality of any kind beyond the score gate.

**Measured and named.** Measured: the state files of named bytes. Named: v6's dense forward pass. They agree because
the dense slot equals its referee in bits (G4), its score sits on CAL-1's bar (G6), and its logits sit nearer RATCHET's
page engine than any planted fault (G7). **Two classes** (M-DEVICE-CLASS): bits for the slot and its Rust referee, the
same f32 operations in the same order; derived tolerances for the page engine and the f64 composition (G6, G7 only).

**What each answer would mean.** Each row is one hypothesis by itself; a run holding two reads by each line's first
match, with the writes and keys of each named. GATE-RED says nothing of v6. **How a row is read:** H0, HM, HN, HV and
HS are held when every column they name reads its word; HK, HR, HD, HA, HP, HC, HO, HB and HU are held when one named
rule reads its word, and the row names the keys or writes that read it. A run can hold more than one row; the rows are not
branches, the eight lines of section 6 are.

| hypothesis | ORDER | RETURN | DEPTH | SCHEDULE | CHAIN | JOINT |
|---|---|---|---|---|---|---|
| H0: no beat in v6 (expected) | NO-PERIOD | NO-RETURN | any | NO-PERIOD, floors named | any | NO-BEAT |
| HM: v6's keys hold the beat | any | any | any | MIRROR-15 | any | BEAT-HELD |
| HN: a mirror schedule whose steps do not compose as keys | any | any | any | MIRROR-15 | any | BEAT-SPLIT |
| HV: a mirror schedule whose chain is not read | any | any | any | MIRROR-15 | any | VOID |
| HS: a 15 schedule, frames not carried by one turn | any | any | any | PERIOD-15 | any | any |
| HK: one byte or depth key of order 15 | PERIOD-15 | any | any | any | any | any |
| HR: the state comes back at 15 | any | RETURN-15 | any | any | any | any |
| HD: v6's depth keys alternate, attention and MLP (expected) | any | any | DEPTH-2 | any | any | any |
| HA: V6D's dense architecture with drawn weights carries it (DS) | ARCHITECTURE-15 where the rule reads a fifteen | ARCHITECTURE-15 where the rule reads a fifteen | any | ARCHITECTURE-15 | any | ARCHITECTURE-15 when the fifteens are MIRROR-15, else NO-BEAT |
| HP: the position table or the text carries it | CONFOUNDED(15) | CONFOUNDED(15) | any | CONFOUNDED(15) | any | any |
| HC: the position table or the text carries another period | CONFOUNDED(p), p not 15 | CONFOUNDED(k), k not 15 | any | CONFOUNDED(p), p not 15 | any | any |
| HO: another period | PERIOD-OTHER(p) | RETURN-OTHER(k) | any | PERIOD-OTHER(p) | any | any |
| HB: the schedule read is blind on real data | any | any | any | BLIND | any | any |
| HU: a key or a table refused, fits that disagree, PERM reading 15, or a fifteen DS cannot pair | UNRESOLVED | UNRESOLVED | UNRESOLVED | UNRESOLVED | UNRESOLVED | UNRESOLVED |

**Every word has a row.** A line's word is held by the row that names it: NO-PERIOD, NO-RETURN and NO-BEAT by H0;
MIRROR-15 by HM, HN or HV as JOINT reads; PERIOD-15 by HS (SCHEDULE) or HK (ORDER); RETURN-15 by HR; DEPTH-2 and
DEPTH-NOT-2 by HD (held or killed); ARCHITECTURE-15 by HA; CONFOUNDED(15) and JOINT's CONFOUNDED by HP; CONFOUNDED(p)
and CONFOUNDED(k) at another period by HC; PERIOD-OTHER and RETURN-OTHER by HO; BLIND by HB; UNRESOLVED by HU; JOINT's
BEAT-HELD, BEAT-SPLIT and VOID by HM, HN and HV; CHAIN's words by the rows that name CHAIN, "any" elsewhere. POSITION's
and TEXT's lists act through HP and HC, and POSITION's UNRESOLVED through HU. GATE-RED holds no row: it says nothing of
v6 (section 11, K1 to K3).

HP's position table acts on every rule through the set's POSITION list; the text acts on ORDER and RETURN through
TEXT's list (section 6, Confounds). **CHAIN's column is "any" on HM, HN and HV, and JOINT's is "any" on HS, HP, HO and
HB**, because the two rules read different sets of writes: CHAIN's line reads `W`, which holds the PERIOD-15 writes and
the shared mirror writes as well, and JOINT reads CHAIN only at an unshared mirror write. So a mirror write whose chain
breaks beside a PERIOD-15 write whose chain holds reads CHAIN-HOLDS with JOINT BEAT-SPLIT, and that run holds HN; a
shared mirror write beside an unshared PERIOD-15 write reads SCHEDULE PERIOD-15 with JOINT ARCHITECTURE-15, and holds
HS; SCHEDULE PERIOD-OTHER at one write with BLIND at another reads JOINT BLIND, and holds HO. JOINT's word follows
SCHEDULE's words write by write, and the results name the writes.

HD is a prediction on v6's layout, not on the beat: write `2 l + 1` follows block
`l`'s attention and write `2 l + 2` its MLP (section 3), so the depth keys `D_w` alternate between the two kinds of
sublayer, and DEPTH reads period 2 when the two kinds' keys differ and each kind's keys agree. It is a prediction with
one counter-case in the layout itself: where a sublayer's write is small against `x_w` the cross-covariance is near
symmetric positive definite and its polar factor near the identity at every `w`, which reads DEPTH-NOT-2(1); the
sublayer-to-state variance ratio `g_w` (the mean square of `x_(w+1) - x_w` over the mean square of the centred `x_w`,
at the stride positions) is printed per write beside DEPTH's word so a NOT-2(1) is read against it. Under H0 CHAIN
reads the writes of `W`, which are writes 1 to 12 when no write reads a fifteen; no line of H0 depends on CHAIN's word:
JOINT reads CHAIN only at a mirror write, and under H0 there is none. Section 11 states each row's consequence.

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
| frame_turn | the turn carries frame `r` to frame `r + 1` | the keys' pairwise distances repeat under the shift by 5, as one common turn gives: `V^g_w(5) = 0`, with the matrices unequal at lag 5 (`P_w = 15`) | SCHEDULE |
| beat_turn | the turn carries the beat to itself, first frame moved to the end | `V_w(10)` and `V^g_w(10)` printed | printed |
| frame_not_turned | `(frame 0).map turn != frame 0` | lag 5 is no repeat (implied by `P_w = 15`); `U_w(5)` printed | SCHEDULE |
| frame_axes_differ | on one frame the axes get hops `[1,1]`, `[1,1]`, `[2]` | a key carries no axis label: not read | none |
| beat_axes_alike | on the beat each axis gets four unit hops and one double hop | a key carries no axis label: not read; the composed key `C_t` over 15 bytes is printed per `t` as `1 - tr(C_t) / D` with its eigenphases, deciding nothing | printed |

What this campaign measures that the spine does not prove: whether a trained model's keys hold that schedule. It reads
the object the spine names, the beat as a set of 15 steps whose frames one turn carries into one another, never one
step's key as the beat; ORDER reads one key's own period and is named so. `Step2` carries no hypothesis. G12 constructs
its objects as Lean defines `frame`, `turn` and `beat`, parsed from the Lean file. The Haar reference (Diaconis and
Shahshahani 1994) is a theorem whose order hypothesis the reads construct: moments of total order at most
`D - 1 = 191` for `p <= 32`; its law is not constructed, and section 6 says so. A beat key that is not the identity is
the kernel's own case and does not count against MIRROR-15. Pairwise-distance invariance under the shift by 5 is
necessary for one common turn and not sufficient: equal Gram matrices give an isometry of the matrix space, not a
conjugation, and MIRROR-15 claims only what the read sees.

misfits: M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-BAR-FROM-THE-READ, M-SPINE-UNREAD,
M-BOUND-HYPOTHESIS-UNMET, M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-GAUGE-LAUNDER, M-NULL-MISSTAKE,
M-CONTROL-CANNOT-FAIL, M-BASELINE-STARVED, M-SPREAD-OF-A-DETERMINISTIC-SERIES, M-FLOOR-UNSTAKED, M-DEVICE-CLASS,
M-TRUNCATION-AS-ERRORBAR, M-LEGS-SHARE-A-FOOT, M-STALE-INSTRUMENT, M-VERDICT-DROPS-A-STAKE, M-FIRST-VIOLATION-ONLY,
M-VACUOUS-SUCCESS, M-EXIT-DISCRIMINATOR, M-REGIME, M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION,
M-INSTRUMENT-NOT-THE-STATEMENT, M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-WORD-NAMES-THE-WRONG-QUANTITY,
M-SCREEN-SCOPE-UNSTATED, M-PROBE-THE-RESOURCE, M-RESERVE-BREACHED, M-CHEAPER-THAN-ITS-PRICE, M-EMPTY-SECTOR,
M-PRESENTATION-VERDICT, M-CAUSE-WITHOUT-ITS-CONTROL.

Contacts by wording: **M-PLANT-OBS**, **M-PLANT-SECTOR** ("plant", "sector"; section 8). **M-PROVENANCE-OVERREACH**
("sha256"): every digest names the bytes it was taken of (G0, G1, G2, G14). **M-GAUGE-LAUNDER** by shape: a spectrum
cannot see orientation, so SCHEDULE reads the matrices and the keys' pairwise distances beside the spectra.
**M-CHEAPER-THAN-ITS-PRICE** ("cost model"): section 10 counts every part's work and each part prints its own counts.
**M-PRESENTATION-VERDICT**: every answer is the same on states turned by one rotation (G17).
**M-CAUSE-WITHOUT-ITS-CONTROL**: a fifteen is read as v6's only beside DS, the run with the trained weights removed
(section 6, ARCHITECTURE-15). **M-EMPTY-SECTOR**: an absence is read only at or above its floor (BLIND, VOID, `a'_w`).

**The three relational rows.** *One thing or the set:* the set. SCHEDULE reads a write's position keys together and
their frames as copies under one turn (`V_w(5)`, `V^g_w(5)`); CHAIN holds 15 composed keys against one lag-15
cross-covariance over the same 15 bytes; JOINT reads SCHEDULE's and CHAIN's words at one write. ORDER and RETURN read
one key per kind and are named so. *Which reader, kept or fresh:* the model's reader is its attention with the
key/value cache, kept across a window's 256 bytes, fresh at each window (`gw_reset`); DS holds the same reader with
drawn weights. The key's reader is the Procrustes fit, fresh per (write, position, quarter), reading 1,024 windows at
once; the chain composes 15 fresh fits against the cross-covariance kept across the same 15 bytes. A fresh fit drops
the pairing of windows: the twin pairs each window with another of the same fit and prints its median cross-quarter
`m`, a noise reference that decides nothing; PERM keeps every key and permutes their order in `t`. *The joint measured
or not:* measured for the beat: SCHEDULE with CHAIN at one write (JOINT), and a schedule's frames read together by
`V^g_w(5)`. Not measured for ORDER and RETURN (M-JOINT-NOT-MEASURED): each reads one key per kind; its 17 fits
replicate one read and are no joint of two; a pooled key of a fifteen-step schedule is a sum of its keys, not one of
them. The 12 writes and four sets of weights are a table, one quantity to nobody (section 16).

## 3. The producers and arms

**The dense slot (new, bit class).** Dense v6's `mlp.fc` [768, 192] and `mlp.proj` [192, 768] have no slot in lane
GW's traced layout. The slot is a new fragment `engine/kernel/src/g1_goldworm_dense.wat`, built with the lane's
`01_splitmix.wat` and `g0_goldworm.wat` and a new memory fragment `engine/kernel/src/00_memory_gwd.wat` into a
standalone `engine/kernel/gwd.wasm` by a new `engine/kernel/build_gwd.sh` (the form of `engine/kernel/build_gw.sh`).
`engine/kernel/build.sh` concatenates every `src/*.wat` except the names on its exclusion list; that list gains
`00_memory_gwd.wat` and `g1_goldworm_dense.wat`, as WATER-WALK-1 added its own names (commit `f991ff3b5`), so
`kernel.wasm` and `gw.wasm` rebuild byte-identical (G5) and `build.sh` is a changed file of the instrument (G0). It is
the separate instance that section 5 of the lane's spec recommends for a core that does not fit. Its spec,
`engine/kernel/SPEC_GOLDWORM_DENSE.md`, is written from this section after the freeze and before any read.

*Memory* (absolute addresses): `$HEADGW` at `0x10000`; the lane's map from it unchanged, `DH` (768 f32) at `0x1AB00` to
`0x1B700` in the lane's spare bytes, KC at `0x20000`, VC at `0x140000`; `CORE` at `0x260000`, `0xA90000` bytes, holding
2,757,504 f32 (11,030,016 bytes) in layout order; end `0xCF0000` = 207 x 65,536, `(memory (export "memory") 207 207)`.
No import, no `memory.grow`.

*Layout* (52 tensors, f32, by name): `wte`, `wpe` [256, 192], `ln_f`, then per block `l = 0..5`: `ln1`, `attn.qkv`
[576, 192], `attn.proj` [192, 192], `ln2`, `mlp.fc` [768, 192], `mlp.proj` [192, 768] (443,136 values a block). The
file's 53rd tensor, `head.weight`, is not written: its bytes equal `wte.weight`'s, EXACT (G1), and the output is `wte`.

*The step.* `g1_goldworm_dense.wat` is a copy: it re-states the lane's `$gw_attn`, `$gw_block`, `$gw_forward` and
`gw_core` at the dense tensor index (`bi = 4 + 8 l`, 52 OFFS entries, against the lane's `bi = 4 + 12 l` and 76) and
adds the dense MLP; `g0_goldworm.wat` stays byte-identical, and G4 convicts a drift between the copy and the lane (P4a,
P4b). Exports are named `gwd_*` as the lane's, with its refusals. Section 4 of the lane's spec, items 1, 2.1 to 2.6, 3
and 4, is what the copy re-states; items 2.7 to 2.10 are replaced by the dense MLP:
`DH[u] = DOT(fc[u * 192 ..], xh, 192)` for `u = 0 .. 767`; `DH[u] = GELU(DH[u])`;
`x[i] = x[i] + DOT(fproj[i * 768 ..], DH, 768)` for `i = 0 .. 191`; `STATES[2 l + 2] = x`. Every `DOT` is
`$osum_dot_f32`, left to right from `+0.0`. `GELU` is `$gelu_f32` on `$tanh_f32` and `$exp_f32`. The norms are `$gw_ln`.
No new leaf and no new instruction (G5).

**The referee H-D (bit class).** A new `engine/crates/holon-kernel-ref/src/goldworm_dense.rs`, std only, beside
`engine/crates/holon-kernel-ref/src/goldworm.rs`. `GwDense::step_states` composes the public leaves of
`engine/vendor/trace_engine/src/lib.rs` (`sum_dot`, `ln`, `exp_`, `tanh_`, `gelu`), imported, none transcribed, in the
dense order above. The example `engine/crates/holon-kernel-ref/examples/gwdense.rs` writes logits and the states per
step for a core file and a sequence file; `engine/crates/holon-kernel-ref/examples/kbcores.rs` writes the three cores
of section 4. Rust is the referee, not the instrument.

**The f64 composition R64 (tolerance class).** `engine/crates/holon-kernel-ref/examples/gwdense64.rs`: the same
composition in f64 with `f64::exp`, `f64::tanh`, `f64::sqrt` and the same GELU form, from the same f32 core widened
exactly. It is the real function's reference for G6 and G7 and is never compared in bits.

**RATCHET's page engine PE (tolerance class).** RATCHET's committed docs/kindscope/workbench/engine.wasm (digest
`84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d`, read back from the copy) with its `engine.js`,
copied into the run's scratch and run in Node. **Lane GW (bit class)** runs S32 and V6Q32Z on `engine/kernel/gw.wasm`
as committed; its pins are rerun first (G3). **The hosts** (Node, `engine/kernel/key_beat1/`): `kb_io.mjs` is the one
reader of the text and logs every `[start, end)` it reads; `host_states.mjs` resets per window, steps 256 bytes and
copies writes 1 to 12; `cal_score.mjs` scores (G6); `pe_cross.mjs` runs PE (G7). They do no arithmetic on a state or a
logit except the score: `-log2 softmax` in f64, maximum first, index order.

## 4. The sets of weights (cores)

| core | engine | what | why |
|---|---|---|---|
| V6D | `gwd.wasm` | dense v6, the 52 tensors of section 3 as stored | the trained model; every answer is v6's |
| DS | `gwd.wasm` | the dense layout drawn by the lane's draw rule with `SEED_GW` at the dense tensor index | V6D's layout and reader with every weight drawn: the architecture control, read through every rule beside V6D (ARCHITECTURE-15); also the dense pins of G4 |
| S32 | `gw.wasm` | the lane's pin, all drawn | lane GW's architecture, all drawn (printed only) |
| V6Q32Z | `gw.wasm` | v6's `wte`, `wpe`, `ln_f`, `ln1`, `qkv`, `proj`, `ln2` as stored; `ut`, `v`, `az`, `ay` drawn; `s`, `s2` zero | lane GW's architecture with v6's trained skeleton (printed only) |

The draw rule (GW-INFER-1's): `m = at(SEED, (k << 32) | i) >>u 40`, `u = f32(m) * 2^-23 - 1`; `wte`, `wpe`, `az`, `ay`
times `2^-2`; `qkv`, `proj`, `ut`, `v`, `fc`, `fproj` times `2^-3`; `s`, `s2`, norm biases times `2^-5`; norm weights
`1 + u * 2^-3`. `SEED_GW = 0x474F4C44574F524D`, `SEED_GI = 0x4757494E46455231`. V6D's tensors are read by name from the
safetensors through the name map of RATCHET's experiments/kindscope/path1.py lines 36 to 43 (`wte` 37, `wpe` 38, the
block map 39 to 42, `ln_f` 43), which abg_export.py imports at lines 8 and 9, in the layout order of abg_export.py lines
58 to 67 (RATCHET at `8e3ae80`). V6Q32Z keeps the same names, draws with `SEED_GI` at each tensor's own index, `q = 32`,
atoms 192, and sets `s`, `s2` to `+0.0`. The four core digests are committed alone after the freeze, before any state
is computed. Nothing is fitted.

## 5. Text and windows

**The text** is TinyStories-valid.txt of the dataset roneneldan/TinyStories, fetched at run 0 from
`https://huggingface.co/datasets/roneneldan/TinyStories/resolve/main/TinyStories-valid.txt` into the run's scratch when
absent: 19,447,282 bytes, sha256 `94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4`, the hash RATCHET's
PREREG_VOCAB1.md (line 19) and PREREG_ORIGIN1.md (line 39) record. G2 refuses any other size or sha256.
TinyStoriesV2-GPT4-valid.txt is another file and is not used. v6 trained on `[0, 17,502,553)`; inner_val
`[17,502,553, 17,764,697)`; outer_val `[17,764,697, 19,447,282)` is held out. **Only outer_val is read for states.**
TinyStories-train is not used; its bytes 84,000,000 to 89,999,999 are not touched.

**The windows.** Window `j = 0 .. 4095` is the 256 bytes `[s_j, s_j + 256)` with `s_j = 17,764,697 + 410 j`. The last
starts at 19,443,647 and ends at 19,443,903, within outer_val. Windows do not overlap: 154 bytes lie between two. Each
window is one fresh context: `gw_reset`, then positions 0 to 255. **Groups** `g = floor(j / 256)`: 16 contiguous groups.
**Quarters** `q = floor(j / 1024)`: 4 contiguous quarters of 1,024 windows (`5.3 D` pairs per position key).

**The twin** of a key takes its `y` from another window of the same fit: a quarter fit
`j' = 1024 q + ((j - 1024 q + 512) mod 1024)`, a group fit `256 g + ((j - 256 g + 128) mod 256)`, the full fit
`(j + 2048) mod 4096`. Each map is an involution inside its fit, so no two fits share a window pair. The twin is a
noise reference: per write, at the 32 positions `t = 1 + 8 i` at or above `t_0` (section 6), the median cross-quarter
`m` of the twin keys and of the real keys and their ratio are printed. Nothing decides on it.

**PERM** is the null that can fail: each write's position keys re-indexed by one fixed permutation `pi` of the read
positions, the same in every quarter (Fisher-Yates from the last index, `j = (u (i + 1)) >> 64`, `u` the SplitMix64
output, seed `0x4B45595045524D31`, "KEYPERM1"), read through SCHEDULE. `nu` is permuted with the keys, so the unit is the
write's own. A 15 answer stands only when PERM reads `P_w != 15` (section 6, SCHEDULE).

**Centring.** Every state is centred by the mean, over the fit's windows, of the states at the same position and the
same write. This removes `wpe`'s mean path and the mean ring of positions (`conformance/reasoning/FOLD_THEORY.md`, line
15: "Stages 2 to 10, a ring, and the ring is a clock"). A cross-quarter difference of two keys is unbiased when the
expected fits are equal (equal true keys and an equal noise law at both places), not when the keys alone are equal.

**CAL-1's protocol (the score gate only).** As RATCHET's PREREG_CAL1.md (lines 16 to 19) and the model's
eval_results.json state it: positions `p_k = 17,764,705 + 13 k`, 129,429 of them (last 19,447,269); one causal window
per block of 16 consecutive positions, reading `[max(17,764,697, last + 1 - 256), last + 1)`; target `p` scored from the
logits at input offset `p - w_start - 1`; the metric is the mean of `-log2 p(true byte)`. The 8,090 windows read
2,070,988 bytes with the clamp; without it block 0 starts at 17,764,645, 52 bytes below outer_val, and the windows read
2,071,040.

## 6. Rules (exactly one answer per line: the first that applies, in the order written)

**Definitions, all in f64.** A key is fitted on centred pairs as in the reading above and read in SO(D) (section 7);
`D = 192`; `eta_p` is 1 for even `p`, 0 for odd. `def(p) = D - tr R^p`; weighted,
`def_w(p) = D (1 - tr(R^p Sigma_a) / tr(Sigma_a))`. `m(A, B) = 1 - tr(A^T B) / D` reads matrices;
`d(A, B) = mean_j (theta_A,j - theta_B,j)^2` over sorted eigenphases in `[0, pi]` reads spectra and is basis-free.

**Write 0 enters no key.** Write 0 is `wte[b_t] + wpe[t]` (`engine/kernel/SPEC_GOLDWORM.md`, section 4, item 1).
Centred per position over a fit's windows it is `wte[b] - mean wte[b]`: at one position it takes one value per distinct
byte, so it spans at most the number of distinct bytes there less one dimensions. The text holds at most 128 byte
values (pure-ASCII stories, one character a byte), below `D + 1 = 193`, and section 7 refuses such a key. Keys exist at
writes 1 to 12 only. A depth key is `D_w: x_(w,t) -> x_(w+1,t)`, `w = 1..11` (11 keys). Run 0 reads write 0's two
parts directly: `wpe` as POSITION, the bytes as TEXT.

**Positions, fixed by rule before any state is read.** At writes 1 to 12 the state at position `t` is a function of the
window's bytes `0..t`, so a per-quarter key at `t` has rank at most `n_t^q - 1`, `n_t^q` the number of distinct
prefixes `b_0..b_t` among quarter `q`'s 1,024 windows. Run 0 counts `n_t^q` on the text after G2, before any forward
pass, and prints them. `t_0` is the least `t >= 1` with `n_t^q >= 193 = D + 1` in all four quarters; `n_t^q` does not
decrease with `t`, so every `t >= t_0` meets it. Per-quarter keys (SCHEDULE's `R_t^q`, CHAIN's `C_t^q` and `M_t^q`, the
twins, the carriers of record) are read at `t = t_0..254`, CHAIN at `t = t_0..240`. Pooled keys sum over positions at
stride 8, the 32 positions `t = 1, 9, ..., 249` (section 10, choice 2): ORDER's byte keys and RETURN's lag keys at
those `t` with `t <= 255 - k`, the depth keys at those `t`. Position 0 enters no key. Every count and bar that depends on
the number of positions is printed at run 0 beside `t_0`, before any state is computed; the counts and bars below are
written at `t_0 = 1`. The synthetic sets of G12 and G13 read the same positions. A rule left with no position to read
reads UNRESOLVED.

**A refused key.** Section 7 refuses a key only at numerical rank deficiency. A refused key prints its set, write,
kind (position, lag, depth, composed, lag-15 cross-covariance, twin, carrier), position or lag, quarter or fit, and its
cause (`pivot`, `kappa`, `newton`, `cholesky` or `kabsch`, section 7); the refused keys are counted per write and set. At a write of V6D or DS a refused key makes
that write's answer UNRESOLVED on every rule that reads the key (ORDER: the key; RETURN, SCHEDULE, CHAIN: the write;
DEPTH: the line), its cause named. A refused twin key is printed and changes no word. A refused key in a gate's
synthetic set, or in a carrier of record at the gate's rung, turns that gate red. A carrier key refused at a lower rung
means that rung does not read its word (G12's floor). On S32 and V6Q32Z a refused key is printed.

**The half-step rule.** A key returns at `p` when `def(p) <= def(1) / 4` and `def_w(p) <= def_w(1) / 4`. Over the
planes of an orthogonal key, `def(p) / def(1)` is the mean of the planes' ratios `(1 - cos p theta_j) / (1 - cos
theta_j)`, weighted by `1 - cos theta_j`; the rule compares that weighted mean with 1/4. For a key of one angle `phi`,
`1 - cos(phi / 2) >= (1 - cos phi) / 4`, so a return lies within half a step of a whole number of turns and `p` is the
nearest whole period. For several angles a slow plane weighs `theta^2` at `p = 1` and `p^2 theta^2` at `p`, and slow
planes decide it: 89 planes at 24 degrees with 7 at 0.05 rad return at 15 (0.244), 88 with 8 at none (0.282 at 15), and
91 planes at 72 degrees with 5 at 50 degrees return at 5 with those five at 250 degrees (G13).

**The Haar reference** `z(p) = (tr R^p - eta_p) / sqrt(p)` is printed and decides nothing
(M-SPREAD-OF-A-DETERMINISTIC-SERIES): a key's comb is deterministic given its fit. Any return implies
`tr R^p >= D / 2`, so `z >= 95 / sqrt 32 = 16.8`. The Haar reference bounds what a key with no structure would do; the
reads construct its order hypothesis, not its law. Under Haar with `|tr R| <= 12` a return needs
`tr R^p - eta_p >= 140`; the fourth moment `3 p^2` (exact, total order `4 p <= D - 1`) bounds that by
`3 x 32^2 / 140^4 = 8.0e-6` per comparison, and the sixteenth moment of `tr R` (`15!! = 2,027,025`, exact at order
16 <= 191) bounds `P(|tr R| > 12)` by `1.1e-11` a key. On fitted keys a false return is held by the 17 fits.

**Noise and replication.** Noise enters by the fits. ORDER and RETURN fit every key on the full data and on each of the
16 groups; the full fit is the sum of the 16 group fits' sums, centring corrected (section 10). An answer stands only if
all 17 fits give it, else UNRESOLVED. SCHEDULE and CHAIN read differences across quarters; DEPTH reads differences
across disjoint group pairs. The twin and PERM are section 5's: the twin is printed, PERM decides.

**Bars from counts** (M-BAR-FROM-THE-READ), at family level 0.01. Each count is a formula in `t_0`, printed with its
bar at run 0 before any state is computed; the values here are at `t_0 = 1`. SCHEDULE
`z_S = Phi^-1(1 - 0.01 / (12 (U + Dp)))`, `U = sum_(p=1..32) (255 - p - t_0)` unequal tests and
`Dp = sum_(p=1..32) (254 - p - t_0)` dip tests a write: `U = 7,600`, `Dp = 7,568`, `z_S = 5.3096`. The two shape counts
carry no normal quantile; they are barred on their comparators: `V_w(5)` reads the `240 - t_0` positions `t_0..239`
against the comparator's `225 - t_0`, `V^g_w(5)` reads `sum_(k=1..14) (240 - k - t_0)` pairs (3,241). CHAIN
`z_C = Phi^-1(1 - 0.01 / (12 (241 - t_0)))`, 2,880 tests and `z_C = 4.4954` (with `W` smaller the bar stays: the count
is the largest `W`). DEPTH `t_D = 6.1313`, Student t with 7 degrees of freedom at `1 - 0.01 / 42`, 42 = 7 values of `w`
x 3 lags x 2 clauses. TEXT `t_T = 4.2896`, Student t with 15 degrees of freedom at `1 - 0.01 / 31`. The Haar sampler
`3.4205` (16 two-sided tests). ORDER: 23 keys x 31 values of `p` = 713 comparisons; a Haar key's family is at most
`713 x 8.0e-6 + 23 x 1.1e-11 = 0.0057`. RETURN: 12 writes x 31 lags = 372, at most
`372 x 8.0e-6 + 12 x 1.1e-11 = 0.0030`. These are a Haar key's families; on fitted keys a false return is held by the
17 fits. The share bar 0.8 sits above every paper share below a schedule's period (the largest, 0.724, is
SYN-BEAT-DRIFT's below 15; BEAT's is 0.600 to 0.679 at lag 11, section 12 item 7) and below the share 1.0 at the
period. On the carriers of record at every rung where they read their words, the largest share below the carrier's
period is at most 0.658 (five stand-ins at `D` 48 and 192, both families, section 12 item 9), 0.14 under the bar; at a
rung where a carrier misses, its `P_w` is 0 or 1 and its shares below are the floor's business, not the bar's.

**Confounds.** Each set is read against its own lists: POSITION's list on its own `wpe` (V6D and V6Q32Z on v6's table,
DS and S32 on their drawn tables) and TEXT's one list. ORDER's byte keys and RETURN read CONFOUNDED(p) when `p` is in the
set's POSITION list or in TEXT's list. SCHEDULE reads CONFOUNDED(`P_w`) when `P_w` is in the set's POSITION list.
TEXT's list does not enter SCHEDULE: `A(k)` is a lag statistic averaged over positions and reads the same lag at every
`t`, and the window starts are set by rule (`410 j`), not by the text, so a text lag puts no dependence on `t` into the
per-position keys; a position table does. Depth keys and CHAIN read no confound. When a set's table is refused
(cause `jacobi`), its POSITION list is unread, and every key or write of that set whose confound step would consult the
list (ORDER's byte key with `p* >= 2`, RETURN's write with a `k_w`, SCHEDULE's write with `P_w >= 2`) reads
UNRESOLVED there, cause `jacobi`.

**ARCHITECTURE-15.** DS holds V6D's layout and reader with every weight drawn (section 4) and is read through every
rule beside V6D, against its own lists. A fifteen of V6D (a key or write reading PERIOD-15, MIRROR-15 or RETURN-15) is
*shared* when DS states the same period at the same place: for SCHEDULE, DS's same write has `P_w = 15`, whatever its
word; for ORDER, DS's same key has `p* = 15` on all 17 fits; for RETURN, the 17 fits of DS's same write have least
member 15. It is *unshared* when DS states another period or none: for SCHEDULE, DS's `P_w` is not 15 and DS's word
there is PERIOD-OTHER, CONFOUNDED(p) or NO-PERIOD (a floor at or below 1); for ORDER and RETURN, DS's 17 fits agree on
a value other than 15 or on none. It is *unpaired* when DS's same place reads UNRESOLVED without a stated period, or
BLIND. A line reads ARCHITECTURE-15 when V6D reads a fifteen and every V6D fifteen is shared. When one is unshared the
line reads the unshared word, the unshared writes or keys named and the shared ones listed. When none is unshared and
one is unpaired the line reads UNRESOLVED, the unpaired ones named. **Every line that reads a fifteen**
(ARCHITECTURE-15, PERIOD-15, MIRROR-15, RETURN-15 on ORDER, RETURN and SCHEDULE; BEAT-HELD, BEAT-SPLIT and VOID on
JOINT) prints beside its word three lists of V6D's keys or writes, empty or not: "CONFOUNDED(15) at:", "UNRESOLVED
at:" and "BLIND at:", so no word of another key or write is hidden under the first match
(M-FIRST-VIOLATION-ONLY). S32 and V6Q32Z are read on a reduced program (section 10, choice 6: writes 1, 6
and 12) and printed beside V6D's answers, labelled "lane GW's architecture"; they enter no line. No carrier of record
is read on them, so a write of theirs with `P_w` of 0 or 1 reads UNFLOORED (no floor read), never NO-PERIOD or BLIND.

**Rule POSITION (run 0).** On each set's own `wpe` (V6D's and V6Q32Z's are v6's; DS's and S32's are drawn), rows
centred and tapered by `h_t^2`, `h_t = sin(pi (t + 1/2) / 256)`:
`Pw(p) = sum_c |sum_t h_t^2 w_(t,c) exp(-2 pi i t / p)|^2 / (256 sum |w|^2)`, `p = 2..33`.

**The null, drawn on the table's own principal components.** A trained position table has columns that move together,
and a null that draws every column on its own breaks that structure: on tables of a few shared curves draft 3's
per-column null listed a period on 20 of 20 (section 12 item 10), far above the rate it states. The null is 3,100
surrogates of the table's score series (SplitMix64, `0x4B42504F53495431`): the centred table `W` is reduced by
one-sided Jacobi (the sheet, section 10.1; at most 30 sweeps, the count including the last, which rotates no pair;
11 sweeps measured on one synthetic table of each kind, section 12 item 11; a table whose thirtieth sweep still rotates a pair is refused,
cause `jacobi`) to its 192 score series `A`, the columns of `U S` of `W = U S V^T` up to
their order and sign, which `Pw` does not read; per score series the periodogram at the 127 inner Fourier frequencies,
smoothed by a running median over 11 frequencies and divided by `ln 2` (an exponential's median is `ln 2` of its mean),
is that series' spectrum; each surrogate series draws Gaussian Fourier amplitudes of that spectrum and keeps the
series' Nyquist term (the sheet, section 10.1). `Pw` sums squared column magnitudes and `sum |w|^2` is a Frobenius
norm, so both are invariant under the rotation by `V`: the real table's `Pw` is read on `A` and each surrogate's on its
own score matrix, with the same taper, and the columns' shared structure is kept. The number of components holding
90 % of each set's `wpe` variance is printed at run 0. `p` in 3..32 is
listed when `Pw(p)` exceeds `Pw(p - 1)`, `Pw(p + 1)` and `Pw(p)` of all 3,100 surrogates. Measured on this null: 0 of
150 null tables listed a period (50 of 192 independent `1/f` columns, 50 of 3 shared curves, 50 of 8 shared curves) and
the cosine tables listed (15) alone, 3 of 3 in each of three kinds (section 12 item 10), against an exchangeable rate
of `30 x 1/3,101 = 0.0097` a table. Draft 2's row permutations keep no spectrum: on `1/f` tables (256 rows cut from
a process of 2,048) they listed periods on 20 of 20. The taper keeps a line's sidelobes off the other whole periods:
untapered, the cosine table lists 7, 10, 19, 22, 24, 27 and 30 beside 15 (section 12 items 9 and 10; G13).

**The line floor (run 0, printed).** An absence here is read at a line's own amplitude: to a copy of V6D's `wpe` and a
copy of DS's, a line `a cos(2 pi t / 15) u` of the table's own rms is added at `a` = 0.3, 0.1 and 0.03 (`u` the
Gaussian vector of the carrier seed, unit mean square), the rule is run on each copy, and the least `a` at which the
list is (15) alone is printed beside the set's answer. It decides nothing; the absence paragraph of this section names
it. 1. GATE-RED: G0,
G1 or G13 red. 2. UNRESOLVED: the set's table refused, cause `jacobi`. 3. WPE-PERIOD(list). 4. WPE-NO-PERIOD. The rule's answer is V6D's list; DS's, S32's and V6Q32Z's lists
are printed and serve their own sets' confounds.

**Rule TEXT (run 0).** On the 4,096 windows' bytes: `A_j(k)`, window `j`'s share of pairs `(t, t + k)` with equal
bytes, `k = 1..33`, and `A(k)` their mean. For `k` in 2..32, `k'` is the neighbour (`k - 1` or `k + 1`) with the larger
`A` (`k - 1` on a tie), `L(k) = A(k) - A(k')`, and per group `g` (windows `256 g .. 256 g + 255`) `L_g(k)` the same with the same `k'`.
`SE_k = sd_g L_g(k) / 16^(1/2)`. `k` is listed when `L(k) > t_T SE_k`, `t_T = 4.2896`. 1. GATE-RED: G0, G2 or G13 red.
2. TEXT-PERIOD(list). 3. TEXT-NO-PERIOD.

**Rule ORDER (one key's own period).** Keys: the 12 pooled byte keys at lag 1 at writes 1 to 12 (RETURN's `R_1`) and
the 11 depth keys `D_w`, on V6D and DS, both forms; 23 keys. `p*` is the least `p` in 2..32 at which a key returns, 0
for none. Per key: 1. UNRESOLVED when the key is refused on a fit or the 17 fits give different `p*`. 2.
CONFOUNDED(`p*`) for a byte key with `p*` in the set's POSITION list or TEXT's list. 3. PERIOD-15 when `p* = 15`. 4.
PERIOD-OTHER(`p*`). 5. NO-PERIOD when `p* = 0`. `tr R^3`, `tr R^5`, `tr R^15` printed side by side. **The line**, over
V6D's 23 keys: 1. GATE-RED. 2. ARCHITECTURE-15: a key reads PERIOD-15 and every such key is shared with DS
(the three lists printed beside it). 3.
PERIOD-15: a key reading PERIOD-15 is unshared (named; shared ones listed). 4. CONFOUNDED(15): a key reads
CONFOUNDED(15). 5. UNRESOLVED: a key reads UNRESOLVED, or a PERIOD-15 key is unpaired (named). 6. PERIOD-OTHER(p) (the
least; all listed). 7. CONFOUNDED(p). 8. NO-PERIOD: every key reads NO-PERIOD.

**Rule RETURN (the state comes back).** At each write `w = 1..12`, the direct lag keys `R_k`, `k = 1..33`, pooled over
the stride positions `t` with `t <= 255 - k`, on the full fit and on each of the 16 group fits. On each fit `f`:
`r_f(k) = tr R_k / D`, `h_f(k) = r_f(k) - max(r_f(k - 1), r_f(k + 1))`, `def(k) = D - tr R_k` and
`def_w(k) = D (1 - tr(R_k Sigma_k) / tr(Sigma_k))`, each read on fit `f`'s lag-`k` key with that key's own `x`-side
scatter `Sigma_k`; `K_f` holds the `k` in 2..32 with `h_f(k) > 0`, `def(k) <= def(1) / 4` and
`def_w(k) <= def_w(1) / 4`. Per write: 1. UNRESOLVED when a key it
reads is refused, or when the least members of the 17 `K_f` differ (an empty `K_f` gives none, and none differs from
any member). Otherwise `k_w` is their common least member, or none. 2. CONFOUNDED(`k_w`) when `k_w` is in the set's
POSITION list or TEXT's list. 3. RETURN-15 when `k_w = 15`. 4. RETURN-OTHER(`k_w`). 5. NO-RETURN when `k_w` is none.
**The line**, over V6D's writes 1 to 12: 1. GATE-RED. 2. ARCHITECTURE-15: a write reads RETURN-15 and every such write
is shared with DS (the three lists printed beside it). 3. RETURN-15: a write reading RETURN-15 is unshared (named; shared ones listed). 4. CONFOUNDED(15):
a write reads CONFOUNDED(15). 5. UNRESOLVED: a write reads UNRESOLVED, or a RETURN-15 write is unpaired (named). 6.
RETURN-OTHER(k) (the least; all listed). 7. CONFOUNDED(k). 8. NO-RETURN: every write reads NO-RETURN.

**Rule DEPTH (a prediction on v6: the depth keys alternate).** The 11 depth keys `D_w: x_(w,t) -> x_(w+1,t)`,
`w = 1..11`, pooled over the stride positions, on the 16 group fits ORDER makes. A depth key reads no confound: TEXT's
and POSITION's lists are periods along bytes, a depth key's along writes. For a pair of keys `A`, `B` and the 8
disjoint group pairs `(j, j + 8)`, `j = 0..7`: `l_j(A, B) = 1 - a_AB / (a_AA a_BB)^(1/2)`,
`a_AB = (<A^j, B^(j+8)> + <A^(j+8), B^j>) / (2D)`, `a_AA = <A^j, A^(j+8)> / D`, `a_BB` likewise, `<A, B> = tr(A^T B)`;
`T(A, B)` is the Student t of the 8 values, `mean / (sd / 8^(1/2))`. Each key's own shrinkage cancels in `l_j`; the
unit is per test. `unequal(w, p)`: `T(D_w, D_(w+p)) > t_D`. `repeat(w, p)`: not unequal, or the dip: the t of the 8
values `l_j(D_w, D_(w+p'')) - l_j(D_w, D_(w+p))` exceeds `t_D` for `p'' = p - 1` and `p'' = p + 1` (at `p = 1` only
`p + 1`; `l(D_w, D_w) = 0`). Shares over `w = 1..7`; `P_D` is the least `p` in 1..3 with at least 6 of 7 repeats, 0 for
none. A key with `a_AA` under 10 times its spread over the 8 pairs is refused (named). 1. GATE-RED. 2. UNRESOLVED: a
depth key is refused (named). 3. DEPTH-2 when `P_D = 2`. 4. DEPTH-NOT-2(`P_D`). V6D's answer is the rule's; DS's is
printed beside it.

**Rule SCHEDULE (the mirror of Step 2).** Writes 1 to 12 of V6D and DS. Position keys `R_t^q`, byte `t` to `t + 1`,
`t = t_0..254`, per quarter, quarters mod 4. Per write the count of position keys whose polar factor has `det = -1` is
printed (the key read is the rotation, section 7).

- **Statistics, 1,024 windows a quarter.** `delta_t(p) = avg_q [ m(R_t^q, R_(t+p)^(q+2)) - (m(R_t^q, R_t^(q+1)) +
  m(R_(t+p)^q, R_(t+p)^(q+1))) / 2 ]`, unbiased when the expected fits at `t` and `t + p` are equal. Null
  `nu_t = delta_t(0)`. Unit `s_w = 1.4826 median_t |nu_t| / 2^(1/2)`. Why: write a key as `R + E^q` with `E^q` its
  quarter's noise, independent across quarters. In `m(A, B) = 1 - tr(A^T B) / D` the terms linear in one quarter's
  noise cancel in `delta` when the expected keys are equal and averaged over the four cyclic quarters, and what is left
  is products of two quarters' noise: three distinct pairs in `delta_t(p)` for `p > 0` (one cross term and two self
  terms at half weight), giving variance `3 c / (8 D^2)`, and twice that in `nu_t`, whose two keys are the same `t` and
  share their noise, `3 c / (4 D^2)` (`c` the variance of `tr(E^q^T E^q')` for two quarters). So
  `sd(nu) = 2^(1/2) sd(delta)` and the unit divides by `2^(1/2)`. The difference `delta_t(p - 1) - delta_t(p)` has
  variance `5 c / (8 D^2)`, `(5/3)^(1/2) = 1.29` times delta's spread, so the dip bar `2 z_S s_w` sits at `1.55 z_S` of
  the difference's own spread. `eps_t(p)`, `nu^e_t` and `s^e_w` the same with `d`.
- **Repeat.** `unequal(t, p)`: `delta_t(p) > z_S s_w`, for `t` in `t_0..254-p`. `dip(t, p)`: `delta_t(p - 1) -
  delta_t(p)` and `delta_t(p + 1) - delta_t(p)` both exceed `2 z_S s_w`, for `t` in `t_0..253-p` (at `t = 254 - p`
  there is no `delta_t(p + 1)` and no dip). `repeat(t, p)`: not `unequal(t, p)`, or `dip(t, p)`. The share `S_w(p)` is
  the share of `t` in `t_0..254-p` with `repeat(t, p)`. `P_w` is the least `p` in 1..32 with `S_w(p) >= 0.8`; none
  gives `P_w = 0`. `U_w(5)`, the count of `unequal(t, 5)`, is printed.
- **Spectra.** The test series `a_t = eps_t(5) - eps_t(15)`, `t` in `t_0..239`, and the comparator series
  `b_t = eps_t(30) - eps_t(15)`, `t` in `t_0..224`, are each detrended by their running median over 15 consecutive
  positions (the window clipped to the series; the sheet's `DT`). `V_w(5)` counts `t` with detrended `a_t > 2 E_w`,
  `E_w = max |b_t|` detrended: the comparator sets two exact repeats of a period-15 schedule against each other, so it
  carries the read's own noise and nothing else, its tails included. The detrend: a slow drift moves the key at
  `t + 15` three times as far as at `t + 5` and lifts the comparator above a frame's own change; detrended, a beat's
  counts stay 0 and SYN-MOVED-DRIFT and SYN-TWIST-DRIFT keep counts above 0 (G12; section 12 item 9).
  **The level the detrend removes.** A running median over 15 consecutive positions of a pattern in `t mod 15` is that
  pattern's own median, so a lag-5 difference that stands at one level on eight or more of the fifteen residues is
  removed with it and `V_w(5)` reads 0: on synthetic series at a level ten times the bar, 4 of 15 residues count 63 and
  7 of 15 count 111 before and after the detrend, while 8 of 15 count 127 before and 0 after, 10 of 15 count 159 before
  and 0 after (section 12 item 10). So the level is read beside the count, against its own sampling error. `L_w` is the median over `t_0..239` of the
  **undetrended** `a_t`. Under one common turn `a_t` has the comparator's law, so the median's spread is read off the
  undetrended comparator `b_t`: `s_b = 1.4826 median_t |b_t - median b|`, `c_b = 1 + 2 sum_(l=1..30) max(0,
  rho_b(l))` with `rho_b(l)` the lag-`l` autocorrelation of `b`, and `Lse_w = (pi / 2)^(1/2) s_b (c_b / n_a)^(1/2)`,
  `n_a = 240 - t_0`: a median's large-sample spread is `(pi / 2)^(1/2)` times the mean's, and `c_b` is the variance
  inflation of correlated terms. MIRROR-15 needs `L_w <= z_L Lse_w`, `z_L = Phi^-1(1 - 0.01 / 12) = 3.1440` (family
  level 0.01 over the 12 writes, one-sided: a level lifts `a_t`), beside the two counts. Draft 4's bar `2 E^r_w`, a
  maximum, sat 84 times above `L_w`'s spread and passed an isometry twist. Measured (section 12 item 11; `D = 48` with
  256 windows a quarter, `D = 192` with 1,024): `L_w / (z_L Lse_w)` reads at most 0.27 on BEAT over 30 seeds, 0.39
  with Student-t 5 noise and 0.48 with Student-t 3 (30 seeds each), at most 0.07 on BEAT at `D = 192`; the twist
  `R_t -> R_t exp(Z)`, `Z` skew with `||Z||_F = 0.005`, reads 2.13 to 5.40 at `D = 48` (10 seeds) and 1.62 and 2.58
  at `D = 192`, and with `||Z||_F = 0.01` 8.0 to 26.6; SYN-OFFSET above `5e6`; the plant P12-level 12.0 to 19.4. A
  drift lowers `a_t` (it lifts `eps(15)` three times as far as `eps(5)`), so a level can sit under a drift at this
  condition, and the counts carry it there: SYN-OFFSET times the drift `exp(0.01 t A)` reads `L_w / (z_L Lse_w)` -0.14
  to 0.61 with `V_w(5)` 16 to 22 at both sizes, PERIOD-15 (G12's SYN-OFFSET-DRIFT). `L_w`, `Lse_w`, `s_b`, `c_b`,
  `E^r_w`, `E_w` and the median of the removed medians are printed per write. `V_w(10)` and
  `V^g_w(10)` are read the same way and printed: a common turn of order 3 carries frame 0 to frame 2 by `Q^2 = Q^-1`,
  so a beat reads 0 on both; they decide nothing. The composed beat key's distance from the identity,
  `1 - tr(C_t) / D`, is printed per write and decides nothing.
- **Shape.** `G_a(k) = (1/12) sum over the 12 ordered pairs of distinct quarters (q, q') of m(R_a^q, R_(a+k)^q')`,
  `k = 1..14` (`Kg = 14`, the lags within one frame and most of the next two). `omega_t(k) = G_(t+5)(k) - G_t(k)` and
  the comparator `omega'_t(k) = G_(t+15)(k) - G_t(k)`, for `t` in `t_0..239-k`, each series in `t` detrended per `k` as
  the spectra's: `sum_(k=1..14) (240 - k - t_0)` pairs `(t, k)`, 3,241 at `t_0 = 1`. `V^g_w(5)` counts pairs with
  `|omega_t(k)| > 2 H_w`, `H_w = max |omega'_t(k)|` over the same pairs. Under one turn `Q` with
  `R_(t+5) = Q R_t Q^T` every pairwise distance repeats under the shift by 5, so `omega` has the comparator's law; SYN-TWIST, whose frames are conjugated by a fresh
  rotation per key, keeps the lag-5 spectra and breaks the distances. The factor 2: over mend 1's 40 BEAT reads
  (`k = 1..4`, no detrend) the largest test value was at most 1.568 (spectra) and 1.423 (distances) times the largest
  comparator value, and over mend 2's 13 BEAT reads (`k = 1..14`, detrended, `D = 48`) at most 0.995 and 1.148;
  SYN-MOVED's spectral ratio was at least 7.775 and SYN-TWIST's distance ratio at least 2.294 at every rung at or above
  the floor (section 12 items 7 and 9).
- **The rate at which a beat loses MIRROR-15 by a count.** Under one common turn each count sets a test series against
  a comparator of the same law, so a beat reads a count above 0 only when the test's largest value passes `F = 2` times
  the comparator's. For `n_a` test values and `n_b` comparator values, independent, whose upper tail falls as
  `x^-nu`, the extreme-value limit gives `P(max_a > F max_b) = n_a F^-nu / (n_a F^-nu + n_b') <= (n_a / n_b') F^-nu`,
  `n_b'` the comparator's values counted on the tails the test reads: for `V_w(5)`, a one-sided test against a
  two-sided comparator, `n_a / (2 n_b) = 239 / 448 = 0.53`; for `V^g_w(5)`, two-sided against two-sided over the same
  pairs, 1. So a beat keeps both counts at 0 with probability at least `1 - 1.53 x 2^-nu`: 0.952 at `nu = 5`, 0.81 at
  `nu = 3`; for Gaussian statistics the two rates are `2.3e-5` and `3.1e-8` (`n_a = 239`, `n_b = 224`, 3,241 pairs).
  A key's statistics are sums over 1,024 windows a quarter, so their tails are the sum's, not the states': on BEAT
  with Student-t 5 and Student-t 3 state noise (`D = 48`, 30 seeds each) both counts read 0 on all 60, the largest
  test-to-comparator ratio 1.38. The comparator's excess kurtosis is printed per write beside the counts; it read
  -0.44 to 0.86 on BEAT and -0.27 to 1.90 with Student-t 5. G12's BEAT-T5 must read MIRROR-15.
- **Per write** (V6D and DS, writes 1 to 12): 1. UNRESOLVED when a key it reads is refused, its cause named. 2.
  CONFOUNDED(`P_w`) when `P_w >= 2` is in the set's POSITION list. 3. UNRESOLVED when `P_w = 15` and PERM reads
  `P_w = 15` at the write (cause PERM). 4. MIRROR-15 when `P_w = 15`, `V_w(5) = 0`, `V^g_w(5) = 0` and
  `L_w <= z_L Lse_w`. 5. PERIOD-15
  when `P_w = 15`. 6. PERIOD-OTHER(`P_w`) when `P_w >= 2`. 7. BLIND when `P_w` is 0 or 1 and the write's shaped floor
  `a'_w` (G12) is above 1: the write's keys show no state-shaped additive beat of rms `a'_w s_b` on each block `b`
  (`s_b` the block's state spread) at `a'_w = 1` or below. 8. NO-PERIOD when `P_w` is 0 or 1, its floor
  `a'_w` named (1/4 or 1).
- **What the floor covers.** The carriers of record add a beat component to the write's own states and are read through
  the write's own fits, so every carrier key holds the model's own dynamics and its own noise, unchanged: a floor is the
  weakest additive beat component, shaped as the state (`a'_w`), that the write's keys show against everything else
  the write carries. BLIND reads the keys, not the residual: it says the keys of that write show no
  additive beat at or below the state's own spread. A floor covers no beat carried in another form (in the model's own
  map, multiplicatively, or on directions the fit does not weigh), and K5 is stated for additive components only. The
  floor is shaped because a carrier of equal power laid isotropically puts its power on the state's quiet
  coordinates: on anisotropic stand-ins an isotropic BEAT read PERIOD-15 at every rung on four of five (`V_w(5)` 2 to
  62 at `a = 16`), while the shaped carrier read its four words at 16 on all five (section 12 item 9). Draft 4 printed
  an isotropic family; draft 5 spends those keys on the shaped rung `a = 1/4` (section 10).
- **The line**, over V6D's writes 1 to 12: 1. GATE-RED. 2. ARCHITECTURE-15: a write reads MIRROR-15 or PERIOD-15 and
  every such write is shared with DS (the three lists printed beside it). 3. MIRROR-15: a write reading MIRROR-15 is unshared (the unshared writes named,
  the shared ones listed). 4. PERIOD-15: a write reading PERIOD-15 is unshared (named; shared listed). 5.
  CONFOUNDED(15): a write reads CONFOUNDED(15). 6. UNRESOLVED: a write reads UNRESOLVED, or a fifteen is unpaired
  (named). 7. PERIOD-OTHER(p) (the least; every write's period listed). 8. CONFOUNDED(p). 9. BLIND: a write reads BLIND
  (named; the other writes' floors named). 10. NO-PERIOD: every write reads NO-PERIOD, each floor `a'_w`
  named.

**Rule CHAIN (the joint, measured).** `W` is the set of V6D's writes reading MIRROR-15 or PERIOD-15 on SCHEDULE,
shared or not; when there is none, writes 1 to 12. At each write of `W` (and of DS at the same writes, printed), for
`t = t_0..240`: the chain `C_t^q = R_(t+14)^q ... R_t^q` (a left fold, section 7) and `M_t^q`, quarter `q`'s centred cross-covariance of
`(x_(w,t), x_(w,t+15))` over its 1,024 windows. The chain holds when the lag-15 key equals `C_t` in the population, that
is when `C_t^T M_t` is symmetric and positive: `C^T M = (M^T M)^(1/2)`.

- **Statistic.** `X^(q,q') = C_t^q^T M_t^q'` for `q != q'`; `asym Z = (Z - Z^T) / 2`; `<A, B> = tr(A^T B)`. For each
  matching `m` of the quarters into two pairs (`01|23`, `02|13`, `03|12`) and each of its 4 orientations (each pair in
  either order), `X` from one pair and `Y` from the other (disjoint quarters, so independent):
  `alpha_m = mean <asym X, asym Y>`, `beta_m = mean <X, Y>` over the 4. `e_t^m = alpha_m / beta_m`, `e_t` the mean of
  the three, `beta_t` the mean of the three `beta_m`. `alpha_m` estimates `||asym(E C^T M)||^2` without bias; when the
  chain holds `E C^T M = S_C (M^T M)^(1/2)` with `S_C` the shrinkage of the composed fits, so `E alpha = 0` for any
  shrinkage that is scalar or acts along `M`'s singular directions. The lag-15 key's polar factor does not enter: a
  direction where the lag-15 fit is noise carries `M`'s small weight there, not a full unit.
- **Unit.** Per write, over the positions `t_0..240` and the three pairs of matchings, `nu = e_t^m - e_t^m'`,
  `d_w = 1.4826 median |nu| / 6^(1/2)`; `rho_w` the mean of the three correlations over `t` between the matchings'
  `e^m`, clipped to `[0, 1/2]`; the unit `u_w = d_w ((1 + 2 rho_w) / (1 - rho_w))^(1/2)` (the matchings share quarters;
  without the factor the family level on BEAT is 8 in 42 null replicates, with it 0 in 43). `f_w` the same from `beta^m`.
- **Read and break.** Position `t` is read when `beta_t >= 10 f_w` (M-FLOOR-UNSTAKED's factor of ten) and
  `tau_E <= e_min / 2`, so no read position's word turns on a tolerance above half the size floor. A read `t` breaks
  when `e_t > z_C u_w + tau_E` and `e_t > e_min = sin^2(0.1) = 0.009967`, the antisymmetric share of a chain that
  misses the key by 0.1 rad in every plane. `tau_E` bounds `e_t`'s error from the keys' arithmetic (section 7, "The
  chain's tolerance"): from each key's bound `e_K` it carries a bound `eps_C` on the composed chain's error through the
  14 products, then a bound `delta_t` on every `alpha_m`'s and `beta_m`'s error, and divides by the least `beta_m`;
  it is `+inf`, and the position unread, when the least `beta_m` is at or below `delta_t`. `eps_C`, `delta_t`, the
  least `beta_m` and `tau_E` are printed per position beside `e_t`, and G15 compares them EXACT. `B_w` counts breaks.
  A key with `det U_p = -1` brings its Kabsch term into `eps_C` (section 7): on synthetic chains holding such keys
  `tau_E` read 0.03 to 0.29 or `+inf`, so those positions are unread and count toward VOID (section 16); on chains of
  keys with `det U_p = +1` it read `8.2e-9` to `8.3e-9`.
- **Per write.** 1. GATE-RED. 2. UNRESOLVED when a key it reads is refused (named). 3. BREAKS when `B_w > 0` and at
  least half the positions `t_0..240` are read (the breaks named). 4. HOLDS when every position `t_0..240` is read. 5.
  VOID (the unread positions counted; breaks among fewer than half read printed).
- **Carrier.** At a MIRROR-15 write, CHAIN is also read on G12's BEAT carrier of record at `a = 16`, in order and with
  the composition reversed; the write's own CHAIN word stands only when the carrier reads HOLDS in order and BREAKS
  reversed, else the write reads VOID, named (M-JOINT-PASS-REGION).
- **Blind spot, once.** A chain that differs from the key by a half-turn (angle pi) on 1 plane `M^T M` leaves invariant gives a
  symmetric `C^T M`, and `e_t` does not see it.
- **The line:** 1. GATE-RED. 2. CHAIN-HOLDS: a write of `W` holds (named). 3. UNRESOLVED: a write of `W` reads
  UNRESOLVED (named). 4. VOID: a write of `W` is VOID (named). 5. CHAIN-BREAKS: every write of `W` breaks.
- **Printed, deciding nothing.** Per write `u_w`, `rho_w`, `f_w`, the read count, median and largest `e_t`, and
  `1 - tr(C_t^T K_t) / D` with `K_t` the lag-15 key; DS's CHAIN words beside V6D's.

**Rule JOINT (the beat as a set).** JOINT reads no key: it reads SCHEDULE's and CHAIN's words per write of V6D. A
*mirror write* reads MIRROR-15 on SCHEDULE; it is shared, unshared or unpaired with DS as ARCHITECTURE-15 states. 1.
GATE-RED. 2. ARCHITECTURE-15: a mirror write exists and every mirror write is shared. 3. BEAT-HELD: CHAIN holds at an
unshared mirror write (named). 4. VOID: CHAIN reads VOID or UNRESOLVED at an unshared mirror write (named, with CHAIN's
word there and its cause: the unread positions or the refused key): the beat's schedule is read and its composition is
not. At a write whose chain is VOID the pairing is weak, and MIRROR-15 is not separated there from the covariance
schedule of SYN-SIGMA at `c = 0.3`, which reads MIRROR-15 with no turn at all (section 16); the results print the
write's `beta_t` against `f_w` and its 12 lag-1 keys' `m` across quarters beside the word. 5. BEAT-SPLIT: unshared
mirror writes exist and CHAIN breaks at each: the keys of the whole state at that write
have the beat's schedule and their composition misses the lag-15 key, so the steps are not the keys' rotations, as a
step with a stretch in it or a beat carried beside other dynamics gives (section 16). A break at a weakly paired write
carries the same limit as VOID does, and the results print the same two quantities beside it. 6. CONFOUNDED: a write reads CONFOUNDED(15) on SCHEDULE. 7. UNRESOLVED: a write reads
UNRESOLVED on SCHEDULE, or a mirror write is unpaired (named). 8. BLIND: a write reads BLIND on SCHEDULE. 9. NO-BEAT.

DS is read through every rule and enters the lines as the architecture control. S32's and V6Q32Z's answers, on their
reduced program at writes 1, 6 and 12, are printed beside V6D's, labelled "lane GW's architecture", and enter no line. An answer of
NO-PERIOD, NO-RETURN or NO-BEAT is an absence read on this protocol (M-ABSENCE-CLAIMED-OF-A-STRUCTURE): it lists the
window rule, the centring, the positions (`t_0` and the pooled stride), the lags 1 to 32, the forms, the writes and each
write's floor `a'_w`.

## 7. The analysis program (Node `.mjs`, f64)

`engine/kernel/key_beat1/`: `kb_io.mjs` (the text's one reader with its read log, header, tensors by offset, state files
as `Float32Array` views read window by window, `node:crypto` digests), `kb_linalg.mjs`, `kb_keys.mjs`, `kb_reads.mjs`,
`kb_haar.mjs`, `kb_synth.mjs`, `kb_gates.mjs`, `gates_kb.mjs` (runs G4 to G17 and prints each row), `plants_kb.mjs`
(builds and runs the plants on copies), and `engine/kernel/key_beat1/run.sh`. Up to 4 `worker_threads`, one per write.
No package.

- **Products and sums.** Row-major `Float64Array`, every sum in index order from `+0.0`. Two passes per key: the
  per-position means, then `M`, `Sigma_a`, `Sigma_b`, each group's sums over its 256 windows in `j` order, positions in
  `t` order; the full fit is made from the 16 group fits, never from a second pass over the windows: per position,
  `F_t = sum over g = 0..15 ascending of (P_(g,t) + n_g (b_(g,t) - b_t)(a_(g,t) - a_t)^T)`, `n_g = 256` windows a group
  at 4,096 windows, `a`, `b` the means of the `x` and `y` sides, each term in the order the sheet writes it (exact in
  real arithmetic: the full fit's centred sum).
- **The polar factor: Newton's iteration with Byers and Xu's scaling.** `X_0 = M`. Each step inverts `X_k` by
  Gauss-Jordan elimination in place with partial pivoting (the largest absolute entry at or below the diagonal; the
  first such row on a tie; the row exchanges undone as column exchanges at the end), `D^3` multiply-adds and `D`
  divisions an inversion, and sets `X_(k+1) = (mu_k X_k + (mu_k X_k)^-T) / 2`. `alpha` and `beta` estimate `||M||_2` and
  `1 / ||M^-1||_2`, each by 30 power steps from `(1, ..., 1) / sqrt(D)`, on `M^T M` and on `M^-1 M^-T` from the first
  inverse. `mu_0 = 1 / sqrt(alpha beta)`, `mu_1 = sqrt(2 sqrt(alpha beta) / (alpha + beta))`,
  `mu_(k+1) = 1 / sqrt((mu_k + 1 / mu_k) / 2)` (Byers and Xu 2008); `mu = 1` from the first step that changes `X` by at
  most `10^-2 ||X_(k+1)||_F`. The exit: the first step that changes `X` by at most `2^-20 ||X_(k+1)||_F` is followed by
  one step with `mu = 1` (one final inversion), whose result is the polar factor `U_p`. **The limit:** a key whose ninth step does not meet the
  exit is refused, cause `newton`, so a key takes at most 10 inversions (9 steps and the final one); a refused key is
  no result (M-EXIT-DISCRIMINATOR) and section 6 says what it does to a word: at a write of V6D or DS a `newton` refusal
  reads UNRESOLVED on every rule that reads the key, its cause named, and any change of rule after it is an amendment
  committed alone (section 11, HU). Measured at `D = 192` with this
  inversion: 2 inversions at condition number 1, 7 at `2^10` and on cross-covariances of independent windows, 8 at
  `2^20`, 9 at `2^30`, `2^40`, `2^41`, `2^42` and `2^43` (three seeds each, error at most 0.249 of its bound); at
  `2^44` two of three seeds are refused, cause `kappa`, and the third exits at 9 (section 12 item 10). No key at or
  below the refusal bar took ten. Every key prints its inversion count, and each write
  and kind prints its count of keys at each value 2 to 10.
- **The key in SO(D) (Kabsch's sign).** `det U_p` is the sign of `det M`: the sign of the first inversion's pivot
  product times `(-1)` to the number of its row exchanges (`sym(U_p^T M)` is positive definite). When `det U_p = +1` the
  key is `R = U_p`. When `det U_p = -1` the key is `R = U_p (I - 2 v v^T)`, `v` the unit eigenvector of
  `H = sym(U_p^T M)` for its least eigenvalue (`H = (M^T M)^(1/2)`, so `v` is `M`'s least right singular direction and
  `R` is Kabsch's `U diag(1, ..., 1, -1) V^T`), found by 100 steps of inverse iteration on `H` through its Cholesky
  factor `L` from `(1, ..., 1) / sqrt(D)`. A key with `det U_p = -1` whose Cholesky factorization of `H` fails is
  refused, cause `cholesky`. `det U_p` is printed per key and the count of `det U_p = -1` per write and kind.
- **Kabsch's convergence, certified, and the key's bound.** Inverse iteration turns toward `v` at the ratio of `H`'s
  two least eigenvalues (`M`'s two least singular values), and a near tie leaves `v` undetermined, so the route checks
  that ratio. With `v` the hundredth iterate, `w = H v`, `lambda = v^T w` and `B = H - v w^T - w v^T + (lambda +
  2 sigma) v v^T - sigma I` (on `v`'s complement `B` is `H` compressed there less `sigma`; on `v` it is `sigma`), a
  Cholesky factorization of `B` that succeeds at `sigma = c lambda` certifies, by interlacing, that `H`'s second
  eigenvalue is at least `sigma_lo = sigma - delta_c - delta_B`: `delta_c = 2 gamma_(D+1) ||L_B||_F^2` covers the
  factorization's backward error (Demmel) and `delta_B` the forming of `B` (the sheet, section 5.4). The factors
  `c` = 2, 1.25 and `1 + 2^-5` are tried in that order and the first that succeeds is printed (`kabsch_factor`); a
  key at none is refused, cause `kabsch`. So the bar on the ratio is `1 + 2^-5 = 1.031`: on 1,508 cross-covariances of
  independent windows with `det M < 0` (3,000 drawn, `D = 192`, 1,024 windows) the least ratio was 1.038, one lay
  below 1.05, and the certificate at `1 + 2^-5` succeeded on all 1,508 (section 12 item 11). By the Davis-Kahan sin theorem `v`'s angle to the exact direction is at most
  `s_v = (||r|| + 2 gamma_D ||H||_F + delta_H) / (sigma_lo - delta_H - lambda)`, `r = w - lambda v`,
  `delta_H = (e_R + gamma_D (sqrt D + e_R)) ||M||_F` the error of `H` from the polar factor's and the product's; a
  denominator at or below 0 is refused, cause `kabsch`. The key `R (I - 2 v v^T)` then errs by at most
  `e_K = e_R (1 + 2 |v^T v - 1|) + 2 sqrt 2 s_v + 3 gamma_D (sqrt D + e_R + 2)` (the reflection's error,
  `||v v^T - v* v*^T||_F = sqrt 2 sin`, and the product's rounding); for `det U_p = +1`, `e_K = e_R`. Printed per
  key: `kabsch_lambda`, `kabsch_factor`, `||r||`, `s_v` and `e_K`. Against a 64-bit-mantissa reference on 660 synthetic
  keys, 266 of them with `det U_p = -1`, the error was at most 0.36 of `e_K` (section 12 item 11).
- **Refusal.** A key is refused, with one of 5 causes: `pivot`, an inversion meets a zero pivot; `kappa`,
  `kappa_est = alpha / beta > 2^44`, LAPACK's rank bar `D eps_64 sigma_1` (`2^52 / 192 = 2^44.4`); `newton`, the limit
  of 10 inversions met without the exit; `cholesky`, a key with `det U_p = -1` whose `H` fails its Cholesky
  factorization; `kabsch`, a key with `det U_p = -1` whose gap certificate fails at every factor or leaves no positive
  denominator. A table is refused with one cause, `jacobi`: its thirtieth Jacobi sweep still rotates a pair (section
  6, POSITION). Refused: section 6, a
  refused key. Printed per key: `kappa_est`, `||M||_F`, `||M^-1||_F`, the inversions, `||U_p^T U_p - I||_F`,
  `||skew(U_p^T M)||_F / ||M||_F` and `e_R`.
- **The route's bound.** Measured against a 64-bit-mantissa reference on those keys,
  `||U_p - U_exact||_F <= (4 D + kappa) u` (`u = 2^-53`), the largest ratio 0.867 with the in-place inversion (0.62
  with draft 2's augmented one); draft 1's eigen route
  erred 3.1e-4 at `kappa = 2^20` and 0.17 at `2^25`. Per key the instrument prints the a posteriori bound
  `e_R = ||U_p^T U_p - I||_F + ||M^-1||_F (||skew(U_p^T M)||_F + gamma_D sqrt(D) ||M||_F)`, `gamma_D = D u / (1 - D u)`:
  `U_p` is the exact polar factor of `M - U_p skew(U_p^T M)` up to its orthogonality defect, and Li's bound
  `||Delta R||_F <= 2 ||Delta M||_F / (sigma_n + sigma_(n-1))` with `sigma_n + sigma_(n-1) >= 2 / ||M^-1||_F` gives
  `e_R`. Every tolerance below that names a key's error uses `e_R`.
- **The chain's tolerance `tau_E`, a bound.** CHAIN reads `e_t`, the mean of three `e^m = alpha_m / beta_m`, on
  `X = C^T M` (section 6). Every step below is an inequality, every term a printed quantity, and the sheet computes
  them in one order (its section 8), so G15 compares `eps_C`, `delta_t`, the least `beta_m` and `tau_E` EXACT.
  (1) *The chain.* With `C_s` the exact chain of the exact keys and `e_s` the `e_K` of the `s`-th key composed,
  `eps_0 = e_0` and `eps_s = (1 + e_s) eps_(s-1) + e_s + gamma_D (sqrt D + e_s)(sqrt D + eps_(s-1))`, `s = 1..14`:
  `||K_s C_(s-1) - K*_s C*_(s-1)||_F <= e_s ||C_(s-1)||_2 + eps_(s-1)` and `||C_(s-1)||_2 <= 1 + eps_(s-1)`, and each
  product's rounding is at most `gamma_D ||K_s||_F ||C_(s-1)||_F`, `gamma_D D` per product to first order. `eps_C`
  is the largest over the four quarters. No term is dropped at second order. (2) *The products.* `X = C^T M` is formed
  with error at most `eta ||M||_F`, `eta = eps_C + gamma_D (sqrt D + eps_C)`, and the exact `||C^T M||_F` is
  `||M||_F`. Each inner product `<asym X, asym Y>` or `<X, Y>` and each mean of four then errs by at most
  `delta_t = ((1 + eta)^2 (1 + gamma_(D^2 + 8)) - 1) N2`, `N2 = max_q ||M_t^q||_F^2`, with
  `|<asym A, asym B>| <= ||A||_F ||B||_F`. (3) *The ratios.* With `alpha_m`, `beta_m` each within `delta_t` of their
  exact values, `|e^m - e*^m| <= delta_t (1 + |e^m|) / (beta_m - delta_t)` when `beta_m > delta_t`; draft 4's step
  `e_t <= 1` is not used, `|e^m|` is the computed value. So `tau_E = delta_t (1 + max_m |e^m|) / (min_m beta_m -
  delta_t) + 4 u max_m |e^m|` (the last term the three divisions and the mean), and `tau_E = +inf` when
  `min_m beta_m <= delta_t`. (4) *Kabsch.* A `det U_p = -1` key enters with its own `e_K`, Kabsch's term included,
  not with `e_R`. Measured on synthetic chains at `D = 192` (section 12 item 11; 11 chains, 4 quarters each, against a
  64-bit-mantissa reference): the chain's error at most 0.33 of `eps_C` and `e_t`'s error at most `2.7e-6` of
  `tau_E`; `tau_E` `8.2e-9` to `8.3e-9` on chains of `det = +1` keys at pairing 0.95, and 0.03 to 0.29 or `+inf` on
  chains holding `det = -1` keys of noise cross-covariances.
- **The route's checks (G10).** `||U_p^T U_p - I||_F <= 2^-36` (evaluating `U^T U` for an exactly orthogonal `U` errs
  by at most `gamma_D D = 2^-37.8`; the route's defect measured at most `2^-44.7`). `||skew(U_p^T M)||_F <= 2^-40
  ||M||_F` (evaluation floor `gamma_D sqrt(D) = 2^-41.6`; measured at most `2^-48.4`) and `sym(U_p^T M)` positive
  definite by Cholesky: together they make `U_p` the polar factor.
- **Combs.** `P_1 = R`, `P_(p+1) = P_p R`, `p` to 33; `tr P_p` and `tr(P_p Sigma_a)`.
- **Chains.** A chain of 15 position keys is a plain left fold of 14 products: `C = R_t`, then `C = R_(t+s) C` for
  `s = 1..14` ascending; the reversed chain folds from `R_(t+14)` down to `R_t`.
- **Eigenphases.** `S = (R + R^T) / 2` reduced to tridiagonal form by Householder reflections, its eigenvalues by the
  implicit QL method (values only), each clipped to `[-1, 1]`, `theta = acos`, sorted ascending. For orthogonal `R`,
  `S`'s eigenvalues are `cos theta_j` and `sum_j cos(p theta_j) = tr R^p` for every `p` (G10). Phase error: each
  eigenvalue lies within `e_c = e_R + D^2 u sqrt(D)` of the exact factor's `cos theta_j` (Weyl; the reduction's backward
  error `D^2 u ||S||_F`), and `|acos x - acos y| <= (pi / sqrt 2) |x - y|^(1/2)`, so each sorted phase lies within
  `eps_theta = (pi / sqrt 2) e_c^(1/2)` (sorting moves no phase further than the largest error). Between two copies of a
  key with phase errors at most `eps_theta`, `|d - d'| <= 4 eps_theta d^(1/2) + 4 eps_theta^2`.
- **Haar draws.** Gaussian entries by Box-Muller from SplitMix64 (`0x4B45594841415231`), Householder QR, then
  `Q diag(sign diag R)` (Mezzadri's fix). 4,000 draws at `D = 192`.
- **Output.** JSON lines, every number in hex beside decimal; `kb_reads.mjs` applies the words to printed quantities.

## 8. Gates, each with a planted fault it must convict

Every gate prints every row and every red row (M-FIRST-VIOLATION-ONLY) and its count of items compared
(M-VACUOUS-SUCCESS). A red gate means no rule it serves is read. G0 serves every rule. G1 serves POSITION and the six
rules that read states (ORDER, RETURN, DEPTH, SCHEDULE, CHAIN, JOINT); G2 serves TEXT and the six; G13 serves POSITION,
TEXT and the six. G4 to G10, G12, G14, G15 and G17 serve the six. G16 is a print and decides nothing. G3 serves the
printed controls S32 and V6Q32Z only: when it is red they are not printed and no answer changes. POSITION and TEXT are
read at run 0 on that run's G0, G1, G2 and G13; a gate red after run 0 leaves their answers as run 0 read them. Every
plant is a change to a copy, never to a committed file. A plant FAILS (the gate is red and the step stops) if the gate
does not convict it. Each plant names where it is nonzero in: the sector it acts on, with its count printed before the
gate that reads it first runs. A plant whose count is zero is replaced before that gate runs (M-PLANT-SECTOR,
M-CONTROL-CANNOT-FAIL, M-PLANT-OBS).

- **G0 instrument.** The files of the instrument are the list `engine/kernel/key_beat1/files.sha256`, every new and
  changed file with its sha256 (changed: `engine/kernel/build.sh`, two names added to its exclusion list), and the
  sha256 of the one Node binary that runs every script of the campaign, the blind author's included (Node v22.23.5; in
  this container at the mend `/opt/node22/bin/node`, sha256
  `561c10bc8802df97ae95a19be97def3e3abfca249b755c34b93244622d06d4d2`); every file equals its listed digest, EXACT. Plant P0: one byte appended to a copy of
  `engine/kernel/key_beat1/run.sh`; G0 fails if 0 files differ. Nonzero in: that file.
- **G1 weights.** model.safetensors: 11,231,288 bytes, sha256 as RATCHET records it, a 4,656-byte header listing 53 F32
  tensors, `head.weight` equal to `wte.weight`; the V6D core 11,030,016 bytes with its committed sha256 and the DS core
  with its committed sha256 (POSITION reads DS's drawn `wpe` from it); EXACT. Plant P1: one flipped bit in a copy of the
  V6D core; G1 fails if it does not refuse (1 digest differs). Nonzero in: that bit.
- **G2 text provenance.** The text's size and sha256 as section 5; the 4,096 starts by rule. Every program that reads
  the text reads it through `kb_io.mjs`, which logs each `[start, end)` read. G2 runs on each log after its program
  reads: run 0's TEXT read (1,048,576 bytes), `cal_score.mjs` at G6 (2,070,988 bytes), `pe_cross.mjs` and G4's windows
  at G7 and G4 (32 windows, 8,192 bytes), and `host_states.mjs` at each set (1,048,576 bytes, starts
  `s_j = 17,764,697 + 410 j`). G2 is red on a byte outside the program's staked range or a count other than the printed
  one; EXACT. Plant P2: a copy of `host_states.mjs` reads from `s_j - 1`; its log then holds byte 17,764,696, 1 byte
  below outer_val; G2 fails if it passes. Nonzero in: window 0's first byte.
- **G3 the lane.** `gategw.mjs --standalone` on the lane's pins, all eight live families of `engine/kernel/pinsgw.json`
  (`gw-logits` 16, `gw-state` 2, `gw-codes` 2, `gw-hash`, `gw-read`, `gw-leaf`, `gw-dot` 15, `gw-refuse` 34; `gw-fit`
  is pending and no pin), 61 rows, 0 red (`engine/kernel/gate_gw/STEP3_RECORD.md`, line 16); S32's and V6Q32Z's
  digests equal the committed ones; EXACT. Its `speed` line is dropped by the host before any screen or file
  (`grep -v '^speed '`) and never read: nothing is timed. Plant P3: an atom index off by one in a copy of
  `g0_goldworm.wat`; G3 fails if 0 pins differ. Nonzero in: every pin that reads that atom.
- **G4 the dense slot against its referee.** `gwd.wasm` and H-D write equal logits and states at writes 1 to 12, bit
  for bit, on V6D and DS by 4 sequences (8 pins, `engine/kernel/pinsgwd.json`) and on V6D's 32 windows
  `j = 0, 128, ..., 3968`; EXACT. Plant P4a: the `fc` sum run from index 191 down to 0; G4 fails if no logit differs;
  H-D prints the count on DS before G4 runs. Plant P4b: `fproj` read with stride 192 in place of 768: row 0 still
  starts at 0, so 191 values of each state at write 2 differ (largest index read `191 x 192 + 767 = 37,439`, within the
  tensor); G4 fails if no state value at write 2 differs; the total over states is printed. Nonzero in: every MLP
  write.
- **G5 regime.** `wasm-tools --version` prints 1.263.0, installed at step 0; G5 is red on any other version.
  `gwd.wasm`: no import, no `memory.grow`, `(memory 207 207)`, only admitted instructions; `gw.wasm` and `kernel.wasm`
  rebuild byte-identical with `build.sh`'s exclusion list changed (both rebuild byte for byte under 1.263.0 in this
  container: `kernel.wasm` 279,697 bytes, `gw.wasm` 5,518 bytes); EXACT. Plant P5: a `memory.grow` in a dead function of
  a copy (1 instruction); G5 fails if it passes. Nonzero in: the module.
- **G6 the score on CAL-1's protocol.** Positions 129,429, first 17,764,705, last 19,447,269, EXACT; V6D's score on the
  kernel within `|score - 1.007349040| <= 1e-3`, CAL-1's bar C1; R64's printed beside. `cal_score.mjs`'s read log (G2):
  no byte below 17,764,697, none at or above 19,447,282, count 2,070,988, EXACT. Plant P6a: the output table zeroed,
  every logit `+0.0`, the score 8.000 bits. Plant P6b: the clamp at 17,764,697 removed; the first window starts at
  17,764,645, the log holds 52 bytes below outer_val and 2,071,040 in all. G6 fails if either passes. Nonzero in: every
  scored row; the first window.
- **G7 RATCHET's page engine.** `e(K, PE)` is the maximum over G4's 32 windows (`j = 0, 128, ..., 3,968`), their 256
  positions and 256 logits of `|K - PE|`. It is at most a tenth of the least of three planted distances in the same
  measure `e` (M-FLOOR-UNSTAKED's factor of ten): (a) R64 with the erf GELU against R64; (b) block 5's `fc` row 0
  negated; (c) `wpe` rows 0 and 1 swapped. `e(K, R64)` printed. Plant P7: PE given copy (c); G7 fails if it passes.
  Nonzero in: every logit from position 0 on.
- **G8 Haar sampler.** 4,000 draws, `p = 1..8`: mean of `tr R^p` within `3.4205 sqrt(p / 4000)` of `eta_p`, variance
  within `3.4205 p sqrt(2 / 3999)` of `p` (16 two-sided tests). Plant P8: QR without the sign fix, mean trace near
  -7.8, `z` near -493; G8 fails if it passes. Nonzero in: every draw with a negative diagonal entry in `R`.
- **G9 Procrustes recovery.** `R0` = 96 planes turned by 24 degrees; 4,096 Gaussian `x` with `y = R0 x`: `max |R - R0|
  <= D^2 eps_64 = 8.2e-12` (the route recovered it to 8.9e-16 on paper). With noise `2^-8`, `m(R, R0)` printed. Plant
  P9: the route returns `R^T`, the transposed factor, `max |R0^T - R0| = 2 sin 24 degrees = 0.8135`; G9 fails if it
  passes. Nonzero in: every plane.
- **G10 the polar route, eigenphases and two combs.** On every key: the exit met within 10 inversions,
  `||U_p^T U_p - I||_F <= 2^-36`, `||skew(U_p^T M)||_F <= 2^-40 ||M||_F` and `sym(U_p^T M)` positive definite,
  0 refusals among the gates' synthetic keys; and `|tr R^p - sum_j cos(p theta_j)| <= p^2 D^2 eps_64 + p D ||R^T R -
  I||_F` for `p = 1..33` (`8.9e-9` plus the orthogonality term at 33; measured at most 0.0041 of the bar on 61 synthetic
  keys). Plant P10a: the update without the transpose, `X_(k+1) = (mu_k X_k + (mu_k X_k)^-1) / 2`; under the limit every
  synthetic key is refused, cause `newton`, at 9 inversions (measured; without the limit it exits at 13 to 16 inversions
  with `||skew(R^T M)||_F / ||M||_F` 0.71 to 32.5); G10 fails if no key is refused or if any key under the plant passes
  the residual test. Plant P10b: phases doubled (`cos(2 p theta)`),
  landing at `1.7e10` times the bar on G9's key at `p = 1`; G10 fails if it passes. Nonzero in: every key whose `M` is
  not symmetric positive definite (counted and printed before G10 runs); every `p`.
- **G11** is struck in this draft: write 0 enters no key (section 6). Its number is not reused.
- **G12 recovery of the spine's beat (positive controls).** G12(0): `kb_synth.mjs` parses `frame 0`, `turn` and `beat`
  from `lean/CIRISHolon/StraightLine.lean` and checks the seven conjuncts on its parsed lists, EXACT. Plant P12-0: the
  parser reads `(2,1)` for `(2,2)`; G12(0) fails if the hop conjuncts still hold. Nonzero in: frame 0's third sub-step.
  *Synthetic sets*, eighteen, each one write of 4,096 windows: `x_0` Gaussian, `x_(t+1) = R_t x_t + 2^-8 e_t`,
  `D = 192` as 64 blocks of three axes, sub-step `(a, n)` turning block `b` by `n phi_b` about axis `a`, `phi_b` drawn
  in `[pi/8, 3 pi/8)` (`0x4B45594245415431`). BEAT (Lean's beat) must read MIRROR-15 on SCHEDULE, HOLDS on CHAIN,
  BEAT-HELD. SYN-13 (the first 13 sub-steps in turn) must read PERIOD-OTHER(13), SYN-5 (frame 0 unturned)
  PERIOD-OTHER(5), both NO-BEAT. SYN-MOVED (frame 1's double hop moved to its second place) PERIOD-15. SYN-17 (the beat
  and two more sub-steps) PERIOD-OTHER(17). SYN-ONE (a Haar key per position) and SYN-DRIFT (`R_t = exp(0.01 t A) K0`)
  NO-PERIOD. SYN-BEAT-DRIFT (the beat times that drift) PERIOD-15: `P_w = 15` with `V^g_w(5) > 0`, a drift times the
  beat being no one common turn. SYN-MOVED-DRIFT and SYN-TWIST-DRIFT (SYN-MOVED's and SYN-TWIST's keys times the same
  drift) PERIOD-15 with `V_w(5) > 0` or `V^g_w(5) > 0`, after the detrend. SYN-TWIST: frame 0's keys `G_s`; frames 1 and 2
  `H_(r,s) G_s H_(r,s)^T`, a fresh Haar rotation per key (seed `0x4B45595457535431`, "KEYTWST1"); must read PERIOD-15
  with `V_w(5) = 0` and `V^g_w(5) > 0`. SYN-SIGMA: `x_t = S_(t mod 15) g_t`, `S_s = U_s Lambda^(1/2)`, `U_s` Haar (seed
  `0x4B45595349474D31`, "KEYSIGM1"), `lambda_k` proportional to `1/k`, `g_(t+1) = 0.7 g_t + 0.51^(1/2) e_t`; must read
  PERIOD-15. **SYN-OFFSET** (frame 0's first four sub-steps with their angles scaled by 1.25, every other sub-step
  Lean's: eight of the fifteen residues carry a lag-5 spectral difference) and **SYN-FRAME-ODD** (all five of frame 0's
  sub-steps scaled by 1.25, frames 1 and 2 Lean's: ten of fifteen) must read PERIOD-15, with `V_w(5) > 0` or the level
  condition false; SYN-MOVED is the four-of-fifteen case and reads `V_w(5) = 64`. Measured at `D = 48`, 256 windows a
  quarter, five seeds: `V_w(5)` detrended 110 to 113 (section 12 item 10), and `L_w / (z_L Lse_w)` above `5e6`
  on ten seeds against at most 0.27 on BEAT and 0.31 on SYN-TWIST (section 12 item 11), so both read PERIOD-15 by
  either clause. **SYN-OFFSET-DRIFT** (SYN-OFFSET's keys times the drift `exp(0.01 t A)` of SYN-DRIFT) must read
  PERIOD-15: the drift sets its level under the bar (`L_w / (z_L Lse_w)` -0.14 to 0.61) and its count carries it
  (`V_w(5)` 16 to 22, `D` 48 and 192). **SYN-ISO-TWIST** (BEAT's keys each times one fixed `exp(Z)`, `Z` skew with
  `||Z||_F = 0.01`, drawn from the Gaussian stream of seed `0x4B455949534F5431`, "KEYISOT1": an isometry twist that
  keeps every pairwise distance and every lag-5 count) must read PERIOD-15 by the level condition: `L_w / (z_L Lse_w)`
  8.0 to 26.6 at `D = 48` (10 seeds) and 9.36 at `D = 192`, both counts 0. **BEAT-T5** (BEAT with every state noise
  and initial-state entry a Student-t of 5 degrees of freedom, `g_0 / ((g_1^2 + ... + g_5^2) / 5)^(1/2)` times
  `(3/5)^(1/2)` for unit variance, `g` from the stream of `e_t`) must read MIRROR-15, HOLDS and BEAT-HELD: the heavy
  tail is the counts' and the level's case of section 6. NL-BEAT: `x_(t+1) = tanh(1.2 R_t x_t) / 1.2 + 0.1 e_t`, `R_t` Lean's beat; must read HOLDS in order and
  BREAKS with the composition reversed. PERM on every set must read `P_w != 15`. G12 and G13 read their synthetic sets
  and the carriers of record with each rule's per-key and per-write words only: no CONFOUNDED step, no ARCHITECTURE
  step, no floor (`P_w` of 0 or 1 reads NO-PERIOD) and no line; G12(arch) below runs the lines on pairs of those
  words. A synthetic set's JOINT word is BEAT-HELD when SCHEDULE
  reads MIRROR-15 and CHAIN holds there, BEAT-SPLIT when SCHEDULE reads MIRROR-15 and CHAIN breaks there, NO-BEAT
  otherwise.
  *CHAIN's cases* (`D = 192` as 64 blocks, 4,096 windows, `R_t` Lean's beat): `x_(t+1) = c R_t x_t + (1 - c^2)^(1/2)
  e_t` at `c = 1`, 0.98 and 0.9 must read HOLDS in order and BREAKS reversed (P12-chain), at `c = 0.8` VOID both ways;
  ANISO (32 blocks at `c = 0.99`, 32 at 0.85) HOLDS in order and BREAKS reversed; NL-BEAT at noise 0.3 VOID both ways.
  *P12-perm*: a copy of the reader that adds `b = 1` to every `delta_t(p)` where `t mod 15 != (t + p) mod 15`; PERM on
  BEAT's keys must then read `P_w = 15`; G12 fails if it does not. Nonzero in: every `(t, p)` across a residue class.
  *PERM's false-read rate*: 100 permutations each of BEAT's and SYN-TWIST's keys, drawn in turn from one SplitMix64
  state seeded `0x4B45595045524D31`, each starting from the identity list, each read through SCHEDULE; the count of
  the 200 reading `P_w = 15` and the largest share at 15 are printed, and G12 is red when more than 2 read 15. On paper
  0 of 400 read 15 (`D = 48`, two seeds, largest share at 15 0.490), a rate under 0.0075 (one-sided 95 %); at a rate
  of 0.0075 the bar of 2 holds with probability 0.81, and a PERM reading 15 at a rate of 0.05 passes it with
  probability 0.0023. PERM's one read at a write of V6D or DS turns a true fifteen into UNRESOLVED at that rate.
  *G12(arch), the architecture step.* The lines of SCHEDULE and JOINT, their ARCHITECTURE steps included, are run on
  pairs of G12's own per-write words, the first set in V6D's place and the second in DS's, at one write: (BEAT, BEAT)
  must read ARCHITECTURE-15 on both lines (shared); (BEAT, SYN-MOVED) ARCHITECTURE-15 (shared: DS's `P_w = 15`,
  whatever its word); (BEAT, SYN-13) MIRROR-15 and BEAT-HELD with the write named unshared; (BEAT, SYN-ONE with one
  key marked refused, cause `pivot`) UNRESOLVED on both with the write named unpaired. Plant P12-arch: a copy of the
  step that calls a write shared only when DS's word is MIRROR-15; on (BEAT, SYN-MOVED) it reads MIRROR-15 unshared,
  and G12 fails if it passes. Nonzero in: the pair whose DS word is PERIOD-15.
  *P12-level*: a copy of the reader that adds `b = 10 s^e_w` to `eps_t(5)` at the eight residues `t mod 15 < 8`, a
  uniform lag-5 difference on a majority of the residues; the running median removes it, so `V_w(5)` reads 0 and only
  the level condition is left to convict it. BEAT's keys under the plant must read PERIOD-15, not MIRROR-15; G12 fails
  if they read MIRROR-15. On BEAT's keys under the plant (`D = 48`, five seeds) both counts read 0 and
  `L_w / (z_L Lse_w)` reads 12.0 to 19.4 (section 12 item 11). Nonzero in: every position whose residue is below 8.
  *The schedule carriers of record, on every read write of V6D and DS.* One family, shaped. `r_w` is the write's
  state rms: the root mean square of the states centred per position over the 4,096 windows, positions 1 to 255. The
  **shaped** carrier is `x'_(w,t) = x_(w,t) + a E_w v_t`: per coordinate
  `c` the spread `sigma_c` of the centred states over the same positions; the coordinates ranked by `sigma_c`, largest
  first (the lower index on a tie); block `b` of the carrier's 64 blocks of three axes laid on the coordinates ranked
  `3 b` to `3 b + 2` and scaled by their root mean square spread `s_b`; `E_w` that placement (the sheet, section 4.4).
  The shaped carrier's power equals that of `a r_w v_t`, and it follows the state's spread block by block, so on a
  state with quiet directions it puts its power where the state has its own. `r_w`, the 192 values `sigma_c` and each
  write's largest share of the variance on one coordinate are printed after the states are written and before any
  rule is read. `v_0` is Gaussian per window, one draw shared by every carrier (seed `0x4B45594341525231`, "KEYCARR1");
  `v_(t+1) = G_t v_t`, `G_t` the carrier schedule's sub-step key (Lean's frames and turn, 64 blocks of three axes,
  angles `n phi_b`, `phi_b` in `[pi/8, 3 pi/8)`, seed `0x4B45594245415431`), so `v_t = B_t v_0`,
  `B_t = G_(t-1) ... G_0`. With `Bs_t = E_w B_t` the carrier's centred
  cross-covariance is, exactly, `M'_t(a) = M_t + a (Y_(t+1) Bs_t^T + Bs_(t+1) Y_t^T) + a^2 Bs_(t+1) S_0 Bs_t^T`, with
  `Y_t = sum_j x^c_(t,j) v^c_(0,j)^T` (one accumulation per position and quarter per write, shared by every carrier and
  rung) and `S_0` the centred scatter of `v_0` in the quarter (centring commutes with `B_t`). The two `a`-free terms are
  formed once per key and carrier; each rung costs one polar factor and its phases. At large `a` the key `polar(E_w B_(t+1) S_0 B_t^T E_w^T)` is `Pi G_t Pi^T` when
  `S_0` is a multiple of `I`, `Pi` the placement, since each block's scale commutes with its `3 x 3` turn: the same
  schedule on other coordinates, every word in place (`m` and `d` are invariant under `Pi`). The family
  holds four carriers: BEAT (its word MIRROR-15), and three that hold the read's other words at the same rung,
  SYN-MOVED (PERIOD-15), SYN-13 (PERIOD-OTHER(13)) and SYN-TWIST (PERIOD-15). Ladder `a` in {16, 1, 1/4}, read from
  the top: the read stops at the first rung where one carrier misses its word. (Draft 4's ladder was {16, 1} with an
  isotropic family of two carriers printed beside it; draft 5 drops that family and reads the rung 1/4 with its keys,
  the same count, section 10.) **The gate:** at `a = 16` every read write of V6D and DS reads the four words, else G12
  is red. **The floor:** `a'_w` is the least rung at which all four carriers read their words there and at every larger
  rung. On a write G12 passes, the rung 16 reads, so `a'_w` is 1/4, 1 or 16; the value 64, no rung, is reached only by
  the plant P12-floor, whose carriers are zero.
  Carriers are read with PERM
  and without the CONFOUNDED and ARCHITECTURE steps. Plant P12-floor: the carrier zeroed, `a = 0` at every rung, so no
  carrier reads its word at any rung and the floor is 64 by construction. **One pass condition: the plant's floor
  reads 64**, and G12 is red on any other value. (Draft 3's plant, `E_w` replaced by `E_w / 64`, is not taken: it
  lands at the read at `1/4`, where the five stand-ins miss at least one of the four words but V6D's states are no
  stand-in, so on a correct instrument it could read a floor of 1 and turn G12 red after the states are written.)
  Nonzero in: every carrier key of the
  copy.
  *The return carriers* on copies of V6D's writes 6 and 12: `x' = x + a r_w B_(t mod 15) x0_j`, `B_s` the beat's first
  `s` sub-steps, `x0_j` Gaussian per window; the gate at `a = 1,024`, where RETURN's least member of `K` must be 15;
  beside it the same carrier at `a = 32` and `a = 1` on the same writes, printed, deciding nothing (the results state
  the smallest printed amplitude at which RETURN reads 15). Each case fails if its read differs. Nonzero in: every
  position key of each schedule; every position carried.
- **G13 the period reads on synthetic inputs.** States made as G12's: 4,096 windows of 256 positions, `x_0` Gaussian,
  `x_(t+1) = R x_t + 2^-8 e_t`, `D = 192`, seed `0x4B42473133535441`; each key `R` is 96 planes, its basis turned by one
  Haar rotation (G8's sampler). ORDER and RETURN read the pooled lag-1 key and the lag keys with their 17 fits, as on a
  write. ORDER must read `p* = 15` and RETURN least member 15 on: 24 degrees; 24.5 degrees; harmonics `2 pi k / 15` with
  plane `i` at `k = 1 + (i mod 7)`; 48 planes at 120 degrees and 48 at 72 (`p* = 15` for 41 to 83 planes at 72); 89
  planes at 24 degrees with 7 at 0.05 rad; 92 at 24 degrees with 4 at 0.05 rad. `p* = 5` (least member 5) on 72
  degrees and on 91 planes at 72 degrees with 5 at 50; 3 on 120 degrees; 16 on 23 degrees; 13 on harmonics
  `2 pi k / 13` with plane `i` at `k = 1 + (i mod 6)`; 30 on 12 degrees; 0 (NO-PERIOD, NO-RETURN) on a Haar key, on
  0.05 rad, on 88 planes at 24 degrees with 8 at 0.05 rad and on 86 with 10. DEPTH on 11 synthetic depth keys, 16 group
  fits each (`polar(R_w + sigma g / D^(1/2))`, `D = 192`, the same seed, `sigma` 0.5 and 2): two keys alternating must
  read DEPTH-2; a Haar key per write DEPTH-NOT-2(0); a 3-cycle DEPTH-NOT-2(3); one key throughout DEPTH-NOT-2(1).
  POSITION, on `256 x 192` tables with the rule's taper and its principal-component null, three kinds of table:
  **independent** (192 columns, each 256 rows cut at a drawn offset from a circular Gaussian process of 2,048 rows with
  power `1/k` at frequency index `k`, so not circular in 256), **3 shared curves** and **8 shared curves** (that many
  such curves times Gaussian loadings, plus independent noise of 0.05), which is the structure a trained table has.
  A curve is one such `1/f` column scaled to unit rms; a table of `n` shared curves is `n` curves times loadings
  drawn `N(0, 1)` per curve and column, plus independent Gaussian noise of 0.05, the whole scaled to unit rms. A cosine
  of amplitude `a` on a table is `a cos(2 pi t / 15) u` added to it, `u` Gaussian over the 192 columns with unit mean
  square, the sum not scaled again.
  *The line tables:* rows `cos(2 pi t / 15) u + 0.1 g_t` and a cosine of amplitude 0.3 on a `1/f` table of unit rms
  must each read WPE-PERIOD(15), the list (15) alone; twelve tables, each a cosine of amplitude 0.5 on its own 3-curve
  table, must read (15) alone on at least 8 of the 12; Gaussian rows WPE-NO-PERIOD. Measured on this construction
  (16 tables a kind, the rule's null at 3,100 surrogates, section 12 item 11): amplitude 0.5 on 3-curve tables lists
  (15) alone on 16 of 16, 0.5 on 8-curve tables 16 of 16, 0.3 on `1/f` tables 16 of 16, and 0.3 on 3-curve tables 4
  of 16, which is why the 3-curve line is read at 0.5. 16 of 16 puts the rate at 0.83 or more (one-sided 95 %), where
  "at least 8 of 12" holds with probability 0.961; a rule listing at a rate of 0.3 passes it with probability
  0.0095. *The null count:* 150 null tables, 50 of each kind, with no line, and **at most 6 of the 150 list a period**. The count is set against a false-listing rate: a rule listing on one table in ten passes "at most 6
  of 150" with probability 0.0056, and a rule at the exchangeable rate 0.0097 passes it with probability 0.9993
  (binomial, both figures derived). Draft 3's "at least 18 of 20" passed a rule ten times too lax with probability
  0.677 and is not kept. Measured on the rule as written (3,100 surrogates, the score-series null): 0 of 150 listed
  (section 12 item 10). TEXT on synthetic bytes at the run's layout (4,096 windows of 256 bytes, starts 410 apart): a 7-byte word
  repeated with 10 % of bytes redrawn must read TEXT-PERIOD(7, 14, 21, 28); drawn bytes TEXT-NO-PERIOD. Plant P13: the
  DFT's frequency taken as `1 / (p + 1)`; G13 fails if the cosine table still reads 15. Nonzero in: every `p`. Plant
  P13b: the taper removed; G13 fails if the cosine table's list is still (15) alone. Nonzero in: every whole period off
  15. Plant P13c: draft 2's null, 3,100 row permutations, on 20 independent `1/f` tables; G13 fails if fewer than 7 of
  the 20 list a period (they listed on 20 of 20). Nonzero in: every table. Plant P13d: draft 3's per-column null, on
  five 3-curve tables; G13 fails if fewer than 3 of the 5 list a period (the per-column null listed on 20 of 20
  3-curve tables and 18 of 20 8-curve tables, section 12 item 10). Nonzero in: every table. Every synthetic state set of G13, and each of G12's CHAIN cases, is written,
  read and deleted before the next is written.
- **G14 state files.** Each of 12 files per set is 805,306,368 bytes; its sha256 and 4,096 per-window digests at
  reading equal those at writing; no non-finite value; EXACT. Plants P14a, one flipped bit (1 window differs), and
  P14b, windows 1 and 2 swapped (2 differ); G14 fails if either passes. Nonzero in: that bit; those two windows.
- **G15 the second instrument.** On V6D's keys at writes 1, 6 and 12, their twin keys at the printed positions, PERM's
  read, and G12's eighteen sets, the blind author's quantities equal the instrument's bit for bit: keys, `det`,
  `kappa_est`, `e_R`, refusals and their causes, traces and weighted traces, sorted eigenphases, `m`, `d`, `e_t`,
  `e_K`, `kabsch_factor`, `s_v`, `eps_C`, `delta_t`, the least `beta_m` and `tau_E`, the level `L_w` with
  `Lse_w`, `s_b`, `c_b`, `E^r_w` and `E_w`, the comparator's kurtosis, Jacobi's sweep counts,
  units, counts and shares, every printed number; EXACT. Bars, lags and shifts (`Zu = z_S`, `Zd = 2 z_S`, `F = 2`, the
  shifts 5 and 10 and the comparator 15, the chain length 15, `tlo`, `tstep`, `tend`) are command-line parameters of
  the sheet's scripts, given by the operator from this stake; the instrument applies every answer word of section 6 to
  the blind author's numbers, and those words equal its own, EXACT. The sheet prescribes every sum's order, the full
  fit from the group sums, the polar route and Kabsch's sign (section 7) step for step, the chain's left fold, the
  eigenphase route, and the functions Math.sqrt, Math.acos, Math.cos, Math.sin and Math.log of the Node binary
  whose sha256 G0 records; the operator runs the blind author's scripts on that binary, so two correct instruments
  differ in no bit, and G15 is red when the binary that ran them is another. For a sheet that leaves the
  route open the derived tolerances are: keys within `e_R + e_R'`, traces within `p sqrt(D) (e_R + e_R') +
  2 p^2 D^2 eps_64`, `m` within `(e_A + e_A' + e_B + e_B') / sqrt(D)`, `d` within `4 eps_theta d^(1/2) +
  4 eps_theta^2`; this stake's sheet does not leave it open. Plant P15: `m` with `tr(A B)` for `tr(A^T B)`; G15 fails if
  it passes. Nonzero in: every non-symmetric pair (count printed).
- **G16 the noise print** (decides nothing; no plant). Per write of V6D and DS, the twin keys' and the real keys'
  median cross-quarter `m` at the printed positions and their ratio (section 5).
- **G17 one change of basis.** A copy of V6D's states at writes 1, 6 and 12 is conjugated by one fixed Haar rotation
  `Q` (G8's sampler, seed `0x4B42473137524F54`) and kept in f64: `x' = Q x`, each sum in the order of section 7. Every
  key, twin key and quantity is computed on the copy as on the original. Keys covariant: `||R' - Q R Q^T||_F <= t_R`.
  Invariant within their tolerances: `det` (EXACT), `kappa_est` (relative `t_M ||M^-1||_F`), `tr R^p` within
  `p sqrt(D) t_R + 2 p^2 D^2 eps_64`, `def_w(p)` within `D (p t_R + 2 t_S / tr Sigma_a)`, `m` within
  `(t_A + t_B) / sqrt(D)`, `d` within `4 eps d^(1/2) + 4 eps^2` with `eps = (pi / sqrt 2) (t_R + 2 D^2 u sqrt(D))^(1/2)`.
  Answer words EXACT; a word whose deciding quantity lies within its tolerance of its bar in either copy is printed
  beside both quantities and compared by its quantity only, and the count of such words is printed. The tolerances,
  per key, from printed quantities: `t_M = (2 gamma_(n_M + 2) + 2 sqrt(D) gamma_D) S_M`, `S_M` the sum over the fit's
  pairs of `(||y|| + ||mu_b||)(||x|| + ||mu_a||)`, `n_M` the longest chain of additions in the fit's sums,
  `gamma_k = k u / (1 - k u)`; `t_R = e_R + e_R' + ||M^-1||_F t_M + 2 sqrt(D) gamma_D` (the last term forms
  `Q R Q^T`); `t_S` is `t_M` for `Sigma_a`. Plant P17: before each key, every coordinate of the states divided by its
  rms over the fit (a per-axis scaling, not covariant); G17 fails if it passes. Nonzero in: every key whose
  coordinates' rms differ by more than its `t_R` (count printed before G17 runs).

## 9. The second instrument, by a blind author

`PROCESS.md` rules 2 and 3. A separate session started outside the repository, given
`conformance/omega/KEY_BEAT1_SHEET.md` alone, logging every file it opened and the sha256 of the `node` binary it ran.
The sheet is written with this mend by a writer apart from this stake's author; the freeze commit records its sha256 on
the `frozen at:` line, and G15's sheet is that file, unchanged. **The sheet's box:** inputs, state files
(`[N][256][192]` f32, one write of one set a file, named by labels the operator gives), schedule files `A.sched` to
`H.sched` (per step either 64 blocks of `3 x 3` f64 or one full `192 x 192` f64 matrix; the instrument holds the map from
letter to schedule), table and window files, hex seeds and hex reals; quantities, centring, the quarter, group and full
fits (the full fit from the 16 group sums), the cross-covariance, its polar factor by the route of section 7 step for
step, Kabsch's sign by 100 steps of inverse iteration, the four refusal causes, `det`, the scale, `tr R^p` and
`tr(R^p Sigma) / tr(Sigma)` for `p = 1..33`, sorted eigenphases by the route of section 7, `m` and `d`, the per-quarter
bracket of `delta_t(p)`, median-absolute units, shares, spectral and shape counts against a comparator shift after a
running median, the shaped additive carriers by their exact cross terms, the chain's left fold and the antisymmetric share of a product of two
cross-quarter matrices, Student t over group pairs, the twin's in-fit window maps, the permutation of positions by a
seeded shuffle, Haar draws and moments, the power of a tapered table at whole periods against smoothed-spectrum
surrogates or row permutations, byte agreement at lags by group; every sum's order; outputs, JSON lines in hex and decimal. Bars, lags, shifts and position ranges are
command-line parameters (`Zu`, `Zd`, `F`, `--vshifts`, `--gshift`, `--cmp`, `--Kg`, `--dwin`, `--len`, `--tlo`,
`--tstep`, `--tend`, `--nsurr`, `--swin`), given by the
operator from this stake. The sheet gives no value of v6, names no model, says no period or lag matters, states no bar,
no answer word and not the rule under test. Its gate is G15. It shares with the instrument only the sheet, the state
files, the schedule files and the Node binary (M-LEGS-SHARE-A-FOOT).

## 10. Runs, order and cost

**Order.** 0. The freeze; then step 0, before the instrument commit: `cargo install --locked wasm-tools --version
1.263.0 --root <run scratch>`, `wasm-tools --version` printed; `engine/kernel/build.sh`'s exclusion list gains
`00_memory_gwd.wat` and `g1_goldworm_dense.wat`; the instrument commit (with the dense spec); the four core digests
alone. 1. Run 0: fetch the text (section 5); G0, G1, G2 on run 0's read, G13; `n_t^q` and `t_0` counted and printed
with every count and bar that depends on them; POSITION on the four tables, with each table's count of components
holding 90 % of its variance and the line floor on the copies of V6D's and DS's tables, and TEXT (no forward pass). 2. G3, G5, G4,
G6, G7, G8, G9, G10, G12 on its synthetic sets, G15's synthetic files and the blind comparison, the files deleted. 3. One
set at a time in the order V6D, DS, S32, V6Q32Z: the set's states with G14 at writing and reading, G2 on
`host_states.mjs`'s log, `r_w` printed per write, G12's carriers of record and its return carriers (V6D), G16, G17
(V6D), every read; the set's files deleted before the next set's. 4. `conformance/omega/KEY_BEAT1_RESULTS.md`, every
answer with its evidence path, then an independent read on a different model before any headline.

**Work, counted** strictly: a multiply, a divide, a square root and an addition that is not part of a multiply-add
each count one; forward passes apart (M-CHEAPER-THAN-ITS-PRICE). The
count is read off the routes of the sheet (`conformance/omega/KEY_BEAT1_SHEET.md`, sections 4 to 11), which are the
instrument's routes; neither audit tool recounts it, so every part prints its own counts of keys, pairs, polar factors
and inversions beside this section's, and a count that differs stops the run before its read. `D = 192`,
`D^2 = 36,864`, `D^3 = 7,077,888`.

- **One polar factor at its limit of 10 inversions**, `P = 97,738,294`, Kabsch's steps and certificate included,
  stated once, term by term from the sheet's section 5: an inversion `D^3 + D = 7,078,080`; each of the 9 Newton
  steps an inversion and `7 D^2` (the update 4 an entry: two products, the sum, the half; the change 2; the norm 1),
  `7,336,128`; the first step's two norms and two power estimates of 30 steps, `2 D^2 + 60 (2 D^2 + 2 D) =
  4,520,448`; the final step's inversion and `2 D^2`, `7,151,808`; the checks, `12,091,464`: `T1` by its symmetric
  half `D^2 (D + 1) / 2`, the orthogonality sum `2 D^2`, `T2` `D^3`, the skew sum `3 D^2` (difference, half, square),
  `H` `2 D^2`, Cholesky `(D^3 - D) / 6 + D (D - 1) / 2 + D`, `e_R` 8; Kabsch's 100 steps of inverse iteration,
  `100 (D (D - 1) + 4 D + 1)`, with `u = R v` and the update, `4 D^2`, `3,891,556`; the gap certificate at all three
  factors, `4,057,866` (`w`, `lambda`, `r`, the norms, `||H||_F`, `D^2 + 6 D + 2 + D^2`; per factor `B` `3 D^2 + 2 D`,
  Cholesky, `||L_B||_F^2` `D (D + 1) / 2`; 40 scalar operations). Kabsch and its certificate are counted on every key,
  whatever its `det`. `9 x 7,336,128 + 4,520,448 + 7,151,808 + 12,091,464 + 3,891,556 + 4,057,866 = 97,738,294`.
- **The eigenphases**, `PHI = 7,400,772`: the Householder reduction counted from its steps under the same convention,
  `5,990,890` (draft 4's `5,972,175` missed 18,715 of them), and the QL passes budgeted at twice the most measured,
  `2 x 704,941`, on twelve synthetic keys (Haar, beat, twist and near-identity keys at `D = 192`; draft 4's budget took
  the most on a Haar key at 457,446 and was short). So `P + PHI = 105,139,066` a key. A comb by powers to 33,
  `32 D^3 + 66 D^2 = 228,925,440`; a chain, `14 D^3`. **The fit terms**: a quarter key's sum, `1,024 D^2 = 3.775e7`
  multiply-adds at one position, and its means; a pooled key's group sums, `4,096 D^2` a position; the full fit from
  the 16 group sums, `32 D^2`; `Sigma_a` by its symmetric half, `D (D + 1) / 2` a pair; CHAIN's tolerance, `4 D^2` and
  100 scalars a position. Block carriers' cross terms skip the exact zeros of their schedules (the sheet, section 1),
  `12 D^2` a key and carrier; SYN-TWIST's dense steps `4 D^3`. One POSITION table at 3,100 surrogates: one-sided
  Jacobi at its limit of 30 sweeps, a sweep `(D (D - 1) / 2)(3 x 256 + 4 x 256 + 12) = 33,078,144` (11 sweeps
  measured on synthetic tables; draft 4 counted one), the spectra, and a surrogate `1.573e7` (the synthesis
  `127 x 192 x 256 x 2 + 127 x 192 x 2` and the power at 32 whole periods `32 x 192 x 256 x 2 + 256 x 192`), so
  `4.976e10` a table.

| part | what it reads | polar factors | multiply-adds |
|---|---|---|---|
| V6D | SCHEDULE's 12,192 position keys and PERM; CHAIN's 11,520 lag-15 keys and chains; RETURN's 6,732 lag keys at stride 8; ORDER's 391 combs and DEPTH's 187 depth keys; the floor, 4 shaped carriers x 3 rungs (146,304 keys); 1,536 twin keys; CHAIN's carrier gate (11,520) | 189,991 | 2.8817e13 |
| DS | the same | 189,991 | 2.8817e13 |
| S32 | writes 1, 6 and 12: 3,048 position keys and PERM, 2,880 lag-15 keys and chains, 1,683 lag keys, 238 combs, 187 depth keys; no floor, no twin | 7,798 | 2.0041e12 |
| V6Q32Z | the same | 7,798 | 2.0041e12 |
| G12 | eighteen synthetic sets (18 x 1,016 position keys; CHAIN on BEAT and NL-BEAT in order and reversed, 2 x 960), six CHAIN cases (6 x 1,976), P12-floor (12,192), the two return carriers (2 x 1,683), PERM's 200 permuted reads, G12(arch) | 47,622 | 1.0530e13 |
| G13 | 16 stationary cases (16 x 561), 8 DEPTH cases (8 x 187), POSITION's 150 null tables and 14 line tables with 3,100 surrogates each, plants P13b, P13c and P13d | 10,472 | 1.3150e13 |
| G15 | the blind author's scripts on V6D's writes 1, 6 and 12 (position 3,048, twin 384, lag 1,683, between 34, compose 2,880) and on G12's eighteen sets (18,288) with the compose reads of BEAT and NL-BEAT (1,920) | 28,237 | 5.1522e12 |
| G17 | the three writes 1, 6 and 12 turned, and the instrument at G15's V6D scope on the turned copy | 8,029 | 2.0498e12 |
| run 0, G8, G9, G10 | POSITION on the four tables and the six line-floor copies, 3,100 surrogates each; 8,000 Haar draws; three recoveries; 100 keys of checks and plants | 103 | 1.0226e12 |

**Total, the sum of the table's cells at full precision, 9.3546e13, under the cap 1.0e14 by 6.45 %** (the cells as
printed, to five figures, add to 9.3547e13), with every one of the 490,041 polar factors at its limit of 10 inversions
and every table at its limit of 30 sweeps: the polar factors and their phases `490,041 x 105,139,066 = 5.1522e13`, the
rest `4.2024e13`. The total stays under the cap for `P <= 110,909,198` a key, which is the guard: 13.5 % above the
limit's `P`, 1.80 further inversions on every key; the limit of 10 holds it, and the keys measured at `D = 192` took
2 to 9 at every condition number at or below the refusal bar (section 7). At 11 inversions on every key the total is
`9.7141e13`, still under the cap. Draft 4's 8.8509e13 left out the terms draft 5 counts: the update's fourth operation
an entry, the skew's and `H`'s halves, the Householder steps it missed, the QL budget on the keys it did not try,
Jacobi's sweeps past the first, and Kabsch's certificate; draft 5 adds three G12 sets, PERM's 200 reads and nine line
tables. Nothing of the program was cut to hold it under the cap. The choices that hold it there, each a rule of this stake: (1) the full fit of every pooled key is made from its
sixteen group fits (section 7), never a second pass over the pairs; (2) RETURN's, ORDER's and DEPTH's pooled keys take
positions at stride 8, `t = 1, 9, ..., 249` with `t <= 255 - k` (32 positions, 4,096 pairs each), SCHEDULE's and
CHAIN's position keys every position from `t_0`; lag keys at `k >= 2` take one power, ORDER's lag-1 and depth keys 33;
(3) twins only where this stake prints them: SCHEDULE's position keys at the 32 positions `t = 1 + 8 i` at or above
`t_0` (V6D and DS only); no twin for RETURN, ORDER, DEPTH or G12; (4) the floors' cross terms are formed from `Y_t`,
accumulated once a position, quarter and write for every carrier (one `v_0` seed); (5) the ladder is {16, 1, 1/4} of
the shaped family's four carriers, and no isotropic family; (6) S32 and V6Q32Z take the reduced
program at writes 1, 6 and 12: SCHEDULE and PERM, CHAIN, RETURN, ORDER on those writes' lag-1 keys and the 11 depth
keys, DEPTH, no floor and no twin; (7) G12's CHAIN cases are six (`c` = 1, 0.98, 0.9, 0.8, ANISO, NL-BEAT at 0.3), and
CHAIN reads only BEAT and NL-BEAT among the eighteen sets; (8) G13's POSITION count is 150 null tables, the number its
false-listing bar needs (section 8), and no more. Forward passes: 2,999,424 multiply-adds a byte on the dense
step, 1,672,320 on the traced one; V6D's and DS's states `2 x 1,048,576 x 2,999,424 = 6.29e12`; S32's and V6Q32Z's
`2 x 1,048,576 x 1,672,320 = 3.51e12` (one pass gives every write); G6 on the kernel and on R64
`2 x 2,070,988 x 2,999,424 = 1.242e13`; G6's plants P6a and P6b `1.242e13`; G4 with its plants `6.66e10`; G7
`1.47e11`; G3 `6.7e9`: 3.49e13 over the campaign.

**Memory.** A worker reads a state file window by window in window order and holds no file whole; a depth key reads its
two writes' files side by side, two windows at a time. A matrix is 294,912 bytes. A worker holds 8,244 matrices,
2.43 GB, at one write: SCHEDULE's 1,016 sums and 1,016 keys, the floor's 1,020 `Y_t`, **one carrier's two `a`-free
terms at a time, 2 x 1,016**, one rung's 1,016 keys, CHAIN's 960 sums, RETURN's 528 group sums and 528 `Sigma_a`, 128
twin sums. Four workers 9.73 GB, under 12 GB of the machine's 15 GB. The carriers are read one at a time, their terms
formed, used at the three rungs and dropped before the next carrier's (holding all four carriers' terms at once would
need 4.23 GB a worker and is not done); SYN-TWIST's dense `B_t`, 255 matrices, is 75 MB on top of its carrier's turn. A
worker that allocates more stops.

**Disk.** Free at the mend: 54,885,752,832 bytes (`df -B1`, its last reading). Every holding is counted at its largest, and the run
keeps 30 GB free with at least 5e9 bytes to spare at its peak. One set's states at a time: writes 1 to 12,
9,663,676,416 bytes; write 0 is not written. G15's synthetic state files are G12's eighteen sets, each one write of
4,096 windows, `[4,096][256][192]` f32, 805,306,368 bytes, handed to the blind author under labels that name no
schedule **one set at a time**: written at step 2, read by both instruments, compared, and deleted before the next is
written; G12's six CHAIN cases and G13's 24 synthetic state sets likewise. The floor's carriers are formed from sums and
need no copy on disk. Counted beside them: (a) G14's plant copy, one write, 805,306,368 bytes; (b) G17's turned copy in
f64, at most two writes at a time (a depth key reads two), `2 x 1,610,612,736 = 3,221,225,472` bytes, each write
deleted after its keys are read; (c) the key files the blind author's scripts write with `--keys` for the comparison,
one write at a time for G15 and for G17, at most 2,676 keys a write of 294,912 bytes, `2 x 789,184,512 =
1,578,369,024` bytes, deleted after the comparison; for one synthetic set at step 2, 1,976 keys, 582,746,112 bytes;
(d) the outputs, JSON lines of a decimal and a hex per number (the sheet, section 12), about 8 KB a key line with its
192 phases, so the campaign's 490,041 key lines and their stats lines are at most 4.1e9 bytes, kept to the end; (e)
the build directories, `cargo install wasm-tools` in the run's scratch with the referee's target directory, about
3.0e9 bytes, deleted after G4, G6 and G7, before step 3. Step 2's peak is one synthetic set with its key files, the
outputs and the build directories, 8.5e9 bytes. Step 3's peak is a set's states, (a), (b), (c) and (d),
19,368,577,280 bytes: 35,517,175,552 stay free, 5.52e9 above the floor of 30e9 bytes. Draft 4 held G12's fifteen sets at once
and left G17's copy and the key files out; at its count of the holdings the peak was 24.0e9 and 1.4e9 above the
floor. A disk probe runs before every part that writes; a part that would take free disk
below 30 GB stops first (M-PROBE-THE-RESOURCE). No time is taken or recorded; GW-INFER-1's sealed times stay sealed.

## 11. Kills, and what counts as a surprise

- **K1.** G4 red after one amendment: the dense slot is not built; ORDER, RETURN, DEPTH, SCHEDULE, CHAIN and JOINT
  read GATE-RED. POSITION and TEXT stand as run 0 read them.
- **K2.** G6 or G7 red: the kernel's dense v6 is not the model; the six rules that read states read GATE-RED.
- **K3.** G12, G13 or G17 red: the analysis does not read the spine's beat on states built from it, or its answer turns
  with the basis; the six rules that read states read GATE-RED (G13 red at run 0 also turns POSITION and TEXT
  GATE-RED). G12's carrier gate is read on every read write of V6D **and of DS**, so a gate failure on DS's states —
  drawn weights, its own conditioning — turns the six rules GATE-RED for V6D as well. **That is chosen**: the carrier
  gate is the floor of the whole read, and a set of states on which the four shaped words are not recovered at `a = 16`
  leaves the instrument unfloored on both. The results name the set and the write that failed.
- **K4.** Free disk below 30 GB with states unwritten: the run stops and resumes by part, never with fewer windows.
- **K5.** The gates green, SCHEDULE NO-PERIOD with each read write's floor `a'_w` named (by its line no write reads
  BLIND or UNRESOLVED, so every `a'_w` is 1/4 or 1), ORDER NO-PERIOD, RETURN NO-RETURN and JOINT NO-BEAT: the
  fifteen-step key is killed for GoldWorm v6 on this protocol, at writes 1 to 12, positions `t_0` to 254, **for an
  additive component of Lean's beat in the BEAT carrier's form and no wider**: Lean's frames and turn on 64 blocks of
  three axes, per-block angles drawn in `[pi/8, 3 pi/8)` from the seed `0x4B45594245415431`, `v_0` Gaussian from
  `0x4B45594341525231`, shaped as the state, with rms `a'_w s_b` on each block or more. SYN-MOVED, SYN-13 and SYN-TWIST
  are not beats the kill covers: they are the carriers that hold the read's other words (PERIOD-15, PERIOD-OTHER(13),
  PERIOD-15) at the same rung, so a floor is a rung at which the read both sees the beat and separates it. The angle
  range and the one draw are this stake's choice (the spine fixes the hops, not the angles), so the kill carries them;
  a beat of small per-block turns, of another angle law, below the write's rung `a'_w`, or carried in any form but an
  additive component is outside K5 (section 6, what the floor covers; section 16).
  **SCHEDULE's line is the kill's floor; ORDER's and RETURN's lines carry their own:** K5's ORDER NO-PERIOD kills a key
  that returns by the half-step rule and no other (a key with eight or more of its ninety-six planes near rest reads no
  return at 15 by that rule, section 6 and G13's cases, and is outside it); K5's RETURN NO-RETURN kills a return
  carrier at or above the amplitude the results print as the smallest at which RETURN reads 15 (the gate is at
  `a = 1,024`, with `a = 32` and `a = 1` printed, G12), and no weaker one. CHAIN's word and DEPTH's do not enter K5.
  KEY-BEAT-2 and KEY-BEAT-3 read their own
  models.

**What each row of section 1 does when it is read** (each line's first match; the writes and keys named):

- **H0** is K5.
- **HM**, JOINT BEAT-HELD at an unshared mirror write: the strongest surprise, v6's keys hold the beat's schedule and
  compose. KEY-BEAT-3's new-seed GoldWorms are its replication, staked on their own.
- **HN**, JOINT BEAT-SPLIT: a surprise, MIRROR-15 at an unshared write whose chain breaks: v6's keys have the beat's
  schedule and their steps are not the keys' rotations. The results name the writes; the composition is KEY-BEAT-3's
  question. Where the break comes with a weak pairing rather than a stretched step, HV's limit holds of HN too and the
  same two quantities are printed: MIRROR-15 at a weakly paired write is not separated from SYN-SIGMA at `c = 0.3`.
- **HV**, JOINT VOID: a surprise, MIRROR-15 at an unshared write whose chain is not read: the schedule is read, the
  composition is not; CHAIN's word and cause are printed with it. A chain unread means the pairing is weak at that
  write, and in that regime the read does not separate the beat's mirror from a fifteen-step covariance schedule with
  no turn: SYN-SIGMA reads MIRROR-15 at pairing `c = 0.3` (section 16). So HV is reported as a mirror schedule at a
  weakly paired write, with the write's `beta_t` against `f_w` and its lag-1 keys' cross-quarter `m` beside it, and
  KEY-BEAT-3's new-seed GoldWorms read the pairing again.
- **HS**, SCHEDULE PERIOD-15 unshared: v6 holds a fifteen-step schedule whose frames no one turn carries; the beat's
  mirror is killed at those writes, and at those writes only, and the period reported with its counts `V_w(5)` and
  `V^g_w(5)` and its level `L_w` against `z_L Lse_w`.
- **HK**, ORDER PERIOD-15: one key of order 15, reported as one key's period; the beat is a set and is not read by it
  (section 2).
- **HR**, RETURN RETURN-15: the state returns at 15, reported as a return; not the beat.
- **HD**, DEPTH DEPTH-2: the prediction on v6's layout is met. DEPTH-NOT-2(p) kills HD on this protocol, its period
  named.
- **HA**, ARCHITECTURE-15: the fifteen is the dense architecture's with drawn weights, not v6's training; reported as
  DS's, the keys or writes reading CONFOUNDED(15) printed beside it.
- **HP**, CONFOUNDED(15): the fifteen is the position table's or the text's; v6 is not credited with it.
- **HC**, CONFOUNDED(p) or CONFOUNDED(k) at a period other than 15: the period is the position table's or the text's
  and v6 is not credited with it. At those keys or writes the fifteen is neither read nor killed: their own period is
  explained, and no fifteen stands beside it there. K5 does not fire (its lines need NO-PERIOD, NO-RETURN and NO-BEAT);
  the period, the list that holds it and the keys or writes are reported.
- **HO**, another period: reported; the fifteen is killed at the writes or keys that read the other period, and K5 is
  the only kill of the whole key.
- **HB**, BLIND: no verdict at the write named (its floor 16); K5 does not fire; the floor printed.
- **HU**, UNRESOLVED: no verdict; the cause named (a refused key, a refused table, fits that disagree, PERM at 15, or
  a fifteen DS cannot pair). Any change of rule after it is an amendment committed alone, naming what was seen.

## 12. Seen before this was written (all of it)

None of it sets a bar from a read. Nothing of v6's weights or states has been seen.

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
6. **Draft 1's paper arithmetic**, in scratch, on synthetic matrices and draws only, off every model: BEAT `P = 15`
   with `V(5) = 0`; SYN-13 13; SYN-5 5; SYN-MOVED 15 with `V(5) = 64`; SYN-17 17; SYN-ONE 0; SYN-DRIFT 0;
   SYN-BEAT-DRIFT 15; the reversed chain at `m` 0.5523 to 0.5865; the beat key at `1 - tr / D` 0.8425 to 0.8635; the
   return carrier `K = {15, 30}`; the QR without the sign fix, mean trace -7.79 over 400 draws. Item 7 restates every
   number of it that draft 2's rules use.
7. **The mend's checks**, by five designers and four reviewers, on synthetic matrices, synthetic text and seeded draws
   only, off every model, with seeds and sizes in the design files (copied at the freeze, section 18). With the unit
   divided by `2^(1/2)`, BEAT's largest share below 15 is 0.600 to 0.679 (lag 11; `D` 48 and 192; noise `2^-8` to
   `c = 0.3`), SYN-17's largest below 17 0.697 and 0.710, SYN-BEAT-DRIFT's below 15 0.597 to 0.724, SYN-ONE's largest
   0.395 and 0.397. `V_w(5)`: BEAT 0, SYN-MOVED 64. `V^g_w(5)`: BEAT 0, SYN-TWIST 63 to 946, SYN-MOVED 348 to 425. Over
   40 BEAT reads the largest test value is at most 1.568 (spectra) and 1.423 (distances) times the comparator's largest;
   SYN-MOVED's spectral ratio at least 7.775, SYN-TWIST's distance ratio at least 2.294 at or above the floor. PERM
   reads `P_w = 0` on every set (largest share 0.096 to 0.457); with the reader plant it reads 15 on every set. The
   twin's median `m` is 0.996 to 1.004 at every noise; the ratio twin over real 42, 9.6, 3.5, 1.4 at `c` = 0.9, 0.7, 0.5,
   0.3 (`D = 48`). SYN-SIGMA reads PERIOD-15 at pairing 0.5 to 1 and MIRROR-15 at 0.3. The additive carriers on eight
   stand-ins (`D` 48 and 192; anisotropy `k^-1` and `k^-2`; Gaussian and heavy tails; own keys stationary and random,
   own `m` 0.054 to 0.835) read their four words at `a = 16` on every one; the floor is 1 at `D = 48` with `alpha = 1`,
   1/4 at `alpha = 2` and at `D = 192` with 1,024 windows a quarter, and does not move with the own key's strength. The
   cross-term identity holds to `8.5e-16`. Polar factors with `det = -1` reach 518 of 1,016 keys at `a = 1`; read in
   SO(D) they leave every word in place, and read as `U V^T` 32 of them put BEAT at PERIOD-15 through a phase-pi spike.
   CHAIN's `e_t` (`D = 192`, 1,024 windows a quarter): HOLDS in order at `c` = 1, 0.98, 0.9 (largest z 3.12), BREAKS
   reversed (median `e` 0.440 to 0.441, least z 46.6), VOID at 0.8; ANISO and NL-BEAT at 0.1 HOLD and BREAK reversed;
   NL-BEAT at 0.3 VOID; 43 null replicates read HOLDS (largest z 3.77 against 4.4954); on the additive carrier at
   `a = 16` the in-order `e` is 2.09e-4 to 3.12e-4, under `e_min`, and the reversed 0.250 to 0.554; draft 1's `chi`
   broke a holding chain at `c` 0.9 and 0.8 and missed the reversed chain at `c <= 0.6`, and the attenuation-corrected
   agreement broke a holding chain at 198 to 240 of 240 positions under direction-dependent noise (seed 404). DEPTH's
   group-pair t held its t_7 tails at four noise ratios (3,000 pairs each); the difference form read 2,990 of 3,000
   equal pairs unequal at noise 0.3 against 1.0. TEXT's group SE matched the replicate spread on synthetic story text
   (0.88 to 1.12; binomial 1.46 to 5.20, window SE 0.88 to 1.84; 200 replicates, 0 over 4.2896 once centred). The
   polar route: draft 1's eigen route erred 2.8e-5 to 3.1e-4 at `kappa = 2^20` and gave NaN at `2^30`; Newton with
   Byers-Xu scaling erred within `(4 D + kappa) u`, at most 9 inversions, orthogonal to `3.42e-14`, recovered G9's key
   to 8.9e-16; one-sided Jacobi cost `3.3e8` to `7.3e8` a key. The comb's error stayed at most 0.0041 of its bar on 61
   keys; P10a converged and was refused by the residual (0.70 to 13.2). G13's cases read on fitted keys over 17 fits as
   on paper (ratios within 2e-4); the 72/120 mixture reads 3 for at most 17 planes at 72, 6 for 18 to 40, 15 for 41 to
   83, 5 for 84 or more. Write 0's keys: a 60-symbol synthetic text gives rank 59 of 192 and a ratio `-1.6e-16`, refused;
   193 distinct prefixes give rank 192. G17's invariance held to 8.9e-12 on synthetic states; median centring moved keys
   by `m` up to 8.5e-2, and `tr(A B)` is unchanged by one conjugation. The cost count is section 10's; `wasm-tools`
   1.263.0 and 1.264.0 both rebuild `kernel.wasm` and `gw.wasm` byte for byte in this container.
8. **The blind sheet**, `conformance/omega/KEY_BEAT1_SHEET.md`, read by this stake's writer after it was written, to
   match the instrument's prescribed routes to it (section 7, G15); it holds no value of v6.
9. **Mend 2's checks**, by this mend's writer, on synthetic matrices, tables and draws only, off every model. The
   in-place inversion: `D^3` multiply-adds and `D` divisions counted from its steps; its `det` sign equal to the
   log-determinant's at condition number 1 to `2^40`; its inverse within `1e-14` to `1e-5` of a library inverse there.
   The route with it: 2, 7, 8, 9 and 9 inversions at condition number 1, `2^10`, `2^20`, `2^30`, `2^40`, 7 on
   cross-covariances of independent windows, `2^44` refused (`kappa`); orthogonality defect at most `3.47e-14`, skew
   ratio at most `2.69e-15`; error against a 64-bit-mantissa reference at most 0.867 of `(4 D + kappa) u` (seeds 3, 5, 9,
   20 keys, at most 9 inversions). P10a under the limit: every key refused, cause `newton`, at 9 inversions; without it,
   exits at 13 to 16 inversions with skew ratio 0.71 to 32.5. The eigenphases: Householder 4,792,560 operations
   counted; QL at most 457,446 on a Haar key. The cost model on the sheet's routes: section 10's numbers. POSITION on
   `256 x 192` tables, 3,100 draws a null: row permutations listed periods on 0 of 20 Gaussian, 20 of 20 `1/f` (24 to
   30) and 0 of 20 `1/f^2` tables; phase-randomised surrogates listed (7, 10, 15) on the cosine untapered and nothing
   tapered (0 of 2); smoothed-spectrum surrogates (11 frequencies, divided by `ln 2`) listed (7, 10, 15, 19, 22, 24, 27,
   30) on the cosine untapered, and with the taper (15) alone on the cosine (3 of 3) and on a cosine of amplitude 0.3 in
   a `1/f` table (3 of 3), and nothing on 30 `1/f`, 10 `1/f^2` and 30 Gaussian tables. SCHEDULE with `Kg = 14` and the
   detrend (`D = 48`, 256 windows a quarter, noise `2^-8`): BEAT over 13 seeds `V_w(5) = 0` and `V^g_w(5) = 0` of
   3,241, the largest ratios 0.995 and 1.148; SYN-TWIST `V^g_w(5)` 2,942 to 3,026; SYN-MOVED 64 and 1,484; drift
   `exp(r t A)` at rates 0.003, 0.01, 0.03: SYN-BEAT-DRIFT `V^g_w(5)` 1,126 to 2,395, SYN-MOVED-DRIFT `V_w(5)` 5 to 67 and
   `V^g_w(5)` 2,216 to 2,606, SYN-TWIST-DRIFT `V^g_w(5)` 2,953 to 3,023; undetrended at rate 0.03 SYN-MOVED-DRIFT read
   `V_w(5) = 0`. The carriers of record on five anisotropic stand-ins (`D = 48` with 256 windows a quarter at spectra
   `k^-1`, `k^-2` and one coordinate holding 0.9 of the variance; `D = 192` with 1,024 windows a quarter at `k^-1` and at
   0.9; pairing `c = 0.9`): the shaped family read its four words at `a = 16` on all five, floor 1 on four and 4 on the
   `D = 48`, `k^-1` stand-in; the isotropic family missed at 16 on four (its BEAT at PERIOD-15, `V_w(5)` 2 to 62) and
   read floor 1 on the `D = 48`, `k^-1` stand-in; the largest share below a carrier's period at a read rung at most
   0.658; at `a = 1/4` every stand-in missed at least one word. A floor in items 7 and 9 is the least rung that
   mend's check read; on this draft's ladder {16, 1, 1/4} the same reads give item 7's stand-ins 1 and 1/4 as written,
   and item 9's five 1 on four and 16 on the `D = 48`, `k^-1` stand-in, whose 4 is no rung here.

10. **Mend 3's checks**, by this mend's writer, on synthetic matrices, tables and draws only, off every model, with
   seeds in the design files (copied at the freeze, section 18). *POSITION's nulls* on `256 x 192` tables at 3,100
   surrogates: the score-series null listed no period on 0 of 50 independent `1/f` tables, 0 of 50 of 3 shared curves
   and 0 of 50 of 8 shared curves, and listed (15) alone on 3 of 3 cosine tables, 3 of 3 cosines of amplitude 0.3 in a
   `1/f` table and 3 of 3 of amplitude 0.3 in a 3-curve table. The per-column null of draft 3, same tables: at 400
   surrogates 0 of 8 independent, 7 of 8 of 3 curves and 7 of 8 of 8 curves listed; at 400 surrogates over 20 tables,
   20 of 20 of 3 curves (61 periods) and 18 of 20 of 8 curves (46); on the cosine in a 3-curve table it listed 4, 6, 28
   beside 15. The gate's count: at 150 tables, "at most 6 listing" passes a rule at a false-listing rate of 0.1 with
   probability 0.0056 and a rule at 0.0097 with probability 0.9993; draft 3's "at least 18 of 20" passes the rate-0.1
   rule with probability 0.677. *The detrend's level* (`D = 48`, 256 windows a quarter, noise `2^-8`, three seeds): on
   series carrying a lag-5 level ten times the bar on `k` of 15 residues, `V(5)` before and after the detrend reads
   0/0 at `k = 0`, 63/63 at 4, 111/111 at 7, 127/0 at 8, 159/0 at 10 and 239/0 at 15, and the median of the
   undetrended `a_t` reads 9.48 to 9.83 against `2 E^r` of 1.83 to 1.86 at `k = 8` and above, 0.27 to 0.45 at `k = 7`
   and below; under drift alone (0.002 a position) the median is -0.26 to -0.23 against `2 E^r` 3.4 to 4.1, and at
   `k = 4` with drift -0.11 to -0.08. On keys (five seeds, `D = 48`): BEAT, SYN-TWIST and the three drift sets keep the
   median at or below `2 E^r_w`; SYN-OFFSET reads detrended `V_w(5)` 111 (undetrended 127) and median 2.3e-2 to
   2.8e-2, SYN-FRAME-ODD 110 to 113 (159) and the same median, a per-frame scaling of the angles 112 (239), each
   against `2 E^r_w` at most 6.6e-8. *The inversion count* at `D = 192`: 9 inversions at condition number `2^40`,
   `2^41`, `2^42` and `2^43` on three seeds each, error at most 0.249 of `(4 D + kappa) u`, orthogonality defect at most
   `3.34e-14`, skew ratio at most `2.45e-15`; at `2^44` two seeds refused (`kappa`) and one exited at 9. *The strict
   count* under section 10's convention: one polar factor 93,201,088 and the Householder reduction 5,972,175, so
   `P + PHI = 100,088,155`; the whole program's cells sum to 8.8509e13 at 479,881 polar factors, 11.5 % under the cap,
   and the guard is `P <= 117,145,873` (superseded by item 11's recount).

11. **Mend 4's checks**, by this mend's writer, on synthetic matrices, tables, series and draws only, off every model,
   with seeds in the design files (copied at the freeze, section 18). *The chain's tolerance* (`D = 192`, 1,024 windows
   a quarter, 15 keys a chain, four quarters, against a 64-bit-mantissa reference that refines each polar factor by
   three Newton steps and Kabsch's direction by 300 inverse-iteration steps): over 11 chains (4 of noise keys, 4 at
   pairing 0.3, 3 at pairing 0.95 with `det = +1` keys) the chain's error was at most 0.33 of `eps_C`, a key's error at
   most 0.36 of its `e_K` (660 keys, 266 with `det U_p = -1`), and `e_t`'s error at most `2.7e-6` of `tau_E`; `tau_E`
   read `8.2e-9` to `8.3e-9` on the pairing-0.95 chains and 0.03 to 0.29 on the others, `+inf` on 3 of 8; the median
   `e_K` of a `det = -1` key `4.1e-5` to `4.8e-5`. *Kabsch's gap* on 3,000 cross-covariances of independent windows
   (`D = 192`, 1,024 windows): 1,508 with `det M < 0`, the least ratio of the two least singular values 1.038, one
   below 1.05, none below 1.03; the certificate at `1 + 2^-5` after 100 steps succeeded on all 1,508. *The level's bar*
   `L_w / (z_L Lse_w)`, `D = 48` with 256 windows a quarter: BEAT at most 0.27 (30 seeds), with Student-t 5 noise at
   most 0.39 and Student-t 3 at most 0.48 (30 seeds each); the twist `exp(Z)` at `||Z||_F` 0.001, 0.002, 0.005, 0.01,
   0.03 (10 seeds each): -0.12 to 0.36, 0.19 to 1.24 (1 of 10 above 1), 2.13 to 5.40, 8.0 to 26.6, 74 to 225; SYN-OFFSET
   and SYN-FRAME-ODD `5.3e6` to `1.1e7`; SYN-TWIST -0.20 to 0.31; SYN-OFFSET times the drift at rate 0.01 -0.09 to 0.61
   with `V_w(5)` 16 to 22, at rate 0.003 `V_w(5)` 54 to 112; BEAT times the drift at rate 0.003 1.21 to 3.21 with
   `V_w(5)` 4 to 45, at 0.01 and 0.03 at most -0.01 with `V^g_w(5)` above 0; the reader plant P12-level on BEAT's keys
   12.0 to 19.4 with both counts 0. At `D = 192` with 1,024 windows: BEAT 0.02 and 0.07, Student-t 5 -0.06 and -0.10,
   the twist at 0.002 0.33 and 0.62, at 0.005 1.62 and 2.58, at 0.01 9.36, SYN-OFFSET times the drift at 0.01 -0.11 and
   -0.14 with `V_w(5) = 18` on both seeds. *The counts' tails*: BEAT, Student-t 5 and Student-t 3 kept both counts at 0 on 90 of 90 reads,
   the largest test-to-comparator ratio 1.38; the comparator's excess kurtosis -0.44 to 0.86, -0.27 to 1.90 and -0.35 to
   96.7; for Gaussian statistics the two counts' rates `2.3e-5` and `3.1e-8` (computed). *PERM*: 100 permutations each
   of BEAT's and SYN-TWIST's keys on two seeds, 0 of 400 read `P_w = 15`, the largest share at 15 0.490. *POSITION's
   power* (16 tables a kind, the rule's null at 3,100 surrogates): a cosine of 0.5 on 3-curve tables (15) alone on 16
   of 16, 0.3 on 3-curve tables 4 of 16, 0.5 on 8-curve tables 16 of 16, 0.3 on `1/f` tables 16 of 16. *Jacobi*: 11
   sweeps, the last rotating no pair, on one table each of independent `1/f` columns, 3 curves, 8 curves and Gaussian
   rows. *The eigenphase counts* under section 10's convention: the Householder reduction 5,990,890 on every key whose
   `S` is not already tridiagonal (6 Haar, a twist and two near-identity keys), the QL passes 262,326 to 704,941 (most
   on a Haar key). *The strict count* of section 10: `P = 97,738,294`, `P + PHI = 105,139,066`, 490,041 polar factors,
   9.3546e13, 6.45 % under the cap, the guard `P <= 110,909,198`.

## 13. Taken as generated, for the strengthening pass

CAL-1's numbers, READ-1, the scout's facts, the judges' text disclosure and `engine/kernel/GOLDWORM_LANE_LOG.md` are
taken as true when written. G3 and G5 rerun what this campaign uses from the lane.

## 14. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what in this stake stops it |
|---|---|---|---|
| M-SPINE-UNREAD | read the object the spine names | staking a lone step key's period as the beat | section 2's conjunct table; SCHEDULE, CHAIN, JOINT |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED | read the set; measure the joint | answering from ORDER; SCHEDULE and CHAIN apart; a replication named a joint | the mirror is SCHEDULE's; JOINT reads it with CHAIN at one write; ORDER and RETURN named not measured (section 2) |
| M-READER-LEFT-OUT | name the reader, kept or fresh | the cache and the fit treated as outside | section 2's second row; the twin prints what a fresh fit drops |
| M-BAR-FROM-THE-READ | no bar from the read | bars set after seeing statistics | bars from counts, from Lean's list and from comparators of the read's own exact repeat, section 6 |
| M-BOUND-HYPOTHESIS-UNMET, M-SPREAD-OF-A-DETERMINISTIC-SERIES | construct the hypotheses; a comb has no noise | Haar `z` past its range, read as significance | order at most `D - 1`; the law named as not constructed; `z` printed; noise by groups and quarters |
| M-GAUGE-LAUNDER | a basis-free observable cannot see orientation | spectra alone read as the mirror | `V_w(5)` read beside the matrix repeat rule and `V^g_w(5)` |
| M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL | plants on the carrier of record, nonzero where they act, able to fail | plants only on synthetic states | G12's carriers of record on every read write of V6D and DS, at a ladder of amplitudes; counts first; each case names its word |
| M-NULL-MISSTAKE, M-BASELINE-STARVED | stake the null on the quantity read, with the method's history | a null that cannot read a fifteen | PERM: every key of a write, every position, re-ordered in `t` by one seeded permutation, with lags 1 to 32 as the real read; the twin printed as a noise reference |
| M-FLOOR-UNSTAKED | a read below ten times its floor is void | G7 with no floor; CHAIN read under its noise | G7's tenth of the least planted distance; CHAIN reads a position only at `beta_t >= 10 f_w` |
| M-DEVICE-CLASS, M-TRUNCATION-AS-ERRORBAR | two classes; no tolerance from a record | the page engine held in bits | G4 in bits; G6 on CAL-1's bar; G7 derived; G15 EXACT on a prescribed route |
| M-LEGS-SHARE-A-FOOT, M-EXIT-DISCRIMINATOR | name what two legs share; an exit by count is no result | shared code; an iteration at its count | the sheet, the state and schedule files and the Node binary only; a key without the exit at 10 inversions is refused, cause `newton` |
| M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT | a digest names its bytes; results stand on committed files | naming a file by role | G0, G1, G2, G14; results under `conformance/omega/` |
| M-VERDICT-DROPS-A-STAKE, M-FIRST-VIOLATION-ONLY, M-VACUOUS-SUCCESS | every rule answered; every red row; counts | a quiet line | eight answers, every gate row, every count, every refused key with its cause |
| M-INSTRUMENT-NOT-THE-STATEMENT | measure the object named | v6's question answered on traced cores | the statement is V6D's; DS the control; S32 and V6Q32Z printed |
| M-ABSENCE-CLAIMED-OF-A-STRUCTURE, M-WORD-NAMES-THE-WRONG-QUANTITY | an absence lists its protocol; a word names its quantity | "no period" said bare; "step" for bytes and writes alike; `d` reused for a logit distance | section 6's last paragraph; byte steps, write steps and sub-steps named apart; G7's `e` |
| M-REGIME, M-PROBE-THE-RESOURCE | a number carries its regime; probe what the run needs | a full disk mid-write | the stake block's regime; the disk probe |
| M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION | a quantity separates; every region a branch; two stakes on one carrier show their joint pass region | a bar beside a cell; MIRROR-15 and CHAIN-HOLDS shown apart | section 19; CHAIN's carrier at every MIRROR-15 write |
| M-SCREEN-SCOPE-UNSTATED, M-RESERVE-BREACHED | state a search's scope; keep off a held line | TinyStories-train read | section 15's scope; train bytes 84,000,000 to 89,999,999 untouched |
| M-CHEAPER-THAN-ITS-PRICE | a plan's price is counted before its run | draft 1's reads at 5.6e14 multiply-adds with no total stated | section 10's count from the sheet's routes, 9.3546e13 under 1.0e14 with every key and table at its limit; each part prints its counts and a mismatch stops |
| M-EMPTY-SECTOR | a read under its own floor is a verdict on the assignment, never a value a rule consumes | reading NO-PERIOD at a write where no beat at the model's own state rms is read, and killing on it | the shaped floor `a'_w` on the carriers of record, ladder {16, 1, 1/4}; BLIND before NO-PERIOD; CHAIN's VOID; K5 names the floors and holds no write BLIND or UNRESOLVED |
| M-PRESENTATION-VERDICT | an answer is the same on a re-presented instance | a reader step that turns with the residual basis | G17: one rotation of every state, every printed quantity within its derived tolerance, every word EXACT; plant P17 |
| M-CAUSE-WITHOUT-ITS-CONTROL | a cause names the control that removed it | a fifteen read as trained when the dense reader with drawn weights carries it, or read against another architecture (S32) | DS read through every rule; ARCHITECTURE-15 by periods, unshared, shared and unpaired named |

Considered and judged not to apply: M-VOLUME-SCALE (no grid), M-INEQUALITY-READ-AS-EQUALITY (no prose bound stated as
an equality), M-REFEREE-FIT-FORM (nothing is fitted to a limit).

## 15. Credits and prior art

Searched in `PRIOR_ART.md` (2026-12-21: Procrustes, Plato, Haar, Diaconis, eigenphase, Floquet, GoldWorm, Kabsch,
Byers, polar factor): no row; its one Haar mention is Haar-random states. Credited: Plato's Key, Cheng, Liu, Sul,
Baig, Yau and Ré (Hazy Research and Stanford, 2026-11-25); Procrustes, Schönemann (1966); the rotation's sign, Kabsch
(1976); the scaled Newton iteration for the polar factor, Higham (1986) and Byers and Xu (2008); the perturbation bound
of the polar factor, Li (1995); Haar trace moments, Diaconis and Shahshahani (1994); the sign fix, Mezzadri (2007);
Householder tridiagonalization and the implicit QL method, textbook (Golub and Van Loan); Student's t, Student (1908);
GoldWorm v6, Gold Lab (MIT); RATCHET (AGPL-3.0) for READ-1, CAL-1 and the page engine; TinyStories, Eldan and Li
(arXiv:2305.07759); SplitMix64, Steele, Lea and Flood (2014). Rows are the research lead's.

## 16. What it does not claim

Any key between two models; any model but v6; quality beyond the score gate; TinyStories-train; a certificate for the
dense slot beyond G4's equality; write 0 and positions below `t_0` in a per-quarter key (section 6); an absence below a
write's shaped floor `a'_w`, or of a beat carried in any form but an additive component (section 6, what the floor
covers); DS's answers as v6's (DS is the control, one draw); ARCHITECTURE-15 as a cause beyond V6D's dense
architecture with weights drawn by one seed; S32's and V6Q32Z's answers in any line; the 12 writes and four sets of
weights as one quantity (a table); that a period read on outer_val windows of 256 bytes holds on other text or longer
context; that MIRROR-15 fits the turn (it reads the spectra and the pairwise distances one common turn gives). A 15
answer does not separate keys driven by the pairing from keys driven by a covariance schedule with a weak pairing:
SYN-SIGMA, whose keys `U_(s+1) U_s^T` come from a 15-step covariance schedule alone, reads PERIOD-15 at pairing `c` from
0.5 to 1 and MIRROR-15 at `c = 0.3` (`D = 48`, 256 windows a quarter). So MIRROR-15 at a write whose chain is VOID or
breaks carries that limit, and section 11's HV and HN state it with the two printed quantities. Nor is an absence
claimed below the amplitude at which the line is read on the position table: POSITION's line floor is printed at run 0
on copies of V6D's and DS's tables (section 6), and below it WPE-NO-PERIOD is no absence. Keys of a state that is a sum of a beat and other
dynamics do not compose exactly; CHAIN's size floor `e_min` reads such a chain as holding when it misses the key by
less than 0.1 rad in every plane. An isometry twist `R_t -> R_t exp(Z)` keeps every pairwise distance and both
counts at 0, and only the level separates it from the beat: at `||Z||_F` 0.002 or less it reads MIRROR-15 (`L_w / (z_L
Lse_w)` at most 1.24 at `D = 48`, 1 of 10 seeds above 1; 0.33 and 0.62 at `D = 192`), so a twist that small is not
separated, and the statistic that would separate it is `L_w` against `Lse_w`, whose spread falls as the inverse root
of the windows read. A count of a true beat reads above 0 with probability at most `1.53 x 2^-nu` when its statistics
have tail index `nu` (section 6). A chain position holding a key with `det U_p = -1` carries Kabsch's term in
`tau_E` and is unread there when `tau_E > e_min / 2`: such positions count toward VOID, never toward HOLDS or BREAKS.
Nothing is written in RATCHET.

## 17. Positions taken (the reading of the lead's words stays the lead's to overrule)

- **(a) RATCHET's hold.** The campaign writes nothing in RATCHET and runs nothing in RATCHET's checkout. It reads
  committed files at `8e3ae80` by path and runs a copy of the page engine in the run's scratch. The lead's question of
  2026-12-21 names GoldWorm as the model to read. The hold is reported in the results.
- **(b) The family level 0.01 and the share bar 0.8** are staked as written, with section 6's derivations.
- **(c) Early positions** are fixed by rule (section 6, Positions), once for every key family: per-quarter keys
  (SCHEDULE, CHAIN, twins, carriers of record) from `t_0`, the least position at which every quarter holds 193
  distinct prefixes, counted on the text at run 0; pooled keys (ORDER's byte keys, RETURN's lag keys, the depth keys)
  from position 1 at stride 8. The blind author's scripts take these as `--tlo`, `--tstep` and `--tend`. Taken so that
  no position is dropped after a look.
- **(d) wasm-tools 1.263.0**, installed at step 0 and printed by G5: the version the kernel's own record names
  (`engine/kernel/SPEC_WGSL.md` line 13, `engine/kernel/SPEC_WGSL_AMEND2.md` line 12, `engine/kernel/WGSL_RESULTS.md`
  line 6); 1.264.0 (`conformance/unify/hand9_runs/gk0_wasm.txt` line 2) rebuilds both modules byte for byte as well.
- **(e) The controls.** DS is the architecture control and enters the lines; S32 and V6Q32Z are printed on the reduced
  program and decide no word.
- **(f) Root documents.** `GANTT.md` and `CAMPAIGNS.md` are root documents; their rows go before the research lead
  before they are committed.

The reading of the lead's words of 2026-12-21 (above section 1) is the one item the lead can overrule.

## 18. After the freeze, in this order

With the freeze, the design files of both mends are copied into `conformance/omega/key_beat1_prefreeze/design/` and
committed, and the sheet's sha256 is recorded on the `frozen at:` line. The sheet defines the quantities the rules
read, and not the rules, the bars or the answer words; every bar, shift and range reaches the blind author's scripts as
a command-line parameter from this stake. Then: step 0; the instrument commit; the
digests commit; run 0; G0 to G17 with plants, every red row recorded; states and reads one set at a time; the results
file; the independent read; then a comment on RATCHET issue 43 with the measured result, its text put before the
research lead first; Study records in `study/forward/kernel.key.beat1/`; `CAMPAIGNS.md` in the batch.

## 19. The pre-review block

Paper values: section 12 items 6 and 7 and the stated arithmetic. Whole numbers (`p*`, `P_w`, `P_D`, counts) take
half-integer bars. The branches are the eight lines of section 6, in their order.

```prereview
[
{"kind": "stake", "id": "S-ORD", "quantity": "p*, the least p in 2..32 at which a stationary key returns (0 for none)", "margin": 0.4, "margin_reason": "p* is a whole number and the bars sit on half-integers", "regions": [{"name": "NONE", "hi": 1.5}, {"name": "OTHER-LOW", "lo": 1.5, "hi": 14.5}, {"name": "FIFTEEN", "lo": 14.5, "hi": 15.5}, {"name": "OTHER-HIGH", "lo": 15.5}], "separates": [["k24", "k23"], ["k24", "k72"], ["k24", "haar"], ["mix", "k120"], ["k24", "h13"], ["s7", "s8"], ["k24", "m91"]], "table": [{"hypothesis": "k24", "label": "96 planes at 24 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "k245", "label": "24.5 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "h15", "label": "harmonics 2 pi k / 15, k = 1 + (i mod 7)", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "mix", "label": "48 planes at 120 and 48 at 72 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "s7", "label": "89 at 24 degrees, 7 at 0.05 rad", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "s4", "label": "92 at 24 degrees, 4 at 0.05 rad", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "k72", "label": "72 degrees", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "m91", "label": "91 at 72 degrees, 5 at 50", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "k120", "label": "120 degrees", "reads": 3, "expect": "OTHER-LOW"}, {"hypothesis": "h13", "label": "harmonics 2 pi k / 13, k = 1 + (i mod 6)", "reads": 13, "expect": "OTHER-LOW"}, {"hypothesis": "k23", "label": "23 degrees", "reads": 16, "expect": "OTHER-HIGH"}, {"hypothesis": "k12", "label": "12 degrees", "reads": 30, "expect": "OTHER-HIGH"}, {"hypothesis": "haar", "label": "a Haar key", "reads": 0, "expect": "NONE"}, {"hypothesis": "slow", "label": "0.05 rad", "reads": 0, "expect": "NONE"}, {"hypothesis": "s8", "label": "88 at 24 degrees, 8 at 0.05 rad", "reads": 0, "expect": "NONE"}, {"hypothesis": "s10", "label": "86 at 24 degrees, 10 at 0.05 rad", "reads": 0, "expect": "NONE"}]},
{"kind": "plant", "id": "G13-k24", "stake": "S-ORD", "lands": 15, "must": "FIFTEEN"},
{"kind": "plant", "id": "G13-k23", "stake": "S-ORD", "lands": 16, "must": "OTHER-HIGH"},
{"kind": "plant", "id": "G13-s8", "stake": "S-ORD", "lands": 0, "must": "NONE"},
{"kind": "stake", "id": "S-RET", "quantity": "def(15) / def(1) on a lag key", "margin": 0.05, "margin_reason": "the half-step rule's bar 1/4 against the nearest paper ratios: 92 + 4 slow planes 0.135, 86 + 10 0.360, 24.5 degrees 0.095, 23 degrees 0.429; 17 fits moved them by at most 2e-4", "regions": [{"name": "RETURNS", "hi": 0.25}, {"name": "NONE", "lo": 0.25}], "separates": [["carrier", "haar"], ["k245", "k23"], ["s4", "s10"]], "table": [{"hypothesis": "carrier", "label": "return carrier B_(t mod 15) x0", "reads": [0.0, 0.01], "expect": "RETURNS"}, {"hypothesis": "k245", "label": "24.5 degrees", "reads": 0.095, "expect": "RETURNS"}, {"hypothesis": "s4", "label": "92 at 24 degrees, 4 at 0.05 rad", "reads": [0.1348, 0.1349], "expect": "RETURNS"}, {"hypothesis": "s10", "label": "86 at 24 degrees, 10 at 0.05 rad", "reads": [0.3602, 0.3604], "expect": "NONE"}, {"hypothesis": "k23", "label": "23 degrees", "reads": 0.429, "expect": "NONE"}, {"hypothesis": "haar", "label": "a Haar lag key", "reads": [0.8, 1.2], "expect": "NONE"}]},
{"kind": "plant", "id": "G12-ret", "stake": "S-RET", "lands": 0.005, "must": "RETURNS"},
{"kind": "plant", "id": "G13-s10", "stake": "S-RET", "lands": 0.36, "must": "NONE"},
{"kind": "stake", "id": "S-PROC", "quantity": "max |R - R0| on noise-free pairs (G9)", "margin": 1e-12, "margin_reason": "Newton with Byers-Xu scaling recovered R0 to 8.9e-16 (polar2.c, G9 case, seed 3); the plant sits at 0.8135", "regions": [{"name": "PASS", "hi": 8.2e-12}, {"name": "FAIL", "lo": 1e-06}], "separates": [["correct", "transposed"]], "table": [{"hypothesis": "correct", "label": "the polar route of section 7", "reads": [0, 1e-14], "expect": "PASS"}, {"hypothesis": "transposed", "label": "R^T returned, 24-degree planes", "reads": 0.8135, "expect": "FAIL"}]},
{"kind": "plant", "id": "P9", "stake": "S-PROC", "lands": 0.8135, "must": "FAIL"},
{"kind": "stake", "id": "S-COMB", "quantity": "max over p = 1..33 of |tr R^p by powers - sum cos(p theta)| / (p^2 D^2 eps_64 + p D ||R^T R - I||_F)", "margin": 0.5, "margin_reason": "the ratio measured at most 0.0041 on 61 synthetic keys (kappa 1 to 2^44, twin-like keys); the doubled phases land above 1.7e10", "regions": [{"name": "PASS", "hi": 1.0}, {"name": "FAIL", "lo": 1000.0}], "separates": [["correct", "doubled"]], "table": [{"hypothesis": "correct", "label": "phases as computed", "reads": [0, 0.005], "expect": "PASS"}, {"hypothesis": "doubled", "label": "cos(2 p theta) on G9's key at p = 1", "reads": [17000000000.0, 6000000000000.0], "expect": "FAIL"}]},
{"kind": "plant", "id": "P10b", "stake": "S-COMB", "lands": 17000000000.0, "must": "FAIL"},
{"kind": "stake", "id": "S-HAAR", "quantity": "z of the mean of tr R over 4,000 draws", "margin": 0.4, "margin_reason": "a normal z over 4,000 draws: |z| <= 3.0 holds on all 16 tests with probability 0.957; between 3.0 and 3.4205 the gate passes", "regions": [{"name": "PASS", "lo": -3.4205, "hi": 3.4205}, {"name": "FAIL-LOW", "hi": -3.4205}], "separates": [["haar", "no-sign-fix"]], "table": [{"hypothesis": "haar", "label": "sign fix", "reads": [-3.0, 3.0], "expect": "PASS"}, {"hypothesis": "no-sign-fix", "label": "no sign fix (mean -7.79)", "reads": [-560, -420], "expect": "FAIL-LOW"}]},
{"kind": "plant", "id": "P8", "stake": "S-HAAR", "lands": -493, "must": "FAIL-LOW"},
{"kind": "stake", "id": "S-SCH", "quantity": "P_w, the least repeat period of a schedule (0 for none)", "margin": 0.4, "margin_reason": "P_w is a whole number and the bars sit on half-integers", "regions": [{"name": "NO-PERIOD", "hi": 1.5}, {"name": "OTHER-LOW", "lo": 1.5, "hi": 14.5}, {"name": "FIFTEEN", "lo": 14.5, "hi": 15.5}, {"name": "OTHER-HIGH", "lo": 15.5}], "separates": [["beat", "syn13"], ["beat", "syn5"], ["beat", "syn17"], ["beat", "one"]], "table": [{"hypothesis": "beat", "label": "BEAT", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "twist", "label": "SYN-TWIST", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "sigma", "label": "SYN-SIGMA at c = 0.7", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "beatdrift", "label": "SYN-BEAT-DRIFT", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "syn13", "label": "SYN-13", "reads": 13, "expect": "OTHER-LOW"}, {"hypothesis": "syn5", "label": "SYN-5, unturned", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "syn17", "label": "SYN-17", "reads": 17, "expect": "OTHER-HIGH"}, {"hypothesis": "one", "label": "SYN-ONE", "reads": 0, "expect": "NO-PERIOD"}, {"hypothesis": "drift", "label": "SYN-DRIFT", "reads": 0, "expect": "NO-PERIOD"}]},
{"kind": "plant", "id": "G12-syn13", "stake": "S-SCH", "lands": 13, "must": "OTHER-LOW"},
{"kind": "plant", "id": "G12-syn5", "stake": "S-SCH", "lands": 5, "must": "OTHER-LOW"},
{"kind": "plant", "id": "G12-beat", "stake": "S-SCH", "lands": 15, "must": "FIFTEEN"},
{"kind": "stake", "id": "S-SHARE", "quantity": "a repeat share S_w(p)", "margin": 0.05, "margin_reason": "the paper shares nearest the bar, 0.724 below and 1.000 above", "regions": [{"name": "REPEAT", "lo": 0.8}, {"name": "NOT", "hi": 0.8}], "separates": [["at-period", "beat-below"], ["at-period", "one"]], "table": [{"hypothesis": "at-period", "label": "BEAT at 15, SYN-13 at 13", "reads": 1.0, "expect": "REPEAT"}, {"hypothesis": "beat-below", "label": "BEAT's largest share below 15", "reads": [0.6, 0.68], "expect": "NOT"}, {"hypothesis": "drift-below", "label": "SYN-BEAT-DRIFT's largest below 15", "reads": [0.59, 0.73], "expect": "NOT"}, {"hypothesis": "syn17-below", "label": "SYN-17's largest below 17", "reads": [0.69, 0.72], "expect": "NOT"}, {"hypothesis": "one", "label": "SYN-ONE's largest", "reads": [0.39, 0.4], "expect": "NOT"}]},
{"kind": "plant", "id": "G12-beat11", "stake": "S-SHARE", "lands": 0.671, "must": "NOT"},
{"kind": "stake", "id": "S-TURN", "quantity": "V_w(5), positions whose lag-5 spectra differ beyond twice the comparator's largest", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "TURNED", "hi": 0.5}, {"name": "NOT-TURNED", "lo": 0.5}], "separates": [["beat", "moved"], ["carrier-beat", "carrier-moved"]], "table": [{"hypothesis": "beat", "label": "BEAT", "reads": 0, "expect": "TURNED"}, {"hypothesis": "carrier-beat", "label": "beat carrier at a = 16", "reads": 0, "expect": "TURNED"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": 64, "expect": "NOT-TURNED"}, {"hypothesis": "carrier-moved", "label": "moved carrier at a = 16", "reads": 64, "expect": "NOT-TURNED"}]},
{"kind": "plant", "id": "G12-moved", "stake": "S-TURN", "lands": 64, "must": "NOT-TURNED"},
{"kind": "stake", "id": "S-LEVEL", "quantity": "L_w / (z_L Lse_w), the median of the undetrended lag-5 spectral difference over z_L = 3.1440 times its sampling spread read off the comparator", "margin": 0.3, "margin_reason": "the ratio reads at most 0.48 on BEAT under Gaussian, Student-t 5 and Student-t 3 noise (90 reads, D = 48) and at least 1.62 on the twist at ||Z||_F = 0.005 (D 48 and 192); the bar sits at 1", "regions": [{"name": "LEVEL-FLAT", "hi": 1.0}, {"name": "LEVEL-STANDS", "lo": 1.0}], "separates": [["beat", "offset"], ["beat", "isotwist"], ["beatt5", "planted"]], "table": [{"hypothesis": "beat", "label": "BEAT, 30 seeds, D = 48", "reads": [-0.51, 0.27], "expect": "LEVEL-FLAT"}, {"hypothesis": "beatt5", "label": "BEAT with Student-t 5 or Student-t 3 noise, 30 seeds each", "reads": [-0.52, 0.48], "expect": "LEVEL-FLAT"}, {"hypothesis": "twist", "label": "SYN-TWIST, 10 seeds", "reads": [-0.2, 0.31], "expect": "LEVEL-FLAT"}, {"hypothesis": "isotwist", "label": "the isometry twist at ||Z||_F = 0.01 (D = 48, 10 seeds; D = 192, 9.36)", "reads": [8.0, 26.6], "expect": "LEVEL-STANDS"}, {"hypothesis": "isotwist5", "label": "the isometry twist at ||Z||_F = 0.005 (D = 48 and 192)", "reads": [1.62, 5.4], "expect": "LEVEL-STANDS"}, {"hypothesis": "offset", "label": "SYN-OFFSET and SYN-FRAME-ODD, 8 and 10 of 15 residues lifted", "reads": [5000000, 12000000], "expect": "LEVEL-STANDS"}, {"hypothesis": "planted", "label": "the reader plant b = 10 s^e_w on 8 residues, BEAT's keys, five seeds", "reads": [12.0, 19.4], "expect": "LEVEL-STANDS"}]},
{"kind": "plant", "id": "P12-level", "stake": "S-LEVEL", "lands": 12.0, "must": "LEVEL-STANDS"},
{"kind": "stake", "id": "S-SHAPE", "quantity": "V^g_w(5), pairs (t, k), k = 1..14, whose distance changes under the shift by 5 beyond twice the shift by 15's largest, both series detrended by a running median of 15", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "ONE-TURN", "hi": 0.5}, {"name": "NOT-ONE-TURN", "lo": 0.5}], "separates": [["beat", "twist"], ["carrier-beat", "carrier-twist"], ["beat", "beatdrift"]], "table": [{"hypothesis": "beat", "label": "BEAT, 13 seeds, D = 48", "reads": 0, "expect": "ONE-TURN"}, {"hypothesis": "carrier-beat", "label": "beat carrier at a = 16, both families, D = 48", "reads": 0, "expect": "ONE-TURN"}, {"hypothesis": "twist", "label": "SYN-TWIST, 13 seeds, D = 48", "reads": [2942, 3026], "expect": "NOT-ONE-TURN"}, {"hypothesis": "carrier-twist", "label": "twist carrier at a = 16, both families, D = 48", "reads": [1477, 2513], "expect": "NOT-ONE-TURN"}, {"hypothesis": "moved", "label": "SYN-MOVED", "reads": 1484, "expect": "NOT-ONE-TURN"}, {"hypothesis": "beatdrift", "label": "SYN-BEAT-DRIFT, drift rates 0.003 to 0.03", "reads": [1126, 2395], "expect": "NOT-ONE-TURN"}, {"hypothesis": "moveddrift", "label": "SYN-MOVED-DRIFT", "reads": [2216, 2606], "expect": "NOT-ONE-TURN"}, {"hypothesis": "twistdrift", "label": "SYN-TWIST-DRIFT", "reads": [2953, 3023], "expect": "NOT-ONE-TURN"}]},
{"kind": "plant", "id": "G12-twist", "stake": "S-SHAPE", "lands": 2942, "must": "NOT-ONE-TURN"},
{"kind": "plant", "id": "G12-moveddrift", "stake": "S-SHAPE", "lands": 2216, "must": "NOT-ONE-TURN"},
{"kind": "stake", "id": "S-FLOOR", "quantity": "a'_w, the least ladder rung at which the four shaped carriers read their words there and above (64 when none)", "margin": 0.9, "margin_reason": "the ladder is {16, 1, 1/4}: a floor on a write G12 passes reads 1/4, 1 or 16, and 64 only under the plant; the bar sits at 2, between the rungs 1 and 16", "regions": [{"name": "SEES", "hi": 2}, {"name": "BLIND", "lo": 2}], "separates": [["d192", "zeroed"], ["d48", "d48a1"]], "table": [{"hypothesis": "d192", "label": "shaped, D = 192, 1,024 windows a quarter, spectrum k^-1 and one coordinate at 0.9", "reads": 1, "expect": "SEES"}, {"hypothesis": "d48", "label": "shaped, D = 48, spectrum k^-2 and one coordinate at 0.9", "reads": 1, "expect": "SEES"}, {"hypothesis": "d192q", "label": "draft 2's stand-ins at D = 192 with 1,024 windows a quarter (section 12 item 7)", "reads": 0.25, "expect": "SEES"}, {"hypothesis": "d48a1", "label": "shaped, D = 48, spectrum k^-1 (its 4 on draft 3's ladder is no rung here)", "reads": 16, "expect": "BLIND"}, {"hypothesis": "zeroed", "label": "the carrier zeroed at every rung", "reads": 64, "expect": "BLIND"}]},
{"kind": "plant", "id": "P12-floor", "stake": "S-FLOOR", "lands": 64, "must": "BLIND"},
{"kind": "stake", "id": "S-PERM", "quantity": "|P_w - 15| read on the keys permuted by PERM", "margin": 0.4, "margin_reason": "a whole number; the bar sits at one half", "regions": [{"name": "FIFTEEN", "hi": 0.5}, {"name": "NOT-FIFTEEN", "lo": 0.5}], "separates": [["perm-beat", "planted"]], "table": [{"hypothesis": "perm-beat", "label": "PERM on BEAT (P_w = 0)", "reads": 15, "expect": "NOT-FIFTEEN"}, {"hypothesis": "perm-twist", "label": "PERM on SYN-TWIST and SYN-SIGMA (P_w = 0)", "reads": 15, "expect": "NOT-FIFTEEN"}, {"hypothesis": "planted", "label": "PERM with the reader plant b = 1 (P_w = 15)", "reads": 0, "expect": "FIFTEEN"}]},
{"kind": "plant", "id": "P12-perm", "stake": "S-PERM", "lands": 0, "must": "FIFTEEN"},
{"kind": "stake", "id": "S-PERM-RATE", "quantity": "the count of PERM's 200 permuted reads (100 of BEAT, 100 of SYN-TWIST) that read P_w = 15", "margin": 0.4, "margin_reason": "a count; the bar sits at 2.5: 0 of 400 on paper; a rate of 0.0075 holds it with probability 0.81 and a rate of 0.05 with 0.0023", "regions": [{"name": "PASS", "hi": 2.5}, {"name": "FAIL", "lo": 2.5}], "separates": [["perm", "planted"]], "table": [{"hypothesis": "perm", "label": "PERM as written, 0 of 400 on paper (D = 48, two seeds)", "reads": 0, "expect": "PASS"}, {"hypothesis": "planted", "label": "PERM under the reader plant P12-perm, every permutation at 15", "reads": 200, "expect": "FAIL"}]},
{"kind": "plant", "id": "P12-perm-rate", "stake": "S-PERM-RATE", "lands": 200, "must": "FAIL"},
{"kind": "stake", "id": "S-ARCH", "quantity": "the pairs of G12(arch) whose SCHEDULE or JOINT line word differs from the one staked", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "EXACT", "hi": 0.5}, {"name": "DIFFER", "lo": 0.5}], "separates": [["line", "planted"]], "table": [{"hypothesis": "line", "label": "the lines as written on (BEAT, BEAT), (BEAT, SYN-MOVED), (BEAT, SYN-13), (BEAT, SYN-ONE refused)", "reads": 0, "expect": "EXACT"}, {"hypothesis": "planted", "label": "sharing read off DS's word, not its P_w: (BEAT, SYN-MOVED) reads MIRROR-15", "reads": [1, 2], "expect": "DIFFER"}]},
{"kind": "plant", "id": "P12-arch", "stake": "S-ARCH", "lands": 1, "must": "DIFFER"},
{"kind": "stake", "id": "S-LINE", "quantity": "of G13's twelve tables, each a cosine of amplitude 0.5 on its own 3-curve table, those whose list is (15) alone", "margin": 0.4, "margin_reason": "a count; the bar sits at 7.5: 16 of 16 on paper puts the rate at 0.83 or more, where 8 of 12 holds with probability 0.961; a rate of 0.3 passes with 0.0095", "regions": [{"name": "PASS", "lo": 7.5}, {"name": "FAIL", "hi": 7.5}], "separates": [["a05", "a03"], ["a05", "shifted"]], "table": [{"hypothesis": "a05", "label": "amplitude 0.5, 16 of 16 on paper", "reads": 12, "expect": "PASS"}, {"hypothesis": "a03", "label": "amplitude 0.3, 4 of 16 on paper", "reads": [1, 5], "expect": "FAIL"}, {"hypothesis": "shifted", "label": "plant P13, the frequency taken as 1 / (p + 1)", "reads": 0, "expect": "FAIL"}]},
{"kind": "plant", "id": "P13-line", "stake": "S-LINE", "lands": 0, "must": "FAIL"},
{"kind": "stake", "id": "S-KABSCH", "quantity": "the ratio of M's two least singular values at a key with det U_p = -1", "margin": 0.005, "margin_reason": "the bar is the certificate's least factor 1 + 2^-5 = 1.03125; the least ratio on 1,508 noise keys was 1.038; a ratio under the bar is refused, cause kabsch", "regions": [{"name": "REFUSED", "hi": 1.03125}, {"name": "KEYED", "lo": 1.03125}], "separates": [["noise", "tie"]], "table": [{"hypothesis": "noise", "label": "cross-covariances of independent windows, det M < 0, 1,508 of 3,000", "reads": [1.038, 40], "expect": "KEYED"}, {"hypothesis": "tie", "label": "a cross-covariance with its two least singular values within 1 %", "reads": [1.0, 1.01], "expect": "REFUSED"}]},
{"kind": "plant", "id": "P10c", "stake": "S-KABSCH", "lands": 1.005, "must": "REFUSED"},
{"kind": "stake", "id": "S-CHAIN", "quantity": "B_w, read positions where the antisymmetric share e_t of C^T M exceeds z_C u_w + tau_E and e_min", "margin": 0.4, "margin_reason": "a count; the bar sits at one half. A break needs e_t above z_C u_w + tau_E and e_min, and tau_E bounds e_t's arithmetic error (section 7): e_t's error measured at most 2.7e-6 of tau_E", "regions": [{"name": "HOLDS", "hi": 0.5}, {"name": "BREAKS", "lo": 0.5}], "separates": [["beat", "reversed"], ["aniso", "aniso-rev"], ["nl", "nl-rev"], ["carrier", "carrier-rev"]], "table": [{"hypothesis": "beat", "label": "BEAT at c = 1, 0.98, 0.9, composed in order", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "reversed", "label": "BEAT composed reversed (median e 0.440 to 0.441)", "reads": 240, "expect": "BREAKS"}, {"hypothesis": "aniso", "label": "ANISO 0.99 / 0.85 in order", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "aniso-rev", "label": "ANISO reversed", "reads": 240, "expect": "BREAKS"}, {"hypothesis": "nl", "label": "NL-BEAT 1.2 / 0.1 in order", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "nl-rev", "label": "NL-BEAT 1.2 / 0.1 reversed", "reads": 240, "expect": "BREAKS"}, {"hypothesis": "carrier", "label": "BEAT carrier at a = 16, in order (e 2.1e-4 to 3.1e-4, under e_min)", "reads": 0, "expect": "HOLDS"}, {"hypothesis": "carrier-rev", "label": "BEAT carrier at a = 16, reversed", "reads": 240, "expect": "BREAKS"}]},
{"kind": "plant", "id": "P12-chain", "stake": "S-CHAIN", "lands": 240, "must": "BREAKS"},
{"kind": "plant", "id": "G12-nl", "stake": "S-CHAIN", "lands": 0, "must": "HOLDS"},
{"kind": "stake", "id": "S-CHAIN-READ", "quantity": "positions of t_0..240 left unread by CHAIN at a write (beta_t < 10 f_w or tau_E > e_min / 2)", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "ALL-READ", "hi": 0.5}, {"name": "VOID", "lo": 0.5}], "separates": [["c09", "c08"], ["nl01", "nl03"], ["c09", "detneg"]], "table": [{"hypothesis": "c09", "label": "BEAT at c = 0.9", "reads": 0, "expect": "ALL-READ"}, {"hypothesis": "c08", "label": "BEAT at c = 0.8", "reads": [1, 240], "expect": "VOID"}, {"hypothesis": "nl01", "label": "NL-BEAT 1.2 / 0.1", "reads": 0, "expect": "ALL-READ"}, {"hypothesis": "nl03", "label": "NL-BEAT 1.2 / 0.3", "reads": [1, 240], "expect": "VOID"}, {"hypothesis": "detneg", "label": "chains holding det U_p = -1 keys of noise cross-covariances (tau_E 0.03 to 0.29 or +inf)", "reads": [1, 240], "expect": "VOID"}]},
{"kind": "plant", "id": "G12-c08", "stake": "S-CHAIN-READ", "lands": 240, "must": "VOID"},
{"kind": "stake", "id": "S-DEPTH", "quantity": "P_D, the least repeat period of the depth keys (0 for none)", "margin": 0.4, "margin_reason": "a whole number; bars on half-integers", "regions": [{"name": "NOT-2-LOW", "hi": 1.5}, {"name": "DEPTH-2", "lo": 1.5, "hi": 2.5}, {"name": "NOT-2-HIGH", "lo": 2.5}], "separates": [["alt", "haar"], ["alt", "cycle3"], ["alt", "one"]], "table": [{"hypothesis": "alt", "label": "two keys alternating", "reads": 2, "expect": "DEPTH-2"}, {"hypothesis": "haar", "label": "a Haar key per write", "reads": 0, "expect": "NOT-2-LOW"}, {"hypothesis": "one", "label": "one key throughout", "reads": 1, "expect": "NOT-2-LOW"}, {"hypothesis": "cycle3", "label": "a 3-cycle", "reads": 3, "expect": "NOT-2-HIGH"}]},
{"kind": "plant", "id": "G13-alt", "stake": "S-DEPTH", "lands": 2, "must": "DEPTH-2"},
{"kind": "plant", "id": "G13-cycle3", "stake": "S-DEPTH", "lands": 3, "must": "NOT-2-HIGH"},
{"kind": "stake", "id": "S-TEXT", "quantity": "the number of lags TEXT lists", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "NO-PERIOD", "hi": 0.5}, {"name": "PERIOD", "lo": 0.5}], "separates": [["word7", "drawn"]], "table": [{"hypothesis": "word7", "label": "a 7-byte word, 10 % redrawn: 7, 14, 21, 28", "reads": 4, "expect": "PERIOD"}, {"hypothesis": "drawn", "label": "drawn bytes", "reads": 0, "expect": "NO-PERIOD"}]},
{"kind": "plant", "id": "G13-text7", "stake": "S-TEXT", "lands": 4, "must": "PERIOD"},
{"kind": "stake", "id": "S-POS", "quantity": "the share of G13's null tables (independent 1/f, 3 shared curves, 8 shared curves) that list a period", "margin": 0.015, "margin_reason": "the bar is 6 of 150, 0.0433: a rule listing on one table in ten passes it with probability 0.0056 and a rule at the exchangeable rate 0.0097 with probability 0.9993; the rule as written listed 0 of 150 and the two broken nulls 0.9 or more", "regions": [{"name": "PASS", "hi": 0.0433}, {"name": "FAIL", "lo": 0.0433}], "separates": [["smooth", "rows"], ["smooth", "cols"]], "table": [{"hypothesis": "smooth", "label": "the rule's score-series null, tapered (0 of 150 listed, section 12 item 10)", "reads": 0, "expect": "PASS"}, {"hypothesis": "rows", "label": "draft 2's row permutations on independent 1/f tables (20 of 20 listed)", "reads": 1.0, "expect": "FAIL"}, {"hypothesis": "cols", "label": "draft 3's per-column null on tables of shared curves (20 of 20 and 18 of 20 listed)", "reads": [0.9, 1.0], "expect": "FAIL"}]},
{"kind": "plant", "id": "P13c", "stake": "S-POS", "lands": 1.0, "must": "FAIL"},
{"kind": "plant", "id": "P13d", "stake": "S-POS", "lands": 0.6, "must": "FAIL"},
{"kind": "stake", "id": "S-CAL", "quantity": "V6D's score on CAL-1's protocol, bits per byte", "margin": 0.0005, "margin_reason": "CAL-1's tanh-GELU score sits 1.7e-9 from the target; the bar is CAL-1's 1e-3", "regions": [{"name": "PASS", "lo": 1.006349, "hi": 1.008349}, {"name": "FAIL-HIGH", "lo": 1.008349}, {"name": "FAIL-LOW", "hi": 1.006349}], "separates": [["mapped", "zeroed"], ["mapped", "raised"]], "table": [{"hypothesis": "mapped", "label": "the dense slot as specified", "reads": [1.00734, 1.00736], "expect": "PASS"}, {"hypothesis": "zeroed", "label": "output table zeroed", "reads": 8.0, "expect": "FAIL-HIGH"}, {"hypothesis": "raised", "label": "a scorer that adds 64 to the target logit", "reads": [0.0, 0.1], "expect": "FAIL-LOW"}]},
{"kind": "plant", "id": "P6a", "stake": "S-CAL", "lands": 8.0, "must": "FAIL-HIGH"},
{"kind": "stake", "id": "S-RANGE", "quantity": "bytes read below outer_val's start 17,764,697", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "PASS", "hi": 0.5}, {"name": "FAIL", "lo": 0.5}], "separates": [["staked", "shifted"], ["staked", "unclamped"]], "table": [{"hypothesis": "staked", "label": "the staked windows", "reads": 0, "expect": "PASS"}, {"hypothesis": "shifted", "label": "every start minus 1", "reads": 1, "expect": "FAIL"}, {"hypothesis": "unclamped", "label": "CAL-1's clamp removed", "reads": 52, "expect": "FAIL"}]},
{"kind": "plant", "id": "P2", "stake": "S-RANGE", "lands": 1, "must": "FAIL"},
{"kind": "plant", "id": "P6b", "stake": "S-RANGE", "lands": 52, "must": "FAIL"},
{"kind": "stake", "id": "S-SLOT", "quantity": "state values at write 2 where gwd.wasm and H-D differ", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "EXACT", "hi": 0.5}, {"name": "DIFFER", "lo": 0.5}], "separates": [["same", "stride"]], "table": [{"hypothesis": "same", "label": "slot and referee in one order", "reads": 0, "expect": "EXACT"}, {"hypothesis": "stride", "label": "fproj read with stride 192", "reads": [191, 1000000], "expect": "DIFFER"}]},
{"kind": "plant", "id": "P4b", "stake": "S-SLOT", "lands": 191, "must": "DIFFER"},
{"kind": "stake", "id": "S-FILES", "quantity": "per-window digests that differ between writing and reading", "margin": 0.4, "margin_reason": "a count; the bar sits at one half", "regions": [{"name": "INTACT", "hi": 0.5}, {"name": "BROKEN", "lo": 0.5}], "separates": [["intact", "swapped"]], "table": [{"hypothesis": "intact", "label": "files as written", "reads": 0, "expect": "INTACT"}, {"hypothesis": "flipped", "label": "one flipped bit", "reads": 1, "expect": "BROKEN"}, {"hypothesis": "swapped", "label": "windows 1 and 2 swapped", "reads": 2, "expect": "BROKEN"}]},
{"kind": "plant", "id": "P14b", "stake": "S-FILES", "lands": 2, "must": "BROKEN"},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "POS": ["PEAK", "FLAT"], "TAB": ["read", "refused"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "UNRESOLVED", "when": {"TAB": ["refused"]}}, {"id": "WPE-PERIOD", "when": {"POS": ["PEAK"]}}, {"id": "WPE-NO-PERIOD", "when": {"POS": ["FLAT"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "TXT": ["PEAK", "FLAT"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "TEXT-PERIOD", "when": {"TXT": ["PEAK"]}}, {"id": "TEXT-NO-PERIOD", "when": {"TXT": ["FLAT"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "K15": ["none", "all-shared", "some-unshared", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "REST": ["other", "conf", "none"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"K15": ["all-shared"]}}, {"id": "PERIOD-15 or RETURN-15", "when": {"K15": ["some-unshared"]}}, {"id": "CONFOUNDED(15)", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a 15 unpaired)", "when": {"K15": ["unpaired"]}}, {"id": "UNRESOLVED (a key or write)", "when": {"UNR": ["yes"]}}, {"id": "PERIOD-OTHER or RETURN-OTHER", "when": {"REST": ["other"]}}, {"id": "CONFOUNDED(p)", "when": {"REST": ["conf"]}}, {"id": "NO-PERIOD or NO-RETURN", "when": {"REST": ["none"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "KEYS": ["refused", "read"], "PD": ["2", "other"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "UNRESOLVED", "when": {"KEYS": ["refused"]}}, {"id": "DEPTH-2", "when": {"PD": ["2"]}}, {"id": "DEPTH-NOT-2", "when": {"PD": ["other"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "S15": ["none", "all-shared", "mirror-unshared", "period-unshared", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "REST": ["other", "conf", "none"], "FLOOR": ["blind", "seen"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"S15": ["all-shared"]}}, {"id": "MIRROR-15", "when": {"S15": ["mirror-unshared"]}}, {"id": "PERIOD-15", "when": {"S15": ["period-unshared"]}}, {"id": "CONFOUNDED(15)", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a 15 unpaired)", "when": {"S15": ["unpaired"]}}, {"id": "UNRESOLVED (a write)", "when": {"UNR": ["yes"]}}, {"id": "PERIOD-OTHER", "when": {"REST": ["other"]}}, {"id": "CONFOUNDED(p)", "when": {"REST": ["conf"]}}, {"id": "BLIND", "when": {"FLOOR": ["blind"]}}, {"id": "NO-PERIOD", "when": {"FLOOR": ["seen"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "HOLD": ["some", "none"], "UNR": ["yes", "no"], "VOIDW": ["yes", "no"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "CHAIN-HOLDS", "when": {"HOLD": ["some"]}}, {"id": "UNRESOLVED", "when": {"UNR": ["yes"]}}, {"id": "VOID", "when": {"VOIDW": ["yes"]}}, {"id": "CHAIN-BREAKS", "when": {"VOIDW": ["no"]}}]},
{"kind": "branches", "first_match": true, "outcomes": {"gates": ["green", "red"], "MW": ["none", "all-shared", "held", "unread", "split", "unpaired"], "C15": ["yes", "no"], "UNR": ["yes", "no"], "FLOOR": ["blind", "seen"]}, "branches": [{"id": "GATE-RED", "when": {"gates": ["red"]}}, {"id": "ARCHITECTURE-15", "when": {"MW": ["all-shared"]}}, {"id": "BEAT-HELD", "when": {"MW": ["held"]}}, {"id": "VOID", "when": {"MW": ["unread"]}}, {"id": "BEAT-SPLIT", "when": {"MW": ["split"]}}, {"id": "CONFOUNDED", "when": {"C15": ["yes"]}}, {"id": "UNRESOLVED (a mirror write unpaired)", "when": {"MW": ["unpaired"]}}, {"id": "UNRESOLVED (a write)", "when": {"UNR": ["yes"]}}, {"id": "BLIND", "when": {"FLOOR": ["blind"]}}, {"id": "NO-BEAT", "when": {"FLOOR": ["seen"]}}]},
{"kind": "numbers", "cited": [{"value": "step2_three_frames_one_beat", "source": "lean/CIRISHolon/StraightLine.lean"}, {"value": "0x250000", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "0xAB00", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "126 126", "source": "engine/kernel/SPEC_GOLDWORM.md"}, {"value": "Stages 2 to 10, a ring, and the ring is a clock", "source": "conformance/reasoning/FOLD_THEORY.md"}, {"value": "1.263.0", "source": "engine/kernel/SPEC_WGSL.md"}, {"value": "0x4757494E46455231", "source": "literature: GW-INFER-1's stake, branch forward/gw-infer1, section 4"}, {"value": "1.007349040", "source": "literature: RATCHET's model card eval_results.json line 105, full_bpc 1.007349040026128"}, {"value": "129,429", "source": "literature: RATCHET's PREREG_CAL1.md"}, {"value": "1e-3", "source": "literature: RATCHET's PREREG_CAL1.md, bar C1"}, {"value": "11,231,288", "source": "literature: RATCHET's vendored GoldWorm v6 README and the scout's sha256sum"}, {"value": "4,656", "source": "derived: the weight file's 8-byte header length, read 2026-12-21 with no tensor loaded"}, {"value": "2,757,504", "source": "derived: 2 x 49,152 + 384 + 6 x 443,136"}, {"value": "0xCF0000", "source": "derived: 0x260000 + 0xA90000 = 207 x 65,536"}, {"value": "9,663,676,416", "source": "derived: 4,096 x 12 x 256 x 192 x 4"}, {"value": "805,306,368", "source": "derived: 4,096 x 256 x 192 x 4"}, {"value": "19,443,647", "source": "derived: 17,764,697 + 410 x 4,095"}, {"value": "5.3096", "source": "derived: the normal quantile at 1 - 0.01 / 182,016, 182,016 = 12 x (7,600 + 7,568)"}, {"value": "4.4954", "source": "derived: the normal quantile at 1 - 0.01 / 2,880"}, {"value": "6.1313", "source": "derived: Student t, 7 df, at 1 - 0.01 / 42"}, {"value": "4.2896", "source": "derived: Student t, 15 df, at 1 - 0.01 / 31"}, {"value": "3.4205", "source": "derived: the normal quantile at 1 - 0.01 / 32"}, {"value": "0.009967", "source": "derived: sin^2(0.1)"}, {"value": "8.0e-6", "source": "derived: 3 x 32^2 / 140^4"}, {"value": "1.1e-11", "source": "derived: 15!! / 12^16 = 2,027,025 / 12^16, the sixteenth moment's tail bound"}, {"value": "0.0057", "source": "derived: 713 x 8.0e-6 + 23 x 1.1e-11"}, {"value": "0.0030", "source": "derived: 372 x 8.0e-6 + 12 x 1.1e-11"}, {"value": "0.8135", "source": "derived: 2 sin 24 degrees"}, {"value": "17,764,645", "source": "derived: 17,764,705 + 13 x 15 + 1 - 256"}, {"value": "2,071,040", "source": "derived: CAL-1's 8,090 windows read without the clamp"}, {"value": "0.671", "source": "derived: BEAT's share at lag 11, D = 192, section 12 item 7"}, {"value": "-7.79", "source": "derived: 400 QR draws without the sign fix, section 12 item 6"}, {"value": "8.9e-16", "source": "derived: Newton with Byers-Xu scaling on G9's key, section 12 item 7"}, {"value": "10,468,982,784", "source": "derived: 13 x 805,306,368"}, {"value": "0.0056", "source": "derived: the binomial tail, at most 6 of 150 at a per-table rate 0.1"}, {"value": "0.9993", "source": "derived: the binomial tail, at most 6 of 150 at a per-table rate 0.0097"}, {"value": "3.49e13", "source": "derived: 6.29e12 + 3.51e12 + 1.242e13 + 1.242e13 + 6.66e10 + 1.47e11 + 6.7e9, section 10"}, {"value": "3,241", "source": "derived: sum over k = 1..14 of (239 - k) at t_0 = 1"}, {"value": "561c10bc8802df97ae95a19be97def3e3abfca249b755c34b93244622d06d4d2", "source": "derived: sha256sum of the Node v22.23.5 binary in this container, 2026-12-21"}, {"value": "54,885,752,832", "source": "derived: df -B1 on the worktree's disk at mend 4, 2026-12-22"}, {"value": "490,041", "source": "derived: section 10's count of polar factors, the cost model run on the sheet's routes at mend 4"}, {"value": "97,738,294", "source": "derived: 9 x 7,336,128 + 4,520,448 + 7,151,808 + 12,091,464 + 3,891,556 + 4,057,866, section 10"}, {"value": "7,400,772", "source": "derived: 5,990,890 + 2 x 704,941, section 10"}, {"value": "105,139,066", "source": "derived: 97,738,294 + 7,400,772, section 10"}, {"value": "9.3546e13", "source": "derived: section 10's table at full precision, 2 x 2.881663e13 + 2 x 2.004106e12 + 1.052983e13 + 1.314980e13 + 5.152200e12 + 2.049838e12 + 1.022580e12"}, {"value": "110,909,198", "source": "derived: (1.0e14 - 9.354572e13 + 490,041 x 97,738,294) / 490,041, the polar factors' count times P taken out and the cap put in"}, {"value": "33,078,144", "source": "derived: (192 x 191 / 2) x (3 x 256 + 4 x 256 + 12), one Jacobi sweep, section 10"}, {"value": "3.1440", "source": "derived: the normal quantile at 1 - 0.01 / 12, the level's bar over the 12 writes, section 6"}, {"value": "1.031", "source": "derived: 1 + 2^-5, the gap certificate's least factor, section 7"}, {"value": "19,368,577,280", "source": "derived: 9,663,676,416 + 805,306,368 + 3,221,225,472 + 1,578,369,024 + 4,100,000,000, section 10"}, {"value": "14,495,514,624", "source": "derived: 18 x 805,306,368"}]},
{"kind": "new_files", "paths": ["conformance/omega/KEY_BEAT1_STAKE.md", "conformance/omega/KEY_BEAT1_SHEET.md", "conformance/omega/KEY_BEAT1_RESULTS.md", "engine/kernel/SPEC_GOLDWORM_DENSE.md", "engine/kernel/build_gwd.sh", "engine/kernel/pinsgwd.json", "engine/kernel/src/g1_goldworm_dense.wat", "engine/kernel/src/00_memory_gwd.wat", "engine/kernel/key_beat1/run.sh", "engine/kernel/key_beat1/files.sha256", "engine/kernel/key_beat1/host_states.mjs", "engine/kernel/key_beat1/cal_score.mjs", "engine/kernel/key_beat1/pe_cross.mjs", "engine/kernel/key_beat1/kb_io.mjs", "engine/kernel/key_beat1/kb_linalg.mjs", "engine/kernel/key_beat1/kb_keys.mjs", "engine/kernel/key_beat1/kb_reads.mjs", "engine/kernel/key_beat1/kb_haar.mjs", "engine/kernel/key_beat1/kb_synth.mjs", "engine/kernel/key_beat1/kb_gates.mjs", "engine/kernel/key_beat1/gates_kb.mjs", "engine/kernel/key_beat1/plants_kb.mjs", "engine/crates/holon-kernel-ref/src/goldworm_dense.rs", "engine/crates/holon-kernel-ref/examples/gwdense.rs", "engine/crates/holon-kernel-ref/examples/gwdense64.rs", "engine/crates/holon-kernel-ref/examples/kbcores.rs"]}
]
```

## 20. Reviews and mends

Draft 1 had four reviews and the session's note, committed at `fb9f899373316ecf5bcf5bf3cbcf1698adbeeed7` in
`conformance/omega/key_beat1_prefreeze/`: holes (`REVIEW_HOLES_D1.md`, fix first: three gates red on a correct
instrument or unable to convict their plant), bars (`REVIEW_BARS_D1.md`, fix first: write 0's singular keys, CHAIN's
noise bias, G6 against P6b), relational (`REVIEW_RELATIONAL_D1.md`, fix first: the beat carrier cannot read MIRROR-15,
the twin cannot fail, the joint is measured where it cannot differ, no gate shows the keys carry signal) and
feasibility (`REVIEW_FEASIBLE_D1.md`, redraft: write 0's rank-deficient fits stop the run and a refused key has no
word), and the session's note (`SESSION_NOTE_D1.md`, six process items). Five designs answered them (logic, schedule,
chain, numerics, feasibility), each with checks on synthetic data only (section 12 item 7); the blind sheet was written
beside this draft by another writer, and draft 2 takes its routes (rows 2, 26, 27, 50, 53). Draft 2 answers every hole
below.

### Mend 1: every hole and its fix

Lens: HO holes, RE relational, BA bars, FE feasibility, SN the session's note. "Fixed" names the section that answers it.

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| 1 | HO H1, BA H1, FE H1 | write 0's keys are rank-deficient and refused, so G11, the write-0 carriers, G15 at write 0, DEPTH and ORDER's write-0 keys have no keys | rank on a 60-symbol synthetic text: 59 of 192, refused; 193 distinct prefixes give 192 (section 12 item 7) | fixed in section 6: write 0 enters no key; keys at writes 1 to 12, 11 depth keys; G11 struck (section 8); per-quarter keys from `t_0`, the least position with 193 distinct prefixes in every quarter, counted at run 0. The reviewers' subspace fit (FE) is not taken: write 0's two parts are read directly by POSITION and TEXT |
| 2 | HO H2 | G10's comb bar 1e-8 and its "0 refusals" go red on a correct instrument | the comb's error on 61 synthetic keys at most 0.0041 of the new bar; refusals counted per kind | fixed in sections 7 and 8: the comb bar `p^2 D^2 eps_64 + p D ||R^T R - I||_F`; "0 refusals" holds on the gates' synthetic keys only; real refusals printed with their cause (`pivot`, `kappa`, `cholesky`); G15 EXACT on the sheet's prescribed route |
| 3 | HO H3, BA H3, FE H4 | G6 cannot convict P6b | the clamp moves the first window to 17,764,645; the unclamped read is 2,071,040 bytes against 2,070,988 | fixed in section 8, G2 and G6: `cal_score.mjs`'s read log is checked, count EXACT; P6b lands 52 bytes below outer_val |
| 4 | HO H4, RE H6 | S32 is the traced architecture, not V6D's dense one, so ARCHITECTURE-15 reads the wrong control | V6D and DS share `gwd.wasm`, layout and reader (section 4) | fixed in sections 4 and 6: DS, the dense layout with every weight drawn, read through every rule; ARCHITECTURE-15 takes DS; S32 and V6Q32Z printed, labelled "lane GW's architecture" |
| 5 | HO H5 | K5 kills the key on SCHEDULE PERIOD-15 and on BLIND | K5's condition read against each line's words | fixed in section 11: K5 holds SCHEDULE NO-PERIOD with each floor named, and no write BLIND or UNRESOLVED. CHAIN is not added to K5: under H0 CHAIN reads VOID (section 1), which kills nothing |
| 6 | HO H6 | unresolved keys read as absence; BLIND gated on depth keys | the line orders against section 6's refused-key paragraph | fixed in section 6: a refused key makes its write UNRESOLVED, cause named, ahead of every absence word; BLIND is the write's own floor `a_w` on its carrier of record (row 24) |
| 7 | HO H7 | ARCHITECTURE-15 by first match hides an unshared V6D 15; the HA row disagrees with JOINT | the eight lines and the hypothesis table read side by side | fixed in sections 1 and 6: ARCHITECTURE-15 only when every V6D fifteen is shared; an unshared one takes its own word, the shared ones listed; HA's JOINT column reads ARCHITECTURE-15 when the fifteens are MIRROR-15 |
| 8 | HO H8 | RETURN's "the fits disagree" has no object | rule text | fixed in section 6: `K_f` per fit; the write stands when the least members of the 17 `K_f` agree, an empty set giving none |
| 9 | HO H9 | POSITION and TEXT get two answers; their GATE-RED lists disagree with section 8 and K1 to K3 | gate lists read against each rule | fixed in sections 6, 8 and 11: the gate preamble names which gates serve which rules; K1 to K3 name the six rules that read states; a gate red after run 0 leaves run 0's answers |
| 10 | HO H10 | G12's synthetic sets pass the confound and control steps | rule text | fixed in section 8, G12: synthetic sets and carriers are read with per-key and per-write words only, no CONFOUNDED or ARCHITECTURE step, no floor and no line |
| 11 | HO H11 | G2's log check runs before any host reads | order of section 10 | fixed in section 8, G2: run on each program's log after it reads (run 0, `cal_score.mjs`, `pe_cross.mjs` and G4's windows, `host_states.mjs` per set); P2 in a copy of `host_states.mjs` |
| 12 | HO H12, BA H10 | P10a is stopped by the sweep throw, never by the reconstruction bar | P10a on the Newton route converges and is refused by the residual, 0.70 to 13.2 | fixed in section 8, G10: the route is Newton's (row 26); P10a is the update without the transpose, refused by `skew(R^T M)`. The reviewers' sine flip is not taken: the Jacobi sweep it plants is no longer in the instrument |
| 13 | HO H13 | P4b changes 191 values a state, not 192 | row 0 starts at 0 under both strides; largest index read 37,439 | fixed in section 8, G4 and section 19: P4b lands 191 values at write 2, the total printed |
| 14 | HO H14, FE H6 | G5 names no wasm-tools version; nothing installs it | 1.263.0 and 1.264.0 both rebuild `kernel.wasm` (279,697 bytes) and `gw.wasm` (5,518 bytes) byte for byte here | fixed in the stake block, sections 8 (G5), 10 (step 0) and 17 (d): 1.263.0, installed at step 0, printed and checked by G5 |
| 15 | HO H15, BA H9 | TEXT's SE treats pairs and windows as independent | on synthetic story text the group SE matched the replicate spread (0.88 to 1.12), the binomial did not (1.46 to 5.20) | fixed in section 6, TEXT: SE over the 16 groups with Student t at 15 degrees of freedom, `t_T = 4.2896`. The holes reviewer's window SE is not taken: its spread was 0.88 to 1.84 |
| 16 | HO H16 | G13 names keys where its rules read states; mixture without proportion; the period-7 control | G13's cases on fitted keys over 17 fits (ratios within 2e-4) | fixed in section 8, G13: states made as G12's, seed `0x4B42473133535441`; 48 planes at 120 and 48 at 72; TEXT must read TEXT-PERIOD(7, 14, 21, 28) |
| 17 | HO H17 | the memory sentence mixes offsets and an absolute end | addresses recomputed | fixed in section 3: every address absolute, `CORE` at `0x260000`, end `0xCF0000` = 207 pages |
| 18 | HO H18 | SCHEDULE's test count is wrong; the dip at `t = 254 - p` reads a key that does not exist | count: 12 x (7,600 + 7,568) = 182,016 | fixed in section 6: `z_S = 5.3096`; the dip is false at `t = 254 - p` |
| 19 | HO H19 | the resources paragraph leaves out the lag twins and the depth keys' second file | memory counted per worker | fixed in section 10: no lag twins; depth keys read two files side by side; 1.83 GB a worker, 7.3 GB for four |
| 20 | HO H20 | G7's `d(K, PE)` is undefined and reuses `d` | rule text | fixed in section 8, G7: `e(K, PE)`, the maximum over 32 windows, 256 positions and 256 logits |
| 21 | HO H21 | "S32's same write reads the same" names no word | rule text | fixed in section 6, ARCHITECTURE-15: shared, unshared and unpaired defined by the period DS states at the same place |
| 22 | HO H22 | depth keys' positions, confound, unit range and the 48 behind `z_D` unstated | rule text | fixed in section 6, DEPTH: pooled positions at stride 8; no confound; `w = 1..7`; 42 = 7 x 3 x 2, `t_D = 6.1313` |
| 23 | HO H23 | the twin's unit unstated; its shift crosses quarters | the maps checked to be involutions inside each fit | fixed in section 5: in-fit involutions for quarter, group and full fits; the twin is a printed noise reference with no unit and no word |
| 24 | BA H2 | CHAIN's `chi` is biased by fit noise | `chi` broke a holding chain at `c` 0.9 and 0.8 and missed the reversed chain at `c <= 0.6`; `e_t` holds at 1, 0.98, 0.9 and breaks reversed at least z 46.6 | fixed in section 6, CHAIN: `e_t`, the antisymmetric share of `C^T M` over disjoint quarters, read where `beta_t >= 10 f_w`, VOID elsewhere. The reviewer's noise-matched synthetic grid is not taken: the carrier of record on the write's own states answers it (M-PLANT-OBS) |
| 25 | BA H4 | no detection floor for SCHEDULE; BLIND at a different noise | four additive carriers on eight stand-ins read their words at `a = 16`; floor 1 to 1/4 | fixed in section 8, G12: the carriers of record `x + a r_w v_t` on every read write of V6D and DS, ladder {16, 4, 1, 1/4, 1/16}, gate at 16, floor `a_w`, BLIND when `a_w > 1`. The reviewer's noise-matched synthetic grid is not taken (M-PLANT-OBS) |
| 26 | BA H5 | the eigen route errs as `kappa^2 u`; G10 and G15 assume orthogonality | eigen route erred 3.1e-4 at `kappa = 2^20`, NaN at `2^30`; Newton within `(4 D + kappa) u`, at most 9 inversions; one-sided Jacobi `3.3e8` to `7.3e8` a key | fixed in section 7: Newton's iteration with Byers-Xu scaling, exit by change, throw after 20 inversions, refusal at `kappa_est > 2^44`, `e_R` per key. The reviewer's one-sided Jacobi is not taken: at its cost the plan passes the cap (1.9e14) |
| 27 | BA H6, RE H2 | the twin cannot fail and cannot read a 15 | PERM reads `P_w = 0` on every synthetic set and 15 under P12-perm | fixed in sections 5, 6 and 8: PERM, a seeded permutation of positions (`0x4B45595045524D31`), decides; plant P12-perm; the twin is printed (G16). The relational reviewer's shift of 512 windows is not taken: in-fit involutions keep every pair inside its fit, and the sheet's twin maps are these |
| 28 | BA H7 | `s_w` is `2^(1/2)` times the null spread of delta | variance algebra in section 6 | fixed in section 6: `s_w = 1.4826 median |nu| / 2^(1/2)`, the derivation stated, in the per-quarter bracket form of the sheet |
| 29 | BA H8 | DEPTH's unit is a median of 8 or 12 values | group-pair t held its t_7 tails at four noise ratios (3,000 pairs each) | fixed in section 6, DEPTH: Student t over the 8 disjoint group pairs, per test, `t_D = 6.1313`. The reviewer's simulated quantile is not taken: the per-test t needs none |
| 30 | BA H11 | the Haar bound's law is not constructed; `|tr R| > 12` left out | sixteenth moment `15!! = 2,027,025`, exact at order 16 | fixed in section 6: the order hypothesis constructed, the law named as not; 0.0057 and 0.0030 with `1.1e-11` a key added; fitted keys held by the 17 fits |
| 31 | BA H12 | "p is the nearest whole period" holds for one angle | 89 + 7 slow planes read 15 (0.244), 88 + 8 none (0.282), 91 at 72 with 5 at 50 read 5 | fixed in section 6, the half-step rule, and G13's cases |
| 32 | BA H13 | three words name the wrong quantity | rule text | fixed: G7's `e`; "unbiased when the expected fits are equal" (section 5); counts 7,600 and the dip at `t = 254 - p` (row 18) |
| 33 | RE H1 | the beat carrier's key is `G_(t+1) P G_t^T`, not `G_t` | cross-term identity to 8.5e-16; at large `a` the key is `polar(B_(t+1) S_0 B_t^T) = G_t` | fixed in section 8, G12: the additive carrier `x + a r_w B_t v_0`, its cross-covariance formed exactly from `Y_t` and `S_0`. The reviewer's carrier from write 0 is not taken: write 0 enters no key |
| 34 | RE H3 | CHAIN-HOLDS breaks under a mild nonlinearity | NL-BEAT `tanh(1.2 R x) / 1.2 + 0.1 e` holds; at 0.3 VOID; the attenuation ratio broke a holding chain at 198 to 240 of 240 positions | fixed in section 6, CHAIN: `e_t` with the floor `e_min = sin^2(0.1)`; NL-BEAT in G12. The reviewer's attenuation ratio `r_t` is not taken (seed 404) |
| 35 | RE H4 | no reliability floor; the expected answer is the noise answer | the floor reads on the carrier of record at the write's own rms | fixed in sections 6 and 8 (G12's floor, BLIND, CHAIN's VOID). The reviewer's G16 UNREAD gate is not taken: G16 prints the twin ratio and decides nothing, and the floor on the carrier of record decides |
| 36 | RE H5 | MIRROR-15 reads only spectra and a repeat | SYN-TWIST keeps the lag-5 spectra and reads `V^g_w(5)` 63 to 946 | fixed in section 6: `V^g_w(5)`, the pairwise-distance count under the shift by 5 against the shift by 15; section 2 states what it sees. The reviewer's fitted `Q` is not taken: the turn's fit is quadratic in `Q` with no closed form; the count needs none |
| 37 | RE H7 | which `wpe`, which write 0, which "same" | rule text | fixed in section 6, Confounds and ARCHITECTURE-15: each set against its own `wpe`; write 0 enters no key; "same" is the period |
| 38 | RE H8 | wording: ORDER and RETURN's joint; delta's bias; DEPTH's positions; DEPTH as a control; the basis; the composed key | each item read against section 2, 5, 6 | fixed: ORDER and RETURN named not measured (section 2); "unbiased when the expected fits are equal" (section 5); DEPTH's positions and "a prediction on v6" (section 6); G17 (section 8); the composed key printed, deciding nothing (section 2). The reviewer's note that G17 convicts P15 is not taken: `tr(A B)` is unchanged by one conjugation, so G15 keeps P15 and G17 has P17 |
| 39 | FE H2 | the refusal bar `2^-40` admits keys the tolerances reject | Newton's error within `(4 D + kappa) u` to `kappa = 2^44` | fixed in section 7: refusal at `kappa_est > 2^44`, the route's bound and `e_R` per key. The reviewer's `2^-32` bar is not taken: under Newton the error stays inside its bound to `2^44` |
| 40 | FE H3 | a refused key has no answer word | rule text | fixed in section 6: a refused key's write reads UNRESOLVED on every rule that reads it, its cause named; synthetic refusals turn the gate red |
| 41 | FE H5 | section 10 states no total | the cost model per part | fixed in section 10: at most 9.8e13 multiply-adds under 1.0e14, forward passes 3.49e13 apart, seven choices that hold it; each part prints its counts |
| 42 | FE H7 | `new_files` omits files the stake builds | paths listed | fixed in sections 7, 8 (G0) and 19: every new file under `engine/kernel/key_beat1/`, the referee files and the list file; `engine/kernel/build.sh` a changed file |
| 43 | FE H8 | G15 reads files the disk has no room for | 8,858,370,048 bytes at step 2, before any set | fixed in section 10, Disk: the eleven synthetic files written at step 2, read, compared and deleted before V6D's states; labels that name no schedule; schedule files `A.sched` to `H.sched` |
| 44 | FE H9, SN N3 | the text's source is not named | URL, size and sha256 against RATCHET's two preregistrations | fixed in section 5: the dataset `roneneldan/TinyStories`, fetched at run 0 when absent; G2 refuses other bytes |
| 45 | FE H10 | "its 16 pins" | `engine/kernel/gate_gw/STEP3_RECORD.md` line 16: 61 rows | fixed in section 8, G3: the eight live families, 61 rows |
| 46 | FE H11 | "unchanged" describes a copy | rule text | fixed in section 3: the copy re-states the lane's functions at the dense index; G4 convicts a drift |
| 47 | FE H12 | the cited lines of the exporter carry no name map | RATCHET at `8e3ae80`: path1.py lines 36 to 43 | fixed in section 4: the name map cited at path1.py lines 36 to 43, the layout at abg_export.py lines 58 to 67 |
| 48 | FE H13 | RETURN's pooled position range unstated | rule text | fixed in section 6: stride positions with `t <= 255 - k` |
| 49 | SN N1 | section 17 routes process items to the research lead | the lead's ruling of 2026-12-21 | fixed in section 17: positions (a) to (f) taken in the stake. Position (c) is not the note's "read with the rest, `t = 1..254`": a per-quarter key below 193 distinct prefixes is refused (row 1), so per-quarter keys start at `t_0` by rule and pooled keys at 1, stated once for every key family and given to the sheet's scripts as `--tlo` |
| 50 | SN N2 | the sheet is not written | `conformance/omega/KEY_BEAT1_SHEET.md` written with this mend | fixed in sections 9 and 18: the sheet written now, its sha256 recorded at the freeze, G0 holding the Node binary the blind author logs. Draft 2 matches it: Kabsch's sign by 100 inverse-iteration steps on the Cholesky factor of `sym(R^T M)`, refusal cause `cholesky`; the chain's left fold of 14 products; the full fit from the group sums plus `n_g (b_g - b)(a_g - a)^T`; delta in the per-quarter bracket form; schedule files of `3 x 3` blocks or one full matrix |
| 51 | SN N4 | section 18 leaves out two steps | rule text | fixed in section 18: the design files copied at the freeze; the comment on RATCHET issue 43 after the independent read, its text before the research lead first |
| 52 | SN N5 | the return carriers swamp the states | rule text | fixed in section 8, G12: the gate at `a = 1,024`; the same carrier at 32 and 1 printed |
| 53 | SN N6 | the twin is not in G15's list | G15's list | fixed in section 8, G15: twin keys, PERM and G12's sets compared EXACT; bars, lags and shifts are the sheet scripts' command-line parameters, and the instrument applies every answer word to the blind author's numbers |

### Mend 2: every hole and its fix

Two independent reads of draft 2 (`conformance/omega/key_beat1_prefreeze/READ_OF_MEND_1_A.md`, 7 holes, 1 blocking;
`READ_OF_MEND_1_B.md`, 14 holes, 3 blocking; both "fix first") are committed at
`6491c22f030f66c3766cf7e32800a8d4eb42e521`. Lens: A the first read, B the second, each with its numbered holes and
its "What is missing" items. Every check ran on synthetic matrices, tables and draws only (section 12 item 9).

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| 1 | A1 | the polar unit is counted at `9 D^3`; the sheet's augmented inversion costs `1.49 D^3`, so the plan is 1.18e14 over the cap | the in-place Gauss-Jordan counted from its steps: `D^3` multiply-adds and `D` divisions (synthetic, `D = 192`, condition number 1 to `2^40`); the cost model rerun on the sheet's routes (section 12 item 9) | fixed in section 7 and the sheet, section 5.1: the inversion in place, `D^3`; the limit of 10 inversions, cause `newton`; section 10: `P = 92,832,448` derived term by term, 620,089 polar factors, total 9.52e13 under 1.0e14. The program is cut to hold it, never the cap: the ladder {16, 4, 1}, the isotropic family's two carriers printed, S32 and V6Q32Z at writes 1, 6 and 12, six CHAIN cases |
| 2 | A2 | `P` stated two ways (7.99e7, 8.0e7, 8.37e7) and Kabsch's term two ways | section 10's terms summed by hand | fixed in section 10: `P` stated once, Kabsch's 100 steps included on every key, `3,854,592` |
| 3 | A3 | G15 exact on one Node binary's math functions; the binary is not named | `node --version` and `sha256sum` in this container | fixed in section 8, G0 and G15: Node v22.23.5, the binary's sha256 recorded by G0 (`561c10bc...` at the mend); the operator runs the blind author's scripts on that binary; G15 red on another |
| 4 | A4 | CHAIN's expected word is VOID and no kill covers a VOID; JOINT's end when CHAIN is VOID | the lines of section 6 read: JOINT reads CHAIN only at a mirror write | fixed in the stake block and section 1: CHAIN expected "any (read at W)"; section 1 and section 11, K5: no line of H0 turns on CHAIN's word, JOINT reads NO-BEAT with no mirror write |
| 5 | A5 | the floor is read on additive carriers; the model's own noise is outside it | rule text; the carriers' algebra (each carrier key holds the write's own states) | fixed in section 6, SCHEDULE, "What the floor covers": every carrier key holds the model's own dynamics and noise; BLIND reads the keys, not the residual; no beat in another form is covered; K5 states additive components only |
| 6 | A6 | the sheet states the statistics of the rule under test | the sheet searched for any word naming what a rule decides: none | fixed in section 18: the sheet defines the quantities the rules read, not the rules, the bars or the answer words; the sheet's definitions are kept, since G15 compares those quantities |
| 7 | A7 | the audit tools do not recount `P` | both tools read | fixed in section 10: the count's source named (the sheet's routes, sections 4 to 11); every part prints its counts and inversions at run, and a differing count stops the run |
| 8 | A missing 1 | the cost at 20 inversions, and how many keys take more than 9 | the cost model at 9, 10 and 11 inversions on every key: 9.07e13, 9.52e13, 9.97e13 | fixed in sections 7 and 10: the limit is 10, the total is counted with every key at it; each write and kind prints its count of keys at each inversion count 2 to 10 |
| 9 | A missing 2 | G17's and the blind author's G15 runs are not in the total | the cost model's rows | fixed in section 10's table: G15 4.25e12, G17 2.07e12 |
| 10 | A missing 3 | JOINT's answer when CHAIN is VOID | the JOINT rule | fixed in section 6, JOINT, and section 1: VOID at an unshared mirror write prints CHAIN's word and cause; with no mirror write JOINT reads NO-BEAT whatever CHAIN reads |
| 11 | A missing 4 | the binary and its version for G15 | as A3 | fixed with A3 |
| 12 | A missing 5 | a line saying BLIND reads the key and not the residual | as A5 | fixed with A5 |
| 13 | B1 | POSITION's row-permutation null whitens a coloured table, so a trained `wpe` lists spurious periods | synthetic `256 x 192` tables, 3,100 draws each: row permutations list periods on 20 of 20 `1/f` tables; phase-randomised surrogates keep the periodogram and so miss the cosine once tapered (0 of 2) and list 7, 10, 15 untapered; smoothed-spectrum surrogates with the taper list (15) alone on the cosine (3 of 3) and on a cosine in `1/f` (3 of 3), and nothing on 30 `1/f`, 10 `1/f^2` and 30 Gaussian tables | fixed in section 6, POSITION, and the sheet, section 10.1: the taper and the smoothed-spectrum surrogates, the family figure restated on that null; G13 adds 20 `1/f` tables (at least 18 of 20 WPE-NO-PERIOD) and a cosine in `1/f`, with plants P13b (no taper) and P13c (row permutations); stake S-POS. The reader's phase randomisation is not taken: it keeps the power the rule reads, so no line can pass it |
| 14 | B2 | the floor covers an isotropic additive beat, and the text claims more | isotropic and shaped carriers on five anisotropic stand-ins (`D` 48 and 192): the isotropic BEAT reads PERIOD-15 at `a = 16` on four; the shaped carriers read their four words at 16 on all five, floor 1 on four | fixed in section 8, G12: a shaped family (four carriers, block scales from the state's spread) beside the isotropic one (two, printed); both floors printed per write; section 6: BLIND on the shaped floor `a'_w`; K5 and section 16 reworded to the components the carriers cover; each write's largest variance share printed. BLIND on the larger floor is not taken: the isotropic carrier misreads on anisotropic states at every rung, so the larger floor would read BLIND for a fault of the carrier |
| 15 | B3 | K5 and the surprise name the outcomes the table says least about; nine rows have no consequence | section 1's rows against section 11 | fixed in section 11: one consequence per row; MIRROR-15 at an unshared write named a surprise with BEAT-SPLIT (HN) and with VOID (HV), BEAT-HELD the strongest; K5 keeps its lines |
| 16 | B4 | CHAIN's expected word for H0 has no support | the reader's argument: under H0 positions are read and chains break, or not; either word leaves JOINT NO-BEAT | fixed in the stake block and section 1: "any (read at W)"; the sentence dropped |
| 17 | B5 | BEAT-SPLIT's gloss is not the algebra's: a step with a stretch breaks the chain with no other dynamics | the chain's algebra in section 6 | fixed in section 6, JOINT: the gloss names a step that is not a rotation and a beat beside other dynamics. Kept without SYN-NONISO in G12: its CHAIN word has no paper value in this mend, and a gate case without a paper landing is a plant that cannot be checked before the run (M-PLANT-OBS) |
| 18 | B6 | the shape count reads lags 1 to 4; the claim is every pairwise distance | 13 BEAT and SYN-TWIST reads at `Kg = 14`, `D = 48`: BEAT 0 of 3,241, SYN-TWIST 2,942 to 3,026 (section 12 item 9) | fixed in section 6, SCHEDULE: `Kg = 14`, 3,241 pairs at `t_0 = 1`; the reading above section 1 says "up to 14 positions apart"; S-SHAPE's rows on it; the sheet's `--Kg` |
| 19 | B7 | the comparators absorb a smooth drift and bias both counts toward MIRROR-15; no G12 set tests it | drift times BEAT, SYN-MOVED and SYN-TWIST at rates 0.003, 0.01, 0.03 (`D = 48`): undetrended SYN-MOVED-DRIFT reads `V_w(5) = 0` at 0.03, detrended 5; every drift set keeps `V^g_w(5)` above 0 | fixed in section 6, SCHEDULE: both series detrended by a running median of 15; section 8, G12: SYN-MOVED-DRIFT and SYN-TWIST-DRIFT must read PERIOD-15, and SYN-BEAT-DRIFT's word is PERIOD-15 |
| 20 | B8 | the cap guard is wrong | the cost model with `P` set free | fixed in section 10: the guard is `P <= 100,525,291`, one more inversion on every key and no more |
| 21 | B9 | the forward-pass total 3.49e13 has no derivation and does not reproduce | the eight parts summed: the reader's 2.22e13 leaves out G6's plants and R64 | fixed in section 10: the total derived part by part |
| 22 | B10 | RETURN's `def(k)` is undefined between two readings | rule text | fixed in section 6, RETURN: `def(k) = D - tr R_k` and `def_w(k)` with the lag-`k` key's own scatter; "with that fit's `R_1`" deleted; the sheet gives `def_1` and `defw_1` per lag key |
| 23 | B11 | S32 and V6Q32Z cannot read SCHEDULE's last two words without a floor | rule text | fixed in section 6, ARCHITECTURE-15 and the closing paragraph: their writes with `P_w` 0 or 1 read UNFLOORED |
| 24 | B12 | three lines hide a word: ARCHITECTURE-15 above CONFOUNDED(15); JOINT's VOID hides CHAIN's cause; BREAKS on one break with most positions unread | rule text | fixed in section 6: "CONFOUNDED(15) at:" printed beside ARCHITECTURE-15 on ORDER, RETURN and SCHEDULE; JOINT's VOID prints CHAIN's word and cause; BREAKS needs at least half of `t_0..240` read, else VOID |
| 25 | B13 | DEPTH's expected word has no hypothesis row, mechanism or kill | section 3's layout: writes alternate attention and MLP | fixed in section 1: row HD with its DEPTH column and the mechanism; section 11: DEPTH-NOT-2 kills HD |
| 26 | B14 | every bar is written at `t_0 = 1`; other `t_0` gets a print, not a formula | the sums checked at `t_0 = 1`: 7,600, 7,568, 2,880, 3,241 | fixed in section 6, bars from counts: `z_S`, `z_C` and the pair counts as formulas in `t_0`, printed at run 0 |
| 27 | B missing 1 | G13's cases on disk beside G12's sets | the disk paragraph | fixed in sections 8 (G13) and 10: every G13 set and G12 CHAIN case written, read and deleted one at a time; G12's thirteen sets 10,468,982,784 bytes, 44.97e9 left free |
| 28 | B missing 2 | `Q^3 = I`: MIRROR-15 does not read the turn's order; `V^g_w(10)` not printed | rule text | fixed in section 6, SCHEDULE: `V_w(10)` and `V^g_w(10)` printed, both 0 for a turn of order 3; they decide nothing, and MIRROR-15 claims only what it reads (section 16) |
| 29 | B missing 3 | the share bar's margin over the carriers' rungs | the stand-ins' largest share below the carrier's period at every rung where it reads its word: at most 0.658 | fixed in section 6, bars from counts: the margin stated, 0.14 under 0.8 |
| 30 | B missing 4 | no amendment path for a refused key at a V6D write; a pre-state sample of refusals | rule text | kept: a refused key reads UNRESOLVED with its cause named and section 11 names any change after it an amendment committed alone. No sample of V6D's keys is counted before the states are written: a V6D key is a read of v6, and the gates read synthetic keys only |

### Mend 3: every hole and its fix

Two independent reads of draft 3 (`conformance/omega/key_beat1_prefreeze/READ_OF_MEND_2_A.md`, 8 holes, 2 blocking;
`READ_OF_MEND_2_B.md`, 12 holes, 6 blocking; both "fix first") are committed at
`84eae76acc9d5fe0039fc2efccebf4543898f3a3`. Lens: A the first read, B the second, each with its numbered holes and its
"What is missing" items. Every check ran on synthetic matrices, series, tables and draws only (section 12 item 10).

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| 1 | A1 | `tau_E` has no formula, and CHAIN's break bar rests on it | the bound derived from the keys' `e_R` through 14 products, with `||C^T M||_F = ||M||_F` exact | fixed in section 7, "The chain's tolerance", and quoted in section 6's read-and-break: `eps_C = max_q sum_(s=0..14) e_R + 14 gamma_D sqrt(D)`, `tau_E = 2 ((1 + eps_C)^2 - 1) max_q ||M_t^q||_F^2 / beta_t`; both printed per position; the sheet computes them (section 8) and G15 compares them EXACT |
| 2 | A2, B2 | the running median of 15 erases a lag-5 difference that stands on eight or more of the fifteen residues | synthetic series at ten times the bar: `V(5)` before and after reads 127/0 at 8 residues, 159/0 at 10, 111/111 at 7 (section 12 item 10) | fixed in section 6, "Spectra": the level `L_w`, the median of the **undetrended** `a_t`, with `E^r_w` and the removed medians printed, and MIRROR-15 needs `L_w <= 2 E^r_w`; a drift passes it and a level fails it; new stake S-LEVEL and plant P12-level in section 19 |
| 3 | A2, B2 | no G12 case carries a steady offset the detrend would erase | the sets read at `D = 48`, five seeds: SYN-OFFSET detrended `V_w(5)` 111 with median 2.3e-2 to 2.8e-2 against `2 E^r_w` at most 6.6e-8; SYN-FRAME-ODD 110 to 113 | fixed in section 8, G12: SYN-OFFSET (8 of 15 residues) and SYN-FRAME-ODD (10 of 15) added, both must read PERIOD-15; fifteen sets now, and SYN-MOVED named as the four-of-fifteen case; BEAT, SYN-TWIST and the three drift sets keep their words and their level |
| 4 | A3, B12 | the total is stated at 9.52e13 where the cells sum to 9.526e13, and the 11-inversion sentence fails a strict count | every cell recounted strictly (a multiply, a divide, a root and an unfused add each one): `P = 93,201,088`, `PHI = 6,887,067` | fixed in section 10: the convention stated, the total **is** the sum of the table's cells, 8.8509e13, 11.5 % under the cap; the guard `P <= 117,145,873`, three further inversions; at 11 inversions on every key 9.2012e13, under the cap, so the sentence stands as counted |
| 5 | A4 | the 479,881 polar factors and the fits are not itemised | the cost model run per part and per read | fixed in section 10's table: a polar-factor column per part with the keys of each read named in it, and the per-write terms stated in the text (SCHEDULE 12,192, CHAIN 11,520, RETURN 6,732, DEPTH 187, shaped floor 97,536, isotropic 48,768, twins 1,536, CHAIN's carrier gate 11,520) |
| 6 | A5 | memory leaves out the carriers' `a`-free terms and the order the carriers are read in | the matrices counted at 294,912 bytes each | fixed in section 10, Memory: 8,244 matrices, 2.43 GB a worker including one carrier's two `a`-free terms, 9.73 GB over four workers; the carriers read one at a time, their terms dropped before the next; SYN-TWIST's dense `B_t` 75 MB named |
| 7 | A6 | disk leaves out the JSON lines and the build directories | the sheet's output format at about 8 KB a key line, 479,881 key lines; the referee and `wasm-tools` builds | fixed in section 10, Disk: 4.0e9 bytes of lines kept to the end, 3.0e9 of build directories deleted after G4, G6 and G7; the peak is step 2's fifteen sets with both, 19.1e9, leaving 36.3e9 free |
| 8 | A7 | G17's scope is stated two ways (three writes and five) | section 8's G17 against section 10's table | fixed in section 10's table: "the three writes 1, 6 and 12 turned", matching section 8 |
| 9 | A8 | the count of keys over 9 inversions is not an expectation, and `2^40` to `2^44` is unmeasured | the route run at `D = 192`, three seeds a condition number | fixed in section 7: 9 inversions at `2^40` to `2^43` (error at most 0.249 of its bound), at `2^44` two seeds refused with cause `kappa` and one at 9; no key at or below the refusal bar took ten; a `newton` refusal reads UNRESOLVED and any rule change after it is an amendment committed alone |
| 10 | A missing 1 | `tau_E` as a printed quantity in the sheet | the sheet's section 8 | fixed: the sheet prints `epsC_t^q` and `tauE_t` beside `e_t`, and G15 compares them EXACT |
| 11 | A missing 2 | a G12 case with a steady offset and the printed level of the removed median | as row 3 | fixed in sections 6 and 8 (rows 2 and 3) |
| 12 | A missing 3 | a per-part table that rebuilds the polar factors, the fits and the cells' sum | as rows 4 and 5 | fixed in section 10 |
| 13 | A missing 4 | the carriers' `a`-free terms in memory, the lines in disk | as rows 6 and 7 | fixed in section 10 |
| 14 | B1 | POSITION's null draws every column alone, and a trained table's columns move together | the per-column null on tables of a few shared curves listed a period on 20 of 20 (3 curves) and 18 of 20 (8 curves); the score-series null on 0 of 150 | fixed in section 6, POSITION: the null is drawn on the table's own score series `A = U S` (the read is invariant under `V`), the component count printed; measured rates in section 12 item 10; plant P13d in G13 convicts the per-column null |
| 15 | B3 | the hypothesis table's columns do not follow the lines they name, and reachable outcomes match no row | the three unmatched outcomes traced through section 6's lines | fixed in section 1: a sentence says how a row is read (H0, HM, HN, HV, HS need every column; the rest one named rule, with its keys or writes); CHAIN's column is "any" on HM, HN and HV and JOINT's on HS, HP, HO and HB, with the three outcomes B names worked through in the text |
| 16 | B4 | MIRROR-15 where CHAIN is VOID is the regime in which the beat is not separated from a covariance schedule | section 16's SYN-SIGMA at `c = 0.3` | fixed in section 6, JOINT line 4, and section 11, HV and HN: the weak-pairing regime named, SYN-SIGMA at `c = 0.3` cited, and the write's `beta_t` against `f_w` and its lag-1 keys' cross-quarter `m` printed beside the word; section 16 states it |
| 17 | B5 | K5's scope reaches past the carriers G12 reads, and names no floor for ORDER and RETURN | the carriers' own form read off G12 | fixed in section 11, K5: the kill covers an additive component of the four carriers' form only (Lean's beat or its three variants, per-block angles in `[pi/8, 3 pi/8)` from the stated seed, `v_0` Gaussian), shaped at `a'_w s_b` or isotropic at `a_w r_w`; ORDER's kill is of a key that returns by the half-step rule, RETURN's of a carrier at or above the printed least amplitude |
| 18 | B6 | G13 passes POSITION's null at a false-listing rate ten times the stated family level | the binomial at 150 tables: "at most 6" passes a rate-0.1 rule with probability 0.0056 and a rate-0.0097 rule with 0.9993; draft 3's "18 of 20" passes the lax rule with 0.677 | fixed in section 8, G13: 150 null tables, 50 of each kind, at most 6 listing, with both probabilities stated; S-POS restaked on the share with the bar 0.0433 |
| 19 | B7 | POSITION and TEXT have no detection floor, and no plant on V6D's own `wpe` | the rule read | fixed in section 6, POSITION: a line of the table's own rms added to copies of V6D's and DS's tables at `a` = 0.3, 0.1, 0.03, the least `a` at which the list is (15) alone printed at run 0; section 16 states no absence below it. TEXT keeps no floor: its lags are read on bytes, and the judges' disclosure already names the lags it reads |
| 20 | B8 | P12-floor's pass condition reads three ways, and its landing is calibrated off V6D | the plant's landing at the read at `1/4` against the stand-ins | fixed in section 8, G12: the plant is the carrier zeroed at every rung, one pass condition — the plant's floor reads 64 — and draft 3's underscaled plant dropped, with the reason; S-FLOOR's table in section 19 follows |
| 21 | B9 | first match hides a word at another write | the lines of section 6 | fixed in section 6, ARCHITECTURE-15: every line that reads a fifteen prints three lists of keys or writes, empty or not — "CONFOUNDED(15) at:", "UNRESOLVED at:", "BLIND at:" |
| 22 | B10 | HO and HS say "killed" with no write named | section 11 read | fixed in section 11: HS kills the mirror at those writes and at those writes only; HO kills the fifteen at the writes or keys that read the other period, and K5 is the only kill of the whole key |
| 23 | B11 | HD's expected word has a mechanism for the kinds, none for the match across blocks | the layout's own counter-case: a small sublayer write gives a polar factor near the identity at every `w` | fixed in section 1: the counter-case stated with its word DEPTH-NOT-2(1), and the sublayer-to-state variance ratio `g_w` printed per write beside DEPTH's word |
| 24 | B12 | the total's source expression does not reproduce its value | as row 4 | fixed in section 10 and the numbers block: the expression is the table's cells and sums to 8.8509e13; the guard derived from it |
| 25 | B missing 1 | hole 1's tables (3 and 8 shared curves, with and without the line) and plant P13d | the three kinds read at 3,100 surrogates | fixed in section 8, G13: the three kinds among the 150 null tables, a line table of amplitude 0.3 in a 3-curve table, and P13d (the per-column null on five 3-curve tables) |
| 26 | B missing 2 | SYN-FRAME-ODD, its landing on paper, and the level condition in section 6 | as rows 2 and 3 | fixed in sections 6 and 8 |
| 27 | B missing 3 | a sentence for the table's reading and the CHAIN column of HM, HN and HV | as row 15 | fixed in section 1 |
| 28 | B missing 4 | what the shaped carriers do not cover in K5, and RETURN's floor in K5's text | as row 17 | fixed in section 11 |
| 29 | B missing 5 | POSITION's detection floor on V6D's `wpe` | as row 19 | fixed in section 6 |
| 30 | B missing 6 | what DS's own G12 gate failing does | the gate's scope read: it runs on every read write of V6D and DS | fixed in section 11, K3: a gate failure on DS turns the six rules GATE-RED for V6D too, and the text says it is chosen, with the reason (the carrier gate is the floor of the whole read) and the failing set and write named in the results |

### Mend 4: every hole and its fix

Two independent reads of draft 4 (`conformance/omega/key_beat1_prefreeze/READ_OF_MEND_3_A.md`, 8 holes, 2 blocking;
`READ_OF_MEND_3_B.md`, 9 holes, 1 blocking) are committed at `cbae9cd31ce81a112c7eabd71c1bddfc51423e5c`; draft 4 is
`c6d46992c632c4c090a841a695b21a8a2defcdec`. Lens: A the first read, B the second, each with its numbered holes and its
"What is missing" items. Every check ran on synthetic matrices, series, tables and draws only (section 12 item 11).
Nothing of the program was cut: the recount and the added sets hold the total at 9.3546e13, 6.45 % under the cap.

| # | lens | the hole, in a few words | checked how | action: fixed where, or kept why |
|---|---|---|---|---|
| 1 | A1 | `tau_E` is called a bound and derived as a tolerance: mean `beta_t` for three ratios, `e_t <= 1` unproved, `gD sqrt(D)` a product, `e_R` used for `det = -1` keys | a 64-bit-mantissa reference on 11 synthetic chains, 660 keys | fixed as a bound (the reader's option b), in section 7 "The chain's tolerance", section 6 CHAIN and the sheet's section 8: per-product rounding `gD D`, the error of each ratio with its own `beta_m`, the divisor `min beta_m`, no `e_t <= 1`, Kabsch's term `e_K` on `det = -1` keys; measured chain error at most 0.33 of `eps_C`, `e_t`'s at most `2.7e-6` of `tau_E`; `det = -1` chains read `tau_E` 0.03 to 0.29 or `+inf` and are left out of the read (VOID), `det = +1` chains `8.2e-9`; G15 compares `tau_E`, `delta_t`, least `beta_m` EXACT |
| 2 | A2 | the numbers block holds draft 3's and draft 4's figures beside section 10's | the block's values against section 10 | fixed in section 19: the block holds only this draft's figures (490,041; 97,738,294; 7,400,772; 105,139,066; 9.3546e13; 110,909,198; 33,078,144; 3.1440; 1.031; disk); superseded figures stand only in these history rows |
| 3 | A3 | the sheet cites "eR of 5.5" | the sheet's section 8 | fixed: the sheet's composition tolerance cites `e_K` of 5.4, which is `e_R` of 5.3 on a `det = +1` key |
| 4 | A4 | Jacobi's sweep count and a table that does not converge | one-sided Jacobi on four kinds of synthetic table: 11 sweeps, the last rotating nothing | fixed in the sheet's 10.1 (the count includes the last empty sweep; a thirtieth sweep that rotates refuses the table, cause `jacobi`) and in section 6 POSITION (UNRESOLVED, cause `jacobi`, ahead of every period word) |
| 5 | A5 | disk leaves out G17's f64 copy and the `--keys` files, and the outputs exceed 4.0e9 | every holding counted at its largest | fixed in section 10, Disk: G15's eighteen sets one at a time, G17's copy two writes at a time (3.22e9), the key files one write at a time (1.58e9), outputs at most 4.1e9; step 3's peak 19,368,577,280 bytes, 5.52e9 above 30e9 bytes free |
| 6 | A6 | section 12 items 7 and 9 quote floors from draft 3's ladder | the ladder's rungs against the items' readings | fixed in section 12 item 9: on {16, 1, 1/4} item 7's floors read 1 and 1/4 as written, item 9's five read 1 on four and 16 on one |
| 7 | A7 | Kabsch's claim states no convergence condition | 3,000 cross-covariances of independent windows at `D = 192`: 1,508 with `det M < 0`, least ratio 1.038 | fixed in section 7 "Kabsch's convergence, certified" and the sheet's 5.4: a gap certificate (Cholesky of `B - sigma I` at factors 2, 1.25, `1 + 2^-5`) printed per key; a key whose gap fails at `1 + 2^-5` is refused, cause `kabsch`; `s_v` and `e_K` printed; plant P10c (stake S-KABSCH) |
| 8 | A8 | the cost rows follow a convention the text does not state in full | each term recounted from the sheet's routes, the Householder steps instrumented, QL counted on twelve synthetic keys | fixed in section 10: the update at 4 an entry, skew `3 D^2`, `H` `2 D^2`, Householder 5,990,890, QL budget `2 x 704,941`, Jacobi at 30 sweeps a table, Kabsch's certificate on every key, the fit terms term by term; `P = 97,738,294`, total 9.3546e13 |
| 9 | A missing 1 | a term-by-term cost table for fits, chains and statistics | as row 8 | fixed in section 10, "The fit terms" |
| 10 | A missing 2 | the `tau_E` status line | as row 1 | fixed: `tau_E` is a bound, its four steps stated in section 7 |
| 11 | A missing 3 | Kabsch's gap condition and the printed gap | as row 7 | fixed in section 7 and the sheet's 5.4 |
| 12 | A missing 4 | a sweep convention and a non-convergence cause | as row 4 | fixed in the sheet's 10.1 and section 6 |
| 13 | A missing 5 | a cleaned numbers block | as row 2 | fixed in section 19 |
| 14 | B1 | CONFOUNDED(p) at a period other than 15 has no row in the hypothesis table | section 6's lines traced for every reachable word | fixed in section 1: row HC, the reading sentence names it, and every word of every line has a row; section 11 states HC's consequence (the period is the table's or the text's, the fifteen neither read nor killed there, K5 does not fire) |
| 15 | B2 | the level bar `2 E^r_w` sits 84 times above `L_w`'s spread and passes an isometry twist; no set holds a level with a drift | BEAT, the twist at five sizes, SYN-OFFSET with and without drift, P12-level, at `D` 48 and 192 | fixed in section 6: `L_w <= z_L Lse_w`, `Lse_w` the median's sampling spread off the comparator; G12 gains SYN-ISO-TWIST (`||Z||_F = 0.01`, reads 8.0 to 26.6) and SYN-OFFSET-DRIFT (counts carry it, `V_w(5)` 16 to 22); section 16 states the limit: a twist at `||Z||_F` 0.002 or less reads MIRROR-15; stake S-LEVEL |
| 16 | B3 | the counts' factor 2 is set on Gaussian noise | 90 reads of BEAT under Gaussian, Student-t 5 and Student-t 3 noise: both counts 0 on all, largest ratio 1.38 | fixed in section 6: a count's rate on a true beat derived at most `1.53 x 2^-nu`; the comparator's kurtosis printed; G12 gains BEAT-T5, which must read MIRROR-15 |
| 17 | B4 | the ladder {16, 1} has no rung below the state's own spread | the count of section 10 with the rung 1/4 and no isotropic family | fixed in section 8: ladder {16, 1, 1/4} of the four shaped carriers, the isotropic family dropped for the same count; K5 states the floor 1/4 or 1 |
| 18 | B5 | G13's 3-curve line sits at the edge of the rule's power, and the tables' construction is not in the text | 16 tables a kind at 3,100 surrogates: amplitude 0.3 on 3 curves 4 of 16, 0.5 on 3 curves 16 of 16 | fixed in section 8, G13: the construction written out; the 3-curve line read on twelve tables at amplitude 0.5, at least 8 of 12, with its power (0.961 at a rate of 0.83, 0.0095 at 0.3); stake S-LINE and plant P13-line |
| 19 | B6 | PERM is one permutation and its false-read rate is not stated | 100 permutations each of BEAT and SYN-TWIST on two seeds: 0 of 400 read 15 | fixed in section 8, G12: 200 permuted reads from one SplitMix64 state, G12 red above 2 reading 15; the sheet's section 13 takes `--perm-seed` and `--nperm`; stake S-PERM-RATE |
| 20 | B7 | no gate or plant tests ARCHITECTURE-15's shared, unshared and unpaired split | the lines run on pairs of G12's words | fixed in section 8: G12(arch), four pairs with their staked words, plant P12-arch (sharing read off DS's word), stake S-ARCH |
| 21 | B8 | K5 names SYN-13 among the variants it kills | K5 read | fixed in section 11: SYN-MOVED, SYN-13 and SYN-TWIST are the carriers that hold the read's other words, not beats K5 covers |
| 22 | B9 | the gate at 16 turns G12 red before a floor of 64 can be read | the gate and the plant read together | fixed in section 8: on a write G12 passes the floor is 1/4, 1 or 16; 64 is reached only by P12-floor |
| 23 | B missing 1 | a row for CONFOUNDED(p) | as row 14 | fixed in section 1 |
| 24 | B missing 2 | a level-with-drift set and an isometry-twist set | as row 15 | fixed in section 8, G12 |
| 25 | B missing 3 | a heavy-tailed state-noise set | as row 16 | fixed in section 8, G12 (BEAT-T5) |
| 26 | B missing 4 | the 3-curve and 8-curve tables' construction | as row 18 | fixed in section 8, G13 |
| 27 | B missing 5 | PERM's false-read rate | as row 19 | fixed in section 8, G12 |
| 28 | B missing 6 | a test of ARCHITECTURE-15 three ways | as row 20 | fixed in section 8, G12(arch) |
