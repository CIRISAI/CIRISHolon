# The page on the kernel: results

Built in build mode from its brief, `engine/kernel/briefs/PAGE.md`; no stake. Queue item 3 of `BUILD_MODE.md`: the published water cube page, `docs/water-cube/`, run on the kernel's flow module in place of its JavaScript prototype. Nothing in `engine/kernel/` changed but this file and the brief: the module is the flow's own, `engine/kernel/kernel_s5f.wasm` (117,268 bytes, sha256 `22e72426dcba35b926616f35099651bbd07112cba21f41326d3ead4e912bda76`), and the sheet is the phases' own, `engine/kernel/sheet5.bin`. The runs are of 2026-12-24 on x86-64 Linux, Node 22; the times are one rented machine's.

## The page now: two waters

This section is the page as it stands, built in build mode by the water programme's page line. The sections after it are the record of the page on single ticks, `kernel_s5f.wasm` and `walk-engine.js`. The page no longer loads those two files. They stay beside it byte for byte: the check still reads them against the referee's pins, and the page's engine is read against them.

**The page runs two waters side by side.** One is real water, on its table of published values (`sheet5.bin`). The other is the kernel's own water, on the sheet the kernel's walks gave (`sheet5v.bin`): here the final law, its record's digest aa5b41eeeec36cc5, walked spread; it is the second sheet of that law. Both run on `docs/water-cube/kernel_s6a.wasm`, which is `engine/kernel/kernel_s6a.wasm` byte for byte, by the cells' own beats (`beat-engine.js`). A switch chooses which is drawn. In 30 s of real water under a cold top the engine on beats ends within 0.118 K and 0.462 kg/m³ of the engine on single ticks, root mean square over the cells.

