# S8a results: water that carries things, breaks, freezes and boils at the size of a pool

Built in build mode from its brief, `engine/kernel/briefs/SPLASH.md`; no stake. The module
`engine/kernel/kernel_s8a.wasm` (`build_s8a.sh`; 107,911 bytes, 0 imports, 922 pages, 26 exports, sha256
`ae562103c55e0b2e5550972b075beb239f3f66d32e4a3b1e78191b8d1043041b`) is 23 hand-written fragments in
`src_s8a/`. Its referee is a crate of its own, `engine/crates/holon-splash-ref`. No older module changes. The flow is a
declared model, and no result of a walk. Times are read on a cloud machine with four cores, Intel Xeon, with Node v22.24.0
and nothing else running.

## The finding

**What the water cube's flow left out, this one does, in real time on one core.** Water is parcels on a grid of cells
10 cm wide, and things, ice and heat meet it in one step of a sixtieth of a second:

| what was missing | what is read |
|---|---|
| nothing solid could float or stand in the water | balls and crates of 0.24 to 0.917 of water's weight lie within 0.27 cell of Archimedes' depth; a block of ice within 0.5; a sunk ball starts to fall within 5% of the rate of one that carries half its water |
| the water was one closed box | in one run 839 parcels are poured in, 800 let out and 51 go to the sky, beside 65,536 laid at the start, and every one is counted after every call |
| heat went through whole faces | a wand freezes, a torch melts and a hot ball boils at one spot; the heat's books read 0 after every call |
| no wave curled over | over a reef 30 columns hold water over air over water at once; a big wave of the game's breaker makes 61 to 80, read at 31 moments of letting it go (`players.mjs --waves`) |
| the water did not feel the froth | a ball of half of water's weight lies 4.20 cells deep in water that holds half its own volume of air, and 2.99 deep in clear water; Archimedes gives 4.04 and 3.00 |
| a fresh pool was even to the last bit | each parcel is laid by a die, and the same throws give the same bits |

**A globe of water swings as it should.** Water 5 cells deep round a core of 9 cells swings to and fro in 3.06 s, where
potential flow gives 2.95 s. A cap of water let go on it sends a crest round it: 50 degrees off at 0.67 s, 90 at 1.20 s,
150 at 2.05 s. At the far side the crest meets itself and stands 1.88 cells high, where halfway it was 0.97.

**The module is the referee, bit for bit.** The 46 scripts of the pins, 432 records and 420 steps made call by call
agree to the bit, and so do 80 worlds of rough play thrown by a die. The scripts take every condition of the referee
both ways, but for six that hold always and sixteen that turn a wrong call down.

**It is fast enough for a hand.** A pool of 45,000 parcels with a boat, a raft, a ring and a duck takes 2.67 ms a step on
one core, at rest, against 16.7 ms that the step stands for. Half a second after fifteen red-hot balls fall into it the
same pool takes 4.32 ms. The referee compiled to WebAssembly takes 13.8 ms at rest. Each time is the median of five
processes.

**A phone game runs on it.** `docs/water-game/` has eight worlds: a planet of water, the Earth as rock round iron, the Earth
with its sea, Mars, an ice moon, an ice garden, a pool and a breaking wave. Since 2026-12-31 the page plays on S8b's module
(`S8B_RESULTS.md`), which is S8a to the bit for a world of water alone under S8a's law. Scripted fingers meet all thirty-seven of its dares on that module, and in the worlds of water the heat's books
read 0 after each of them. A die that plays for ten minutes in each world breaks nothing, and in the worlds of water no heat
is owed (`node docs/water-game/players.mjs --stay WORLD`). In Chromium, on this machine, the page was opened at the sizes of a
phone, a phone held sideways, a small phone, the smallest ones upright and sideways, and a desk, and in a frame. Every world
runs and is drawn, no error comes, every button is whole on the screen, 44 points or more and none on another, a finger
throws, and two fingers that spread on the buttons leave the page as large as it was (`node docs/water-game/chromium.cjs`).

