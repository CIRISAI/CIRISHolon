# kernel/pins4h.json: the shape (written by `crates/holon-kernel-ref/examples/pin4h.rs`)

One JSON object in the form of `pins4l.json`: a script's name with its records, then `"calls"` with a call for every
record. An f64 and a digest stand as `PINS4L_SHAPE.md` has them, `H` below. The contract is
`engine/kernel/briefs/NEXT.md`, B2 to B5. The referee is `lim4.rs` within `S4H`.

```
{ "next": [ R, ... ],  "water": [ R, ... ],  "kinds": ...,  "after": ...,  "refuse": ...,
  "calls": { "next": [ K, ... ], ... the same five names, a call for every record } }
```

A script starts on a fresh module, whose space is aug-cc-pVDZ and whose reach is 1. A record is written after every
call: 147 in all.

## K, a call

The calls are those of `PINS4L_SHAPE.md`. What differs stands here, and one is new.

- **`["b_basis", k]`**: 0 STO-3G, 2 aug-cc-pVTZ, 3 aug-cc-pVQZ, any other number aug-cc-pVDZ.
- **`t_atom`** takes the sides 0 and 1: the module has two, and side 2 is refused, 3. So `l_third` is always refused,
  5. `t_solve` solves the sides that hold nuclei.
- **`["h_pair"]`**, `h_pair() -> i32`: `p_solve(4)` by second order in aug-cc-pVTZ and then in aug-cc-pVQZ, whatever
  `b_basis` and `b_reach` have set, on the nuclei of `p_atom`. It adds 10 to the solves. The space and the reach stand
  as they were. 1, or 0 where it is refused.

**The codes** are those of `PINS4L_SHAPE.md` with other limits: 11 past 344 functions, 12 filled orbitals, 339 empty
or 96 shells; 14 past 2,560 columns.

## R, the record after a call: 89 fields

The fields are those of `PINS4L_SHAPE.md`, with the same reads. Fields 67 to 78, `l_part(0)` to `l_part(11)`, after
`h_pair`, in hartree:

| `l_part(k)` | what it is |
|---|---|
| 0 | the shift: the limit less the pair as solved in aug-cc-pVTZ by second order |
| 1 | the limit, in the pair's functions: part 3 |
| 2, 3 | the pair as solved and in the pair's functions, each carried on by the cubes |
| 4, 5 | aug-cc-pVTZ as solved: the field, the correlation |
| 6, 7 | the same in the pair's functions |
| 8 to 11 | aug-cc-pVQZ, the same four |

With `T` and `Q` the two spaces, `s` as solved, `c` in the pair's functions, `f` the field and `e` the correlation:

```
cube x  = Q.fx + (Q.ex + ((27 / 37) * (Q.ex - T.ex)))          x is s or c
limit   = cube c
shift   = limit - (T.fs + T.es)
```

The numbers of a space are `PINS4L_SHAPE.md`'s, on the levels of the space's own five solves. `l_pair` and `h_pair`
write the same twelve places. A refused call leaves them as they were. `h_pair` refused in its second space leaves
the readings of the first.

## The stages

They are `PINS4L_SHAPE.md`'s, and the head of `lim4.rs` lays out the numbers. Stage 0 is another: `F_0` to `F_22` at
769 knots, then the shells of the four spaces, 17,940 numbers. The Boys table goes down from its highest function, so
its numbers are S4l's but for their last bits. The motion between the f shells of two nuclei is another as well: a
third power takes 3 where S4l takes 1. So no record of `pins4l.json` with stages is this module's.

## The table, `src_s4h/98b_table4h.wat`

One data segment of 91,526 bytes at `0x7002000`, little-endian. `PARTS_H` of `lim4.rs` holds these places.

| from the start | what | form |
|---|---|---|
| `0x0` | the declared numbers of the 72 shells, exponents and then coefficients | 253 f64 |
| `0x7F0` | the electrons that a shell's functions take at the start | 2 f64 a shell |
| `0xC70` | the factors of a component's terms | 6 f64 a component, 25 |
| `0x1120` | the shells: the order, the functions along the radius, the Gaussians, the first number | 4 i32 a shell |
| `0x15A0` | the shells of a space's element, hydrogen and then oxygen: the first, how many | 2 i32, 8 |
| `0x15E0` | the kinds: the order, the Hermite places, the functions, the coefficients, the first of its counts, the first of its places | 6 i32 a kind, 21 |
| `0x17E0` | a kind's two orders and its functions along the radius | 4 bytes a kind |
| `0x1840` | the terms of a component | 25 bytes |
| `0x1860` | their powers of x, y and z | 18 bytes a component |
| `0x1A30` | the powers of a Hermite place | 3 bytes a place, 969 |
| `0x2590` | a place's step: the place one lower, the place two lower, the axis, the factor | 4 u16 a place |
| `0x43E0` | the place of a sum of powers | 165 rows of 165 u16 |
| `0x118A0` | the coefficients of a function of a kind | 449 bytes |
| `0x11A70` | the Hermite place of each | 19,222 bytes |

The components are s; x, y, z; d's five; f's seven; and g's nine: z^4, xz^3, yz^3, z^2(x^2 − y^2), xyz^2,
xz(x^2 − 3y^2), yz(3x^2 − y^2), x^4 − 6x^2y^2 + y^4, xy(x^2 − y^2). Each is a real solid harmonic, named by its
first terms. The six kinds of a g shell stand first: gg, gf, gd, gp, gs with two functions along the radius of the s
shell, gs with one.

## The scripts

| script | records | what it holds |
|---|---|---|
| `next` | 18 | `h_pair` of two H2 in general position, 184 functions in aug-cc-pVQZ; moved; turned |
| `water` | 28 | a water in the four spaces by the mean field, in aug-cc-pVQZ to second order as well |
| `kinds` | 11 | an O with an H2, then two O, by the mean field in aug-cc-pVQZ: each of the 21 kinds, on one place and on two |
| `after` | 24 | from STO-3G at reach 0: `h_pair`, then `p_solve(4)`, `l_pair`, `t_solve`, `t_bend` and a field; two waters and `e_bent` in STO-3G |
| `refuse` | 66 | every code but 14; the ends of `b_basis` and `b_reach`; `h_pair` refused by 5, 7, 11 and 12, and by 11 in its second space |

A pair of waters is in no script: `h_pair` of one takes minutes. Code 14 is met by none, for a pair of waters has
1,919 columns.
