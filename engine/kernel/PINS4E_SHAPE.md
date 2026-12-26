# kernel/pins4e.json: the shape (written by `crates/holon-kernel-ref/examples/pin4e.rs`)

One JSON object, written by hand (no serde). An f64 is the string `"0x"` and the 16 lowercase hex digits of its bits.
A digest is the same form over its u64. `H` below means such a string. A whole number is a JSON number. Arrays keep
the order given. The contract is `engine/kernel/briefs/EXACT.md`, B3 and B10. `gate4e.mjs` reads the file: X1 makes
every call and compares every field.

```
{ "atoms":  [ R x 30 ],  "pairs": [ R x 784 ],  "many":   [ R x 33 ],
  "turned": [ R x 20 ],  "bent":  [ R x 6 ],    "refuse": [ R x 45 ],
  "calls":  { "atoms": [ K x 30 ], ... the same six names, a call for every record } }
```

A script starts on a fresh module, and each of its molecules at `e_init`. A record is written after every call: 918
records in all.

## K, a call

`[ export, argument, ... ]`. A whole number stands as it is and an f64 as H. Lengths are in bohr.

```
["e_init"]
["e_atom", z, a, H, H, H]             the charge, the nucleons, x, y, z
["e_solve"]
["e_bent", za, aa, zb, ab, H, H]      the centre, an arm's end, x0, z0
```

`refuse` holds a NaN, `0x7ff8000000000000`, and an endless number, `0x7ff0000000000000`, as arguments.

## R, the record after a call: 30 fields

| place | field | read by | what it is |
|---|---|---|---|
| 0 | return | the call | `e_atom`: the nucleus's index or −1. `e_solve`, `e_bent`: 1 or 0. `e_init`: nothing, so 0 |
| 1 | atoms | `e_atoms` | the nuclei that stand |
| 2 | electrons | `e_electrons` | the electrons of their words |
| 3 | orbitals | `e_orbitals` | 1 for hydrogen and for helium, 5 for each of the other eight |
| 4 | determinants | `e_dets` | the strings of one spin times the other's |
| 5 | passes | `e_steps` | the passes of the Hamiltonian over a vector, the closing one counted |
| 6 | solves | `e_solves` | the solves that stood since `e_init`, those inside `e_bent` counted |
| 7 | refusals | `e_refusals` | the refused calls since `e_init` |
| 8 | why | `e_why` | the code of the last refused call, 1 to 9 (B3), 0 for none |
| 9 | energy | `e_energy` | the lowest state's energy and the nuclei's repulsion, in hartree (H) |
| 10 | repulsion | `e_repulsion` | the nuclei's repulsion, in hartree (H) |
| 11 | resid | `e_resid` | the length of `Hx − Ex` at the closing pass, in hartree, under `2^-36` (H) |
| 12, 13, 14 | dipole | `e_dipole(0)`, `(1)`, `(2)` | x, y and z about the origin, in e bohr (H each) |
| 15 | trace | `e_trace` | the density against the overlap: the count of electrons (H) |
| 16, 17 | arm x, arm z | `e_arm_x`, `e_arm_z` | where an arm ends, `(±x, 0, z)` from the centre, in bohr (H each) |
| 18, 19 | slope x, slope z | `e_slope(0)`, `e_slope(1)` | the last slopes of the energy, in hartree a bohr (H each) |
| 20 | charge | `e_charge` | the charge of an arm's end, `μ_z / (2z)`, in e (H) |
| 21 to 29 | stage 0 to 8 | `e_stage(k)` | the FNV-1a 64 of a stage's bytes (H each) |

- Fields 16 to 20 are 0 from `e_init` until an `e_bent` stands.
- Fields 3 to 6 and 9 to 15 are those of the last solve that stood, and 0 before one does. A refused `e_solve` leaves
  them. A refused `e_bent` leaves those of its own last solve that stood.

## The stages

A digest runs over the stage's little-endian f64, low address first, from its first number to its last. The head of
`exact4.rs` lays out the numbers of each. A stage that the last solve did not reach has no bytes, and its digest is
the FNV's own start, `0xcbf29ce484222325`.

| stage | what | numbers |
|---|---|---|
| 0 | the Boys table, then the shells of the ten elements | 7,074, the same after every call |
| 1 | the pairs of Gaussians | by the shells |
| 2 | overlap, kinetic energy, attraction and the three moments over the basis | `6·sp` |
| 3 | the repulsion over the basis | `np·sp` |
| 4 | the orbitals, a row an orbital | `n·st` |
| 5 | the one-electron numbers over the orbitals, then the repulsion over them | `(np + 1)·sp` |
| 6 | the first spin's matrix, the second spin's, the diagonal | `nas·sta + nbs·stb + nas·stb` |
| 7 | the state, a row a string of the first spin | `nas·stb` |
| 8 | the density over the basis | `sp` |

`n` is the orbitals and `np = n(n + 1)/2` their pairs. `nas` and `nbs` are the strings of the two spins. `st`, `sp`,
`sta` and `stb` are `n`, `np`, `nas` and `nbs`, each rounded up to even.

## The scripts

| script | records | what it holds |
|---|---|---|
| `atoms` | 30 | the ten elements alone, hydrogen to neon, each at the origin |
| `pairs` | 784 | hydrogen's pair at the 192 knots of S4's slot 1; then LiH, HF, N2 and C2 |
| `many` | 33 | BeH2, CH2, NH2, NH3, CH4, and water at the engine's pin, which is the last record |
| `turned` | 20 | that water as it is, moved, turned, and with its hydrogens exchanged |
| `bent` | 6 | the shape of water from (1.5, 1.0) and from (1.4, 1.3), and of NH2 from (1.5, 1.0) |
| `refuse` | 45 | the nine codes, by `e_atom`, `e_solve` and `e_bent`; then ten hydrogens, which fill every limit |

A molecule of `k` nuclei takes `k + 2` records: `e_init`, an `e_atom` a nucleus, `e_solve`. A shape takes two.
