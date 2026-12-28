# kernel/pins4i.json: the shape (written by `crates/holon-kernel-ref/examples/pin4i.rs`)

One JSON object in the form of `pins4l.json`: a script's name with its records, then `"calls"` with a call for every
record. An f64 and a digest stand as `PINS4L_SHAPE.md` has them, `H` below. The contract is
`engine/kernel/briefs/INNER.md`, B2 to B5. The referee is `lim4.rs` within `S4I`.

```
{ "water": [ R, ... ],  "beside": ...,  "pair": ...,  "bond": ...,  "refuse": ...,
  "calls": { "water": [ K, ... ], ... the same five names, a call for every record } }
```

A script starts on a fresh module, whose space is aug-cc-pVDZ, whose reach is 1 and whose share of the light is 0. A
record is written after every call: 169 in all.

## K, a call

The calls are those of `PINS4L_SHAPE.md`. What differs stands here, and two are new.

- **`["b_basis", k]`**: 0 STO-3G, 2 aug-cc-pwCVTZ on oxygen with aug-cc-pVDZ on hydrogen, 3 aug-cc-pwCVDZ on oxygen
  with the same, any other number aug-cc-pVDZ.
- **`t_atom`** takes the sides 0 and 1: the module has two, and side 2 is refused, 3. `l_pair`, `l_third` and
  `h_pair` are no calls of this module.
- **`["b_light", H]`**, `b_light(s)`: the share `s` of the light's matrix in every solve until the next init, which
  lays 0. It returns nothing, and its record holds 0 there. A share that is no number is refused by the next solve,
  12.
- **`["i_pair"]`**, `i_pair() -> i32`: the nuclei of `p_atom` by second order in space 2, whatever `b_basis`,
  `b_reach` and `b_light` have laid. `p_solve(4)`'s five solves at the share 0; then the pair and each side in the
  pair's functions at the share +1/4, and the same three at −1/4, on the columns that stand. It adds 11 to the
  solves. The space, the reach and the share stand as they were. 1, or 0 where it is refused.

**The codes** are those of `PINS4L_SHAPE.md` with other limits: 11 past 154 functions, 10 filled orbitals, 149 empty
or 58 shells; 14 past 1,280 columns. `i_pair` is refused with 5 where a side has no nucleus.

## R, the record after a call: 91 fields

Fields 0 to 88 are those of `PINS4L_SHAPE.md`, with the same reads but `i_part` for `l_part`. Fields 89 and 90 are
new. What differs stands here.

| place | field | read by | what it is |
|---|---|---|---|
| 10 to 37 | level j k | `b_level(j, k)` | solve `j`, hartree: `k` = 0 the field, with the share's light in it; 1 with second order's outer sum; 2 with the whole sum; 3 the light's mean on the solve's density, at a whole share (H each) |
| 38 to 44 | energy j | `t_energy(j)` | solve `j` as far as the reach went: the field, or the field with the outer sum (H each) |
| 67 to 78 | part 0 to 11 | `i_part(k)` | below, in hartree; 0 from 8 on (H each) |
| 89, 90 | light 0, 1 | `e_light(k)` | the last solve's mean of the mass, and of the contact, hartree at a whole share (H each) |

| `i_part(k)` | after `i_pair`, each the pair less its two sides in the pair's functions |
|---|---|
| 0 | the word: parts 1 and 2 together |
| 1 | the inner electrons: the whole sum less the outer sum, at no share |
| 2 | the light: the slope in the share of the field with the whole sum |
| 3 | the slope of the field alone |
| 4 | the light's mean on the field's density, at no share |
| 5, 6, 7 | at no share: the field; the outer sum; the whole sum |

With `E(s)` the pair less its two sides at the share `s`, on a level:

```
inner   = E(0) on the whole sum less the field  -  E(0) on the outer sum less the field
light   = (E(+1/4) - E(-1/4)) * 2          on level 2, the field with the whole sum
slope   = (E(+1/4) - E(-1/4)) * 2          on level 0
word    = inner + light
```

- The outer sum leaves out the lowest orbitals, one for each oxygen that has its charge. A nucleus without its
  charge counts none, and STO-3G none.
- The solves of `i_pair`, in order: A, B, AB, A and B in the functions of both, at no share; then AB, A and B in the
  functions of both at +1/4; then the same three at −1/4. The levels, `p_passes` and the last solve's readings are
  those of the last three.
- A refused `i_pair` leaves the parts as they were, and counts the solves that ended before it.
- Every init and `b_basis` takes the parts, the squares and the light's means away with the other readings.

## The stages

They are `PINS4L_SHAPE.md`'s, and the head of `lim4.rs` lays out the numbers. Stage 0 is S4h's Boys table, `F_0` to
`F_22` at 769 knots, then the shells of these four spaces. Stage 1 holds an axis of a pair of Gaussians in 45
numbers, five rows of nine powers, for the fourth derivative. Stage 2 holds eleven triangles: S4l's nine, the
momentum's fourth power and the cloud at the nuclei, `sum_A Z_A phi(A) phi(A)^T`. Stage 6 holds every level, for no
orbital is frozen. So no record of `pins4h.json` with stages is this module's.

## The table, `src_s4i/98b_table4i.wat`

One data segment at `0x7002000`, little-endian, in the layout of `PINS4H_SHAPE.md`'s table, `PARTS_H` of `lim4.rs`.
216 declared numbers and 55 shells stand in the room of S4h's 253 and 72. The kinds, the components and the Hermite
places are S4h's.

| space | hydrogen | oxygen | functions of a water |
|---|---|---|---|
| 0 | STO-3G | STO-3G | 7 |
| 1 | aug-cc-pVDZ | aug-cc-pVDZ | 41 |
| 2 | aug-cc-pVDZ | aug-cc-pwCVTZ | 77 |
| 3 | aug-cc-pVDZ | aug-cc-pwCVDZ | 45 |

Oxygen's tight shells stand last among its shells: in space 2 two s shells, two p shells and a d shell.

## The scripts

| script | records | what it holds |
|---|---|---|
| `water` | 45 | a water in space 2 to second order at the shares 0, +1/4 and −1/4; one arm longer and out of the plane; in space 3; by the mean field in STO-3G and aug-cc-pVDZ |
| `beside` | 11 | the bond's two waters in space 3 with a quarter of the light, by `p_solve(4)`: each water beside the other without its charge |
| `pair` | 21 | a water and an H2 out of every plane of it, by `i_pair`: as they are, moved, turned |
| `bond` | 19 | the bond in STO-3G at reach 0 with half of the light: `i_pair`, then `p_solve(4)`, `t_solve`, `t_bend` and a field with that half; `e_bent` after an init |
| `refuse` | 73 | every code but 14; the ends of `b_basis` and `b_reach`; `i_pair` refused by 5, 7, 11 and 12; a share that is no number, 12 |

One pair of waters by `i_pair` stands in the script `bond`, on 925 columns. The others stand in the gate's wide part
and in the runs. Code 14 is met by no script: the 600 pairs of `s4i_runs/pairs_liquid.jsonl` stand on 897 to 933
columns, and the bond of `pairs_1of1.jsonl` on 915.
