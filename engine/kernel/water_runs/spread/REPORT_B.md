# Line spread B (machine 13): the kernel's spread walk on law 7, the brief's part 6

**Where it stands.** B1 and B2 stand. B3's four classical twins are walking. B4 to B8 wait in the queue
(`b_queue.txt`, 28 walks, four at once). This line is kept current as the walks end.

The module is `kernel_s5g.wasm`, sha256 `5b2bbf2f6832b701cc588287ef78094376f7da54e5f7e879253d82b3d282eb5d`, for
every walk here. No file of the tier is changed. Real water is not set beside these numbers.

## What every walk has
600 molecules of law 7, a step of 5 fs, coins (`--kind 1`), each molecule's own widths over 200 steps
(`--widths own`), four baths held over 1 ps, `V_s - V` read at every 20th step. A liquid's slab stands 10 to 13 ps
at 500 K and 1 ps at the bath, then walks 60 ps; the first 10 ps of the 60 are left out, so 50 ps are read. An ice
is warmed over 2 ps, then the same. A walk's lines are `b/NAME.txt`. The seed is 1000 plus the walk's number.

How an error is formed: for a group of four walks, the spread of the four walks' own means over the root of four
(`walk5g.mjs read`). For one walk, the spread of its five blocks of 10 ps over the root of five (`b_table.mjs`).

## B1, set up: stands
`node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5` runs to its end in 4.1 s (`b/setup/`). The host runs
on this machine as it stands. The referee is not built here, as the note has it.

## B2, law 7's liquid under the spread walk at 300 K: the bar is met
The brief's bar: the density's error at most 0.003 g/cm3. Foretold on trial: 0.996 ± 0.003 g/cm3.

**The reading: 0.9982 ± 0.0007 g/cm3, the potential -39.756 ± 0.063 kJ/mol a molecule, four walks of 50 ps.** The
error is 0.0007 g/cm3: met. The reading stands 0.0022 g/cm3 over the foretold number, inside its 0.003.

| walk | hot, ps | density, g/cm3 | potential, kJ/mol | heats: travel, x, y, z, K | V_s - V, kJ/mol | springs, kJ/mol |
|---|---|---|---|---|---|---|
| s300_1 | 10 | 0.9967 ± 0.0028 | -39.579 ± 0.057 | 300.01 299.94 299.97 300.19 | 2.2667 ± 0.0044 | 0.1157 |
| s300_2 | 11 | 0.9973 ± 0.0032 | -39.765 ± 0.084 | 300.00 300.01 299.85 300.19 | 2.2858 ± 0.0056 | 0.1174 |
| s300_3 | 12 | 0.9997 ± 0.0025 | -39.869 ± 0.037 | 299.97 300.08 300.00 300.04 | 2.2896 ± 0.0038 | 0.1180 |
| s300_4 | 13 | 0.9993 ± 0.0014 | -39.812 ± 0.060 | 300.02 300.13 300.04 299.87 | 2.2900 ± 0.0064 | 0.1180 |
| the four | | 0.9982 ± 0.0007 | -39.756 ± 0.063 | 300.00 300.04 299.96 300.07 | 2.2830 ± 0.0055 | |

- The mean own widths: travel 0.0272 angstrom; the turnings about x, y, z 0.1375, 0.0833, 0.1016 rad. The free
  width of travel at 300 K is 0.0273 angstrom.
- T5 (B8): each of the sixteen mean heats stands within 0.19 K of 300 K. Met.
- **The potential still falls over the 50 ps read.** Its slope by least squares on a walk's lines is -0.0083,
  -0.0116, -0.0024 and -0.0082 kJ/mol a ps, a fall of 0.1 to 0.6 kJ/mol over the 50 ps. The four walks' last lines
  stand at -40.09, -40.08, -40.01 and -40.14 kJ/mol. The slab's potential is not at rest 10 ps past its hot start.
  B3's classical twins say whether the fall is the slab's or the spread's.
- The cost, four walks at once on this machine (not the brief's T6): 17.2 s of processor a ps on s300_1.

## B3 to B8
Walking or queued. Their rows come here as they end.

## Files
- `b_queue.txt`, `b_queue.sh`, `b_walk.sh`: the walks and their order; each walk's record is committed as it ends.
- `b_table.mjs`: a row a walk, by `walk5g.mjs`'s own reading of the lines.
- `b_count.mjs`: B5's host, each molecule's own widths beside the count's widths on one walk.
- `b/`: the walks' lines; `b/logs/`: what a walk wrote besides them, empty where nothing failed.
