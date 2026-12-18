# HAND-CARRIER-1 amendment 1 (2026-12-18): G-RANGE-F's `T` and plant, G-RESET-F's closed form, line C at a fixed point

Committed alone on `hand1/carrier1-stake`, on the frozen stake (`HAND_CARRIER1_STAKE.md` at
6845c60957016405a0e3ff7605f80d8db3be1cd3, not changed) and before the rerun of read 1, line C at `lambda_3 = 0.946455`
(B4a). A draft for the research lead's word, redrafted after its one review in a commit of its own on a0036c05, which
stays as it is. Every clause of the stake not named here stands.

**How it was written.** The first draft's sections 1 to 5 (a0036c05) were written from the record and the spine:
`NuThirdRead.lean`, `ReadStack.lean`, and the NU-DOSE-1, KEPT-READ-1 and HOP-READ-1 stakes, amendments and results on
main at fd430a56. Of read 1's output, `HAND_CARRIER1_RESULTS.md` alone was opened after them, for section 6. The read-1
logs (`hand_carrier1_runs/read1/logs/`: `TIMES.txt`, `bit.txt`, `frange_0.946455.txt`, `freset.txt`, `fseries.txt`,
`hfork.txt`, `hmode.txt`, `hop.txt`, `hplace.txt`, `nu_fork.txt`, `nu_ref.txt`, `replayh1.txt`, `replayk1.txt`) and the
gate output `hand_carrier1_runs/read1/run_gates.out` were seen by name in e5c77981's list of files and not opened.
a0036c05's header says they were opened; it was wrong. The
brief that ordered this amendment had already said: read 1 ran its gates after the freeze; G-RANGE-F at
`lambda* = 0.946455` read red, so line C read NOT-READ and no staked read was taken; on the fresh schedule C1's two
members level off above `0.25`, the same `F` at beats 171 and 172, so `T` sat at its cap of 171 and did not follow the
third pair; every series on the fresh schedule levels off to a stationary `F`; G-RESET-F's closed form leaves out the
factor `c^30`, and the instrument used the record's channel. The first draft was written knowing that, and this redraft
with section 6 in view (M-RETRODICTION-AS-PREDICTION).

## 1. The take, and what "the walk takes more from the member that moves with the read" means on each schedule

A member's take is the fidelity with its start that the read removes: `L(t) = -ln F(t)`, `F(t)` the fidelity with the
start after `t` frames or beats, `F(0) = 1`. NU-DOSE-1 reads it by its rate: "The take is read as the rate `G` of the
fidelity with the start" (`NU_DOSE1_STAKE.md`), `G` minus the least-squares slope of `ln F` over a window. The walk
takes more from the member whose `G` is larger. Schedule by schedule:

| schedule | reader | the take read | the walk takes more from the member moving with the read |
|---|---|---|---|
| NU-DOSE-1: one frame repeated, read then frame | a fresh reader each frame, channel A at `h` | `G` over frames 64 to 512 | `Delta_3 = G_against - G_with < -2 z_G` (WITH); on the frame that member is `k1 = +pi/4` |
| KEPT-READ-1: the beat of three stacked frames | one reader kept across the beat, turned `pi/12` a frame, the mixture once a beat | `G` over beats 22 to 171 | `Delta_3K = G(k1 = -pi/4) - G(k1 = +pi/4) > 2 z_G` (MINUS); on the beat that member is `k1 = -pi/4` |
| HOP-READ-1: the beat of fifteen hops | one reader kept across the beat, turned `pi/60` after every hop, the mixture once a beat | `G` over beats 22 to 171 | `Delta_3H = G(k1 = -pi/4) - G(k1 = +pi/4) > 2 z_G` (MINUS), the `k1 = -pi/4` member |
| the F carriers (H-F0, H-F3, H-F5): the beat of fifteen hops | a fresh reader at every hop, channel A at `lambda*` | `G` over beats `ceil(T/8)` to `T` | `Delta > 2 z_G` (MINUS), the `k1 = -pi/4` member |

