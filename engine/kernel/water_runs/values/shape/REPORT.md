# Line shape (machine 21): where the molecules sit, the ice across temperature, the ice's two readings

**Where it stands.** The classical rows of 60 ps stand, parts 1 to 4. Part 4 stands whole: the two classical
readings of the ice at 240 K differ by the side at rest, and not by the bath or the reading. By the note's test
the walks of 60 ps are not at rest: the potential still falls. So every walk goes again at 120 ps, its second half
read. The classical walks of 120 ps are walking (`queue3.txt`). The spread walks of 120 ps follow (`queue4.txt`),
on the second edition, factor baths. Real water is not set beside these numbers.

The module is `kernel_s5g.wasm`, sha256 `78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`, the
second edition, for every walk but part 4's three by `kernel_s5s.wasm`. A walk's folder holds
`logs/NAME.sha256` and `logs/NAME.cmd`, the module's sha256 and the command as run. No file of the tier is changed.

## What every walk has
600 molecules of law 7, a step of 5 fs, each molecule's own widths over 200 steps (`--widths own`), four baths held
over 1 ps, `V_s - V` read at every 20th step. A liquid's slab stands 10, 11, 12 and 13 ps at 500 K and 1 ps at the
bath, seeds 1001 to 1004. An ice is warmed over 2 to 2.6 ps. Four walks at once, each under `nice -n 19`
(`queue.sh`). An error is the spread of four walks' own means over the root of four. Of one walk it is the spread of
its blocks of 10 ps over the root of their count.

At rest is the note's test: the two halves of the part read agree in density within two joint errors, and the
potential's slope over the part read is within two of its errors of zero (`rows.mjs`, `rest.mjs`).

## Set up
- B1: `node walk5g.mjs s300n120_1 300 2 1 --count 120 --every 0.5` runs to its end in 4.2 s. Its lines are machine
  13's in every digit (`setup/`).
- The cost of 600 molecules, 2 ps past 1 ps hot, two walks at once: the classical walk 6.0 s of processor a ps, the
  spread walk 10.7 s (`setup/c300t_1.txt`, `setup/s300t_1.txt`). Four classical walks at once: 6.5 s a ps.

## The counts' host
`shape5g.mjs` is `walk5g.mjs`'s walk, call for call, and the frames it keeps. Its lines of `c300_1` are machine
13's `c300_1` in density, potential, temperature and heats, every digit printed. `shape_read.mjs` reads the
counts. How a count is formed and how a peak is read stand at the head of the two files.

- A frame every 0.25 ps over the part read. The molecules counted from have their oxygen in the middle third of the
  slab's height. Shells of 0.02 A to 6 A, between molecules only.
- The liquid: each neighbour weighs one over the slab's own density of its kind of site at its height, the walk's
  own mean in layers of 1 A.
- The ice: the density is one number a frame, that of its cells' rise. An ice's planes are layers of their own, and
  a density by layers of height would take the planes out of the count.
- The neighbours inside the first low are the plain count, with no weight, at the group's own low.
- The test, `node shape_test.mjs --plants`: green. A gas of 600 waters reads 1 within 0.02 on each count; a cubic
  net reads six oxygens, then twelve, and its first peak within 0.01 A; the reader finds two bells and a dip. Three
  planted faults are caught: a molecule counted with itself, no nearest image, the whole slab counted from.

## 1. The liquid at 300 K: the classical walk
`c300_1` to `c300_4`, 60 ps, 10 ps left out, 200 frames a walk. The bars: a first peak's height within 0.03 and its
place within 0.01 A. Both are met on each count.

| walks | read, ps | density, g/cm3 | its halves | potential, kJ/mol | its slope, kJ/mol a ps | at rest |
|---|---|---|---|---|---|---|
| c300, 4 of 600 | 10 to 60 | 1.0091 ± 0.0009 | 1.0083 ± 0.0016, 1.0099 ± 0.0029 | -44.335 ± 0.056 | -0.0104 ± 0.0019 | no |

- `V_s - V` 2.6040 ± 0.0050 kJ/mol. The four heats 300.00, 300.04, 299.98, 299.98 K. The places at 295.84 ± 0.07 K.
  The mean own widths 0.0272 A; 0.1365, 0.0829, 0.1007 rad.
