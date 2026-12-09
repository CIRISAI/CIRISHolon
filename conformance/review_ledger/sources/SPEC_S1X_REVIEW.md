# Adversarial review of SPEC_S1X_DRAFT.md (sha256 a4b0d6ff…), 2026-12-07

## Verdict

**Not ready to freeze as written. Five blockers (B1 to B5), nine major findings (M1 to M9), nine minor (m1 to m9).**
The design is sound: four lanes, a two-mode referee, the device text generated from the fragments, bits across
launch shapes. Nothing found says the tier cannot be built. The blockers are places where the contract, as written,
either traps on the campaigns' own sizes (B1), cannot compute its first record (B2), names a gate that cannot run
(B3), is not yet a contract (B4), or cannot show that the bound sources are the ones that ran (B5).

Shortest route to a freeze: apply B1, B2, B5 and the M-lane half of B4, then **freeze the M lane and steps 1 to 7
now** and bind L, B and R by an amendment committed alone before each lane's first step. Steps 1 to 5 need only
committed DRIFT-1 source and the M lane, and step 3 is the cheapest test of the whole premise.

Read: the draft; `SPEC.md`, `SPEC_S1.md`, `S1_RESULTS.md`, `SPEC_L1.md`, `L1_RESULTS.md`, `SPEC_L2.md`; `holon-mesh`
(`lib.rs`, `mesh.rs` docs); `DRIFT2_AMEND2.md`; `MOVING_READ1_STAKE.md` and `FRAME_ORIENT1_STAKE.md` (sizes only);
`DRIFT1_RESULTS_PART1.md` and the banked `drift1_runs/modes_L32`, `tb_L32`; instrument sources only (`drift.rs` and
`examples/drift1.rs` at `10559da8`, `drift2/{line,slab}.rs` at `cb8ba302`, `moving_read.rs`, `frame_orient.rs`,
`frame_orient.cu`). No output of a running campaign was opened. Arithmetic: `chk.py` beside this file, nothing at a
campaign's parameter point.

---

## Blockers

**B1. `l1_sincos` traps on bound functions at the campaigns' own sizes.** L1's routine requires `|x| < 64` and
traps otherwise. Three bound call sites exceed it:
- `Block::phi` computes `cis(-q * sigma)` with `q = 2 pi m / L`, `m` up to `2L - 1`, `sigma` up to `L - 1/2`. The
  largest argument is 38.5 at `L = 4`, 63.4 at `L = 6`, **138.5 at `L = 12`, 188.7 at `L = 16`, 389.7 at `L = 32`**.
  The read script pins `L = 12, 16`; MOVING-READ-1 stakes `L = 12, 16, 32`.
- `osite_mats` for `O2` and `O4` computes `cos(2 pi xc / 32)` with `xc` the cell index: 401.9 at `n = 4096`, over 64
  from cell 326.
- Any later call FG2 finds with a position times a momentum.

*Fix.* (a) `phi`: reduce in integers. The box's mask already needs `2 sigma` an integer; with `s2 = 2 sigma`, the
argument is `-2 pi ((m * s2) mod 2L) / (2L)`, below `2 pi`. This changes the argument's bits against the instrument,
so it is a fifth entry in the closed list (M2); XG2(b) covers it. `2 sigma` not an integer is refused. (b) `O2`, `O4`:
the pattern has period 32 cells; its 64 half-cell matrices are table input in RULE, as the taps are. (c) Section 1
gains the sentence: "every `l1_sincos` argument in a bound function is shown below 64 in FG2's table, with its
largest value; a call that cannot be shown is reduced in integers or made table input."

**B2. XG3's first record cannot be computed with section 2(d), and some of its printed values cannot be met to
their digits by any honest kernel.**
- *Missing functions.* `examples/drift1.rs` calls `c1c2` (6 calls) and `omega_jets` (which calls `acos`),
  `adiabatic_disp` (10), `v_of` (9), `v_driven` (5), `band_velocity` (3), `r_k_lowest`, `c1c2_check`,
  `truncation_estimate`. None is in 2(d), and none is a fit, statistic, projection or search. Values rows 1 to 3
  (the speed change and the first-order response) and row 12 (the velocities), and every `adiabatic` VALUES line,
  come from them.
