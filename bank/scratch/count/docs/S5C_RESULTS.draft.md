# S5c results: the count with the walk's step right

Built in build mode from its brief, `engine/kernel/briefs/STEP.md` (#546); no stake. The module
`engine/kernel/kernel_s5c.wasm` (`build_s5c.sh`; 295,414 bytes, 0 imports, 1,613 pages, sha256
`8404bfcf5793f48e87b8f8367051164aa4381a4ab41f454af735c21b9c89b53a`) is S5n's module with one fragment forked,
`src_s5c/9v_count5.wat`. S5n's module, sources and pins stand byte for byte.

**No number of the cube is moved by this build.** The counted sheet on `main` is S5n's. Its rows carry the step's
fault, and `COUNTED_RESULTS.md` holds them restated on trial.

## What it does

**It counts each spring at its own frequency.** A walk of step `t` swings a spring of frequency `ω` at the heard `W`,
with `ω = (2/t)·sin(Wt/2)`. S5n's weight takes `W` for the spring's own. S5c's takes `ω`.

**It cools each share.** The speeds that a take reads stand between two steps, and a spring's hold more heat there
than its places do, by `tan(y)/y` with `y = Wt/2`. Each share is multiplied by `y·cos y/sin y`, and each motion is
made whole again: travel 3, a turning 1.

**It reads the walk's own thermometer.** `u_heat(motion)` is the heat of that motion's speeds over the heat of the
soft motions' places. The whole's is the bath's reading over the places' own.

**The step is a word.** `u_start` writes the walk's own step. `u_step(t)` writes another, and a step of zero gives
S5n's reading by bits.

**It shows what the pushes show.** Read 5 is the first order that the walk's own pushes hold: the heard shares over
`ω²`, times the motion's heat.

## The tests

`PATH` holds `wasm-tools`. `node gate5c.mjs --no-walk` is the gate of every push, 4 of 4 with 791 records. G0 is
`cargo test --release -p holon-kernel-ref --test kernel5c_ref`, 6 of 6. G1 and G2 walk law 7 by hand:
`node row5s.mjs fold DIR`, `bash build_s5c.sh MODULE "" s5v --law DIR`, `node gate5c.mjs --walk MODULE`, 6 of 6.

| test | reading |
|---|---|
| G0 the referee | the pins are what it computes; `sin y/y` within 1.1e-16 and `cos y` within 1.7e-16 up to a quarter turn; one frequency within 0.21% of its closed forms, two within 0.09% |
| G1 the pushes | 240 waters of law 7, 10 ps at 5 fs under a bath of 300 K: read 5 stands +1.03%, −0.44%, +0.12% and −0.26% from the pushes for travel and the turnings about x, y and z; the bar is 1.5% |
| G2 three steps | 120 ps a step: the count adds 2.5693 ± 0.0064 kJ/mol at 5 fs, 2.5940 ± 0.0044 at 2.5 fs and 2.5950 ± 0.0071 at 1.25 fs; the pairs stand 0.95%, 0.99% and 0.04% apart; the bar is 1% |
| G3 a step of zero | 396 records of the 5 scripts of `pins5n.json` are this module's by bits |
| G4 bits | equal to the referee's pins at 395 records of 4 scripts |
| G5 two frequencies | at 250 K under steps of 5, 2.5 and 1.25 fs every read, the widths, the heats and read 5 stand within 0.09% of the closed forms; the bar is 0.5% |
| G6 the rest | 9 calls of `u_step` are refused by their codes and move no byte; 199 exports, no import, memory `1613 1613`; 8 files of S5n and S5c are the bytes listed |

**G2 missed its bar on 60 ps a step, and stands on 120 ps.** On 60 ps the three counts read 2.5668 ± 0.0058,
2.5836 ± 0.0056 and 2.5971 ± 0.0125 kJ/mol, 1.17% apart at the most. The brief names 120 ps a step for that, and the
gate walks it. The first 60 ps of each longer walk are the shorter walk's by bits. The bar is as it was written.

**The count at 5 fs stands 1% under the finer steps'.** The pairs with 5 fs read −0.95% and −0.99%, three of their
errors, and the two finer steps stand 0.04% apart. The second 60 ps alone read −1.25%, −0.81% and +0.44%. One
walk's count moves by 5% between its parts of 5 ps, 2.511 to 2.635 kJ/mol at 5 fs, so the errors, which are the
parts' scatter, hold no slow drift. The weight is a spring's, and this is what it leaves in the liquid at 5 fs. S5n's
count on the same walks, at the same heat of the places, stands 4.20% over the finer steps' at 5 fs, 1.17% at 2.5 fs
and 0.31% at 1.25 fs. So at 5 fs S5n stands 4.2% over, and S5c 1.0% under.

**G1 over the walks' whole length.** The gate reads the pushes at every take of the three walks. Over 120 ps read 5
stands +0.67%, +0.42%, +0.26% and +0.19% from the pushes at 5 fs, +0.68% to −0.38% at 2.5 fs and −0.06% to +0.24% at
1.25 fs. With each motion's own heat of speeds in place of `u_heat` times the places' heat, the four stand +0.27%,
+0.03%, 0.00% and −0.16% at 5 fs. So `ω = (2/t)·sin y` is the pushes' own frequency. What a part of 5 ps adds is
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
| FS4 right over read, the liquid's free energy, 250 to 320 K | −4.7 to −5.3% | its error under 0.5% | @@FS4 |
| FS5 the same in ice at 220 K | −4.5 to −5.5% | its error under 0.5% | −5.14 ± 0.03%: met |
| FS6 a count on 1,200 waters | 1.1 to 1.3 ms | 2 ms, the median of five | 1.16 ms: met |
| FS7 the counted sheet restated: density at 300 K under the classical | 1.82 ± 0.13% | beside 2.00 | @@FS7 |
| FS8 the same: the heat of boiling at 300 K under the classical, kJ/mol | 7.75 ± 0.08 | beside 8.12 | @@FS8 |
| FS9 the same: the melting under the classical, K | 30 ± 4 | beside 31.4 | @@FS9 |

FS4, FS5 and FS7 to FS9 are on trial: `COUNTED_RESULTS.md` holds the rows heard again and the sheet laid on them.

## The cost

`node gate5c.mjs --no-walk`, the medians of five processes, 1,200 waters: a count under the walk's step is 1.16 ms
and a take 0.69 ms. S5n's count is 1.1 ms (`S5N_RESULTS.md`). The gate without walks is 54 s of a processor, and with
its three walks of 120 ps 41 minutes.

## The planted faults

`node plants5c.mjs`, 9 of 9 caught, the module with no fault green: 3 in the step, 3 in the weigh, 2 at a step of
zero and 1 in `u_step`. Red by test without the walks: G3 2, G4 9, G5 5, G6 6. With the walks of 120 ps,
`--walks DIR FILE`, each fault weighs the sums that the module with no fault heard: G1 3, G2 4, G3 2, G4 9, G5 5,
G6 6. One term short and two move no bit of the pins, so the sums' fault is planted three terms short.

## Owed

- **The pass heard again by S5c.** The rows on `main` are S5n's. @@OWED
- **A pass at 2.5 fs, or the liquid's remainder at 5 fs.** At 2.5 fs the count stands 0.04% from the one at 1.25 fs.
- **The thermometer of each row.** `u_heat(4)` gives it from the row's own shares (`COUNTED_RESULTS.md`).
- **The register and the statements.** They are the lead's, with the sheet laid once on the pass heard again.
- **A beat of several steps.** Under `m` over 1 the parts looked at once a beat carry another step (`LOOKS.md`).

## Not claimed

Nothing of real water. The weight is a spring's: in the liquid at 5 fs it leaves 1% of the count, read from three
steps, and no test here reads what it leaves in ice or in steam. `u_heat(4)` holds the springs' part of the bath's
reading and not the chords' part, 0.36% at 5 fs and 300 K. The count is the count of the classical walk's motions
(#547). Ice's own reading is #548's.
