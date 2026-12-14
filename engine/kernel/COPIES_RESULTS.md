# COPIES results: three copies and their mirrors as lanes of one kernel, the read at the beat's two ends

Contract: `SPEC_COPIES.md`, FROZEN at `4b43562b` (its review and the answer item by item in `copies_prefreeze/`), with
`SPEC_COPIES_AMEND1.md` (G-C1's MARKS clause, reading (b), and plant P-C1c).
Kernel: `src_copies/*.wat`, assembled in name order by `build_copies.sh` into `kernel_copies.wasm`. Referee:
`engine/crates/holon-kernel-ref/src/copies.rs`, `Copies`, scalar and lane by lane. Pins: the example `pin_copies`
writes `pins_copies.json` (924,084 bytes), `pins_copies_marks.bin` (113,626,188), `pins_copies_cells.bin`
(674,267,136) and `pins_copies_tail.bin` (102,755,328); they are git-ignored and their digests are in
`pins_copies.sha256`. Gates: `node gate_copies.mjs`. Plants: `node plants_copies.mjs`. G-C7's referee side:
`cargo run --release -p holon-kernel-ref --example time_copies`.

## The result

The hand-written module reproduces the Rust referee in every bit on every call of the 48 pinned scripts. With no
read, each copy's thing lane is tier S1P in every bit at every frame to 9. The mirror lane takes the beat's adjoint,
and it equals the referee's independent reflected `F2, F1, F0` walk. G-C0 to G-C6 are green. G-C7 is red against
three S1P instances, 9,968 against 5,261 microseconds a frame. It is green against the referee: the tier beats it
1.73 times, 9,968 against 17,290, which is the repository's ship rule. By the research lead's ruling of 2026-12-13,
G-C7 does not stop the scene's move. Its grounds: the contract's own sentence, the ruling of 2026-12-07 that speed
gates no longer block, and the ship rule. No bar is changed.

| gate | number | verdict |
|---|---|---|
| G-C0 the build and the instructions | the validator accepts with relaxed SIMD, bulk memory, threads and reference types off; 0 imports; 464 pages, fixed; the 17 exports of section 8 exactly; 67 distinct instructions, none outside the census; 19 shuffles, every one the keep or the swap | GREEN |
| G-C1 the referee in every bit | 506 calls of 48 scripts, 0 differing (result, header, BLOCKS, LOG, OUT, STYLE, PAINT, the mark records, `cp_digest`, the eight cell digests, `cp_out` at 47 slots); CELLS whole after each script's last call 48 of 48 equal; MARKS whole 48 of 48 equal; the gaps zero in 48 of 48 | GREEN |
| G-C2 S1P on every copy, read off | 27 comparisons (9 frames x 3 copies), 0 failing: lane 0 equal to S1P's CELLS3 at 219,488 values each, S1P zero at its 207,272 sites outside the box, the 64-cube image's digest equal to `w3_cells_digest`, norm, `m2` on three axes and reach equal in every bit; the mirror lane's digest equal to the referee's reflected `F2, F1, F0` walk; `alike = 1` | GREEN |
| G-C3 the read on one copy leaves the other two | 108 lane comparisons with the unread baseline in every bit, 0 failing; the read copy's mirror weight above 0 and `alike = 0` from frame 1 | GREEN |
| G-C4 the read copy | weight worst `8.88e-15` against `2e-12` (3 copies x 3 angles x 9 frames); back on the scene's own stream (copy 0 read in beat 1, copy 1 in beat 2) and on each copy read for three beats: worst `2.22e-16` against `1e-13`, the copy no read touched its start in every bit; angle zero, 162 lane comparisons with the baseline in every bit | GREEN |
| G-C5 the consolidator | read off, starts 1 and 3, frames 0 to 9: shares exactly a third (worst 0 against `4.5e-16`), whole exactly 1 (worst 0 against `1e-15`), alike and one digest; read on: shares worst `6.11e-16` from a third against `1e-12`, whole worst 0 against `1e-15` | GREEN |
| G-C6 the marks | 30 lists decoded (starts 1 and 3 at frames 0 to 9, and the scene's stream): every lit site a box in its block, its position and its paint; the mirror blocks of every copy with a mirror, copy 0's included in beat 2; the holons; BLOCKS; the largest list 40,071 records against the bound 41,157, nothing cut; at frame 3, 324 boxes a copy equal field for field to S1P's | GREEN |
| G-C7 the cost to beat | median microseconds a frame over the scene's nine frames: kernel 9,968 (runs 9,775 to 10,108); three S1P instances 5,261 (runs 5,147 to 5,413); the referee native 17,290 (runs 17,227 to 17,412). HIT iff the kernel is below both | RED against three S1P instances (1.89 times their time); GREEN against the referee (1.73 times faster) |

The machine carried a load average between 8 and 23 through these runs. The absolute times moved with the load, by
up to 2 times between runs. Across every run in one harness, the kernel's time over S1P's stayed between 1.9 and
2.2.

## Why G-C7 is red, read off the work

- The mirror is work S1P does not have. In the scene's last beat two copies carry mirrors, so the tier takes five
  lane-lines a site where three S1P instances take three: five against three. In the frames with `r = 0` and `r = 2` the thing and the
  mirror move along different axes, so each lane's line is formed on a whole vector and half of it is dropped
  (section 3).
- A site of this tier is 256 bytes (four reals, four vectors, two lanes) against S1P's 32, so the box spills out of
  the processor's cache where S1P's stays in it.
- The CPU profile of the scene on the final build: the sub-step 36 %, the boxes of the mark list 13 %, the extent
  scan of the consolidator 8 %, the zeroing at init 7 %, the survey of the copies 7 %, the consolidator 4 %.

## How the kernel steps

Each of these leaves every byte the gates compare as the contract defines it, and G-C1 shows it against a referee that
steps every site:

- **Only the sites a frame can change are stepped.** A survey of set bits gives the extent, the farthest
  displacement holding any bit, minus zero included. A site beyond the extent plus two reads plus zeros only, and a
  sub-step of plus zeros is plus zero. When the extent plus two reaches 16 every site is stepped. A read with
  `cc < 0` writes minus zero at every site of its copy, so the next frame's survey finds the whole box.
- **The two buffers are taken by turns.** The sub-steps take CELLS to SCRATCH, then SCRATCH to CELLS, and the fifth
  result lands in CELLS. The shell of SCRATCH just outside the stepped sites is set to plus zero first. SCRATCH is
  not compared by any gate, and its bytes differ from the referee's.
- **A copy alike in every bit to an earlier one takes that copy's results**, and a copy whose mirror holds no bit
  takes one line a site. Its mirror lane comes out as the line of plus zeros, which is plus zero.
- **The lanes share one line when they share an axis** (the frame with `r = 1`). The thing's operands and the
  mirror's are joined by the keep shuffle, and one line serves both lanes.
- **The consolidator and the marks visit the sites within the extent.** Every term beyond the extent is plus zero, so
  each sum is the sum over every site.
- **The census.** It names no `f64x2` compare and no lane extraction. So reach is tested lane by lane in scalar, and
  the vector sums reach OUT through the first 16 bytes of SCRATCH.

## Plants

Fifteen of fifteen turn their gate red: the fourteen of section 10 and P-C1c of amendment 1. After amendment 1's
commit (`01553cb3`), G-C1 was run again: 506 calls of 48 scripts, 0 differing, MARKS whole equal in 48 of 48; and
P-C1c and P-C4 were run again as the table gives them. The unplanted control is built and run first and is green on G-C0 to G-C6.

| plant | gate | failing number |
|---|---|---|
| P-C0 one `f64x2.add` of the read written as `f64x2.relaxed_madd` | G-C0 | the validator refuses it, and the host refuses to compile it ("simd opcode not available") |
| P-C0b an 18th export | G-C0 | 18 exports, `cp_extra` not section 8's |
| P-C1 the mirror's weight without its `d_im` term | G-C1 | 5,180 differing; first at script 0, call 2, OUT byte 46 (slot 5, `NM_2`) |
| P-C1c one bit of the record past the count flipped after the list is written (amendment 1) | G-C1 | MARKS whole equal in 12 of 48 scripts against 48 of 48 unplanted; first at script 0, MARKS byte 783,179 (a script whose list is written an even number of times flips the bit back) |
| P-C1b `cp_set_read`'s range test removed | G-C1 | 26 differing; first at script 2, call 1: `cp_set_read(0, 1e200)` returns 0 against 1 |
| P-C2 `q_im = B_uim - B_dre` in axis 2 | G-C2 | 180 failing; first at frame 1, copy 0, lane 0 at site (17, 19, 17) |
| P-C2b the mirror's frame `F_r` reversed in place of `F_(2 - r)` reversed | G-C2 | 27 failing; first at frame 1, copy 0, the mirror's digest |
| P-C3 the read on copy `(cls + 1) mod 3` | G-C3 | 81 failing; first at cls 0, frame 1, copy 1 lane 0 |
| P-C4 `ss <- (u + u) / (1 - q)` | G-C4 | at `u = 0.5`, `cc^2 + ss^2 = 2.13`: the read copy's weight off 1 by 1.1378 at frame 1 (cls 0); 61 failing; worst `94.4` |
| P-C4b `cp_back` reads the pending read in place of the log | G-C4 | the scene's back run leaves copy 0 off its start by `1.95e-5` against `1e-13` |
| P-C4c `cc <- 1 - 2^-53` at `u = 0` | G-C4 | 27 failing; angle zero differs from the baseline at frame 1 |
| P-C5 `W` from the thing's weights alone | G-C5 | with start 3 every share is 2/3, a third off; 148 failing |
| P-C6 the copy's offset `f64(v) / 3` | G-C6 | 32 failing; copy 1's first box out of place at frame 0 |
| P-C6b the mirror block only for the pending read copy | G-C6 | 14 failing; copy 0's mirror block missing with start 3 |
| P-C7 `10^8` integer adds in `cp_frame` | G-C7 | the kernel at 33,008 us a frame against three S1P instances at 2,856 |

## Readings taken where the contract left a choice

- **The page's call stream departs from section 11.** The page keeps the read on copy one through beat 4, where section
  11 moved it to copy two, so the card's sentence for that beat, "The other two get none", holds on the page. The
  page's own stream is covered by the ladder crate's test that copies two and three return to their start in every bit
  at beat 5, and by the smoke's replay, which draws the kernel's own bytes on 1,035 of 1,035 frames of the scene. G-C4's
  back check stands as recorded, on the stream where the read moves from copy one to copy two.

- **G-C1's MARKS clause** is amendment 1's: MARKS past `mark_count x 52` equals the referee's image bit for bit,
  compared whole after each script's last call (`pins_copies_tail.bin`); the gaps of section 2 are read zero. Section 7
  never zeroes MARKS after `cp_init`, so after a shorter list the earlier records stay. The fault was found while
  building and ruled (b) by the research lead's session. The amendment was committed after the gates had run under
  that reading, and it says so.
- **`cp_cells_digest(v, l)` with `v` or `l` out of range** hashes no byte and returns FNV-1a's offset basis.
- **P-C4 at `u = 1.0`, an observation.** There `1 - q = 0` makes the planted `ss` infinite, the read copy fills
  with infinities and NaNs, every site lights a tagged mirror box, the mark writer runs past MARKS, and the module
  traps on the memory bound. Honest arithmetic cannot reach it: `cp_set_read` refuses a non-finite tangent, and the
  list is bounded at 41,157 records against MARKS' 41,168. G-C4 records a trap in one run as a failure of that run
  and goes on, so the plant's number is the one the contract names, at `u = 0.5`.

## The page's call stream

The ladder page's scene 14 (`copies3.rs`, commit `59286867`) keeps the read on copy one through beats 3 and 4. Section
11 moves it to copy two for the walk's third beat. The page departs from section 11 there, because the card's
sentence for beat 4 is "The other two get none": a read moved to copy two would give a second copy a mirror while
the caption says it gets none. The page's stream is `cp_init(1)`, frames 1 to 3, `cp_set_read(0, 0.5)`, frames 4 to 9,
then `cp_back(1)` nine times through beat 5.

The gates that cover the page's own stream:
- G-C1's 48 scripts draw reads on every copy, with backward runs, and compare every call with the referee in every bit.
- The ladder crate's test `three_copies_in_3d_are_one_kernel_with_one_digest_then_one_read_copy`
  (`engine/crates/holon-draw-ladder/tests/story_kernel.rs`) plays the page's stream. Copies two and three hold no
  mirror, every copy keeps its weight to `1e-12`, and after the hold copies two and three equal a fresh start in
  every bit.
- The page's smoke (`docs/ladder/smoke.mjs`) replays that stream on `kernel_copies.wasm`. The kernel's bytes are the
  referee's on 1,035 of 1,035 frames.

G-C4's back check on section 11's stream, with the read moved between copies, stays as recorded above.
