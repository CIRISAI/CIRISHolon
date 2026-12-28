# Spread A (machine 12): the kernel's spread walk on the published water, the control

**A3 and A4 stand** (27 December 2026), under factor baths. A1 to A9 stand: every walk has ended and is read below.

- **A6 on edition 3b (baths with noise):** the liquid at 300 K, coins, four slabs, reads 0.9902 ± 0.0023 g/cm3
  and -47.272 ± 0.056 kJ/mol: both miss their bars, by 0.0028 g/cm3 under and 0.018 kJ/mol over the edges. Three
  values, two slabs: 0.9950 ± 0.0039 met, -47.263 ± 0.050 missed by 0.027. The two kinds agree in the liquid.
- **A11, the seeds' scatter, edition 3b (baths with noise):** over four seeds the control ice reads
  0.9307 ± 0.0004 g/cm3, -55.049 ± 0.022 kJ/mol and +67 ± 4 MPa at 22.0 A; 0.9208 ± 0.0004, -54.816 ± 0.039 and
  -68 ± 6 MPa at 22.3 A; 0.9258 ± 0.0004 g/cm3 where nothing pushes. The seeds scatter by 0.0008 g/cm3, 0.043 and
  0.079 kJ/mol, 8 and 13 MPa: 2 to 5 of one walk's blocks' errors in the energy, 2 to 3 in the push at 22.3 A.
- **A9, the step:** the coins' density where nothing pushes reads 0.9195, 0.9230 ± 0.0003 and 0.9217 ± 0.0004
  g/cm3 at 5, 2.5 and 1.25 fs. The line to a step of zero reads 0.9241 ± 0.0004 g/cm3, inside T4's bar, with a
  chi squared of 25.0: the push at 22.3 A scatters (-33, -69, -32 MPa). At a given side the lines read
  0.9299 ± 0.0001 g/cm3 at 22.0 A and 0.9203 ± 0.0004 at 22.3 A, the trial's within 0.0007.
- **A6's free energy is read again** on the second edition: the spread adds 3.006 ± 0.004 kJ/mol to the liquid.

- **A3, T4, coins: the energy is met and the density is missed.** At 22.0 A the walk reads
  -55.037 +- 0.004 kJ/mol against the bar -55.03 +- 0.05. Where nothing pushes it reads 0.9195 +- 0.0002 g/cm3 at
  a side of 22.203 +- 0.005 A against the bar 0.925 +- 0.002: 0.0055 g/cm3 under it.
- **A3, three values: both are missed.** -55.134 +- 0.009 kJ/mol at 22.0 A, and 0.9173 +- 0.0002 g/cm3 where
  nothing pushes.
- **A3, classical:** 0.9532 +- 0.0002 g/cm3 where nothing pushes, at 21.928 +- 0.005 A. The trial has
  0.9522 +- 0.0005.
- **A4 is news: coins and three values differ.** The density where nothing pushes by 7.8 joint errors
  (0.0022 +- 0.0003 g/cm3), the energy at 22.0 A by 9.9 joint errors (0.096 +- 0.010 kJ/mol). Coins stand nearer
  on both: 3.54 +- 0.03% under the classical walk against the rings' 2.87 +- 0.15% (three values 3.77 +- 0.03%),
  and 0.003 kJ/mol from the trial's energy (three values 0.100).
- **Where the kernel's walk leaves the trial's**, coins: the density at a given side and the push at 22.3 A. At
  22.0 A 0.9252 +- 0.0002 g/cm3 against the trial's 0.93011 +- 0.00068, and at 22.3 A 0.9167 +- 0.0001 against
  0.91958 +- 0.00038. The push at 22.3 A is -33 +- 4 MPa against the trial's -72.3 +- 2.7. The energies at both
  sides and the push at 22.0 A (+69 +- 5 against +64.8 +- 8.0 MPa) agree with the trial.
- **A6, the liquid at 300 K, coins, own widths, four slabs:** 0.9960 +- 0.0034 g/cm3 meets the bar
  0.997 +- 0.004. -47.262 +- 0.064 kJ/mol misses the bar -47.35 +- 0.06 by 0.028 over, inside its own error.
  Three values, two slabs: 0.9952 +- 0.0029 g/cm3 and -47.309 +- 0.063 kJ/mol, both met.
- **A5, own widths in the ice:** the four means stand within 0.009 of the trial's as ratios, met. The density
  where nothing pushes is 0.9199 +- 0.0004 g/cm3: it misses T4's bar as the given widths do.
