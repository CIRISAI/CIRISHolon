# kernel/pins5c.json: the shape (written by `crates/holon-kernel-ref/examples/pin5c.rs`)

One JSON object written by hand (no serde), in `PINS5N_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a digest is the same form over its u64; `H` below means such a string.
Other integers are JSON numbers. Arrays keep the order given. `pin5c` runs under `--release` only and every script on
a new mirror of this tier's module (the count in `water5::count5` and `water5::count5c`, the scripts in `water5c`).
The contract is `engine/kernel/briefs/STEP.md`, B2 to B7. The gate reads this file through `scripts5c.mjs`.

```
{
  "tier": "S5c", "brief": "engine/kernel/briefs/STEP.md",
  "hashes": { name: H, ... 6 },
  "uw5": int,
  "fields": [ str x 23 ],
  "calls": { name: [ STEP ] x 4 },
  "scripts": { name: [ RECORD ] x 4 }
}
```

`hashes`, `uw5`, `fields`, a step and a record are `PINS5N_SHAPE.md`'s, and so are the count's six regions. What
S5c adds stands below.

## The words that S5c adds to `$UW5`

| from `$UW5` | form | what it holds |
|---|---|---|
| 352 | f64 | the step that the count takes the walk to have made, ps. A start writes the walk's own, `u_step` another |
| 360 to 392 | five f64 | the heats of the last count: travel, the turnings about x, y and z, the whole |
| 400 to 432 | five f64 | read 5 of the last count, the first order that the walk's own pushes show, in `kT` |

The ten words from 360 are zero after a start and after a count at a step of zero. They stand in the count's first
page, so the field `u_digest` of a record holds them.

## A record

Place 0 holds H for the five calls that return an f64: `u_read`, `u_power`, `u_wave`, `u_width` and `u_heat`.
`u_step` returns an int. Read 5 of `u_read` is in `kT` a molecule. `u_heat` is a ratio of two heats. The pins hold
no trap.

## The scripts

Each opens with `m_boot` and `k_reset`.

| script | what it reads |
|---|---|
| `hear` | S5n's walk of `hear`: 120 waters under law 3, heard at every second of 1,200 steps of 2.5 fs. The count at 300 K under the walk's own step with every read, then under 5 fs, 1.25 fs and zero with the whole's six reads and its heat; a new start, and a step taken before the 512 takes stand |
| `cosine` | sums written as one cosine a motion, 200, 600, 1,000 and 600 cm⁻¹, 5 fs between two readings; counts at 250 and 300 K under 2.5 fs with every read at 250 K, then under 5 fs, 1.25 fs and zero |
| `two` | the same with a second cosine a motion, 450, 900, 300 and 1,500 cm⁻¹, of 0.5, 0.75, 0.25 and 0.125 of the first one's heat |
| `refuse` | `u_step`'s codes, its bound, a zero of either sign, a refused start and a new one, the reads out of range, and a count at a step of zero |

A count at a step of zero is S5n's count. The gate's G3 runs the calls of `pins5n.json` on this tier's module with
`u_step(0)` after every start that names a water, and holds every record to `pins5n.json`.

## The refusals

The codes 1 to 9 are `PINS5N_SHAPE.md`'s. `u_step` adds one.

| code | when |
|---|---|
| 5 | `u_step` before a start |
| 10 | a step under 0, over the time between two readings, or no number |
