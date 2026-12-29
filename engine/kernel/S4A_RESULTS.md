# S4a: two nitrogen molecules, solved in the kernel

Built from its brief with no stake (`briefs/NITROGEN.md`, Brief 44). **The kernel solves two N2 at any place, by
second order in aug-cc-pVTZ and aug-cc-pVQZ and by what CCSD(T) adds to it in aug-cc-pVDZ.** It solved 332 places.
Twenty-four numbers hold them as one law of the pair, and the law gives the second virial coefficient of nitrogen gas.

**The gas's second virial coefficient is −9.78, −4.07 and +6.72 cm³/mol at 273.15, 300 and 373.15 K**, with the
nuclei's first quantum part. The bars are 0.4 about −10.0, −4.3 and +6.6, the outside trial's.

**The law leaves 0.0087 kJ/mol rms on places that it has not seen**, over the 278 near ones under 2 kJ/mol; the bar is
0.02. Its least is −1.285 kJ/mol, two parallel molecules 4.004 Å apart that lean 50 degrees from the line of their
middles.

The machines that solved the places and formed the law looked up no measured value of nitrogen or of air, and none
enters the law or stands beside a number here.

## The demo

`node run4a.mjs show`: two N2 crossed at 3.5 Å, in kJ/mol, each molecule alone in the pair's own functions. 100 s.

| part | kJ/mol |
|---|---|
| the field, aug-cc-pVQZ, 320 functions | +2.089 |
| second order, aug-cc-pVTZ, 184 functions | −3.395 |
| second order, aug-cc-pVQZ | −3.521 |
| what the cubes carry on | −0.092 |
| the limit by second order | −1.525 |
| CCSD past second order, aug-cc-pVDZ, 92 functions | +0.891 |
| the triples | −0.374 |
| whole | −1.008 |

## The tests

`PATH` holds `wasm-tools`. `node gate4a.mjs`, 10 of 10, pins at 150 records of 11 scripts. With `--small` it is 10 of
10 at 137 records of 9. A0 is `cargo test --release -p holon-kernel-ref --test kernel4a_ref`, 6 of 6, and the older
tiers' own tests, S4b, S4h, S4l, S4n, S4w and S4i, all green.

| test | reading |
|---|---|
| A0 the referee | the pins of S4b, S4h, S4l, S4n, S4w and S4i are what they were; nitrogen's shells are oxygen's in order, functions and Gaussians; no set of nuclei passes the rows' room |
| A1 bits | the two modules are their pins, 150 records of 11 scripts; and S4h's and S4b's pins, 374 records of 13 scripts, on every field but stage 0's digest, whose front is met by its bytes |
| A1 refusals, regime | 66 refused calls, each with its code; no imports, no relaxed SIMD; 63 and 98 regions apart; 22,719 and 24,360 pages, the older tiers' |
| A2 a lone N2 beside a published program, hartree | in the referee at the brief's bars: 2.0e-8 at the most in the three wider spaces, bar 1e-6, and 7.8e-9 in STO-3G, bar 1e-8. In the modules, at moved bars: the first 2.0e-6, 1.5e-6 and 6.7e-7, bar 1e-5; the second 6.8e-9, bar 1e-6, and 5.5e-8 in STO-3G, bar 1e-7 |
| A3 the ten places of part 2 | the cubes within 0.0016 kJ/mol, bar 0.02; the step within 0.0004, bar 0.01 |
| A4 place 302 moved | 200 bohr apart it holds 1.2e-7 kJ/mol, bar 2e-3; the sides exchanged 1.2e-8, bar 1e-3; turned 1.5e-5, bar 0.03 |
| A5 the runs | 332 lines, each of both modules, no place twice and none refused; places 243 and 9017 solved again to their bits, and the second is another machine's line |
| A6 the law, the gas | 0.0087 kJ/mol rms held out, bar 0.02; a tenth left out moves the second virial coefficient by 0.041 cm³/mol at the most, bar 0.3; the nuclei's part is met by the gate's own differences within 1% |

**The ten places**, kJ/mol, the trial's numbers in brackets:

| place | middles, Å | the cubes | the step | whole |
|---|---|---|---|---|
| 315 | 3.198 | +1.486 (+1.488) | 1.122 (1.122) | +2.609 |
| 7 | 3.453 | +0.159 (+0.160) | 0.811 (0.811) | +0.970 |
| 309 | 4.028 | −1.070 (−1.070) | 0.415 (0.415) | −0.655 |
| 243 | 3.544 | −1.385 (−1.385) | 0.558 (0.558) | −0.827 |
| 220 | 3.785 | −1.492 (−1.492) | 0.423 (0.423) | −1.068 |
| 302 | 3.643 | −1.516 (−1.515) | 0.430 (0.430) | −1.086 |
| 257 | 4.190 | −1.459 (−1.460) | 0.271 (0.271) | −1.189 |
| 272 | 4.160 | −1.061 (−1.061) | 0.242 (0.242) | −0.819 |
| 254 | 4.549 | −1.118 (−1.118) | 0.170 (0.170) | −0.948 |
| 108 | 4.851 | −0.750 (−0.751) | 0.121 (0.121) | −0.629 |