- **A7:** the four heats stand within 0.26 K of the bath on all 31 long walks. No walk is walked again.
- **A8:** with four walks at once the spread walk costs 1.89 of the classical walk on the ice and 1.71 on the
  liquid.

The module is `kernel_s5g.wasm`, sha256 `5b2bbf2f6832b701cc588287ef78094376f7da54e5f7e879253d82b3d282eb5d`, on
every walk of this report. The map is `map5g.json`, sha256
`3c613bb409d61db52c2cdc0daf26f33c29be9677df2c781320648a2f0167316c`. No file of the tier is changed. The queues are
`queue_a.sh` and `queue_a2.sh` under `water_runs/spread/`. Every walk is of 600 molecules at a step of 5 fs
unless its row says otherwise.

## The module's two editions
- The first edition is `kernel_s5g.wasm` sha256 `5b2bbf2f6832b701cc588287ef78094376f7da54e5f7e879253d82b3d282eb5d`.
  It walks A1 to A8: the folders `setup`, `check`, `coins`, `three`, `own`, `liquid`, `liquid3` and the three kept
  beside them.
- The second edition is sha256 `78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496`, 1,817,465
  bytes, with six more files of the tier, taken from `claude/water-runs-s5g` at commit `2c94801cb3`
  (`notes/SPREADK2.md` there). It walks `step25`, `step125`, `step25_three` and `liquid_ed2` (`queue_a3.sh`).
- On the first edition a classical twin under `--widths own` keeps the free widths, and its `V_s - V` is read at
  them. A6's classical slabs' `V_s - V`, and the free energy read from it, do not stand on the first edition.
  Their densities, energies and heats stand. Every spread walk of the first edition stands.
- The referee on the second edition: the build ends clean; `pin5g` writes 65,081 bytes, 288 records of 6
  scripts, sha256 `385431cfc44b74050c188195a362ca4d929a724651b6bbc60577639f8714538f`, kept as
  `a/setup2/pins5g_machine12_ed2.json`; `kernel5g_ref` passes 6 of 6 with the first edition's readings in (b),
  (c), (d), (e) and (f). In (b) the count stands at the same -3.00 errors.
- **Every reading of A3 to A6 is under factor baths**: the four baths rescale and draw no noise. The leading
  session traces A3's miss of the density to them, on trial.

## A1. The referee and the host
- The build `cargo build --release -p holon-kernel-ref --example pin5g --test kernel5g_ref` ends clean, with
  warnings of unused names in earlier files and none in `spread5g.rs`.
- `pin5g` writes `pins5g.json`: 63,433 bytes, 277 records of 6 scripts, sha256
  `4a9f245d573e6c5710edcf15d2becb160a39afc96e519d76d0cd642f7a3c9564`. Its `refuse` meets the codes
  0, 1, 2, 3, 4, 5, 6 and 8. The tier's `pins5g.json` is the building line's to commit. This machine's copy is kept
  as `a/setup/pins5g_machine12.json`, for a comparison by bytes.
- The test `kernel5g_ref` passes 6 of 6: (a) the pins are the referee's by bits; (b) 6,180 words by whole numbers,
  and of 360,000 draws the four counts stand -3.00, -1.53, -0.13 and +1.32 errors off; (c) the two series within
  1.7e-16 of the host's to 1 rad; (d) a spring's width within 5.9e-13 of its closed form, the quantum from 0.001
  to 40 kT; (e) 68 steps and 9 calls by bits, 16 looks at the gap each 0.0; (f) 120 molecules at three sides,
  shapes within 4.1e-15 A.
- For the building line: in (b) one count stands at -3.00 errors, on the edge of T0's bar of 3 errors.
- The host runs. `a/setup/s120_1`: 120 waters of the published water, 300 K, 2 ps past 1 ps hot, own widths,
  coins, 4 s of processor. Its last line: widths 0.0272 A and 0.1391, 0.0837, 0.1035 rad.
- For the building line: `walk5g.mjs read` tells NaN for a walk that holds no whole block of 10 ps past `--from`.

## A2. Two checks of the reading
- (i) Widths of zero: the published ice at 240 K, side 22.0 A, 2 ps, seed 1001. The bar: the spread walk's lines
  are the classical walk's. The reading: the 4 lines of `a/check/sz240w220_1` and `a/check/cz240w220_1` are equal
  in every digit printed but the processor's seconds. Met.
- (ii) The planted fault: the same ice, 20 ps past 10 ps hot, each width's square doubled. The bar: the energy
  stands outside -55.03 +- 0.05 kJ/mol. The reading, `a/check/sd240w220_1`: -50.447 +- 0.090 kJ/mol over 20 ps,
  the error from two blocks of 10 ps. It stands 4.58 kJ/mol over the bar's middle. Caught.
