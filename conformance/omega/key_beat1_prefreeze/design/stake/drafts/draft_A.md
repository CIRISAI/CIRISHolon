# KEY-BEAT-1 stake: does Plato's Key, fitted inside GoldWorm v6, have the beat's 15-step period?

DRAFT 1, not frozen. Written 2026-12-21 on branch `forward/key-beat1` (from `main` at `5c405b3f0`), step 3 (Stake) of
a forward study run by `PROCESS.md`. **Nothing in this file has been built or run.** No weight of GoldWorm v6 was loaded
into running code, its position table was not read, no state was computed and no forward pass was made; no sealed record
was opened. Its arithmetic is on its own definitions and on synthetic random matrices (section 12).

Audit dating: the audit reads a file's first dated freeze mark as its date; this draft is audited as Frozen 2026-12-21,
so every check and misfit registered by that day applies. The freeze commit writes its date into `status:`.

## WHY THIS WORK

The research lead, 2026-12-21: "the question is if the platos key has a 15 step rotational period that mirrors the holon
kernel. Goldworm is the toy model, qwen 0.6 allows testing with a larger set of weights if appropriate, may require a
bespoke training tun" (cut off; read "run"). It serves the lead's earlier request: "test the goldworm kernel adapter with
different sets of weights against other inference options ... Use the study repo approach enhanced with the holon repo
forward tooling". KEY-BEAT-1 is the first of three campaigns. KEY-BEAT-2 reads Qwen3-0.6B, whose 28 layers hold 15 steps
of depth and whose rotary pair 4 has a period of 14.90 positions, a confound its own stake answers. KEY-BEAT-3 is the
bespoke training run: new-seed GoldWorms, and the key between two models. Neither is staked here.

## The reading taken of the research lead's words (the lead can overrule any line)

- "Plato's Key" is the paper's own map (Cheng, Liu, Sul, Baig, Yau and Re, Hazy Research, 2026-11-25):
  `z_B = mu_B + s R (z_A - mu_A)`, `R = U V^T` from the SVD of the centred cross-covariance, reflections allowed, `s` the
  ratio of centred Frobenius norms, fitted in closed form in float64. Here both ends are states of one model, so `R` maps
  one 192-dimensional space into itself and its spectrum does not depend on the basis.
- "A 15 step rotational period" is read three ways, each a line: the key's own period (`R^15` near the identity, ORDER),
  the state coming back after 15 bytes (RETURN), and the key changing with position on a 15-step schedule (SCHEDULE).
- "Mirrors the holon kernel" is read as Step 2 of the spine (section 2): the 15 is a schedule, a 5-step frame turned by an
  order-3 turn, with one frame not carried to itself. SCHEDULE reads that object. The composed 15-step key is measured
  against the direct one (CHAIN), so the joint is measured and not inferred.
- "The goldworm kernel adapter" is lane GW. Dense v6 runs on it through a new dense MLP slot (section 4).

## The stake block

```
task: none on GANTT.md (no row holds lane GW or Plato's Key; open for the research lead)
experiment: kernel.key.beat1
registration: KEY-BEAT-1
status: DRAFT 1, not frozen
kind: READ (a learned model's fitted rotations read against the spine's schedule; no claim about nature)
kernel tier: lane GW with a dense MLP slot (hand-written WebAssembly on the lane's own leaves; spec written after the freeze, before any read), bit for bit with a Rust referee; the traced lane as committed for the control cores; no device tier
regime: one cloud container, x86-64, 4 processor threads, 15 GiB, no graphics device; nice -n 19, at most 4 threads; no time is taken or recorded
carrier: GoldWorm v6 (model.safetensors, 11,231,288 bytes, sha256 31729a9deb9160b045d399e2775c18972ab7ed7465eb8411b05eb801b3753521), read from RATCHET read-only
controls: S32 (lane GW's pinned core, every weight drawn) and V6Q32Z (v6's trained skeleton, a drawn object, gates zero), both through lane GW
text: TinyStories-valid.txt (19,447,282 bytes, sha256 94e431816c4cce81ff71e4408ff8d3bda9a42e8d2663986697c3954288cb38b4), outer_val [17,764,697, 19,447,282) only, 6,572 windows of 256 bytes
line.ORDER-BYTE.answers: GATE-RED | PERIOD-15 | CONFOUNDED | PERIOD-OTHER(p) | NO-PERIOD
line.ORDER-DEPTH.answers: GATE-RED | PERIOD-15 | CONFOUNDED | PERIOD-OTHER(p) | NO-PERIOD
line.RETURN.answers: GATE-RED | PERIOD-15 | CONFOUNDED | PERIOD-OTHER(k) | NO-PERIOD
line.SCHEDULE.answers: GATE-RED | MIRROR-15 | PERIOD-15-NOT-TURNED | CONFOUNDED | PERIOD-OTHER(P) | NO-PERIOD | STATIONARY
line.CHAIN.answers: GATE-RED | CHAIN-LOSES | CHAIN-HOLDS | CONFOUNDED | JOINT-15 | JOINT-OTHER(L)
line.POSITION.answers: GATE-RED | PERIOD-15 | PERIOD-OTHER(P) | NO-PERIOD
line.BEAT.answers: GATE-RED | BEAT-MIRRORED | PERIOD-15-ONLY | NO-BEAT
expected: ORDER-BYTE NO-PERIOD; ORDER-DEPTH NO-PERIOD; RETURN NO-PERIOD; SCHEDULE NO-PERIOD; CHAIN CHAIN-LOSES; POSITION NO-PERIOD; BEAT NO-BEAT
false answer (derived, section 6): a period answer where the truth has none, on any line, at most 1,884 x 2^-16 = 0.0287 over the campaign, when the 16 window groups are independent and each group's noise is symmetric about its true value
second instrument: a blind author's analysis from conformance/omega/KEY_BEAT1_SHEET.md alone (section 9)
rerun: bash engine/kernel/key_beat1/run.sh --set <v6|S32|V6Q32Z> --out conformance/omega/key_beat1_runs/<set> (written after the freeze; gates first; stops on a red gate)
frozen at: not frozen
```

## 1. The question, and its edges

**The question.** Fit Plato's Key between states of GoldWorm v6 one byte apart, and between its writes at one byte. Does
the key, or the way it changes from byte to byte, have the 15-step period of the walk's beat: three turned copies of a
5-step frame?

**In:** v6's 13 residual states at every byte of 6,572 windows of TinyStories outer_val; the keys fitted on them; the
position table `wpe` alone; the same reads on two control weight sets; synthetic states built from Step 2. **Out:**
quality, any key between two models (KEY-BEAT-3), Qwen (KEY-BEAT-2), any speed or time, TinyStories-train (its bytes
84,000,000 to 89,999,999 are sealed for RATCHET and nothing here reads them), and every RATCHET file except v6's weights,
its reference forward and CAL-1's protocol, all read and none written. RATCHET's HOLD.md (2026-12-08) reads "hold here on
any goldworm/object work, freeze/save to main, let's hold for market 4"; this campaign reads v6's weights from Holon,
writes nothing in RATCHET and fits nothing in v6.

## 2. The spine

witness: step2_three_frames_one_beat

`lean/CIRISHolon/StraightLine.lean` Step 2 (`Step2`, lines 465-476) proves: the beat has 15 sub-steps
(`beat_length`); each frame has 5 (`frame_length`); turning the axes one place carries frame `r` to frame `r + 1`
(`frame_turn`) and the beat to itself with its first frame moved to the end (`beat_turn`); one frame is not carried to
itself (`frame_not_turned`); on one frame the axes get different hops and on the beat the same (`frame_axes_differ`,
`beat_axes_alike`). A frame is `a b c b a` of sizes 1, 1, 2, 1, 1 half-cells (lines 153-158); the turn adds 1 to the
axis mod 3, so it has order 3 (line 424). The 15 is a schedule: least period 15 = a 5-step frame times an order-3 turn.
The beat operator is not the identity: it is plus or minus 1 at 36 nodes only (`papers/II.md`, lines 21-25). So a 15
mirrors the kernel when it is a schedule of keys whose frames are turned copies, and not when a single key returns.

