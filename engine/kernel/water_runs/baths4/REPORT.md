# Line bath four (machine 32): the baths' draw stands in the middle of the move (S5g, fourth edition)

The task is `engine/kernel/water_runs/notes/BATHS2.md`. A line is a result as it stands. The machine is x86-64 Linux
with 4 cores, Node 22, wasm-tools 1.264.0.

## The module

| edition | `kernel_s5g.wasm`, sha256 | bytes |
|---|---|---|
| 3b, the start | `a29303dca3890320859f57f627a683eb2bb73e21ec525fe2d05829174346f68e` | 1,819,023 |
| fourth (B8'') | `315221ec2f2fcb800d3206a2c657de9526f83b40f086327a21bd24ed559ecc2b` | 1,819,241 |

- The referee is `Mirror::drift` in `water5.rs`, and `Mirror::g_mid` and `g_bath` in `water5/spread5g.rs`. The module
  is `$m_drift` in `src_s5g/99_water5.wat`, and `$g_mid` and `$g_bath` in `9z_spread5.wat`.
- A host changes nothing: `g_noise`, `--bath` and `g_read` are as they were. `g_read(5..12)` holds the mean of a
  kind's heats before the draw and after it.
- The referee's test passes 6 of 6 on the pins of this edition.

## The tests

| test | bar | reading | |
|---|---|---|---|
| T6 | at most 2.2 of a step of S5s | 2.28 in the first whole run, 2.13 in the second | **at the bar's edge** |
| N0 | by bits, every record | the second edition's 288 records of six scripts by bits | met |
| N1 | by bits | 85 records of the script `noise` by bits at the module's first run; 2,160 baths' draws are their keys' | met |
| N2 heats | each within 1.5 K of 300 K | 299.85 ± 0.33, 300.83 ± 0.32, 300.04 ± 0.32, 301.22 ± 0.26 K, four seeds of 70 ps | met |
| N2 fourth moments | 3 within 3 errors | 3.000 ± 0.003, 3.001 ± 0.006, 2.994 ± 0.006, 2.997 ± 0.005 | met |
| N3 density where nothing pushes, 5 fs | 0.925 ± 0.002 g/cm3 | 0.9264 ± 0.0005 at a side of 22.140 ± 0.011 A | met |
| N3 density at 22.0 A, 5 fs | 0.9301 ± 0.0020 g/cm3 | 0.9311 ± 0.0004 | met |
| N3 energy at 22.0 A, 5 fs | -54.90 ± 0.05 kJ/mol | -54.991 ± 0.017 | **missed** |
| N3 the three agree at 22.0 A | two joint errors, pair by pair | at most 1.3 in the density and 1.2 in the energy | met |
| N4 | each heat within 1 K of the bath | the gate's walk 299.85 to 300.18 K; seven walks within 0.10 K of 240 K | met |
| N5 | at most 1.10 | 1.071 and 1.065 of the second edition's module in two runs | met |
| N6 | 1 within 1e-9 | 1 within 2.3e-15 at the nine points; the draw at the step's end reads the note's table | met |

**N2 is walked longer than its first text.** One seed of 20 ps read 300.54, 303.03, 300.18 and 301.37 K, a miss. A
turning's own error over 20 ps is 1.4 K beside a bar of 1.5 K. By the leading session's word the length went to four
seeds of 70 ps after that reading, in `heats5g.mjs`, and the bar stands. The turnings about x and z stand 0.8 and
1.2 K over the bath, 2.6 and 4.7 errors. N6 holds a spring at the bath exactly, so this is the step on what is no
spring in the turnings.

### N3's walks

600 molecules of `map5g.json`, 240 K, coins, the widths' squares `0.000908,0.02083,0.00776,0.01161`, 60 ps past 10 ps
hot, read from 10 ps. Four seeds have their error by the walks, and one seed by blocks of 10 ps. The logs are in
`s5g_runs/walks`, `n3_half` and `n3_double`. Edition 3b's walks stand in `s5g_runs/mend`.

| walk | side, A | density, g/cm3 | energy, kJ/mol | push, MPa |
|---|---|---|---|---|
| 5 fs, 10 and 40 a ps, seeds 1001 to 1004 | 22.0 | 0.9311 ± 0.0004 | -54.991 ± 0.017 | +63 ± 5 |
| 5 fs, 10 and 40 a ps, seed 1001 | 22.3 | 0.9210 ± 0.0004 | -54.852 ± 0.024 | -71 ± 9 |
| 2.5 fs, 10 and 40 a ps, seed 1001 | 22.0 | 0.9319 ± 0.0005 | -54.990 ± 0.015 | +73 ± 7 |
| 5 fs, 20 and 80 a ps, seed 1001 | 22.0 | 0.9313 ± 0.0006 | -54.965 ± 0.014 | +48 ± 10 |

- The four seeds at 22.0 A read -55.039, -54.963, -54.988 and -54.973 kJ/mol, and 0.9310, 0.9300, 0.9313 and
  0.9320 g/cm3. One walk's scatter is 0.034 kJ/mol, 0.0008 g/cm3 and 11 MPa.
