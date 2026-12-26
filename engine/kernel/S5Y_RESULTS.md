# S5y results: the law grown on the pairs its own walk visits

Built in build mode from its brief, `engine/kernel/briefs/GROWN.md`; no stake. The module
`engine/kernel/kernel_s5y.wasm` (`build_s5y.sh`; 287,876 bytes, 0 imports, 1,387 pages, sha256
`52e02ab25ddcf9a26536b50175aaf441c230ed102868d5b292888c6dd0545517`) is the crossing's module with a fork of its water
text, two hand-written fragments, the contact's function `src_s5y/9p_poly5.wat` and its fit `src_s5y/9q_fit5y.wat`,
and the map of the pairs, `src_s5y/9r_map5y.wat`, which `map5y.rs` writes from the pairs the kernel solved,
`map5y.json`.

## The finding

**The law stands 0.27 kJ/mol from the exact answer at pairs its own walk visits, before it saw them.** 600 molecules
walk 30 ps under law 3. The loop draws 60 pairs of the last ten frames, twelve a shell of the oxygens' distance, and
`kernel_s4p.wasm` solves them after. The miss is 0.267 kJ/mol, the root mean square, a ninth of `kT`, and 0.78 at the
most. Law 2, the crossing's, misses the same 60 by 2.52, and by 13.50 at the most. Two builds before this one, their
numbers within a millionth of it, walked otherwise and read 0.276 and 0.282, and 0.63 and 1.23 at the most
(`s5y_runs/out/walks_before.txt`).

| the oxygens, Å apart | pairs | the exact energy, the mean, kJ/mol | law 3 misses by | law 2 misses by |
|---|---|---|---|---|
| under 2.75 | 12 | −10.9 | 0.37 | 5.38 |
| 2.75 to 3.1 | 12 | −12.7 | 0.34 | 1.37 |
| 3.1 to 3.6 | 12 | −4.1 | 0.29 | 0.96 |
| 3.6 to 4.5 | 12 | −0.4 | 0.13 | 0.16 |
| 4.5 to 6.0 | 12 | −0.2 | 0.09 | 0.06 |

**Pairs of other walks read the same.** Three walks on trial visited 78 more, and no fit holds them
(`s5y_runs/trial/after.json`). Law 3 misses them by 0.29, and by 1.64 at the most; law 2 by 1.49 and 5.35.

**It names the places it knows least.** `y_doubt` picks twelve of 6,000 pairs placed at random, nine of them with the
oxygens under 2.75 Å. Solved after, they stand 0.82 kJ/mol from law 3, and 1.46 at the most. Law 2 misses them by
14.2, and by 44.5 at the most.

**One function carries all that the field and the walls leave of a pair.** It is a function of a hydrogen's contact
with an oxygen, 34 monomials times four powers, added over a pair's four contacts. None of its 136 numbers is typed.
Law 3 has no sites of a crossing, no columns of contacts and no blend between them.

**One call fits it, in 34 ms.** `y_fit` reads 456 pairs that the kernel solved, tries seven rates with six ridges
each, and keeps the place that reads a left-out pair best. The round closes in the kernel: a walk, its pairs, their
exact answers, the next law.

**The step is 2.5 fs again, four times law 2's.** No contact hands over to the next, so the force has no sharp turn,
and the energy does not drift: over eight walks of 40 ps its slope is 0.04e-4 ± 0.37e-4 kJ/mol a molecule a ps. A step
of 1,200 molecules takes 10.1 ms on one thread, 0.74 of law 2's 13.8, and a picosecond under a fifth of law 2's. The
contact's function takes 1.3 ms of the step.

**The pair has one floor.** Twelve descents from random places end together, the oxygens 2.786 Å apart, at
−21.07 kJ/mol with the field's cut. Without the cut law 3 reads the map's lowest pair, 2.784 Å, at −21.61 with that
pair left out of its fit, and law 2 at −24.16; the exact answer is −21.76. At the pair S5x holds out the exact answer
is −7.21. Law 3 reads −7.40 there with the pair left out, and law 2 −13.99.

## The fit

The rate is 0.5 a bohr and the ridge 1e-7. An error times its pair's weight, which falls with the energy over 0, is
0.247 kJ/mol at the pairs and 0.433 on a pair left out; at the 282 bound pairs, of weight 1, it is 0.319 left out. The
last two columns hold the plain miss at the pairs themselves, kJ/mol. Law 2 is fitted on 64 of the engine's 65.

| where the pairs come from | pairs | left out, weighted | law 3 | law 2 |
|---|---|---|---|---|
| the engine's record | 65 | 0.362 | 0.72 | 5.51 |
| visited under earlier laws | 80 | 0.434 | 0.62 | 32.95 |
| most doubt | 160 | 0.565 | 0.86 | 17.61 |
| before a fall | 30 | 0.280 | 0.64 | 6.72 |
| the law's lowest | 1 | 0.151 | 0.12 | 2.40 |
| visited by the law | 120 | 0.266 | 0.19 | 1.80 |