What the run measures that the theorem does not prove: whether a learned model's fitted keys carry such a schedule. The
theorem is a closed statement with no hypothesis to meet. The synthetic gates and the real-carrier plants (section 8)
construct its objects in 192 dimensions: three axis blocks of 64 coordinates, a sub-step `(a, h)` a rotation by `h`
times a fixed angle in the 32 planes of block `a`, and the turn `Q` the block permutation `a -> a + 1`, which has order 3
and carries the rotation of `(a, h)` to that of `(a + 1, h)`. The run on v6 constructs nothing; it reads.

misfits: M-SPINE-UNREAD, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-BAR-FROM-THE-READ,
M-BOUND-HYPOTHESIS-UNMET, M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-GAUGE-LAUNDER, M-NULL-MISSTAKE,
M-CONTROL-CANNOT-FAIL, M-BASELINE-STARVED, M-SORTS-NOT-SEPARATES, M-JOINT-PASS-REGION, M-STALE-INSTRUMENT,
M-SCREEN-SCOPE-UNSTATED, M-FORMAT-FLOOR, M-EMPTY-SECTOR, M-VACUOUS-SUCCESS, M-PROBE-THE-RESOURCE,
M-FIRST-VIOLATION-ONLY, M-RESERVE-BREACHED, M-REGIME, M-LEGS-SHARE-A-FOOT, M-CAUSE-WITHOUT-ITS-CONTROL,
M-INEQUALITY-READ-AS-EQUALITY.

Contacts by wording only: **M-PROVENANCE-OVERREACH** by "sha256" (every digest names the bytes it was taken of, G0 to
G2). **M-PLANT-OBS** and **M-PLANT-SECTOR** by "plant" and "sector" (section 8). **M-SCREEN-SCOPE-UNSTATED** by the
search statements of section 14. **M-FORMAT-FLOOR** by the printed form of section 5.

## 3. The three relational rows (`PROCESS.md` rule 11)

- **One thing or the set.** The set. SCHEDULE reads 255 keys as one schedule and tests the beat's set properties
  (period 15, spectra equal at lag 5, matrices unequal at lag 5); no line reads the lone step. ORDER reads a key's whole
  spectrum, not one eigenvalue.
- **Which reader, kept or fresh.** The reader is the fit. One fit is kept across the 6,572 windows of a key; each of the
  16 window groups gets a fresh fit (section 6), and the held-out reads use a fit that never saw the group read. The
  model's own reader is its key/value cache, kept across the 256 bytes of a window and made fresh at each window start
  (G13 reads the reset). What is dropped: every window's first byte has no history; it enters as position 0.
- **The joint measured or not.** Measured. CHAIN fits the direct 15-byte key and sets it against the product of 15
  one-byte keys, at every write and on held-out groups.

## 4. The carrier, the text and the instrument

**v6.** Pre-LN GPT-2 style: bytes in (vocabulary 256), context 256, width `D = 192`, 6 blocks, 4 heads of 48, MLP 768,
bias-free linears, tanh GELU, LayerNorm eps `1e-5`, output table tied to `wte`, learned absolute positions `wpe`
[256, 192], no rotary embedding. Thirteen states a byte: `w = 0` the embedding (`wte + wpe`), `w = 2l + 1` after block
`l`'s attention, `w = 2l + 2` after its MLP. Trained on TinyStories-valid bytes [0, 17,502,553); outer_val is held out.

**The text.** Downloaded 2026-12-21; its sha256 equals RATCHET's recorded hash (PREREG_CAL1.md lines 14-15,
eval_results.json line 8, in RATCHET). Window `n` (0 to 6,571) is bytes [17,764,697 + 256 n, 17,764,697 + 256 n + 256);
the last ends at 19,447,129. Each window starts a fresh context.

**The dense slot.** Lane GW (`engine/kernel/SPEC_GOLDWORM.md`, `engine/kernel/GOLDWORM_LANE_LOG.md`,
`engine/kernel/build_gw.sh`) computes RATCHET's traced GoldWorm one byte at a time with a key/value cache, and `gw_state`
gives the 13 states. It loads only the traced 76-tensor layout; dense v6's `mlp.fc` and `mlp.proj` have no slot. This
campaign adds a dense MLP slot to the lane, hand-written WebAssembly built on the lane's own leaves (`$gelu_f32`,
`$tanh_f32`, `$exp_f32`, `$gw_ln`, `$osum_dot_f32`, in the form v6 uses), with a Rust referee
(`engine/crates/holon-kernel-ref/examples/gwdense.rs`). Its spec, `engine/kernel/SPEC_GW_DENSE.md`, is written after
the freeze and before any read, and names this tier. The joined kernel `ce5ead1d` is not certified; this campaign
certifies nothing.

**The controls.** S32 is lane GW's pinned core (`engine/kernel/pinsgw.json`), every weight drawn from `SEED_GW`: the
architecture alone. V6Q32Z carries v6's `wte`, `wpe`, `ln_f`, `ln1`, `attn.qkv`, `attn.proj` and `ln2` as stored, the
object tensors drawn by the lane's draw rule with `SEED_GI = 0x4757494E46455231` at q 32 and 192 atoms, and `s`, `s2`
set to `+0.0` (the rule of GW-INFER-1's section 4, in the parked worktree): v6's trained skeleton with a drawn object.
Both run through lane GW as committed, on the same 6,572 windows, with the same 256 bytes of history a window as v6.

**States on disk.** f32 little-endian, one file a write, order [window][position][coordinate]: 1,682,432 x 192 values,
1.29 GB a write, 16.8 GB a weight set. One weight set is on disk at a time; its files are deleted after its reads and
regenerated bit for bit for any replay (G13 holds their digests).

## 5. The keys and the quantities

Every fit is float64 on f32 states. Every key prints `det(R)`, `s`, and the singular values of its cross-covariance.

**Centring.** A state `x(n, t, w)` is centred by the mean over the fit's windows at the same position and write. The key
then reads what varies from window to window; the mean path that `wpe` draws is removed, and POSITION reads `wpe` itself.

**The fit.** For pairs `(a_i, b_i)` of centred states, `M = sum b_i a_i^T`, `M = U S V^T`, `R = U V^T`,
`s = (sum |b_i|^2 / sum |a_i|^2)^(1/2)`. Alignment of a key `R` on pairs with cross-covariance `M`:
`rho(R; M) = tr(R^T M) / (sum |a_i|^2 sum |b_i|^2)^(1/2)`; the fitted key maximises it over orthogonal `R`.

**The keys.** Byte step `k` at write `w`: pairs `(x(n, t, w), x(n, t + k, w))`. The pooled key `R_k^w` uses every `n` and
`t = 0 .. 255 - k`. The position key `R_t^w` uses one `t` (lag 1). The phase key `R_phi^(P,w)` uses every `t` with
`t = phi mod P`, `t <= 254`. Depth key `G^w` (w = 0 to 11): pairs `(x(n, t, w), x(n, t, w + 1))`, every `n` and `t`.

**ORDER**, on `R_1^w` (13 writes) and `G^w` (12 depths). `c(p) = tr(R^p) / 192` and
`c_w(p) = tr(R^p Sigma) / tr(Sigma)`, `Sigma` the covariance of the source states, `p = 1 .. 33`. `c_w(p)` is the
energy-weighted closeness of `R^p` to the identity: one minus half the mean squared move `|(R^p - I) a|^2 / |a|^2` over the
source states. The contrast `gamma(p) = c_w(p) - max(c_w(p - 1), c_w(p + 1))`, `p = 2 .. 32`, is positive exactly when
`p` is a strict peak. A smooth spread of eigenphases about 0 gives a falling `c_w` and no positive contrast; a rotation
angle `theta` gives peaks at multiples of `2 pi / theta`. Haar excess, printed for every `p`:
`z_H(p) = (tr(R^p) - eta_p) / p^(1/2)`, `eta_p = 1` for even `p` and 0 for odd (Diaconis and Shahshahani 1994, exact for
`2p <= D - 1 = 191`).

**RETURN**, on `R_k^w`, `k = 1 .. 33`, every write: the held-out alignment `rho_k` (section 6) and
`h(k) = rho_k - max(rho_(k-1), rho_(k+1))`, `k = 2 .. 32`.

**SCHEDULE**, at every write. For `P = 1 .. 32` and `P = F` (every position its own key, 255 keys), the held-out
alignment of the schedule of period `P`: `a_P = sum_t rho(R_(t mod P)^(P); M_t) / 255` over `t = 0 .. 254`, keys fitted
off the group read. The spectral distance of two keys, `d(R, R')`: the 192 eigenphases `|arg lambda|` of each, sorted,
`d = sum |theta_i - theta'_i| / 192` (the 1-Wasserstein distance of the phase lists on [0, pi]). A change of basis
`R -> Q R Q^T` leaves `d` at 0. With the period-15 phase keys, `e_l(g) = mean_phi d(R_phi(g), R_(phi+l)(-g))` for
`l = 0, 5, 10`, `R(g)` fitted on group `g` alone and `R(-g)` on the other 15 groups.

**CHAIN**, at every write, pooled: `Delta(L) = rho(R_L; M_L) - rho((R_1)^L; M_L)` held out, `L = 1 .. 33`
(`Delta(1) = 0`), and `j(L) = Delta(L) - max(Delta(L - 1), Delta(L + 1))`, `L = 2 .. 32`. `Delta >= 0`: the direct key
aligns at least as well as the chain. The schedule form at `L = 15`, printed: `C_t = R_(t+14) ... R_t` against the
direct position key from `t` to `t + 15`, fitted on one half of the windows and read on the other, both ways.

**POSITION**, on `wpe` alone, centred over positions: `Pow(P) = sum_d |sum_t w(t, d) e^(-2 pi i t / P)|^2 /
(256 sum |w|^2)`, `P = 1 .. 33`; `pi(P) = Pow(P) - max(Pow(P - 1), Pow(P + 1))`; the lag autocorrelation
`A(l) = sum_t <w_t, w_(t+l)> / sum_t |w_t|^2`, `l = 1 .. 32`, printed.

**Printed form.** Every quantity is written to a binary float64 file and printed in decimal to 17 significant digits; no
criterion reads a rounded value (M-FORMAT-FLOOR).

## 6. Replication, nulls and the false-answer count

**Groups.** Window `n` is in group `n mod 16`. Groups are 4,096 bytes apart window to window; they are independent when
no story spans 16 windows. Halves: groups 0 to 7 and 8 to 15.

**The replication rule.** A comparison holds when it holds on the full data and in each of the 16 groups. If the true
value is on the null side and each group's noise is symmetric about it, the chance of 16 of 16 is at most
`2^-16 = 1.53e-5`. The bar is that count; no bar is set by hand or read off data (M-BAR-FROM-THE-READ).

**Held-out reads.** RETURN, SCHEDULE and CHAIN fit on 15 groups and read the 16th, so fit noise does not inflate a
longer schedule or a longer lag. ORDER reads a key's own spectrum, so it fits each group alone (about 105,000 pairs a
group, over 500 per dimension).

