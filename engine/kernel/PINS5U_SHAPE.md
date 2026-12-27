# kernel/pins5u.json: the shape (written by `crates/holon-kernel-ref/examples/pin5u.rs`)

One JSON object written by hand (no serde), in `PINS5J_SHAPE.md`'s form: every f64 is the string `"0x"` + 16 lowercase
hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string. Other integers
are JSON numbers. `pin5u` runs under `--release` only and every script on a new instance of this tier's module
(`water5::whole5::Module`). The contract is `engine/kernel/briefs/WHOLE.md`, B2 to B12. The order of the operations
and the lanes are in the heads of `water5/whole5.rs` and `water5/fit5u.rs`; the addresses are
`src_s5u/00_memory.wat`'s. The module's own maps are `src_s5u/9r_map5u.wat` and `src_s5u/9u_map5u.wat`. When they
change, `pin5u` runs again.

```
{
  "tier": "S5u", "brief": "engine/kernel/briefs/WHOLE.md",
  "hashes": { name: H, ... 15 },
  "back": { "pins": "pins5j.json", "scripts": [ "same", "wide", "turn", "slabs", "refuse" ], "cells": 58 },
  "record6": str,
  "fields": [ str x 81 ],
  "calls": { name: [ STEP ] x 8 },
  "scripts": { name: [ RECORD ] x 8 }
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64:

| name | over | handed to |
|---|---|---|
| `fnv`, `lf0`, `lf1`, `fx` | as in `pins5j.json`, with its values | as there |
| `uy`, `uz` | the module's own `$YMAP5` and `$ZMAP5` as it lays them: the head of 128 bytes and the rows | `y_fit`, `z_fit` |
| `uf3` to `uf6` | records 3 to 6 of `$LBANK5` after `x_fit`, `y_fit`, `z_fit` and `u_fit` of those maps, 320 bytes each | `u_law` |
| `lfn6`, `lfn60` | the dimers with 6 in the word that names their law; the same with 60 pairs of the map in rows 0 to 59 | `l_dimer` |
| `sy`, `sz` | the first 170 pairs and the first 80 triples under a head that counts them | `y_fit`, `z_fit` |
| `sf6` | record 6 after the four fits of those small maps | `u_law` |

- **`back` is U0's second half.** The gate runs those lists of `pins5j.json`'s own `calls` on this module, with that
  file's hashes and its maps, and every record's places 0 to 57, with the eight of a frame after them, are that
  file's, byte for byte. The two maps stand at this tier's addresses, so a write of theirs moves with them. S5j's
  `own` is not asked: this module's own maps are others. This file repeats none of those records.
- `record6` is record 6's 320 bytes after the fits of the module's own maps, two hex digits a byte.

## A step

As in `PINS5J_SHAPE.md`: `[name, args]` or `[name, args, reads]`. A name without `@` is an export of the module and
leaves a record. `@i32` and `@f64` are the gate's writes, an address and then the words from there on, and leave none.
`["@back", [n]]` takes the last `n` writes back, the last one first. There is no `@map`. `reads` is `"digests"` or
`"forces"`.

## A record

Read after a call, in the order of `fields`. Every record holds the first 73. The last eight are the law's fields of a
frame. No script of this file asks for them, for law 6 has no frame.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing; an f64 for `u_const`, `u_number`, `u_left`, `u_pair`, `u_third`, `u_doubt`, `u_gain`, `u_energy` | int, or H |
| 1 to 57 | `pins5j.json`'s own, `l_digest` to `j_digest` | as there |
| 58, 59 | `u_refused`, `u_reason`: the i32 of `$WU5` at 0 and 4 | int |
| 60 | `u_off`: the mask that `u_law` took, @16 | int |
| 61 to 63 | `u_waves`, `u_seats`, `u_close`: the last pass's waves, seats' pairs and pairs with a contact, @20, @24, @28 | int |
| 64 to 67 | `u_near`, `u_bend`, `u_far`, `u_charges`: the last whole pass's energies, hartree, @160 to @184 | H |
| 68, 69 | `u_high`, `u_side`: the column's height for the waves and its box in the last pass that had waves, bohr, @192, @200 | H |
| 70 | `u_pot`: the last whole pass's energy, kJ/mol, @208 | H |
| 71 | `u_sizes`: the last pass's pushes' sizes, kJ/mol an angstrom, @216 | H |
| 72 | `u_hash()`: one FNV-1a 64 over `$UTAB5`, `$UCON5` and record 6 | H |
| 73 to 80 | the law's fields of a frame, `m_energy` to `m_marks_digest` | as in `PINS5L_SHAPE.md` |

A boot clears no word of places 53 to 72. A pass under an earlier law writes none of places 61 to 71.

## The scripts

Each opens with `m_boot` and `k_reset`. All but `refuse` go on with `x_fit`, `y_fit`, `z_fit` and `u_fit` of the
module's own maps. A column is `k_column(nz, 29.5, 10.22, 30, fnv)`, its bath at 300 K, its drift held. The pushes on
every site stand in `F5`'s digest, place 18, after each call.

| script | what it reads |
|---|---|
| `fit` | the four fits; the 128 constants, 67 numbers, errors left out, rows of both maps read; the same on the small maps, and a column under the law they leave |
| `small` | law 6 on 120 waters: 64 steps in the bath, the parts of the energy, 9 steps without it |
| `off` | 120 waters under each of the masks 128, 256, 1024, 4096, 8192, 1408 and 13696: steps of the whole look and a beat of near and weighed ones; three other words of the head, `R1` 10, `RC` 13 and `kmax` 0.45; laws 5 and 0 on the same maps |
| `liquid` | 600 waters: eight steps, and beats of near and weighed looks |
| `weighed` | 120 waters on five clocks, four looks taken, and the pick |
| `few` | 60 pairs of the map by `l_dimer` and 40 triples by `z_lay`, with the pushes on their sites |
| `doubt` | two frames watched, the doubt of the energy and of the push, nine gains, and a triple entered |
| `refuse` | the codes 1, 3, 5, 6, 7, 9, 10, 11 and 12 of B3, B9, B10 and B11, a record of another hash, and the rules of the rows of kinds 7 to 10 under law 6 |
