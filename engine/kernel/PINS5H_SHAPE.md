# kernel/pins5h.json: the shape (written by `crates/holon-kernel-ref/examples/pin5h.rs`)

One JSON object written by hand (no serde). Every f64 is the string `"0x"` and 16 lowercase hex digits of its bits,
and a hash is the same form over its u64: `H` below. A count, an account and a ledger are decimal text, `D`. An `i32`
is a JSON number. `pin5h` runs under `--release` only. The beat is `water5::beat5`, whose head gives every operation
in order; the scripts are in `water5h`. The contract is `engine/kernel/briefs/CELLS.md`, B2 to B9.

```
{
  "tier": "S5h", "brief": "engine/kernel/briefs/CELLS.md",
  "sheet": { "file": "sheet5.bin", "bytes": int, "sha256": str },
  "law": [ H x 6 ],
  "call_fields": [ "call", "arguments", "return", "f_why" ],
  "record_fields": [ str x 11 ],
  "accounts": [ str x 33 ],
  "scripts": [ { "name": str, "steps": [ STEP ], "records": [ R ] } ]
}
STEP = [ str, [ int | H ... ], int | H | D, int ]      // a call of the module's export of that name
     | [ "@boot", [], 31098, int ]                      // the gate lays sheet5.bin at p_base() and calls p_boot
     | [ "@rec", [], int, int ]                         // a record is taken: its place in "records"
```

## A script

A script runs on a new instance of the module. Its steps are repeated in order as they stand, so the gate holds no
script of its own. The names are the exports' names: `f_law`, `f_begin`, `f_guard`, `f_pool`, `f_settle`, `f_heat`,
`f_face`, `f_lid`, `f_push`, `f_pull`, `f_medium`, `f_tick`, `f_ticks` are S5f's and S5v's, `f_beats`, `f_fold`,
`f_open`, `f_acuity`, `f_next`, `f_cell`, `f_at` are the beat's. Among the arguments a number is an `i32` and a string
is an f64. A return is a number for an `i32` and `H` for an f64. `f_why` is what `f_why()` gives after the call. A
step that begins with `@` is no call and takes no part in the chain; its last number is 0.

| scripts | what they run |
|---|---|
| `rest5`, `slosh5`, `freeze5`, `boil5`, `triple5`, `ice7_5`, `vent5`, `walls5`, `odd`, each with `.1`, `.3`, `.8`, `.0` after its name (no `.8` of `ice7_5`, `walls5`, `odd`) | S5f's opening, then 200 beats held at 1, 3 or 8 ticks, or at the module's pick (`.0`), with S5f's change of the faces or the push half way |
| `span` | `freeze5` by the pick to ten times one after another, two of them already past |
| `fold` | `freeze5` folded along both, with beats, ticks, a step of the medium, a pull, a settling and an acuity while folded; opened by a held wall |
| `slab` | `slosh5` pushed along x alone, folded along y; opened by a push along y |
| `tilt` | a pool at rest, 7 a side, every wall held, its pull turned by 10 degrees along x: 300 beats at the pick, 60 a record |
| `refuse` | every code of the calls the beat brings, what a refused call leaves, and the readings with no box laid |

Where a script's medium moves, `f_medium` is called before each beat with S5f's step taken as many times as the beat
has ticks (`m`, or `mnext`). The numbers stand in the pins, so the gate computes none.

## A record

The gate reads a record's fields in this order, for the digest opens the box. Fields 1 to 7 are read as the box
stands, folded or not.

| field | what it is |
|---|---|
| 0 `label` | the text of the place |
| 1 `cells` | `[H x 10]`: `f_cell(0)` to `f_cell(9)`: `mnext`, `look`, `who`, `fold`, `beats`, `sticks`, `cour`, `aT`, `aR`, `aP`, each a double |
| 2 `head` | `[seen, ask, fnx, fny, Dp]`: the i32 at 4, 16, 20 and 24 of the head, and the f64 at 48, `H` |
| 3 `next` | `f_next()`, `H` |
| 4 `time` | `f_time()`, `H` |
| 5 `counts` | `[D x 5]`: `f_count(0)` to `f_count(4)` |
| 6 `accounts` | `[D x 33]`: `f_acc(i, 1)·2^64 + (f_acc(i, 0) as unsigned)` |
| 7 `ledgers` | `[D x 5]`: `f_book`, in the same form: `0` in every record |
| 8 `digest` | `f_digest()`, `H`. It opens the box: `fold` is 0 and `ask` 1 after it where the box was folded |
| 9 `state` | the digest of the kept arrays, `H`, below, read after the digest |
| 10 `chain` | the chain so far, `H` |

The head begins at `$BW5` + 0x3C0000, and its words are the brief's B1: i32 `mnext` 0, `seen` 4, `who` 8, `fold` 12,
`ask` 16, `fnx` 20, `fny` 24, `free` 28, `single` 96; i64 `beats` 32, `sticks` 40; f64 `Dp` 48, `look` 56,
`cour` 64, `aT` 72, `aR` 80, `aP` 88.

**The state** is one FNV-1a 64 (`FLOW.md`, B12) over the box's entries of the kept arrays, each in its little-endian
bytes: first S5f's 36 arrays in `PINS5F_SHAPE.md`'s order and counts, `M` to `LPH`; then the beat's seven, `C2`, `SL`,
`MISS`, `T0`, `T1` (f64), `D0`, `D1` (i64), `NC` entries each, at `$BW5` + 0, 0x28000, 0x50000, 0x78000, 0xA0000,
0xC8000, 0xF0000. With no box laid it is 0. `NC` and the faces' counts are those of the box as laid.

**The chain** is one FNV-1a 64 over the whole of a script. After each call it takes the call's return (four
little-endian bytes of an `i32`, the eight of an f64), then `f_why()` and `f_refusals()` (four bytes each), then the
ten doubles of `f_cell(0)` to `f_cell(9)` (eight bytes each). It takes no digest, so a folded box stays folded from
call to call and only a record opens it. A record holds its value after the last call before the record.
