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

## Not done

Tasks 1 and 3 wait for the walks. Tasks 4 and 5 are not begun.