**The peak rule** (ORDER on `gamma`, RETURN on `h`, CHAIN on `j`). Period `p` passes when its contrast is positive on the
full data and in all 16 groups. Passing `q` beats passing `p` when `q`'s contrast exceeds `p`'s in all 16 groups. The
answer period `p*` is the least passing `p` that no passing `q` beats; if every passing period is beaten, `p*` is the
passing period of largest full-data contrast. This is the least-period logic: a pure period-3 key passes at 3, 6, ... 30
with equal contrasts, none beats 3, and `p* = 3`; a key with period-3 and period-5 modes passes at 3, 5, 6, 9, 10, 12,
15, 30, the 15 beats every smaller one, and `p* = 15`, the least period of the matrix (`R^15 = I`, `R^3 != I`,
`R^5 != I`); 30 is the double and never beats 15 on an undamped key. Periods 3, 5 and 30 are printed beside 15 for every
key: contrast, groups positive, and the comparison with 15.

**The schedule rule** (SCHEDULE on `a_P`). `Q` beats `P` when `a_Q > a_P` in all 16 held-out groups. `P_m` is the least
`P` in `1 .. 32, F` that nothing beats (fallback as above). Matrices unequal at lag 5 and at lag 10 follow from
`P_m = 15`: were they equal, period 5 would not be beaten. Spectra at lag `l` are UNEQUAL when `e_l(g) > e_0(g)` in 13
or more of the 16 groups, and EQUAL when in 12 or fewer. Under equal spectra the two distances are exchangeable, the count
is binomial (16, 1/2), and a false UNEQUAL has chance `697 / 65,536 = 0.0106`. EQUAL is not read from a count of 13 to 15:
those read UNEQUAL, so a schedule whose turned copies are not shown exchangeable does not read MIRROR-15.

**Nulls, and why each is the right one** (M-NULL-MISSTAKE: each is staked on the quantity its line reads, on the same
carrier). The replication rule's null is "the true contrast is not positive": a smooth key, a monotone return, a chain that
loses evenly. That is the question's own null, a period against no period, and it needs no model of the key. The Haar
reference (`z_H`, and 239 sampled Haar draws giving `c_w`'s spread with the key's own `Sigma`) says how far a key is from
a random rotation; every learned key is far from one at small `p`, so it is printed and grades nothing. Nineteen fits on
shuffled pairs (the same positions, windows paired by a fixed derangement per draw), the paper's own control, are printed
beside each ORDER key. POSITION has one table and no groups:
`P` passes when `pi(P)` exceeds the largest `pi` over all `P` in each of 1,999 row permutations of `wpe` (a bound of
`1/2,000` for the whole line); `P_pos` is the passing `P` of largest `pi`.

**The count.** Comparisons that can give a false period, each at most `2^-16`: ORDER-BYTE 12 keys x 31 periods = 372;
ORDER-DEPTH 372; RETURN 372; CHAIN 372; SCHEDULE 12 writes x 33 competitors = 396. In all 1,884, so at most
`1,884 x 2^-16 = 0.0287`. The spectral tests and CHAIN-LOSES give no period; each is a 13-of-16 count (0.0106). Write 0
and the controls are read with the same rules and enter only the confound tests.

## 7. Lines (exactly one answer per line: the first that applies, in the order written)

**Confounds.** A byte-line answer with a period `p` (not STATIONARY, not NO-PERIOD) at write `w` is CONFOUNDED when (i)
POSITION reads `p` for v6, (ii) the same read at write 0 (bytes and positions, no block) reads `p`, or (iii) the same read
on S32 at write `w` reads `p`. The reason is printed. ORDER-DEPTH uses (iii) only. V6Q32Z's answers are printed beside
v6's: a period both read is carried by the trained skeleton; one only v6 reads needs the trained MLP.

**Line 1, ORDER-BYTE** (keys `R_1^w`, `w = 1 .. 12`). Per key: GATE-RED if a gate of the line is red; NO-PERIOD if no
period passes; CONFOUNDED; PERIOD-15 if `p* = 15`; PERIOD-OTHER(`p*`). The line: GATE-RED; PERIOD-15 if any key reads
it; CONFOUNDED if any does; PERIOD-OTHER(`p`) if any does, `p` the period most keys read, ties to the least; NO-PERIOD.

**Line 2, ORDER-DEPTH** (keys `G^w`, `w = 0 .. 11`). As line 1.

**Line 3, RETURN** (`w = 1 .. 12`). As line 1 on `h`, `k*` in place of `p*`. A return at 15 is a strict peak of the
held-out alignment at 15 over 14 and 16, in all 16 groups, that no other passing lag beats.

**Line 4, SCHEDULE** (`w = 1 .. 12`). Per write: GATE-RED; STATIONARY if `P_m = 1`; NO-PERIOD if `P_m = F`;
CONFOUNDED; MIRROR-15 if `P_m = 15` and spectra EQUAL at lags 5 and 10; PERIOD-15-NOT-TURNED if `P_m = 15`;
PERIOD-OTHER(`P_m`). MIRROR-15 is Step 2's object: matrix period 15 (`beat_length`), spectra equal at lag 5 and 10
(the frames are turned copies, `frame_turn`), matrices unequal at lag 5 (`frame_not_turned`). The composed beat key not
being the identity is the kernel's own case and does not count against it. The line: GATE-RED; MIRROR-15 if any write;
PERIOD-15-NOT-TURNED if any; CONFOUNDED if any; PERIOD-OTHER(`P`) if any (most writes, ties least); NO-PERIOD if any;
STATIONARY.

