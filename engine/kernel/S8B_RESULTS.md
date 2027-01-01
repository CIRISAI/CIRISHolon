# S8b: a stuff under every parcel. Results

Brief 49, `engine/kernel/briefs/STUFF.md`. Read on 2026-12-31, from `engine/kernel`, in Node on the build's machine.

S8b is S8a with a stuff under every parcel. A parcel is water or one of ten stuffs: nickel, gold, iron, granite, glass,
oak, cork, rubber, foam and plastic. Each stuff has a row of sixteen numbers: its weight, its heats as solid, liquid and
gas, where it melts and boils and what that costs, where it kindles and what its fire gives, how strong it is and how it
flows. A piece of solid parcels of any stuff is what a piece of ice is in S8a: it floats or sinks by its weight, breaks
at a hard blow, melts, sets again and boils. A parcel of a stuff that kindles burns where a side of its cell is open to
the air, and not under water. The flow is a declared model and no result of a walk. The stuffs' numbers are typed from
memory of handbooks, and nobody has read them against a source.

## The kernel against its referee

The referee is `engine/crates/holon-stuff-ref`, Rust with no dependency. The kernel is `kernel_s8b.wasm`, 114,605 bytes,
written by hand in `src_s8b/` and built by `build_s8b.sh`.

| what | read |
|---|---|
| S8a's 46 scripts (`node gate8b.mjs kernel_s8b.wasm`) | the kernel is the referee after each of 8,612 lines and 5,394 steps |
| the 34 scripts of `scripts8b.txt` (`node gate8b.mjs kernel_s8b.wasm scripts8b.txt`) | the kernel is the referee after each of 6,053 lines and 6,029 steps |
| the kernel alone against the pins (`node gate8b.mjs kernel_s8b.wasm --pins`, what CI runs) | The kernel ends on the pin of each of 34 scripts, chained over every line and step. |
| S8a's own gate (`node gate8a.mjs --no-cost`) | 8 of 8; S8a's module and pins are untouched |

A world of water alone under S8a's law is S8a to the bit: that is what the first row holds.

## The books

Heat and parcels are whole numbers. After every line and step of both sets of scripts the heat that is there, less what
the books say came and went, is the referee's, and `w_owed` is part of what the gate compares. The fire's heat has a book
of its own, and what is owed counts it.

## What the scripts play

Every stuff is laid in every state. Pieces float, sink, melt, set, boil and break. 1,199 parcels burn and 17 cracks open.
Hard things trade heat with every stuff.

| what, on the referee | read |
|---|---|
| a ball of cork, oak, plastic in still water, against Archimedes for its own parcels | 0.34, 0.00 and 0.02 cells off; the bar is 0.4 |
| a ball of nickel, gold, iron, granite, glass | rests on the floor, its middle 1.60 to 2.03 cells over it for a radius of 2.2 |
| gold in a torch of 1,700 K, then in the cold | 344 of 364 parcels liquid; 355 solid again, as loose bits and no piece |
| an oak block lit by a torch in air | 380 of 384 parcels burnt |
| the same block at 700 K held under water | 0 burnt |
| a glass ball and an iron ball thrown at the floor at 70 cells a second | glass: 3 cracks, 5 pieces. iron: none |

## The planted faults

`node plants8b.mjs`: 44 of 44 planted faults caught, and the module with no fault is green.

## The cost

| a step of | S8a | S8b |
|---|---|---|
| 46,080 parcels of water at rest | 2.20 ms | 2.23 ms |
| that water with three pieces of 1,032 parcels under the page's law | | 3.33 ms; the bar is 6 ms |

**The page's law costs the pool more.** Under any law but S8a's, heat goes one parcel at a time. Read in the evening of
2026-12-31, when the machine was 2.4 times slower than in the morning (S8a's own bench read 5.21 ms where it had read
2.20): the game's pool at rest, 45,632 parcels, takes 5.47 ms a step in the kernel under S8a's law and 9.15 ms under the
page's law, 1.67 times as long. With the morning's 2.23 ms that is about 3.7 ms on a quiet machine. Nobody has read it on
a phone, and no fast path for water under the page's law is built.

## The page

`docs/water-game/` plays on `kernel_s8b.wasm`. The page's copy of the module is the pinned one, byte for byte. In the garden, the pool and the breaking wave the page lays
the ten rows. A thing there is the hard shape it was for as long as nothing can change it. It is laid as parcels of its
stuff when it is thrown hotter than its stuff melts or kindles, when it is of glass, or when the throw is hard enough to
break it, and a hard thing that a torch brings to that heat is handed over to parcels where it lies. On the planets a
thing stays hard and is thrown no hotter than its stuff stays hard, but for three: the Earth with its sea and Mars have the ten rows, and so has the water planet, whose
core, island and grass are parcels of granite and cork that stand fast. Read by the page's own test, `node
docs/water-game/smoke.mjs`:

| what | read |
|---|---|
| the ten rows and the law on the page | the referee's table, number for number |
| each of the tray's 14 things in three sizes, laid hot | its parcels weigh what it weighs, a shell where it is hollow |
| a gold ball under the blow torch | hard for 2.4 s, then all 137 parcels liquid at once; they set again where the flame is not |
| an oak ball at 400 °C in the air, and under water | 211 of 268 parcels burn in 10 s; 4 of 134 |
| a glass ball thrown at the floor at 80 cells a second | 3 pieces after 8 steps, none of its 196 parcels lost |
| the torch on the plastic duck in the pool | the duck is parcels of plastic after 0.6 s |
| a whole glass ball and 26 nickel balls thrown after it | 24 hard things, and the glass ball keeps its place |
| the water planet's core, island and grass | 1,568, 1,452 and 432 parcels of granite and cork that stand fast; after 5 s no parcel is 0.05 cell outside its shape |
| the torch on the grass for 5 s | 127 parcels of cork burnt |
| three large nickel balls thrown at the island as hard as a finger throws | 3 cracks, and less than a fifth of the island is left |
| five large nickel balls at 3,000 °C thrown at the planet's middle | 0 parcels of the core are left |
| an oak ball at 400 °C over the ground of the Earth and of Mars, and a large one under the torch | more than a fifth of its parcels burn in 5 s; the large one is parcels within 10 s |
| a black hole thrown at the ice moon | the moon's heart of rock is handed over as parcels after 0.7 s and eaten 5 s later |

Every line of the page's test is green, 124 of them.
`node docs/water-game/smoke.mjs --plants`: 624 of 624 on the page.

## What it is not

1. A heavy ball sinks 0.2 to 0.6 cell into the floor. The meeting of a piece with the floor is S8a's, made for ice.
2. Gold that sets again is loose bits and no piece.
3. Every stuff breaks by ice's rule. Metal does not dent.
4. A hollow thing is a shell by its weight alone. Water does not fill a boat with a hole.
5. Thirty-nine pieces have a name at once, ice among them.
6. A broken piece is drawn as small balls, one for each parcel.
7. The rock of the Earth and of Mars goes only into a black hole. The garden's floor, the pool's basin and the beach stay as they are.
8. On the ice moon a thing stays hard. On Mars oak burns as on the Earth, and the real Mars has no air that feeds a fire.
9. Water gets into the rim of the water planet's core: 26 parcels lie within 1.5 cells of its middle after 5 s.

## Owed

A step's time on a phone. The stuffs' numbers, read and cited. A fast path for water's heat under the page's law.
