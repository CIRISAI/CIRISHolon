# The live cube's engine on the kernel's beats

The page is one HTML file that opens with no server. It runs two cubes of water side by side under the same buttons,
real water and the kernel's own, and draws the one the switch names.

- **Build the page:** `node build_live.mjs OUT.html --page live.html`. The file is 3.54 MB on law 7's counted sheet.
  The page is `live.html`. Every other part is read from `docs/water-cube`: `beat-engine.js`, `beat-side.js` (the
  page's side of one engine), `own-scenes.js`, `waters.js`, the sheets, the kernel, the picture, the zoom and the
  molecules. The same `live.html` runs unpacked from a server that serves `docs/water-cube`.
- **Check the page:** `node browser.cjs OUT.html DIR` or `node browser.cjs URL DIR`, in Chromium at a phone's and a
  desktop's size and, for a file, in a frame that refuses workers. It writes pictures into `DIR`.
- **The kernel's own water, in the page.** Its sliders' ends, its scenes' steps and every word on it are made from
  `docs/water-cube/waters.js`, which `waters.mjs` writes from the sheet's own folder. On law 7's counted sheet its
  slider runs from 205 to 640 K and its air stops at 691 atm. A held face moves by 10 K in each second of the cube:
  `waters.mjs` says why.
- **A new sheet** is one command: `bash ../water_runs/page/lay.sh READINGS.json` (`water_runs/page/REPORT.md`).

## The engine

`docs/water-cube/beat-engine.js` is a fork of the site's `docs/water-cube/walk-engine.js`. It takes the same messages
and gives the same two pictures, on `kernel_s5h.wasm` (`briefs/CELLS.md`), for real water or the kernel's own. It is
edited by hand. `docs/water-cube/waters.js` holds both waters: names, six numbers, guards, slider ends, critical
points and the sheets' SHA-256.

- **Build:** `node waters.mjs --own DIR`. `DIR` is the folder `sheet5v` wrote (`sheet5v.json`, `sheet5v.bin`). It
  writes `docs/water-cube/waters.js` and `docs/water-cube/sheet5v.bin`, and keeps `own/sheet5v.json`.
- **Check:** `node check.mjs`, 40 s of processor. `node ../../../docs/water-cube/smoke-waters.mjs --page live.html`
  is the page's smoke test, and `node plants.mjs` lays its 19 planted faults.
- **New messages:** `init` carries `water`, and takes `pace` and `whole`. `{ t: 'pace', x }` takes 1, 5, 20, `'max'`,
  or `null` for the page's own asks by `add`. `{ t: 'draw', every, slice }` sets the least milliseconds between
  pictures.
  `{ t: 'water', sheet, water, n, T }` lays the other water.
- **New numbers with a picture:** `water`, `limits` (`tlo`, `thi` in K, `ptop` in atm), `pace`, `rate` (seconds of the
  water a second got), `reach` (the same for the beats alone, by the clock), `ticksBeat`, `beatMs`, `fold`, `syncMs`.
- **A folded box is spread, not opened.** At 27 a side the spread takes 0.23 ms a picture. Opening and folding again
  takes 3.0 ms. At 30 pictures a second that is 7 ms against 91 ms of each second. A picture itself takes 13 ms.
- **One rule beside the kernel's pick.** Where a tilted surface passes from layer to layer, a beat is held at one
  tick. The module on main (302,945 bytes, sha256 01630de9...) ends a beat there by itself; the engine's rule stands
  beside it, and the table below is read with both.

| 15 a side, 30 s, against the site's engine | K, root mean square | kg/m³ |
|---|---|---|
| still; cold top; hot floor; tilt | 0; 0.017; 0.127; 0.002 | 0; 0.34; 0.09; 1.66 |

| the host's seconds a second of the water, faces at 330 K | real water: start, then | the kernel's own (law 7, counted) |
|---|---|---|
| 15 a side, all walls (10 s, then to 60 s); the floor | 0.013, 0.0083; 0.00005 | 0.010, 0.0083; 0.00004 |
| 27 a side, all walls (10 s, then to 20 s); the floor | 0.11, 0.078; 0.00012 | 0.082, 0.078; 0.00011 |

One process on a cloud machine of four processors, 27 December 2026 (`water_runs/page/live7c/check.txt`).
