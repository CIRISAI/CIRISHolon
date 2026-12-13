# docs/holon-draw: the engine the ported pages draw with

`draw.js` and `text.js` here are **byte copies** of holon-draw's browser backend and text
provider, taken from `engine/crates/holon-draw/web/` at commit **f206a4f** (2026-11-23):

| file | sha256 | source |
|---|---|---|
| draw.js | f2bc0c7ed460cfa21634ff10140ea1803ca9a617d65c961f82547ff86cde4bca | engine/crates/holon-draw/web/draw.js @ f206a4f |
| text.js | 9ec85f6db6f36613432d07a477eff59338ff52bca46ff2e84523381fc4dcda40 | engine/crates/holon-draw/web/text.js @ f206a4f (last changed 22b2a2e) |

They are vendored, not copied at deploy time (as docs/atoms-draw and docs/ladder are), so a
page that imports them draws with the engine it was checked against. To move them forward,
copy both files again, update this table, and rerun the checks.

`screen.js` is **not** engine code. It is the pages' own helper. It packs holon-draw screen
records (lines, discs, quads, text runs) in CSS pixels and hands them to `draw.js` in paint
order. Its header lists what it builds from those kinds that Canvas 2D had natively: dashes,
round caps, circle strokes, and radial gradients as stacked discs.

`checks/` holds one headless check per ported page (`check_<page>.py`, Python + Playwright,
real GPU Chrome). Each states its pass conditions in its header. It compares the page with
its Canvas-2D version at a named commit, renders both in the same seeded state, and saves a
before/after pair with a pixel-difference summary.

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
