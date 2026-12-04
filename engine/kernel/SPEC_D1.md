# Tier D1 (FROZEN 2026-12-04): everything the page draws for ladder scene 1, on the kernel

Status: frozen 2026-12-04, before any D1 code. It follows `d1_prefreeze/REVIEW_D1_V2.md` and the rulings on its blockers 3 and 4 (D1 is the whole scene 1 the page draws, not only
`scene1_marks`). Sources: `engine/crates/holon-draw-ladder/src/scenes/frame/grid.rs` (`grid.rs:N`), `.../frame/beat.rs`, `.../src/lib.rs` (`ladder lib.rs:N`),
`.../src/abi.rs`, `engine/crates/holon-closure/src/walk3.rs` (`walk3.rs:N`), `engine/crates/holon-draw/src/lib.rs` (`draw lib.rs:N`), `engine/kernel/DRAW_ABI.md`
(R1..R11), `SPEC_A1.md`, `SPEC_L1.md`, `00_memory.wat`, `KBENCH1_STAKE.md`. Stake: the kernel's draw buffer for scene 1, built from the kernel's own walk and clock,
equals byte for byte the world tiles the shipped page builds, and a rendered frame costs each engine the same work. D1 adds one fragment; no earlier tier changes.

## 0. Scope, the rule, and what is excluded

**What the page draws for scene 1.** Per rendered frame the page calls `hl_advance(dt)` (`docs/ladder/index.html:292`, `dt` capped at 0.1 s) then `hl_view(...)` (`abi.rs:183`), which calls
`Ladder::passes` (`ladder lib.rs:416`). At scene 1's home (`story::scene(1).home = (-35.72, 0.72, 0.5)`, `story.rs:180`) one rung is live at full weight, and `passes` calls
`Grid::tiles_in(z, clock, weight, view)` (`grid.rs:784`), multiplies `params[PARAM_DIM + 3]` of each tile by `weight as f32` (`ladder lib.rs:450-452`), and builds a `Frame` from the tiles
(`Scene::frame`, `draw lib.rs:777-945`). **D1 produces exactly the two world tiles `tiles_in` returns**, every mark in them, and their settings: tile `0x5200_0100` (layer 10, the solid tile) and
tile `0x5200_0101` (layer 11, the shell tile) (`grid.rs:813`). `tiles_in` reads none of `z`, `clock`, `view` (`grid.rs:784` names them `_z`, `_clock`, `_view`); its one input is `weight` (named `alpha`); everything else is the scene's state.
The state moves only through `advance(dt)` (`grid.rs:761-771`) and the first draw (`ensure`, `grid.rs:683`). So D1's two inputs are `dt` (to `d1_frame`) and `weight` (to `d1_draw_build`). The lead's `clock` is
`tiles_in`'s unused argument; the stepping cadence runs on `dt`, as the page's `hl_advance(dt)` does, so the kernel takes `dt`.
The frame stage (`Scene::frame`) adds, for these tiles, only the kind grouping, the coarse flag and the pack; a record of `detail 0` is packed identically fine or coarse (`draw lib.rs:880`: `whole = ... m.detail == 0`),
every mark here has `detail 0` and none is pinned, so the batch bytes equal the tile's marks in kind groups. The acuity decision (`coarse`) and any cull are A1's, not D1's.

**Excluded from both sides: every screen tile.** The page's other passes are the caption tile (`story::tile`, `abi.rs:208`), the overlay tile of each rung (`id 9990 + k`, `layer 240`, `screen: true`, `abi.rs:222-225`: scene 1's `Grid::overlay`,
`grid.rs:815-845`, returns no marks and up to three text labels: "one frame", "one beat is three frames", "light's limit: one cell per frame") and the navigation control (`crate::nav::build`, `abi.rs:234`, screen tiles). These
are drawn by the host's text layer on both engines. The comparison, the digest, the timing and the work lists below cover **only tiles with `screen = false`**, which for scene 1 are the two named above.

**The referee is the real Rust scene object.** It constructs `Grid::new()`, drives it with `Scene::advance(dt)` and `Scene::tiles_in(z, clock, weight, &view)` (any `view`; none is read), and packs the returned `Vec<Tile>` with
`Instance::pack_as(.., false)`. No part of `Grid` is transcribed into the referee. The kernel's text is a transcription of `Grid`, and DD4 compares it with the object.

**What cannot be reproduced as written, and the smallest change (all inside the Rust scene):**
1. `grid.rs:177`, `grid.rs:164`, `grid.rs:178`, `grid.rs:114`: `sin`, `sin_cos` of the platform's libm differ from any kernel routine and between native and wasm builds. Change to the shared `sincos` (section 6).
2. `beat.rs:559-566` (`push_ring`, called at `grid.rs:809`): `f32::cos`/`f32::sin` of the platform. Change the scene-1 call to a new `push_ring_k` in `grid.rs` that uses the shared `sincos` (section 6). `beat.rs` and scene 6 stay as they are.
3. `grid.rs:107-109` (`cell_units`, called at `grid.rs:708`, `786`): `10f64.powi(-35)` is folded by LLVM with the host's `pow` or run as compiler-rt's loop, depending on the build. Change to the literal `1.616255` (`0x3FF9DC2E33EFF195`).
Nothing else in the scene needs a change: every other operation is `+ - * /`, `sqrt`, comparisons, integer arithmetic, and f32/f64 conversions with stated rounding.

## 1. Memory: the state of `Grid` and of `Walk3`

Memory today ends at 603 pages, `0x25B0000` (A1). D1 goes above it, 297 pages, to `0x3840000`. The line becomes `(memory (export "memory") 900 900)` (`0x3840000 / 0x10000 = 900`).

| global | address | size | what |
|---|---|---|---|
| `$D1HEAD` | `0x25B0000` | `0x10000` (1 page; `0x400` used) | header and tile settings |
| `$D1CELLS_A` | `0x25C0000` | `0x800000` | walk buffer A (8388608 = `4 * N * 8`) |
| `$D1CELLS_B` | `0x2DC0000` | `0x800000` | walk buffer B |
| `$D1SECT0` | `0x35C0000` | `0x20000` | sections block 0 (1632 records used, `0x14B80`) |
| `$D1SECT1` | `0x35E0000` | `0x20000` | sections block 1 |
| `$D1RHO` | `0x3600000` | `0x200000` | the densities `> 0`, compacted (262144 f64 at most) |
| `$D1SOLID` | `0x3800000` | `0x30000` | the solid tile's records (at most 3112 used, `0x27820`; 3200 slots) |
| `$D1SHELL` | `0x3830000` | `0x10000` | the shell tile's records (at most 42) |

Walk3: `cells` and `scratch` are `Vec<f64>` of `4 N` each (`walk3.rs:19-26`), site `i = x + 64 (y + 64 z)` at f64 index `4 i .. 4 i + 3` = `u_re, u_im, d_re, d_im`; in memory a site is 32 bytes, little-endian f64, `u_re` at `+0`, `u_im` `+8`, `d_re` `+16`,
`d_im` `+24`. `N = 262144`, `L = 64`, `C = 32` (`walk3.rs:12-16`). The buffers swap roles after each sub-step as `walk3.rs:81` swaps `cells` and `scratch`: the live one is A when `cur = 0`, B when `cur = 1`.

**Sections block** (a Rust `Sections`, `grid.rs:219-232`): 52-byte records at fixed slots: cloud `0..1399` (count in the header), shell `1400..1409` (always 10), braid `1410..1625` (always 216), beads `1626..1630` (always 5), holon `1631`.

**Header `$D1HEAD`** (little-endian; fields of `Grid` and `Walk3`):