**Line 5, CHAIN** (`w = 1 .. 12`). Per write: GATE-RED; CHAIN-LOSES if no `L` passes and `Delta(15)` is positive in
13 or more of 16 groups; CHAIN-HOLDS if no `L` passes; CONFOUNDED; JOINT-15 if `L* = 15`; JOINT-OTHER(`L*`). The line: GATE-RED;
JOINT-15 if any write; CONFOUNDED if any; JOINT-OTHER(`L`) if any; CHAIN-LOSES if any; CHAIN-HOLDS.

**Line 6, POSITION** (v6's `wpe`, run 0, no forward pass). GATE-RED; NO-PERIOD if no `P` passes; PERIOD-15 if
`P_pos = 15`; PERIOD-OTHER(`P_pos`).

**Line 7, BEAT** (the lead's question in one answer). GATE-RED if any of lines 1 to 6 is; BEAT-MIRRORED if SCHEDULE reads
MIRROR-15; PERIOD-15-ONLY if any line reads PERIOD-15, PERIOD-15-NOT-TURNED or JOINT-15; NO-BEAT.

**Expected reading under each hypothesis** (the prereview block carries the graded quantities):

| hypothesis | ORDER | RETURN | SCHEDULE | CHAIN | POSITION |
|---|---|---|---|---|---|
| H-BEAT: v6's byte keys run the beat's schedule | not fixed by H-BEAT | not fixed (the beat operator is not the identity) | MIRROR-15 | not fixed | NO-PERIOD at 15 |
| H-CLOCK: one key with `R^15 = I` at every byte | PERIOD-15 | PERIOD-15 | STATIONARY | CHAIN-HOLDS | NO-PERIOD at 15 |
| H-FRAME: a 5-step schedule, not turned | not fixed | not fixed | PERIOD-OTHER(5) | not fixed | NO-PERIOD at 5 |
| H-POS: `wpe` has a 15 | CONFOUNDED at 15 | CONFOUNDED at 15 | CONFOUNDED at 15 | CONFOUNDED at 15 | PERIOD-15 |
| H-TEXT: the bytes have a 15 | write 0 reads 15; CONFOUNDED | as ORDER | as ORDER | as ORDER | NO-PERIOD at 15 |
| H-NONE (expected) | NO-PERIOD | NO-PERIOD | NO-PERIOD or STATIONARY | CHAIN-LOSES | NO-PERIOD |

SCHEDULE separates H-BEAT from H-CLOCK (MIRROR-15 against STATIONARY) and from H-FRAME (MIRROR-15 against
PERIOD-OTHER(5)); POSITION and write 0 separate a learned 15 from one the table or the text brings.

## 8. Gates, each with a planted fault it must convict

A red gate means no line it serves is read. Every plant is a change to a copy, never to a committed file, and fails by an
error in what it breaks, never by a stopped clock. A plant FAILS (its gate is red and the step stops) when its gate does
not convict it, as stated with its number. Each plant names where it is nonzero in: the sector the plant acts on, with
its count printed before the gate first runs; a plant whose count is zero is replaced before that gate runs. Every gate
prints every row and every red row (M-FIRST-VIOLATION-ONLY). Lines served: G0 to G5, G7 and G13 serve every line; G6 and
G8 serve ORDER; G9 RETURN; G10 and G14 SCHEDULE; G11 CHAIN; G12 every byte line; G4 lines 1 to 5.

- **G0 instrument.** Every host, kernel module, referee binary and `run.sh` equals by sha256 the instrument commit's
  list; EXACT. Plant P0: one byte appended to a copy of the analysis host; G0 FAILS if it does not refuse it. Nonzero
  in: that file's bytes.
- **G1 text.** The text's sha256 is `94e43181...cb38b4`, outer_val is [17,764,697, 19,447,282), and the 6,572 window
  digests equal the list committed after the freeze; EXACT. Plant P1: the range shifted by one byte; G1 FAILS if fewer
  than 1 window digest differs. Nonzero in: every window whose 257 bytes are not all equal; the count is printed.
- **G2 weights.** v6's file sha256 `31729a9d...3753521`, and the S32 and V6Q32Z core digests, read back from the files
  each producer opened; EXACT. Plant P2: one flipped bit in a copy of v6's file; G2 FAILS if it does not refuse it.
  Nonzero in: the file's bytes (1 bit).
- **G3 dense slot.** The kernel's dense slot equals the Rust referee bit for bit on all 13 states and the 256 logits at
  every byte of windows 0 to 63; EXACT. Plant P3: bit 30 of `blocks.0.mlp.fc` entry (0, 0) flipped in the kernel's
  copy; G3 FAILS if fewer than 1 state value differs. Nonzero in: write 2 at every byte where `ln2`'s output coordinate
  0 is not zero, and every later write; the count on window 0 is printed.
- **G4 controls.** Lane GW's 16 pins (`engine/kernel/pinsgw.json`) rerun EXACT, and `gw_state` on S32 and V6Q32Z equal
  the referee's on windows 0 to 63; EXACT. Plant P4: bit 30 of entry 0 of `wte` row 101 flipped in a copy of S32;
  G4 FAILS if fewer than 1 state differs. Nonzero in: write 0 at every byte 101 (the letter e); the count is printed.
- **G5 score.** On CAL-1's own protocol (129,429 outer_val positions `17,764,705 + 13 k`, one causal window per block of
  16 positions, metric mean `-log2 p`): (a) the dense slot's bits per byte within `1e-3` of 1.007349040, CAL-1's own bar
  (PREREG_CAL1.md and CAL1_RESULTS.md, C1, in RATCHET); (b) against RATCHET's page engine (another inference option,
  run read-only from RATCHET's files) every position's `log2 p` within `tau = 2 gamma_768 B / ln 2`, with
  `gamma_768 = 768 u / (1 - 768 u) = 4.58e-5`, `u = 2^-24`, and `B` the largest sum of absolute terms of any logit on the
  kernel's run, printed. Plant P5: every logit set to 0 in a copy; on paper it scores 8.000 bits per byte; G5 FAILS if
  (a) passes it. Nonzero in: every scored position.
- **G6 Haar sampler.** 2,000 draws at `D = 192` (modified Gram-Schmidt, signs fixed): for `p = 1 .. 8` the mean of
  `tr(R^p)` within `2.955 (p / 2,000)^(1/2)` of `eta_p`, and the variance over `p` within `2.955 (2 / 1,999)^(1/2)` of
  1; 2.955 is the two-sided normal point for `1/(20 x 16)` over the 16 checks. Plant P6: Householder QR without the sign
  fix (LAPACK's convention); on paper its mean `tr(R)` is about -7.8, `|z|` about 348 (section 12); G6 FAILS if it
  passes the plant. Nonzero in: every draw (the diagonal's signs).
- **G7 Procrustes.** Noise-free pairs `b = R0 a` on 6,572 Gaussian sources, `R0` the period-15 rotation `P15` (24 degrees
  in each of 96 coordinate planes): the fit's largest entry error at most `1e-10` (the float64 bound `2 D kappa u_64` is
  near `1e-13`). Plant P7: `V U^T` in place of `U V^T`; on paper the error is `2 sin 24 = 0.813`; G7 FAILS if it reads
  under `1e-10`. Nonzero in: every off-diagonal entry of each plane.
- **G8 ORDER logic, synthetic.** States `x(n, t) = R0^t z_n`, `z_n` standard normal, `R0` a rotation of 96 planes at one
  angle: 24 degrees must read PERIOD-15 (`gamma(15) = 1 - cos 24 = 0.0865`, `c_w(p) = cos 24p` exactly); 72 degrees
  PERIOD-OTHER(5); 120 degrees PERIOD-OTHER(3); 48 planes at 120 and 48 at 72 degrees PERIOD-15 (`gamma(15) = 1.0955`,
  the largest); 48 degrees PERIOD-15; independent states (`x(n, t)` all drawn) NO-PERIOD. Each fails, and G8 is red, if
  it reads anything else.
- **G9 RETURN logic, synthetic.** `x(n, t) = zeta(n, t mod 15)` must read PERIOD-15; `t mod 13` PERIOD-OTHER(13); the
  rotation walk `x(n, t + 1) = 0.9 Q0 x(n, t) + 0.19^(1/2) e` (`Q0` a Haar draw) NO-PERIOD (`rho_k = 0.9^k` falls).
  Each fails if it reads anything else.
- **G10 SCHEDULE logic, synthetic, built from Step 2.** `x(n, t) = G_t y(n, t)`, `y` the rotation walk of G9,
  `G_t = Q^r E(frame_0[t mod 5])`, `r = floor(t / 5) mod 3`, `E(a, h)` the rotation by `h x 2 pi / 7` in block `a`'s 32
  planes (so `G_(t+5) = Q G_t` and `G_(t+15) = G_t`): must read MIRROR-15. `G_t` = 13 Haar draws by `t mod 13`:
  PERIOD-OTHER(13). `G_t = E(frame_0[t mod 5])` (not turned): PERIOD-OTHER(5). `G_t` = 15 Haar draws by `t mod 15`:
  PERIOD-15-NOT-TURNED. `G_t = I`: STATIONARY. Each fails if it reads anything else.
- **G11 CHAIN logic, synthetic.** `x(n, t) = zeta(n, t mod 15)` must read JOINT-15 (`Delta(15)` near 1 against near
  0.145 off 15); the rotation walk of G9 must read CHAIN-HOLDS (its lag-`L` key is `Q0^L`). Each fails if it reads
  anything else.
- **G12 plants on the carrier of record** (M-PLANT-OBS), on v6's own states at writes 0, 6 and 12 (depth enters here):
  (a) ORDER: `x'(n, t) = P15^t x(n, 0, w)` must read PERIOD-15 (the fitted key is `P15` exactly when the pooled source
  covariance is positive definite, and `c_w(p) = cos 24p`); (b) RETURN and CHAIN: `x'(n, t) = B_(t mod 15) x(n, 0, w)`,
  `B_0 = I` and 14 Haar draws, must read PERIOD-15 and JOINT-15 (with an isotropic source, `rho` off the multiples of 15
  is near 0.22 and `h(15)` near 0.78; section 12); (c) SCHEDULE at write 0 only: `x'(n, t) = G_t x(n, t, 0)` with G10's
  beat must read MIRROR-15, because write 0's key is the same at every position (the bytes' statistics do not depend on
  the window offset); with 13 draws PERIOD-OTHER(13); unturned PERIOD-OTHER(5). Each fails if it reads anything else.
  Nonzero in: (a), (b) the source covariance's rank, printed (192 expected); (c) `|R Q - Q R|_F` for write 0's key,
  printed before the gate; zero there means the turned plant is not visible and it is replaced (M-EMPTY-SECTOR).
- **G13 states.** Every state file's sha256 recorded when written and checked before every read; windows 0 to 15 rerun
  from a fresh module give the same bytes, and each window's position-0 states equal a one-byte run of that byte
  (the reset); EXACT. Plant P13: one f32 flipped in a copy; G13 FAILS if it does not refuse it. Nonzero in: that value.
- **G14 input control.** SCHEDULE at write 0 must read STATIONARY. It FAILS on any other answer, and then line 4 reads
  GATE-RED. Before any write: disk free at least 30 GB plus the next file's size, printed (M-PROBE-THE-RESOURCE).

Work counts are asserted (M-VACUOUS-SUCCESS): 1,682,432 byte steps a weight set; pairs per key printed against
`6,572 x (256 - k)`.

## 9. The second instrument, by a blind author

`PROCESS.md` rules 2 and 3. A separate session started outside the repository, given
`conformance/omega/KEY_BEAT1_SHEET.md` alone, logging what its harness loaded and every file it opened, writes in Node
with no packages an analysis that reads state files and writes quantity files. **The box:** inputs: a state file (f32
little-endian, [window][position][coordinate], `N x 256 x 192`), the group rule `n mod 16`, the lists of lags 1 to 33,
periods 1 to 33 and F, and a table file (`256 x 192` f32). Outputs, each float64 little-endian with a JSON header naming
shape and order: `keys_<kind>_<w>.bin` (every fitted `R`, `det`, `s`, singular values); `order_<w>.bin` (`c`, `c_w`,
`gamma`, `z_H`, full and per group); `return_<w>.bin` (`rho_k`, `h`, full and held out per group);
`schedule_<w>.bin` (`a_P` per group, `e_0`, `e_5`, `e_10` per group); `chain_<w>.bin` (`Delta`, `j`, per group);
`position.bin` (`Pow`, `pi`, `A`, the permutation maxima); `counts.json` (pairs per key). It gives no value, does not
define passing, beating, the answers or any bar, and does not say what is under test or which file came from which
model. G15: every quantity both instruments write agrees within `1e-9` relative (the float64 SVD's perturbation bound at
`D = 192` is near `1e-13`), and both give the same `p*`, `k*`, `P_m`, `L*` and `P_pos` under the stake's rules; EXACT on
those. Plant P15: one key's `R` replaced by its transpose in the instrument's copy; G15 FAILS if it agrees.

## 10. Runs and cost

Run 0: POSITION (no forward pass). Run 1: v6 through the dense slot, gates G0 to G14, lines 1 to 7. Runs 2 and 3: S32
and V6Q32Z through lane GW, the same reads. The sheet's instrument on runs 1 to 3 (G15). Arithmetic, not timed: forward
steps `3 x 1,682,432`; about `2.6e13` multiply-adds of cross-covariance a weight set; about 520,000 SVDs of `192 x 192`
in all; disk 16.8 GB of states plus 3 GB of sums, under the 24 GB above the 30 GB floor; memory under 3 GB a write.

## 11. What would be a surprise large enough to run again

SCHEDULE reading MIRROR-15 at any write of v6 and not at the same write of S32. That result is rerun from fresh state
files and the second instrument before it is reported, and KEY-BEAT-3 then asks it of new-seed GoldWorms.

## 12. Seen before this was written (all of it)

None of it sets a bar. 1. The record gathered by four readers (scout_result.json in the session's design folder): Plato's
Key's post, paper and code (the map, float64, reflections allowed; no spectrum, power, eigen-angle or period of `R`; no
map fitted in one model; every chain ends at a third model); RATCHET's READ-1 (the same map between depths 1 to 12 at
position 127, no eigenphase analysis; T1 and T2 did not hold, T3 held; its key-transfer measure was defective); lane GW's
state (GW1 to GW5 EXACT; `ce5ead1d` not certified); RATCHET's HOLD.md; GoldWorm v6's header and config (52 F32
tensors; `wpe` [256, 192]; no rotary embedding); CAL-1's 1.007349 on 129,429 positions. 2. The session's Haar check at
`n = 48`, 1,500 draws: means 0.026, 1.040, 0.052, 0.915, 0.047, 0.885, -0.150, 0.956 and variances 0.968, 2.115,
3.018, 3.947, 5.049, 5.797, 6.907, 7.841 for `p = 1 .. 8`. 3. The text's sha256, computed on download. 4. Qwen3-0.6B's
rotary ladder: no pair at period 3 or 5; pair 4 at 14.90 positions. 5. This draft's own arithmetic on synthetic
matrices, 2026-12-21, no model involved: at `D = 192` with 2,000 draws, sign-fixed QR gave mean `tr(R^p)` -0.022,
1.015, -0.040, 1.024 and variances 0.999, 2.009, 3.002, 3.965 for `p = 1 .. 4`; Householder QR without the sign fix gave
mean `tr(R)` -7.791 (`z = -348`); with an isotropic source and four seeds, G12(b)'s plant gave `rho` off the multiples of
15 from 0.219 to 0.223, `h(15)` from 0.778 to 0.780, `Delta(15)` from 0.989 to 1.022 and `j(15)` from 0.771 to 0.796,
with every other contrast at most 0.003. Nothing of v6's weights or states has been seen. Taken as generated: the
scout's facts with their sources, and RATCHET's CAL-1 numbers.

