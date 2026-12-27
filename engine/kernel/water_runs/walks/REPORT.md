# Line walks (machine 10): the report

Law 7 walked with its nuclei's motion kept, by the trial hosts. Issues #547, #549, #554. This file is rewritten as
the walks end. A walk's record is under `out/`; a walk's name is its file's name.

## What is set up
- `wasm-tools` 1.240.0 from its GitHub release. The root of the trial is `/root/trial` (`TRIAL_ROOT`).
- `count7.wasm`, law 7's module with the book and the count, by `build_s5n.sh FILE "" s5v --law DIR` from
  `node row5s.mjs fold DIR`. Its sha256 is `05f5b9df2ec3a76895aaea8d19488632dfd328473070be0ac6c9bbcc5b3d4f5b`.
- `list.sh` runs the walks of `list.txt` under `nice -n 19`, and every ten minutes copies the records to `out/`,
  commits them and pushes them to `claude/water-runs-10`.

## What is changed in the trial hosts
- `spread_l.mjs` and `spread_liquid.mjs`: the line that refused law 7 takes `--law 7`, and law 7 is started as
  `ring.mjs` starts it (`G.start(mod, 7)`, the column and the baths by `grow5s.mjs`). `--oneside` is the planted
  fault: the walk moves under the push of one side alone.
- `ring2.mjs`: its line that refused law 7 takes `--law 7`. Nothing else of it is changed.
- `spread_ice.mjs`, `ring.mjs`, `dimer3.mjs` and `isotopes_lib.mjs` are as they came.
- `dimer3.mjs` reads `tmp/gap/electrons/rules.json` at its start. That file is not in the branch. A file that holds
  `{"both":[null,[0,0]]}` stands in its place; the mode `plain`, the one walked here, reads nothing of it.

## The form of a walk
- The spread walk: 600 waters, a step of 5 fs, baths of 5 a ps (travel) and 10 a ps (turnings), a coin a motion.
  `--tune 3`: at 3 ps the walk is heard for 2.56 ps and the widths are renewed from what is heard. Ice: 5 ps of
  settling, then the walk's length; the density by the rise of a cell; the push across the column is read every
  0.25 ps. The liquid: a slab, 4 ps at 500 K, 1 ps at 300 K or over, 1 ps at the bath, 10 ps of settling, then the
  walk's length; the density of the slab's middle half.
- The ring: 600 waters, P copies, a step of 5 fs with 4 inner steps, a bath of 2 a ps.
- An error is the scatter of five blocks of the walk, as the hosts form it.

## Task 1: one known row repeated, and the planted fault

The published ice (TIP4PQ/2005) at 240 K, side 22.0 A, 5 ps of settling and 20 ps, seed 1.

| walk | g/cm3 | kJ/mol | push across, MPa | known on the leading machine |
|---|---|---|---|---|
| `q_ice240_s220_cl`, classical | 0.9520 +- 0.0006 | -59.913 +- 0.018 | 7 +- 8 | 0.9522 +- 0.0005 |
| `q_ice240_s220_spt`, the spread walk, widths heard | 0.9324 +- 0.0012 | -54.985 +- 0.030 | 91 +- 12 | -55.034 +- 0.029 |
| `q_ice240_s220_sp`, the spread walk, widths as laid | 0.9275 +- 0.0008 | -53.856 +- 0.018 | 95 +- 8 | |
| `q_ice240_s220_one`, the plant: one side alone | 0.9412 +- 0.0031 | -35.531 +- 0.047 | -64 +- 7 | |

- The classical row repeats: 0.9520 against 0.9522, within one error.
- The spread walk's energy repeats with the widths heard: -54.985 against -55.034, 1.2 of the two errors together.
  With the widths as laid it reads 1.13 kJ/mol higher, so the known row is of the heard widths, and every walk of
  law 7 below takes `--tune 3`.
