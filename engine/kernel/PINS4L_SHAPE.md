# kernel/pins4l.json: the shape (written by `crates/holon-kernel-ref/examples/pin4l.rs`)

One JSON object, written by hand (no serde), in the form of `pins4b.json`. An f64 is the string `"0x"` and the 16
lowercase hex digits of its bits. A digest is the same form over its u64. `H` below means such a string. A whole
number is a JSON number. The contract is `engine/kernel/briefs/LIMIT.md`, B2 and B6.

```
{ "small": [ R, ... ],  "wide": [ R, ... ],  "wider": ...,  "turned": ...,  "limit": ...,  "three": ...,
  "third": ...,  "bent": ...,  "refuse": ...,
  "calls": { "small": [ K, ... ], ... the same nine names, a call for every record } }
```

A script starts on a fresh module, whose space is aug-cc-pVDZ and whose reach is 1. A record is written after every
call: 250 in all.

## K, a call

`[ export, argument, ... ]`. A whole number stands as it is and an f64 as H. Lengths are in bohr, a field and its
slopes in atomic units.

```
["b_basis", k]                        0 STO-3G, 2 aug-cc-pVTZ, any other number aug-cc-pVDZ; it takes the nuclei away
["b_reach", k]                        0 the mean field, 1 second order; under 0 is 0, past 1 is 1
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
["l_pair"]                            sides 0 and 1
["l_third"]                           sides 0, 1 and 2
```

- **`l_pair() -> i32`** is `p_solve(4)` by second order in aug-cc-pVDZ and then in aug-cc-pVTZ, whatever `b_basis` and
  `b_reach` have set. It takes the nuclei of `p_atom`. 1, or 0 where it is refused.
- **`l_third() -> i32`** takes the nuclei of `t_atom`. In aug-cc-pVDZ it solves A, B and C alone by the mean field,
  and then by second order A, B, C, AB, AC, BC and ABC in the functions of all three. 1, or 0 where it is refused.
- Both leave the space and the reach as they were.
- **`l_part(k) -> f64`** and **`l_squares(k) -> i32`** read; the table below gives them. Any other `k` gives 0.

**The codes**, `p_why`: 1 the words do not close to a nucleus; 2 a nucleus that is neither hydrogen nor oxygen; 3 no
such side, or ten nuclei stand on it; 4 a place that is no number or within 1/64 bohr of another; 5 no electron, or a
side that the call needs is empty; 7 functions that are nearly one another, a pivot of the overlap under 1e-8; 9 no
shape in 12 steps; 11 an odd electron, or past 184 functions, 12 filled orbitals, 179 empty, 70 shells; 12 a mean
field not settled in 100 steps; 14 past 1,536 columns. Three waters in STO-3G freeze nothing and have 15 filled
orbitals, so `t_solve` refuses them there, where S4b takes them.

## R, the record after a call: 89 fields

Fields 0 to 66 are those of `PINS4B_SHAPE.md`, with the same reads. What differs stands here.

| place | field | read by | what it is |
|---|---|---|---|
| 0 to 6 | return, atoms, electrons, functions, solves, refusals, why | S4b's | as S4b has them |
| 7, 8 | steps 0, 1 | `b_steps(0)`, `(1)` | the last solve's steps of the mean field; 0 |
| 9 | passes | `p_passes` | the steps over the solves of the last list, below |
| 10 to 37 | level j k | `b_level(j, k)` | solve `j`, hartree: `k` = 0 the field, 1 second order, 2 and 3 zero (H each) |
| 38 to 44 | energy j | `t_energy(j)` | solve `j` as far as the reach went, in hartree (H each) |
| 45 | third | `t_third` | of `t_solve` or of `l_third`, in hartree (H) |
| 46 to 66 | repulsion to alpha z | S4b's | as S4b has them |
| 67 to 78 | part 0 to 11 | `l_part(k)` | below, in hartree (H each) |
| 79, 80 | squares 0, 1 | `l_squares(k)` | the columns the last solve stood on; the members looked at to choose them |
| 81 to 88 | stage 0 to 7 | `b_stage(k)` | the FNV-1a 64 of a stage's bytes (H each) |

