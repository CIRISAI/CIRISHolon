# The kernel, tier LINE: the read's line on the mesh. The contract the fork is written against

Revised after one adversarial review, then frozen by the research lead's ruling (below). The draft (`44ce839c` on this branch; first written as `f7cca1a1`)
was committed alone before any fragment, referee line, pin or scene code existed. The review is
`line_prefreeze/REVIEW.md`. Its verdict was to rewrite sections 3 and 4, then freeze: B 8, M 7, S 8, N 4. The research
lead accepted every finding and ruled:
1. The scene's strength is `u = 1/8` (first ruled `0.25`; restated before the freeze, section 4).
2. The scene reads with `ln_now` on a copy whose mirror is emptied first, by the new export `ln_clear`.
3. The card takes `FRAME.md`'s own "The part that turns shows in white."

The answer to each item is `line_prefreeze/REVIEW_RESPONSE.md`. This revision is the one pass, and nothing has been
built or run.

FROZEN 2026-12-14 with the research lead's restatement of the scene's strength to `u = 1/8`, where the across part
keeps `3713 / 4225 = 0.879`, a loss of 12 % ("fades a little"); the bars and G-LN8's values that depend on `u` are
restated with it. Names, offsets and operation order are binding once frozen: the gates compare bits.

**What it is for.** The research lead's ruling R1(b) of 2026-12-14. Scene 3 ("What a read does") on the mesh shows a
read turning part of a thing into its mirror. That is tier COPIES' read, `E = cos(theta) - i sin(theta) tau_x`, and it
has no line. `FRAME.md` says more: "A read looks along one line. What lies along that line is kept whole. What lies
across it fades a little." This tier draws that statement on the mesh, from the kernel's own numbers.

**What it rests on.**
- `CIRISHolon.Read`: `read n e v = e v + (1 - e)(n . v) n`, with these theorems:
  - `dot_read`: along `n` the vector is kept;
  - `read_across`: across `n` it is multiplied by `e`;
  - `read_mixture`: the read with keep `cos 2 theta` is doing nothing with weight `cos^2 theta` plus the half-turn
    about the axis with weight `sin^2 theta`;
  - `count_kept`: the count is unchanged.
- `CIRISHolon.Meeting`:
  - `meet_across_thing`: from two things that hold nothing between them, the thing's part across the line shrinks by
    a factor set by what the partner holds along the line;
  - `let_go_loses`: when the partner is not kept, the thing's vector is the one read off over both lanes.
- `CIRISHolon.MirrorCarrier`:
  - `mix`, `carrier`: tier COPIES' read;
  - `mix_add`: two reads in a row are one read of the summed angle.
- `CIRISHolon.OneClass.one_class_read`: a read on one copy leaves the other two as they were.
- Tier COPIES: `SPEC_COPIES.md`, frozen at `4b43562b`, with amendment 1, certified in `COPIES_RESULTS.md`.

**The hypotheses this tier constructs.**
- `read_mixture`'s axis `n` is the unit vector `e_a`, and its angle `theta` is set through `u = tan(theta / 2)`.
  `ln_now` constructs both, from `a` and from `u` by `cp_set_read`'s Cayley form.
- `meet_across_thing`'s partner holding nothing (its `pz = 0`, all its numbers zero) is constructed by an empty mirror
  lane. `cp_init(4)` gives one at the start, and `ln_clear` gives one before any read.
- `one_class_read`'s read is on a single class. `ln_now` and `ln_set_line` construct that by acting on copy `c` alone.

## 1. The step

The line read on copy `c` at strength `u` about axis `a` (`a` = 0, 1, 2 for `x`, `y`, `z`; COPIES' sub-step axes are
numbered 1 to 3, and `a = k - 1`) is COPIES' read with the partner's half-turn `sigma_a` put in:

    E_a = cos(theta) 1 - i sin(theta) (sigma_a (x) tau_x),     cc = cos(theta), ss = sin(theta), from u by cp_set_read's form.

On the two lanes, the thing `T` and the mirror `M`, each a spinor `(u, d)` at a site:

    T' = cc T - i ss sigma_a M,     M' = cc M - i ss sigma_a T.

The step is unitary, because `sigma_a (x) tau_x` is Hermitian and squares to one.

