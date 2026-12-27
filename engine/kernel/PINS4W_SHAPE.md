# kernel/pins4w.json: the shape (written by `crates/holon-kernel-ref/examples/pin4w.rs`)

One JSON object of two groups, a group a module. The contract is `engine/kernel/briefs/DEEP.md`, B2 and B3.

```
{ "wide": { "three": [ R, ... ], "after": [ R, ... ], "refuse": [ R, ... ],
            "calls": { "three": [ K, ... ], ... the same names, a call for every record } },
  "deep": { "three": [ R, ... ], "ring": [ R, ... ],  "refuse": [ R, ... ],  "calls": { ... } } }
```

| group | module | the referee | a group's form, K and R |
|---|---|---|---|
| `wide` | `kernel_s4w.wasm` | `lim4.rs` within `S4W` | `PINS4L_SHAPE.md`: 89 fields a record |
| `deep` | `kernel_s4c.wasm` | `wide4.rs` with `amps4.rs` within `S4C` | `PINS4B_SHAPE.md`: 79 fields a record |

A script starts on a fresh module, and its first call is an init or `b_basis`. A record stands after every call. A
group has one call of its own past those of its form.

- **`["w_third"]`**, in `wide`, on the nuclei of `t_atom`: `l_third`'s ten solves in aug-cc-pVDZ and then in
  aug-cc-pVTZ. It adds 20 to the solves. 1, or 0 where it is refused. The space and the reach stand as they were.
- **`["w_solve"]`**, in `deep`, on the nuclei of `t_atom`, in the space and to the reach that stand: A, B and C by the
  mean field, then A, B, C, AB, AC, BC and ABC in the functions of the three. It adds 10 to the solves. 1, or 0 where
  it is refused.

The levels, the energies, the passes and the last solve's readings are those of the last seven solves, in
aug-cc-pVTZ after `w_third`. Field 45, the third, is the limit after `w_third`, and after `w_solve` the third as far
as the reach goes. Fields 67 to 78 after `w_third`, in hartree:

| `l_part(k)` | what it is |
|---|---|
| 0 | the shift: the limit less the third in aug-cc-pVDZ |
| 1 | the limit: `T.f + (T.c + (0.75 * (T.c - D.c)))` |
| 2, 3, 4 | in aug-cc-pVDZ, `D`: the third, the field's `f`, the correlation's `c` |
| 5, 6, 7 | in aug-cc-pVTZ, `T`: the same three |
| 8 to 11 | 0 |

A refused `w_third` leaves the readings of the last list of solves that stood, a list being the three starts or the
seven of a space, and the parts and field 45 as they were.

## The scripts

| group | script | records | what it holds |
|---|---|---|---|
| `wide` | `three` | 24 | `w_third` of three H2 in general position; moved; turned |
| `wide` | `after` | 12 | from STO-3G at reach 0: `w_third`, then `t_solve`, `l_pair` and `l_third` of the same three H2 |
| `wide` | `refuse` | 34 | `w_third` with no nucleus, 5; two sides, 5; an odd electron, 11; an endless field, 12; 7; 11 in its second space |
| `deep` | `three` | 13 | three H2 in aug-cc-pVDZ by `w_solve` at reach 1, 2 and 3 |
| `deep` | `ring` | 16 | a ring of three waters in STO-3G, 21 functions and 15 filled, at reach 1, 2 and 3 |
| `deep` | `refuse` | 20 | no nucleus, 5; two sides, 5; an odd electron, 11; an endless field, 12; 7 |

Three waters in the wide spaces are in no script. Codes 13 and 14 are met by none.
