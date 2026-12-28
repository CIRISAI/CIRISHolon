# Three root documents and the site's front page on the water cube page: the words that stand, and the words that hold with the page of two waters

None of these words is in the commit. The patch is `/tmp/claude-0/s/584917408965/scratchpad/tmp/ship15/work/root_docs.patch`.

## README.md

### the list of folders

**It stands so:**

- `docs/`: the browser pages. The workbench, the atom viewers and the ladder are built on the committed WASM and the `holon-draw` drawing layer; the water cube runs the kernel's flow module and, in its zoom, the kernel's clock module and then a JavaScript engine of molecules with every atom in them.

**New:**

- `docs/`: the browser pages. The workbench, the atom viewers and the ladder are built on the committed WASM and the `holon-draw` drawing layer; the water cube runs the kernel's flow on two waters, real water and the kernel's own. Its zoom runs the kernel's clock module and then molecules with every atom in them. The kernel walks those of its own water, thin steam left out, and a JavaScript engine of published models moves the rest.

### "Live pages"

**It stands so:**

- **The water cube** (`docs/water-cube/`): a box of water 1.58 km across and 2.10 km tall, half full, cut into 9³, 15³, 18³ or 27³ cells and drawn on WebGL2. Its water is moved by the kernel's flow module (`engine/kernel/kernel_s5f.wasm`, byte for byte; `BUILD_MODE.md` §10): each cell reads its phase, temperature and pressure from one table of real water's published values (`engine/kernel/sheet5.bin`: steam, water and six ices), and mass, momentum and heat move between cells as whole numbers, with five ledgers that read 0. Through the page's own controls the module gives the referee's pinned states by bits (`engine/kernel/PAGE_RESULTS.md`). Heat enters and leaves only through the cube's six faces, each held at a set temperature or closed. The picture draws what the engine holds and adds no effect of its own. The zoom runs from the whole cube to the molecules with no cut: the cube's engine drawn closer down to 58 m; then the kernel's clock module (`engine/kernel/kernel_s5t.wasm`), begun from the cube's cells by the page's own rule and placed one level finer 19 times, each level showing 9 times less time a second; then 360 to 512 molecules with every atom in them (`docs/water-cube/cube-atoms.js`: TIP4P/2005 water, and nitrogen, oxygen and argon for the air) started from the clock's finest cell: ordinary ice, ice VI, ice VII, liquid water, steam and the air over the water, each where a run of that engine kept the phase. The cube's clock stands still while the zoom is closer than 175 m, and the molecules run about a trillion times slower than real time. The flow is a model the project declares on published methods and measured water, not a result of the walk, and the zoom's hand-downs are the page's own rule: the page is an engineering artifact, not a certified tier. The 64³ GPU fluid the page ran on before is in `docs/holon-draw/`. Details are in `STANCE.md`, "Engineering artifacts".

**New:**

- **The water cube** (`docs/water-cube/`): a box of water 1.58 km across and 2.10 km tall, half full, cut into 9³, 15³, 18³ or 27³ cells and drawn on WebGL2. It runs two waters side by side, and a switch chooses which is drawn. One is real water: each cell reads its phase, temperature and pressure from a table of published values (`engine/kernel/sheet5.bin`: steam, water and six ices). The other is the kernel's own: its table holds what the kernel's walks of molecules gave, under a law that the kernel solved from the electrons (`docs/water-cube/sheet5v.bin`; `engine/kernel/S5E_RESULTS.md`). The page prints the two side by side. Under 1 atm the own water's ice melts at 269 K against 273 and its liquid boils at 374 K against 373. Near 300 K it swells by 62% too much as it warms. One kernel module moves both waters (`engine/kernel/kernel_s5h.wasm`, byte for byte; `BUILD_MODE.md` §10): mass, momentum and heat move between cells as whole numbers, with five ledgers that read 0. The page's engine is read against the engine on single ticks beside it, which gives the referee's pinned states by bits through the page's own controls (`engine/kernel/PAGE_RESULTS.md`). Heat enters and leaves only through the cube's six faces, each held at a set temperature or closed. The picture draws what the engine holds and adds no effect of its own. The zoom runs from the whole cube to the molecules with no cut: the cube's engine drawn closer down to 58 m; then the kernel's clock module (`engine/kernel/kernel_s5t.wasm`), begun from the cube's cells by the page's own rule and placed one level finer up to 19 times, each level showing 9 times less time a second; then 120 to 512 molecules with every atom in them, started from the clock's finest cell, each phase where a run kept it. The kernel walks the own water's ice, its liquid and its steam of 13.1 kg/m³ and more (`engine/kernel/kernel_s5g.wasm`). Its thinner steam and all of real water's molecules are a published model, TIP4P/2005 (`docs/water-cube/cube-atoms.js`). Nitrogen, oxygen and argon push each other by a law solved from the electrons in an outside program, and that law is on trial. Water among the air goes by a published model. The cube's clock stands still while the zoom is closer than 175 m, and the molecules run a trillion times slower than real time, or slower still. The flow is a model the project declares on published methods, not a result of a walk, and the zoom's hand-downs are the page's own rule: the page is an engineering artifact, not a certified tier. The 64³ GPU fluid the page ran on before is in `docs/holon-draw/`. Details are in `STANCE.md`, "Engineering artifacts".

