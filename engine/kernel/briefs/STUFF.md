# Brief 49: things that melt, burn and break

The research lead's rulings are in §3. The build began on 2026-12-31, and §6 says how far it is. Build mode (the research lead's word of 2026-12-23). On
2026-12-30, with brief 47's game live, the research lead asked that what was done for the planets be done "with the other
objects, they should all be able to be at any temp, melt, burn, destroyed, etc... on the kernel". This file says what that
is on the kernel, what it stands on, what has to be ruled before the build, and the tasks.

## 1. What it does

In tier S8a a thing is a hard shape with one temperature. It never changes: brief 47 lists "things that bend, break, burn or
melt" under what is not in it, and the page stops each stuff below the heat at which it would (B11's last column). In this
tier a thing is parcels of its stuff, as B13's planets are parcels of rock, and the kernel's own calls carry them:

- **Any temperature.** The slider goes as far as the tier's heat holds, and no stuff stops it.
- **Melt.** A solid parcel that holds its stuff's heat of melting is liquid of that stuff: it leaves its piece, flows, sinks
  or floats by its weight, and gives its heat to the water. Cold, it is solid again and joins a piece.
- **Boil.** Liquid past its boiling heat is gas, as steam is now.
- **Burn.** A parcel of a stuff that burns (oak, cork, rubber, foam, plastic), over its kindling heat and with an open face
  to the air, gives its heat of burning to its cell at its own pace and is gone: counted in the books, as steam that
  leaves at the top is counted now. Under water nothing burns.
- **Break.** A piece breaks at a blow as ice does now (call 12), each stuff with its own work and its own least speed.
- **Destroyed.** A piece that has lost its parcels is no more, and the books hold every one of them.

**The demo.** The same page: a gold ball in the blow torch runs as a drop, a duck thrown at 300 °C burns away on the water,
an oak raft burns down to the waterline, a glass ball shatters on the anvil, a nickel ball at 3,000 °C boils the pool.

## 2. Basis

| it stands on | where | its number |
|---|---|---|
| a rigid piece of parcels that melts parcel by parcel, breaks at a blow, comes apart and freezes together | S8a's ice: calls 0, 12, 15, 16 (brief 47, B6) | 39 pieces; the module equals the referee to the bit on 46 scripts |
| parcels of more than one weight in one equation for the pressure | S8a's froth and steam: a face's share times one over the density there (call 5) | a ball lies 1.21 cells deeper in water half full of air |
| a brush that lays parcels wherever a shape reaches | `w_fill`, the last shape | 65,536 parcels laid at a start |
| a planet as parcels that only the kernel's step moves, with heat, stuff and body kept under each parcel's name | brief 47, B13 | 17,130 parcels; 2.92 ms a step |
| every parcel and all heat counted after every call | `w_owed`, P5 | 0 on every record |

What it does not stand on: no result of the walk. The flow stays the declared model inside `TIERS.md`'s fence.

## 3. To be ruled before the build

Ruled on 2026-12-30, in the research lead's words: "destructible materials need the remainder of material types on the
kernel". So every stuff of the page's list is a stuff of the kernel, with its own row in the law's table, and item 2's
table is the build's and no choice any more.

Ruled on 2026-12-31: the research lead took items 1 and 3 to 6 "as recommended", and the build began that day.

| item | the ruling |
|---|---|
| 1 | a new tier, S8b, beside S8a, which stays pinned and runs the page until S8b ships |
| 3 | a hollow thing keeps a shell of solid parcels round air, and a boat with a hole in it sinks |
| 4 | every stuff breaks by the rule that ice has, in the first build |
| 5 | a parcel burns where it has an open face to the air, and nothing burns under water |
| 6 | the planets of B12 stay still solids, and B14's handing over stays |

1. **A new tier, S8b.** S8a stays pinned byte for byte and its page keeps running on it until S8b ships. S8b forks S8a's
   fragments. The referee `holon-splash-ref` gets the same fork.
2. **A thing is a piece.** The 24 hard things go: every thing is a piece of solid parcels of its stuff, laid by the brush
   from its shape. A nickel ball of the middle size is 195 parcels at 8 a cell and the anvil 105. A parcel's kind holds
   its state in its two low bits and its stuff in the four above them, so no record grows, and each stuff has one row: weight, three heats, the heats of melting and boiling,
   their two temperatures, kindling, the heat and the pace of burning, the work and the speed of a break.