- The density where nothing pushes. The heard walk at three sides (`q_ice240_s220_spt`, `q_ice240_s2208_spt`,
  `q_ice240_s2216_spt`: 22.00, 22.08 and 22.16 A) reads 0.9324, 0.9295 and 0.9269 g/cm3 at pushes of 91 +- 12,
  48 +- 8 and 0 +- 7 MPa. The straight line through them reads 0.9268 +- 0.0011 g/cm3 and -54.871 +- 0.029 kJ/mol
  at no push (`node table.mjs q_ice`). The known row is 0.9251 +- 0.0006: the two differ by 0.0017, 1.4 of the two
  errors together. The classical walk at no push is 0.9520 - 0.0004 = 0.9516, so the spread takes off 2.61 +- 0.13 %
  where the rings carried to all copies take off 2.87 +- 0.15 (eight) and 2.97 +- 0.14 (four).
- The planted fault is caught. Under one side's push the turnings stand at 922, 645 and 652 K in a bath of 240 K,
  the energy reads 19.5 kJ/mol higher and the density 0.9 % higher than the spread walk's.

## Task 2: the referee on the published liquid at 300 K

Rings of P copies, 600 waters in the slab of side 29.5 A, 10 ps of settling and 40 ps, `ring.mjs --law q`.

| walk | copies | seed | g/cm3 | potential, kJ/mol | the nuclei's motion, kJ/mol |
|---|---|---|---|---|---|
| `q_liq300_p1_a` | 1 | 1 | 1.0029 +- 0.0045 | -51.956 +- 0.063 | 7.483 |
| `q_liq300_p4_a` | 4 | 1 | 0.9945 +- 0.0041 | -47.946 +- 0.040 | 9.473 +- 0.016 |
| `q_liq300_p8_a` | 8 | 1 | 0.9964 +- 0.0078 | -47.181 +- 0.024 | 9.556 +- 0.032 |
| `q_liq300_p8_b` | 8 | 2 | 0.9982 +- 0.0083 | -47.426 +- 0.059 | 9.645 +- 0.037 |

- The two rings of eight differ by 0.245 kJ/mol, 3.8 of their own errors together: five blocks of 8 ps do not hold
  the liquid's slow motion. By the two seeds' own scatter the ring of eight reads -47.30 +- 0.12 kJ/mol and
  0.9973 +- 0.0009 g/cm3.
- **The bar of +- 0.08 kJ/mol is missed at two seeds.** Four more seeds of eight copies and two of four are in the
  list (`q_liq300_p8_3` to `_6`, `q_liq300_p4_2`, `_3`); six seeds at this scatter give +- 0.07.
- At this writing the ring of eight stands 0.05 +- 0.12 kJ/mol over the spread walk's -47.35 +- 0.03, and the
  density 0.9973 beside the spread walk's 0.997 +- 0.004. Carried to all copies by one over P squared from four and
  eight, the energy is -47.09 +- 0.17.

## Task 3: law 7 by the spread walk, beside its classical twin