## BUILD_MODE.md

### §10, "The page runs the kernel."

**It stands so:**

**The page runs the kernel.** `docs/water-cube/` was published on the research lead's word of 2026-12-23 on a JavaScript prototype of items 1 and 2, ahead of the queue. Since item 3 the page's water is the kernel's: the flow's module (`engine/kernel/kernel_s5f.wasm`, byte for byte) on the sheet of published values (`engine/kernel/sheet5.bin`), with each cell's mass and energy and each face's momentum a whole number, and five ledgers that read 0. Through the page's own controls the module gives the referee's pinned states by bits (`engine/kernel/PAGE_RESULTS.md`). Heat enters and leaves through the cube's six faces alone, each held at a temperature or closed, as the clock's faces are. Ice grows down from a top face held at 213 K, steam forms at a floor held at 640 K, three phases stand together at 273.16 K under 0.006 atm, and ices VI and VII form under 12,000 and 50,000 atm. Its waves slosh and do not overturn: a cell is 105 m across. The picture draws what the engine holds and adds no effect of its own. Its zoom runs from the whole cube to the molecules with no cut. Down to 58 m it is the cube's own engine, drawn closer. From there to cells of 1.86 nm it is the clock's own module (`engine/kernel/kernel_s5t.wasm`, byte for byte), begun from the cube's cells and placed one level finer 19 times. The last step is a box of 360 to 512 molecules with every atom in it (`docs/water-cube/cube-atoms.js`: TIP4P/2005 water, and nitrogen, oxygen and argon for the air), started from the clock's finest cell: ordinary ice, ice VI, ice VII, liquid water, steam and the air over the water, each where a run of that engine kept the phase. What the clock is told, and the hand-down to the molecules, are the page's own, in JavaScript; item 4's is the kernel's. The flow is a declared model, and the page claims no result of the walk. The register carries the page as `page.water_cube`, measured: the pinned states by bits and the ledgers at 0, each read by the page's check.

**New:**

**The page runs the kernel.** `docs/water-cube/` was published on the research lead's word of 2026-12-23 on a JavaScript prototype of items 1 and 2, ahead of the queue. Since item 3 the page's water is moved by the kernel. It runs two waters side by side on one module (`engine/kernel/kernel_s5h.wasm`, byte for byte), the flow by the cells' own beats. One is real water, on the sheet of published values (`engine/kernel/sheet5.bin`). The other is the kernel's own, on the sheet that its walks of molecules gave under the final law (`docs/water-cube/sheet5v.bin`; `engine/kernel/S5E_RESULTS.md`), and the page prints where it misses real water. Each cell's mass and energy and each face's momentum is a whole number, and five ledgers read 0. The flow's module on single ticks (`engine/kernel/kernel_s5f.wasm`, byte for byte) stands beside the page. Through the page's own controls it gives the referee's pinned states by bits, and the page's engine is read against it (`engine/kernel/PAGE_RESULTS.md`). Heat enters and leaves through the cube's six faces alone, each held at a temperature or closed, as the clock's faces are. In both waters ice grows down from a top face held at 213 K and steam forms at a hot floor. In real water three phases stand together at 273.16 K under 0.006 atm, and ices VI and VII form under 12,000 and 50,000 atm. The waves slosh and do not overturn: a cell is 105 m across. The picture draws what the engine holds and adds no effect of its own. Its zoom runs from the whole cube to the molecules with no cut. Down to 58 m it is the cube's own engine, drawn closer. From there to cells of 1.86 nm it is the clock's own module (`engine/kernel/kernel_s5t.wasm`, byte for byte), begun from the cube's cells and placed one level finer up to 19 times. The last step is a box of 120 to 512 molecules with every atom in it, started from the clock's finest cell, each phase where a run kept it. The kernel walks the own water's ice, its liquid and its steam of 13.1 kg/m³ and more under the final law, at classical places (`engine/kernel/kernel_s5g.wasm`, byte for byte). Its thinner steam and all of real water's molecules are a published model, TIP4P/2005 (`docs/water-cube/cube-atoms.js`). Nitrogen, oxygen and argon push each other by a law solved from the electrons in an outside program, on trial (`docs/water-cube/air-law.js`). Water among the air goes by a published model. What the clock is told, and the hand-down to the molecules, are the page's own, in JavaScript; item 4's is the kernel's. The flow is a declared model and no result of a walk. The register carries the page as `page.water_cube`, measured: the pinned states by bits and the ledgers at 0, each read by the page's check on the engine on single ticks.

