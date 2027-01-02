# Brief 47: a pool takes what is thrown into it

Build mode (the research lead's word of 2026-12-23). On 2026-12-29 the research lead asked for a phone game on the
water cube, with everything that the message of that day lists under "What the water cannot do yet", and with things of
other materials and temperatures. This file is the capability's basis, its exact build and its tests, and it is edited in
place as the build learns. The referee, the first four fragments of the kernel (the memory, the sums, the contact rounds,
the calls) and a first form of the game were written in the same session before this text stood, and the text was then
checked against them. A number "read on the referee" was read outside the tree, before the hand-written module stood.

## 1. What it does

Water of a pool's size is carried by parcels, and things are in it. A world is a box of up to 196,608 cells, each
10 cm wide. Up to 98,304 parcels carry the water, the ice and the steam. A parcel has a place, a speed, a heat in
whole numbers, a phase and a share of air. Up to 24 things made of balls and round-cornered boxes and up to 39 pieces of
ice move among them. One equation for the pressure holds the water, the things and the ice together, so a thing floats
as deep as its weight says, a ball that falls in throws a splash, and the splash pushes back.

**The list it answers.** The research lead's message of 2026-12-29, "Building a game on the water cube", names what the
cube's water cannot do. Each line has its answer here, read on the referee:

| the list | what is here | read |
|---|---|---|
| nothing solid floats in it or stands in its way | things that float, still solids, walls that move, all in the pressure's own equation | five balls and three crates lie within 0.27 cell of Archimedes' depth |
| no water is poured in or let out, and there is one closed box | a spout and a drain at any spot; each of the six sides closed or open; sixteen still solids that make a beach, a reef, a basin or the core of a planet | 839 parcels poured and 800 let out in 240 steps, beside 65,536 laid at the start, with every parcel and all heat counted after every call |
| heat goes through whole faces | four spots that heat or cool, and things with a temperature of their own | a cold spot freezes 6,517 parcels round a nickel ball on the floor, and the ice lifts it 3.2 cells |
| a cell is 105 m wide, so no wave curls over | a cell is 10 cm, and a wall that pushes makes the wave | over a reef 30 columns hold water over air over water at one moment |
| the water does not feel the froth | a parcel's air lightens its cell in the pressure's equation | a ball of half the water's weight lies 1.21 cells deeper in water that holds half its volume of air |
| a fresh pool is even to the last bit | a die lays each parcel a little off its place, so a fresh pool is not even; a host that throws the die first gets another pool | two starts of the die give two pools, and one start gives the same bits twice |

Beyond the list: ice that breaks where it is struck, melts through, comes apart and freezes together; hot things that
boil the water at their skin along the boiling curve, with a film of steam when they are red; a pull to a middle, so the
water closes round a core and is a planet. With a cell of 400 km and a second of ten minutes the same step carries the
Earth's sea under the Earth's own pull, and B12 has three worlds of that size. In a fourth, B13, the planets themselves are
parcels of rock and iron that only their own pull holds together.

- **The demo.** `docs/water-game/`, "Throw it in": eight worlds (a water planet, the Earth as rock round iron, the Earth with
  its sea, Mars, an ice moon, an ice garden, a pool, a breaker), fourteen things from a gold ball to a plastic duck at any
  temperature their stuff bears, at the Earth's sea and on Mars moons and a black hole beside them, at the Earth of rock
  moons, planets and a black hole in their place, four tools (a freezing wand, a blow torch, a tap, a sponge) and thirty-seven
  dares.
- **Exports.** `w_begin`, `w_law`, `w_pull`, `w_world`, `w_part`, `w_lay`, `w_fill`, `w_put`, `w_anchor`, `w_thing`,
  `w_heat`, `w_turn`, `w_drive`, `w_shove`, `w_lose`, `w_tool`, `w_pour`, `w_drain`, `w_step`, `w_call`; the readings
  `w_free`, `w_owed`, `w_look`, `w_at`, `w_num`.
- **The module.** `kernel_s8a.wasm`, tier S8a: hand-written fragments of its own in `src_s8a/`, a memory of its own of 922
  pages, no import. No older fragment is in it, and no older module changes. The name is this tier's alone: the last tier
  before it is S6a, and in `engine/SCAFFOLD.md` step S7 is the one zoom and step S8 the pages, which this is not.
- **What it hands up.** The parcels in 8 bytes each for a picture, the movers' records, the meetings and the blows for
  sound, and a book of every parcel and all heat.

Not in it: the skin's pull of water (surface tension) and its stickiness; sound and squeezing, since water keeps its
volume here; wind and the push of trapped air, since air is empty space at no pressure; things that bend, break, burn or
melt; salt. The flow is a declared model inside `TIERS.md`'s fence, as brief 4's flow is, and no result of the walk. The
kernel's own water lends it the temperatures and the heats of melting and boiling, and nothing of its motion.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| Why brief 4's flow does not carry a pool of this size: its tick is held by the speed of sound | a pool 16 m long runs at 0.199 of real time at 15 cells a side and at 0.058 at 27, on one core of this machine | `FLOW.md` §2, the tick's rule; read with `kernel_s6a.wasm` outside the tree |
| Integer sums have no order and compose exactly: heat moves as whole numbers from one holder to another or to a named account | bound 0 | `ScenePopulation.lean`, `pop_comp`; `FLOW.md` §3, items 1 and 2 |
| Real water at 1 atm, read off its sheet by the kernel's reader | melts at 273.152 K with 333,426 J/kg, boils at 373.125 K with 2,256,470 J/kg; 1,902, 4,191 and 1,994 J/kg/K for ice, liquid and steam; ice at 0.91687 of the liquid's density | `kernel_s6a.wasm` on `docs/water-cube/sheet5.bin` |
| The kernel's own water, the same way | melts at 268.563 K with 314,048 J/kg, boils at 374.304 K with 2,241,358 J/kg; 2,191, 3,910 and 1,910 J/kg/K; ice at 0.89503 | the same module on `sheet5v.bin` |
| The boiling curve: bubbles, a peak, a fall, a film | the peak carries 1.11 MW/m² (Zuber) to 1.26 (a wide plate) at about 25 K over the boil; the film carries 0.23 MW/m² at a wall of 1,200 K | the sources of `PRIOR_ART.md` C126 |
| What things are made of: weight, heat, glow, bounce | §4, B11 | handbooks named there |
| The large worlds: size, mass, the pull at the ground, a year's sunshine | §4, B12 and B13 | NASA's planetary fact sheets |
| `TIERS.md` fences the cube's dynamics until the rungs beneath certify | none | `TIERS.md`; `BUILD_MODE.md` §10 |

No theorem of the spine speaks of a pool's motion, and this brief claims none.

**What is whose.** Parcels over a fixed grid are Harlow's (1957, 1964), and the staggered grid is Harlow and Welch's (1965).
The change of speed handed to the parcel is Brackbill and Ruppel's FLIP (1986), used for water in pictures by Zhu and Bridson
(2005). The projection is Chorin's (1968). The surface inside a cell is Gibou, Fedkiw, Cheng and Kang's (2002), after the
ghost fluid of Fedkiw and coauthors (1999). Conjugate gradients are Hestenes and Stiefel's (1952). Solids in the pressure's
equation are Batty, Bertails and Bridson's (2007), and the open share of a face is Ng, Min and Gibou's (2009). The second
solve for the volume follows Kugelstadt and coauthors (2019). Ice as parcels that move as one is Koshizuka, Nobe and Oka's
passively moving solid (1998). Contacts by impulses are Mirtich and Canny's (1995) and Catto's (2005). Pieces about the
nearest seed are Voronoi's cells (1908), laid at the blow as in Müller, Chentanez and Kim (2013). The boiling curve is
Nukiyama's (1934), and the film is Leidenfrost's (1756). The width of a moon's hole is the law of Collins, Melosh and Marcus
(2005). Planets of particles that meet under their own pull are Benz, Slattery and Cameron's (1986), and the distance at which
one tears another is Roche's (1849). The full rows are `PRIOR_ART.md` C117 to C131 and C134 to C139. None of it is called new
here.

**The arithmetic that sizes it.** A cell is 0.1 m, so a cell of water weighs 1 kg, the Earth's pull is 98 cells/s², and
a unit of work, a cell of water times a cell a second squared, is 0.01 J. A step is 1/60 s, a frame of a phone's screen.
Water 1 m deep carries its long waves at 31 cells/s, half a cell a step. The fastest thing goes 300 cells/s, 30 m/s, and
moves 5 cells a step. A parcel's heat counts 1/256 J/kg in 32 bits, which hold 8.39 MJ/kg either way; a parcel's heat runs
from −0.85 MJ/kg at 20 K to 5.93 at 2,000 K. The largest pool that a phone's frame holds is set by the time of a step. The
frame lasts 16.7 ms and the picture is drawn beside it, so the step has the frame to itself on one of the phone's cores.
Taking a phone's core at two fifths of this machine's speed gives 6.7 ms here, and the bar in §6 is 6 ms.

**How fast heat runs.** Water's heats and temperatures are real, and heat's clock is not. A thing's skin gives still water
600 J/kg/K/s over a layer of 0.8 cell, which is 48,000 W/m²/K. A real ball 20 cm across at rest gives 226 to 1,130 W/m²/K
when it is 1 to 50 K warmer than the water. At the peak of the boil the skin gives 11.5 MW/m², ten times the real peak. Under
the film at a wall of 1,200 K it gives 19 MW/m², 80 times the real film in boiling water. Neighbouring cells trade heat 1,700
times faster than still water conducts it at 8 parcels a cell and 3,300 times at 4, which stands for stirring finer than a
cell. So a ball of red-hot nickel cools in seconds and not in minutes: one of radius 1.8 cells at 1,000 °C comes to 127 °C in
18 s in the game's pool. A ball that conducts inside, with the handbooks' curve at its skin, takes 631 s in water at 25 °C,
34 times as long. The page says so in one line.

**What is read on the referee** (`tests/laws.rs`; a cell is 10 cm):

| what | read | theory |
|---|---|---|
| a ball of radius 3 cells and 0.24, 0.5, 0.7, 0.917 of water's weight: how deep it lies | 1.87, 2.98, 3.82, 4.96 cells | Archimedes: 1.91, 3.00, 3.82, 4.94 |
| a ball of radius 1.5 and 0.5 | 1.46 | 1.50 |
| a crate 6 by 6 by 4 cells of 0.3, 0.6, 0.917 | 1.07, 2.14, 3.71 | 1.20, 2.40, 3.67 |
| a block of ice 6 high of 4,800 parcels | 5.95 | 5.50 |
| the first fall of a sunk ball of 2.7 and of 8.9 | 54.2 and 83.6 cells/s² | 52.1 and 82.4: the ball carries half its water with it |
| the fastest parcel of a pool after 3 s of rest | 0.44 cells/s | 0 |
| the flow left over in a cell of water, root mean square, at worst in 60 steps | 0.0299 cells/s | 0; the solve stops at 0.03 |
| a globe of water 5 cells deep round a core of 9, laid off its middle: the time of a swing | 3.06 s | potential flow: 2.95 s |
| a cap of water let go on that globe: when its crest passes 50, 90 and 150 degrees, and how high it stands at the far side | 0.67, 1.20 and 2.05 s; 1.88 cells, against 0.97 halfway | a ring of waves gathers again at the far side |
| a hard ball of iron at 15 m/s on a pillar of ice | 13 pieces in 4 blows | |
| a wave from a wall that moves 1.8 m in 1.32 s, on the breaker's reef; read on the module by `players.mjs --waves` | let go at 31 moments of the first 1.5 s: 61 to 80 columns that overhang, 70 in the middle; 3,887 to 3,947 of 37,143 parcels have left by the open beach 5.5 s after it, 3,919 in the middle | |
| milliseconds a step on one core, the referee compiled to WebAssembly, read before the module was written | 23.5 for 98,304 parcels; 15.5 for a planet of 61,696; 4.9 for ice of 22,052 | |

## 3. Choices made here

1. **The law runs in f32, in lanes of four.** It is the first tier whose law does. A place in a world of 128 cells is
   held to 1/131,072 of a cell, half the memory is moved, and four numbers go at once. The bits are fixed by one order of
   every sum (B1), so the referee and the module agree to the last one.
2. **A cell is 10 cm and a step is 1/60 s.** A machine that is behind plays slower. The step is never made longer.
3. **Water keeps its volume.** The pressure is found anew each step by one equation, and no sound runs. That frees the step
   from the speed of sound, which is what brief 4's flow pays for at this size.
4. **A parcel keeps 0.97 of its own speed** and takes 0.03 of the grid's. The share is declared, and it is all the
   friction the open water has.
5. **Air is empty.** It has no weight and no pressure, so a cup pushed down upside down fills. A boat floats because its
   walls are real and keep the water out: they are at least 1.2 cells thick.
6. **A cell holds 8 parcels, or 4 in a wide world.** The pool and the breaker take 4.
7. **Heat's clock runs fast** (§2), so that a player sees a ball cool and a pond freeze. The curve keeps its shape: where
   bubbles start, where the peak stands, where the film takes over.
8. **A puff of steam takes the room of three parcels**, where real steam takes 1,600 times its water's. It weighs a
   fiftieth of a parcel in the pressure's equation and climbs at 9 cells/s in water and 12 in air.
9. **Ice breaks at a blow of 400 J** that comes at 2.5 m/s or faster. Real ice breaks sooner. At 400 J a small ball leaves
   a mark and a heavy one shatters, and both are worth throwing. No crack is computed: a few points are thrown by the die
   round the blow and each parcel near it goes with its nearest point.
10. **A blow's kick is not taken from the ball.** The parcels of the pieces fly apart at up to 4.8 cells/s and the
    chips at up to 18. The books count parcels and heat, and no book counts momentum there.
11. **Ice is 39 pieces at most**, and less than 12 parcels of it is slush, which goes with the water.
12. **A cold thing freezes in** when ice touches 35% of its skin, and comes free at 5% or when it is 3 K over melting.
13. **A thing thinner than 5 cells can be passed by the fastest ball**, since places are looked at once a step. So the page
    makes two half steps while anything flies farther than 1.6 cells in one.
14. **Numbers with no source** are chosen and named: the bounce of nickel, gold and foam; the glow of cork; the hollow plastic
    of the duck, the tug and the boat, its weight, 0.35 of water's, its heat, its glow and its bounce; foam at 0.05, where
    real foam weighs 0.02; gold's glow at 0.2, between the 0.03 of polished gold and the 0.47 of gold that is not.
15. **The referee is a crate of its own**, `engine/crates/holon-splash-ref`, with no dependency. The older referees share
    one crate, and nothing of theirs is used here.
16. **The page is a game that cites the record.** It ships its own copy of the module and is held to the module's digest,
    as the water cube is.
17. **The tier forks no older kernel.** None of them carries parcels, so there is no text to fork and no page to share. It
    joins the others by digest: `pins8a.sha256` names its bytes, the page's copy is held to them, and the page's test reads
    the numbers of water that it uses off the two sheets with `kernel_s6a.wasm`.
18. **An address stands as a number in the load or the store that uses it**, in its offset or as its constant. `map8a.mjs`
    and the comments of `00_memory.wat` hold the one list of them, and test P2 holds the two to each other and to the module.
19. **A world as large as a planet needs no new kernel.** The kernel counts in cells and seconds, and what a cell and a second
    stand for is the page's to say. What the kernel does not know, such as the pull of a moon, a page's rule writes into the
    speeds before a step (B12). The sea of the Earth is 1,100 km deep there, a hundred times too deep, so that it has cells
    enough to make waves, and mountains stand far too high, so that they are seen.

What is the research lead's: the name "Throw it in" and the folder; which water the page starts with, real water here with
the kernel's own as a choice; whether and when the page is published; every word in a root document.

## 4. The build, precisely

The referee's source is the law to its last rounding: `state.rs` (the world, the records, the small sums), `flow.rs`
(the water), `body.rs` (things), `ice.rs`, `heat.rs`. This part says what each piece does and in what order. Where the text
and the source differ, the text is mended.

### B1. Arithmetic

- Every number of the law is an f32, but for the sums over a piece of ice (f64), a thing's heat (i64, divided as f64) and
  the clock (f64). A sum is made in the order that is written, and `a·b + c·d` is two products and one sum, with no fused
  step.
- `mx(a, b)` is `b` when `a < b` and else `a`; `mn(a, b)` is `b` when `b < a` and else `a`. They are `f32x4.pmax` and
  `f32x4.pmin`, so signed zeros agree. `cl(x, a, b) = mn(mx(x, a), b)`.
- A float becomes a whole number by cutting its fraction off, held to the type's ends (`trunc_sat`).
- `dot(a, b) = (a₀b₀ + a₁b₁) + a₂b₂`. A dot product over the cells of water keeps four sums, one a lane, and adds them as
  `(s₀ + s₁) + (s₂ + s₃)`.
- The die is Marsaglia's xorshift of 32 bits (13, 17, 5) from `0x2545F491`; a throw is its upper 24 bits over 2²⁴.
- Fixed-width `v128` alone: no relaxed lanes, no bulk memory, no threads, no reference types, no import.

### B2. The grid and the memory

A world has `nx` by `ny` by `nz` cells, 8 to 128 a side, `nx` a multiple of 4. Two cells on every side are a margin, so the
floor stands at `z = 2`. The cell of a place is `c = i + nx·j + sz·k`, `sz = nx·ny`, and a face belongs to the cell above it.
Each side is closed or open by a bit: 1 for −x, 2 for +x, 4 for −y, 8 for +y, 16 for the floor, 32 for the top. What reaches
an open side is gone and counted.

The memory is 922 pages, 60 MB, and never grows. `map8a.mjs` lists every array with its address, and `00_memory.wat` holds
the same list. The numbers of the state stand from 0x400, the law from 0x4c0, the books at 0x580, the tools at 0x600, the
movers at 0x8000, the shapes at 0xe000, the parcels from 0x214000 with room for one copy of them, and the arrays of cells
from 0xab5040. Each large array starts 0x140 bytes later in its page than the one before, so that they do not push one
another out of the cache. 0x1d000 to 0x24000 is working room that no call reads from another.

| most of | number | | |
|---|---|---|---|
| cells | 196,608 | parcels | 98,304 |
| things, pieces of ice | 24, 39 | covered faces | 32,768 |
| still solids | 16 | meetings | 512 |
| shapes, parts of one | 16, 8 | meetings of a piece of ice | 128 |
| spots that heat or cool | 4 | blows in a step | 8 |

### B3. The numbers of the law

`w_law(k, v)` sets number `k`. One cell a second is 0.1 m/s.

| k | default | what it is |
|---|---|---|
| 0 | 0.97 | the share of its own speed that a parcel keeps |
| 1, 2 | 0.03, 80 | the pressure stops at this spread in cells a second, or after this many rounds |
| 3, 4 | 12, 0.5 | rounds of the volume's solve; the share of the error it mends in a step |
| 5, 6 | 273.15, 373.12 K | melting and boiling |
| 7, 8, 9 | 2050, 4200, 2000 J/kg/K | ice, liquid, steam |
| 10, 11 | 333,400, 2,256,500 J/kg | melting and boiling |
| 12 | 1.0905 | the room ice takes, over the liquid's |
| 13, 14 | 800, 1200 J/kg/K/s | heat between neighbouring cells, of one parcel's weight and shared by the cell's; and among the parcels of one |
| 15, 16 | 8 J/kg/K/s, 293 K | heat to the air through an open face, of one parcel's weight and shared by the cell's; and the air |
| 17, 18 | 600 J/kg/K/s, 4 | a thing's skin to still water; to ice, times that |
| 19, 30 | 40,000, 25 | the blow that breaks ice: its work, and its least speed |
| 20, 21, 22 | 0.7, 6, 1.2 | froth: the air a blow beats in, the blow that beats none, how fast air leaves, a second |
| 23 | 4·10⁻⁶ /K² | the liquid swells as the square of its distance from 4 K over melting |
| 24, 25, 26 | 3, 9, 12 | a bubble's room in parcels; how fast a bubble climbs, and a cloud |
| 27, 28 | 9000 J/kg/K/s, 260,000 J/kg/s | steam's heat to water, and to air |
| 29 | 0.3 | a parcel with less water round it than this flies on its own |
| 31, 32 | 0.12, 0.1 | ice's friction and bounce |
| 33 | 8·10⁻⁹ /K³ | a hot thing's glow over what still air takes |

Real water's numbers and the kernel's own (§2) are set by the host before anything is laid. Heat is held in 32 bits, so
law 8 times the way from melting to the boil and law 11, each times 256, stay under 2³¹ together.

### B4. The records

`00_memory.wat` gives each field's byte. A **mover** (384 bytes) is a thing, a piece of ice or the world (number 0): place and
the radius that holds it; speed and one over its mass; spin and mass; its turn as four numbers and as rows; one over its
inertia in the world; bounce, friction; heat for a kelvin, to still air, held, and gathered for steam; whether it is there,
whether it moves as it is told, its shape, the piece it is frozen into, its parcels, whether it stands fast; the wet share of
its skin. Things are 1 to 24 and pieces of ice 25 to 63. A **part** (32 bytes) is a ball, a box with round edges, or a half
space given by a point of its skin and the way out. A **shape** (272) is up to eight parts about its own middle of mass; the
last shape is the brush that `w_fill` lays with. A **meeting** (80), a **meeting of a piece of ice** with its four corners
(96), a **blow** (32), a **tool** (32) and the **books** (ten i64) are the rest.

A parcel is a place and its air (16 bytes), a speed and how full its place is (16), a heat (i32, in 1/256 J/kg, 0 for the
liquid at its melting point), a temperature, a kind (water 1, ice 2, steam 3) and the name of its piece (0 for loose).

A parcel's temperature is three slopes and two flats, added in one order: `TM + a + b + c`, with `a` the heat under the
frozen flat over ice's capacity, `b` the heat of the liquid held to its own stretch, `c` the heat past the boil's flat.

### B5. Setting a world up

Every number that a call takes is finite. A length, an inertia and a law that something is divided by are over 0, and the four
numbers of a turn have length one. A thing whose mass is not over 0 stays where it is, and one whose heat for a kelvin is not
over 0 trades none. What a call cannot take is refused before it writes: a number past its list stops the call, and so do a
kind that is no kind and a name that the kind cannot have. Ice has the name of a piece, 25 to 63, or 0 for loose, and water
and steam have 0.

- `w_begin(nx, ny, nz, closed, ppc)` gives an empty world. For a size that does not fit it gives 0 and leaves the world that
  is there as it was. `ppc` is 8 or 4 parcels a cell. Before the first world every other call gives an answer, and no step is
  made.
- `w_world(kind, a, b, r)` adds a still solid and gives how many there are, or −1 when sixteen stand. `w_lay()` then finds the
  solid share of each face, `cl(0.5 − gap, 0, 1)`, and of each cell's middle, by a tent that reaches one cell to each side;
  closed sides count in the middles by the same tent; a cell of the margin on a closed side is solid whole.
- `w_pull(x, y, z, R, g)`: with `R = 0` the pull is `(x, y, z)` everywhere. With `R` over 0 it points to the middle `(x, y,
  z)`, grows with the distance up to `g` at `R`, and falls with its square outside.
- `w_part` lays a part of a shape. `w_fill(kind, name, T, jitter)` lays parcels on an even lattice wherever the brush reaches,
  clear of still solids by 0.1 cell and of things by 0.15, water and steam only where no ice is. It gives how many.
- `w_put` lays one parcel: −1 when there is no room, −2 when its place is outside. A kind is 1, 2 or 3 (B4) here and in
  `w_fill`.
- `w_thing(shape, scale, hold, mass, inertia, skin, bounce, friction, place, speed)` gives the thing's number, or −1 when 24
  are there. A ball is given a soft skin whose tent holds the ball's own volume, `q³ + q/4 = s³`, by four steps of Newton's.
- `w_heat` sets a thing's heat for a kelvin, its temperature and its trade with still air. `w_turn`, `w_drive` (it moves as it
  is told), `w_shove` (a push at a spot, which a piece passes to its parcels and to all that is frozen into it), `w_lose`. On
  ice, on the world and on a number where nothing is, `w_heat`, `w_turn` and `w_drive` do nothing.
