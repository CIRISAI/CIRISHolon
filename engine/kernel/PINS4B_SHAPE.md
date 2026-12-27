# kernel/pins4b.json: the shape (written by `crates/holon-kernel-ref/examples/pin4b.rs`)

One JSON object, written by hand (no serde). An f64 is the string `"0x"` and the 16 lowercase hex digits of its bits.
A digest is the same form over its u64. `H` below means such a string. A whole number is a JSON number. Arrays keep
the order given. The contract is `engine/kernel/briefs/WIDE.md`, B2 and B8. `gate4b.mjs` reads the file: Z1 makes
every call and compares every field.

```
{ "small":  [ R x 33 ],  "wide":  [ R x 33 ],  "bond": [ R x 18 ],  "turned": [ R x 29 ],
  "three":  [ R x 34 ],  "bent":  [ R x 5 ],   "shape": [ R x 5 ],  "refuse": [ R x 70 ],
  "calls":  { "small": [ K x 33 ], ... the same eight names, a call for every record } }
```

A script starts on a fresh module, and its first call names its space. A record is written after every call: 227
records in all.

## K, a call

`[ export, argument, ... ]`. A whole number stands as it is and an f64 as H. Lengths are in bohr, a field and its
slopes in atomic units.

```
["b_basis", k]                        0 is STO-3G, any other number aug-cc-pVDZ; it takes the nuclei away
["b_reach", k]                        0 the mean field, 1 second order, 2 CCSD, 3 CCSD(T); under 0 is 0, past 3 is 3
["b_field", H, H, H, H, H, H]         the field along x, y, z, then its slopes
["e_init"]  ["p_init"]  ["t_init"]
["e_atom", z, a, H, H, H]             the charge, the nucleons, x, y, z
["p_atom", side, z, a, H, H, H]       the molecule, 0 or 1
["t_atom", side, z, a, H, H, H]       the molecule, 0 to 2
["e_solve"]
["p_solve", depth]                    from 4 on each molecule is solved in the functions of both as well
["t_solve"]
["t_bend"]
["e_bent", za, aa, zb, ab, H, H]      the centre, an arm's end, x0, z0
```

`refuse` holds a NaN, `0x7ff8000000000000`, and an endless number, `0x7ff0000000000000`, as arguments, and the sides
−1, 2 and 3.

## R, the record after a call: 79 fields

A solve is one mean field with what follows it. A call makes one or more: `e_solve` 1; `p_solve` 3, and from depth 4
on 5; `t_solve` 7; `t_bend` 7, one after another; `e_bent` 11 a step and 11 at its end.

| place | field | read by | what it is |
|---|---|---|---|
| 0 | return | the call | an `atom`: the nucleus's index on its side, or −1; a solve: 1 or 0; any other: 0 |
| 1 | atoms | `p_atoms` | the nuclei that stand on every side |
| 2 | electrons | `p_electrons` | the electrons of their words |
| 3 | functions | `e_orbitals` | the functions of the last solve |
| 4 | solves | `e_solves` | the solves that stood since the init, a refused call's among them |
| 5 | refusals | `p_refusals` | the refused calls since the init |
| 6 | why | `p_why` | the code of the last refused call (B2), 0 for none |
| 7, 8 | steps 0, 1 | `b_steps(0)`, `(1)` | the last solve's steps: the mean field's, the amplitudes' |
| 9 | passes | `p_passes` | both, over all the solves of the last call |
| 10 to 37 | level j k | `b_level(j, k)` | solve `j`: the mean field, second order, CCSD, CCSD(T), hartree (H each) |
| 38 to 44 | energy j | `t_energy(j)` | solve `j` as far as the reach went, in hartree (H each) |
| 45 | third | `t_third` | `ABC − AB − AC − BC + A + B + C`, in hartree (H) |
| 46 | repulsion | `e_repulsion` | the nuclei against each other and in the field, in hartree (H) |
| 47 | resid | `e_resid` | the length of the filled-empty block, hartree, under `2^-30` (H) |
| 48 to 50 | dipole | `e_dipole(0)` to `(2)` | the mean field's, about the origin, in e bohr (H each) |
| 51 | trace | `e_trace` | the density against the overlap: the count of electrons (H) |
| 52, 53 | arm x, arm z | `e_arm_x`, `e_arm_z` | where an arm ends, `(±x, 0, z)` from the centre, in bohr (H each) |
| 54, 55 | slope x, slope z | `e_slope(0)`, `(1)` | the last slopes of the energy, in hartree a bohr (H each) |
| 56 | charge | `e_charge` | the dipole over `2z`, in e (H) |
| 57 | response 0 | `b_response(0)` | the dipole along z, in e bohr (H) |
| 58 to 60 | response 1 to 3 | `b_response(k)` | the bending along x, y, z, in bohr³ (H each) |
| 61 to 63 | response 4 to 6 | `b_response(k)` | the second moments of the charge along x, y, z, in e bohr² (H each) |
| 64 to 66 | alpha x, y, z | `t_alpha(k)` | side 0's bending by `t_bend`, bohr³ (H each) |
| 67 to 78 | stage 0 to 11 | `b_stage(k)` | the FNV-1a 64 of a stage's bytes (H each) |