**The own water's table ends at 1,000 MPa.** The sheet's run built it to 100 MPa. The page's air ends at 691 atm (70 MPa), but a fall presses the water far harder: ice at 205 K under 691 atm, thrown from wall to wall by the page's own controls, met 300 MPa in the run that is kept, and up to 401 MPa in others. A cell pressed past the table's end stopped pushing back, and its neighbours packed into it. In the check's fall, 60° of tilt at once under one gravity, a cell packed to 6,194 kg/m³ where ice weighs 928, and the page drew it clear blue, as it draws the heavy ices: a frozen cube that was tilted came to look like water. The table is now built from the same readings to 1,000 MPa (`engine/kernel/live5h/own/readings.json`, the run's own with that one number changed). In the same fall it stays 100% ice, no cell passes 932 kg/m³ and no read leaves the table. Every value that the page prints is the same; the errors come from 20 draws and move with the table's end, the critical point's from 8.7 K and 2.1 MPa to 8.2 K and 2.0 MPa. The walks behind the table read up to 213 MPa. Past that it is the function fitted to them, carried on, and no walk checks it: the page says so. One rule of the kernel stands as it was: a cell whose read finds no state keeps the one it had. Over 200 s of the hardest falls that was 124 reads, all in cells that held under 1 kg/m³. None of the cells was pressed past 70 MPa, so none left by the table's far end (`node engine/kernel/live5h/falls.mjs`; its log is `water_runs/page/shots/falls.txt`).

**The picture plays evenly, and the surface is laid where the cells' shares put it.** The engine takes far longer over a second of a sloshing pool than over a second of a still one, and the page drew each new state as it came: the water stopped and jumped. The cells now go to Holon-draw's smoother (`engine/crates/holon-draw-fluid`, a WebAssembly module of 95,953 bytes with no dependency). It shows the water some tenths of a second behind the engine (at most 0.73 s on a recorded slosh, 1.01 s with the machine taken three times slower), at a speed that changes slowly, on a curve through the engine's states that no cell leaves; and it lays the surface as leaning planes that leave each cell its own share, where the page drew steps one cell high. It adds no motion: a state that stands gives one picture, by bits. It changes no number of the engine.

In Chromium on the machine of four processors named below, 15 cells a side, the kernel's own water sloshed by the page's button (`engine/kernel/live5h/even.cjs`, 10 s at each pace; `water_runs/page/shots/even.txt`):

| asked for | the page before: times real, over each tenth of a second | the page now |
|---|---|---|
| 5 times | 3.5 to 7.1, half the time under 4.4 | 5.0 to 5.0, half the time under 5.0 |
| 20 times | 6.1 to 57.3, half the time under 11.7 | 12.1 to 19.9, half the time under 17.8 |
| as fast as it goes | 5.9 to 33.0, half the time under 10.2 | 9.6 to 17.7, half the time under 16.0 |

That machine does not reach 20 times real time in a slosh. The page then plays what the engine gives, and evenly.

**Freeze and Boil go on from the cube as it stands.** Water always does. Those two do where the air over both cubes is within a factor of two of 1 atm and both cubes hold over half of their water. A hot plate under ice melts it, and then the water boils. Every other scene lays two fresh pools, so that both start alike. A fresh pool is even to the bit, and the flow has nothing in it that could begin to go to one side. Over a hot plate the steam of such a pool finds no way up. It stacks under the water in flat layers, and the box folds to one column that runs at thousands of times real time. So every fresh pool gets one small push, 2.4 and 1.5 m/s² along its two sides, that dies away over 1.5 s, and its boil turns uneven within 60 to 90 s of the water. The whole box is then worked out, at 5 to 10 times real time. In Chromium the kernel's own water was frozen through and then boiled by the page's two buttons. 40 s after the second, 60% of the mass was ice, and at 110 s none. At 300 s 1.56% was steam, with no amount refused, no read off the sheet and the five ledgers at 0. A frozen cube has come to rest, and the floor heats it evenly. So its steam lies flat under the water at first, and the page says so. In the check, 9 cells a side after 60 s of Freeze, the steam breaks through 115 s after the press. In a replay by hand on the page's engine, 15 cells a side after 190 s of Freeze, 9 to 11 of the 15 layers were still even 140 s after the press, and 2 to 4 at 160 s. That held in both waters. A second push at the press changed little.

**White is light thrown back, worked out from what each cell holds.** A cell gives the share of the light that a layer as deep as the cell is wide throws back. That is `w/(1 + w)` with `w = 0.75·0.15·3·φ(1 − φ)·L/d`, the two-stream rule for drops or bubbles of size `d` that fill the part `φ` of a depth `L`; 0.15 is the part of the light that a drop turns round. Fog is steam that holds water or ice, in drops of 20 µm. Bubbles are steam in water, 2 mm wide. Spray is water in the air, in the largest drops that the air's push lets stand at the water's own speed: `12·0.072/(ρ(81 + u²))` m. A cell 105 m wide is half white with 6 parts of fog in ten million, so the steam over a boil, which holds 7 to 50% water, is drawn as thick fog. The smoother carries each side's white up to the surface, and the drawer sums the light along the way to the lamp and back.

**What the line of sight meets is counted on its own side of the surface.** The drawer followed the line in 96 even steps, and the white changed sides over one place, which begins half a place in front of the water. On a steep slope of froth one dot's step met that half place and the next dot's missed it, and the slope was full of fine lines. Now a step that crosses the surface ends on it, and each piece holds the white of its own side over its own length. The line that the water bends goes on to the cube's far side; the 96 steps ended short of it. In Chromium, at a phone's size and after three hard drags, 30.3% of the slope's white dots stood out from the four beside them, and now 5.1% do. The froth's coat gives back 0.55 of the light, the most that dense foam does in the visible (Whitlock and others 1982, as told in doi 10.1029/2000GL012657). Before, it gave back all of it.

**Froth is the one thing that the page works out beside the kernel.** Every 0.25 s of the water it reads, from the kernel's speeds and masses, the energy that the flow loses where water runs into water. Where that stirring can lift the surface against its weight and its pull at one and the same size, over `(g⁵·0.072/1000)^(1/4)` = 1.6 W/kg, a tenth of what is over carries air down. Froth is 5% air and its bubbles rise at 0.25 m/s, so 0.03 m of air is gone in 2.6 s and 1 m in 80 s. The top water carries it along. There is none under ice and none in a folded box. The water does not feel it: the kernel's digest after a hard pull is the same by bits with the froth and without. The start push makes none in 60 s. The page's Push whitens 6 to 26 of the 225 columns, at the crests. A pull of 12, 9 and 3 m/s² for 3 s whitens 32 of them at 2 s, 167 at 4 s and over 210 at 8 s.

**Spray is shown no further than its own speed has carried it.** In each beat the flow hands on a part of all the water of a cell, so a little of it runs ahead by one cell a beat, whatever its speed, and a thousandth of water is white already. The engine keeps, for each cell with thrown water, how far its front and its tail have come. In the hard pull, read on the module before the tow, the white of thrown water at 4 s falls from 29.5, 21.2 and 14.7% of the cube at 9, 15 and 27 cells a side to 4.8, 3.7 and 3.7%.

**The engine makes no sliver of a beat.** The page's clock names the times the engine runs to. Where a picture takes over a tenth of a second to draw, as the froth's does on a slow drawer, those times lie whole steps apart, and rounding leaves one up to a millionth of a second past the last beat. The engine made a beat of that length. The kernel divides what the pressure missed by the length of the beat before (`briefs/CELLS.md`, B5), so the next beat threw the pressures off. With the picture drawn, three hard drags stopped the water on the page in 5 of 9 runs in Chromium, at 4 to 9 s of the water, with 4,502 to 79,392 reads off its sheet. Now a time nearer than 1/64 of a tick, 0.2 ms, counts as reached. The same drags hold in 6 of 6 runs, with no read off a sheet. Only the shown water hears the page's clock; in replays the same goals broke real water too. The module itself still makes such a beat where it is asked to (`S6A_RESULTS.md`, "A limit of the beat").

**What the white leaves out.** No crest curls over: a cell is 105 m wide. The size of the drops and the bubbles, the tenth, the 5% and the 0.25 m/s are declared, not derived. The light is the drawer's sum over the cells: the kernel's lowest tier holds light, and nothing links it to the water. The water is drawn far clearer than real water, so that the inside shows.

**The own water's molecules are moved by the kernel.** Under the own water the zoom's ice, liquid and heavier steam are walked by `docs/water-cube/kernel_s5g.wasm`, byte for byte the kernel's, under the law the sheet was made with (`own-law.bin`, 25,376 bytes), at classical places, in steps of 5 fs. 22 states were walked before the page showed any (`water_runs/page/own_runs.txt`), and all held: the box's heat is the cell's within 1%, its weight within 3% for ice, 4.5% for the liquid to 450 K and 6% over that, and with its bath off the energy keeps itself. At classical places the liquid from 300 to 565 K is 0.7 to 4.5% heavier than its sheet, which is walked spread; the page prints both weights.

**What the module's box cannot hold is the model's, and the page says so.** The box holds steam from 13.1 kg/m³ up. The own water's steam at 1 atm weighs about 0.6 kg/m³, so it is shown by TIP4P/2005, a published model of real water. Real water's molecules are that model too.

**The air is moved by a law solved from the electrons, on trial.** Nitrogen, oxygen and argon push each other, two by two, by sums solved by the kernel's method (second order, with CCSD(T)'s step) in an outside program, pyscf (`water_runs/air/air_laws.json`). No tier of the kernel solves them yet, and the page says so. The page's function gives the 72 places that came with the law within 4e-12 kJ/mol, and each of the six pairs' second virial coefficients, classical, within 0.005 cm³/mol of the number sent at 273.15, 300 and 373.15 K (bar 0.05). Dry air at 100 atm with its bath off keeps its energy within 0.06 J/mol a molecule over 2 ps. Ten states, from 208 to 640 K and 0.001 to 100 atm, were run and stayed a gas (`water_runs/page/air_runs.txt`). Water among the air still goes by a published model: what water vapour does to air is not in the law.