- *Rounding residues printed as numbers.* The "largest angle" is `acos` of a number one or two ulps under 1: the
  run prints only `0.000e0`, `1.490e-8` and `2.107e-8`, which are `acos(1)`, `acos(1 - 2^-53)`, `acos(1 - 2^-52)`
  (checked). The results file's `2.1e-8 rad` is that lottery. Likewise the adiabatic `eps-odd part` (`4.5e-16`), all
  of VALUES (v) (`D adiabatic 1.998e-15`, `leakage 0.000e0`, `W -0.000e0`), and `component difference 0.000e0`.
- *Digits below the walk's own rounding.* The campaign's G-0 prints the exact arm's own residue at zero strength:
  `6.277e-12` cells. `eps-odd part ... min 4.461917e-6` has last digit `1e-12`, so `0.5 u = 5e-13`. XG2(b)'s share
  as drafted (`4.4e-15 T` on an amplitude) is not in the read's units and is smaller than the residue.
- *Derived statistics.* Medians, the 204-of-300 and 281-of-300 counts, and the LK ratios (`5.380179`, `22.437051`)
  are host arithmetic on reads; "a count is equal" has no rule for a value within `e` of its threshold.

*Fix.* Before the freeze, write DRIFT-1 part 1's row out in full, as L2G3 did, with every quantity in one of three
classes: **(V) value**: `|kernel - printed| <= 0.5 u + e_row`, with `e_row` a formula in the read's own units,
derived in the SPEC (for the displacement reads use the campaign's own derived rounding bar per beat; for
`r_k_lowest`, `1.1e-16 / h` with `h = 1e-5`); **(R) rounding residue**: `|kernel| <=` the campaign's own gate bar
for that quantity, and for the angle `<= 3e-8`; **(E) exact**: counts, `D_tot = 192`, branches. A count or branch
that differs is red only if a deciding value is outside its (V) bar; otherwise it is reported to the campaign as an
edge. Add the missing functions to 2(d) (`sxm_jets`, `sxm_vel`, `sxm_adiabatic`, `sxm_bandvel`, `sxm_rk0`), give
`acos` a kernel form (`l2_atan2(sqrt((1 - x)(1 + x)), x)`, as L2 did for `asin`), or remove the rows they feed from
the first record and say so.

**B3. XG7 (iii) cannot run at `n = 512`, and XP24 has nothing to be caught by.** The kernel's box is `n_a <= 64` in
CELLS3; one `512 x 512` plane is 8,388,608 bytes, exactly all of CELLS3, so a slab of four planes and its halo does
not fit. And the plant "one plane zeroed outside the audit's sample, caught by the plane digests" has no reference:
the digests are the planted run's own. Coverage of (iii) is `4 / 512 / 1009 = 7.7e-6` of the plane-sub-steps, and
the device has no error-correcting memory.

*Fix.* (a) Audit by lines. A sub-step on axis `a` couples only sites along `a`, so no halo is needed: draw 256
lines along the sub-step's axis, copy each (16 KB) before the sub-step, and the kernel makes them as a box with
`n_a = 512` and 16 by 16 across. Size rule: `n_a <= 512` and `n_0 n_1 n_2 <= 262,144`. (b) (ii) gets a bar: every
checkpoint's norm within `1e-12` of the start's, and each line total in the sample equal bit for bit. XP24 is
re-pointed: zero a plane carrying at least `1e-6` of the norm, caught by (ii). (c) Add XP24b, two planes
exchanged (norm kept), and state plainly that only a second run catches it. (d) Add XG7 (v): a run whose read is
staked is made twice at two slab counts and every plane digest of every checkpoint is equal. This halves B's
effective speed; say so beside the staked 4.

**B4. Sections 3 and 4 are not yet a contract.** "Names, offsets and operation order are binding", but: the header
is a list of names with no offsets or types; RULE and MIO have no record layouts; no export has a signature
(`sxm_omega(U)` takes a matrix how?); `sxl_ops`' encoding and `z-classes` are undefined; the window has no
definition at all (how it grows under each rule: by `z`, by `m z`, by `2R` for `K_R`, by terms times range for `G`
where the instrument itself tracks a data-dependent window, on the slab's reflecting shift; how it is set after
the host writes cells; what it is on the box). MIO (`0x40000`) holds 2,730 records of 96 bytes, not the mode
script's 4,096.

*Fix.* Freeze lane by lane. The freeze commit carries, for the M lane, the header offsets it uses, every `sxm_`
signature, the MIO record layout per function and the largest `count`. L, B and R each get an amendment committed
alone before their first build step with the same content plus a window table (one row per rule: growth per
sub-step, or "whole ring"). The window is computed by the kernel (a scan for non-zero parts at `sxl_set` and
`sxb_set`), never handed in.

