# KBENCH-1 harness notes (scene 1)

Files: `kbench.html`, `kbench.js` (the frame loop, shared), `engine_rust.js`, `engine_kernel.js` (the engine-specific glue, the
files M1 counts), `kbench.mjs` (Node driver), `build_rust.sh`. Line numbers are of these files as committed.

## How to run

    sh build_rust.sh                  # rebuilds rust/holon_draw_ladder.wasm (+ draw.js, text.js) with build-web.sh's flags
    node kbench.mjs --quick           # NOT the staked run: 1 window 1280x800@1, 120 frames (60 warm-up, 60 measured), 1 repeat, 3 M2 loads
    node kbench.mjs                   # the staked run: 3 windows, 660 frames (60 + 600), 2 repeats, 9 M2 loads
    options: --windows, --frames, --repeats, --m2-loads, --out, --chrome, --with-kernel-bytes (extra series), --plant empty|dropmark|colour:kernel, empty:rust

Node 20 needs `--experimental-websocket`; the driver re-executes itself with it. Chrome is launched as `engine/kernel/gpu/check.mjs`
does (`google-chrome --headless=new`, DevTools protocol over a WebSocket), one Chrome per timed page load, a fresh profile each.
`KBENCH_TMP` sets where the profiles go. The server sends COOP/COEP so `performance.now()` has its 5 microsecond tick (the page
records `timerTickMs` and `crossOriginIsolated`; without isolation Chrome rounds to 100 microseconds, which would hide the kernel's
non-step frames).

## What is inside each timed region (SPEC_D1 section 10)

Per rendered frame, `dt = 1/60` exactly the same on both sides (a JS constant, not the wall clock), `kbench.js:87-125`.
Untimed on both sides, first: `gl.viewport`, `gl.clear(COLOR | DEPTH)` (`kbench.js:89-90`; the page does these at `index.html:287-289`).

**M3 = `eng.advance(dt)` + `eng.build()`** (`kbench.js:98-102`; the two halves are also recorded separately as M3adv, M3view).

| | Rust (`engine_rust.js`) | Kernel (`engine_kernel.js`) |
|---|---|---|
| advance (`:38` / `:31`) | `hl_advance(dt)`: `Ladder::advance`, i.e. `Scene::advance` of EVERY scene (see concern 1) | `d1_frame(dt)`: `Grid::advance`, the take (step, densities, selection, sections), the restart |
| build | `hl_view_world(z, yaw, pitch, W, H, dpr, 0)`: `Ladder::passes` = `tiles_in`, the weight multiply, `Scene::frame` (finite scan, `error_px`, `allocate`, kind grouping, `pack_as`) | `d1_draw_build(1.0)`: `ensure` on the first call, `tiles_in` into `$D1SOLID`/`$D1SHELL`, `$draw_tile` passes 1..3; then `acuity_apply()` (SPEC_A1: level per mark, certificate, `cull` as the block says). The camera block is written ONCE at setup (not in M3), from `hl_acucam` |

`hl_view_world` is the first statement of `hl_view` only (`abi.rs:254-260`): no caption, no overlay tile, no labels, no navigation tiles,
so no `host_text` call (the page records `hostTextCalls`, 0). `hl_inset` stays 0 (no dock on either side). `hl_story_begin` for scene 1
is called once, as the page's `railGo` does. Frame 0 (the first build, `ensure` and its late takes) is in the warm-up.

**M4 = `eng.submit()`** (`kbench.js:103`), the page handing the marks to the GPU:
- Rust, the `submit` of `engine_rust.js`: the page's own per-pass loop (`index.html:300-312`) unchanged: `hl_pass_batches`, per batch the
  `hl_batch_kind/count/screen/coarse/offset x3/ptr/params` calls (about 12 wasm calls a batch), typed-array views on wasm memory, `gl.clear(DEPTH)`,
  `drawer.draw(batches, vp view, {viewport})` with each batch's `bytes` (uploaded by draw.js every frame, as the page does).
- Kernel, the `submit` of `engine_kernel.js`: `draw_count()`, `draw_rows()`, ONE `subarray` view of the draw buffer (no copy), `drawer.resident` the first time and
  `drawer.update(h, view)` after (DRAW_ABI section 5, the host contract), the row table read through `Uint32Array`/`Uint8Array` views (no wasm call per field),
  `gl.clear(DEPTH)`, `drawer.draw(batches, vp, {viewport})` with resident batches `{kind, handle, first, count, offset, params, coarse}`.
  Both call the same `draw.js` (`rust/draw.js`, copied from `engine/crates/holon-draw/web/draw.js` as `build-web.sh` copies it).
  `drawer.draw` returns when the GL calls are queued; no `gl.finish`, as in the page, so M4 is CPU-side submit, not GPU time.

