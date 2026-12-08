# ONE-READ-1, the TS tier: ruling 1 (TSG1's harness records a kernel trap as red)

Ruling of the research lead, 2026-12-08, on SPEC_TS (frozen at `8b8c76ff`) step 3. Committed alone, after the rerun it covers:
the order was the first read, the fix, the rerun, then this ruling. That order is recorded here, as CLAUDE.md's rule 4 requires.

**What was seen.** On the first read of step 3's kernel plants (`plantsts.mjs`), TP24 read MISSED. TP24 is "a refused `ts_frames`
leaving `frames_ok` set", carried by the refuse script's last line. On the planted kernel, that line's `ts_sector(2)` walks a table
whose `H[1]` is NaN. The kernel then traps in `$a_exp` ("float unrepresentable in integer range", from the truncation of the NaN
argument). `gatets.mjs` died on the uncaught `WebAssembly.RuntimeError` with exit code 1, but printed no `GATETS RED` line.
`plantsts.mjs` reads the red set from that line, so it read no red gate. The other 13 kernel plants and TP8 were caught on that
same read.

**The fix, in the harness only.** `gatets.mjs` now catches a `WebAssembly.RuntimeError` per call. The call is recorded as a trap: a
record of 35 words of `0x7ff4dead7ff4dead`, which no referee writes. The trap is printed as `TSG1 <script>: N calls trapped on the
kernel; first: ...`, and TSG1 is red for that script. TSG5's rows skip trapped calls, as they skip refused ones. Nothing else in
the harness changed.

**What did not move.** No bar, no pin, no call file, no referee line and no kernel line moved.

**The rerun.** It ran in one scheduler job (`TS TP24 rerun`, 27 s). First, the true kernel against the pins on the refuse and
sixteen scripts: both digests are unchanged (`ba02ac106b2b0835`, `1c4795b1fda0ac95`), and the gate reads `GATETS GREEN`. Then TP19
and TP24 on their carrier: both are caught. TP24's red line is `first differing call 99 (S 2) field 0: kernel 7ff4dead7ff4dead
referee fff0000000000000; 1 of 100 calls differ`. That is exactly the refuse script's last line, as section 10 names it.