| off | type | field | Rust |
|---|---|---|---|
| `0x00` | i64 | `t` | `Walk3.t` (`walk3.rs:23`) |
| `0x08` | i32 | `cycle` | `Walk3.cycle`; 1 on the page's path (`grid.rs:602-606`) |
| `0x0C` | i32 | `cur` | live walk buffer |
| `0x10` | i32 | `built` | `walk` is `Some` (`SharedWalk`, `grid.rs:599`) |
| `0x14` | i32 | `started` | `Grid.started` |
| `0x18` | f64 | `owed` | `Grid.owed` (`grid.rs:631`) |
| `0x20` | f64 | `rate` | `Grid.rate`, default 2.0 (`grid.rs:653`) |
| `0x28` | f64 | `idle` | `Grid.idle` |
| `0x30` | i64 | `run` | `Grid.run` |
| `0x38` | i32 | `curblk` | which of `$D1SECT0`/`$D1SECT1` is `Grid.cur`; the other is `Grid.prev` |
| `0x3C` | i32 | `ncloud_cur` | `cur.cloud.len()` |
| `0x40` | i32 | `ncloud_prev` | `prev.cloud.len()` |
| `0x44` | i32 | `nsites` | `Densities.sites.len()` of the last `read` |
| `0x48` | f64 | `peak` | `Densities.peak` of the last `read` |
| `0x50` | f64 | `cull` | the display cull of the last `read` (section 3.4) |
| `0x58` | f64 | `sy` | `sin 0.72`, once per `read` |
| `0x60` | f64 | `cy` | `cos 0.72` |
| `0x68` | i32 | `nsolid` | records in `$D1SOLID` |
| `0x6C` | i32 | `nshell` | records in `$D1SHELL` |
| `0x70` | i32 | `refusals` | rejected calls (`d1_set_rate` with a non-finite value is not a refusal: Rust ignores it) |
| `0x74` | i32 | `prev_valid` | 1 once `prev` holds a take (after `ensure`) |
| `0x100` + `0x100 i` | | tile settings `i` = 0 (solid), 1 (shell) | section 5.5 |

`d1_new()` is `Grid::new()` (`grid.rs:652`): `started = 0`, `owed = 0.0`, `rate = 2.0`, `run = 0`, `idle = 0.0`, `built = 0`, `t = 0`, `cycle = 1`; the cells are NOT touched (the Rust allocates the walk at first use, `grid.rs:609`).

## 2. The walk: `d1_walk_init` and `d1_step`

