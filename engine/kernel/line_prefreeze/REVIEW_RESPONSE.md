# SPEC_LINE: the response to its one adversarial review

The review is `REVIEW.md`, on the draft `f7cca1a1`, carried to this branch as `44ce839c`. Its verdict was to rewrite
sections 3 and 4, then freeze: B 8, M 7, S 8, N 4. The research lead accepted every finding and ruled:
1. `u = 0.25` is the scene's number.
2. The scene reads with `ln_now` on a mirror emptied first by `ln_clear`, with its own gate and plant, and the bars
   are drawn only from that read. The start is B = (0.75, 0.375, 0.25).
3. The card takes `FRAME.md`'s "The part that turns shows in white."

Every finding is answered in the one revision of `SPEC_LINE.md`, committed with this file and the review. Nothing has
been built or run. The prereg audit (`Audit/prereg_audit.py --survey`) admits the revision.

**Two corrections to what I sent the lead before the rulings.** Both are also stated in the contract.
- **The keep.** "u = 0.25, which keeps 0.78": `0.78` is `cc^2 = 225 / 289`, the share the thing's lane keeps. The read's
  keep across the axis is `e = cc^2 - ss^2 = 161 / 289 = 0.557`, as the review said. The contract states `0.557` and
  keeps `u = 0.25` as ruled.
- **read_read.** "G-LN6 reads read_read on a cleared mirror" does not hold. After a read, `ln_clear` leaves the thing's
  lane `cc T`, whose normalised vector is the vector before the read, so a second read after a clear multiplies by
  `e2` alone, not `e1 e2`. G-LN6 is restated as B5's option (a): two reads in a row are one read of the summed angle
  (`mix_add`). `ln_clear` is kept as ruled: it gives the read its empty partner, and it has its own gate and plant.

## B: blocking

- **B1, the new OUT slots against COPIES' pins.** Accepted, option (b). The flavour vector is written only when
  `lflag = 1`, which only start 4 and the `ln_*` calls set. A COPIES script leaves slots 44 to 63 at `0.0`, so G-LN2 is
  a pure byte replay. This is EXACT.
- **B2, where the axis lives.** Accepted as given:
  - `lax` sits at header 28 and in each LOG entry's zero bytes (`0x84 + 24 b`);
  - there is one pending read: `cp_set_read` sets `lax <- 0`, and `ln_set_line` sets `lax <- a + 1`;
  - `cp_back` applies the logged row with `-ss`;
  - the back clause is G-LN9, with plant P-LN9.
- **B3, the real-lane table.** Accepted. The table is in section 1 and binding, with the plain row as `lax = 0`. Every
  minus is `f64x2.sub`, and no instruction outside G-C0's census is needed.
- **B4, G-LN3 on start 3.** Accepted. G-LN3 runs on start 4 after `ln_clear`, so the partner is always empty.
- **B5, G-LN6.** Accepted, option (a): two reads in a row against one read of the summed angle,
  `u12 = (u1 + u2) / (1 - u1 u2)`, with the bar `5e-15` derived. `read_read` through a clear is not staked, for the
  reason above.
- **B6, the start.** Accepted. `cp_init(4)` seeds `u_re = 0.75`, `d_re = 0.5`, `d_im = 0.25` on lane 0, with the mirror
  empty. These are exact dyadics: count `0.875`, `B = (0.75, 0.375, 0.25)`. Start 4 makes P-LN1b, P-LN2, P-LN7 and P-LN9
  nonzero.
- **B7, the scene's bars.** Accepted, option (a). The scene reads once on copy 0:
  - `ln_clear(0)`, then `ln_now(0, 0.25, 2)`, at the start of beat 1;
  - no frame after the read, so the cloud and the bars stand still;
  - the bars are `B_0 / n_0` before and after that read.

  The scene's own stream is checked by G-LN8, with plant P-LN8 (`u = 0.5`, keep `-0.28`).
- **B8, the card.** Accepted:
  - FRAME.md's "The part that turns shows in white.";
  - `fade` added to the supplement with its reason;
  - 36 words, a 12.0 s hold, the shortest share 2.14 s;
  - the fine print names tier LINE and `E_a`.

## M: major

- **M1, Meeting.lean.** Accepted:
  - `meet_whole` is cited nowhere for the count;
  - the count clause rests on the step's unitarity, and the Lean lemma that `E_a` is unitary is owed;
  - the empty-mirror law cites `meet_across_thing` with `pz = 0`;
  - G-LN4 cites `mix_add`'s inverse.
- **M2, the bars.** Accepted: `2e-12` for the flavour vector and the count, derived in section 3 as the review derived
  them. `e` is formed once from OUT 53 and 54.
- **M3, G-LN4's bar.** Accepted: `2.5e-15`, derived. Its runs are G-LN3's, stated there.
- **M4, the keep at the staked strength.** Accepted:
  - the scene takes `u = 0.25`, with keep `0.557`, positive;
  - G-LN3 keeps `u = 1.0` and `1.7` as algebraic cases, with "fades" not claimed there;
  - P-LN8 convicts a scene sent at `0.5`.
- **M5, the plants.** Accepted:
  - P-LN3's number is corrected to "kept whole, factor 1";
  - P-LN1b is added as a kernel fault;
  - P-LN2 is read by G-LN1 and G-LN3 on start 4;
  - P-LN2b is "`cp_set_read` stores `lax <- 3`";
  - P-LN6 is a kernel fault (`ss * 1.5`).
- **M6, `ln_now`.** Accepted. Section 2 gives:
  - its return codes and their order, and its return value;
  - that it writes OUT 53 and 54, the consolidator and the marks;
  - that it touches neither `t`, LOG, the pending read nor any other copy;
  - that `cp_back` does not undo it.
- **M7, the page.** Accepted. Section 2 lists:
  - `tier.rs`, with the eight-element literal;
  - `tier.js`;
  - the codes 24 to 26 at the end of `tier::Call`;
  - `story_kernel.rs`, `smoke.mjs` and `build-web.sh`;
  - `mesh.rs`, where the rung claims slot 7 only while scene 3 is the mode;
  - `tier.rs`'s header corrected.

## S: small

- **S1.** Accepted. Section 4 writes `cls = 0` as copy 0.
- **S2.** Accepted. `a = k - 1` against COPIES' axes 1 to 3.
- **S3.** Accepted. The sums' order is stated: lane-wise in `f64x2` from `+0.0` in site index order, the factor 2.0
  once after the sum, and the lane sum in scalar.
- **S4.** Accepted. G-LN1's draws are listed, with the fixed calls, `cp_out` from -1 to 64, and the pin files named.
- **S5.** Accepted. G-LN5 names both streams, and both copies are lit from start 4.
- **S6.** Accepted. G-LN3 makes one fresh run per `t` from 0 to 9, and `ln_now` at `t = 9` is allowed.
- **S7.** Accepted. `ln_set_line(-1, u, a)` sets no read and `lax <- 0`.
- **S8.** Accepted. Section 5 states the scope in one sentence: the law's own condition.

## N: notes

- **N1.** Taken. G-LN4 and the fine print say that the step under the read runs backward and the read, its partner
  let go, does not (`read_never_undone`).
- **N2.** Taken. The three `E_a` lemmas are listed as owed to `MirrorCarrier`.
- **N3.** Taken. Section 1 says it in one line: the thing read over both lanes is `let_go_loses`'s picture.
- **N4.** Taken, in B3's answer.