- The solves of a call, in order. `p_solve`: A, B, AB, then A and B in the functions of both. `t_solve`: A, B, C, AB,
  AC, BC, ABC. `p_energy(k)` is solve 0, 1, 2, 3, 4 at `k` = 0, 1, 5, 6, 7. A level past the reach is 0, and so is a
  solve that the call does not make. `t_solve` and `t_bend` stop at CCSD.
- A side with no nucleus gives 0, and a set of sides that is the same as an earlier one takes its numbers.
- Fields 3, 7 to 51 and the stages are those of the last solve that stood, 0 before one does. Field 45 stays until the
  next `t_solve`, fields 52 to 63 until the next `e_bent`, fields 64 to 66 until the next `t_bend`. Every init and
  `b_basis` takes them all away, and the field with them.
- A refused call leaves every reading, with two exceptions: a solve refused in its integrals or after them (7, 12, 13)
  leaves the stages that it laid and counts the solves of its call that stood; an `e_bent` refused after its words has
  its three nuclei on side 0 and the readings of its last solve.

## The stages

A digest runs over the stage's little-endian f64, low address first, from its first number to its last. The heads of
`wide4.rs` and `amps4.rs` lay out the numbers of each. A stage that the last solve did not reach has no bytes, and its
digest is the FNV's own start, `0xcbf29ce484222325`.

| stage | what | stands from reach | numbers |
|---|---|---|---|
| 0 | the Boys table, `F_0` to `F_14` at 769 knots; then the shells of both spaces | an init | 11,617 |
| 1 | the pairs of Gaussians, two pairs of shells side by side | 0 | by the shells |
| 2 | overlap, kinetic energy, attraction, x, y, z, xx, yy, zz over the functions | 0 | `9w` |
| 3 | the repulsion over the functions; the turn writes over it | 0 alone | `w²` |
| 4 | the orbitals, a row an orbital | 0 | `n·st` |
| 5 | the repulsion after the turn's first half | 1 | `w²` |
| 6 | the levels that are not frozen | 0 | `m` |
| 7 | the seam's square `G` | 1 | `np·sp` |
| 8 | the integrals the cycles read | 1 | `4(ov)² + o³v + o⁴` |
| 9 | the amplitudes | 1 | `ov + o(o + 1)/2·v²` |
| 10 | the last cycle's rings | 2 | `3(ov)²` |
| 11 | the energy of each set of the triples | 3 | `o(o − 1)(o − 2)/6 + o(o − 1)` |

`n` is the functions, `st` is `n` rounded up to even, `w` a triangle of `n` rows each rounded up to even. `o` is the
filled orbitals that are not frozen, `v` the empty, `m = o + v`, `np = m(m + 1)/2`, and `sp` is `np` rounded up to
even.

## The scripts

| script | records | what it holds |
|---|---|---|
| `small` | 33 | in STO-3G: H2 and water at every reach; water in a field with slopes; water with H2 at depth 4 |
| `wide` | 33 | the same in aug-cc-pVDZ |
| `bond` | 18 | two waters at `linear_R2.9`: STO-3G at depth 4, aug-cc-pVDZ at depth 3 |
| `turned` | 29 | in STO-3G, water with H2 as in `small`; its sides exchanged; moved; turned; each at depth 4 |
| `three` | 34 | three H2 and a ring of three waters in STO-3G; one water's bending; three H2 in aug-cc-pVDZ |
| `bent` | 5 | `e_bent` in STO-3G from (1.5, 1.0) and from (1.4, 1.3) |
| `shape` | 5 | the same in aug-cc-pVDZ |
| `refuse` | 70 | every code but 13; two H2 at reach 0 and 3 |
