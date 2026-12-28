# Line spread B (machine 13): the kernel's spread walk on law 7, the brief's part 6

**Where it stands.** B2 and B3 stand: law 7's liquid in a bath of 300 K reads 0.9982 ± 0.0007 g/cm3 under the
spread walk and 1.0091 ± 0.0009 g/cm3 under the classical walk, four slabs of 50 ps each. B1 stands. B4
stands: the ice of law 7 at 240 K rests at 0.9024 ± 0.0003 g/cm3 under the spread walk and 0.9349 ± 0.0003
g/cm3 under the classical walk. B5 stands: the own widths over the count's are 0.998 to
1.013. **B2's and B4's spread densities are read under factor baths** and carry the baths' bias that the
leading line found on the published ice (0.9252 g/cm3 at 5 fs, 0.9281 at 2.5 fs, 0.9310 by a line to a step of
zero, on trial). B10 stands: on law 7's ice at a held side the 2.5 fs walk is denser by 0.0021 ± 0.0006 g/cm3 at 22.1 A
and 0.0012 ± 0.0005 at 22.3 A, so the bias at 5 fs is 0.0042 and 0.0024 g/cm3 there; the density where nothing
pushes differs by 0.0002 ± 0.0004 g/cm3, no bias; one slab of the liquid shows none within 0.0038 g/cm3.
The slabs again at 120 ps follow (`b_queue3.txt`). B7 and B9 wait for the third edition (`b_queue_b7.txt`).

Two editions of `kernel_s5g.wasm` walk here. The first is sha256
`5b2bbf2f6832b701cc588287ef78094376f7da54e5f7e879253d82b3d282eb5d`: B1, B2 (`s300_1` to `_4`) and B3 (`c300_1`
to `_4`). The second is `78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`, taken from the
leading line at commit 556707e7 (`notes/SPREADK2.md`): every later walk. From there on `b/logs/NAME.sha256` holds
the module's sha256 as the walk began. No file of the tier is changed by this line. Real water is not set beside
these numbers.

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
Read under factor baths at a step of 5 fs: the density carries the baths' bias, which B10 sizes.

The brief's bar: the density's error at most 0.003 g/cm3. Foretold on trial: 0.996 ± 0.003 g/cm3.

**The reading: 0.9982 ± 0.0007 g/cm3, the potential -39.756 ± 0.063 kJ/mol a molecule, four walks of 50 ps.** The
error is 0.0007 g/cm3: met. The reading stands 0.0022 g/cm3 over the foretold number, inside its 0.003.

| walk | hot, ps | density, g/cm3 | potential, kJ/mol | heats: travel, x, y, z, K | V_s - V | springs |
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
  B3's twins fall alike, so the fall is the slab's. The four slabs and their twins walk again to 120 ps on the
  second edition (`s300L`, `c300L`, the same seeds and hot starts), and the last 50 ps are told beside the first.