- The doubled walk's density is 0.9000 +- 0.0008 g/cm3 and its push +169 MPa at 22.0 A. T4's bar on the energy
  can fail.

## A3. T4 on the published ice, 240 K
The readings are under factor baths: the four baths rescale and draw no noise.
Twelve walks, each 60 ps past 10 ps hot, seed 1001, the trial's four widths' squares 0.000908 A^2 and 0.02083,
0.00776, 0.01161 rad^2 (widths 0.0301 A and 0.1443, 0.0881, 0.1077 rad). Each row reads the last 50 ps
(`read --from 10`). An error is the spread of five blocks of 10 ps of the one walk. The density is by the rise
of the cells. The energy is the potential a molecule, under the spread walk the two sides' mean. `V_s - V` is
the gap's mean, read every 20 steps. The folder is `a/coins` for coins and the classical walk, `a/three` for
three values.

| walk | side, A | density, g/cm3 | energy, kJ/mol | four heats, K | V_s - V, kJ/mol | push, MPa |
|---|---|---|---|---|---|---|
| coins/cq240w219_1 | 21.9 | 0.9541±0.0003 | -59.925±0.026 | 240.00 240.06 239.89 240.07 | 4.199±0.006 | 8±7 |
| coins/cq240w220_1 | 22.0 | 0.9513±0.0004 | -59.932±0.011 | 239.99 240.04 239.97 240.01 | 4.186±0.001 | -28±2 |
| coins/cq240w221_1 | 22.1 | 0.9477±0.0004 | -59.854±0.022 | 239.98 240.06 240.08 239.90 | 4.159±0.004 | -84±4 |
| coins/cq240w223_1 | 22.3 | 0.9422±0.0003 | -59.651±0.047 | 239.98 239.92 240.02 240.03 | 4.112±0.003 | -186±6 |
| coins/sq240w219_1 | 21.9 | 0.9291±0.0003 | -55.006±0.011 | 239.98 240.09 239.92 240.05 | 3.930±0.002 | 114±3 |
| coins/sq240w220_1 | 22.0 | 0.9252±0.0002 | -55.037±0.004 | 239.99 239.99 239.99 240.00 | 3.915±0.003 | 69±5 |
| coins/sq240w221_1 | 22.1 | 0.9226±0.0002 | -54.997±0.016 | 239.99 239.97 239.89 240.08 | 3.908±0.004 | 36±4 |
| coins/sq240w223_1 | 22.3 | 0.9167±0.0001 | -54.793±0.019 | 239.99 240.07 240.01 239.92 | 3.865±0.003 | -33±4 |
| three/sq240w219_1 | 21.9 | 0.9269±0.0002 | -55.106±0.013 | 240.02 239.94 240.06 240.03 | 3.899±0.007 | 111±3 |
| three/sq240w220_1 | 22.0 | 0.9232±0.0003 | -55.134±0.009 | 240.01 240.03 239.97 240.04 | 3.895±0.007 | 85±3 |
| three/sq240w221_1 | 22.1 | 0.9201±0.0002 | -55.100±0.021 | 239.99 240.03 240.04 239.98 | 3.878±0.007 | 35±6 |
| three/sq240w223_1 | 22.3 | 0.9147±0.0002 | -55.014±0.033 | 240.00 240.08 239.96 239.94 | 3.844±0.009 | -35±5 |

Where nothing pushes, by `read`'s line through the four sides:

| walk | side, A | density, g/cm3 | energy there, kJ/mol | under the classical walk's density |
|---|---|---|---|---|
| classical | 21.928 ± 0.005 | 0.9532 ± 0.0002 | -59.948 ± 0.015 | |
| coins | 22.203 ± 0.005 | 0.9195 ± 0.0002 | -54.884 ± 0.008 | 3.54 ± 0.03% |
| three values | 22.206 ± 0.006 | 0.9173 ± 0.0002 | -55.054 ± 0.011 | 3.77 ± 0.03% |

| T4's bar | coins | three values |
|---|---|---|
| 0.925±0.002 g/cm3 at rest | 0.9195±0.0002: missed, 0.0055 under | 0.9173±0.0002: missed, 0.0077 under |
| -55.03 ± 0.05 kJ/mol at 22.0 A | -55.037 ± 0.004: met | -55.134 ± 0.009: missed, 0.104 under |