At a site whose mirror holds nothing, `T' = cc T` and `M' = -i ss sigma_a T`. The thing's state over both lanes is then
`cc^2 rho + ss^2 sigma_a rho sigma_a`, and its flavour vector `B` is `read_mixture` with `n = e_a` and keep
`e = cc^2 - ss^2 = cos 2 theta`, exactly:
- the part along `a` is kept;
- the two parts across are multiplied by `e`;
- the count is kept.

The thing read over both lanes, its partner the lane, is `let_go_loses`'s picture. The mirror lane holds the partner's
record; drawn in white, it is the part that turns.

When the mirror is not empty, the along part is still kept, since `sigma_a (x) 1` commutes with the step. Across
picks up the partner's cross term:

    B_b' = e B_b + sin(2 theta) eps_{b a c} C_c,     C_c = 2 Re sum_sites T^dagger sigma_c M.

So this tier reads the law only on an empty mirror. That is the law's own condition, `meet_across_thing` with
`pz = 0`.

**The lanes, binding** (the review's B3 table). Notation:
- `R_u`, `I_u`, `R_d`, `I_d` are the `f64x2` vectors of `u_re`, `u_im`, `d_re`, `d_im`, with the thing in lane 0 and
  the mirror in lane 1;
- `swap` is COPIES' `i8x16.shuffle` with indices `8..15, 0..7`;
- `c` and `s` are splats of `cc` and `ss`.

Every output is formed from the OLD values. Each product is formed first, then one `f64x2.add` or `f64x2.sub`, and every
minus is `f64x2.sub`.

| `lax` | read | `R_u'` | `I_u'` | `R_d'` | `I_d'` |
|---|---|---|---|---|---|
| 0 | plain (COPIES) | `(c*R_u) + (s*swap(I_u))` | `(c*I_u) - (s*swap(R_u))` | `(c*R_d) + (s*swap(I_d))` | `(c*I_d) - (s*swap(R_d))` |
| 1 | `x` | `(c*R_u) + (s*swap(I_d))` | `(c*I_u) - (s*swap(R_d))` | `(c*R_d) + (s*swap(I_u))` | `(c*I_d) - (s*swap(R_u))` |
| 2 | `y` | `(c*R_u) - (s*swap(R_d))` | `(c*I_u) - (s*swap(I_d))` | `(c*R_d) + (s*swap(R_u))` | `(c*I_d) + (s*swap(I_u))` |
| 3 | `z` | `(c*R_u) + (s*swap(I_u))` | `(c*I_u) - (s*swap(R_u))` | `(c*R_d) - (s*swap(I_d))` | `(c*I_d) + (s*swap(R_d))` |

The row `lax = 0` is COPIES' section 4 operand for operand, so it gives the same bits, signed zeros included. It is the
only row that equals COPIES' read. The table needs no instruction outside G-C0's census.

## 2. The tier: a fork of COPIES

The tier is `kernel_line.wasm`, built by `build_line.sh` from `src_line/*.wat`, on pages of its own. It is a fork of
tier COPIES' certified kernel (`src_copies/`), with the memory map, the walk, the marks and COPIES' 17 exports
unchanged except as listed here.

**Header.** COPIES' header has two fields this tier uses:
- offset 28 holds `lax`, the pending read's kind (i32);
- offset 56 holds `lflag` (i32), which `cp_init` sets to `1` for start 4 and to `0` otherwise, and which any `ln_*`
  call sets to `1`. Offset 60 stays zero.

**LOG.** COPIES leaves 4 zero bytes in each LOG entry, at `0x84 + 24 b`. This tier writes the logged read's `lax` there.

**The pending read.** There is one pending read:
- `cp_set_read` sets `lax <- 0`;
- `ln_set_line` sets `lax <- a + 1`.

At the beat's two ends the read applied is the logged `lax`'s row of the table. `cp_back` applies the logged row with
`-ss`. Every COPIES script leaves `lax = 0` and `lflag = 0`, so the header, LOG and every other byte is COPIES'.

**Start 4.** `cp_init(4)`:
- zeroes as COPIES does;
- in every copy at the centre, on lane 0, sets `u_re <- 0.75`, `u_im <- 0.0`, `d_re <- 0.5`, `d_im <- 0.25`. These are
  exact dyadics: count `0.875`, `B = (0.75, 0.375, 0.25)`;
- leaves the mirror empty;
- sets `lflag <- 1`;
- then runs the consolidator and writes the marks.

Starts 1 to 3 are COPIES'.

**The flavour vector.** When `lflag = 1`, and only then, the consolidator writes per copy `v` the thing's flavour
vector over both lanes and every site, `B_v`, into OUT slots `44 + 3 v + k`, with `k` = 0, 1, 2 for `x`, `y`, `z`.
- Per site it forms, in `f64x2`, lane by lane:
  - `bx = (u_re * d_re) + (u_im * d_im)`;
  - `by = (u_re * d_im) - (u_im * d_re)`;
  - `bz = ((u_re * u_re) + (u_im * u_im)) - ((d_re * d_re) + (d_im * d_im))`.
- Each is summed from `+0.0` in site index order.
- After the site loop, in scalar: `Bx = 2.0 * (lane0 + lane1)` of the `bx` sum, the same for `By`, and `Bz = lane0 + lane1`.

When `lflag = 0` slots 44 to 63 stay `0.0`, as COPIES has them.

**Three more exports** (20 in all).
- `ln_set_line(c: i32, u: f64, a: i32) -> i32` sets a pending line read. It returns:
  - `2` if `c` is outside -1 to 2;
  - else `1` if `u` fails COPIES' two range tests;
  - else `3` if `a` is outside 0 to 2.

  In each of those cases nothing changes. Otherwise it does what `cp_set_read(c, u)` does, then sets `lax <- a + 1`
  and `lflag <- 1`, and returns `0`. `ln_set_line(-1, u, a)` sets no read (`cls = -1`) and `lax <- 0`.
- `ln_now(c: i32, u: f64, a: i32) -> i32`:
  - returns `2` if `c` is outside 0 to 2, `1` if `u` fails the range tests, or `3` if `a` is outside 0 to 2, in that
    order, and then changes nothing;
  - otherwise forms `q = u * u`, `w = 1.0 + q`, `cc = (1.0 - q) / w` and `ss = (u + u) / w`, as `cp_set_read` does;
  - writes `cc` and `ss` into OUT slots 53 and 54;
  - applies row `a + 1` of the table at every site of copy `c`;
  - sets `lflag <- 1`, then runs the consolidator and writes the marks;
  - returns `mark_count`.

  It touches neither `t`, LOG, the pending read nor any other copy, and `cp_back` does not undo it.
- `ln_clear(c: i32) -> i32` empties copy `c`'s mirror lane:
  - returns `2` if `c` is outside 0 to 2, and changes nothing;
  - otherwise stores `+0.0` in lane 1 of the copy's four reals at every site;
  - sets `lflag <- 1`, then runs the consolidator and writes the marks;
  - returns `mark_count`.

  It is the start of a fresh meeting with a new, empty partner, and nothing else. It does not let the old partner go
  with the mixture kept: a pure state on two lanes cannot hold the mixture without its partner. After a read,
  `ln_clear` leaves the thing's lane, `cc T`, whose normalised vector is the vector before the read. The scene
  therefore draws the law from a read on an emptied mirror, and only from that read.

**The referee** is `holon-kernel-ref/src/line.rs`, `pub struct Line`. It is COPIES' referee with the table, start 4,
the sums and the three exports, using `std` and `holon_draw` only. The tier joins the lanes kernel later by digest.

**On the page** it takes slot 7, and the page changes with it:
- `tier.rs`: `SLOTS = 8`, the `attached` array literal of eight `None`s, `LINE_SLOT`, `is_line`, and the claimed
  bitmask;
- `tier.js`: `SLOTS`, the relay's file map (`line: "kernel_line.wasm"`), `isLine`, `LINE_LAYOUT` (`cp_marks_ptr`,
  `cp_mark_count`);