| `l_part(k)` | after `l_pair` | after `l_third` |
|---|---|---|
| 0 | the shift: the limit less the pair as solved in aug-cc-pVDZ by second order | the third |
| 1 | the limit, by the rule | the field's third |
| 2, 3 | the cube rule on the pair as solved, and in the pair's functions | the correlation's third; 0 |
| 4, 5 | aug-cc-pVDZ as solved: the field, the correlation | 0 |
| 6, 7 | the same in the pair's functions | 0 |
| 8 to 11 | aug-cc-pVTZ, the same four | 0 |

With `D` and `T` the two spaces, `s` as solved, `c` in the pair's functions, `f` the field and `e` the correlation:

```
limit   = ((T.fs + T.fc) * 0.5) + (T.ec + (0.75 * (T.ec - D.ec)))
cube x  = T.fx + (T.ex + ((8 / 19) * (T.ex - D.ex)))          x is s or c
shift   = limit - (D.fs + D.es)
D.fs    = (AB - A) - B,   D.fc = (AB - A in both) - B in both;   e the same on second order less the field, a solve
third   = (((((ABC - AB) - AC) - BC) + A) + B) + C            on second order; on the field; on their difference
```

- The solves of a call, in order. `p_solve`: A, B, AB, then A and B in the functions of both. `t_solve`: A, B, C, AB,
  AC, BC, ABC. `l_third`: the same seven in the three's functions; its three starts have no level. `l_pair` leaves the
  levels of aug-cc-pVTZ.
- `l_pair` adds 10 to the solves and `l_third` 10. A list is the solves of one space of `l_pair`, or the seven of
  `l_third`, or a call of S4b's; `p_passes`, the levels and the last solve's readings are those of the last list.
- A refused call leaves the parts as they were. `l_pair` refused in its second space leaves the readings of the first,
  and `l_third` refused among its seven those of the three starts.
- Every init and `b_basis` takes the parts and the squares away with the other readings.
- `b_field` holds in `l_pair` and `l_third` as in any other solve.

## The stages

A digest runs over the stage's little-endian f64, low address first. The head of `lim4.rs` lays out the numbers. A
stage that the last solve did not reach has no bytes, and its digest is the FNV's own start, `0xcbf29ce484222325`.

| stage | what | stands from reach | numbers |
|---|---|---|---|
| 0 | the Boys table, `F_0` to `F_18` at 769 knots; then the shells of the three spaces | an init | 14,765 |
| 1 | the pairs of Gaussians, two pairs of shells side by side | 0 | by the shells |
| 2 | overlap, kinetic energy, attraction, x, y, z, xx, yy, zz over the functions | 0 | `9w` |
| 3 | the repulsion's columns, a row a column | 0 | `nk·w` |
| 4 | the orbitals, a row an orbital | 0 | `n·st` |
| 5 | none | | 0 |
| 6 | the levels that are not frozen | 0 | `o + v` |
| 7 | the columns between the filled and the empty | 1 | `o·nk4·v4` |

`n` is the functions, `st` is `n` rounded up to even, `w` a triangle of `n` rows each rounded up to even. `o` is the
filled orbitals that are not frozen, `v` the empty, `v4` is `v` rounded up to a multiple of four. `nk` is the columns,
`l_squares(0)`, and `nk4` its multiple of four.

## The scripts

| script | records | what it holds |
|---|---|---|
| `small` | 33 | STO-3G: H2 and water at both reaches; water in a field; water with H2 and `linear_R2.9`, depth 4 |
| `wide` | 33 | the same in aug-cc-pVDZ |
| `wider` | 16 | H2 and water in aug-cc-pVTZ |
| `turned` | 24 | `l_pair` of two H2; their sides exchanged; moved; turned |
| `limit` | 8 | `l_pair` of the two waters |
| `three` | 35 | STO-3G: three H2, a ring of three waters, refused, 11, a bending; aug-cc-pVDZ: three H2 both ways |
| `third` | 11 | `l_third` of the ring of three waters |
| `bent` | 5 | `e_bent` in STO-3G from (1.5, 1.0) and from (1.4, 1.3) |
| `refuse` | 85 | every code but 14, which no set of functions under the other limits has met |

`linear_R2.9` is two waters at a bond, S4b's. The three H2 of `three` go through `t_solve` and through `l_third`.
