# kernel/pins4g.json: the shape (written by `crates/holon-kernel-ref/examples/pin4g.rs`)

One JSON object of two groups. The contract is `engine/kernel/briefs/LAG.md`, B2 to B6. The module is
`kernel_s4g.wasm`, and the referee `lim4/lag4.rs` on `lim4.rs` within S4w's limits.

```
{ "calls":   { "h2": [ K, ... ], "water": ..., "meet": ..., "exchange": ..., "sides": ..., "far": ...,
               "three": ..., "refuse": ... },
  "records": { the same names, a record R for every call } }
```

A script starts on a fresh module. `K` is a call: the export, then its arguments, a whole number as it is and an f64
as its bits, `"0x..."`. A record stands after every call, 22 fields:

| field | what it is | read by |
|---|---|---|
| 0 | what the call returned, 0 where it returns nothing | the call |
| 1 to 6 | atoms, electrons, the last solve's functions, solves, refusals, the last refusal's code | `e_atoms`, `e_electrons`, `e_orbitals`, `e_solves`, `e_refusals`, `e_why` |
| 7, 8 | the nuclei of the last `g_lag`; the solves of the last `g_lag` or `g_body` | `g_nuclei`, `g_solves` |
| 9 | the last solve's energy, hartree | `e_energy` |
| 10 | the step, bohr | `g_size` |
| 11 | the last `g_meet`'s determinant | `g_det` |
| 12 | the lag of the last `g_lag` by the masses that stand, hartree | `g_energy` |
| 13 to 15 | the squares of the slope of the last `g_body` along x, y and z, 1/bohr² | `g_whole` |
| 16 | the electrons' kinetic energy, hartree, after `e_solve`, `g_lag` or `g_body` that returned 1; else 0 | `g_kinetic` |
| 17 | the digest of the last solve's orbitals | `b_stage(4)` |
| 18 to 21 | the digests of the overlap of two places, the kept orbitals, the square after the determinant's steps, and `part` | `g_stage(0)` to `g_stage(3)` |

An f64 is its bits and a digest is FNV-1a 64, both as `"0x"` and sixteen digits.
