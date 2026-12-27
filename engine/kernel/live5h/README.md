# The live cube's engine on the kernel's beats

The page is one HTML file that opens with no server. It runs two cubes of water side by side under the same buttons,
real water and the kernel's own, and draws the one the switch names.

- **Build the page:** `node build_live.mjs OUT.html --sheets DIR`. The file is 3.72 MB. Its sources are `live.html`,
  `live-side.js` (the page's side of one engine) and `live-scenes.js`. The picture, the zoom and the molecules are
  read from `docs/water-cube` as they stand.
- **Check the page:** `node browser.cjs OUT.html DIR`, in Chromium at a phone's and a desktop's size and in a frame
  that refuses workers, in about 90 s. It writes four pictures into `DIR`.
- **The kernel's own water, in the page.** Its slider goes down to 196 K, the end of its sheet, where a skin of ice
  forms. Its air stops at 690 atm. A held face moves by 10 K in each second of the cube: `waters.mjs` says why.

## The engine

`live-engine.js` is a fork of the site's `docs/water-cube/walk-engine.js`. It takes the same messages and gives the
same two pictures, on `kernel_s5h.wasm` (`briefs/CELLS.md`), for real water or the kernel's own. It is edited by hand.
`waters.json` holds both waters: names, six numbers, guards, slider ends, critical points and the sheets' SHA-256.

- **Build:** `node waters.mjs --own DIR --to OUT`. `DIR` is a page folder on the kernel's own water. It writes
  `waters.json`, and the sheets `sheet_real.bin` and `sheet_own.bin` into `OUT`, which stays out of the tree.
- **Check:** `node check.mjs --sheets OUT`, 50 s of processor.
- **New messages:** `init` carries `water`, and takes `pace` and `whole`. `{ t: 'pace', x }` takes 1, 5, 20, `'max'`,
  or `null` for the page's own asks by `add`. `{ t: 'draw', every, slice }` sets the least milliseconds between
  pictures.
  `{ t: 'water', sheet, water, n, T }` lays the other water.
- **New numbers with a picture:** `water`, `limits` (`tlo`, `thi` in K, `ptop` in atm), `pace`, `rate` (seconds of the
  water a second got), `reach` (the same for the beats alone, by the clock), `ticksBeat`, `beatMs`, `fold`, `syncMs`.
- **A folded box is spread, not opened.** At 27 a side the spread takes 0.23 ms a picture. Opening and folding again
  takes 3.0 ms. At 30 pictures a second that is 7 ms against 91 ms of each second. A picture itself takes 13 ms.
- **One rule beside the kernel's pick.** Where a tilted surface passes from layer to layer, a beat is held at one
  tick. Without it a 10 degree tilt ends 12.5 kg/m³ from the site's engine, and the kernel's own water reads off its
  sheet. With it a slosh costs what the site's engine costs.

| 15 a side, 30 s, against the site's engine | K, root mean square | kg/m³ |
|---|---|---|
| still; cold top; hot floor; tilt | 0; 0.017; 0.127; 0.002 | 0; 0.34; 0.09; 1.66 |

| the host's seconds a second of the water, faces at 330 K | real water: start, then | the kernel's own |
|---|---|---|
| 15 a side, all walls (10 s, then to 60 s); the floor | 0.016, 0.009; 0.00005 | 0.036, 0.011; 0.00006 |
| 27 a side, all walls (10 s, then to 20 s); the floor | 0.13, 0.088; 0.00015 | 0.56, 0.11; 0.00019 |
