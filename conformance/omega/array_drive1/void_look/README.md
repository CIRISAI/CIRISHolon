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
