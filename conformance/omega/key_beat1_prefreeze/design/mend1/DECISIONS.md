# KEY-BEAT-1, mend 1: the decisions every designer works from

You are one of five designers of mend 1 (draft 2) of the KEY-BEAT-1 stake. The session that wrote draft 1 took the
decisions below after reading all four reviews. Work inside them. Where a decision is wrong on the facts or on the
arithmetic, say so in your design file with the evidence and give the fix you recommend; do not silently depart.

## Files

- Worktree: `/home/user/cirisholon/.claude/wt-key-beat` (branch `forward/key-beat1`). Read only for you: no edit to any
  file in the worktree, no commit, push or stash. Only the integrator edits the stake, later.
- Draft 1: `conformance/omega/KEY_BEAT1_STAKE.md` (598 lines, commit c139480d9). Read it in full.
- Reviews (commit fb9f89937), in `conformance/omega/key_beat1_prefreeze/`: `REVIEW_HOLES_D1.md` (lens HO, 23 holes),
  `REVIEW_BARS_D1.md` (BA, 13), `REVIEW_RELATIONAL_D1.md` (RE, 8), `REVIEW_FEASIBLE_D1.md` (FE, 13),
  `SESSION_NOTE_D1.md` (SN, 6 points; not an independent review). Verdicts: fix first, fix first, fix first, redraft.
