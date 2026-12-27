# Line cold 290 (machine 19): law 7's liquid in a bath of 290 K, classical and spread

**Where it stands.** The setup stands. The four classical slabs walk 200 ps. The spread slabs follow on the second
edition. Real water is not set beside these numbers, and no measured value is looked up.

## What every walk has
600 molecules of law 7, a step of 5 fs, coins (`--kind 1`), each molecule's own widths over 200 steps
(`--widths own`), four baths held over 1 ps, `V_s - V` read at every 20th step. A slab stands 10, 11, 12 or 13 ps
at 500 K and 1 ps at 290 K, then walks 200 ps with seeds 1001 to 1004. The first 100 ps are left out and the last
100 ps are read. The module is `kernel_s5g.wasm`, the second edition, sha256
`78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496` (`logs/*.sha256`). No file of the tier is
changed by this line. A walk's lines are `NAME.txt` beside this file.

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
