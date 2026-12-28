# kernel/pins5g.json: the shape (written by `crates/holon-kernel-ref/examples/pin5g.rs`)

One JSON object written by hand (no serde), in `PINS5N_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. Arrays keep the order given. `pin5g` runs under `--release` only and every script on
a new mirror of this tier's module (the spread in `water5::spread5g`). The contract is
`engine/kernel/briefs/SPREAD.md`, B1 to B11. The gate reads this file through `scripts5g.mjs`.

```
{
  "tier": "S5g", "brief": "engine/kernel/briefs/SPREAD.md",
  "hashes": { name: H, ... 3 },
  "fields": [ str x 9 ],
  "calls": { name: [ STEP ] x 7 },
  "scripts": { name: [ RECORD ] x 7 }
}
```

- `hashes` is what the scripts hand the calls: `fnv`, an FNV-1a 64 over the ice table's 4,096 bytes; `lf1`, the
  same over the bank's record 1; `sf7`, the digest of law 7's numbers that `s_hash` returns.
- The scripts are `zero`, `spread`, `three`, `own`, `spring`, `refuse` and `noise`, 373 records in all. The first six
  are the second edition's 288 records, which the third edition's module and referee hold by bits.

## The scripts

| script | what it walks |
|---|---|
| `zero` | 120 waters of law 7, widths of zero: steps on every look and on a beat, with the sides read, and with the spread off |
| `spread` | coins, the trial's four widths, the four baths steered over 0.25 ps, a third look at every 4th step; the sides for the push at a stretch of 0.002; the classical walk with the sides read |
| `three` | three values, a third look at every 3rd step, draws by `g_fill` and `g_draw` |
| `own` | each molecule's own widths, kept over 50 steps and over 2, their widths read; then the classical walk reading its own springs |
| `spring` | 120 waters that push on nothing, each centre in a spring of 1,600 kJ/mol/Å², a given width and the molecule's own |
| `refuse` | every refusal, codes 1, 2, 3, 4, 5, 6 and 8; numbers that are no numbers; a scene of another size |
| `noise` | the fourth edition (B8', B8''): coins, the trial's four widths, the baths' noise at 10 and 40 a ps over 40 steps; one kind's rate at 0; the classical walk; the drift free; the rates' bounds, code 4, and no start, code 3 |

## A step

`calls` holds each script's steps in their order, in the forms of `PINS5N_SHAPE.md`: `[name, args]`. A name without
`@` is an export of the module, and the gate reads a record after it. `@f64` is the gate's write of doubles at an
address and leaves no record. An argument is a JSON number, `"0x"` + 16 hex digits for the bits of an f64, or a name
of `hashes`. An address is decimal.

## A record

A record is an array, read after a call, in the order of `fields`.

| place | field | form |
|---|---|---|
| 0 | `ret`: the call's return, 0 where a call returns nothing | int; H for `g_draw`, `g_wide`, `g_width`, `g_read` and for a digest |
| 1 | `m_steps` | decimal text |
| 2 | `m_state_digest` | H |
| 3, 4 | `m_e_pot`, `m_e_kin`, kJ/mol of the scene | H |
| 5 | `g_digest`: FNV-1a 64 by whole words over the spread's 63 words past its two of refusal, then, where a start stands, the draws, the own sums and `$F5` of the scene's molecules | H |
| 6, 7 | `g_refusals`, `g_why` | int |
| 8 | `side`: FNV-1a 64 over the sides' region, nine words a molecule of the start that stands; the basis where no start stands | H |

The spread's words and regions are listed at the head of `src_s5g/9z_spread5.wat`.
