# kernel/pins5y.json: the shape (written by `crates/holon-kernel-ref/examples/pin5y.rs`)

One JSON object written by hand (no serde), in `PINS5X_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. Arrays keep the order given. `pin5y` runs under `--release` only and every script on
a new mirror of this tier's module (`holon_kernel_ref::water5::Mirror::new_grown`, the term in `water5::poly5`, the
fit in `water5::fit5y`, the scripts in `water5y`). The contract is `engine/kernel/briefs/GROWN.md`, B7 and B8. The map
comes from `src_s5y/9r_map5y.wat`, which `map5y` writes first from `map5y.json`, and S5x's from
`src_s5x/9y_map5x.wat`.

```
{
  "tier": "S5y", "brief": "engine/kernel/briefs/GROWN.md",
  "hashes": { name: H, ... 16 },
  "ytab5": str, "ycon5": str, "record3": str,
  "fields": [ str x 37 ],
  "calls": { name: [ STEP ] x 7 },
  "scripts": { name: [ RECORD ] x 7 }
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64:

| name | over | handed to |
|---|---|---|
| `fnv` | the ice table's 4,096 bytes | `k_column` |
| `lf0`, `lf1` | the bank's first two records, 320 bytes each | `y_law` |
| `lf2` | record 2 as `x_fit` writes it | `y_law`, `l_law` |
| `lfn` | the dimers' 9,424 bytes at the boot | `l_dimer` |
| `lfn2` | the same with 2 in the word that names their law | `l_dimer` |
| `fx` | `$XMAP5`'s 18,144 bytes | `x_fit` |
| `lf3` | record 3 as the fit of the whole map writes it | `y_law`, `x_law` |
| `lfn3` | the dimers with 3 in the word that names their law | `l_dimer` |
| `lfnt3` | `lfn3`'s bytes with `turn`'s tie written over row 5 | `l_dimer` |
| `fy` | `$YMAP5`'s head and the rows its head lays | `y_fit` |
| `fy336`, `fy341` | its head and its first 336 rows, or its first 341 | `y_fit` |
| `fyinf` | `fy`'s bytes with an infinite x in the first oxygen of row 0 | `y_fit` |
| `lfna`, `lfnb` | `lfn3`'s bytes with the map's rows of `nodes` over rows 0 to 56, a batch each | `l_dimer` |

- `ytab5`, `ycon5` and `record3` are the 1,152, 1,024 and 320 bytes the fit of the whole map writes, two hex digits a
  byte, in the order of the memory. The heads of `poly5.rs` and `fit5y.rs` name every word of them.

## The addresses

The referee's, which `src_s5y/00_memory.wat` takes. The bank stands where S5l lays it and grows to 1,312 bytes.

| global | base | bytes |
|---|---|---|
| `$YW5` | 0x54A0000 | 64 |
| `$YTAB5` | 0x54A0100 | 1,152 |
| `$YCON5` | 0x54A0800 | 1,024 |
| `$YMAP5` | 0x54A1000 | 163,904 |
| `$YWORK5` | 0x54D0000 | 1,946,368 |

Memory is 1,387 pages. The kernel's text has one region more, the term's work `$YSCR5`, 640 bytes at 0x54A0580. Its
`$YWORK5` is 1,959,616 bytes, 13,248 past the referee's, for the twelve rows that its forward triangle runs side by
side.

## A step

`calls` holds each script's steps in their order, in the forms of `PINS5X_SHAPE.md`: `[name, args]` or `[name, args,
reads]`. A name without `@` is an export of the module, and the gate reads a record after it. `@i32`, `@f64` and
`@back` are the gate's writes into the module's memory and leave no record. An argument is a JSON number, `"0x"` + 16
hex digits for the bits of an f64, a name of `hashes`, or such a name + `" ^ 1"` for the hash with its lowest bit
turned. An address is decimal.

`reads` names what the record holds past the fields of every record: `"digests"`, `"forces"` or `"frame"`.

## A record

A record is an array, read after a call, in the order of `fields`. Every record holds the first 29; the last eight
stand where `reads` is `"frame"`.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing; an f64 for `y_pair`, `y_doubt`, `y_left`, `y_number` and `y_const` | int, or H for those five |
| 1 to 18 | the law's own fields of `PINS5L_SHAPE.md`, `l_digest` to `F5` | as there |
| 19 to 24 | the crossing's fields of `PINS5X_SHAPE.md`, `x_hash` to `forces` | as there |
| 25 | `y_hash` | H |
| 26, 27 | `y_refusals`, `y_why` | int |
| 28 | `y_digests`: the fit's ten, `$YCON5` from @512, joined by a space; empty unless `reads` is `"digests"` | `H H ...` |
| 29 to 36 | the law's fields of a frame, `m_energy` to `m_marks_digest` | as there |

Where `reads` is `"digests"`, place 23 holds the crossing's five beside place 28's ten.

The pins hold no trap.

## The scripts

Each opens with `m_boot` and `k_reset`, and but for `refuse` with `x_fit` and `y_fit` of the whole map. The declared
numbers are B8's.

| script | records | what it reads |
|---|---|---|
| `fit` | 1,697 | the 64 constants, the 136 numbers, and for each of the 456 pairs its left-out error, its doubt and the term's energy; the first 336 rows fitted and the last 120 read; the first 336 again; the first 341, a count that is no multiple of the four and the twelve pairs the kernel takes at a time, its last pair and the row past it |
| `nodes` | 240 | every fourth row of the map in the pass, 114 rows in two batches, with the term and without, with their forces |
| `turn` | 105 | S5x's bond turned through 97 places, and its tie by bits, under law 3 |
| `sweep` | 196 | S5x's bond drawn from 2.2125 to 8.025 Å, 94 places with the term and without |
| `box` | 32 | S5x's 120 waters under law 3, 160 steps with a bath and 20 calls of 4 frames, a frame 8 steps |
| `back` | 21 | laws 3, 2, 1 and 0 in turn; the last fourteen records are `pins5x.json`'s own of `back`, places 0 to 24 |
| `refuse` | 78 | 76 calls after the opening two: the seven codes of this tier, the law's through `y_law`, the rules of the row of kind 7 |

2,369 records in all.

## The digests

The fit's ten digests name its ten parts, in the order of `fit5y.rs`'s head: the pairs, the seven rates' scales and
normal matrices, the winner's factor, its answer and errors. A text whose digest `s` differs and whose earlier ones do
not has its fault in part `s`. `pin5y --work <file>` writes the referee's `$YWORK5` to compare it word by word.