3. **What a hollow thing is.** A duck, a tug and a boat float on walls 1.2 cells thick that keep the water out. As parcels
   those walls are a shell of solid parcels round air. Ruled here: whether a shell is kept (a boat with a hole in it
   sinks) or a hollow thing is one stuff of low weight, as the page has it now.
4. **How much breaks.** Ice breaks into 5 to 10 pieces about points thrown by the die, and no crack is computed (§3, item
   9). The same rule for every stuff, or metal that dents and does not break.
5. **Burning without air.** Air is empty here (§3, item 5). Ruled here: a burning parcel needs an open face and nothing
   else, and smoke is a puff like steam, or it is not drawn.
6. **The planets of B12.** A planet of B12 as a piece of rock is the same wish, and it does not fit: the Earth's ball of
   16 cells is 137,000 parcels at 8 a cell and 68,600 at 4, beside a sea of 46,000, and the tier holds 98,304. So B14's
   handing over stays, or the Earth's cell grows.

## 4. Numbers nobody has read

| number | its bar | if it is missed |
|---|---|---|
| a step of the pool with a boat, a raft, a ring and a duck as pieces, 45,000 parcels of water, on one core | S8a's 6 ms | hollow things as one light stuff; then fewer parcels a thing |
| a thing's depth in still water, as a piece | within 0.4 cell of Archimedes' depth, S8a's law | the piece's share of each face, as ice's is mended |
| the fall of a nickel ball as a piece against S8a's hard ball, from 20 cells | within 5% | the piece's sums in f64, as ice's are |
| the heat a gold ball gives the pool from 1,500 °C to the pool's heat | all of it in the books, `w_owed` at 0 | the heat's whole numbers widened; they hold 2³¹ now (B3) |
| each stuff's melting, boiling, kindling and burning numbers | read off the sources B11 names, each with its page | typed from memory of those handbooks on 2026-12-31 so that the referee has rows (`holon-stuff-ref/src/table.rs`); no row is read against its page, and the page ships with the rows read |
| a step on a phone | 16.7 ms | half the parcels |

## 5. Done when

The referee's laws hold for pieces of every stuff (S8a's twelve, with the things' laws read on pieces); the module equals
the referee to the bit on S8a's scripts made anew for S8b and on rough play; S8a's pins stand byte for byte; the books
close on every record; the cost is under its bar on a quiet machine; every test has its planted fault; the page plays
every dare on S8b and its own test passes.

## 6. How it is built, and how far it is

**The referee is built: `engine/crates/holon-stuff-ref`.** It is S8a's referee with these changes, and nothing else.

- **A parcel's kind** is its state (1 liquid, 2 solid, 3 gas) plus four times its stuff. Stuff 0 is water, so S8a's kinds
  1, 2 and 3 mean what they meant. No array is added.
- **A stuff's row** is sixteen numbers, set by `w_stuff(stuff, index, value)`: weight, the three heats, melting and boiling
  point, heat of melting and boiling, kindling heat, heat and pace of burning, the share of a fire's heat that stays, the
  work and least speed of a break, bounce and grip. Water's row is the law's own.
- **Heat** is a parcel's own, in whole numbers of one unit for all stuffs: joules for a kilogram of a parcel of water. A
  parcel of a stuff holds its heat capacity times its weight for a kelvin. So what one parcel loses another gets, whatever
  the two are made of.
- **Five numbers of the law are new.** 34, the unit of heat (256 at the start, S8a's; the page sets 16, and a parcel then
  holds 134 MJ, which is iron as gas at 6,000 K). 35, the hottest a parcel is laid (2,000 K; the page sets 6,000). 36, an
  open cell's glow, with which a cell also trades no more heat than its parcels hold for a kelvin. 37, a piece breaks on a
  piece. 38, what a parcel holds over the hottest goes to the air.
- **A piece** weighs what its parcels weigh, and takes bounce, grip and strength from the stuff of the highest number
  among them.
- **Fire** is in call 15: a parcel of a stuff that burns, at its kindling heat, in a cell with an open side, goes by the
  die at its stuff's pace. The share of its fire's heat that stays is the cell's. The books have two new lines: the fire's
  heat and the parcels burnt.

**Read on the referee, 2026-12-31** (`cargo test --release -p holon-stuff-ref`):