- `w_tool(slot, place, reach, q, low, high, name)` gives heat to the parcels in its reach, falling as `1 − 0.6 (d/reach)²`,
  takes it when `q` is under 0, and stops at `low` or `high`. `q` is held to ±4·10⁷ J/kg/s.
  With a name it freezes water onto the piece of that name.
- `w_pour` lays water round a spout by the die, `w_drain` takes water out round a drain, `w_anchor` makes a piece stand fast.

### B6. The step

`w_step(dt)` makes the eighteen calls of `w_call(k, dt)` in order, and the gate compares the memory after each. `w_call` is
for these calls in this order; another `k` does nothing. Where `dt` is not over 0 nothing is done.

| k | call | what it does |
|---|---|---|
| 0 | pieces | the count of a piece's parcels and fifteen sums of f64 over them give its mass, middle, table and spin; a thing frozen in adds its own; a parcel adds its own small turning. Then the pull on each that is loose, with its speed held to 300 and its spin to 60; a spin loses 0.3 of itself a second |
| 1 | meet | every ball of a thing and every round corner of its boxes against the closed sides, the still solids and the other things, a meeting at a gap under 0.05; two loose balls meet once, by the lower number; ice's parcels as balls of 0.25 cell (0.315 for four a cell) at a gap under 0.04, with the four corners farthest out kept for each pair; ice on ice where a parcel lies in a cell that has the name of a lower piece than its own |
| 2 | settle | six rounds over the meetings in their order: the push that ends the approach, never under 0; a bounce when they came at more than 8 cells/s; an overlap past 0.02 closed at a fifth a step, at 20 cells/s at most; friction inside its cone. The first round starts from no push |
| 3 | splat | each loose parcel lays its speed on the faces round it and its room and mass on the middles, by a tent; steam lays its room and a fiftieth of its mass; ice lays its share apart and its name by the majority vote of Boyer and Moore. The work of this step is the stretch of each row within two cells of a parcel, out to whole fours, with that of the step before, which is cleaned once more. The first and the last row and plane have none |
| 4 | solids | each thing's share of each face near it, `cl(0.5 − gap, 0, 1)`, and no more than the still world and the things before it leave; then ice's. A middle's open share is the product of what each leaves. A covered face is one record: how a mover's speed and spin push through it |
| 5 | mark | a cell is solid when it is open by less than a tenth, and water when it is at least half open and half its open room is full; a cell that is open by a tenth or more and holds more than 1.5 times its room is water. A cell open by 0.8 or less, with water beside it and no neighbour that is neither water nor solid and is open by more than half, is water too. Then the pressure's table: a face's open share times one over the water's density there, and at the surface over the distance to it as well, held to 0.15 of a cell at least |
| 6 | press | the pull, then conjugate gradients from the last step's pressure, with the diagonal taken out, over water, things and ice at once; the pressure's push on each; a face that a mover covers whole goes with it |
| 7 | volume | a second solve of the same kind without the movers, from a pressure of 0, to a spread of 0.002 or 12 rounds, fed by what a cell's water is over or under its open room, held to half a cell and then halved; at the edge of the water only by what is over. It moves a face's water by a quarter of a cell at most and gives no speed |
| 8 | reach | speeds go two cells out of the water by averages, for the parcels at its edge |
| 9 | settle | call 2 again, after the pressure |
| 10 | carry | a parcel takes the grid's change of speed and 0.03 of its value, and goes with the water's speed at the middle of its path; froth is beaten in where its speed differs from the grid's by more than 6 cells/s, a quarter of it where the place is 0.95 full; a parcel with little water round it flies on its own. Things, ice, still solids and closed sides turn it back; a film on the still world or a shut side keeps 0.92 of its speed a step, and loose ice there 0.75. At an open side it is gone |
| 11 | go | movers go on and turn; ice's parcels and frozen things go with their piece |
| 12 | crack | a meeting that comes with the speed and the work of §3 item 9 breaks a piece of 64 parcels or more that has not broken for 0.4 s, one blow a piece and eight a step; ice does not break ice. 5 to 10 points are thrown round the blow, as many as there are names free, each parcel within reach to its nearest, loose chips at the spot, a kick that falls with the distance |
| 13 | puffs | a bubble is carried with the water and climbs; a cloud climbs in air, and on a planet its climb is whole to 4 cells over `R`, 0 at 10 and turned back past that; the die stirs both. Steam leaves by any open side and always by the top |
| 14 | warm | on every second step, for two: the tools; heat between cells and to the air; among the parcels of a cell; between a thing's skin and the parcels within 0.8 cell of it, times the boil's curve. A cell's heat is shared by its parcels, 250,000,000 each at most, and the rest waits. A thing gives the air `(T − k16)·w/(1 + w/cap)` with `w = air·(1 + k33·T³)·(1 − wet)·dt`, `T` its temperature before the parcels came |
| 15 | change | with it: a parcel that holds the whole heat of boiling past the boil is steam; else a cell whose parcels hold that much together sends one up and the others pay. Water under −0.9 of the heat of melting is ice. It takes the name of its cell's piece, else of the first of the six neighbours that has one, else of a named tool near it, else of the piece that holds the cold thing at whose skin it lies, a new one when none does, else none. Ice over −0.1 of it is water. Water at a thing's skin is steam when what the thing has gathered pays for all it lacks. Steam under a third of the heat of boiling past the boil is water |
| 16 | part | on every sixth step, in this order: things freeze in or come free; a cold tool joins the pieces it touches; a piece that melted through comes apart, by naming the cells that hang together; twelve parcels make a piece, and 36 of cold slush at rest (loose ice under −0.9 of the heat of melting, slower than 10 cells/s, in cells three quarters full of it); a piece stays fast while twelve of its parcels stand on the floor |
| 17 | tidy | the clock; on every 32nd step the parcels are put in the order of their cells |

