# kernel/pins5s.json: the shape (written by `crates/holon-kernel-ref/examples/pin5s.rs`)

One JSON object written by hand (no serde), in `PINS5U_SHAPE.md`'s form: every f64 is the string `"0x"` + 16 lowercase
hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string. Other integers
are JSON numbers. `pin5s` runs under `--release` only and every script on a new instance of this tier's module
(`water5::fine5::Module`). The contract is `engine/kernel/briefs/FINE.md`, B3 to B6, B8 and B12. The order of the
operations and the lanes are in the head of `water5/fine5.rs`; the addresses are `src_s5s/00_memory.wat`'s.

```
{
  "tier": "S5s", "brief": "engine/kernel/briefs/FINE.md",
  "hashes": { name: H, ... 9 },
  "back": { "pins": "pins5u.json", "scripts": [ str x 7 ], "cells": 73 },
  "own": bool, "numbers": str,
  "fields": [ str x 88 ],
  "calls": { name: [ STEP ] x 6 },
  "scripts": { name: [ RECORD ] x 6 },
  "forming": { name: value, ... }
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64:

| name | over | handed to |
|---|---|---|
| `fnv`, `lf1`, `fx`, `uy`, `uz`, `uf6` | as in `pins5u.json`, with its values | as there; `uf6` to `s_law` for law 6 |
| `sf7` | the first 25,368 bytes of `numbers`, which is the digest that the record ends in | `s_law` for law 7 |
| `lfn7`, `lfn70` | the dimers with 7 in the word that names their law; the same with 60 pairs of the map in rows 0 to 59 | `l_dimer` |

- **`back` is S0's list.** The gate runs those lists of `pins5u.json`'s own `calls` on this module, with that file's
  hashes and its maps, and every record's places 0 to 72 are that file's, byte for byte. `fit` is not asked: it reads
  the fits alone, and `few` and `doubt` read the same ones. This file repeats none of those records.
- `numbers` is the record of numbers that every script lays at `$SNUM5`, 25,376 bytes, two hex digits a byte. `own` is
  `true` where they are the module's own, `src_s5s/9n_numbers5.wat`'s. It is `false` where that file is absent or
  tells one row or none; then they are random, of a law's sizes. When that file changes, `pin5s` runs again.

## A step

As in `PINS5U_SHAPE.md`: `[name, args]` or `[name, args, reads]`. A name without `@` is an export of the module and
leaves a record. `@i32` and `@f64` are the gate's writes, an address and then the words from there on, and leave none.
`["@back", [n]]` takes the last `n` writes back, the last one first. `["@numbers", []]` lays `numbers` at `$SNUM5`,
leaves no record and is not a write that `@back` takes back. `reads` is `"digests"` or `"forces"`.

## A record

Read after a call, in the order of `fields`. Every record holds the first 80. The last eight are the law's fields of a
frame. No script of this file asks for them, for law 7 has no frame.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing; an f64 for `s_number`, `s_energy`, `u_energy` | int, or H |
| 1 to 72 | `pins5u.json`'s own, `l_digest` to `u_hash` | as there |
| 73, 74 | `s_refused`, `s_reason`: the i32 of `$SW5` at 0 and 4 | int |
| 75 | `s_off`: the mask that `s_law` took, @16 | int |
| 76, 77 | `s_pairs`, `s_near`: the last pass's pairs, each once, with their oxygens under 14 and under 10 bohr, @20, @24 | int |
| 78 | `s_third`: `s_energy(0)`, the last whole pass's near third, hartree, @32 | H |
| 79 | `s_hash()`: one FNV-1a 64 over the first 25,368 bytes of `$SNUM5` | H |
| 80 to 87 | the law's fields of a frame, `m_energy` to `m_marks_digest` | as in `PINS5L_SHAPE.md` |

A boot clears no word of places 73 to 79. A pass under an earlier law writes none of places 76 to 78.

## The scripts

Each opens with `@numbers`, `m_boot` and `k_reset`. All but `refuse` go on with `s_law(7, ...)`; `few` alone makes the
four fits before it, for `z_lay` reads the maps. A column is `k_column(nz, 29.5, 10.22, 30, fnv)`, its bath at 300 K,
its drift held. The pushes on every site stand in `F5`'s digest, place 18, after each call.

| script | what it reads |
|---|---|
| `small` | law 7 on 120 waters: 32 steps in the bath, the parts of the energy, 5 steps without it, 33 of the numbers |
| `off` | 120 waters under each of the masks 128, 256, 1024, 4096, 8192, 16384, 32768 and 46208: steps of the whole look and a beat of near and weighed ones; three other words of the head, `R1` 12, `RC` 16 and `kmax` 0.45 |
| `liquid` | 600 waters: four steps, and beats of near and weighed looks |
| `weighed` | 120 waters on five clocks, four looks taken, and the pick |
| `few` | 60 pairs of the map by `l_dimer` and 40 triples by `z_lay`, with the pushes on their sites; 120 waters under law 6 by `s_law`, and under law 7 after it |
| `refuse` | the codes 1, 5, 6, 7 and 13 of B3, a number and a digest changed, laws 6 and -1 with no fit made, law 7 by `u_law`, the rules of the rows of kinds 7 to 10 under law 7, a frame asked for, and law 1 between two of law 7 |

## The forming

`forming` has two scripts, `refuse` and `formed`, each `{ "steps": [ [call, args, answer], ... ], ... }`. They run on
a module of their own that no script above has used. An i32 answer is a JSON number and an f64 answer is `H`. An f64
argument is `H` too.

- **The rows** are S5u's two maps as this module lays them: `$YMAP5`, a head of 128 bytes and rows of 176, and
  `$ZMAP5`, a head and rows of 256. Row `i` of a stream is row `i` of its map; `g = i / 4` whole and `m = i - 4 g`.
  The coordinates are the map row's. The line is `(@144 + @152) + @160` of a pair and `@216` of a triple. The second
  word is 0.0 of a pair and `@240` of a triple. The kind of a cell is `1 + (g mod 7)`, the draw `g mod 5`. The flag is
  1, 2, 0, 0 for `m` from 0 to 3, plus 4 for a triple of an even `g`. `ln` is 0.03 for `m` 0 and 1, else 0.0.
- **The streams**, one room each: 1,000 triples of kind 0 and of kind 1, the first 40 triples of kind 2 with the line
  `@240` and the flag 0, and 400 pairs of kind 3.
- `["@room", [kind, n], null]` lays the first `n` rows of a kind's stream in the room, which `s_room()` names,
  `["@head", [], null]` the 128 bytes of `$ZMAP5`'s head in the room's first 128, and `["@flag", [at, x], null]` the
  i32 `x` at the room's byte `at`.
- `["s_reason", [], code]` follows each `s_head`, `s_open`, `s_sum`, `s_close`, `s_read` and `s_form`. `refused` of
  `refuse` is how many calls were refused.
- `formed` forms the numbers of those rows. `left` is the 256 words that `s_left` reads, and `hash` the digest that
  the formed record ends in.
