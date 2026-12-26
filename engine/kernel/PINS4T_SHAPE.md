# kernel/pins4t.json: the shape (written by `crates/holon-kernel-ref/examples/pin4t.rs`)

One JSON object, written by hand (no serde). An f64 is the string `"0x"` and the 16 lowercase hex digits of its bits.
A digest is the same form over its u64. `H` below means such a string. A whole number is a JSON number. Arrays keep
the order given. The contract is `engine/kernel/briefs/THIRD.md`, B2 and B8. `gate4t.mjs` reads the file: T1 makes
every call and compares every field.

```
{ "few":    [ R x 13 ],  "two":    [ R x 16 ],  "rows": [ R x 32 ],
  "waters": [ R x 44 ],  "bent":   [ R x 5 ],   "refuse": [ R x 44 ],
  "calls":  { "few": [ K x 13 ], ... the same six names, a call for every record } }
```

A script starts on a fresh module, and each of its scenes at `t_init`. A record is written after every call: 154
records in all.

## K, a call

`[ export, argument, ... ]`. A whole number stands as it is and an f64 as H. Lengths are in bohr.

```
["t_init"]
["t_atom", side, z, a, H, H, H]       the molecule, 0 to 2; the charge, the nucleons, x, y, z
["t_solve"]                           the seven parts
["t_bend"]                            side 0 at rest and in six fields
```

`refuse` holds a NaN, `0x7ff8000000000000`, and an endless number, `0x7ff0000000000000`, as arguments, and the sides
3 and −1.

## R, the record after a call: 40 fields

| place | field | read by | what it is |
|---|---|---|---|
| 0 | return | the call | `t_atom`: the nucleus's index in its molecule, or −1. The solves: 1 or 0. `t_init`: 0 |
| 1 | atoms | `t_atoms` | the nuclei that stand, the three molecules' together |
| 2 | electrons | `t_electrons` | the electrons of their words |
| 3 | orbitals | `t_orbitals` | the functions of the three molecules together |
| 4 | sweeps | `t_sweeps` | the mean field's sweeps of the last call, every part's together |
| 5 | turns | `t_turns` | the amplitudes' turns of the last call, every part's together |
| 6 | refusals | `t_refusals` | the refused calls since `t_init` |
| 7 | why | `t_why` | the code of the last refused call, 1 to 8 or 10 (B2), 0 for none |
| 8 to 14 | the mean field's energies | `t_mean(0)` to `(6)` | of A, B, C, AB, AC, BC, ABC, in hartree (H each) |
| 15 to 21 | the energies | `t_energy(0)` to `(6)` | the same seven by coupled cluster, in hartree (H each) |
| 22 | third | `t_third` | `ABC − AB − AC − BC + A + B + C`, left to right, in hartree (H) |
| 23 to 25 | the bending | `t_alpha(0)` to `(2)` | of side 0 along x, y and z, in cubic bohr (H each) |
| 26 | resid | `t_resid` | the largest residual a part of the last call ended with, under `2^-30` (H) |
| 27 to 39 | stage 0 to 12 | `t_stage(k)` | the FNV-1a 64 of a stage's bytes (H each) |

- Fields 3 and 8 to 22 are those of the last `t_solve` that stood, 23 to 25 those of the last `t_bend` that stood, 4,
  5 and 26 those of the later of the two. Each is 0 before its call stands. A refused call leaves them all.
- A part with a side that has no nucleus is the part without that side. A part with no nucleus has the energy 0.
- A reader past its last place gives 0, and `t_stage` past stage 12 the digest of no bytes.

## The stages

A digest runs over the stage's little-endian f64, low address first, from its first number to its last. A stage that
the last call did not reach has no bytes, and its digest is the FNV's own start, `0xcbf29ce484222325`. Stages 0 and 1
are over the functions of every side the call reads. The others are the last part's: of `t_solve` the last part with
no empty side, of `t_bend` side 0 in the last field. In stages 6 to 12 the numbers of the last turn stand.

| stage | what | numbers | at three waters |
|---|---|---|---|
| 0 | eight packed triangles: overlap, kinetic energy, the pull a side, the moments of x, y, z | `8·SP` | 1,856 |
| 1 | the repulsion over the functions, a row a pair | `NP·SP` | 53,592 |
| 2 | the part's orbitals, a row an orbital, lowest first; then the levels | `(n + 1)·st` | 484 |
| 3 | the repulsion over the orbitals, a row a pair | `np·sp` | 53,592 |
| 4 | the singles | `ms` | 90 |
| 5 | the doubles, `[ia][jb]` | `m·ms` | 8,100 |
| 6 | the residual of the singles, then of the doubles | `(m + 1)·ms` | 8,190 |
| 7 to 10 | `Y`, `X`, `Z` and `S` of a turn, `[ia][jb]` | `m·ms` each | 8,100 each |
| 11 | `W`, a row a pair `i ≥ j` of filled orbitals | `(o(o + 1)/2)·os` | 27,120 |
| 12 | the two ladders, the same rows | `(o(o + 1)/2)·vs` | 4,320 |

`NP` is the pairs of the functions of all sides and `SP` that number rounded up to even. `n` is the part's functions,
`o` its filled orbitals, `v = n − o` its empty ones, `np = n(n + 1)/2`, `m = o·v`; `st`, `sp`, `ms`, `os` and `vs` are
`n`, `np`, `m`, `o²` and `v²` rounded up to even. The head of `triple4.rs` writes the equations that name `Y` to `W`.

A call refused with code 5, 6 or 10 leaves the stages of the call before it. One refused with code 7 at its first part
leaves stages 0 and 1. One refused with code 8 by the turns of a part leaves that part's thirteen.

## The scripts

| script | records | what it holds |
|---|---|---|
| `few` | 13 | three H2, 4 bohr apart; H2 beside helium, which has no empty orbital, and no third molecule |
| `two` | 16 | two HF and H2, as laid and turned |
| `rows` | 32 | three HF in a row, head to tail, 2.6, 2.8, 3.0 and 3.5 angstrom from one to the next |
| `waters` | 44 | three waters in a ring, in a row, as ice holds them, and 16 bohr from one to the next |
| `bent` | 5 | one water bent along x, y and z |
| `refuse` | 44 | the nine codes; H2 solved and bent; nine hydrogens, and a tenth |

A scene of `m` nuclei takes `m + 2` records: `t_init`, a `t_atom` a nucleus, and `t_solve` or `t_bend`.