Every walk: 600 waters, seed 1 where no seed is named (the last figure of a liquid's name is its seed), `--tune 3`.
The liquid: `spread_liquid.mjs`, 10 ps of settling and 60 ps. Ice: `spread_l.mjs`, 5 ps and 30 ps, the last four
figures of `s2215` its side, 22.15 A. `sp` is the spread walk and `cl` its classical twin. The temperature in a
name is the bath's. The heats are of travel and of the three turnings, by the half steps' speeds; the spread walk's
four baths hold them at the bath's temperature, and the classical walk's bath is not steered. The count is heard in
the quiet 5.12 ps at the walk's end: on `cl` it is the near end of the road, on `sp` the far end.

| walk | g/cm3 | potential, kJ/mol | push across, MPa | heats, K | the count heard, its energy, kJ/mol |
|---|---|---|---|---|---|
| `l7_ice200_s2215_cl` | 0.9384 +- 0.0005 | -55.055 +- 0.023 | -50 +- 2 | 198.7 199.8 199.7 200.2 | 5.986, 10.224 |
| `l7_ice200_s2215_sp` | 0.9153 +- 0.0009 | -49.320 +- 0.022 | 76 +- 4 | 200.0 199.9 200.1 199.9 | 5.053, 8.809 |
| `l7_ice200_s2230_cl` | 0.9316 +- 0.0005 | -54.897 +- 0.015 | -144 +- 5 | 198.7 199.4 199.5 199.6 | 5.946, 10.162 |
| `l7_ice200_s2230_sp` | 0.9090 +- 0.0010 | -49.323 +- 0.019 | 14 +- 4 | 200.0 199.9 200.1 200.1 | 5.012, 8.746 |
| `l7_ice200_s2245_cl` | 0.9247 +- 0.0005 | -54.872 +- 0.018 | -234 +- 2 | 198.7 199.9 199.5 200.5 | 5.883, 10.067 |
| `l7_ice200_s2245_sp` | 0.9026 +- 0.0010 | -49.281 +- 0.005 | -51 +- 7 | 200.1 199.9 200.0 199.9 | 5.011, 8.740 |
| `l7_ice240_s2215_cl` | 0.9332 +- 0.0006 | -53.482 +- 0.025 | -37 +- 3 | 238.9 240.4 239.5 240.6 | 5.059, 8.976 |
| `l7_ice240_s2215_sp` | 0.9129 +- 0.0011 | -48.357 +- 0.023 | 89 +- 5 | 240.2 239.8 240.1 240.0 | 4.311, 7.779 |
| `l7_ice240_s2230_cl` | 0.9265 +- 0.0006 | -53.401 +- 0.026 | -111 +- 9 | 238.9 240.8 239.5 240.3 | 5.031, 8.931 |
| `l7_ice240_s2230_sp` | 0.9066 +- 0.0011 | -48.316 +- 0.022 | 17 +- 3 | 239.9 239.8 240.2 240.0 | 4.277, 7.725 |
| `l7_ice240_s2245_cl` | 0.9196 +- 0.0005 | -53.437 +- 0.020 | -180 +- 5 | 239.0 240.8 239.7 240.4 | 4.982, 8.855 |
| `l7_ice240_s2245_sp` | 0.9002 +- 0.0012 | -48.277 +- 0.016 | -38 +- 8 | 240.1 239.9 240.1 240.1 | 4.254, 7.686 |
| `l7_liq260_cl_1` | 1.0028 +- 0.0062 | -47.273 +- 0.169 | -89 +- 10 | 259.3 260.5 259.7 261.2 | 3.809, 6.962 |
| `l7_liq260_sp_1` | 1.0234 +- 0.0038 | -42.049 +- 0.041 | -59 +- 4 | 260.0 259.9 259.9 260.0 | 2.972, 5.539 |
| `l7_liq280_cl_1` | 1.0049 +- 0.0090 | -46.135 +- 0.130 | -81 +- 3 | 279.0 280.5 279.9 281.0 | 3.447, 6.387 |
| `l7_liq280_sp_1` | 1.0032 +- 0.0027 | -40.940 +- 0.063 | -67 +- 6 | 280.1 280.0 279.9 280.0 | 2.772, 5.224 |
| `l7_liq300_cl_1` | 0.9967 +- 0.0054 | -44.521 +- 0.032 | -64 +- 5 | 297.8 301.2 299.6 301.2 | 2.946, 5.547 |
| `l7_liq300_cl_2` | 1.0124 +- 0.0012 | -44.346 +- 0.017 | -64 +- 1 | 298.3 300.4 299.3 300.6 | 2.922, 5.504 |
| `l7_liq300_cl_3` | 1.0115 +- 0.0040 | -44.324 +- 0.047 | -79 +- 2 | 300.1 300.6 299.3 300.9 | 2.972, 5.594 |
| `l7_liq300_cl_4` | 1.0052 +- 0.0046 | -44.393 +- 0.011 | -81 +- 8 | 299.0 301.2 298.8 300.9 | 3.009, 5.659 |
| `l7_liq300_sp_1` | 1.0007 +- 0.0019 | -39.758 +- 0.057 | -67 +- 7 | 300.0 300.0 300.0 300.2 | 2.409, 4.603 |
| `l7_liq300_sp_2` | 0.9953 +- 0.0015 | -39.857 +- 0.033 | -76 +- 7 | 300.0 300.1 300.0 300.0 | 2.443, 4.666 |
| `l7_liq300_sp_3` | 1.0006 +- 0.0034 | -39.857 +- 0.042 | -64 +- 2 | 300.0 300.1 299.9 299.8 | 2.432, 4.646 |
| `l7_liq300_sp_4` | 1.0041 +- 0.0047 | -39.864 +- 0.017 | -61 +- 4 | 299.9 300.1 300.0 300.0 | 2.426, 4.635 |
| `l7_liq350_cl_1` | 0.9972 +- 0.0041 | -40.854 +- 0.064 | -52 +- 4 | 347.7 351.2 349.2 351.1 | 2.234, 4.325 |
| `l7_liq350_sp_1` | 0.9698 +- 0.0030 | -36.952 +- 0.067 | -58 +- 4 | 350.0 349.9 350.0 349.8 | 1.937, 3.790 |

**The liquid at a bath of 300 K, four seeds, the error by the seeds' scatter** (`node means.mjs`):

| | g/cm3 | potential, kJ/mol | the count heard | its energy |
|---|---|---|---|---|
| classical | 1.0064 +- 0.0036 | -44.396 +- 0.044 | 2.963 +- 0.019 | 5.576 +- 0.033 |
| the spread walk | 1.0002 +- 0.0018 | -39.834 +- 0.025 | 2.428 +- 0.007 | 4.637 +- 0.013 |

- The spread takes 0.62 +- 0.40 % off the liquid's density and lifts its potential by 4.56 +- 0.05 kJ/mol.
- **The far-end count** is 0.819 of the near end's (2.428 against 2.963 kJ/mol). The mean of the two ends is 0.910
  of the count as read on the classical walk, and 0.864 with the step's 0.95. `COMMON.md` has 0.88 +- 0.02.
- **The liquid by temperature, one seed a bath.** The spread walk reads 1.0234 +- 0.0038, 1.0032 +- 0.0027,
  1.0002 +- 0.0018 (four seeds) and 0.9698 +- 0.0030 g/cm3 at baths of 260, 280, 300 and 350 K; the classical walk
  1.0028, 1.0049, 1.0064 and 0.9972. The four seeds at 300 K scatter by 0.0036 (spread) and 0.0072 (classical), so
  one seed does not part 260 from 280 K, and the density's peak is not read.

**Ice where nothing pushes across the column**, the straight line through three sides (`node table.mjs l7_ice`):

| bath | walk | g/cm3 | potential, kJ/mol | the pushes at 22.15, 22.30, 22.45 A, MPa |
|---|---|---|---|---|
| 240 K | classical | 0.9368 +- 0.0009 | -53.476 +- 0.030 | -37, -111, -181 |
| 240 K | the spread walk | 0.9043 +- 0.0009 | -48.303 +- 0.012 | 90, 17, -38 |
| 200 K | classical | 0.9422 +- 0.0007 | -55.084 +- 0.027 | -50, -144, -235 |
| 200 K | the spread walk | 0.9076 +- 0.0007 | -49.304 +- 0.008 | 76, 15, -51 |

- The spread takes 3.47 +- 0.14 % off law 7's ice at 240 K and 3.67 +- 0.11 % at 200 K, where it takes 2.61 % off
  the published ice at 240 K (task 1).
- The classical ice's no push lies outside its three sides, 37 MPa past the nearest; its line is carried that far.
- From 200 to 240 K the spread walk's ice grows by 0.91 +- 0.31 in 1e-4 a K, the classical one by 1.44 +- 0.30.
- At 200 K the spread walk's heats stand at 199.9 to 200.1 K with baths of 5 and 10 a ps: the stronger baths of the
  cold are not needed there.

## Task 6: the way a few lone waters are read
`cluster.mjs` and `lowest.mjs` read K lone waters by the walk's own pass: the column is laid at side 60 A, the
module's count of molecules is set to K, and the pass sums over the K waters. Eight seeded pairs between 3.07 and
4.72 A read within 0.06 kJ/mol of the pair's own row (`s_two`), at sides 40 and 60 A alike. One water alone reads
0.066 kJ/mol, its own images, and K times that is taken off.

## Task 6: law 7's least energies of two to six lone waters

Committed before any solved or measured number of these clusters is looked up.

**The lone pair's lowest state, repeated.** `dimer3.mjs 10 4000 3000 1 plain`: the pair stands at
1102.5 +- 1.2 cm-1 (13.189 +- 0.014 kJ/mol). The known row is 1103.7 +- 1.2: they differ by 0.7 of the two errors
together. It repeats.

**Three waters in their ring: the energy that takes one water off.** `lowest.mjs` walks the lowest state as
`dimer3.mjs` does, with the walk's own pass for a walker's energy: step 10 a.u., 4,000 steps after 1,200, 3,000
walkers, seed 1. The pair stands at 1103.4 +- 0.8 cm-1 by the pass (`low2_a`), 0.9 from the row's reading above.
Three waters stand at 3784.4 +- 2.5 cm-1 (45.271 +- 0.030 kJ/mol) under three lone waters (`low3_a`). **One water
comes off the ring of three for 2681.0 +- 2.6 cm-1 (32.07 +- 0.03 kJ/mol).** Of the ring's 68.942 kJ/mol at rest
the three waters' own travel and turning take up 23.67, where they take 8.33 of the pair's 21.528. The same walks at
half the step are in the list of this line (`low2_b`, `low3_b`).

**The least forms.** `cluster.mjs`: K waters at seeded places, cooled from 150 K to 0 K over 24 ps, then brought to
rest until no push is over 1e-4 kJ/mol/A. Tries: 20, 40, 150, 300 and 800 for two to six waters. A form is told by
its bonds (a hydrogen within 2.45 A of another water's oxygen), each water's count of them and its rings with no
chord. The energy is under K lone waters, kJ/mol, of rigid waters at rest.

`arms.mjs` splits off the arms' zero-point part. Law 7's rows hold the arms' word of each pair and triple, what a
water's two arms and angle answer to its neighbours by the lowest of the lone water's ten states (`PULLS.md`). The
host asks `kernel_s4r.wasm` for each water's slopes and curves in every pair and triple of a form, forms the kept
answer again from the module's record (it equals the module's own within 2e-13 kJ/mol; a pair's word equals its two
waters' answers within 1e-16), and forms the answer of the same water with its nuclei at rest, to second order in
the pull by the lone water's own yielding. The zero-point part is the kept answer less that one.

| waters, form | bonds | met | law 7, kJ/mol | arms' words: pairs, triples | zero-point part | without it, kJ/mol |
|---|---|---|---|---|---|---|
| 2 | 1 | 20 of 20 | -21.528 | -0.587, 0 | -0.511 | -21.018 |
| 3, ring | 3 | 40 of 40 | -68.942 | -1.759, -1.891 | -1.515 | -67.427 |
| 4, ring | 4 | 148 of 150 | -119.679 | -2.834, -3.992 | -2.565 | -117.114 |
| 5, ring | 5 | 224 of 300 | -155.787 | -3.223, -4.962 | -2.867 | -152.920 |
| 6, prism (two rings of three, three of four) | 9 | 270 of 800 | -201.527 | -4.474, -5.971 | -3.767 | -197.759 |
| 6, cage (five rings of four) | 8 | 111 of 800 | -201.133 | -4.545, -6.728 | -4.108 | -197.024 |
| 6, book (two rings of four) | 7 | 122 of 800 | -197.639 | -4.449, -6.267 | -3.953 | -193.687 |
| 6, ring | 6 | 31 of 800 | -191.554 | -3.563, -5.723 | -3.155 | -188.400 |

- Law 7 orders the six waters prism, cage, book, ring, with and without the arms' zero-point part: 0.39, 3.89 and
  9.97 kJ/mol over the prism with it, 0.74, 4.07 and 9.36 without it.
- The zero-point part is the pairs' almost alone: the triples hold 0.01 to 0.08 kJ/mol of it.
- What these numbers are not: the walk's pass reads a pair within 0.06 kJ/mol of its own row; the heavy answer leaves
  out the arms' unevenness past second order; the rest of each form is law 7's own, with the arms' part in it, and
  the energy without the zero-point part is read at that rest; what a water's arms answer to three and more
  neighbours past their pairs and triples is in neither column (`PULLS.md`, "Not in it").

**Against the best solved energies, looked up after commit a22329e9.** The solved numbers are read in a web search's
summary, not in the paper: Miliordos and Xantheas (2015), CCSD(T) at the basis limit, -4.99, -15.77, -27.39 and
-35.9 +- 0.3 kcal/mol for two to five waters, and -46.2, -45.9, -45.4 and -44.3, each +- 0.3, for the six's prism,
cage, book and ring. They hold no zero-point motion, so law 7 without the arms' zero-point part stands beside them.

| waters, form | solved, kJ/mol | law 7 without the arms' zero-point part | law 7 less solved | a water | a bond |
|---|---|---|---|---|---|
| 2 | -20.88 | -21.018 | -0.14 | -0.07 | -0.14 |
| 3, ring | -65.98 | -67.427 | -1.45 | -0.48 | -0.48 |
| 4, ring | -114.60 | -117.114 | -2.51 | -0.63 | -0.63 |
| 5, ring | -150.2 +- 1.3 | -152.920 | -2.7 +- 1.3 | -0.54 | -0.54 |
| 6, prism | -193.3 +- 1.3 | -197.759 | -4.5 +- 1.3 | -0.74 | -0.50 |
| 6, cage | -192.0 +- 1.3 | -197.024 | -5.0 +- 1.3 | -0.83 | -0.62 |
| 6, book | -189.9 +- 1.3 | -193.687 | -3.7 +- 1.3 | -0.62 | -0.53 |
| 6, ring | -185.4 +- 1.3 | -188.400 | -3.1 +- 1.3 | -0.51 | -0.51 |

- **Law 7 has the pair and starts to miss at three waters.** The pair stands 0.14 kJ/mol under the solved one, 0.7 %.
  From three waters on law 7 binds 0.5 to 0.6 kJ/mol a bond deeper than the solved clusters, 2.0 to 2.7 % of the
  whole, and the miss a bond does not grow from three waters to six: -0.48, -0.63, -0.54, and -0.50 to -0.62 in the
  six's four forms.
- So the miss enters with the third water and is one of the crowd: the pair's own row does not hold it. Its sign is
  deeper, where the liquid's free energy and ice ask law 7 for more binding (`COMMON.md`, 5), so the lone
  clusters do not show the electrons' missing pieces that the liquid shows; they show law 7's third at the short
  bonds of a lone ring (2.7 to 2.8 A between oxygens), places that the liquid's and the ice's rows hold few of.
- **Three waters, measured.** Read in a web search's summary of the paper of Ch'ng, Samanta, Wang, Bowman and
  Reisler: one water comes off the ring of three for 2650 +- 150 cm-1 by experiment, and an earlier calculation
  gives 2726 +- 30. Law 7 with its waters' travel and turning kept gives 2681.0 +- 2.6 cm-1 (its walk's own error,
  at a step of 10 a.u.): 31 over the measured number, a fifth of its error, and 45 under the calculated one. The
  pair's measured 1105 +- 10 stands beside law 7's 1103.4 +- 0.8. The measured depths do not part law 7 from the
  truth at three waters: 0.5 kJ/mol a bond is 125 cm-1 on the ring, under the experiment's 150.
- The order of the six's forms is the solved one, prism, cage, book, ring. Law 7 parts the prism and the ring by
  9.4 kJ/mol where the solved ones are parted by 7.9 +- 1.8.

## Not done at this writing
Tasks 2 to 5 and the rest of task 6: their walks are in the list or wait for it.