## STANCE.md

### "Engineering artifacts", the row of the page

**It stands so:**

| the water cube page: the kernel's flow module (`engine/kernel/kernel_s5f.wasm`, a declared model in whole numbers on a table of real water's published values) moved by the page's controls | `15³` cells of `105 × 105 × 140` m; the module's five ledgers read `0`; through the page's messages its state equals the referee's pins at twelve readings | `docs/water-cube/`, `engine/kernel/PAGE_RESULTS.md` |

**New:**

| the water cube page: two waters side by side, real water on a table of published values and the kernel's own on the table that its walks gave, each moved by the kernel's flow on the cells' own beats (`engine/kernel/kernel_s5h.wasm`, a declared model in whole numbers) | `15³` cells of `105 × 105 × 140` m; five ledgers read `0`; the engine on single ticks beside the page equals the referee's pins at twelve readings, and over 30 s of real water under a cold top, at `9³` cells, the page's engine ends within `0.118` K and `0.462` kg/m³ of it, root mean square over the cells | `docs/water-cube/`, `engine/kernel/PAGE_RESULTS.md` |

### "Engineering artifacts", the row of the page's molecules

**It stands so:**

| the water cube page's molecules: rigid molecules with every atom (TIP4P/2005 water; nitrogen, oxygen and argon for the air) started from the temperature and phase of the clock's finest cell and the cube cell's density | 360 to 512 molecules at 2 fs a step; in the runs behind the page's ranges ordinary ice, ice VI and ice VII keep every oxygen on its site, liquid water stays in one piece, and steam and air stay gases; ice VII at 1,513 kg/m³ loses its crystal and is not shown | `docs/water-cube/cube-atoms.js` |

**New:**

| the water cube page's molecules: rigid molecules with every atom, started from the temperature and phase of the clock's finest cell and the cube cell's density. The kernel walks the own water's ice, its liquid and its steam of 13.1 kg/m³ and more (`engine/kernel/kernel_s5g.wasm`, under the law of the own table). Its thinner steam and real water are a published model, TIP4P/2005. Nitrogen, oxygen and argon push each other by a law solved from the electrons in an outside program, on trial | under the kernel 120 to 360 molecules at 5 fs a step: 22 states held their heat within 1% and their weight within 3% for ice, 4.5% for the liquid to 450 K and 6% over that. Under the model 360 to 512 molecules at 2 fs a step: in the runs behind the page's ranges ordinary ice, ice VI and ice VII keep every oxygen on its site, liquid water stays in one piece, and steam and air stay gases; ice VII at 1,513 kg/m³ loses its crystal and is not shown | `engine/kernel/water_runs/page/own_runs.txt`, `docs/water-cube/cube-atoms.js` |

## docs/index.html

### the note under "The Water Cube"

**It stands so:**

Each cell reads its state from one table of real water's measured values.

**New:**

Two waters run side by side, and a switch chooses which one you see. Real water's cells read their state from a table of measured values. The kernel's own water reads it from a table that the kernel's walks of molecules gave, and the page prints where the two differ.

### the note under "The Water Cube"

**It stands so:**

The flow is a model the project declares, not a result of the walk.

**New:**

The flow is a model the project declares, not a result of a walk.