**The same module carries an Earth.** With a cell of 400 km and a second of ten minutes the grid's sea lies on a globe of the
Earth's size, mass and pull. A moon let go 3,760 km over it goes round in 2.8 hours, as Newton's law says. Two large moons
4,000 km apart pull each other 125 km out of their way in a quarter of an hour, and the world differs from the law by 11 km. A
heavy thing held over the sea raises it by 46% under it and by 33% on the far side. A middle moon at 15 km a second opens a
hole 7,106 km wide, within 1% of the law of craters. By those rules alone a black hole falls through the Earth and back and drinks 15% of the sea
in twelve seconds, with every parcel counted. Mars and the ice moon Enceladus stand beside it at their own sizes, masses and
pulls. The pull of the moons, the holes, the rain of Mars and the jets of the ice moon are rules of the page beside the kernel
(`engine/kernel/briefs/SPLASH.md`, B12).

**A black hole that comes to rock eats the planet.** The Earth and Mars of these worlds are still solids of the kernel,
which no call takes away. A hole whose middle reaches one hands the planet over to the world where it is parcels of rock and
iron, with the hole and the moon where they were (the brief's B14). Thrown from 6 cells over the highest ground at 5 cells/s it
does so after 0.9 s at the Earth and 1.2 s at Mars, and the planet is eaten 11 s and 9 s later. A hole held over the sea leaves
the planet a hard ball. What touches a hole is gone: of 28 balls, ducks, crates and slow moons sent at one, none is left after
ten seconds.

**Its sounds, and its sparks.** Rock that grinds on rock is one low roll, where it was a blow six times a second. Of a row of
blows, knocks, breaks, splashes or gulps the first sounds and the rest swell one long noise of their kind, which is gone six
seconds later, and in a world of a planet's size no break or knock rings over 900 Hz. A spark ends at a body outside the box and at a black hole, where it flew through both (the
brief's B15).

**And planets that stretch, tear and melt together.** With a cell of 671 km a parcel is a piece of rock or of iron. The page
gives each the pull of all the others, the kernel keeps them from running into one another, and nothing else holds a planet
together (`docs/water-game/soft.js`; the brief's B13). A black hole of a quarter of the Earth's mass, held 16,094 km from the
Earth's middle, makes the Earth 413 km longer, where 421 are due. A moon on a round way 15,759 km from the middle, inside
Roche's distance of 18,489 km, is torn apart within 7 s of play, and one 18,777 km out goes round whole in 42.5 s, where
Kepler's law says 42.4. Of the motion that is lost when a moon or Mars comes down, 93.5% to 105.4% is heat afterwards. Two
Earths that fall together from 20,118 km meet at 5.59 km a second, and 15 s after the start they are one glowing ball. A step
of the page takes 2.92 ms with a moon coming down and 5.06 ms with a second Earth. Left alone for 100 s of play the Earth
stays round to 12 km. Rock has no strength here, lava at 1,800 K cools about 680,000 times too fast, and what grows hotter
than 6.2 MJ/kg gives the rest away as steam, half or more of the heat of a great blow. These are rules of the page beside the
kernel.

## The tests

`cargo test --release -p holon-splash-ref` holds the referee: twelve laws, rough play and the pins. `node gate8a.mjs
--no-cost` reads 8 of 8: 432 records of 46 scripts. It is green on two runs, every line equal. The files of
`pins8a.sha256` keep their bytes. The older tiers' pins keep theirs.

| test | reading |
|---|---|
| P0 the referee | twelve laws of twelve |
| P1 the regime | no imports, 26 exports, 922 pages, 107,911 bytes |
| P2 the map | 39 numbers and 92 arrays, alike in both lists and apart, to 0x39998c0; w_at and w_num give them, asked 6 times |
| P3 bits | 26 files are the bytes that pins8a.sha256 lists; 432 records and 4,284 numbers given in 46 scripts are the pins' |
| P4 call by call | 420 steps by w_call, 7,560 calls: of 80 arrays and 39 numbers each changes what the referee's changes |
| P5 the books | at 432 records no heat is owed and every parcel is in the books; w_owed is right 13 times |
| P6 finite | at each of 432 records 54 arrays hold numbers alone |
| P7 begun again | 150 worlds begun one after another on one instance give the pins' records, the first of them after 44 calls with no world, and the largest grid begins as new before them and after them |
| P8 refusals | 187 answers are the ones due, and what is refused leaves all as it was |
| P9 the cost | 2.67 ms a step for the pool at rest, the median of five processes, against 6 |
| P10 the page | every line is green; `S8B_RESULTS.md` counts them |

## The planted faults

`node plants8a.mjs --jobs 2`: 150 of 150 planted faults, and the module with no fault is green.
`node plants8a_ref.mjs`: 20 of 20 in the referee, one or more for each law and two for the rough play.
The page's planted faults are counted in `S8B_RESULTS.md`, since the page plays on S8b's module.

## The first measurements

| number | its bar | read |
|---|---|---|
| a step of the pool at rest, 45,632 parcels, on one core | 6 ms | 2.67 ms |
| the same pool half a second after fifteen red-hot balls fall into it | none | 4.32 ms |
| the module against the referee, over all scripts and 80 worlds of rough play | equal to the bit | equal |
| the module's size | none | 107,911 bytes |
| the dares | each met by scripted fingers | thirty-seven of thirty-seven |
| a step of Mars with its sea and of the ice moon, against the water planet's 1.59 ms at rest and 3.25 ms in play | 1.25 of it | Mars 1.01 and 0.75, the ice moon 1.06 and 0.72 |
| a step of the Earth, against the same | 1.25 of it | 1.21 in play, and 1.79 at rest: missed. At rest it is 1.01 of the step of the pool, the dearest small world, and it stays |
| a step of the page in the world of rock, with the Moon coming down and with a second Earth | the pool's 6 ms | 2.92 and 5.06 ms, the means of 20 s; one in a hundred takes over 9.7 and 17.9 |
| a step on a phone | 16.7 ms | nobody has read it; the research lead's own phone is the first |

## What the build changed after a run

- **The brief came after the first code.** The referee, four fragments of the module and the first form of the game stood
  before it. The brief was written from them, and then they were held to it. The research lead sees it now for the first
  time.
- **Heat went missing in rough play**, where one parcel held more than its whole boil takes, and where a cell gave a parcel
  more than a whole number holds. Such a parcel now boils by itself, and what a parcel cannot take at once waits in its
  cell. The books read 0 after every call.
- **A light thing passed the water's temperature** as it cooled in it. It now trades heat at its temperature of that
  moment, and its own heat stands in the rate.
- **A push on one thing** (`w_shove`) joined the calls. The game's hand asks for it.
- **Water that rock and ice shut in on every side** sent the second solve to numbers that are none, in one of 800 rough
  worlds. A solve now stops where its table is softer than its rounds can settle.
- **Water gathered in nooks** that only cut cells touch: in the game's pool a cell held 1,546 parcels where 4 belong, and
  the pool sank by two to three cells in a minute. A cell that is open by a tenth or more and holds more than half again
  its room now counts as water, whatever is beside it. Law `l` holds a tank with such a slot.
- **A minute of big waves drained the breaker to half.** They send its water off the beach, and the spout that gives it
  back stood behind the moving wall and gave too little. Ten minutes of a die's play showed it. The spout now goes ahead of
  the wall and gives six times as much, and each big wave finds the sea full.
- **A pull from one step ago holds every moon back**, and a moon on a round way came down in two rounds. All mass is laid out
  anew before each pull is worked out, and a round way stays round.
- **The kernel's pressure lags a little behind a body that moves**, and it pushed a whole Earth along and fed its swing. The
  middle of all there is now moves as Newton's third law says, and the swing has a brake that keeps the turning.
- **The first gate let seven faults through**, of the 57 that the parts' authors had planted. Its scripts took a small
  world for each of the seven, and the gate catches every fault of the list now.

## What it leaves out

- **The strength of rock.** The planets of the brief's B13 are held by their pull alone. A cold moon stretches less than
  theirs and comes nearer before it breaks.
- **Drops of the size of a drop.** A parcel is an eighth or a quarter of a cell, 125 or 250 g of water. What is thinner
  than a cell is drawn and not solved.
- **Surface tension and stickiness.** Water has neither here: a thin sheet does not draw itself together.
- **The air.** It has no motion. Wind, and the sound of a splash, are the page's.
- **Bending and slow cracking of ice, snow and powder.** Ice is stiff until a blow breaks it.
- **The real pace of heat.** Heat runs faster than in a real pool: a red-hot ball cools about thirty times faster than in
  water at 25 °C. The brief's §2 gives the factors at a skin. The one under the film is against boiling water.

**Not claimed.** That a pool moves as real water does to a number not named here; that the flow follows from the walk;
that a phone keeps real time, which no phone has been read for.