| what | read |
|---|---|
| a world of water alone against S8a's referee | the same bytes after each of 8,612 lines and 5,398 steps of S8a's 46 scripts |
| S8a's kernel by hand against this referee as WebAssembly, on the same scripts (`node kernel/gate8b.mjs kernel/kernel_s8a.wasm`) | the same after every line and step: the kernel by hand starts from S8a's fragments, and the gate that holds it is written |
| S8a's twelve laws and its rough play, on this referee | all hold |
| a parcel of every stuff laid between 20 and 6,000 K reads its heat back | within 0.5 K |
| a ball of cork, oak, plastic in still water, against Archimedes for its own parcels | 0.34, 0.00 and 0.02 cells off; the bar is 0.4 |
| a ball of nickel, gold, iron, granite, glass | rests on the floor, its middle 1.60 to 2.03 cells over it for a radius of 2.2 |
| gold in a torch of 1,700 K, then in the cold | 344 of 364 parcels liquid; 355 solid again, as loose bits and no piece |
| an oak block lit by a torch in air | 380 of 384 parcels burnt; the hottest left at 645 K |
| the same block at 700 K held under water | 0 burnt |
| a glass ball and an iron ball thrown at the floor at 70 cells a second | glass: 3 cracks, 5 pieces. iron: none |
| a nickel ball at 3,000 K in the pool | 214 parcels of steam at once, 388 gone by the top in ten seconds |
| rough play with every stuff, 36 worlds, 5,400 steps | the books close after every step |
| a step of 42,240 parcels of water and 2,664 in five pieces, the referee as WebAssembly | 22.4 ms; S8a's kernel by hand steps that water in 3.0 ms |

Each of the new laws has its planted fault in the test. Three things the reads show:

1. A heavy ball sinks 0.2 to 0.6 cell into the floor. The meeting of a piece is S8a's, made for ice.
2. A lattice ball has 624 parcels where its volume asks 589. The page lays a ball by its parcels' count.
3. The referee as WebAssembly is over the frame's 16.7 ms, so the page takes the kernel by hand, as `CLAUDE.md` rules.

**The kernel by hand is built: `engine/kernel/src_s8b/`, `kernel_s8b.wasm`** (114,605 bytes, 948 pages; `build_s8b.sh`). It
is S8a's fragments with these changes.

- **A parcel's state** is read from the two low bits of its kind wherever S8a read the kind.
- **`20_setup`** lays the stuffs' rows (`w_stuff`), the heat's line by stuff and a tool's two heats for every stuff.
- **`30_pieces`, `33_splat`, `37_mark`** weigh a parcel by its stuff and give a solid its stuff's room.
- **`64_warm` and `65_change`** keep S8a's code, four and sixteen parcels at once, for a world of water alone under S8a's
  law. Any other world takes a second path, one parcel at a time, in the referee's order; `65_change` ends with the fire.
- **`62_crack` and `66_part`** take the strength, the least speed and the still heat from the stuff.
- **Call 14 has two arrays of its own** in the referee and the kernel, a cell's heat for a kelvin and its open sides. The
  solve and the part keep theirs.

**Read on the kernel, 2026-12-31** (from `engine/kernel`):

| what | read |
|---|---|
| the kernel against the referee on S8a's 46 scripts (`node gate8b.mjs kernel_s8b.wasm`) | the same after each of 8,612 lines and 5,394 steps |
| the kernel against the referee on the 34 scripts of `scripts8b.txt` | the same after each of 6,053 lines and 6,029 steps |
| the kernel alone against the referee's pins (`node gate8b.mjs kernel_s8b.wasm --pins`, what CI runs) | ends on the pin of each of 34 scripts |
| planted faults in the fragments (`node plants8b.mjs`) | 44 of 44 caught |
| what the 34 scripts do | every stuff laid in every state; pieces float, sink, melt, set, boil and break; 1,199 parcels burn; 17 cracks; hard things trade heat with every stuff |
| a step of 46,080 parcels of water, S8a's kernel and this one | 2.20 ms and 2.23 ms |
| a step of that water with three pieces of 1,032 parcels under the page's law | 3.33 ms; the bar is 6 ms |

The step's time is read in Node on the build's machine. Nobody has read it on a phone.

**The page plays on it: `docs/water-game/kernel_s8b.wasm`**, the pinned module byte for byte. It departs from §3 in two ways, and
the research lead has not ruled on either. Item 2: a thing is not a piece from the start. Ruling 3: a hollow thing is a
shell only once it is parcels, and no test reads whether a boat with a hole in it sinks.