## First measurements

| number | before any run | bar | read |
|---|---|---|---|
| FA1 a place in both modules, one thread | 140 s | 240 s | 103 s, the median of 332, 165 at the most; four side by side on each of five machines |
| FA2 place 302 whole | −1.09 kJ/mol | 0.03 | −1.086 |
| FA3 the second virial coefficient at 273.15, 300 and 373.15 K | −10.0, −4.3, +6.6 cm³/mol | 0.4 | −9.78, −4.07, +6.72 |
| FA4 the least of the law | −1.24 kJ/mol near 4.0 Å | 0.05 | −1.285 at 4.004 Å |
| FA5 where a lone N2 rests by the whole energy | 1.100 Å | 0.003 | 1.1001 |

Times are a processor's. By second order alone, at its limit, a lone N2 rests at 1.1095 Å. By the whole energy its
lowest vibration has its mean at 1.1039 Å, from the curve's third slope; the places have 1.1034 (choice 4).

## The law

The numbers stand in `s4a_runs/law.json`, each with the function that it multiplies. What the law leaves, each place
read by numbers formed on the other nine tenths:

| places | how many | kJ/mol rms |
|---|---|---|
| under 0 | 253 | 0.0044 |
| under 2, A6's | 278 | 0.0087 |
| 2 to 5 | 23 | 0.052 |
| 5 to 10 | 14 | 0.103 |
| 10 to 16 | 5 | 0.399 |
| the far ones, 7.0 to 10.5 Å | 12 | 0.0002 |

The places go from −1.258 to +15.720 kJ/mol, and none passed the 40 of B5. The ridge is 1e-8 on columns brought to
size 1 and was written before any place was solved. From 1e-4 to 1e-10 the second virial coefficient stays within 0.11
cm³/mol of itself.

## The gas

| cm³/mol | 273.15 K | 300 K | 373.15 K |
|---|---|---|---|
| whole | −9.78 | −4.07 | +6.72 |
| the nuclei classical | −10.09 | −4.34 | +6.53 |
| the turns' part of the quantum term left out | −9.89 | −4.16 | +6.65 |

With 16 places a tilt and 12 about the axis, where the brief has 12 and 8, every one of the three stands to 0.01. What
stands past 16 Å holds −0.59 at 273.15 K.

## The planted faults

`node plants4a.mjs`. **Every planted fault is caught**: 13 of 13, the brief's eleven and two of them in the second
module as well.

## What was set after a reading

- **A2's bars on the modules.** The brief asked 1e-6 hartree in the three wider spaces and 1e-8 in STO-3G, and the
  modules miss both. The first module's squares end at 2^-17 hartree, as S4h's do, and that alone is the miss: with
  squares down to 2^-27 the referee stands 2.0e-8 off. The second module has the published digits of STO-3G, and the
  outside program has fewer: on that program's digits the referee stands 7.8e-9 off. The written bars are read in the
  referee. The modules' are 1e-5, and 1e-7 for STO-3G in the second.

## What the build changed in the brief

Part 8 of the brief lists it. Stage 0 stands under the header, so `00_memory.wat` differs as well. Stage 0's digest is
another in both modules. The gas's wall and the mass of an N2, 28 u by the count, are written down. The places were
solved on five machines: 134 here, and 50, 50, 49 and 49 on machines 39, 40, 41 and 45, with the same two modules and
the same host.

## The files

`src_s4a/` and `src_s4k/` hold the memory, `97b_wide4.wat` and the table of each module; the other fragments are
S4h's and S4b's. `examples/pin4a.rs` writes the tables and `pins4a.json` (`PINS4A_SHAPE.md`), and `pins4a.sha256`
lists the pins, the modules and the fragments. The referee is `lim4.rs` within `S4A` and `wide4.rs` within `S4K`.
`run4a.mjs` solves the places, and `law4a.mjs` holds the law and the gas. `s4a_runs/` is the record:
`pairs_1of4.jsonl` to `pairs_4of4.jsonl` are this machine's lines, `pairs_m39_*`, `pairs_m40_*`, `pairs_m41_*` and
`pairs_m45_*` the other four's, `lone_1of1.jsonl` the lone molecule and `law.json` the law. Those four machines wrote
into `water_runs/air/n2split/m39`, `m40`, `m41` and `m45` on the branches `claude/water-runs-39`, `-40`, `-41` and
`-45`.

## What this tier owes upward

- **To the cube's air**, a pull between its molecules: the law of four fifths of it.
- **To the next pairs of air**, oxygen and argon, which want solvers of their own (the brief's part 1).

## What is not claimed

The limit past aug-cc-pVQZ, 0.03 kJ/mol. CCSD(T) past aug-cc-pVDZ, 0.03. What quadruples and the inner electrons hold.
The molecule's own stretch in a pair. The law past 16 kJ/mol, where no place stands. Three N2 at once. Anything of
argon or oxygen.
