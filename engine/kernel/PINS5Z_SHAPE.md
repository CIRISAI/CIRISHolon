# kernel/pins5z.json: the shape (written by `crates/holon-kernel-ref/examples/pin5z.rs`)

One JSON object written by hand (no serde), in `PINS5Y_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. Arrays keep the order given. `pin5z` runs under `--release` only and every script on
a new mirror of this tier's module (`holon_kernel_ref::water5::Mirror::new_third`, the term in `water5::sum5`, the fit
in `water5::fit5z`, the scripts in `water5z`). The contract is `engine/kernel/briefs/THIRD.md`, B4 to B8. The map of
triples comes from `src_s5z/9u_map5z.wat`, which `map5z` writes first from `map5z.json`, S5y's from
`src_s5y/9r_map5y.wat` and S5x's from `src_s5x/9y_map5x.wat`.

```
{
  "tier": "S5z", "brief": "engine/kernel/briefs/THIRD.md",
  "hashes": { name: H, ... 16 },
  "ztab5": str, "zcon5": str, "record4": str,
  "fields": [ str x 45 ],
  "calls": { name: [ STEP ] x 5 },
  "scripts": { name: [ RECORD ] x 5 }
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64:

| name | over | handed to |
|---|---|---|
| `fnv` | the ice table's 4,096 bytes | `k_column` |
| `lf0`, `lf1` | the bank's first two records, 320 bytes each | `z_law` |
| `lf2`, `lf3` | record 2 as `x_fit` writes it, record 3 as `y_fit` writes it | `z_law`; `lf3` to `y_law` too |
| `lfn` | the dimers' 9,424 bytes at the boot | `l_dimer` |
| `lfn2`, `lfn3`, `lfn4` | the same with 2, 3 or 4 in the word that names their law | `l_dimer` |
| `fx`, `fy` | S5x's map, and S5y's head and the rows its head lays | `x_fit`, `y_fit` |
| `lf4` | record 4 as the fit of the whole map writes it | `z_law` |
| `fz` | `$ZMAP5`'s head and the rows its head lays | `z_fit` |
| `fz300`, `fz241` | its head and its first 300 rows, or its first 241 | `z_fit` |
| `fzinf` | `fz`'s bytes with an infinite x in the first oxygen of row 0 | `z_fit` |

- `ztab5`, `zcon5` and `record4` are the 880, 1,024 and 320 bytes the fit of the whole map writes, two hex digits a
  byte, in the order of the memory. The heads of `sum5.rs` and `fit5z.rs` name every word of them.

## The addresses

The referee's, which `src_s5z/00_memory.wat` takes. The bank stands where S5l lays it and grows to 1,632 bytes.

| global | base | bytes |
|---|---|---|
| `$ZW5` | 0x56B0000 | 64 |
| `$ZROW5` | 0x56B0040 | 64 |
| `$ZTAB5` | 0x56B0100 | 880 |
| `$ZCON5` | 0x56B0800 | 1,024 |
| `$ZSCR5` | 0x56B0C00 | 1,024 |
| `$ZMAP5` | 0x56B1000 | 262,208 |
| `$ZWORK5` | 0x5700000 | 639,920 |
| `$ZMOL5` | 0x57B0000 | 829,440 |
| `$ZDIF5` | 0x5880000 | 207,360 |
| `$ZPAIR5` | 0x58C0000 | 6,451,200 |
| `$ZNEAR5` | 0x5EF0000 | 4,423,680 |

Memory is 1,587 pages. The last page ends at 0x6330000.

## A step

`calls` holds each script's steps in their order, in the forms of `PINS5X_SHAPE.md`: `[name, args]` or `[name, args,
reads]`. A name without `@` is an export of the module, and the gate reads a record after it. `@i32`, `@f64` and
`@back` are the gate's writes into the module's memory and leave no record. An argument is a JSON number, `"0x"` + 16
hex digits for the bits of an f64, a name of `hashes`, or such a name + `" ^ 1"` for the hash with its lowest bit
turned. An address is decimal.

`reads` names what the record holds past the fields of every record: `"digests"`, `"forces"` or `"frame"`.

## A record

A record is an array, read after a call, in the order of `fields`. Every record holds the first 37; the last eight
stand where `reads` is `"frame"`.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing; an f64 for `z_triple`, `z_doubt`, `z_left`, `z_number` and `z_const` | int, or H for those five |
| 1 to 28 | the grown law's own fields of `PINS5Y_SHAPE.md`, `l_digest` to `y_digests` | as there |
| 29 | `z_hash` | H |
| 30, 31 | `z_refusals`, `z_why` | int |
| 32 | `z_energy`, kJ/mol | H |
| 33, 34 | `z_kept(0)`, the pairs the last pass with the term kept, and `z_kept(1)`, those with a contact | int |
| 35 | `z_digests`: the fit's eight, `$ZCON5` from @512, joined by a space; empty unless `reads` is `"digests"` | `H H ...` |
| 36 | `z_forces`: `$F5`'s first 27 words, joined by a space; empty unless `reads` is `"forces"` and three molecules stand | `H H ...` |
| 37 to 44 | the law's fields of a frame, `m_energy` to `m_marks_digest` | as in `PINS5L_SHAPE.md` |

Where `reads` is `"digests"`, place 23 holds the crossing's five and place 28 the grown law's ten beside place 35's
eight. The pins hold no trap.

## The scripts

Each opens with `m_boot` and `k_reset`, and but for `refuse` with `x_fit`, `y_fit` and `z_fit` of the three whole
maps. The declared numbers are B8's.

| script | records | what it reads |
|---|---|---|
| `fit` | 2,036 | the 64 constants, the matrix's 102 words, and for each of the 540 triples its left-out error, its doubt and the term's energy; the first 300 rows fitted and the last 240 read; the first 300 again; the first 241, an odd count, its last triple and the row past it |
| `lay` | 279 | every fourth row of the map in the pass, 135 rows, with the term and without, with their forces |
| `box` | 33 | S5x's 120 waters under law 4, 160 steps with a bath and 20 calls of 4 frames, a frame 8 steps |
| `back` | 26 | laws 4, 3, 2, 1 and 0 in turn; the last seventeen records are `pins5y.json`'s own of `back`, places 0 to 28, their laws laid by `z_law` |
| `refuse` | 106 | 104 calls after the opening two: the eight codes of this tier, the older laws' through `z_law`, the rules of the row of kind 8 |

2,480 records in all.

## The digests

The fit's eight digests name its eight parts, in the order of `fit5z.rs`'s head. A text whose digest `s` differs and
whose earlier ones do not has its fault in part `s`. `pin5z --work <file>` writes the referee's `$ZWORK5` to compare
it word by word.
