# kernel/pins4d.json: the shape (written by `crates/holon-kernel-ref/examples/pin4d.rs`)

One JSON object, written by hand (no serde). An f64 is the string `"0x"` and the 16 lowercase hex digits of its bits.
A digest is the same form over its u64. `H` below means such a string. A whole number is a JSON number. The contract
is `engine/kernel/briefs/ARMS.md`, B2 to B7; the head of `src/arms4.rs` holds each call's arithmetic and memory.

```
{ "scripts": { name: [ R, ... ], ... },  "calls": { name: [ K, ... ], ... } }
```

The two hold the same names, and a script has a record for every call. A script starts on a fresh module.

## The calls of the module

| call | returns | what it takes and does |
|---|---|---|
| `v_init(x, z)` | i32 | the rigid water: an arm ends at `(±x, z)` from its oxygen, bohr. Takes everything away |
| `v_put(kind, i, E)` | i32 | energy `E` (hartree) of place `i` of a kind |
| `v_curve(k)` | i32 | curve 0, the arm's, or 1, the angle's. Takes away every energy from kind 2 on |
| `v_lone()` | i32 | the lone water's ten states |
| `v_answer(e0 ... e5)` | f64 | what a water answers: a body's energy less the same at rest, coordinate 0 at −h, +h, then 1, 2 |
| `v_water(kind, w)` | f64 | the same for water `w` of a body from kind 3 on, from the energies laid |
| `v_pair()` | f64 | the two waters of kind 3 |
| `v_third()` | f64 | the three of kind 4 less what each answers in its two pairs, kinds 5, 6, 7 |
| `v_held(rest, a−, a+, t−, t+)` | f64 | the mean of a quantity in the lone water's lowest state, from its five places |
| `v_charge(q, held, rest)` | i32 | the law's charge (e); the held dipole and the rigid one, by `v_held` |
| `v_row(E, A)` | i32 | a row of the function: the page's pair, `E − E_A − E_B` and its answer (hartree). Returns the rows |
| `v_form()` | f64 | forms the function; the root of its mean square left out, times the weights (hartree) |
| `v_part()` | f64 | the function and the charges' part at the page's pair (hartree) |
| `v_place(kind, i, c)` | f64 | by how much coordinate `c` of place `i`'s moved water stands off rest (bohr, radians) |

An i32 is 1 or more where the call stands and 0 where it is refused; an f64 is 0 where it is refused.
**Readings**, which never refuse: `v_page()` the byte address of the page, 18 f64 that the host writes, a pair's O H H
O H H in bohr; `v_refusals()`; `v_why()`; `v_stands(k)`; `v_step(k)` 0 to 9; `v_mean(k)` 0 to 2; `v_width(k)` 0, 1;
`v_level(k, j)`; `v_const(k)` 0 to 63; `v_number(j)` 0 to 13; `v_left(i)`; `v_stage(k)` 0 to 9 (i64).

**The codes** of `v_why`: 1 a place, a kind or a row past its list; 2 a curve, a water, a charge, a function or an
energy that the call reads does not stand; 3 a number that is none, or an energy over 64 hartree above the least; 4 a
mean place over two widths off.

## The kinds and their places

| kind | the body solved | its places |
|---|---|---|
| 0 | one water, its first arm moved | 0 to 15: `x = −0.62 + 0.108 i` bohr |
| 1 | one water, its angle moved | 0 to 15: `t = −0.85 + 1.7 i/15` radians |
| 2 | one water | 0 to 195: arm places `a <= b` and angle place `t`, `7 u + t`, `u` over (0,0), (0,1) ... (6,6); 196 at rest; 197, 198 the first arm by −h, +h; 199, 200 the angle by −h, +h |
| 3 | a pair | 0 at rest; `1 + 6 w + 2 c + s`: water `w`'s coordinate `c` by −h (`s` 0) or +h (`s` 1); 13 in all |
| 4 | three waters | the same, 19 in all |
| 5, 6, 7 | the pairs AB, AC, BC of the three | the same, 13 each; water 0 is the first named |

Coordinate 0 is the arm to the first hydrogen, 1 the arm to the second, 2 the angle between them. `h` is √3 widths of
the coordinate's lowest state. A host reads every displacement from `v_place`. An arm is `r_e + x` and the angle
`θ_e + t`. A moved water keeps its oxygen, its bisector and its plane: with `φ = (θ_e + t)/2`, the first hydrogen
stands at `r_1 (sin φ, cos φ)` across and along the bisector and the second at `r_2 (−sin φ, cos φ)`.

**The order of a run.** `v_init`; kinds 0 and 1; `v_curve(0)`, `v_curve(1)`; kind 2; `v_lone`; then a body after
another: its place 0 takes away what its kind held, then its other places, then `v_pair` or `v_third`. The lone
water's places 196 to 200 have the bodies' own method: a host lays them again before the thirds, by second order, and
`v_lone` stands. One `t_solve` gives a place of kind 4 and of the two pairs that hold the moved water.

## K, a call

`[ name, argument, ... ]`, a whole number as it is and an f64 as H. Three names are the gate's own:

```
["@page", H x 18]                   writes the page's 18 coordinates; the record's return is 0
["@row", H x 20]                    writes the page's 18, then v_row of the last two; the return is v_row's
["@list", kind, first, H, H, ...]   v_put(kind, first + n, H_n), one after another; the return is the sum of theirs
```

## R, the record after a call: 42 fields

| place | field | read by | form |
|---|---|---|---|
| 0 | return | the call | a whole number; H for a call that returns an f64 |
| 1, 2 | refusals, why | `v_refusals`, `v_why` | whole numbers |
| 3 to 9 | what stands | `v_stands(0)` to `(6)`: the shape, curve 0, curve 1, the lone water, the charge, the function, the rows | whole numbers |
| 10, 11 | widths | `v_width(0)`, `(1)`, bohr and radians | H |
| 12 | level | `v_level(2, 0)`, the lone water's lowest over its least energy, hartree | H |
| 13 to 22 | the last water | `v_step(0)` to `(9)`: its answer, then its levels over its lowest, hartree | H |
| 23 to 25 | mean places | `v_mean(0)` to `(2)`, bohr, bohr, radians | H |
| 26 to 31 | the function | `v_const(0)` to `(5)`: rows, rate, ridge, left out, at the pairs, the grid's place | H |
| 32 to 41 | stages | `v_stage(0)` to `(9)` | H |

`v_const`: 0 the rows of the fit, 1 the rate (one over bohr), 2 the ridge, 3 and 4 the roots of the mean squares left
out and at the pairs (hartree), 5 the place in the grid, 6 to 45 the mean square left out at each place, 46 to 59 the
numbers. `v_number(j)` is number `7 (k − 1) + m`: power `k` of the decay, 1 or 2, times 1, `c`, `p`, `w`, `c²`, `cp`,
`p²`. Stages: 0 the energies and their marks; 1, 2 the curves; 3 the lone water's levels and its places' squares; 4
the motion's factors; 5 the ten states; 6 the digests of the two blocks before they are turned; 7 the shape and the
last water; 8 the function; 9 the rows and their left-out errors.
