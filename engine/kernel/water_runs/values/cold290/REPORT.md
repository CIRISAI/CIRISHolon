# Line cold 290 (machine 19): law 7's liquid in a bath of 290 K, classical and spread

**Where it stands.** The classical row at 200 ps is read: 1.0115 ± 0.0006 g/cm3 over the last 100 ps, the bar met.
Its walks are not at rest by the note's test: the two halves of the part read stand 0.0116 g/cm3 apart. So the
four slabs walk again for 400 ps (`c290L`), and both rows are told. The spread slabs follow on edition 3b
(`a29303dc`), as the leading session's message of 00:13 UTC on 28 December has it. Real water is not set beside
these numbers, and no measured value is looked up.

## What every walk has
600 molecules of law 7, a step of 5 fs, coins (`--kind 1`), each molecule's own widths over 200 steps
(`--widths own`), four baths held over 1 ps, `V_s - V` read at every 20th step. A slab stands 10, 11, 12 or 13 ps
at 500 K and 1 ps at 290 K, then walks 200 ps with seeds 1001 to 1004. The first 100 ps are left out and the last
100 ps are read. The classical walks' module is `kernel_s5g.wasm`, the second edition, sha256
`78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496` (`c290`), and edition 3b, sha256
`a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e` (`c290L`): with the baths' rates at zero
edition 3b's step is the second edition's by bits. The spread walks' module is edition 3b
(`logs/*.sha256`). This line takes edition 3b's files as they are and changes no file of the tier. A walk's
lines are `NAME.txt` beside this file.

How an error is formed: the spread of the four walks' own means over the root of four (`cold_table.mjs`, which
reads the lines by `walk5g.mjs`'s `groupsOf`). A walk's slope is by least squares on its lines of the part read.
At rest is the note's: the two halves of the part read agree in density within two joint errors, and the
potential's slope over the part read is within two of its errors of zero.

The bar, written in `notes/VALUES.md` before any walk: the density's error over the four slabs is at most
0.0010 g/cm3.

## Setup: stands
- `node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5 --out water_runs/values/cold290/setup` runs to its
  end in 4.9 s (`setup/s300n120_1.txt`).
- One classical walk of 600 molecules, 1 ps hot, 1 ps at the bath and 2 ps walked, alone on the machine
  (`setup/t290_1.txt`): 30.9 s, 7.7 s of processor a ps.
- Edition 3b is taken from `claude/water-runs-15` at commit 97254e567 with its hosts and pins;
  `sha256sum -c pins5g.sha256` reads six files OK. The short walk on it runs to its end (`setup3b/`).

## Row 1, the classical walk at 200 ps: the bar is met; the walks are not at rest
Second edition (`78735eee`). 100 ps left out, 100 ps read.

    for i in 1 2 3 4: nice -n 19 node walk5g.mjs c290_$i 290 200 $((9+i)) --mode classical --kind 1 --widths own
      --seed $((1000+i)) --out water_runs/values/cold290
    node cold_table.mjs c290

**The reading: 1.0115 ± 0.0006 g/cm3, the potential -45.243 ± 0.041 kJ/mol a molecule, four walks, 100 ps read.**
The error is 0.0006 g/cm3 against the bar of 0.0010: met.

| walk | density, g/cm3 | potential, kJ/mol | slope, kJ/mol a ps | places, K | V_s - V, kJ/mol |
|---|---|---|---|---|---|
| c290_1 | 1.0108 | -45.307 | 0.00154 | 285.79 | 2.7502 |
| c290_2 | 1.0126 | -45.131 | -0.00141 | 285.79 | 2.7348 |
| c290_3 | 1.0102 | -45.300 | -0.00063 | 285.69 | 2.7503 |
| c290_4 | 1.0123 | -45.235 | -0.00009 | 285.70 | 2.7460 |
| the four | 1.0115 ± 0.0006 | -45.243 ± 0.041 | -0.00015 ± 0.00062 | 285.74 ± 0.03 | 2.7453 ± 0.0037 |

| walk | heat of travel, K | about x, K | about y, K | about z, K |
|---|---|---|---|---|
| c290_1 | 290.01 | 289.94 | 290.03 | 289.98 |
| c290_2 | 290.02 | 289.99 | 290.01 | 289.95 |
| c290_3 | 290.01 | 290.01 | 290.02 | 289.95 |
| c290_4 | 290.00 | 290.04 | 290.00 | 289.95 |
| the four | 290.01 ± 0.00 | 290.00 ± 0.02 | 290.02 ± 0.01 | 289.96 ± 0.01 |

| walk | width of travel, A | about x, rad | about y, rad | about z, rad |
|---|---|---|---|---|
| c290_1 | 0.0276 | 0.1379 | 0.0839 | 0.1018 |
| c290_2 | 0.0276 | 0.1380 | 0.0839 | 0.1018 |
| c290_3 | 0.0276 | 0.1379 | 0.0839 | 0.1018 |
| c290_4 | 0.0276 | 0.1380 | 0.0839 | 0.1018 |
| the four | 0.0276 ± 0.0000 | 0.1380 ± 0.0000 | 0.0839 ± 0.0000 | 0.1018 ± 0.0000 |

| walk | density, g/cm3: 0 to 50 ps | 50 to 100 ps | 100 to 150 ps | 150 to 200 ps |
|---|---|---|---|---|
| c290_1 | 1.0055 | 1.0161 | 1.0187 | 1.0030 |
| c290_2 | 1.0166 | 1.0048 | 1.0184 | 1.0067 |
| c290_3 | 1.0049 | 1.0052 | 1.0172 | 1.0033 |

- `V_s - V` is 2.7453 ± 0.0037 kJ/mol a molecule, read at the walk's own widths. The springs' own counts are
  0.1690 ± 0.0004 kJ/mol a molecule.
- The places stand at 285.74 ± 0.03 K. The walk's temperature reads 290.75 ± 0.03 K. Each of the sixteen mean
  heats stands within 0.06 K of 290 K.
- The potential's slope over the part read is -0.00015 ± 0.00062 kJ/mol a ps: within two errors of zero.
- **The density's two halves do not agree.** From 100 to 150 ps the four slabs read 1.0173 ± 0.0009 g/cm3 and
  from 150 to 200 ps 1.0057 ± 0.0016 g/cm3: 0.0116 g/cm3 apart against two joint errors of 0.0036. Every one of
  the four slabs stands higher in the third quarter than in the fourth. The four quarters read 1.0091 ± 0.0027,
  1.0080 ± 0.0027, 1.0173 ± 0.0009 and 1.0057 ± 0.0016 g/cm3: no steady fall or rise, a swing of the slab's
  middle half that lasts tens of ps. The density's slope over the part read is -0.000175 ± 0.000031 g/cm3 a ps.
- So the walks are not at rest by the note's test, and the four slabs walk again for 400 ps with the same seeds
  and hot starts (`c290L`, row 2).
- The cost, four walks at once: 7.5 s of processor a ps on c290_1.
