# docs/holon-draw: the engine the ported pages draw with

`draw.js`, `draw-webgpu.js` and `text.js` here are **byte copies** of holon-draw's browser
backends (WebGL and WebGPU, one contract) and text provider, taken from
`engine/crates/holon-draw/web/` at commit **f206a4f** (2026-11-23):

| file | sha256 | source |
|---|---|---|
| draw.js | f2bc0c7ed460cfa21634ff10140ea1803ca9a617d65c961f82547ff86cde4bca | engine/crates/holon-draw/web/draw.js @ f206a4f |
| draw-webgpu.js | aea8f6cbbec77bd9020b9589ed74b51bf7f35d95835ab4d4cccff7be2dd8b143 | engine/crates/holon-draw/web/draw-webgpu.js @ f206a4f |
| text.js | 9ec85f6db6f36613432d07a477eff59338ff52bca46ff2e84523381fc4dcda40 | engine/crates/holon-draw/web/text.js @ f206a4f (last changed 22b2a2e) |

They are vendored, not copied at deploy time (as docs/atoms-draw and docs/ladder are), so a
page that imports them draws with the engine it was checked against. `draw-webgpu.js` imports
`./draw.js`, so the two move together. To move them forward, copy the files again, update this
table, and rerun the checks.

`screen.js` is **not** engine code. It is the pages' own helper. It packs holon-draw screen
records (lines, discs, quads, text runs) in CSS pixels and hands them to `draw.js` in paint
order. Its header lists what it builds from those kinds that Canvas 2D had natively: dashes,
round caps, circle strokes, and radial gradients as stacked discs.

`checks/` holds one headless check per ported page (`check_<page>.py`, Python + Playwright,
real GPU Chrome). Each states its pass conditions in its header. It compares the page with
its Canvas-2D version at a named commit, renders both in the same seeded state, and saves a
before/after pair with a pixel-difference summary.

## The water cube on WebGPU

`fluid3d.js` (WebGL2) runs a 64³ fluid and draws it with a raymarcher. It was the water cube page's
engine until that page moved to a prototype of the cube's own engine. Its WebGPU sibling is in parts,
so that the step can be replaced (by a step driven by the walk) and the rest stays:

| file | what | outlives the solver |
|---|---|---|
| `webgpu-canvas.js` | `openWebGPUCanvas(canvas)`: the device and the configured canvas context, or null where the browser gives no adapter | yes |
| `cube-fields-webgpu.js` | the 64³ fields: 3D `rgba16float` textures in pairs, their layout, `fetch3D`/`sample3D` in WGSL, readback | yes |
| `cube-raymarch-webgpu.js` | the raymarcher (a port of fluid3d.js's) that draws the fields `phase` and `air`, and the Rule 18 probe | yes |
| `fluid3d-step-webgpu.js` | the step: a 64³ Navier-Stokes solver, the WGSL port of fluid3d.js's passes, in the same order with the same constants and walls | replaceable |
| `fluid3d-webgpu.js` | `createFluid3DWebGPU(device, { context, format, createStep })`: the three joined, with fluid3d.js's methods and meaning | yes |
| `draw-webgpu.js` | the drawer for the molecule view (above) | yes |

The step contract is in `fluid3d-webgpu.js`'s header: `advance(dt, params)` is the one call that
advances the fields, and it leaves the drawn fields `phase` (water, ice, damage, temperature) and `air`
(vapour, cumulus, cirrus) current; `time`, `reset`, and the page's buttons complete it.
`cube-fields-webgpu.js` says what each channel holds and where the voxels sit in the world;
`cube-raymarch-webgpu.js` lists the uniforms the raymarcher reads. `checks/cube_step_example.js` is the
smallest step that meets the contract.

No page runs these files now. The page `docs/water-cube/` draws its own engine's fields on WebGL2 with
`cube-draw.js`, which is `fluid3d.js`'s raymarcher with its clock and its own patterns taken out and the
cube's held faces drawn as plates, and it reads no `?gpu` flag. In the page's zoom it draws a window of the
cube, the cells of the kernel's clock and the thin lines of the engines' cells. The same file draws that page's
molecules as balls and lines. The check below drives both backends as before.

The check, `node checks/fluid3d_parity.mjs [--plant] [--stats]`, drives both backends with the same
calls in headless Chrome (`fluid3d_parity.html`, which reads `fluid3d.js` from its own bytes and adds
one readback in memory):

- BAR 1: after `reset()` every stored number of the four fields is equal on both backends.
- BAR 2: after one step, in ten scenarios that take every branch of the passes, every stored number is
  within 2 f16 ulps at its field's scale and at most 1 in 10,000 differ. On the Apple M4 (Chrome 159),
  five scenarios are equal bit for bit, the others differ in 3 to 110 of 3,145,728 numbers, by at most
  1.5 ulps.
- BAR 3: the example step goes in through `createStep`, and the probe sees its ice and its cloud.
- `--plant` runs 23 Jacobi sweeps in place of 24, made in the step module alone and handed over through
  `createStep`, and the example step without its swap; BAR 2 fails in all ten scenarios (31.5 to 61
  ulps) and BAR 3 fails.
- `--stats` runs 1,000 steps of two scenarios and prints each field's difference between the
  backends beside a control, WebGL against itself with one water fraction moved by one f16 ulp at the
  start. The solver amplifies a one-ulp difference; the backends' difference at 50, 200 and 1,000
  steps is the size the control's is.

## Marks from the kernel

The kernel (`engine/kernel/kernel.wasm`, hand-written WebAssembly text in
`engine/kernel/src/*.wat`, no imports, a fixed memory) writes its own picture every frame as a
list of 52-byte records in its memory. The record is the kernel's, and it is exactly
holon-draw's instance record (`engine/kernel/SPEC.md` section 7; `Instance::pack_as`): `pos`,
`size`, `aux`, `angle` as f32, `rgba`, `tag`, then `kind`, `detail`, `flags`
(`pin | coarse << 1`), `variant`. So the records are drawn as they stand, with no repacking.

`kernel.js` (not engine code; the Rust twin is `engine/crates/holon-draw/src/kernel.rs`):

```js
import { loadKernel } from './kernel.js';
const k = await loadKernel('kernel.wasm');        // a URL, a Response, or bytes
k.exports.init(0.9); k.exports.frame(1);
drawer.draw(k.tile({ params }), vp, opts);         // one batch per run of one kind
```

`marks()` gives `{ bytes, count }`, `bytes` a view over exactly `count * 52` bytes of the
kernel's memory; `decode(i)` gives one record with the fields of `Instance` and `coarse`;
`refusal()` names the first record the Rust `decode` refuses; `tile(opts)` gives the batches,
whose `bytes` are views over the memory, valid until the next frame. The layout, the second
argument, is one of two forms:

- `{ marksPtr, countPtr }`: constants, the first record's offset and the offset of the i32
  count. The default is the S0 kernel's, `0x12000` and `56`.
- `{ marksPtrExport, countExport }`: the names of exports that return them, for a tier that
  says where its marks are itself.

The check, `node checks/kernel_marks.mjs [--plant]`, runs the scripts `straight` and `zoom` of
SPEC section 10 on both coins (1,004 frames, 77,940 records) and holds on every frame: the
kernel's `digest()` is the pinned one (the four end digests are written in the check; every
frame's when `engine/kernel/pins.json` is present), FNV-1a over the bytes `marks()` returns,
continued over the ledger, is `digest()`, and every record has a kind from 1 to 12 and finite
numbers. `--plant` flips the kind byte of one record and the check fails. The page
`checks/kernel.html` draws the walk live from the kernel's own marks; on the site the deploy
puts `engine/kernel/kernel.wasm` next to it (`.github/workflows/pages.yml`).

## Three kernels side by side

`checks/kernel3d.html` runs three separate instances of `engine/kernel/kernel.wasm`, each its
own memory, each the kernel's 3D walk on the cycled beat (tier S1P: `w3_init`, `w3_cycle(1)`,
`w3_frame(1)` to the cap of 13 frames; `engine/kernel/SPEC_S1.md`, `SPEC_S1P.md`). A kernel
writes one Box per lit site, in half-cells, then the holon's Sphere, at `MARKS3 = 0x1900000`
with the count the i32 at offset 160; `kernel.js` reads them with the layout
`{ marksPtr: 0x1900000, countPtr: 160 }`.

Why three: a frame moves a thing one cell in each of three directions, so along the line
through all three it lands on every third cell, and each class of cells carries an exact copy
of the walk (`lean/CIRISHolon/ForcedThree.lean`, `conformance/unify/FORCED_THREE.md`). Copy `r`
is drawn as a tile of its own, offset `r / 3` of a cell along `(1, 1, 1)` and tinted with its
class colour through the tile's settings; its bytes are the kernel's, untouched. Each list is
resident on the GPU, uploaded once per kernel frame, and drawn as ranges in painter's order
(the kernel writes z slowest, so each list is cut into its layers of one z and the three
copies' layers are interleaved).

The budget is `w3_set_budget(19685, 262144)` on every device: one more than the 19,684 marks of
frame 13, so no mark is ever cut and each list's digest is the pinned one. A smaller budget
cuts the last sites in index order, which removes the top of the shape: the picture would be
wrong, not lighter. At the cap the page holds 59,052 boxes in three resident buffers and draws
them in 81 ranges with no upload between kernel frames.

The check, `node checks/kernel3d_copies.mjs [--plant]`: at every frame the three cells digests,
marks digests and mark counts are equal; frames 1 to 12 equal `engine/kernel/pins3p.json`
(straight3p; the file's SHA-256 is checked against `pins3p.sha256`); FNV-1a over the bytes
`marks()` returns equals `w3_marks_digest`; every record is a valid mark, Boxes then the holon
Sphere. `--plant` puts one copy a frame ahead and the check fails.

The page pulls the copies apart and puts them together by moving only each tile's origin:
apart, copy `r` sits a further `(r - 1) * 26` half-cells along `(1, 1, 1)`; together, `2r / 3`.
Together, the kernel's middle layer is drawn at full fade and the rest faint, through the
tiles' settings, so the interleaved layer shows its three colours. A second view looks along
`(1, 1, 1)`.

Here the drawing engine consolidates the three lists into one picture. A consolidator kernel,
one module that writes the one fine lattice and carries the read between the copies, is the
next tier, and it is not built.