- `tier::Call` gains the codes 24 (`LnInit4` as `cp_init(4)`), 25 (`LnNow`) and 26 (`LnClear`) at the end of the list,
  so no other code moves;
- `story_kernel.rs`, `smoke.mjs`, and `build-web.sh` copying `kernel_line.wasm`;
- `mesh.rs`: scene 3's player moves to slot 7. The mesh rung claims slot 7 only while scene 3 is the mode, and slot 5
  only while scene 1 or 4 is. `tier.rs`'s header is corrected: scene 3 no longer draws from tier LADDER.

## 3. Gates

Each gate compares the kernel with the referee, with tier COPIES, or with a derived number. `u_r = 2^-53`.

**The bars, derived.**
- `cc^2 + ss^2 = 1 + eps`, with `|eps| <= 8 u_r`.
- Each new real of a step carries 3 roundings. Each per-site bilinear carries 3 more, and the factor `2.0` is exact.
- A site sum over at most `2 x 6,859` lit terms per lane costs `13,718 u_r` relative to `sum |term| <= n_c <= 1`.
- So `|Delta B_k| <= (13,718 + 8 + 12) u_r = 1.53e-12`, and the bar is `2e-12`. The same derivation gives `2e-12` for
  the count.
- A value of at most `m` in size, after two steps, is within `(8 + 12) u_r m = 2.2e-15 m`. With `m <= 1` the bar is
  `2.5e-15`.

