# S5h results: the sound keeps its tick, the rest beats

Built in build mode from its brief, `engine/kernel/briefs/CELLS.md`; no stake. The module
`engine/kernel/kernel_s5h.wasm` (`build_s5h.sh`; 302,945 bytes, 0 imports, 1,449 pages, sha256
`01630de9f38096e27a5f8837db0dcc9302c8c6fe4e38579f46bf0e644d040f7f`) is S5v's module with the beat,
`src_s5h/9h_beat5.wat`, and a fork of its flow, `src_s5h/9f_flow5.wat`. With no beat made it gives S5v's bits.

## The finding

**The third look gives the cube a clock.** At 27 composites a side, held whole, a beat takes 5.7 to 7.2 ticks in the
wave, the freezing, the boiling and under a medium let down, over stretches of 1.5 to 2 s. The host does 4.4 to 5.5
times less for a second of the water. It costs 0.10 K and 0.44 kg/m³ at most, root mean square, against S5f's ticks.

**The fold is worth more.** Where a direction tells nothing the box holds one slice of it, to the bit. Still water,
freezing, boiling and the thaw then hold 27 composites for 19,683, and the wave 729. A second of the water takes the
host 0.0002 to 0.0013 s there, some 700 to 1,800 times less than S5f, and the wave some 190 times less.

**A surface that crosses a layer ends the beat.** A composite that fills inside a beat overfills and pushes for the
whole of it, and one that opens stays shut in the walk. So a beat ends before a crossing and single ticks walk it. A
pool tilted by 10 degrees then sloshes at 2.7 to 3.4 ticks a beat, and the host does 2 to 3 times less for it than by
S5f's ticks.

**In four of nine scripts little or nothing is gained, and FH1 is missed there.** Read in the same hour, the one fluid
takes 1.09 times less and ice VII 1.02. By S5f's older record, scaled, ice VI takes some 1.5 times less and the triple
point is no cheaper. Their six walls are held, so they do not fold, and one loud place holds the whole box at 1.2 to
1.7 ticks a beat. **The five ledgers are 0** at every place where they were summed, folded and opened, by the pick.

## The tests

H0 is `cargo test --release -p holon-kernel-ref --test kernel5h_ref`, 6 of 6; S5v's and S5f's own tests of the referee
are 5 of 5 and 7 of 7. `node gate5h.mjs` reads 6 of 7, H7 red in FH1's bar alone. With `--no-cost`, which leaves that
bar unread, it is 7 of 7. `pins5h.sha256` lists 25 files.

| test | reading |
|---|---|
| H0 the referee | the ledgers are 0 after every call of 38 scripts, one beat a call; 200 ticks of the walk move the sum of `RP/C2` by 2.0e-16 of itself (bar 1e-9); 150 beats folded and opened are the unfolded run's by bits; the tilted pool at 9 a side stands within 1.7 kg/m³ of S5f at every second of 20, and 52 away with the crossing not foreseen |
| H1 bits | pins at 162 records of 38 scripts, 4,083 steps; S5v's gate on this module: 2,882 records, red but for its export list and its pages: none |
| H2 the ledgers | the five summed from memory are 0 at each of 2,660 places, 970 of them on a folded box and its whole |
| H3 one is one | 500 beats of one tick: the wave within 4.7e-5 K and 4.4e-4 kg/m³ of S5f, the freezing within 1.4e-5 of each (bars 0.05 and 0.5) |
| H4 the beat is the flow's | FH2 below; the wave's period at 15 a side 45.469 s, S5f's 45.470 s; `freeze9` 100.00% ice at 120 s; the tilted pool ends within 1.81 kg/m³ and 0.002 K at 15 a side and 1.80 and 0.002 at 27 (bars 2 and 0.05), and stands within 2.88 and 0.021 on the way (bars 3.5 and 0.05) |
| H5 the clock | the gate's own looks and its own crossing give the next beat at each of 600, 43 of them cut by the crossing; a floor turned to 640 K brings it from 8 to 1 in two beats; at a hundredth of the acuity every beat from the fifth is one tick over the boiling floor, and 24 of 96 are two in the freezing pool, whose looks are the quieter |
| H6 the fold | `freeze9`, `boil9` and `wave9`, folded, beaten, broken by calls and opened: 43 arrays and 33 accounts are the whole box's by bits; a bit turned in any of 43 arrays keeps the box whole |
| H7 the rest | 24 refusals; no imports; 198 exports, S5v's 191 and 7 more; the most and the least memory the same; FH1's bar red in four scripts |

