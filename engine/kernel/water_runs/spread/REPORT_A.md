# Spread A (machine 12): the kernel's spread walk on the published water, the control

**A3 and A4 stand** (27 December 2026). A1 and A2 stand. A5 and A6 are walking. A7 and A8 are read on A3.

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

The module is `kernel_s5g.wasm`, sha256 `5b2bbf2f6832b701cc588287ef78094376f7da54e5f7e879253d82b3d282eb5d`, on
every walk of this report. The map is `map5g.json`, sha256
`3c613bb409d61db52c2cdc0daf26f33c29be9677df2c781320648a2f0167316c`. No file of the tier is changed. The queue is
`water_runs/spread/queue_a.sh`. Every walk is of 600 molecules at a step of 5 fs unless its row says otherwise.

## A1. The referee and the host
- The build `cargo build --release -p holon-kernel-ref --example pin5g --test kernel5g_ref` ends clean, with
  warnings of unused names in earlier files and none in `spread5g.rs`.
- `pin5g` writes `pins5g.json`: 63,433 bytes, 277 records of 6 scripts, sha256
  `4a9f245d573e6c5710edcf15d2becb160a39afc96e519d76d0cd642f7a3c9564`. Its `refuse` meets the codes
  0, 1, 2, 3, 4, 5, 6 and 8. The file is the building line's to commit and is left out of this branch.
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
The bar, written before the run: the two kinds agree within two joint errors; over three is news.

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
