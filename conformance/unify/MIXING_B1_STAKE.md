# MIXING-B-1: the quark mixing from the word's read, channel (b), on the up words and the down words

**DRAFT 2026-12-14, before its one review.** Campaign 135, with 131. Branch `unify/mixing-b1` (from
`unify/turn-spread1-run` at `ba108493`, which carries lane R's sources and TURN-SPREAD-1's instruments). No code for this
stake exists; nothing has been built or run for it. Records will be `conformance/unify/mixing_b1_runs/`.

## Seen when this was written (each counts zero)

- `LIGHT_FAMILIES_NOTE.md` (branch `unify/light-families-math`, `bdd6721e`): on channel (a), at the turn alike on three
  axes, the light levels are the six copies' even ladder, `gamma_k = 36 pi^2 c_k eps^2 / Gamma_h`, in two equal pairs and
  one single; the word-blind form gives no mixing. Its numbers came from TURN-SPREAD-1's level files.
- TURN-SPREAD-1 G-PLACE: channel (a)'s form at places 1 and 2 (whole frames) equals place 0 to `4.4e-16` (levels) and
  `2.2e-16` (spin vectors).
- The measured mixing, PDG 2024 (Ceccucci, Ligeti and Sakai, "CKM quark-mixing matrix", Eqs. 12.27, 12.28, opened):
  `|V_us| = 0.22501 +- 0.00068`, `|V_cb| = 0.04183 +0.00079 -0.00069`, `|V_ub| = 0.003732 +0.000090 -0.000085`,
  `J = 3.12 +0.13 -0.12 x 10^-5`, `delta = 1.147 +- 0.026`.
- No channel (b) form, rate or eigenvector has been computed by anyone. Lane R's certified kernel (`kernel.wasm`
  `6e83934a..`) refuses `ch = 3`: it carries channel A, `Global` and `Diluted` only (`SPEC_S1X_AMEND2.md`, `sxr_read`).

## 0. The spine and the record, read first

witness: `CIRISHolon.LightFamilies.word_blind_mixing_diagonal`
witness: `CIRISHolon.LightFamilies.compressed_eigvec`
witness: `CIRISHolon.MixingMirror.mixing_selection`
witness: `CIRISHolon.MixingMirror.mirror_kept_no_phase`
witness: `CIRISHolon.MirrorFamilies.odd_is_class_difference`
witness: `CIRISHolon.StrongCP.two_sectors`
witness: `CIRISHolon.SixSpin.secular_det`
witness: `CIRISHolon.SixSpin.cluster_form`

What they prove, and what this stake reads instead:
- `word_blind_mixing_diagonal`: one Hermitian form for both sets of words gives no mixing between levels. Here it is a
  gate (G-WORDBLIND) on channel (a), not a line.
- `mixing_selection`, `mirror_kept_no_phase`: forms that keep the mirror mix only states of one parity and hold no phase,
  so `V_us` and the phase sit on the part of the forms that breaks the mirror. This stake reads that part's effect, the
  up and the down forms' level vectors, and does not test the rule.
- `two_sectors`: whatever the forms, `arg det(M_u M_d) = 0`. Not tested.
- `secular_det`, `cluster_form`: a read of rank `r` gives the kept branch's levels as the zeros of an `r` by `r`
  determinant, and near the six copies a 6 by 6 form. Here `r = 1` (section 2).
- `compressed_eigvec`: at second order the light vectors are fixed by the copies' phases and the heavy vector's weights;
  channel (b) changes the weights by word, which is where a word can enter.

## 1. The question

The up and the down words of one doublet are read at the same point of the frame, one frame apart: a word is "read after
`j` of 3 steps, width from `b` frames ahead", and the up and down quarks of one colour share `j` and differ by `b = 1`
(`FRAME_SIXTEEN1_RESULTS.md`, S1; `SIXTEEN_FORCED1_RESULTS.md`). On channel (a) the read's place does not change the form
(G-PLACE), so the two words share one form and nothing mixes. Channel (b), `(1 - p) rho + p Z rho Z` with
`Z = P_off + P_on s_n` (MOVING-READ-1, C1), reads the spin along the fixed axis `n = (1, 1, 1) / sqrt 3`; a frame's shift
turns the copies' spin vectors against that axis, so the up and the down words take different forms. **What mixing do
the two forms' level vectors give, against the measured `|V_us|`, `|V_cb|`, `|V_ub|` and `J`?**