- The process: `PROCESS.md` (section 4, a registration's life; the thirteen rules). The misfits:
  `conformance/gravity/MISFITS.md`. The spine: `lean/CIRISHolon/StraightLine.lean` (frame at 156, turn, beat,
  `step2_three_frames_one_beat`). The lane: `engine/kernel/SPEC_GOLDWORM.md`, `engine/kernel/GOLDWORM_LANE_LOG.md`.
- The format to copy for a mended stake: GW-INFER-1, frozen, in the worktree `/home/user/cirisholon/.claude/wt-gw-infer`:
  `conformance/omega/GW_INFER1_STAKE.md` (head lines 1-27 for the draft history; section 20 at line 1083 for the mend
  tables) and `conformance/omega/GW_INFER1_SHEET.md` (the blind author's sheet).
- RATCHET's clone `/home/user/ratchet` is read only (never run its phone_engine; never read branch
  `claude/wizardly-volta-t7aw8t`).
- The wasm-tools check is in `/tmp/claude-0/s/198441886345/scratchpad/keybeat/mend1/wasm_tools.txt`.

## What you must not do

Never open `/tmp/claude-0/s/198441886345/scratchpad/hold-blind/` or any sealed record. Never read TinyStories-train
bytes 84,000,000 to 89,999,999. Load no weight of v6 into running code and compute no state of any model and no staked
quantity: every check you run is on synthetic matrices, synthetic text or draws, with seeds and sizes you state (as the
reviewers did). Python with numpy in your own scratch directory is fine for checks (nothing in the repository). Run
under `nice -n 19`, at most 2 threads (`OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2`), small memory; the other designers
share the machine. Time nothing that belongs to the campaign; GW-INFER-1's sealed times stay sealed.

## The house voice (CLAUDE.md, the stake's own)

Plain statements, numbers with their sources, every number derived or cited. No hedge words: never "may", "might",
"suggests", "appears", "if correct", "toy", "not yet", "still to be", "indicative". No model identifier strings. A fix is
text in the stake's voice, ready to paste: short declarative sentences, the stake's names (writes, positions, quarters,
groups, keys, words), backticks for symbols as draft 1 writes them.

## The decisions

**D1. Write 0 enters no key** (HO H1, BA H1, FE H1). Centred per position, write 0 is `wte[b] - mean wte[b]`: rank at
most the distinct bytes at that position less one, below 192; the solver refuses it. Section 6 says so. Write 0's
confound role passes to POSITION's list and TEXT's list (run 0 reads its two parts directly). Keys exist at writes 1 to
12 only. Depth keys are `D_w: x_(w,t) -> x_(w+1,t)`, `w = 1..11` (11 keys). ORDER: 12 lag-1 pooled byte keys and 11
depth keys, 23 keys x 31 values of `p` = 713 comparisons. RETURN: 12 writes x 31 lags = 372. G15 at writes 1, 6 and 12.
Draft 1's G11 (write 0 stationary) and its schedule carriers on write 0 are struck (D6 replaces them).

**D2. A refused key** (FE H3, BA H1). The polar route of D9 refuses a key only at numerical rank deficiency (the bar
derived in D9). A refused key is named and counted. At a read write it makes that write's answer UNRESOLVED on every
rule that reads the key; in a gate's synthetic set it turns the gate red. Designer A4 states which early positions, if
any, are left out by rule before any read (draft 1 leaves out position 0; position 1's state is a function of two
bytes), with the reason, so that no position is dropped after a look.

**D3. The architecture control is DS** (RE H6, HO H4, H21, M-CAUSE-WITHOUT-ITS-CONTROL). DS (V6D's dense layout and
reader, every weight drawn) is read through every rule beside V6D. ARCHITECTURE-15 compares periods, not words: for
SCHEDULE, every V6D write reading MIRROR-15 or PERIOD-15 has DS reading `P_w = 15` at the same write; for ORDER and
RETURN, DS's same key reads `p* = 15` or least member 15. Where some V6D 15s are shared and some are not, the line reads
the unshared word and names the unshared writes, the shared ones listed (HO H7). S32 and V6Q32Z are printed only,
labelled "lane GW's architecture", on a reduced program that designer A5 sets to meet the budget (D12h).

**D4. Each set's own lists** (RE H7). POSITION is read on each set's own `wpe` (V6D's and V6Q32Z's are v6's; DS's and
S32's are drawn). TEXT's list is one (one text). CONFOUNDED(p) at a write uses that set's POSITION list and TEXT's
list. Synthetic sets are read without the CONFOUNDED step and without the ARCHITECTURE step (HO H10).

**D5. SCHEDULE's unit and counts** (BA H7, H13, HO H18). `s_w = 1.4826 median_t |nu_t| / 2^(1/2)` and `s^e_w` likewise,
with the variance algebra (BA H7) written in section 6. Unequal tests at `p = 1..32` (7,600 a write); the dip clause at
`t = 254 - p` does not exist (no `delta_t(p + 1)`), so there `repeat(t, p)` is "not unequal" only; "unbiased when the
expected fits are equal". `z_S` is recomputed from the final count, which includes D7's tests.

**D6. The floor, on the carrier of record** (BA H4, RE H1, RE H4, HO H6, M-PLANT-OBS, M-FLOOR-UNSTAKED,
M-EMPTY-SECTOR). The schedule carriers move from write 0 to every read write, and become additive, as the return
carriers already are: `x'_(w,t) = x_(w,t) + a r_w v_t`, with `r_w` the write's state rms (printed after the states are
written, before any rule is read), `v` a synthetic schedule process independent of the states, `v_0` Gaussian per
window (seeded), `v_(t+1) = G_t v_t` with `G_t` the schedule's sub-step key (Lean's frames and turn, 64 blocks of three
axes, angles `n phi_b`, `phi_b` in `[pi/8, 3 pi/8)`). Its cross-covariance is `M + a r (cross terms) + a^2 r^2 G_t`, so
at large `a` the key is the schedule itself (RE H1's defect does not arise) and the cross terms and `v`'s own term are
accumulated once per carrier, the ladder costing only one polar factor per key per amplitude. Four carriers: BEAT,
SYN-MOVED, SYN-13, SYN-TWIST (D7). Amplitude ladder `a` in {16, 4, 1, 1/4, 1/16} (designer A1 may change the rungs with a
reason). The gate: at `a = 16` every read write of V6D and DS reads BEAT MIRROR-15, SYN-MOVED PERIOD-15, SYN-13
PERIOD-OTHER(13), SYN-TWIST PERIOD-15. The floor `a_w` of a write is the least rung at which all four read their words
there and at every larger rung. A write whose floor is above 1 (no beat component at or below the model's own state rms
is read) reads BLIND. SCHEDULE per write: BLIND precedes NO-PERIOD; NO-PERIOD names `a_w`. The real and twin keys'
median cross-quarter `m` and their ratio are printed per write (RE H4's G16 print; it decides nothing). The synthetic
grid at a matched noise that BA H2 and H4 propose is not used for the floor: M-PLANT-OBS records five plants whose
synthetic calibration failed on the real carrier; the carrier of record carries the write's own noise, anisotropy and
tails. Synthetic sets stay in G12 (the rule's words on the spine's schedules) and G13.

**D7. The frame's shape** (RE H5, M-GAUGE-LAUNDER). MIRROR-15 requires, beside `P_w = 15` and `V_w(5) = 0`, that the
schedule's pairwise distances repeat under the shift by 5: under one turn `Q` with `R_(t+5) = Q R_t Q^T`,
`m(R_a, R_b) = m(R_(a+5), R_(b+5))` for every pair, which per-key spectra cannot see. Read cross-quarter, against the
shift by 15 (the exact repeat) as the comparator, a count `V^g_w(5)` with its own unit and bar; MIRROR-15 when
`P_w = 15`, `V_w(5) = 0` and `V^g_w(5) = 0`. The turn itself is not fitted (a quadratic orthogonal problem with no closed
form); sections 1 and 2 say the read sees the frames' spectra and the pairwise distances of their keys, which one common
turn gives. SYN-TWIST (period 15; frames 1 and 2 conjugates of frame 0 with a fresh Haar rotation per key) has equal
lag-5 spectra and must read PERIOD-15, not MIRROR-15. Designer A1 defines the statistic and its pairs, verifies it on
synthetic schedules (BEAT passes, SYN-TWIST fails, SYN-MOVED fails), and counts its tests.

**D8. CHAIN** (BA H2, RE H3). Replace `chi` by a statistic whose expectation is zero when the chain holds, at every
noise: the agreement corrected for attenuation (Spearman 1904), `r_t = a_CK / (a_C a_K)^(1/2)`, `a_XY` the mean over the
cross-quarter pairs of `tr(X^q^T Y^q') / D`, which estimates `tr(C^T K) / D` of the population keys whatever the
shrinkage of the fits; a break when `1 - r_t` exceeds a bar whose unit comes from a null carrying both C's and K's noise
(for instance the split-half spread). CHAIN is VOID at a write (named) when the chain or the lag-15 key is not
reproducible beyond its floor. G12 adds a nonlinear carrier NL-BEAT (`x_(t+1) = tanh(g G_t x_t) / g` plus noise, gain
and noise stated) and states what CHAIN reads on it. The hypothesis table separates HM (MIRROR-15 and CHAIN-HOLDS:
BEAT-HELD) from HN (MIRROR-15 and CHAIN-BREAKS: a schedule whose steps do not compose as keys: BEAT-SPLIT) and from HS
(PERIOD-15: NO-BEAT). Designer A2 defines, verifies across noise (BA H2's scan, in order and reversed) and on NL-BEAT,
and sets the bar and the VOID rule.

**D9. Numerics** (HO H2, H12, BA H5, H10, FE H2). A polar route whose result is orthogonal to working precision
whatever the condition number, with its accuracy bound stated (for example a one-sided Jacobi SVD of `M`, error of order
`kappa u`, or another route of the same order at lower cost: the cost matters, D12h). Refusal only at numerical rank
deficiency. The comb's bar `p^2 D^2 eps_64 + p D ||R^T R - I||` (BA H5). Phases by a route whose error is derived
(`atan2` on Schur blocks, or the conditioning of `acos` at +-1 bounded and carried into `d`'s tolerance). G10 rewritten
for the route, P10a flipping the sine in V's accumulation only so the sweeps converge and the reconstruction refuses.
G15's tolerances derived from the route's bound (and from any backward-stable route the blind author uses: the sheet
may prescribe the algorithm), twin keys included (SN N6).

**D10. The twin** (HO H23, BA H6, RE H2, SN N6). The twin pairs `x` from window `j` with `y` from another window of the
same fit: a quarter fit `j' = 1024 q + ((j - 1024 q + 512) mod 1024)`, a group fit `256 g + ((j - 256 g + 128) mod
256)`, the full fit `(j + 2048) mod 4096` (HO H23's form). The twin is a noise reference: its median cross-quarter `m`
is printed (D6) and nothing decides on it. "A 15 answer needs its twin to read none" is struck from every rule and
RETURN's "exceeds the twin's `h(k)`" is struck: the twin cannot read a 15 on any input (BA H6, RE H2a,
M-CONTROL-CANNOT-FAIL). The null that can fail is PERM (BA H6's alternative): each write's keys re-indexed by one fixed
permutation of `t` (seeded), read through SCHEDULE; a 15 answer stands only when PERM reads no 15; its plant is a copy of
the reader that adds a term in `t mod 15` to every `delta`, under which PERM must read `P_w = 15`. G12 adds SYN-SIGMA
(`x_t = S_(t mod 15) g_t` with a weak stationary pairing, RE H2b): what SCHEDULE reads on it is staked from a check, and
section 16 says what a 15 answer does not separate (keys driven by the pairing or by a covariance schedule).

**D11. Answer logic** (HO H5, H7, H8, H9, H10, RE H7). K1 to K3 make GATE-RED every rule that reads states (ORDER,
RETURN, DEPTH, SCHEDULE, CHAIN, JOINT); POSITION reads GATE-RED on G0, G1, G13 and TEXT on G0, G2, G13, nothing else. K5
kills only when the gates are green, SCHEDULE reads NO-PERIOD with each read write's floor named and no write BLIND or
UNRESOLVED, ORDER NO-PERIOD, RETURN NO-RETURN and JOINT NO-BEAT; the kill names the floors. RETURN's set `K_f` is per
fit; an answer stands when all 17 fits give the same least member (or all give none), else UNRESOLVED (HO H8). The
hypothesis table agrees with every rule's line (HO H7's HA row).

**D12. Engineering** (FE H4 to H13, HO H3, H11, H13, H14, H17, H19, H20, BA H3, H13a, SN N1 to N6).
(a) G6 reads `cal_score.mjs`'s read log: no byte below 17,764,697 and none at or above 19,447,282, the count printed,
EXACT; P6b lands at 52. (b) G2's read-log check is applied to every host that reads text, after it reads. (c) P4b's
count follows from the stride (row 0 is unchanged: 191, HO H13), checked. (d) wasm-tools 1.263.0, installed by
`cargo install --locked wasm-tools --version 1.263.0` as step 0 of the order; G5 prints it and is red if another
version builds; both 1.263.0 and 1.264.0 rebuild `kernel.wasm` and `gw.wasm` byte for byte here (wasm_tools.txt).
(e) Absolute addresses throughout the memory sentence. (f) The memory peak recounted with the twins' accumulators and
the depth keys' second state file, under 12 GB of the 15. (g) G7's distance named `e(K, PE)`, the largest absolute logit
difference over the 32 windows, their positions and the 256 outputs, the planted distances in the same measure.
(h) **Cost, counted in f64 multiply-adds, at most 1.0e14 for the whole program** (every set's reads, the floors, the
gates, G12 and G13), and the forward passes counted apart (f32 on the kernel). Measured on this container for planning
only (not a staked quantity, never written in the stake): Node does about 1.0e9 f64 multiply-adds a second per thread
on a 192 x 192 product and 0.7e9 on a rank-one accumulation, 4 threads. Draft 1's program counts about 5.6e14 (FE H5).
Ways to the cap: the full fit as the sum of the 16 group fits' sums (exact, with the centring corrected); a stated stride
of positions for pooled keys; the twins computed only where printed; S32 and V6Q32Z on the reduced program; the floor's
cross terms accumulated once per carrier. (i) G15's synthetic files named and counted, the disk floor kept (30 GB free,
53 GB now). (j) The text's source named (dataset `roneneldan/TinyStories`, file `TinyStories-valid.txt`,
`https://huggingface.co/datasets/roneneldan/TinyStories/resolve/main/TinyStories-valid.txt`), fetched into the run's
scratch when absent; G2 refuses any other bytes; `TinyStoriesV2-GPT4-valid.txt` is another file, not used. (k) G3 reruns
every pin of `engine/kernel/pinsgw.json`, families and count stated. (l) `g1_goldworm_dense.wat` is a copy of the lane's
attention, block, forward and core at the dense index (`bi = 4 + 8 l`, 52 OFFS), said so. (m) V6Q32Z's name map cited
where it is (FE H12 names RATCHET's `experiments/kindscope/path1.py:39`; check). (n) RETURN's positions `t = 1..255 - k`.
(o) `new_files` complete. (p) Section 17 becomes positions taken (SN N1 a to f), the reading of the lead's words kept,
overrulable. (q) Section 18 adds the comment on RATCHET issue 43 (its text put before the research lead first) and the
copy of the design files into `conformance/omega/key_beat1_prefreeze/design/` with the freeze. (r)
`conformance/omega/KEY_BEAT1_SHEET.md` is written with the mend; the freeze records its sha256. (s) The return carrier
at `a = 1024` is the gate; `a = 32` and `a = 1` printed beside it (SN N5). (t) G15 compares the twin keys too (SN N6).
(u) A gate G17: every state of a copy conjugated by one fixed Haar rotation; every printed quantity and every answer word
equal to the original's within G15's tolerances (RE H8, M-PRESENTATION-VERDICT). (v) M-EMPTY-SECTOR,
M-PRESENTATION-VERDICT and M-CAUSE-WITHOUT-ITS-CONTROL join section 2's misfit line and section 14.

## What each designer returns

Write your design to `/tmp/claude-0/s/198441886345/scratchpad/keybeat/mend1/design_<your name>.md`, your scripts in
`/tmp/claude-0/s/198441886345/scratchpad/keybeat/mend1/<your name>/`. The file holds:

1. For every hole assigned to you, a block headed with its id (`HO H7`, `BA H2`, ...): the hole in one line; how you
   checked it (file:line, the computation, its numbers); the fix as stake text ready to paste, each piece headed with
   the section of draft 1 it replaces or joins ("replaces section 6, rule SCHEDULE, the bullet Statistics" or "new
   paragraph after section 6's Confounds"); and the mend-table row in five columns
   `| lens | the hole, in a few words | checked how | action: fixed where, or kept why |` (the integrator numbers it).
2. Every number you derive, with its derivation and, for a simulated one, the script, seed and sizes.
3. What you assume from the other designers, and anything in this file you found wrong, with the evidence.

Then return the short structured summary your schema asks for.