**The pace is the visitor's machine's.** The page shows the picoseconds a second it reaches. In Chromium on a rented machine of four processors, which draws the picture on the same processors, 360 molecules reach 0.16 to 0.19 picoseconds a second.

**Where the own water misses real water, the page says it.** Both columns are read by the kernel from the two sheets, at 1 atm:

| | real | the kernel's, the final law | off by |
|---|---|---|---|
| Ice weighs, where it melts | 917 kg/m³ | 914 kg/m³ | −0.3% |
| Water weighs, at 300 K | 997 kg/m³ | 1,012 kg/m³ | +1.5% |
| Ice melts at | 273 K | 269 K | −4 K |
| Water boils at | 373 K | 374 K | +1 K |
| Water and steam are one above | 647 K | 649 K | +2 K |
| and above | 218 atm | 200 atm | −8.3% |
| Heat that boils 1 kg away | 2,256 kJ | 2,241 kJ | −0.7% |
| Heat that warms 1 kg by 1 K | 4.18 kJ | 3.84 kJ | −8.2% |
| Swells, for 1 K of warming at 300 K | 2.7 in 10,000 | 4.4 in 10,000 | +61.8% |

The largest miss at 1 atm is the swelling: near 300 K the kernel's liquid swells by 4.4 ± 0.2 parts in 10,000 for a kelvin, real water by 2.7. Its weight at 300 K is good to about 4 kg/m³: the first sheet of the same law gave 1,008 and this one 1,012, where the builder's own error is 1. The builder's errors for the others are: melting 4 K, boiling 0.7 K, the one fluid 8 K and 20 atm; the page prints them.

