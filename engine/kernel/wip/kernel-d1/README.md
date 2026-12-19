# kernel/d1: work in progress, not built

These four fragments are work in progress from early December 2026, kept here so that `build.sh`, which compiles every
file in `src/`, does not take them into the joined kernel. They are not built and no gate runs them on `kernel.wasm`.

- `b8_draw.wat` (the draw buffer, DRAW_ABI; first on `kernel/draw-abi`), `b9_acuity.wat` and `ba_table_acu.wat` (tier A1,
  acuity), `c8_scene_d1.wat` (tier D1, scene 1): each byte-identical to `origin/kernel/d1` at `b18d21ba`.
- They came onto the landing line with wave B's merge of `origin/kernel/d1` (`bc3b3dcf` on `land/all-b`).
- They read region globals (DRAWBUF, DRAWTAB, ACU*, D1*) that `kernel/d1`'s own `00_memory.wat` defined at 550 pages; the
  joined `src/00_memory.wat` defines none of them. Joining them is later work, with its own page map and re-certification.
- `pinsdraw.sha256` and `holon-kernel-ref`'s `pinacu` example name the paths here.