**B5. FG1 checks that a commit exists, not that it is what ran; and the frozen sources cannot be included as
drafted.**
- `git cat-file -e` and `branch -r --contains` pass for any commit. Nothing ties the file to the run.
- The source table omits the transitive files. `held_reads.rs` exists in two versions: `b985a895…` at all four
  DRIFT commits and `4e24b016…` on `origin/main` and in both run worktrees (it adds `beat_from_n`). `drift.rs` also
  uses `held_charge`; `frame_orient.rs` reaches `walk3` in its tests.
- `#[path]` inclusion of files that say `use crate::held_reads::*` needs one `crate::held_reads`; two versions
  cannot both sit at one crate root.
- `wt-orient` also has uncommitted changes to `holon-gpu/build.rs`, `Cargo.toml`, `src/lib.rs` and to four other
  lanes' `.ptx` files: the flags and the toolchain are part of the bits.

*Fix.* (a) Each `engine/kernel/frozen/<campaign>/` is a small crate (its own `Cargo.toml` and `lib.rs`) holding the
bound files and every file they import, verbatim, with a digest file; the table in section 1 lists all of them.
(b) FG1 adds: the run's record names the commit, or prints the sha256 of each source it was built from, and FG1
compares; where a run did not print them, the sha256 of each uncommitted file is recorded in this SPEC now and the
commit's blobs are compared with it. (c) Add XG3(0): the platform-mode referee reproduces a named slice of each
banked output **byte for byte** (for DRIFT-1 part 1: the VALUES lines of `modes_L32`). This is the proof that the
frozen source is the instrument that ran; it holds on this machine's libm and the SPEC says so. (d) A campaign
whose run has not started is bound by amendment when it has; its lane's build steps wait. (e) If an instrument
changes after the freeze, the row changes by amendment and XG2(a) is re-read.

---

## Major

**M1. Amendment 2's arms: what certifies them without a platform twin.** XG1 holds the kernel to a referee written
from the same text, so it catches slips, not misreadings. "Plants 28, 70 to 75 hold both to the walk" is too strong:
28 and 71 are plants of the textbook solver and 70 of the schedule's spacing, which are host arithmetic. *Fix,* a
new gate XG2(e):
1. *Give them a platform mode.* SHIFT, TRAIN and BENCH-POS are compositions of twinned functions (`beat_driven`,
   `exact_run` on a schedule, `omega_of`, `eig_plus`). Write `amend2.rs` over `Mode` like the rest; XG2(b) then
   applies and ruling 6's "kernel mode only" is needed for W0's flip alone.
2. *W0, exact arithmetic.* At zero transverse momentum the turns are the identity and one tick of W0 on a line of
   32 half-cells is a matrix with entries in `Z[i]/2`. A third author builds it in integers from the amendment's
   text; the kernel's matrix, column by column from point starts, equals it to `2^-52`. This convicts plant 74 with
   no shared code.
3. *W0, dense.* G-W0 (b)'s dense build at a drawn non-zero transverse momentum, by that third author, to `1e-12`;
   unitary to `1e-13`; `w = 0` equal to the plain rule bit for bit.
4. *SHIFT anchors.* G-SHIFT (a) (the phase rate over 64 beats, `1e-9`); on a pattern with `v_a^2 = 1`,
   `f_walk = eps` to `1e-12`; at `eps = 0.0125`, `|f_walk - eps v_a^2|` under a stated second-order bound.
5. *TRAIN anchors.* G-TRAIN (a): `N = 1` equals the twinned sudden `R(0)` bit for bit; G-TRAIN (b) at
   `eps = 0.0125`; the norm.
6. Section 2 says which parts are kernel (the band, the train's product of beats) and which host (the textbook
   solver, the phasor anchor, the spacing).