**The gates.** Each has its witness, and each fails as stated.

- **G-LN0, the build.** witness: none (a build check). The validator accepts with relaxed SIMD, bulk memory, threads
  and reference types off. There are 0 imports and 464 fixed pages. The 20 exports are COPIES' 17 plus `ln_set_line`,
  `ln_now` and `ln_clear`, and no other. Every instruction is in G-C0's census, and every shuffle is the keep or the
  swap. G-LN0 fails if any one of these is false.
- **G-LN1, the referee in every bit.** witness: none (a bit comparison). Scripts as G-C1's, from splitmix64 with seed
  4, 48 of them, each starting `cp_init(1 + pick(4))` so that starts 1 to 4 occur. Draws:
  - `pick(10)` rows 0 to 7 are COPIES';
  - row 8 is `ln_set_line(pick(4) - 1, 4 u - 2, pick(5) - 1)`, so codes 2, 1 and 3 all occur;
  - row 9 is `ln_now` with the same draw;
  - every fourth call is `ln_clear(pick(4) - 1)`;
  - script 3 adds the fixed calls `ln_now(0, NaN, 0)`, `ln_now(0, 0.5, 3)` and `ln_set_line(0, 0.25, -1)`.

  After every call, every region of COPIES' G-C1 is compared bit for bit with the referee, with `cp_out(k)` for `k` =
  -1 to 64. The pins are `pins_line.json` and their side files, git-ignored, with their sha256 digests committed beside them
  (`pins_line.sha256`; what a digest proves and does not prove is amendment 3).
  EXACT. G-LN1 fails if any byte or any value differs.
- **G-LN2, the fork is COPIES with no line read.** witness: none (a replay). COPIES' 48 pinned scripts
  (`pins_copies.json` and its side files) are replayed on this tier, and every pinned byte must equal its pin, OUT, `cp_digest`, CELLS
  and MARKS whole included. EXACT, because a COPIES script leaves `lflag = 0` and `lax = 0`. G-LN2 fails on any byte.
- **G-LN3, the read's law on an empty mirror.** witness: `read_mixture`, `dot_read`, `read_across`, `count_kept`,
  `meet_across_thing`. One fresh run for each `t` in 0 to 9: `cp_init(4)`, `cp_frame(t)`, `ln_clear(c)`, then
  `ln_now(c, u, a)`, for every `c` in 0 to 2, `a` in 0 to 2, and `u` in `0.125`, `0.37`, `1.0`, `1.7`. With `e` formed
  once as `(OUT53 * OUT53) - (OUT54 * OUT54)`:
  - `B_c`'s component along `a` is within `2e-12` of its value before;
  - each across component is within `2e-12` of `e` times its value before;
  - `n_c` is within `2e-12` of its value before.

  Before means after `ln_clear` and before `ln_now`. At `u = 1.0`, `e = -1`: the across part reverses, which is the
  algebra; "fades" is not claimed there. G-LN3 fails if any of the 360 reads misses a bar.
- **G-LN4, the step runs backward.** witness: `mix_add`. After each G-LN3 read, `ln_now(c, -u, a)` returns every
  value of copy `c`'s two lanes to its value before the first `ln_now`, within `2.5e-15`, and `n_c` is kept within
  `2e-12` through each step. The step under the read runs backward; the read, once its partner is let go, does not
  (`read_never_undone`). G-LN4 fails if any value misses.
- **G-LN5, one copy only.** witness: `one_class_read`.
  - On G-LN3's reads, the two copies other than `c` are their values before, in every bit.
  - On the beat-end stream (`cp_init(4)`, `ln_set_line(c, 0.125, 2)`, nine frames), those two copies equal the unread
    run's in every bit, both lit from start 4 at every frame.

  EXACT. G-LN5 fails on any bit.
