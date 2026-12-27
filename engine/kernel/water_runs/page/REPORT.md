# Line page (machine 8): report

The site's water cube on the kernel's own water, issue #553. This file is kept current. Each number names how it was
got. The machine is a cloud machine of four processors; no cost here is a quiet-machine cost unless it says so.

## 1. The live cube on law 7's counted sheet (task 1): built, green

**The kernel's own water here is law 7 in counts**, the counted sheet, as the note asks first. The classical sheet
was not needed.

**The sheet.** `engine/kernel/s5s_runs/press/counted/` holds `readings_counted.json` and `sheet5v.json`, and no
`sheet5v.bin`. The referee's builder makes it: `cargo run --release -p holon-kernel-ref --example sheet5v --
kernel/s5s_runs/press/counted/readings_counted.json --out DIR`. The `sheet5v.json` it writes is the committed one byte
for byte (`cmp`). `sheet5v.bin` has 2,684,244 bytes, sha256 865d6fa0...ac03, 39,529 nodes, from 200 to 750 K and to
100 MPa.

**What was changed in `engine/kernel/live5h/`, and why.**
- `waters.mjs` takes the builder's own folder (`sheet5v.json`, `sheet5v.bin`). Before, it took a page folder with a
  hand-edited `walk-engine.js`, and no program in the tree makes that folder. The six numbers are `flow` of
  `sheet5v.json`; the critical point, the triple point, where ice melts and the liquid boils at 1 atm, and the
  liquid's density at 300 K come from its `numbers`, with their errors. The older folder is still taken.
- `live-scenes.js` makes the own water's scenes from `waters.json`. Before, its steps and words were typed for law
  5's water (ice at 197 K, a sheet to 987 atm).
- `live.html` writes its words on the own water from `waters.json`: the law, the density, the boiling and the
  melting with their errors, the sheet's ends.
- `live-side.js` names the module on main: `kernel_s5h.wasm`, 302,945 bytes, sha256 01630de9...0f7f. It named an
  older one of 302,100 bytes.
- `check.mjs` lays the own water's cold top under its own melting. `browser.cjs` expects ice of the own water where
  its ice melts 20 K or more over the freeze scene's 213 K.

**Law 7's counted water, as `waters.json` holds it** (every number from `sheet5v.json` or from the sheet's nodes):

| what | value | error |
|---|---|---|
| ice melts at 1 atm | 252.54 K | 4.18 K |
| the liquid boils at 1 atm | 365.82 K | 0.61 K |
| the triple point | 252.55 K, 237.5 Pa | |
| the critical point | 680.2 K, 30.09 MPa | 13.4 K, 3.06 MPa |
| the liquid at 300 K and 1 atm | 991.6 kg/m³ | 1.3 kg/m³ |
| the sheet's span | 200 to 750 K, to 100 MPa | |
| the sliders | 205 to 640 K; the air to 70 MPa (691 atm) | |

**The engine's check**, `node check.mjs --sheets DIR`, 37.5 s of processor: all green (`live7c/check.txt`).

| test | bar | reading | |
|---|---|---|---|
| four scenes, real water, against the site's engine, 15 a side, 30 s | 0.3 K and 4 kg/m³ rms; ledgers 0 | at most 0.127 K and 1.66 kg/m³; 0 | pass |
| the same with the box kept whole | pictures, cells and digest equal by bits | equal in all four | pass |
| four scenes on the own water | no read off the sheet, none refused, ledgers 0 | 0, 0, 0 | pass |
| the cost, 15 and 27 a side, both waters | ledgers 0, none refused | 0, 0; table in `live5h/README.md` | pass |
| paces 1, 5, 20, as fast as it goes; the change of water | each pace taken, the other water laid | 0.97, 4.94, 20.0, 1,710 s a second | pass |

With all six walls held at 330 K the own water's cube runs at 12 to 13 times real time at 27 a side and 99 to 120
times at 15 a side, one process, one reading.

**The page's check in Chromium**, `node browser.cjs live.html DIR`: all green (`live7c/browser.txt`), at a phone's
size (390 x 844, scale 2), a desktop's (1280 x 900) and in a frame that refuses workers.

| test | bar | reading | |
|---|---|---|---|
| both waters step in workers; the page opens on the own water | both past 6 s | 6.0 and 6.1 s | pass |
| nothing runs over its panel | none | none | pass |
| the switch turns to real water with no reload | the badge reads REAL | it does | pass |
| freeze, to 100 s at 20 times | real water over 30% ice; the own over 10% | 93% and 56% | pass |
| the own water's top at the slider's cold end, 205 K | more ice, 0 reads off the sheet | 62%, 0 | pass |
| boil | steam over 0.1% and 0.05% of the mass | 1.07% and 1.36% | pass |
| ledgers; reads off the sheets | 0; at most 1,000 | 0; 0 | pass |
| errors and warnings | none | none | pass |
| the frame with no workers | both step on the page's thread | 14.2 and 12.8 s | pass |

The bar on the own water's ice, 10%, was written before the run: a third of real water's 30%, for by Stefan's rule
its ice grows 0.7 times as thick (conductivity 1.57 against 2.2 W/m/K, 39 against 60 K under melting, heat of melting
5.58 against 6.01 kJ/mol).

The page's table reads 995 kg/m³ for the own water at 300 K: the pool's mean under its own weight. The sheet's 991.6
kg/m³ is at 1 atm.

**Pictures**, `live7c/`: `phone_own.png`, `phone_real.png`, `desk_own.png`, `desk_real.png`, `desk_own_boil.png`.
The built file, 3.54 MB, stays out of the tree, as the live cube's README says.

## Not done
Tasks 2 to 5 of the note. The planted faults of the new parts come with the site page's smoke test (task 3).
