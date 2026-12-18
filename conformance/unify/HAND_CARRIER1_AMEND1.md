# HAND-CARRIER-1 amendment 1 (2026-12-18): G-RANGE-F's `T` and plant, G-RESET-F's closed form, line C at a fixed point

Committed alone on `hand1/carrier1-stake`, on the frozen stake (`HAND_CARRIER1_STAKE.md` at
6845c60957016405a0e3ff7605f80d8db3be1cd3, not changed) and before the rerun of read 1, line C at `lambda_3 = 0.946455`
(B4a). A draft for the research lead's word. Every clause of the stake not named here stands.

**How it was written.** Sections 1 to 5 were written from the record and the spine: `NuThirdRead.lean`,
`ReadStack.lean`, and the NU-DOSE-1, KEPT-READ-1 and HOP-READ-1 stakes, amendments and results on main at fd430a56.
`HAND_CARRIER1_RESULTS.md`, the read-1 logs and the gate output were opened after those sections were written, for
section 6. The brief that ordered this amendment had already said: read 1 ran its gates after the freeze; G-RANGE-F at
`lambda* = 0.946455` read red, so line C read NOT-READ and no staked read was taken; on the fresh schedule C1's two
members level off above `0.25`, the same `F` at beats 171 and 172, so `T` sat at its cap of 171 and did not follow the
third pair; every series on the fresh schedule levels off to a stationary `F`; G-RESET-F's closed form leaves out the
factor `c^30`, and the instrument used the record's channel. Sections 1 to 5 were written knowing that
(M-RETRODICTION-AS-PREDICTION).

## 1. The take, and what "the walk takes more from the member that moves with the read" means on each schedule

A member's take is the fidelity with its start that the read removes: `L(t) = -ln F(t)`, `F(t)` the fidelity with the
start after `t` frames or beats, `F(0) = 1`. NU-DOSE-1 reads it by its rate: "The take is read as the rate `G` of the
fidelity with the start" (`NU_DOSE1_STAKE.md`), `G` minus the least-squares slope of `ln F` over a window. The walk
takes more from the member whose take is larger. Schedule by schedule:

| schedule | reader | the take read | the walk takes more from the member moving with the read |
|---|---|---|---|
| NU-DOSE-1: one frame repeated, read then frame | a fresh reader each frame, channel A at `h` | `G` over frames 64 to 512 | `Delta_3 = G_against - G_with < -2 z_G` (WITH); on the frame that member is `k1 = +pi/4` |
| KEPT-READ-1: the beat of three stacked frames | one reader kept across the beat, turned `pi/12` a frame, the mixture once a beat | `G` over beats 22 to 171 | `Delta_3K = G(k1 = -pi/4) - G(k1 = +pi/4) > 2 z_G` (MINUS); on the beat that member is `k1 = -pi/4` |
| HOP-READ-1: the beat of fifteen hops | one reader kept across the beat, turned `pi/60` after every hop, the mixture once a beat | `G` over beats 22 to 171 | `Delta_3H = G(k1 = -pi/4) - G(k1 = +pi/4) > 2 z_G` (MINUS), the `k1 = -pi/4` member |
| the F carriers (H-F0, H-F3, H-F5): the beat of fifteen hops | a fresh reader at every hop, channel A at `lambda*` | on a falling pair `G` over beats `ceil(T/8)` to `T`; on a level pair the take `L(T)` (section 5) | `Delta > 2 z_G` on a falling pair, `Delta_L > 2 z_L` on a level pair (MINUS), the `k1 = -pi/4` member |

The spine under the table. `NuThirdRead.takes_with`: NU-DOSE-1's two rows read `Delta < -bar` at both strengths, the
stake's WITH, with the sign `s = 1` (`sign_with`). `ReadStack.turn_step`, `kept_stack`, `kept_three_thirds`: a kept
reader's turns add, and three turns of `pi/12` make the quarter turn, the beat's bit whole. `fresh_two`: two fresh
readers multiply their overlaps; `fresh_three_thirds`: on fresh readers the thirds do not make the whole. The F
carriers' reader is the fresh one, at `lambda*` a hop.

