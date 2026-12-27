# kernel/pins5n.json: the shape (written by `crates/holon-kernel-ref/examples/pin5n.rs`)

One JSON object written by hand (no serde), in `PINS5Y_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. Arrays keep the order given. `pin5n` runs under `--release` only and every script on
a new mirror of this tier's module (the count in `water5::count5`, the scripts in `water5n`). The contract is
`engine/kernel/briefs/COUNT.md`, B2 to B9. The gate reads this file through `scripts5n.mjs`.

```
{
  "tier": "S5n", "brief": "engine/kernel/briefs/COUNT.md",
  "hashes": { name: H, ... 6 },
  "uw5": int,
  "fields": [ str x 23 ],
  "calls": { name: [ STEP ] x 5 },
  "scripts": { name: [ RECORD ] x 5 }
}
```

- `hashes` is what the scripts hand the calls, each an FNV-1a 64: `fnv` over the ice table's 4,096 bytes, `lf0` and
  `lf1` over the bank's records 0 and 1, `fx` over `$XMAP5`'s 18,144 bytes, `fy` over `$YMAP5`'s head and the rows it
  lays, and `lf3` over record 3 as the fit of the whole map writes it.
- `uw5` is the address of `$UW5` in the referee's memory, 0x56B0000. The count's regions stand past the last page of
  the law below, so a module on another law has them elsewhere. The gate reads the module's own `$UW5` from its text
  and moves every address of a step at or past `uw5` by the difference.

## The regions

| global | from `$UW5` | bytes | what it holds |
|---|---|---|---|
| `$UW5` | 0 | 512 | B2's words; motion `m`'s read `r` at 128 + 40·m + 8·r |
| `$UNAME5` | 0x200 | 4,800 | the molecules named, i32 |
| `$USUM5` | 0x1800 | 10,240 | 256 rows of four f64, travel and the three turnings, and the count i64 |
| `$UCOS5` | 0x4000 | 16,384 | 2,048 f64 |
| `$USPEC5` | 0x8000 | 32,768 | 1,024 rows of four f64 |
| `$URING5` | 0x10000 | 14,745,600 | 256 rows: twelve f64 for every two molecules named |

The words of `$UW5` past B2's are `count5.rs`'s: the steps since the last take i32 @20; the molecule in its own frame
at 88, 96 and 104; the walk's steps i64 @112; the temperature of the last count @120; a molecule's mass over 1 @328;
the time between two readings @336; the scene's molecules i32 @344. Number `c` of two molecules stands side by side in
the ring. A row under an odd count of names holds 0 in the last molecule's place.

## A step

`calls` holds each script's steps in their order, in the forms of `PINS5Y_SHAPE.md`: `[name, args]` or `[name, args,
reads]`. A name without `@` is an export of the module, and the gate reads a record after it. `@i32`, `@f64` and
`@back` are the gate's writes and leave no record. An argument is a JSON number, `"0x"` + 16 hex digits for the bits
of an f64, or a name of `hashes`. An address is decimal. `reads` is `"ring"` where the record reads the whole ring.

## A record

A record is an array, read after a call, in the order of `fields`.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing | int; H for the four that return an f64 |
| 1 to 18 | the law's own fields of `PINS5L_SHAPE.md`, `l_digest` to `F5` | as there |
| 19 | `u_digest`: FNV-1a 64 over the count's first page past its two words of refusal, then the row taken last | H |
| 20, 21 | `u_refusals`, `u_why` | int |
| 22 | `ring`: FNV-1a 64 over the ring's 256 rows, by whole words of 64 bits; empty unless `reads` is `"ring"` | H |

`u_read`, `u_power`, `u_wave` and `u_width` return an f64. Reads 0, 1 and 3 of `u_read` are in `kT` a molecule and
read 2 in `K_B`. Read 4 is in Å² a direction for travel and in square radians for a turning, and 0 for the whole.
The pins hold no trap.

## The scripts

Each opens with `m_boot` and `k_reset`.

| script | what it reads |
|---|---|
| `hear` | S5y's 120 waters under law 3, heard at every second of 1,200 steps; the ring; counts at 300 and 250 K |
| `odd` | an odd count of names under law 1, a take at every third step, past 256 takes; a start of one molecule |
| `cosine` | sums written as one cosine a motion, 200, 600, 1,000 and 600 cm⁻¹, and the count at five temperatures |
| `free` | 120 waters under no force, velocities drawn at 300 K, 1,100 steps |
| `refuse` | each code, the readings out of their ranges, and a walk that another call moved |

## The refusals

| code | when |
|---|---|
| 1 | no scene, or one that is not of rigid waters |
| 2 | `gap` outside 1 to 8 |
| 3 | no molecule named, or over 1,200 |
| 4 | a height that is no number, or `lo` over `hi` |
| 5 | no start stands for this scene, or the walk was moved by another call since the last `u_steps` |
| 6 | `T` outside 1 to 10,000 K |
| 7 | fewer than 512 takes |
| 8 | the law laid is record 0, whose units hold no electron |
| 9 | a motion's own sum is not over 0 |
