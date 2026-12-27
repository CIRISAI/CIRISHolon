# kernel/pins5v.json: the shape (written by `crates/holon-kernel-ref/examples/pin5v.rs`)

One JSON object written by hand (no serde), in `PINS5Y_SHAPE.md`'s forms: an f64 and a digest are the string `"0x"`
and 16 lowercase hex digits of its bits, `H` below. Counts are JSON numbers. An f64 among a call's arguments is a
decimal of nine characters at the most where that reads back as itself, and `H` where it does not. `pin5v` runs under
`--release` only. The book is `water5::press`, the handing is in `water5::flow`, the scripts are in `water5v`. The
contract is `engine/kernel/briefs/SHEET.md`, B1 to B4.

```
{
  "tier": "S5v", "brief": "engine/kernel/briefs/SHEET.md", "law": "s5y",
  "hashes": { name: H, ... 5 },
  "fields": [ str x 14 ],
  "calls": { name: [ STEP ] x 5 },
  "scripts": { name: [ RECORD ] x 5 },
  "six": [ number x 6 ],
  "flow_fields": [ str x 5 ],
  "flow": [ { "name": str, "calls": number, "records": [ [ str, H, H, H, H ] ] } x 4 ],
  "hand_fields": [ str x 6 ],
  "hand": [ [ str, [ arguments ], number, number, number, H ] ]
}
```

- `law` is the tier whose module the book is joined to: the gate takes the law's own scripts from `scripts<law>.mjs`
  and its exports from `kernel_<law>.wasm`.
- `hashes` is what the calls are handed: `fnv` of the ice table, `fnv1` of S5's slab, and the law's own three, `fx`,
  `fy` and `lf3` (`PINS5Y_SHAPE.md`).
- A `STEP` is `[name, [arguments]]`. A name that begins with `@` is the gate's write into the memory and leaves no
  record: `@f64` at 656 lays the header's floor and ceiling. Every other name is an export, and leaves one record.
- A `RECORD` holds, in the order of `fields`: the return (`v_sum`'s as its bits), `v_count`, the five sums,
  `v_digest`, `k_digest`, `m_state_digest`, `m_e_pot`, `m_e_kin`, `k_count` and `k_why`.

| script | what it walks |
|---|---|
| `gas` | 360 molecules in a side of 60 Å, both walls leaned on: 200 steps with the bath off, 40 with it on |
| `box` | the same number in a side of 21.1 Å, 0.80 g/cm³ by the column's rise, both walls leaned on |
| `slab` | the same number in a side of 22.4 Å with free ends, held; no wall is leaned on |
| `kinds` | S5b's scene of molecules of three, two and one site under law 0, 40 steps |
| `refuse` | the book with no molecule, with no step, past the ends of `v_sum`, under a frame, and cleared |

- `six` is the numbers that `flow` is run on. No text types one of them. `flow` is S5f's `freeze5`, `hot5`, `cold5`
  and `rise`, each with `f_law` before its first call. A record is S5f's label, digest, time, state and chain
  (`PINS5F_SHAPE.md`).
- `hand` is the handing's own calls in order, each with its return, `f_why`, `f_refusals` and `f_digest`. `@boot`
  boots `sheet5.bin`.

The page. `v_base()` is its address, the end of the law's memory. `handed` i32 stands at 0, the count i64 at 8, the
five sums at 16 to 48, the flow's six numbers at 64 to 104. `v_digest` reads bytes 8 to 55.

## What a next law gives

The fragment `src_s5v/9v_book5.wat` and the fork `src_s5v/9f_flow5.wat` join a next law's module with one number
changed, the global `$VW5`. `build_s5v.sh` writes that number. The law gives:

1. **Its folder of fragments**, by `build_s5v.sh out.wasm --law DIR`. The folder is laid over S5y's fragments, a file
   in the place of the file of its name; a law that lies on another gives `--law` twice, the lower first. Its
   `00_memory.wat` has one line `(memory (export "memory") P P)`. The page's address is `P · 65536`, and the module
   has `P + 1` pages. A fragment that asks for another of a lower tier's stages it in its own folder.
2. **The names the book reads**: `$HEAD0` with `n5` at 640, `floor5` at 656 and `ceil5` at 664; `$R5`, `$V5` and `$F5`
   of 72 bytes a molecule; `$MTYPE5` and `$m_rowc`; `$m_term` with the walls' row of kind 3; `$m_ACCEL`, `$m_zero`,
   `$m_fnv`; and `$k_steps`. A law of three molecules adds its force to `$F5` before the step ends, and the book
   holds.
3. **In the referee**, three items of `water5v.rs`: `LAW`, its tier's name; `opening`, the calls that lay it; `start`,
   a new mirror of its module; with the hashes those calls name in `hashes`. Then `pin5v` writes the pins again.
4. **For the gate**, `scripts<law>.mjs` with `NAMES`, `pins`, `run` and `apart`, as `scripts5y.mjs` has them, and
   `kernel_<law>.wasm`. `plants5v.mjs` names the file and the folder of the law's own call in `LAW`.
5. **For the runs**, a row program whose exported class `Own` lays the law and has `lay`, `bath`, `zone`, `bins` and
   `told`, as `row5y.mjs`'s does, with its `R1.json`: `press5v.mjs W1:0.80 --module FILE --law FILE --row DIR --t0 T`.