The trial placed the 456 pairs, and `kernel_s4p.wasm` solved each again, within 4.7e-7 hartree of the trial.

## The tests

`PATH` holds `wasm-tools`. `node gate5y.mjs`, 8 of 8. Y0 is
`cargo test --release -p holon-kernel-ref --test kernel5y_ref`, 5 of 5. The pins of S5x, S5l and S5k keep their bytes.

| test | reading |
|---|---|
| Y0 the referee | its fitted values are a QR's within 3.8e-11 hartree; three pairs left out read as in a fit without each, within 9.4e-13; the force is the energy's slope within 3.9e-11 hartree a bohr; the pins are what it computes |
| Y1 bits | equal to the referee's pins at 2,369 records of seven scripts, and at every byte the fit writes |
| Y2 nothing moved | the fragments are the listed bytes; the fork is the crossing's 115 forms with the brief's two edits and one rule more; S5x's gate on this module is green but for T8, which holds S5x's own memory and exports |
| Y3 the fit | in the gate's own arithmetic, over 1,489 contacts, the slope at the 136 numbers is within 2.4 roundings of its terms; no other of the 42 places reads a left-out pair better; the left-out errors are the gate's within 6.6e-12 hartree |
| Y4 the walks' pairs | the first 336 pairs' numbers read the last 120 within 0.301 kJ/mol, 1.31 at the most; the bar is 0.61 |
| Y5 the force | at 514 pairs the eighteen forces are the slope of the kernel's energy within 3.2e-9 kJ/mol an Å, at most 0.49 of the bar, and sum to 4.1e-13 at most |
| Y6 no hole | the least of 1,000 pairs a shell from 1.8 to 2.4 Å by 0.1: 158.9, 91.5, 54.5, 30.1, 14.2 and 7.4 kJ/mol; twelve descents end in one place |
| Y7 refusals and regime | 50 of 76 calls are refused as listed and leave the digests and the tables; no import, 184 exports, memory `1387 1387`, no relaxed or fused instruction |
| Y8 cost | under the bars of FY1 and FY2; a step of law 2 takes 0.96 to 1.04 of its time on the crossing's module |

## The first measurements

`node grow5y.mjs --fit --walk --drift --step`; the readings stand in `s5y_runs/out/`, with those of `--doubt 12`.
Times are seconds of processor, the medians of five processes. Thirteen such readings give FY1 from 0.72 to 0.74 and
FY2 from 32 to 38 ms.

| number | before any run | its bar | reading |
|---|---|---|---|
| FY1 the step of law 3 over law 2's | 0.8 to 0.9 | 1 | 0.74 |
| FY2 `y_fit` on 456 pairs | 0.1 to 0.3 s | 1 s | 0.034 s |
| FY3 the drift of law 3 at 2.5 fs over law 0's | inside its error | 1 | 0.70, both inside their errors |
| FY4 the miss on 60 pairs of a new walk | 0.3 to 0.4 kJ/mol | 0.61 | 0.267 |

FY3 is the slope of the energy a molecule, 600 molecules free after a bath at 300 K; the larger of a slope and its
error stands for it. Eight walks of 40 ps a law read −0.04e-4 ± 0.54e-4 kJ/mol a molecule a ps under law 0 and
0.04e-4 ± 0.37e-4 under law 3, the error from the walks' spread. One walk does not measure it. A walk's slope is up to
2.2e-4 either way under either law, and single walks of 40 ps read 0.65, 0.84 and 1.30 of the bar.

## The planted faults

`node plants5y.mjs`, 34 of 34 caught: 21 in the fit, 7 in the term, 4 in the law's row and the fork and 2 in the
files. The comparison of bits is red at 32, and alone at the rows past the last pair left as they stood. The force
alone finds the Out pair that writes, and the regime alone finds one page more.

## Owed upward

- **The basis.** The exact answers are those of STO-3G, and the law takes over all that it leaves out of real water.
  The solve of a pair owes a larger basis, and the same calls then make its law.
- **Three bodies.** The law adds pairs. What a third water adds is in no row of the map, and a solve of three owes it.
- **The bench.** On trial a slab of 600 molecules under this law thins at 300 K to 0.34 to 0.45 g/cm³ in its middle
  half. The heat capacities, the diffusivities and the front under law 3 are `briefs/ROW.md`'s to read.

## Open

- The weakest shell is the oxygens under 2.75 Å. `s5y_runs/out/pairs.json` holds the 456 pairs and the 60 of FY4, and
  a fit on all 516 reads a left-out pair within 0.408, weighted. The module's map is the 456.

## Not claimed

Nothing of real water. The molecule is rigid, and two act at a time. The function's form, its cut of 8 bohr, the
weights and the grid are declared. The 60 pairs are one walk's, the same number a shell, so 0.27 is no average over a
liquid's pairs. No constant of ice or of the liquid is read here.
