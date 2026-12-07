# A look at the four void attempts of P0 block 1

2026-12-07. Opened on the research lead's request ("what were the results in the voided runs?"), after amendment 3
was committed and after the pilot was restarted. The stake keeps a void block "on the record, not read in either
form"; this is a look, not a read: it decides no line, sets no floor, and none of these four trials enters P0.
`look.mjs` (Node, on the stored grids), output `look.txt`.

In each of the four trials (72 sensors, no drive, the source's 100 ms pulse):
- **No step.** During the pulse no sensor's mean sample time moves by more than `0.05 %` of its baseline, and none
  moves by three standard errors. No onset time can be formed.
- **No strong line.** From 1 to 500 Hz the strongest line before the pulse is 1.9 to 2.8 times the median line. Nothing
  stands at 12 to 20 Hz.
- **The weak lines there are sit in one phase on every sensor** (coherence `0.94` to `0.99` in attempts 2 to 4), with
  no trend against SM number.

What was seen is disclosed here so that P0's commit can say so.

## A second look, on blocks 1 to 9 (2026-12-07, the research lead's request: "analyze the data we got so far for any hints")

Made before P0's commit, with blocks 9 and 10 still to rerun. It decides nothing; P0's commit is computed by its own
rule on its own blocks and says this look was made. `hints.mjs`, `throttle.mjs`, outputs beside them.

- **Heat.** The card was at 70 C idle before the first block. The 76 sensor loops draw 63 to 73 W for as long as a
  trial runs; blocks ran back to back; the temperature rose from 74 to 87 C in twelve minutes and the power at the
  same work rose with it. At 87 C the thermal slowdown flag set, the SM clock began switching between 2,355 and
  about 2,230 MHz, the sample median went up one timer step, and every trial voided.
- **The pulse-locked average over 49 unvoided trials.** All-sensor mean during the pulse `-58 ppm`, after it
  `-73 ppm`, against a scatter of `122 ppm` between 100 ms windows before it. No dependence on SM number (rank
  correlation `-0.08`), on even against odd SMs (`-57.6`, `-57.5 ppm`) or on nearness to the source.
- **One common fluctuation.** In an ordinary trial each sensor's 1 ms series correlates `0.90` with the mean of all
  sensors; in a throttled trial `0.99`. The best lag against the mean is 0 ms on every sensor.
- **The throttle is a drive.** In the throttled trials the common mode carries a line at 1 to 1.5 Hz, 18 to 24 times
  the median line: the slowdown switching on and off.
