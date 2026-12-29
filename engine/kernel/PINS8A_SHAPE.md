# kernel/pins8a.json: the shape (written by `crates/holon-splash-ref/examples/pin8a.rs`)

One JSON object written by hand (no serde). Every f32 is the string `"0x"` and the 8 lowercase hex digits of its bits, a
digest is a SHA-256 in lowercase hex, and every other number is a whole one and a JSON number. `pin8a` runs under
`--release` only, each script on the referee from nothing. The contract is `engine/kernel/briefs/SPLASH.md`.
`gate8a.mjs` plays the same scripts on the module and compares every number and digest: P3 the records, P4 the calls.
`pins8a.sha256` lists this file, the scripts' text, the module and the fragments of `src_s8a/`.

```
{ "tier": "S8a", "brief": "engine/kernel/briefs/SPLASH.md",
  "text": { "file": "scripts8a.txt", "bytes": n, "sha256": "..." },
  "record_fields": [ 14 names ], "arrays": [ 80 names ], "scripts": [ SCRIPT x 46 ] }
```

`text` is the file that `pin8a` read. `node scripts8a.mjs --write` prints it, and `scripts8a.mjs` is where the scripts
are made. A script there stands behind the line `script <name>`, one call a line.

## A script

```
{ "name": "still.1", "sha256": "...", "gives": [ n, ... ], "records": [ RECORD, ... ], "called": [ STEP, ... ] }
```

- `name` is a name and a seed: 22 names, each as `.1` and `.2`, and two scripts of rough play. `sha256` is the digest
  of the script's own lines, each with its line end.
- `gives` holds what the calls gave, in their order, for the eight that give a number: `begin world fill put thing pour
  drain free`.
- `records` has a record for every line `say`.
- `called` has the steps that are made call by call. After a line `say calls n` they are the next `n` steps.

## A record: 14 fields

| place | field | read by | what it is |
|---|---|---|---|
| 0 | frame | `w_num(17)` | the steps since `begin` |
| 1, 2, 3 | parcels, ice, steam | `w_num(0)`, `(8)`, `(9)` | all parcels, those of ice, those of steam |
| 4 | owed | `w_owed` | the heat that is there less what the books say: 0 |
| 5, 6 | rounds, rounds_volume | `w_num(12)`, `(13)` | the rounds of the last step's two solves |
| 7, 8, 9 | cells, faces, meetings | `w_num(11)`, `(3)`, `(4)` | cells of water, covered faces, meetings of movers |
| 10 | pieces | the movers | the pieces of ice that are there |
| 11 | fastest | `w_num(15)` | the speed of the fastest parcel in cells a second, an f32 |
| 12 | state | `w_at` | the digest of the state |
| 13 | look | `w_look` | the digest of what the picture reads, 8 bytes a parcel |

The state is the bytes of `px pv ph pt pk pl` for the parcels that are there, of the 64 movers `mv`, of `hq` for every
cell, of the ten numbers of `books`, and of the die `w_num(18)` as a u32, one after another, little-endian
(`Splash::bytes`; the arrays are the ones of `map8a.mjs`).

## A step made call by call: 18 digests

One for each call `w_call(k, dt)`, `k` from 0 to 17: the first 16 digits of a SHA-256 over all that the call changed. It
takes the 39 numbers of `w_num` as f64 behind the word `numbers`, where one of them changed, and then every array of
`arrays` that changed, in that order, each behind its name. An array has as many entries as `map8a.mjs` counts. A call
that changes nothing has the digest of nothing, `e3b0c44298fc1c14`. The working room (`r z s q pairs`) and the picture's
table (`look`) are not held here.

## What the scripts reach

Together they reach every line of every call of the referee, and take 460 of its 482 conditions both ways. Of the other
22, 16 refuse what cannot be, a world, a step or a call on a thing that is not there, and P8 asks for each. Six hold
always: a thing in the table of the near ones is there, twice; a free name has no parcel; ice has a cell under it; and a
cell of loose ice has no other ice, twice.

They reach every bound of the memory: 98,304 parcels, 32,768 covered faces, 512 meetings, 128 meetings of pieces of ice,
8 blows, 16 solids of the world, 24 things, 39 pieces of ice and the largest grid, 196,608 cells.
`crates/holon-splash-ref/tests/kernel8a_ref.rs` reads the bounds again.

A kernel has conditions of its own besides, for four lanes at once and for what is empty. `edge`, `rare` and `seldom`
hold small worlds for these and `full` the largest, and P7 makes every call before the first world.
