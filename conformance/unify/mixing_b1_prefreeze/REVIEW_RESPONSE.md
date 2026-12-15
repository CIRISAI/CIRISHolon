# MIXING-B-1: the response to its one review

2026-12-14. The review is `REVIEW.md` beside this file, as received. The stake (`MIXING_B1_STAKE.md`, `baf2734d`) is
**held unfrozen**: findings 1 to 4 change its carrier, and the carrier the record gives has no read to make at a
steady read. Nothing was built or run for the stake.

## The finding the review gives

1. **Up and down are read at the same place** (finding 1, accepted). `frame_sixteen.rs` reads every word after `j` of
   each frame's three sub-steps, with the read's width taken from the frame `b` ahead (`width(k + 3 b)`, line 28); the
   up and the down word of one colour share `j` and differ by `b`. The read's place does not move; only the frame from
   which its width is taken does. The stake's `s + 5` moved the place, which the record does not do.
2. **At a steady read the two words take one form, on every channel.** With the width the same from frame to frame,
   the read the up word takes and the read the down word takes are one operator at one place, so their forms are one
   form, and `word_blind_mixing_diagonal` gives no mixing between levels. This holds for channel (a), channel (b) and any
   read: the word enters only through the width's change over one frame. KEYSTONE-1's K-T says the same for channel (b)
   (finding 3, accepted: "Doses (B1, B7, B8, B9) give masses and no quark mixing", `KEYSTONE1_STAKE.md` lines 403 to 408).
3. **G-PLACE was misread** (finding 2, accepted). TURN-SPREAD-1's G-PLACE compares place `p` at mode `k` with place 0 at
   the turned mode `k'_a = k_((a + p) mod 3)`, spin components turned with it; at a fixed mode the places differ (the
   reviewer read differences up to `1.1e-1` off the staked point). The same misreading is in
   `LIGHT_FAMILIES_NOTE.md`'s mixing paragraph; that paragraph is corrected on its branch with item 1's premise, and its
   conclusion (no mixing from the record's form) stands on the corrected premise.
4. **V's phases** (finding 4, accepted): any later stake defines `V` on the block's vectors, not on each word's own copy
   basis.

## What is owed, as one run

The word's dependence in the read is the change of the read's width over one frame. A mixing needs a read whose width
changes from frame to frame, and its size goes with that change. The record names the read's change as the source of
the matter excess (step 5: "proportional to how fast the read changes, and exactly zero when it does not change") and
fixes no rate of change for the read at the join's scale. The run owed (135): the up and down forms under a read whose
width changes over a frame, at the change the walk gives at the join, with `V` on block vectors and a three-family
quartet once the pairing is ruled (finding 5). That rate is the object to derive first; a stake that set it by hand
would choose the mixing.

## The other findings

- 5 (US by rate order, J6 over 225 quartets, unitarity): accepted for the next stake.
- 6 (G-WORDBLIND on a non-Hermitian form, the bar's condition number, ZERO before BOX): accepted for the next stake.
- 7 (G-FORM-B at all 15 starts, G-ONE for channel (b), the hand's cells): moot with the carrier; accepted.
- 8 (the signed spin in G-B-HEAVY): accepted.
- 9 (amendment 7's arithmetic fixed before the referee; not through `sxr_kread`; the tier rule): accepted; no kernel
  fork is made, since the carrier gives no read.
- 10 (P-WORDBLIND by a fixed rotation; P-HIT on every box value): accepted.
- 11, 12 (files on the branch, notation `t = 1 - e^-h = 2p`, the Kraus choice as the unique pair in span{1, Q} that is
  the identity off `Q`, `read_keeps_trace` with `S = 1`, the one-sided bound): accepted.
