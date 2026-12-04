# SPEC_D1, ruling 1 (2026-12-04, at the first gate run)

`SPEC_D1.md` section 1 says rejected calls are counted in the header's `refusals` word; gate DD8
says a refused `d1_draw_build` changes no byte of memory. The two disagree for
`d1_draw_build(NaN)`.

Ruling: DD8 governs. A refused build changes nothing, the header included. `refusals` counts
refused `d1_braid_pt` calls only. The Rust `Grid` has no such counter, so nothing the page draws
depends on it. The kernel was written this way; the referee's wrapper counted the refused build
and is changed to match. No bar, gate or plant changes.