**When a solve stops.** Calls 6 and 7 stop at their spread, after their rounds, or where the table gives the way they go less
than a tenth over the rounds squared of what its diagonal alone would give: 1.6·10⁻⁵ for the pressure, 6.9·10⁻⁴ for the
volume. So many rounds cannot settle so soft a way. They stop too where the sum of what is left times itself over the diagonal
is not over 0. In water that rock and ice shut in on every side the second solve met a way with no give at all. Its step along
that way had no end, and the world ended in numbers that are none: one world of 800 of rough play, found by the die on
2026-12-29 and mended with this rule. The scripts `shut.1` and `shut.2` hold that world.

**A nook beside a wall.** A cell that a solid cuts is under water when water stands beside it. By that rule alone a nook that
only such cells touch was marked as air. Air has no pressure, so the nook drew water in and never pushed it back: two corners
of the pool, a tenth of a cell off the wall that makes its waves, held 1,546 parcels each after 14 s where 4 belong, and the
pool sank by two to three cells in a minute. So call 5 marks a cell that is open by a tenth or more and holds more than half
again its room as water, whatever is beside it. A reviewer who left the worlds alone found it on 2026-12-29. Law `l` holds a
tank with such a slot. Its fullest cell has 13 parcels after 15 s with the rule and 2,444 without it, and 8 is full.

