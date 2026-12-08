# The shape of `pinsdraw.json` (written by `engine/crates/holon-kernel-ref/examples/pindraw.rs`; gates DG1 to DG9 of `DRAW_ABI.md` section 6)

One JSON object. Every f64 is the string `"0x"` plus 16 lowercase hex digits of its IEEE 754 bits; every digest, FNV and
tile id is the same form over its u64 (call all of these `H`). Everything else numeric is a JSON number (`n`). Byte strings
are lowercase hex, no separators. A gate FEEDS the pinned input bits and never recomputes an input. Each script below
starts on a FRESH instance (cap 65536, `draw_refusals` 0); a gate that runs several scripts on one instance compares
`refusals` as a difference from its value before the script.

```
{ "constants": K, "zero": { "digest": H, "frame_digest": H }, "worked": W,
  "scripts": [ S x 40 ], "dg8": { "state": ST, "a": A, "b": Bb, "c": Cc, "d": D, "e": E, "f": Fx }, "dg9": [ P x 9 ] }
```

**Digest (R5).** FNV-1a 64 from `0xcbf29ce484222325` over, per row in order: tile (8 bytes LE), kind (1), count (4 LE), then
`count*52` record bytes. `frame_digest` is `holon_draw::Frame::digest` of one hand-assembled `Batch` per row (R6); the
referee asserts `digest == frame_digest` on every build it pins, so a gate compares ONE value, `digest`.

```
R  = [ tile H, first n, count n, layer n, screen n, kind n, pinned n, coarse n ]      // one DRAWTAB row, field order of R3
B  = { "ret": n,            // the export's return (draw_count for a build; 1/0 for draw_test_put; -1 on a refusal)
       "count": n, "rows": [ R x rows ], "dropped": n, "skipped": n, "zeroed": n, "refusals": n,
       "digest": H, "frame_digest": H,
       "bytes_fnv": H,      // FNV-1a 64 over DRAWBUF[0, count*52) (DG1)
       "bytes": "hex" }     // the same bytes; present only where stated below
K  = { "record": 52, "row_bytes": 24, "buf_records": 65536, "cap_default": 65536, "drawbuf": n, "drawtab": n,
       "mem_end": n, "guard_end": n,   // DRAWBUF 0x1F10000, DRAWTAB 0x2250000, end 0x2260000, DRAWTAB+0x800
       "marks3": n,                    // 0x1900000
       "basis": H, "tiles": { "S0": H, "S1": H, "S2": H, "S3": H, "S4": H, "S1R": H, "A": H, "B": H } }   // A,B = 0x4BF0, 0x4BF1
```

- `zero`: the digest of a build of zero rows (the basis), also by `Frame::digest`.
- `worked`: the contract's cap-4 two-tile example. `cap` 4, `t_total` 1, `records` = the 8 source records as hex (52 bytes
  each; record i has pos[0] = f32(i+1) at byte 0, rgba 255, the stated kind and tag at 44/48), `n0` 6 (tile `A`), `n1` 2
  (tile `B`), `build` = B with `bytes` (count 4, 2 rows, dropped 3, skipped 1).

