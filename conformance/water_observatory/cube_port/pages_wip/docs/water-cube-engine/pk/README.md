# pk: the page's controls on the kernel

The runs behind `engine/kernel/briefs/PAGE.md`. `../cube_k.mjs` is the cube on the kernel: the water cube page's
controls turned into the calls of `engine/kernel/kernel_s5f.wasm`. Each program here drives it in Node on the
committed module and sheet. One rented machine, 2026-12-24. Every program takes `name=value` arguments.

| program | what it runs | its logs in `out/` |
|---|---|---|
| `t_pins.mjs` | the pinned scripts through the page's controls: the start at 9 and 15 a side, `freeze9`, `boil9` and `rest9` against `engine/kernel/pins5f.json`; then the page's scenes at 9 a side as the page set them before this build | `pins.txt` (`node t_pins.mjs pins`) |
| `t_scenes.mjs` | each scene from a fresh pool by its steps, read at fixed times after its last step; `tripleBare`, `ice7once` and `sconce` are the scenes set at once, without their first steps | `scenes9.txt` (`n=9`), `scenes15.txt` (`n=15`), `scenes27.txt` (`n=27 scenes=freeze`, then `n=27 scenes=boil`) |
| `t_scene.mjs` | one scene in stages given as JSON | `g27_ice6.txt`, `g27_ice7.txt` (set at once), `g27_ice7s.txt` (pressure first), `g27_sc.txt` (pressure first), `g27_sconce.txt` (set at once, to 3 s), `g27_tri.txt` (ice first), each at `n=27` |
| `t_walk.mjs` | a walk through the scene buttons, each scene by its steps from the water the scene before left | `walk9.txt`, `walk15.txt`, `walk18.txt`, `walk21.txt`, `walk27.txt` (`hold=90`, the first order); `walk9b.txt`, `walk15b.txt`, `walk18b.txt` (`hold=120 order=boil,triple,water,sc,triple,ice7,triple,freeze,triple`) |
| `t_cost.mjs` | each scene timed alone for 150 s after its steps: the process's own seconds over the water's | `cost15.txt`, `cost18.txt`, each run with nothing else running |

A line's counts: `off` the reads that left the sheet, `iso` the reads at the medium's pressure that failed, `bad`
the amounts the kernel refused, `guards` the guard's acts, `neg` the composites whose mass reads under 0. In a
walk's lines the counts are of the span since the line before. `walk27.txt` ends at the line where the kernel
broke: the run was stopped there. The 27-side logs but `cost` were each written beside two other runs, so their
`host/water` is no quiet timing.
