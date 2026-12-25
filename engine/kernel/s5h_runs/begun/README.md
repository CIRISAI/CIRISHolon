# The referee of brief 6, begun

Work in progress, banked at a stop on the research lead's word of 2026-12-25. `referee_begun.patch` is the referee's
code for `engine/kernel/briefs/DRAW.md` as far as it was written. It compiles and it has never run: no script of it
has been executed and no test reads it. It is kept as a patch so that the crate holds only code its tests have run.

The patch changes `engine/crates/holon-kernel-ref` alone:

| file | what the patch does |
|---|---|
| `src/water5/draw.rs` (new) | the generator, the totals, the poses, the energy, the extension, the draw, the table, and the `d_*` calls and readings |
| `src/water5h.rs` (new) | the scripts of the brief's B12 and the pins' text |
| `src/water5.rs` | `pub mod draw;`, the field `hand: draw::Hand` of `Mirror` and its initialiser |
| `src/lib.rs` | `pub mod water5h;` |
| `src/water5/walk.rs` | 25 items made `pub(super)` so that the new module reads them; no logic changed |

To take it up, from the repository's root: `git apply engine/kernel/s5h_runs/begun/referee_begun.patch`, then
`cargo build --release -p holon-kernel-ref` from `engine/`. The patch was made against the commit that merged brief
7's referee, and the crate builds there with it applied. After the `walk.rs` change the fold's own test
(`kernel5w_ref`) has not been run.

**Not written.** `examples/pin5h.rs`, `tests/kernel5h_ref.rs`, `pins5h.json`, `pins5h.sha256` and
`PINS5H_SHAPE.md`; the first run, which settles two open lines of the scripts (`refuse`'s code 5 and `probe`'s count
of collisions); and the brief's tasks 2 to 8: the kernel by hand, the gate, the planted faults, the match, the cost
and the results.

**Where the code and the brief differ.** The code does each of these and `DRAW.md` does not say it. Before the build
goes on, each is written into the brief or the code is changed to the brief.

1. A frame in a script is `m_frame(1)` and then `m_drain()`.
2. `heat` calls `d_draw` after each `d_heat`.
3. `refuse`'s code 7 uses 37 stacks four over their columns, not 81.
4. The pins also carry `draws` and `searches` for each call, and the cube's totals before each placement.
5. `hnd5` is not cleared by `m_boot`, so a `d_*` call is refused with code 1 unless both `walk5` and `hnd5` are 1.