**M2. The closed list of four is not closed, and two claims under it are too strong.** Add: (5) arguments reduced
in integers (B1); (6) the box's mask: the instrument tests `|((val - sigma) mod L)| < 1e-9` in floats, the kernel
tests integers; equal only when `2 sigma` is an integer, else refused. Then:
- *Branches.* `eig_plus` branches on `n3 >= 0.0`; `fix_gauge` on `m < 1e-300`; `band_plus` on `CONE_BAR`;
  `with_minus_edge` on `1e-12`. On a face of the zone a turn's cosine is a rounding residue (`cos` of the double
  nearest `pi/2` is `6.1e-17`), so `n3` can be `+-1e-17` with its sign set by the transcendental's last bit. The two
  modes then take different branches and the eigenvector differs by a phase of order one; XG2(b)'s `1e-13` goes red
  on an honest kernel at the mode script's face points. *Fix:* FG2's table also lists every data-dependent branch in
  a bound function; XG2(b) compares `sxm_eig` by its projector, and a point within `1e-12` of a branch is compared
  on branch-free reads only and counted.
- *`hard_front`.* "The support is set by the shifts alone" is false where a turn off the driven axis has a residue
  entry: on transverse lines at multiples of `pi/2` (on the 64 and 16 grids) the extreme path's amplitude is dust
  that underflows after some beats, at a beat that depends on the last bits. *Fix:* the integer is gated on
  transverse-summed profiles; on a single line whose turns have `|c|` or `|s|` below `1e-15` it is reported.
- *Zero reads.* A signed sum that is exactly zero can be `-0` in one mode and `+0` in the other (the record prints
  `W -0.000e0`). Between modes this falls under XG2(b)'s tolerance; say that the "same bits" sentence in section 1
  is about kernel against kernel-mode referee.

**M3. XG2(b)'s bars are derived for the free line only.** (a) R: a period of the V-beat has 15 momentum-dependent
turns, and `rho <- B rho B^dag` applies them on both sides: `2 x 15 x 2.2e-16 = 6.6e-15` a period by the draft's own
rule, above the staked `4.4e-15 T`. *Fix:* `1.4e-14 T` (twice the bound plus the read's phase). (b) L with on-site
rules has 15 turns a beat: `6.6e-15 T`. (c) `G` sums up to 80 non-unitary terms; give its bar from `beta` and the
generator's norm or mark it measured-then-staked. (d) The bound ignores that the two modes round differently once
perturbed; say "expected, twice the first-order estimate", not "the bound". (e) `1e-13` for mode values rests on L1's
`8.5e-14` for a different function; derive it for 15 quaternions (about `7e-15`) and keep `1e-13` as the bar with
that stated.

**M4. The device's bit rules need eight more lines.** The flags are right (`nvcc` contracts by default;
`-fmad=false` stops it; double divide and square root are IEEE on this device; denormals are kept). Add:
1. Build gate on the emitted PTX: every f64 `add`, `sub`, `mul`, `div`, `sqrt` carries `.rn`; no `fma`, `mad`,
   `rcp`, `.approx`. XP22 must turn this red as well as XG6.
2. Only the build's `nvcc` with the stated flags; no runtime compilation. The `.ptx` digest, `nvcc --version` and
   the driver version are in every run record.
3. Gather only: each thread writes only locations indexed by its own thread; no atomic, no scatter. The slab's wall
   rules are written as the inverse map.
4. Control flow is per instance. `taylor`'s stop test is a maximum over one line; taken over a launch it makes bits
   depend on which lines share the launch. New plant XP25: the stop test over the launch, red in XG6 (lines split
   over 1, 2, 5 launches, with lines of different term counts in the script).
5. Traps and refusals on the device: a per-thread flag in its own slot, read by the host; any set flag voids the
   launch. Pinned in the refuse script.
6. The translator's instruction table is in the SPEC (`f64.nearest` to `rint`, never `round`; `min`/`max` as
   comparisons, never `fmin`/`fmax`; reinterprets as bit casts; `i32` wrap; arithmetic shift). Leaf functions take
   and return values only.
7. XG6 adds: the same launch twice, equal bits (uninitialised memory, races).
8. Strike "or the number of devices": there is one device and no gate.
Also state in section 0 that device bit equality has not been shown here yet: L1's lane agreed to `3.3e-14` and
L2's is gated at `1e-13` with "points equal bit for bit, reported". Step 3 is the test.

**M5. XG6 at `n = 512` never touches the seam or the top of memory.** A sparse state that also fits embedded at
`n = 64` and runs 2 frames need not come within 8 half-cells of a boundary; `512^3 x 32` bytes is 4.29e9, past 32
bits. *Fix:* the drawn state has sites at coordinates 0 and 511 on every axis, the embedding maps by translation
mod `n` so the seam is crossed at both sizes, and one site sits in the last plane's last line. Add to the refuse
script: a slab thinner than the sub-step's hop.

