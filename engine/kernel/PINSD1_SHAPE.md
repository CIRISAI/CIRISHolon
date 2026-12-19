# `pinsd1.json`: the shape (tier D1)

Written by `engine/crates/holon-kernel-ref/examples/pind1.rs` (`cargo run --release --example pind1`; with `--bytes` it adds the hex fields marked "bytes only"). Read by `gated1.mjs`.
Source of every value: the REAL Rust scene object (`holon_draw_ladder::scenes::frame::Grid`) driven as the page drives it, packed as `Scene::frame` packs, built with the draw-buffer referee
(`holon_kernel_ref::draw::Draw`). Spec: `SPEC_D1.md` (FROZEN 2026-12-04), sections 5, 9 and 11.

**Notation.** `H64` is a JSON string `"0x"` plus 16 lowercase hex digits (a u64, or an f64's bits). `H32` is `"0x"` plus 8 digits (an f32's bits). `int` is a JSON integer. `null` means "the kernel's
header holds no defined value for this field here; do not compare" (it is never a zero to compare). `fnv` is FNV-1a 64 (offset `0xcbf29ce484222325`, prime `0x100000001b3`) over the bytes named, one byte at a
time. Every f64 and f32 is carried as bits; there is no decimal number in the file except counts. All records are the 52-byte records of DRAW_ABI R1.

## Top level

```
{ "version": 1, "spec": "SPEC_D1 FROZEN 2026-12-04",
  "constants": {...}, "trig": {...}, "braid": {...}, "timeline": [16 x frame], "scripts": [9 x script], "plain": [5 x plain step],
  "coverage": {"site_in_gap": bool, "site_at_cull": bool} }
```

`scripts` is in this order: `straight`, `fast`, `cold`, `dt`, `rate`, `weights`, `owed`, `caps`, `poke`. (`plain` is the separate array.)

## `constants` (all H64 unless an int)

`cell` = `0x3FF9DC2E33EFF195` (1.616255, `cell_units()`); `cull_min` = `0x3F947AE147AE147B` (0.02); `home_z` (-35.72), `home_yaw` (0.72), `home_pitch` (0.5) as f64 bits; `tile_solid` `0x5200_0100` and `tile_shell`
`0x5200_0101` (as H64); `cloud_budget` int 1400; `block_tail` int 232 (the records of a section block other than the cloud: shell 10, rods 216, beads 5, holon 1); `run_frames` int 15.

## `trig` (DD2)

`seed` H64 `0x000000004C312026`; `n` int 4096; `xs_hex`, `sin_hex`, `cos_hex`: each ONE string of `4096 * 16` hex digits, value `i` being digits `[16 i, 16 i + 16)` as a big-endian u64 hex of the f64 bits
(no `0x`, no separators). `x_i = g_i * 6.283185307179586` with `g_i` the L1 generator's `i`-th output (`state = state * 6364136223846793005 + 1442695040888963407` mod 2^64 from `seed`; `g = (state >> 11) / 2^53`;
the generator is `pinl1.rs`'s `Gen`; the scaling to [0, 2 pi) is reading 4 of `D1_REF_NOTES.md`). `sin_i`, `cos_i` are `holon_closure::sincos::sincos(x_i)`. The gate compares `l1_sin(x_i)`, `l1_cos(x_i)` to them bit for bit.
`home`: `{"x": H64 of 0.72, "sin": H64, "cos": H64}`; the writer asserts `sin = 0x3FE519ADE2333CBE`, `cos = 0x3FE80ECAE37360E5`.

## `braid` (DD2b)

`us`: 52 H64 (the distinct `u` of the scene, in order of first occurrence over `k/24` for `k = 0..23`, then `min((k+1)/24 + 0.01, 1)` for `k = 0..23`, then `(j + 0.5)/5` for `j = 0..4`).
`points`: 468 arrays `[dir, q, ui, x, y, z]`: `dir` int 0..2, `q` int 0..2, `ui` int index into `us`, then `x`, `y`, `z` H64: the three f64 of the real `braid_pt(dir, q, us[ui])`. Order: `dir` outer, `q` middle, `ui` inner.
The gate calls `d1_braid_pt(dir, q, u, out)` (and `hl_braid_pt`) at `u = us[ui]` and compares the three f64 bits.

## `timeline` (DD1, DD3)

