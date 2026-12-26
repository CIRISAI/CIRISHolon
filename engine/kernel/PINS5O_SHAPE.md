# kernel/pins5o.json: the shape (written by `crates/holon-kernel-ref/examples/pin5o.rs`)

One JSON object written by hand (no serde), in `PINS5Z_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. `pin5o` runs under `--release` only and every script on a new mirror of this tier's
module (`Mirror::new_third`, the looks in `water5::look5`, the scripts in `water5o`). The contract is
`engine/kernel/briefs/LOOKS.md`, B2 to B8. The order of the operations is in the head of `look5.rs`.

```
{
  "tier": "S5o", "brief": "engine/kernel/briefs/LOOKS.md",
  "hashes": { name: H, ... },
  "fields": [ str x 61 ],
  "calls": { name: [ STEP ] x 4 },
  "scripts": { name: [ RECORD ] x 4 }
}
```

- `hashes` is `pins5z.json`'s own sixteen, by the same names.
- A step is `[name, args]` or `[name, args, reads]`, as in `PINS5Z_SHAPE.md`: a name without `@` is an export of the
  module and leaves a record; `@i32`, `@f64` and `@back` are the gate's writes and leave none. `@f64` takes an address
  and then any number of f64, one after another.

## A record

Read after a call, in the order of `fields`. Every record holds the first 53; the last eight stand where `reads` is
`"frame"`. The words of the head are read at `$OW5` = 0x6330000, 103,219,200.

| place | field | form |
|---|---|---|
| 0 | the call's return, 0 where a call returns nothing; an f64 for `o_third`, `o_power` and `o_level` | int, or H |
| 1 to 36 | `pins5z.json`'s own, `l_digest` to `z_forces` | as there |
| 37, 38 | `o_refusals()`, `o_why()` | int |
| 39, 40, 41 | `m`, `j`, `s`: i32 at @8, @12, @16 | int |
| 42, 43 | `looks`, `open`: i32 at @20, @24 | int |
| 44 | `tau`: f64 at @32 | H |
| 45, 46, 47 | `wn`, `wf`, `w3`: f64 at @40, @48, @56 | H |
| 48 | `pot`: f64 at @64 | H |
| 49 | `o_level()`, the f64 at @72 | H |
| 50, 51, 52 | `e`, `all`, `beat` of the last pick: f64 at @96, @104, @112 | H |
| 53 to 60 | the law's fields of a frame, `m_energy` to `m_marks_digest` | as in `PINS5L_SHAPE.md` |

`$m_DT` stands in place 1's digest. No script reads `"digests"` or `"forces"` but on the three fits.

## The scripts

Each but `refuse` opens with `m_boot`, `k_reset`, `x_fit`, `y_fit` and `z_fit` of the three whole maps.

| script | records | what it reads |
|---|---|---|
| `one` | 34 | S5z's `box` with `o_beat(0.0025, 1, 1)` after its column. Without that call's record, places 0 to 36 and the last eight are `pins5z.json`'s `box`, byte for byte |
| `beat` | 86 | under laws 4, 3 and 0: 120 waters, 160 steps in a bath; then with the bath off, for 3 and 3, 4 and 2, 2 and 2 steps and looks a beat of 10 fs, `o_beat` and four times `o_beats(5)`; then `m_advance(1)` inside a beat, `m_frame(1)` with no frame, `m_set_frame` and `m_frame(1)` |
| `look` | 231 | law 4, 120 waters: 64 looks at 1.25 fs with the steps between; every third look of the three parts, `k` 1 to 8, and calls out of range; `o_power` at the first, the last and past the last; looks with no step and with two steps between. Then a table of 400 looks written at `$OTAB5`, and `o_pick` on it at several temperatures, each pick walked for one beat |
| `refuse` | 55 | every code of B7, and a scene laid while a beat stands |

406 records in all.