**M6. Speed (XG5).** Arithmetic rechecked on `4.1e11`:

| row | recheck |
|---|---|
| M | `4.1e11 / 300 = 1.37e9` points a second. The instrument's `6e7` uses 16 threads; by the draft's own rule (12 fast) it is `4.8e7`; ratio 21 to 28. **But the bus is not counted.** A record of 32 bytes in and 8 out at `1.37e9` a second is 55 GB a second; at 6, 12, 25 GB a second the ratio is 2.5, 5, 10. Host-fed records miss the staked 10. |
| L ring | 430 and 200 operations, `3.36e7` sites, 2.15 GB, 16.4 ms by arithmetic: right. 45 ms a beat is 240 GB a second, outside the draft's own 300 to 500 (which give 36 to 21 ms). At 45 ms the range is **3.75** to 10.7, printed as "4 to 11": the low end is under the staked 4. |
| L front | `6T + 7 = 775`, `4096 / 775 = 5.29`: right. 19.8 to 56.6. |
| B | 0.17 to 0.25 s and 17 to 29 ms: right. 6.0 to 14.3. |
| R | `330 x 64^2 = 1.35e6`; `3.0e5` against `2.7e4` to `5.3e4`: 5.7 to 11.4. Right. |

Fixes:
1. M: the batch forms its momenta on the device from short inputs (directions, radii, `d`; one multiply each,
   bit-bound), as FRAME-ORIENT-1's own kernel does. XG5 times end to end: results on the host as bits.
2. M: FRAME-ORIENT-1's production instrument is already a CUDA kernel. Ten times the CPU cannot fail for that
   campaign and says nothing about it. Stake the comparison that matters: the device lane at least as fast as
   `holon_frame_orient_omega` on the same grid (expected 2).
3. L ring: print 3.7 to 11 and say the bar can be missed at the fast end of the instrument's range.
4. Pin each row's workload: the instrument function, size, rule, state, thread count, and a minimum pass time
   (L2 used ten seconds). None is named now.
5. Saturation: "a doubling adds under 5 %" needs two successive doublings (noise). XP21's second half contradicts
   the rule: constant throughput is under 5 % at the first doubling, so the rule reports saturation at 1 where the
   plant expects "no saturation". Add: saturation before the count reaches 16, or throughput at saturation under
   8 times one instance's, is reported "does not scale" and is red.
6. "Filled" measured: at the saturated count print device memory used, utilisation, the split of wall time
   (device, bus, host) and which bound stopped the scaling (memory, arithmetic, bandwidth, bus, host). A plateau
   from the bus is saturated and not full.
7. Beside each staked ratio print the ratio at each frozen campaign's own instance count (`2^22` points; 8,192
   line starts; MOVING-READ-1's block count). That is the gain a campaign gets.

**M7. Outcomes.** One letter per lane fires only if every gate and plant belongs to a lane. *Fix:*
1. A table: each of XP1 to XP25 and each gate, with its lane or lanes. XG4 and XP20 are whole-kernel: red means
   (d) on all four. XG2(d) is red on both lanes it joins.
2. When a letter is read: M after step 7, L after step 12, R after step 14, B after step 13. A later step that adds
   to a lettered lane re-reads it.
3. Split B. No in-scope campaign uses the 256 box (DRIFT-1's packet arm waits on ruling 1; MOVING-READ-1's box is
   `L = 6`). As drafted, a miss at `n = 512` (XG6, XG7 or the B speed row) holds back MOVING-READ-1's G5 on a box
   of 1,728 sites. Letters: B (to 64) and B512 (step 15).
4. A lane at (a) with no record row yet: say "(a), no record". If its XG3 row later goes red the letter falls to
   (d) and every read made on the lane since is void and re-read.
5. Amendment 2's arms have no instrument, so at (c) or (b) on M or L they cannot be read by anything, and L's low
   end is under its bar (M6). The speed rule compares the kernel with Rust; these arms have no Rust. This is the
   research lead's call: whether amendment 2's arms may be read on the certified WebAssembly kernel at (c) or (b).
   State the consequence either way.

**M8. `spectrum` is an FFT, unnamed and power-of-two only.** `slab.rs::spectrum` calls `drift::fft` (radix 2,
"length a power of two") and `twiddles`. Neither is in section 2; the line-reads script runs "every read" at sizes
96 and 640, where the bit reversal is wrong. *Fix:* add `fft` and `twiddles` to 2(e), bound butterfly by butterfly
(twiddle arguments are below `2 pi`); `spectrum` refuses `n` not a power of two; its pins are at 64, 256, 1024.

