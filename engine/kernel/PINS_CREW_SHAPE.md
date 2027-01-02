# kernel/pins_crew.json: the shape (written by `crates/holon-kernel-ref/examples/pin_crew.rs`)

One JSON object written by hand (no serde). Every value but a script's name is a `sha256`, 64 lowercase hex digits. The
contract is `engine/kernel/briefs/CREW.md`, part 4. The scripts are played on the referee (`crew.rs`).
`pins_crew.sha256` lists this file and the module.

```
{ "kernel": DIGEST, "rule": DIGEST, "scripts": [ SCRIPT x 9 ] }
SCRIPT = { "name": "S1", "tables": DIGEST, "groups": DIGEST, "start": DIGEST, "out": [ DIGEST.. ], "back": [ DIGEST.. ] }
```

- `kernel` is the module's, `kernel_walkers_simd.wasm`. The writer stops if it is not the one that part 4 names.
- `rule` is the digest of the rule: one over the bytes of the rule's blocks of 28 crews, 33,353,280 bytes. First `N`
  electrons for `N` from 1 to 6, each with no mark and then with each walker's mark alone, and then the crew of six words.

## A script

- `tables` is over the bytes from `0xa04000` to the end of the last record: the rule's blocks and then the links'.
- `groups` is over the group words: the rule's passes, and then each walker's runs of places.
- `start` is over the state before the first call.
- `out` is over the state after every operation of the beat out, in order. An operation is one call of the module: a
  shift, one run of a walker's links, or one pass of the rule. Five and six walkers have one digest a hop, after its last
  call.
- `back` is the same for the beat back, which starts where `out` ends.

The state is the one that holds the crew after the call, `16 · 2^N` bytes a place of the crew.

| script | walkers | bytes of the tables | bytes of the groups | bytes of a state | calls a hop | digests out, back |
|---|---|---:|---:|---:|---:|---:|
| S1 | 1 | 2,336 | 108 | 864 | 2 | 30, 30 |
| S2 | 2 | 506,272 | 8,748 | 46,656 | 5 | 75, 75 |
| S3 | 2 | 4,192 | 2,916 | 46,656 | 3 | 45, 45 |
| S4 | 3 | 46,752 | 78,732 | 2,519,424 | 4 | 60, 60 |
| S5 | 3 | 31,168 | 2,916 | 93,312 | 4 | 60, 60 |
| S6 | 4 | 168,896 | 16,384 | 1,048,576 | 5 | 75, 75 |
| S7 | 5 | 1,495,968 | 262,144 | 16,777,216 | 7 | 15, 15 |
| S8 | 6 | 8,957,856 | 262,144 | 33,554,432 | 8 | 15, 15 |
| S9 | 2 | 20,960 | 2,916 | 46,656 | 3 | 45, 45 |
