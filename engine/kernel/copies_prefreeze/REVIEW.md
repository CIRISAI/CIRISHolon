# SPEC_COPIES, the one review before freeze

Contract: `engine/kernel/SPEC_COPIES.md` at `2f66b3e4` (branch `kernel/copies-tier`). Reviewer: a fresh agent, reading
and light arithmetic only. No build, no run of any kernel, nothing on the device.

Evidence beyond reading: a JavaScript model of S1's three sub-step lines (SPEC_S1 section 1) with the contract's two
lanes, the read `E(cc, ss)` and the backward frame, on the 36-cube and on S1P's 64-cube; and a 2 x 2 model of the
frames in momentum. The read's numerical checks were made at `u = 0.7`, `-0.45` and `1.3`, off the staked points
`0.5`, `-0.3`, `1.0`. Scripts: `/tmp/claude-1000/s/251638134553/scratchpad/sim.mjs`, `simL.mjs`, `beat.mjs` (scratch, not
committed).

Counts: **B 3, M 5, S 8, N 4.**

## B, blocking

**B1. The hold does not run the scene backward.** Section 11: "`cp_back(8)` runs the whole scene backward to the
start: the two copies the read never touched return in every bit and the read copies to G-C4's bound." Section 3:
the backward frame applies "the read `E(cc, -ss)` on copy `cls`", and the header holds one `cls` and one `ru`. The
scene reads nothing in frames 1 to 3, copy 0 in frames 4 to 6, copy 1 in frames 7 and 8. At the hold `cls = 1`, so
`cp_back(8)` undoes frames 8 and 7 and then applies inverse reads to copy 1 in frames 6 to 1, which it never had,
and none to copy 0. Copy 2 returns in every bit; copies 0 and 1 do not return. In the scene's words, one copy the
read never touched returns, not two, and neither read copy reaches G-C4's bound.
*Fix:* either (a) the page backs up in segments, `cp_back(2)`; `cp_set_read(0, u)`; `cp_back(3)`; `cp_set_read(-1,
0.0)`; `cp_back(3)`, written into section 11 as the call stream; or (b) the kernel keeps a read log of eight
`(cls, cc, ss)` entries, one per frame taken, and `cp_back` takes frame `t`'s entry. Add a gate clause on the
scene's own call stream: after the hold, copy 2 and the copy never read are their start in every bit and each read
copy is within `1e-13` of its start.

