## Amendment 20, a fault in R9's own reading of the header (2026-12-22)

**The word.** The research lead's of 2026-12-22, "go autonomous from here". This amendment is the session's
under that word, committed alone before the rerun.

**What was seen.** `gate5r.mjs`'s first run on the unplanted module: R1, R2, R3, R4 and R5 PASS and R9 FAIL,
"rule5 at 928 to 936 is outside HEAD0 [0, 928)"; and R10's line (170,118 bytes, 1,206 over S5b's; unframed,
this module's median batch 498.6 µs a step beside S5a's 506.4). With a gate red no staked read is taken:
the read lines of that run were not read.

**The fault** is the gate file's. As written it asked that header bytes 928 to 936 lie inside the region
`HEAD0` of the pinned list. That list is `pins5b.json`'s, which S5r does not move, and it ends `HEAD0` at
928, S5b's last header byte. §15.6's R9 asks that no region is added and that the regions stay pairwise
disjoint; it does not ask this.

1. **R9's reading of the header.** Header bytes 928 to 936, which Amendment 18 item 1 gives to `rule5`, lie
   in no region of the pinned list other than the header's own page: 936 is at or below the base of the first
   region above `HEAD0` (`CELLS`, at 4096). `HEAD0`'s pinned end stays 928; the header's extent under S5r is
   Amendment 18 item 1's, 640 to 936 for S5.