## The first measurements

**FH1, the host's seconds a second of the water**, 27 a side, 150 s, `step_time5h.mjs`, two processes at a time, by
processor time, on a machine whose load stood at 26 to 37 on 4 processors. S5f's are `S5F_RESULTS.md`'s; the two in
the last column were read again in the same hour as the beats' and are 1.5 times lower. The bar is 1.0 in every 10 s.
The gate's own run reads the same four red: 1.139, 1.033, 1.541 and 2.357.

| script | said before | whole script, worst window | ticks a beat | S5f then | S5f now |
|---|---|---|---|---|---|
| still, `rest9` | under 0.02 | 0.0002, 0.0009 | 7.99 | 0.674, 0.753 | |
| waves, `wave9` | under 0.04 | 0.0027, 0.0041 | 7.99 | 0.764, 0.874 | |
| freezing, `freeze9` | under 0.02 | 0.0007, 0.0020 | 4.45 | 1.685, 1.859 | |
| boiling, `boil9` | under 0.02 | 0.0012, 0.0021 | 1.43 | 1.274, 1.573 | |
| the thaw, `thaw` | under 0.02 | 0.0013, 0.0017 | 1.48 | 1.437, 1.889 | |
| ice VI, `ice6_9` | 0.3 to 0.6 | 0.717, **1.153** | 1.65 | 1.603, 2.038 | |
| the triple point, `triple9` | 0.4 to 0.9 | 0.734, **1.114** | 1.18 | 1.044, 1.236 | |
| the one fluid, `sc9` | 0.4 to 0.9 | 0.711, **1.611** | 1.26 | 1.186, 2.274 | 0.777, 1.415 |
| ice VII, `ice7_9` | 0.3 to 0.6 | **1.276**, **2.270** | 1.18 | 2.010, 2.868 | 1.301, 2.000 |

The ticks a beat are this module's. The times were read with the crossing not yet in the beat. Side by side, ice VII's
first 10 s, a beat a tick, take 1.64 s a second of the water with it and 1.65 without. The nine were read again with
it under a load of 16 to 25, and every time is higher: ice VI 0.97, the triple point 0.96, the one fluid 0.88 and ice
VII 1.74, with worst windows of 1.75, 1.35, 2.51 and 3.68; the five that fold 0.0003 to 0.0031. The same four are red.

S5f was read again in two scripts alone. The factors above for the other seven are scaled: its time then over 1.5, the
change those two show. In the one fluid and ice VII the worst window is over S5f's own: a beat of one tick costs 9 to
12% more than S5f's tick.

**The remedy that part 6 names was built once, read, and left out.** The read held the sheet's slopes at each full
composite. Within a tenth of the bars it read 2 to 3% of the full composites by them in ice VII and the one fluid, 12%
in ice VI and 62% at the triple point. Within the whole bars it took 5 to 7% off three scripts, and their worst
windows read 1.096, 1.021 and 1.590. None turns green. Ice VII then left the sheet at 41.7 s of the water, the ledger
of energy opened, and the run was stopped there with no cost read. The read is 30% of a beat there; with no read at
all, arithmetic leaves its worst window at 1.6.

**FH2 and FH4, the pick against S5f**, `cells5h.mjs`, held whole: green. The bars are 0.3 K and 1 kg/m³ root mean
square, 4 with steam on the floor, and 4 ticks a beat at 27 a side. The tilted pool's bars are H4's.

