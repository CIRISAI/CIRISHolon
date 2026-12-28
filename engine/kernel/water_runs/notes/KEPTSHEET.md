# Line sheet (machine 14): one pass of the spread walk, one sheet

Issues #547 (the kept spread) and #553 (the page's water). Branch `claude/water-runs-14`. Build mode. Read `COMMON.md`
first, then `SHEET_DESIGN.md` beside this note, whole: it is the design, read from the tree line by line. Then
`briefs/SPREAD.md`, `SPREADK.md` and `SPREADK2.md`. Your files live in `engine/kernel/water_runs/sheet/`, your
report is `REPORT.md` there, and the tier's own files go where the tree keeps such files.

## Why this line
The page's water is read from a sheet. The sheet on main is law 7's classical pass with the count laid over it
afterwards: two things added. The spread walk keeps the molecule's quantum spread in the walk itself, so one pass
gives one sheet and no second column. That sheet is what the page takes next. This line builds the pass and walks it.

## What stands since the design was written
- The spread walk's files on this branch are the second edition (`SPREADK2.md`): `kernel_s5g.wasm` sha256
  `78735eee2dfeab9b…`. Under the classical mode a look at the gap now forms the walk's own sums, so the design's
  line "`g_finish` is not called in mode 2" is past. The host `walk5g.mjs` stands on this branch. The building line
  holds the gate, the pins and the planted faults of S5g; the tier is not shipped. Where the leading session sends a
  later edition, the fork follows it and the report says so.
- Law 7's liquid in a bath of 300 K under the spread walk, on trial (machine 13, four slabs of 600 molecules, 50 ps
  read, coins, own widths, four baths, a step of 5 fs): 0.9982 ± 0.0007 g/cm³; the potential with its spread
  −39.756 ± 0.063 kJ/mol a molecule, and it still falls over the 50 ps; `V_s − V` 2.283 ± 0.006 kJ/mol; own widths
  0.0272 Å of travel and 0.1375, 0.0833, 0.1016 rad of turning; each of sixteen mean heats within 0.19 K of 300 K.
- A step of the spread walk costs 17.2 s of a processor a ps for 600 molecules there, four walks at once.

## The tier: S5e, brief 38, `engine/kernel/briefs/KEPT.md`
The letters S5c, S5g, S5i, S4i and S4g are given out, and S5w is an older tier's. This tier is S5e.

1. **The brief first**, seven parts, bars before runs, from the design's parts 3 and 4. It names what it derives:
   the energy `E = 3NkT + ⟨V_s⟩ + K` with `K = ½ Σ ⟨w ∂V_s/∂w⟩`, the push with the spread not stretched, and the
   count's own part `Φ` of the free energy.
2. **The kernel**: a fork `src_s5e/` of `src_s5g/` with the design's 17 words (its part 3.3), read by `g_read(28)` to
   `g_read(44)`. `src_s5g/` and `kernel_s5g.wasm` stay byte for byte. With widths of zero the fork walks S5s's bits.
3. **The referee first**, in Rust, and the kernel equals it by bits. Pins of its own.
4. **The module of the pass**: the book laid over law 7's folder with the count's file and the fork's three files (the
   design's part 3.4). The walk of 240 molecules under the book is the fork's by bits.
5. **The hosts**: forks of the pass's hosts (`press5v.mjs`, `row5s.mjs` and what they call), named with the tier's
   letter. An energy adds `K`. Every unit lays each molecule's own widths (`g_own`) at the walk's own temperature,
   under four baths. A slab or a front with one width for all is refused.
6. **One gate**: the design's tests S1 to S7, each with its planted faults from the design's table, and the brief's
   own faults of S5g that touch the fork. A cost is the median of five processes beside S5s's on the same machine.
7. **The builder is not changed**: `sheet5v.rs` and `fluid5v.rs` stand as they are (the design's part 3.6).

## The lead's choices on the design's open points (its part 5)
1. The 17 words go into the kernel's fork. The host's read of the own sums with no kernel change is not built.
2. Own widths in every unit of the pass. The term of `M_q` is then a bar (S7) and no term.
3. `B`: the spread pair's own mean, with each molecule's own widths at each place of the pair, formed by the walk's
   own formula from the two sides' pushes. The first-order number and the free-width mean stand beside it in the
   record. The bar is written before the three are read: the sheet takes the own-width mean.
4. `W1`'s energies are handed to the builder.
5. R2's two temperatures stand close under the melting and at 200 K or over; R1 is the warm ice's. The brief names
   them before a walk.
6. Ice's heat keeps the builder's form: one constant heat. The line in `T` is held back.
7. The third look (the gap) runs only in units that feed a free energy. A classical twin in mode 2 stands beside
   each of those.
8. Coins, unless the leading session sends word of machine 12's reading of coins against three values.

## The pass
- The region is law 7's classical sheet's: 225 to 750 K, up to 100 MPa. No unit of this pass walks colder than
  200 K: the spread walk with one width a kind overshoots colder ice (2.7% over at 200 K on a published ice, on
  trial). The classical pass read R2 at 39, 79, 157 and 216 K and R1 at 59 K; this pass reads neither there.
- The units are those of law 7's classical pass (`s5s_runs/press/readings.json`): the rows of `W1`, `B`, `R3`, `W2`,
  `R2`, `W4`, and `R1`, `R7`. Each is walked under the spread at the classical row's own place.
- Where ice melts: both ways, each with its bar written first. The fronts under the spread with own widths; and the
  free energies of ice and liquid, where what the spread adds is half the sum of the gap's two ends plus `Φ`, phase
  by phase, moved from law 7's classical melting. That melting is 284 ± 4 K from two readings: the fronts give
  282 ± 5 K with their growing side unsure, and the free energies 287 ± 6 K on trial (`S5S_RESULTS.md`, lines 63 to
  66). The sheet takes the way whose bar is met and says which.
- The flow's three conductivities are law 7's classical ones, taken from the classical pass's file, and the sheet's
  `flow` says so in a word. The three heats are this pass's own (the design's part 4.2). No flow number is read
  under draws and baths.
- When the gate is green, write `water_runs/sheet/pass.list`: one unit a line, its command whole, its record's folder
  `water_runs/sheet/pass/<unit>/`, the units ordered so that the liquid's rows from 260 to 400 K and the two ices come
  first. Push it, then walk from its top, four at once. The leading session reads the list and starts more machines
  on shares of it from your branch. A unit's record names the module's sha256.
- Then the readings' file, `sheet5v` on it, the sheet's own gate (`sheetgate5v.mjs`), and the cube's files as
  `cube5.mjs` takes them. Machine 8 (`claude/water-runs-8`) holds the page of two waters and one command for a new
  sheet: the report says where the sheet's files stand so that the page takes them.

## What the report holds
What is built; each test with its bar, its reading, met or missed; each planted fault and the test that catches it;
the pass's list with each unit's state; each row's `K`, widths, springs and S7's ratio; the sheet's numbers with
errors (density at 300 K, where it boils at 1 atm, where steam and liquid become one, where ice melts, ice's density
there, the liquid's heat) beside law 7's classical and counted columns from main. Real water is not set beside them
by this line; the leading session looks once, when the sheet stands.
