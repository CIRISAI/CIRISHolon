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
- The order of the six's forms is the solved one, prism, cage, book, ring. Law 7 parts the prism and the ring by
  9.4 kJ/mol where the solved ones are parted by 7.9 +- 1.8.

## Not done at this writing
Tasks 2 to 5 and the rest of task 6: their walks are in the list or wait for it.