Surface tension is not in the engine: neither sheet holds it. The page's rules for froth and spray take one number for it, 0.072 N/m.

| check | reading |
|---|---|
| `node docs/water-cube/smoke.mjs`, with `smoke-waters.mjs` in it | 143 lines, all hold |
| `node engine/kernel/live5h/plants.mjs` | 85 planted faults, all caught |
| `t_smoke_plants.mjs`, the older faults on the page, the picture, the model and the zoom | 85 planted faults, all caught on the page with law 7's sheet (`water_runs/page/shots/cube_port_plants.txt`); 12 of them run on the page with the final law's sheet, all 12 caught (`water_runs/page/shots/cube_port_plants_second_sheet.txt`); the 6 that touch what was changed since run on the page as it stands, all 6 caught (`water_runs/page/shots/cube_port_plants_tow.txt`) |
| `bash engine/kernel/water_runs/page/lay.sh`, the page in Chromium in it | every step green, in the runs that `water_runs/page/REPORT.md` lists, sections 12 to 16 |

## The finding

**The water on the page is the kernel's.** `docs/water-cube/kernel_s5f.wasm` is `engine/kernel/kernel_s5f.wasm` byte for byte, with the sheet of water's phases booted into it, and the JavaScript prototype no longer runs on the page. The page's engine (`docs/water-cube/walk-engine.js`, 48,549 characters, built from `cube_k.mjs`, `cube_fields.mjs` and `page/walk_worker_tail.js` beside the cube port) turns the page's controls into the module's calls and reads the module's arrays in place. It makes 27 of the module's 128 exports.

**Through the page's messages the kernel gives the referee's pinned states by bits.** A fresh pool at 9 and at 15 composites a side has the digest the referee pins after `settle`: `c3bb12042e16032c` and `6767ca095f7bdb43`. With the top face at 213 K and then, from 120 s, the floor at 640 K, the digest at 30, 60, 90, 120, 150, 180 and 210 s is `freeze9`'s pin at each. With the floor at 640 K the digest at 90, 120 and 150 s is `boil9`'s. Twelve states, each equal to its pin, with pictures going out on the way.