16 objects, `t = 0 .. 15`: the walk of a fresh cycled run at frame `t` (every run of the scene repeats it; the restart is at `t = 15`). Fields:
`t` int; `cells_fnv` H64 = `fnv(Walk3::cells_bytes())` (the 8388608 live bytes; equals `d1_cells_digest` when the kernel is at this `t` of a run); `nsites` int (sites with density > 0, `d1_nsites`);
`peak` H64 (`d1_peak`); `cull` H64 (the referee's OWN cull: a full descending sort, `max(0.02, sorted[1400] / peak)` when `nsites > 1400`, else 0.02; `d1_cull`); `ncloud` int (records of the cloud in the cur block);
`ncloud_cull` int (`min(1400, sites with r/peak >= cull)`; the writer asserts it equals `ncloud`; the gate computes the same from the cells bytes); `rank`: three H64-or-null, the densities at descending ranks 1399, 1400, 1401
(null where fewer sites hold weight); `n_eq_cull` int (sites with `r/peak == cull` exactly, PD10); `n_gap_cull` int (sites with `cull <= r/peak < cull * 1.0000000000000002`, PD10b);
`block_fnv` H64 = `fnv` of the cur block at this `t`: the `ncloud` cloud records, then the shell (10), rods (216), beads (5), holon (1), 52 bytes each, in that order, nothing between (the bytes of
`scene1_marks(walk, Scene1Params {cell, cap: 65536, cull})`, packed with `pack_as(false)`). The kernel's block is `[cloud slot 0 .. ncloud) ++ [slot 1400 .. 1632)`. Bytes only: `block_hex` (the block as hex).

## `scripts[i]`

`{"name": str, "steps": [step...]}`. Each script runs from a fresh `d1_new()` and a fresh draw buffer (`draw_set_cap` 65536, counters 0); the steps are the calls in order. The step list of each script
(`d1.rs` `scripts()`) is fixed; the gate does not re-derive it, it replays `op`/`arg` from the file.

### step

```
{ "op": "set_rate"|"frame"|"build"|"cap", "arg": H64 | int | null, "ret": int, "cap": int, "cap_n": int|null,
  "hdr": {...}, "cells_fnv": H64|null, "cur_fnv": H64|null, "prev_fnv": H64|null, "build": build|null }
```
- `op` `set_rate`: call `d1_set_rate(f64 of arg)`; `ret` 0. `frame`: `d1_frame(f64 of arg)`; `ret` the engine frames taken (0 or 1). `build`: `d1_draw_build(f64 of arg)`; `ret` the count or -1.
  `cap`: `draw_set_cap(arg)` (`arg` an int, already resolved against `cap_n`), whose return is `ret` (1 stored, 0 refused), THEN `d1_draw_build(1.0)` under that cap (the scene unchanged); `build` is that build.
  `arg` for `set_rate`, `frame`, `build` is the f64's bits (H64: NaN, infinities and negative zero are exact).
- `cap`: the value of `Draw::cap` after the step (65536 unless a `cap` step is in force). `cap_n`: for a `cap` step, `n` = the count of the last build made at cap 65536 (the arguments `n-1`, `n`, `n+1` of DD6 are already resolved in `arg`); else null.
- `cells_fnv`: `fnv` of the live walk's cell bytes after the step (`d1_cells_digest`); null while the walk is not built (`hdr.built = 0`). `cur_fnv`, `prev_fnv`: `fnv` of the cur and the prev section block bytes
  (as `timeline[].block_fnv`; the kernel hashes `[cloud 0..ncloud) ++ [1400..1632)` of the block `$D1HEAD+0x38` names), null before `hdr.started`. The prev block is the timeline frame `t - 1`.
- `hdr` (the kernel's `$D1HEAD`, section 1, after the step): `t` int (`+0x00`), `cycle` int (`+0x08`, always 1 here), `cur` int (`+0x0C`: the live buffer, equal to `t mod 2`; the kernel's parity after `t` frames of 5 sub-steps),
  `built` (`+0x10`), `started` (`+0x14`), `owed` H64 (`+0x18`), `rate` H64 (`+0x20`), `idle` H64 (`+0x28`), `run` int (`+0x30`), `prev_valid` int (`+0x74`; equals `started`), `refusals` int (`+0x70`: always 0 in this file, by the lead's DD8 ruling: a refused build changes nothing, and the field counts only `d1_braid_pt` rejections; was: builds refused for a
  non-finite weight since `d1_new`), `ncloud_cur` (`+0x3C`), `ncloud_prev` (`+0x40`), `nsites` (`+0x44`), `peak` H64 (`+0x48`), `cull` H64 (`+0x50`), `sy` H64 (`+0x58`, `sin 0.72`), `cy` H64 (`+0x60`), `nsolid` (`+0x68`),
  `nshell` (`+0x6C`). `curblk` (`+0x38`) is the kernel's own and is not pinned. `ncloud_cur`, `ncloud_prev`, `nsites`, `peak`, `cull`, `sy`, `cy` are null before `started`; `nsolid`, `nshell` are null until the first build
  of the script and then hold the last build's counts (a refused build does not change them).
- `build` is null for every op that is not a build, and for a refused build (`ret` -1: the gate asserts no byte of any region and no header field changed).

### build

```
{ "ret": int, "count": int, "rows": [[tile H64, first, count, layer, screen, kind, pinned, coarse]...], "rows_fnv": H64, "dropped": int, "skipped": int, "zeroed": int, "refusals": int,
  "digest": H64, "frame_digest": H64, "bytes_fnv": H64, "solid_fnv": H64, "shell_fnv": H64, "nsolid": int, "nshell": int, "active": int, "s": H32, "branches": [less, equal, greater],
  "prev_at_zero": bool, "settings": [settings, settings] }
```
- `ret` = `count` = `draw_count`. `rows`: the 24-byte rows of DRAWTAB in order, as the ABI writes them (R3): `layer` and `screen` are 0 in every row (the ABI's rows do not carry the tile's layer; the layers 10 and 11 live in `settings`),
  `pinned` 0, `coarse` 0 (section 5.6). `rows_fnv` = `fnv` of the `rows * 24` row bytes. `dropped`, `skipped`, `zeroed` = the ABI counters after the build; `refusals` = `draw_refusals` (counts `draw_set_cap` rejections in this script).
  `digest` = `draw_digest` = `Draw::digest` (R5); `frame_digest` = `Frame::digest` of the hand-assembled batches (equal to `digest`; the writer asserts it). `bytes_fnv` = `fnv(DRAWBUF[0, 52 count))`.
- `solid_fnv`, `shell_fnv` = `fnv` of `$D1SOLID[0, 52 nsolid)` and `$D1SHELL[0, 52 nshell)`: the packed marks of the two tiles `Grid::tiles_in` returns, in emission order (before the kind partition). Bytes only: `solid_hex`, `shell_hex`.
- `active`: the five-bead index `min(usize(s * 5.0), 4)`; `s`: `f32(clamp(owed, 0, 1))` bits. `branches`: the cloud merge's Less, Equal and Greater step counts for this build. `prev_at_zero`: the prev block was the walk at `t = 0`.
  These last four are for coverage (DD11), not compared with the kernel.
- `settings` (tile 0 = solid, tile 1 = shell): `{"id": H64, "layer": int, "screen": int, "version": int, "origin": [H64 x3], "params": [H32 x32], "block_fnv": H64}`: the Rust tile's fields after the ladder's own
  `params[3] *= weight as f32`. The gate compares them with the kernel's block at `$D1HEAD + 0x100 + 0x100 i` (section 5.5): `id` u64 @0x00, `layer` u8 @0x08, `screen` u8 @0x09, `origin` f64 x3 @0x10, `params` f32 x32 @0x30.
  `version` (1) is not stored. `block_fnv` is `fnv` of that 0x100-byte block as the kernel lays it out (every other byte zero), so one comparison covers it.

### The scripts

`straight`: `set_rate(2.0)`, then 540 x (`frame(1/60)`, `build(1.0)`). `fast`: `set_rate(12.0)`, 40 x (`frame(0.1)`, `build(1.0)`). `cold`: `frame(3.0)`, `set_rate(12.0)`, `build(1.0)` (idle 3.0, late = 4), then 5 x
(`frame(0.05)`, `build(1.0)`). `dt`: `build(1.0)`, then for `dt` in `{0.0, -1.0, NaN, +inf, 100.0, 1e-9}`: `frame(dt)`, `build(1.0)`. `rate`: `build(1.0)`, then for `v` in `{0.1, 99.0, NaN, +inf, 0.5, 12.0}`: `set_rate(v)`,
`frame(0.05)`, `build(1.0)`. `weights`: `build(1.0)`, then `build(w)` for `w` in `{1.0, 0.5, 0.0, 1.5, -0.5, NaN}` (the last has `ret` -1, `build` null). `owed`: `build(1.0)`, `set_rate(1.0)`, `build(1.0)`, then for each cumulative
target in `{0.1999999999, 0.2, 0.3999999999, 0.4, 0.5, 0.6, 0.7999999999, 0.8, 0.9, 0.99}`: `frame(target - previous)`, `build(1.0)` (so `owed` climbs without a take; `active` takes 0 to 4). `caps`: `build(1.0)`, `frame(0.1)`,
`build(1.0)`, then `cap` steps with `arg` in `{1, 2, 3, 4, 100, n-1, n, n+1, 65536}` (`n` the count of the build before them). The `cap` steps' builds are the same scene state rebuilt under the cap; the DD6 comparison is with
`Draw::set_cap` (done by the writer) and the independent R8 check is the gate's.

## `plain` (DD1 on `cycle = 0`)

5 objects `{"op": "walk_init"|"step", "t": int, "cycle": 0, "cells_fnv": H64}`: `d1_walk_init(0)` then four `d1_step()`, on a bare `Walk3` with `cycle = false`. `cells_fnv` = `d1_cells_digest` after each call.

## `coverage`

`site_in_gap`: some pinned timeline frame has a site in PD10b's gap (so PD10b is reachable); `site_at_cull`: some frame has a site at `v == cull` exactly with `cull` above its 0.02 floor (so PD10 is reachable). The writer
exits 1 unless every item of DD11 was reached (it prints one line per item).

## `pind1 --bytes <script> <step>` (locating a red to a byte)

`cargo run --release --example pind1 -- --bytes weights 3` runs the one script and writes `engine/kernel/pind1_bytes.json` (it does not write `pinsd1.json`; the "bytes only" fields above are no longer written). `step` is the 0-based index into
that script's `steps`. Fields: `script`, `step`, `op`; `header_hex`: the referee's image of `$D1HEAD` for the first 0x300 bytes (the fields of `hdr` at their offsets, little-endian; `null` fields, `curblk` and every unlisted byte are zero;
the two tile-settings blocks at 0x100 and 0x200 are present when the step is a build); `drawbuf_hex`: `DRAWBUF[0, 52 count)`; `rows_hex`: the DRAWTAB rows (24 bytes each); `solid_hex`, `shell_hex`: the two native regions
(`$D1SOLID`, `$D1SHELL`, `52 nsolid` and `52 nshell` bytes). The last four are empty strings when the step is not a build.

## `poke` (the poked-cells script; closes the PD11 hole)

`scripts[8]` has the same `steps` shape plus a script-level `poke` object: `{"seed": H64, "cells_fnv": H64, "t": 0, "cycle": 1, "frames": [3 x {t, cells_fnv, nsites, peak, cull, ncloud, rank[3], block_fnv}]}` (the poked walk's own timeline at `t = 0, 1, 2`; fields as `timeline[]`; steps of this script take their `cells_fnv`, `cur_fnv`, `prev_fnv` from it).

**What the gate does.** `d1_new()`; `d1_walk_init(1)` (so `built 1`, `t 0`, `cycle 1`, `cur 0`, `started 0`); write the poked cells (below) over the live buffer, 8388608 bytes from `d1_cells_ptr()` (buffer A at `0x25C0000`); check `d1_cells_digest() == poke.cells_fnv`;
then replay the steps: `build(1.0)`, `frame(0.6)`, `build(1.0)`. **A draw build always takes one engine frame** (`ensure` reads the state at `t = 0`, which becomes the prev block, then `take()` steps once), so the first build's pinned state is the poked cells after ONE step (`hdr.t = 1`; `frames[1]`),
its prev block is the poked cells themselves (`frames[0]`), and the second build is after a second take (`frames[2]`). The walk is not stepped before the first build because the scene does not allow it: `ensure` is the first thing a build does.

**The poked bytes.** `8388608` bytes: the little-endian f64 of `v_j` for `j = 0 .. 1048575` in order (`j = 4 i + c`: component `c` = 0 `u_re`, 1 `u_im`, 2 `d_re`, 3 `d_im` of site `i = x + 64 (y + 64 z)`, i.e. the layout of `Walk3::cells_bytes` and of the kernel's buffer).
`v_j = (g_j - 0.5) * 2.0`, `g_j = (state_j >> 11) / 2^53` (an exact f64), `state_0 = seed = 0x44315045` advanced first: `state_{j} = state_{j-1} * 6364136223846793005 + 1442695040888963407 mod 2^64` and `g_j` is taken AFTER each advance (the first value uses `state_1`), as `pinl1.rs`'s `Gen::next`.
(`(g - 0.5) * 2.0` is exact: `g` is a multiple of `2^-53` below 1.) `cells_fnv` is the check. Every site then holds weight: `nsites 262144`.

**What the referee asserts (it panics otherwise), at `t = 0, 1, 2`:** `nsites > 1400`; the densities at descending zero-based ranks 1399 and 1400 differ in bits; the rank-1400 density over the peak is above 0.02, so `cull` is the selection's (here `cull` is `0x3fe0303c4ff6e3db` at `t = 1`, far above 0.02) and `ncloud = 1400`.
A plant that takes rank 1399 for 1400 changes `cull`, hence `ncloud`, the cloud and `cur_fnv` here. The scene code is untouched; the only addition outside the referee wrapper is `Walk3::from_cells(cells, t, cycle)` in `holon-closure/src/walk3.rs` (a constructor nothing in the scene calls), used by `D1Ref::new_poked()` to replace the Grid's shared walk before anything is drawn.
