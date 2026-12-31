# Brief 49: things that melt, burn and break

A draft for the research lead's word. Nothing of it is built. Build mode (the research lead's word of 2026-12-23). On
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

1. **A new tier, S8b.** S8a stays pinned byte for byte and its page keeps running on it until S8b ships. S8b forks S8a's
   fragments. The referee `holon-splash-ref` gets the same fork.
2. **A thing is a piece.** The 24 hard things go: every thing is a piece of solid parcels of its stuff, laid by the brush
   from its shape. A nickel ball of the middle size is 195 parcels at 8 a cell and the anvil 105. The record of a parcel
   gets a stuff (4 bits), and the law's table (B3) one row a stuff: weight, three heats, the heats of melting and boiling,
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
| each stuff's melting, boiling, kindling and burning numbers | read off the sources B11 names, each with its page, before any is typed | the stuff keeps B11's cap until it is read |
| a step on a phone | 16.7 ms | half the parcels |

## 5. Done when

The referee's laws hold for pieces of every stuff (S8a's twelve, with the things' laws read on pieces); the module equals
the referee to the bit on S8a's scripts made anew for S8b and on rough play; S8a's pins stand byte for byte; the books
close on every record; the cost is under its bar on a quiet machine; every test has its planted fault; the page plays
every dare on S8b and its own test passes.

## 6. Tasks

1. The rulings of §3.
2. The numbers of each stuff, read and cited.
3. The referee: the parcel's stuff, the law's table by stuff, pieces of any stuff, melting and boiling by stuff, burning,
   the break by stuff; its laws and rough play.
4. The module's fragments by hand, call by call against the referee: `00_memory`, `20_setup`, `30_pieces`, `33_splat`,
   `37_mark`, `62_crack`, `64_warm`, `65_change`, `66_part`, `90_reads`.
5. Scripts, pins, gate, the step's timer, the planted faults.
6. The page on S8b: things laid as pieces, the slider freed, the picture of a stuff's liquid and of fire, the dares.
7. Results, the register's statement, `CAMPAIGNS.md`, the CI block.
