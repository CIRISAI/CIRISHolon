# pk: the page's controls on the kernel

The runs behind `engine/kernel/briefs/PAGE.md` and the build's runs outside the gate; their readings are in
`engine/kernel/PAGE_RESULTS.md`. `../cube_k.mjs` is the cube on the kernel: the water cube page's controls turned
into the calls of `engine/kernel/kernel_s5f.wasm`. The first five programs drive it in Node on the committed module
and sheet, and take `name=value` arguments. The last three run the page's own engine and the page itself. One
rented machine, 2026-12-24.

| program | what it runs | its logs in `out/` |
|---|---|---|
| `t_pins.mjs` | the pinned scripts through the page's controls: the start at 9 and 15 a side, `freeze9`, `boil9` and `rest9` against `engine/kernel/pins5f.json`; then the page's scenes at 9 a side as the page set them before this build | `pins.txt` (`node t_pins.mjs pins`) |
| `t_scenes.mjs` | each scene from a fresh pool by its steps, read at fixed times after its last step; `tripleBare`, `ice7once` and `sconce` are the scenes set at once, without their first steps | `scenes9.txt` (`n=9`), `scenes15.txt` (`n=15`), `scenes27.txt` (`n=27 scenes=freeze`, then `n=27 scenes=boil`) |
| `t_scene.mjs` | one scene in stages given as JSON | `g27_ice6.txt`, `g27_ice7.txt` (set at once), `g27_ice7s.txt` (pressure first), `g27_sc.txt` (pressure first), `g27_sconce.txt` (set at once, to 3 s), `g27_tri.txt` (ice first), each at `n=27` |
| `t_walk.mjs` | a walk through the scene buttons, each scene by its steps from the water the scene before left | `walk9.txt`, `walk15.txt`, `walk18.txt`, `walk21.txt`, `walk27.txt` (`hold=90`, the first order); `walk9b.txt`, `walk15b.txt`, `walk18b.txt` (`hold=120 order=boil,triple,water,sc,triple,ice7,triple,freeze,triple`) |
| `t_cost.mjs` | each scene timed alone for 150 s after its steps: the process's own seconds over the water's | `cost15.txt`, `cost18.txt`, each run with nothing else running |
| `t_msg_cost.mjs` | the page's engine (`docs/water-cube/walk-engine.js`) through its messages, with pictures going out: each scene from a fresh pool by its steps, then one ask for the whole span; the host's seconds a second of the water, over the span and in its worst 10 s. `node t_msg_cost.mjs <cells a side> [seconds] [scenes]` | `msg_cost15.txt`, `msg_cost18.txt` (150 s, each run alone); `msg_cost27.txt` (60 s, beside another run, by the program before the timed span's end was corrected) |
| `t_browser.cjs` | the page in headless Chromium, as a person uses it: the scenes by their buttons, a hand on a slider, the fresh pool at 27 a side. `node t_browser.cjs <docs root> <folder for pictures>` | `browser.txt` |
| `t_browser_zoom.sh`, `t_browser_zoom.cjs` | the page in headless Chromium: each scene by its button, then the zoom into its ice, water, steam or air, down to the molecules. `bash t_browser_zoom.sh <docs root> <folder for pictures>` | `browser_zoom.txt` |

`out/plants_0.txt`, `plants_1.txt` and `plants_2.txt` are the three side-by-side runs of `../t_smoke_plants.mjs`
on the final files: 79 planted faults, each caught on its own line.

A line's counts: `off` the reads that left the sheet, `iso` the reads at the medium's pressure that failed, `bad`
the amounts the kernel refused, `guards` the guard's acts, `neg` the composites whose mass reads under 0. In a
walk's lines the counts are of the span since the line before. `walk27.txt` ends at the line where the kernel
broke: the run was stopped there. The 27-side logs but `cost` were each written beside two other runs, so their
`host/water` is no quiet timing.