**B2. The carrier is taken per frame; MirrorCarrier's object is the beat, and the mirror's beat is not `P^dagger`.**
Section 3: "Every frame of the cycled beat is a palindrome ... This is the carrier's `V = U^dagger` frame by frame",
and "At a node (`U = V = s 1`) a frame is `s mix (2 theta)` (`node_carrier`)". The palindrome is true: on 2,000 random
`k`, each of the three frames' adjoint equals its five sub-steps with each hop reversed, in the same order, to
`4.0e-16`. But `MirrorCarrier.lean` names `W = E diag(U, V) E` "the four-band beat", and `node_carrier` is stated
"at a node of the beat, `U = V = s 1`" (it is so used in `ClosedGroup.lean` line 552). Taken frame by frame, the
tier's beat is `E F0 E E F1 E E F2 E`: six reads, not two, and the mirror's beat is `F2^dagger F1^dagger F0^dagger`
(applied `F0^dagger` first), where the carrier's `V = P^dagger` with `P = F2 F1 F0` is `F0^dagger F1^dagger
F2^dagger`. These differ: over the same 2,000 `k`, `|tr(F2^dagger F1^dagger F0^dagger) - tr(P^dagger)|` reaches
`3.98` (the trace is `2 cos omega`, so the eigenphases differ, not only the basis). The tier's mirror is the
reflection `R U R` of the thing (lane 1 at `x` equals lane 0 at `-x`), whose beat dispersion is `omega(-k)`, not
`-omega(k)`. A single frame is not `s 1` at a node of the beat, so the `node_carrier` sentence does not apply to a
frame.
*Fix, a ruling for the research lead, then one pass:* (a) the carrier is the frame's, `W_t = E diag(F_t, F_t^dagger)
E`: say so in section 3 and section 13, drop the `node_carrier` sentence, and record `V_beat = F2^dagger F1^dagger
F0^dagger`, its trace against `P^dagger`'s and the number above; or (b) the carrier is the beat's: one read before
the frame with `r = 0` and one after the frame with `r = 2`, the mirror taking the beat's adjoint, its frames in the
order `F2^dagger`, `F1^dagger`, `F0^dagger`. Under (b) the two lanes take different axes in the same frame, so the
one-shuffle travel of section 3 no longer holds and section 3 is rewritten with a pass for each lane.

**B3. G-C6's frame-3 clause convicts a correct kernel.** "Each copy's boxes ... with `pos` less `o_v` equal ... in
every bit" to S1P's `f32(x - 32)`. The record stores `f32(f64(x - C) + o_v)`. For copies 1 and 2 and the 33
displacements `-16` to `16`, `f32(f32(d + o_v) - f32(o_v)) != f32(d)` at 8 of 66, and `f32(f32(d + o_v) - o_v)` (the
subtraction in f64) at 11 of 66. The clause is red on the right kernel, and P-C6 then convicts nothing it would not
already show.
*Fix:* G-C6 compares each record's `pos` with `f32(f64(d) + o_v)` for the S1P site's displacement `d` in every bit,
and compares `size`, `aux` and the alpha byte with S1P's as written.

## M

**M1. The thirds on the page are each copy's weight, and `copy_holds_third` is the read's rate.** Section 11: "The
three shares stay a third each (`copy_holds_third`)". `share_v = n_v / W` holds `1/3` because each copy's walk and
read are unitary, so `n_v = 1` in every copy (G-C5's own derivation says so). `ThirdShare.copy_holds_third` is
`Locks.rate Γ l a a = Γ / 3`: the read's rate on one copy, in the basis where the read is the class vector. In this
tier the read sits on one copy, which is `OneClass.one_class_read`'s rates `(Γ, 0, 0)`. *Fix:* the readout cites
unitarity (`NT + NM = 1` per copy, G-C4) for the shares; `copy_holds_third` is cited where the page shows the read's
rate on the class vector, or not at all.

**M2. In beat 4 copy 0's mirror is not drawn.** Section 11: "Copy 0 runs on with the mirror part it holds".
Section 7 writes the mirror block "only for `v = cls`". After `cp_set_read(1, u)` copy 0's mirror lane holds about
half its weight and no mark shows it. Drawing every copy whose mirror is nonzero raises the bound to `5 x 4,913 + 3
= 24,568` records, past the budget's `20,480` and past MARKS: 24,576 records end at `25,329,664` bytes, 386.5
pages. The model lights 4,913 sites on both lanes of the read copy at frame 8 (`u = 0.7`), so the bound of
section 7 is reached, not only approached. *Fix:* the mirror block is written for every copy whose mirror lane has
a nonzero `rho`, the budget's top and MARKS go to 24,576 records, the memory to 387 pages, and G-C6 reads beat 4's
frames.

**M3. Reads with `cc <= 0` make `-0.0`, and G-C1 never draws one.** Section 4's angle-zero argument is right: travel
never makes `-0.0` (by induction, from a zeroed memory: `+0 +- +0 = +0`, and `0.5 *` keeps the sign), and at `c =
1.0`, `s = 0.0` the read changes no value that is not `-0.0`. But the staked `u = 1.0` gives `cc = (1 - 1) / 2 =
+0.0` exactly, and `c * R` is `-0.0` for every negative `R`; any `|u| > 1` gives `cc < 0`. In the model at `u =
1.3`, 186,602 of the read copy's 186,624 lane-reals are `-0.0` after frame 1. G-C1 draws `u` as `2u - 1` in `(-1,
1)`, where `cc > 0`, so the bit comparison with the referee never meets `-0.0`; G-C4 meets it at `u = 1.0` and
compares only against tolerances. *Fix:* G-C1 draws `u` from `(-2, 2)` and puts `u = 1.0` and `u = -1.0` exactly into
two scripts; section 4 states that the read copy can hold `-0.0` and that every `!= 0.0` test (reach, lit boxes)
treats it as zero.

**M4. G-C7 is staked on a recorded number, a different statistic and an unnamed unit, and not against the
referee.** "median of five runs of the eight frames ... against three S1P frames, `3 x 1,565.8 = 4,697.4 us`
(`S1P_RESULTS.md`, Q8: ... best of 5 over 12 frames)". The baseline is a best-of-five from the S1P run of
2026-12-02, the reading a median of five; "the eight frames" leaves open whether the bar is per frame or per eight;
and `CLAUDE.md` ("Kernel and referee") ships a tier that beats the referee on the staked benchmark, which G-C7 does
not time. *Fix:* the gate runs S1P's three-frame step and this tier's frame in the same Node process, interleaved,
five times each, median of each, per frame as the eight-frame total over eight; it also times `holon-kernel-ref`'s
`Copies` native, release build, the same script; HIT iff the kernel is below both. The statistic, the unit and the
script are written into section 9 before the freeze.

**M5. `cp_set_read` stores a NaN for a large or non-finite `u`.** Section 1: "No routine stores or returns a NaN."
At `|u| > 1.34e154`, `q = u * u` is infinite and `cc = (1 - q) / w` is NaN (checked: `u = 1e200` gives `cc = NaN`,
`ss = 0`); `u` NaN or infinite gives the same. *Fix:* a `u` that is not finite, or `|u| > 2^26`, stores `cls <- -1`,
`ru <- 0.0`, `cc <- 1.0`, `ss <- 0.0`; G-C1 sends one such call.

## S

**S1. The box argument in section 2 is right, and its sentence is not.** "after any sub-step ... at most 16 ... A
hop of `n <= 2` reads displacement at most 18. Mod 36 a displacement of 17 or 18 is a site at 17 or 18". The box's
displacements run `-18` to `17`; the site at `-18` reads displacement `16` across the wrap with `n = 2`, and `16` is
lit after frame 8. What holds is the bound before a hop: along axis `a`, before a hop of `n`, the support is at most
`16 - n`, so the farthest value read is `16` from a site at most `16 - n + n`, and no wrapped read reaches a lit site.
The claim is true: the model's 36-cube and 64-cube agree in every bit over the window `-17` to `17` at frame 8
(start 1, 18,365 nonzero reals). *Fix:* replace the sentence with the pre-hop bound.

**S2. Cell digests stand in for full images, with two gaps.** FNV-1a 64 per copy and lane catches every random
fault (a collision is `2^-64`). It misses a fault the kernel's own digest routine shares with the code it hashes: a
layout fault in lane 1 or in vector 3 (lane 0's layout is pinned by G-C2's direct read; lane 1 only through G-C2's
reflection, and vector 3 not at all), and a write into the gaps (`0x80` to `0xFF`, `0x300` to `0x3FF`, the tail of
CELLS to `0xB80000`, MARKS past `mark_count`). *Fix:* G-C1 compares CELLS byte for byte against the referee after
the last call of each script (11.9 MB, 48 times), and the regions' gaps are read zero.

**S3. G-C0's census is vacuous on scalars and blind to the shuffles' lanes.** "red on any scalar instruction outside
section 1": section 1 admits every core `f64`, `f32`, `i32`, `i64` instruction. *Fix:* name the scalar
instructions as the vector ones are named, and pin `i8x16.shuffle`'s immediates to the two patterns of the contract
(`0..7, 24..31` and `8..15, 0..7`).

**S4. Two gate clauses have no plant.** G-C4's angle-zero clause and G-C0's export and page clauses. *Fix:* P-C4c,
`cp_set_read` stores `cc <- 1.0 - 2^-53` when `u = 0.0`: each read moves the weight by about `2^-52`, inside the weight
bar, and the angle-zero clause is red at frame 1. P-C0b, an 18th export: G-C0 red on the export list.

**S5. Three calls are not defined to the bit.** `cp_frame(k)` with `k <= 0`: "none if `k <= 0`" leaves open whether
the consolidator and the marks run (after `cp_set_budget` the list differs). `cp_marks`: does it rerun the
consolidator? `cp_set_read` leaves OUT slots 38 to 40 stale until the next frame. *Fix:* one sentence for each.

**S6. Beat 3's mirror paint.** Section 11: "the tag-4 block, its own paint"; section 7: "paint 3". *Fix:* one of the
two.

**S7. "the mixing angle there is free" (section 13).** Under the maximal the frame has no free parameter. *Fix:*
"`MirrorCarrier.carrier` holds for every angle; the walk's value of it is campaign 44's."

**S8. G-C4's bars are wide and their constants asserted.** "One read changes the copy's weight by at most `14 u_r`
and one sub-step by `6 u_r`", "sixteen roundings each". In the model, off the staked points, the weight leaves one
by at most `6.0e-15` over eight frames and the back run returns within `4.2e-15` (`u = 0.7`, `-0.45`, `1.3`): the bars
`2e-12` and `1e-13` hold with a margin of 300 and 24. *Fix:* derive each constant in one line (the read's three
roundings per real and `cc^2 + ss^2 = 1 + 8 u_r`; the sub-step's two roundings per real, halving exact).

## N

**N1.** G-C2's reflection "`(2C - x, 2C - y, 2C - z)`" is mod 36 (`x = 0` gives 36).

**N2.** G-C3 compares with "the G-C2 run with `cp_init(1)`"; G-C2's run is `cp_init(3)`. Name the run.

**N3.** G-C5's read-off bar `4.5e-16` against the derived `4 u_r = 4.44e-16`: state it as `4 u_r` rounded up.

**N4. Checked and right:** baseline simd128 only, no relaxed SIMD, no FMA, and lane-wise rounding equal to the
scalar instruction; the two operand shuffles and the lane swap; the read in reals is `MirrorCarrier.mix`; `V =
U^dagger` is named "the staked case" in `MirrorCarrier.lean`, as section 0 says; the backward frame is the exact
inverse in reals; exactness as integers over `2^27` (`3 x 4 + 5 x 3`); lane 1 is the reflection of lane 0 in every
bit at every frame 1 to 8 on start 3 (0 mismatches of 186,624 each frame); memory ends and 384 pages; 17 exports;
186,624 and 215,488; the bound 19,655 (tight: 4,913 lit at frame 8); P-C4's `2.138`; P-C5's `2/3`; P-C6's sixth and
third of a cell; no hedge word, duration, "input", "setting", "fitted" or "put in" for the frame; section 4 and
section 13 leave the read's strength to campaign 44.

## Verdict

The tier's arithmetic is sound: every lane is the scalar kernel's in every bit, the mirror lane is the thing's
reflection in every bit, the box is S1P's cube in every bit to frame 8, and the budget bound is derived and tight.
Three things block the freeze. The scene's hold runs the read backward on one copy for all eight frames, so it
does not return the scene (B1). The contract takes `MirrorCarrier.carrier` per frame where the Lean file takes it per
beat, and per beat the tier's mirror is not `P^dagger` (traces differ by up to `3.98`); which unit the carrier is
taken at is the research lead's ruling (B2). G-C6's frame-3 clause is red on a correct kernel by f32 rounding (B3).
With B1 to B3 and M1 to M5 fixed in one pass, the contract freezes.
