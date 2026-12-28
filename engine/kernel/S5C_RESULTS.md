# S5c results: the count with the walk's step right

Built in build mode from its brief, `engine/kernel/briefs/STEP.md` (#546); no stake. The module
`engine/kernel/kernel_s5c.wasm` (`build_s5c.sh`; 295,414 bytes, 0 imports, 1,613 pages, sha256
`8404bfcf5793f48e87b8f8367051164aa4381a4ab41f454af735c21b9c89b53a`) is S5n's module with one fragment forked,
`src_s5c/9v_count5.wat`. S5n's module, sources and pins stand byte for byte.

## The finding

**At a step of 5 fs S5n's count reads 4.2% too much, and S5c's stands 1.0% under the count of finer steps.** A walk of
step `t` swings a spring of frequency `ω` at the heard `W`, with `ω = (2/t)·sin(Wt/2)`. S5n takes `W` for the spring's
own, and S5c takes `ω`. 240 waters of law 7 are walked 120 ps at each of three steps, with the soft motions' places at
295 K, and each walk is weighed both ways. The free energy that the count adds, in kJ/mol a molecule:

| the walk's step | S5n's count | S5c's count |
|---|---|---|
| 5 fs | 2.7034 ± 0.0068 | 2.5693 ± 0.0064 |
| 2.5 fs | 2.6249 ± 0.0045 | 2.5940 ± 0.0044 |
| 1.25 fs | 2.6026 ± 0.0071 | 2.5950 ± 0.0071 |

S5c's counts at 2.5 and 1.25 fs stand 0.04% apart. The 4.2% and the 1.0% are read from the mean of those two, 2.5945.
S5n stands 1.2% over it at 2.5 fs, the step that S5n's brief is written for, and 0.3% at 1.25 fs.

**Law 7's pass walks at 5 fs, and its heard rows fall with the step right.** 35 of its 102 heard rows are heard again
by both counts on one walk, and each walk is the pass's by bits. The free energy that the count adds falls by 4.9 to
5.1% in the liquid from 250 to 500 K, by 3.8 to 5.2% in ice from 40 to 240 K, and by 2.4 to 3.8% in steam of 0.03 to
0.11 g/cm³. The other 67 rows are restated by a smooth function laid on those factors. On trial the sheet laid on all
102 has the counted liquid 1.73 ± 0.14% under the classical one at 300 K and one atmosphere, where S5n's rows have
2.00 ± 0.13%. Its heat of boiling at 300 K falls by 7.71 ± 0.04 kJ/mol, where S5n's rows have 8.12 ± 0.04. Its ice
melts 30.4 ± 4.2 K lower, where they have 31.4 ± 4.2 (`COUNTED_RESULTS.md`).

**No number of the cube or of the page moves by this build.** The counted sheet in `s5s_runs/` is S5n's, and its rows
carry the step's fault. The restated one stands beside it in `COUNTED_RESULTS.md`, on trial.

## What it does

- **It counts each spring at its own frequency**, `ω` where S5n's weight has `W`.
- **It cools each share.** A spring that a walk steps holds more than its one share of the heat, by `tan(y)/y` with
  `y = Wt/2`. Each heard share is multiplied by `y·cos y/sin y`, and each motion is made whole again: travel 3, a
  turning 1.
- **It reads the walk's own thermometer.** `u_heat(motion)` is the heat of that motion's speeds over the heat of the
  soft motions' places. The whole's is the bath's reading over the places' own.
- **The step is a word.** `u_start` writes the walk's own step. `u_step(t)` writes another, and a step of zero gives
  S5n's reading by bits.
- **It shows what the pushes show.** Read 5 is the first order that the walk's own pushes hold: the heard shares over
  `ω²`, times the motion's heat.

## The tests

`PATH` holds `wasm-tools`. `MODULE` is law 7's module with this count past its book, which `node row5s.mjs fold DIR`
and `bash build_s5c.sh MODULE "" s5v --law DIR` build, sha256 `2e1e6ae3…`. With the walks' kept sums,
`node gate5c.mjs --walk MODULE --heard s5c_runs/heard120.json`: 6 of 6, in 35 s. With no walk, the gate of every push,
`node gate5c.mjs --no-walk`: 4 of 4. G0 is `cargo test --release -p holon-kernel-ref --test kernel5c_ref`, 6 of 6.

| test | reading |
|---|---|
| G0 the referee | the pins are what it computes; `sin y/y` within 1.1e-16 and `cos y` within 1.7e-16 up to a quarter turn; one frequency within 0.21% of its closed forms, two within 0.09% |
| G1 the pushes | 240 waters of law 7, 10 ps at 5 fs under a bath of 300 K: read 5 stands +1.03%, −0.44%, +0.12% and −0.26% from the pushes for travel and the turnings about x, y and z; the bar is 1.5% |
| G2 three steps | 120 ps a step: the count adds 2.5693 ± 0.0064 kJ/mol at 5 fs, 2.5940 ± 0.0044 at 2.5 fs and 2.5950 ± 0.0071 at 1.25 fs; the pairs stand 0.95%, 0.99% and 0.04% apart; the bar is 1% |
| G3 a step of zero | 396 records of the 5 scripts of `pins5n.json` are this module's by bits |
| G4 bits | equal to the referee's pins at 395 records of 4 scripts |
| G5 two frequencies | at 250 K under steps of 5, 2.5 and 1.25 fs every read, the widths, the heats and read 5 stand within 0.09% of the closed forms; the bar is 0.5% |
| G6 the rest | 9 calls of `u_step` are refused by their codes and move no byte; 199 exports, no import, memory `1613 1613`; 8 files of S5n and S5c are the bytes listed |

**The walks of G1 and G2 are made once.** The gate walks its three steps in 41 minutes of a processor and reads 6 of 6
(`s5c_runs/gate_120ps.txt`). It keeps each part's sums and pushes, and with `--heard` it weighs them again and walks
nothing.

**G2 misses its bar on 60 ps a step, and meets it on 120 ps.** On 60 ps the three counts read 2.5668 ± 0.0058, 2.5836
± 0.0056 and 2.5971 ± 0.0125 kJ/mol, 1.17% apart at the most (`s5c_runs/gate_60ps.txt`, 5 of 6). The brief names 120
ps a step for that before any run (FS3), and the gate walks it. The first 60 ps of each longer walk are the shorter
walk's by bits. The bar is as it was written.

**The count at 5 fs stands 1% under the finer steps'.** The pairs with 5 fs read −0.95% and −0.99%, about three of
their joint errors. The second 60 ps alone read −1.25%, −0.81% and +0.44%. One walk's count moves by 5% between its
parts of 5 ps, 2.511 to 2.635 kJ/mol at 5 fs, so the errors, which are the parts' scatter, hold no slow drift. The
weight is a spring's, and 1% is what it leaves in the liquid at 5 fs.

**G1 over the walks' whole length.** The gate reads the pushes at every take of the three walks. Over 120 ps read 5
stands +0.67%, +0.42%, +0.26% and +0.19% from the pushes at 5 fs, +0.68% to −0.38% at 2.5 fs and −0.06% to +0.24% at
1.25 fs. With each motion's own heat of speeds in place of `u_heat` times the places' heat, the four stand +0.27%,
+0.03%, 0.00% and −0.16% at 5 fs. So `ω = (2/t)·sin y` is the pushes' own frequency, and what a part of 5 ps adds is
the heat that each motion holds in it.

**S5n's first order on the same takes.** Read at the bath's heat and held to the bare pushes, S5n's read 3 stands
3.5%, 4.0%, 3.5% and 5.2% over them at 5 fs, 0.8 to 2.2% at 2.5 fs and 0.1 to 2.0% at 1.25 fs.

**The bath reads the sites, and the count hears rigid motions.** The sites' speeds between two looks are chords of
each water's turning, and a part of their heat is no motion of a rigid water. The four motions' own heats, row 0 of
the count's sums, add to 0.36% less than the bath's reading at 5 fs, 0.09% less at 2.5 fs and 0.02% less at 1.25 fs.
`u_heat(4)` holds the springs' part alone. Counted at the motions' own heat over `u_heat(4)`, on trial, the three
steps read 2.5775, 2.5960 and 2.5955 kJ/mol, 0.71% apart at the most.

## Foretold and read

| number | said before any run | its bar | read |
|---|---|---|---|
| FS1 read 5 over the pushes, each motion, 5 fs | −1.0 to +1.0% | 1.5% | +1.03, −0.44, +0.12, −0.26%: the bar met; travel 0.03 past the range |
| FS2 the places' heat under a bath of 300 K, 5 fs | 293.5 to 296.0 K | 1.5 K from 294.7 | 295.29 K: met |
| FS3 the count at 5, 2.5 and 1.25 fs, kJ/mol | 2.53 to 2.59 each | every pair within 1% | 2.569, 2.594, 2.595 on 120 ps: the bar met at 0.99%; two stand 0.004 and 0.005 past the range |
| FS4 right over read, the liquid's free energy, 250 to 320 K | −4.7 to −5.3% | its error under 0.5% | −4.92 to −5.07% on six rows, each ± 0.01 or 0.02%: met |
| FS5 the same in ice at 220 K | −4.5 to −5.5% | its error under 0.5% | −5.14 ± 0.03%: met |
| FS6 a count on 1,200 waters | 1.1 to 1.3 ms | 2 ms, the median of five | 1.16 to 1.44 ms on four runs: met |
| FS7 the counted sheet restated: density at 300 K under the classical | 1.82 ± 0.13% | beside 2.00 | 1.73 ± 0.14% |
| FS8 the same: the heat of boiling at 300 K under the classical, kJ/mol | 7.75 ± 0.08 | beside 8.12 | 7.71 ± 0.04 |
| FS9 the same: the melting under the classical, K | 30 ± 4 | beside 31.4 | 30.4 ± 4.2 |

FS4, FS5 and FS7 to FS9 are on trial. FS7 to FS9 have no bar, and each stands inside the error that was said.

## The rows heard again

`s5c_runs/rows.json` holds the rows heard again by both counts, the function and the pass's 102 rows, each as S5n read
it and as it is restated. `s5c_runs/restated.txt` is the restated sheet's whole reading, and `s5c_runs/sheets.txt`
holds its rows beside eight other sheets'.

**15 units of the pass are walked again, each the pass's by its calls, its steps, its digests and every number of its
35 rows.** They are ice at 60 K at sides of 21.3, 21.9 and 22.5 Å and at 240 K at 21.9, 22.5 and 23.1 Å, one laying's
ice at 40, 80, 160 and 220 K, one laying's liquid under its steam from 250 to 500 K, the boxes laid at 0.03 to 0.65
g/cm³, and the box laid at 1.04. A sixteenth unit, the box laid at 1.07 with half of the pass's time a reading, is not
the pass's walk, and its two rows serve the function alone.

**67 rows are not heard again.** They are the boxes laid at 0.78 to 1.00 and at 1.07 g/cm³, the slabs of liquid and
steam, the ice cells, the other columns of ice at 60 and 240 K, and the other three layings of ice and of the liquid.
The function restates them.

## The cost

A count under the walk's step is 1.16 ms on 1,200 waters and a take 0.69 ms, the medians of five processes. Beside
other programs three more runs read 1.24, 1.25 and 1.44 ms, and 0.73 to 0.77 ms. S5n's count is 1.1 ms
(`S5N_RESULTS.md`). The gate with no walk takes 35 s of a processor, and 6 s with the cost left out.

## The planted faults

`node plants5c.mjs`: 9 of 9 caught, the module with no fault green. 3 stand in the step, 3 in the weigh, 2 at a step
of zero and 1 in `u_step`. Red by test with no walk: G3 2, G4 9, G5 5, G6 6. With the kept walks,
`--walks DIR s5c_runs/heard120.json`, each fault weighs the sums that the module with no fault heard: G1 3, G2 4, G3
2, G4 9, G5 5, G6 6. One term short and two move no bit of the pins, so the sums' fault is planted three terms short.

## What is not done

- 67 of the pass's 102 rows are not heard again, and the spectra of the pass are not kept.
- What the spring's weight leaves is read in the liquid at 300 K alone. No test reads it in ice or in steam.
- No pass is walked at 2.5 fs, where the count stands 0.04% from the one at 1.25 fs.
- The sheet's chain keeps its table of the walk's temperature. `u_heat(4)` gives each row its own.
- A beat of several steps is not counted. Under `m` over 1 the parts looked at once a beat carry another step
  (`LOOKS.md`).

## Not claimed

Nothing of real water. `u_heat(4)` holds the springs' part of the bath's reading and not the chords' part, 0.36% at 5
fs and 300 K. The count is the count of the classical walk's motions, and the structure's own answer to it is not in
it: the spread walk (S5g) and the ring of copies (S5i) hold that.