**M9. XP19 is not guaranteed red.** With residual `-0.45 u` and `e = 0.1 u`, a move of `+1 u` gives `0.55 u` under
the bar `0.6 u`. *Fix* (L2's LP11 form): moved by twice the row's bar, red; moved by a tenth of the row's
remaining margin, green.

---

## Minor

- **m1.** PROF: `8 x 4096 x 8 = 0x40000` fills the region; "and their norms" needs 64 more bytes. BQ says 128
  matrices; `m = 0 .. 2L - 1` is 64 at `L = 32`.
- **m2.** Section 11 has 16 steps. Ruling 6 says "steps 6 to 8"; amendment 2's steps are 6, 7 and 11.
- **m3.** "S1's marks still draw the box lane's cells": `$w3_marks` reads CELLS3 with stride 64, centre 32 and
  S1's `t3`; after a frame (5 sub-steps) S1X's current buffer is SCRATCH3. Delete the sentence. Also define the
  reference point of the box's moments and reach at general `n` and a host-written start, and refuse a hop
  `z > n_a` (compare-and-subtract wraps once).
- **m4.** One kernel name for several instrument functions (`sxm_list` for `beat_from_n`, `beat_cut`, `sym::eval`;
  `sxm_frame_d` at `d = 0` for `walk3::frame_matrix`): XG2(a) first shows those instrument functions equal to each
  other bit for bit on the pins, as it does for `EL` and `Line`, or they get separate names.
- **m5.** XG4: add L2G4's sentence that the gates and plants naming the page count move with it. The tie: add
  `|sxb_norm - w3_norm| <= 1e-12` and the same for the moments at each of the 13 frames (a dropped line or plane in
  the mesh-order total is otherwise seen only by the referee).
- **m6.** Section 0, "with no bit of any read changed": true against the kernel-mode referee, not against the
  instruments. "It is bit-equal to the instrument that produced the banked results": XG2(a) shows two sources
  equal today, not today's build equal to the banked run; XG3(0) (B5) does.
- **m7.** A general 2 by 2 product is 56 operations (8 complex products of 6, 4 sums of 2), not 64.
- **m8.** The read script's `L = 6, 12, 16` and `d = +3, -3, 0` are MOVING-READ-1's own sizes and speeds while that
  campaign runs. Use `L = 4, 5, 10, 14`, or state that the drawn momentum is checked off the campaign's patterns.
- **m9.** S4's `$a_exp` "for `2p` only": `Channel::Global` also calls `exp(-h)`.

---

## The seven checks

1. **Binding.** Order by reference to source is the L2 form and is workable. FAIL until B1, B4, B5, M1, M2, M8.
2. **Device lanes.** Flags and reductions PASS. FAIL on the missing rules (M4), XG6 at 512 (M5), XG7 (B3).
3. **Mesh order and S1.** PASS. Shards are whole planes and the host sums planes, so totals cannot depend on the
   slab count; XP13 is the mesh crate's planted cross-shard sum. Nothing certified in S1 changes: its exports and
   flat sums stay, 499 + 17 pages is 516, and the tie through whole-lattice digests is enough for the sub-step at
   `n = 64`. Two additions (m3, m5).
4. **The record.** FAIL as drafted (B2, M9). Later rows by amendment keep every frozen campaign's meaning, given
   two additions: the amendment is committed before the kernel computes any value of the row, and the edge rule of
   B2.
5. **Speed.** Arithmetic PASS except the L ring's 45 ms and low end, and M's thread count. Bars: M cannot fail
   against the CPU and misses if records cross the bus; L ring's low end is under its bar; the saturation read is
   not yet well defined; "filled" is not yet measured (M6).
6. **Build order and outcomes.** Order PASS (smallest first; step 3 tests the premise early). Outcomes FAIL until
   M7.
7. **Reads stronger than it is.** Device bits "bit for bit" before step 3 (M4); "number of devices" (M4); S1's
   marks (m3); the plants holding amendment 2 "to the walk" (M1); `hard_front` (M2); "batching changes no bit"
   (M4.4); the expected-gains table (M6); XG7 as a guard (B3); m6.

---

# Last check, 2026-12-07: the rescoped contract (sha256 7bc26057…)

**Reply: freeze after six exact fixes (L1 to L6). L1 and L2 are needed for step 1 to run at all; L3 is a bar an
honest kernel can miss; L4 to L6 are one line each.** Nothing else stands in the way. The rescoping is as asked:
lane M and eight steps frozen, L, B and R in appendix A, uncommitted sources in appendix B.

Checked against sources: the digests in section 1 (`drift.rs`, `held_reads.rs`, `held_charge.rs`, `lib.rs`,
`examples/drift1.rs`) and in appendix B (`moving_read.rs`, `frame_orient.rs`, `frame_orient.cu`, `build.rs`)
match the files. Page arithmetic: `0x1F30000` is page 499, `0x90000` is 9 pages, 508: right. LAMS and MIO sizes:
right. Arithmetic in `chk2.py`.

## (1) Findings that touch the frozen part

| finding | state |
|---|---|
| B1 sine arguments | fixed: checked before the call, refused not trapped, largest 12.6, FG2 shows each |
| B2 the first record | fixed: functions 4 to 8, 12, 13 added; `sx_acos`; classes V, R, E; the row written out. See L3, L6 |
| B4 contract | fixed for M: header offsets, the 512-byte record, signatures, `count <= 1024` |
| B5 sources | fixed: digests, the frozen crate, both `held_reads` versions named, XG3(0) |
| M1 amendment 2 | fixed for the mode arms: platform mode, XG2(e), kernel and host told apart, plants 28, 70, 71 named as host plants |
| M2 closed list, branches | fixed: six entries, one acting on M; branch list in FG2; `eig` by projector at a branch |
| M3 bars | fixed in form ("expected, with room"). See L3 and L6 |
| M4 device rules | fixed: eight rules and the translator's table. **The table is incomplete: L1** |
| M6 speed | fixed: momenta formed on the device, end to end, pinned workload, saturation rule, FRAME-ORIENT-1's row. See L4 |
| M7 outcomes | fixed: one lane, plants assigned, the letter over time, ruling 7 |
| M9 XP19 | fixed |
| m2, m4, m5, m6 | fixed |
| B3, M5, M8, m1, m3, m8, m9 | not in the frozen part; listed in appendix A |

## (2) The three things the author flags

- **The per-row bars and `sin(omega) >= 0.22`.** Right. With `H = d2 / 3` and `|k_a| <= pi`, the bar on
  `k_a H_aa` is `(pi / 3) 1e-13 / s^3 = 9.8e-12` at `s = 0.22`, just under `1e-11`; `e_v` holds down to
  `s = 0.033`. `6 N e_v` is the plain sum for `adiabatic_disp`. `e_D` is the campaign's own bar and is loose
  (the exact arm's `|D|` at 256 beats is certified to about one unit of its last digit); that is said in the row.
  One addition in L6.
- **`powi(5)` left to FG2.** Acceptable, since FG2 precedes the commit, but the answer is known and belongs in
  section 1: L5.
- **The staked 10 from an operation count.** Keep 10. The expected range is too rosy: L4.

## (3) Scope

Agreed. FRAME-ORIENT-1's functions wait in appendix B; its speed row (at least as fast as its own CUDA kernel,
end to end) is written in frozen section 8 before any number exists, which is the right order.

## (4) Step 1 as the first proof

Right idea and right place. Not yet runnable, and it misses one operation.

**L1. The translator's table cannot translate the three functions step 1 names** (instruction counts taken from
the fragments):
- `$l1_sincos` uses `global.get` of 15 constants, `br_table`, `i64.trunc_f64_s`, `i32.wrap_i64`, `i64.and`,
  `i32.eqz`. None is in the table.
