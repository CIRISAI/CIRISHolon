# kernel/pins5x.json: the shape (written by `crates/holon-kernel-ref/examples/pin5x.rs`)

One JSON object written by hand (no serde), in `PINS5L_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. Arrays keep the order given. `pin5x` runs under `--release` only and every script on
a new mirror of the crossing's module (`holon_kernel_ref::water5::Mirror::new_cross`, the crossing in
`water5::cross`, the fit in `water5::fit5`, the scripts in `water5x`). `pin5x --print` writes nothing. The contract is
`engine/kernel/briefs/CROSSING.md`, B8 and B9. The map comes from `src_s5x/9y_map5x.wat`, which `map5x` writes first.

```
{
  "tier": "S5x", "brief": "engine/kernel/briefs/CROSSING.md",
  "hashes": { "fnv": H, "lf0": H, "lf1": H, "lf2": H, "lfn": H, "lfn2": H, "lfnt": H, "fx": H, "fx0": H },
  "xtab5": str, "xcon5": str, "record2": str,
  "fields": [ str x 33 ],
  "calls": { name: [ STEP ] x 7 },
  "scripts": { name: [ RECORD ] x 7 }
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64:

| name | over | handed to |
|---|---|---|
| `fnv` | the ice table's 4,096 bytes | `k_column` |
| `lf0`, `lf1` | the bank's first two records, 320 bytes each | `x_law`, `l_law` |
| `lf2` | record 2 as the fit writes it | `x_law` |
| `lfn` | the dimers' 9,424 bytes at the boot | `l_dimer` |
| `lfn2` | the same with 2 in the word that names their law | `l_dimer` |
| `lfnt` | `lfn2`'s bytes with `turn`'s tie written over row 5 | `l_dimer` |
| `fx` | the map's 18,144 bytes at `$XMAP5` | `x_fit` |
| `fx0` | the same with its 64 fitted rows zero | `x_fit` |

- `xtab5`, `xcon5` and `record2` are the 3,072, 1,024 and 320 bytes the fit writes, two hex digits a byte, in the
  order of the memory. A text whose `x_hash` differs finds its first wrong word there.

## A step

`calls` holds each script's steps in their order. A step is `[name, args]` or `[name, args, reads]`.

A name without `@` is an export of the module: the gate calls it and reads a record after it. A name with `@` is a
write of the gate's into the module's memory, and leaves no record:

| write | args | does |
|---|---|---|
| `@i32` | address, value | writes an i32 |
| `@f64` | address, values | writes f64 words, one after another |
| `@zero` | address, count | writes `count` zero bytes |
| `@back` | n | takes the last `n` writes back, the last first |

An argument has one of four forms:

| form | is |
|---|---|
| a JSON number | an i32, or an f64 whose decimal has nine characters or fewer; the export's own type says which |
| `"0x"` + 16 hex digits | the bits of an f64 |
| a name of `hashes` | that hash, as an i64 |
| a name of `hashes` + `" ^ 1"` | that hash with its lowest bit turned, as an i64 |

An address is decimal.

`reads` names what the record holds past the fields of every record: `"digests"`, `"forces"` or `"frame"`.

## A record

A record is an array, read after a call, in the order of `fields`. Every record holds the first 25; the last eight
stand where `reads` is `"frame"`.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing; `x_pair`'s is an f64, hartree | int, or H for `x_pair` |
| 1 to 18 | the law's own fields of `PINS5L_SHAPE.md`, `l_digest` to `F5` | as there |
| 19 | `x_hash` | H |
| 20, 21 | `x_refusals`, `x_why` | int |
| 22 | `m_mom_bound`, u Å/ps: it carries the sum of the forces' sizes | H |
| 23 | `digests`: the fit's five, `$XCON5` from @512, joined by a space; empty unless `reads` is `"digests"` | `H H ...` |
| 24 | `forces`: the first 18 words of `$F5`, the donor's O, H, H and the acceptor's, x y z each, kJ/mol a Å, joined by a space; empty unless `reads` is `"forces"` | `H H ...` |
| 25 to 32 | the law's fields of a frame, `m_energy` to `m_marks_digest` | as there |

The pins hold no trap.

## The scripts

Each opens with `m_boot`, `k_reset` and, but for `refuse`, `x_fit`. The declared numbers are B9's.

| script | records | what it reads |
|---|---|---|
| `fit` | 135 | the crossing of the 65 pairs in bohr and hartree, by the blend and by the shortest contact; the fit twice |
| `nodes` | 271 | the 65 pairs in the pass under four masks, with their forces, 260 of them |
| `turn` | 207 | a bond turned through a tie of two contacts, 97 places by each rule, and a tie by bits |
| `sweep` | 195 | the bond drawn from 2.2125 to 8.025 Å, 94 places with the crossing and without |
| `box` | 31 | 120 waters under law 2, 160 steps with a bath and 20 calls of 4 frames, a frame 8 steps |
| `back` | 17 | law 2, law 1 and law 0 in turn; the last seven records are the law's own of `law0` |
| `refuse` | 38 | 36 calls after the opening two |

894 records in all.