**Where the take stops growing.** The record reads the rate because its staked series fall over their windows. It also
holds a take that levels off. NU-DOSE-1's C1: "the plane reads the same comoving site every frame and empties it, so
`F_with` levels off and `G_with < G_against`"; "the comoving member's take saturates" (`NU_DOSE1_STAKE.md`). NU-DOSE-1's
amendment 5: at strong reads `G` "measures that window's slope, which at large `h` is the slope after the first decay".
On a pair level over its whole window, `G` is within `z_G` of zero on both members, and the frozen `Delta` reads TIE
whatever each member lost before the window: a TIE the levelling fires, which names no member (M-CONTROL-CANNOT-FAIL).
At a fixed point the take is the level, reached in the first decay, and the walk takes more from the member that keeps
less of its start. NU-DOSE-1's amendment 3 printed that quantity beside its line: "the member moving with the read keeps
`3.1e-6` more of its start after 512 frames than the member against it". The rate and the level can order a pair
oppositely: at `h = 2/512` NU-DOSE-1's slope took more from the member with the read (`Delta_3 = -8.442e-11`) while
`F(512)` left that member more of its start (`0.942505148` against `0.942502005`). So each pair is read by one of
the two, by a rule fixed here before the staked read: the rate where the pair falls, the level where it does not
(section 5).

## 2. `T`, from every staked series (fault a)

In place of G-RANGE-F's "`T` is set from C1's series at the same `theta_h`: the last beat, at most 171, with
`F >= 0.25` on both C1 members":

`T` is the last beat, at most 171, up to which every staked series at the stage's `theta_h` keeps `F >= 0.25` at every
beat from 1: C1H's two members (`m = 1`, `m = 31`) and the third pair's two (`k1 = +-pi/4`), the series KEPT-READ-1's
and HOP-READ-1's G-RANGE read ("Every staked series has `F(t) >= 0.25` over beats 1 to 171"). With `t0` the first beat
at which any of the four has `F < 0.25`, `T = min(171, t0 - 1)`; `T = 171` when no such beat comes by 171. The slope's
window runs from `ceil(T/8)` to `T`, and `c_T` and G-ZERO's bar `(30 n + 15) eps T` are taken at this `T`, as frozen.
`T` reads the least `F` of the four series, by one rule for both members of each pair, and no sign of any `Delta`
(M-BAR-FROM-THE-READ).

The floor is the record's `0.25`, unchanged: NU-DOSE-1's amendment 4 refuses a read "if `F_min < 0.25`", and
KEPT-READ-1's and HOP-READ-1's G-RANGE read it on every staked series over beats 1 to 171. With `F >= 0.25` each bar
that divides by `F_min` stays within four times its value at `F = 1`.

## 3. G-RANGE-F's floor and plant (fault b)

G-RANGE-F reads, at each stage: `T >= 2`, and `F >= 0.25` on every staked series over beats 1 to `T`. With `T` from
section 2 the floor holds over beats 1 to `T` by `T`'s definition, and the gate's red cell is `T < 2`, which makes
line C NOT-READ until an amendment, as frozen.