**The boil's curve.** A skin gives `UT·boil(s)` J/kg/K/s to a parcel, `s` the skin's temperature over the boiling point, with
straight lines between these points. Of the heat that goes over at `s` past 60, a share `cl((s − 60)/140, 0, 1)·0.6` is
gathered at the skin and makes steam there.

| `s`, K | −130 | −100 | 0 | 10 | 30 | 80 | 160 | 400 | 900 | 1600 |
|---|---|---|---|---|---|---|---|---|---|---|
| times still water | 6 | 1 | 1 | 2.5 | 8 | 3 | 0.45 | 0.4 | 0.5 | 0.8 |

Under −130 K it is 6, since water at a very cold skin freezes on. A thing trades at its temperature of that moment, and its
own heat stands in the rate, `w/(1 + w/cap)`, so that a light thing cannot pass the water's temperature.

### B7. What is read

- `w_look()` writes 8 bytes a parcel: the place in 1/512 cell (three u16), then kind (0 water, 1 ice in a piece, 2 steam,
  3 loose ice; 2 bits), warmth from 200 to 420 K (5), air (5) and fullness in twelfths (4). It gives how many.
- `w_free()` gives the first name that no piece has, 25 to 63, or 0.
- `w_at(k)` gives the address of array `k` and `w_num(k)` number `k` of the state, in the order of `map8a.mjs`.
- `w_owed()` sums all the heat there is, in parcels, cells and things, less all that the books say came. It is 0.
- The books count, from `w_begin` on, the heat put in with parcels, taken out with them, lost to the air, given by the tools
  and brought by things; and the parcels put in, lost at open sides, gone to the sky and drained, and the blows.

### B8. The scripts, the pins and the referee

`scripts8a.mjs` makes 46 scripts of text, one call a line: 22 names, each with two starts of the die, and two of rough play.
They begin 150 small worlds between them. `scripts8a.txt` is their print, which the referee reads. `examples/pin8a.rs` plays
them and writes `pins8a.json` (`PINS8A_SHAPE.md`): what each call that gives a number gave, 14 numbers at every `say`, a
digest of the state and of the picture's table, and for the steps marked `say calls` a digest of what each of the 18 calls
changed.