- The cost, four walks at once on this machine (not the brief's T6): 17.2 s of processor a ps on s300_1.

## B3, the classical twins of B2: stand
The same slabs, hot starts and baths under `--mode classical`, on the first edition.

**The reading: 1.0091 ± 0.0009 g/cm3, the potential -44.335 ± 0.056 kJ/mol a molecule, four walks of 50 ps.** The
brief names 1.007 ± 0.001 g/cm3 by S5s's bath, with no bar: the reading stands 0.0021 g/cm3 over it. The spread
walk's density stands 1.08% under the classical walk's, 0.0109 ± 0.0011 g/cm3.

| walk | hot, ps | density, g/cm3 | potential, kJ/mol | heats: travel, x, y, z, K | slope, kJ/mol a ps |
|---|---|---|---|---|---|
| c300_1 | 10 | 1.0113 ± 0.0041 | -44.265 ± 0.078 | 300.00 300.08 299.93 300.00 | -0.0091 |
| c300_2 | 11 | 1.0090 ± 0.0029 | -44.480 ± 0.091 | 299.99 300.07 300.13 299.86 | -0.0115 |
| c300_3 | 12 | 1.0070 ± 0.0033 | -44.364 ± 0.073 | 300.01 300.05 300.00 299.95 | -0.0059 |
| c300_4 | 13 | 1.0091 ± 0.0032 | -44.230 ± 0.126 | 300.01 299.97 299.88 300.09 | -0.0151 |
| the four | | 1.0091 ± 0.0009 | -44.335 ± 0.056 | 300.00 300.04 299.98 299.98 | |

- T5 (B8): each of the sixteen mean heats stands within 0.14 K of 300 K. Met.
- The classical slabs' potential falls as the spread slabs' does: the fall is the slab's own, not the spread's.
- **These twins' `V_s - V` does not stand.** On the first edition a classical twin under `--widths own` keeps the
  free widths (0.0274 angstrom; 0.1462, 0.0868, 0.1078 rad), and its gap, 2.9162 ± 0.0061 kJ/mol, is read at
  them. So the line that `walk5g.mjs read` prints for `s300` beside `c300` (2.717 ± 0.004 kJ/mol) is not B6's
  number. B6's liquid is read from `s300L` beside `c300L` on the second edition.
- The cost, four walks at once: 10.4 s of processor a ps on c300_1; the spread walk's 17.2 s is 1.66 of it.

## B4, law 7's ice at 240 K: the bar is met
The spread walks are read under factor baths at a step of 5 fs: their densities carry the baths' bias, which B10
sizes.

The brief's bar: the error of the density where nothing pushes at most 0.003 g/cm3; a third side where it is
over. Foretold on trial: 0.902 ± 0.003 g/cm3 at 235 K; the classical ice 0.927 ± 0.001 g/cm3. One walk a side and
a mode, 50 ps read, on the second edition. A walk's error is of its five blocks of 10 ps. The side where nothing
pushes is by the line through the two sides (`walk5g.mjs read`).

**The reading, the spread walk: nothing pushes at a side of 22.316 ± 0.004 angstrom, 0.9024 ± 0.0003 g/cm3,
-48.342 ± 0.019 kJ/mol a molecule.** The error is 0.0003 g/cm3: met, and no third side is walked. The reading
stands 0.0004 g/cm3 over the foretold 0.902, inside its 0.003. The side at rest stands 0.016 angstrom past the
widest side walked, where the push is 8 ± 3 MPa.

**The classical walk: 22.100 ± 0.006 angstrom, 0.9349 ± 0.0003 g/cm3, -53.700 ± 0.028 kJ/mol a molecule.** The
brief names 0.927 ± 0.001 g/cm3 by S5s's bath, with no bar: the reading stands 0.0079 g/cm3 over it. This is
news for the lead: the four baths' classical ice is 0.85% denser than the number the brief carries. The spread
walk's ice at rest stands 3.48% under the classical walk's, 0.0325 ± 0.0004 g/cm3.

| walk | side, A | density, g/cm3 | potential, kJ/mol | push, MPa | heats: travel, x, y, z, K | V_s - V, kJ/mol |
|---|---|---|---|---|---|---|
| s240w221_1| 22.1 | 0.9110 ± 0.0005 | -48.556 ± 0.033 | 110 ± 2 | 240.00 240.02 240.00 240.02 | 3.8359 ± 0.0060 |
| s240w223_1 | 22.3 | 0.9030 ± 0.0004 | -48.358 ± 0.019 | 8 ± 3 | 239.99 240.04 239.97 240.02 | 3.7790 ± 0.0050 |
| c240w221_1 | 22.1 | 0.9349 ± 0.0001 | -53.700 ± 0.040 | 0 ± 3 | 240.01 240.00 239.95 240.05 | 4.1128 ± 0.0046 |
|c240w223_1| 22.3 | 0.9255 ± 0.0003 | -53.427 ± 0.035 | -123 ± 6 | 240.01 240.00 239.94 240.05 | 4.0467 ± 0.0072 |

- The mean own widths, travel in angstrom and the turnings about x, y, z in rad. The spread walk: 0.0302, 0.1450,
  0.0887, 0.1065 at 22.1 A and 0.0302, 0.1452, 0.0888, 0.1066 at 22.3 A. The classical walk: 0.0302, 0.1438,
  0.0882, 0.1056 at 22.1 A and 0.0302, 0.1440, 0.0884, 0.1058 at 22.3 A.
- T5 (B8): each of the sixteen mean heats stands within 0.06 K of 240 K. Met.
- The potential's slope over the 50 ps read is -0.0038 and -0.0016 kJ/mol a ps on the spread walks and -0.0052
  and -0.0045 on the classical ones: the ice's potential falls by 0.1 to 0.3 kJ/mol over the 50 ps.

## B6, the free energy that the spread adds, by the mean of the two ends
As `walk5g.mjs read` gives it: half the sum of the two walks' `V_s - V`, and the springs' own counts on the
spread walk. Its error is the root of the squares of the three parts' errors, each by blocks of 10 ps.

| pair | V_s - V classical | V_s - V spread | springs' own counts | the spread adds, kJ/mol a molecule |
|---|---|---|---|---|
| ice, 240 K, side 22.1 A | 4.113 ± 0.005 | 3.836 ± 0.006 | 0.390 ± 0.001 | 4.364 ± 0.004 |
| ice, 240 K, side 22.3 A | 4.047 ± 0.007 | 3.779 ± 0.005 | 0.380 ± 0.001 | 4.293 ± 0.004 |

- By the line through the two sides, at the spread walk's side at rest (22.316 A) the spread adds 4.287 kJ/mol.
- The liquid at 300 K waits for `s300L` beside `c300L` on the second edition.

## B5, the molecules' own widths over the count's on the same walk: the bar is met
The brief's bar: the own widths' mean a kind over the count's within 0.2 of 1. The host is `b_count.mjs`: B4's
ice walked again for 40 ps past a warming of 2 ps, the count (S5n's, in the module) hearing every step in parts of
5 ps, 1,000 takes. The count names the molecules of the middle three fifths of the slab's height, 362 or so, and
the own widths are those molecules' means. The count's width is the root of `u_read(4, k)` at 240 K. Six parts
past 10 ps are read; an error is the spread of the six parts' ratios over the root of six. Lines: `b/count/`.

| walk | mode | side, A | travel | about x | about y | about z |
|---|---|---|---|---|---|---|
| k240w221c_1 | classical | 22.1 | 0.9995 ± 0.0001 | 1.0113 ± 0.0002 | 1.0067 ± 0.0002 | 1.0125 ± 0.0002 |
| k240w223c_1 | classical | 22.3 | 0.9996 ± 0.0001 | 1.0106 ± 0.0001 | 1.0062 ± 0.0001 | 1.0121 ± 0.0001 |
| k240w221s_1 | spread | 22.1 | 0.9999 ± 0.0001 | 1.0016 ± 0.0001 | 0.9983 ± 0.0001 | 1.0009 ± 0.0001 |
| k240w223s_1 | spread | 22.3 | 0.9999 ± 0.0000 | 1.0013 ± 0.0001 | 0.9983 ± 0.0001 | 1.0008 ± 0.0002 |

**Every ratio stands within 0.013 of 1: met, fifteen times inside the bar's 0.2.**
- On the classical walk, which the count is made for, the own widths of the turnings stand 0.6 to 1.3% over the
  count's and travel's 0.05% under. On the spread walk the two agree within 0.2%.
- The count's widths on the classical walk at 22.1 A: 0.0302 angstrom; 0.1412, 0.0871, 0.1034 rad. On the spread
  walk: 0.0302 angstrom; 0.1438, 0.0883, 0.1055 rad.
- Over all 600 molecules, the slab's two faces with them, the own widths' means stand 0.05 to 2.2% over the
  count's of the middle.
- The root of the named molecules' mean square of the own widths gives the same ratios within 0.0001.

## B10, the size of the baths' bias on law 7: stands
The lead's task and bar, written before the walks: slab 1 of the liquid (the seed and hot start of `s300_1`) and
the ice at 240 K at its two sides, the spread walk at a step of 2.5 fs, 60 ps, each beside its twin of 5 fs:
density, potential, `V_s - V`, the four heats. A difference over two joint errors is the bias, and its size at
5 fs is twice the difference. Lines: `b/half/`, on the second edition. 50 ps are read of each; an error is of
five blocks of 10 ps, and a joint error is the root of the two errors' squares. `s300_1` is of the first
edition, whose spread walk is the second's by the digits printed.

| reading | 5 fs | 2.5 fs | 2.5 fs less 5 fs | in joint errors | the bias at 5 fs |
|---|---|---|---|---|---|
| ice 22.1 A, density, g/cm3 | 0.9110 ± 0.0005 | 0.9131 ± 0.0003 | +0.0021 ± 0.0006 | 3.6 | -0.0042 |
| ice 22.1 A, potential, kJ/mol | -48.556 ± 0.033 | -48.433 ± 0.032 | +0.123 ± 0.046 | 2.7 | -0.25 |
| ice 22.1 A, V_s - V, kJ/mol | 3.8359 ± 0.0060 | 3.8138 ± 0.0040 | -0.0221 ± 0.0072 | 3.1 | +0.044 |
| ice 22.1 A, push, MPa | 110 ± 2 | 104 ± 4 | -6 ± 4 | 1.3 | none |
| ice 22.3 A, density, g/cm3 | 0.9030 ± 0.0004 | 0.9042 ± 0.0002 | +0.0012 ± 0.0005 | 2.7 | -0.0024 |
| ice 22.3 A, potential, kJ/mol | -48.358 ± 0.019 | -48.398 ± 0.040 | -0.040 ± 0.044 | 0.9 | none |
| ice 22.3 A, V_s - V, kJ/mol | 3.7790 ± 0.0050 | 3.7885 ± 0.0059 | +0.0095 ± 0.0077 | 1.2 | none |
| ice 22.3 A, push, MPa | 8 ± 3 | 15 ± 2 | +7 ± 4 | 1.9 | none |
| ice at rest, side, A | 22.316 ± 0.004 | 22.334 ± 0.005 | +0.018 ± 0.006 | 2.8 | -0.036 |
| ice at rest, density, g/cm3 | 0.9024 ± 0.0003 | 0.9026 ± 0.0003 | +0.0002 ± 0.0004 | 0.5 | none |
| ice at rest, potential, kJ/mol | -48.342 ± 0.019 | -48.392 ± 0.026 | -0.050 ± 0.032 | 1.6 | none |
| liquid slab 1, density, g/cm3 | 0.9967 ± 0.0028 | 0.9954 ± 0.0026 | -0.0013 ± 0.0038 | 0.3 | none |
| liquid slab 1, potential, kJ/mol | -39.579 ± 0.057 | -39.622 ± 0.074 | -0.043 ± 0.093 | 0.5 | none |
| liquid slab 1, V_s - V, kJ/mol | 2.2667 ± 0.0044 | 2.2757 ± 0.0067 | +0.0090 ± 0.0080 | 1.1 | none |

"The bias at 5 fs" is the 5 fs reading less a step of zero's by the lead's rule, twice the difference, where the
difference is over two joint errors.

- **The ice at a held side is too light at 5 fs:** by 0.0042 g/cm3 at 22.1 A and 0.0024 g/cm3 at 22.3 A. The
  density is by the rise of the cells, so the slab stands taller at 5 fs than at 2.5 fs at the same side.
- **The density where nothing pushes shows no bias:** 0.9024 and 0.9026 g/cm3, 0.5 joint errors apart. The side at
  rest stands 0.018 A further out at 2.5 fs.
- At 22.1 A the potential and `V_s - V` move by 2.7 and 3.1 joint errors; at 22.3 A neither moves by two.
- **The liquid's one slab shows no bias** within its joint error of 0.0038 g/cm3. A bias of the ice's size at a
  held side, 0.002 to 0.004 g/cm3, is not told apart from none by one slab.
- The four heats at 2.5 fs: the liquid 299.98, 300.07, 300.11, 299.90 K; the ice 239.97, 240.05, 240.01, 240.00 K
  at 22.1 A and 240.00, 239.89, 239.90, 240.11 K at 22.3 A. Each within 0.11 K of its bath.
- The mean own widths are the 5 fs walks' within 0.0001.

## B7, B9
They wait for the third edition of the module (noise in the baths, `g_noise`), as the lead rules. On it B2 and
B4 are walked again with `--bath`, then B9, then B5 to B7.

## Files
- `b_queue1.txt`, `b_queue2.txt`, `b_queue.sh`, `b_walk.sh`: the walks and their order; a walk's record is committed
  as it ends.
- `b_table.mjs`: a row a walk, by `walk5g.mjs`'s own reading of the lines.
- `b_count.mjs`: B5's host, each molecule's own widths beside the count's widths on one walk.
- `b/`: the walks' lines; `b/logs/`: what a walk wrote besides them, empty where nothing failed.