**The engine changes the water by the module's calls alone.** Over a run that moves the pressure, the tilt, the gravity, the faces and the cube, with a fresh pool on the way, the engine made 3,759 calls that change the water; the same calls made on a fresh module give the same digest, `9101be50930bf895`.

**The five ledgers read 0 at the end of every run of the check**: the three runs of the faces, the cold guard's run, the two pinned scenes, the four scenes played by their steps and each of the eight scenes of the walk. In each, no amount was refused, no mass read under 0 and no read left the sheet. The walk goes through the scene buttons in the order water, freeze, boil, triple point, ice VI, ice VII, the one fluid and water, each from the water the one before left: 50,753 ticks to 826 s of the cube at 9 composites a side.

**The scenes are steps of the page's own controls.** The kernel has no call that chills a patch of water, so the triple point's scene holds the top face at 213 K until 15% of the water is ice (11 s at 9 a side), and then holds every face at 273.16 K under 0.006 atm: 60 s later 11.7% of the water is ice, and ice, water and steam stand together in 97 composites. Ice VII and the one fluid press first and heat second. Ice VI is all of the water at 200 s. The medium stands at 50,000 atm at 24 s, and 40 s after the faces went to 440 K all of the water is ice VII at 440.00 K. The one fluid is one phase in all 729 composites 150 s after its last step. The guards acted in neither of the two hot scenes.

**Every planted fault is caught**: 79 of 79, each on the line it belongs to, in one run of all on the final files. The first run of the faults left two uncaught, and each was a missing test: a line for the cold guard was added, and the triple point's line now asks that its ice step ended by its own rule.

**At the page's first side, 15 composites, every scene runs faster than the water.** Through the page's messages with pictures going out, a scene takes 0.074 to 0.211 of the water's time over 150 s and 0.106 to 0.274 in its worst 10 s. At 18 a side it takes 0.135 to 0.459, and 0.166 to 0.586 in the worst 10 s. At 27 a side still water takes 0.82 and the other six scenes 1.25 to 2.17 over 60 s, up to 2.56 in the worst 10 s.

## The tests

`node docs/water-cube/smoke.mjs`: 76 lines, all hold, in 48 s to 54 s here (16 s before this build). It is a gate of `engine/ci-gates.sh`. Each run below goes through the messages the page sends its engine, at 9 composites a side unless it says another.

