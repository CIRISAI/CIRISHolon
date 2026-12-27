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
`node row5s.mjs fold DIR`, `bash build_s5c.sh MODULE "" s5v --law DIR`, `node gate5c.mjs --walk MODULE --ps 120`.

| test | reading |
|---|---|
| G0 the referee | the pins are what it computes; `sin y/y` within 1.1e-16 and `cos y` within 1.7e-16 up to a quarter turn; one frequency within 0.21% of its closed forms, two within 0.09% |
| G1 the pushes | 240 waters of law 7, 10 ps at 5 fs under a bath of 300 K: read 5 stands +1.03%, −0.44%, +0.12% and −0.26% from the pushes for travel and the turnings about x, y and z; the bar is 1.5% |
| G2 three steps | @@G2 |
| G3 a step of zero | 396 records of the 5 scripts of `pins5n.json` are this module's by bits |
| G4 bits | equal to the referee's pins at 395 records of 4 scripts |
| G5 two frequencies | at 250 K under steps of 5, 2.5 and 1.25 fs every read, the widths, the heats and read 5 stand within 0.09% of the closed forms; the bar is 0.5% |
| G6 the rest | 9 calls of `u_step` are refused by their codes and move no byte; 199 exports, no import, memory `1613 1613`; 8 files of S5n and S5c are the bytes listed |

**G1 over the walk's whole length.** The gate reads the pushes at every take of every walk. Over 60 ps at 5 fs read 5
stands +0.36%, +0.58%, +0.57% and +0.07% from the pushes. With each motion's own heat of speeds in place of `u_heat`
times the places' heat the four stand +0.09 ± 0.15%, 0.00 ± 0.03%, −0.02 ± 0.03% and −0.16 ± 0.05%. So the frequency
`ω = (2/t)·sin y` is the pushes' own, and what is left is the heat that each motion holds in one part of 5 ps.

**S5n's own first order, on the same takes.** Read at the bath's heat and held to the bare pushes, read 3 of S5n
stands 3.0%, 4.1%, 3.8% and 5.1% over them at 5 fs, 0.6 to 1.8% at 2.5 fs and 0.1 to 2.1% at 1.25 fs.