- The density's error is 0.0009 g/cm3: the bar of 0.0010 is met. The row is machine 13's B3 in every digit.
- The counts are divided by 1.0070 ± 0.0013 g/cm3, the middle third's own density.

| count | first peak, A | its height | first low, A | its depth | neighbours inside the low | second peak, A | its height |
|---|---|---|---|---|---|---|---|
| O to O | 2.788 ± 0.000 | 2.926 ± 0.010 | 3.377 ± 0.006 | 0.750 ± 0.008 | 4.695 ± 0.003 inside 3.386 A | 4.490 ± 0.006 | 1.161 ± 0.004 |
| O to H | 1.846 ± 0.000 | 1.463 ± 0.010 | 2.470 ± 0.001 | 0.170 ± 0.003 | 1.945 ± 0.002 inside 2.469 A | 3.270 ± 0.001 | 1.648 ± 0.003 |
| H to H | 2.369 ± 0.004 | 1.474 ± 0.004 | 2.957 ± 0.003 | 0.690 ± 0.004 | 5.168 ± 0.004 inside 2.957 A | 3.781 ± 0.002 | 1.226 ± 0.003 |

- O to H counts hydrogens of other molecules about an oxygen. H to H counts hydrogens of other molecules about a
  hydrogen.
- From 5.5 to 6 A the counts stand at 0.879, 0.988 and 0.980.
- The whole counts, a column a shell: `liquid/counts.tsv`.

## 2. The ice at 240 K: the classical walk
`c240w2210_1` to `_4` at a side of 22.100 A, machine 13's side at rest. 60 ps, 10 ps left out.

| walks | read, ps | density, g/cm3 | its halves | potential, kJ/mol | its slope, kJ/mol a ps | at rest | push, MPa |
|---|---|---|---|---|---|---|---|
| c240w2210, 4 of 600 | 10 to 60 | 0.9351 ± 0.0001 | 0.9352 ± 0.0002, 0.9351 ± 0.0001 | -53.601 ± 0.034 | -0.0029 ± 0.0011 | no | -2 ± 4 |

- `V_s - V` 4.1026 ± 0.0040 kJ/mol. The four heats 240.01, 240.02, 239.97, 240.01 K. The places at 234.90 ± 0.01 K.
  The mean own widths 0.0302 A; 0.1438, 0.0883, 0.1057 rad.
- Nothing pushes on the side: -2 ± 4 MPa over four walks. Machine 13's B4 stands: 0.9349 ± 0.0003 g/cm3.

| count | first peak, A | its height | first low, A | its depth | neighbours inside the low | second peak, A | its height |
|---|---|---|---|---|---|---|---|
| O to O | 2.740 ± 0.000 | 5.056 ± 0.010 | 3.451 ± 0.002 | 0.000 ± 0.000 | 4.000 ± 0.000 inside 3.450 A | 4.502 ± 0.000 | 2.785 ± 0.006 |
| O to H | 1.788 ± 0.000 | 2.896 ± 0.004 | 2.515 ± 0.003 | 0.000 ± 0.000 | 2.000 ± 0.000 inside 2.519 A | 3.204 ± 0.000 | 2.029 ± 0.001 |
| H to H | 2.310 ± 0.001 | 2.675 ± 0.002 | 2.999 ± 0.063 | 0.246 ± 0.006 | 4.727 ± 0.002 inside 3.062 A | 3.910 ± 0.003 | 1.397 ± 0.002 |

- The first lows of O to O and O to H are empty: no neighbour stands there over a width of some 0.5 A, and the
  low's place is that width's middle. Every oxygen has four oxygens and two hydrogens of other molecules.
- From 5.5 to 6 A the counts stand at 0.420, 0.953 and 1.014. The whole counts: `ice240/counts.tsv`.

## 3. The ice across temperature: the classical walk
One walk a side, 60 ps, 10 ps left out, as B4. The side at rest is by the line through the two sides.