## 13. LESSONS REGISTERED

| misfit | the lesson | how this plan would have repeated it | what in this stake stops it |
|---|---|---|---|
| M-SPINE-UNREAD | read the spine first | testing a lone key's return as "the 15" | section 2: Step 2 read; the beat is a schedule; SCHEDULE reads it |
| M-LONE-READ-FOR-A-JOINT | read the set | one position's key | SCHEDULE reads 255 keys as one schedule; ORDER a whole spectrum |
| M-JOINT-NOT-MEASURED | measure the joint | inferring the 15-step key from one-step keys | CHAIN fits the direct 15-step key, held out |
| M-READER-LEFT-OUT | name the reader | a fit reused on its own test data | section 3; held-out groups; the cache reset in G13 |
| M-BAR-FROM-THE-READ | no bar from the read | a period bar from a first look | every bar is a count (16 of 16) or a prior stake's (CAL-1's `1e-3`) |
| M-BOUND-HYPOTHESIS-UNMET | say what is constructed | citing Step 2 as if v6 met it | section 2: the gates construct Step 2's objects; v6 is read |
| M-PLANT-OBS | plants fire on the carrier | synthetic plants only | G12 on v6's own states at three writes |
| M-PLANT-SECTOR | nonzero where it acts | a turned plant on a key that commutes with `Q` | G12(c) prints `|RQ - QR|_F` first |
| M-PROVENANCE-OVERREACH | a digest names its bytes | naming the model by its role | G0 to G2, G13 |
| M-GAUGE-LAUNDER | a spectrum cannot see orientation | MIRROR-15 from equal spectra alone | equal spectra at 5 are required with matrix period 15, which sees the turn's order |
| M-NULL-MISSTAKE | stake the null on the quantity read | a Haar null grading a learned key | Haar printed only; the replication null on each contrast |
| M-CONTROL-CANNOT-FAIL | each control can fail | write 0 or S32 read as automatic | G14 and every G8 to G12 case state the failing answer |
| M-BASELINE-STARVED | give controls the same history | controls on shorter windows | S32 and V6Q32Z see the same 6,572 windows, 256 bytes of history each |
| M-SORTS-NOT-SEPARATES | the quantity must separate | a bar beside a cell | the prereview tables |
| M-JOINT-PASS-REGION | every region is reached | an answer no outcome reaches | the branches blocks |
| M-STALE-INSTRUMENT | results stand on committed files | a results document on scratch paths | section 16 |
| M-SCREEN-SCOPE-UNSTATED | a search states its scope | "no record links a model to the beat" said bare | section 14 names what was searched |
| M-FORMAT-FLOOR | a print is a floor | reading rounded values | section 5, printed form |
| M-EMPTY-SECTOR | an empty sector voids, not answers | a turned plant on a commuting key | G12(c) |
| M-VACUOUS-SUCCESS, M-PROBE-THE-RESOURCE, M-FIRST-VIOLATION-ONLY | count the work, probe the disk, print every red row | a fit on zero pairs; a full disk; a gate that stops at the first | section 8 |
| M-RESERVE-BREACHED | name a held region | reading RATCHET's sealed text | TinyStories-train is not read (section 1) |
| M-REGIME | a number carries its regime | a key without write, lag, set | every key prints its write, kind, lag, group and weight set |
| M-LEGS-SHARE-A-FOOT | name what two legs share | the blind analysis read as independent of the stake | it shares the sheet's definitions and the state files; it shares no code; G15 says so |
| M-CAUSE-WITHOUT-ITS-CONTROL | a cause needs the run that removes it | "v6 learned a 15" with no control | S32 removes training, V6Q32Z the trained MLP, write 0 every block, POSITION the table |
| M-INEQUALITY-READ-AS-EQUALITY | a failure to show a difference is not equality | EQUAL spectra read from 15 of 16 | EQUAL needs 12 or fewer of 16 (section 6) |