`tests/laws.rs` holds twelve laws that the water, the things, the ice and the heat keep (§2's readings), `tests/rough.rs`
plays worlds and calls thrown by a die, far harder than a player can, and `tests/kernel8a_ref.rs` holds the pins to the
referee.

### B9. The page

`docs/water-game/` holds `index.html` and its scripts: `worlds.js` (the eight worlds, the three that a black hole hands over to, and the thirty-seven dares), `stuff.js`
(shapes, materials, tray, tools, water's numbers), `side.js` (the game's side of the kernel: it builds a world, does what
fingers ask, steps, and judges the dares), `moons.js`, `mars.js` and `icemoon.js` (the laws of the large worlds, B12),
`soft.js` and `melt.js` (the planets that only their own pull holds together, and their picture, B13), `side-worker.js` (runs
it beside the page), `draw.js` and `globe.js` (WebGL2), `game.js` (fingers, menus, clock), `sound.js` (every sound made from
numbers), a font and a hash with their licences, eight pictures of the worlds made by the page's own drawing, seven maps with
their credits in `maps/`, a manifest with two icons, a picture for a link that is sent, `kernel_s8a.wasm`, and the tests:
`smoke.mjs` with `players.mjs` (a hand for each dare, and a die that plays for ten minutes) and `browser.mjs` (a stand-in for
a browser, in which `game.js` itself is played), and `chromium.cjs`, which opens the page in a real Chromium. It loads nothing
from elsewhere.

- **The clock.** The worker makes a step for each 1/60 s of the page's clock. On a phone that takes longer than a frame for a
  step the water runs slower. When the first 45 answers of a world with 8 parcels a cell show over 15 ms a step, the page lays
  that world and the later ones with 4, or only the later ones if the player has begun. A world of B13 shows it at once: the
  page takes the fastest of five pairs of steps before the player sees it, and over 5 ms a step it is laid with 4.
- **The hand.** A press goes along the finger's ray to the nearest of a thing, ice, a still solid and the ground. Water in
  front of them hides all but things, and a drop in the air hides nothing. A thing or a loose piece of ice follows the finger
  as if on a spring. Its place is looked up when the finger has moved by about four points, so a hand that trembles holds
  still; over the boat it is the boat's hold; and what is frozen into something that stands fast comes out of it. In the pool
  the hand goes over the wall, up to 40 cells out over the tiles, and lays a thing down there or brings it back. Ice stays in,
  and so does what is frozen into it. The tiles slow what rolls on them by 3% a step, and what gets 75 cells out is gone. A
  throw flies from the edge of the world to the spot, and one from beside the pool comes in from that side. Past the planet it
  is let go where the ray is nearest, at the speeds of an orbit there: 1.01 of a round one's for a tap, 1.45 for the longest
  hold, and 1.41 never comes back. At a moon that flies past the throw goes where the moon will be when it comes.
- **The tools.** The wand stays with a ball that it freezes in. A torch that is held still burns on into what lies behind, and
  warms a thing as far as its stuff bears (B11). The tap and the sponge move the same water in a second at any speed of play.
- **The waves.** The wall makes one stroke and goes home. One more wave can wait for it. What runs off the beach comes back
  by a spout 4.5 cells ahead of the wall, about 24 parcels a step, so the next big wave finds the sea full. The spout rests
  while the sponge is at work.
- **The tilt.** A phone that says how it is held has a switch for it in the settings: down leans with the phone, by a tenth
  of the pull at most. A page in a frame is not told, and shows no switch.
- **The ground.** Sand, snow and grass give way, so a thing that lies on them keeps 0.8 to 0.9 of its spin a step at each spot
  where it touches, and comes to rest. That rule is the page's and not the kernel's.
- **The dares** are read from the state on every sixth step: a turn round the planet without touching water, a piece of ice
  that spans the pool, a wave with water over air over water. The upper water of such a wave runs to the beach, and a
  splash flies every way, so a splash is no such wave, and a toy in the sea hides none. A large raft breaks the wave itself:
  with it 8 to 39 columns of the sea curl over, and without it 61 to 80. What the water has to do counts only after a wave.
- **The phones.** A swipe on the page is no way back and no reload. On the smallest screens the tools stand in one row, so
  that no button lies on another. A browser that is too old, a phone with no memory left, graphics that refuse and a file
  that does not come are each named in words.

### B10. The picture

The water's surface is found in the picture: each parcel is a ball in a map of depths, the map is smoothed so that a near drop
does not run into the far water, its slope gives the light, and the water darkens with its thickness. Ice is drawn from its
parcels the same way with a clear edge and a milky depth. A thing over 760 K glows in the colour of a black body at its
temperature. A screen that cannot keep up gets fewer dots, down to half as many each way, and gets them back while it keeps
up; where fewer do not help it gets them all. The methods are `PRIOR_ART.md` C127's.

A large world is a globe of points that reach as far out as the still solids do, with a map on it: the ground's colour, its
height for the light, the coast, the clouds and the lights at night. The maps are cut from public-domain pictures of NASA and
the USGS (`maps/CREDITS.txt`). The hole that a hit opens is burnt into the clouds. Mars's dusty air turns blue and its
ground dark while it has a sea. Saturn hangs in the ice moon's sky at its real width, 28 degrees, with its rings seen from
their edge and their shadow on its clouds. A black hole bends the light that passes it, and a disc of fire goes round it. The
globe turns by itself until a finger turns it, and the player sees its night side too. Mars sways 34 degrees to each side, so
that its highest volcano stays in sight while the sea climbs round it. The methods are C131's.

### B11. What things are made of

A weight is over water's, a heat in J/kg/K is the mean from room heat to red heat for the three metals and the
value at room heat for the rest, a glow is the share of a black body's.

| stuff | weight | heat | glow | bounce | hottest, °C |
|---|---|---|---|---|---|
| nickel | 8.9 | 541 | 0.70 | 0.50 * | 1,400 |
| gold | 19.3 | 142 | 0.20 * | 0.30 * | 1,000 |
| iron | 7.87 | 620 | 0.85 | 0.60 | 1,450 |
| granite | 2.65 | 790 | 0.96 | 0.83 | 1,000 |
| glass | 2.5 | 840 | 0.84 | 0.66 | 500 |
| oak | 0.705 | 1,630 | 0.90 | 0.60 | 200 |
| cork | 0.2 | 1,500 | 0.90 * | 0.55 | 190 |
| rubber | 0.92 | 1,880 | 0.95 | 0.85 | 290 |
| foam | 0.05 * | 1,470 | 0.60 | 0.50 * | 80 |
| hollow plastic | 0.35 * | 1,700 * | 0.90 * | 0.45 * | 90 |

A star marks a number that is chosen (§3, item 14). The others stand in the CRC Handbook of Chemistry and Physics (2014), the
NIST-JANAF tables (1998), the ASHRAE Handbook (2013), EN 12524 (2000) and tables of emissivity and bounce, read through data
packages and search on 2026-12-29 and not from the printed page. The hottest is under the melting point of a metal and under
the charring or softening of the rest.

### B12. Worlds as large as a planet

Two players wished for a world as large as the Earth, to throw moons at, and on 2026-12-29 the research lead asked for it.
The same module carries three. A cell and a second stand for more there, and the globe, its mass and its pull are the
real ones' in those units:

| | the Earth | Mars | the ice moon, Enceladus |
|---|---|---|---|
| a cell; a second of play | 400 km; 10 minutes | 226 km; 10 minutes | 16.8 km; 20 minutes |
| the globe's radius, and the real one's | 6,400 km, 6,371 | 3,390 km, 3,390 | 252 km, 252 |
| its mass, and the real one's | 6.00·10²⁴ kg, 5.97 | 6.38·10²³ kg, 6.42 | 1.08·10²⁰ kg, 1.08 |
| the pull at its ground, and the real one's | 9.78 m/s², 9.80 | 3.70 m/s², 3.71 | 0.113 m/s², 0.113 |
| the speed that never comes back, and the real one's | 11.19 km/s, 11.19 | 5.01 km/s, 5.03 | 0.239 km/s, 0.239 |
| a year's sunshine | 5.48·10²⁴ J | 6.68·10²³ J | 9.34·10¹⁹ J |

What the kernel does not know, the page's own rules add before and after each step. They write speeds, heats and pieces into
the kernel's memory, and no law of the kernel changes.

- **Moons** (`moons.js`). Every body pulls every other by its mass over the square of the distance. What a moon does to the
  sea is its pull there less its pull on the planet's middle, which falls towards the moon as well, so the sea stands high on
  two sides. A body inside the planet pulls that middle by less, the nearer it is to it, as in an even ball. A pull on the sea
  under 0.008 of the planet's own is left out.
- **A hit.** What comes down at 8 cells/s or faster goes off like a bomb. Its hole is as wide as the law of craters in rock
  says, `1.161 (ρ_i/ρ_t)^(1/3) L^0.78 v^0.44 g^−0.22`, taken here for the sea and to a radius of 9.5 cells at most. Ring after
  ring the water leaves it, the inner first and fastest, by the power −1.5 of the distance from its middle. The energy of the
  hit is heat after it: the ground glows, the sea boils over it, and six pieces fly. An ice moon leaves icebergs. What floats
  on the sea or lies on the ground is a part of the ground for a moon that comes down on it. Two moons that meet at 5.6
  cells/s or faster break each other, and in space a moon goes on past a thing ten times as light.
- **The edge.** Water that is slower than the speed that never comes back turns round at the edge of the grid.
- **A black hole** as heavy as a quarter of the Earth goes where the pulls send it, through rock as well, or with the finger
  that holds it, and takes in the water and the things that come near.
- **Mars** (`mars.js`) is dry. Its middle of weight lies off the middle of its shape, as the real one's does, so all water
  runs to the north. An ice moon leaves the water that it was made of. A film of water runs downhill. A moon of rock turns the
  sea where it falls into steam, and the steam goes cold and rains. A sea that is nearly full takes in only a part of an ice
  moon, and water over 12,000 parcels sinks into the ground under it: the page says then that the sea is full. A world without
  a sea does not show how fast a phone is, so ten steps of the water planet show it before.
- **The ice moon** (`icemoon.js`) is a shell of ice 22 km thick on a sea 50 km deep round a core of 180 km. At its south pole,
  where the real shell has 5 km or less, it has 17. A blow breaks the shell into plates about the nearest of a few points (§3,
  item 9), the sea blows out where the ice is gone and dies down in seconds, and plates that lie still freeze together again,
  but never one that a finger holds. What a thing fills is stopped up. The spray flies by the pull alone, up to 8,000 drops
  that the page keeps for itself beside the kernel's parcels. Four cracks at the south pole lie as the real ones do and blow
  all the time; the wand shuts them. The kernel makes one step for two of the page's, and the picture goes on between them.
- **Throws.** A throw looks past what the last tap threw and flies beside it, so that a finger that taps fast throws no ball
  into the last one. Five of a thing come down on the side that the player sees, fast enough to go off. The water tap pours at
  14 cells/s on the Earth and on Mars. At the 30 of the small worlds a fifth of its water flew off into space.

Chosen, and nobody's law: how many pieces fly and how fast; the 9.5 cells; how hard the jets blow and how soon they die; how
fast plates heal; how fast water runs off a slope; the 42 cells/s that no water, steam or ice on Mars goes beyond; the share
of a hit's energy that stays in the ground.

### B13. Planets that only their own pull holds together

On 2026-12-30 the research lead wrote that B12's planets seem "made of some indestructible material": a moon that comes near
should make the Earth stretch towards it, and planets slammed together should end "with one molten mass". This world does
that. B12's Earth is a hard ball with a sea on it. This one is rock round iron in thousands of parcels, and nothing but the
pull of each on all the others keeps it round. A real planet is so too: rock is far too weak to hold a body of this size in
any other shape.

| | in the game | the real one's |
|---|---|---|
| a cell; a second of play | 670.6 km; 10 minutes | |
| the Earth: radius, mass, share of iron | 6,371 km; 5.98·10²⁴ kg; 0.32 | 6,371 km; 5.97·10²⁴ kg; 0.32 |
| the pull at its ground; the speed that never comes back; its day | 9.81 m/s²; 11.18 km/s; 24 hours | 9.80 m/s²; 11.19 km/s; 24 hours |
| the Moon: radius, mass | 1,737 km; 7.33·10²² kg | 1,737 km; 7.35·10²² kg |
| Mars: radius, mass, share of iron | 3,390 km; 6.42·10²³ kg; 0.24 | 3,390 km; 6.42·10²³ kg; 0.24 |
| an iron moon: radius, mass | 1,737 km; 2.03·10²³ kg | there is none |
| a black hole of the middle size | a quarter of the Earth's mass | |

`soft.js` holds the rules and `melt.js` the picture. The world has one step of the kernel for two of the page's, 1/30 s, on
56³ cells. A parcel is 1/8 of a cell full of iron, or 1/4 on a slow phone, so the Earth has 17,130 parcels or 8,564, Mars
1,840 and the Moon 210. Every parcel weighs the same. One of rock takes more room by its share of air: 0.996 for the Earth's
rock, 1.78 for that of Mars, 1.77 for the Moon's. The kernel knows shares up to 1, and the page gives the rest back after each
step. In slow motion the page only shows more moments between two steps, so a game goes the same way at any speed. The kernel
carries no heat here (laws 13 to 15 and 20 to 23 are 0): the word where it keeps a parcel's heat is the parcel's name, and the
page keeps heat, stuff and body under that name.

**One step, in order.**

1. The kernel's call 3 lays every parcel on the grid where it is now. A pull taken from the step before holds a moon back,
   and it comes down.
2. The pull. Poisson's equation is solved on 28³ cells of twice the width, with 14³ and 7³ under them: one round over the
   three a step, from the last answer on; three for some steps after something new has come; twelve at the start, when the box
   goes elsewhere, and when something far away is given up. On the box's skin the pull is that of lumps of mass eight cells
   wide. Bodies outside the box and black holes are points in it. Then the kernel's own cells take six half rounds, four of
   them 1.7 times as far as each asks. With that 1.7 the Moon pulls on itself with 93% of Newton's pull, and without it with
   83%.
3. What is outside the box, and the black holes, fall towards all the rest. As much motion as they get, the box gets the
   other way, or the kernel's pressure, which lags a little behind a body that moves, would push the whole Earth along.
4. Loose parcels, in cells under 0.3 full, take the pull of their place. A hand moves what it holds. What comes within three
   cells of the wall and goes on outwards is taken out of the kernel and flies on beside it, up to 40,000 pieces, and a whole
   body leaves whole. A splash that goes all ways would show the corners of the box, so there it ends as far from the middle
   as at the walls: 25 cells out, loose rock leaves wherever it lies thin. What flies one way goes on to the wall, or a lump
   would come to dust.
5. The kernel's step.
6. A blow. A parcel whose speed strays by more than 0.3 cells/s from the middle speed of its wide cell is drawn towards it, up
   to half the way. All the motion that is gone since the last step is heat, and it goes where that rubbing was: the books
   hold the motion and the height of everything, in the box and out of it, and what is missing in them is paid out at a
   quarter of it a sixtieth of a second. While a finger holds a body no more is paid than was rubbed off, and what the books
   still miss when it lets go is struck out: that is the hand's work, and no blow's. A black hole takes motion out of the
   books. While one is in the box or within twelve cells of it, half of what is rubbed off stands for the heat. One farther
   out stands in the books like any body outside.
7. The middle of all there is moves as step 3 says, the turning that the grid's drag took is given back, and what lies open to
   space cools.
8. Every whole body is measured: middle, speed, turning, and the ellipsoid that has its second moments. A parcel that has left
   the body's common motion is loose from then on.

**When a body is one no more.** It has had less than 0.4 of its parcels for a quarter of a second, or has less than a
tenth of them; it is 1.75 times as long as it was round, where none at rest is longer than 1.66 times; or less than a
tenth of its crust is left. From then on it is parcels, and where several hang together, a heap. It counts as torn by the
Earth where it has touched nothing, where a blow or a tool took less than 15% of its rock, and where no black hole pulls
it apart with a tenth of the Earth's strength. What the pull has drawn off a body nothing has hit is its own rock, and not
another body that comes down on it.

**Outside the box** a whole body is an ellipsoid that keeps its room. Its own pull holds it with the energy of a long ball,
`atanh(e) / (a e)` of a round one's at `a` times the half length, and the pull of the rest draws it out along the line
between them. A small stretch is 5/2 of the height to which that pull would lift a sea on it, and 2.1 with iron inside.

**The box goes where rock has to flow.** As a rule that is the middle of all: the heaviest body that is whole, or else the
heaviest heap, or a black hole that outweighs them. What a finger holds is never the middle, and its weight counts for
nothing there. Lava that has left the box is the middle as long as the box holds less than two thirds of its weight, so
the box comes back to a molten Earth when a finger drags another planet away from it. Every other whole body leaves the
box whole, also one that has lost most of its ground, and comes in again where it has room. The box leans to the side
where the next blow comes, and to a second planet that is no farther off than 36 cells, and its wall stays off the planet
in the middle. Two bodies that meet far out need it too, and so does a tool that is held on a moon out there. Each pair
needs it as badly as the lighter of the two is heavy, four times as badly while a finger holds one. The box goes to a pair
that needs it three times as badly as what it holds. What was in it waits outside, a whole body as it is and a molten one
as one ball of lava, and when all has been calm for nine seconds the box comes home. Nothing changes its place or its
speed by that, and the eye does not go along, so nobody sees it. A tool works out there from its first moment, and the
dares wait as they stand until the box is home. Where the box is needed elsewhere, or its wall lies between two bodies
that meet, the two stick and go on as one, with all their push and all their turning. The lighter one breaks up at once: its
pieces come down on the other one, and the motion that is lost is heat in them.

**How far away things are kept.** A piece is given up 90 cells from the middle, or after 90 s. A body that flies away for
good shrinks out of sight before it is given up: from 150 cells on, from 128 if its crust is broken, from 100 if it is a
heap of lava. A black hole does so from 160 to 170 cells.

**Heat.** One cell a second squared is 1.249 MJ/kg. A kilogram takes 1.2 kJ for a kelvin, melts between 1,450 and 1,900 K
with another 0.36 MJ, and boils at 4,000 K. What goes over 6.2 MJ/kg flies off as steam and is counted as such. What lies
open cools by the third power of its temperature. A bare ball of lava as large as the Earth loses its heat 800,000 times
too fast at 1,500 K, 680,000 times at 1,800 K and 310,000 times at 3,900 K. A skin sets on it that keeps back up to 0.7 of
that. Lava mixes with what lies near it. A heap of it swings like a drop, in two, three and four lobes, and eddies brake that:
0.16 a second for two lobes, and for more lobes as much sooner as they swing faster, by Thomson's law for a globe of liquid.

**What is told of a blow** is how fast the two came together, and the energy of that, `m M / (m + M)` times half the
square of the speed, in years of the sunshine that falls on the Earth. Each of the two is reckoned for itself, also where
one of them is lava and hangs together with the other a moment before it comes down. Lava that comes at less than 2 cells
a second is no blow: the core that is left of a molten Earth swings in its own lava and hits nothing. The light of a blow
is as large as its energy makes it.

**The skin.** A whole body has 864 fields on the six sides of a cube, 12 by 12 each. Each knows how far out the skin
reaches, how much of the crust is left, how hot it is and how far it is cracked. The 49 smoothest shapes of a ball take the
parcels' grain out of the heights. The crust cracks where the ground is drawn out by a thirtieth, breaks where it is drawn
out by a fifth, where too much of the rock under it is gone or where lava lies on it, and never comes back. The real map
lies on the crust by the ball's own ways out, so the lands go along.

**Black holes** weigh a sixth, a quarter or a third of the Earth. A hole takes in every parcel within 1.15 cells, with its
weight and its motion. Two that touch become one. One that lies deep in rock bends no light.

**A throw** is meant for what lies under the finger: the planet in the middle, a second one, a heap of lava or a black
hole. It comes from 44 cells away and aslant, 34 to 40 degrees off the line of sight and a black hole 23, or less where
the picture is narrow, so that it does not hide where it goes. Its first touch is where the finger was, or at 0.8 of the
way to the rim where the finger was nearer to that. It grows in from the rim of the picture. A second Earth of the small
size is thrown slower, as it falls slower, so that the two become one. One that is meant for the sky is let go there at
1.01 to 1.45 of a round orbit's speed. Nothing begins inside something else.

**A finger** holds the middle of a planet and does not hold it together. It leads it at 28 cells a second at most, told
against the Earth, and where it lets go the planet flies on. While it holds one, the other hand holds the Earth, or the
Earth would fall to it. A finger on the Earth turns the view, also beside a heavier planet. The tools work on the first
cell over a third full on the finger's ray, on a moon far away as on the Earth. They go into the hole they make at 8 cells
a second, and come out at once when rock flows in. The torch gives up to 3 MJ/kg a second, the wand takes heat, the tap
pours rock of 2,300 K at 240 parcels a second, and the sponge takes 480. A world with 56,000 parcels takes in no more and
says so.

**What the page says** of a body near the Earth is how far apart the two grounds are, and how much longer each of the two is
from end to end. One that has lost more than 3% of its rock is coming apart as long as it is longer by 0.3 of its radius or
more. When it is round again, the page says how much it has lost.

**The dares** are judged on what is there: how much longer the Earth is, a moon that is torn, how much of the old crust is
left, how much rock is in one ball, how much a black hole has eaten, how far a moon has gone round. The rock for a new moon
counts from the last blow of a planet, or of a moon that came down while there was too little rock up there. Rock that flies
too fast to come back counts for nothing, and a second ball of three tenths of the Earth or more is a planet and no rock for a
moon.

**The eye** goes with the heaviest heap and with all that is near it, and steps back until all of that is in the picture, to
260 cells at most. A body that will fall back counts out to 80 cells, and any other out to 50. How wide a heap is in the
picture is read from two boxes round it, one of them turned by an eighth of a circle, so that a round splash asks for no
corners. The eye comes nearer when there has been room enough for a second. What a player's own fingers have zoomed stays
as it is.

**The picture.** A whole body is a ball of points, turned and drawn out as it is, with its map, its cracks and its air. All
else is parcels, drawn as B10's water is, that glow as black bodies of their temperature; under about 2,300 K a dark skin
sets on them in plates, and light comes through the cracks between. The front of a blow goes round the clouds as a ring.

**Read on the module** (`smoke.mjs`, lines 4 to 6 and 29 to 54; a cell is 670.6 km):

| what | read | due |
|---|---|---|
| the pull outside the Earth | within 2.2% | Newton's |
| the pull in the Earth, in the Moon and in Mars | 94.4% to 106.2% | the sum over every pair of parcels |
| the Earth with a black hole of a quarter of its mass held 16,094 km from its middle | 413 km longer, on both sides | 421 km |
| the Moon, outside the box, at 33,530 and at 26,824 km from the Earth's middle | 1.044 and 1.091 times as long as wide | Newton's pull on a ball that yields by 5/2 |
| a moon let go on a round way 15,759 km from the middle | torn apart in 6.5 to 6.9 s | Roche: nearer than 18,489 km no moon of the Moon's rock holds together |
| a moon on a round way at 28 and at 31 cells | whole, once round in 42.5 and 49.5 s | Kepler: 42.4 and 49.4 s |
| the Moon that falls in, just before it touches | 6.48 km/s | 6.36 to 7.04 |
| the motion lost, and the heat that came of it, for the Moon, for Mars from above and from the side, and for a second Earth | 105.4%, 93.5%, 99.0%, 100.9% | 100% |
| two Earths that fall together from 20,118 km | they meet once, at 5.59 km/s, and 15 s after the start they are one ball | 5.38 to 5.84 km/s |
| Mars and the Moon that meet 40,000 km from the Earth | at 7.56 km/s, and all their rock becomes one mass | 7.62 km/s |
| a black hole that falls on the Earth | 8.10 km/s; it has eaten nine tenths of the Earth after 19 s, and every parcel that it ate is in its weight | 8.08 km/s |
| the Earth, with nobody touching it for 100 s of play | 12 km longer, turned by 250.9 degrees | 0, 250.0 |
| where a thrown planet first touches, at twelve places | within 346 km of the finger | the finger's place |
| the hardest splash there is, of a second Earth at its largest | it ends 24.4 cells from the box's middle at the walls and 24.5 in the corners | the same all round |

While a tool works on it, the box is at the Moon. There the Moon of 210 parcels gets 1.95 times as much longer as the law in
the fourth row says, and Mars 1.22 times.

**Chosen, and nobody's law:** the size of a parcel; how strongly a blow rubs; the pace of cooling and mixing; when a crust
breaks; the brakes on a swing, 0.3 a second for a whole planet and 0.16 for a heap; how a hand moves a planet; the size at
which a black hole is drawn. Rock has no strength, no springiness and no friction here, so a moon stretches more than a cold
one does, and comes apart farther out.

### B14. A black hole that comes to rock

On 2026-12-30 the research lead threw a black hole at B12's Mars: it "seems to warp without destroying". B12's planets are
still solids of the kernel, laid once by `w_world`, and no call takes one away, so a hole drank the sea, bent the picture
and left the ball whole. The research lead asked for the fix "after making sure the approach is kernel native". It is: the
only stuff of the kernel that a call takes away is a parcel (`w_drain`), and B13 already holds a planet as parcels that the
kernel's own step moves. So a planet that a black hole reaches is handed over to B13's rules. No law of the kernel changes
and the module is the pinned one.

- **Two worlds more, in no list.** `marsrock` is `of` Mars and `earthrock` is `of` the Earth with its sea. Both have B13's
  cell of 670.6 km and its second of ten minutes. The Earth is B13's own, 17,130 parcels. Mars is the body that B13 throws,
  now in the middle: 5.055 cells, 1,840 parcels, 0.24 of them iron, a pull of 1.992 cells/s² at its ground, which is 3.71
  m/s², and a day of 148 s. Each has three things in its tray (the Moon, an iron moon, a black hole), B13's four tools and
  one dare, to feed the planet to a black hole.
- **When.** In `moons.js` a hole whose middle is inside a still ball of its world has come to rock. A hole over the sea, in
  the hand or free, has not, and drinks as before.
- **What goes over** (`gives`). The hole: its place from the middle of the planet's shape and its speed, both times the
  share of one world's cell in the other's (0.337 for Mars, 0.597 for the Earth), and the width it was drawn at. Every
  moon that the new world knows, that no finger holds and that is clear of the ground by its own size and a cell: its
  place, its speed and its real radius. The sea, the ice and every other thing stay behind.
- **How.** The worker begins the same kernel again as the new world, with as many parcels as this phone was found to
  carry, lays the hole and the moons (`comes`), and tells the page, which gets its buffer back. The page keeps the name,
  the eye's turn and its distance in kilometres, puts the hole in the hand and shows the new world's tray and dare. What
  is kept between visits still names the first world, and a start over leads back to it.
- **A thing that touches a hole is gone.** A hole is a ball to the kernel, so a ball that lay against it never came nearer
  to its middle than their two radii, and the old rule asked for less: balls of metal lay round a hole on the research
  lead's phone on 2026-12-30. Now a thing is taken within 1.08 times the two radii and a tenth of a cell. A moon that
  comes faster than 4 cells/s still breaks on the hole first, and its pieces go in.

| read (`smoke.mjs`, lines 55 and 56) | |
|---|---|
| a hole thrown at the Earth with its sea, from 6 cells over the highest ground at 5 cells/s | hands the planet over after 0.9 s; the Earth of parcels is eaten 11 s later |
| the same at Mars | after 1.2 s; eaten 9 s later |
| a hole held 4 cells over the highest ground for two seconds | the planet stays a hard ball |
| 28 balls, ducks, crates and slow moons sent at a held hole, four at a time | none is left after ten seconds; a ball 0.6 cell clear of it stays |
| on the page, a hole thrown at the middle of the picture | Mars is parcels after 2.8 s and the Earth after 2.1 s, each under its first name, and the dare is met within forty seconds |

**Chosen, and nobody's law:** that the sea and the things stay behind; the 1.08 and the tenth of a cell; the 4 cells/s.
Beginning the kernel again takes 0.6 to 0.9 s on this machine, and the first time 1.4 s: the picture stands still for that
long. Nobody has read it on a phone.

### B15. Sounds that are kind to the ear, and sparks that end where they land

On 2026-12-30 the research lead played the planets: "lots of tinkles and BOOM BOOM BOOM", and "I swear I saw a lava arm
pass right through a planet".

- **The blows in a row.** While rock ground on rock, B13's world sent a blow every ninth step, six or seven a second, each
  with a clap at 2,400 Hz and a roll of up to three seconds. Now grinding is a noise of its own, `rumble`: one low roll
  that rises and falls with the grinding. A blow is a soft thud, one roll and a deep note of a scale of five, with two upper
  notes that a phone's small speaker gives.
- **Nothing goes off over and over.** The research lead, the same day: "anything that goes boop boop boop or similar needs
  to turn into a rumble or peak and pulse". A blow, a knock, a chink, a break, a splash or a gulp that comes within 0.7 s of
  the last of its kind is no new sound. The first of a row is heard as it is, and each one after it swells one long noise
  of its kind (a rumble, a clatter, a wash, a low draught), which fades in 0.6 s. A duck still quacks each time.
- **An ear that has heard much.** Every sound is as loud as it is, over one and what was heard just before: a blow counts
  1.6 there and any other sound 0.5, and that fades in 1.2 s. A knock right after a blow is under half as loud as one alone.
- **Nothing of a planet's size tinkles.** The page tells the sounds which worlds have cells of more than a metre. There a
  break is a low crunch, and a knock rings at 240 Hz or lower with two of its notes. In a pool ice cracks with two notes
  under 2,800 Hz where it had three up to 5,300, and the drops of a splash ring under 1,200 Hz.
- **Sparks.** A spark is for the eye and is no parcel. In the box it ended at rock; outside the box it flew by the pull
  alone, through whole bodies and through black holes. Now it ends at a body outside the box and at a black hole too.

| read | before | now |
|---|---|---|
| sudden loud starts in 30 s of two Earths that meet and a hail of moons, rendered in Chromium | 18 | 2 |
| the loudest moment of that | 0.8 dB under full | 4.5 dB under full |
| sudden loud starts in 30 s of three hails of moons on Mars | 19 | 11 |
| time louder than 20 dB under full | 1.9 s | 0.4 s |
| sparks seen inside a body outside the box or a black hole, in six rough games of 70 s | up to 478 and 590 a game | 0 in the three games that had the most |
| parcels that go faster than 2 cells/s through rock that fills its cells, in three rough games | the farthest run is 0.57 cell | unchanged |
| pieces outside the box inside a body there or a black hole, and bodies outside that lie on rock in the box | 0 | 0 |

**Chosen, and nobody's law:** every number of the sounds. Nobody has heard them on a phone: the readings are of a rendering,
and of that rendering through a filter that passes what is over 300 Hz, where it is 7 dB quieter than before.

## 5. Done when

P0 is `cargo test --release -p holon-splash-ref`, P1 to P8 are `gate8a.mjs`, P9 is `step_time8a.mjs` with its bar, and P10 is
`docs/water-game/smoke.mjs`.

| test | green iff |
|---|---|
| P0 the referee | the twelve laws hold: things lie within 0.4 cell of Archimedes' depth, and within 0.5 in froth, half a cell being what the grid tells apart; the first fall of a sunk ball within 5% of the one that carries half its water; a resting pool's fastest parcel under 1.5 cells/s, less than one step of the pull gives; no cell beside a slot in a wall holds more than three cells' water; the flow through a cell under twice the solve's bar; all heat and every parcel counted after every call; ten columns or more that overhang over a reef, more than one row across the tank; ice that floats, breaks into four or more pieces and lifts a nickel ball by 1.9 cells or more; the same calls, the same bits; a push kept whole; a globe of water that swings within 5% of potential flow's period, and a wave that runs round it and stands highest where it meets itself. Worlds and calls thrown by a die, 24 seeds a run: no trap, no number that is not one, nothing outside, no heat owed. And `pins8a.json` is what this referee computes |
| P1 the regime | no import, 922 pages that never grow, no relaxed lane, bulk memory or thread, and §1's exports |
| P2 the map | `map8a.mjs` and `00_memory.wat` hold the same addresses, no two arrays share a byte, `w_at` and `w_num` give what the map says |
| P3 bits | in 46 scripts every number that a call gives, every record and every digest is the referee's |
| P4 call by call | in three steps of every world each of the 18 calls changed what the referee's changed, to the bit |
| P5 the books | at every record the gate's own sums of heat and parcels, in its own whole numbers from memory, close to 0 against the books, and `w_owed` reads the same; a thing that was taken away is touched no more |
| P6 finite | at every record no array of f32 holds a number that is not one |
| P7 begun again | the scripts one after another on one instance, last first, after every call was made once with no world: the same records |
| P8 refusals | what B5 refuses gives its number or stops the call, and leaves the state as it was; what B5 and B6 say does nothing, does nothing |
| P9 the cost | a pool of 45,000 parcels with a boat, a raft, a ring and a duck in it takes 6 ms a step or less, on one core of this machine with nothing beside it |
| P10 the page | its copy of the module is the pinned one; water's numbers in `stuff.js` are what the two sheets give; the shapes' volumes, middles and inertias are what their parts give; every world is laid whole, stands still for a second with no heat owed, and holds under its most; left alone for twenty seconds its water stands as high as before and in no heap; no more than sixteen still solids; each of the thirty-six dares is met by a script that plays it as a hand would, and none by waiting; six hundred steps of random fingers stop nothing and owe no heat; the drops that the picture leaves out of its skins are those that lie deep; a finger points past a drop in the air, and a throw past the planet's edge goes round; a hand, a tool and a wave do what the player meant, the sea is full again for the next big wave, and no dare is met by the wrong thing; each world holds the things that belong in it; a throw is seen, heard and forgotten in its time, and the pull, the lean and the sponge do what they say. The large worlds: their size, mass, pull and sunshine are the real ones', and a moon goes round in the time that the pull says; two moons pull each other and the planet as Newton's law does; the sea stands high under a heavy thing and on the far side; a hole is as wide as the law of craters says; a black hole falls through the Earth and back, with every parcel counted, and one in the hand goes where the finger goes; two moons that meet break, and one that comes down on a duck has hit the Earth; Mars stays dry by itself, takes the water of an ice moon, lets it run north and rains; the ice moon's shell breaks, blows, snows and heals, and its spray flies by the pull alone; ten seconds of "Five" with the largest ice moons bring Mars no more than twice what it has room for, and 21 seconds after the largest gold ball the ice moon's shell is whole again; the drawn globe lies round the ball once, and its ground is where the solids end. The planets of B13: their size and mass are the real ones', and their pull is Newton's outside them and in them; a black hole makes the Earth as much longer as it should be; the Earth tears moons inside Roche's distance and lets others go round by Kepler's clock; what comes down is told once, as fast as Newton says, and its motion is heat afterwards; two Earths become one ball; a black hole eats the Earth, with every parcel in its weight; an Earth that nobody touches stays round, and a swing dies down; the same game gives the same bits; the picture's points are the parcels, and the skin lies on them; a finger holds a planet where the screen shows it, a thrown one comes down where the finger was, and a tool finds the first rock. The page itself, in a stand-in for a browser: sixty steps a second on screens of 30 to 144 pictures; a tap, a hold, a drag, two fingers, keys and a turned phone do what they should; it takes back graphics that it lost, runs on after 400 acts of a die with late messages, and says in words what stopped it, a browser that is too old and a phone with no memory left among them; what flies is what the tray shows, and it goes where the finger points; menus, settings and sounds arrive; what is kept is kept. Where Playwright has a browser, that browser draws every world and has nothing to say on its console, the large worlds look like the real ones from over places that everybody knows, lava glows where a planet came down and gets a dark skin with cracks, and on the smallest screens no button lies on another. By hand, `chromium.cjs` opens the page there at the sizes of a phone, a phone held sideways, a small phone, the smallest ones upright and sideways, and a desk, and in a frame that is shut off from its own address |

**Planted faults** (`plants8a.mjs`, one at a time, each caught when any test is red; a plant that nothing catches is a missing
test). They stand in `plants8a.json` with the test that convicts each. `plants8a_ref.mjs` puts twenty into the referee, and
the page has 574 of its own, `smoke.mjs --plants`.

## 6. First measurements

| number | before any run | its bar | read | if it is missed |
|---|---|---|---|---|
| a step of the pool, 45,000 parcels, on one core of this machine | 15 to 18 ms on the referee compiled to WebAssembly with the other work running; 8 to 9 ms for the module, an estimate at half | 6 ms | 2.67 ms at rest, for 45,632 parcels, and 4.32 ms half a second after fifteen red-hot balls fell in; each the median of five processes with nothing beside them | in this order, each keeping every bit: the calls over parcels take the lanes four at a time; passes that walk the same cells are one loop; the deep parcels of a pool share one read of the grid. If it still stands unmet the pool is laid smaller, and the results say so |
| the module against the referee over all scripts and eighty worlds of rough play | equal | equal to the bit | equal | the fragment is mended |
| the module's size | 60 to 90 kB | none | 107,911 bytes | reported |
| a step on a phone | nobody has read it. The research lead's own phone is the first | 16.7 ms | nobody has read it | the page runs slower than the clock and says at what share; the worlds with 8 parcels a cell are laid with 4 |
| the dares | each met by the script on the referee | each met on the module | thirty-seven of thirty-seven | the dare's bar or its words are changed |
| a step of each large world, on one core of this machine, against the water planet's, at rest and in play | nobody has read it | 1.25 of the water planet's | Mars with its sea 1.01 and 0.75, the ice moon 1.06 and 0.72, the Earth 1.21 in play. The Earth at rest 1.79, missed | fewer parcels, or one step for two of the page's. The Earth keeps its parcels: its step is 1.01 of the pool's, the dearest of the small worlds, and a phone that is too slow gets half the parcels |
| a step of the page in B13's world, on one core of this machine, with the Moon coming down and with a second Earth | nobody has read it | the pool's 6 ms | 2.92 and 5.06 ms, the means of 20 s; one in a hundred takes over 9.7 and 17.9 | half the parcels, which take 3.46 ms with a second Earth. A phone that is too slow gets them |

**What is not claimed.** That the pool's motion is real water's to a number not named in §2; that heat runs at its real pace;
that the flow follows from the walk; that a hole in a sea is as wide as one in rock; that Mars or Enceladus would do in a hit
what the rules of B12 do; that a cold moon stretches and breaks where B13's do; that as much rock stays up after a real blow
as after one in B13.

## 7. Tasks

1. The referee and its laws; the rough play. Done.
2. The memory, the shared sums and the contact rounds by hand. Done.
3. The other sixteen calls and the readings by hand, each against the referee call by call. Done.
4. The scripts, the pins, the gate, the step's timer. Done.
5. The whole module: bits on every script and on eighty worlds of rough play; the cost. Done.
6. The planted faults. Done.
7. The page: eight worlds, tray, tools, dares, picture, sound. Done, on the module.
8. The page's smoke test with its own planted faults. Done.
9. The page on a phone, in the research lead's hand.
10. The results, the register's two statements, `CAMPAIGNS.md`, `BUILD_MODE.md` §10, `PRIOR_ART.md` C117 to C131 and C134 to
    C139, the CI blocks, in one batch; then a pull request on the research lead's word.
