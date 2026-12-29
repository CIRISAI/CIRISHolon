# holon-draw-fluid

The smooth picture of a fluid that an engine moves in cells. It stands between the water cube's engine
(`docs/water-cube/beat-engine.js`) and its drawer (`docs/water-cube/cube-draw.js`), and has no dependency.

The engine sends states: eight numbers a cell, at a time of the water. The page asks for a picture sixty times a
second. The crate answers two questions.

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

## What it refuses

It adds no wave, no drop and no noise. A state that stands gives one picture for ever. It changes no number of the
engine: the water never sees it.

## Results

| test | reading | bar |
|---|---|---|
| a leaning plane, 40 directions, 9, 15, 27 cells a side: places off, rms | 0.010, 0.006, 0.024 | 0.2 |
| the same: the way it faces, degrees off, rms | 0.10, 0.10, 0.22 | 1 |
| a ball of 333.0 cells is drawn with | 326.9 cells | 2% |
| the recorded slosh at 5 times: the speed shown | 5.00 to 5.00 | most over least 1.05 |
| the same at 20 times and at the machine's most | 5.4 to 10.3 | most over least 2.6 |
| the same: its change over a tenth of a second | 17.4% at most | 25% |
| the same: the picture behind the engine, at most | 0.73 s; 1.01 s on a machine three times slower | none |

A place is one of the picture's 64 a side. The engine itself goes at 3.6 to 63.8 in the recorded slosh.

The picture before this crate, measured the same way at 15 cells a side on planes up to 60° off level, stood 1.38
places off (rms) and faced 19.7° off (rms).

The crate uses +, −, ×, ÷ and square roots alone, so the native build and the browser's module give the same bits.
`tests/pictures.txt` holds eight digests, and both are held to them: the native build by `tests/smooth.rs`, the
module by the page's smoke test (W9b).

In Chromium on a machine of four processors a picture at 15 cells a side takes 4.0 ms at the middle and 5.8 ms at 95%.

## What it does not do

- The numbers beside the page's picture are the engine's newest. They run up to about a second ahead of it.
- A sheet of water one cell thick with air on both sides is drawn about half a cell too thick (by hand, no test).
- Where the machine cannot reach the pace, the speed shown follows what it can, slowly.
- The bar for where the ice's edge stands was moved after its first reading: the share must be under 0.03 on one side
  and over 0.97 on the other, where the first bar asked for exactly 0 and 1.

## Build

`sh build-web.sh` writes `docs/water-cube/holon_draw_fluid.wasm` (93,651 bytes, no imports, WebAssembly's 128-bit
lanes, which the page's kernel uses too). The module is committed, because the page's one-file build carries it.
`docs/water-cube/smooth.js` names its size and SHA-256. The toolchain is the workspace's pinned one, and the bytes
are the same from any folder: `engine/ci-gates.sh` builds it again and compares.

`cargo test --release -p holon-draw-fluid` runs the ten tests.