**Untimed, between frames, on both sides:** the digest (`kbench.js:115`: every frame in the gate run, every 30th frame and the last in timed runs) and the pixel readback at
three measured-frame indices (`kbench.js:116`, 0, middle, last). `performance.now()` is read four times a frame, outside the regions' work.
**Excluded on both sides** (SPEC_D1 section 10): overlay, labels, caption, navigation, text shaping.

**Counted frames:** the first 60 are discarded; the next `frames - 60` are measured. M3 is the mean (amendment 1), M3a the median, M3b the mean over frames that take an
engine step. Which frames step comes from a JS replica of `Grid::advance`'s cadence (`kbench.js:93-95`, rate 2.0, `owed` capped at 0.99), cross-checked against
`d1_frame`'s return on the kernel side (`stepPatternMismatchVsKernel`, frames 1..N). The Rust side has no return value; its state equality is shown by KG1's digests matching at every frame.
**M5:** `memory.buffer.byteLength` at the first measured frame and after the last; JS heap `performance.memory.usedJSHeapSize` after a `gc()` (Chrome started with
`--js-flags=--expose-gc --enable-precise-memory-info`). **M2:** a fresh page load in one Chrome per window (one discarded first load so the GPU process is up), engines alternating,
`Network.setCacheDisabled`, from navigation start (`performance.now()` is relative to it) to the animation frame AFTER the first draw (`kbench.js:117-120`); the load includes the
import of `draw.js` and the engine module, the wasm fetch, compile and instantiate, GL program compile, the first build and draw. **M1:** file sizes, raw and `zlib` level 9, of the engine's wasm plus its
engine-specific glue file (`engine_rust.js` / `engine_kernel.js`); `draw.js` and `kbench.js` are shared and not counted; the shipped page's own glue (`index.html` + `holon-ladder.js`) is printed for reference.
B3 reads the first definition. If B3 should read the shipped glue instead, the Rust figure only grows.

## The camera for the kernel (how both draw the same view)

The kernel has no camera. `kbench.mjs` loads `kbench.html?engine=rust&probe=1` once per window; after frame 0 the page reads, from the Rust engine's own exports at the home `z`
(`hl_story_home`): `hl_pass_vp(0)` (16 f32, `Camera::relative`), and per batch `hl_batch_offset`, `hl_batch_params`, kind, count (`engine_rust.js:60-66`). The driver puts these in the kernel page's `cam=` query
(no extra fetch, so M2 is not touched). The kernel page uses `vp` as is, takes each tile's offset from the Rust batch with the same row index (row i of the kernel's first build is batch i of the Rust frame, DB1),
and uses its OWN tile settings (`$D1HEAD + 0x100 + 0x100 i + 0x30`, 32 f32) as `params`; the page compares them with the Rust batch's params at frame 0 and reports it (`cameraCheck.paramsMatch`, also kinds and counts). Camera, offsets and
params are constant for scene 1 at home (`tiles_in` reads none of z, clock, view), so they are fixed objects in the kernel page; the Rust page re-reads them every frame (inside its M4).

## Gates the harness computes

