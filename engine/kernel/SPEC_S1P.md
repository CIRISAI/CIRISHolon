# The kernel, S1P: cells in three axes on the cycled beat. The contract every fragment is written against

Frozen 2026-12-02 after one adversarial review (a Sonnet reader; findings folded in), committed alone before any fragment, referee or pin exists. The reader computed `VP` at `N <= 64` (about `0.0660`, so `VP / V` about `0.42`): Q8's first reading is therefore known in advance to that accuracy and is not blind. The cycled walk itself was not run by anyone before this freeze. Stake: the port of S1 (`SPEC_S1.md`, `SCAFFOLD.md` §11) to the beat the
read tier runs on (`SPEC_S1R.md` §2; `conformance/omega/BEAT_CYCLE1_RESULTS.md`). Earlier SPECs stay
in force. S1P adds one header field, one exported function and one generated constant to S1's tier;
with the new field at zero the tier is S1, bit for bit.

## 1. The walk

Everything of `SPEC_S1.md` §1 stands: the lattice, the storage, the sub-step `S_a(n)` for each axis,
the start, the totals. One header field is added: `cycle3` i32 @176 (0 or 1).
**One frame**, then `t3 <- t3 + 1`:
- `cycle3 = 0`: `S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` (S1, unchanged).
- `cycle3 = 1`: by `r = t3 mod 3` before the frame:
  `r = 0`: `S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)`; `r = 1`: `S_2(1) S_3(1) S_1(2) S_3(1) S_2(1)`;
  `r = 2`: `S_3(1) S_1(1) S_2(2) S_1(1) S_3(1)`. Three frames are one beat (beat P).

Every axis still moves two half-cells per frame, so the reach is at most `2 t3` and the tier's cap of
13 frames stands. The frames `r = 1, 2` halve three times and `r = 0` four times: through frame 13
every amplitude is an integer over `2^44`, exact in f64.

`w3_init` sets `cycle3 <- 0`. `w3_cycle(on i32) -> i32` (export, in `60_walk3.wat`): if `t3 = 0`,
`state3 = 0` and `on` is 0 or 1, `cycle3 <- on` and return 1; else change nothing and return 0.

## 2. The coarse law

`cycle3 = 0`: as S1. `cycle3 = 1`: coarse `m2_a = (4.0 * VP) * (f64(t3) * f64(t3))` for each axis, `VP` the
double in the generated fragment `src/62_table3p.wat`, `(global $V3P_BITS i64 (i64.const 0x…))`;
coarse `norm3` and `reach3` as S1.
`VP = (1/9) x` the mean over the zone of `(d omega_P / d k_a)^2`, `omega_P` the beat's eigenphase
(`cos omega_P = s_P`, `P(k) = F(3,1,2) F(2,3,1) F(1,2,3) = s_P - i v_P . sigma`), in cells squared per
frame squared. The referee forms it by the midpoint rule on `N^3` points `k_a = 2 pi (j_a + 1/2) / N`,
with `d omega_P / d k_a` by a central difference of step `1e-5`, at `N = 96` and `N = 192`, and takes
`VP = VP_192` on axis 1. (The grid is carried to itself by cycling the axes, so the three axes agree
to rounding. The beat's 36 cone points make the rule's error irregular in `N`, about one part in a
thousand; no extrapolation is taken. This is weaker than S1's `1e-9` between two orders and is
stated as such.)

## 3. Acuity, marks, digests

As `SPEC_S1.md` §3 and §4, unchanged. The refine replays frames with `$w3_step`, which reads `t3`
and `cycle3`, so a replay runs each frame in the order it first had.

## 4. The referee

`holon-closure/src/walk3.rs`: `Walk3` gains `pub cycle: bool` (default false) and `step()` follows §1;
`pub fn vp_limit(n: usize) -> [f64; 3]` (§2 at one `N`). `holon-kernel-ref/src/kernel3.rs`: `Kernel3`
gains `cycle(on: i32) -> i32`, the coarse law of §2, `pub fn v3p() -> f64`. `examples/pin3p.rs` writes
`src/62_table3p.wat` (first run; later runs compare and fail on a difference) and `pins3p.json`.

## 5. Scripts (`gate3p.mjs` and `pin3p.rs` run the same)