## 2. Definitions, fixed before any run

- **Channel (b) on the plane.** `E_b(rho) = (1 - p) rho + p Z rho Z`, `Z = 1 - 2Q`, `Q = P_on Pi_-`,
  `Pi_- = (1 - s_n) / 2`, `p = (1 - e^-h) / 2`: the record's `Global` read (`walkr::Block::read`, weights
  `(1 + e^-h) / 2`, `(1 - e^-h) / 2`) restricted to the plane. `P_on` is channel A's plane, `phi(q) = sqrt(f) e^(-i q sigma)`,
  `f = 1 / (2L)`.
- **Its rank-one kept form.** The same channel has the Kraus pair `{1 - c_b Q, sqrt(t_b) Q}` with `c_b = 2p`,
  `t_b = 4p - 4p^2` (check: `(1 - cQ) rho (1 - cQ) + t Q rho Q = rho - c(Q rho + rho Q) + (c^2 + t) Q rho Q`, and
  `E_b(rho) = rho - 2p(Q rho + rho Q) + 4p Q rho Q`). The range of `Q` in a block is one vector, `phi (x) |-n>`, so by
  `SixSpin.secular_det` with `r = 1` the kept branch's levels near the six copies are those of
  `H_b = (1 - c_b G_b) Z_6`, `Z_6 = diag z_J`, `G_b,ab = conj(<-n|u_a>) <-n|u_b> / (2L A_b(z))`,
  `A_b(z) = 1 - c_b <-n| R_reg(z) |-n>`, with `u_J`, `z_J`, `R_reg` exactly as `six_spin/sixspin_axes.mjs` builds them.
- **The words.** The down word's read starts the beat at sub-step `s`; the up word's at `s + 5` (one frame later).
  All 15 starts `s = 0 .. 14` are read; no start is chosen.
- **The level vectors.** For each word, the six right eigenvectors `x_k` of `H_b` at their refined roots (inverse
  iteration, as `sixspin_axes.mjs` amendment 1 does), unit norm, ordered by rate: `k = 1 .. 5` light ascending, `k = 6`
  the heavy. `V_kl = <x_k(up)| x_l(down)>`.
- **The four quantities**, at each mode and start:
  - `US = max |V_kl|` over light `k != l`;
  - `CB` = the largest and `UB` the second largest of `|V_6l|`, `l = 1 .. 5`;
  - `J6 = max |Im(V_ik V_jl conj(V_il) conj(V_jk))|` over `i < j`, `k < l` of the six.
  The rate-order labels name the levels; which two light levels are the light families is the research lead's ruling
  (`SIX_SPIN_FORM.md`), so the lines take the largest entries, which need no pairing.
- **A cell's value**: the median over the box's mirror modes and the 15 starts. **The line's value**: the median of the
  three boxes' values.