The spine under the table. `NuThirdRead.takes_with`: NU-DOSE-1's two rows read `Delta < -bar` at both strengths, the
stake's WITH, with the sign `s = 1` (`sign_with`). `ReadStack.turn_step`, `kept_stack`, `kept_three_thirds`: a kept
reader's turns add, and three turns of `pi/12` make the quarter turn, the beat's bit whole. `fresh_two`: two fresh
readers multiply their overlaps; `fresh_three_thirds`: on fresh readers the thirds do not make the whole. The F
carriers' reader is the fresh one, at `lambda*` a hop.

**Where the take stops growing.** On a pair level over its window `G` reads TIE (M-FIXED-POINT-TRAJECTORY). The record
reads that regime by `G` and states it (NU-DOSE-1's amendments 3 and 5); line C reads `G` as frozen.

## 2. `T` and the floor (fault a)

G-RANGE-F's `T` stands as frozen, from C1's series. The floor is the record's `0.25` and refuses, as NU-DOSE-1's
amendment 4 and KEPT-READ-1's and HOP-READ-1's G-RANGE use it.

## 3. G-RANGE-F's floor and plant (fault b)

G-RANGE-F reads, at each stage, `T >= 2` and `F >= 0.25` on every staked series over beats 1 to `T`; either failing is
red and makes line C NOT-READ until an amendment, as frozen.

Its plant, in place of "`T` doubled": the four staked series, C1's two members and the third pair's two, with the start
vector scaled by `2^(-1/2)`, read over beats 1 to the `T` C1's unplanted series set. `F` scales by `1/4`, so the planted
`F` is under `0.25` at every beat at which `F < 1`, every beat after the read has taken anything. It is NU-DOSE-1's
amendment 3 plant, made there for the same fault: that read saturates, "so no strength of this read takes `F` far below
one half. The plant was chosen, not derived", and the new plant was "a fault in the fidelity, the quantity the gate
reads". It is nonzero in `F`, the sector the plant acts on, at every beat of a green gate, so it convicts on a green
gate. It is pre-checked to fire on this schedule before the gate is judged (HOP-READ-1's G-RANGE; M-PLANT-OBS), and a
plant that fails its pre-check makes line C NOT-READ until an amendment. Landing value: section 6's G-SERIES-H beat 1,
`0.871367564336714`, planted to a quarter, under `0.25`.

Why "`T` doubled" goes: it fires only where a staked series is under the floor somewhere in beats 1 to `2T`. On a green
gate every staked series is over the floor through `T`, and a level `F` reads past `T` what it read at `T`, so the plant
convicts nothing. The record's other kind of plant, a stronger read (KEPT-READ-1's `theta = pi/4`, HOP-READ-1's
`theta_h = pi/20`), fires only where the stronger read takes a staked series under `0.25`, which no derivation in the
record gives on this schedule; NU-DOSE-1's amendment 3 met the same on one frame.

## 4. G-RESET-F's full closed form (fault c)

In place of "the closed form ...: the diagonal kept, the coherence times `(1 - lambda)^30`":

With the hops replaced by the identity and the plane held at one place (HOP-READ-1's G-RESET), two beats of thirty fresh
reads at `theta_h` equal thirty steps of the record's fresh read within `(30 n + 30) eps = 4.33e-13` a word. The
record's fresh read is channel A, `rho -> K0 rho K0^dag + K1 rho K1^dag`, `K0 = P_off + c P_on`, `K1 = s P_on s_n`,
`c = cos theta_h = sqrt(1 - lambda/2)`, `s = sin theta_h = sqrt(lambda/2)` (`KEPT_READ1_STAKE.md`: "A fresh reader each
frame is instead, frame by frame, `(1/2)(V_+ rho V_+^dag + V_- rho V_-^dag) = K0 rho K0^dag + K1 rho K1^dag`";
KEPT-READ-1's G-FRESH). With `Pi_+- = P_on (1 +- s_n)/2`, the plane's two halves:

| block of `rho` | one fresh read | thirty: the closed form |
|---|---|---|
| `P_off rho P_off`: the rest | kept | kept |
| `P_on rho P_off`, `P_off rho P_on`: the plane with the rest | times `c` | times `c^30 = (1 - lambda/2)^15` |
| `Pi_+ rho Pi_+`, `Pi_- rho Pi_-`: each half of the plane | kept (`c^2 + s^2 = 1`) | kept |
| `Pi_+ rho Pi_-`, `Pi_- rho Pi_+`: between the halves | times `c^2 - s^2 = 1 - lambda` | times `(1 - lambda)^30` |

At `lambda_3`, computed from its literal: `c^30 = 6.673389e-5` and `(1 - lambda_3)^30 = 7.270557e-39`.
The frozen clause holds the last two rows
and states neither of the first two. Read as written, it parts from the channel in the plane-with-rest block by
`1 - c^30` times that block, far over `4.33e-13` wherever the block is not zero. The bar is unchanged.

Its plant stands: the reader kept across the beat and mixed at the beat's end. With one reader kept, a beat's fifteen
turns add (`turn_step`, `kept_stack`), so over two beats the plane-with-rest block goes as
`cos^2 (15 theta_h) = 1.400843e-1` and the block between the halves as `cos^2 (30 theta_h) = 5.181571e-1`, against
`c^30` and `(1 - lambda)^30`: nonzero in both coherence blocks, the sector the plant acts on.

The factors' sources. `fresh_two` multiplies two fresh readers' overlaps, and thirty reads' factors are the same product
taken thirty times: the thirtieth powers of one read's. The factor `1 - lambda` between the plane's halves is the
overlap `cos 2 theta` of `ReadWidth.record_overlap`'s two records, `a = 1` and `a = -1`. The factor `c` of the
plane-with-rest block is the overlap `cos theta` of a turned reader with an unturned one, from `KEPT_READ1_STAKE.md`'s
form with `A^2 = P_on`: "`exp(-i theta A (x) sigma_x) = P_off (x) 1 + cos theta P_on (x) 1 - i sin theta A (x)
sigma_x`". That factor is the record's derivation, with no Lean theorem under it (M-SPINE-UNREAD).

## 5. Line C at a fixed point

`Delta_L = L(T; k1 = -pi/4) - L(T; k1 = +pi/4)` and `Delta_1L = L(T; m = 31) - L(T; m = 1)` are printed beside every
stage on the F carriers with `2 z_L`, `z_L = (30 n + 15) eps T / F_min`, deciding nothing, as NU-DOSE-1's amendment 3
printed `F(512)` beside M3. H-K15's line C stands as frozen.

G-RANGE-F's plant and the printed `Delta_L` and `Delta_1L` are a change to read 1's host and referee, the same
operations in the same order, committed alone after the lead's word on this amendment and before the rerun. G-RESET-F's
clause now names the channel the brief reports the instrument already runs. The rerun reads each stage twice and the
staked stage a third time, as `run_read1.sh` does.

## 6. What was seen before this amendment

`HAND_CARRIER1_RESULTS.md` at e5c7798157f00a1b89de0549d78c9f7e79e6e507 (`hand1/carrier1-run`; the bank ref
`refs/bank/2026-12-18/mac/hand1/carrier1-run` on origin names the same commit), opened after the first draft's sections
1 to 5 were written. Every number it reports, copied, not interpreted. The first draft changed no word of sections 1 to
5 after it was opened; this redraft changes them by the review's findings, with it in view.

**Its record.** Read 1 of section 9 on the stake frozen at 6845c60957016405a0e3ff7605f80d8db3be1cd3 (GANTT B4a,
campaign 44). Instrument 5cfc2160f1bc8efcb7a87297328b489a212aa412 (`kr1ref` from `kernel/kept-read1` at
4c08d0fe83b25fe3b2804aa2b83ba189baccbfca) and 262655ca7e208e2b6e7209a06fc72d6cdf8cf7a2 (the fresh schedule in the host
and its referee twin, committed together after the freeze and before any read). Fork
`3b92a91706097a91c65cc8f420a1e41bc9292c12060e24dea2ccbc50b6bfdcdd`, its plant `410c2a81...`; host `hc1.mjs`
`77130890a2b0939ade8e6cd510c29993e98860010adbe0fed526910fc4d99c66` (HOP-READ-1's `hr1.mjs` `46f51229...` unchanged);
referee binary `kr1ref` `5366db066bb9a693f9c518434819e5fac0e583043be276f9bb9d6327aa15a375`; every log in `SHA256SUMS`.

**Its finding**, as it states it: "G-RANGE-F reads red at `lambda* = 0.946455` (`theta_h = 0.758613`). C1's two members
hold at `F = 0.938534` and `0.264706`, the same at beats 171 and 172, so `T = 171`. Over beats 1 to 171 the third pair's
`k1 = +pi/4` member falls to `F = 0.249302`, below the floor `0.25`. Line C at `lambda_3` reads **NOT-READ**, no staked
read was taken, and the decision reads **WAITING** (section 8) on G-RANGE-F and its number, `0.249302 < 0.25` at
`T = 171`. The eleven gate jobs before it are green, each with its plant convicted."

**Its lines** (its table, copied):

| line | branch | by |
|---|---|---|
| A-F0 | holds at `0.946455` | section 4: off the six closings (`NoLogAtOne.closings`, `gap_iff`) |
| A-F3 | holds | section 4 (`Kb_zero_iff`, `Kb_lt_one`, `no_closing`) |
| A-F5 | holds off section 5's closings | section 4 (`Gamma_zero_iff`, `gap_iff`) |
| A-K3 | FAILS | section 4 |
| A-K15 | owed: read 2 at `lambda = 1`, read 5 at every rung | |
| HAND-9 | owed: read 2 | |
| B-F0 | FOUND, settled | section 5: `lambda_1`, `lambda_2` derived, `lambda_3` read by HAND-6; its location by HAND-6 amendment 6 owed |
| B-F5 | FOUND, settled | section 5: `mu_1` to `mu_4` derived |
| B-F3 | owed: read 4 (B1b) | |
| B-K15 | owed: read 2, then read 5 | |
| L-F0 | owed: read 6 | |
| L-F5 | owed: read 4 | |
| L-F3 | owed: read 4, after a rung reads `+` or `0` | |
| L-K15 | owed: read 5 | |
| **C at `lambda_3 = 0.946455`, the F carriers' reader** | **NOT-READ** | G-RANGE-F red (below) |
| C at the ends `0.90` and `0.95`, and at `0.9457`, beside | not run | a red gate stops the run |
| R | owed: after the decision | |
| W | owed: only under MANY with NOT BY THE WHOLE BIT | |
| **the decision** | **WAITING** | line C at `lambda_3` NOT-READ: G-RANGE-F, `0.249302 < 0.25` at `T = 171` |

Runs (section 10): twelve gate jobs, and none of read 1's 6 to 23 read runs.

**Its regime** (its paragraph, copied):

Regime: the beat's fifteen hop blocks at `L = 16`, `n = 64`, the plane across the middle axis, placement (F)
(`(6 t + c_h) mod 32`), the third pair at `k1 = +-pi/4` (`m = 2`, `30`) and C1 at `k1 = +-pi/8` (`m = 1`, `31`), each start
the band of the hop-beat matrix. The fresh schedule: at each hop, the hop's block, then a fresh reader (the turn at the hop's
place with sign `+1` on a copy and `-1` on the density, and their average), `c = sqrt(1 - lambda/2)`
(`3fe739adf019c0f6`), `s = sqrt(lambda/2)` (`3fe60367021bc685`) at the literal `lambda = 0.946455`.

**Its gates, in the order run** (its table, copied):

| gate | number | bar | plant, and its number |
|---|---|---|---|
| NU-DOSE-1 G-FORK | 6 blocks bit-equal; the certified kernel's 363 function bodies byte-equal in the fork's 366 | EXACT | an entry of `B_0` with its sign flipped: differs on all 6 |
| NU-DOSE-1 G-REF | 32 of 32 `B_m` bit-equal, on each of three blocks | EXACT | `a = (1, 1, 0)`: differs at 31 of 32 |
| G-FORK | `fork.wasm` `3b92a917...`, KEPT-READ-1's | EXACT | `plant_read.wasm` `410c2a81...`: differs |
| G-TURN | `sxr_turn` and `sxr_mixb` bit-equal to `kr1ref` on 32 drawn densities | EXACT | the sign, the mixture's weights: convicted |
| G-HOP | `0` | `40 eps = 8.882e-15` | hops 0 and 1 swapped: `0.25` |
| G-SERIES-H, fresh schedule | 2 beats, `F = 0.871367564336714`, `0.772522125699566`, bit-equal to `kr1ref` | EXACT | each frame's five reads at its start: `0.886724171514674`, `0.794721518333642` |
| G-PLACE-H | stored places (F) `0 1 1 2 2 3 3 3 3 4 4 4 6 6 6 6 7 7 8 8 9 9 9 9 10 10 10 12 12 12`, (H) `0 0 0 0 0 2 ...` | EXACT | (H)'s places offered as (F)'s: convicted |
| G-RESET-F | `5.551e-16` | `(30 n + 30) eps = 4.330e-13` | the reader kept across the beat: `4.348e-3` |
| G-REPLAY-K1 | `+1.594597168e-4` (`3f24e6948982e840`), bit for bit | EXACT | `theta = pi/6`: `-2.150872850e-3` |
| G-REPLAY-H1 | `+1.124973672e-3` (`3f526e7b485532ea`), bit for bit | EXACT | `theta_h = pi/30`: `-8.700719424e-4` |
| G-MODE | `1.388e-16` | `64 eps = 1.421e-14` | the frame's band: `0.2041` |
| **G-RANGE-F at `0.946455`** | **RED.** `T = 171`; least `F` over beats 1 to 171: `k1 = +pi/4` **`0.249302`**, `k1 = -pi/4` `0.257419`, C1 `0.938477` and `0.264702` | `F >= 0.25`, `T >= 2` | `T` doubled (342), pre-checked: fires |
| G-ZERO, and G-RANGE-F and G-ZERO at `0.90`, `0.95`, `0.9457` | not run | | |

**Its other numbers.**

- G-RESET-F's closed form as the instrument composed it: "on the plane, in `s_n`'s eigenbasis, the diagonal kept and the
  coherence times `(1 - lambda)^30 = 7.27e-39`, as the stake states; the off-plane block kept; and the coherence
  between the plane and the rest times `c^30 = (1 - lambda/2)^15 = 6.673e-5`, which the same channel fixes and the
  stake's clause leaves unstated."
- C1's members at beats 171 and 172 alike, to six figures: `F = 0.938534` (`k1 = +pi/8`) and `0.264706` (`k1 = -pi/8`);
  their least values over beats 1 to 171 `0.938477` and `0.264702`; `T = 171`, the window 22 to 171, `c_T = 1.930086`.
- The third pair's `k1 = +pi/4` member: least `F` `0.249302` over beats 1 to 171 and over 1 to 342 alike. The plant
  fires at `2T = 342`.
- Development runs before 262655ca, none recorded as a gate: `fseries` and `freset` at `lambda*`, `bit` and `replayh1`,
  with the numbers above; `frange` at `lambda = 0.5`: `T = 171`, least `F` over beats 1 to 171 and 1 to 342 alike
  `0.257479` (`k1 = +pi/4`), `0.257707` (`k1 = -pi/4`), `0.938481` and `0.264706` (C1), the plant not firing; `fread` at
  `lambda = 0` through a scratch copy that admits `0`: `T = 171`, window 22 to 171, `c_T = 1.930086`,
  `Delta = -1.83e-16`, TIE. No line C read at a strength in `(0, 1]` was taken.
- Next, as it states it: the gates again, then the staked stage at `0.946455` three times (the third from a fresh build
  with another thread count) and the stages at `0.90`, `0.95` and `0.9457` beside, each read twice and compared byte for
  byte.
- The run: Mac mini, arm64, macOS 26.5.1, Node v26.3.0, rustc 1.96.0, no job scheduler, each job under `nice -n 19` with
  a pool of 3; the gate run from 2026-12-18T16:22:01-0600 to 2026-12-18T16:22:16-0600, G-RANGE-F from 16:22:09 to
  16:22:16.
- The rerun, as the results state it: "On this machine (Mac mini, arm64, macOS 26.5.1, Node v26.3.0, rustc 1.96.0),
  which has no job scheduler; each job ran as `nice -n 19 node --v8-pool-size=3 ...`, its literal command and its start
  and end in `hand_carrier1_runs/read1/logs/TIMES.txt`."

  ```
  cd engine
  RUSTC_WRAPPER= CARGO_TARGET_DIR=<target> CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 nice -n 19 \
    cargo build --release -p holon-kernel-ref --example kr1ref
  cd ../conformance/unify/hand_carrier1_runs/read1
  POOL=3 bash ./run_read1.sh gates <this directory>/logs <target>/release/examples/kr1ref <scratch directory>
  ```

- Its notes: `kr1ref` does not compile against main as it stands (main's `holon-kernel-ref` holds no `walkr` or `walkx`,
  main's `holon-closure` no `one_read`; 5cfc2160 brings the three over unchanged from 4c08d0fe); section 10 counts a
  line C read's three stages as "one run each", where section 6 takes HOP-READ-1's "each stage read twice", and
  `run_read1.sh` reads each stage twice and the staked stage a third time.

## 7. Left to the research lead

A forecast written with the result in view, deciding nothing.

- With `T` and the floor as frozen, the seen least `F` of the `k1 = +pi/4` member, `0.249302`, lies within beats 1 to
  171, so this amendment leaves G-RANGE-F's reading at `lambda*` as seen: line C at `lambda_3` reads NOT-READ again, and
  the decision WAITING.
- The floor's role at `lambda_3` is the lead's ruling. The `0.25` was set by hand in NU-DOSE-1's amendment 4 and used as
  a refusal. A floor changed now is set with `0.249302` in view (M-BAR-FROM-THE-READ).
- The record's remedies for M-FIXED-POINT-TRAJECTORY are a stake made universal or a carrier that provably moves
  (`MISFITS.md:28`).

## 8. Misfits and witness

misfits: M-RETRODICTION-AS-PREDICTION, M-BAR-FROM-THE-READ, M-FIXED-POINT-TRAJECTORY, M-PLANT-OBS, M-PLANT-SECTOR,
M-CONTROL-CANNOT-FAIL, M-SPINE-UNREAD, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH.

- M-RETRODICTION-AS-PREDICTION: every number of section 6, and the read-1 logs and `run_gates.out`
  (`hand_carrier1_runs/SHA256SUMS` at e5c77981), is SPENT: it bounds sections 2 to 5 and supports no branch of line C
  (MISFITS.md:67).
- M-BAR-FROM-THE-READ: `T` and the floor stand as frozen, set before any read; `z_L` is the frozen per-beat bound taken
  over `T` beats and decides nothing; a floor changed now is set with `0.249302` in view (section 7).
- M-FIXED-POINT-TRAJECTORY: on a pair level over its window `G` reads TIE; line C reads `G` as frozen, the level take is
  printed beside and decides nothing, and the record's remedies are a stake made universal or a carrier that provably
  moves (section 7).
- M-PLANT-OBS, M-PLANT-SECTOR: G-RANGE-F's plant is nonzero in `F` at every beat after the first take and lands at a
  quarter of G-SERIES-H's beat 1 (section 3); G-RESET-F's plant is nonzero in both coherence blocks. Each is pre-checked
  or convicted on this schedule before its gate is judged.
- M-CONTROL-CANNOT-FAIL: G-RANGE-F's plant convicts on a green gate (section 3); C1H fails when `Delta_1H <= 2 z_G1`, as
  frozen.
- M-SPINE-UNREAD: each theorem is cited for what it states: `fresh_two` the product of two fresh readers' overlaps,
  `record_overlap` the overlap `cos 2 theta` of a reader turned about `a sigma_x` with `a^2 = 1`, `turn_step` and
  `kept_stack` a kept reader's turns adding, `takes_with` NU-DOSE-1's two rows. The hypotheses the read constructs: a
  reader bit in `|0>` at every hop, turned about `P_on s_n (x) sigma_x`, whose square is `1` on the plane; on the rest
  the factor `c` is the record's derivation, as section 4 says.
- M-STALE-INSTRUMENT: the rerun's host and referee are cited by commit and digest in its results, with the change of
  section 5 committed alone before the rerun.
- M-PROVENANCE-OVERREACH: the results record the digest of every kernel, referee binary and host, and of every log
  (section 6).

witness: `CIRISHolon.ReadStack.fresh_two`, `CIRISHolon.ReadStack.kept_stack`, `CIRISHolon.ReadStack.turn_step`,
`CIRISHolon.ReadStack.kept_three_thirds`, `CIRISHolon.ReadStack.fresh_three_thirds`,
`CIRISHolon.NuThirdRead.takes_with`, `CIRISHolon.NuThirdRead.sign_with`, `CIRISHolon.ReadWidth.record_overlap`