- **straight3p**: `w3_init`; `w3_cycle(1)`; 12 x `w3_frame(1)`. Pinned per frame: `t3`, norm, the three
  second moments, reach, `w3_cells_digest`, `w3_marks_digest`, the mark count.
- **zoom3p**: `w3_init`; `w3_cycle(1)`; 4 x `w3_frame(1)`; `w3_set_view(4)`; `w3_frame(4)`; `w3_set_view(1)`;
  4 x `w3_frame(1)`. Pinned after each call: marks digest, count; at the end the cells digest and the
  ledger bytes.
- **coarse12p**: straight3p to frame 12; `w3_set_view(4)`; `w3_frame(0)`. Pinned: `w3_m2(0..2)`, norm,
  reach.
- **late**: `w3_init`; `w3_frame(1)`; `w3_cycle(1)` (must return 0); 12 x `w3_frame(1)`.
- **back**: straight3p; then `w3_init`; 13 x `w3_frame(1)`.
- **cold**: `w3_init`; `w3_cycle(2)` (must return 0); `w3_set_view(4)`; `w3_frame(0)`; `w3_cycle(1)` (must
  return 0).

## 6. The stake

| gate | HIT iff |
|---|---|
| Q1 bits | straight3p, zoom3p and coarse12p equal the referee's pins |
| Q2 the original stands | `pins3.json` and `src/61_table3.wat` as regenerated are byte-identical to the committed files (the `kernel.wasm` line of the digest files is regenerated); `gate3.mjs` is 9 of 9 on the joined kernel; **late** and **back** both end on S1's pinned cells digest at frame 13; **cold**'s two calls return 0 |
| Q3 conservation | in straight3p the float norm is within `1e-10` of 1 at every frame and the reach is at most `2 t3` |
| Q4 the derived table | the referee's `VP` on the three axes agree to `1e-9` relative at each `N`; `VP_192` and `VP_96` differ by less than 1 % (their difference is printed); the kernel's `$V3P_BITS` are the pinned bits |
| Q5 fine meets coarse | at frame 12, for each axis, straight3p's fine `w3_m2` over coarse12p's `w3_m2` lies in `[0.90, 1.10]` |
| Q6 acuity, one holon | zoom3p: the cells digest at the end equals the PINNED straight3p digest at frame 12; the ledger holds exactly two tier-1 rows (coarsen at frame 4, refine at frame 8) whose quantities agree to `1e-10`; while coarse there is one mark and the cells are all zero; in every frame of every script the tagged mark is present, last and alone |
| Q7 regime | no imports; the memory line; the validator's flags; every earlier gate green on the joined kernel |
| Q8 reported | bytes added to the kernel; microseconds per fine frame; `VP / V`; at frame 12 the three fine second moments of the original walk and of the cycled walk, and each one's spread (largest over smallest, less one) |

My expectations for Q8, before the run: `VP < V` (BEAT-CYCLE-1 found nodes at a third of the speed);
I do not know whether the cycled walk's three second moments lie closer together than the
original's.

**Plants** (each turns its first-named gate red, and no gate outside its list): the third frame's
order left as the first's (Q1; Q5 and Q6 may); the replay choosing the order by the frames replayed
so far and not by `t3` (Q6; also Q1); `S_1(1)` in place of `S_1(2)` in the frame `r = 1` (Q1; Q5 and Q6
may); `$V3P_BITS` off by one bit (Q4; also Q1); the coarse law reading `$V3_BITS` while cycling (Q1;
Q5 may); `w3_cycle` accepted after the first frame (Q2); `w3_init` leaving `cycle3` as it was (Q2).

**Branches.** (a) Q1 to Q7 green: S1 runs on the cycled beat, the original untouched, and Q8's
readings are on the record. (b) Q5 red with the rest green: the walk is right and the coarse law is
not yet the horizon's at frame 12; the ratios are reported and the coarse law gains its `1/t` term
before anything is built on it. (c) Q1 or Q2 red: a kernel fault, found and fixed before anything is
read. (d) Any other red: a kernel or referee fault, fixed and rerun, the fix recorded as an
amendment after the run.

**What this tier is not.** The exact integer arm and the device shader of S1 are not ported. The
flavour and the read of S1R are not coupled to this spinor: the two run on the same beat, side by
side.