- **KG1** (KBENCH1_AMEND2), green when all hold at every frame: (1) before acuity the kernel's `draw_digest` equals the shipped wasm's `hl_pass_digest(0)` (gate run, every frame; sampled in every timed run); (2) after `acuity_apply` at `cull = 0`, per kind the multiset of 52-byte records the kernel hands the page (ACUTAB rows over ACUBUF) equals the multiset in the Rust world batches: record count plus two order-free 32-bit hash sums (`kindSets()` in both engines, untimed, same frames as the digests), and `acuity_apply` returned >= 0 with every row's tile id in the block's table; (3) the level each record gets is the referee's: A1's gates (`gateacu.mjs`), not run here. The result JSON keeps the level histogram per kind (`levelsPerKind`, frame 0) and the certificate.
  Plants (KG1 must go red): `--plant empty:kernel` (empty frame), `--plant dropmark:kernel` (after `acuity_apply`, the last output row's count is decremented: one record fewer reaches the page), `--plant colour:kernel` (after `acuity_apply`, rgba[0] of the first output record is XORed with 0x55). All three give KG1 red in `--quick`.
- **KG2.** In each timed run, at measured frames 0, middle and last, the whole canvas is read back (`readPixels`, RGBA) on both engines in the same repetition and order; pixels differing by more than 2 in any of four channels are counted; green if at most 0.1% at every index
  and the Rust frame is not blank. Because the timed runs themselves are compared, a harness that times an empty frame is caught (`--plant empty:kernel`, `kbench.js:97,106-108`: the engine is not called, nothing is drawn).
- **KG3.** Per engine, the M3 mean of repeat 1 (mean of its two orders) against repeat 2, within 10%. With one repeat (`--quick`) it is reported not evaluated.
- **Branch** as the stake: gates red means no branch is taken ("NOT READ"). B1: kernel M3 mean at most half of Rust's. B2: kernel M3 mean + M4 mean lower than Rust's. B3: gzip -9. B4: M2 median of the loads lower. B5: kernel wasm memory growth over the measured frames is 0 in every run.
  "Faster, not by two" is read as: B2, B4, B5 on all windows and the kernel's M3 lower on all windows.

## Fairness concerns found (each is something one side does per frame that the other does not)

1. **Rust's `hl_advance` advances every scene.** `Ladder::advance` (`lib.rs:344`) calls `Scene::advance` on all of them; most simulating scenes (water, atoms, hadron, ground, drop) gate on `seen` and return at once, `beat.rs:187`
   (scene 6) adds a clamp, `cosmos`/`horizon` check a due-flag. Small, but the kernel does none of it. The harness records M3adv and M3view separately so the lead can see it (quick run: the Rust advance is 0.78 ms mean of which almost all is scene 1's step; the others are not separable from outside).
2. **`acuity_apply` is now in the kernel's M3 (concern closed).** `kernel.wasm` is the joined D1 + A1 tree at 900 pages and exports `acuity_apply`. `engine_kernel.js` calls `d1_frame`, `d1_draw_build`, `acuity_apply` inside M3, with the camera block written
   once at setup (the camera is fixed). The block is the Rust scene's own: the shipped wasm's `hl_acucam(out_ptr)` (new, read-only, `abi.rs`) writes it for pass 0 of the last `hl_view_world` (focus-relative camera, `eps_px` 1.0 = the Rust `Acuity { eps_px: 1.0 }`,
   `wnear` = `w(focus) * 0.02`, `margin_px = H + 1.5`, tile table of the pass's world batches, `cull = 0`); the probe reads it and `cam=` carries it (`acam`). One writer, `holon_draw_ladder::acu::write_block`, serves `hl_acucam` and the referee's `AcuCam::block`
   (`hl_acucam_equals_the_referees_block`, in `holon-kernel-ref`'s tests, compares them byte for byte at three zoom/window pairs). The staked series uses `cull = 0` (what the Rust scene draws: it culls nothing). The second series `kernel-cull1` (`cull = 1`, the block's word at `+0xC8`) is
   reported beside it with the certificate's culled counts and its pixels against Rust's; it is never read by the bars or by KG1..KG3. M4 for the kernel now reads ACUTAB / ACUBUF (the acuity output) instead of DRAWTAB / DRAWBUF, one extra level byte per row (`draw.js` ignores `level`: the mesh choice per `(kind, level)` is a host-side backend change that does not exist yet, so the page draws every mark at the mesh it always did).
3. **M4 differs by the ABI's design.** Rust hands `bytes` per batch (uploaded by draw.js every frame, as the shipped page does); the kernel uses resident buffers (one `update`). `--with-kernel-bytes` adds a third series, the kernel with per-batch `bytes` subarrays, to price that difference.
4. **The kernel's camera is fixed**, the Rust's is re-read per frame (`hl_pass_vp`, offsets); the Rust side also pays for the camera build inside `hl_view_world` (the "ladder" row of SPEC_D1 section 10), and the kernel's counterpart (the A1 camera block write) happens once at setup, outside M3: the Rust pays it per frame (`Camera` is built inside `hl_view_world`).
5. **Wasm memory:** the kernel instantiates 900 pages (59 MB, fixed) up front, which M2 pays; Rust starts at about 1.3 MB and grows on demand (B5 reads the growth, not the size).
6. **GL is SwiftShader here** (`env.renderer`), so M4 and the pictures come from a software rasteriser; the CPU-side cost of the GL calls is real, GPU time is not measured on either side, and on this machine the time between frames is spent in the GPU process. KG2 compares software pictures with software pictures.
7. **Order and boost effects:** the page is rAF-paced at 60 Hz, so the CPU idles between frames on both sides (frequency scaling); the order rust-kernel then kernel-rust is the stake's answer and the per-run M3 values are printed with their order (the quick run shows a visible order effect, rust 0.89 then 1.05).
8. **The Rust wasm is built here** by `build_rust.sh` from this worktree (it includes the uncommitted D1 edits to `grid.rs`, `abi.rs`) with `build-web.sh`'s flags; there is no `wasm-opt` in `build-web.sh` or `pages.yml`, so none is run. It is not the CI artifact byte for byte.
9. **M2 definitions:** both pages import the same `draw.js` and neither the text provider; the real ladder page also loads `text.js` and the story UI, so absolute M2 is lower than the page's on both sides. The kernel page pays for allocating 59 MB; the Rust page pays for compiling 1.6 MB.
10. The first keyframe (frame 0, `ensure`, three or more engine steps) is in the warm-up on both sides; a restart (every 450th frame) falls inside the 600 measured frames at about measured frame 389 and is in M3 and M3b.

## Not implemented, and why

- The kernel==referee half of KG1 (other writers' gates).
- GPU-side time (no `gl.finish`/timer query, as the page; an option `gl.finish` per frame would price M4 differently on each side and is not in the stake).
