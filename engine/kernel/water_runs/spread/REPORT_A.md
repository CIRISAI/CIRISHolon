# Spread A (machine 12): the kernel's spread walk on the published water, the control

Status, 27 December 2026: A1 and A2 stand. A3 and A4 are walking. A5 and A6 wait in the queue behind them.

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