| test | reading |
|---|---|
| K1 the module | `docs/water-cube/kernel_s5f.wasm` is `engine/kernel/kernel_s5f.wasm`: 117,268 bytes, sha256 `22e72426…da76`, the size and digest `cube-engine.js` names; every call the engine makes is one of the module's exports, 27 names of its 128 |
| K2 the engine | `walk-engine.js` is what its sources build, 48,549 characters, and they are `cube_k.mjs`, `cube_fields.mjs`, `page/walk_worker_tail.js` |
| K3 the start | a fresh pool at 9 a side: `c3bb12042e16032c`, `rest9`'s pin after its settle; at 15: `6767ca095f7bdb43`, `wave15`'s |
| K4 the pinned scenes | the top face at 213 K, then from 120 s the floor at 640 K: the digest at 30, 60, 90, 120, 150, 180 and 210 s is `freeze9`'s pin at each, the last `91a0ba36fabc8a17`, with 61 pictures on the way; the floor at 640 K: the digest at 90, 120 and 150 s is `boil9`'s, the last `c724cc586aae811c` |
| K5 only the calls | 3,759 calls that change the water over a run that moves every control, with a fresh pool on the way; the same calls on a fresh module give `9101be50930bf895`, the engine's digest |
| K6 the faces | no face held, the slider at 213 K, 40 s: no ice, no heat through any face, the water at 300.00 K. The top face held: 47.1% ice, 7.020e17 J out through the top and none through another face, the water at the top 221.5 K and at the floor 292.0 K. In both and under 12,000 atm the five ledgers read 0, all the water is kept, no read left the sheet. The top face at 205 K, 180 s: the coldest composite reads 207.96 K, the guard acted 254,421 times, and its heat, 1.296e17 J, is counted apart |
| K7 the scenes | the triple point: 15.7% ice at 11 s, where its ice step ends; 60 s after its last step 11.7%, three phases together in 97 composites, 272.99 K to 274.18 K. Ice VI at 200 s: 100.00% ice, every composite's ice is ice VI. Ice VII: pressed by 24 s; 40 s after its last step 100.00% ice VII at 440.00 K. The one fluid: pressed by 13 s; 150 s after its last step one phase in 729 of 729 composites, 664.5 K to 668.1 K. A fresh pool's numbers end the triple point's first step and do not end ice VII's first |
| K8 the walk | water, freeze, boil, triple point, ice VI, ice VII, the one fluid, water, 90 s each after its steps: 50,753 ticks to 826 s; at each scene's end nothing refused, no mass under 0, no read off the sheet, the ledgers 0 |
| K9 the stop | with the module's count of refused amounts made to read 1 from its 50th tick, the engine posts its error, the cube's time stands however much more is asked, and a fresh pool runs again; with its count of reads off the sheet made to read 3, the engine runs on and its numbers show 3 |
| K10 the lines | under 1 atm the engine reports 373.1248313826125 K for boiling and 273.15238208257153 K for melting, and under 12,000 atm no boiling line and 313.0622722318024 K for ice VI's melting: each is `p_lens`'s on a fresh module, to the bit |
| K11 the zoom | the check's lines for the cells the zoom dives into and for the zoom on the clock's module hold on the kernel's cells |

The check's other lines stand as they were, with one changed reading. The kernel's still pool stands at exactly half of its surface composite, and a half is the middle of a cell at every level of thirds, so one layer of the zoom's view has its middle on the surface itself. The page's rule holds a place for water when it lies under the surface, so that layer is dry; the line that reads the dry cells now reads them by the same rule (729 cells have their middle on the surface).

## The long walk

`pk/t_walk.mjs`, outside the gate, by the class the engine is built from (`cube_k.mjs`), with its own copy of the scenes' steps; there a medium within 1% of the pressure set counts as pressed. The first order is K8's, 90 s a scene; the second is boil, triple point, water, the one fluid, triple point, ice VII, triple point, freeze, triple point, 120 s a scene.

| side | first order | second order |
|---|---|---|
| 9 | 51,650 ticks to 826 s: nothing refused, no read off the sheet | 75,045 ticks to 1,337 s: the same |
| 15 | 88,609 ticks to 817 s: the same | 131,995 ticks to 1,318 s: nothing refused, no mass under 0; 4 reads left the sheet and the guards acted twice |
| 18 | 109,978 ticks to 816 s: the same | 159,988 ticks to 1,315 s: nothing refused, no read off the sheet |
| 21 | the kernel refuses amounts in the triple point's last step after the boil (11,294 in 30 s) | not run |
| 27 | the same chain: 258,670 amounts refused, 12 composites with a mass under 0 | not run |

The bar is no amount refused and no mass under 0 at 15 and at 18, and both sides meet it in both orders. At 21 and 27 the chain boil, then triple point breaks the kernel, so over 18 a side a scene's button on the page lays a fresh pool first. From a fresh pool every scene at 27 a side runs clean (`pk/out/scenes27.txt`, `g27_*.txt`, `msg_cost27.txt`).

## The cost

`pk/t_msg_cost.mjs`: each scene from a fresh pool by its own steps, then one ask for the whole span, the engine running on as it does on the page with a picture every 66 ms of the host. The host's seconds for a second of the water are read between the pictures' arrivals. 15 and 18 a side were each run alone, 150 s a scene. 27 a side was run for 60 s a scene beside another run, by the program before one correction to it: the timed span now ends where the engine's goal ends, and a run that ended, as this one did, reads the same either way.