- Seeds 1002 to 1004 were walked after seed 1001 was read. Seed 1001 alone misses the energy's bar by more.
- The energy holds still under the step and the rates: -54.991, -54.990 and -54.965 kJ/mol. Edition 3 read -55.436,
  -55.318 and -55.812 there.
- The level stands 0.091 kJ/mol under the bar's centre, which is one walk of the trial's host over 6 to 35 ps. The
  next part reads that centre again.
- T4 of the gate holds the same walks to its older bar, -55.03 ± 0.05 kJ/mol, and meets it. `BATHS2.md` states N3's
  bar again and says nothing of T4's. Which of the two the control is held to is the leading session's.

### The bar's centre, read again by the trial's host

By the leading session's word after the miss: four walks of `trial/spread_ice.mjs`, seeds 11 to 14, side 22.0 A, 5 fs,
true moments, 5 and 10 a ps, its own Gaussian noise, 60 ps past 10. `count7.wasm` is built as `WALKS.md` says, sha256
`05f5b9df…`. The logs are in `trial/` beside this file.

| walk | density, g/cm3 | energy, kJ/mol | push, MPa |
|---|---|---|---|
| the trial's host, seed 11 | 0.9306 | -55.039 | +70 |
| seed 12 | 0.9312 | -54.989 | +81 |
| seed 13 | 0.9305 | -54.974 | +55 |
| seed 14 | 0.9306 | -54.905 | +53 |
| **the trial's host, four seeds** | 0.9307 ± 0.0002 | -54.977 ± 0.028 | +65 ± 7 |
| **the fourth edition, four seeds** | 0.9311 ± 0.0004 | -54.991 ± 0.017 | +63 ± 5 |
| apart, in joint errors | 0.8 | 0.4 | 0.3 |

- The two walks agree in all three within one joint error. They share the law's pass and the slab's start. The step's
  text, the turning, the noise's kind and the rates are each host's own.
- A walk of the host scatters by 0.056 kJ/mol, so the bar's centre of -54.896 was one walk's luck. The miss of N3's
  bar stays in the table as it was read, and the bar is not moved.

## Choices made in the build, each for the leading session to overrule

1. A draw's key holds the number of the step under way, `steps5 + 1` in the middle of the move. It is the number that
   the third edition's draw had, so no key moves.
2. The travel's mean is taken off by the bench's hold after the step, as in every edition, where the drift is held.
3. A kind whose rate is zero beside one whose rate is not has its factor in the middle too.
4. The potential plus the mean kinetic energy, and the host's "places at" that reads it, take the velocities before
   and after the draw. The places' own heat is the bath's by `Bath.lean`, and "places at" is no reading of it here.

## The planted faults

Each is read by the whole gate without the costs. All sixteen are caught.

| fault | what is planted | red |
|---|---|---|
| `one_side` | one side only | T0, T1, T2, T5, N0, N1 |
| `no_moment` | the moment not sent back | T0, T1, N0, N1 |
| `turn_changed` | two axes' widths changed over | T0, T4, N0, N1 |
| `free_width` | the free width for all | T0, T2, N0 |
| `classical_unread` | the classical walk's own springs not read | T0, T2, N0 |
| `one_bath` | one bath for all | T0, T5, N0, N1 |
| `key_twice` | a draw's key used twice | T0, N0, N1 |
| `spread_stretched` | the push with the spread stretched | T0, T4, N0 |
| `gap_every_pass` | the gap read at every pass | T0, T1, N0, N1 |
| `zero_draws` | a rate of zero that still draws | T0, T2, T5, N0, N1 |
| `turn_keys` | the turnings' draws keyed as travel's | T0, N1, N2 |
| `factor_kept` | the factor kept beside the noise | T0, N1, N2, N4 |
| `draw_at_end` | the baths after the whole move | T0, N1, N2 |
| `spring_at_end` | the spring's draw at the step's end | N6 |
| `rates_zero` | N3's walks at rates of zero | N3 |
| `steer_turned` | a steer with its sign turned | T0, N1, N4 |

N3 is red on the module with no fault, so `rates_zero` is caught by N3's words: the reading that is red is
another. Three tests have no fault that turns them red: T3, which reads the wells by sums and asks nothing of the
module's step, and the two costs, T6 and N5.

## The gate whole

`node gate5g.mjs --second FILE` ran twice on a quiet machine, 355 and 351 s. The first run reads 12 of 14, with N3 and
T6 red. The second reads 13 of 14, with N3 red. The two runs agree in every word but the costs.

T6 read alone gives 2.18, 2.16 and 2.17 between the two runs. On this machine the second edition reads 2.00 and
edition 3b 2.06. The bar of 2.2 is not moved. The excess over the second edition is not traced to a line.

The ship note is `SHIP.md` beside this file, and the results file is `engine/kernel/S5G_RESULTS.md`.