| bath, K | at rest: side, A | density, g/cm3 | potential, kJ/mol | places at, K |
|---|---|---|---|---|
| 200 | 22.041 ± 0.004 | 0.9422 ± 0.0002 | -55.127 ± 0.017 | 195.6 |
| 220 | 22.089 ± 0.004 | 0.9382 ± 0.0002 | -54.390 ± 0.010 | 215.3 |
| 240, B4 | 22.100 ± 0.006 | 0.9349 ± 0.0003 | -53.700 ± 0.028 | 234.9 |
| 260 | 22.125 ± 0.004 | 0.9301 ± 0.0002 | -52.882 ± 0.024 | 254.8 |

- The side at rest at 200 K stands 0.059 A under the narrowest side walked. Its row is told from the line.
- From 200 to 260 K the classical ice thins by 0.0121 ± 0.0003 g/cm3, 1.28%.

| walk | side, A | density, g/cm3 | its halves | potential, kJ/mol | its slope, kJ/mol a ps | at rest | V_s - V | push, MPa |
|---|---|---|---|---|---|---|---|---|
| c200w221_1 | 22.1 | 0.9397 ± 0.0003 | 0.9393 ± 0.0007, 0.9401 ± 0.0003 | -55.101 ± 0.024 | -0.0033 ± 0.0003 | no | 4.7414 ± 0.0036 | -37 ± 4 |
| c200w223_1 | 22.3 | 0.9313 ± 0.0002 | 0.9313 ± 0.0006, 0.9313 ± 0.0003 | -55.013 ± 0.025 | -0.0031 ± 0.0005 | no | 4.6943 ± 0.0051 | -160 ± 2 |
| c220w221_1 | 22.1 | 0.9377 ± 0.0003 | 0.9376 ± 0.0005, 0.9377 ± 0.0002 | -54.381 ± 0.016 | -0.0016 ± 0.0006 | no | 4.4207 ± 0.0016 | -8 ± 6 |
| c220w223_1 | 22.3 | 0.9286 ± 0.0002 | 0.9286 ± 0.0006, 0.9285 ± 0.0004 | -54.210 ± 0.009 | 0.0006 ± 0.0006 | yes | 4.3566 ± 0.0026 | -148 ± 2 |
| c260w221_1 | 22.1 | 0.9310 ± 0.0002 | 0.9315 ± 0.0004, 0.9306 ± 0.0005 | -52.883 ± 0.027 | -0.0002 ± 0.0012 | yes | 3.8169 ± 0.0015 | 12 ± 3 |
| c260w223_1 | 22.3 | 0.9236 ± 0.0002 | 0.9237 ± 0.0007, 0.9235 ± 0.0004 | -52.875 ± 0.039 | -0.0040 ± 0.0012 | no | 3.7960 ± 0.0033 | -84 ± 3 |

- The four heats stand within 0.14 K of the bath on every walk. The mean own widths: 0.0328 A; 0.1508, 0.0932,
  0.1105 rad at 200 K. 0.0314 A; 0.1473, 0.0907, 0.1081 rad at 220 K. 0.0291 A; 0.1406, 0.0860, 0.1033 rad at 260 K.

## 4. The two classical readings of the ice at 240 K: the side at rest differs
**The bath does not differ and the reading does not differ. The side at rest does.** The brief's 0.927 ± 0.001
g/cm3 is `S5S_RESULTS.md`'s ice "inside": the pull of the slab's two free ends, read from a column twice as tall, is
taken off, and the ice is told at the wider side where the rest pushes by nothing. B4's 0.9349 ± 0.0003 g/cm3 is
the slab with its free ends, at the side where the whole push is nothing. S5s's own bath reads that slab alike.

The same ice walked here by S5s's own bath (`walk5s.mjs` on `kernel_s5s.wasm`, law 7's clock at 5 fs with every
look whole), read by the same cells, 60 ps with 10 left out (`place/`), beside the four baths (`placeg/`, part 2):

