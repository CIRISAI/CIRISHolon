## What is built (worktree /tmp/claude-0/s/584917408965/scratchpad/wt/b_kept, nothing committed)

- Brief 34, `engine/kernel/briefs/SPREAD.md`, in BUILD_MODE.md's seven parts, bars written before the kernel's build;
  part 8 lists nine changes the build made in the text, each with its reason. No bar moved.
- Referee first: `engine/crates/holon-kernel-ref/src/water5/spread5g.rs`, test `tests/kernel5g_ref.rs` (6 of 6),
  example `examples/pin5g.rs` (writes `pins5g.json`). `water5.rs` gains 17 lines (the module, the `spread` field,
  `forces()` through `g_pass`, the step's bath through `g_bath`); `count5.rs` 1 line (`pub(super) fn no_water`).
- Kernel: `engine/kernel/src_s5g/` (`00_memory.wat`, the fork `99_water5.wat` with two edits, the new
  `9z_spread5.wat`, 1,132 lines of hand-written WebAssembly text), `build_s5g.sh`, `kernel_s5g.wasm`
  (1,817,465 bytes, 0 imports, 5,300 pages, 275 exports, 17 new ones `g_`, sha256
  78735eee2dfeab9b0470dc678b2075f49dcfc0310280e5f861808264c4128496). S5s and every older source, module and pins
  file keep their bytes.
- Hosts: `gate5g.mjs` (T0 to T6), `plants5g.mjs` (nine faults), `scripts5g.mjs`, `wells5g.mjs` (T3), `walk5g.mjs`
  (the long walks and their reading), `step_time5g.mjs` (T6), `map5g.json` with `map5g.mjs` (the published water
  TIP4PQ/2005 laid as law 6's maps for the kernel's own walk: the control), `pins5g.json` (288 records of 6
  scripts), `pins5g.sha256` (6 lines, checked), `PINS5G_SHAPE.md`, `S5G_RESULTS.md`, `s5g_runs/walks/`.

## What the kernel gains, by the task's letters

(a) The generator: a draw keyed by (seed, step, molecule, motion), splitmix's finalizer on the step's word and on
    the molecule's and motion's word; coins (+1, -1) or three values (-sqrt 3, 0, +sqrt 3 by weights 1/6, 2/3, 1/6)
    by `g_start(kind, seed)`. A walk repeats by bits. `g_draw`, `g_fill` read it.
(b) Each molecule's sites laid at its place plus and minus width times draw along the box's axes and turned by plus
    and minus width times draw about its own three axes (`$g_lay`, `$g_shifts`).
(c) Two passes of the law a step; the mean push and the mean turning moment go back on the molecule's own place
    (`$g_pass` mode 1).
(d) Four baths (travel, three turnings), each a factor on its own half-step heat, each steered over a hold so that
    its kind's mean heat is the bath's (`g_baths(on, hold)`). THIS FORM IS THE CAUSE OF T4'S MISS (below).
(e) The sides' push with the middle's places, the spread not stretched (`g_side`).
(f) At every k-th step a third look at the middle: V_s - V on the walk (`g_every`), and the same on the classical
    walk (mode 2), which gives the free energy by the mean of two ends.
(g) Widths: first form, one width a kind given by the host (`g_widths`); second form, each molecule's own four
    widths from its own springs read from the two sides' pushes, kept as a running mean, the free width
    hbar^2/(12 M k T) where it has no spring (`g_own`). The first form's renewal from the count's width on the walk
    is NOT built: it waits for S5c, which mends the count's step.