Considered and judged not to apply: M-DEVICE-CLASS (no device tier); M-PLACEMENT-LOTTERY (nothing timed).

## 14. Credits and prior art

Searched on 2026-12-21: this tree at `5c405b3f0` by content (`git grep -i` for plato and procrustes: no file),
`PRIOR_ART.md` (no row on Procrustes or Plato; its one Haar row is about Haar-random states, not rotations), and, by the
scout, RATCHET's kindscope records (READ-1, FOLD-2, FOLD-2B: no period, eigenphase or position-as-step analysis) and the
committed records' fifteen-step hits (the walk's own). Credited: Plato's Key (Cheng, Liu, Sul, Baig, Yau and Re, Hazy
Research, 2026, MIT code); orthogonal Procrustes (Schoenemann 1966); the Haar moments of
O(n) (Diaconis and Shahshahani 1994); the sign fix for Haar sampling (Mezzadri 2007); GoldWorm v6 (Gold Lab, MIT
licence); RATCHET (AGPL-3.0) for the port, CAL-1 and the traced lane; TinyStories (Eldan and Li 2023); the Platonic
Representation Hypothesis (Huh, Cheung, Wang and Isola 2024). Proposing a row is the research lead's.

## 15. What it does not claim

Anything about a key between two models, about Qwen, or about any model but v6 and its two controls; quality; speed; that
the dense slot is certified; that the turn `Q` itself is fitted (its order is read only through matrix period 15 with
equal spectra at 5 and 10); that a NO-BEAT answer speaks for a model trained on another text or seed (KEY-BEAT-3).

## 16. Open for the research lead, and after the freeze in this order

Open: the reading of the words above; whether reading v6 and running the page engine read-only from RATCHET's files
falls under the hold of 2026-12-08. After the freeze: `engine/kernel/SPEC_GW_DENSE.md` and the referee; the window
digest list, committed alone; the instrument and `engine/kernel/key_beat1/run.sh`; the sheet; G0 to G15 with their
plants; runs 0 to 3; `conformance/omega/KEY_BEAT1_RESULTS.md` with one answer per line, every write's answer, every
branch that fired, and the instrument's commit; an independent read of the result before any headline; Study records in
`study/forward/kernel.key.beat1`; `CAMPAIGNS.md` in the same batch.

## 17. The pre-review block

