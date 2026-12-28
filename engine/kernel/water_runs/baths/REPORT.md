# Line baths (machine 15): the spread walk's four baths draw noise (S5g, third edition)

The task is `engine/kernel/water_runs/notes/BATHS.md`. A line is a result as it stands. The machine is x86-64 Linux
with 4 cores, rustc 1.95.0, Node 22, wasm-tools 1.264.0.

## The modules

| edition | `kernel_s5g.wasm`, sha256 | bytes |
|---|---|---|
| second | `78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496` | 1,817,465 |
| third (B8') | `ebc4c28961a81afbd91aa55d630abf76ee72eb2ff0c5674c2a769054a1616819` | 1,819,016 |

## Task 1: what stands on this machine, the second edition

- `bash build_s5g.sh` gives the second edition's module by bits, sha256 `78735eee…`.
- `cargo test --release -p holon-kernel-ref --test kernel5g_ref` passes 6 of 6.
- `node gate5g.mjs --no-cost --no-walks` reads 7 of 7 green, 288 records. T6 and the long walks are left out by
  the flags.

## Tasks 2 and 3: B8' in the referee and in the module

- The referee is `Mirror::g_noise`, `g_noises` and `g_bath` in `water5/spread5g.rs`. The module is `$g_noise`,
  `$g_noises`, `$g_rate` and `$g_bath` in `src_s5g/9z_spread5.wat`.
- The call is `g_noise(g0, g1) -> i32`: the rates a ps, travel's and the three turnings'. It returns 0. It refuses
  with code 3 before a start and with code 4 where a rate is not from 0 to 1,000 a ps. A start sets both to 0.
- `g_read(28)` and `g_read(29)` give the two rates. The baths' draws stand at `g_base() + 0xE0000`, six f64 a
  molecule. The words of the rates are at 368 and 376 of the spread's page.
- **N0, the bar: by bits, every record.** The second edition's 288 records of six scripts are the third edition's
  referee's by bits, and the third edition's module's by bits. Met.
- N0's planted fault, a rate of 0 read as 1 a ps: five scripts are red, the first at `spread` call 13. Caught.
- **N1, the bar: by bits.** The script `noise` is 120 waters of law 7, coins, the trial's four widths, rates of 10
  and 40 a ps, 40 steps, then one kind's rate at 0, the classical walk, the drift free and the rates' bounds: 85
  records. The module is the referee's by bits on all 85 at its first run. 373 records in all. Met.
- N1's planted fault, the turnings' draws keyed as travel's: `noise` is red at call 15, the first step. Caught.
- The referee's test passes 6 of 6 on the third edition's pins.
- `pins5g.json` is sha256 `1519abe9bfbd294d…`, 77,554 bytes. `pins5g.sha256` holds the six digests.

## Choices made in the build, each for the leading session to overrule

1. **A bath's key stands in a plane of its own.** `BATHS.md` keys a bath's draw by the motions 6 to 11. A side's
   key is the number `6 molecule + motion + 1`, so motion 6 of molecule `m` is motion 0 of molecule `m + 1`: under
   three values the bath's draw on one molecule is its neighbour's side. The bath's key is that number with bit 32
   set. No side's key has bit 32, so no bath's draw shares a word with a side's at any step.
2. **A kind's heat under noise is the mean of the two heats.** `g_read(5..8)` and their sums hold half the sum of
   the kind's heat before the bath's step and after it, which is the heat that the steer takes. A kind whose rate
   is 0 holds the heat before its factor, as in the second edition.
3. **A rate is a kind's own.** With `g0` over 0 and `g1` at 0 travel draws noise and the turnings keep factors.
4. **The classical twin has rates of 0** where `--bath` is not given: its four baths are the second edition's.

## The host

`node walk5g.mjs NAME KELVIN PS HOT ... [--bath g0,g1]`: the rates a ps, travel's then the turnings'. Where the
flag is not given `--mode spread` has `10,40` and `--mode classical` has `0,0`. `--bath 0,0` gives the second
edition's baths. A walk's first line names the rates. `scripts5g.mjs`'s `spread(m, { bath: [g0, g1] })` makes the
call after `g_baths`.

## Task 4: N2 to N5 on the third edition as `BATHS.md` writes B8' (`ebc4c289…`)

The gate is `node gate5g.mjs --no-cost --no-walks --logs`: 11 of 13 green, 373 records. N2 and N3 are red.

| test | bar | reading | |
|---|---|---|---|
| N0 | by bits, every record | 288 records of six scripts by bits | met |
| N1 | by bits | 85 records by bits; 2,160 baths' draws are their keys' in the gate's whole numbers; no side's draw moves | met |
| N2 heats | each within 1.5 K of 300 K | 300.29, 324.65, 318.26, 325.42 K | **missed** |
| N2 fourth moments | 3 within 3 errors | 2.987 ± 0.007, 2.993 ± 0.018, 2.992 ± 0.023, 2.986 ± 0.022 | met |
| N3 density at 5 fs | 0.925 ± 0.002 g/cm3 | 0.9269 ± 0.0005 | met |
| N3 the three agree | two joint errors, pair by pair | 0.7, 1.5 and 0.9 joint errors | met |
| N3 energy at 22.0 A | -55.03 ± 0.05 kJ/mol | -55.436 ± 0.011 | **missed** |
| N4 | each heat within 1 K of the bath | the gate's walk 299.79 to 299.98 K; six walks within 0.11 K of 240 K | met |
| N5 | at most 1.05 | 1.021 of the second edition's module, 54.7 against 53.4 ms a step | met |

T6 under the noise reads 2.05 of S5s's step, 54.7 against 26.8 ms, the bar 2.2. Costs are medians of five
processes on the machine with no other job.

### N3's walks

The control: 600 molecules of `map5g.json`, 240 K, coins, the widths' squares `0.000908,0.02083,0.00776,0.01161`,
60 ps past 10 ps hot, read from 10 ps, one walk a side, the errors by blocks of 10 ps. The logs are in
`engine/kernel/s5g_runs/`.

| walk, folder | where nothing pushes, g/cm3 | side, A | energy at 22.0 A, kJ/mol | push at 22.0 and 22.3 A, MPa |
|---|---|---|---|---|
| 5 fs, 10 and 40 a ps, `walks` | 0.9269 ± 0.0005 | 22.145 ± 0.015 | -55.436 ± 0.011 | +61 ± 10, -65 ± 8 |
| 2.5 fs, 10 and 40 a ps, `n3_half` | 0.9274 ± 0.0005 | 22.158 ± 0.010 | -55.318 ± 0.013 | +78 ± 8, -70 ± 6 |
| 5 fs, 20 and 80 a ps, `n3_double` | 0.9281 ± 0.0006 | 22.150 ± 0.013 | -55.812 ± 0.026 | +76 ± 8, -75 ± 10 |
| 5 fs, rates of zero, `n3_zero`, the planted fault | 0.9195 ± 0.0003 | 22.202 ± 0.009 | -55.037 ± 0.004 | +69 ± 5, -33 ± 4 |

- The density where nothing pushes holds still under the step and the rates. The planted fault reads under the bar.
- The energy at 22.0 A misses its bar by 0.41, 0.29 and 0.78 kJ/mol on the three walks with noise.

### Why N2's heats and N3's energy miss: the bath's place in the step

The bath acts on the half-step velocity after the drift, and the kick that follows is whole. For a spring of
frequency `w` under `v' = e v + a xi` that order has a closed form, exact at any step:

- the half-step heat before the bath's step is `V = T_b / (1 - s)`, `s = (w dt)^2 / (2 (1 + e))`;
- the places' heat `m w^2 <x^2>` is `V (1 + e) / 2`;
- the places' heat is `m <v (v + v') / 2>`: the velocity before the step times the mean of before and after.

Read on the kernel: 120 waters that push on nothing, each centre in a spring (`g_spring`), 240 K, 5 fs, 30 ps past
3 ps, no steer.

| spring, kJ/mol/A2 | rate, a ps | places' heat over the bath | the form | half-step heat over the bath | the form |
|---|---|---|---|---|---|
| 100 | 40 | 0.9135 | 0.9129 | 1.0057 | 1.0032 |
| 1,600 | 40 | 0.9681 | 0.9685 | 1.0542 | 1.0543 |
| 100 | 10 | 0.9846 | 0.9791 | 1.0080 | 1.0034 |

- With the steer of B8' as written (hold 0.25 ps) at 100 kJ/mol/A2 and 40 a ps the half-step heat stands at 1.0002
  of the bath and the places at 0.9086 of it.
- So a kind steered to the mean of its heats before and after has places cold by about `(1 - e) / 2`: 2.4% for
  travel and 9% for the turnings at 5 fs and 10, 40 a ps; 1.2% and 4.8% at 2.5 fs; 4.8% and 16.5% at 20, 80 a ps.
  N3's three energies fall in that order. A factor has `e = 1` and no such cold.
- N2's heats with no steer are the first line of the form: the turnings' springs are fast, and their half-step heat
  stands over the bath by `s`. The excess falls as the step's square: the turnings read 23, 7 and 1 K over 300 K at
  5, 2.5 and 1.25 fs (6 ps each).

### The mend, on trial in a scratch module, for the leading session's word

One change of B8': a kind's heat under the noise is `m <v (v + v') / 2>` a degree in the place of the mean of the
two heats. Two texts of `9z_spread5.wat` change. The module is sha256
`a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e`. It is not in the tree at this commit.

- The springs with the steer (hold 0.25 ps): the places stand at 0.9981, 0.9993 and 1.0017 of the bath at
  (100, 40), (1,600, 40) and (100, 10).
- The control at 5 fs and 10, 40 a ps, logs in `water_runs/baths/mend/`:

| | the mend | the bar | the trial's host |
|---|---|---|---|
| where nothing pushes, g/cm3 | 0.9260 ± 0.0005, side 22.135 ± 0.012 A | 0.925 ± 0.002 | 0.92513 ± 0.00055, 22.141 ± 0.010 A |
| energy at 22.0 A, kJ/mol | -55.072 ± 0.016 | -55.03 ± 0.05 | -55.034 ± 0.029 |
| density and push at 22.0 A | 0.9305 ± 0.0003 g/cm3, +56 ± 9 MPa | | 0.93011 ± 0.00068, +64.8 ± 8.0 |
| energy, density and push at 22.3 A | -54.741 ± 0.026, 0.9206 ± 0.0004, -68 ± 4 | | -54.766 ± 0.040, 0.91958 ± 0.00038, -72.3 ± 2.7 |

  Both bars of N3 at 5 fs are met under the mend. The four steered heats read 239.93 to 240.13 K.

## Tasks 5 and 6

- `gate5g.mjs` holds N0 to N5, `step_time5g.mjs` the cost under the noise, `plants5g.mjs` five faults for the noise,
  fourteen in all. Where the module with no fault reads a test red, a fault is caught by another test or by other
  words in that test.
- By hand on `ebc4c289…`: the fault of N0 turns five scripts red and the fault of N1 turns `noise` red. The fault
  of N3 is read: 0.9195 ± 0.0003 g/cm3, under the bar. The whole of `node plants5g.mjs` is run on the module that
  the leading session keeps.
- `briefs/SPREAD.md` holds choice 5, B8', the calls, the noise's tests and faults, and part 8's lines 9 to 11.

## The mend in the tree (a commit of its own, on top of the record above)

- The referee and `9z_spread5.wat` hold the mend: a noisy kind's heat is `m <v (v + v') / 2>` a degree. The module
  is sha256 `a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e`, 1,819,023 bytes, the scratch
  module's bytes. A walk's first line that names `kernel_s5g_mend.wasm` is a walk on these bytes.
- N0: the second edition's 288 records hold by bits on it. N1: the script `noise`, 85 records written again, is
  the referee's on the module by bits. `pins5g.sha256` holds the digests.
- N2 under the mend, no steer: the heats 292.97, 299.49, 292.54, 300.52 K, the bar 1.5 K of 300 K: **missed**. The
  heat is now the places', and with no steer travel's places stand at `(1 + e) / 2` of the bath, 0.976. The fourth
  moments are as above, met.
- N4's own walk under the mend: 300.09, 299.77, 299.95, 299.76 K, the bar 1 K: met.
- The walks of B8' as written stand in `s5g_runs/written/`. `s5g_runs/walks` holds the mend's at 5 fs.

## Not done yet

- N3's two sides at 5 fs with three values, as written and under the mend: the walks are under way.
- The mend's walks at 2.5 fs and at 20 and 80 a ps: under way.
- `node plants5g.mjs` whole, and the gate twice with T3's walks and the costs, on the module that is kept.
