# kernel/pins5f.json: the shape (written by `crates/holon-kernel-ref/examples/pin5f.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a hash is the same form over its u64; `H` below means such a string. A
count, an account, a ledger and a reading of 64 bits are decimal text, `D`. Other integers are JSON numbers. Arrays
keep the order given. `pin5f` runs under `--release` only and every script on a new flow
(`holon_kernel_ref::water5::flow`, the scripts in `water5f`). `pin5f --print` writes nothing. The contract is
`engine/kernel/briefs/FLOW.md`, B13 and B14.

```
{
  "tier": "S5f", "brief": "engine/kernel/briefs/FLOW.md",
  "sheet": { "file": "sheet5.bin", "bytes": int, "sha256": str },
  "record_fields": [ "label", "digest", "time", "counts x 5", "accounts x 33", "ledgers x 5", "state", "chain, in a short script and in refuse" ],
  "answer_fields": [ "call", "ret", "why", "refusals" ],
  "accounts": [ str x 33 ],
  "scripts": [ S x 37 ]
}
```

- `sheet`: the file beside the kernel that every script but the start of `refuse` runs on, its length and its
  sha256.
- `accounts`: the names of B2's accounts in the order of their index.

## A script

```
S = { "name": str, "calls": int, "records": [ R x n ] }                       // a short script, a scene
  | { "name": str, "calls": int, "records": [ R x 6 ], "answers": [ A x 74 ] } // refuse
R = [ str, H, H, [ D x 5 ], [ D x 33 ], [ D x 5 ], H ]                        // a scene, the bench column
  | [ str, H, H, [ D x 5 ], [ D x 33 ], [ D x 5 ], H, H ]                     // a short script, refuse
A = [ str, ret, int, int ]
```

- The 37 scripts are B13's, in this order: the 26 short scripts `rest5`, `freeze5`, `boil5`, `triple5`, `ice6_5`,
  `ice7_5`, `sc5`, `sc5b`, `slosh5`, `pull5`, `vent5`, `vacuum5`, `seal5`, `hot5`, `cold5`, `walls5`, `odd`,
  `bench`, `resettle5`, `repool5`, `big5`, `off5`, `clip5`, `shallow5`, `aloft`, `rise`; `refuse`; the scenes
  `rest9`, `wave9`, `wave15`, `freeze9`, `boil9`, `triple9`, `ice6_9`, `ice7_9`, `sc9`; and the bench column
  `pump`.
- Every script but `refuse` runs on a module that has taken the sheet: the host writes `sheet5.bin` at `p_base()`
  and `p_boot(2,118,808)` returns 31,098. That boot is no call of the script. `refuse` begins with no sheet, and
  its boot, the same one, is no call either.
- `calls` is the number of calls of `f_*` functions the script made. A script's own reading of `f_time` in an
  `until` step is not counted, and neither is any reading a record takes.

## A record

`R` is read where B13 takes a record: after `box`, `pool`, `settle` and `tick`, inside `ticks` and `until` at
every `every`-th step, and at their ends. In `refuse` the six records are `boot`, `held`, `refused`, `tall`,
`tall refused` and `end`.

- the label: `box`, `pool`, `settle`, `tick of 8`, `tick N` after the `N`-th step of a `ticks` or an `until`,
  `ticks N` after the last of a `ticks`, `until T` at the end of an `until`. A number in a label is in the
  shortest decimal form that gives it back, with no `.0`.
- `f_digest()`, its 64 bits as `H`; `f_time()` as `H`;
- `f_count(0)` to `f_count(4)`: `ticks`, `off`, `guards`, `isoFail`, `bad`;
- the 33 accounts, each the signed integer of its two words, `f_acc(i, 1)·2^64 + (f_acc(i, 0) as unsigned)`;
- the five ledgers of `f_book`, in the same form: each is `0` in every record;
- the state hash: FNV-1a 64 over the box's entries of the kept arrays in this order, each in its little-endian
  bytes: `M`, `E` (i64, `NC` entries each); `PX`, `PY`, `PZ` (i64; `(nx + 1)·ny·nz`, `nx·(ny + 1)·nz` and
  `nx·ny·(nz + 1)` entries); `UX`, `UY`, `UZ` (f64, a face each); `P`, `PT`, `PL`, `Q`, `T`, `VS`, `PHI`, `VW`,
  `KS`, `FL`, `FI`, `FV`, `XV`, `XI`, `XL`, `VL`, `UL`, `XH`, `VH`, `UH`, `ML`, `MH` (f64, `NC` each); `ELV`,
  `ELP` (i32, `NC` each); `ST`, `SET`, `ICE`, `LPH` (a byte, `NC` each). With no box laid it is 0;
- in a short script and in `refuse`, the chain so far.

## The chain

One FNV-1a 64 runs over the whole of a short script and of `refuse`. After each call it takes the call's return
(four little-endian bytes of an `i32`; the eight of `f_dt`'s and `f_time`'s double, of `f_digest`'s and of
`f_count`'s 64 bits), then `f_why()` and `f_refusals()` (four bytes each), then `f_digest()` (eight). A record
holds its value after the last call before the record. The scenes and `pump` have no chain: they are held at
their records.

## The answers of `refuse`

`answers[k]` is call `k + 1` of B13's list: its text, its return, and `f_why()` and `f_refusals()` after it. As
text a call is its name and its arguments in brackets with commas, an integer in decimal and a double as `H`'s
digits without the `0x` and the quotes: `f_begin(5,5,5,3ff0000000000000,...)`. `ret` is a JSON number for an
`i32`, `H` for a double and `D` for a reading of 64 bits.

## What a gate holds the kernel to

`gate5f.mjs` runs each script from `scripts5f.mjs` and `refuse5f.mjs` on `kernel_s5f.wasm`, forms the chain from
its own calls, and reads every field of every record from the module's exports and its memory.