- **Where.** The garden, the pool, the breaking wave, the water planet, the Earth with its sea and Mars get the ten rows and
  the page's law. The ice moon keeps S8a's law, and a thing there stays hard and is thrown no hotter than its stuff stays hard.
- **Hard until it can change.** A thing is the hard shape it was while nothing can change it. It floats, rolls and is
  carried as before, and every dare plays as before.
- **Parcels when it can.** It is laid as parcels of its stuff when it is thrown hotter than its stuff melts or kindles,
  when it is of glass, or when the throw is hard enough to break it (the stuff's least speed and strength). A hard thing
  that the torch brings to that heat is handed over to parcels where it lies. The torch is at 1,700 K.
- **A whole piece is a thing still.** While a piece has all its parcels it is drawn as the thing and a finger takes it.
  Once it has lost one, its parcels are bits, each drawn as a small ball of its stuff, glowing by its heat; what burns is
  drawn as hot as a flame.
- **A hollow thing** is a shell: it gets the parcels its weight asks, the outermost ones.
- **The tools' heat** for a hard thing is scaled to the law's unit. Without that the wand cooled a boat sixteen times too
  fast.

**The cost.** Under the page's law the pool's step takes 1.67 times what it takes under S8a's law, about 3.7 ms where it
was 2.2 ms on the build's machine, because heat then goes one parcel at a time. Nobody has read it on a phone.

Read by the page's test on 2026-12-31 (`S8B_RESULTS.md`, "The page"): gold runs under the torch and sets again, oak burns
in the air and not under water, glass breaks and none of its parcels is lost, and the torch turns the pool's duck into
parcels of plastic in 0.6 s.

**The ground, ruled on 2026-12-31.** The research lead ruled that every object of the game can be destroyed, the water
planet's core among them. That takes ruling 5 back where the parcels fit, and is built so far:

- **The water planet.** Its core, its island and its grass are ground of a stuff: 1,568 and 1,452 parcels of granite and
  432 of cork, laid as pieces that stand fast (`w_anchor`, said at every step, as Mars says it for its ice). The world has
  the ten rows and the page's law, so a thing there is thrown at any heat. Ground is drawn as the solid it was until it
  has lost a parcel, and bit by bit after that. It stands fast while half of it is there. What is left is a loose piece.
- **The ice moon.** A black hole is on its tray. One that reaches the heart of rock hands the moon over to a world of
  parcels (`icyrock`), as the Earth and Mars are handed over: a ball of rock of 180 km, 5 cells of 36 km, that pulls with
  4.83 cells/s². That is a ball of 2,400 kg/m³; the density is typed from memory and nobody has read it. The sea and the
  ice stay behind.

**What nothing changes, and why.**

1. The rock of the Earth and of Mars under anything but a black hole. As parcels the hard Earth is 68,600 at the coarsest
   beside a sea of 46,000, and the kernel holds 98,304.
2. The garden's floor, the pool's basin and the beach. They stand on the floor of the kernel's box, and the box has no
   parcels under it.
3. A thing on the ice moon. Under the page's law a plate of its ice in the hand lost 57 of 167 parcels in a quarter of a
   minute, so that world keeps S8a's law. The Earth and Mars took the page's law on 2026-12-31 with every line of their
   tests green: a thing there melts, burns and breaks. Oak burns on Mars as on the Earth, and the real Mars has no air
   that feeds a fire; the research lead has not ruled on that.
4. The black hole, and the hot ground a blow leaves on a planet.

**The cost on the water planet.** Its step takes 1.65 times what it took with the ground as solids (10.5 ms and 6.4 ms
on the build's machine while the page's test ran beside it). Nobody has read it on a phone.

## 7. Tasks

1. The rulings of §3. Done.
2. The numbers of each stuff, read and cited. Typed from memory, unread.
3. Done on the referee: the parcel's stuff, the law's table by stuff, pieces of any stuff, melting and boiling by stuff, burning,
   the break by stuff; its laws and rough play.
4. Done: the module's fragments by hand, held to the referee after every line and step.
5. Done: scripts, pins, gate, the step's timer, the planted faults, the CI block.
6. Done, as a first stage: the page on S8b. Things are laid as pieces where they can change, the slider goes to 3,000 °C,
   and the picture draws a stuff's bits and what burns. No dare is new.
7. Done: results (`S8B_RESULTS.md`), the register's statements, `CAMPAIGNS.md`, the CI block.