| scene | 15 a side: whole span, worst 10 s | 18 a side | 27 a side (60 s) |
|---|---|---|---|
| water | 0.077, 0.115 | 0.135, 0.166 | 0.824, 0.912 |
| freeze | 0.122, 0.138 | 0.327, 0.519 | 2.165, 2.563 |
| boil | 0.081, 0.106 | 0.184, 0.242 | 1.245, 1.691 |
| triple point | 0.111, 0.124 | 0.459, 0.586 | 1.837, 2.269 |
| ice VI | 0.152, 0.183 | 0.363, 0.507 | 1.786, 2.403 |
| ice VII | 0.211, 0.274 | 0.428, 0.510 | 1.954, 2.558 |
| the one fluid | 0.074, 0.125 | 0.159, 0.295 | 1.568, 1.959 |

In every scene at every side no amount was refused, no read left the sheet and the ledgers read 0. A tick's work is 0.80 ms to 1.59 ms at 15 a side, 1.41 ms to 2.91 ms at 18 and 5.4 ms to 12.9 ms at 27; a picture's work, the two fields the drawer reads with the cube's numbers, is 8.4 ms to 11.0 ms at 15 and 13.3 ms to 16.9 ms at 27. An earlier run at 15 a side on the same day, whose log was written over, read 0.115 to 0.334 in the worst 10 s: the host's speed moves between runs, as the flow's record found. The first run at 18 a side did not end: the program waited for a time the engine's goal stops short of, and that is the correction above.

## The page in a browser

`pk/t_browser.cjs`, outside the gate, runs the published files in headless Chromium: 9 lines, all hold (`pk/out/browser.txt`). The page starts on the module at 15 a side and its panel reads the ledgers and the count of reads off the sheet. The Triple point button reaches its third step by itself, 6.1 s after the click, and 25 s later the panel reads 13% ice under 0.0060 atm. A hand on the gravity slider leaves the scene running, and a hand on the temperature slider ends it. The Ice VII button, pressed on the water the triple point left, goes from its first step to its second after 34.9 s, and 20 s later the pool is ice VII with no read off the sheet. At 27 a side the Supercritical button, pressed while the pool was freezing, starts from a fresh pool and reaches its second step. The page raised no error. The one-file page (`page/single.mjs`, 3,464,433 bytes with the module in it) opens from a file with no server and froze 41% of the pool in 30 s of the Freeze scene.

`pk/t_browser_zoom.sh` plays each scene by its button at 15 a side and then flies into a part of the cube: eight runs, and the page raised no error in any (`pk/out/browser_zoom.txt`). In every run the cube's numbers read no cell off the table, nothing refused and the five ledgers at 0.

| scene | the cube | the zoom's end |
|---|---|---|
| still water | water at 300 K | 360 molecules of liquid water at 300.0 K, 38 s after the tap; Back out returns to the whole cube and its clock runs again |
| still water, into the air | the same | 512 molecules of air: 385 nitrogen, 104 oxygen, 5 argon and 18 water |
| freeze | 90% ice at 100 s | 360 molecules of ordinary ice at 233.4 K |
| boil | 0.98% of the mass is steam at 149 s | 512 molecules of steam at 489.9 K; into the air, the page says there is no air in the cube now |
| triple point | step 3 of 3 by itself; 15% ice under 0.0060 atm | 360 molecules of ordinary ice at 273.1 K, in a cell that is 82% ice |
| ice VI | 100% ice of 1,367 kg/m³ at 244 s | 360 molecules of ice VI at 305.0 K |
| ice VII | step 2 of 2 by itself; 100% ice of 1,595 kg/m³ | 432 molecules of ice VII at 440.0 K |
| the one fluid | step 2 of 2 by itself; the badge reads supercritical fluid | the zoom stops at 58 m, and the page says why: the molecule model was checked up to 620 K, and this cell's water is at 666.0 K |

## First measurements

