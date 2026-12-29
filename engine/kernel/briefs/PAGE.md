# Brief 5: the page on the kernel

Build mode (the research lead's word of 2026-12-23: "We can stop pre-registering stakes etc... since we know it
works, we are in build mode"). This file is the capability's basis, its exact build and its tests. It is edited in
place as the build learns. Nothing of it is built when it is first written. It is item 3 of `BUILD_MODE.md` §10,
and the research lead's word on the page of 2026-12-23: "Goal is replace the kernel with the proper walk
dynamics".

## 1. What it does

The water on `docs/water-cube/` is the kernel's. The page's engine starts the flow's module
(`engine/kernel/kernel_s5f.wasm`, brief 4), hands it the sheet of water's phases, and turns each control of the
page into one of the module's calls. A composite's mass, energy and momentum are the module's whole numbers, the
five ledgers are the module's, and the picture, the page's numbers and the zoom's hand-down are read from the
module's memory. The JavaScript prototype of the flow and the JavaScript reader of the sheet leave the page.

- **The demo.** At 15 composites a side, from a fresh pool at 300 K: the top face at 213 K freezes a third of the
  water in 20 s and all of it by 120 s; the floor at 640 K makes steam by 60 s; under 12,000 atm with every face
  at 305 K the pool is ice VI by 120 s; pressed to 50,000 atm and then warmed to 440 K it is ice VII; pressed to
  260 atm and then heated to 665 K it is one fluid 90 s after the heat; and with ice made first by a cold top
  face, then every face at 273.16 K under 0.006 atm, ice, water and steam stand together in the surface's
  composites. The cube at its start is the referee's pinned state, bit for bit, and so is the freezing and the
  boiling scene at every record.
- **Messages.** The page's engine keeps the messages it has (`init`, `add`, `pause`, `set`, `reset`, `shove`,
  `cells`, `buf`), takes the module's bytes in `init`, gains `state` and loses `seed`.
- **The files.** `docs/water-cube/walk-engine.js` is built from `cube_k.mjs` (new), `cube_fields.mjs` and
  `page/walk_worker_tail.js`; the page gains `kernel_s5f.wasm` and `cube-scenes.js`.