Its plant, in place of "`T` doubled": the four series with the start vector scaled by `2^(-1/2)`, read over beats 1 to
the `T` the unplanted series set. `F` scales by `1/4`, so the planted `F` is under `0.25` at every beat at which
`F < 1`, every beat after the read has taken anything. It is NU-DOSE-1's amendment 3 plant, made there for the same
fault: that read saturates, "so no strength of this read takes `F` far below one half. The plant was chosen, not
derived", and the new plant was "a fault in the fidelity, the quantity the gate reads". It is nonzero in `F`, the sector
the plant acts on, at every beat of a green gate, so it convicts on a green gate. It is pre-checked to fire on this
schedule before the gate is judged (HOP-READ-1's G-RANGE; M-PLANT-OBS), and a plant that fails its pre-check makes line
C NOT-READ until an amendment.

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

At `lambda_3`: `c^30 = 6.673389e-5` and `(1 - lambda_3)^30 = 7.270557e-39`. The frozen clause holds the last two rows
and leaves out the second. Read as written, it parts from the channel in the plane-with-rest block by `1 - c^30` times
that block, far over `4.33e-13` wherever the block is not zero. The bar is unchanged.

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

For each staked series `L(t) = -ln F(t)`. At each stage, for each pair (the third pair, and C1H):

- **The bar.** `z_L = (30 n + 15) eps T / F_min` on the F carriers and `(30 n + 1) eps T / F_min` on H-K15 (`T = 171`),
  `F_min` the pair's least `F` over beats 1 to `T`. A beat's rounding moves `F` by at most `(30 n + 15) eps` on the
  fresh schedule and `(30 n + 1) eps` on the kept one, the per-beat bound under the frozen `z_G` and G-ZERO's bar, so
  `L(t)` carries at most that bound times `t / F_min`, at most `z_L` for `t <= T`. At `T = 171` on the F carriers
  `z_L = 7.3471e-11 / F_min`.
- **Level.** A pair is level when each member has `|L(t) - L(T)| <= 2 z_L` at every beat `t` from `ceil(T/8)` to `T`:
  over the slope's window its take moves no more than rounding moves it. A pair that is not level falls.
- **The level test's plant.** The same test with the window opened to beat 0, where `F = 1` before any read. It reads
  the pair not level when either member's take `L(T)` exceeds `2 z_L`: it is nonzero in the take since the start, the
  first decay, the sector the plant acts on. It is pre-checked before line C is judged (M-PLANT-OBS), and a plant not
  convicted makes line C NOT-READ until an amendment: a read that takes nothing from either member names no member.
- **The reading.** A falling pair is read by `G`, as frozen (the stake's section 6: `Delta`, `z_G`, its table). A level
  pair is read by its take at `T`. The third pair: `Delta_L = L(T; k1 = -pi/4) - L(T; k1 = +pi/4)`. C1H:
  `Delta_1L = L(T; m = 31) - L(T; m = 1)`; C1H fails when `Delta_1L <= 2 z_L1` (`z_L1` from the first pair's `F_min`),
  is printed beside the branch and voids none, as frozen. `Delta` and `Delta_L` are both printed for every pair at every
  stage; the level test picks the one that is branched.

| order | name | reading on a level third pair |
|---|---|---|
| 1 | **NOT-READ** | a gate red, a replay differing, the two reads of the stage differing in a byte, or the level test's plant not convicted |
| 2 | **PLUS** | `Delta_L < -2 z_L`: the `k1 = +pi/4` member keeps less of its start, on the beat the member moving against the read |
| 3 | **MINUS** | `Delta_L > 2 z_L`: the `k1 = -pi/4` member keeps less of its start, on the beat the member moving with the read; **line C holds** |
| 4 | **TIE** | `|Delta_L| <= 2 z_L` |

Exactly one fires: `<=` on the inner cell, `<` and `>` on the outer ones (the stake's section 5). On a level pair "the
walk takes more from the member that moves with the read" means that member keeps less of its start at the fixed point;
on a falling pair it means the frozen MINUS. Each stage (`lambda*` and its bracket's two ends) takes its own `T`, level
test and reading, and the three branches compare by name, as frozen. H-K15 reads by the same rule at `T = 171`.

The new `T`, G-RANGE-F's plant, the level test, its plant and `Delta_L` are a change to read 1's host and referee, the
same operations in the same order, committed alone after the lead's word on this amendment and before the rerun.
G-RESET-F's clause now names the channel the brief reports the instrument already runs.

## 6. What was seen before this amendment

`HAND_CARRIER1_RESULTS.md` at e5c7798157f00a1b89de0549d78c9f7e79e6e507 (`hand1/carrier1-run`; the bank ref
`refs/bank/2026-12-18/mac/hand1/carrier1-run` on origin names the same commit), opened after sections 1 to 5 were
written. Every number it reports, copied, not interpreted. No word of sections 1 to 5 was changed after it was opened.

**Its record.** Read 1 of section 9 on the stake frozen at 6845c60957016405a0e3ff7605f80d8db3be1cd3 (GANTT B4a,
campaign 44). Instrument 5cfc2160f1bc8efcb7a87297328b489a212aa412 (`kr1ref` from `kernel/kept-read1` at
4c08d0fe83b25fe3b2804aa2b83ba189baccbfca) and 262655ca7e208e2b6e7209a06fc72d6cdf8cf7a2 (the fresh schedule in the host
and its referee twin, committed together after the freeze and before any read). Fork
`3b92a91706097a91c65cc8f420a1e41bc9292c12060e24dea2ccbc50b6bfdcdd`, its plant `410c2a81...`; host `hc1.mjs`
`77130890a2b0939ade8e6cd510c29993e98860010adbe0fed526910fc4d99c66` (HOP-READ-1's `hr1.mjs` `46f51229...` unchanged);
referee binary `kr1ref` `5366db066bb9a693f9c518434819e5fac0e583043be276f9bb9d6327aa15a375`.

**Its finding**, as it states it: "G-RANGE-F reads red at `lambda* = 0.946455` (`theta_h = 0.758613`). C1's two members
hold at `F = 0.938534` and `0.264706`, the same at beats 171 and 172, so `T = 171`. Over beats 1 to 171 the third pair's
`k1 = +pi/4` member falls to `F = 0.249302`, below the floor `0.25`. Line C at `lambda_3` reads **NOT-READ**, no staked
read was taken, and the decision reads **WAITING** (section 8) on G-RANGE-F and its number, `0.249302 < 0.25` at
`T = 171`. The eleven gate jobs before it are green, each with its plant convicted."

**Its lines.** A-F0 holds at `0.946455`; A-F3 holds; A-F5 holds off section 5's closings; A-K3 FAILS; A-K15 owed (read 2
at `lambda = 1`, read 5 at every rung); HAND-9 owed (read 2); B-F0 FOUND, settled; B-F5 FOUND, settled (`mu_1` to `mu_4`
derived); B-F3 owed (read 4, B1b); B-K15 owed (read 2, then read 5); L-F0 owed (read 6); L-F5 owed (read 4); L-F3 owed
(read 4, after a rung reads `+` or `0`); L-K15 owed (read 5); C at `lambda_3 = 0.946455` NOT-READ; C at the ends `0.90`
and `0.95`, and at `0.9457`, not run; R owed; W owed; the decision WAITING. Runs: twelve gate jobs, and none of read 1's
6 to 23 read runs.

**Its regime**, as it states it: "the beat's fifteen hop blocks at `L = 16`, `n = 64`, the plane across the middle axis,
placement (F) (`(6 t + c_h) mod 32`), the third pair at `k1 = +-pi/4` (`m = 2`, `30`) and C1 at `k1 = +-pi/8` (`m = 1`,
`31`), each start the band of the hop-beat matrix"; `c = sqrt(1 - lambda/2)` (`3fe739adf019c0f6`),
`s = sqrt(lambda/2)` (`3fe60367021bc685`) at the literal `lambda = 0.946455`.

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
- Its notes: `kr1ref` does not compile against main as it stands (main's `holon-kernel-ref` holds no `walkr` or `walkx`,
  main's `holon-closure` no `one_read`; 5cfc2160 brings the three over unchanged from 4c08d0fe); section 10 counts a
  line C read's three stages as "one run each", where section 6 takes HOP-READ-1's "each stage read twice", and
  `run_read1.sh` reads each stage twice and the staked stage a third time.

## 7. Misfits and witness

misfits: M-RETRODICTION-AS-PREDICTION, M-BAR-FROM-THE-READ, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL,
M-SPINE-UNREAD, M-STALE-INSTRUMENT.

- M-RETRODICTION-AS-PREDICTION: written after read 1's gates ran, knowing the brief's report (the header); section 6
  copies every number the results report. No staked read was taken, and the rerun's line C is the first.
- M-BAR-FROM-THE-READ: `z_L` is the frozen per-beat bound taken over `T` beats; `T` and the level test read `F` by
  rules fixed here, the same for both members of a pair, and no sign of any `Delta`.
- M-PLANT-OBS, M-PLANT-SECTOR: G-RANGE-F's plant is nonzero in `F` at every beat after the first take; the level test's
  plant is nonzero in the take since the start; G-RESET-F's plant is nonzero in both coherence blocks. Each is
  pre-checked or convicted on this schedule before its gate is judged.
- M-CONTROL-CANNOT-FAIL: on a level pair the frozen `G` fires TIE from the levelling; the level reading has three live
  branches beside NOT-READ, and C1H fails when `Delta_1L <= 2 z_L1`.
- M-SPINE-UNREAD: each theorem is cited for what it states: `fresh_two` the product of two fresh readers' overlaps,
  `record_overlap` the overlap `cos 2 theta` of a reader turned about `a sigma_x` with `a^2 = 1`, `turn_step` and
  `kept_stack` a kept reader's turns adding, `takes_with` NU-DOSE-1's two rows. The hypotheses the read constructs: a
  reader bit in `|0>` at every hop, turned about `P_on s_n (x) sigma_x`, whose square is `1` on the plane; on the rest
  the factor `c` is the record's derivation, as section 4 says.
- M-STALE-INSTRUMENT: the rerun's host and referee are cited by commit and digest in its results, with the change of
  section 5 committed alone before the rerun.

witness: `CIRISHolon.ReadStack.fresh_two`, `CIRISHolon.ReadStack.kept_stack`, `CIRISHolon.ReadStack.turn_step`,
`CIRISHolon.ReadStack.kept_three_thirds`, `CIRISHolon.ReadStack.fresh_three_thirds`,
`CIRISHolon.NuThirdRead.takes_with`, `CIRISHolon.NuThirdRead.sign_with`, `CIRISHolon.ReadWidth.record_overlap`