| number | before any run | bar | reading |
|---|---|---|---|
| a fresh pool's digest at 9 and at 15 a side, through the messages | the pins | the pins | the pins (K3) |
| the ten records of `freeze9` and `boil9` through the messages, with pictures | the pins | the pins | the pins (K4) |
| each scene at 15 a side with pictures, the worst 10 s | 0.15 to 0.4 of the water's time | under the water's time | 0.106 to 0.274: met |
| the same at 18 and at 27 | 0.3 to 0.7; 1.1 to 2.5 | none | 0.166 to 0.586; 0.912 to 2.563 |
| a picture's work at 15 and at 27 | 3 ms to 8 ms | none | 8.4 ms to 11.0 ms; 13.3 ms to 16.9 ms: over the estimate |
| the long walk at 15 and at 18 | no amount refused | none refused, no mass under 0 | met in both orders at both sides |
| the check's wall time | 45 s | none | 48 s to 54 s |
| the page's files, the module with them | 117,268 bytes more | none | 59,523 more: the module's 117,268, the scenes' 4,384 and 1,769 in the page and its starter, with the engine's text 63,898 smaller |

## The planted faults

`t_smoke_plants.mjs` copies the page and its sources to a fresh folder, plants one fault, runs the check and reads that it fails on the line the fault belongs to. 79 faults in three runs side by side on the final files (`pk/out/plants_0.txt`, `plants_1.txt`, `plants_2.txt`): 79 caught on their own lines. Fifty-seven are the check's older ones on the page, the picture, the molecules, their runs and the zoom. Twenty-two are this build's, on the kernel under the page: one byte of the page's module changed; another digest named for it; a call the module does not have; a source changed and the engine not built again; the pool laid 0.45 of the box deep; the settle of 299 steps; the guards not set; the level push told as minus zero; heat's clock a quarter faster; a tick told a step a ten-thousandth longer than the kernel's own; the held top face told as the floor; every face held where none is chosen; a mass read from its low word alone; a composite's energy written in the module's memory; the medium moved twice as fast; the medium set at once; the triple point's scene without its ice step; a step that waits for ice over at once; a step's end read from numbers taken under other controls; the stop not made; a read off the sheet stopping the engine; the reader's two modes exchanged.

## What the build added to its brief

The engine's answer to `state` carries the cube's numbers, so the check can ask the page's rule for a step's end after each second of the cube without waiting for a picture. The numbers carry `pools`, the count of pools laid, and the page reads a scene's step only from numbers of the pool it last asked for. The cold guard's line, and the line that a step is not over by numbers taken under other controls. The rule that gravity and tilt do not end a scene. The reading of the dry cells at the pool's surface, above. Each is in the brief as built.

## Not claimed

That the flow is the model's: it is a declared model on published methods and a table of measured water (`S5F_RESULTS.md`, "Not claimed"), and the model's own constants are queue item 6. Any certificate on the page beyond the three the register carries for it, the twelve states by bits, the ledgers at 0 and the cost at the first side: the picture, the zoom and the molecules carry none. That the page's own script is under the gate: the gate has no browser, and `pk/t_browser.cjs` and `pk/t_browser_zoom.sh` are run by hand, with no planted fault. That 27 a side keeps up with the water, or that a chain of scenes holds there: six of seven scenes run over the water's time, and the chain boil, then triple point breaks the kernel at 21 and at 27. That the zoom's hand-down is the kernel's: what the clock is told and the molecules' start are the page's own rule, in JavaScript; item 4's is the kernel's. That a rate between phases is water's: the sheet reads a state at rest. The times are one machine's on one day.

## The research lead's

Which side is first, and whether 27 stays on the page while a chain of the sliders can break the kernel there. Whether the scenes' steps, the clock of heat, the guards and the medium's rate are the page's defaults. Whether the kernel is made steady at fine sides, a change to the flow and a brief of its own. The CI minutes the gate adds: the check went from 16 s to about 50 s here. Whether the fence's words in `TIERS.md` change now that the page runs the kernel.
