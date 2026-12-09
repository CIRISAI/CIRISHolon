# ARRAY-DRIVE-1 amendment 5: a correction to its section 1 (what was seen)

2026-12-07, committed alone, before any capture of the medium. Three numbers in amendment 5's section 1, and the
same three in `array_drive1/discover/MAP.md`'s correction, were wrong. They came from one trial and from misreading
its histogram: the share of 100 us **bins** holding only short samples was taken for the share of short **samples**.
Measured properly, on 27 kept trials and 36 pairs (the first 2 s of each capture, the mean sample time of each pair):

| | as written in amendment 5 | measured |
|---|---|---|
| the loop's period in timer steps, by group | `12.37`, `12.45`, `12.58` | **`12.067`** (22 pairs, `12,357` to `12,360 ns`), **`12.092`** (10 pairs, `12,382` to `12,386 ns`), **`12.140`** (4 pairs, `12,431 ns`) |
| long-read share (the fractional part) | `0.37`, `0.45`, `0.58` | **`0.067`, `0.092`, `0.140`** |
| spread of the period across the chip | "up to about `1.6 %`" | **`0.60 %`** from lowest to highest; `0.58 %` for the class of four pairs over the median; `0.20 %` for the middle group. One pair's trial-to-trial scatter is `0.15 %` |

What stands: the pairs in lockstep; the wall timer carrying only a beat; the class of four pairs (`12, 34, 48, 62`)
with its cycle counter `0.55 %` slow, which is the same `0.58 %` seen in its period: those SMs' clocks run that much
slower and their loops take the same number of cycles. The three groups are `10, 5 x 2` and `4` pairs, and the
groups repeat with the fourteen-fold pattern.

What the corrected numbers add: every pair's period sits within `0.14` of a whole number of timer steps. By section
3's arithmetic that is the read's blind region. The pilot's sensors were tuned, by accident, to where a wall-timer
read responds least. Sections 2, 3 and 4 of amendment 5 stand as written.
