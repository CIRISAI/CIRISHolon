# Blind review: SPEC_WC amendment 3 (draft of 2026-12-08), the section "full" and WB-P3 restaked

Read: the draft (`.claude/wt-wc/engine/kernel/SPEC_WC_AMEND3.md`, untracked, not edited); `SPEC_WC_AMEND2.md` at `47763e9c`
(sections 3, 6, 7, 8); at the tip `b3e62c57`: `src/c0_words.wat` (`$wc_brow` line 402, `wc_beat`'s two kind 1 sites, lines 512-519
and 548-553), `holon-kernel-ref/src/words.rs` (`read_bloch` line 13, `beat` lines 585-680, plant constants line 53-59),
`holon-gpu/kernels/wc.cu` (`wc_brow` line 74, the kind 1 sites lines 142-155 and 173-180), `wcgpu.rs` (host modes), `gatewcb.mjs`,
`pinswcb.sha256`.

Scratch: `landing.mjs` (beside this file, with `bloch_port.mjs`, the line-for-line port of `one_read::bloch` used in the amendment 2
review). One run, through `grace-sched` (`075028-e67e4d`, 3 s, 0.11 GB), on the CPU, Node with V8's libm as a stand-in for Rust's and
the kernel's. Points: matrix axes `A1`, `A2`, `A3` as drafted; header axis `37°`; widths `h = 0.1` and `0.13` (not `0.02`, which sits
on ONE-READ-1's rent-width ladder); `delta = 0.02`, `a = 0.01`; HALF16 every 16th state, CORNERS all 16. No point is a ONE-READ-1
staked point (no `chi` axis in `{15, ..., 90}°` anywhere). Nothing ran on the kernel or the card.

## The answers, in short

1. **The grouping is exercised on all three implementations, both modes, both slots.** The kernel's `$wc_brow` serves both stationary
   and moving sites and both slots (the slot is a pointer argument); `words.rs` calls one `read_bloch` at both sites with `bm0` or `bm1`;
   `wc.cu`'s `wc_brow` likewise. All three use `((B_q0 f0) + (B_q1 f1)) + (B_q2 f2)`. On "full" (stand-in run): held, 44 % to 69 % of
   applications differ between the groupings; moving, about 45 % for `BM0` (HALF16) and 878 to 924 of 2,048 for `BM1` (CORNERS'
   `b = 1` states). A planted run differs from the unplanted at 4 or 5 of the 5 pinned beats in every held and moving script. The one
   pinned beat that can be equal is beat 1 with mask `{0}` or `p = 0`: there the turn before the first read is by `delta x 0`, so
   `f1 = +0.0` from the header axis and the middle product is a zero (see S6).
2. **Nothing else in kind 1's read stays unexercised.** I looked at every operand of the three `wc_brow` products and every branch on
   the kind 1 path: on "full" every entry is nonzero (except the six `BM1 = I`), signs of both kinds occur (`A2`, `A3` give negative
   off-diagonals), no `-0.0` entry occurs, `npos` 1 and 3 and `p = 15` are reached, and both slot selects (`carrier = 1` and odd `i`)
   are reached. Carrier 2 and `npos = 2` are not reached in kind 1, but they take the same instructions.