Not in this capability: any change to the kernel (the module is the committed one, byte for byte); a faster
kernel (the cost at 27 composites a side is brief 4's read and its bar stays); the kernel made steady where a
rough change of the controls breaks it (§3 item 8: the page stops and says so); the zoom's own engines, which
stay as they are (the clock's module `kernel_s5t.wasm` and the molecules); the totals and the draw (item 4). The
page stays `simulated` in the register: it shows a declared model inside `TIERS.md`'s fence.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| the flow in the kernel | F1 to F13 green on two runs and the cost's bar missed, 68 of 68 planted faults caught, the kernel equal to the referee by bits at 354 records | `engine/kernel/S5F_RESULTS.md` |
| the reader of the sheet in the kernel | the module's `p_lens` and `p_tp` | `engine/kernel/S5P_RESULTS.md`; `briefs/PHASES.md` B10 |
| the page as it stands | an engine in a worker behind nine messages; a picture built from each cell's mass, temperature and shares; a check of 58 lines with sixty planted faults | `conformance/water_observatory/cube_port/README.md`, "The page"; `docs/water-cube/smoke.mjs` |
| the flow's calls cover the page's controls but one | pressure `f_medium`, faces `f_face`, heat's clock `f_heat`, gravity and tilt `f_pull` and `f_push`, a shove the same two, a new pool `f_begin`, `f_guard`, `f_pool`, `f_settle`; no call takes heat out of a patch | `briefs/FLOW.md` B11 |
| a scratch run of the page's controls on the module (below) | 13 of 13 digests are the referee's pins | this brief |

**The scratch run** (2026-12-24; `cube_k.mjs` driven in Node on the committed module; one rented machine; the
programs and their logs are `pk/` of the cube port's engine folder, and `pk/README.md` names each).

*The page's path is the referee's.* A pool laid by the page's calls has the digest the referee pins after
`settle`: `c3bb12042e16032c` at 9 a side (`rest9`) and `6767ca095f7bdb43` at 15 (`wave15`). With the top face set
to 213 K by the page's `set` and the cube run to 30, 60, 90 and 120 s, then the floor set to 640 K and run to
150, 180 and 210 s, the digest at each of the seven records is `freeze9`'s pin. With the floor at 640 K the three
records of `boil9` are its pins, and 2,000 of the page's ticks with no face held end on `rest9`'s. Between the
ticks the run read the page's numbers and the reader's lines; no bit moved.

*The scenes, each from a fresh pool, by the page's controls.* In every cell of this table no read left the sheet,
no amount was refused, no guard acted and the five ledgers read 0, unless the cell says otherwise. Times are from
the scene's last step.

| scene | 9 a side | 15 a side | 27 a side |
|---|---|---|---|
| no face held, slider at 213 K | no ice at 40 s | no ice at 40 s | |
| top at 213 K | ice 33.2%, 47.1%, 76.1%, 100% at 20, 40, 80, 120 s | 33.5%, 50.8%, 78.4%, 100% | 37.5%, 54.8%, 79.5%, 100% |
| floor at 640 K | steam 0.67% at 80 s | 0.50% at 60 s | 0.49% at 60 s |
| every face at 305 K, 12,000 atm | ice VI 20.9%, 82.9%, 100% at 40, 80, 120 s | 37.5%, 90.3%, 100% | 54.4%, 94.5%, 100% |
| every face at 440 K and 50,000 atm at once | ice VII 100% at 40 s | 100% at 40 s | 100% at 40 s, after 465,403 guards |
| 50,000 atm first, then 440 K | ice VII when the pressure stands, at 24 s; at 440.0 K 40 s after | the same | the same |
| every face at 665 K and 260 atm at once | one fluid from 90 s; 0.012% of the water out through the lid | 1 read off the sheet, 101 failed reads at the medium's pressure, 8,072 guards; one fluid from 90 s; 0.82% out | 500,804 reads off the sheet and 1,872 amounts refused by 3 s; a composite's mass under 0 |
| 260 atm first, then 665 K | one fluid from 90 s; none out | one fluid from 90 s; 1.7% out | one fluid from 90 s; 3.2% out |
| every face at 273.16 K, 0.006 atm | ice 0.12% of the water at 600 s | 0.05% at 600 s | |
| ice by the top face first, then that | 15.7% ice when the ice step ends, at 12 s; 12.4%, 11.7%, 11.2%, 10.0% at 30, 60, 120, 300 s; three phases together in 69 to 85 composites | 16.2% at 7 s; 11.8%, 11.0%, 10.4%, 8.8%; in 156 to 233 | 17.5% at 5 s; 13.5%, 11.8%, 11.3%, 10.5% at 20, 60, 90, 150 s; in 80 to 729; 272.99 K to 273.26 K at 150 s |

*Walks through the scene buttons* (water, freeze, boil, triple, ice VI, ice VII, one fluid, water; 90 s each;
each scene by its steps of §4 B9, from the state the scene before left). At 9, 15 and 18 a side: no read off the
sheet, no amount refused, no guard, the ledgers 0, after 51,650, 88,609 and 109,978 ticks. A second order (boil,
triple, water, one fluid, triple, ice VII, triple, freeze, triple; 120 s each): at 9 a side the same zeros after
75,045 ticks; at 15, 4 reads off the sheet and 2 guards, none refused; at 18, the same zeros after 159,988 ticks. At 21 a side the first
order breaks the kernel in the triple scene, after the boil: 45,833 reads off the sheet and 11,294 amounts
refused in 30 s. At 27 the same place: 32,222,295 and 258,670, with 12 composites' masses under 0.

*The cost through the page's controls, each scene timed alone for 150 s after its steps, nothing else running.*
At 15 a side the seven scenes take 0.068 to 0.180 of the water's time, 0.108 to 0.301 in the worst window of
10 s. At 18: 0.160 to 0.448, and 0.210 to 0.577. At 27, each read beside two other runs, a span of a scene
takes 0.65 to 2.13 of the water's time.

**Why the page's engine is the module and nothing beside it.** The prototype and the kernel are two programs with
two arithmetics. A page that fell back to the prototype where the module does not start would show two waters
under one name. The module needs a browser with WebAssembly and 64-bit integers across the call, which every
browser the page's picture runs in has (the picture needs WebGL2).

**Why the reads between ticks are safe.** The flow hands each of its reads its own hint and takes the reader's
answer at once (`briefs/FLOW.md` B6); the lid's return is read when the medium moves and kept in the flow's words
(B11). The reader's words are not in the flow's digest, and the scratch run's digests are the pins with the
page's reads between the ticks.

## 3. Choices made here

1. **One engine.** The page runs the module or says that it could not start. The prototype's sources (`flow3.mjs`,
   `cube_ctl.mjs`, `k5/phases_model.mjs`) stay in the cube port's folder as its record and are no part of
   `walk-engine.js`.
2. **Only the module's calls change the water.** The engine writes the sheet's bytes at `p_base()` and no other
   byte of the module's memory.
3. **The page reads the kept arrays in place.** A composite's mass is the two 32-bit halves of its 64-bit integer,
   which a double holds exactly under 2^53 (the scenes' largest is under 2^51), times `2^−40·V` for kilograms.
   An account is two 64-bit words read by `f_acc`; times `2^−18·V` it is joules, times `2^−40·V` kilograms.
4. **The page's lines are the kernel's reader's.** The boiling and the melting temperature at the medium's
   pressure, the vapour's pressure over the water, and the zoom's heat row are read by `p_lens` and `p_tp` on the
   same module, between ticks.
5. **The controls' rules are the page's, declared, and are the prototype's**: the medium moves toward the slider
   by at most 0.2 decades a second; a face is told at once; gravity and tilt act at once; a shove dies away over
   1.5 s and ends when it is under 1e-4 m/s²; heat's clock is 2.0e10; the guards are 780 K and 208 K; the lid
   returns the steam (`lid` 1). The flow's scenes run under the same clock, guards and lid.
6. **"Chill a spot" leaves the page.** No call of the module takes heat out of a patch, and the page changes the
   water by the module's calls alone.
7. **A scene is a list of steps of the page's own controls.** Pressure first and heat second for ice VII and the
   one fluid, because heat at low pressure makes the water at the walls boil and that start is where the kernel
   breaks at fine sides (§2's table). For the triple point: the water near 300 K first, then ice made by the top
   face at 213 K until 15% of the water is ice, then every face at 273.16 K under 0.006 atm; without the ice made
   first the scene holds ice in under 1% of its water. A step ends when the cube's numbers meet its condition,
   and moving a control by hand ends the scene.
8. **A read off the sheet does not stop the page; a refused amount does.** The kernel keeps a composite whose
   read left the sheet as it was (B6), the ledgers stay 0, and the page shows the count. When the kernel counts
   an amount it refused (`bad`), or a composite's mass is under 0, the page stops the cube's time and says so:
   the state is no longer water's.
9. **The sides are 9, 15, 18 and 27, and 15 is first.** 18 is new: the finest side at which the walks through
   the scenes held, and every scene there runs in under 0.6 of the water's time. At 27 each scene from a fresh
   pool runs clean by its steps, most of them slower than the water, and a chain of scenes breaks the kernel. So
   above 18 a side a scene's button lays a fresh pool first, and the page says so; up to 18 a scene goes on from
   the water as it stands.
10. **The engine runs to a time, not for a span.** `add` moves a goal, and the engine ticks while the cube's time
    is under it. A check that asks once for whole seconds from a fresh pool ends on the same tick on every
    machine. The goal stands at most a quarter second of the cube ahead of the cube's time, or two of the page's
    asks where those are more.
11. **The zoom keeps the clock's module.** `kernel_s5t.wasm` takes 571 pages of memory and the flow's module
    1,179 (77 MB); the zoom's calls are in both, and a second instance of the larger would cost a phone 77 MB for
    nothing it shows.

The research lead's: which side is first, and whether 27 stays on the page while a chain of the sliders can break
the kernel there; whether the scenes' steps, the clock of heat, the guards and the medium's rate are the page's
defaults; whether the kernel is made steady at fine sides, which is a change to the flow and a brief of its own
(the prototype read a composite that left the sheet again at the guard's enthalpy, and the flow's guard acts
after the read).

## 4. The build, precisely

**B1. Files.** In `conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/`: `cube_k.mjs` (the
cube on the kernel), `cube_fields.mjs` (the picture's fields, unchanged), `page/walk_worker_tail.js` (the loop and
the messages), `page/build_engine.mjs` (writes `docs/water-cube/walk-engine.js` from those three, `--check` says
whether the file is what they build), `page/single.mjs` (the page as one file, with the module's bytes), and
`pk/` (this build's runs and their logs). In `docs/water-cube/`: `walk-engine.js`, `cube-engine.js`,
`cube-scenes.js`, `index.html`, `smoke.mjs`, and `kernel_s5f.wasm`, a copy of `engine/kernel/kernel_s5f.wasm`.

**B2. The start.** `cube-engine.js` names the module (`KERNEL`: file, size, sha256). The page fetches the sheet
and the module and sends `{ t: 'init', sheet, kernel, n, T, slice }`. The engine instantiates the module with no
imports (`WebAssembly.instantiate`, in a worker or on the page's thread), writes the sheet at `p_base()`, and calls
`p_boot(length)`; a result under 0 stops it with the module's code. Messages that come before the module stands
wait in a queue. Then it lays the cube (B3) and posts `{ t: 'ready', n }`.

**B3. A fresh pool** of `n` composites a side at `T` kelvin, in this order: `dx = 27.0·A24/n` with `A24 =
94143178827.0·6.210328e-10`, `dz = dx·4.0/3.0`; `f_begin(n, n, n, dx, dx, dz, 101325, 9.80665)`; `f_guard(780.0,
208.0)`; `f_pool(T, 0.5·n·dz)`; `f_settle(300, 1700.0)`; `f_heat(2.0e10)`; then the faces as the controls have
them (B4). These are `start(n)` and `heat HEAT` of the flow's scripts (`briefs/FLOW.md` B13). A call the module
refuses stops the engine with the call's name and the module's code.

**B4. A tick of the page**, with the controls `T` (205 K to 690 K), `p` (1e-3 atm to 6e4 atm), `g` (0 or more),
the tilts `tx`, `ty` (−60° to 60°), `faces` (all, top, floor, wall, none) and the shove `q`:

```
dt ← f_dt()
if pamb ≠ p:   w ← log10(p/pamb);  lim ← 0.2·dt
               pamb ← abs(w) ≤ lim ? p : pamb·10^(sign(w)·lim);  f_medium(pamb)
for each face s:  kind ← 1 where faces holds s, else 0;  Ts ← kind = 1 ? T : 0
               if (kind, Ts) is not what the module was last told:  f_face(s, kind, Ts)
gz ← g·cos(tx)·cos(ty) − q[2], and 0 unless over 0
gx ← g·sin(tx) + q[0] + 0;   gy ← q[1] − g·cos(tx)·sin(ty) + 0
if gz is not what the module was last told:  f_pull(gz)
if (gx, gy) is not:                          f_push(gx, gy)
f_ticks(1)
if q is not (0, 0, 0):  q ← q·exp(−dt/1.5), and a part under 1e-4 in size ← 0
```

`+ 0` makes a zero positive, so a level cube is told `(0, 0)` and the digest is the scripts'. A shove adds to `q`,
and each of its parts is kept within 12 m/s² (the page's unit is 0.3 m/s²). `wall` is the side x−.

**B5. What the page reads.** From `f_base()`: the kept arrays `T`, `PT`, `PHI`, `FL`, `FI`, `FV`, `XV`, `XI` as
doubles, `ST`, `SET`, `ICE` as bytes, `M` as pairs of 32-bit words, at the offsets of `briefs/FLOW.md` B1; the
words `offc`, `c2max` and `pmax` (B2). By call: `f_time`, `f_dt`, `f_count`, `f_acc`, `f_book`, `f_digest`. The
page's numbers keep their names: among them `left` (the mass kept over the mass at the start), `out` and `lid`
(accounts 0 and 2), `guardHeat` (account 6), each face's heat (accounts 7 to 12, the top's less account 13, the
lid's), `gap` (the energy's ledger, joules) and `ledgers` (the five, in the kernel's units), `off`, `isoFail`,
`bad`, `neg` (the composites whose mass is under 0), `guards`. A face's power is its heat's change over the
cube's time since the page last asked.

**B6. The lines.** `scan(p)`: `p_lens(p, 0)` gives the temperature where steam meets the dense phase (`OUT[0]`),
`p_lens(p, 1)` the one where ice meets the liquid and the heat of melting, `abs((OUT[12] + p·OUT[9]) − (OUT[11] +
p·OUT[8]))`. Under the triple point's pressure no ice stands beside the liquid, and the melting line is the
triple point's own, read from the sheet's bytes. The vapour's pressure at a temperature: `scan` at 57 pressures
from 1e-3 atm to 21.9 MPa, once, and the answer straight between two of them in `1/T` and `ln p`. The zoom's row
at a pressure: the melting lens's two phases by `p_phase`, each one's heat over 10 K on its own side by `p_tp`
and `p_tph` (5 K and 2 K where another phase is nearer; with none, the flow's own 2100 and 4186 J/kg/K), and the
flow's conduction, 2.2 and 0.6 W/m/K.

**B7. The loop.** While not paused, not stopped and the cube's time is under the goal: ticks for at most `slice`
milliseconds (12), then the messages. After the ticks the engine reads the counts: where `bad > 0` or `neg > 0`
it stops, posts `{ t: 'error', … }` and ticks no more until `reset`. A picture goes out at most every 66 ms when
the page has handed back a pair of buffers. `rate` is the cube's seconds a second of the wall clock, smoothed
over a few seconds; `asked` the same of what the page asked.

**B8. The messages.** `add { dt }`: `goal ← goal + dt`, and `goal ← time + max(0.25, 2·dt)` where it is past
that. `pause { on }`. `set { tempK, pressAtm, gravG, tiltXDeg, tiltYDeg, faces }`. `shove { ax, ay, az }`.
`reset { T, n }`: a fresh pool (B3), of a new side where `n` is given; `goal ← 0`. `cells { id }`: every
composite as it stands, for the zoom, with the fields the zoom has now. `buf { a, b }`. New: `state { id }` is
answered `{ t: 'state', id, digest, time, ticks, goal, counts, ledgers, s }`: the module's digest as 16 hex digits,
and `s`, the numbers a picture carries, taken at that moment with no picture made. The numbers carry `pools`, the
count of pools laid since the engine started: the page counts its own asks for a fresh pool, and reads a scene's
step only from numbers of the pool it last asked for. `seed` is gone.

**B9. The scenes** (`cube-scenes.js`, read by the page and by its check). Each is a list of steps; a step sets
`faces`, `T` and, where it has one, `p`:

| scene | steps |
|---|---|
| water | all faces 300 K, 1 atm |
| freeze | top 213 K |
| boil | floor 640 K, 1 atm |
| triple | all 300 K, 1 atm, until *cool*; top 213 K until *ice*; all 273.16 K, 0.006 atm |
| ice VI | all 305 K, 12,000 atm |
| ice VII | all 300 K, 50,000 atm, until *pressed*; all 440 K |
| one fluid | all 300 K, 260 atm, until *pressed*; all 665 K |

*pressed*: the medium stands at the pressure the engine was set. *cool*: pressed, and the warmest composite under
305 K. *ice*: 15% of the water's mass is ice. The page moves to the next step when a picture's numbers meet the
condition, and only numbers taken with the step's own controls in place are asked (`stepArrived`): a picture that
was on its way when the button was pressed carries the controls before. A hand on the faces, on their
temperature or on the pressure ends the scene; gravity and tilt are no scene's, and a scene goes on under them. On
the page of two waters `goesOn` (`docs/water-cube/own-scenes.js`) says which scenes go on from the cube as it stands.
Every other one sends `reset` before its first step.

**B10. The page.** `index.html`: the module fetched beside the sheet; the scenes from `cube-scenes.js`; the
"Chill a spot" button and its rule gone; the side's choices 9, 15, 18 and 27; the count of reads off the sheet
and the ledgers in the numbers' panel; the stop's words; the words that called the engine a prototype. Captions
are middle-school English.

## 5. Done when

`node docs/water-cube/smoke.mjs` holds on every line, the planted faults of `t_smoke_plants.mjs` are each caught
on the line they belong to, and the long walk is read. The check's lines 1, 2, 5, 7 and 8 stand as they are. New
or changed, each run through the messages the page sends:

| test | green iff |
|---|---|
| K1 the module | `docs/water-cube/kernel_s5f.wasm` is `engine/kernel/kernel_s5f.wasm`, byte for byte, with the size and the sha256 `cube-engine.js` names; every call the engine makes is one of its exports |
| K2 the engine | `walk-engine.js` is what its sources build, and its sources are `cube_k.mjs`, `cube_fields.mjs` and `page/walk_worker_tail.js` |
| K3 the start | a fresh pool's digest is the pin after `settle`: `rest9`'s at 9 a side, `wave15`'s at 15 (`engine/kernel/pins5f.json`) |
| K4 the pinned scenes | at 9 a side the top face at 213 K to 30, 60, 90, 120 s, then the floor at 640 K to 150, 180, 210 s: each digest is `freeze9`'s pin; the floor at 640 K to 90, 120, 150 s: `boil9`'s |
| K5 only the calls | every call that changes the water is recorded as the engine makes it, over a run that moves every control (pressure down and up, a tilt, a gravity, a shove, each choice of faces, a reset); the same calls made on a fresh module give the engine's digest |
| K6 the faces | no face held, slider at 213 K, 40 s: no ice and no heat through any face; the top held: over 20% ice (47.1%), heat out through the top and through no other, the water at the top colder than at the floor; in both the five ledgers read 0, all the water is kept and no read left the sheet; with the top face at 205 K, the lowest the engine takes and under the cold guard, 180 s: the guard has acted, its heat is booked apart, and the coldest composite reads nearer the guard's 208 K than the face's 205 K (207.96 K) |
| K7 the scenes | each scene of `cube-scenes.js` from a fresh pool at 9 a side, by its own steps and the page's own rule for a step's end: the triple scene has a step that ends on ice, by its own rule (15.7% at 11 s), and 60 s after its last step the ice is over half of what that step made (11.7%) with ice, liquid and steam together in a composite (97 of them); ice VI at 200 s: over 99.9% of the water is ice and every composite's ice is ice VI; ice VII 40 s after its last step: the same with ice VII, within 0.1 K of 440 K; one fluid 150 s after its last step: one phase in every composite and no steam beside a liquid; in each, no amount refused, no read off the sheet, the ledgers 0; and a step is not over by numbers taken under other controls: a fresh pool's numbers end the triple scene's first step and do not end ice VII's first |
| K8 the walk | the scenes in the order water, freeze, boil, triple, ice VI, ice VII, one fluid, water at 9 a side, 90 s each: no amount refused, no mass under 0, no read off the sheet, the ledgers 0 at each scene's end |
| K9 the stop | on a module whose count of refused amounts reads 1 from its 50th tick, the engine posts the error, the cube's time stands, and a `reset` starts it again; on one whose count of reads off the sheet reads 3, the engine runs on and its numbers show 3 |
| K10 the lines | the boiling and the melting temperature the engine reports at 1 atm and at 12,000 atm are `p_lens`'s on a fresh module, to the bit |
| K11 the zoom | the check's lines 6 and 8, which start the zoom from the engine's cells, hold on the kernel's cells |

Lines 3 and 4 of the check become K2 and K6. K5 and K9 wrap the module's exports where the engine instantiates
it; the engine's text is the published one. Where a step waits for an end, the check runs a second of the cube at
a time and asks the page's rule with the numbers of `state`; every other line reads the numbers a picture carries.

**The long walk** (`pk/t_walk.mjs`, outside the gate): K8's order and the second order of §2, at 15 and at 18 a
side. Green iff no amount is refused and no mass is under 0. The reads off the sheet and the guards are reported.

**The planted faults.** The check's sixty stand where their line stands; the three that planted the prototype's
sources are planted in `cube_k.mjs`. New, each caught by the line named: a byte of the page's module changed
(K1); another digest named for it (K1); the engine calling an export the module does not have (K1); a source
changed and the engine not built again (K2); the pool laid 0.45 of the box deep (K3); the settle of 299 steps
(K3); the level push told as `-0` (K3, K4); heat's clock 2.5e10 (K4); a tick of `f_tick(f_dt()*1.0001)` (K4);
the held top face told as the floor (K4, K6); every face held where none is chosen (K6); the guards not set
(K6: the cold guard); the mass read from its low word alone (K6: the water kept); the engine writing a
composite's energy in memory (K5); the medium moved at 0.4 decades a second (K7: ice VII's pressure stands at
another second); the medium set at once (K8); the triple scene without its ice step (K7); a step that waits for
ice over at once (K7); a step's end read from numbers taken under other controls (K7); the stop not made (K9);
a read off the sheet stopping the engine (K9); `p_lens`'s two modes exchanged (K10). The first run of the faults
left two uncaught, and each was a missing test: the guards never act in the page's own range at 9 a side, so K6
gained the cold guard's line; and the triple scene's line did not ask that its ice step ended by its own rule.
One fault no line of the gate catches at 9 a side is named and not planted: the one fluid heated before it is
pressed reads clean at 9 either way, and its evidence is §2's table at 15 and 27. The page's own script runs in
no test of the gate, which has no browser: `pk/t_browser.cjs` runs the page in Chromium (the scenes by their
buttons, a hand on a slider, the fresh pool at 27 a side) and `pk/t_browser_zoom.sh` plays each scene and flies
into its ice, water, steam or air down to the molecules, both outside the gate and with no planted fault.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| a fresh pool's digest at 9 and at 15 a side, through the messages | the pins (the scratch run, by the class) | the pins (K3) | the build stops |
| the ten records of `freeze9` and `boil9` through the messages, with pictures going out | the pins | the pins (K4) | the build stops |
| each scene at 15 a side through the messages with pictures, the worst window of 10 s | 0.15 to 0.4 of the water's time: 0.108 to 0.301 by the class, and a picture's work on top | under the water's time at the page's first side | the page shows its rate, and the result says which scene |
| the same at 18 and at 27 | 0.3 to 0.7; 1.1 to 2.5 | none | reported |
| a picture's work (the mass, the numbers, the two fields) at 15 and at 27 | 3 ms to 8 ms, an estimate | none | reported |
| the long walk at 15 and at 18 | no amount refused (the scratch run) | none refused, no mass under 0 | the side leaves the page |
| the check's wall time | 16 s now; 45 s, an estimate | none | reported |
| the page's bytes over the wire, the module with them | 117,268 more | none | reported |

## 7. Tasks

1. `cube_k.mjs` as B3 to B6; `page/walk_worker_tail.js` as B2, B7 and B8; `page/build_engine.mjs`;
   `docs/water-cube/walk-engine.js` built.
2. `docs/water-cube/cube-engine.js` (the module's name, `init` with its bytes, `state`, no `seedIce`);
   `cube-scenes.js`; `index.html` as B10; `kernel_s5f.wasm` copied.
3. `docs/water-cube/smoke.mjs`: K1 to K11.
4. `t_smoke_plants.mjs`: the sixty moved where their source moved, and the new ones; one run of all.
5. `pk/`: the long walk (by the class, `t_walk.mjs`), the cost through the messages (`t_msg_cost.mjs`), the page
   in a browser (`t_browser.cjs`, `t_browser_zoom.sh`), and their logs.
6. `page/single.mjs` with the module; the page looked at in a browser here (Chromium), each scene and the zoom.
7. Ship: `engine/kernel/PAGE_RESULTS.md`; the register's `page.water_cube`; `BUILD_MODE.md`, `README.md` and
   `CAMPAIGNS.md` in place; the cube port's README; the CI block's words; a pull request to main on the research
   lead's word.