| scene, side, from, for | ticks a beat, said and read | K, rms and most | kg/m³, rms and most | host's s a s: S5f, beats |
|---|---|---|---|---|
| wave, 27, 5.4 s, 2 s | 7 to 8, 7.2 | 3.3e-5, 1.6e-4 | 0.011, 0.14 | 0.503, 0.091 |
| freezing, 27, 10.2 s, 1.5 s | 5 to 7, 5.7 | 0.040, 0.107 | 0.150, 0.50 | 0.954, 0.218 |
| boiling, 27, 10.4 s, 2 s | 5 to 7, 6.1 | 0.102, 0.221 | 0.444, 1.18 | 0.525, 0.111 |
| the medium let down, 27, 7.6 s, 2 s | none said, 6.9 | 0.001, 0.005 | 0.003, 0.008 | 0.581, 0.110 |
| the medium let down, 15, 7.6 s, 2 s | 4.6 | 0.004, 0.006 | 0.044, 0.12 | 0.061, 0.023 |
| wave, 15, 20.8 s, 20 s | 7.8 | 1.5e-4, 6.5e-4 | 0.595, 2.47 | 0.053, 0.009 |
| freezing, 15, 60.5 s, 20 s | 7.8 | 0.016, 0.027 | 0.098, 0.20 | 0.149, 0.024 |
| boiling with steam on the floor, 15, 61 s, 20 s | 2.2 | 0.201, 0.54 | 2.71, 8.7 | 0.090, 0.046 |
| tilted by 10 degrees, 15, 0 s, 30 s | 2.7 | 0.002, 0.015 | 4.07, 87 | 0.087, 0.043 |
| tilted by 10 degrees, 27, 0 s, 8 s | 3.4 | 0.002, 0.051 | 2.06, 23 | 0.700, 0.231 |
| the same, the floor alone held, 15, 0 s, 30 s | 3.1 | 0.006, 0.031 | 5.80, 59 | 0.077, 0.002 |
| the same, the floor alone held, 27, 0 s, 8 s | 3.2 | 0.001, 0.008 | 1.10, 14 | 0.576, 0.008 |

The tilted pools were read under a load of 19 to 25, S5f's ticks unfolded and the floor's beats folded along y.

**The slosh spreads by itself, so one run does not place the pick.** At 15 a side S5f with its ticks a thousandth
shorter ends 0.7, 4.2, 0.7, 3.1 and 0.7 kg/m³ from S5f after 30 s, at tilts of 9.6, 9.8, 10, 10.2 and 10.4 degrees.
The pick ends 0.7, 1.1, 4.1, 2.2 and 1.1 from it, at 3.2 ticks a beat. The means are 1.9 and 1.8. Where a run is cut
to a stop moves its end as much: H4's stops at 10 degrees end the pick at 1.81, and the table's six equal turns at
4.07. Two of the five runs, and the table's three first tilts, are over 2 kg/m³. The ledgers are 0 at H2's 160 places
of the tilt.

**The six single ticks were chosen on H4's own two runs**, among 4, 5, 6 and 8. They end at 1.62, 3.85, 1.81 and 3.06
kg/m³ at 15 a side, and the first three at 2.03, 2.73 and 1.80 at 27. Six alone is under 2 in both. The bar of 3.5 on
the way was set after the reading of 2.88. So H4's tilt guards the build, and the five tilts above say how near it is.

**FH3, a composite's tick at 8 a beat**, half full, 27 a side: 31.9 ns in still water, and 30.0 in the gate (said 40
to 51, bar 60). At the pick it is 37 ns in the wave, 45 freezing, 45 boiling, against S5f's 199 to 221 beside them.

## The planted faults

`node plants5h.mjs --jobs 2`: 23 of 23 planted faults, and the module with no fault is green. Two are caught by the
bits alone: the donor downwind and the work after the read. `src` left out or by the wrong beat, and the miss at weight
1, are red in H1 and in H4's tilt at 27 a side alone, which they end 2.3 to 2.8 kg/m³ from S5f.

## Not claimed

- That a sloshing pool ends within 2 kg/m³ of S5f in every run: S5f's own ticks, a thousandth shorter, do not.
- The phase of a ringing sound, or that a single composite stays under the bars: they hold the root mean square.
- Every 10 s in real time in ice VI, ice VII, the triple point and the one fluid at 27 a side.
- The ledgers of a beat that a caller holds longer than the pick. Ice VII at 5 a side held at 8 leaves the sheet and
  opens the ledger of energy. No beat by the pick did so.
- That the times hold on another host, or anything new of real water: the sheet and the six numbers are S5f's.