3. **The two axes:** no gate is made meaningless, but two lines are wrong in their description (S3), and one check that carried weight
   in amendment 2 (WB2's host check of the moving schedule) is not carried to "full" (S4).
4. **Plants:** WB-P3, WB-P3b and WB-P7 on full turn their gates red. WB-P8c lands or not depending on an order WB5 (full) does not
   state (M2). The lane has no plant for its own grouping (S5).
5. **WB3:** the stated reason is wrong; amendment 2's derivation holds for any unit axis (S7).
6. **Outcomes:** not one outcome in every case (M1).
7. **WB5 (full):** does not prove the earlier pins and `.sha256` files unchanged as written (M2).
8. **Citations:** every commit, file, line and size checked holds at `b3e62c57` (list at the end). One fact is wrong: the moving
   matrices do not depend on `h` (M3).

## MUST-FIX

**M1. Section 6 gives no outcome when a "full" line is red, WB-P3 is missed on full, or the lane is not run.**
Line: "Amendment 2's section 8 is read once, after this section's gates are green and WB-P3 is caught on it". If a full gate is red,
the condition never holds and no outcome is read. Amendment 2's (b) fires on "WB4 red or WB-P7 missed"; a lane not run is neither,
and (a) needs "every gate green", so with the lane not run nothing fires.
Replace the line with: "Amendment 2's section 8 is read once, after steps 1 to 5 of section 7 have run, whatever their results, with
these readings: WB1, WB2 and WB5 include their full lines, so a red full line among them is (d); WB-P3 (restaked), WB-P3b and WB-P8c
count with WB-P1 to WB-P6 and WB-P8 to WB-P13, so a missed one is (d); WB4 includes WB4 (full) and WB-P7 includes WB-P7 on full, and
for (b) 'WB4 red or WB-P7 missed' reads 'WB4 red or not run, or WB-P7 missed or not run'. If the landing of WB-P3 reads a count of 0,
section 8 is not read until the amendment of section 4 is committed and steps 1 to 5 run again."

**M2. WB5 (full) does not fix its order, so WB-P8c's landing is undefined, and "every line unchanged" admits an added line.**
Lines: "Every pin file of SPEC_WC, amendment 1 and amendment 2 regenerates byte-identical" and "Every line of every earlier
`pins*.sha256` is unchanged". Regenerating `pinswcb.json` overwrites what a planted stage `"a3"` wrote into it, so if the regeneration
runs first, WB-P8c is missed. A new line appended to `pinswcb.sha256` (for example `pinswcc.json`'s) leaves every earlier line
unchanged.
Replace with: "WB5 (full), in this order, after stage `"a3"` has run: (i) every earlier `*.sha256` file of `engine/kernel/` is
byte-identical to its blob at `b3e62c57`; (ii) every file each of them names, as it stands on disk, has that sha256 (this is the line
WB-P8c turns red); (iii) then every earlier pin file regenerates byte-identical; (iv) `gatewcb.mjs` without the section `full` writes
the same WB0 to WB4 lines and the same per-section byte comparisons as at `b3e62c57`."

**M3. The moving matrices do not depend on `h`.** Line: "That is 3 axes x 2 widths x 256 beats x 2 slots: **3,072 matrices**". In the
moving mode the width is `ht(t) = s (2/T)(1.5 - t/T)` (`c0_words.wat`, the `$moving` block of `wc_beat`; `words.rs` `beat`); the
header's `h` is not read. So the moving runs at `h = 0.02` and `h = 0.1` are the same run, the 3,072 matrices are 1,536 distinct ones
written twice, and the "six `BM1 = I`" are three, twice. (The stand-in run: identical counts at `h = 0.1` and `0.13`, every moving
line.) Smallest fix: in the moving bullet replace "at every axis and width" by "at every axis, at width scales `s` in `{1.0, 1.3}`
(`wc_wscale`)", give the count as "3 axes x 2 scales x 256 beats x 2 slots: 3,072 distinct matrices", and keep `h` only in the held
bullet. That also puts the width scale, which amendment 2 certifies at `1.3`, on full matrices.

## SHOULD-FIX

**S1. The off-grid rule line.** "Every point of this section has `n1 != 0` and a width off the grid `{1, 2, 4}/512`". `h = 0.02` with
`delta = 0.02`, `a = 0.01` is RENT-CUT-1's own point and on the rent-width ladder. The section is off ONE-READ-1's grid because no axis
here is one of its `chi` axes (the matrix axes have `n1 != 0`; the header axis is `37°`), not because of the width. Write that.
Better still, use `h` in `{0.1, 0.13}` for the held matrices, off every ladder.

**S2. WB-P3's landing, both slots.** "The landing holds when both counts are at least 1, and the planted pins differ from the
unplanted in at least one held and one moving pin." Add: "and the moving count on `BM1` (CORNERS' `b = 1` states) is at least 1, with
a planted difference in a pin of a `b = 1` state". The kernel plant changes `$wc_brow` for both slots, so one hit convicts it, but
question 1 of this section is whether `BM1`'s grouping is seen; the landing should show it. Expected by the stand-in: 878 to 924 per
axis.

**S3. The header axis's uses.** "In kind 1 the header axis enters only the initial FLAV and the pump's target, never the read." It also
enters `bef` and `aft` (`$wc_dot`, so RENT and `wc_beat`'s return), `wc_rho` and `wc_push`. Replace by "enters the initial FLAV, the
pump's target and every dot (`bef`, `aft`, RENT, the returns), never the read". The pins stay meaningful as bits; RENT on full is
along `37°` while the read keeps `A_k`, and it is pinned as arithmetic, not as a rent.

**S4. Carry WB2's host check to full.** On full the matrices' `e` come from stage `"a3"`, and WB1 feeds kernel and referee the same
list, WB2 (full) checks each against `bloch` "with the same `(n, e)` bits", and WB3 is not read. So a schedule error in stage `"a3"`
(a beat late, the slots exchanged) passes every full gate. Add to WB2 (full): "in each moving list, `BM1` before beat `t` equals `BM0`
before beat `t + 1` in every bit for `t < T - 1`, and `BM1` before beat `T - 1` is `I`" (amendment 2's host check, EXACT).

**S5. The lane's grouping has no plant.** "The lane's grouping is held by WB4 (full): a lane that regroups the sum differs from the
kernel on the states that the landing counts." That is asserted, not shown. Add **WB-P3L**: `wc.cu` built with `-DWC_PLANT_REGROUP`
(`wc_brow` returns `b[3q] * f0 + (b[3q+1] * f1 + b[3q+2] * f2)`), must turn WB4 (full) red; nonzero in the states WB-P3's landing
counts. It counts with WB-P7 in section 8's (b). One `#ifdef` line, as WB-P7's.

**S6. Beat 1 cannot show the plant on mask `{0}` and `p = 0`.** At beat 1 the turn before the first read is by `delta x 0`, so `f1`
is the header's `+0.0` and `B_q1 f1` is a zero; every pinned beat after it can show it. Say so in WB-P3's "nonzero in", so a green
beat-1 pin is not read as a fault: "every application after the first of each state; at beat 1 under mask `{0}` and `p = 0`, none".

**S7. "WB3 is not read on full": the reason.** "It has no read at an axis with `n1 != 0`, so there is no kind 0 counterpart here. No
bar is derived for 'full'". Amendment 2's section 6 derivation (`E = 32 u` one application, `3 u` per turn, `2 u` per pump, non-
expansive maps) uses nothing of `n1 = 0`; it holds for any unit axis. What is missing is an instrument: WC's kind 0 cannot read at
`n1 != 0`. A referee-only walk (Words' turns and pump, the read `one_read::apply_flavour(f, A_k, e)`) would be one. Replace with: "WB3
is not read on full: amendment 2's bar holds for any unit axis, but WC's kind 0 reads only `n1 = +0.0`, and no other counterpart is
built. The slot rule and the schedule that WB3 guards are the same code as amendment 2's sections, where WB3 is read; S4's host check
guards full's lists." (If the lead wants the stronger check, the referee-only walk is the counterpart, at amendment 2's bars.)

**S8. `gatewcb.mjs` is amendment 2's gate script and gains a section before amendment 2's letter.** Amendment 2's WB5 asks for "every
earlier tier's gate script in its recorded state". Either put "full" in a new `gatewcc.mjs` that imports `wclib.mjs` (then nothing of
amendment 2's scripts changes), or name in WB5 (full) that `gatewcb.mjs`'s diff from `b3e62c57` adds the section `full` and changes no
other line.

**S9. The lane's host mode.** "a host mode `pinsc`": `wcgpu.rs` has `pins`, `pinsa1`, `pinsb`; name the new mode's output file
(`pinswcc_lane.json`) and that it compares with `pinswcc.json`, as `pinsb` does with `pinswcb.json`.

**S10. The referee plant's plumbing.** `read_bloch` in `words.rs` is a free function without `self`; `PLANT_A3_REGROUP = 203` (free:
the last constant is `PLANT_A2_B0_READS_BM1 = 202`) needs a second function or a flag passed at both call sites (lines 629 and 650).
Name it, so the landing regroups both sites and both slots.

## Citations checked at `b3e62c57`

Hold: `80c36f10` (SPEC_WC frozen), `60a42ad0`, `4acaf9c7`, `47763e9c` (SPEC_WC_AMEND2.md, its only commit), `55bd3404`, `b3e62c57`;
`kernel.wasm` sha256 `6fe2bdea…` (file and every `pins*.sha256` line); `pinswcb.json` 1,142,601 B; `bmats_a2.json` 599,877 B;
`$wc_brow` and its two call sites; `regimewca.sh`; the call order in amendment 2, section 3; amendment 2's plant names (WB-P8's two
variants as P8a, P8b); the arithmetic `sqrt 3 x 38 u = 7.31e-15` in section 0. Not checked (no record to read them from): "123 and 76
`wc_init` calls", "from byte 36,026". `WC_A2_RESULTS.md` and the mode `pinsc` do not exist yet; the draft names them as work to come,
which is right.

Count: 3 MUST-FIX, 10 SHOULD-FIX.
