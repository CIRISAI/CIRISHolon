# kernel/pins5j.json: the shape (written by `crates/holon-kernel-ref/examples/pin5j.rs`)

One JSON object written by hand (no serde), in `PINS5Z_SHAPE.md`'s and `PINS5O_SHAPE.md`'s forms: every f64 is the
string `"0x"` + 16 lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means
such a string. Other integers are JSON numbers. `pin5j` runs under `--release` only and every script on a new mirror
of this tier's module (`Mirror::new_joined`, the scripts in `water5j`). The contract is
`engine/kernel/briefs/JOINED.md`, B2 to B9. The order of the operations and the addresses are in the head of
`water5/seat5.rs`. The module's own maps are `src_s5j/9r_map5j.wat` and `src_s5j/9u_map5j.wat`, which
`map5j.mjs --lay` writes from `map5j.json`. The older maps, S5y's pairs and S5z's triples in the new head, are formed
from `src_s5y/9r_map5y.wat` and `src_s5z/9u_map5z.wat` by `water5j::older_maps` here and by `olderMaps` in
`scripts5j.mjs`, and no byte of them stands in this file. When the module's own maps change, `pin5j` runs again.

```
{
  "tier": "S5j", "brief": "engine/kernel/briefs/JOINED.md",
  "hashes": { name: H, ... 29 },
  "back": { "pins": "pins5z.json", "scripts": [ "fit", "lay", "box", "back" ], "cells": 37 },
  "wide_pairs": str, "wide_triples": str, "record5": str, "wide5": str,
  "fields": [ str x 66 ],
  "calls": { name: [ STEP ] x 6 },
  "scripts": { name: [ RECORD ] x 6 }   (76, 59, 579, 57, 34 and 80 records)
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64:

| name | over | handed to |
|---|---|---|
| `fnv`, `lf0` to `lf4`, `lfn`, `lfn2` to `lfn4`, `fx` | as in `pins5z.json`, with its values | as there |
| `fy`, `fz` | the older maps in `$YMAP5` and `$ZMAP5`: the head of 128 bytes and the rows | `y_fit`, `z_fit` |
| `fz300`, `fz241` | the head of the older `$ZMAP5` and its first 300 rows, or its first 241 | `z_fit` |
| `lf5`, `lfn5` | record 5 as the two fits of the older maps write it; the dimers with 5 in the word that names their law | `z_law`, `l_dimer` |
| `fzd`, `fzc` | `fz`'s bytes with 0.5 in the head's seat; with 10.0 in its cut | `z_fit` |
| `oy`, `oz`; `of5` | the module's own `$YMAP5` and `$ZMAP5` as it lays them; record 5 after their fits | `y_fit`, `z_fit`; `z_law` |
| `wy`, `wz` | `wide_pairs`, `wide_triples` | `y_fit`, `z_fit` |
| `wzinf` | `wide_triples` with an infinite second word in its first flagged row | `z_fit` |
| `wf3`, `wf4`, `wf5` | records 3, 4 and 5 after the fits of the two wide maps | `z_law` |
| `wfnt` | the dimers with 5 in their law's word and the turned pairs in rows 0 to 7 | `l_dimer` |

- **`back` is J1.** The gate lays the older maps and runs those four lists of `pins5z.json`'s own `calls` on this
  module, with the hashes above in the place of that file's by the same names, and every record's places 0 to 36, with
  the eight of a frame after them, are that file's, byte for byte. This file repeats none of them.
- `wide_pairs` and `wide_triples` are the bytes of a wide `$YMAP5` and a wide `$ZMAP5`, the head and the rows, two hex
  digits a byte in the order of the memory: 300 pairs and 100 triples of the trial, 40 of them flagged. `record5` and
  `wide5` are record 5's 320 bytes after the module's own maps and after the wide ones.

## A step

As in `PINS5O_SHAPE.md`: `[name, args]` or `[name, args, reads]`. A name without `@` is an export of the module and
leaves a record. `@i32`, `@f64` and `@back` are the gate's writes and leave none. This file adds one write, which
leaves none and is never taken back:

- `["@map", [address, name]]`: the bytes of the pins' own `wide_pairs` or `wide_triples`, or of the `older_pairs` or
  the `older_triples`, at the address.

`reads` is `"digests"`, `"forces"` or `"frame"`.

## A record

Read after a call, in the order of `fields`. Every record holds the first 58; the last eight stand where `reads` is
`"frame"`.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing; an f64 for `y_const`, `y_left`, `y_pair`, `y_doubt`, `y_number`, `z_const`, `z_number`, `z_left`, `z_doubt`, `z_triple` | int, or H |
| 1 to 36 | `pins5z.json`'s own, `l_digest` to `z_forces` | as there |
| 37 to 52 | `pins5o.json`'s own, `o_refusals` to `beat` | as there |
| 53 | `j_own()`, kJ/mol a molecule | H |
| 54 | `j_sheet()`, the sheets' energy in the last pass that had them, kJ/mol | H |
| 55 | `j_points()`, the points of that pass's grid | int |
| 56 | `j_hash()`: one FNV-1a 64 over `$JHEAD5`, record 5 and `$JROW5` | H |
| 57 | the digest of the thirds' second fit, i64 at `$ZCON5` + 576; 0 where no row is flagged | H |
| 58 to 65 | the law's fields of a frame, `m_energy` to `m_marks_digest` | as in `PINS5L_SHAPE.md` |

A boot clears no word of places 53 to 57.

## The scripts

Each opens with `m_boot` and `k_reset`, and `x_fit` is next, but for `refuse`, which asks law 5 before a fit. `same`
and `refuse` write the two older maps first. `own` takes `y_fit` and `z_fit` of the module's own maps, and `wide`,
`turn` and `slabs` write the two wide maps and take `y_fit(300, wy)` and `z_fit(100, wz)`.

| script | what it reads |
|---|---|
| `same` | S5z's maps under law 5, a head without a seat and without a far pull: `z_law(5, off, lf5)` for `off` 0 and 2048, rows of the map laid; 120 waters with a bath, beats, and frames |
| `own` | the module's own maps under law 5: ten constants of the fits, rows of the map laid; 120 waters with a bath, beats, and frames |
| `wide` | the fits' constants, numbers and left-out errors; `z_law(5, off, wf5)` for `off` 0, 128, 256, 512, 1024, 2048 and 3584 with rows laid; 120 waters with a bath, beats, and frames; a column without the far pull, and one under law 0 |
| `turn` | the law's pairs by `l_dimer`: the bond drawn out through 12 and 14 bohr, whole, without the seat and without the far pull; eight turned pairs |
| `slabs` | columns of one, two and three slabs a rise apart, with the far pull and without; their steps |
| `refuse` | the codes of B3, the ranges of the two fits, the rules of the rows of kinds 9 and 10 and of the cloud's word |