- **G-LN6, two reads in a row are one read of the summed angle.** witness: `mix_add`. With
  `u12 = (u1 + u2) / (1.0 - (u1 * u2))`, for `(u1, u2)` in `(0.25, 0.25)`, `(0.3, 0.2)`, `(0.7, 0.3)`,
  `(-0.4, 0.9)`, every axis and every copy, starting from start 4 after `cp_frame(3)` and `ln_clear(c)`:
  `ln_now(c, u1, a)` then `ln_now(c, u2, a)` equals `ln_now(c, u12, a)` from the same start, every value within
  `5e-15`. That bar is `(2 x 3 + 3 + 4 + 16) u_r = 3.2e-15` for values of at most 1.
  - Through `ln_clear` between the two reads, the product of keeps `read_read` cannot be read. The clear leaves the
    thing's lane, whose normalised vector is the one before the first read. The gate does not stake it.
  - G-LN6 fails if any value misses.
- **G-LN7, the clear.** witness: none (a store of `+0.0` on one lane; no theorem). After `ln_clear(c)`:
  - every lane 1 real of copy `c` is `+0.0` in bits;
  - copy `c`'s lane 0 and the other copies are their values before, in every bit.

  EXACT. G-LN7 fails on any bit.
- **G-LN8, the scene's stream draws the law.** witness: `read_mixture`. On scene 3's exact call stream (section 4), at
  its read, the bars' numbers are the kernel's `B_0 / n_0` before and after. The read is taken on start 4 itself, so:
  - the read's constants at `u = 1/8` are `cc = 63 / 65`, `ss = 16 / 65`, and `e = cc^2 - ss^2 = 3713 / 4225 =
    0.878817`;
  - before the read, along is `Bz / n = 0.25 / 0.875 = 0.285714` and across is `sqrt(0.75^2 + 0.375^2) / 0.875 =
    0.958315`, each within `2e-12`;
  - after the read, along is still `0.285714` within `2e-12`, and across is `0.958315 x 3713 / 4225 = 0.842183` within
    `2e-12`.

  G-LN8 fails if either bar misses.
- **G-LN9, a line read undone from the log.** witness: `mix_add`. COPIES' G-C4 back clause with `lax != 0`:
  `cp_init(4)`, then `ln_set_line(0, 0.125, a)` for each `a`, nine frames, then `cp_back(9)`. Every real of both lanes of
  every copy is within `1e-13` of its start, the G-C4 bar. G-LN9 fails if any real misses.

**Plants.** Each plant must turn its gate red. Each is nonzero in the sector it acts on, stated beside it.
- **P-LN0:** a 21st export. G-LN0 fails on the export list.
- **P-LN1:** one byte of one pinned record flipped. G-LN1 fails on that record.
- **P-LN1b:** the `y` row's `R_d'` written with `-` for `+`. This is nonzero in the `d` lane of any read about `y`;
  start 4 has `d != 0`. G-LN1 fails at the first `ln_now` with `a = 1`, and G-LN3 fails too.
- **P-LN2:** the consolidator's `by` written as `(u_im * d_re) - (u_re * d_im)`. This is nonzero where `By != 0`; start
  4 has `By = 0.375`. G-LN1 and G-LN3 fail.
- **P-LN2b:** `cp_set_read` stores `lax <- 3` in place of `0`. This is nonzero on any read copy whose `d` lane holds
  weight, which is so from frame 1 of start 1. G-LN2 fails at the first beat-end read.
- **P-LN3:** `sigma_a` taken as `1` in `ln_now`, so the plain row. The vector over both lanes is then kept whole
  (factor 1) where `e` is required. This is nonzero across the axis, which is so at start 4 on every axis. G-LN3 fails.
- **P-LN4:** the mirror's rows with the sign of `s` flipped. The step is then not unitary and does not run backward.
  This is nonzero on every lit site of the read copy. G-LN4 fails.
- **P-LN5:** the read applied to copy `(c + 1) mod 3`. This is nonzero on that copy, which is lit. G-LN5 fails.
- **P-LN6:** `ln_now` stores `ss <- ss * 1.5`. This is nonzero for every `u != 0`. G-LN6 fails, and G-LN3 too.
- **P-LN7:** `ln_clear` also stores `+0.0` in lane 0's `d_im`. This is nonzero at start 4 (`d_im = 0.25`). G-LN7 fails.
- **P-LN8:** the scene sends `u = 0.25`. Its keep is `161 / 289 = 0.557`, which is nonzero against `3713 / 4225`. G-LN8
  fails on the across value after the read (`0.534` against `0.842`).
