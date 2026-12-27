# Line hot (machine 4): the critical point's reading, issue #552

Branch `claude/water-runs-4`. Everything of this line stands in `engine/kernel/water_runs/hot/`. No kernel text is
written. The module is law 7's with the book and the count, built by `build_s5n.sh FILE "" s5v --law DIR` from
`node row5s.mjs fold DIR`, with wasm-tools 1.264.0: sha256 `05f5b9df…`, the digest of the pass on main.

## What is built

| file | what it does |
|---|---|
| `slab5h.mjs` | walks one slab of law 7's liquid beside its steam, as `press5v.mjs` walks W2, with a head of 8 Å a cell |
| `read5h.mjs` | reads a slab's two densities by its profile, real water's two densities, and the universal law |
| `gate5h.mjs` | the one gate, H1 to H7 |
| `plants5h.mjs` | 13 planted faults, each an edit of `read5h.mjs` read by the whole gate |

## Readings so far

| test | bar | reading | |
|---|---|---|---|
| H1 real water's two densities (IAPWS-95) | push and Gibbs energy within 1e-9; one atmosphere within 0.1% | 5.0e-14; 0.101324 MPa at 373.124 K | met |
| H2 the universal law on real water at 590, 610, 625, 635 K | within 3 K of 647.096 K | 646.52 K, 0.57 K under | met |
| H3 a declared law | 1e-9; the stated error 0.7 to 1.4 of the scatter | 9.3e-16; 1.12 | met |
| H4 a declared slab's profile | 1e-7; 3 errors under scatter | 8.9e-16; within 1 error | met |
| H5 a bin's density | 1e-12 | exact | met |
| H6, H7 the walked slabs | | the slabs are walking | |

The planted exponent 0.5 turns H2 red. Ten of the 13 faults are caught with no slab read. The other three are
faults of the slabs' reading and wait for the slabs.

## Bars written before the reads

- Task 3, foretold on the leading machine: law 7's classical critical temperature lies between 640 and 660 K. Over
  665 K counts against the walk.
- H7, twice the molecules at 625 K: both densities and the push within 3 combined errors of the slab of 5 cells.
- H8, task 4, the hold: the held function's critical temperature stands within 3 K of the slabs', or within one
  error of the slabs' where that error is over 3 K. Its critical pressure and density stand within 2 of the slabs'
  errors. A planted fault leaves the critical point out of the hold.
- Task 5, W3: the error of the vapour's conduction under 10% of it, the bar of main. Four columns are walked for
  2,500 ps each, mixed for 15, 16, 17 and 18 ps, where main's one column was read for 400 ps. Foretold from main's
  31% over 400 ps: 6% over 10,000 ps.

## The hold, as it is built

`hold5h.mjs readings` adds three things to main's classical readings, and the builder and its fit stand byte for
byte. `T0` is the slabs' critical temperature. The four hot slabs join the fit. Three boxes at the critical
temperature, at 0.9, 1 and 1.1 of the critical density, are each pushed with the critical pressure.

The builder gives main's `sheet5v.json` back byte for byte from `s5s_runs/press/readings.json`. `press5v.mjs
readings` forms those readings again from the tree's own units, every key the same but `B`, steam's pairs, which
`virial5s.mjs` adds.

## Not done

Tasks 1 and 3 wait for the walks. Task 4 waits for task 3. Task 5's columns are queued behind the slabs.