**Scripts.** `S = { "name": s, "tier": s, "tile": H, "calls": [ C ... ] }`, each `C = B + { "label": s, "n": n, "coarse": n }`:
one entry per native call at which the tier's own pin script pins marks (a frame; for S3 `fence3n` and S4 `fence4` every call that returns, inits included), in the order that script makes them;
after the call the gate runs the tier's `_draw_build` and compares. `n` is the native record count (`mark_count`), `coarse` the
tile coarse bit the build was given (0 or 1; the tier's state word, or 1 for S3, 0 for S4); `ret` equals `count`. `bytes` is NOT
present (use `bytes_fnv`) except in `dg8.state`. Names, in order, with the pin script they replay (`examples/pin*.rs`):
`S0.straight.1.0`, `S0.straight.0.9` (300 `frame(1)` on `Kernel::new(a)`); `S0.zoom.1.0`, `S0.zoom.0.9` (`pin.rs` zoom: 100
`frame(1)`, `set_view(2.0, 300)` + `frame(50)`, `set_view(8.0, 75)` + `frame(50)`, `set_view(1.0, 601)`, 100 `frame(1)`);
`S1.straight3` (init, 13 `frame(1)`), `S1.coarse13` (init, 13 frames, `set_view(4.0)`, `frame(0)`), `S1.zoom3`;
`S1P.straight3p`, `S1P.coarse12p`, `S1P.zoom3p` (each after `cycle(1)`); `S2.straight2.k0|k1|k2` (64 frames of kinds 0..2),
`S2.zoom2`, `S2.refuse2`; `S1R.word.T<t>.p<place>` (t 128/256/512, place 0/5/10/15, one `frame(t)` after `init`),
`S1R.still.p<place>` (place 0, 15; flags 1), `S1R.unread.p<place>` (t 512, flags 2), `S1R.zoom1r`, `S1R.refuse` (its
`frame(128)` only: the refused `init`s change no marks and pin none); `S3.all3n` (per row: `assemble`, `frame(1)`), `S3.fence3n` (the 15 calls of pin3n's
fence, a build after each); `S4.acuity4.c0|c1` (`a_boot`, `a_init`, 32 frames, `a_snapshot`, `a_init`, `a_set_frame`, 32
frames: a build after each of the 64 frames; the inits pin no marks), `S4.fence4`. (Every `S1R.word`, `still` and `unread` script is one call.)

**`dg8.state`** `ST = { "script": "S1.straight3", "frame": 3, "n": n, "tagged": n, "marks": "hex" }`: the native records of S1 fine
after the third `frame(1)` of `S1.straight3` (this is `calls[2]` of that script), `n` > 4 and `tagged` (the holon) 1. The gate
builds this state itself; `marks` is the referee's bytes for a comparison.

- **DG8a** `A = { "cap": 4, "set_cap_ret": 1, "build": B+bytes, "refusal_calls": [ {"arg": 0, "ret": 0, "refusals": 1},
  {"arg": 65537, "ret": 0, "refusals": 2} ], "cap_after": 4, "restore_ret": 1 }`; `build.dropped` = n - 4, `build.count` 4.
- **DG8b** `Bb = { "poke": { "record": 0, "offset": 48, "value": 13 }, "build": B+bytes }` (default cap, same state, record 0's
  kind byte poked before the build): `skipped` 1, `dropped` 0, `count` n - 1.
- **DG8c** `Cc = { "scripts": n, "records": n, "nonfinite": n }`: records scanned over every call of every script above and the
  count of them with a non-finite f32 in bytes 0..39 (the referee gate `DG8c` requires 0; the gate script re-scans the native
  bytes itself).
- **DG8d** `D = { "n0": 8, "n1": n - 8, "src0": n, "src1": n, "poke": { "record": 8, "offset": 44, "value": 2 }, "cap": 8,
  "t_total": 2, "ret": n, "build": B+bytes, "restore_ret": 1 }`: `src0` = marks3, `src1` = marks3 + 8*52; the poke is a
  second tag (4 bytes LE, value 2) at the first record of `src1` (record index `n0` of the state); `cap` is `n0`; the referee
  call is `draw_test_two_tiles(src0, n0, src1, n1)`; tiles `A` then `B`; `ret` = `build.count` = 8, `build.dropped` = n - 8.
- **DG8e** `E = { "n": 70000, "src0": n, "record": "...", "ret": 65536, "build": B (no bytes), "row0": R, "last": "hex",
  "last_index": 65535 }`: the gate pokes 70000 records at marks3, record i = f32(i) at bytes 0..3, bytes 4..39 zero, rgba
  255,255,255,255, tag 0, kind 1, detail 0, flags 0, variant 0 (the string `record` says so), calls
  `draw_test_two_tiles(marks3, 70000, marks3, 0)`; `last` is source record 65535 as hex (the gate compares it to
  `DRAWBUF + 65535*52`); `dropped` 4464, one row.
- **DG8f** `Fx = { "calls": [ { "src0": n, "n0": n, "src1": n, "n1": n, "ret": -1, "count": 0, "rows": 0, "dropped": n,
  "skipped": n, "zeroed": n, "refusals": n } ... ], "accept_n0": {...} }`: three refused calls (overlap with `draw_ptr`, `n0 = -1`,
  `src0 = -2147483648` i.e. 0x80000000 read as i32, with `n0 = 1`), each right after DG8a-e on the same instance, so the four
  counters equal the values after DG8e (they are not touched by a refusal); `accept_n0` is `(drawbuf, 0, marks3, 0)` which is
  accepted: `ret` 0, B-style fields (a build of zero rows, counters zeroed except refusals).
- **DG9** `P = { "case": s, "kind": n, "tile": H, "args": [ H x 10 ], "ret": n, "build": B+bytes, "ref": "hex" | null }`: the ten f64 are `px py pz sx sy sz ax ay az angle`; `args` has TEN entries in the export's order (pos, size, aux, angle). `ref` is `Instance::pack_as` of the same values (rgba 255, tag 0, detail 0, flags 0, variant 0) for the finite
  case, else null. Cases in order: `finite`, `nan_px_inf_sy` (zeroed 2), `huge_ax` (1e300, zeroed 1), `f32_overflow_pz`
  (3.5e38, zeroed 1), `underflow_ay` (1e-50, finite, zeroed 0, field 0.0 by demotion), `neg_inf_angle` (zeroed 1), `kind0`, `kind11`
  (ret 0, count 0, rows 0), `kind1` (a second finite case, the lowest kind). Each starts a fresh build; `refusals` 0.
