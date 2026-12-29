# The live cube's engine on the kernel's beats

The page is one HTML file that opens with no server. It runs two cubes of water side by side under the same buttons,
real water and the kernel's own, and draws the one the switch names.

- **Build the page:** `node build_live.mjs OUT.html`. The file is 6.4 MB on the final law's sheet.
  The page is `docs/water-cube/index.html`. Every other part is read from the same folder: `beat-engine.js`,
  `beat-side.js` (the page's side of one engine), `smooth.js` with its module (the smooth picture), `own-scenes.js`,
  `waters.js`, the sheets, the kernel, the picture, the zoom and the molecules. The same page runs unpacked from a
  server that serves `docs/water-cube`.
- **Check the page:** `node browser.cjs OUT.html DIR` or `node browser.cjs URL DIR`, in Chromium at a phone's and a
  desktop's size, in the scene Supercritical at both, on a phone whose frames grow slow after three hard drags, over a
  slope of froth with the clock stopped, and, for a file, in a frame that refuses workers. It writes pictures into
  `DIR`, as JPEG, or as PNG with `PICTURES=png`.
- **The kernel's own water, in the page.** Its sliders' ends, its scenes' steps and every word on it are made from
  `docs/water-cube/waters.js`, which `waters.mjs` writes from the sheet's own folder. On the final law's sheet its
  slider runs from 205 to 680 K and its air stops at 60,000 atm. Its one fluid begins at 649 K and 200 atm. A held
  face moves by 10 K in each second of the cube: `waters.mjs` says why.
- **Where the faces stop** is one rule for both waters, in `waters.mjs`: at 205 K, or 9 K over the table's cold end
  where that is warmer. So the own water's faces go down to 205 K and real water's to 209. The guard, which warms a
  cell that falls under it, stands 3 K over that end.
- **Where the air stops** is one rule for both waters, in `waters.mjs`: the greatest whole ten thousand atm, 60,000 at
  most, that lies 1 GPa under the table's end and, for the kernel's own water, 2% under the greatest pressure that its
  walks read. The end is the least one of the table's rows over the slider's heats. The own water's table ends at 7.5
  GPa and its walks read up to 6.2, so its air goes to 60,000 atm. Real water's table ends at 6.5 GPa up to 600 K, so
  its air stops at 50,000 atm. The 1 GPa is room for motion: water that closes on a wall is pressed far harder than the
  air presses it, and a cell pressed past the table's end stops pushing back. `falls.mjs` measures the room.
- **A new sheet** is one command: `bash ../water_runs/page/lay.sh READINGS.json PRESSED.json`
  (`water_runs/page/REPORT.md`). The first file holds the readings of the first walks, the second those of the walks
  under more pressure. The page's own stand in `own/`. The first names how far the function fitted to it is asked,
  `region.pmax`: 1000 MPa here. A pass's own (`../readings5e.mjs`) say 100, and the two join at 213. Where the new
  sheet ends elsewhere the air's end follows by the rule, and so do the scenes, the words and the ranges of the zoom's
  molecules.

## The engine

`docs/water-cube/beat-engine.js` is a fork of the site's `docs/water-cube/walk-engine.js`. It takes the same messages,
on `kernel_s6c.wasm` (`briefs/CELLS.md`, `briefs/TOW.md`, `briefs/OPEN.md`), for real water or the kernel's own. It
sends the cells themselves and makes no picture: `holon-draw-fluid` does that on the page's side
(`engine/crates/holon-draw-fluid/README.md`). It is edited by hand. `docs/water-cube/beat-side.js` names the module
with its size and digest. `docs/water-cube/waters.js` holds both waters: names, six numbers, guards, slider ends,
critical points and the sheets' SHA-256.

- **Build:** `node waters.mjs --own DIR`. `DIR` is the folder `sheet6b` wrote (`sheet6b.json`, `sheet6b.bin`), with
  the readings it was built from (`readings.json`, `pressed.json`). It writes `docs/water-cube/waters.js` and
  `docs/water-cube/sheet6b.bin`, and keeps the other three in `own/`. The sheet before it stands there too
  (`own/sheet5v.bin`, `own/sheet5v.json`): the gate of the new one reads the two side by side.
- **Check:** `node check.mjs`, 41 s of processor. `node ../../../docs/water-cube/smoke-waters.mjs`
  is the page's smoke test, and `node plants.mjs` lays its 120 planted faults (`--share 0/4` to `3/4` side by side).
- **Four measures:** `node falls.mjs` throws both waters against the walls under their most air, and tells how much of
  the room over it the water takes; `--cold K` throws one of them as it would go with the faces' cold end at K.
  `node scenes.mjs own 27` plays the scenes past their ends, for either water and at any size.
  `node even.cjs URL NAME` tells in Chromium how evenly the page plays a slosh. `node slivers.mjs` tells what one very
  short beat does to the water, by its length.
- **New messages:** `init` carries `water`, and takes `pace` and `whole`. `{ t: 'pace', x }` takes 1, 5, 20, `'max'`,
  or `null` for the page's own asks by `add`. `{ t: 'draw', every, slice }` sets the least milliseconds between
  states. `{ t: 'play', goal, step }` is the page's clock: run to `goal` seconds of the water, and send a state at
  every `step` of them. `{ t: 'buf', cells }` gives a state's array back.
- **A state** is `{ t: 'frame', cells, time, work, s }`: eight numbers a cell (the shares of liquid and ice, the
  temperature, how white its fog is, how white the water thrown into its air is, the metres of air in its column's
  froth, how white the bubbles in its water are, and how its parts lie), the water's time, the seconds of work it
  took, and the page's numbers. Packing it takes 0.12 ms at 15 a side and 0.76 ms at 27. The two pictures that the
  engine drew itself before took 9 to 22 ms.
  `{ t: 'water', sheet, water, n, T }` lays the other water.
- **Froth** (`class Froth`) is the engine's own rule beside the kernel. After each run of beats it reads the speeds
  and the masses and keeps, for each column, the metres of air under its surface, and for each cell how much of it
  its thrown water has reached. It writes nothing back: the kernel's digest is the same with it and without.
- **New numbers with a picture:** `water`, `limits` (`tlo`, `thi` in K, `ptop` in atm), `pace`, `rate` (seconds of the
  water a second got), `reach` (the same for the beats alone, by the clock), `ticksBeat`, `beatMs`, `fold`, `syncMs`.
- **A folded box is spread, not opened.** At 27 a side the spread takes 0.23 ms a picture. Opening and folding again
  takes 3.0 ms. At 30 pictures a second that is 7 ms against 91 ms of each second.
- **No sliver of a beat.** A time nearer than 1/64 of a tick to the cube's own counts as reached (`SLIVER`), and no
  beat is made for it. The kernel divides what the pressure missed by the length of the beat before
  (`../briefs/CELLS.md`, B5), so a beat after a sliver throws the pressures off. Another host needs the same rule.
- **One rule beside the kernel's pick.** Where a tilted surface passes from layer to layer, a beat is held at one
  tick. The module ends a beat there by itself; the engine's rule stands beside it, and the table below is read with
  both.

| 15 a side, 30 s, against the site's engine | K, root mean square | kg/m³ |
|---|---|---|
| still; cold top; hot floor; tilt | 0; 0.017; 0.127; 0.002 | 0; 0.34; 0.09; 1.64 |

| the host's seconds a second of the water, faces at 330 K | real water: start, then | the kernel's own (the final law) |
|---|---|---|
| 15 a side, all walls (10 s, then to 60 s); the floor | 0.017, 0.010; 0.000064 | 0.016, 0.012; 0.000062 |
| 27 a side, all walls (10 s, then to 20 s); the floor | 0.15, 0.10; 0.00018 | 0.11, 0.11; 0.00017 |

One process on a cloud machine of four processors, 29 December 2026 (`water_runs/page/shots/check.txt`).