```prereview
[
 {"kind": "stake", "id": "PERIOD", "quantity": "p*, the least unbeaten passing period of a contrast (0 when none passes); ORDER, RETURN, CHAIN",
  "margin": 0.5, "margin_reason": "p* is an integer; every bar sits on a half-integer cell edge",
  "regions": [{"name": "NO-PERIOD", "hi": 0.5}, {"name": "PERIOD-OTHER-LOW", "lo": 1.5, "hi": 14.5},
              {"name": "PERIOD-15", "lo": 14.5, "hi": 15.5}, {"name": "PERIOD-OTHER-HIGH", "lo": 15.5}],
  "separates": [["H-CLOCK", "H-NONE"], ["H-CLOCK", "H-FRAME"], ["H-CLOCK", "H-TURN"], ["H-CLOCK", "H-DOUBLE"]],
  "table": [{"hypothesis": "H-CLOCK", "label": "rotation of period 15 (24 degrees)", "reads": 15, "expect": "PERIOD-15"},
            {"hypothesis": "H-CLOCK", "label": "period-3 and period-5 modes (least period 15)", "reads": 15, "expect": "PERIOD-15"},
            {"hypothesis": "H-FRAME", "label": "rotation of period 5 (72 degrees)", "reads": 5, "expect": "PERIOD-OTHER-LOW"},
            {"hypothesis": "H-TURN", "label": "rotation of period 3 (120 degrees)", "reads": 3, "expect": "PERIOD-OTHER-LOW"},
            {"hypothesis": "H-DOUBLE", "label": "rotation of period 30 (12 degrees)", "reads": 30, "expect": "PERIOD-OTHER-HIGH"},
            {"hypothesis": "H-NONE", "label": "smooth spectrum or independent states", "reads": 0, "expect": "NO-PERIOD"}]},
 {"kind": "plant", "id": "G8-24deg", "stake": "PERIOD", "lands": 15, "must": "PERIOD-15"},
 {"kind": "plant", "id": "G8-mix", "stake": "PERIOD", "lands": 15, "must": "PERIOD-15"},
 {"kind": "plant", "id": "G8-72deg", "stake": "PERIOD", "lands": 5, "must": "PERIOD-OTHER-LOW"},
 {"kind": "plant", "id": "G8-120deg", "stake": "PERIOD", "lands": 3, "must": "PERIOD-OTHER-LOW"},
 {"kind": "plant", "id": "G8-none", "stake": "PERIOD", "lands": 0, "must": "NO-PERIOD"},
 {"kind": "plant", "id": "G9-mod13", "stake": "PERIOD", "lands": 13, "must": "PERIOD-OTHER-LOW"},
 {"kind": "plant", "id": "G12a-P15", "stake": "PERIOD", "lands": 15, "must": "PERIOD-15"},
 {"kind": "plant", "id": "G12b-B15", "stake": "PERIOD", "lands": 15, "must": "PERIOD-15"},
 {"kind": "stake", "id": "PASS", "quantity": "groups (of 16) in which a period's contrast is positive",
  "margin": 0.5, "margin_reason": "an integer count; the bar sits between 15 and 16",
  "regions": [{"name": "FAILS", "hi": 15.5}, {"name": "PASSES", "lo": 15.5}], "separates": [["a strict peak", "no peak"]],
  "table": [{"hypothesis": "a strict peak", "label": "G8's 24-degree key at p = 15, exact in every group", "reads": 16, "expect": "PASSES"},
            {"hypothesis": "no peak", "label": "true contrast at or below 0; 16 of 16 has chance at most 2^-16", "reads": [0, 15], "expect": "FAILS"}]},
 {"kind": "plant", "id": "G12a-groups", "stake": "PASS", "lands": 16, "must": "PASSES"},
 {"kind": "stake", "id": "SCHEDULE", "quantity": "P_m, the least unbeaten schedule period (F coded 255)",
  "margin": 0.5, "margin_reason": "P_m is an integer; every bar sits on a half-integer cell edge",
  "regions": [{"name": "STATIONARY", "lo": 0.5, "hi": 1.5}, {"name": "PERIOD-OTHER-LOW", "lo": 1.5, "hi": 14.5},
              {"name": "PERIOD-15", "lo": 14.5, "hi": 15.5}, {"name": "PERIOD-OTHER-HIGH", "lo": 15.5, "hi": 32.5},
              {"name": "NO-PERIOD", "lo": 32.5}],
  "separates": [["H-BEAT", "H-CLOCK"], ["H-BEAT", "H-FRAME"], ["H-BEAT", "H-NONE"]],
  "table": [{"hypothesis": "H-BEAT", "label": "G10's beat: G_(t+5) = Q G_t, G_(t+15) = G_t", "reads": 15, "expect": "PERIOD-15"},
            {"hypothesis": "H-CLOCK", "label": "one key at every byte", "reads": 1, "expect": "STATIONARY"},
            {"hypothesis": "H-FRAME", "label": "the frame repeated, not turned", "reads": 5, "expect": "PERIOD-OTHER-LOW"},
            {"hypothesis": "H-THIRTEEN", "label": "13 drawn keys by t mod 13", "reads": 13, "expect": "PERIOD-OTHER-LOW"},
            {"hypothesis": "H-DOUBLE", "label": "30 drawn keys by t mod 30", "reads": 30, "expect": "PERIOD-OTHER-HIGH"},
            {"hypothesis": "H-NONE", "label": "keys that drift with position", "reads": 255, "expect": "NO-PERIOD"}]},
 {"kind": "plant", "id": "G10-beat", "stake": "SCHEDULE", "lands": 15, "must": "PERIOD-15"},
 {"kind": "plant", "id": "G12c-beat", "stake": "SCHEDULE", "lands": 15, "must": "PERIOD-15"},
 {"kind": "plant", "id": "G10-mod13", "stake": "SCHEDULE", "lands": 13, "must": "PERIOD-OTHER-LOW"},
 {"kind": "plant", "id": "G10-unturned", "stake": "SCHEDULE", "lands": 5, "must": "PERIOD-OTHER-LOW"},
 {"kind": "plant", "id": "G14-write0", "stake": "SCHEDULE", "lands": 1, "must": "STATIONARY"},
 {"kind": "stake", "id": "TURNED", "quantity": "groups (of 16) in which e_5(g) > e_0(g)",
  "margin": 0.5, "margin_reason": "an integer count; the bar sits between 12 and 13, where binomial (16, 1/2) has 0.0106 above",
  "regions": [{"name": "EQUAL", "hi": 12.5}, {"name": "UNEQUAL", "lo": 12.5}], "separates": [["turned copies", "unrelated keys"]],
  "table": [{"hypothesis": "turned copies", "label": "G10's beat: R_(t+5) = Q R_t Q^T, exchangeable", "reads": [0, 12], "expect": "EQUAL"},
            {"hypothesis": "unrelated keys", "label": "15 drawn keys by t mod 15", "reads": 16, "expect": "UNEQUAL"}]},
 {"kind": "plant", "id": "G10-beat-spectra", "stake": "TURNED", "lands": 8, "must": "EQUAL"},
 {"kind": "plant", "id": "G10-drawn15-spectra", "stake": "TURNED", "lands": 16, "must": "UNEQUAL"},
 {"kind": "stake", "id": "LOSES", "quantity": "groups (of 16) in which Delta(15) > 0, when no length passes",
  "margin": 0.5, "margin_reason": "an integer count; the bar sits between 12 and 13",
  "regions": [{"name": "CHAIN-HOLDS", "hi": 12.5}, {"name": "CHAIN-LOSES", "lo": 12.5}],
  "separates": [["the chain is the joint", "the chain loses alignment"]],
  "table": [{"hypothesis": "the chain is the joint", "label": "G9's rotation walk: Delta(15) is noise about 0", "reads": [0, 12], "expect": "CHAIN-HOLDS"},
            {"hypothesis": "the chain loses alignment", "label": "a 15-byte key that is not the product of its steps", "reads": 16, "expect": "CHAIN-LOSES"}]},
 {"kind": "plant", "id": "G11-walk", "stake": "LOSES", "lands": 8, "must": "CHAIN-HOLDS"},
 {"kind": "stake", "id": "SCORE", "quantity": "bits per byte on CAL-1's protocol",
  "margin": 1e-6, "margin_reason": "RATCHET's f32 engine read 5.6e-8 off CAL-1's target; the margin is more than ten times that",
  "regions": [{"name": "LOW", "hi": 1.006349040}, {"name": "MATCH", "lo": 1.006349040, "hi": 1.008349040}, {"name": "HIGH", "lo": 1.008349040}],
  "separates": [["v6 as trained", "logits zeroed"], ["v6 as trained", "target leaked"]],
  "table": [{"hypothesis": "v6 as trained", "label": "the dense slot computes v6", "reads": [1.0073490, 1.0073492], "expect": "MATCH"},
            {"hypothesis": "logits zeroed", "label": "P5: uniform over 256 bytes", "reads": 8.0, "expect": "HIGH"},
            {"hypothesis": "target leaked", "label": "the true byte's logit set to 100", "reads": 0.0, "expect": "LOW"}]},
 {"kind": "plant", "id": "P5", "stake": "SCORE", "lands": 8.0, "must": "HIGH"},
 {"kind": "stake", "id": "HAAR", "quantity": "|mean tr(R)| / (1/2,000)^(1/2) over 2,000 draws at D = 192",
  "margin": 0.5, "margin_reason": "the statistic's own standard deviation is 1; the margin is half of it",
  "regions": [{"name": "HAAR", "hi": 2.955}, {"name": "NOT-HAAR", "lo": 2.955}], "separates": [["signs fixed", "signs not fixed"]],
  "table": [{"hypothesis": "signs fixed", "label": "modified Gram-Schmidt", "reads": [0, 2.0], "expect": "HAAR"},
            {"hypothesis": "signs not fixed", "label": "P6, Householder as LAPACK", "reads": [300, 400], "expect": "NOT-HAAR"}]},
 {"kind": "plant", "id": "P6", "stake": "HAAR", "lands": 348, "must": "NOT-HAAR"},
 {"kind": "stake", "id": "PROCRUSTES", "quantity": "largest entry error of the fitted key against R0 = P15",
  "margin": 1e-11, "margin_reason": "a hundred times the float64 bound 2 D kappa u, near 1e-13",
  "regions": [{"name": "RECOVERED", "hi": 1e-10}, {"name": "WRONG", "lo": 1e-10}], "separates": [["U V^T", "V U^T"]],
  "table": [{"hypothesis": "U V^T", "label": "the fit as specified", "reads": [0, 1e-13], "expect": "RECOVERED"},
            {"hypothesis": "V U^T", "label": "P7: 2 sin 24 degrees", "reads": 0.813, "expect": "WRONG"}]},
 {"kind": "plant", "id": "P7", "stake": "PROCRUSTES", "lands": 0.813, "must": "WRONG"},
 {"kind": "stake", "id": "EXACT", "quantity": "state values differing between the dense slot and its referee (G3; also G4, G13)",
  "margin": 0.5, "margin_reason": "an integer count; the bar sits between 0 and 1",
  "regions": [{"name": "EQUAL", "hi": 0.5}, {"name": "DIFFERS", "lo": 0.5}], "separates": [["the same operations in order", "one weight bit flipped"]],
  "table": [{"hypothesis": "the same operations in order", "label": "kernel and referee", "reads": 0, "expect": "EQUAL"},
            {"hypothesis": "one weight bit flipped", "label": "P3, at least one value at write 2", "reads": [1, 1682432], "expect": "DIFFERS"}]},
 {"kind": "plant", "id": "P3", "stake": "EXACT", "lands": [1, 1682432], "must": "DIFFERS"},
 {"kind": "stake", "id": "TEXT", "quantity": "window digests differing from the committed list",
  "margin": 0.5, "margin_reason": "an integer count; the bar sits between 0 and 1",
  "regions": [{"name": "SAME-TEXT", "hi": 0.5}, {"name": "OTHER-TEXT", "lo": 0.5}], "separates": [["outer_val as stated", "range shifted"]],
  "table": [{"hypothesis": "outer_val as stated", "label": "the downloaded file", "reads": 0, "expect": "SAME-TEXT"},
            {"hypothesis": "range shifted", "label": "P1, one byte", "reads": [1, 6572], "expect": "OTHER-TEXT"}]},
 {"kind": "plant", "id": "P1", "stake": "TEXT", "lands": [1, 6572], "must": "OTHER-TEXT"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "passing": ["none", "some"], "p_star": ["15", "other"], "confound": ["yes", "no"]},
  "branches": [{"id": "key: GATE-RED", "when": {"gates": ["red"]}}, {"id": "key: NO-PERIOD", "when": {"passing": ["none"]}},
               {"id": "key: CONFOUNDED", "when": {"confound": ["yes"]}}, {"id": "key: PERIOD-15", "when": {"p_star": ["15"]}},
               {"id": "key: PERIOD-OTHER", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "any_15": ["yes", "no"], "any_confounded": ["yes", "no"], "any_other": ["yes", "no"]},
  "branches": [{"id": "ORDER-BYTE, ORDER-DEPTH, RETURN: GATE-RED", "when": {"gates": ["red"]}},
               {"id": "line: PERIOD-15", "when": {"any_15": ["yes"]}}, {"id": "line: CONFOUNDED", "when": {"any_confounded": ["yes"]}},
               {"id": "line: PERIOD-OTHER", "when": {"any_other": ["yes"]}}, {"id": "line: NO-PERIOD", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "P_m": ["1", "15", "other", "F"], "spectra_5": ["EQUAL", "UNEQUAL"], "spectra_10": ["EQUAL", "UNEQUAL"], "confound": ["yes", "no"]},
  "branches": [{"id": "SCHEDULE write: GATE-RED", "when": {"gates": ["red"]}}, {"id": "SCHEDULE write: STATIONARY", "when": {"P_m": ["1"]}},
               {"id": "SCHEDULE write: NO-PERIOD", "when": {"P_m": ["F"]}}, {"id": "SCHEDULE write: CONFOUNDED", "when": {"confound": ["yes"]}},
               {"id": "SCHEDULE write: MIRROR-15", "when": {"P_m": ["15"], "spectra_5": ["EQUAL"], "spectra_10": ["EQUAL"]}},
               {"id": "SCHEDULE write: PERIOD-15-NOT-TURNED", "when": {"P_m": ["15"]}}, {"id": "SCHEDULE write: PERIOD-OTHER", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "any_mirror": ["yes", "no"], "any_not_turned": ["yes", "no"], "any_confounded": ["yes", "no"], "any_other": ["yes", "no"], "any_none": ["yes", "no"]},
  "branches": [{"id": "SCHEDULE line: GATE-RED", "when": {"gates": ["red"]}}, {"id": "SCHEDULE line: MIRROR-15", "when": {"any_mirror": ["yes"]}},
               {"id": "SCHEDULE line: PERIOD-15-NOT-TURNED", "when": {"any_not_turned": ["yes"]}},
               {"id": "SCHEDULE line: CONFOUNDED", "when": {"any_confounded": ["yes"]}}, {"id": "SCHEDULE line: PERIOD-OTHER", "when": {"any_other": ["yes"]}},
               {"id": "SCHEDULE line: NO-PERIOD", "when": {"any_none": ["yes"]}}, {"id": "SCHEDULE line: STATIONARY", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "passing": ["none", "some"], "loses_13": ["yes", "no"], "L_star": ["15", "other"], "confound": ["yes", "no"]},
  "branches": [{"id": "CHAIN write: GATE-RED", "when": {"gates": ["red"]}}, {"id": "CHAIN write: CHAIN-LOSES", "when": {"passing": ["none"], "loses_13": ["yes"]}},
               {"id": "CHAIN write: CHAIN-HOLDS", "when": {"passing": ["none"]}}, {"id": "CHAIN write: CONFOUNDED", "when": {"confound": ["yes"]}},
               {"id": "CHAIN write: JOINT-15", "when": {"L_star": ["15"]}}, {"id": "CHAIN write: JOINT-OTHER", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "any_joint15": ["yes", "no"], "any_confounded": ["yes", "no"], "any_joint_other": ["yes", "no"], "any_loses": ["yes", "no"]},
  "branches": [{"id": "CHAIN line: GATE-RED", "when": {"gates": ["red"]}}, {"id": "CHAIN line: JOINT-15", "when": {"any_joint15": ["yes"]}},
               {"id": "CHAIN line: CONFOUNDED", "when": {"any_confounded": ["yes"]}}, {"id": "CHAIN line: JOINT-OTHER", "when": {"any_joint_other": ["yes"]}},
               {"id": "CHAIN line: CHAIN-LOSES", "when": {"any_loses": ["yes"]}}, {"id": "CHAIN line: CHAIN-HOLDS", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "passing": ["none", "some"], "P_pos": ["15", "other"]},
  "branches": [{"id": "POSITION: GATE-RED", "when": {"gates": ["red"]}}, {"id": "POSITION: NO-PERIOD", "when": {"passing": ["none"]}},
               {"id": "POSITION: PERIOD-15", "when": {"P_pos": ["15"]}}, {"id": "POSITION: PERIOD-OTHER", "when": {}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"lines_1_to_6": ["green", "some red"], "SCHEDULE": ["MIRROR-15", "other"], "some_15": ["yes", "no"]},
  "branches": [{"id": "BEAT: GATE-RED", "when": {"lines_1_to_6": ["some red"]}}, {"id": "BEAT: BEAT-MIRRORED", "when": {"SCHEDULE": ["MIRROR-15"]}},
               {"id": "BEAT: PERIOD-15-ONLY", "when": {"some_15": ["yes"]}}, {"id": "BEAT: NO-BEAT", "when": {}}]},
 {"kind": "new_files", "paths": ["conformance/omega/KEY_BEAT1_STAKE.md", "conformance/omega/KEY_BEAT1_SHEET.md", "conformance/omega/KEY_BEAT1_RESULTS.md",
   "engine/kernel/SPEC_GW_DENSE.md", "engine/kernel/key_beat1/run.sh", "engine/crates/holon-kernel-ref/examples/gwdense.rs"]}
]
```
