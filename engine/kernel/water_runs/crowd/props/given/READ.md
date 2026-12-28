# Ice at 50 K under the final law, walked by given widths

Read on 2026-12-28 from `../ten/`, module `law10.wasm` (28a8d1de7a14a06c), sheets of 600 waters (thin) and 1,200
(thick), a step of 5 fs. The four widths are given (`../lists/ten_S_given.txt`), from the springs of ice at 120 K
(`springs_120K.txt`): the module takes own widths down to 109.44 K only.

| where nothing pushes | side, Å | density, g/cm³ | V_s, kJ/mol a molecule | V_s − V, kJ/mol |
|---|---|---|---|---|
| thin, three sides, 50 K | 22.247 ± 0.004 | 0.9235 ± 0.0001 | −52.389 ± 0.003 | 7.926 ± 0.003 |
| thick, two sides, 50 K | 22.261 ± 0.005 | 0.9228 ± 0.0001 | −53.373 ± 0.003 | 8.130 ± 0.004 |
| no faces, twice the thick less the thin, 50 K | 22.275 ± 0.011 | 0.9220 ± 0.0003 | −54.357 ± 0.007 | 8.335 ± 0.008 |
| thin, 120 K, given widths | 22.225 ± 0.010 | 0.9264 ± 0.0003 | −52.065 ± 0.005 | 6.171 ± 0.006 |
| thin, 120 K, own widths (`claude/water-runs-38`) | 22.221 ± 0.009 | 0.9272 ± 0.0003 | −52.112 ± 0.005 | 6.130 ± 0.006 |

An error is the scatter of two walks at one side, pooled over the nine pairs of walks, carried through the line of the push in
the side. It holds the walks' scatter alone.

**What given widths cost at 120 K**, walk beside walk of one seed and side: V_s 0.0467 ± 0.0007 kJ/mol higher, V_s − V
0.0420 ± 0.0008 higher, the density 0.0006 g/cm³ lower at one side and 0.0008 lower where nothing pushes. At 50 K no
walk with own widths stands beside these, so the cost there is not read.