- The coins' pushes at the four sides are +114, +69, +36 and -33 MPa: the slope is -450 MPa/A from 21.9 to
  22.0 A and -340 MPa/A from 22.0 to 22.3 A. The trial's two sides give -457 MPa/A.
- Beside the trial, coins: the density at 22.0 A stands 0.0049 g/cm3 under the trial's and at 22.3 A 0.0029
  under it; the push at 22.3 A stands 39 MPa over the trial's. The energies stand 0.003 and 0.027 kJ/mol from the
  trial's, inside its errors. The widths and the energy are the trial's, so the difference is in the cells'
  rise at a given side, and in the push at 22.3 A. This is for the building line: which of the two hosts reads
  the rise and the push at 22.3 A rightly is not told by these walks.
- The free energy that the spread adds, coins beside the classical walk of the same side, by `read`: 4.518 ±
  0.003, 4.504 ± 0.002, 4.487 ± 0.003 and 4.441 ± 0.002 kJ/mol a molecule at 21.9, 22.0, 22.1 and 22.3 A. The
  springs' own counts are 0.453 kJ/mol of each.

## A4. Coins against three values
The bar, written before the run: the two kinds agree within two joint errors; over three is news. The readings
are under factor baths.

| reading | coins | three values | coins less three | joint errors |
|---|---|---|---|---|
| density where nothing pushes, g/cm3 | 0.9195 ± 0.0002 | 0.9173 ± 0.0002 | 0.0022 ± 0.0003 | 7.8 |
| energy at 22.0 A, kJ/mol | -55.037 ± 0.004 | -55.134 ± 0.009 | 0.096 ± 0.010 | 9.9 |

Both differences stand over three joint errors: news. Coins stand nearer the rings and the trial on both
readings. The rings of eight copies take 2.87 ± 0.15% off the classical density; coins take 3.54 ± 0.03% and
three values 3.77 ± 0.03%. The trial's energy at 22.0 A is -55.034 ± 0.029 kJ/mol; coins stand 0.003 from it
and three values 0.100. The errors are of blocks of 10 ps of one walk a side, one seed.

## A5. Each molecule's own widths, the ice at 240 K
Two walks, `a/own/sq240w220_1` and `a/own/sq240w223_1`: coins, `--widths own` over 200 steps, 60 ps past 10 ps
hot, seed 1001, read as A3's.

| walk | side, A | density, g/cm3 | energy, kJ/mol | four heats, K | V_s - V, kJ/mol | push, MPa |
|---|---|---|---|---|---|---|
| own/sq240w220_1 | 22.0 | 0.9258±0.0003 | -55.007±0.024 | 240.01 240.11 239.90 239.97 | 3.953±0.004 | 75±8 |
| own/sq240w223_1 | 22.3 | 0.9160±0.0003 | -54.891±0.009 | 239.99 240.00 240.03 239.99 | 3.918±0.003 | -49±4 |

| kind | the trial's width | own, mean at 22.0 A | own, mean at 22.3 A | ratio |
|---|---|---|---|---|
| travel, A | 0.0301 | 0.0302 | 0.0302 | 1.003 |
| turning about x, rad | 0.1443 | 0.1454 | 0.1455 | 1.008 |
| turning about y, rad | 0.0881 | 0.0885 | 0.0886 | 1.005 |
| turning about z, rad | 0.1077 | 0.1086 | 0.1087 | 1.009 |

- The bar on the widths: each kind's mean within 0.2 of the trial's, as a ratio. The four ratios stand within
  0.009 of 1. Met.
- Where nothing pushes, by the line through the two sides: 22.181 ± 0.011 A, 0.9199 ± 0.0004 g/cm3,
  -54.937 ± 0.014 kJ/mol; 3.50 ± 0.05% under the classical walk's density. T4's bar 0.925 ± 0.002 g/cm3 is
  missed, 0.0051 under: the own widths read the density that the trial's four widths read (0.9195 ± 0.0002).
- At 22.3 A the own widths' energy stands 0.098 kJ/mol under the given widths' (-54.891 ± 0.009 against
  -54.793 ± 0.019), 4.7 joint errors. At 22.0 A the two agree (-55.007 ± 0.024 against -55.037 ± 0.004).

## A6. The published liquid at 300 K
Slabs of 600 molecules, side 29.5 A, 40 ps past the hot start, `--widths own` over 200 steps. Each walk reads
its last 30 ps. The density is that of the middle half of the slab's height. A group of four walks has the
spread of its walks' means as its error, and a group of fewer the spread of blocks of 10 ps.

