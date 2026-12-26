# kernel/pins4p.json: the shape (written by `crates/holon-kernel-ref/examples/pin4p.rs`)

One JSON object, written by hand (no serde). An f64 is the string `"0x"` and the 16 lowercase hex digits of its bits.
A digest is the same form over its u64. `H` below means such a string. A whole number is a JSON number. Arrays keep
the order given. The contract is `engine/kernel/briefs/PAIR.md`, B3 and B9. `gate4p.mjs` reads the file: P1 makes
every call and compares every field.

```
{ "small":   [ R x 43 ],  "waters": [ R x 8 ],  "far": [ R x 6 ],
  "swapped": [ R x 24 ],  "refuse": [ R x 74 ],
  "calls":   { "small": [ K x 43 ], ... the same five names, a call for every record } }
```

A script starts on a fresh module, and each of its pairs at `p_init`. A record is written after every call: 155
records in all.

## K, a call

`[ export, argument, ... ]`. A whole number stands as it is and an f64 as H. Lengths are in bohr.

```
["p_init"]
["p_atom", side, z, a, H, H, H]       the molecule, 0 or 1; the charge, the nucleons, x, y, z
["p_solve", depth]                    1, 2 or 3; under 1 it is 1, past 3 it is 3
```

`refuse` holds a NaN, `0x7ff8000000000000`, and an endless number, `0x7ff0000000000000`, as arguments, and the sides
2 and −1.

## R, the record after a call: 26 fields

| place | field | read by | what it is |
|---|---|---|---|
| 0 | return | the call | `p_atom`: the nucleus's index in its molecule, or −1. `p_solve`: 1 or 0. `p_init`: nothing, so 0 |
| 1 | atoms | `p_atoms` | the nuclei that stand, the two molecules' together |
| 2 | electrons | `p_electrons` | the electrons of their words |
| 3 | strings | `p_strings` | the ways one spin's electrons stand in the pair's orbitals |
| 4 | determinants | `p_dets` | that number squared |
| 5 | passes | `p_passes` | the passes of the pair's Hamiltonian over a state: the product's, those with no crossing, those of all |
| 6 | refusals | `p_refusals` | the refused calls since `p_init` |
| 7 | why | `p_why` | the code of the last refused call, 1 to 10 (B3), 0 for none |
| 8, 9 | E_A, E_B | `p_energy(0)`, `(1)` | each molecule alone, its nuclei's repulsion in it, in hartree (H each) |
| 10 | E_es | `p_energy(2)` | the two clouds as they stand, in hartree (H) |
| 11 | E_HL | `p_energy(3)` | the product made antisymmetric, in hartree (H) |
| 12 | E_no | `p_energy(4)` | the lowest state with no crossing, in hartree (H) |
| 13 | E | `p_energy(5)` | the lowest state of all, in hartree (H) |
| 14 to 17 | the four steps | `p_step(0)` to `(3)` | `E_es`; `((E_HL − E_A) − E_B) − E_es`; `E_no − E_HL`; `E − E_no`, in hartree (H each) |
| 18 | resid | `p_resid` | the length of the residual that ended the last solve, in hartree, under `2^-18` (H) |
| 19 | norm | `p_norm` | the length of the product under the metric (H) |
| 20 to 25 | stage 0 to 5 | `p_stage(k)` | the FNV-1a 64 of a stage's bytes (H each) |

- Fields 3 to 5 and 8 to 19 are those of the last solve that stood, and 0 before one does. A refused call leaves them.
- An energy and a step past the depth are 0, and field 18 is 0 at depth 1. The product's pass is field 5's first, so
  at depth 1 it is 1.

## The stages

A digest runs over the stage's little-endian f64, low address first, from its first number to its last. The head of
`pair4.rs` lays out the numbers of each. A stage that the last solve did not reach has no bytes, and its digest is
the FNV's own start, `0xcbf29ce484222325`.

| stage | what | numbers |
|---|---|---|
| 0 | the triangle, a row an orbital of the second molecule | `nb·st` |
| 1 | the one-electron numbers over the pair's orbitals, then the repulsion over them | `(np + 1)·sp` |
| 2 | the one-spin matrix, a row a string, its entries alone | `ns·ne` |
| 3 | the product, a packed half over the members | `row(n0)` |
| 4 | the lowest state with no crossing, a packed half over the members | `row(n0)` |
| 5 | the lowest state of all, a packed half over every string | `row(ns)` |

`n` is the pair's orbitals, `nb` the second molecule's, `np = n(n + 1)/2` the pairs of orbitals; `st` and `sp` are `n`
and `np` rounded up to even. `k` is the electrons a spin, `ns` the strings, `n0` the members, and
`ne = 1 + k(n − k) + C(k, 2)·C(n − k, 2)`. Row `i` of a packed half starts at
`row(i) = 2·floor((i + 1)/2)·(floor(i/2) + 1)` and holds `i + 1` numbers, then a 0 where that count is odd. At two
waters the six are 98, 11,236, 311,311, 97,682, 97,682 and 502,002 numbers.

A solve refused with code 5, 6 or 9, or with 10 for an electron without its pair, leaves the stages of the solve
before it. A solve refused for a molecule alone, or with code 7, leaves none. One refused with code 8 by the pair
leaves those it laid.

## The scripts

| script | records | what it holds |
|---|---|---|
| `small` | 43 | H2 beside H2 at 3, 4 and 6 bohr and across it; HF with H2; two HF; water with H2; each at depth 3 |
| `waters` | 8 | two waters at `linear_R2.9`, at depth 3: 1,001 strings, the largest table |
| `far` | 6 | H2 and HF 40 bohr apart, at depth 3 |
| `swapped` | 24 | HF with H2 as in `small`; its sides exchanged; moved; turned; each at depth 3 |
| `refuse` | 74 | the ten codes; two H2 at depths 0, 2 and 9; ten hydrogens beside H2 at depth 1, the most members |

A pair of `m` nuclei takes `m + 2` records: `p_init`, a `p_atom` a nucleus, `p_solve`.