- `$atan` uses `i32.eq`, `i32.lt_s`. Not in the table.
- `$a_exp` makes **nine `f64.load`s from the table at `$EXP4`**; the table refuses every load.

*Fix.* Add rows: `global.get` of an immutable global (its constant, same bits; a mutable one refused);
`br_table` (a `switch`); `i64.trunc_f64_s` (guarded like the `i32` form); `i32.wrap_i64`,
`i64.extend_i32_s`, `i64.extend_i32_u`; `eqz` and the integer comparisons, signed and unsigned;
`f64.convert_i64_s`. For `$a_exp`, either add "a load from a named read-only table at a constant base becomes
an index into a `static const` array holding that table's bytes, taken from the built kernel", or take
`$a_exp` out of step 1 (lane M never calls it; it returns with lane R).

**L2. What step 1 does not exercise.** Covered by the three functions: add, subtract, multiply (Horner chains,
which is where a fused multiply-add shows), divide (four in `$atan`), `nearest`, the integer conversion, bit
casts, branches, multi-value results. Half-way arguments for `nearest` exist: 37 of the 41 half-integers below
64 are hit exactly by a double `x` with `x * INVPIO2` a half-integer (checked), so XP26 can be caught. Missing:
- **Square root.** None of the three uses it, and every eigenphase in lane M does. *Fix:* the gate build also
  exports two one-instruction leaves, `f64.sqrt` and `f64.div`, each at `2^22` drawn arguments including
  subnormal operands and results.
