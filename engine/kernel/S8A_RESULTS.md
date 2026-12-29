# S8a results: water that carries things, breaks, freezes and boils at the size of a pool

Built in build mode from its brief, `engine/kernel/briefs/SPLASH.md`; no stake. The module
`engine/kernel/kernel_s8a.wasm` (`build_s8a.sh`; 107,933 bytes, 0 imports, 922 pages, 26 exports, sha256
`d8d5127a2cb4ccdd008acdb58ba5f7c861ce432f00537df5e8e7b6c0cac0039b`)
is 23 hand-written fragments in `src_s8a/`. Its referee is a crate of its own, `engine/crates/holon-splash-ref`. No
older module changes. The flow is a declared model, and no result of a walk.

## The finding

**What the water cube's flow left out, this one does, in real time on one core.** Water is parcels on a grid of cells
10 cm wide, and things, ice and heat meet it in one step of a sixtieth of a second:

| what was missing | what is read |
|---|---|
| nothing solid could float or stand in the water | balls and crates of 0.24 to 0.917 of water's weight lie within 0.27 cell of Archimedes' depth; a block of ice within 0.5; a sunk ball starts to fall within 5% of the rate of one that carries half its water |
| the water was one closed box | in one run 839 parcels are poured in, 800 let out and 51 go to the sky, beside 65,536 laid at the start, and every one is counted after every call |
| heat went through whole faces | a wand freezes, a torch melts and a hot ball boils at one spot; the heat's books read 0 after every call |
| no wave curled over | over a reef 30 columns hold water over air over water at once; a big wave of the game's breaker makes 63 to 68, by the moment it is let go |
| the water did not feel the froth | a ball of half of water's weight lies 4.20 cells deep where half of the water's room is air, and 2.99 deep in clear water; Archimedes gives 4.04 and 3.00 |
| a fresh pool was even to the last bit | each parcel is laid by a die, and the same throws give the same bits |

**A globe of water swings as it should.** Water 5 cells deep round a core of 9 cells swings to and fro in 3.06 s, where
potential flow gives 2.95 s. A cap of water let go on it sends a crest round it: 50 degrees off at 0.67 s, 90 at 1.20 s,
150 at 2.05 s. At the far side the crest meets itself and stands 1.88 cells high, where halfway it was 0.97.

**The module is the referee, bit for bit.** The 40 scripts of the pins, 308 records and 288 steps made call by call
agree to the bit, and so do 80 worlds of rough play thrown by a die.

**It is fast enough for a hand.** A pool of 45,000 parcels with a boat, a raft, a ring and a duck takes 2.57 ms a step on
one core, against 16.7 ms that the step stands for. The referee compiled to WebAssembly takes 13.6 ms.

**A phone game runs on it.** `docs/water-game/` has four worlds: a planet of water, an ice garden, a pool and a breaking
wave. The page's copy of the module is the pinned one, byte for byte. Scripted fingers meet all fifteen of its dares on
that module, and after each of them the heat's books read 0.

## The tests

`cargo test --release -p holon-splash-ref` holds the referee: twelve laws, rough play and the pins. `node gate8a.mjs
--no-cost` reads 8 of 8: 308 records of 40 scripts. The files of `pins8a.sha256` keep their bytes. The older
tiers' pins keep theirs.

| test | reading |
|---|---|
| P0 the referee | twelve laws of twelve |
| P1 the regime | no imports, 26 exports, 922 pages, 107,933 bytes |
| P2 the map | 39 numbers and 92 arrays, alike in both lists and apart, to 0x39998c0; w_at and w_num give them, asked 6 times |
| P3 bits | 26 files are the bytes that pins8a.sha256 lists; 308 records and 3,520 numbers given in 40 scripts are the pins' |
| P4 call by call | 288 steps by w_call, 5,184 calls: of 80 arrays and 39 numbers each changes what the referee's changes |
| P5 the books | at 308 records no heat is owed and every parcel is in the books; w_owed is right 13 times |
| P6 finite | at each of 308 records 54 arrays hold numbers alone |
| P7 begun again | 96 worlds begun one after another on one instance give the pins' records, the first of them after 42 calls with no world, and the largest grid begins as new before them and after them |
| P8 refusals | 145 answers are the ones due, and what is refused leaves all as it was |
| P9 the cost | 2.57 ms a step for the pool, against 6 |
| P10 the page | every line is green, 36 of them |

## The planted faults

`node plants8a.mjs --jobs 2`: 104 of 104 planted faults, and the module with no fault is green.
`node docs/water-game/smoke.mjs --plants`: 48 of 48 on the page.

## The first measurements

| number | its bar | read |
|---|---|---|
| a step of the pool, 45,632 parcels, on one core | 6 ms | 2.57 ms |
| the module against the referee, over all scripts and 80 worlds of rough play | equal to the bit | equal |
| the module's size | none | 107,933 bytes |
| the dares | each met by a script that plays as a hand would | fifteen of fifteen |
| a step on a phone | 16.7 ms | nobody has read it; the research lead's own phone is the first |

## What the build changed after a run

- **Heat went missing in rough play**, where one parcel held more than its whole boil takes, and where a cell gave a parcel
  more than a whole number holds. Such a parcel now boils by itself, and what a parcel cannot take at once waits in its
  cell. The books read 0 after every call.
- **A light thing passed the water's temperature** as it cooled in it. It now trades heat at its temperature of that
  moment, and its own heat stands in the rate.
- **A push on one thing** (`w_shove`) joined the calls. The game's hand asks for it.
- **Water that rock and ice shut in on every side** sent the second solve to numbers that are none, in one of 800 rough
  worlds. A solve now stops where its table is softer than its rounds can settle.
- **Water gathered in nooks** that only cut cells touch: in the game's pool a cell held 1,546 parcels where 4 belong, and
  the pool sank by two to three cells in a minute. A cell that holds more than half again its room now counts as water,
  whatever is beside it. Law `l` holds a tank with such a slot.
- **The first gate let seven faults through**, of the 57 that the parts' authors had planted. Its scripts took a small
  world for each of the seven, and the gate catches every fault of the list now.

## What it leaves out

- **Drops of the size of a drop.** A parcel is an eighth or a quarter of a cell, 125 or 250 g of water. What is thinner
  than a cell is drawn and not solved.
- **Surface tension and stickiness.** Water has neither here: a thin sheet does not draw itself together.
- **The air.** It has no motion. Wind, and the sound of a splash, are the page's.
- **Bending and slow cracking of ice, snow and powder.** Ice is stiff until a blow breaks it.
- **The real pace of heat.** Heat runs faster than it does in a real pool, by the factors of the brief's §2.

**Not claimed.** That a pool moves as real water does to a number not named here; that the flow follows from the walk;
that a phone keeps real time, which no phone has been read for.