- **P-LN9:** `cp_back` applies the plain row whatever the logged `lax` is. This is nonzero for `a = 0` and `a = 2` on
  start 4's `d != 0`. G-LN9 fails.

misfits: M-PLANT-OBS (every plant is a fault in the kernel, the scene or the pin file, each named against the gate
that reads it); M-PLANT-SECTOR (each plant's sector stated above, nonzero at the staked points); M-LOOP-BLIND (the one loop here is the kernel's site loop, a program
loop; no quantity this tier stakes is a loop-class or holonomy read, and each staked read is a direct per-copy sum
whose branch difference a plant shows red, amendment 3); M-PROVENANCE-OVERREACH (a sha256 beside a pin names those
bytes and nothing inferred beside them; the kernel is named by its own sha256 from `build_line.sh`, whose exit status
is recorded, amendment 3).

## 4. The scene

Scene 3 on the mesh takes tier LINE, slot 7, as the mesh rung's third player.
- **The stream.** `cp_init(4)`, and beat 0 shows the thing at its start. At the start of beat 1, `ln_clear(0)` then
  `ln_now(0, 0.125, 2)`: the read about `z` at the scene's strength, once, on copy 0, on start 4 itself. Then nine
  frames of travel over the rest of the hold. The thing's cloud and its turned part each spread from there.
- **The picture.** The thing's cloud and its turned part in white beside it, as now. From beat 1 on, two labelled bars
  are drawn over the cloud from the kernel's OUT, `B_0 / n_0`:
  - "along the line", `Bz / n`, before and after the read;
  - "across", `sqrt(Bx^2 + By^2) / n`, before and after the read.

  The before values are the kernel's OUT taken after `ln_clear` and before `ln_now`, and the after values are its OUT
  just after `ln_now`. The scene holds the two pairs from that read and draws them labelled "at the read". G-LN8
  checks both pairs. The travel that follows moves the live vector, and the bars do not follow it.
- **The strength.** `u = 1/8` is the scene's number, the research lead's ruling. Its keep is `e = 3713 / 4225 =
  0.879`, so what lies across keeps 88 % at the read and loses 12 %. The thing's lane keeps `cc^2 = 3969 / 4225 =
  0.939`. The turned part is `ss^2 = 256 / 4225 = 0.061` of the thing.
- **The white part.** At `0.061` of the thing's weight, the turned part is faint. If it is too faint to see on a phone,
  the scene draws its tile on its own brightness scale, through the tile's alpha multiplier and never through the
  kernel's records, and the fine print says so. `u` is not raised.
- **The card.** `FRAME.md`'s own sentences, counted with the reading gate's rule:
  - "Each frame, things travel and are then read." (8)
  - "A read looks along one line." (6)
  - "What lies along that line is kept whole." (8)
  - "What lies across it fades a little." (7)
  - "The part that turns shows in white." (7)

  That is 36 words, and the hold is `3 + 0.25 x 36 = 12.0 s`. The shortest sentence's share is `(6 + 4) / (36 + 20) x
  12.0 = 2.14 s`. The supplement gains
  `("fade", "FRAME.md scene 3: 'What lies across it fades a little'")`.
- **The fine print.** The first item names tier LINE and `E_a`. It also says that the step under the read runs
  backward and that the read, its partner let go, does not.

## 5. What it states

The tier computes the read's line on the mesh, bit for bit with its referee.
- On an empty mirror the kernel's numbers carry `Read.lean`'s law: along kept, across multiplied by the read's keep, the
  count kept. That is the law's own condition, `meet_across_thing` with nothing on the partner's side.
- The step under it runs backward (`mix_add`).
- The read on one copy leaves the other two as they were (`one_class_read`).

Three Lean lemmas for `E_a` are owed to `MirrorCarrier`, each a few lines of its kind:
- `E_a` is unitary;
- `E_a(theta1) E_a(theta2) = E_a(theta1 + theta2)`;
- `node_carrier` for `E_a`.

Which line the walk's own reads take, and their strength, is campaign 44's.