- **Subnormals and signed zeros, by name.** *Fix:* the edge arguments list `+-0`, `+-2^-1074`, `+-2^-1022`,
  `+-1e-310` for each function (the sine of `-0` is `-0`; `$atan(-0)` is `-0`).
- **The flag.** *Fix:* `l1_sin` at NaN, `+-inf`, `+-64` sets the thread's flag and returns no value; pinned.
- **NaN results are outside the comparison.** WebAssembly does not fix a NaN's bits, so no argument that makes
  the kernel return a NaN is in the script. Say so.
- The 2 by 2 and quaternion product chain is not needed here: it is step 4, on real functions.
- On a red: the report names the first differing argument, the instruction class and whether the PTX gate was
  green, so that a translator slip can be told from the device's own arithmetic. The outcome rule stays the
  research lead's.

## (5) The appendices

Appendix A opens "Nothing in this appendix binds anyone" and says part M replaces its mode-lane text; appendix B
is headed the same. That is enough, with one collision to remove (L6): appendix A's plants XP9 to XP21 carry
the same numbers as part M's with different meanings. Appendix B's digests are used by FG1 later as a record;
that is data, not a contract.

## The remaining fixes

**L3. `rk0`'s bar is below its own family's rule.** `1.1e-16 / h` takes one sine's error. `r_k_lowest`
differences two gauge-fixed eigenvectors, each carrying XG2(b)'s `1e-13 / s`, over `2h`. *Fix:* with
`e_o = 1e-13 / (s h) = 1e-8 / s`, the bar on the weight `R0` is `2 eps |k_a| sqrt(R0) e_o + (eps k_a e_o)^2`.
(The record prints the lowest order only in lines that are not `VALUES` lines, so XG3 is untouched.)

**L4. XG5's expected range.** The bound order makes the kernel compute what `beat_grad` computes: fifteen
prefix and fifteen suffix products with a two-part factor (12 each), fifteen terms (12 and 28), the sums, and
the three matrix chains (about 440). That is about 1,450 operations and six `l1_sincos`, near 1,700, not
1,200. And `exact_run` has no heap, so the instrument may run nearer 8 operations a nanosecond than L1's 2.5:
about 0.6 microseconds a beat. The ratio is then 12 at the low end. *Fix:* "Expected 12 to 43 (an operation
count; the low end if the instrument's arithmetic runs at compiled speed). Staked: at least 10." Also: the
workload pins `2^16` momenta while the ratio is "read at the saturated count". Say which: the instrument at
`2^16`, the device at its saturated count from the same seed, both in beats a second.

**L5. Section 1 states the fifth power.** `s5 = s * ((s * s) * (s * s))`: `s2 = s * s`, `s4 = s2 * s2`,
`s5 = s * s4`. The run-time routine (`r = a; a = a a; a = a a; r = r a`) and the constant-exponent expansion
both make this tree, and multiplication commutes, so only the tree matters. FG2 confirms it on this toolchain;
XG2(a) holds it. FG2's "found so far" also lacks `rot_jet`'s `c.powi(n)`, `n = 0 .. 3`, with `c` in
`{1/2, 1}`: exact in any order; the kernel uses the constants `1, c, c c, c c c` from the table.

**L6. Four sentences.**
- XG2(b): "about thirty times that estimate or more" holds at one beat; over `T >= 8` beats `e_amp` is 3.8
  times it. Say that.
- XG3(1): "the smallest `s` over the 300 pairs" becomes "over every momentum a row evaluates, the scaled ones
  included".
- Section 9: while an edge of XG3(1) waits on the campaign's ruling, the letter is not read.
- Appendix A: "plant numbers XP9 to XP21 in this appendix are the reviewed draft's and are void; the lanes'
  amendments number their own".
