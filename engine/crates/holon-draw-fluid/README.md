# holon-draw-fluid

The smooth picture of a fluid that an engine moves in cells. It stands between the water cube's engine
(`docs/water-cube/beat-engine.js`) and its drawer (`docs/water-cube/cube-draw.js`), and has no dependency.

The engine sends states: eight numbers a cell, at a time of the water. The page asks for a picture sixty times a
second. The crate answers three questions.

## Which time of the water to show (`src/play.rs`)

The engine's beats are uneven: a tilted, sloshing pool takes a hundred times the work of a still one. A page that
draws the newest state shows that as a stop and a jump. The crate plays a little behind the engine, at a speed that
changes slowly, and tells the engine how far ahead to run.

- The speed aimed at is the water made over the work it took, in the last 3 s of work, and never over the pace that
  was asked for.
- The wait aimed at behind the engine is 0.1 to 0.6 s of the clock, 1.2 times the longest state's work.
- Between two states the cells stand on a monotone cubic (Fritsch and Carlson 1980, with Fritsch and Butland's mean):
  no cell leaves the two states it lies between, and a cell that stands is its own number to the bit.

## Where the surface is (`src/shape.rs`, `src/picture.rs`)

A cell holds a share of liquid and a share of ice. Drawn as they are, shares give stairs one cell high. In each cell
that the surface crosses, the crate lays the plane that leaves the cell its own share, with the way it faces read from
the cells about it. From those planes it forms one distance to the surface, by moving least squares on planes with
directions, and draws that on 64 × 64 × 64 places.

## How white a place is (`src/picture.rs`)

Water, steam and ice are clear. The drops, crystals, bubbles and froth among them are white. The engine tells how
white each cell is, and the crate lays that on the places of the picture. A state holds these numbers of a cell:

| number | what it tells |
|---|---|
| 0 and 1 | the liquid's share and the ice's share of the cell |
| 2 | the temperature in K, 0 for a cell that holds no water |
| 3 | how white the drops and the crystals in its steam make it |
| 4 | how white the water thrown into its air makes it |
| 5 | the metres of air in the froth on its column's water, read from the lowest layer |
| 6 | how white the bubbles in its water make it |
| 7 | how its parts lie: 1 where its water lies on its floor, plus 2 times the side its ice lies on, 1 to 6 |

Numbers 3, 4 and 6 run from 0 to 1: the share of the light that a layer as deep as the cell is wide throws back. How
they and the froth are worked out stands in `docs/water-cube/beat-engine.js`, which makes them.

The picture is two sheets of four numbers a place. The first holds the liquid's share, the ice's share, the liquid's
part of the two and the temperature. The second holds the white:

| part | what it tells |
|---|---|
| r | how white the air and the steam at the place are, mist and thrown water together |
| g | how white the water at the place is |
| b | how much of the surface in the place's column froth covers |
| a | the froth's body: 1/2 at its lower edge, and 1/16 more for each place up from there, from 0 to 1 |

r and g are told for a layer one place deep, so that the drawer can follow light through them.

- A cell with the surface in it tells no white. The air's white reaches down to the surface from the cells over it,
  and the water's white reaches up to it from the cells under it, across four cells at most. A cell that tells its
  white in one of two states alone keeps it between them. No clear slit parts white steam from white water.
- Thrown water that the picture draws as a surface is water there, and no spray.
- Froth with a metres of air covers the part w/(1 + w) of its column's surface, w = 168.75·a, and reaches a/0.05 m
  under it.
- Where nothing is white the second sheet is 0 at every place. It is handed over once, and then not again until
  something is white.

## What it refuses

It adds no wave, no drop and no noise. A state that stands gives one picture for ever. It changes no number of the
engine: the water never sees it.

## Results

| test | reading | bar |
|---|---|---|
| a leaning plane, 40 directions, 9, 15, 27 cells a side: places off, rms | 0.010, 0.006, 0.024 | 0.2 |
| the same: the way it faces, degrees off, rms | 0.10, 0.10, 0.22 | 1 |
| white steam over white water, level to 70° off, 9, 15, 27 cells a side: the least white within two places of the surface, each on its own side, over its white away from there | 1.000, 1.000, 1.000 | 1/3 |
| the same at 15 cells a side at tenths of the way between two states, while the surface rises past the middle of a cell | 1.000 | 1/3 |
| froth with 0.0001 to 12 m of air, 9 and 15 cells a side: the part of the surface that it covers, off by | 0.0002 at most | 0.001 |
| the same: its lower edge, places off by | 0.008 and 0.006 at most | 0.05 |
| the air's white beside a ball of water whose rim is told as spray, over that of spray | 0.034 | 0.1 |
| x taken for y, 9, 15, 27 cells a side: how many of the white sheet's 1,048,576 numbers part, each by one step of a half float | 191, 96, 155 | one step |
| a state that stands, 60 pictures of it: how many have another white than the first | 0 | 0 |
| a state with nothing white in it: how many places of the white sheet are not 0 | 0 | 0 |
| a ball of 333.0 cells is drawn with | 326.9 cells | 2% |
| the recorded slosh at 5 times: the speed shown | 5.00 to 5.00 | most over least 1.05 |
| the same at 20 times and at the machine's most | 5.4 to 10.3 | most over least 2.6 |
| the same: its change over a tenth of a second | 17.4% at most | 25% |
| the same: the picture behind the engine, at most | 0.73 s; 1.01 s on a machine three times slower | none |

A place is one of the picture's 64 a side. The engine itself goes at 3.6 to 63.8 in the recorded slosh.

The picture before this crate, measured the same way at 15 cells a side on planes up to 60° off level, stood 1.38
places off (rms) and faced 19.7° off (rms).

The crate uses +, −, ×, ÷ and square roots alone, so the native build and the browser's module give the same bits.
`tests/pictures.txt` holds eight digests, each of both sheets, and both builds are held to them: the native one by
`tests/smooth.rs`, the module by the page's smoke test (W9b).

In Chromium on a machine of four processors, with other work on it, a picture at 15 cells a side takes 1.7 ms at the
middle where nothing in it is white, and 4.0 ms with white steam, water and froth. At 27 cells a side the two take 3.1
and 8.6 ms. At 95% the white ones take 7.7 and 10.8 ms.

## What it does not do

- The numbers beside the page's picture are the engine's newest. They run up to about a second ahead of it.
- A sheet of water one cell thick with air on both sides is drawn about half a cell too thick (by hand, no test).
- Where the machine cannot reach the pace, the speed shown follows what it can, slowly.
- Froth's depth is laid square to the surface. Under a leaning surface that is not the depth straight down.
- The distance to the surface is felt for about a cell. Froth a cell deep, the deepest that the engine gives, is drawn
  0.90 of its depth at least at 15 cells a side, 0.80 within a cell of a wall and 0.60 in a corner. At 27 cells a side
  it is 0.67, 0.49 and 0.22 (by hand, no test).
- The bar for where the ice's edge stands was moved after its first reading: the share must be under 0.03 on one side
  and over 0.97 on the other, where the first bar asked for exactly 0 and 1.
- Three bars were set after a first reading: froth's lower edge, which is not read within a cell of the cube's upright
  edges; the white beside a ball; and x taken for y, where the froth's body is read from 1/2 up.

## Build

`sh build-web.sh` writes `docs/water-cube/holon_draw_fluid.wasm` (95,953 bytes, no imports, WebAssembly's 128-bit
lanes, which the page's kernel uses too). The module is committed, because the page's one-file build carries it.
`docs/water-cube/smooth.js` names its size and SHA-256. The toolchain is the workspace's pinned one, and the bytes
are the same from any folder: `engine/ci-gates.sh` builds it again and compares.

`cargo test --release -p holon-draw-fluid` runs the eighteen tests.
