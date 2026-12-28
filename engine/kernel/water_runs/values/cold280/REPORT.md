# Line cold 280 (machine 18): law 7's liquid in a bath of 280 K

**Where it stands.** The classical row stands: 1.0061 ± 0.0033 g/cm3 and -46.069 ± 0.015 kJ/mol a molecule, four
slabs, 100 ps read of 200 ps, at rest. The bar on the density's error, 0.0010 g/cm3, is missed at 0.0033 g/cm3.
The spread row (second edition, factor baths) is walking. The rows on the new edition wait for its sha256.
Real water is not set beside these numbers, and no measured value is looked up.

## What every walk has
600 molecules of law 7, a step of 5 fs, coins (`--kind 1`), each molecule's own widths over 200 steps
(`--widths own`), four baths held over 1 ps, `V_s - V` read at every 20th step. A slab stands 10, 11, 12 or 13 ps
at 500 K and 1 ps at 280 K, then walks 200 ps. The seeds are 1001 to 1004. The first 100 ps are left out and the
last 100 ps are read. A walk's lines are `walks/NAME.txt`, and `logs/NAME.sha256` holds the module's sha256 as the
walk began. The module is the second edition of `kernel_s5g.wasm`, sha256
`78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`. No file of the tier is changed.

How an error is formed: for the four, the spread of the four walks' own means over the root of four. For one
walk, the spread of its ten blocks of 10 ps over the root of ten. `table.mjs` beside this file forms every row
from the walks' lines, and `node walk5g.mjs read --from 100 --out walks` gives the same four-walk numbers.

At rest is the note's: the two halves of the part read agree in density within two joint errors, and the
potential's slope over the part read is within two of its errors of zero.

The bar, written in the note before any walk: the density's error over the four slabs is at most 0.0010 g/cm3.

## Set up: stands
- `node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5 --out setup` runs to its end in 6.0 s (`setup/`).
- One classical walk of 600 molecules, 2 ps past 1 ps hot and 1 ps at the bath, alone on the machine: 32.7 s in
  all, 8.2 s of processor a ps (`setup/t280_1.txt`).
- Four at once on this machine's four processors, a classical walk costs 1,697 to 1,777 s of processor, its hot
  start in it: 8.5 to 8.9 s a ps of the 200 ps.

## Row 1, the classical walk at 280 K: stands, at rest, the bar missed
Second edition; the classical mode is not touched by the baths' finding.

**The reading: 1.0061 ± 0.0033 g/cm3, the potential -46.069 ± 0.015 kJ/mol a molecule, four walks, 100 ps left
out and 100 ps read.** The error is 0.0033 g/cm3 against a bar of 0.0010 g/cm3: missed.

| walk | hot, ps | density, g/cm3 | potential, kJ/mol | slope, kJ/mol a ps | heats: travel, x, y, z, K | places, K | V_s - V, kJ/mol | springs, kJ/mol |
|---|---|---|---|---|---|---|---|---|
| c280_1 | 10 | 0.9987 ± 0.0038 | -46.102 ± 0.059 | -0.00209 | 280.00 280.04 279.99 279.95 | 275.65 | 2.9076 ± 0.0076 | 0.1947 |
| c280_2 | 11 | 1.0132 ± 0.0029 | -46.070 ± 0.049 | -0.00056 | 279.99 280.01 279.99 279.98 | 275.65 | 2.9016 ± 0.0065 | 0.1949 |
| c280_3 | 12 | 1.0025 ± 0.0036 | -46.073 ± 0.028 | +0.00122 | 280.01 280.05 280.01 279.94 | 275.80 | 2.9074 ± 0.0047 | 0.1952 |
| c280_4 | 13 | 1.0099 ± 0.0038 | -46.029 ± 0.035 | +0.00031 | 280.01 280.04 279.97 280.01 | 275.82 | 2.8974 ± 0.0050 | 0.1940 |
| the four | | 1.0061 ± 0.0033 | -46.069 ± 0.015 | -0.00028 ± 0.00070 | 280.00 ± 0.01, 280.03 ± 0.01, 279.99 ± 0.01, 279.97 ± 0.02 | 275.73 ± 0.05 | 2.9035 ± 0.0025 | 0.1947 ± 0.0002 |

- The mean own widths: travel 0.0281 angstrom; the turnings about x, y, z 0.1395, 0.0849, 0.1029 rad. Each error
  over the four slabs is under 0.00005.
- The places stand at 275.73 ± 0.05 K in a bath of 280 K, as the step's reading has it (`COMMON.md`, 1).
- Each of the sixteen mean heats stands within 0.06 K of 280 K.
- **At rest: yes.** The halves of the part read stand at 1.0087 ± 0.0033 and 1.0035 ± 0.0044 g/cm3, apart by
  -0.0051 g/cm3 with a joint error of 0.0055 g/cm3. The potential's slope is -0.00028 ± 0.00070 kJ/mol a ps.
- The density by quarters of the walk (0 to 50, 50 to 100, 100 to 150, 150 to 200 ps), over the four slabs:
  1.0054 ± 0.0026, 1.0043 ± 0.0045, 1.0087 ± 0.0033, 1.0035 ± 0.0044 g/cm3. No fall or rise stands over the walk.
- The potential by the same quarters: -45.603 ± 0.048, -45.988 ± 0.050, -46.049 ± 0.026, -46.089 ± 0.040 kJ/mol.
  The first quarter holds the hot start's structure; the last two agree within their errors.
- Each slab's density by quarters, g/cm3:

| walk | 0 to 50 ps | 50 to 100 ps | 100 to 150 ps | 150 to 200 ps |
|---|---|---|---|---|
| c280_1 | 1.0008 | 1.0090 | 1.0065 | 0.9910 |
| c280_2 | 1.0063 | 0.9908 | 1.0164 | 1.0100 |
| c280_3 | 1.0122 | 1.0095 | 1.0010 | 1.0041 |
| c280_4 | 1.0022 | 1.0081 | 1.0108 | 1.0091 |

- **Why the bar is missed.** A slab's middle half swings by 0.01 to 0.02 g/cm3 from one quarter of 50 ps to the
  next, with no trend. A slab's own mean over 100 ps holds 0.003 to 0.004 g/cm3 of error, and the four slabs'
  means spread as wide: 0.9987 to 1.0132 g/cm3. At this rate an error of 0.0010 g/cm3 takes eleven times the
  walking, 1,100 ps read a slab or 44 slabs.

## Row 2, the spread walk at 280 K, second edition, factor baths
Walking: `s280_1` to `s280_4`, the same slabs, hot starts and seeds.

## The commands as run
From `engine/kernel/`, with `D=water_runs/values/cold280`, for `i` of 1 to 4, four at once:

    nice -n 19 node walk5g.mjs c280_$i 280 200 $((9+i)) --mode classical --kind 1 --widths own \
      --seed $((1000+i)) --out $D/walks
    nice -n 19 node walk5g.mjs s280_$i 280 200 $((9+i)) --mode spread --kind 1 --widths own \
      --seed $((1000+i)) --out $D/walks
    node $D/table.mjs c280
    node walk5g.mjs read --from 100 --out $D/walks

## Not done
- Row 2, the spread walk: walking.
- The rows on the new edition of the baths: the leading session names its sha256 and commit.
- The referee is not built here and the tier's gate is not read here.