**`d1_walk_init(cycle i32)`** is `Walk3::new` (`walk3.rs:36-41`) with `cycle` set, as `start()` (`grid.rs:602-606`) sets it (the page's path always passes 1): (1) every byte of A and B is zeroed (i64 stores, no bulk memory); (2) `c = 32 + 64 * (32 + 64 * 32) = 133152`; the f64 `1.0` (`0x3FF0000000000000`)
is stored at `A + 32 c` = `0x25C0000 + 0x410400 = 0x29D0400` (`u_re` of the centre site); (3) header: `t = 0`, `cycle = (cycle != 0)`, `cur = 0`, `built = 1`. Only `d1_new`'s path, `ensure` and the restart call it with 1; the gate's `plain` script calls it with 0.

**`d1_step()`** is `Walk3::step` (`walk3.rs:87-113`), then `t += 1`. With `r = cycle != 0 ? t mod 3 : 0` (`i64.rem_u`, `walk3.rs:88`) the five calls `sub(axis, n)` are:

| `r` | calls (`walk3.rs:90-110`) |
|---|---|
| 0 | `sub(0,1) sub(1,1) sub(2,2) sub(1,1) sub(0,1)` |
| 1 | `sub(1,1) sub(2,1) sub(0,2) sub(2,1) sub(1,1)` |
| 2 | `sub(2,1) sub(0,1) sub(1,2) sub(0,1) sub(2,1)` |

**`sub(axis, n)`** (`walk3.rs:44-82`): `s = 1, 64, 4096` (`walk3.rs:17`); `sh = 6 * axis`. `src` the live buffer, `dst` the other. For `i = 0 .. 262143` ascending (i32):
`c = (i >> sh) & 63`; `base = i - c * s`; `mi = base + ((c + 64 - n) & 63) * s`; `pi = base + ((c + n) & 63) * s`; `m` = the 4 f64 of site `mi` in `src`, `p` = those of `pi`. `o` is:
- axis 0 (`walk3.rs:56-63`), `j = 0` then `1`: `t1 = m[j] + m[j+2]`; `t2 = p[j] - p[j+2]`; `o[j] = 0.5 * (t1 + t2)`; `o[j+2] = 0.5 * (t1 - t2)`.
- axis 1 (`walk3.rs:64-73`): `p_re = m[0] + m[3]`; `p_im = m[1] - m[2]`; `q_re = p[0] - p[3]`; `q_im = p[1] + p[2]`; `o[0] = 0.5 * (p_re + q_re)`; `o[1] = 0.5 * (p_im + q_im)`; `o[2] = 0.5 * (q_im - p_im)`; `o[3] = 0.5 * (p_re - q_re)`.
- axis 2 (`walk3.rs:74-76`): `o = [m[0], m[1], p[2], p[3]]`, four 64-bit words moved.
`o` goes to site `i` of `dst`. Each `0.5 * (x)` is one `f64.mul`. No fused multiply-add, no reassociation. After the loop `cur = 1 - cur`. `dst` needs no clearing. Then `t += 1`. No f32 and no transcendental call in the walk.

## 3. The scene's clock: `Grid` as the Rust runs it

All transcribed from `grid.rs:652-773`. `RUN_FRAMES = 15`, `RATE_HI = 12.0`, `CLOUD_BUDGET = 1400`, `CULL_MIN = 0.02` (`0x3F947AE147AE147B`).

**3.1 `d1_set_rate(v f64)`** (`set_control`, `grid.rs:754-758`): if `v` is finite, `rate = min(max(v, 0.5), 12.0)` (`v.clamp(0.5, 12.0)`); else no change.

**3.2 `d1_frame(dt f64) -> i32`** (`advance`, `grid.rs:761-771`): if `!(dt is finite && dt > 0.0)` return 0. If `started = 0`: `idle = min(idle + dt, 8.0)`; return 0. Else `owed = owed + rate * dt`; if `owed >= 1.0`: `take()`, then `owed = min(owed - 1.0, 0.99)`, return 1; else return 0.
The host calls `d1_frame(dt)` exactly where it calls `hl_advance(dt)`.

**3.3 `ensure()`** (`grid.rs:683-694`), called first by `d1_draw_build`: if `started = 0`: `started = 1`; `read()` into the cur block (if `built = 0`, `d1_walk_init(1)` first, as `walk_of`, `grid.rs:609`); `take()`; `late = u64(idle * rate)` truncated, `min(late, 4)`; `idle = 0.0`; `late` more `take()`.
(`idle * rate <= 8 * 12 = 96`, so `i64.trunc_f64_u` is in range.)

**3.4 `take()`** (`grid.rs:714-722`): if `t >= 15`: `d1_walk_init(1)` (the Rust allocates a new `Walk3`: two 8 MiB vectors), `run += 1`, `read()` into the cur block. Then `prev := cur` (swap the roles: `prevblk = curblk`, `curblk = 1 - curblk`, `ncloud_prev = ncloud_cur`, `prev_valid = 1`), `d1_step()`, `read()` into the new cur block.

**3.5 `read()`** (`grid.rs:699-713`), into the cur block:
1. Pass 1 over sites `i = 0..262143`: `r = ((u_re * u_re + u_im * u_im) + d_re * d_re) + d_im * d_im` (`Densities::of`, `grid.rs:199-214`: each square one `f64.mul`, three adds left to right); if `r > 0.0`: `RHO[nsites] = r`, `nsites += 1`, and if `r > peak` then `peak = r` (`peak` starts 0.0).
2. `cull = 0.02`. If `nsites > 1400` and `peak > 0.0`: `cull = max(0.02, v / peak)` where `v` is the element of RHO of rank 1400 counted from the largest, from zero (`select_nth_unstable_by(1400, |a, b| b.total_cmp(a))` then `scratch[1400]`, `grid.rs:702-710`). `v` is a VALUE, the same whatever the algorithm; every element is a finite positive f64, so `total_cmp` is the unsigned order of the bit patterns.
   **Route:** byte-radix selection from the top byte: `k = 1400`, `prefix = 0`; for byte `b = 7` down to `0`: histogram (256 i32 counters, zeroed) the byte `b` of every RHO element whose bytes above `b` equal `prefix`; walk the buckets from 255 down accumulating counts until the running sum exceeds `k`; `byte` = that bucket; `k -= (sum before it)`; `prefix |= byte << 8b`. After byte 0, `v = f64.reinterpret(prefix)`. (Any exact selection is allowed; DD3 pins the cull's bits.)
3. `(sy, cy) = sincos(0.72)` (section 6), once, stored in the header.
4. `sections(d, t, cell, cull, look)` (section 4) into the cur block, with `cell = 1.616255`.

## 4. The sections: `sections()` (`grid.rs:270-346`)

`Look { cloud_cap 1400, floors 0.0, fade 1.0 }` (`grid.rs:365`): `x.max(0.0)` is `x` for every `x > 0` and `* 1.0` changes no bit, so the kernel omits both. `min(a, 1.0)` is `f64.min` (no NaN, no signed-zero tie).
A record's 52 bytes (R1): zero-filled; f32 `pos[3]` @0, `size[3]` @12, `aux[3]` @24, each the `f32.demote_f64` of the stated f64 (RNE, Rust's `as f32`); f32 `angle` @36 = `+0.0`; `rgba` @40..43; `tag` u32 @44; `kind` u8 @48; `detail` @49 = 0; `flags` @50 = 0; `variant` u8 @51.
Kinds: Line 2, Box 5, Sphere 7, Rod 8 (`draw lib.rs:57-67`). Variants: METAL `0x20`, GLOW `0x30` (`beat.rs:24-25`). Tags: `CELL_TAG 0x52000001`, `WALL_TAG 0x52000002`, `WORLD_LINE_TAG 0x52000003` (`grid.rs:64-68`).
Colours (`beat.rs:28-35`): `PHASE_RGB = {{224,122,95},{130,179,102},{106,155,204}}`, `BONE = {237,233,223}`, `WARM = {255,236,190}` (`grid.rs:101`).
Constants (f64, bits): `HOME_YAW = 0.72` `0x3FE70A3D70A3D70A`; `SLOT = 8.0`; `PASS_DEPTH = 6.0`; `STRAND_R = 1.8` `0x3FFCCCCCCCCCCCCD`; `BEAD_HALF = 2.4` `0x4003333333333333`; `BEAD_FULL = 3.2` `0x400999999999999A`;
`FRAME_H = 16.8`; `BRAID_OFF = 0.0`; `PI = 0x400921FB54442D18`; `BRAID_Z0 = ((-1.5) * 16.8) - 1.0` = `0xC03A333333333334` (`grid.rs:92`); `SEG = 24`.

**4.1 Cloud** (`grid.rs:271-297`). If `peak > 0.0`: `half = 0.5 * cell`; `ncloud = 0`; for `i` ascending, `r` recomputed as in 3.5 step 1: skip unless `r > 0.0`; `v = r / peak`; skip if `v < cull` (`cull` is the value of 3.5); then
`dd0 = f64(i32((i & 63) - 32))`, `dd1 = f64(i32(((i >> 6) & 63) - 32))`, `dd2 = f64(i32((i >> 12) - 32))`; `q = sqrt(v)`; `t0 = |dd0| + 0.35`, `t1`, `t2` alike (0.35 = `0x3FD6666666666666`); `sum = (t0 + t1) + t2`;
for `k = 0, 1, 2`: `mix = (((P0k * t0) + (P1k * t1)) + (P2k * t2)) / sum` (`Pak = PHASE_RGB[a][k]` as f64); `rgb[k] = u8((0.72 * mix) + (0.28 * Bk))` (`0.72 = 0x3FE70A3D70A3D70A`, `0.28 = 0x3FD1EB851EB851EC`, `Bk = BONE[k]` as f64; `u8` truncates toward zero by `i32.trunc_f64_u`; the value is in [0, 255)).
`radius = cell * (0.30 + 0.45 * q)` (`0.30 = 0x3FD3333333333333`, `0.45 = 0x3FDCCCCCCCCCCCCD`); `alpha = u8(90.0 + 165.0 * q)` (in [90, 255]).
Record: Sphere, `pos = (dd0 * half, dd1 * half, dd2 * half)`, `size = (radius, 0, 0)`, `rgba = (rgb0, rgb1, rgb2, alpha)`, tag 0, variant `0x30`. `ncloud += 1`; stop when `ncloud = 1400` (`truncate`, `grid.rs:297`).

**4.2 Shell** (`grid.rs:298-314`): `reach = f64(t) * cell` (`f64.convert_i64_u`).
1. Box: `pos = 0`, `size = (2.0 * reach)` on all three axes, `rgba = (255,236,190,40)`, tag 0, variant 0.
2. Line: `pos = 0`, `size = (0.2 * cell, 0, 0)` (`0.2 = 0x3FC999999999999A`), `aux = (reach, 0, 0)`, `rgba = (255,236,190,255)`, tag `0x52000003`, variant 0.
3. `corner = 0..7`: `sg(bit) = (corner & bit == 0) ? -1.0 : 1.0` for `bit` 1, 2, 4; `pos = (sg(1) * reach, sg(2) * reach, sg(4) * reach)`; `size = (0.9 * cell, 0, 0)` (`0.9 = 0x3FECCCCCCCCCCCCD`); `rgba = (255,236,190,255)`; tag `0x52000002` for `corner = 7` else 0; variant `0x30`.
At `t = 0`, `-1.0 * +0.0 = -0.0`, so the f32 is `0x80000000`; form `sg * reach` as a multiply.

**4.3 Braid** (`grid.rs:315-332`). `place(dir, frame) = (dir + 3 - frame mod 3) mod 3` (u64; `grid.rs:137-143`): 0 Outer, 1 Middle, 2 Centre; `slot`: Outer `-1.0`, Middle `0.0`, Centre `1.0`. `cur = (t == 0 ? 0 : t - 1) mod 3` (`grid.rs:252`, `316`).
**`braid_pt(dir, q, u)`** (`grid.rs:173-181`; `q` in 0..2, `u` in [0,1]), in this order:
`a = slot(place(dir, q))`; `b = slot(place(dir, q + 1))`; `w = (u * u) * (3.0 - (2.0 * u))`; `lat = (a + ((b - a) * w)) * 8.0`;
`dep = (place(dir, q) == Outer) ? 6.0 * sin(PI * w) : 0.0` (`sin` = first result of `sincos(PI * w)`, section 6; the argument is in [0, pi]);
`ax0 = (-sy) * 0.0`, `ax1 = cy * 0.0` (`braid_axis`, `grid.rs:163-166`; `ax0 = -0.0`; the kernel multiplies, it does not fold);
`x = (ax0 + ((-sy) * lat)) + (cy * dep)`; `y = (ax1 + (cy * lat)) + (sy * dep)`; `z = BRAID_Z0 + ((f64(q mod 3) + u) * 16.8)`.
**`p32(p)`** (`grid.rs:183-185`): `(p0 * cell, p1 * cell, p2 * cell)`, each one `f64.mul`, then demoted.
For `dir = 0,1,2`; `q = 0,1,2`; `k = 0..23` (216 rods in that nesting): `u0 = f64(k) / 24.0`; `u1 = min((f64(k + 1) / 24.0) + 0.01, 1.0)` (`0.01 = 0x3F847AE147AE147B`); `r = 1.8 * cell`; `now = (q == cur)`.
Record: Rod, `pos = p32(braid_pt(dir, q, u0))`, `size = (r, 0, 0)`, `aux = p32(braid_pt(dir, q, u1))`, `rgba = (PHASE_RGB[dir], now ? 255 : 225)`, tag 0, variant `0x20`.

**4.4 Beads** (`grid.rs:333-342`, `braid_substeps` `grid.rs:147-151`): `d(k) = (cur + k) mod 3`; the five `(dir, full)`: `(d0,F) (d1,F) (d2,T) (d1,F) (d0,F)`. For `j = 0..4`: `u = (f64(j) + 0.5) / 5.0`; `r = (full ? 3.2 : 2.4) * cell`.
Record: Sphere, `pos = p32(braid_pt(dir, cur, u))`, `size = (r, 0, 0)`, `rgba = (PHASE_RGB[dir], 235)`, tag 0, variant `0x30`.

**4.5 Holon** (`grid.rs:343-345`): Box, `pos = 0`, `size = (cell, cell, cell)`, `rgba = (237,233,223,235)`, tag `0x52000001`, variant `0x30`.
Slots: cloud `j` at slot `j`; shell at `1400..1409` in the order box, line, corners 0..7; rods `1410 + 72 dir + 24 q + k`; beads `1626 + j`; holon `1631`.
(The certified subset: the cur block's records in slot order, cloud first, equal `scene1_marks(walk, Scene1Params { cell, cap: 65536, cull })` of `grid.rs:364` with the same `cull`; DD3.)

## 5. The tiles: `tiles_in(weight)` (`grid.rs:784-813`)

`d1_draw_build(weight f64) -> i32`: if `weight` is not finite: return -1, change nothing. Then `ensure()` (3.3). Let `cell = 1.616255` (as `f64`), `c = f32(cell)` (RNE), `s = f32(clamp(owed, 0.0, 1.0))` (`f64.min(f64.max(owed, 0.0), 1.0)`, then demote),
`taken = (t == 0 ? 0 : t - 1)`. All of 5.1 to 5.4 are f32 arithmetic unless marked: `f32.add`, `f32.sub`, `f32.mul`, `f32.div`, each correctly rounded, never fused. `lerp(a, b, s) = a + ((b - a) * s)`. `u8(x)` = `i32.trunc_f32_u` (values in [0, 255.01]; truncation).
`solid` and `shell` start empty. In this order:

**5.1 Cloud** (`ease_cloud`, `grid.rs:473-505`). Cursors `i` over the prev cloud (`ncloud_prev` records of the prev block), `j` over the cur cloud. Key of a record: `(pos[2], pos[1], pos[0])`, f32, lexicographic `partial_cmp` (`a.z < b.z` Less, `>` Greater, else `y`, else `x`; all equal Equal).
While `i < nprev` or `j < ncur`: ord = Greater if `i` is exhausted; Less if `j` is exhausted; else `cmp(prev[i], cur[j])`. Equal: copy `cur[j]`; `size[0] = lerp(prev.size[0], cur.size[0], s)`; `rgba[3] = u8(lerp(f32(prev.rgba[3]), f32(cur.rgba[3]), s))`; push; `i++`, `j++`.
Less: copy `prev[i]` with `rgba[3] = u8(f32(rgba[3]) * (1.0 - s))` (`scaled_alpha`, `grid.rs:465-471`); push; `i++`. Greater: copy `cur[j]` with `rgba[3] = u8(f32(rgba[3]) * s)`; push; `j++`. Pushes go to `solid`.

**5.2 Shell** (`ease_shell`, `grid.rs:507-525`): for `m = 0..9` (the 10 shell records; zip of prev and cur): `a = prev.shell[m]`, `b = cur.shell[m]`; `o = copy of b`; for `k = 0,1,2`: `o.pos[k] = lerp(a.pos[k], b.pos[k], s)`; `o.aux[k] = lerp(a.aux[k], b.aux[k], s)`; if `b.kind` is Box: `o.size[k] = lerp(a.size[k], b.size[k], s)`.
Then: Box with `o.size[0] > 0.0`: push to `shell`; Line with `o.aux[0] > o.pos[0]`: push to `shell`; a Box or Line failing its test: dropped; anything else (the eight corner spheres): push to `solid`.

**5.3 Edges** (`push_edges`, `grid.rs:527-544`): `r = f32(f64(taken) + f64(s)) * c` (the sum in f64, demoted, then `f32.mul`); `width = 0.14 * c` (f32 literal `0x3E0F5C29`). If `r <= 0.0` none. Else for `a = 0..7`, `bit` in `1, 2, 4` (outer, inner): skip if `a & bit != 0`; `b = a | bit`; `p(cc) = (cc & 1 == 0 ? -r : r, cc & 2 == 0 ? -r : r, cc & 4 == 0 ? -r : r)`;
Line, `pos = p(a)`, `size = (width, 0, 0)`, `aux = p(b)`, `rgba = (255,236,190,215)`, tag 0, variant 0. 12 records, pushed to `solid`.

**5.4 The rest of the solid tile and the shell's ring** in order: (i) the cur block's 216 rods, copied unchanged, to `solid`. (ii) the 5 beads: `active = min(usize(s * 5.0), 4)` (`f32.mul`, `i32.trunc_f32_u`); bead `j` copied; `rgba[3] = j < active ? 235 : (j == active ? 255 : 120)`; if `j == active`, `size[0] = size[0] * 1.3` (f32 literal `0x3FA66666`); pushed to `solid`.
(iii) the holon, copied, to `solid`. (iv) **vacuum** (`push_vacuum`, `grid.rs:546-562`), `cell` argument `c`: `st = 0xB7A1D005` (u32). `next()`: `st = st ^ (st << 13)`; `st = st ^ (st >> 17)`; `st = st ^ (st << 5)` (u32, shifts drop bits); return `f32(st) / 4294967296.0` (`f32.convert_i32_u` RNE, then `f32.div`; `u32::MAX as f32` is `0x4F800000`).
70 times, calling `next()` once for each `next` in this textual order: `px = (-30.0 + (80.0 * next())) * c`; `py = (-32.0 + (64.0 * next())) * c`; `pz = (-26.0 + (52.0 * next())) * c`; `r = (0.2 + (0.25 * next())) * c`; `a = u8(22.0 + (40.0 * next()))`;
Sphere, `pos = (px, py, pz)`, `size = (r, 0, 0)`, `rgba = (237,233,223,a)`, tag 0, variant `0x30`; to `solid`. (f32 literals `-30 = 0xC1F00000`, `80 = 0x42A00000`, `-32 = 0xC2000000`, `64 = 0x42800000`, `-26 = 0xC1D00000`, `52 = 0x42500000`, `0.2 = 0x3E4CCCCD`, `0.25 = 0x3E800000`, `22 = 0x41B00000`, `40 = 0x42200000`.)
(v) **clock ring** (`push_ring_k`, section 6, replacing `push_ring` at `grid.rs:809`): `ax = braid_axis()` (`ax0 = (-sy) * 0.0`, `ax1 = cy * 0.0`, f64); `zc = f32((BRAID_Z0 + ((f64(taken mod 3) + f64(s)) * 16.8)) * cell)`; center `= (f32(ax0 * cell), f32(ax1 * cell), zc)`; `radius = f32(12.5) * c` (`(SLOT + 2.5 * STRAND_R) as f32` is `0x41480000`); `width = 0.12 * c` (`0x3DF5C28F`);
`step = f32(TAU) / f32(40)` (`TAU = 0x40C90FDB`, `f32.div`); for `i = 0..39`: `a0 = f32(i) * step`; `a1 = f32(i + 1) * step`; `cs(x) = (sinf(x), cosf(x))` with `sinf`, `cosf` the shared routine of section 6 on the promoted angle;
Line, `pos = (c0 + (radius * cos(a0)), c1 + (radius * sin(a0)), c2)`, `size = (width, 0, 0)`, `aux = (c0 + (radius * cos(a1)), c1 + (radius * sin(a1)), c2)`, `rgba = (237,233,223,190)`, tag 0, variant 0; to `shell` (after 5.2's pushes). (`a1` of step `i` is `a0` of step `i + 1`: the kernel may compute 41 angles once.)

**5.5 Tile settings** (what the host gets with each tile; the kernel writes them at `$D1HEAD + 0x100 + 0x100 i`): `id` u64 @0x00 (`0x52000100`, `0x52000101`); `layer` u8 @0x08 (10, 11); `screen` u8 @0x09 = 0; `origin` f64 x3 @0x10: `centre_shift(cell)` (`grid.rs:113-116`) = `((0.5 * 0.0) * sy) * cell`, `((-0.5 * 0.0) * cy) * cell`, `0.0`, i.e. `[+0.0, -0.0, +0.0]`
(the kernel multiplies; it does not fold the zero); `params` f32 x32 @0x30: `PARAMS_NEUTRAL` (`draw lib.rs:383-397`: `p[0..3] = 1`, `p[12..14] = 1`, `p[25..28] = 1`, else 0), then `p[24] = 0.6` (`0x3F19999A`, `thin_tile`, `grid.rs:564-569`), then `p[3] = f32(clamp(weight, 0, 1)) * f32(weight)` (`faded`, `micro/mod.rs:144`, then `ladder lib.rs:450-452`).
`version` is 1 and not stored.

**5.6 The draw buffer.** `nsolid`, `nshell` set. `$draw_begin($draw_tagged($D1SOLID, nsolid) + $draw_tagged($D1SHELL, nshell))`; `$draw_tile($D1SOLID, nsolid, 0x52000100, 0)`; `$draw_tile($D1SHELL, nshell, 0x52000101, 0)`; `$draw_end`; return `draw_count`.
The ABI orders records by kind inside a tile (R4, `KINDS` ascending) and the tiles in call order, which is the Rust's `(screen, layer, tile)` order (layers 10, 11). Tile coarse is constant 0 (A1 decides coarse); no record is pinned. Tagged records present: the corner-7 sphere and the holon in `solid`; the world-line in `shell` when its test passes (`reach > 0`).
Row counts: solid: Line 12 (none at `r <= 0`), Box 1, Sphere `n_cloud_rows + 8 + 5 + 70`, Rod 216; shell: Line `(path 0 or 1) + 40`, Box (0 or 1).

## 6. Every float function beyond `+ - * / sqrt`, with the kernel's route

| # | call | file:line | inputs | route |
|---|---|---|---|---|
| F1 | `sin` | `grid.rs:177` (`braid_pt`) | `PI * w`, in [0, pi] | `sincos(x).0` |
| F2 | `sin_cos` of `HOME_YAW` | `grid.rs:164` (`braid_axis`), `grid.rs:178` (`braid_pt`), `grid.rs:114` (`centre_shift`) | the constant 0.72 | `sincos(0.72)` once per `read`; `centre_shift` once per draw |
| F3 | `f32::cos`, `f32::sin` | `beat.rs:559-566` via `push_ring` at `grid.rs:809` | `a0`, `a1` = `f32(i) * step`, in [0, 2 pi] | `push_ring_k`: `cosf(x) = f32(sincos(f64(x)).1)`, `sinf(x) = f32(sincos(f64(x)).0)` |
| F4 | `powi` | `grid.rs:108` (`cell_units`) | constants | replaced by the literal (section 0, change 3) |
| F5 | `total_cmp`, `select_nth_unstable_by` | `grid.rs:702-710` | the densities | exact rank value; section 3.5 route |
| F6 | `as f32` (f64 to f32) | everywhere | | `f32.demote_f64`, RNE |
| F7 | `as u8`, `as usize`, `as u64` (float to int) | `grid.rs:288`, `291`, `482`, `792`, `803`, `567-588`, `690` | derived ranges | `i32.trunc_f64_u`, `i32.trunc_f32_u`, `i64.trunc_f64_u`; the ranges in 4.1, 5, 3.3 keep them in bounds, and the saturating forms are forbidden by DG4 |
| F8 | `f32` from `u32` | `grid.rs:548-552` (`next`) | `st` | `f32.convert_i32_u`, RNE |
| F9 | `clamp`, `min`, `max` | `grid.rs:755`, `770`, `788`, `sections` | no NaN, no signed-zero tie | `f64.min`, `f64.max` |
| F10 | `sqrt` | `grid.rs:282` | `v` in [`cull`, 1] | `f64.sqrt` (IEEE, as Rust) |
No `exp`, `powf`, `ln`, `tan`, `atan` and no hash is reached. The vacuum is a fixed xorshift32 (integer), not a hash function of data.

**The shared routine.** `sincos(x) -> (sin x, cos x)`: the routine the kernel already has and gates, `$l1_sincos` (`b0_loop1.wat:56`; exports `l1_sin`, `l1_cos`; `SPEC_L1.md` section 1): Cody-Waite reduction, the FreeBSD/musl `ks` and `kc` kernels, no small-argument shortcut, a trap where `!(|x| < 64)` (all inputs here are below 7). Its Rust twin is `holon_kernel_ref::loop1::sincos` (`loop1.rs:78`). D1 adds no trig to the kernel.
**Rust changes that make the scene agree with it:**
1. New `engine/crates/holon-closure/src/sincos.rs` (zero dependencies), `pub fn sincos(x: f64) -> (f64, f64)`, the body of `loop1.rs:78-109` with the section 7 decimals of `SPEC_L1.md` as f64 literals; `lib.rs` gains `pub mod sincos;`. `loop1::sincos` delegates to it (open choice 3).
2. `grid.rs:177`: `(PI * w).sin()` becomes `holon_closure::sincos::sincos(PI * w).0`. `grid.rs:164`, `178`, `114`: `HOME_YAW.sin_cos()` becomes `holon_closure::sincos::sincos(HOME_YAW)`.
3. `grid.rs:809`: `push_ring(...)` becomes `push_ring_k(...)`, a new private function in `grid.rs` with the body of `beat.rs:543-572` and `a0.cos()`, `a0.sin()`, `a1.cos()`, `a1.sin()` replaced by `sincos(a as f64)` components cast `as f32`.
4. `grid.rs:107-109`: `cell_units()` returns `f64::from_bits(0x3FF9DC2E33EFF195)` (1.616255); a unit test asserts it is within one ulp of `PLANCK_LENGTH_M / 10f64.powi(GRID_UNIT)`.
5. `grid.rs:173`: `fn braid_pt` becomes `pub fn braid_pt` and is re-exported from `frame/mod.rs`, for DD2b.
The picture moves by at most one unit in the last place of an f64 braid coordinate; in f32 no rod or bead coordinate changes at all (checked by scratch arithmetic over the 468 braid points: 0 of 468 differ in f32, 408 of 468 differ in f64). So the f32 byte gates alone cannot see a revert of the shared routine; DD2b exists for that.

## 7. ABI, tiles, amendments

DRAW_ABI is frozen and is edited by one amendment, committed alone before D1's fragment. It changes: R7's sentence ("D1 walk 0x4B07 and braid 0x4B08" becomes "D1 solid `0x52000100` and shell `0x52000101`, the ladder's own tile ids, so the kernel's digest equals the shipped Frame's digest over the same tiles"); the D1 row of section 3 (lines 334-335 of `DRAW_ABI.md`: native region `$D1SOLID`, `$D1SHELL`;
count `$D1HEAD + 0x68`, `+0x6C`; tile coarse constant 0 for both; notes: two tiles written by `d1_draw_build`); the F-N4 line of section 10 (it says `state3` coarse for 0x4B07 and rows 4 or 2); section 4's memory table (the D1 region above A1's). Nothing frozen is reinterpreted for an existing tier (F-N4 marks D1 "not yet frozen").
D1 is a copy tier in the manner of S2: native records in emission order, the ABI's passes partition by kind and apply R8.

**Memory edit.** `(memory (export "memory") 900 900)`. Every place that hard-codes 603 changes as A1's landing changed 497: `00_memory.wat:6`, the gate and plant scripts, and A1's own AG8 (`SPEC_A1.md:459`) and `gateacu.mjs`; the WAT writer greps `603` and lists each site in the results.

## 8. Exports (fragment `c8_scene_d1.wat`, prefix `d1_`)

`d1_new()`, `d1_set_rate(f64)`, `d1_frame(f64) -> i32` (engine frames taken, 0 or 1), `d1_draw_build(f64) -> i32` (records in the buffer, or -1), `d1_walk_init(i32)`, `d1_step()`, `d1_braid_pt(dir i32, q i32, u f64, out i32)` (writes the three f64 of `braid_pt` to `out`, any in-memory address that is 8-aligned and outside the D1 and ABI regions; returns nothing),
`d1_t() -> i64`, `d1_run() -> i64`, `d1_owed() -> f64`, `d1_idle() -> f64`, `d1_rate() -> f64`, `d1_started() -> i32`, `d1_cull() -> f64`, `d1_nsites() -> i32`, `d1_peak() -> f64`, `d1_ncloud() -> i32` (cur), `d1_head_ptr() -> i32` (`0x25B0000`), `d1_cells_ptr() -> i32`, `d1_cells_digest() -> i64` (FNV-1a 64 per byte over the live 8388608 bytes, as `w3_cells_digest`, `60_walk3.wat:353`),
`d1_sect_ptr(which i32) -> i32` (0 prev block, 1 cur block), `d1_solid_ptr() -> i32`, `d1_shell_ptr() -> i32`. The shared `draw_*` exports are the ABI's. No import, no `memory.grow`, no bulk memory, no data segment.

## 9. The referee, and the bridge to the shipped page

**Referee** (`engine/crates/holon-kernel-ref/src/scene_d1.rs`, example `examples/pind1.rs` writes `engine/kernel/pinsd1.json`; shape in `PINSD1_SHAPE.md`). `Cargo.toml` gains `holon-draw-ladder = { path = "../holon-draw-ladder" }` (open choice 4). `struct D1Ref { grid: Grid }`:
- `new()` is `Grid::new()`; `set_rate(v)` is `Scene::set_control(v)`; `frame(dt)` is `Scene::advance(dt)`.
- `tiles(weight) -> Vec<Tile>` is `Scene::tiles_in(-35.72, 0.0, weight, &View::posed(-35.72, GRID_UNIT, 0.72, 0.5))`, then for each tile `params[PARAM_DIM + 3] *= weight as f32` (the ladder's own step, `ladder lib.rs:450`), as `Ladder::passes` does.
- `rows_bytes(tiles)`: each tile's marks `pack_as(.., false)` into a byte string `TileIn { tile: t.id, coarse: false, marks }`, then `Draw::build(&[solid, shell])` (`draw.rs:317`); `built.digest()` equals `frame_digest()` (R6).
- the state: `Grid` exposes read-only accessors added for the gate (`started()`, `owed()`, `rate()`, `idle()`, `run()`, and the existing `walk()`).
- `cull_of(walk)`: the referee's own cull, computed by a full descending sort of the densities (not `select_nth`), `max(0.02, sorted[1400] / peak)` when `nsites > 1400`; compared with the kernel's `d1_cull` bits.
**Tile settings gate:** the referee's tile `id`, `layer`, `screen`, `origin` (f64 bits) and `params` (f32 bits) equal the kernel's `$D1HEAD + 0x100 + 0x100 i` block.

**Bridge to the shipped wasm** (KG1's second half). Add to `abi.rs`: `hl_view_world(z, yaw, pitch, width, height, dpr, clock) -> u32` = the first statement of `hl_view` only: `s.passes = s.ladder.passes(...)`, no caption, overlay, labels or navigation, no screen tile; `hl_pass_digest(p: u32) -> u64` = `Frame::digest` of `passes[p].frame`
(R5 form; it hashes tile id, kind, count, bytes); `hl_braid_pt(dir, q, u, out_ptr)` (the Rust `braid_pt`'s three f64). With these, DB1: after the same script of `hl_advance(dt)` calls, `hl_view_world(-35.72, 0.72, 0.5, W, H, 1, 0.0)` pass 0's `hl_pass_digest` and every batch's kind, count and bytes (`hl_batch_*`) equal the kernel's `draw_digest` and rows, at every step. The page's `weight` at home is 1.0 (`Ladder::passes`, one live rung at a cut: `weight = 1.0`).
DB2: `hl_braid_pt` equals `braid_pt` of the referee equals `d1_braid_pt`, f64 bits, for the grid of DD2b. The chain: kernel == real Rust object (DD3 to DD6, native), real Rust object == shipped wasm (DB1, DB2), so the kernel equals the page. Only screen tiles are outside it.

## 10. Timing: the same work per rendered frame (the rule)

**Rule.** KBENCH-1's M3 for D1 is the engine time of ONE RENDERED FRAME of scene 1 at home, for both engines, doing the work listed below and nothing else; the list is the contract and each side's harness times exactly these calls. A rendered frame is `dt = 1/60 s`, the engine's default `rate = 2.0`
(so an engine frame is taken every 30th rendered frame, and the 15-frame restart every 450th), `weight = 1.0`, home view, 1280x800, pixel ratio 1; 60 warm-up frames then 600 measured, from a fresh `Grid::new()` and `d1_new()`.
D1 reports three numbers per window: **M3** = the mean over the 600 frames (the amortised cost of a rendered frame, including its share of the 20 steps and the one restart); **M3a** = the median (a frame that takes no step); **M3b** = the median of the frames that take an engine frame. Bursty work makes the median blind to the step; this is the stake's one change for D1 (open choice 8). B1 reads M3 (the mean).
Both sides run the same `dt` sequence and the same restart rule (15 frames, `take`, section 3.4); the kernel's `d1_frame` does not restart by itself, `take` does, as the Rust's `Grid::take` does.

| piece (per rendered frame) | Rust, `hl_advance` + `hl_view_world` | Kernel, `d1_frame` + `d1_draw_build` + `acuity_apply` |
|---|---|---|
| clock | `Grid::advance(dt)`: two f64 updates | `d1_frame(dt)`: the same |
| engine frame, 1 in 30 | `take`: `Walk3::step` (5 x 262144 sites), `Densities::of` (allocates a `Vec` of the sites), `select_nth` over a gathered `Vec`, `sections()` (cloud, 10 shell, 216 rods with 432 `braid_pt`, 5 beads), the prev/cur move | `take`: `d1_step`, pass 1 into `$D1RHO`, radix selection, section 4 into the cur block |
| restart, 1 in 450 | `Walk3::new()`: two 8 MiB zeroed vectors | `d1_walk_init`: two 8 MiB zeroing loops |
| first draw only | `ensure` | `ensure` |
| tiles | `tiles_in`: `ease_cloud`, `ease_shell`, `push_edges`, three `extend` with clones, bead edits, `push_vacuum` (70 motes), the ring (40 segments), two `thin_tile` (a `Vec<Instance>` of 56 bytes each) | section 5.1 to 5.5 into `$D1SOLID`, `$D1SHELL` |
| ladder | `passes`: `visible`, `seen` (camera, view), the `params[3] *= weight` | the camera block write (A1, SPEC_A1 section 1) |
| frame | `Scene::frame`: finite scan, work and read counts, `error_px` for every mark (`Camera::pixels`), `allocate`, per kind grouping, `pack_as` of every mark into batch bytes, `Mark` records for the tagged marks | `$draw_tile` passes 1 to 3 (R8 admit, kind partition, 52-byte copy) and `acuity_apply` (SPEC_A1: level per mark and the certificate; `cull = 0`, so the output marks equal the Rust's, which culls none; a second series with `cull = 1` is reported) |
**Excluded on both sides:** `Grid::overlay` and its labels, the caption tile, the overlay tile, the navigation tiles (`hl_view` is not called; `hl_view_world` is), text shaping, and everything after the draw buffer or the batch bytes exist: the page's JS reads of `hl_batch_*`, the GPU upload and the draw call (M4 prices those separately, as KBENCH-1 already says).

## 11. Gates (`gated1.mjs`; `pind1.rs` writes `pinsd1.json`; every comparison is on bits)

**Scripts**, run identically by the kernel, the referee and (DB1) the shipped wasm: `straight`: `d1_new`, `d1_set_rate(2.0)`, 540 calls `d1_frame(1/60)` with `d1_draw_build(1.0)` after each (so a take every 30th call, `run` 1 at the 16th take); `fast`: `set_rate(12.0)`, `d1_frame(0.1)` x 40 with a build each (a take every call, three restarts); `cold`: `d1_new`, `d1_frame(3.0)` (idle 3.0), `set_rate(12.0)`, `d1_draw_build(1.0)` (late = 4), then `d1_frame(0.05)` x 5; 
`dt`: `d1_frame` with `dt` in `{0.0, -1.0, NaN, +inf, 100.0, 1e-9}` after start; `rate`: `set_rate` with `{0.1, 99.0, NaN, +inf, 0.5, 12.0}`; `weights`: builds at `weight` in `{1.0, 0.5, 0.0, 1.5, -0.5, NaN}` (the last returns -1); `owed`: `rate` and `dt` chosen so `owed` reaches `0.0, 0.2, 0.2000..., 0.99` before a build (the five-bead `active` index at each of 0 to 4: `s` in `[0, 0.2)`, `[0.2, 0.4)`, ..., `[0.8, 1)`); `plain`: `d1_walk_init(0)`, 4 `d1_step`. Pinned per step: the header fields, `d1_cells_digest`, the cull bits, the FNV-1a of each of the cur block, the prev block, `$D1SOLID`, `$D1SHELL`, the 2 tile-settings blocks, `draw_count`, `draw_rows`, rows, `draw_dropped`, `draw_skipped`, `draw_zeroed`, `draw_digest`.

| gate | passes iff | bar |
|---|---|---|
| DD1 carrier | `d1_cells_digest` equals `fnv(Walk3::cells_bytes())` of the Grid's walk at every step of every script; after `d1_walk_init` the centre word at `0x29D0400` is `0x3FF0000000000000` and every other word of A and B is zero | exact |
| DD2 trig | `l1_sin(0.72)`, `l1_cos(0.72)` are `0x3FE519ADE2333CBE`, `0x3FE80ECAE37360E5`; `l1_sin`, `l1_cos` equal `holon_closure::sincos::sincos` bit for bit at 4096 points of `[0, 2 pi]` (the L1 generator, seed `0x4C312026`); the L1 pins regenerate byte-identical | exact |
| DD2b braid, f64 | for `dir` 0..2, `q` 0..2 and the 52 distinct `u` of the scene (`k/24`, `min((k+1)/24 + 0.01, 1)` for `k = 0..23`, `(j + 0.5)/5` for `j = 0..4`): the three f64 of `d1_braid_pt`, of the referee's `braid_pt` and of `hl_braid_pt` are bit-equal (468 points) | exact; red if `grid.rs` calls the platform `sin`/`sin_cos` (408 of 468 points differ) |
| DD3 sections | the kernel's cur block (cloud `ncloud` records, then slots 1400..1631) equals `scene1_marks(&walk, Scene1Params { cell, cap: 65536, cull: cull_of(walk) })` bytes; `cull` bits equal the referee's own; `ncloud = min(1400, sites with v >= cull)` computed by the gate from the cells bytes in JS (not from `d1_nsites`, which counts `r > 0`) | exact; the pin writer asserts a build with `nsites > 1400` and one where the rank-1399, 1400, 1401 densities are not all equal |
| DD4 tiles | `$D1SOLID[0, 52 nsolid)` and `$D1SHELL[0, 52 nshell)` equal the packed marks of the real `Grid::tiles_in` tiles, in order, at every step and `owed` of every script; the tile settings (id, layer, screen, origin f64 bits, params f32 bits) equal the Rust tile fields | exact |
| DD5 buffer | `draw_digest` equals `Draw::frame_digest` over the referee's two tiles (ids `0x52000100`, `0x52000101`); rows (tile, first, count, layer, screen, kind, pinned, coarse) equal the referee's; every row `pinned 0`, `coarse 0`; the buffer bytes equal the stable kind partition of the two native regions; `draw_dropped = 0`, `draw_skipped = 0` at default cap | exact |
| DD6 ABI cap | `draw_set_cap` in `{1, 2, 3, 4, 100, n - 1, n, n + 1}` (`n` the build's count), restored to 65536: DD5 holds against `Draw::set_cap`; for `3 <= c <= n`, `draw_count = c`, `draw_dropped = n - c`, and the corner-7 sphere, the holon and (when present) the world-line are present (R8, computed independently) | exact |
| DD7 cadence | after every call of `dt`, `rate`, `weights` and the other scripts, `started`, `owed` (f64 bits), `rate`, `idle`, `run`, `t`, `built` equal the Grid's accessors; the 16th take restarts (`run = 1`, `t = 1`); `late` is `min(u64(idle * rate), 4)`; `dt <= 0`, NaN, inf do nothing; `owed` never reaches 1.0 after a call | exact |
| DD8 refuse | `d1_draw_build(NaN)` returns -1 and changes no byte of any region or any header field; `d1_set_rate(NaN)` changes nothing | exact |
| DB1 page | `hl_view_world` pass 0: `hl_pass_digest`, and each batch's kind, count and bytes, equal the kernel's `draw_digest` and rows, at every step of `straight`, `fast`, `cold` | exact |
| DB2 braid | `hl_braid_pt` f64 bits equal the referee's (DD2b's grid) | exact |
| DD9 original stands | every earlier gate green; every `pins*.json` digest byte-identical; `pins*.sha256` regenerated for the `kernel.wasm` line only | exact |
| DD10 regime | zero imports (DG6); no opcode `0x40` and every opcode accepted (DG4 decoder); `memory.buffer.byteLength` equal before and after 1000 `d1_frame(0.5)` plus `d1_draw_build(1.0)` | exact |
| DD11 coverage | the scripts reach: a build with `nsites > 1400`; `t = 0` (negative zeros); both `cur` parities; each `active` bead index 0..4; a Less, an Equal and a Greater branch of the cloud merge; a restart; `cold`'s late frames; `weights` with `weight` outside [0, 1]; `pind1.rs` asserts each and fails otherwise | assertion |

## 12. Plants (each a one-edit change to a copy of the fragment or the Rust; the named gate must turn red)

| plant | edit | red |
|---|---|---|
| PD1 | kernel `cy` = `0x3FE80ECAE37360E6` (the platform libm value) | DD2, DD2b |
| PD2 | axis 1: `o[2] = 0.5 * (p_im - q_im)` | DD1 (first take) |
| PD3 | `r = 1` branch `sub(2,1) sub(1,1) sub(0,2) sub(1,1) sub(2,1)` | DD1 (second take) |
| PD4 | `cur` not flipped after a sub-step | DD1 |
| PD5 | `cycle` ignored in `d1_step` (`r = t mod 3` always) | DD1 on `plain` |
| PD6 | `z` of `braid_pt` is `BRAID_Z0 + ((q + 1) mod 3 + u) * 16.8` (`q + 1` for `q`) | DD3, DD2b (z of every point changes), DD4, DD5, DB1 |
| PD7 | cloud `pos` formed with `cell` instead of `half` | DD3, DD4 |
| PD8 | colour mix divides by `t0 + t1` | DD3 |
| PD9 | alpha rounds (`+ 0.5` before the truncation) | DD3 |
| PD10 | `v <= cull` for `v < cull` | DD3 where a site has `v` exactly equal to `cull` (the pin writer asserts one exists in some pinned build, e.g. the peak site with `cull` raised by the selection, or the plant is recorded unreachable and replaced by PD10b: `v < cull * 1.0000000000000002`, red whenever any site lies in that gap) |
| PD11 | the selection takes rank 1399 for 1400 | DD3 (red where the pinned build has distinct densities at ranks 1399 and 1400) |
| PD12 | a corner coordinate as `0.0 - reach` for `sg = -1` | DD3, DD4 at `t = 0` (`-0.0` against `+0.0`) |
| PD13 | smoothstep `u * (u * (3.0 - 2.0 * u))` | DD2b (15 of 52 `u` differ in `w`), DD3 |
| PD14 | `u1` without `+ 0.01` | DD3 |
| PD15 | the 1.3 bead scale dropped | DD4 |
| PD16 | `active = (s * 5.0) + 1` | DD4 at the `owed` script |
| PD17 | `lerp(a, b, s) = a + (a - b) * s` | DD4 (Equal branch) |
| PD18 | `scaled_alpha` uses `s` for `1.0 - s` on the Less branch | DD4 |
| PD19 | the vacuum's third xorshift step `st << 6` | DD4 |
| PD20 | the vacuum's alpha `22.0 + 40.0 * next()` taken before `r` | DD4 |
| PD21 | the ring's `a1` as `f32(i) * step` | DD4 |
| PD22 | ring `sinf` and `cosf` through a one-term series | DD4 |
| PD23 | the edge `width` `0.14 * c` as `0.14 * f32(0.9 * cell)` | DD4 |
| PD24 | `origin[1]` as `0.0 * cy * cell` (`+0.0`, not `-0.0`) | DD4 (settings), not DD5 (the digest does not hash origin) |
| PD25 | `p[3] = f32(clamp(weight)) ` only (the ladder's second multiply dropped) | DD4 (settings, `weights` script) |
| PD26 | `owed = owed - 1.0` without `min(.., 0.99)` | DD7 (where `dt` makes `owed >= 1.99`) |
| PD27 | `idle` cap 8.0 as 80.0 | DD7 (`cold` with `d1_frame(100)` before start) |
| PD28 | `late` cap 4 as 5 | DD7, DD4 (`cold`) |
| PD29 | restart at `t >= 16` | DD7, DD1 |
| PD30 | the Rust `grid.rs:178` reverted to `HOME_YAW.sin_cos()` (libm) | DD2b (408 of 468 f64 points), DB2; DD3 to DD5 stay green because no f32 byte changes |
| PD31 | the Rust `grid.rs:809` reverted to `push_ring` (platform `f32::cos`) | DD4 when the platform value differs in one of 160 ring values (recorded; if none differs on the machine, the plant is reported inert and DB1 on the wasm is the check) |
| PD32 | the Rust `grid.rs:108` reverted to the `powi` expression | DB1 only if the wasm and native values differ (recorded either way) |
| PD33 | `(import "Math" "sin" ...)` | DD10 (DG6) |
| PD34 | `(drop (memory.grow (i32.const 1)))` in `d1_draw_build` | DD10 (DG4 decoder) |
| PD35 | a screen tile's mark (the overlay's first label) added to the Rust side of DB1 | DB1 (the digest of pass 0 changes), confirming the exclusion is by `screen`, not by luck |

## 13. Outcomes (exactly one branch per result)

- DD1 to DD11, DB1, DB2 green and every plant red on its named gate (or recorded inert where a plant says so): stake met. The results file records bytes added, the per-frame record counts, and the M3, M3a, M3b the harness prints for both engines.
- DD1 red: the walk is fixed before any later gate is read. DD2 or DD2b red: the shared routine differs on one side; the Rust file and the kernel constants are compared with `SPEC_L1.md` section 7 and the loser is fixed; L1's pins re-run.
- DD3 to DD8 red: the fragment, or the referee where it disagrees with this text, is fixed and the whole script set re-run.
- DB1 or DB2 red with DD3 to DD5 green: the shipped wasm differs from the native Rust (the platform libm, `powi` folding, a missing change of section 6): the first differing byte or f64 names the call, the change is made in `grid.rs` or `abi.rs`, and D1 does not ship until green.
- DD9 red: the edit to a native byte is removed. DD10 red: the regime is restored first. A plant green: the gate or script is fixed and the plant re-run.

## 14. Scene 2 (D2)

D2 is the counted gap (`scene2_marks`, `Gap`, `grid.rs:388-452`, `954` on): the same `Walk3` seen from far away (the `Gap` shares `Grid`'s walk, `grid.rs:67`, and draws it by `tiles_in` too, with rings that call `sin` and `cos` of `k * TAU / 32`).
It is a separate tier on D1's carrier and D1's shared routine, with its own tile ids. Not specified here. (Scene 2's underlay calls scene 1's `tiles_in` at `ladder lib.rs:440` with a different weight; D2 calls `d1_draw_build(weight)` for it.)

## 15. Open choices (the sources gave no answer)

1. Own carrier or S1P's. D1 has its own 16 MiB walk (as the brief asks). The alternative runs `Walk3`'s step on S1P's `CELLS3`/`SCRATCH3` (`00_memory.wat:30-31`): 256 fewer pages, but D1 would then depend on S1's coarsening and `w3_*` order. Recommend own.
2. Tile ids are the ladder's own (`0x52000100`, `0x52000101`) so the digest equals the shipped Frame's; the ABI's R7 constants `0x4B07`, `0x4B08` are not used by D1 (amendment, section 7). Recommend.
3. Where the shared `sincos` lives and whether `loop1::sincos` delegates. Recommend `holon-closure/src/sincos.rs` (the one crate both the ladder wasm and the referee reach) and delegation, with a test that the two decimal sets are bit-equal.
4. The referee's dependency on `holon-draw-ladder` (cdylib+rlib; pulls `ciris-sim-core`, `holon-render`, which the referee already uses). Alternative: move `Grid` into a smaller crate. Recommend the dependency: the referee then calls the very object the page calls.
5. `cell` literal, section 0 change 3. A Python emulation of compiler-rt's `powi` and of `pow` both give `0x3FF9DC2E33EFF195`, but nothing fixes that across builds. Required, not optional, for DB1 to be robust.
6. Three new `abi.rs` exports (`hl_view_world`, `hl_pass_digest`, `hl_braid_pt`) change the shipped binary; KBENCH-1 says "as the page ships it". They are read-only and a few bytes. Alternative for timing: none (the overlay work cannot be separated from `hl_view` without them).
7. `Grid` accessors for the referee (`started`, `owed`, `rate`, `idle`, `run`): read-only methods on `Grid`.
8. M3 for D1 is the mean over rendered frames (with M3a and M3b beside it), not the median of KBENCH-1's text; the page's step is one frame in 30, so a median hides it. B1's "at most half" then reads the mean. A change to `KBENCH1_STAKE.md`, made by amendment before the harness.
9. `acuity_apply` is part of the kernel's timed pipeline because the Rust's `Scene::frame` does the acuity decision and the packing in the same frame. With `cull = 0` the kernel's output equals the Rust's; a second series with `cull = 1` shows what the kernel gains by culling. Whether A1's call enters M3 is the lead's call.
10. The 15-frame restart is `take`'s, as in Rust; the kernel's `d1_walk_init` per restart zeroes 16 MiB, the Rust allocates and zeroes the same.
11. `u8` casts use truncating conversions (traps outside range); the values are in [0, 255.01] by derivation (colour mix at most `0.72 * 224 + 0.28 * 237`; alpha `90 + 165 q` with `q <= 1`; lerp of values in [90, 255]). If the WAT writer prefers a clamp it must not change a bit inside that range.
12. No native digest for D1's marks; the gate compares bytes.
13. PD10 may be unreachable on the page's states (no site at exactly `cull`); the plant carries its replacement PD10b in the same row, chosen by the pin writer's finding.
14. Whether a build with `weight` outside [0, 1] is allowed: it is (the Rust clamps `alpha` to [0, 1] and the ladder never passes outside), and its f32 settings are pinned (`weights` script).

## 16. The review's items and where each is closed

| item | where fixed |
|---|---|
| Blocker 1 (shared sincos not observable in f32 marks) | section 6 (last paragraph, 408/468 f64 against 0/468 f32), gates DD2b and DB2, `d1_braid_pt` and `hl_braid_pt` (section 8, 9), `braid_pt` made `pub` (section 6 change 5), plant PD30 |
| Blocker 2 (PD14 a no-op) | plant PD6 (`q + 1` in `z`, which changes every `z` byte), gates DD3, DD2b, DD4 |
| Blocker 3 (page draws more than `scene1_marks`) | sections 0, 3, 4, 5, 9; the whole of `tiles_in` is D1; DD4, DD5, DB1; screen tiles excluded by `screen` |
| Blocker 4 (timing unfair) | section 10: one rendered frame on both sides, a persistent `Grid`, the same restart, the cull and selection inside the timed region, each piece listed per side, M3 mean with M3a and M3b |
| Note 5 (`nc` from the cells bytes) | gate DD3 (computed in JS from the cells, not from `d1_nsites`) |
| Note 6 (ABI amendment lines, 603 sites) | section 7 (R7, the section 3 row at lines 334-335, F-N4, section 4; the 603 grep including A1's AG8) |
