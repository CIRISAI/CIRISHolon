# Line cold 260 (machine 16): law 7's liquid in a bath of 260 K

27 December 2026. The note is `water_runs/notes/VALUES.md`. The branch is `claude/water-runs-16`.

## What is built
- `row.mjs` beside this file reads a group of four walks as the note asks a row told. It imports `groupsOf` of
  `walk5g.mjs`. No file of the tier is changed.
- The walks' lines are in `walks/`. B1's and the timing walks' lines are in `b1/`.

## The module
`kernel_s5g.wasm`, the second edition, sha256
`78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`. Every spread row here is
"second edition, factor baths".

## B1 and the cost
- `node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5` runs to its end in 4.9 s.
- One classical walk of 600 molecules for 2 ps past 1 ps hot takes 29.2 s of the clock. The walk itself takes
  6.0 s a ps.
- One spread walk of the same takes 40.3 s of the clock. The walk itself takes 12.0 s a ps.
- Four walks at once on the machine's four threads take 8.6 s a ps a classical walk.

## The rows
The bar, from the note: the density's error over the four slabs is at most 0.0010 g/cm3.

### Row 1: classical, 260 K, 300 ps
Walking.

### Row 2: spread, 260 K, 300 ps, second edition, factor baths
Not walked. It follows row 1.

### Row 3: spread, 260 K, 300 ps, the new edition
Not walked. The leading session names the new edition by message.

## The commands as run
    O=water_runs/values/cold260
    node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5 --out $O/b1
    nice -n 19 node walk5g.mjs t260c_1 260 2 1 --mode classical --kind 1 --widths own --seed 1001 --every 0.5 \
      --out $O/b1
    nice -n 19 node walk5g.mjs t260s_1 260 2 1 --mode spread --kind 1 --widths own --seed 1001 --every 0.5 \
      --out $O/b1
    for i in 1 2 3 4; do nice -n 19 node walk5g.mjs c260_$i 260 300 $((9+i)) --mode classical --kind 1 \
      --widths own --seed $((1000+i)) --out $O/walks & done
    node $O/row.mjs c260

## What is not done
- Rows 2 and 3.