- **Turns.** The turn alike on the three axes, `eps_0(L) = 21 x 2^-16 / L` (TURN-SPREAD-1's `T0`, the rung), and the
  hand's `X = (0.021411882388725895, 0.020993026489482414, 0.021704879734873256)` (HAND-5, level 4, `lambda = 1`).
- **Read.** Strength `t = 1/2` on the lines; `3/4`, `1/4` printed beside. Boxes 15, 21, 27, with 72, 108, 108 mirror
  modes; branch C; 512 beats; the read first and then the walk.

## 3. Instrument and kernel tier

- **Kernel tier.** Lane R forked: a new channel `ch = 3`, channel (b) on the plane, added to `sxr_read` (and
  `sxr_deriv`'s refusal list) in the lane's WebAssembly, as `SPEC_S1X` amendment 7, committed before any gate. The fork
  takes the certified `kernel.wasm` `6e83934a..`'s sources and changes nothing on channels 0, 1, 2 (G-REPLAY). CPU only.
- **The referee.** `walkr::Block::read` gains `Channel::B`; `br3ref` gains `ch=b`. Built once into
  `/home/emoore/CIRISHolon/.claude/target-mixb`.
- **The form.** `six_spin/sixspin_b.mjs`, from `sixspin_axes.mjs`: `ch=a` prints what `sixspin_axes.mjs` prints;
  `ch=b` builds `H_b`; `place=` in sub-steps; `vec=` writes the six level vectors.
- **The host** `mixing_b1_runs/tools/mixb_host.mjs`; **the driver** `mixing_b1_runs/drive.sh`; data root
  `/home/emoore/CIRISHolon/.claude/data-mixb`.
- **The run.** Every job through the scheduler, one at a time:
  `~/.local/bin/grace-sched run --owner holon --kind "c135 mixing-b1 <stage>" --peak <GB> --priority low --wait 86400 -- nice -n 19 <command>`.
  The lane tables are made twice, in order, and compared on their canonical digests.

## 4. Gates (a red gate means no line is read)

- **G-COUNT.** `72, 108, 108` mirror modes on 15, 21, 27. EXACT.
- **G-REPLAY.** The forked kernel's channel A reproduces RANK-RATIO-1's nine box-21 tables, canonical digests of
  `rank_ratio1_runs/logs/canon1_L21.txt`: 9 of 9. EXACT.
- **G-BITS.** On each box, 96 channel (b) series (6 starts on the first 16 mirror modes, `t = 1/2`, the rung turn,
  `s = 0`) answered by the referee in kernel mode equal the forked lane's bit for bit: 96 of 96.
- **G-B-ZERO.** At no turn, under channel (b), the five sector starts keep their weight: `|ln F(512)| <= 4L x 2^-52 x 512`
  at every mode, box and strength.
- **G-B-HEAVY.** At no turn, the heavy start's one-beat fidelity equals `1 - p (1 - (1 - w (1 - s))^2)`, with
  `w = <b|P_on|b>` and `s = <u| s_n |u>` the start's plane weight and spin along `n`, within `4L x 2^-52` at every mode,
  box and strength (from `F = (1 - p) + p |<b|Z|b>|^2`).
- **G-FORM-PIN.** `sixspin_b.mjs ch=a` reproduces `six_spin/sixspin.txt` (`340bcadb..`) and `kept_branch.txt`
  (`87171158..`) byte for byte. EXACT.
- **G-FORM-B.** At each rung cell (3 boxes by 3 strengths, `s = 0`), for each light rank `i`, the median over modes of
  the kernel's channel (b) light rate over the form's level of that rank lies in `[0.875, 1.125]` (TURN-SPREAD-1's band).
- **G-WORDBLIND** (bar `16 L x 2^-52 / g`). On channel (a), at every rung cell and start, `US`, `CB` and `UB` lie at or under
  `b_W = 16 L x 2^-52 / g`, with `g` the smallest distance between two of the six roots in `z` at that mode: the
  rounding of a level (TURN-SPREAD-1's G-PLACE bar) over the gap is the largest turn of a vector that rounding allows.
  This is `word_blind_mixing_diagonal` read on the instrument.
- **G-CONV.** Every root at every line cell converged under TURN-SPREAD-1's amendment 1 rule.

## 5. Plants

plants:

Each plant is nonzero in the sector the plant acts on, named in its row with its carrier.

| plant | the fault | gate or line | the sector | it fails when |
|---|---|---|---|---|
| P-COUNT | the cone exclusion dropped | G-COUNT | the mode set | box 27 gives 108 |
| P-REPLAY | `eps` doubled | G-REPLAY | channel A's carrier | 1 of 9 digests or more equal |
| P-BITS | `h` moved by `1e-9` on the lane | G-BITS | channel (b)'s strength | 1 series of 96 or more equal |
| P-B-ZERO | channel (b) applied with `P_on = 1` (the `Global` read) | G-B-ZERO | the plane's reach | G-B-ZERO passes at every mode |
| P-B-HEAVY | channel A's `F_b(1)` given as channel (b)'s | G-B-HEAVY | the heavy start | passes at 1 mode or more |
| P-FORM-PIN | the momentum count `2L + 1` | G-FORM-PIN | the form's sum | the output equals the record's |
| P-FORM-B | `Pi_+` for `Pi_-` in `G_b` | G-FORM-B | the read's spin sign | G-FORM-B passes at every cell |
| P-WORDBLIND | channel (a)'s up form replaced by channel (b)'s at one cell | G-WORDBLIND | the word's form | G-WORDBLIND passes |
| P-CONV | the convergence bar over `2^20` at one line cell | G-CONV | the root search | every mode still converges |
| P-HIT | each line's value replaced by its measured value | every line | the bands | a line fires other than HIT |
| P-BOX | box 27's cell value times `phi^3` | every line | the box | a line fires other than BOX |

## 6. The lines (exactly one branch fires on each)

Eight lines: `US`, `CB`, `UB`, `J6`, each at the rung turn and at the hand's `X`, strength `1/2`. Targets
`0.22501`, `0.04183`, `0.003732`, `3.12e-5`. The branches are taken in order; the first whose condition holds fires.

| branch | fires when | what it states |
|---|---|---|
| **NOT-READ** | a gate red, or a line cell's root unconverged | the line takes no read |
| **BOX** | a box's value lies outside a factor `phi` of the median of the three | the value is not free of the box; the box's scale is owed (MOVING-READ-1's T5) |
| **ZERO** | the value is at or under `2 b_W`, `b_W` the largest G-WORDBLIND bar at the line's cells | channel (b)'s word dependence gives no mixing at this size |
| **HIT** | the value lies in `[0.875, 1.125]` times the target | the walk's up and down forms give that entry |
| **ORDER** | the value lies within a factor 2 of the target | the entry at twice the width the form holds; the factor is printed |
| **AWAY** | none of the above | the value and its factor from the target are printed |

The edges: `0.875` and `1.125` are G-FORM-B's band, the width to which the form holds the kernel; a factor 2 is twice
that order; `phi` is TURN-SPREAD-1's box band; `2 b_W` is twice the instrument's own floor.

**Printed beside, deciding nothing:** the full `|V|` medians; each line at strengths `3/4` and `1/4`; per start `s`;
the departure of `V` from unitarity; `V` on channel (a) at places `s`, `s + 5` (the control); the content weights of
each level vector (pair and parity, `sixspin_axes.mjs` amendment 1).

## 7. Forecast (counts zero)

At the rung, `compressed_eigvec` puts the light vectors at `k_J ~ h_J / (theta_J - mu)`, with the ladder's phases common
to both words and the heavy weights `h_J ~ conj(<-n|u_J>)` differing by word at first order in the turn: `CB` and `UB`
first order in the turn, so ZERO or AWAY low; `US` from the equal pairs, whose split each word makes its own way, order
one: AWAY high; `J6` AWAY. At the hand's `X` the six levels share the read (`LIGHT_FAMILIES_NOTE.md`), and G-FORM-B
holds only at the rung: the hand's lines take what fires.

## 8. What each outcome states, and what it owes

- **HIT** on a line: the word's read, channel (b), gives that mixing entry from the walk with nothing chosen. Owes the
  rest of the matrix and the pairing's ruling.
- **ORDER, AWAY:** channel (b) at this size gives that entry at the printed factor. Owes the next carrier, staked.
- **ZERO:** channel (b)'s word dependence gives no mixing at this size; the mixing is owed to another part of the read.
- **BOX:** the box's scale (MOVING-READ-1's T5), staked.
- **NOT-READ:** the gate is printed; the read is owed on a fixed instrument.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-VOLUME-SCALE, M-PARITY-PROTECT, M-PROVENANCE-OVERREACH, M-HOMOG

- M-PLANT-OBS, M-PLANT-SECTOR: every plant names its gate, its sector and its failing condition.
- M-VOLUME-SCALE: three boxes, the BOX branch before any hit.
- M-PARITY-PROTECT: the mirror's parity is printed with each level vector; no line assumes it.
- M-PROVENANCE-OVERREACH: each digest names what it digests.
- M-HOMOG: the read is local to the plane; the word enters by the spin sign, an inhomogeneity the lines read and do not assume.
