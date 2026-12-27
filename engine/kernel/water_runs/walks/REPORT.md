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

## Not done at this writing
Tasks 2 to 5 and the rest of task 6: their walks are in the list or wait for it.
