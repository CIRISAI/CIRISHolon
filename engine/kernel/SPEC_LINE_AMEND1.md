# SPEC_LINE amendment 1: where `ln_now` keeps its `cc` and `ss`

Committed alone, before any gate of tier LINE is run.

**What was already seen.** The frozen contract (`e1e8e8d8`) and COPIES' fragments and referee, read for the fork. No
fragment, referee line or pin of tier LINE has been written, built or run.

**The fault.** Section 2 says `ln_now` "writes `cc` and `ss` into OUT slots 53 and 54", then "runs the consolidator".
G-LN3 forms `e` from OUT 53 and 54. COPIES' consolidator, which the fork keeps, first stores `+0.0` in every one of
OUT's 64 slots (`30_consolidate.wat`, "every slot to plus zero"; `Copies::consolidate` writes all 64). So the values
`ln_now` writes are erased by the consolidator in the same call, and OUT 53 and 54 read `0.0` at every gate.

**The ruling this amendment makes.** `ln_now` stores its `cc` at byte `0xC8` and its `ss` at byte `0xD0`, as f64. This
is the LINE block, inside COPIES' first gap `[0xC8, 0x100)`, which no COPIES routine writes. When `lflag = 1`, the
consolidator, after it zeroes OUT and forms the flavour vectors, writes `OUT[53] <- [0xC8]` and `OUT[54] <- [0xD0]`.
- A COPIES script never calls `ln_now`, so the block stays `+0.0` and G-LN2's replay is unchanged.
- `cp_init` zeroes the block with the rest.
- G-LN1 compares the block `[0xC8, 0xD8)` with the referee after every call, and reads the rest of the gap
  `[0xD8, 0x100)` as zero, as COPIES' G-C1 reads its gaps.

No bar and no staked number changes.
