# kernel/pins5p.json: the shape (written by `crates/holon-kernel-ref/examples/pin5p.rs`)

One JSON object written by hand (no serde), in `PINS5_SHAPE.md`'s forms: every f64 is the string `"0x"` + 16
lowercase hex digits of its IEEE bits, and a hash is the same form over its u64; `H` below means such a string.
A count of reads and `p_digest`'s return are decimal text, `D`: they are 64-bit integers. Other integers are JSON
numbers. Arrays keep the order given. `pin5p` runs under `--release` only and every script on a new reader
(`holon_kernel_ref::water5::phase`, the scripts in `water5p`). `pin5p --print` writes nothing. The contract is
`engine/kernel/briefs/PHASES.md`, B12 and B13.

```
{
  "tier": "S5p", "brief": "engine/kernel/briefs/PHASES.md",
  "sheet": { "file": "sheet5.bin", "bytes": int, "sha256": str, "nn": int, "ne": int, "digest": H },
  "full_fields": [ "ret", "last", "refusals", "why", "tph", "out x 14", "counts x 5", "kind", "phase x 3" ],
  "scripts": [ S x 12 ]
}
```

- `sheet`: the file beside the kernel, its length, its sha256, its counts of nodes and elements, and `p_digest`
  after `p_boot` has taken it (the return's 64 bits as `H`).

## A script

```
S = { "name": str, "calls": int, "ops_fnv": H, "counts": [ D x 5 ], "refusals": int,
      "full": [ F x calls ] }                            // heat, press, scenes, lines, edge, triple, refuse, bent
  | { "name": str, "calls": int, "ops_fnv": H, "counts": [ D x 5 ], "refusals": int,
      "marks": [ H x (floor(calls / 4096) + 1) ] }       // each, search, corners, chain
F = [ ret, int, int, int, H, H x 14, D x 5, int, int x 3 ]
```

- The 12 scripts are B12's, in this order: `heat`, `press`, `scenes`, `lines`, `each`, `search`, `corners`,
  `edge`, `chain`, `triple`, `refuse`, `bent`.
- Every script but `refuse` and `bent` runs on a reader that has taken the sheet: the host writes `sheet5.bin` at
  `p_base()` and `p_boot(2,118,808)` returns 31,098. That boot is no call of the script. `refuse` and `bent` begin
  on a reader with no sheet, and their boots are calls. `bent` boots a sheet of its own, so the digest in its last
  record is that sheet's and not `sheet`'s.
- A script is a program: a later call takes numbers an earlier call gave. As text a call is its name and its
  arguments, an integer in decimal and a double as `H`'s digits without the quotes: `vu V U hint`; `ph P H hint`;
  `c2`; `tp T P`; `lens P mode`; `digest`; `boot len fnv`, where `fnv` is the FNV-1a 64 of the `len` bytes the
  boot reads at `p_base()`, 16 hex digits. The calls are joined by `;`. `ops_fnv` is the FNV-1a 64 of that
  text's bytes; the gate writes each script again from B12, makes its calls on the kernel and reads its own text
  against `ops_fnv`. `calls` is the number of calls.
- `counts` are `p_count(0)` to `p_count(4)` (`nhint`, `nnb`, `nsearch`, `npass2`, `nmiss`) and `refusals` is
  `p_refusals`, after the last call.

## In full

`full[k]` is read after call `k + 1`:

- `ret`: the call's return: a JSON number for `p_boot`, `p_vu`, `p_ph`, `p_tp` and `p_lens`; `H` for `p_c2`; `D`
  for `p_digest`.
- then `p_last`, `p_refusals`, `p_why`; `p_tph`; `p_out(0)` to `p_out(13)`; `p_count(0)` to `p_count(4)`;
  `p_kind`; `p_phase(0)`, `p_phase(1)`, `p_phase(2)`.

A record holds readings and no word of memory: before a boot `p_last` reads −1, and `p_kind` and `p_phase` −1.

## Hashed

One FNV-1a 64 runs over the whole script. After each call it takes the call's return (four little-endian bytes,
or the eight of `p_c2`'s double), `p_last` (four bytes), `p_tph` and `p_out(0)` to `p_out(13)` (eight bytes
each). `marks` holds the hash after every 4,096th call and, last, after the last call.