A fault of this line's first queue, mended: walks of one hot start differ by the draws' seed alone, so the four
classical walks of the first queue are one walk (their lines are equal but for `V_s - V`). Slabs 2, 3 and 4 are
walked again from hot starts of 11, 12 and 13 ps (`queue_a2.sh`), spread and classical. The first queue's walks
are kept: `a/liquid_twin` (the classical walk three times), `a/liquid_seed` and `a/liquid3_seed` (spread walks
of slab 1's start with other seeds). For the building line: `walk5g.mjs`'s first lines say that HOT and `--seed`
set a group's walks apart; a classical group needs HOT.

| group | walks, hot ps | density, g/cm3 | energy, kJ/mol | four heats, K | V_s - V, kJ/mol |
|---|---|---|---|---|---|
| liquid/sl300 coins | 4: 10-13 | 0.9960±0.0034 | -47.262±0.064 | 300.02 299.96 300.03 299.97 | 2.710±0.004 |
| liquid3/sl300 three | 2: 10, 11 | 0.9952±0.0029 | -47.309±0.063 | 300.00 300.18 299.97 299.82 | 2.697±0.005 |
| liquid/cl300 classical | 4: 10-13 | 1.0067±0.0007 | -51.795±0.085 | 299.98 300.12 299.91 299.99 | 3.383±0.007 |
| liquid_seed/sl300 coins | 3: all 10 | 0.9912±0.0009 | -47.376±0.030 | 299.99 300.13 299.95 299.98 | 2.717±0.004 |

Each walk's own means, density in g/cm3 and energy in kJ/mol:
- coins, slabs 1 to 4: 1.0032, -47.327; 0.9892, -47.072; 1.0004, -47.311; 0.9911, -47.338.
- three values, slabs 1 and 2: 0.9918, -47.425; 0.9986, -47.192.
- classical, slabs 1 to 4: 1.0085, -51.681; 1.0052, -51.634; 1.0059, -52.003; 1.0073, -51.863.
- coins from slab 1's start, seeds 1002 to 1004: 0.9899, -47.362; 0.9901, -47.473; 0.9936, -47.292.
- three values from slab 1's start, seed 1002: 0.9911, -47.396.

| the bar, from the trial | coins, four slabs | three values, two slabs |
|---|---|---|
| 0.997 ± 0.004 g/cm3 | 0.9960 ± 0.0034: met | 0.9952 ± 0.0029: met |
| -47.35 ± 0.06 kJ/mol | -47.262 ± 0.064: missed, 0.028 over the bar's edge | -47.309 ± 0.063: met |

- The coins' energy stands 0.088 kJ/mol over the bar's middle, 1.4 of its own errors. Slab 2 alone carries it:
  -47.072 kJ/mol at 0.9892 g/cm3, where the other three stand at -47.325 ± 0.008.
- All seven coins' walks together, three of them of slab 1's start: 0.9939 ± 0.0021 g/cm3 and
  -47.311 ± 0.046 kJ/mol, both inside the bars.
- Coins and three values agree in the liquid: the densities differ by 0.0008 ± 0.0045 g/cm3 and the energies by
  0.047 ± 0.090 kJ/mol. A4's difference in the ice (0.096 kJ/mol) is under this reading's error.
- The mean own widths: 0.0272 A and 0.1374, 0.0829, 0.1023 rad on the spread walk; 0.0274 A and 0.1486, 0.0876,
  0.1084 rad as read on the classical walk.
- This reading does not stand (first edition, the twin at the free widths; see A6 again below).
  The free energy that the spread adds, `liquid/sl300` beside `liquid/cl300`, by `read`: 3.210 ± 0.004 kJ/mol a
  molecule, of `V_s - V` 3.383 ± 0.007 on the classical walk and 2.710 ± 0.004 on the spread walk and the
  springs' own counts 0.163. The spread walk's density stands 1.07% under the classical walk's.

## A7. T5, the heats, on every long walk
The bar: each kind's mean heat within 1 K of the bath. The reading is `read_a.mjs`'s, a walk a line, past 10 ps.
- The ice at 240 K, 14 walks of 60 ps (A3's twelve and A5's two): the largest distance of a kind's mean heat from
  the bath is 0.11 K. Met on all.
- The liquid at 300 K, 17 walks of 40 ps (A6's ten and the seven kept beside them): the largest is 0.26 K, on
  `liquid3/sl300_1`'s turning about z. Met on all.
- The planted walk of A2, 20 ps: 0.65 K. Met.
- No walk misses, so none is walked again with `--hold 0.2`.
- Every row above carries its group's four mean heats: travel, then the turnings about x, y and z.

## A8. The cost, as the logs give it
This is not the brief's T6. It is the processor's seconds a ps of 600 molecules with four walks at once on four
processors of this machine, a walk's median over its lines of 2.5 ps, then the mean of a group's walks. An
ice's seconds hold the push's passes on its two strained twins, four a reading under the spread walk and two
under the classical.

| walks | spread, s a ps | classical, s a ps | spread over classical |
|---|---|---|---|
| the ice, coins, given widths | 8.50 | 4.50 | 1.89 |
| the ice, three values, given widths | 8.30 | 4.50 | 1.84 |
| the ice, coins, own widths | 8.40 | 4.50 | 1.87 |
| the liquid, coins, own widths | 8.70 | 5.10 | 1.71 |
| the liquid, three values, own widths | 8.60 | 5.10 | 1.69 |

Every ratio stands under the brief's 2.2. The classical walk here reads the two sides at every 20th step.

## A9. The step on the control (second edition, factor baths)
Coins and the trial's four widths at sides 22.0 and 22.3 A, seed 1001, on the module `78735eee…`: `a/step25` at
2.5 fs, 60 ps past 10 ps hot; `a/step125` at 1.25 fs, 30 ps past 10 ps hot; `a/step25_three`, three values at
2.5 fs, 60 ps. Each row reads past 10 ps, its error by blocks of 10 ps: five blocks at 60 ps, two at 30 ps. The
5 fs rows are A3's, on the first edition. The density where nothing pushes is by the line through the two sides.

| step, kind | side, A | density, g/cm3 | energy, kJ/mol | push, MPa | largest heat off, K |
|---|---|---|---|---|---|
| 5 fs, coins | 22.0 | 0.9252 ± 0.0002 | -55.037 ± 0.004 | 69 ± 5 | 0.02 |
| 5 fs, coins | 22.3 | 0.9167 ± 0.0001 | -54.793 ± 0.019 | -33 ± 4 | 0.08 |
| 2.5 fs, coins | 22.0 | 0.9280 ± 0.0004 | -55.013 ± 0.027 | 81 ± 5 | 0.03 |
| 2.5 fs, coins | 22.3 | 0.9187 ± 0.0002 | -54.883 ± 0.027 | -69 ± 3 | 0.09 |
| 1.25 fs, coins | 22.0 | 0.9287 ± 0.0001 | -54.963 ± 0.009 | 76 ± 6 | 0.16 |
| 1.25 fs, coins | 22.3 | 0.9187 ± 0.0005 | -54.818 ± 0.042 | -32 ± 4 | 0.21 |
| 2.5 fs, three values | 22.0 | 0.9266 ± 0.0001 | -55.057 ± 0.018 | 61 ± 3 | 0.15 |
| 2.5 fs, three values | 22.3 | 0.9170 ± 0.0003 | -54.923 ± 0.011 | -67 ± 6 | 0.17 |

| step, kind | side where nothing pushes, A | density there, g/cm3 | energy there, kJ/mol |
|---|---|---|---|
| 5 fs, coins, sides 22.0 and 22.3 A | 22.203 | 0.9195 | |
| 2.5 fs, coins | 22.162 ± 0.006 | 0.9230 ± 0.0003 | -54.943 ± 0.019 |
| 1.25 fs, coins | 22.211 ± 0.009 | 0.9217 ± 0.0004 | -54.861 ± 0.022 |
| 2.5 fs, three values | 22.142 ± 0.008 | 0.9221 ± 0.0003 | -54.993 ± 0.011 |

The line to a step of zero is a weighted line in the step through the three steps' readings, coins. The 5 fs
point where nothing pushes takes an error of 0.0003 g/cm3.

| reading | at a step of zero | slope, g/cm3 a fs | chi squared, one degree | beside |
|---|---|---|---|---|
| density where nothing pushes | 0.9241 ± 0.0004 | -0.00086 | 25.0 | T4 0.925 ± 0.002; trial 0.92513 ± 0.00055 |
| density at 22.0 A | 0.9299 ± 0.0001 | -0.00093 | 1.3 | the trial's 0.93011 ± 0.00068 |
| density at 22.3 A | 0.9203 ± 0.0004 | -0.00072 | 2.9 | the trial's 0.91958 ± 0.00038 |

- The bar, written by the leading session before the run: the line's value at a step of zero stands inside
  T4's bar. 0.9241 g/cm3 stands 0.0009 from 0.925: met.
- The three points where nothing pushes do not lie on a line: chi squared is 25.0 on one degree, and 1.25 fs
  reads under 2.5 fs. With the error widened by the root of 25.0 the value is 0.9241 ± 0.0020 g/cm3.
- The cause is the push at 22.3 A: -33, -69 and -32 MPa at 5, 2.5 and 1.25 fs. The trial's is -72.3 ± 2.7 MPa.
  Its blocks' errors of 3 to 4 MPa do not hold a spread of 37 MPa from step to step, one seed a step.
- The densities at a given side do lie on lines. At a step of zero they stand at the trial's: 0.0002 g/cm3
  under it at 22.0 A and 0.0007 over it at 22.3 A.
- Coins against three values at 2.5 fs: the density where nothing pushes differs by 0.0009 ± 0.0004 g/cm3, 2.1
  joint errors, and the energy at 22.0 A by 0.044 ± 0.032 kJ/mol, 1.4 joint errors. At 5 fs (A4) they are 7.8
  and 9.9 joint errors. The kinds' difference falls with the step.
- The heats stand within 0.21 K of the bath on the six walks. The cost with four walks at once is 16.0 s a ps
  at 2.5 fs and 31.2 s a ps at 1.25 fs, against 8.5 s a ps at 5 fs.

## A6 again on the second edition: the classical slabs' gap
`a/liquid_ed2/cl300_1` to `_4`, hot starts of 10 to 13 ps, on `78735eee…`. Their densities, energies and heats
are the first edition's in every digit printed: 1.0067 ± 0.0007 g/cm3, -51.795 ± 0.085 kJ/mol. Their own
widths are now the walk's: 0.0271 A and 0.1366, 0.0825, 0.1016 rad. `V_s - V` is 2.975 ± 0.006 kJ/mol, where
the first edition reads 3.383 ± 0.007 at the free widths. The free energy that the spread adds to the liquid,
with the first edition's spread slabs (`V_s - V` 2.710 ± 0.004, the springs' own counts 0.163): 3.006 ± 0.004
kJ/mol a molecule. This replaces A6's 3.210 ± 0.004.

## A11. The seeds' scatter on the control ice (edition 3b, baths with noise)
Edition 3b is `kernel_s5g.wasm` sha256 `a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e`, taken
with its hosts, pins and sources from `claude/water-runs-15` at commit `97254e567`; `sha256sum -c pins5g.sha256`
reads OK on all six. Under `--mode spread` its four baths draw noise at 10 and 40 a ps. The walks: `a/seeds3b`,
coins, the trial's four widths, 5 fs, 240 K, 60 ps past 10 ps hot, read past 10 ps, seeds 1002, 1003 and 1004
(`queue_a4.sh`). A walk's error is of its five blocks of 10 ps. Seed 1001's row is machine 15's
(`water_runs/baths/REPORT.md` on its branch). No bar: a measurement.

| side, A | seed | density, g/cm3 | energy, kJ/mol | push, MPa |
|---|---|---|---|---|
| 22.0 | 1001, machine 15 | 0.9305 ± 0.0003 | -55.072 ± 0.016 | 56 ± 9 |
| 22.0 | 1002 | 0.9296 ± 0.0006 | -54.991 ± 0.021 | 68.5 ± 4.4 |
| 22.0 | 1003 | 0.9309 ± 0.0003 | -55.043 ± 0.011 | 74.8 ± 5.5 |
| 22.0 | 1004 | 0.9316 ± 0.0008 | -55.090 ± 0.014 | 70.5 ± 5.5 |
| 22.3 | 1001, machine 15 | 0.9206 ± 0.0004 | -54.741 ± 0.026 | -68 ± 4 |
| 22.3 | 1002 | 0.9198 ± 0.0006 | -54.757 ± 0.032 | -59.8 ± 6.2 |
| 22.3 | 1003 | 0.9210 ± 0.0004 | -54.871 ± 0.021 | -86.2 ± 5.9 |
| 22.3 | 1004 | 0.9218 ± 0.0008 | -54.896 ± 0.016 | -59.3 ± 5.1 |

The scatter is the standard deviation of the four seeds' means, and the mean's error is its half.

| side, A | reading | mean of four seeds | scatter over the seeds | a walk's blocks' error | scatter over it |
|---|---|---|---|---|---|
| 22.0 | density, g/cm3 | 0.9307 ± 0.0004 | 0.0008 | 0.0003 to 0.0008 | 1.0 to 2.8 |
| 22.0 | energy, kJ/mol | -55.049 ± 0.022 | 0.043 | 0.011 to 0.021 | 2.0 to 3.9 |
| 22.0 | push, MPa | 67 ± 4 | 8.1 | 4.4 to 9 | 0.9 to 1.8 |
| 22.3 | density, g/cm3 | 0.9208 ± 0.0004 | 0.0008 | 0.0004 to 0.0008 | 1.0 to 2.1 |
| 22.3 | energy, kJ/mol | -54.816 ± 0.039 | 0.079 | 0.016 to 0.032 | 2.5 to 4.9 |
| 22.3 | push, MPa | -68 ± 6 | 12.6 | 4 to 6.2 | 2.0 to 3.2 |

- The blocks' errors of one walk are too small. The seeds scatter by 2 to 5 of them in the energy, by 2 to 3
  in the push at 22.3 A and by 1 to 3 in the density.
- Where nothing pushes, a seed by its own two sides: 0.9260 (1001, machine 15), 0.9244, 0.9263 and 0.9263
  g/cm3 at 22.160, 22.139 and 22.163 A for seeds 1002 to 1004. The scatter is 0.0009 g/cm3.
- Where nothing pushes, by the four seeds' means at the two sides: 22.149 ± 0.008 A and 0.9258 ± 0.0004 g/cm3.
  T4's bar 0.925 ± 0.002 holds it, and the trial reads 0.92513 ± 0.00055.
- The energy at 22.0 A over four seeds, -55.049 ± 0.022 kJ/mol, stands inside T4's bar -55.03 ± 0.05.
- The largest distance of a kind's mean heat from the bath on the six walks is 0.13 K.

## A6 and A4 on the liquid, edition 3b (baths with noise)
The published liquid at 300 K on `a29303dc…`, the baths' noise 10 and 40 a ps, own widths over 200 steps, slabs
of 600 molecules, 40 ps past hot starts of 10, 11, 12 and 13 ps, each read over its last 30 ps: `a/liquid3b`
(coins, four slabs) and `a/liquid3b_three` (three values, two slabs). The four slabs' error is the spread of the
walks' means; the two slabs' is of blocks of 10 ps.

| group | density, g/cm3 | energy, kJ/mol | four heats, K | V_s - V, kJ/mol |
|---|---|---|---|---|
| coins, four slabs | 0.9902 ± 0.0023 | -47.272 ± 0.056 | 300.04 300.01 300.00 300.13 | 2.713 ± 0.003 |
| three values, two slabs | 0.9950 ± 0.0039 | -47.263 ± 0.050 | 299.98 300.04 300.01 299.97 | 2.699 ± 0.003 |

Each walk's own means, density in g/cm3 and energy in kJ/mol:
- coins, slabs 1 to 4: 0.9857, -47.149; 0.9881, -47.216; 0.9963, -47.323; 0.9908, -47.401.
- three values, slabs 1 and 2: 0.9919, -47.261; 0.9982, -47.265.

| the bar, as written | coins, four slabs | three values, two slabs |
|---|---|---|
| 0.997 ± 0.004 g/cm3 | 0.9902 ± 0.0023: missed, 0.0028 under the bar's edge | 0.9950 ± 0.0039: met |
| -47.35 ± 0.06 kJ/mol | -47.272 ± 0.056: missed, 0.018 over the bar's edge | -47.263 ± 0.050: missed, 0.027 over |

- The coins' density stands 0.0068 g/cm3 under the bar's middle, 3.0 of its own errors. Its energy stands 0.078
  kJ/mol over the middle, 1.4 of its own errors.
- Beside the first edition's factor baths (A6: 0.9960 ± 0.0034 g/cm3, -47.262 ± 0.064 kJ/mol), the noise moves
  the coins' density by -0.0058 ± 0.0041 g/cm3 and the energy by -0.010 ± 0.085 kJ/mol.
- A4 on the liquid: coins less three values is -0.0048 ± 0.0045 g/cm3 and -0.009 ± 0.075 kJ/mol, 1.1 and 0.1
  joint errors. The two kinds agree.
- The mean own widths are 0.0272 A and 0.1374, 0.0829, 0.1022 rad, the first edition's within 0.0001.
- The largest distance of a kind's mean heat from the bath is 0.34 K, on `liquid3b/sl300_4`'s turning about z.
- The free energy that the spread adds, with the second edition's classical slabs (`V_s - V` 2.975 ± 0.006) and
  the springs' own counts 0.165: 3.009 ± 0.004 kJ/mol a molecule.
- The cost with four walks at once is 8.5 s a ps, as under factor baths.

## Not done
- Real water is not set beside these numbers by this line.
- No second seed of the ice is walked: A3's and A5's errors are of blocks of 10 ps of one walk a side.
- The tier's `engine/kernel/pins5g.json` is not written by this branch: it is the building line's file.