| walk | bath | molecules | side, A | density, g/cm3 | potential, kJ/mol | push, MPa |
|---|---|---|---|---|---|---|
| i240w221_1 | S5s's | 600 | 22.1 | 0.9351 ± 0.0003 | -53.696 ± 0.044 | 7 ± 2 |
| i240w223_1 | S5s's | 600 | 22.3 | 0.9254 ± 0.0001 | -53.514 ± 0.024 | -119 ± 5 |
| i240w221t_1 | S5s's | 1,200 | 22.1 | 0.9350 ± 0.0005 | -54.784 ± 0.029 | 32 ± 4 |
| c240w2210, four walks | the four | 600 | 22.100 | 0.9351 ± 0.0001 | -53.601 ± 0.034 | -2 ± 4 |
| c240w221_1, B4 | the four | 600 | 22.1 | 0.9349 ± 0.0001 | -53.700 ± 0.040 | 0 ± 3 |
| c240w223_1, B4 | the four | 600 | 22.3 | 0.9255 ± 0.0003 | -53.427 ± 0.035 | -123 ± 6 |
| c240w221t_1 | the four | 1,200 | 22.1 | 0.9345 ± 0.0005 | -54.705 ± 0.017 | 34 ± 2 |

| reading | bath | side at rest, A | density, g/cm3 | potential, kJ/mol |
|---|---|---|---|---|
| with its free ends | S5s's, here | 22.11 ± 0.00 | 0.9346 ± 0.0003 | -53.687 ± 0.025 |
| with its free ends | the four, B4 | 22.100 ± 0.006 | 0.9349 ± 0.0003 | -53.700 ± 0.028 |
| with its free ends | S5s's, the tree's logs past 20 ps | 22.11 ± 0.00 | 0.9346 ± 0.0004 | -53.638 ± 0.017 |
| inside | S5s's, here | 22.19 ± 0.02 | 0.9307 ± 0.0008 | -53.613 ± 0.029 |
| inside | the four, here | 22.214 ± 0.016 | 0.9297 ± 0.0008 | |
| inside | S5s's, the tree's logs past 20 ps, the brief's number | 22.26 ± 0.02 | 0.9275 ± 0.0009 | -53.543 ± 0.020 |

- **The bath.** With its free ends the ice reads 0.9346 ± 0.0003 g/cm3 by S5s's bath and 0.9349 ± 0.0003 by the
  four: 0.0003 ± 0.0004 apart. At a side of 22.1 A the two baths read 0.9351 ± 0.0003 and 0.9349 ± 0.0001, and at
  22.3 A 0.9254 ± 0.0001 and 0.9255 ± 0.0003. The column twice as tall is pushed by 32 ± 4 MPa under S5s's bath
  and 34 ± 2 MPa under the four.
- **The reading.** Both hosts read the density by the rise of the cells and the push from twins strained by 0.002.
  On one side and one bath they give one number.
- **The side at rest.** `walk5s.mjs read` prints two lines for an ice: "with its free ends" and "inside". The free
  ends pull the sides in by twice the short column's push less the tall one's: -51 ± 9 MPa by S5s's bath here, -72
  ± 9 MPa by the four (the four walks of part 2 and `c240w221t_1`), -77 ± 9 MPa in the tree's logs. Inside, the
  side at rest is 0.09 to 0.15 A wider and the ice 0.004 to 0.007 g/cm3 lighter. `S5S_RESULTS.md` and the brief
  carry the line "inside". B4 reads the line "with its free ends", as `walk5g.mjs read` has no other.
- The three readings "inside" are 0.9307, 0.9297 and 0.9275 g/cm3, each ± 0.0008 or 0.0009. One walk's push scatters
  by more than its blocks tell: four walks of one side read -2 ± 4 MPa as a group, where single walks read 7 ± 2,
  0 ± 3 and, in the tree's log, -9 ± 1 MPa. The tree's walk at 22.3 A steps at 3.3 fs, the clock's pick there.
- The spread walk's 0.9024 g/cm3 of B4 is a slab with its free ends too. It stands beside 0.9349, and not beside
  0.927.

## Not done
- The classical walks of 120 ps, their second half read: walking.
- The spread walks, parts 1 to 3, by coins and by three values: they follow, 120 ps each, on the second edition,
  factor baths. A walk's first 60 ps are its row of 60 ps.
- The rows on the new edition: they wait for the leading session's word.

## Files
- `shape5g.mjs` the counts' host; `shape_read.mjs` the counts' reader; `shape_test.mjs` their test and faults.
- `rows.mjs` a row a group; `rest.mjs` the test of rest; `queue.sh` and `queue1.txt`, `queue3.txt`, `queue4.txt`.
- `liquid/`, `ice240/`, `iceT/`, `place/`, `placeg/`, `setup/`: the walks' lines, a walk's counts `NAME.g*.json`.
